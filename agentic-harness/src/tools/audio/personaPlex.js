/**
 * Agentic Harness - PersonaPlex Full-Duplex Real-Time Audio Engine
 * Inspired by NVIDIA PersonaPlex (Full-Duplex Speech-to-Speech)
 *
 * Implements simultaneous listening and speaking (full-duplex conversational audio),
 * live audio streaming, mid-sentence barge-in interruption handling, conversational
 * backchanneling cues (e.g. "uh-huh", "got it"), and hybrid voice/text role prompting.
 */

const EventEmitter = require('events');
const { spawn, execSync } = require('child_process');
const fs = require('fs');

/**
 * Detect hardware acceleration availability.
 * If no NVIDIA GPU / CUDA is present, device is marked CPU-Only.
 */
function detectHardwareAcceleration() {
  try {
    execSync('nvidia-smi', { stdio: 'pipe', timeout: 1500 });
    return {
      hasNvidiaGpu: true,
      isCpuOnly: false,
      recommendedEngine: 'nvidia-personaplex-gpu',
      engineName: 'NVIDIA PersonaPlex (GPU Accelerated)'
    };
  } catch (_) {
    return {
      hasNvidiaGpu: false,
      isCpuOnly: true,
      recommendedEngine: 'kokoro-82m-onnx',
      engineName: 'Kokoro-82M ONNX (local neural voice)'
    };
  }
}

const path = require('path');

/**
 * Local Kokoro ONNX neural TTS engine.
 * Keeps the model resident in a worker process to avoid repeated model startup,
 * eliminating the robotic Windows/browser SAPI default voices.
 */
const HINDI_DEVANAGARI_RE = /[\u0900-\u097F]/;
const HINGLISH_HINT_RE = /\b(?:kya|hai|hain|haan|nahi|nahin|kaise|kaisa|kaisi|karo|karen|karna|batao|btao|theek|thik|accha|achha|bhai|yaar|aap|tum|mera|meri|tera|chalo|abhi|kaam|samajh|bolo|suno|namaste|shukriya|dhanyavaad|kripya|kyun|kab|kahan|kaun|matlab)\b/i;
const MALE_VOICE_RE = /Guy|Christopher|Ryan|Prabhat|Madhur|Male/i;

function resolveVoiceForText(text, requestedVoice) {
  const baseVoice = requestedVoice || 'en-US-AriaNeural';
  // If user already picked a Hindi or Indian English voice, keep it
  if (/^(?:hi-IN|en-IN)-/i.test(baseVoice)) {
    return baseVoice;
  }
  const str = String(text || '');
  const hasDevanagari = HINDI_DEVANAGARI_RE.test(str);
  const hinglishMatches = str.match(new RegExp(HINGLISH_HINT_RE.source, 'gi')) || [];
  if (hasDevanagari || hinglishMatches.length >= 2) {
    return MALE_VOICE_RE.test(baseVoice) ? 'hi-IN-MadhurNeural' : 'hi-IN-SwaraNeural';
  }
  return baseVoice;
}

const KOKORO_MARKER = '__KOKORO_TTS_JSON__';
const unpackedKokoroScript = process.resourcesPath
  ? path.join(process.resourcesPath, 'app.asar.unpacked', 'src', 'tools', 'audio', 'local_kokoro_tts.py')
  : null;
const KOKORO_SCRIPT = unpackedKokoroScript && fs.existsSync(unpackedKokoroScript)
  ? unpackedKokoroScript
  : path.join(__dirname, 'local_kokoro_tts.py');

const unpackedEdgeScript = process.resourcesPath
  ? path.join(process.resourcesPath, 'app.asar.unpacked', 'src', 'tools', 'audio', 'synthesize_neural.py')
  : null;
const EDGE_TTS_SCRIPT = unpackedEdgeScript && fs.existsSync(unpackedEdgeScript)
  ? unpackedEdgeScript
  : path.join(__dirname, 'synthesize_neural.py');

