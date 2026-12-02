import React, { createContext, useContext, useState, useEffect } from 'react';
import { chatService } from '../services/chatService';
import { api } from '../services/api';
import { providerService } from '../services/providerService';

const ACTIVE_TOOLS_STORAGE_KEY = 'agentic_harness_active_tools';
const DEFAULT_ACTIVE_TOOLS = ['projectTool', 'fsTool', 'shellTool', 'httpTool', 'robot', 'ghost', 'windowsOperator'];

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(() => chatService.getConversations());
  const [activeConversationId, setActiveConversationId] = useState(() => chatService.getActiveConversation()?.id || null);
  const [selectedModel, setSelectedModel] = useState(() => {
    const saved = providerService.getActiveTarget();
    if (saved?.model?.id) return saved.model.id;
    const models = providerService.getAvailableModels();
    return models[0]?.id || null;
  });
  const [activeTools, setActiveTools] = useState(() => {
    try {
      const stored = localStorage.getItem(ACTIVE_TOOLS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Enable background window automation for existing installs as well.
          const migrated = parsed.includes('ghost') ? parsed : [...parsed, 'ghost'];
          if (migrated !== parsed) localStorage.setItem(ACTIVE_TOOLS_STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }
    } catch (_) {}
    return DEFAULT_ACTIVE_TOOLS;
  });
  const [agentStatus, setAgentStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'stopped'
  const [searchQuery, setSearchQuery] = useState('');

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;

  // Keep selected model synchronized with configured providers
  useEffect(() => {
    return providerService.subscribe(() => {
      const models = providerService.getAvailableModels();
      const saved = providerService.getActiveTarget();
      setSelectedModel((current) => {
        if (!models.length) return null;
        if (saved?.model?.id && models.some((m) => m.id === saved.model.id)) {
          return saved.model.id;
        }
        if (models.some((m) => m.id === current)) return current;
        return models[0].id;
      });
    });
  }, []);

  // Listen for agent events
  useEffect(() => {
    const unsubLog = api.on('agent:log', (msg) => {
      console.log('[Agent Log]', msg);
    });
    const unsubResult = api.on('agent:result', () => {
      setAgentStatus('idle');
    });
    const unsubPipStop = api.on('pip:stop-agent', () => {
      chatService.abortActiveRun();
      setAgentStatus('stopped');
      api.send('agent:stop').catch(() => {});
    });
    const unsubPipPrompt = api.on('pip:send-prompt', (text) => {
      const clean = typeof text === 'string' ? text.trim() : '';
      if (!clean) return;
      const conv = chatService.getActiveConversation();
      const pendingAssistant = [...(conv?.messages || [])]
        .reverse()
        .find((m) => m.role === 'assistant' && m.questionRequest?.status === 'pending');
      if (pendingAssistant?.questionRequest?.id) {
        chatService.submitQuestionResponse(pendingAssistant.questionRequest.id, {
          cancelled: false,
          answers: clean
        });
        return;
      }
      sendMessage(clean);
    });

    return () => {
      if (typeof unsubLog === 'function') unsubLog();
      if (typeof unsubResult === 'function') unsubResult();
      if (typeof unsubPipStop === 'function') unsubPipStop();
      if (typeof unsubPipPrompt === 'function') unsubPipPrompt();
    };
  }, []);

  // Sync live running chat state to Electron PiP window
  const lastAssistantMsg = [...(activeConversation?.messages || [])]
    .reverse()
    .find((m) => m.role === 'assistant');
  const lastBlock = lastAssistantMsg?.blocks?.[lastAssistantMsg.blocks.length - 1];

  useEffect(() => {
    const running = agentStatus === 'running';
    const hasQuestion = lastAssistantMsg?.questionRequest?.status === 'pending';
    let phase = running ? 'streaming' : 'idle';
    let statusText = running ? 'Running...' : 'Completed';
    if (hasQuestion) {
      phase = 'waiting';
      statusText = 'Waiting for your input';
    } else if (running && lastBlock?.type === 'thinking') {
      phase = 'thinking';
      statusText = 'Reasoning & planning...';
    } else if (running && lastBlock?.type === 'tool') {
      phase = 'tool';
      statusText = lastBlock.label;
    } else if (running && lastBlock?.type === 'text') {
      phase = 'streaming';
      statusText = 'Streaming response...';
    }

    const rawContent = lastAssistantMsg?.content || '';
    const rawThinking = lastAssistantMsg?.thinking || '';
    const tokens = Math.max(0, Math.round((rawContent.length + rawThinking.length) / 4));
    const previewText =
      rawContent.slice(-600) ||
      rawThinking.slice(-400) ||
      (running ? 'Starting agent loop...' : '');

    api.send('pip:update', {
      running,
      model: selectedModel || 'Agentic Harness',
      phase,
      statusText,
      previewText,
      steps: (lastAssistantMsg?.executionSteps || []).slice(-4),
      tokens,
      hasQuestion,
      questionPrompt: lastAssistantMsg?.questionRequest?.questions?.[0]?.question || ''
    }).catch(() => {});
  }, [
    agentStatus,
    selectedModel,
    lastAssistantMsg?.content,
    lastAssistantMsg?.thinking,
    lastAssistantMsg?.executionSteps?.length,
    lastAssistantMsg?.questionRequest?.id,
    lastAssistantMsg?.questionRequest?.status,
    lastBlock?.label
  ]);

  const selectConversation = (id) => {
    chatService.setActiveConversation(id);
    setActiveConversationId(id);
  };

  const createNewChat = (title = 'New Chat') => {
    const newConv = chatService.createNewConversation(title);
    setConversations([...chatService.getConversations()]);
    setActiveConversationId(newConv.id);
    return newConv;
  };

  const deleteConversation = (id) => {
    if (id === activeConversationId && agentStatus === 'running') {
      chatService.abortActiveRun();
      setAgentStatus('idle');
    }
    chatService.deleteConversation(id);
    setConversations([...chatService.getConversations()]);
    setActiveConversationId(chatService.getActiveConversation()?.id || null);
  };

  const renameConversation = (id, newTitle) => {
    chatService.renameConversation(id, newTitle);
    setConversations([...chatService.getConversations()]);
  };

  const canUndoFileChange = (undoId) => chatService.canUndoFileChange(undoId);

  const undoFileChange = async (undoId) => {
    const result = await chatService.undoFileChange(undoId);
    setConversations([...chatService.getConversations()]);
    return result;
  };

  const toggleTool = (toolId) => {
    setActiveTools((prev) => {
      const next = prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      try {
        localStorage.setItem(ACTIVE_TOOLS_STORAGE_KEY, JSON.stringify(next));
      } catch (_) {}
      return next;
    });
  };

  const sendMessage = async (content, attachments = {}) => {
    const hasImages = Array.isArray(attachments?.images) && attachments.images.length > 0;
    const hasFiles = Array.isArray(attachments?.files) && attachments.files.length > 0;
    if ((!content.trim() && !hasImages && !hasFiles) || agentStatus === 'running') return;

    setAgentStatus('running');
    try {
      await chatService.sendMessage(content, {
        modelId: selectedModel,
        tools: activeTools,
        images: attachments?.images || [],
        files: attachments?.files || [],
        onUpdate: () => {
          setConversations([...chatService.getConversations()]);
          setActiveConversationId(chatService.getActiveConversation()?.id || null);
        }
      });
    } catch (err) {
      console.error('Error in agent execution:', err);
    } finally {
      setAgentStatus('idle');
      setConversations([...chatService.getConversations()]);
      setActiveConversationId(chatService.getActiveConversation()?.id || null);
    }
  };

  const stopAgent = async () => {
    chatService.abortActiveRun();
    setAgentStatus('stopped');
    await api.send('agent:stop').catch(() => {});
  };

  const pauseAgent = async () => {
    setAgentStatus('paused');
    await api.send('agent:pause');
  };

  const resumeAgent = async () => {
    setAgentStatus('running');
    await api.send('agent:resume');
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        activeConversationId,
        selectedModel,
        setSelectedModel,
        activeTools,
        toggleTool,
        agentStatus,
        sendMessage,
        stopAgent,
        pauseAgent,
        resumeAgent,
        createNewChat,
        selectConversation,
        deleteConversation,
        renameConversation,
        canUndoFileChange,
        undoFileChange,
        searchQuery,
        setSearchQuery
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}

