import React, { useState } from 'react';
import {
<<<<<<< HEAD
  AlertTriangle,
  Bot,
  Brain,
  Check,
  CheckCircle2,
=======
  Sparkles,
  Bot,
  User,
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
  ChevronDown,
  ChevronRight,
  Copy,
<<<<<<< HEAD
  Cpu,
  FileText,
  FolderOpen,
  ListChecks,
  Loader2,
  ShieldCheck,
  Sparkles,
  Terminal,
  User
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { MarkdownContent } from './MarkdownContent';
import { useWorkspace } from '../../hooks/useWorkspace';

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

=======
  Terminal,
  Brain,
  AlertTriangle,
  FolderOpen,
  FileText
} from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';
import { useWorkspace } from '../../hooks/useWorkspace';

>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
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

export function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const { openProjectFolder } = useWorkspace();
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isTraceOpen, setIsTraceOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isOpeningProject, setIsOpeningProject] = useState(false);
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

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard?.writeText(message.content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  };

<<<<<<< HEAD
=======
  const cleanedThinking = message.thinking || '';

>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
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
          {message.content && <div className="chat-message__bubble">{message.content}</div>}
          <div className="chat-message__meta">
            <span>{message.timestamp}</span>
          </div>
        </div>
        <div className="chat-message__avatar" aria-hidden="true">
          <User size={15} />
        </div>
      </div>
    );
  }

  return (
    <div className="chat-message chat-message--assistant">
      <div className={`chat-message__avatar${message.isExecuting ? ' chat-message__avatar--active' : ''}`}>
        {message.isError ? <AlertTriangle size={15} /> : <Bot size={15} />}
      </div>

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
                return (
                  <div key={`b-${idx}`} className="chat-message__tool-chip">
                    <Terminal size={12} />
                    <span>{block.label}</span>
                  </div>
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
<<<<<<< HEAD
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
=======
            {(message.thinking || hasSteps) && (
              <div className="chat-message__pills">
                {message.thinking && (
                  <button
                    type="button"
                    className={`chat-message__pill${isThinkingOpen ? ' chat-message__pill--open' : ''}`}
                    onClick={() => setIsThinkingOpen((prev) => !prev)}
                  >
                    <Brain size={12} />
                    <span>{message.isExecuting ? 'Reasoning...' : 'Thought process'}</span>
                    {isThinkingOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                )}

                {hasSteps && (
                  <button
                    type="button"
                    className={`chat-message__pill${isTraceOpen ? ' chat-message__pill--open' : ''}`}
                    onClick={() => setIsTraceOpen((prev) => !prev)}
                  >
                    <Terminal size={12} />
                    <span>
                      {message.executionSteps.length}{' '}
                      {message.executionSteps.length === 1 ? 'step' : 'steps'}
                    </span>
                    {isTraceOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>
                )}
              </div>
            )}

            {(isThinkingOpen || (message.isExecuting && message.thinking && !message.content)) && message.thinking && (
              <div className="chat-message__thinking-body">
                <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{cleanedThinking}</pre>
              </div>
            )}

            {isTraceOpen && hasSteps && (
              <div className="chat-message__execution">
                <div className="chat-message__execution-list">
                  {message.executionSteps.map((step, idx) => (
                    <div key={idx} className="chat-message__execution-item">
                      {step}
                    </div>
                  ))}
                </div>
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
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
<<<<<<< HEAD
              </div>
            )}
=======
              )}
            </div>
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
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
                  const cleaned = stripLeadingEmoji(step);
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

<<<<<<< HEAD
=======
        {/* Minimal Footer */}
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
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
