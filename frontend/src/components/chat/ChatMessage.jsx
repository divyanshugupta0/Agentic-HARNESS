import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  FileText,
  FolderOpen,
  ListChecks,
  Loader2,
  ShieldCheck,
  Sparkles,
  Terminal,
  Undo2,
  User
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { MarkdownContent } from './MarkdownContent';
import { QuestionPromptCard } from './QuestionPromptCard';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useChat } from '../../hooks/useChat';
import { formatExecutionStep } from '../../utils/displayFormatters.js';

function stripLeadingEmoji(text = '') {
  return String(text)
    .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, '')
    .trim();
}

function getStepIcon(text = '') {
  const lower = text.toLowerCase();
  if (lower.includes('initialized')) return Cpu;
  if (lower.includes('memory')) return Brain;
  if (lower.includes('plan')) return ListChecks;
  if (lower.includes('sandbox') || lower.includes('security')) return ShieldCheck;
  return CheckCircle2;
}

function ThinkingBadge({ text, isStreaming }) {
  const [isOpen, setIsOpen] = useState(false);
  const expanded = isOpen || isStreaming;

  return (
    <div className="chat-message__thinking-group">
      <button
        type="button"
        className={`chat-message__pill${expanded ? ' chat-message__pill--open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Brain size={12} />
        <span>{isStreaming ? 'Thinking...' : 'Thought process'}</span>
        {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      {expanded && (
        <div className="chat-message__thinking-body">
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{stripLeadingEmoji(text)}</pre>
        </div>
      )}
    </div>
  );
}

function ToolCallBlock({ block, undoAvailable, undoingId, onUndo, undoError }) {
  const [isResultOpen, setIsResultOpen] = useState(Boolean(block.isStreaming));
  const hasResult = Boolean(block.result);

  useEffect(() => {
    if (block.isStreaming || block.hasStreamedOutput) setIsResultOpen(true);
  }, [block.isStreaming, block.hasStreamedOutput]);

  return (
    <div className="chat-message__tool-row">
      <div
        className={`chat-message__tool-chip${hasResult ? ' chat-message__tool-chip--clickable' : ''}`}
        onClick={hasResult ? () => setIsResultOpen((prev) => !prev) : undefined}
        title={hasResult ? (isResultOpen ? 'Hide tool result' : 'Show tool result sent to LLM') : undefined}
      >
        <Terminal size={12} />
        <span>{block.label}</span>
        {undoAvailable && (
          <button
            type="button"
            className="chat-message__undo-btn"
            onClick={(e) => {
              e.stopPropagation();
              onUndo(block.undoId);
            }}
            disabled={undoingId === block.undoId}
            title={`Undo changes to ${block.undoPath}`}
          >
            <Undo2 size={12} />
            <span>{undoingId === block.undoId ? 'Undoing…' : 'Undo'}</span>
          </button>
        )}
        {block.undoState === 'undone' && <span className="chat-message__undone-label">Undone</span>}
        {(block.undoUnavailableReason || (block.undoState === 'available' && !undoAvailable)) && (
          <span className="chat-message__undo-unavailable">Undo unavailable</span>
        )}
        {hasResult && (
          <button
            type="button"
            className="chat-message__tool-toggle"
            onClick={(e) => {
              e.stopPropagation();
              setIsResultOpen((prev) => !prev);
            }}
            aria-label={isResultOpen ? 'Hide tool result' : 'Show tool result'}
            aria-expanded={isResultOpen}
          >
            {isResultOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        )}
      </div>
      {undoError && (
        <span className="chat-message__undo-error" role="status">{undoError}</span>
      )}
      {isResultOpen && hasResult && (
        <pre className="chat-message__tool-result">{block.result}</pre>
      )}
    </div>
  );
}

export function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const { openProjectFolder } = useWorkspace();
  const { canUndoFileChange, undoFileChange } = useChat();
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isTraceOpen, setIsTraceOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isOpeningProject, setIsOpeningProject] = useState(false);
  const [undoingId, setUndoingId] = useState(null);
  const [undoErrors, setUndoErrors] = useState({});
  const hasBlocks = Array.isArray(message.blocks) && message.blocks.length > 0;
  const hasSteps = Array.isArray(message.executionSteps) && message.executionSteps.length > 0;
  const cleanedThinking = (message.thinking || '')
    .split('\n')
    .map((line) => {
      const hasArrow = line.trim().startsWith('→');
      const stripped = stripLeadingEmoji(line.replace(/^→\s*/, ''));
      return hasArrow ? `→ ${stripped}` : stripped;
    })
    .join('\n');

  const handleCopy = async () => {
    const fallbackBlocksText = (Array.isArray(message.blocks) ? message.blocks : [])
      .filter((b) => b.type === 'text' && b.text)
      .map((b) => b.text)
      .join('\n\n');
    const textToCopy = message.content || fallbackBlocksText;
    if (!textToCopy) return;

    let copied = false;
    if (typeof window !== 'undefined' && window.api?.sendMessage) {
      try {
        const res = await window.api.sendMessage('clipboard:writeText', { text: textToCopy });
        if (res?.success) copied = true;
      } catch (_) {}
    }

    if (!copied && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(textToCopy);
        copied = true;
      } catch (_) {}
    }

    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = textToCopy;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_) {}
    }

    if (copied) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 1800);
    }
  };

  const handleUndoFileChange = async (undoId) => {
    setUndoingId(undoId);
    setUndoErrors((current) => ({ ...current, [undoId]: '' }));
    try {
      const result = await undoFileChange(undoId);
      if (!result?.success) {
        setUndoErrors((current) => ({ ...current, [undoId]: result?.error || 'Undo failed.' }));
      }
    } catch (error) {
      setUndoErrors((current) => ({ ...current, [undoId]: error.message || 'Undo failed.' }));
    } finally {
      setUndoingId(null);
    }
  };

  if (isUser) {
    const attachments = Array.isArray(message.attachments) ? message.attachments : [];
    return (
      <div className="chat-message chat-message--user">
        <div className="chat-message__content">
          {attachments.length > 0 && (
            <div className="chat-message__user-attachments">
              {attachments.map((attachment, idx) =>
                attachment.kind === 'image' && attachment.dataUrl ? (
                  <img
                    key={idx}
                    src={attachment.dataUrl}
                    alt={attachment.name}
                    className="chat-message__user-image"
                  />
                ) : (
                  <div key={idx} className="chat-message__user-file-chip">
                    <FileText size={13} />
                    <span>{attachment.name}</span>
                  </div>
                )
              )}
            </div>
          )}
          {message.content && (
            <div className="chat-message__bubble">
              {message.isSteering && (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  Steering the active run
                </div>
              )}
              <MarkdownContent content={message.content} />
            </div>
          )}
          <div className="chat-message__meta">
            <span>{message.timestamp}</span>
            {message.content && (
              <button
                type="button"
                onClick={handleCopy}
                className="chat-message__action-btn"
                title="Copy message"
              >
                {isCopied ? <Check size={12} color="var(--status-success)" /> : <Copy size={12} />}
                <span>{isCopied ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-message chat-message--assistant">

      <div className="chat-message__content">
        {hasBlocks ? (
          <div className="chat-message__timeline">
            {message.blocks.map((block, idx) => {
              const isLastBlock = idx === message.blocks.length - 1;
              if (block.type === 'thinking') {
                return (
                  <ThinkingBadge
                    key={`b-${idx}`}
                    text={block.text}
                    isStreaming={Boolean(message.isExecuting && isLastBlock)}
                  />
                );
              }
              if (block.type === 'tool') {
                const undoAvailable = block.undoId && canUndoFileChange(block.undoId);
                return (
                  <ToolCallBlock
                    key={`b-${idx}`}
                    block={block}
                    undoAvailable={undoAvailable}
                    undoingId={undoingId}
                    onUndo={handleUndoFileChange}
                    undoError={block.undoId ? undoErrors[block.undoId] : null}
                  />
                );
              }
              if (block.type === 'text') {
                return (
                  <div
                    key={`b-${idx}`}
                    className={`chat-message__bubble${message.isError ? ' chat-message__bubble--error' : ''}`}
                  >
                    <MarkdownContent content={block.text} />
                  </div>
                );
              }
              if (block.type === 'qa') {
                return (
                  <div key={`b-${idx}`} className="chat-message__qa-list">
                    {(block.items || []).map((item, qIdx) => (
                      <div key={qIdx} className="chat-message__qa-item">
                        <div className="chat-message__qa-q">{item.question}</div>
                        <div className="chat-message__qa-a">{item.answer}</div>
                      </div>
                    ))}
                  </div>
                );
              }
              return null;
            })}
            {message.isExecuting && !message.blocks.some((block) => block.type === 'text') && (
              <div className="chat-message__typing" aria-label="Agent is thinking">
                <span className="chat-message__typing-dot" />
                <span className="chat-message__typing-dot" />
                <span className="chat-message__typing-dot" />
              </div>
            )}
          </div>
        ) : (
          <>
            {cleanedThinking && (
              <div className="chat-message__thinking">
                <button
                  type="button"
                  className="chat-message__thinking-header"
                  onClick={() => setIsThinkingOpen((prev) => !prev)}
                >
                  {isThinkingOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <Brain size={13} />
                  <span>Agent Reasoning & Plan</span>
                  <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'var(--text-muted)' }}>
                    {isThinkingOpen ? 'Hide' : 'Inspect'}
                  </span>
                </button>
                {isThinkingOpen && (
                  <div className="chat-message__thinking-body">
                    <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{cleanedThinking}</pre>
                  </div>
                )}
              </div>
            )}
            {message.isExecuting && !message.content ? (
              <div className="chat-message__typing" aria-label="Agent is thinking">
                <span className="chat-message__typing-dot" />
                <span className="chat-message__typing-dot" />
                <span className="chat-message__typing-dot" />
              </div>
            ) : (
              <div className={`chat-message__bubble${message.isError ? ' chat-message__bubble--error' : ''}`}>
                <MarkdownContent content={message.content} />
              </div>
            )}
          </>
        )}

        {hasSteps && (
          <div className="chat-message__execution">
            <button
              type="button"
              className="chat-message__pill"
              onClick={() => setIsTraceOpen((prev) => !prev)}
            >
              <Terminal size={12} />
              <span>Tool Calls & Execution Trace ({message.executionSteps.length})</span>
              {isTraceOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              <StatusBadge status={message.isExecuting ? 'running' : 'completed'} />
            </button>
            {isTraceOpen && (
              <div className="chat-execution-timeline">
                {message.executionSteps.map((step, idx) => {
                  const cleaned = stripLeadingEmoji(formatExecutionStep(step));
                  const StepIcon = getStepIcon(cleaned);
                  const isLastRunning = message.isExecuting && idx === message.executionSteps.length - 1;
                  return (
                    <div key={idx} className="chat-execution-step">
                      {isLastRunning ? (
                        <Loader2
                          size={13}
                          className="chat-live-banner__spinner"
                          style={{ marginTop: '2px', flexShrink: 0 }}
                        />
                      ) : (
                        <StepIcon size={13} className="chat-execution-step__icon" />
                      )}
                      <span>{cleaned}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {message.questionRequest && message.questionRequest.status === 'pending' && (
          <QuestionPromptCard
            key={message.questionRequest.id}
            questionRequest={message.questionRequest}
          />
        )}

        {message.actionRequest?.type === 'open-project' && (
          <div className="chat-message__action-card">
            <div className="chat-message__action-text">
              <span className="chat-message__action-title">Project Generated</span>
              <span className="chat-message__action-desc">{message.actionRequest.message}</span>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={isOpeningProject}
              onClick={async () => {
                setIsOpeningProject(true);
                await openProjectFolder(message.actionRequest.path || '');
                setIsOpeningProject(false);
              }}
            >
              <FolderOpen size={14} />
              <span>{isOpeningProject ? 'Opening...' : 'Open Project'}</span>
            </button>
          </div>
        )}

        <div className="chat-message__meta">
          <span>{message.timestamp}</span>
          {message.content && !message.isExecuting && (
            <button
              type="button"
              onClick={handleCopy}
              className="chat-message__action-btn"
              title="Copy response"
            >
              {isCopied ? <Check size={12} color="var(--status-success)" /> : <Copy size={12} />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
