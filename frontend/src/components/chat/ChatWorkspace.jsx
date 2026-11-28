import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Pause, Play, Square } from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { AVAILABLE_MODELS } from '../../constants/models';
import { ChatWelcome } from './ChatWelcome';
import { ChatMessage } from './ChatMessage';
import { PromptInput } from './PromptInput';
import { StatusBadge } from '../common/StatusBadge';

export function ChatWorkspace() {
  const {
    activeConversation,
    sendMessage,
    agentStatus,
    selectedModel,
    pauseAgent,
    resumeAgent,
    stopAgent
  } = useChat();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const messages = activeConversation?.messages || [];
  const isEmpty = messages.length === 0;
  const activeModelObj =
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, agentStatus]);

  const handleSubmit = () => {
    if (!inputValue.trim()) return;
    const text = inputValue;
    setInputValue('');
    sendMessage(text);
  };

  const handleSelectSuggestion = (prompt) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  };

  return (
    <div className="chat-workspace" id="chat-workspace-container">
      {(agentStatus === 'running' || agentStatus === 'paused') && (
        <div className="chat-live-banner" role="status" aria-live="polite">
          <div className="chat-live-banner__left">
            <Loader2 size={15} className={agentStatus === 'running' ? 'chat-live-banner__spinner' : ''} />
            <span>
              {agentStatus === 'running'
                ? `Executing mission with ${activeModelObj.name}...`
                : `Execution paused (${activeModelObj.name})`}
            </span>
            <StatusBadge status={agentStatus} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={agentStatus === 'paused' ? resumeAgent : pauseAgent}
            >
              {agentStatus === 'paused' ? <Play size={13} /> : <Pause size={13} />}
              <span>{agentStatus === 'paused' ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={stopAgent}
            >
              <Square size={12} />
              <span>Stop</span>
            </button>
          </div>
        </div>
      )}

      <div className="chat-workspace__messages" id="chat-message-list">
        {isEmpty ? (
          <ChatWelcome onSelectSuggestion={handleSelectSuggestion} />
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)
        )}
        <div ref={messagesEndRef} />
      </div>

      <PromptInput
        inputRef={inputRef}
        value={inputValue}
        onChange={setInputValue}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
