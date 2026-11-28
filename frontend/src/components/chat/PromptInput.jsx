import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Paperclip, Wrench, Square, Pause, Play, Check, Sparkles, X } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { BUILTIN_TOOLS } from '../../constants/tools';
import { AVAILABLE_MODELS } from '../../constants/models';

export function PromptInput({ inputRef, value, onChange, onSubmit }) {
  const {
    agentStatus,
    stopAgent,
    pauseAgent,
    resumeAgent,
    activeTools,
    toggleTool,
    selectedModel
  } = useChat();
  const [isToolsPopoverOpen, setIsToolsPopoverOpen] = useState(false);
  const [attachmentName, setAttachmentName] = useState(null);
  const fileInputRef = useRef(null);
  const popoverRef = useRef(null);

  const isRunning = agentStatus === 'running';
  const isPaused = agentStatus === 'paused';
  const activeModelObj =
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  useEffect(() => {
    if (!isToolsPopoverOpen) return undefined;
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsToolsPopoverOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsToolsPopoverOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isToolsPopoverOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isRunning) {
        onSubmit();
      }
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
  };

  return (
    <div className="prompt-composer" id="chat-prompt-composer">
      <div className="prompt-composer__box">
        {attachmentName && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '12px',
              color: 'var(--accent-color, var(--accent-cyan))',
              alignSelf: 'flex-start'
            }}
          >
            <Paperclip size={12} />
            <span>{attachmentName}</span>
            <button
              type="button"
              onClick={() => setAttachmentName(null)}
              style={{ marginLeft: '2px', display: 'inline-flex', color: 'var(--text-muted)' }}
              aria-label="Remove attachment"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <textarea
          ref={inputRef}
          id="chat-prompt-input"
          className="prompt-composer__textarea"
          placeholder="Ask Agentic Harness to analyze files, run tasks, or orchestrate workflows... (Shift+Enter for new line)"
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isRunning && !isPaused}
        />

        <div className="prompt-composer__toolbar">
          <div className="prompt-composer__tools">
            {/* Attachment Button */}
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileSelect}
            />
            <button
              type="button"
              className="btn-icon"
              onClick={() => fileInputRef.current?.click()}
              title="Attach local file context"
              id="prompt-attach-file-btn"
            >
              <Paperclip size={16} />
            </button>

            {/* Tools Selector Popover Toggle */}
            <div style={{ position: 'relative' }} ref={popoverRef}>
              <button
                type="button"
                className={`prompt-composer__tool-badge ${isToolsPopoverOpen ? 'prompt-composer__tool-badge--active' : ''}`}
                onClick={() => setIsToolsPopoverOpen(!isToolsPopoverOpen)}
                title="Configure Agent Tools"
                id="prompt-tools-selector-btn"
              >
                <Wrench size={13} />
                <span>Tools ({activeTools.length})</span>
              </button>

              {isToolsPopoverOpen && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 8px)',
                    left: 0,
                    width: '280px',
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)',
                    padding: '10px',
                    zIndex: 50,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      padding: '4px 6px'
                    }}
                  >
                    Allowlisted Agent Tools
                  </div>
                  {BUILTIN_TOOLS.map((tool) => {
                    const isSelected = activeTools.includes(tool.id);
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => toggleTool(tool.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: isSelected ? 'var(--bg-tertiary)' : 'transparent',
                          border: isSelected ? '1px solid var(--border-default)' : '1px solid transparent',
                          cursor: 'pointer',
                          fontSize: '12px',
                          textAlign: 'left',
                          width: '100%'
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                            {tool.name}
                          </span>
                          <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', lineHeight: 1.35 }}>
                            {tool.description}
                          </span>
                        </div>
                        {isSelected && (
                          <Check
                            size={14}
                            style={{ color: 'var(--accent-color, var(--accent-cyan))', flexShrink: 0 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="mono-chip" style={{ display: 'inline-flex' }}>
              <Sparkles size={11} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
              {activeModelObj.name}
            </span>
          </div>

          {/* Right Action: Send or Stop/Pause */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isRunning && (
              <>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={isPaused ? resumeAgent : pauseAgent}
                  title={isPaused ? 'Resume execution' : 'Pause execution'}
                  style={{ color: 'var(--accent-amber)' }}
                >
                  {isPaused ? <Play size={16} /> : <Pause size={16} />}
                </button>
                <button
                  type="button"
                  className="btn-icon"
                  onClick={stopAgent}
                  title="Stop agent run"
                  style={{ color: 'var(--accent-rose)' }}
                >
                  <Square size={16} />
                </button>
              </>
            )}

            <button
              type="button"
              id="chat-send-button"
              className="prompt-composer__send-btn"
              disabled={!value.trim() || isRunning}
              onClick={onSubmit}
              title="Execute Mission (Enter)"
            >
              <ArrowUp size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