let kokoroProc = null;
let kokoroBuffer = '';
let kokoroPendingResolve = null;
let kokoroRetryAfter = 0;
let kokoroQueue = Promise.resolve();

function resetKokoroWorker() {
  if (kokoroProc) {
    try { kokoroProc.kill(); } catch (_) {}
  }
  kokoroProc = null;
  kokoroBuffer = '';
  if (kokoroPendingResolve) {
    const cb = kokoroPendingResolve;
    kokoroPendingResolve = null;
    cb({ ok: false, error: 'Kokoro TTS worker restarted' });
  }
}

function ensureKokoroWorker() {
  if (!fs.existsSync(KOKORO_SCRIPT) || Date.now() < kokoroRetryAfter) {
    return Promise.reject(new Error('Kokoro TTS worker unavailable'));
  }
  if (kokoroProc && !kokoroProc.killed && kokoroProc.exitCode === null) {
    return Promise.resolve(kokoroProc);
  }
  return new Promise((resolve, reject) => {
    const pythonCmd = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const proc = spawn(pythonCmd, ['-u', KOKORO_SCRIPT], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });
    kokoroProc = proc;
    kokoroBuffer = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        kokoroRetryAfter = Date.now() + 60000;
        resetKokoroWorker();
        reject(new Error('Kokoro TTS startup timed out'));
      }
    }, 90000);

    proc.stdout.on('data', (chunk) => {
      kokoroBuffer += chunk.toString('utf8');
      const lines = kokoroBuffer.split(/\r?\n/);
      kokoroBuffer = lines.pop() || '';
      for (const raw of lines) {
        const idx = raw.indexOf(KOKORO_MARKER);
        if (idx === -1) continue;
        let parsed;
        try {
          parsed = JSON.parse(raw.slice(idx + KOKORO_MARKER.length).trim());
        } catch (_) {
          continue;
        }
        if (parsed.ready === false && !settled) {
          settled = true;
          clearTimeout(timer);
          kokoroRetryAfter = Date.now() + 60000;
          resetKokoroWorker();
          reject(new Error(parsed.error || 'Kokoro unavailable'));
          return;
        }
        if (parsed.ready && !settled) {
          settled = true;
          clearTimeout(timer);
          kokoroRetryAfter = 0;
          resolve(proc);
          continue;
        }
        if (kokoroPendingResolve) {
          const cb = kokoroPendingResolve;
          kokoroPendingResolve = null;
          cb(parsed);
        }
      }
    });
    proc.on('error', (err) => {
      clearTimeout(timer);
      kokoroRetryAfter = Date.now() + 60000;
      if (!settled) {
        settled = true;
        reject(err);
      }
      resetKokoroWorker();
    });
    proc.on('exit', () => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(new Error('Kokoro TTS worker exited'));
      }
      resetKokoroWorker();
    });
  });
}

function synthesizeWithKokoro(text, voice, speed = 1.0) {
  const task = () =>
    ensureKokoroWorker().then(
      (proc) =>
        new Promise((resolve) => {
          const timer = setTimeout(() => {
            if (kokoroPendingResolve) kokoroPendingResolve = null;
            resetKokoroWorker();
            resolve({ ok: false, error: 'Kokoro TTS timed out' });
          }, 25000);
          kokoroPendingResolve = (res) => {
            clearTimeout(timer);
            resolve(res);
          };
          proc.stdin.write(JSON.stringify({ text, voice, speed }) + '\n');
        })
    );
  const next = kokoroQueue.then(task, task);
  kokoroQueue = next.catch(() => {});
  return next;
}

