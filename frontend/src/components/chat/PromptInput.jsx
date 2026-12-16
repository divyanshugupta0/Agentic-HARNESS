import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Paperclip, Square, Check, Sparkles, Mic, MicOff, SlidersHorizontal, FileText, ChevronDown, ChevronRight, ArrowLeft, Search, Cpu } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useWorkspace } from '../../hooks/useWorkspace';
import { providerService } from '../../services/providerService';
import { Modal } from '../common/Modal';
import { AudioSettingsModal } from '../audio/AudioSettingsModal';

const VISION_MODEL_PATTERN =
  /gemini|gpt-4o|gpt-4\.1|gpt-4-turbo|gpt-4-vision|\bo1\b|\bo3\b|\bo4\b|claude-3|claude-4|claude-sonnet|claude-opus|claude-haiku|llama-3\.2-11b-vision|llama-3\.2-90b-vision|llama-4|qwen2-vl|qwen2\.5-vl|qwen2\.5vl|qwen3-vl|llava|moondream|minicpm-v|pixtral|gemma-?3|internvl|phi-3\.5-vision|phi-4-multimodal|grok-2-vision|grok-vision|vision|\bvl\b/i;

function isVisionCapableModel(modelObj) {
  if (!modelObj) return false;
  if (modelObj.vision === true) return true;
  if (Array.isArray(modelObj.capabilities) && modelObj.capabilities.includes('vision')) return true;
  if (Array.isArray(modelObj.modalities) && modelObj.modalities.includes('image')) return true;
  const idOrName = `${modelObj.id || ''} ${modelObj.name || ''}`;
  return VISION_MODEL_PATTERN.test(idOrName);
}

