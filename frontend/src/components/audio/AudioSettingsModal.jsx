import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, RefreshCw, Play } from 'lucide-react';
import { Modal } from '../common/Modal';
import { audioConfigService, VOICE_OPTIONS } from '../../services/audioConfigService';
import { api } from '../../services/api';
import { useWorkspace } from '../../hooks/useWorkspace';

export function AudioSettingsModal({ isOpen, onClose }) {
  const { isLiveAudioOpen, openLiveAudio, closeLiveAudio } = useWorkspace();
  const [config, setConfig] = useState(() => audioConfigService.getConfig());
  const [devices, setDevices] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [testingVoice, setTestingVoice] = useState(false);

  const loadDevices = async () => {
    setLoadingDevices(true);
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        // Request permission briefly if labels are hidden
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
        if (stream) stream.getTracks().forEach((t) => t.stop());
      }
      if (navigator.mediaDevices?.enumerateDevices) {
        const all = await navigator.mediaDevices.enumerateDevices();
        setDevices(all.filter((d) => d.kind === 'audioinput'));
      }
    } catch (_) {}
    setLoadingDevices(false);
  };

  useEffect(() => {
    if (isOpen) {
      setConfig(audioConfigService.getConfig());
      loadDevices();
    }
  }, [isOpen]);

  const update = (patch) => {
    const next = audioConfigService.updateConfig(patch);
    setConfig(next);
    if ('showFloatingOrb' in patch && typeof window !== 'undefined' && window.api?.sendMessage) {
      api.send(patch.showFloatingOrb ? 'orb:show' : 'orb:hide').catch(() => {});
    }
  };

  const handleTestVoice = async () => {
    setTestingVoice(true);
    try {
      const sample = 'Audio mode is configured and ready.';
      if (typeof window !== 'undefined' && window.api?.sendMessage) {
        const res = await api.send('liveAudio:speak', {
          text: sample,
          options: { voice: config.voicePersona, rate: config.speechRate }
        }).catch(() => null);
        if (res?.audioBase64) {
          const audio = new Audio(`data:${res.mimeType || 'audio/wav'};base64,${res.audioBase64}`);
          audio.playbackRate = Number(config.speechRate) || 1;
          await audio.play().catch(() => {});
          setTestingVoice(false);
          return;
        }
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(sample);
        utter.rate = Number(config.speechRate) || 1;
        window.speechSynthesis.speak(utter);
      }
    } catch (_) {}
    setTestingVoice(false);
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '6px'
  };

  const controlStyle = {
    width: '100%',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-primary)',
    fontSize: '13px'
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Audio Mode & Neural Orb Settings" id="audio-settings-modal">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {/* Voice Persona */}
        <div>
          <label style={labelStyle}>Assistant Voice</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              value={config.voicePersona}
              onChange={(e) => update({ voicePersona: e.target.value })}
              style={controlStyle}
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {v.desc}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleTestVoice}
              disabled={testingVoice}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '0 12px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '12px',
                whiteSpace: 'nowrap'
              }}
              title="Preview selected voice"
            >
              <Play size={13} />
              Test
            </button>
          </div>
        </div>

        {/* Microphone Device */}
        <div>
          <label style={labelStyle}>Microphone Input Device</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              value={config.deviceId}
              onChange={(e) => update({ deviceId: e.target.value })}
              style={controlStyle}
            >
              <option value="">System Default Microphone</option>
              {devices.map((d, idx) => (
                <option key={d.deviceId || idx} value={d.deviceId}>
                  {d.label || `Microphone ${idx + 1}`}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadDevices}
              disabled={loadingDevices}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0 10px',
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
              title="Refresh microphone list"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* STT Engine, Speech Language & VAD Sensitivity */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Local Whisper Model (On-Device)</label>
            <select
              value={config.whisperModel || 'base'}
              onChange={(e) => update({ whisperModel: e.target.value })}
              style={controlStyle}
            >
              <option value="base">Base (Fast & Cached)</option>
              <option value="small">Small (Higher Accuracy, ~244MB download)</option>
              <option value="medium">Medium (Highest Accuracy, ~769MB download)</option>
            </select>
            <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '5px' }}>
              100% local on-device transcription. First use of a model downloads it once.
            </small>
          </div>
          <div>
            <label style={labelStyle}>Spoken Language</label>
            <select
              value={config.sttLanguage || 'en'}
              onChange={(e) => update({ sttLanguage: e.target.value })}
              style={controlStyle}
            >
              <option value="auto">Auto (English / Hindi / Hinglish)</option>
              <option value="en">English (Highest Accuracy)</option>
              <option value="hi">Hindi / Hinglish</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Mic Sensitivity (VAD)</label>
            <select
              value={config.vadSensitivity}
              onChange={(e) => update({ vadSensitivity: e.target.value })}
              style={controlStyle}
            >
              <option value="low">Strict (Quiet / Rejects Noise)</option>
              <option value="medium">Balanced (Recommended)</option>
              <option value="high">Sensitive (Soft Voice)</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Voice Speed ({Number(config.speechRate).toFixed(1)}x)</label>
            <input
              type="range"
              min="0.8"
              max="1.4"
              step="0.1"
              value={config.speechRate}
              onChange={(e) => update({ speechRate: Number(e.target.value) })}
              style={{ width: '100%', marginTop: '8px' }}
            />
          </div>
        </div>

        {/* Toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.bargeInEnabled}
              onChange={(e) => update({ bargeInEnabled: e.target.checked })}
            />
            Allow interrupting AI while speaking (Barge-In)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.autoSpeakReplies}
              onChange={(e) => update({ autoSpeakReplies: e.target.checked })}
            />
            Speak AI replies aloud
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.showFloatingOrb}
              onChange={(e) => update({ showFloatingOrb: e.target.checked })}
            />
            Show floating Neural Orb on desktop
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={config.isMuted}
              onChange={(e) => update({ isMuted: e.target.checked })}
            />
            Mute microphone
          </label>
        </div>

        {/* Footer actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--border-color)' }}>
          <button
            type="button"
            onClick={() => {
              if (isLiveAudioOpen) {
                closeLiveAudio();
              } else {
                openLiveAudio();
              }
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isLiveAudioOpen ? '#ef4444' : 'var(--accent-primary)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {isLiveAudioOpen ? <MicOff size={15} /> : <Mic size={15} />}
            {isLiveAudioOpen ? 'Stop Audio Mode' : 'Start Audio Mode'}
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            <Volume2 size={14} />
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}

