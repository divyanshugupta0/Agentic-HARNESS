const STORAGE_KEY = 'openanchor_audio_config';

export const VOICE_OPTIONS = [
  { id: 'en-US-AriaNeural', name: 'Aria (US)', desc: 'Kokoro af_heart · warm female' },
  { id: 'hi-IN-SwaraNeural', name: 'Swara (Hindi)', desc: 'Kokoro hf_alpha · Hindi female' },
  { id: 'hi-IN-MadhurNeural', name: 'Madhur (Hindi)', desc: 'Kokoro hm_omega · Hindi male' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja (English)', desc: 'Kokoro af_sarah · clear female' },
  { id: 'en-IN-PrabhatNeural', name: 'Prabhat (English)', desc: 'Kokoro am_fenrir · lower male' },
  { id: 'en-US-GuyNeural', name: 'Guy (US)', desc: 'Kokoro am_adam · conversational male' },
  { id: 'en-US-JennyNeural', name: 'Jenny (US)', desc: 'Kokoro af_bella · bright female' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher (US)', desc: 'Kokoro am_michael · deep male' },
  { id: 'en-GB-RyanNeural', name: 'Ryan (UK)', desc: 'Kokoro bm_george · British male' }
];

export const DEFAULT_AUDIO_CONFIG = {
  ttsEngine: 'personaPlex',
  voicePersona: 'en-US-AriaNeural',
  deviceId: '',
  whisperModel: 'base', // 'base' | 'small' | 'medium'
  sttLanguage: 'en', // 'auto' | 'en' | 'hi'
  vadSensitivity: 'medium', // 'low' (strict), 'medium' (balanced), 'high' (sensitive)
  bargeInEnabled: true,
  autoSpeakReplies: true,
  showFloatingOrb: true,
  speechRate: 1.0,
  isMuted: false
};

class AudioConfigService {
  constructor() {
    this.listeners = new Set();
    this.config = this.load();
  }

  load() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const config = JSON.parse(raw);
          delete config.sttEngine;
          return {
            ...DEFAULT_AUDIO_CONFIG,
            ...config,
            whisperModel: ['base', 'small', 'medium'].includes(config.whisperModel) ? config.whisperModel : 'base',
            // Earlier defaults allowed Whisper to misclassify short English
            // commands as unrelated languages. Treat that legacy default as English.
            sttLanguage: config.sttLanguage === 'auto' ? 'en' : (config.sttLanguage || 'en')
          };
        }
      }
    } catch (_) {}
    return { ...DEFAULT_AUDIO_CONFIG };
  }

  getConfig() {
    return { ...this.config };
  }

  updateConfig(patch) {
    this.config = { ...this.config, ...(patch || {}) };
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.config));
      }
    } catch (_) {}
    for (const fn of this.listeners) {
      try { fn(this.getConfig()); } catch (_) {}
    }
    return this.getConfig();
  }

  subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

export const audioConfigService = new AudioConfigService();

