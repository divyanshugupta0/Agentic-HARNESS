const STORAGE_KEY = 'openanchor_audio_config';

export const VOICE_OPTIONS = [
  { id: 'en-US-AriaNeural', name: 'Aria (US)', desc: 'Warm & expressive (Auto-switches for Hindi)' },
  { id: 'hi-IN-SwaraNeural', name: 'Swara (Hindi / Hinglish)', desc: 'Natural Hindi & English pronunciation' },
  { id: 'hi-IN-MadhurNeural', name: 'Madhur (Hindi / Hinglish)', desc: 'Natural male Hindi & English voice' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja (Indian English)', desc: 'Natural Indian English' },
  { id: 'en-IN-PrabhatNeural', name: 'Prabhat (Indian English)', desc: 'Composed Indian English' },
  { id: 'en-US-GuyNeural', name: 'Guy (US)', desc: 'Natural conversational' },
  { id: 'en-US-JennyNeural', name: 'Jenny (US)', desc: 'Clear & friendly' },
  { id: 'en-US-ChristopherNeural', name: 'Christopher (US)', desc: 'Deep & composed (Ultron-like)' },
  { id: 'en-GB-RyanNeural', name: 'Ryan (UK)', desc: 'Crisp British baritone' }
];

export const DEFAULT_AUDIO_CONFIG = {
  ttsEngine: 'personaPlex',
  voicePersona: 'en-US-AriaNeural',
  deviceId: '',
  sttLanguage: 'auto', // 'auto' | 'en' | 'hi'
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
          return { ...DEFAULT_AUDIO_CONFIG, ...config };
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