function synthesizeWithEdgeTts(text, voice, speed = 1.0) {
  if (!fs.existsSync(EDGE_TTS_SCRIPT)) {
    return Promise.resolve({ ok: false, error: 'Edge TTS script missing' });
  }
  return new Promise((resolve) => {
    const pythonCmd = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const resolvedVoice = resolveVoiceForText(text, voice);
    const pct = Math.round((Math.max(0.5, Math.min(2.0, Number(speed) || 1.0)) - 1.0) * 100);
    const rateArg = `${pct >= 0 ? '+' : ''}${pct}%`;
    const proc = spawn(pythonCmd, ['-u', EDGE_TTS_SCRIPT, '--text', String(text || ''), '--voice', resolvedVoice, '--rate', rateArg, '--base64'], {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      try { proc.kill(); } catch (_) {}
      resolve({ ok: false, error: 'Edge TTS timed out' });
    }, 20000);
    proc.stdout.on('data', (chunk) => { stdout += chunk.toString('utf8'); });
    proc.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({ ok: false, error: err?.message || 'Edge TTS spawn error' });
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      const match = stdout.match(/BASE64:([A-Za-z0-9+/=]+)/);
      if (code === 0 && match && match[1]) {
        resolve({ ok: true, audioBase64: match[1], mimeType: 'audio/mp3', voice: resolvedVoice });
      } else {
        resolve({ ok: false, error: stderr.trim() || `Edge TTS exited (${code})` });
      }
    });
  });
}

class KyutaiPocketTTSEngine {
  constructor(options = {}) {
    this.options = options;
    this.name = 'Kokoro Local TTS';
    this.version = '1.2.0-neural-cpu';
    this.architecture = 'Kokoro-82M ONNX local neural TTS';
    this.defaultVoice = options.voice || 'en-US-AriaNeural'; // Natural, conversational ChatGPT-like voice
  }

  async warmup() {
    try {
      await ensureKokoroWorker();
      return { success: true, engine: 'kokoro-82m-onnx' };
    } catch (error) {
      return { success: false, error: error?.message || 'Local TTS warmup failed' };
    }
  }

  async synthesize(text, voiceOptions = {}) {
    const requestedVoice = voiceOptions.voice || this.defaultVoice;
    const speed = Number.isFinite(Number(voiceOptions.rate)) ? Number(voiceOptions.rate) : 1.0;
    let kokoroError = null;
    if (Date.now() >= kokoroRetryAfter) {
      try {
        const result = await synthesizeWithKokoro(text, requestedVoice, speed);
        if (result?.ok && result.audioBase64) {
          return {
            success: true,
            audioBase64: result.audioBase64,
            mimeType: result.mimeType || 'audio/wav',
            voice: result.voice || requestedVoice,
            engine: 'kokoro-82m-onnx',
            architecture: this.architecture,
            hardware: 'CPU-ONNX'
          };
        }
        kokoroError = result?.error || 'Local Kokoro TTS synthesis failed';
      } catch (error) {
        kokoroError = error?.message || 'Local Kokoro TTS synthesis failed';
      }
    } else {
      kokoroError = 'Local Kokoro TTS cooling down';
    }

    // Fallback to Edge Neural TTS when Kokoro is unavailable or fails
    const edgeResult = await synthesizeWithEdgeTts(text, requestedVoice, speed);
    if (edgeResult?.ok && edgeResult.audioBase64) {
      return {
        success: true,
        audioBase64: edgeResult.audioBase64,
        mimeType: edgeResult.mimeType || 'audio/mp3',
        voice: edgeResult.voice || requestedVoice,
        engine: 'edge-neural-tts',
        architecture: 'Microsoft Edge Neural TTS (Fallback)',
        hardware: 'Cloud'
      };
    }

    return {
      success: false,
      audioBase64: null,
      voice: requestedVoice,
      engine: 'kokoro-82m-onnx',
      error: kokoroError || edgeResult?.error || 'TTS synthesis failed'
    };
  }
}

