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
import { useChat } from '../../hooks/useChat';
import { providerService } from '../../services/providerService';
import { fileService } from '../../services/fileService';
import { buildToolSystemPrompt, parseToolCalls, stripToolCallBlocks } from '../../utils/toolLoop';
import { LiquidOrbVisualizer } from './LiquidOrbVisualizer';

const API_BASE_URL = ((typeof window !== 'undefined' ? window.api?.apiBaseUrl : '') || import.meta?.env?.VITE_AUTH_API_URL || 'http://localhost:3001').replace(/\/$/, '');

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
  const { selectedModel, activeTools } = useChat();
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isUserSpeaking, setIsUserSpeaking] = useState(false);
  const [duplexState, setDuplexState] = useState('IDLE'); // IDLE, LISTENING, THINKING, SPEAKING, INTERRUPTED
  const [voicePersona, setVoicePersona] = useState('en-US-AriaNeural');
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
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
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
    selectedModelRef.current = selectedModel;
    setActiveTarget(providerService.getActiveTarget(selectedModel));
    return providerService.subscribe(() => {
      setActiveTarget(providerService.getActiveTarget(selectedModel));
    });
  }, [selectedModel]);

  useEffect(() => {
    if (isOpen) {
      startSession();
      if (typeof window !== 'undefined' && window.api?.sendMessage) {
        window.api.sendMessage('window:setTheme', {
          mode: 'dark',
          backgroundColor: '#07090f',
          symbolColor: '#f8fafc'
        }).catch(() => {});
      }
    } else {
      stopSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('app:sync-window-theme'));
      }
    }
    return () => {
      stopSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('app:sync-window-theme'));
      }
    };
  }, [isOpen]);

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

  const encodePcmWavBase64 = (floatChunks, inputSampleRate) => {
    let totalLen = 0;
    for (const c of floatChunks) totalLen += c.length;
    if (totalLen === 0) return '';

    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of floatChunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    const targetRate = 16000;
    let samples = merged;
    if (inputSampleRate && inputSampleRate !== targetRate) {
      const ratio = inputSampleRate / targetRate;
      const outLen = Math.max(1, Math.floor(merged.length / ratio));
      samples = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) {
        const start = Math.floor(i * ratio);
        const end = Math.min(merged.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
        let sum = 0;
        for (let j = start; j < end; j++) sum += merged[j];
        samples[i] = sum / (end - start);
      }
    }

    // Peak-normalize quiet laptop mics for clear speech recognition
    let peak = 0;
    for (let i = 0; i < samples.length; i++) {
      const a = Math.abs(samples[i]);
      if (a > peak) peak = a;
    }
    if (peak > 0.004) {
      const gain = Math.min(18, 0.85 / peak);
      if (gain > 1.05) {
        for (let i = 0; i < samples.length; i++) {
          samples[i] *= gain;
        }
      }
    }

    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (pos, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
    };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true); // byte rate
    view.setUint16(32, 2, true); // block align
    view.setUint16(34, 16, true); // bits per sample
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);

    let pos = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      pos += 2;
    }

    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  };

  const transcribeLocalWav = async (wavBase64) => {
    if (!wavBase64) return { success: false, text: '' };
    if (typeof window !== 'undefined' && window.api?.sendMessage) {
      return await api.send('liveAudio:transcribeWav', { wavBase64 });
    }
    const res = await fetch(`${API_BASE_URL}/api/audio/transcribe-local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wavBase64 })
    });
    return await res.json().catch(() => ({ success: false, error: `HTTP ${res.status}` }));
  };

  const transcribeBestAvailable = async (wavBase64) => {
    if (!wavBase64) return { success: false, text: '' };
    const configured = providerService.getConfiguredProviders();
    const active = providerService.getActiveTarget(selectedModelRef.current);
    const geminiProv = configured.find(
      (p) => p.type === 'gemini' && p.status !== 'error' && providerService.getApiKey(p.id)
    );
    const whisperProv = configured.find(
      (p) =>
        p.status !== 'error' &&
        providerService.getApiKey(p.id) &&
        (p.baseURL?.includes('groq.com') || p.baseURL?.includes('openai.com'))
    );

    const candidates = [];
    if (geminiProv) {
      const geminiModel =
        active?.provider?.id === geminiProv.id && active?.model?.id
          ? active.model.id
          : geminiProv.models?.find((m) => /flash|pro/i.test(m.id))?.id ||
            geminiProv.models?.[0]?.id ||
            'gemini-2.5-flash';
      candidates.push({ prov: geminiProv, model: geminiModel });
    }
    if (whisperProv) {
      candidates.push({ prov: whisperProv, model: whisperProv.models?.[0]?.id });
    }

    for (const { prov, model } of candidates) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/audio/transcribe-whisper`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            wavBase64,
            provider: {
              type: prov.type,
              baseURL: prov.baseURL,
              apiKey: providerService.getApiKey(prov.id)
            },
            model
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data?.success) {
          return data;
        }
      } catch (_) {}
    }

    return await transcribeLocalWav(wavBase64);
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
    } catch (_) {}
  };

  const teardownWebAudio = () => {
    finishCaptureRef.current = null;
    if (processorNodeRef.current) {
      try {
        processorNodeRef.current.onaudioprocess = null;
        processorNodeRef.current.disconnect();
      } catch (_) {}
      processorNodeRef.current = null;
    }
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch (_) {}
      sourceNodeRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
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

      const processor = ctx.createScriptProcessor(4096, 1, 1);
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
      const MAX_PRE_ROLL = 4;
      let capturedChunks = [];
      let isCapturing = false;
      let speechStartAt = 0;
      let lastVoiceAt = 0;
      let lastUiMeterAt = 0;
      let lastInterimAt = 0;
      let isInterimBusy = false;
      let isFinalizing = false;
      let noiseFloor = 0.0012;
      let consecutiveSpeechFrames = 0;

      // Classify whether a frame is likely human vocal speech rather than music/noise
      const isHumanSpeechFrame = (samples, sampleRate, rms) => {
        const dynamicThreshold = Math.max(0.0024, noiseFloor * 2.1);
        if (rms <= dynamicThreshold) return false;

        // 1) Zero-Crossing Rate (ZCR) check: reject sub-bass/rumble (<0.012) & hiss/cymbals (>0.28)
        let zeroCrossings = 0;
        for (let i = 1; i < samples.length; i++) {
          if ((samples[i - 1] >= 0 && samples[i] < 0) || (samples[i - 1] < 0 && samples[i] >= 0)) {
            zeroCrossings++;
          }
        }
        const zcr = zeroCrossings / samples.length;
        if (zcr < 0.01 || zcr > 0.3) return false;

        // 2) Normalized autocorrelation in human fundamental pitch range (75 Hz - 380 Hz)
        const step = 4;
        const dsLen = Math.min(512, Math.floor(samples.length / step));
        const minLag = Math.max(2, Math.floor(sampleRate / 380 / step));
        const maxLag = Math.min(dsLen - 2, Math.floor(sampleRate / 75 / step));

        let energy = 0;
        for (let i = 0; i < dsLen; i++) {
          const v = samples[i * step];
          energy += v * v;
        }
        if (energy <= 1e-9) return false;

        let bestNormCorr = 0;
        for (let lag = minLag; lag <= maxLag; lag++) {
          let corr = 0;
          for (let i = 0; i < dsLen - lag; i++) {
            corr += samples[i * step] * samples[(i + lag) * step];
          }
          const norm = corr / energy;
          if (norm > bestNormCorr) bestNormCorr = norm;
        }

        // Voiced human speech harmonic periodicity threshold (relaxed for softer / bilingual speech)
        return bestNormCorr >= 0.24;
      };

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

        if ((!wasManual && duration < 200) || chunksToProcess.length === 0) {
          isFinalizing = false;
          return;
        }

        try {
          setDuplexState('THINKING');
          duplexStateRef.current = 'THINKING';
          setUserTranscript('Transcribing...');
          const wavB64 = encodePcmWavBase64(chunksToProcess, ctx.sampleRate);
          const sttRes = await transcribeBestAvailable(wavB64);

          if (!sttRes?.success) {
            setCaption(sttRes?.error || 'Local speech recognition failed.');
            setDuplexState('LISTENING');
            duplexStateRef.current = 'LISTENING';
            isFinalizing = false;
            return;
          }

          const heard = String(sttRes.text || '').trim();
          if (!heard) {
            setUserTranscript('');
            setCaption(wasManual ? "Didn't catch any words. Try speaking again." : '');
            setDuplexState('LISTENING');
            duplexStateRef.current = 'LISTENING';
            isFinalizing = false;
            return;
          }

          setUserTranscript(heard);
          await sendToLiveLlm({ textPrompt: heard });
        } catch (err) {
          setCaption(`Voice transcription error: ${err.message || 'Unknown error'}`);
          setDuplexState('LISTENING');
          duplexStateRef.current = 'LISTENING';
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

      processor.onaudioprocess = (event) => {
        if (!mediaStreamRef.current) return;
        const input = event.inputBuffer.getChannelData(0);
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

        if (isMutedRef.current || isFinalizing || duplexStateRef.current === 'THINKING') {
          if (isCapturing) {
            isCapturing = false;
            capturedChunks = [];
            setIsUserSpeaking(false);
          }
          return;
        }

        preRoll.push(copy);
        if (preRoll.length > MAX_PRE_ROLL) preRoll.shift();

        const speechDetected = isHumanSpeechFrame(copy, ctx.sampleRate, rms);
        if (!isCapturing && !speechDetected) {
          noiseFloor = noiseFloor * 0.95 + rms * 0.05;
        }

        if (speechDetected) {
          consecutiveSpeechFrames += 1;
        } else {
          consecutiveSpeechFrames = 0;
        }

        const sustainThreshold = Math.max(0.0022, noiseFloor * 1.7);
        if (consecutiveSpeechFrames >= 2 || isManualRecordingRef.current) {
          if (duplexStateRef.current === 'SPEAKING' && consecutiveSpeechFrames >= 2) {
            handleBargeIn();
          }
          if (!isCapturing && (duplexStateRef.current === 'LISTENING' || isManualRecordingRef.current)) {
            isCapturing = true;
            setIsUserSpeaking(true);
            speechStartAt = now;
            lastVoiceAt = now;
            lastInterimAt = now;
            capturedChunks = [...preRoll];
          }
        }

        if (isCapturing && (speechDetected || rms > sustainThreshold)) {
          lastVoiceAt = now;
        }

        if (isCapturing) {
          capturedChunks.push(copy);

          // Real-time partial transcription every ~1.5s while speaking
          if (now - lastInterimAt > 1500 && !isInterimBusy && capturedChunks.length > 0) {
            lastInterimAt = now;
            isInterimBusy = true;
            const snapshot = [...capturedChunks];
            const wavB64 = encodePcmWavBase64(snapshot, ctx.sampleRate);
            transcribeLocalWav(wavB64)
              .then((res) => {
                if (isCapturing && res?.success && res.text) {
                  setUserTranscript(`${res.text}...`);
                }
              })
              .catch(() => {})
              .finally(() => {
                isInterimBusy = false;
              });
          }

          if (!isManualRecordingRef.current && now - lastVoiceAt > 780) {
            finalizeUtterance(false);
          } else if (now - speechStartAt > 12000) {
            finalizeUtterance(isManualRecordingRef.current);
          }
        }
      };
    } catch (err) {
      console.warn('Microphone access unavailable:', err);
      setCaption(`Microphone unavailable: ${err.message || 'Permission denied'}`);
    }
  };

  const startSession = async () => {
    setCaption('');
    setUserTranscript('');
    historyRef.current = [];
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
    } catch (_) {}

    setIsActive(true);
    setDuplexState('LISTENING');
    duplexStateRef.current = 'LISTENING';
    initWebAudio();
  };

  const stopSession = async () => {
    if (streamAbortRef.current) {
      try { streamAbortRef.current.abort(); } catch (_) {}
      streamAbortRef.current = null;
    }

    try {
      window.speechSynthesis?.cancel();
      await api.send('liveAudio:stop');
    } catch (_) {}

    if (activeAudioElRef.current) {
      try {
        activeAudioElRef.current.pause();
        activeAudioElRef.current.currentTime = 0;
      } catch (_) {}
      activeAudioElRef.current = null;
    }

    teardownWebAudio();
    isManualRecordingRef.current = false;
    setIsManualRecording(false);
    if (pendingVoiceQuestionRef.current) {
      try {
        pendingVoiceQuestionRef.current.reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      } catch (_) {}
      pendingVoiceQuestionRef.current = null;
    }
    setIsActive(false);
    setDuplexState('IDLE');
    duplexStateRef.current = 'IDLE';
    setShowConfig(false);
  };

  const speakWithBrowserFallback = (text, gen = speechGenRef.current) => {
    if (gen !== speechGenRef.current) return;
    if (ttsFallbackTimerRef.current) {
      clearTimeout(ttsFallbackTimerRef.current);
      ttsFallbackTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        let done = false;
        const finish = () => {
          if (done || gen !== speechGenRef.current) return;
          done = true;
          if (ttsFallbackTimerRef.current) {
            clearTimeout(ttsFallbackTimerRef.current);
            ttsFallbackTimerRef.current = null;
          }
          duplexStateRef.current = 'LISTENING';
          setDuplexState('LISTENING');
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
        // Safety fallback in case Chromium/Electron speechSynthesis stalls without firing onend
        ttsFallbackTimerRef.current = setTimeout(finish, Math.min(18000, Math.max(3000, text.length * 90)));
        return;
      } catch (_) {}
    }
    ttsFallbackTimerRef.current = setTimeout(() => {
      if (gen !== speechGenRef.current) return;
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
    }, 3000);
  };

  const playNeuralSpeechBuffer = async (b64, fallbackText, mimeType = 'audio/mp3', gen = speechGenRef.current) => {
    if (gen !== speechGenRef.current) return;
    try {
      if (activeAudioElRef.current) {
        try {
          activeAudioElRef.current.pause();
          activeAudioElRef.current.currentTime = 0;
        } catch (_) {}
        activeAudioElRef.current = null;
      }

      const audio = new Audio(`data:${mimeType || 'audio/mp3'};base64,${b64}`);
      audio.volume = 1.0;
      activeAudioElRef.current = audio;

      audio.onended = () => {
        activeAudioElRef.current = null;
        if (gen !== speechGenRef.current) return;
        duplexStateRef.current = 'LISTENING';
        setDuplexState('LISTENING');
      };

      audio.onerror = () => {
        activeAudioElRef.current = null;
        if (gen !== speechGenRef.current) return;
        speakWithBrowserFallback(fallbackText, gen);
      };

      if (gen !== speechGenRef.current) return;
      await audio.play();
    } catch (_) {
      if (gen === speechGenRef.current) {
        speakWithBrowserFallback(fallbackText, gen);
      }
    }
  };

  const handleBargeIn = async () => {
    try {
      speechGenRef.current += 1;
      if (ttsFallbackTimerRef.current) {
        clearTimeout(ttsFallbackTimerRef.current);
        ttsFallbackTimerRef.current = null;
      }
      if (streamAbortRef.current && !pendingVoiceQuestionRef.current) {
        try { streamAbortRef.current.abort(); } catch (_) {}
        streamAbortRef.current = null;
      }
      window.speechSynthesis?.cancel();
      if (activeAudioElRef.current) {
        try {
          activeAudioElRef.current.pause();
          activeAudioElRef.current.currentTime = 0;
        } catch (_) {}
        activeAudioElRef.current = null;
      }

      // Immediately switch to LISTENING so interrupting words are captured with zero 700ms blind spot
      duplexStateRef.current = 'LISTENING';
      setDuplexState('LISTENING');
      setCaption('Interrupted — listening...');
      api.send('liveAudio:interrupt').catch(() => {});
      setTimeout(() => {
        setCaption((prev) => (prev === 'Interrupted — listening...' ? '' : prev));
      }, 900);
    } catch (err) {
      console.error('Barge in failed:', err);
    }
  };

  const sendToLiveLlm = async ({ audioPayload = null, textPrompt = '' }) => {
    const target = providerService.getActiveTarget(selectedModelRef.current);
    if (!target || !target.provider || !target.model) {
      setCaption('No model configured. Add a provider in Settings first.');
      setDuplexState('LISTENING');
      return;
    }

    let cleanText = String(textPrompt || '').trim();
    if (!cleanText && target.provider.type !== 'gemini' && audioPayload?.data) {
      // If SpeechRecognition is unavailable (e.g. Electron), transcribe via a configured Gemini provider if present
      const geminiProv = providerService
        .getConfiguredProviders()
        .find((p) => p.type === 'gemini' && p.status !== 'error' && providerService.getApiKey(p.id));
      if (geminiProv) {
        try {
          setDuplexState('THINKING');
          setCaption('Transcribing voice...');
          const sttRes = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: {
                type: 'gemini',
                baseURL: geminiProv.baseURL,
                apiKey: providerService.getApiKey(geminiProv.id)
              },
              model: geminiProv.models?.[0]?.id || 'gemini-2.0-flash',
              messages: [{ role: 'user', content: 'Transcribe the user audio verbatim as plain text. The user may speak English, Hindi, or mixed Hindi-English (Hinglish). Output only the transcript.' }],
              audio: audioPayload
            })
          });
          const sttData = await sttRes.json().catch(() => ({}));
          if (sttRes.ok && sttData?.success && sttData.content) {
            cleanText = sttData.content.trim();
          }
        } catch (_) {}
      }
    }

    if (!cleanText && target.provider.type !== 'gemini') {
      setCaption(`Voice audio requires a Google Gemini model (or SpeechRecognition support) for ${target.model.name}.`);
      setDuplexState('LISTENING');
      return;
    }

    // If AI asked a question via questionTool and is waiting for voice answer, resolve it directly
    if (pendingVoiceQuestionRef.current) {
      let answerText = cleanText;
      if (!answerText && audioPayload?.data && target.provider.type === 'gemini') {
        try {
          setDuplexState('THINKING');
          setCaption('Transcribing your answer...');
          const sttRes = await fetch(`${API_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              provider: {
                type: target.provider.type,
                baseURL: target.provider.baseURL,
                apiKey: target.apiKey
              },
              model: target.model.id,
              messages: [{ role: 'user', content: 'Transcribe the user audio verbatim as plain text. The user may speak English, Hindi, or mixed Hindi-English (Hinglish). Output only the transcript.' }],
              audio: audioPayload
            })
          });
          const sttData = await sttRes.json().catch(() => ({}));
          if (sttRes.ok && sttData?.success && sttData.content) {
            answerText = sttData.content.trim();
          }
        } catch (_) {}
      }
      const pending = pendingVoiceQuestionRef.current;
      pendingVoiceQuestionRef.current = null;
      setUserTranscript(answerText || '(voice answer)');
      setDuplexState('THINKING');
      pending.resolve(answerText || 'yes');
      return;
    }

    if (streamAbortRef.current) {
      try { streamAbortRef.current.abort(); } catch (_) {}
    }
    const abortController = new AbortController();
    streamAbortRef.current = abortController;

    setDuplexState('THINKING');
    setUserTranscript(cleanText || 'Transcribing your voice...');
    setCaption('');

    const isGeminiAudio = target.provider.type === 'gemini' && Boolean(audioPayload?.data);
    const userContent = cleanText || 'Listen to the user audio and respond naturally.';
    const nextHistory = [...historyRef.current, { role: 'user', content: userContent }].slice(-10);
    const activeProject = fileService.getProjectRoot();
    const baseToolPrompt = buildToolSystemPrompt(activeToolsRef.current || [], activeProject, userContent);
    const liveVoiceInstruction = isGeminiAudio
      ? 'You are in Live Voice Mode. The user may speak English, Hindi, or mixed Hindi-English (Hinglish). First output a single line starting with "You: " containing the exact verbatim transcription of the user audio in the language spoken, then on a new line output your concise spoken reply (or a ```tool_call block if an action is needed).'
      : 'You are in Live Voice Mode. The user may speak English, Hindi, or mixed Hindi-English (Hinglish). Keep spoken replies natural, concise, and direct.';
    const loopMessages = [
      {
        role: 'system',
        content: `${baseToolPrompt}\n${liveVoiceInstruction}`
      },
      ...nextHistory
    ];

    try {
      let finalReply = '';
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
              audio: turn === 0 ? audioPayload : null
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
                if (isGeminiAudio && turn === 0 && cleanPreview) {
                  const lines = cleanPreview.split(/\r?\n/);
                  if (/^You:\s*/i.test(lines[0])) {
                    setUserTranscript(lines[0].replace(/^You:\s*/i, '').trim());
                    const rest = lines.slice(1).join('\n').trim();
                    if (rest) setCaption(rest);
                  } else {
                    setCaption(cleanPreview);
                  }
                } else if (cleanPreview) {
                  setCaption(cleanPreview);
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
        if (calls.length === 0) {
          let cleaned = stripToolCallBlocks(turnRawText.replace(/<think>[\s\S]*?<\/think>/gi, '')).trim();
          if (isGeminiAudio && turn === 0) {
            const lines = cleaned.split(/\r?\n/);
            if (/^You:\s*/i.test(lines[0])) {
              const heard = lines[0].replace(/^You:\s*/i, '').trim();
              if (heard) {
                setUserTranscript(heard);
                nextHistory[nextHistory.length - 1] = { role: 'user', content: heard };
              }
              cleaned = lines.slice(1).join('\n').trim();
            }
          }
          finalReply = cleaned;
          break;
        }

        const results = [];
        for (const tc of calls) {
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
              const qText = qObj.question || qObj.prompt || qObj.label || 'Please clarify.';
              const opts = Array.isArray(qObj.options)
                ? qObj.options.map((o) => (typeof o === 'string' ? o : o.label || o.value || String(o)))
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

              const qTts = await api.send('liveAudio:speak', {
                text: spokenPrompt,
                options: { voice: voicePersona }
              }).catch(() => null);
              if (qGen === speechGenRef.current && !abortController.signal.aborted) {
                if (qTts?.audioBase64) {
                  await playNeuralSpeechBuffer(qTts.audioBase64, spokenPrompt, qTts.mimeType || 'audio/mp3', qGen);
                } else {
                  speakWithBrowserFallback(spokenPrompt, qGen);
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

      const myGen = ++speechGenRef.current;
      duplexStateRef.current = 'SPEAKING';
      setDuplexState('SPEAKING');
      setCaption(reply);

      const ttsRes = await api.send('liveAudio:speak', {
        text: spokenText,
        options: { voice: voicePersona }
      }).catch(() => null);

      if (myGen !== speechGenRef.current || abortController.signal.aborted) return;

      if (ttsRes?.audioBase64) {
        await playNeuralSpeechBuffer(ttsRes.audioBase64, spokenText, ttsRes.mimeType || 'audio/mp3', myGen);
      } else {
        speakWithBrowserFallback(spokenText, myGen);
      }
    } catch (err) {
      if (err?.name === 'AbortError' || abortController.signal.aborted) return;
      setCaption(`Error (${target.model.name}): ${err.message}`);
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
      audioContextRef.current.resume().catch(() => {});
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

  if (!isOpen) return null;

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
                  Local Speech • {hardwareInfo.isCpuOnly ? 'Kyutai TTS' : 'PersonaPlex'}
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
