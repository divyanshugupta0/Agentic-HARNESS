import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Hand,
  Settings,
  X,
  Check,
  Loader,
  Send
} from 'lucide-react';
import { api } from '../../services/api';
import { chatService } from '../../services/chatService';
import { audioConfigService } from '../../services/audioConfigService';
import { useChat } from '../../hooks/useChat';
import { providerService } from '../../services/providerService';
import { fileService } from '../../services/fileService';
import { buildProgressiveToolSystemPrompt, parseToolCalls, processProgressiveToolCall, stripToolCallBlocks } from '../../utils/toolLoop';
import { formatDisplayValue } from '../../utils/displayFormatters.js';
import { encodePcmWavBase64 } from '../../utils/audioEncoding.js';
import { DEFAULT_ACTIVE_TOOLS } from '../../constants/tools.js';
import { skillMarketplaceService } from '../../services/skillMarketplaceService.js';
import { LiquidOrbVisualizer } from './LiquidOrbVisualizer';

const API_BASE_URL = ((typeof window !== 'undefined' ? window.api?.apiBaseUrl : '') || import.meta?.env?.VITE_AUTH_API_URL || 'http://localhost:3001').replace(/\/$/, '');

function cleanSpeechText(text) {
  return String(text || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```(?:tool_call|json)?[\s\S]*?```/gi, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value < 0) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  let size = value;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(unit > 0 ? 1 : 0)} ${units[unit]}`;
}

function whisperProgressText(progress) {
  const model = String(progress?.model || 'local').toUpperCase();
  if (progress?.stage === 'installing-runtime') return `Installing the local Whisper runtime for ${model}...`;
  if (progress?.stage === 'checking-model') return `Checking the local Whisper ${model} model...`;
  if (progress?.stage === 'downloading') {
    const file = String(progress.file || 'model files').split(/[\\/]/).pop();
    const total = Number(progress.total);
    const downloaded = Number(progress.downloaded);
    const hasTotal = Number.isFinite(total) && total > 0 && Number.isFinite(downloaded);
    const percent = hasTotal ? ` - ${Math.min(100, Math.floor(downloaded / total * 100))}%` : '';
    const remaining = hasTotal ? ` (${formatBytes(Math.max(0, total - downloaded))} left in ${file})` : '';
    return `Downloading local Whisper ${model}: ${file}${percent}${remaining}`;
  }
  if (progress?.stage === 'error') return `Local Whisper setup failed: ${progress.message || 'unknown error'}`;
  return '';
}

function isLikelySpeechEcho(transcript, spokenText) {
  const normalize = (value) => String(value || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const heard = normalize(transcript);
  const spoken = normalize(spokenText);
  if (heard.length < 8 || !spoken) return false;
  if (spoken.includes(heard)) return true;

  const heardWords = heard.split(' ');
  const spokenWords = spoken.split(' ');
  if (heardWords.length < 3 || spokenWords.length < heardWords.length - 1) return false;
  for (let i = 0; i <= spokenWords.length - heardWords.length + 1; i += 1) {
    const window = spokenWords.slice(i, i + heardWords.length).join(' ');
    const matches = heardWords.filter((word, index) => word === spokenWords[i + index]).length;
    if (matches / heardWords.length >= 0.85 || window.includes(heard)) return true;
  }
  return false;
}

function isLikelyTranscriptionArtifact(text) {
  const value = String(text || '').trim();
  if (!value) return true;
  if (/\btranscrib(?:e|ed|ing|tion)\b/i.test(value) &&
      /\b(?:english|hindi|hinglish|language|audio|spoken words?)\b/i.test(value)) {
    return true;
  }

  // Voice STT sometimes turns silence/noise into a long list of repeated
  // decimal measurements. Don't launch desktop actions from that guess.
  const measurements = value.match(/\b\d+(?:\.\d+)?\s*(?:km|cm|mm|m)\b/gi) || [];
  const hasCommand = /\b(?:open|launch|click|move|type|write|send|search|find|close|switch|play|stop|start|save|delete|create|turn|scroll|press|go)\b/i.test(value);
  return measurements.length >= 6 && !hasCommand;
}

const VOICE_OPTIONS = [
  { id: 'en-US-AriaNeural', name: 'Aria', desc: 'Warm & expressive' },
  { id: 'en-US-GuyNeural', name: 'Guy', desc: 'Natural conversational' },
  { id: 'en-US-JennyNeural', name: 'Jenny', desc: 'Clear & friendly' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher', desc: 'Deep & composed' }
];

/**
 * ChatGPT-style Full-Screen Voice-Only Live AI Mode
 * Uses local Web Audio VAD + MediaRecorder (no Chromium SpeechRecognition network spam)
 * and routes captured voice directly to the currently selected model.
 */
export function LiveAudioOverlay({ isOpen, onClose }) {
  const { selectedModel, activeTools, agentStatus, sendMessage, syncLiveTranscriptMessage } = useChat();
  const sendMessageRef = useRef(sendMessage);
  const syncMsgRef = useRef(syncLiveTranscriptMessage);
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);
  useEffect(() => {
    syncMsgRef.current = syncLiveTranscriptMessage;
  }, [syncLiveTranscriptMessage]);
  const initialAudioCfg = audioConfigService.getConfig();
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(Boolean(initialAudioCfg.isMuted));
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [duplexState, setDuplexState] = useState('IDLE'); // IDLE, LISTENING, THINKING, SPEAKING, INTERRUPTED
  const [voicePersona, setVoicePersona] = useState(initialAudioCfg.voicePersona || 'en-US-AriaNeural');
  const [sessionDuration, setSessionDuration] = useState(0);
  const [showConfig, setShowConfig] = useState(false);
  const [hardwareInfo, setHardwareInfo] = useState({
    hasNvidiaGpu: false,
    isCpuOnly: true,
    engineName: 'Kyutai Pocket TTS'
  });
  const [caption, setCaption] = useState('');
  const [userTranscript, setUserTranscript] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [audioDevices, setAudioDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState(initialAudioCfg.deviceId || '');
  const audioConfigRef = useRef(initialAudioCfg);
  const [isManualRecording, setIsManualRecording] = useState(false);
  const [activeTarget, setActiveTarget] = useState(() => providerService.getActiveTarget(selectedModel));
  const [audioInstances, setAudioInstances] = useState({ analyser: null, context: null });

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceNodeRef = useRef(null);
  const processorNodeRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const streamAbortRef = useRef(null);
  const activeAudioElRef = useRef(null);
  const activePlaybackResolveRef = useRef(null);
  const lastSpokenTextRef = useRef('');
  const historyRef = useRef([]);
  const timerRef = useRef(null);
  const duplexStateRef = useRef('IDLE');
  const isMutedRef = useRef(false);
  const isManualRecordingRef = useRef(false);
  const finishCaptureRef = useRef(null);
  const selectedModelRef = useRef(selectedModel);
  const activeToolsRef = useRef(activeTools);
  const pendingVoiceQuestionRef = useRef(null);
  const speechGenRef = useRef(0);
  const ttsFallbackTimerRef = useRef(null);
  const liveAssistMsgIdRef = useRef(null);
  const resetVadRef = useRef(null);
  const audioFrameWatchdogRef = useRef(null);
  const agentStatusRef = useRef(agentStatus);
  const voiceCommandQueueRef = useRef([]);
  const voiceQueueBusyRef = useRef(false);
  const voiceQueueEpochRef = useRef(0);

  useEffect(() => api.on('audio:whisper-progress', (progress) => {
    const status = whisperProgressText(progress);
    setCaption(status);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: status } }));
    }
  }), []);

  useEffect(() => {
    activeToolsRef.current = activeTools;
  }, [activeTools]);

  useEffect(() => {
    duplexStateRef.current = duplexState;
  }, [duplexState]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    agentStatusRef.current = agentStatus;
  }, [agentStatus]);

  useEffect(() => {
    return audioConfigService.subscribe((nextCfg) => {
      const prevDeviceId = audioConfigRef.current?.deviceId || '';
      audioConfigRef.current = nextCfg;
      if (nextCfg.voicePersona && nextCfg.voicePersona !== voicePersona) {
        setVoicePersona(nextCfg.voicePersona);
      }
      if (typeof nextCfg.isMuted === 'boolean' && nextCfg.isMuted !== isMutedRef.current) {
        setIsMuted(nextCfg.isMuted);
      }
      if ((nextCfg.deviceId || '') !== prevDeviceId) {
        setSelectedDeviceId(nextCfg.deviceId || '');
        if (isOpen) {
          initWebAudio(nextCfg.deviceId || '');
        }
      }
    });
  }, [isOpen, voicePersona]);

  useEffect(() => {
    selectedModelRef.current = selectedModel;
    setActiveTarget(providerService.getActiveTarget(selectedModel));
    return providerService.subscribe(() => {
      setActiveTarget(providerService.getActiveTarget(selectedModel));
    });
  }, [selectedModel]);

  useEffect(() => {
    const isElectronEnv = typeof window !== 'undefined' && Boolean(window.api?.sendMessage);
    if (typeof window !== 'undefined') {
      window.__openanchorAudioModeActive = Boolean(isOpen);
      window.__openanchorVoiceQuestionHandler = isOpen
        ? async ({ questions = [], signal } = {}) => {
          const answers = {};
          for (const q of questions) {
            if (signal?.aborted) {
              return { cancelled: true, answers };
            }
            const qText = formatDisplayValue(q?.question || q?.prompt || q?.label || 'Please clarify.');
            const opts = Array.isArray(q?.options)
              ? q.options.map((o) => (typeof o === 'string' ? o : formatDisplayValue(o.label || o.value || o)))
              : [];
            const optSuffix = opts.length > 0
              ? ` Options: ${opts.join(', ')}.`
              : q?.type === 'confirm'
                ? ' Please say yes or no.'
                : '';
            const spokenPrompt = `${qText}${optSuffix}`;

            if (audioConfigRef.current?.autoSpeakReplies !== false) {
              const qGen = ++speechGenRef.current;
              duplexStateRef.current = 'SPEAKING';
              setDuplexState('SPEAKING');
              setCaption(spokenPrompt);
              const qTts = await requestNeuralSpeech(spokenPrompt, {
                voice: voicePersona,
                rate: audioConfigRef.current?.speechRate || 1.0
              });
              if (qTts?.audioBase64) {
                await playNeuralSpeechBuffer(qTts.audioBase64, spokenPrompt, qTts.mimeType || 'audio/mp3', qGen);
              } else {
                reportLocalTtsUnavailable(spokenPrompt, qGen);
              }
            } else {
              duplexStateRef.current = 'LISTENING';
              setDuplexState('LISTENING');
              resetVadRef.current?.();
            }

            const spokenAnswer = await new Promise((resolve, reject) => {
              if (signal?.aborted) {
                reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
                return;
              }
              const onAbort = () => {
                if (pendingVoiceQuestionRef.current) {
                  pendingVoiceQuestionRef.current = null;
                }
                reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
              };
              signal?.addEventListener('abort', onAbort, { once: true });
              pendingVoiceQuestionRef.current = (ans) => {
                signal?.removeEventListener('abort', onAbort);
                resolve(ans);
              };
            });

            answers[q?.id || qText] = spokenAnswer;
          }
          return { cancelled: false, answers };
        }
        : null;
    }
    if (isOpen) {
      startSession();
      if (isElectronEnv && audioConfigRef.current?.showFloatingOrb !== false) {
        api.send('orb:show').catch(() => { });
        api.send('pip:update', { audioModeActive: true }).catch(() => { });
      }
    } else {
      stopSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: '' } }));
      }
      if (isElectronEnv) {
        api.send('orb:state', { phase: 'idle', statusText: 'IDLE' }).catch(() => { });
        api.send('orb:hide').catch(() => { });
        api.send('pip:update', { audioModeActive: false }).catch(() => { });
      }
    }
    return () => {
      stopSession();
      if (typeof window !== 'undefined') {
        window.__openanchorAudioModeActive = false;
        window.__openanchorVoiceQuestionHandler = null;
        window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: '' } }));
      }
      if (isElectronEnv) {
        api.send('orb:state', { phase: 'idle', statusText: 'IDLE' }).catch(() => { });
        api.send('orb:hide').catch(() => { });
        api.send('pip:update', { audioModeActive: false }).catch(() => { });
      }
    };
  }, [isOpen]);

  // Sync live audio duplex state directly to the floating Neural Orb
  useEffect(() => {
    if (typeof window === 'undefined' || !window.api?.sendMessage) return;
    if (!isOpen) {
      api.send('orb:state', { phase: 'idle', statusText: 'IDLE' }).catch(() => { });
      return;
    }
    if (isMuted) {
      api.send('orb:state', { phase: 'idle', statusText: 'MUTED' }).catch(() => { });
      return;
    }
    const phaseMap = {
      IDLE: { phase: 'idle', statusText: 'IDLE' },
      LISTENING: { phase: 'listening', statusText: isUserSpeaking ? 'HEARING...' : 'LISTENING' },
      THINKING: {
        phase: 'thinking',
        statusText: isUserSpeaking
          ? (agentStatus === 'running' ? 'TAKING OVER' : 'HEARING...')
          : 'THINKING'
      },
      SPEAKING: { phase: 'speaking', statusText: 'SPEAKING' },
      INTERRUPTED: { phase: 'listening', statusText: 'LISTENING' }
    };
    const mapped = phaseMap[duplexState] || { phase: 'listening', statusText: 'LISTENING' };
    api.send('orb:state', mapped).catch(() => { });
  }, [isOpen, isMuted, duplexState, isUserSpeaking, agentStatus]);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSessionDuration((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setSessionDuration(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive]);

  const transcribeLocally = async (wavBase64) => {
    if (!wavBase64) return { success: false, text: '' };
    try {
      const result = await api.send('audio:transcribe-local', {
        wavBase64,
        language: audioConfigRef.current?.sttLanguage || 'en',
        model: audioConfigRef.current?.whisperModel || 'base'
      });
      if (!result?.success) {
        return { success: false, text: '', error: result?.error || 'Local Whisper transcription failed.' };
      }
      return { ...result, text: String(result.text || '').trim() };
    } catch (error) {
      return {
        success: false,
        text: '',
        error: error?.message || 'Unable to start local Whisper transcription.'
      };
    }
  };

  const refreshAudioDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const all = await navigator.mediaDevices.enumerateDevices();
      const inputs = all.filter((d) => d.kind === 'audioinput');
      setAudioDevices(inputs);
      if (!selectedDeviceId && inputs.length > 0) {
        setSelectedDeviceId(inputs[0].deviceId);
      }
    } catch (_) { }
  };

  const teardownWebAudio = () => {
    finishCaptureRef.current = null;
    if (audioFrameWatchdogRef.current) {
      clearTimeout(audioFrameWatchdogRef.current);
      audioFrameWatchdogRef.current = null;
    }
    if (processorNodeRef.current) {
      try {
        processorNodeRef.current.port.onmessage = null;
        processorNodeRef.current.port.close();
        processorNodeRef.current.disconnect();
      } catch (_) { }
      processorNodeRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch (_) { }
      sourceNodeRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => { });
      audioContextRef.current = null;
    }
    setAudioInstances({ analyser: null, context: null });
    setMicLevel(0);
  };

  const initWebAudio = async (overrideDeviceId = selectedDeviceId) => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCaption('Microphone API is unavailable in this environment.');
        return;
      }

      teardownWebAudio();

      const audioConstraints = overrideDeviceId
        ? {
          deviceId: { exact: overrideDeviceId },
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
        : {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        };

      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      if (!stream.getAudioTracks().length) {
        setCaption('No microphone input device detected.');
        return;
      }
      mediaStreamRef.current = stream;
      refreshAudioDevices();

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;

      const source = ctx.createMediaStreamSource(stream);
      // 100 Hz - 7500 Hz preserves crisp consonants (s, sh, t, f) for Whisper/STT while cutting rumble
      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.value = 100;
      highpass.Q.value = 0.707;

      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 7500;
      lowpass.Q.value = 0.707;

      if (!ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') {
        throw new Error('AudioWorklet microphone capture is unavailable. Update OpenAnchor and restart it.');
      }
      const workletCode = `class OpenAnchorCaptureProcessor extends AudioWorkletProcessor {
        constructor() { super(); this.frame = new Float32Array(4096); this.offset = 0; }
        process(inputs, outputs) {
          const input = inputs[0] && inputs[0][0];
          const output = outputs[0] && outputs[0][0];
          if (output) { if (input) output.set(input); else output.fill(0); }
          if (input) {
            let sourceOffset = 0;
            while (sourceOffset < input.length) {
              const count = Math.min(input.length - sourceOffset, this.frame.length - this.offset);
              this.frame.set(input.subarray(sourceOffset, sourceOffset + count), this.offset);
              sourceOffset += count;
              this.offset += count;
              if (this.offset === this.frame.length) {
                const completedFrame = this.frame;
                this.frame = new Float32Array(4096);
                this.offset = 0;
                this.port.postMessage(completedFrame, [completedFrame.buffer]);
              }
            }
          }
          return true;
        }
      }
      registerProcessor('openanchor-capture-processor', OpenAnchorCaptureProcessor);`;
      const workletUrl = URL.createObjectURL(new Blob([workletCode], { type: 'application/javascript' }));
      try {
        await ctx.audioWorklet.addModule(workletUrl);
      } finally {
        URL.revokeObjectURL(workletUrl);
      }
      const processor = new AudioWorkletNode(ctx, 'openanchor-capture-processor', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        channelCount: 1,
        channelCountMode: 'explicit',
        outputChannelCount: [1]
      });
      // Tiny non-zero gain ensures Chromium continuously pulls mic frames without audible echo
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0.00001;

      source.connect(highpass);
      highpass.connect(lowpass);
      lowpass.connect(analyser);
      analyser.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(ctx.destination);

      sourceNodeRef.current = source;
      processorNodeRef.current = processor;
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      setAudioInstances({ analyser, context: ctx });

      const preRoll = [];
      const MAX_PRE_ROLL = 7;
      let capturedChunks = [];
      let isCapturing = false;
      let speechStartAt = 0;
      let lastVoiceAt = 0;
      let lastUiMeterAt = 0;
      let isFinalizing = false;
      let captureStartedWhileSpeaking = false;
      let captureStartedDuringThinking = false;
      let consecutiveSpeechFrames = 0;
      audioFrameWatchdogRef.current = setTimeout(() => {
        audioFrameWatchdogRef.current = null;
        const message = 'Microphone opened, but audio frames are not arriving. Check the selected input device and microphone permission.';
        setCaption(message);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: message } }));
        }
        api.send('orb:state', { phase: 'error', statusText: 'MIC NO DATA' }).catch(() => { });
      }, 2500);

      resetVadRef.current = () => {
        if (isCapturing || isFinalizing) {
          return;
        }
        consecutiveSpeechFrames = 0;
        isCapturing = false;
        capturedChunks = [];
        captureStartedWhileSpeaking = false;
        captureStartedDuringThinking = false;
        preRoll.length = 0;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => { });
        }
      };

      // Classify whether a frame is likely human vocal speech rather than music/noise
      const getSpeechEnergyThreshold = () => {
        const sens = audioConfigRef.current?.vadSensitivity || 'medium';
        return sens === 'high' ? 0.0007 : sens === 'low' ? 0.004 : 0.0015;
      };

      const isHumanSpeechFrame = (rms) => rms > getSpeechEnergyThreshold();

      const finalizeUtterance = async (wasManual = false) => {
        if (!isCapturing || isFinalizing) return;
        isCapturing = false;
        isFinalizing = true;
        isManualRecordingRef.current = false;
        setIsManualRecording(false);
        setIsUserSpeaking(false);

        const chunksToProcess = capturedChunks;
        capturedChunks = [];
        const duration = performance.now() - speechStartAt;

        if ((!wasManual && duration < 450) || chunksToProcess.length === 0) {
          captureStartedWhileSpeaking = false;
          const message = "I didn't catch enough speech. Please try again.";
          setCaption(message);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: message } }));
          }
          isFinalizing = false;
          return;
        }

        try {
          setDuplexState('THINKING');
          duplexStateRef.current = 'THINKING';
          setUserTranscript('Transcribing locally...');
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: 'Transcribing locally with Whisper...' } }));
          }
          const wavB64 = encodePcmWavBase64(chunksToProcess, ctx.sampleRate);
          const sttRes = await transcribeLocally(wavB64);

          if (!sttRes?.success) {
            setUserTranscript('');
            const message = `Local Whisper failed: ${sttRes?.error || 'transcription failed'}`;
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: message } }));
            }
            const outputStillPlaying = Boolean(
              (activeAudioElRef.current && !activeAudioElRef.current.paused)
            );
            const nextState = captureStartedWhileSpeaking && outputStillPlaying ? 'SPEAKING' : 'LISTENING';
            captureStartedWhileSpeaking = false;
            setCaption(message);
            setDuplexState(nextState);
            duplexStateRef.current = nextState;
            resetVadRef.current?.();
            isFinalizing = false;
            return;
          }

          const heard = String(sttRes.text || '').trim();
          const capturedDuringSpeech = captureStartedWhileSpeaking;
          const capturedDuringThinking = captureStartedDuringThinking;
          captureStartedWhileSpeaking = false;
          captureStartedDuringThinking = false;
          if (capturedDuringSpeech && isLikelySpeechEcho(heard, lastSpokenTextRef.current)) {
            setUserTranscript('');
            const outputStillPlaying = Boolean(
              (activeAudioElRef.current && !activeAudioElRef.current.paused)
            );
            const nextState = outputStillPlaying ? 'SPEAKING' : 'LISTENING';
            duplexStateRef.current = nextState;
            setDuplexState(nextState);
            resetVadRef.current?.();
            return;
          }
          const isHallucination = !heard || /^(?:\[.*\]|\(.*\)|thank\s*you\.?|thanks\s+for\s+watching\.?|you\.?|bye\.?|[.,!?]+)$/i.test(heard);
          const isTranscriptArtifact = isLikelyTranscriptionArtifact(heard);
          if (isHallucination || isTranscriptArtifact) {
            const outputStillPlaying = Boolean(
              (activeAudioElRef.current && !activeAudioElRef.current.paused)
            );
            const nextState = capturedDuringSpeech && outputStillPlaying ? 'SPEAKING' : 'LISTENING';
            setUserTranscript('');
            duplexStateRef.current = nextState;
            setDuplexState(nextState);
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('openanchor:voice-draft', {
                detail: { text: isHallucination
                  ? 'No speech was recognized. Check the mic level and selected microphone.'
                  : 'Speech was unclear. Try again closer to the microphone.' }
              }));
            }
            setCaption(
              isHallucination
                ? "I didn't catch any speech. Check the selected microphone and try again."
                : "I couldn't make out those words. Please speak a little closer to the microphone and try again."
            );
            resetVadRef.current?.();
            isFinalizing = false;
            return;
          }

          if (capturedDuringSpeech || (capturedDuringThinking && agentStatusRef.current === 'running')) {
            // Confirmed speech takes control from the current reply/task. Wait
            // for transcription first so room noise never cancels desktop work.
            await handleBargeIn();
          }

          setUserTranscript(heard);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: '' } }));
          }
          if (pendingVoiceQuestionRef.current) {
            const resolveVoiceQ = pendingVoiceQuestionRef.current;
            pendingVoiceQuestionRef.current = null;
            resolveVoiceQ(heard);
          } else {
            enqueueVoiceCommand(heard);
          }
        } catch (err) {
          setUserTranscript('');
          const message = `Voice transcription error: ${err.message || 'Unknown error'}`;
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: message } }));
          }
          const outputStillPlaying = Boolean(
            (activeAudioElRef.current && !activeAudioElRef.current.paused)
          );
          const nextState = captureStartedWhileSpeaking && outputStillPlaying ? 'SPEAKING' : 'LISTENING';
          captureStartedWhileSpeaking = false;
          captureStartedDuringThinking = false;
          setCaption(message);
          setDuplexState(nextState);
          duplexStateRef.current = nextState;
          resetVadRef.current?.();
        } finally {
          isFinalizing = false;
        }
      };

      finishCaptureRef.current = () => {
        if (!isCapturing) {
          isCapturing = true;
          speechStartAt = performance.now();
          lastVoiceAt = speechStartAt;
          capturedChunks = [...preRoll];
          setIsUserSpeaking(true);
        } else {
          finalizeUtterance(true);
        }
      };

      processor.port.onmessage = (event) => {
        if (!mediaStreamRef.current) return;
        if (audioFrameWatchdogRef.current) {
          clearTimeout(audioFrameWatchdogRef.current);
          audioFrameWatchdogRef.current = null;
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: 'Microphone active. Speak now.' } }));
          }
        }
        const input = event.data;
        const copy = new Float32Array(input.length);
        copy.set(input);

        let sum = 0;
        for (let i = 0; i < copy.length; i++) sum += copy[i] * copy[i];
        const rms = Math.sqrt(sum / copy.length);
        const now = performance.now();

        if (now - lastUiMeterAt > 80) {
          lastUiMeterAt = now;
          const pct = isMutedRef.current ? 0 : Math.min(100, Math.round(rms * 2800));
          setMicLevel(pct);
        }

        if (isMutedRef.current || isFinalizing) {
          if (isCapturing) {
            isCapturing = false;
            capturedChunks = [];
            setIsUserSpeaking(false);
          }
          preRoll.length = 0;
          consecutiveSpeechFrames = 0;
          return;
        }

        preRoll.push(copy);
        if (preRoll.length > MAX_PRE_ROLL) preRoll.shift();

        const speechDetected = isHumanSpeechFrame(rms);
        if (speechDetected) {
          consecutiveSpeechFrames += 1;
        } else {
          consecutiveSpeechFrames = 0;
        }

        const sustainThreshold = Math.max(0.0005, getSpeechEnergyThreshold() * 0.65);
        if (consecutiveSpeechFrames >= 2 || isManualRecordingRef.current) {
          if (!isCapturing && (
            duplexStateRef.current === 'LISTENING' ||
            duplexStateRef.current === 'THINKING' ||
            (duplexStateRef.current === 'SPEAKING' && audioConfigRef.current?.bargeInEnabled !== false) ||
            isManualRecordingRef.current
          )) {
            isCapturing = true;
            captureStartedWhileSpeaking = duplexStateRef.current === 'SPEAKING';
            captureStartedDuringThinking = duplexStateRef.current === 'THINKING' && agentStatusRef.current === 'running';
            setIsUserSpeaking(true);
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: 'Listening to your voice...' } }));
            }
            speechStartAt = now;
            lastVoiceAt = now;
            capturedChunks = [...preRoll];
          }
        }

        if (isCapturing && (speechDetected || rms > sustainThreshold)) {
          lastVoiceAt = now;
        }

        if (isCapturing) {
          capturedChunks.push(copy);

          if (!isManualRecordingRef.current && now - lastVoiceAt > 400) {
            finalizeUtterance(false);
          } else if (now - speechStartAt > 12000) {
            finalizeUtterance(isManualRecordingRef.current);
          }
        }
      };
    } catch (err) {
      console.warn('Microphone access unavailable:', err);
      const message = `Microphone capture failed: ${err.message || 'Permission denied'}`;
      setCaption(message);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('openanchor:voice-draft', { detail: { text: message } }));
      }
      api.send('orb:state', { phase: 'error', statusText: 'MIC ERROR' }).catch(() => { });
    }
  };

  const startSession = async () => {
    voiceQueueEpochRef.current += 1;
    voiceCommandQueueRef.current = [];
    setCaption('');
    setUserTranscript('');
    historyRef.current = [];
    // Load the local neural TTS & Whisper STT models while the user starts speaking,
    // so the first utterance does not pay the model startup cost.
    api.send('liveAudio:warmup', {
      whisperModel: audioConfigRef.current?.whisperModel || 'base'
    }).catch(() => { });
    try {
      const res = await api.send('liveAudio:start', {
        mode: 'live-audio-full-duplex',
        enableBargeIn: true,
        enableBackchanneling: true,
        persona: voicePersona
      });
      if (res?.hardware) {
        setHardwareInfo(res.hardware);
      }
    } catch (_) { }

    setIsActive(true);
    setDuplexState('LISTENING');
    duplexStateRef.current = 'LISTENING';
    initWebAudio();
  };

  const stopSession = async () => {
    voiceQueueEpochRef.current += 1;
    voiceCommandQueueRef.current = [];
    if (streamAbortRef.current) {
      try { streamAbortRef.current.abort(); } catch (_) { }
      streamAbortRef.current = null;
    }

    try {
      await api.send('liveAudio:stop');
    } catch (_) { }

    if (activeAudioElRef.current) {
      try {
        activeAudioElRef.current.pause();
        activeAudioElRef.current.currentTime = 0;
      } catch (_) { }
      activeAudioElRef.current = null;
    }
    try { window.speechSynthesis?.cancel(); } catch (_) { }
    activePlaybackResolveRef.current?.();
    activePlaybackResolveRef.current = null;

    teardownWebAudio();
    isManualRecordingRef.current = false;
    setIsManualRecording(false);
    if (pendingVoiceQuestionRef.current) {
      try {
        pendingVoiceQuestionRef.current.reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      } catch (_) { }
      pendingVoiceQuestionRef.current = null;
    }
    setIsActive(false);
    setDuplexState('IDLE');
    duplexStateRef.current = 'IDLE';
    setShowConfig(false);
  };

  const reportLocalTtsUnavailable = (text, gen = speechGenRef.current, keepDuplexState = false) => {
    if (gen !== speechGenRef.current) return Promise.resolve();
    const spoken = String(text || '');
    lastSpokenTextRef.current = spoken;
    if (ttsFallbackTimerRef.current) {
      clearTimeout(ttsFallbackTimerRef.current);
      ttsFallbackTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis && spoken.trim()) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(spoken);
        utter.rate = Number(audioConfigRef.current?.speechRate) || 1.0;
        return new Promise((resolve) => {
          let settled = false;
          const done = () => {
            if (settled) return;
            settled = true;
            if (gen === speechGenRef.current && !keepDuplexState) {
              duplexStateRef.current = 'LISTENING';
              setDuplexState('LISTENING');
              resetVadRef.current?.();
            }
            resolve();
          };
          utter.onend = done;
          utter.onerror = done;
          setTimeout(done, Math.min(30000, Math.max(4000, spoken.length * 120)));
          window.speechSynthesis.speak(utter);
        });
      } catch (_) {}
    }
    if (gen === speechGenRef.current) {
      setCaption('Voice synthesis is unavailable.');
      if (!keepDuplexState) {
        duplexStateRef.current = 'LISTENING';
        setDuplexState('LISTENING');
        resetVadRef.current?.();
      }
    }
    return Promise.resolve();
  };

  // Use only the local neural engine; never substitute an operating system voice.
  const requestNeuralSpeech = async (text, options) => {
    return api.send('liveAudio:speak', {
      text,
      options: { engine: 'kokoro-82m-onnx', ...options }
    }).catch(() => null);
  };

  const playNeuralSpeechBuffer = (b64, fallbackText, mimeType = 'audio/mp3', gen = speechGenRef.current, keepDuplexState = false) => {
    if (gen !== speechGenRef.current) return Promise.resolve();
    lastSpokenTextRef.current = String(fallbackText || '');
    return new Promise((resolve) => {
      let finished = false;
      let audio = null;
      const finishPlayback = () => {
        if (finished) return;
        finished = true;
        if (ttsFallbackTimerRef.current) {
          clearTimeout(ttsFallbackTimerRef.current);
          ttsFallbackTimerRef.current = null;
        }
        if (activeAudioElRef.current === audio) activeAudioElRef.current = null;
        if (activePlaybackResolveRef.current === finishPlayback) activePlaybackResolveRef.current = null;
        if (gen === speechGenRef.current && !keepDuplexState) {
          duplexStateRef.current = 'LISTENING';
          setDuplexState('LISTENING');
          resetVadRef.current?.();
        }
        resolve();
      };
      const fallback = async () => {
        if (finished) return;
        if (activeAudioElRef.current === audio) activeAudioElRef.current = null;
        if (activePlaybackResolveRef.current === finishPlayback) activePlaybackResolveRef.current = null;
        if (gen === speechGenRef.current) {
          await reportLocalTtsUnavailable(fallbackText, gen, keepDuplexState);
        }
        finishPlayback();
      };

      try {
        if (activeAudioElRef.current) {
          try {
            activeAudioElRef.current.pause();
            activeAudioElRef.current.currentTime = 0;
          } catch (_) { }
          activeAudioElRef.current = null;
        }
        audio = new Audio(`data:${mimeType || 'audio/mp3'};base64,${b64}`);
        audio.volume = 1.0;
        audio.playbackRate = Number(audioConfigRef.current?.speechRate) || 1.0;
        activeAudioElRef.current = audio;
        activePlaybackResolveRef.current = finishPlayback;
        audio.onended = finishPlayback;
        audio.onerror = () => { void fallback(); };
        ttsFallbackTimerRef.current = setTimeout(
          finishPlayback,
          Math.min(60000, Math.max(8000, (fallbackText?.length || 40) * 200))
        );
        audio.play().catch(() => { void fallback(); });
      } catch (_) {
        void fallback();
      }
    });
  };

  const handleBargeIn = async () => {
    try {
      speechGenRef.current += 1;
      if (ttsFallbackTimerRef.current) {
        clearTimeout(ttsFallbackTimerRef.current);
        ttsFallbackTimerRef.current = null;
      }
      if (streamAbortRef.current && !pendingVoiceQuestionRef.current) {
        try { streamAbortRef.current.abort(); } catch (_) { }
        streamAbortRef.current = null;
      }
      chatService.abortActiveRun();
      if (activeAudioElRef.current) {
        try {
          activeAudioElRef.current.pause();
          activeAudioElRef.current.currentTime = 0;
        } catch (_) { }
        activeAudioElRef.current = null;
      }
      try { window.speechSynthesis?.cancel(); } catch (_) { }
      activePlaybackResolveRef.current?.();
      activePlaybackResolveRef.current = null;

      // Immediately switch to LISTENING so interrupting words are captured with zero 700ms blind spot
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
      setCaption('Interrupted — listening...');
      api.send('liveAudio:interrupt').catch(() => { });
      setTimeout(() => {
        setCaption((prev) => (prev === 'Interrupted — listening...' ? '' : prev));
      }, 900);
    } catch (err) {
      console.error('Barge in failed:', err);
    }
  };

  const sendVoiceThroughChat = async (heardText) => {
    const cleanText = String(heardText || '').trim();
    if (isLikelyTranscriptionArtifact(cleanText)) {
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
      setUserTranscript('');
      setCaption("I couldn't hear a clear command. Please repeat it.");
      resetVadRef.current?.();
      return;
    }

    try {
      duplexStateRef.current = 'THINKING';
      setDuplexState('THINKING');

      const streamTts = {
        generation: ++speechGenRef.current,
        enabled: audioConfigRef.current?.autoSpeakReplies !== false,
        turn: null,
        cumulative: '',
        pending: '',
        suppressedTurns: new Set(),
        chunks: 0,
        playback: Promise.resolve()
      };
      const enqueueSpeechChunk = (chunk) => {
        if (!streamTts.enabled) return;
        const text = cleanSpeechText(chunk);
        if (!text) return;
        streamTts.chunks += 1;
        duplexStateRef.current = 'SPEAKING';
        setDuplexState('SPEAKING');
        const synthesis = requestNeuralSpeech(text, {
          voice: voicePersona,
          rate: audioConfigRef.current?.speechRate || 1.0
        });
        streamTts.playback = streamTts.playback.then(async () => {
          const ttsRes = await synthesis;
          if (streamTts.generation !== speechGenRef.current) return;
          if (ttsRes?.audioBase64) {
            await playNeuralSpeechBuffer(ttsRes.audioBase64, text, ttsRes.mimeType || 'audio/mp3', streamTts.generation, true);
          } else {
            await reportLocalTtsUnavailable(text, streamTts.generation, true);
          }
        }).catch((err) => {
          if (streamTts.generation === speechGenRef.current) {
            console.warn('[Live TTS] Speech chunk failed:', err?.message || err);
          }
        });
      };
      const acceptAssistantText = (cumulativeText, meta = {}) => {
        if (!streamTts.enabled || streamTts.generation !== speechGenRef.current) return;
        if (streamTts.turn !== meta.turn) {
          // A new model/tool turn starts a new speakable buffer. Any unfinished
          // preamble from the previous turn is discarded.
          streamTts.turn = meta.turn;
          streamTts.cumulative = '';
          streamTts.pending = '';
        }
        const rawText = String(meta.raw || '');
        const toolMarkup = /<\/?(?:tool_call|function|parameter)\b|```(?:tool_call|json)?[\s\S]*?["']tool["']\s*:|```tool_call|<\|(?:tool|function)_calls?\b|\bfunction\s*<function=|["']tool["']\s*:\s*["'][\w.-]+["']\s*,\s*["']action["']\s*:/i;
        if (toolMarkup.test(rawText) || toolMarkup.test(String(cumulativeText || ''))) {
          streamTts.suppressedTurns.add(meta.turn);
          streamTts.pending = '';
          return;
        }
        if (streamTts.suppressedTurns.has(meta.turn)) return;
        const visible = cleanSpeechText(cumulativeText);
        if (!visible) {
          streamTts.pending = '';
          return;
        }
        const delta = visible.startsWith(streamTts.cumulative)
          ? visible.slice(streamTts.cumulative.length)
          : '';
        streamTts.cumulative = visible;
        streamTts.pending += delta;
        setCaption(visible);

        const boundary = /[.!?।,;:](?:\s+|$)/g;
        let match;
        let consumed = 0;
        while ((match = boundary.exec(streamTts.pending)) !== null) {
          const end = boundary.lastIndex;
          const phrase = streamTts.pending.slice(consumed, end).trim();
          if (phrase) enqueueSpeechChunk(phrase);
          consumed = end;
        }
        if (consumed > 0) streamTts.pending = streamTts.pending.slice(consumed);

        // Start speech before a long sentence finishes, while keeping chunks
        // large enough for natural local synthesis.
        if (streamTts.pending.length > 76) {
          const cutAt = streamTts.pending.lastIndexOf(' ', 64);
          if (cutAt >= 42) {
            enqueueSpeechChunk(streamTts.pending.slice(0, cutAt));
            streamTts.pending = streamTts.pending.slice(cutAt + 1);
          }
        }
        if (meta.final && streamTts.pending.trim()) {
          enqueueSpeechChunk(streamTts.pending);
          streamTts.pending = '';
        }
      };

      // Route through ChatContext.sendMessage so user transcript, assistant reply,
      // and all tool/work execution blocks are recorded in the active chat UI.
      const assistantMsg = await sendMessageRef.current(cleanText, { onAssistantText: acceptAssistantText });
      if (!assistantMsg) {
        setUserTranscript(cleanText);
        setCaption(`I heard: “${cleanText}”. Chat did not start; check whether another task is still running, then try Send again.`);
        duplexStateRef.current = 'LISTENING';
        setDuplexState('LISTENING');
        resetVadRef.current?.();
        return;
      }
      const reply = String(assistantMsg?.content || '').trim();

      if (!reply || audioConfigRef.current?.autoSpeakReplies === false) {
        speechGenRef.current += 1;
        setCaption(reply);
        duplexStateRef.current = 'LISTENING';
        setDuplexState('LISTENING');
        resetVadRef.current?.();
        return;
      }

      setCaption(reply);
      if (streamTts.chunks === 0 && !streamTts.suppressedTurns.has(streamTts.turn)) {
        enqueueSpeechChunk(cleanSpeechText(reply) || reply);
      } else if (streamTts.pending.trim()) {
        enqueueSpeechChunk(streamTts.pending);
        streamTts.pending = '';
      }
      await streamTts.playback;
      if (streamTts.generation !== speechGenRef.current) return;
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
      resetVadRef.current?.();
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setCaption(`Voice chat error: ${err?.message || 'Unknown error'}`);
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
      resetVadRef.current?.();
    }
  };

  const enqueueVoiceCommand = (text) => {
    const command = String(text || '').trim();
    if (!command) return;
    if (voiceCommandQueueRef.current.length >= 4) {
      setCaption('Voice command queue is full. Wait for the current task to finish.');
      return;
    }
    voiceCommandQueueRef.current.push(command);
    if (agentStatusRef.current === 'running') {
      setCaption(`Queued voice command: ${command}`);
    }
    void drainVoiceCommandQueue();
  };

  const drainVoiceCommandQueue = async () => {
    if (voiceQueueBusyRef.current) return;
    voiceQueueBusyRef.current = true;
    const epoch = voiceQueueEpochRef.current;
    try {
      while (voiceCommandQueueRef.current.length > 0 && epoch === voiceQueueEpochRef.current) {
        const waitStarted = Date.now();
        let timedOut = false;
        while (agentStatusRef.current === 'running' || agentStatusRef.current === 'paused') {
          if (epoch !== voiceQueueEpochRef.current) break;
          if (Date.now() - waitStarted > 120_000) {
            setCaption('The current task is still running. Your voice command was not sent.');
            voiceCommandQueueRef.current.shift();
            timedOut = true;
            break;
          }
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        if (epoch !== voiceQueueEpochRef.current) break;
        if (timedOut) continue;
        const command = voiceCommandQueueRef.current.shift();
        if (!command) continue;
        if (duplexStateRef.current === 'SPEAKING') {
          await handleBargeIn();
        }
        await sendVoiceThroughChat(command);
      }
    } finally {
      voiceQueueBusyRef.current = false;
      if (voiceCommandQueueRef.current.length > 0 && agentStatusRef.current !== 'running') {
        setTimeout(() => { void drainVoiceCommandQueue(); }, 0);
      }
    }
  };

  const sendToLiveLlm = async ({ audioPayload = null, textPrompt = '' }) => {
    const target = providerService.getActiveTarget(selectedModelRef.current);
    if (!target || !target.provider || !target.model) {
      setCaption('No model configured. Add a provider in Settings first.');
      setDuplexState('LISTENING');
      return;
    }

    const cleanText = String(textPrompt || '').trim();
    if (!cleanText) {
      setCaption('No local transcript was produced. Please repeat the command.');
      setDuplexState('LISTENING');
      return;
    }

    // If AI asked a question via questionTool and is waiting for voice answer, resolve it directly
    if (pendingVoiceQuestionRef.current) {
      const answerText = cleanText;
      const pending = pendingVoiceQuestionRef.current;
      pendingVoiceQuestionRef.current = null;
      setUserTranscript(answerText || '(voice answer)');
      setDuplexState('THINKING');
      pending.resolve(answerText || 'yes');
      return;
    }

    if (streamAbortRef.current) {
      try { streamAbortRef.current.abort(); } catch (_) { }
    }
    const abortController = new AbortController();
    streamAbortRef.current = abortController;

    setDuplexState('THINKING');
    setUserTranscript(cleanText || 'Transcribing your voice...');
    setCaption('');

    const userContent = cleanText || 'Listen to the user audio and respond naturally.';
    const nextHistory = [...historyRef.current, { role: 'user', content: userContent }].slice(-10);
    const activeProject = fileService.getProjectRoot();
    const enabledVoiceTools = Array.isArray(activeToolsRef.current) && activeToolsRef.current.length > 0
      ? activeToolsRef.current
      : DEFAULT_ACTIVE_TOOLS;
    const installedSkills = await skillMarketplaceService.getInstalledSkills();
    const baseToolPrompt = buildProgressiveToolSystemPrompt(
      enabledVoiceTools,
      activeProject,
      userContent,
      installedSkills
    );
    const liveVoiceInstruction =
      'You are in Live Voice Mode. The user may speak English, Hindi, or mixed Hindi-English (Hinglish). Respond directly and concisely in the language they used. Do not print a transcript, transcription label, or language description. If the user asks for a desktop action, use the available tools and keep narration to a minimum.';
    const loopMessages = [
      {
        role: 'system',
        content: `${baseToolPrompt}\n${liveVoiceInstruction}`
      },
      ...nextHistory
    ];

    try {
      const assistMsgId = `msg-voice-assist-${Date.now()}`;
      liveAssistMsgIdRef.current = assistMsgId;
      let finalReply = '';
      const discoveredTools = new Set();
      for (let turn = 0; turn < 6; turn += 1) {
        if (abortController.signal.aborted) return;

        let turnRawText = '';
        let response;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: abortController.signal,
            body: JSON.stringify({
              provider: {
                type: target.provider.type,
                baseURL: target.provider.baseURL,
                apiKey: target.apiKey
              },
              model: target.model.id,
              messages: loopMessages,
              audio: null
            })
          });

          if (response.ok) break;
          const errPayload = await response.json().catch(() => ({}));
          const msg = errPayload.error || `HTTP ${response.status}`;
          if ((response.status === 429 || response.status === 503 || /high demand|try again later|rate limit/i.test(msg)) && attempt === 0) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
          throw new Error(msg);
        }

        if (response.body && typeof response.body.getReader === 'function') {
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || '';
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line.startsWith('data:')) continue;
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;
              const evt = JSON.parse(jsonStr);
              if (evt.error) throw new Error(evt.error);
              if (evt.delta) {
                turnRawText += evt.delta;
                const cleanPreview = stripToolCallBlocks(turnRawText.replace(/<think>[\s\S]*?<\/think>/gi, ''));
                if (cleanPreview) {
                  setCaption(cleanPreview);
                  syncMsgRef.current?.({ id: liveAssistMsgIdRef.current, role: 'assistant', content: cleanPreview, isExecuting: true });
                }
              }
            }
          }
        } else {
          const result = await response.json().catch(() => ({}));
          if (!result.success) throw new Error(result.error || 'Model request failed');
          turnRawText = result.content || '';
        }

        const calls = parseToolCalls(turnRawText);
        const discoveredAtTurnStart = new Set(discoveredTools);
        if (calls.length === 0) {
          let cleaned = stripToolCallBlocks(turnRawText.replace(/<think>[\s\S]*?<\/think>/gi, '')).trim();
          finalReply = cleaned;
          break;
        }

        const results = [];
        for (const tc of calls) {
          const toolAccess = processProgressiveToolCall(
            tc,
            enabledVoiceTools,
            discoveredTools,
            discoveredAtTurnStart,
            installedSkills
          );
          if (toolAccess.handled) {
            results.push(toolAccess.result);
            continue;
          }

          if (tc.tool === 'questionTool') {
            const p = tc.params;
            let rawQs = [];
            if (tc.action === 'askMultiple') {
              if (Array.isArray(p)) rawQs = Array.isArray(p[0]) ? p[0] : p;
              else if (p && typeof p === 'object') rawQs = Array.isArray(p.questions) ? p.questions : [p];
            } else if (Array.isArray(p)) {
              rawQs = [
                p[0] && typeof p[0] === 'object'
                  ? p[0]
                  : { question: p[0], type: p[1], options: p[2] }
              ];
            } else if (p && typeof p === 'object') {
              rawQs = [p];
            } else {
              rawQs = [{ question: String(p || 'Please clarify.') }];
            }

            const qaLines = [];
            for (const rawQ of rawQs) {
              if (abortController.signal.aborted) break;
              const qObj = typeof rawQ === 'string' ? { question: rawQ } : (rawQ || {});
              const qText = formatDisplayValue(qObj.question || qObj.prompt || qObj.label || 'Please clarify.');
              const opts = Array.isArray(qObj.options)
                ? qObj.options.map((o) => (typeof o === 'string' ? o : formatDisplayValue(o.label || o.value || o)))
                : [];
              const optSuffix = opts.length > 0
                ? ` Options: ${opts.join(', ')}.`
                : qObj.type === 'confirm'
                  ? ' Please say yes or no.'
                  : '';
              const spokenPrompt = `${qText}${optSuffix}`;

              const qGen = ++speechGenRef.current;
              duplexStateRef.current = 'SPEAKING';
              setDuplexState('SPEAKING');
              setCaption(spokenPrompt);

              const qTts = await requestNeuralSpeech(spokenPrompt, { voice: voicePersona });
              if (qGen === speechGenRef.current && !abortController.signal.aborted) {
                if (qTts?.audioBase64) {
                  await playNeuralSpeechBuffer(qTts.audioBase64, spokenPrompt, qTts.mimeType || 'audio/mp3', qGen);
                } else {
                reportLocalTtsUnavailable(spokenPrompt, qGen);
                }
              }

              const spokenAnswer = await new Promise((resolve, reject) => {
                if (abortController.signal.aborted) {
                  reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
                  return;
                }
                pendingVoiceQuestionRef.current = { resolve, reject, question: qText };
              });
              qaLines.push(`- "${qText}" → ${JSON.stringify(spokenAnswer)}`);
            }

            results.push(
              `[User Answer to questionTool]\n${qaLines.join('\n')}\nDo NOT repeat these questions; proceed directly with the task.`
            );
            continue;
          }

          setCaption(`Running ${tc.tool}.${tc.action}...`);
          const toolRes = await api.send('tool:execute', tc).catch((e) => ({ success: false, error: e.message }));
          const summary = toolRes?.success
            ? JSON.stringify(toolRes.result ?? toolRes).slice(0, 2000)
            : `Error: ${toolRes?.error || 'Tool execution failed'}`;
          results.push(`[Tool Result for ${tc.tool}.${tc.action}]\n${summary}`);
        }

        loopMessages.push({ role: 'assistant', content: turnRawText.trim() || '(tool_call)' });
        loopMessages.push({ role: 'user', content: results.join('\n\n') });
      }

      if (abortController.signal.aborted) return;

      const reply = finalReply || 'Done.';
      const spokenText = reply
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`#>~]/g, '')
        .replace(/\s+/g, ' ')
        .trim() || reply;
      historyRef.current = [...nextHistory, { role: 'assistant', content: reply }].slice(-10);
      if (liveAssistMsgIdRef.current) {
        syncMsgRef.current?.({
          id: liveAssistMsgIdRef.current,
          role: 'assistant',
          content: reply,
          isExecuting: false,
          save: true
        });
        liveAssistMsgIdRef.current = null;
      }

      if (audioConfigRef.current?.autoSpeakReplies === false) {
        setCaption(reply);
        duplexStateRef.current = 'LISTENING';
        setDuplexState('LISTENING');
        return;
      }

      const myGen = ++speechGenRef.current;
      duplexStateRef.current = 'SPEAKING';
      setDuplexState('SPEAKING');
      setCaption(reply);

      const ttsRes = await requestNeuralSpeech(spokenText, {
        voice: voicePersona,
        rate: audioConfigRef.current?.speechRate || 1.0
      });

      if (myGen !== speechGenRef.current || abortController.signal.aborted) return;

      if (ttsRes?.audioBase64) {
        await playNeuralSpeechBuffer(ttsRes.audioBase64, spokenText, ttsRes.mimeType || 'audio/mp3', myGen);
      } else {
        reportLocalTtsUnavailable(spokenText, myGen);
      }
    } catch (err) {
      if (err?.name === 'AbortError' || abortController.signal.aborted) return;
      setCaption(`Error (${target.model.name}): ${err.message}`);
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
    } finally {
      if (streamAbortRef.current === abortController) {
        streamAbortRef.current = null;
      }
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
    }
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      isManualRecordingRef.current = false;
      setIsManualRecording(false);
      setMicLevel(0);
    }
  };

  const toggleManualCapture = () => {
    if (isMuted) {
      toggleMute();
    }
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume().catch(() => { });
    }
    if (duplexStateRef.current === 'SPEAKING') {
      handleBargeIn();
    }
    if (!isManualRecordingRef.current) {
      isManualRecordingRef.current = true;
      setIsManualRecording(true);
      if (finishCaptureRef.current) finishCaptureRef.current();
    } else {
      isManualRecordingRef.current = false;
      setIsManualRecording(false);
      if (finishCaptureRef.current) finishCaptureRef.current();
    }
  };

  const handleDeviceChange = (deviceId) => {
    setSelectedDeviceId(deviceId);
    initWebAudio(deviceId);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getStatusLabel = () => {
    if (duplexState === 'THINKING') return 'Thinking...';
    if (duplexState === 'SPEAKING') return 'Speaking';
    if (duplexState === 'INTERRUPTED') return 'Interrupted';
    if (isMuted) return 'Microphone muted';
    if (isUserSpeaking) return 'Hearing you...';
    return 'Listening';
  };

  const selectedVoice = VOICE_OPTIONS.find((v) => v.id === voicePersona) || VOICE_OPTIONS[0];
  const modelLabel = activeTarget?.model?.name || 'No Model Selected';
  const isElectron = typeof window !== 'undefined' && Boolean(window.api?.sendMessage);

  // In Electron desktop mode, the floating Neural Orb replaces the full-screen Live Mode overlay
  if (!isOpen || isElectron) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'radial-gradient(circle at 50% 42%, #0f172a 0%, #07090f 65%, #040508 100%)',
        color: '#f8fafc',
        fontFamily: 'inherit',
        userSelect: 'none'
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: isElectron ? '46px 28px 16px' : '20px 28px',
          position: 'relative',
          zIndex: 2,
          WebkitAppRegion: 'drag'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '7px 14px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(12px)',
            fontSize: '13px',
            color: 'rgba(248, 250, 252, 0.85)'
          }}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: !activeTarget?.model
                ? '#f59e0b'
                : isMuted
                  ? '#64748b'
                  : duplexState === 'SPEAKING'
                    ? '#818cf8'
                    : '#38bdf8',
              boxShadow: isMuted
                ? 'none'
                : `0 0 8px ${duplexState === 'SPEAKING' ? '#818cf8' : '#38bdf8'}`
            }}
          />
          <span style={{ fontWeight: 500 }}>{modelLabel}</span>
          <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>•</span>
          <span style={{ color: 'rgba(248, 250, 252, 0.6)' }}>{selectedVoice.name}</span>
          <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>•</span>
          <span style={{ fontVariantNumeric: 'tabular-nums', color: 'rgba(248, 250, 252, 0.55)' }}>
            {formatTime(sessionDuration)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative', WebkitAppRegion: 'no-drag' }}>
          <button
            type="button"
            onClick={() => setShowConfig((prev) => !prev)}
            title="Voice settings"
            aria-label="Voice settings"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: showConfig ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.05)',
              color: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <Settings size={18} />
          </button>

          <button
            type="button"
            onClick={onClose}
            title="Close voice mode"
            aria-label="Close voice mode"
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              color: '#e2e8f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>

          {showConfig && (
            <div
              style={{
                position: 'absolute',
                top: '50px',
                right: 0,
                width: '270px',
                padding: '14px',
                borderRadius: '16px',
                backgroundColor: 'rgba(15, 23, 42, 0.94)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 20px 45px rgba(0, 0, 0, 0.6)',
                zIndex: 10
              }}
            >
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: 'rgba(248, 250, 252, 0.7)',
                  marginBottom: '10px'
                }}
              >
                Voice
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {VOICE_OPTIONS.map((voice) => {
                  const selected = voice.id === voicePersona;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => {
                        setVoicePersona(voice.id);
                        setShowConfig(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 11px',
                        borderRadius: '10px',
                        border: selected
                          ? '1px solid rgba(56, 189, 248, 0.45)'
                          : '1px solid transparent',
                        backgroundColor: selected
                          ? 'rgba(56, 189, 248, 0.12)'
                          : 'rgba(255, 255, 255, 0.03)',
                        color: '#f8fafc',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 500 }}>{voice.name}</div>
                        <div style={{ fontSize: '11px', color: 'rgba(248, 250, 252, 0.5)' }}>
                          {voice.desc}
                        </div>
                      </div>
                      {selected && <Check size={15} color="#38bdf8" />}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'rgba(248, 250, 252, 0.7)',
                    marginBottom: '6px'
                  }}
                >
                  Microphone
                </div>
                <select
                  value={selectedDeviceId}
                  onChange={(e) => handleDeviceChange(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '7px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    color: '#f8fafc',
                    fontSize: '11px',
                    outline: 'none'
                  }}
                >
                  {audioDevices.length === 0 ? (
                    <option value="">Default Microphone</option>
                  ) : (
                    audioDevices.map((d, idx) => (
                      <option key={d.deviceId || idx} value={d.deviceId} style={{ backgroundColor: '#0f172a' }}>
                        {d.label || `Microphone ${idx + 1}`}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: 'rgba(248, 250, 252, 0.55)'
                }}
              >
                <span>STT / TTS</span>
                <span style={{ color: '#94a3b8', fontWeight: 500 }}>
                  PersonaPlex Live Voice • Neural TTS
                </span>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Center Orb & Voice Status */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          gap: '24px'
        }}
      >
        <div
          onClick={duplexState === 'SPEAKING' ? handleBargeIn : undefined}
          title={duplexState === 'SPEAKING' ? 'Tap to interrupt' : undefined}
          style={{ cursor: duplexState === 'SPEAKING' ? 'pointer' : 'default' }}
        >
          <LiquidOrbVisualizer
            analyserNode={audioInstances.analyser}
            audioContext={audioInstances.context}
            duplexState={duplexState === 'THINKING' ? 'SPEAKING' : duplexState}
            isMuted={isMuted}
            size={300}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            minHeight: '60px',
            maxWidth: '560px',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '16px',
              fontWeight: 500,
              letterSpacing: '-0.01em',
              color:
                duplexState === 'INTERRUPTED'
                  ? '#fda4af'
                  : isMuted
                    ? 'rgba(248, 250, 252, 0.5)'
                    : 'rgba(248, 250, 252, 0.9)'
            }}
          >
            {duplexState === 'THINKING' && <Loader size={15} className="spin" />}
            <span>{getStatusLabel()}</span>
          </div>

          {/* Live Mic Input Level Meter */}
          <div
            title="Microphone input level"
            style={{
              width: '140px',
              height: '4px',
              borderRadius: '9999px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                width: `${micLevel}%`,
                height: '100%',
                borderRadius: '9999px',
                backgroundColor: isUserSpeaking ? '#38bdf8' : '#64748b',
                transition: 'width 80ms linear'
              }}
            />
          </div>

          {userTranscript && (
            <p
              style={{
                margin: 0,
                fontSize: '13px',
                lineHeight: 1.4,
                color: '#7dd3fc',
                maxWidth: '520px'
              }}
            >
              You: “{userTranscript}”
            </p>
          )}

          {caption ? (
            <p
              style={{
                margin: 0,
                fontSize: '14px',
                lineHeight: 1.55,
                maxHeight: '110px',
                overflowY: 'auto',
                color: 'rgba(248, 250, 252, 0.62)'
              }}
            >
              {caption}
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: '13px', color: 'rgba(248, 250, 252, 0.35)' }}>
              {activeTarget?.model
                ? 'Speak naturally anytime'
                : 'Select or configure a model in Settings to use Voice Mode'}
            </p>
          )}
        </div>
      </main>

      {/* Bottom Voice-Only Circular Dock */}
      <footer
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '22px',
          padding: '24px 28px 38px'
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={toggleMute}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              border: isMuted
                ? '1px solid rgba(244, 63, 94, 0.45)'
                : '1px solid rgba(255, 255, 255, 0.12)',
              backgroundColor: isMuted ? 'rgba(244, 63, 94, 0.18)' : 'rgba(255, 255, 255, 0.08)',
              color: isMuted ? '#fda4af' : '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(12px)'
            }}
          >
            {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
          </button>
          <span style={{ fontSize: '12px', color: 'rgba(248, 250, 252, 0.5)' }}>
            {isMuted ? 'Unmute' : 'Mute'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={toggleManualCapture}
            title={isManualRecording ? 'Send recorded voice' : 'Tap to speak & send'}
            aria-label={isManualRecording ? 'Send recorded voice' : 'Tap to speak & send'}
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              border: isManualRecording
                ? '1px solid rgba(56, 189, 248, 0.7)'
                : '1px solid rgba(255, 255, 255, 0.12)',
              backgroundColor: isManualRecording
                ? 'rgba(56, 189, 248, 0.28)'
                : 'rgba(255, 255, 255, 0.08)',
              color: isManualRecording ? '#7dd3fc' : '#f8fafc',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(12px)'
            }}
          >
            <Send size={20} />
          </button>
          <span style={{ fontSize: '12px', color: 'rgba(248, 250, 252, 0.5)' }}>
            {isManualRecording ? 'Send' : 'Speak'}
          </span>
        </div>

        {duplexState === 'SPEAKING' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={handleBargeIn}
              title="Interrupt AI"
              aria-label="Interrupt AI"
              style={{
                width: '58px',
                height: '58px',
                borderRadius: '50%',
                border: '1px solid rgba(251, 146, 60, 0.45)',
                backgroundColor: 'rgba(251, 146, 60, 0.18)',
                color: '#fdba74',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(12px)'
              }}
            >
              <Hand size={22} />
            </button>
            <span style={{ fontSize: '12px', color: 'rgba(248, 250, 252, 0.5)' }}>Interrupt</span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onClose}
            title="End voice mode"
            aria-label="End voice mode"
            style={{
              width: '58px',
              height: '58px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: '#ef4444',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(239, 68, 68, 0.35)'
            }}
          >
            <X size={24} />
          </button>
          <span style={{ fontSize: '12px', color: 'rgba(248, 250, 252, 0.5)' }}>End</span>
        </div>
      </footer>
    </div>
  );
}
