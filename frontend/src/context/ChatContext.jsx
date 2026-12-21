import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { chatService } from '../services/chatService';
import { api } from '../services/api';
import { providerService } from '../services/providerService';
import { useWorkspace } from '../hooks/useWorkspace';
import { DEFAULT_ACTIVE_TOOLS } from '../constants/tools';
import { formatExecutionStep } from '../utils/displayFormatters.js';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const workspace = useWorkspace();
  const isLiveAudioOpen = Boolean(workspace?.isLiveAudioOpen);
  const [conversations, setConversations] = useState(() => chatService.getConversations());
  const [activeConversationId, setActiveConversationId] = useState(() => chatService.getActiveConversation()?.id || null);
  const [selectedModel, setSelectedModel] = useState(() => {
    const saved = providerService.getActiveTarget();
    if (saved?.model?.id) return saved.model.id;
    const models = providerService.getAvailableModels();
    return models[0]?.id || null;
  });
  const activeTools = DEFAULT_ACTIVE_TOOLS;
  const [agentStatus, setAgentStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'stopped'
  const agentStatusRef = useRef(agentStatus);
  agentStatusRef.current = agentStatus;
  const [searchQuery, setSearchQuery] = useState('');

  const updateAgentStatus = useCallback((status) => {
    agentStatusRef.current = status;
    setAgentStatus(status);
  }, []);
  const steerAgent = useCallback((content) => chatService.steerActiveRun(content), []);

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
    const unsubPipStop = api.on('pip:stop-agent', () => {
      chatService.abortActiveRun();
      updateAgentStatus('stopped');
      api.send('agent:stop').catch(() => { });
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
      if (agentStatusRef.current === 'running' || agentStatusRef.current === 'paused') {
        steerAgent(clean);
        return;
      }
      sendMessage(clean);
    });

    const unsubOrbWake = api.on('orb:wake', () => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('openanchor:orb-wake'));
      }
    });

    return () => {
      if (typeof unsubLog === 'function') unsubLog();
      if (typeof unsubPipStop === 'function') unsubPipStop();
      if (typeof unsubPipPrompt === 'function') unsubPipPrompt();
      if (typeof unsubOrbWake === 'function') unsubOrbWake();
    };
  }, [updateAgentStatus, steerAgent]);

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
    const liveToolOutput = running && lastBlock?.type === 'tool' ? lastBlock.result || '' : '';
    const previewText =
      liveToolOutput.slice(-600) ||
      rawContent.slice(-600) ||
      rawThinking.slice(-400) ||
      (running ? 'Starting agent loop...' : '');

    api.send('pip:update', {
      running,
      model: selectedModel || 'OpenAnchor',
      phase,
      statusText,
      previewText,
      steps: (lastAssistantMsg?.executionSteps || []).slice(-4).map(formatExecutionStep),
      tokens,
      hasQuestion,
      questionPrompt: lastAssistantMsg?.questionRequest?.questions?.[0]?.question || '',
      audioModeActive: isLiveAudioOpen || Boolean(typeof window !== 'undefined' && window.__openanchorAudioModeActive)
    }).catch(() => { });

    if (!isLiveAudioOpen && (typeof window === 'undefined' || !window.__openanchorAudioModeActive)) {
      const orbPhase = !running
        ? 'idle'
        : phase === 'thinking'
          ? 'thinking'
          : phase === 'tool'
            ? 'tool'
            : 'speaking';
      api.send('orb:state', {
        phase: orbPhase,
        statusText: running ? (statusText || orbPhase).toUpperCase() : 'IDLE'
      }).catch(() => { });
    }
  }, [
    agentStatus,
    isLiveAudioOpen,
    selectedModel,
    lastAssistantMsg?.content,
    lastAssistantMsg?.thinking,
    lastAssistantMsg?.executionSteps?.length,
    lastAssistantMsg?.questionRequest?.id,
    lastAssistantMsg?.questionRequest?.status,
    lastBlock?.label,
    lastBlock?.result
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
      updateAgentStatus('idle');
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

  const syncLiveTranscriptMessage = ({ id, role = 'user', content = '', isExecuting = false, save = false, remove = false }) => {
    if (!id) return;
    let conv = chatService.getActiveConversation();
    if (remove) {
      if (!conv) return;
      conv.messages = conv.messages.filter((m) => m.id !== id);
      setConversations([...chatService.getConversations()]);
      return;
    }
    if (!conv) {
      conv = chatService.createNewConversation('Live Voice Chat');
    }
    let msg = conv.messages.find((m) => m.id === id);
    if (!msg) {
      msg = {
        id,
        role,
        content: String(content || ''),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isExecuting: Boolean(isExecuting)
      };
      conv.messages.push(msg);
    } else {
      msg.content = String(content || '');
      msg.isExecuting = Boolean(isExecuting);
    }
    if (save) {
      chatService.saveConversations();
    }
    setConversations([...chatService.getConversations()]);
    setActiveConversationId(conv.id);
  };

  const undoFileChange = async (undoId) => {
    const result = await chatService.undoFileChange(undoId);
    setConversations([...chatService.getConversations()]);
    return result;
  };

  const sendMessage = async (content, attachments = {}) => {
    const hasImages = Array.isArray(attachments?.images) && attachments.images.length > 0;
    const hasFiles = Array.isArray(attachments?.files) && attachments.files.length > 0;
    if ((!content.trim() && !hasImages && !hasFiles) || agentStatusRef.current === 'running') return;

    updateAgentStatus('running');
    try {
      const result = await chatService.sendMessage(content, {
        modelId: selectedModel,
        tools: activeTools,
        images: attachments?.images || [],
        files: attachments?.files || [],
        onAssistantText: attachments?.onAssistantText,
        onUpdate: () => {
          setConversations([...chatService.getConversations()]);
          setActiveConversationId(chatService.getActiveConversation()?.id || null);
        }
      });
      return result;
    } catch (err) {
      console.error('Error in agent execution:', err);
      return null;
    } finally {
      updateAgentStatus('idle');
      setConversations([...chatService.getConversations()]);
      setActiveConversationId(chatService.getActiveConversation()?.id || null);
    }
  };

  const stopAgent = async () => {
    chatService.abortActiveRun();
    updateAgentStatus('stopped');
    await api.send('agent:stop').catch(() => { });
  };

  const pauseAgent = async () => {
    updateAgentStatus('paused');
    await api.send('agent:pause');
  };

  const resumeAgent = async () => {
    updateAgentStatus('running');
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
        agentStatus,
        sendMessage,
        steerAgent,
        stopAgent,
        pauseAgent,
        resumeAgent,
        createNewChat,
        selectConversation,
        deleteConversation,
        renameConversation,
        canUndoFileChange,
        undoFileChange,
        syncLiveTranscriptMessage,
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