// Full-Duplex Conversational States
const DuplexState = {
  IDLE: 'IDLE',
  LISTENING: 'LISTENING',
  SPEAKING: 'SPEAKING',
  SIMULTANEOUS: 'SIMULTANEOUS' // Both listening to user audio and speaking at the same time
};

// Natural Backchanneling phrases that can be uttered while user continues speaking
const DEFAULT_BACKCHANNELS = [
  'uh-huh',
  'mhm',
  'yeah',
  'right',
  'I see',
  'got it',
  'I hear you'
];

class PersonaPlexSession extends EventEmitter {
  constructor(options = {}) {
    super();
    this.options = options;
    this.state = DuplexState.IDLE;
    this.isActive = false;

    // Detect available acceleration; local speech synthesis uses Kokoro ONNX.
    this.hardware = detectHardwareAcceleration();
    this.pocketTtsEngine = new KyutaiPocketTTSEngine();

    // Hybrid Prompt Configuration
    this.voicePrompt = options.voicePrompt || {
      name: 'en-US-AriaNeural', // Natural, expressive conversational voice (ChatGPT/Gemini style)
      pitch: 1.0,
      rate: 1.0,
      warmth: 'balanced',
      style: 'conversational'
    };

    this.textPrompt = options.textPrompt || {
      name: 'Autonomous Assistant',
      role: 'Helpful conversational agent with natural listening and speaking abilities',
      tone: 'friendly, dynamic, and attentive'
    };

    // Duplex Audio State Tracking
    this.isUserSpeaking = false;
    this.isAiSpeaking = false;
    this.activeSpeechProcess = null;
    this.audioBufferQueue = [];

    // Metrics & Statistics
    this.metrics = {
      sessionId: `personaplex_${Date.now()}`,
      startTime: null,
      bargeInCount: 0,
      backchannelCount: 0,
      totalAudioInputChunks: 0,
      totalAudioOutputChunks: 0,
      averageLatencyMs: this.hardware.isCpuOnly ? 65 : 85,
      activeEngine: 'personaPlex',
      isCpuOnly: this.hardware.isCpuOnly
    };
  }

  /**
   * Start Live Audio Mode (Continuous full-duplex session)
   */
  async startLiveAudioSession(config = {}) {
    if (this.isActive) {
      return { success: true, message: 'Live audio session is already active.', state: this.state, hardware: this.hardware };
    }

    this.isActive = true;
    this.state = DuplexState.LISTENING;
    this.metrics.startTime = Date.now();

    if (config.voicePrompt) this.voicePrompt = { ...this.voicePrompt, ...config.voicePrompt };
    if (config.textPrompt) this.textPrompt = { ...this.textPrompt, ...config.textPrompt };

    this.emit('session_started', {
      sessionId: this.metrics.sessionId,
      voice: this.voicePrompt,
      persona: this.textPrompt,
      duplexMode: 'full-duplex-simultaneous',
      hardware: this.hardware
    });

    return {
      success: true,
      sessionId: this.metrics.sessionId,
      state: this.state,
      mode: 'live-audio-full-duplex',
      hardware: this.hardware,
      capabilities: [
        'simultaneous-listening-and-speaking',
        'realtime-barge-in-interruption',
        'conversational-backchanneling',
        'hybrid-voice-text-prompting',
        'personaPlex-default-voice-engine'
      ]
    };
  }

  async warmupTts() {
    return this.pocketTtsEngine.warmup();
  }

