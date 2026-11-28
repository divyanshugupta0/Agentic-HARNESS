import React, { useState } from 'react';
import {
  Bot,
  User,
  ChevronDown,
  ChevronRight,
  Check,
  Copy,
  Terminal,
  Brain,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ListChecks,
  Cpu
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

/**
 * Strip leading decorative emojis so execution logs render with clean Lucide iconography.
 */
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

/**
 * Lightweight inline formatter for **bold** and `code`.
 */
function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="chat-markdown__code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/**
 * Clean markdown-lite block renderer for agent replies.
 */
function FormattedContent({ content }) {
  if (!content) return null;
  const blocks = String(content).split(/\n\n+/);

  return (
    <div className="chat-markdown">
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('```') && trimmed.endsWith('```')) {
          const codeBody = trimmed.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
          return (
            <pre key={idx} className="chat-markdown__pre">
              <code>{codeBody}</code>
            </pre>
          );
        }

        const lines = trimmed.split('\n');
        const isBulletList = lines.every((l) => /^[-*]\s+/.test(l.trim()));
        const isOrderedList = lines.every((l) => /^\d+\.\s+/.test(l.trim()));

        if (isBulletList) {
          return (
            <ul key={idx} className="chat-markdown__list">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().replace(/^[-*]\s+/, ''))}</li>
              ))}
            </ul>
          );
        }

        if (isOrderedList) {
          return (
            <ol key={idx} className="chat-markdown__list">
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.trim().replace(/^\d+\.\s+/, ''))}</li>
              ))}
            </ol>
          );
        }

        if (lines.length > 1 && lines[0].startsWith('### ')) {
          const heading = lines[0].replace(/^###\s+/, '');
          const rest = lines.slice(1);
          const restIsList = rest.every((l) => /^[-*]\s+/.test(l.trim()) || /^\d+\.\s+/.test(l.trim()));
          return (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <h3 className="chat-markdown__h3">{renderInline(heading)}</h3>
              {restIsList ? (
                <ul className="chat-markdown__list">
                  {rest.map((l, li) => (
                    <li key={li}>{renderInline(l.trim().replace(/^([-*]|\d+\.)\s+/, ''))}</li>
                  ))}
                </ul>
              ) : (
                rest.map((l, li) => (
                  <p key={li} className="chat-markdown__p">
                    {renderInline(l)}
                  </p>
                ))
              )}
            </div>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="chat-markdown__h3">
              {renderInline(trimmed.replace(/^###\s+/, ''))}
            </h3>
          );
        }

        return (
          <p key={idx} className="chat-markdown__p">
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {renderInline(line)}
                {li < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const [isThinkingOpen, setIsThinkingOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (message.content) {
      navigator.clipboard.writeText(message.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const cleanedThinking = message.thinking
    ? message.thinking
        .split('\n')
        .map((line) => {
          const hasArrow = line.trim().startsWith('→');
          const stripped = stripLeadingEmoji(line.replace(/^→\s*/, ''));
          return hasArrow ? `→ ${stripped}` : stripped;
        })
        .join('\n')
    : '';

  return (
    <div
      className={`chat-message ${isUser ? 'chat-message--user' : 'chat-message--assistant'}`}
    >
      <div className="chat-message__avatar" aria-hidden="true">
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div className="chat-message__content">
        {/* Thinking / Reasoning Collapse */}
        {!isUser && cleanedThinking && (
          <div className="chat-message__thinking">
            <button
              type="button"
              className="chat-message__thinking-header"
              onClick={() => setIsThinkingOpen(!isThinkingOpen)}
            >
              {isThinkingOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <Brain size={13} style={{ color: 'var(--accent-color, var(--accent-indigo))' }} />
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

        {/* Execution Steps & Tool Calls Trace */}
        {!isUser && message.executionSteps && message.executionSteps.length > 0 && (
          <div className="chat-message__execution">
            <div className="chat-message__execution-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Terminal size={12} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                Tool Calls & Execution Trace
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{message.executionSteps.length} Steps</span>
                <StatusBadge status={message.isExecuting ? 'running' : 'completed'} />
              </div>
            </div>
            <div className="chat-execution-timeline">
              {message.executionSteps.map((step, idx) => {
                const cleaned = stripLeadingEmoji(step);
                const StepIcon = getStepIcon(cleaned);
                const isLastRunning =
                  message.isExecuting && idx === message.executionSteps.length - 1;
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
          </div>
        )}

        {/* Primary Message Bubble */}
        <div className="chat-message__bubble">
          {!isUser && message.isExecuting && !message.content ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
              <div className="chat-typing-dots" aria-label="Agent is thinking">
                <span />
                <span />
                <span />
              </div>
              <span style={{ fontSize: '13px' }}>Synthesizing execution output...</span>
            </div>
          ) : isUser ? (
            message.content
          ) : (
            <FormattedContent content={message.content} />
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            color: 'var(--text-muted)',
            padding: '2px 4px'
          }}
        >
          <span>{message.timestamp}</span>
          {!isUser && message.content && (
            <button
              type="button"
              onClick={handleCopy}
              className="btn-icon"
              style={{ width: '24px', height: '24px' }}
              title="Copy response"
            >
              {isCopied ? <Check size={12} style={{ color: 'var(--accent-emerald)' }} /> : <Copy size={12} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