export function PromptInput({ inputRef, value, onChange, onSubmit }) {
  const {
    agentStatus,
    stopAgent,
    selectedModel,
    setSelectedModel
  } = useChat();
  const { isLiveAudioOpen, openLiveAudio, closeLiveAudio } = useWorkspace();
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [availableModels, setAvailableModels] = useState(() => providerService.getAvailableModels());
  const [configuredProviders, setConfiguredProviders] = useState(() => providerService.getConfiguredProviders());
  const [activeProviderId, setActiveProviderId] = useState(null);
  const [modelSearch, setModelSearch] = useState('');
  const [fileAttachments, setFileAttachments] = useState([]);
  const [imageAttachments, setImageAttachments] = useState([]);
  const [imageNotice, setImageNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    return providerService.subscribe(() => {
      setAvailableModels(providerService.getAvailableModels());
      setConfiguredProviders(providerService.getConfiguredProviders());
    });
  }, []);

  const isRunning = agentStatus === 'running';
  const isPaused = agentStatus === 'paused';
  const activeModelObj = availableModels.find((m) => m.id === selectedModel) || availableModels[0] || null;
  const supportsVision = isVisionCapableModel(activeModelObj);
  const selectedProvider = configuredProviders.find((p) => p.id === activeProviderId) || null;

  useEffect(() => {
    if (supportsVision && imageNotice) {
      setImageNotice('');
    }
  }, [supportsVision, imageNotice]);

  const closeModelModal = () => {
    setIsModelModalOpen(false);
    setActiveProviderId(null);
    setModelSearch('');
  };

  useEffect(() => {
    const el = inputRef?.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value, inputRef]);

  const dispatchSubmit = () => {
    if (!value.trim() && fileAttachments.length === 0 && imageAttachments.length === 0) return;
    const imagesToSend = imageAttachments.map(({ mimeType, data, dataUrl, name, size }) => ({
      mimeType,
      data,
      dataUrl,
      name,
      size
    }));
    const filesToSend = fileAttachments.map(({ name, size, mimeType, isBinary, data, content }) => ({
      name,
      size,
      mimeType,
      isBinary,
      data,
      content
    }));
    setFileAttachments([]);
    setImageAttachments([]);
    onSubmit(value, { images: imagesToSend, files: filesToSend });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((value.trim() || fileAttachments.length > 0 || imageAttachments.length > 0) && !isRunning) {
        dispatchSubmit();
      }
    }
  };

  const addImageFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const comma = dataUrl.indexOf(',');
      const data = comma >= 0 ? dataUrl.slice(comma + 1) : '';
      setImageAttachments((prev) => [
        ...prev,
        {
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name || 'pasted-image.png',
          size: file.size,
          mimeType: file.type || 'image/png',
          dataUrl,
          data
        }
      ]);
    };
    reader.readAsDataURL(file);
  };

  const addDocumentFile = (file) => {
    const lowerName = (file.name || '').toLowerCase();
    const isBinary =
      file.type === 'application/pdf' ||
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.docx') ||
      lowerName.endsWith('.doc') ||
      lowerName.endsWith('.xlsx');

    const reader = new FileReader();
    reader.onload = () => {
      if (isBinary) {
        const dataUrl = String(reader.result || '');
        const comma = dataUrl.indexOf(',');
        const data = comma >= 0 ? dataUrl.slice(comma + 1) : '';
        setFileAttachments((prev) => [
          ...prev,
          {
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            size: file.size,
            mimeType: file.type || (lowerName.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
            isBinary: true,
            data,
            content: ''
          }
        ]);
      } else {
        setFileAttachments((prev) => [
          ...prev,
          {
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name,
            size: file.size,
            mimeType: file.type || 'text/plain',
            isBinary: false,
            data: '',
            content: String(reader.result || '').slice(0, 30000)
          }
        ]);
      }
    };
    if (isBinary) {
      reader.readAsDataURL(file);
    } else {
      reader.readAsText(file);
    }
  };

  const showNonVisionNotice = () => {
    setImageNotice(
      `Image input is disabled for "${activeModelObj?.name || 'current model'}". Switch to a vision model (e.g. Gemini, GPT-4o, Claude, Qwen-VL, LLaVA).`
    );
    setTimeout(() => setImageNotice(''), 4500);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      if (file.type && file.type.startsWith('image/')) {
        if (!supportsVision) {
          showNonVisionNotice();
        } else {
          setImageNotice('');
          addImageFile(file);
        }
      } else {
        addDocumentFile(file);
      }
    }
    e.target.value = '';
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        if (!supportsVision) {
          e.preventDefault();
          showNonVisionNotice();
          return;
        }
        const file = item.getAsFile();
        if (file) {
          setImageNotice('');
          addImageFile(file);
        }
      }
    }
  };

  const handleDrop = (e) => {
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length === 0) return;
    e.preventDefault();
    for (const file of files) {
      if (file.type && file.type.startsWith('image/')) {
        if (!supportsVision) {
          showNonVisionNotice();
        } else {
          setImageNotice('');
          addImageFile(file);
        }
      } else {
        addDocumentFile(file);
      }
    }
  };

  return (
    <div className="prompt-composer" id="chat-prompt-composer">
      <div
        className="prompt-composer__box"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {imageNotice && (
          <div
            role="alert"
            style={{
              fontSize: '11.5px',
              color: 'var(--accent-amber, #f59e0b)',
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: '8px',
              padding: '6px 10px'
            }}
          >
            {imageNotice}
          </div>
        )}
        {imageAttachments.length > 0 && (
          <div className="prompt-composer__images-bar">
            {imageAttachments.map((img) => (
              <div key={img.id} className="prompt-composer__image-chip">
                <img src={img.dataUrl} alt={img.name} className="prompt-composer__image-thumb" />
                <div className="prompt-composer__image-meta">
                  <span className="prompt-composer__image-name">{img.name}</span>
                  <span className="prompt-composer__image-size">
                    {img.size ? `${Math.max(1, Math.round(img.size / 1024))} KB` : 'Image'}
                  </span>
                </div>
                <button
                  type="button"
                  className="prompt-composer__image-remove"
                  onClick={() => setImageAttachments((prev) => prev.filter((item) => item.id !== img.id))}
                  title="Remove image"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {fileAttachments.length > 0 && (
          <div className="prompt-composer__images-bar">
            {fileAttachments.map((f) => (
              <div key={f.id} className="prompt-composer__image-chip">
                <span className="prompt-composer__file-icon">
                  <FileText size={16} />
                </span>
                <div className="prompt-composer__image-meta">
                  <span className="prompt-composer__image-name">{f.name}</span>
                  <span className="prompt-composer__image-size">
                    {f.size ? `${Math.max(1, Math.round(f.size / 1024))} KB` : 'File'}
                  </span>
                </div>
                <button
                  type="button"
                  className="prompt-composer__image-remove"
                  onClick={() => setFileAttachments((prev) => prev.filter((item) => item.id !== f.id))}
                  title="Remove file"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={inputRef}
          id="chat-prompt-input"
          className="prompt-composer__textarea"
          placeholder={
            isLiveAudioOpen
              ? 'Audio Mode active — speak to the Neural Orb (click mic to exit)'
              : 'Ask OpenAnchor to analyze files, run tasks, or orchestrate workflows... (Shift+Enter for new line)'
          }
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          disabled={isLiveAudioOpen || (isRunning && !isPaused)}
        />

        <div className="prompt-composer__toolbar">
          <div
            className="prompt-composer__tools"
            style={isLiveAudioOpen ? { opacity: 0.45, pointerEvents: 'none' } : undefined}
          >
            {/* Attachment Button */}
            <input
              type="file"
              accept={
                supportsVision
                  ? '.pdf,image/*,.txt,.md,.js,.jsx,.ts,.tsx,.json,.py,.java,.css,.html,.yml,.yaml,.sql,.csv,.doc,.docx'
                  : '.pdf,.txt,.md,.js,.jsx,.ts,.tsx,.json,.py,.java,.css,.html,.yml,.yaml,.sql,.csv,.doc,.docx'
              }
              multiple
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            <button
              type="button"
              className="btn-icon"
              onClick={() => fileInputRef.current?.click()}
              title={supportsVision ? 'Attach file or image (Vision active)' : 'Attach local file context (Active model is text-only)'}
              id="prompt-attach-file-btn"
            >
              <Paperclip size={16} />
            </button>

            <button
              type="button"
              className="prompt-composer__tool-badge"
              onClick={() => setIsModelModalOpen(true)}
              title="Change active foundation model"
              id="prompt-model-selector"
            >
              <Sparkles size={12} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
              <span>{activeModelObj ? activeModelObj.name : 'No Model Configured'}</span>
              <ChevronDown size={11} />
            </button>

          </div>

          {/* Right Action: Single Stop / Send / Mic Button (ChatGPT-style) */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {isRunning || isPaused ? (
              <button
                type="button"
                id="chat-stop-button"
                className="prompt-composer__send-btn"
                onClick={stopAgent}
                title="Stop agent run"
                aria-label="Stop agent run"
                style={{ backgroundColor: 'var(--accent-rose, #ef4444)', color: '#ffffff' }}
              >
                <Square size={14} fill="currentColor" />
              </button>
            ) : value.trim() || fileAttachments.length > 0 || imageAttachments.length > 0 ? (
              <button
                type="button"
                id="chat-send-button"
                className="prompt-composer__send-btn"
                onClick={dispatchSubmit}
                title="Send message (Enter)"
                aria-label="Send message"
              >
                <ArrowUp size={17} />
              </button>
            ) : (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  id="prompt-audio-settings-btn"
                  className="prompt-composer__icon-btn"
                  onClick={() => setIsAudioSettingsOpen(true)}
                  title="Audio Mode Settings (Voice, Microphone, Sensitivity)"
                  aria-label="Audio Mode Settings"
                >
                  <SlidersHorizontal size={15} />
                </button>
                <button
                  type="button"
                  id="prompt-live-audio-btn"
                  className="prompt-composer__send-btn"
                  style={isLiveAudioOpen ? { backgroundColor: '#ef4444', color: '#ffffff' } : undefined}
                  onClick={isLiveAudioOpen ? closeLiveAudio : openLiveAudio}
                  title={isLiveAudioOpen ? 'Stop Audio Mode' : 'Start Audio Mode'}
                  aria-label={isLiveAudioOpen ? 'Stop Audio Mode' : 'Start Audio Mode'}
                >
                  {isLiveAudioOpen ? <MicOff size={17} /> : <Mic size={17} />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <AudioSettingsModal
        isOpen={isAudioSettingsOpen}
        onClose={() => setIsAudioSettingsOpen(false)}
      />

      {/* Model Selection Modal */}
      <Modal
        isOpen={isModelModalOpen}
        onClose={closeModelModal}
        title={selectedProvider ? selectedProvider.name : 'Select AI Agent Foundation Model'}
        id="model-selector-modal"
      >
        <div className="model-picker">
          {configuredProviders.length === 0 ? (
            <div className="model-picker__empty">
              <p>
                No providers configured. Add an API key in Settings to unlock models.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  closeModelModal();
                  window.dispatchEvent(new CustomEvent('app:open-settings'));
                }}
              >
                Open Settings
              </button>
            </div>
          ) : !selectedProvider ? (
            <div className="model-picker__list">
              {configuredProviders.map((prov) => {
                const hasActiveModel = (prov.models || []).some((m) => m.id === selectedModel);
                return (
                  <button
                    key={prov.id}
                    type="button"
                    className={`model-picker__provider-row${hasActiveModel ? ' model-picker__provider-row--active' : ''}`}
                    onClick={() => {
                      setActiveProviderId(prov.id);
                      setModelSearch('');
                    }}
                  >
                    <div className="model-picker__provider-left">
                      <span className="model-picker__provider-icon">
                        <Cpu size={16} />
                      </span>
                      <span className="model-picker__provider-name">{prov.name}</span>
                    </div>
                    <ChevronRight size={16} className="model-picker__arrow" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="model-picker__models-view">
              <div className="model-picker__toolbar">
                <button
                  type="button"
                  className="model-picker__back-btn"
                  onClick={() => {
                    setActiveProviderId(null);
                    setModelSearch('');
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>Providers</span>
                </button>

                <div className="model-picker__search">
                  <Search size={14} className="model-picker__search-icon" />
                  <input
                    type="text"
                    className="model-picker__search-input"
                    placeholder={`Search ${selectedProvider.name} models...`}
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="model-picker__models-list">
                {(() => {
                  const q = modelSearch.trim().toLowerCase();
                  const filtered = (selectedProvider.models || []).filter(
                    (m) =>
                      !q ||
                      m.name.toLowerCase().includes(q) ||
                      m.id.toLowerCase().includes(q) ||
                      (m.tag && m.tag.toLowerCase().includes(q))
                  );
                  if (filtered.length === 0) {
                    return (
                      <div className="model-picker__empty">
                        <p>No models match "{modelSearch}".</p>
                      </div>
                    );
                  }
                  return filtered.map((model) => {
                    const isSelected = selectedModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        className={`model-picker__model-row${isSelected ? ' model-picker__model-row--selected' : ''}`}
                        onClick={() => {
                          providerService.setActiveTarget({
                            providerId: selectedProvider.id,
                            modelId: model.id
                          });
                          setSelectedModel(model.id);
                          closeModelModal();
                        }}
                      >
                        <div className="model-picker__model-info">
                          <span className="model-picker__model-name">{model.name}</span>
                          <span className="model-picker__model-meta">
                            {model.id} • Context: {model.context || 'Standard'}
                          </span>
                        </div>
                        <div className="model-picker__model-right">
                          <span
                            className={`model-picker__tag${
                              model.tag === 'Free' ? ' model-picker__tag--free' : ''
                            }`}
                          >
                            {model.tag || 'Ready'}
                          </span>
                          {isSelected && <Check size={15} className="model-picker__check" />}
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