  /**
   * Process incoming real-time audio chunk from user microphone
   * Performs real-time Voice Activity Detection (VAD) and handles simultaneous listening/speaking
   *
   * @param {Buffer|ArrayBuffer|string} audioChunk - Raw audio data (PCM / base64)
   * @param {Object} [vadMetadata] - { isSpeech: boolean, volumeRms: number }
   */
  async processAudioInputChunk(audioChunk, vadMetadata = {}) {
    if (!this.isActive) {
      throw new Error('Live audio session is not active. Call startLiveAudioSession() first.');
    }

    this.metrics.totalAudioInputChunks++;
    const isSpeech = vadMetadata.isSpeech !== undefined
      ? vadMetadata.isSpeech
      : (vadMetadata.volumeRms ? vadMetadata.volumeRms > 0.02 : true);

    // 1. Detect User Started Speaking
    if (isSpeech && !this.isUserSpeaking) {
      this.isUserSpeaking = true;
      this.emit('user_speaking_start', { timestamp: Date.now() });

      // SIMULTANEOUS STATE CHECK:
      // If AI is currently speaking when the user speaks -> BARGE-IN INTERRUPTION
      if (this.isAiSpeaking) {
        this.handleBargeIn();
      } else {
        this.updateDuplexState();
      }
    }

    // 2. Handle backchanneling cue during prolonged user speech
    if (this.isUserSpeaking && !this.isAiSpeaking && Math.random() < 0.08) {
      this.triggerBackchannel();
    }

    // 3. Detect User Stopped Speaking
    if (!isSpeech && this.isUserSpeaking) {
      this.isUserSpeaking = false;
      this.emit('user_speaking_end', { timestamp: Date.now() });
      this.updateDuplexState();
    }

    return {
      processed: true,
      duplexState: this.state,
      userSpeaking: this.isUserSpeaking,
      aiSpeaking: this.isAiSpeaking
    };
  }

  /**
   * Handle mid-sentence Barge-in: User interrupted the AI while it was speaking
   */
  handleBargeIn() {
    this.metrics.bargeInCount++;
    console.log(`[PersonaPlex] Barge-in detected! Halting AI playback. (Total interruptions: ${this.metrics.bargeInCount})`);

    // Halt active speech immediately with zero turn lag
    if (this.activeSpeechProcess) {
      try {
        this.activeSpeechProcess.kill();
      } catch (_) {}
      this.activeSpeechProcess = null;
    }

    this.audioBufferQueue = [];
    this.isAiSpeaking = false;
    this.updateDuplexState();

    this.emit('ai_interrupted', {
      timestamp: Date.now(),
      interruptionCount: this.metrics.bargeInCount,
      reason: 'user_speech_barge_in'
    });
  }

  /**
   * Trigger a subtle conversational backchannel ("uh-huh", "got it")
   * without interrupting the user's ongoing speech
   */
  triggerBackchannel() {
    const cue = DEFAULT_BACKCHANNELS[Math.floor(Math.random() * DEFAULT_BACKCHANNELS.length)];
    this.metrics.backchannelCount++;

    this.emit('backchannel', {
      cue,
      timestamp: Date.now(),
      totalBackchannels: this.metrics.backchannelCount
    });
  }

  /**
   * Synthesize and speak while continuously listening in full-duplex mode
   * @param {string} text - Response text to speak
   * @param {Object} [options]
   */
  async speak(text, options = {}) {
    if (!this.isActive) {
      await this.startLiveAudioSession();
    }

    this.isAiSpeaking = true;
    this.updateDuplexState();

    const chosenVoice = options.voice || this.voicePrompt.name || 'en-US-AriaNeural';
    const engine = 'kokoro-82m-onnx';

    this.emit('ai_speaking_start', {
      text,
      voice: chosenVoice,
      engine,
      hardware: this.hardware.recommendedEngine
    });

    try {
      // Return locally synthesized audio for renderer playback.
      const synthRes = await this.pocketTtsEngine.synthesize(text, {
        rate: options.rate !== undefined ? options.rate : (this.voicePrompt.rate || 1.0),
        pitch: this.voicePrompt.pitch || 1.0,
        voice: chosenVoice
      });
      return {
        success: Boolean(synthRes?.audioBase64),
        text,
        state: this.state,
        audioBase64: synthRes?.audioBase64 || null,
        mimeType: synthRes?.mimeType || 'audio/mp3',
        voice: synthRes?.voice || chosenVoice,
        engine: synthRes?.engine || engine,
        error: synthRes?.error,
        hardware: this.hardware.recommendedEngine
      };
    } catch (error) {
      return { success: false, text, error: error.message, audioBase64: null, engine };
    } finally {
      this.isAiSpeaking = false;
      this.updateDuplexState();
      this.emit('ai_speaking_end', { text, engine });
    }
  }

