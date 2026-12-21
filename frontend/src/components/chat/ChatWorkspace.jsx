import React, { useState, useRef, useEffect } from 'react';
import { ArrowDown, Bot, GitBranch } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
import { AVAILABLE_MODELS, MODEL_UNAVAILABLE } from '../../constants/models';
import { liveSubAgentStore } from '../../services/multiAgentService';
import { ChatWelcome } from './ChatWelcome';
import { ChatMessage } from './ChatMessage';
import { PromptInput } from './PromptInput';

export function ChatWorkspace() {
  const {
    activeConversation,
    sendMessage,
    agentStatus,
    selectedModel
  } = useChat();
  const { setCurrentTab } = useWorkspace();
  const [inputValue, setInputValue] = useState('');
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState('');
  const [subAgentSnap, setSubAgentSnap] = useState(() => liveSubAgentStore.getSnapshot());

  const scrollContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const isAtBottomRef = useRef(true);

  useEffect(() => {
    return liveSubAgentStore.subscribe((snap) => setSubAgentSnap(snap));
  }, []);

  useEffect(() => {
    const onVoiceDraft = (e) => {
      setVoiceDraft(String(e?.detail?.text || ''));
    };
    window.addEventListener('openanchor:voice-draft', onVoiceDraft);
    return () => window.removeEventListener('openanchor:voice-draft', onVoiceDraft);
  }, []);

  const messages = activeConversation?.messages || [];
  const isEmpty = messages.length === 0;
  const activeModelObj =
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0] || MODEL_UNAVAILABLE;
  const lastMsg = messages[messages.length - 1];
  const lastContent = lastMsg?.content || '';
  const lastThinking = lastMsg?.thinking || '';
  const lastStepsCount = lastMsg?.executionSteps?.length || 0;

  const scrollToBottom = (behavior = 'auto') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (behavior === 'smooth') {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
    isAtBottomRef.current = true;
    setShowScrollToBottom(false);
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom <= 80;
    isAtBottomRef.current = atBottom;
    setShowScrollToBottom(!atBottom && messages.length > 0);
  };

  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom('auto');
    }
  }, [messages.length, lastContent, lastThinking, lastStepsCount, agentStatus]);

  // Reset to bottom when switching conversations
  useEffect(() => {
    isAtBottomRef.current = true;
    setShowScrollToBottom(false);
    scrollToBottom('auto');
  }, [activeConversation?.id]);

  const handleSubmit = (overrideText, attachments = {}) => {
    const text = typeof overrideText === 'string' ? overrideText : inputValue;
    const hasImages = Array.isArray(attachments?.images) && attachments.images.length > 0;
    const hasFiles = Array.isArray(attachments?.files) && attachments.files.length > 0;
    if (!text.trim() && !hasImages && !hasFiles) return;
    setInputValue('');
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
    isAtBottomRef.current = true;
    setShowScrollToBottom(false);
    sendMessage(text || 'Analyze the attached file(s).', attachments);
  };

  const handleSelectSuggestion = (prompt) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="chat-workspace" id="chat-workspace-container" style={{ position: 'relative' }}>
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="chat-workspace__messages"
        id="chat-message-list"
      >
        <div className="chat-workspace__column">
          {isEmpty ? (
            <ChatWelcome onSelectSuggestion={handleSelectSuggestion} />
          ) : (
            messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="chat-composer-wrapper">
        {voiceDraft && (
          <div
            role="status"
            aria-live="polite"
            style={{ padding: '0 16px 8px', color: 'var(--text-muted)', fontSize: 12 }}
          >
            {voiceDraft}
          </div>
        )}
        {showScrollToBottom && (
          <button
            type="button"
            className="chat-scroll-bottom-btn"
            onClick={() => scrollToBottom('smooth')}
            title="Jump to latest"
            aria-label="Jump to latest"
          >
            <ArrowDown size={15} />
          </button>
        )}

        {/* Live task and sub-agent status above the prompt composer */}
        {(() => {
          const deployedAgents = (subAgentSnap.nodes || []).filter((n) => String(n.id).startsWith('sub-'));
          const planTasks = subAgentSnap.planTasks || [];
          if (deployedAgents.length === 0 && planTasks.length === 0) return null;
          const activeTaskCount = planTasks.filter((task) =>
            ['pending', 'queued', 'running'].includes(task.status)
          ).length;
          return (
            <div className="subagent-dock-bar" id="subagent-status-bar">
              <div className="subagent-dock-bar__left">
                <Bot size={13} style={{ color: 'var(--accent-cyan)', flexShrink: 0 }} />
                {planTasks.length > 0 && (
                  <span className="subagent-dock-bar__summary">
                    <strong>{activeTaskCount}</strong> active / <strong>{planTasks.length}</strong> task
                    {planTasks.length === 1 ? '' : 's'}
                  </span>
                )}
                {deployedAgents.length > 0 && (
                  <span className="subagent-dock-bar__summary">
                    <strong>{deployedAgents.length}</strong> Sub-Agent{deployedAgents.length === 1 ? '' : 's'} Deployed
                  </span>
                )}
                {planTasks.slice(-4).map((task) => (
                  <span
                    key={task.id}
                    className={`subagent-dock-chip subagent-dock-chip--${task.status}`}
                    title={`${task.title}: ${task.status} — ${task.detail}`}
                  >
                    <span className={`concept-map-node__dot concept-map-node__dot--${task.status}`} />
                    <span className="subagent-dock-chip__label">{task.title}</span>
                    <span className="subagent-dock-chip__status">{task.status}</span>
                  </span>
                ))}
                {deployedAgents.slice(0, 4).map((ag) => (
                  <span
                    key={ag.id}
                    className={`subagent-dock-chip subagent-dock-chip--${ag.status || 'idle'}`}
                    title={`${ag.title} (${ag.id}) — ${ag.role}: ${ag.output || ag.summary || ''}`}
                  >
                    <span className={`concept-map-node__dot concept-map-node__dot--${ag.status || 'idle'}`} />
                    <span>{ag.title}</span>
                  </span>
                ))}
                {deployedAgents.length > 4 && (
                  <span className="mono-chip">+{deployedAgents.length - 4} more</span>
                )}
              </div>

              {(deployedAgents.length > 0 || planTasks.length > 0) && (
                <button
                  type="button"
                  className="subagent-dock-bar__map-btn"
                  onClick={() => setCurrentTab(TABS.ORCHESTRATION)}
                  title="Open task flow and live sub-agent map"
                >
                  <GitBranch size={12} />
                  <span>Task Flow</span>
                </button>
              )}
            </div>
          );
        })()}

        <PromptInput
          inputRef={inputRef}
          value={inputValue}
          onChange={setInputValue}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