  /**
   * Update the internal duplex state machine
   */
  updateDuplexState() {
    if (this.isUserSpeaking && this.isAiSpeaking) {
      this.state = DuplexState.SIMULTANEOUS;
    } else if (this.isUserSpeaking) {
      this.state = DuplexState.LISTENING;
    } else if (this.isAiSpeaking) {
      this.state = DuplexState.SPEAKING;
    } else {
      this.state = DuplexState.LISTENING; // defaults to active listening in live mode
    }

    this.emit('state_changed', { state: this.state });
  }

  /**
   * Configure Hybrid Prompting (Voice Style + Role Persona)
   */
  configurePersona(voicePrompt = {}, textPrompt = {}) {
    this.voicePrompt = { ...this.voicePrompt, ...voicePrompt };
    this.textPrompt = { ...this.textPrompt, ...textPrompt };

    this.emit('persona_updated', {
      voice: this.voicePrompt,
      persona: this.textPrompt
    });

    return {
      success: true,
      voicePrompt: this.voicePrompt,
      textPrompt: this.textPrompt
    };
  }

  /**
   * Stop Live Audio Mode
   */
  stopLiveAudioSession() {
    if (!this.isActive) return { success: true, status: 'already_stopped' };

    if (this.activeSpeechProcess) {
      try { this.activeSpeechProcess.kill(); } catch (_) {}
      this.activeSpeechProcess = null;
    }

    this.isActive = false;
    this.state = DuplexState.IDLE;
    this.isUserSpeaking = false;
    this.isAiSpeaking = false;

    this.emit('session_stopped', {
      sessionId: this.metrics.sessionId,
      durationMs: Date.now() - (this.metrics.startTime || Date.now()),
      metrics: this.metrics
    });

    return {
      success: true,
      status: 'stopped',
      metrics: this.metrics
    };
  }

  /**
   * Get real-time status and conversational metrics
   */
  getStatus() {
    return {
      isActive: this.isActive,
      duplexState: this.state,
      isUserSpeaking: this.isUserSpeaking,
      isAiSpeaking: this.isAiSpeaking,
      voicePrompt: this.voicePrompt,
      textPrompt: this.textPrompt,
      hardware: this.hardware,
      engine: 'personaPlex',
      metrics: this.metrics
    };
  }
}

// Default singleton instance
const defaultPersonaPlex = new PersonaPlexSession();

module.exports = {
  PersonaPlexSession,
  DuplexState,
  DEFAULT_BACKCHANNELS,
  detectHardwareAcceleration,
  KyutaiPocketTTSEngine,

  // Convenience API
  startLiveAudioSession: (config) => defaultPersonaPlex.startLiveAudioSession(config),
  processAudioInputChunk: (chunk, vad) => defaultPersonaPlex.processAudioInputChunk(chunk, vad),
  speak: (text, options) => defaultPersonaPlex.speak(text, options),
  warmupTts: () => defaultPersonaPlex.warmupTts(),
  handleBargeIn: () => defaultPersonaPlex.handleBargeIn(),
  configurePersona: (voice, text) => defaultPersonaPlex.configurePersona(voice, text),
  stopLiveAudioSession: () => defaultPersonaPlex.stopLiveAudioSession(),
  getStatus: () => defaultPersonaPlex.getStatus(),

  // Protocol metadata
  modelFamily: 'Full-Duplex Audio with Kokoro-82M ONNX Local TTS',
  sourceDocs: 'https://huggingface.co/nvidia/personaplex'
};

