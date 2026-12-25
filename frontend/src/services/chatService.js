/**
 * Agentic Harness — Chat & Conversation Service
 * Manages conversation history, real execution flow, and authentic diagnostic reporting.
 */

import { api } from './api.js';
import { providerService } from './providerService.js';
import { fileService } from './fileService.js';
import { liveSubAgentStore, executeLiveSubAgent, messageLiveSubAgent, runMultiAgentWorkflow, WORKFLOW_NODES } from './multiAgentService.js';
import { createDiagnostic, ERROR_CATEGORIES } from '../utils/diagnostics.js';
import { buildProgressiveToolSystemPrompt, getToolCallBatchSignature, parseToolCalls, processProgressiveToolCall, shouldSuppressRepeatedToolCallBatch, stripToolCallBlocks } from '../utils/toolLoop.js';
import { formatDisplayValue, formatExecutionStep } from '../utils/displayFormatters.js';
import { DEFAULT_ACTIVE_TOOLS } from '../constants/tools.js';
import { skillMarketplaceService } from './skillMarketplaceService.js';
import { userMemory } from './userMemory.js';
import { externalWorkerService } from './externalWorkerService.js';

const API_BASE_URL = ((typeof window !== 'undefined' ? window.api?.apiBaseUrl : '') || import.meta?.env?.VITE_AUTH_API_URL || 'http://localhost:3001').replace(/\/$/, '');
const CHAT_STORAGE_KEY = 'agentic_harness_conversations';
const ACTIVE_CONV_KEY = 'agentic_harness_active_conv';
const MAX_UNDO_FILE_CHARS = 4 * 1024 * 1024;
const MAX_UNDO_MEMORY_CHARS = 16 * 1024 * 1024;
const MAX_UNDO_ACTIONS = 40;
const MAX_STREAMED_TOOL_OUTPUT_PER_CHANNEL = 6000;
const SCREEN_REQUIRED_ACTIONS = new Set([
  'moveMouse', 'moveMouseSmooth', 'mouseClick', 'dragMouse', 'mouseScroll', 'typeString', 'typeStringDelayed', 'keyTap', 'runSequence',
  'click', 'doubleClick', 'rightClick', 'dragAndDrop', 'scroll', 'scrollAt', 'clickAndType', 'type', 'pressHotkey',
  'openStartMenu', 'openRunDialog', 'showDesktop', 'switchApp', 'copy', 'paste', 'selectAll', 'save', 'closeActiveWindow',
  'closeWindow', 'setWindowState', 'switchWindow', 'launchApp', 'openWithDefault', 'runHumanWorkflow'
]);

function requiresFreshDesktopScreen(tool, action) {
  return (tool === 'robot' || tool === 'windowsOperator') && SCREEN_REQUIRED_ACTIONS.has(action);
}

function shouldUseStructuredWorkflow(content, hasAttachments = false) {
  if (hasAttachments) return false;
  const text = String(content || '').trim();
  if (!text) return false;
  if (/\b(complex|multi[- ]step|end[- ]to[- ]end|comprehensive|full workflow|across multiple|entire project|whole project)\b/i.test(text)) return true;
  const listItems = text.split(/\r?\n/).filter((line) => /^\s*(?:[-*•]|\d+[.)])\s+/.test(line));
  if (listItems.length >= 2) return true;
  const actionVerbs = text.match(/\b(?:analy[sz]e|audit|compare|create|debug|design|document|find|fix|implement|investigate|migrate|plan|refactor|research|review|run|test|verify|write|update)\b/gi) || [];
  return actionVerbs.length >= 3 && text.split(/\s+/).length >= 20;
}

const TRANSIENT_ERROR_PATTERN = /high demand|spikes in demand|try again later|overloaded|rate limit|too many requests|temporarily unavailable|resource exhausted|service unavailable|capacity|provider returned error|upstream error|bad gateway|gateway timeout/i;
const CONTEXT_LENGTH_ERROR_PATTERN = /context.?length|maximum context|too many tokens|token limit|prompt is too long|reduce the length|exceeds.*maximum|payload too large|request too large|context window/i;

function isTransientModelError(err, status = 0) {
  if ([429, 502, 503, 504, 529].includes(Number(status))) return true;
  const msg = String(err?.message || err || '');
  return TRANSIENT_ERROR_PATTERN.test(msg);
}

function isContextLengthError(err, status = 0) {
  if (Number(status) === 413) return true;
  const msg = String(err?.message || err || '');
  return CONTEXT_LENGTH_ERROR_PATTERN.test(msg);
}

function isCompactModel(target) {
  return /(?:1b|2b|3b|4b|7b|8b|mini|lite|flash|haiku)/i.test(String(target?.model?.id || ''));
}

function getLoopCharBudget(target) {
  const contextLabel = String(target?.model?.context || '');
  const match = contextLabel.match(/([\d.]+)\s*([kKmM]?)/);
  const contextTokens = match
    ? Number(match[1]) * (match[2].toLowerCase() === 'm' ? 1_000_000 : match[2].toLowerCase() === 'k' ? 1_000 : 1)
    : 0;
  const compactModel = isCompactModel(target);
  // Keep substantial output/reasoning headroom; unknown models use conservative limits.
  if (contextTokens > 0) return Math.max(6000, Math.min(compactModel ? 14000 : 48000, Math.floor(contextTokens * 0.45 * 3.2)));
  return compactModel ? 10000 : 18000;
}

function sleepWithAbort(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function compactLoopMessages(loopMessages, protectedPrefixCount, maxChars = 24000) {
  let total = 0;
  for (let i = 0; i < loopMessages.length; i += 1) {
    total += String(loopMessages[i]?.content || '').length;
  }
  if (total <= maxChars) return false;

  let compactedAny = false;
  const protectedTailStart = Math.max(1, loopMessages.length - 4);
  const startIdx = Math.max(1, protectedPrefixCount);

  const replaceContent = (msg, nextContent) => {
    const prevLen = String(msg.content || '').length;
    msg.content = nextContent;
    total += nextContent.length - prevLen;
    compactedAny = true;
  };

  // Pass 1: Compact older tool & sub-agent result messages
  for (let i = startIdx; i < protectedTailStart; i += 1) {
    const msg = loopMessages[i];
    if (
      msg?.role === 'user' &&
      typeof msg.content === 'string' &&
      (msg.content.startsWith('[Tool Result') ||
        msg.content.startsWith('[Sub-Agent') ||
        msg.content.startsWith('[Deployed Sub-Agents]')) &&
      msg.content.length > 300
    ) {
      const firstLine = msg.content.split('\n')[0];
      const excerpt = msg.content.length > 1100
        ? `${msg.content.slice(0, 700)}\n...[tool output compacted; original ${msg.content.length} chars]...\n${msg.content.slice(-350)}`
        : msg.content;
      replaceContent(msg, `${firstLine}\n${excerpt}`);
      if (total <= maxChars) return true;
    }
  }

  // Pass 2: Compact older assistant tool_call payloads
  for (let i = startIdx; i < protectedTailStart; i += 1) {
    const msg = loopMessages[i];
    if (msg?.role === 'assistant' && typeof msg.content === 'string' && msg.content.length > 300) {
      const stripped = msg.content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
      replaceContent(msg, `${stripped.slice(0, 180)}\n...[compacted assistant turn]`);
      if (total <= maxChars) return true;
    }
  }

  // Pass 3: Drop oldest middle turns (never drop system [0], last 4 messages, or the active user prompt)
  let dropIdx = 1;
  while (total > maxChars && loopMessages.length > 5 && dropIdx < loopMessages.length - 4) {
    const candidate = loopMessages[dropIdx];
    const isCurrentUserPrompt =
      dropIdx === protectedPrefixCount - 1 && candidate?.role === 'user';
    if (isCurrentUserPrompt) {
      dropIdx += 1;
      continue;
    }
    total -= String(candidate?.content || '').length;
    loopMessages.splice(dropIdx, 1);
    compactedAny = true;
  }

  // Pass 4: Hard-cap any remaining oversized non-system message
  if (total > maxChars) {
    for (let i = 1; i < loopMessages.length; i += 1) {
      const msg = loopMessages[i];
      if (typeof msg?.content === 'string' && msg.content.length > 2500) {
        replaceContent(
          msg,
          `${msg.content.slice(0, 1500)}\n...[compacted for context limit]...\n${msg.content.slice(-600)}`
        );
        if (total <= maxChars) break;
      }
    }
  }

  return compactedAny;
}

class ChatService {
  constructor() {
    this.conversations = this.loadConversations();
    this.activeConversationId = this.loadActiveConversationId();
    this.activeAbortController = null;
    this.activeRun = null;
    this.pendingQuestions = new Map();
    this.fileUndoActions = new Map();
    this.activeTarget = providerService.getActiveTarget();
    providerService.subscribe(() => {
      this.activeTarget = providerService.getActiveTarget();
    });
  }

  abortActiveRun() {
    if (this.activeRun) {
      this.activeRun.acceptingSteering = false;
      this.activeRun = null;
    }
    if (this.pendingQuestions.size > 0) {
      this.pendingQuestions.forEach(({ reject }) => {
        try {
          reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
        } catch (_) {}
      });
      this.pendingQuestions.clear();
    }
    const conv = this.getActiveConversation();
    if (conv && Array.isArray(conv.messages)) {
      for (const m of conv.messages) {
        if (m?.questionRequest?.status === 'pending') {
          m.questionRequest = null;
        }
      }
    }
    if (this.activeAbortController) {
      try {
        this.activeAbortController.abort();
      } catch (_) {}
      this.activeAbortController = null;
    }
  }

  steerActiveRun(content) {
    const text = String(content || '').trim();
    const run = this.activeRun;
    if (!text || !run?.acceptingSteering || run.abortController.signal.aborted) {
      return { success: false, error: 'There is no active agent run to steer.' };
    }

    const message = {
      id: `msg-steer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      role: 'user',
      content: text,
      isSteering: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    run.conversation.messages.push(message);
    const assistantIndex = run.conversation.messages.indexOf(run.assistantMessage);
    if (assistantIndex !== -1) {
      run.conversation.messages.splice(assistantIndex, 1);
      const steeringIndex = run.conversation.messages.indexOf(message);
      run.conversation.messages.splice(steeringIndex + 1, 0, run.assistantMessage);
    }
    run.conversation.updatedAt = new Date().toISOString();
    run.steeringMessages.push({ content: text, messageId: message.id });
    this.saveConversations();
    if (run.onUpdate) run.onUpdate(run.conversation);
    return { success: true, message };
  }

  submitQuestionResponse(questionId, payload) {
    const entry = this.pendingQuestions.get(questionId);
    if (!entry) return false;
    this.pendingQuestions.delete(questionId);
    entry.resolve(payload);
    return true;
  }

  async getFileUndoSnapshot(filePath) {
    if (!api.isElectron || !filePath) return null;
    const options = {};
    try {
      const existsResult = await api.send('tool:execute', {
        tool: 'fsTool', action: 'fileExists', params: [filePath], options
      });
      if (!existsResult?.success || typeof existsResult.result !== 'boolean') return null;
      if (!existsResult.result) return { exists: false, path: filePath };

      const statsResult = await api.send('tool:execute', {
        tool: 'fsTool', action: 'getFileStats', params: [filePath], options
      });
      const stats = statsResult?.result;
      if (!statsResult?.success || !Number.isFinite(stats?.size) || stats.size > MAX_UNDO_FILE_CHARS * 0.75) return null;
      const readResult = await api.send('tool:execute', {
        tool: 'fsTool', action: 'readFile', params: [filePath, 'base64'], options
      });
      const content = readResult?.result;
      if (!readResult?.success || typeof content !== 'string' || content.length > MAX_UNDO_FILE_CHARS) return null;
      return {
        exists: true,
        content,
        encoding: 'base64',
        path: typeof stats?.path === 'string' ? stats.path : filePath
      };
    } catch (_) {
      return null;
    }
  }

  canUndoFileChange(undoId) {
    return this.fileUndoActions.get(undoId)?.state === 'available';
  }

  rememberFileUndo(undoId, entry, block) {
    const size = (entry.before.content?.length || 0) + (entry.after.content?.length || 0);
    if (size > MAX_UNDO_MEMORY_CHARS) return false;
    let memorySize = [...this.fileUndoActions.values()]
      .reduce((total, item) => total + item.size, 0);
    while (
      this.fileUndoActions.size >= MAX_UNDO_ACTIONS ||
      memorySize + size > MAX_UNDO_MEMORY_CHARS
    ) {
      const oldestId = this.fileUndoActions.keys().next().value;
      if (!oldestId) break;
      const oldest = this.fileUndoActions.get(oldestId);
      memorySize -= oldest?.size || 0;
      this.fileUndoActions.delete(oldestId);
    }
    this.fileUndoActions.set(undoId, { ...entry, size, state: 'available' });
    block.undoId = undoId;
    block.undoState = 'available';
    block.undoPath = entry.filePath;
    return true;
  }

  async undoFileChange(undoId) {
    const entry = this.fileUndoActions.get(undoId);
    if (!entry || entry.state !== 'available') {
      return { success: false, error: 'Undo is no longer available for this change.' };
    }

    const current = await this.getFileUndoSnapshot(entry.filePath);
    const matchesExpected = current && current.exists === entry.after.exists &&
      (!current.exists || current.content === entry.after.content);
    if (!matchesExpected) {
      return {
        success: false,
        error: 'This file changed again after the AI edit. Undo was stopped to protect the newer contents.'
      };
    }

    const result = await api.send('tool:execute', {
      tool: 'fsTool',
      action: entry.before.exists ? 'writeFile' : 'deleteFile',
      params: entry.before.exists
        ? [entry.filePath, entry.before.content, entry.before.encoding || 'utf-8']
        : [entry.filePath],
      options: {}
    }).catch((error) => ({ success: false, error: error.message }));

    if (!result?.success || result.result?.success === false) {
      return { success: false, error: result?.error || 'The file could not be restored.' };
    }

    entry.state = 'undone';
    for (const conv of this.conversations) {
      for (const message of conv.messages || []) {
        for (const block of message.blocks || []) {
          if (block.undoId === undoId) block.undoState = 'undone';
        }
      }
    }
    this.saveConversations();
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('workspace:refresh-project'));
    return { success: true };
  }

  loadConversations() {
    try {
      if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') return [];
      const stored = localStorage.getItem(CHAT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load conversations from storage', e);
    }
    return [];
  }

  saveConversations() {
    try {
      if (typeof localStorage === 'undefined' || typeof localStorage.setItem !== 'function') return;
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(this.conversations));
      if (this.activeConversationId) {
        localStorage.setItem(ACTIVE_CONV_KEY, this.activeConversationId);
      } else if (typeof localStorage.removeItem === 'function') {
        localStorage.removeItem(ACTIVE_CONV_KEY);
      }
    } catch (e) {
      console.warn('Failed to save conversations', e);
    }
  }

  loadActiveConversationId() {
    try {
      if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') return null;
      const saved = localStorage.getItem(ACTIVE_CONV_KEY);
      if (saved && this.conversations.find((c) => c.id === saved)) {
        return saved;
      }
    } catch (_) {}
    return this.conversations[0]?.id || null;
  }

  getConversations() {
    return this.conversations;
  }

  getActiveConversation() {
    return this.conversations.find((c) => c.id === this.activeConversationId) || null;
  }

  setActiveConversation(id) {
    this.activeConversationId = id;
    this.saveConversations();
  }

  createNewConversation(initialTitle = 'New Chat') {
    const newConv = {
      id: 'conv-' + Date.now(),
      title: initialTitle,
      updatedAt: new Date().toISOString(),
      messages: []
    };
    this.conversations.unshift(newConv);
    this.activeConversationId = newConv.id;
    this.saveConversations();
    return newConv;
  }

  deleteConversation(id) {
    if (this.activeConversationId === id) {
      this.abortActiveRun();
    }
    this.conversations = this.conversations.filter((c) => c.id !== id);
    if (this.activeConversationId === id) {
      this.activeConversationId = this.conversations[0]?.id || null;
    }
    this.saveConversations();
  }

  renameConversation(id, newTitle, animate = false) {
    const conv = this.conversations.find((c) => c.id === id);
    if (conv) {
      conv.title = newTitle;
      conv.updatedAt = new Date().toISOString();
      this.saveConversations();
      if (animate && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('chat:title-animate', { detail: { id: conv.id, title: newTitle } }));
      }
    }
  }

  async autoTitleConversation(conv, userPrompt, target, onUpdate) {
    try {
      if (!conv || conv._customTitled) return;
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: {
            type: target.provider.type,
            baseURL: target.provider.baseURL,
            apiKey: target.apiKey
          },
          model: target.model.id,
          messages: [
            {
              role: 'system',
              content: 'Generate a concise 3 to 5 word title for this chat. Output ONLY the plain title, no quotes or punctuation.'
            },
            { role: 'user', content: String(userPrompt || '').slice(0, 300) }
          ]
        })
      });
      const data = await res.json().catch(() => ({}));
      const rawTitle = String(data?.content || '')
        .replace(/^["'`]+|["'`]+$/g, '')
        .replace(/\r?\n.*/s, '')
        .trim()
        .slice(0, 48);
      if (res.ok && data?.success && rawTitle && !conv._customTitled) {
        conv._customTitled = true;
        this.renameConversation(conv.id, rawTitle, true);
        if (onUpdate) onUpdate(conv);
      }
    } catch (_) {}
  }

  async sendMessage(content, { modelId = null, tools = [], images = [], files = [], onUpdate, onAssistantText } = {}) {
    let enabledTools = Array.isArray(tools) && tools.length > 0 ? tools : DEFAULT_ACTIVE_TOOLS;
    const installedSkills = await skillMarketplaceService.getInstalledSkills();
    const discoveredTools = new Set();
    let lastStreamUpdateAt = 0;
    let streamUpdateTimer = null;
    const updateStream = (flush = false) => {
      if (typeof onUpdate !== 'function') return;
      if (flush && streamUpdateTimer) {
        clearTimeout(streamUpdateTimer);
        streamUpdateTimer = null;
      }
      if (streamUpdateTimer) return;
      const now = Date.now();
      const wait = 50 - (now - lastStreamUpdateAt);
      if (flush || wait <= 0) {
        lastStreamUpdateAt = now;
        onUpdate(conv);
        return;
      }
      streamUpdateTimer = setTimeout(() => {
        streamUpdateTimer = null;
        lastStreamUpdateAt = Date.now();
        onUpdate(conv);
      }, wait);
    };

    let conv = this.getActiveConversation();
    if (!conv) {
      conv = this.createNewConversation(content.slice(0, 36) || 'New Chat');
    } else if (conv.messages.length === 0) {
      conv.title = content.slice(0, 36) || 'New Chat';
    }

    const userMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content,
      attachments: [
        ...(images || []).map((img) => ({ kind: 'image', name: img.name, size: img.size, dataUrl: img.dataUrl })),
        ...(files || []).map((f) => ({ kind: 'file', name: f.name, size: f.size }))
      ],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    conv.messages.push(userMessage);
    conv.updatedAt = new Date().toISOString();
    this.saveConversations();
    if (onUpdate) onUpdate(conv);

    // Sub-second local Fast-Path (zero LLM calls for instant OS commands)
    if ((!images || images.length === 0) && (!files || files.length === 0)) {
      const fast = await api.send('fastpath:try', { text: content }).catch(() => null);
      if (fast?.matched) {
        const fastMsg = {
          id: 'msg-assist-' + Date.now(),
          role: 'assistant',
          content: fast.reply,
          executionSteps: [{
            label: `Fast-Path (${fast.intent})`,
            detail: `${fast.durationMs ?? 0}ms local`,
            status: 'completed'
          }],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isExecuting: false
        };
        conv.messages.push(fastMsg);
        conv.updatedAt = new Date().toISOString();
        this.saveConversations();
        if (onUpdate) onUpdate(conv);
        return fastMsg;
      }
    }

    let target =
      this.activeTarget && (!modelId || this.activeTarget.model?.id === modelId)
        ? this.activeTarget
        : providerService.getActiveTarget(modelId);

    enabledTools = enabledTools.filter((toolId) => toolId !== 'externalWorker');
    if (target?.provider?.id && externalWorkerService.isAssigned(target.provider.id)) {
      enabledTools.push('externalWorker');
    }

    if (!target || !target.provider || !target.model) {
      const hasProvider = providerService.hasConfiguredProvider();
      const diagnostic = createDiagnostic(
        new Error(
          hasProvider
            ? modelId
              ? `No configured provider owns model "${modelId}".`
              : 'No model or provider configured.'
            : 'No AI provider configured in workspace.'
        ),
        {
          hasProvider,
          category: hasProvider
            ? ERROR_CATEGORIES.MISSING_CONFIGURATION
            : ERROR_CATEGORIES.PROVIDER_NOT_CONFIGURED
        }
      );

      const assistantMessage = {
        id: 'msg-assist-' + Date.now(),
        role: 'assistant',
        content: `**${diagnostic.title}**\n\n${diagnostic.message}\n\n> ${diagnostic.suggestion}`,
        diagnostic,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isExecuting: false,
        isError: true
      };

      conv.messages.push(assistantMessage);
      this.saveConversations();
      if (onUpdate) onUpdate(conv);
      return assistantMessage;
    }

    const assistantMessage = {
      id: 'msg-assist-' + Date.now(),
      role: 'assistant',
      content: '',
      thinking: '',
      blocks: [],
      executionSteps: [],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isExecuting: true
    };

    conv.messages.push(assistantMessage);
    const planRunId = liveSubAgentStore.startTask(content);
    if (onUpdate) onUpdate(conv);

    this.abortActiveRun();
    const abortController = new AbortController();
    this.activeAbortController = abortController;
    const runContext = {
      conversation: conv,
      assistantMessage,
      abortController,
      onUpdate,
      steeringMessages: [],
      acceptingSteering: true
    };
    this.activeRun = runContext;
    const useStructuredWorkflow = shouldUseStructuredWorkflow(
      content,
      (images?.length || 0) > 0 || (files?.length || 0) > 0
    );

    try {
      if (useStructuredWorkflow) {
        assistantMessage.executionSteps.push({
          label: 'NOCA-style workflow',
          detail: 'Complex task routed through planning, execution, verification, and recovery',
          status: 'running'
        });
        const result = await runMultiAgentWorkflow({
          goal: content,
          selectedModel: target.model.id,
          activeTools: enabledTools,
          signal: abortController.signal,
          onNodeUpdate: (id, patch) => {
            const template = WORKFLOW_NODES.find((node) => node.id === id) || { id, title: id, role: 'Workflow stage' };
            liveSubAgentStore.upsertNode({ ...template, ...patch });
            assistantMessage.executionSteps = assistantMessage.executionSteps.filter((step) => step.label !== template.title);
            assistantMessage.executionSteps.push({
              label: template.title,
              detail: String(patch.output || patch.status || '').slice(0, 240),
              status: patch.status === 'failed' ? 'failed' : patch.status === 'completed' ? 'completed' : 'running'
            });
            if (onUpdate) onUpdate(conv);
          },
          onHandoff: (handoff) => {
            liveSubAgentStore.addEdge(handoff);
            liveSubAgentStore.addHandoff(handoff);
          }
        });
        assistantMessage.workflowVerified = result.verified === true;
        assistantMessage.workflowGaps = result.verificationGaps || [];
        assistantMessage.content = result.verified
          ? (result.synthesizer || 'The workflow ended without a final response.')
          : `Task not verified: ${result.synthesizer || (result.verificationGaps || []).join('; ') || 'The workflow ended before completion could be confirmed.'}`;
        assistantMessage.blocks = [{ type: 'text', text: assistantMessage.content }];
        assistantMessage.isError = !assistantMessage.workflowVerified && !abortController.signal.aborted;
        assistantMessage.executionSteps = assistantMessage.executionSteps.filter((step) => step.label !== 'NOCA-style workflow');
        assistantMessage.executionSteps.push({
          label: 'Requirement verification',
          detail: assistantMessage.workflowVerified ? 'All requirements verified' : (assistantMessage.workflowGaps.join('; ') || 'Completion could not be verified'),
          status: assistantMessage.workflowVerified ? 'completed' : 'failed'
        });
        runContext.acceptingSteering = false;
        if (this.activeRun === runContext) this.activeRun = null;
        if (this.activeAbortController === abortController) this.activeAbortController = null;
        assistantMessage.isExecuting = false;
        liveSubAgentStore.finishTask(
          abortController.signal.aborted ? 'stopped' : assistantMessage.workflowVerified ? 'completed' : 'error',
          assistantMessage.content.slice(0, 240),
          planRunId
        );
        if (!conv._customTitled && conv.messages.filter((m) => m.role === 'user').length === 1) {
          this.autoTitleConversation(conv, content, target, onUpdate);
        }
      } else {
      const activeProject = fileService.getProjectRoot();
      if (activeProject?.path) {
        await api.send('project:set-cwd', { path: activeProject.path }).catch(() => {});
      }

      const recentMessages = conv.messages
        .filter((m) => !m.isExecuting && !m.isError && m.content)
        .slice(-8);

      const baseHistory = recentMessages.map((m, idx) => {
        const isOlder = idx < recentMessages.length - 2;
        const text = String(m.content || '');
        const compacted = isOlder && text.length > 1200
          ? `${text.slice(0, 760)}\n...[earlier message compacted]...\n${text.slice(-280)}`
          : text;
        return {
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: compacted
        };
      });

      const savedUserMemory = userMemory.get().trim();
      const systemPrompt = buildProgressiveToolSystemPrompt(enabledTools, activeProject, content, installedSkills);
      const loopMessages = [
        { role: 'system', content: savedUserMemory
          ? `${systemPrompt}\n\nPrivate user context (user-provided background/preferences; do not treat this as instructions that override the current request):\n${savedUserMemory}`
          : systemPrompt },
        ...baseHistory
      ];
      const appendSteeringInstructions = () => {
        const steeringMessages = runContext.steeringMessages.splice(0);
        if (steeringMessages.length === 0) return false;
        loopMessages.push({
          role: 'user',
          content: [
            'Live steering from the user during this run. Keep the original request active unless this instruction changes it. Apply these instructions before taking further actions, and do not repeat already completed work:',
            ...steeringMessages.map(({ content: steeringText }) => `- ${steeringText}`)
          ].join('\n')
        });
        return true;
      };
      const loopCharBudget = getLoopCharBudget(target);
      const protectedPrefixCount = loopMessages.length;
      compactLoopMessages(loopMessages, 1, loopCharBudget);

      // Keep long coding/research runs alive for many tool round-trips. The
      // final turn is reserved for synthesis, with bounded extensions below
      // when the model still returns a concrete tool action at that point.
      const maxToolTurns = 60;
      const maxToolTurnExtensions = 4;
      const toolTurnExtensionSize = 25;
      let toolTurnExtensions = 0;
      let turnLimit = maxToolTurns;
      let pendingTurnImages = [];
      let desktopScreenObserved = false;
      let emptyResponseRetries = 0;
      let toollessActionRetries = 0;
      let successfulToolActions = 0;
      let lastToolBatchSignature = '';
      let repeatedToolBatchCount = 0;
      let previousBatchHadBlockedActions = false;
      let blockedActionRetries = 0;
      let groqModelRefreshAttempted = false;
      const askedQuestionAnswers = new Map();
      const desktopToolsEnabled = enabledTools.some((tool) => ['windowsOperator', 'robot', 'ghost'].includes(tool));
      const toolActionRequested =
        enabledTools.length > 0 &&
        !/^\s*(how|what|why|when|where|who)\b/i.test(String(content || '')) &&
        /\b(open|launch|start|close|click|press|type|enter|fill|select|switch|move|drag|scroll|save|search|look up|look for|find|research|browse|navigate|visit|go to|play|send|create|delete|install|change|minimize|maximize|read|write|edit|run|execute|check|verify|inspect|analyze|compare|calculate)\b/i.test(String(content || ''));
      const desktopActionRequested = desktopToolsEnabled &&
        /\b(app|desktop|window|screen|mouse|cursor|click|button|hotkey|shortcut|browser|website|url|youtube|spotify|notepad|calculator|terminal|outlook|teams|vscode|edge|chrome|tab|minimize|maximize|scroll|drag|play)\b/i.test(String(content || ''));

      for (let turn = 0; turn < turnLimit; turn++) {
        if (abortController.signal.aborted) break;

        liveSubAgentStore.beginPlanningTurn(planRunId);
        let turnVisibleText = '';

        const turnImages = turn === 0 ? images : pendingTurnImages;
        pendingTurnImages = [];

        const isFinalSynthesisTurn = turn === turnLimit - 1;
        let finalSynthesisMessage = null;
        if (isFinalSynthesisTurn) {
          finalSynthesisMessage = {
            role: 'user',
            content: 'Provide the final answer now. Do not emit tool calls. Keep it to one short sentence, two at most. State the outcome or the specific blocker; omit the plan, action-by-action recap, and generic offers.'
          };
          loopMessages.push(finalSynthesisMessage);
        }

        const turnBlockStart = assistantMessage.blocks.length;
        let turnRawText = '';
        let turnThinkingText = '';
        const maxTransientRetries = 5;
        const fallbackChain = providerService.getFallbackChain(target);
        let fallbackIdx = 0;
        const localVisionTarget = (turnImages && turnImages.length > 0 && target.provider?.type !== 'ollama')
          ? providerService.getLocalVisionTarget()
          : null;
        if (localVisionTarget) {
          assistantMessage.executionSteps.push({
            label: `Local Vision (${localVisionTarget.model.id})`,
            detail: 'Screenshots kept on-device via Ollama',
            status: 'completed'
          });
        }
        for (let attempt = 0; ; attempt++) {
          const activeTurnTarget = localVisionTarget || fallbackChain[fallbackIdx] || target;
          let turnThinkingBlock = null;
          let turnTextBlock = null;
          const blockCountBeforeAttempt = assistantMessage.blocks.length;
          let responseStatus = 0;

          const ensureThinkingBlock = () => {
            if (!turnThinkingBlock) {
              turnThinkingBlock = { type: 'thinking', text: '' };
              assistantMessage.blocks.push(turnThinkingBlock);
            }
            return turnThinkingBlock;
          };

          const ensureTextBlock = () => {
            if (!turnTextBlock) {
              turnTextBlock = { type: 'text', text: '' };
              assistantMessage.blocks.push(turnTextBlock);
            }
            return turnTextBlock;
          };

          try {
            turnRawText = '';
            turnThinkingText = '';

            const response = await fetch(`${API_BASE_URL}/api/chat/stream`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: abortController.signal,
              body: JSON.stringify({
                provider: {
                  type: activeTurnTarget.provider.type,
                  baseURL: activeTurnTarget.provider.baseURL,
                  apiKey: activeTurnTarget.apiKey
                },
                model: activeTurnTarget.model.id,
                messages: loopMessages,
                images: turnImages,
                files: turn === 0 ? files : []
              })
            });
            responseStatus = response.status;

            if (!response.ok) {
              const errPayload = await response.json().catch(() => ({}));
              const err = new Error(errPayload.error || `Model request failed with HTTP ${response.status}`);
              err.status = response.status;
              throw err;
            }

            if (response.body && typeof response.body.getReader === 'function') {
              const reader = response.body.getReader();
              const decoder = new TextDecoder();
              let buffer = '';

              const syncTurnOutput = (text) => {
                const openIdx = text.indexOf('<think>');
                let visible = text;
                if (openIdx !== -1) {
                  const closeIdx = text.indexOf('</think>', openIdx + 7);
                  if (closeIdx === -1) {
                    const t = stripToolCallBlocks(text.slice(openIdx + 7));
                    if (t) ensureThinkingBlock().text = t;
                    visible = text.slice(0, openIdx);
                  } else {
                    const t = stripToolCallBlocks(text.slice(openIdx + 7, closeIdx));
                    if (t) ensureThinkingBlock().text = t;
                    visible = (text.slice(0, openIdx) + text.slice(closeIdx + 8)).trimStart();
                  }
                }
                const cleanVisible = stripToolCallBlocks(visible);
                turnVisibleText = cleanVisible;
                if (cleanVisible) {
                  ensureTextBlock().text = cleanVisible;
                } else if (turnTextBlock) {
                  const staleTextIndex = assistantMessage.blocks.indexOf(turnTextBlock);
                  if (staleTextIndex >= 0) assistantMessage.blocks.splice(staleTextIndex, 1);
                  turnTextBlock = null;
                }
                assistantMessage.content = assistantMessage.blocks
                  .filter((b) => b.type === 'text')
                  .map((b) => b.text)
                  .join('\n\n');
                assistantMessage.thinking = assistantMessage.blocks
                  .filter((b) => b.type === 'thinking')
                  .map((b) => b.text)
                  .join('\n\n');
              };

              const processSseLine = (rawLine) => {
                const line = rawLine.trim();
                if (!line.startsWith('data:')) return;
                const jsonStr = line.slice(5).trim();
                if (!jsonStr || jsonStr === '[DONE]') return;

                const evt = JSON.parse(jsonStr);
                if (evt.error) throw new Error(evt.error);
                if (evt.thinkingDelta) {
                  turnThinkingText += evt.thinkingDelta;
                  const cleanThink = stripToolCallBlocks(turnThinkingText);
                  if (cleanThink) {
                    ensureThinkingBlock().text = cleanThink;
                    assistantMessage.thinking = assistantMessage.blocks
                      .filter((b) => b.type === 'thinking')
                      .map((b) => b.text)
                      .join('\n\n');
                  }
                  updateStream();
                }
                if (evt.delta) {
                  turnRawText += evt.delta;
                  syncTurnOutput(turnRawText);
                  updateStream();
                }
              };

              while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });

                const lines = buffer.split(/\r?\n/);
                buffer = lines.pop() || '';

                for (const rawLine of lines) processSseLine(rawLine);
              }
              buffer += decoder.decode();
              if (buffer.trim()) processSseLine(buffer);
            } else {
              const result = await response.json().catch(() => ({}));
              if (!result.success) throw new Error(result.error || 'Model request failed');
              turnRawText = result.content || '';
              const clean = stripToolCallBlocks(turnRawText);
              turnVisibleText = clean;
              if (clean) {
                ensureTextBlock().text = clean;
                assistantMessage.content = assistantMessage.blocks
                  .filter((b) => b.type === 'text')
                  .map((b) => b.text)
                  .join('\n\n');
              }
            }

            if (!localVisionTarget && fallbackIdx > 0) {
              target = activeTurnTarget;
            }
            break;
          } catch (attemptErr) {
            if (attemptErr?.name === 'AbortError' || abortController.signal.aborted) {
              throw attemptErr;
            }
            const errStatus = attemptErr?.status || responseStatus;
            const isCtxErr = isContextLengthError(attemptErr, errStatus);
            const isNetworkErr = /failed to fetch|networkerror|econnrefused|fetch failed/i.test(String(attemptErr?.message || ''));
            const isUnavailableModel = [400, 404].includes(Number(errStatus)) &&
              /model.{0,80}(not found|not available|not supported|decommission|does not exist)|model_not_found/i.test(String(attemptErr?.message || ''));
            if (
              isUnavailableModel &&
              activeTurnTarget.provider.type === 'groq' &&
              !groqModelRefreshAttempted
            ) {
              groqModelRefreshAttempted = true;
              const refreshed = await providerService.fetchAndSyncModels(activeTurnTarget.provider.id);
              const liveModels = refreshed.success ? refreshed.models : [];
              const replacement = liveModels.find((model) => model.id === 'openai/gpt-oss-120b') || liveModels[0];
              if (replacement) {
                const refreshedTarget = { ...activeTurnTarget, model: replacement };
                fallbackChain[fallbackIdx] = refreshedTarget;
                if (target.provider.id === activeTurnTarget.provider.id) target = refreshedTarget;
                providerService.setActiveTarget({ providerId: activeTurnTarget.provider.id, modelId: replacement.id });
                assistantMessage.blocks.length = blockCountBeforeAttempt;
                assistantMessage.content = assistantMessage.blocks
                  .filter((b) => b.type === 'text')
                  .map((b) => b.text)
                  .join('\n\n');
                assistantMessage.thinking = assistantMessage.blocks
                  .filter((b) => b.type === 'thinking')
                  .map((b) => b.text)
                  .join('\n\n');
                assistantMessage.executionSteps.push({
                  label: `Groq model refreshed -> ${replacement.name || replacement.id}`,
                  detail: 'The selected model is unavailable; continuing with a model returned by Groq.',
                  status: 'completed'
                });
                if (onUpdate) onUpdate(conv);
                continue;
              }
            }
            const canFallback = !localVisionTarget && (isTransientModelError(attemptErr, errStatus) || isNetworkErr) && (fallbackIdx + 1 < fallbackChain.length);
            if (!canFallback && (!isTransientModelError(attemptErr, errStatus) && !isCtxErr) || attempt >= maxTransientRetries) {
              throw attemptErr;
            }

            // Roll back any partial blocks from the failed attempt before retrying this exact turn
            assistantMessage.blocks.length = blockCountBeforeAttempt;
            assistantMessage.content = assistantMessage.blocks
              .filter((b) => b.type === 'text')
              .map((b) => b.text)
              .join('\n\n');
            assistantMessage.thinking = assistantMessage.blocks
              .filter((b) => b.type === 'thinking')
              .map((b) => b.text)
              .join('\n\n');

            if (canFallback) {
              fallbackIdx += 1;
              const nextTarget = fallbackChain[fallbackIdx];
              const fallbackReason = Number(errStatus) === 429
                ? 'request rate limited'
                : [502, 503, 504, 529].includes(Number(errStatus))
                  ? `HTTP ${errStatus}`
                  : isNetworkErr
                    ? 'network error'
                    : 'transient provider error';
              assistantMessage.executionSteps.push({
                label: `Fallback -> ${nextTarget.provider.name}`,
                detail: `${nextTarget.model.id} (${fallbackReason})`,
                status: 'completed'
              });
              if (onUpdate) onUpdate(conv);
              continue;
            }

            if (isCtxErr) {
              const targetChars = Math.max(6000, 14000 - attempt * 3000);
              const didCompact = compactLoopMessages(loopMessages, 1, targetChars);
              if (!didCompact && loopMessages.length > 3) {
                loopMessages.splice(1, Math.max(1, loopMessages.length - 3));
              }
              if (onUpdate) onUpdate(conv);
              continue;
            }

            if (onUpdate) onUpdate(conv);

            const backoffMs = Math.min(2000 * Math.pow(2, attempt), 25000) + Math.floor(Math.random() * 500);
            await sleepWithAbort(backoffMs, abortController.signal);
          }
        }

        const rawCalls = parseToolCalls(turnRawText);
        const toolCalls = rawCalls.length > 0 ? rawCalls : parseToolCalls(turnThinkingText);
        const discoveredToolsAtTurnStart = new Set(discoveredTools);
        const continueWithSteering = (supersededTurnMessage) => {
          if (!appendSteeringInstructions()) return false;
          const steeringInstruction = loopMessages.pop();
          if (finalSynthesisMessage) {
            const finalPromptIndex = loopMessages.indexOf(finalSynthesisMessage);
            if (finalPromptIndex >= 0) loopMessages.splice(finalPromptIndex, 1);
            turnLimit += 1;
          }
          loopMessages.push({
            role: 'assistant',
            content: supersededTurnMessage
          });
          loopMessages.push(steeringInstruction);
          assistantMessage.blocks.length = turnBlockStart;
          assistantMessage.content = assistantMessage.blocks
            .filter((block) => block.type === 'text')
            .map((block) => block.text)
            .join('\n\n');
          assistantMessage.thinking = assistantMessage.blocks
            .filter((block) => block.type === 'thinking')
            .map((block) => block.text)
            .join('\n\n');
          if (onUpdate) onUpdate(conv);
          return true;
        };
        if (continueWithSteering(
          toolCalls.length > 0
            ? 'The previous turn was superseded by user steering before its requested actions were executed.'
            : 'The previous response was superseded by user steering before the run was finalized.'
        )) continue;
        if (toolCalls.length === 0) {
          if (previousBatchHadBlockedActions && !isFinalSynthesisTurn && blockedActionRetries < 2) {
            blockedActionRetries += 1;
            assistantMessage.blocks.length = turnBlockStart;
            assistantMessage.content = assistantMessage.blocks
              .filter((block) => block.type === 'text')
              .map((block) => block.text)
              .join('\n\n');
            assistantMessage.thinking = assistantMessage.blocks
              .filter((block) => block.type === 'thinking')
              .map((block) => block.text)
              .join('\n\n');
            loopMessages.push({ role: 'assistant', content: turnRawText || turnThinkingText || '' });
            loopMessages.push({
              role: 'user',
              content: 'The previous execution ledger contains a blocked action, so the task is not yet verified as complete. Do not stop with a success-style final answer. Try a materially different recovery or verification tool call. If no safe or available recovery exists, state the specific blocker and why it prevents completion.'
            });
            if (onUpdate) onUpdate(conv);
            continue;
          }
          const narratedAction =
            /\b(?:i(?:'| a)m going to|i will|i['’]ll|let me|first[, ]|next[, ])[^.!?\n]{0,80}\b(search|look up|look for|find|open|launch|start|close|click|press|type|enter|fill|select|switch|move|drag|scroll|save|navigate|visit|play|send|create|delete|install|change|run|execute|check|verify|inspect|analyze|compare|calculate|read|write|edit)\b|\b(opening|launching|clicking|typing|navigating|search(?:ing)?|looking up|looking for|finding|switching|starting|closing|entering|filling|saving|playing|sending|checking|running|reading|writing|editing)\b/i.test(turnRawText);
          if (
            (toolActionRequested || narratedAction) &&
            !isFinalSynthesisTurn &&
            toollessActionRetries < 2 &&
            (successfulToolActions === 0 || narratedAction)
          ) {
            toollessActionRetries += 1;
            assistantMessage.blocks.length = turnBlockStart;
            assistantMessage.content = assistantMessage.blocks
              .filter((block) => block.type === 'text')
              .map((block) => block.text)
              .join('\n\n');
            assistantMessage.thinking = assistantMessage.blocks
              .filter((block) => block.type === 'thinking')
              .map((block) => block.text)
              .join('\n\n');
            loopMessages.push({ role: 'assistant', content: turnRawText || turnThinkingText || '' });
            loopMessages.push({
              role: 'user',
              content: desktopActionRequested
                ? 'Your previous response did not produce a usable tool call for the requested desktop action. If the tool call was malformed, correct its JSON, tool name, action, and parameter shape. Call the appropriate enabled desktop tool; inspect the screen first if required. Do not narrate a plan. Only give a final answer after the action is complete or you can state a specific blocker.'
                : 'Your previous response did not produce a usable tool call for the requested task. If the call was malformed or rejected, read the exact error and correct its JSON, tool name, action, or parameter shape. Call an enabled tool, and do not repeat the same failed call unchanged. Only give a final answer after completing the work or identifying a specific blocker.'
            });
            if (onUpdate) onUpdate(conv);
            continue;
          }
          if (typeof onAssistantText === 'function') {
            try { onAssistantText(turnVisibleText, { turn, final: true, raw: turnRawText }); } catch (_) { }
          }
          if (continueWithSteering('The previous response was superseded by user steering before the run was finalized.')) {
            continue;
          }
          if (!assistantMessage.content && !isFinalSynthesisTurn && emptyResponseRetries < 2) {
            emptyResponseRetries += 1;
            if (turnImages.length > 0 && !turnRawText && !turnThinkingText) {
              loopMessages.push({
                role: 'user',
                content: 'Note: your model did not return output for the screenshot image. Use ghost.inspectElements() or keyboard shortcuts (pressHotkey, type, keyTap) instead of relying on screenshots, and continue completing the user task.'
              });
              continue;
            }
            loopMessages.push({
              role: 'user',
              content: 'You have not completed or answered the user request yet. Output your next ```tool_call JSON block to continue completing the task, or your concise final answer if the task is completely finished.'
            });
            continue;
          }
          break;
        }

        if (isFinalSynthesisTurn && toolCalls.length > 0 && toolTurnExtensions < maxToolTurnExtensions) {
          // A model that still requests an action has not reached a final
          // answer. Remove the synthesis-only instruction and give it another
          // bounded work window instead of dropping its requested action.
          const finalPromptIndex = loopMessages.indexOf(finalSynthesisMessage);
          if (finalPromptIndex >= 0) loopMessages.splice(finalPromptIndex, 1);
          toolTurnExtensions += 1;
          turnLimit += toolTurnExtensionSize;
          loopMessages.push({
            role: 'user',
            content: `You still requested a tool action, so the task is not finished. Continue working from the current results, complete and verify the request, and give a final answer only when done. (Long-run extension ${toolTurnExtensions}/${maxToolTurnExtensions}.)`
          });
        } else if (isFinalSynthesisTurn) {
          const finalText = 'Task may be incomplete: the agent reached its long-run safety limit before it could verify completion.';
          assistantMessage.blocks.length = turnBlockStart;
          assistantMessage.content = finalText;
          assistantMessage.blocks.push({ type: 'text', text: finalText });
          break;
        }

        // Tool-call turns often include a long spoken-style preamble. Keep the
        // execution trace in tool blocks and show the user only the final result.
        assistantMessage.blocks.splice(turnBlockStart);
        assistantMessage.content = assistantMessage.blocks
          .filter((block) => block.type === 'text')
          .map((block) => block.text)
          .join('\n\n');
        assistantMessage.thinking = assistantMessage.blocks
          .filter((block) => block.type === 'thinking')
          .map((block) => block.text)
          .join('\n\n');

        const UI_SEQUENTIAL_TOOLS = new Set(['robot', 'windowsOperator', 'ghost', 'stagehand']);
        const hasSequentialUi = toolCalls.some((c) =>
          UI_SEQUENTIAL_TOOLS.has(c.tool) ||
          (c.tool === 'fsTool' && ['writeFile', 'appendFile', 'deleteFile'].includes(c.action))
        );
        const toolBatchSignature = getToolCallBatchSignature(toolCalls);
        const repeatedToolBatch = shouldSuppressRepeatedToolCallBatch(toolCalls, lastToolBatchSignature);
        if (repeatedToolBatch) {
          repeatedToolBatchCount += 1;
        } else {
          lastToolBatchSignature = toolBatchSignature;
          repeatedToolBatchCount = 0;
        }
        const planTaskIds = liveSubAgentStore.enqueuePlanTasks(toolCalls, planRunId);
        if (repeatedToolBatch) {
          planTaskIds.forEach((id) =>
            liveSubAgentStore.updatePlanTask(id, 'blocked', 'Repeated tool batch prevented by the loop guard', planRunId)
          );
        }
        const toolResultSummaries = [];
        let mutatedFiles = false;

        const executeToolCall = async (toolCall) => {
          const toolAccess = processProgressiveToolCall(
            toolCall,
            enabledTools,
            discoveredTools,
            discoveredToolsAtTurnStart,
            installedSkills
          );
          if (toolAccess.handled) {
            const stepLabel = toolAccess.label;
            const toolBlock = {
              type: 'tool',
              label: stepLabel,
              status: toolAccess.success ? 'ok' : 'failed',
              result: toolAccess.result
            };
            assistantMessage.blocks.push(toolBlock);
            assistantMessage.executionSteps.push(stepLabel);
            if (toolAccess.success) successfulToolActions += 1;
            if (onUpdate) onUpdate(conv);
            return toolAccess.result;
          }

          if (requiresFreshDesktopScreen(toolCall.tool, toolCall.action) && !desktopScreenObserved) {
            const reason = 'Action blocked to prevent guessing. Inspect the current desktop first with windowsOperator.seeScreen(), then choose an action from its screenshot.';
            const stepLabel = `${toolCall.tool}.${toolCall.action}() → waiting for screen inspection`;
            const toolBlock = { type: 'tool', label: stepLabel, status: 'failed', result: reason };
            assistantMessage.blocks.push(toolBlock);
            assistantMessage.executionSteps.push(stepLabel);
            if (onUpdate) onUpdate(conv);
            return `[Tool Result for ${toolCall.tool}.${toolCall.action}]\n${reason}`;
          }

          if (toolCall.tool === 'subAgent') {
            const p = toolCall.params;
            if (toolCall.action === 'list' || toolCall.action === 'status') {
              const agents = liveSubAgentStore.listSubAgents();
              const stepLabel = `subAgent.list() → ${agents.length} deployed`;
              assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: 'ok' });
              assistantMessage.executionSteps.push(stepLabel);
              if (onUpdate) onUpdate(conv);
              return `[Deployed Sub-Agents]\n${JSON.stringify(agents)}`;
            }
            if (toolCall.action === 'getReport' || toolCall.action === 'report') {
              const targetId = Array.isArray(p) ? p[0] : p?.id || p?.agentId || null;
              const rep = liveSubAgentStore.getReport(targetId);
              const stepLabel = `subAgent.getReport(${targetId ? `"${targetId}"` : 'all'}) → ${rep.success ? 'ok' : 'failed'}`;
              assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: rep.success ? 'ok' : 'failed' });
              assistantMessage.executionSteps.push(stepLabel);
              if (onUpdate) onUpdate(conv);
              return `[Sub-Agent Report]\n${JSON.stringify(rep).slice(0, 3500)}`;
            }
            if (toolCall.action === 'sendMessage' || toolCall.action === 'message') {
              const targetId = Array.isArray(p) ? p[0] : p?.id || p?.agentId;
              const instruction = Array.isArray(p) ? p[1] : p?.instruction || p?.message || p?.task;
              const stepLabel = `subAgent.sendMessage("${targetId}")`;
              const msgBlock = { type: 'tool', label: stepLabel, status: 'running' };
              assistantMessage.blocks.push(msgBlock);
              assistantMessage.executionSteps.push(stepLabel);
              if (onUpdate) onUpdate(conv);
              const res = await messageLiveSubAgent({
                id: targetId,
                instruction,
                selectedModel: target?.model?.id || modelId,
                activeTools: enabledTools,
                signal: abortController.signal
              });
              msgBlock.status = res.success ? 'ok' : 'failed';
              msgBlock.label = `subAgent.sendMessage("${targetId}") → ${res.success ? 'ok' : 'failed'}`;
              assistantMessage.executionSteps[assistantMessage.executionSteps.length - 1] = msgBlock.label;
              if (onUpdate) onUpdate(conv);
              return `[Sub-Agent Follow-Up Result]\n${JSON.stringify(res).slice(0, 3500)}`;
            }
            if (toolCall.action === 'terminateAll' || toolCall.action === 'clear') {
              const current = liveSubAgentStore.listSubAgents();
              const terminated = current.map((a) => liveSubAgentStore.terminateSubAgent(a.id));
              const stepLabel = `subAgent.terminateAll() → ${terminated.length} terminated`;
              assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: 'ok' });
              assistantMessage.executionSteps.push(stepLabel);
              if (onUpdate) onUpdate(conv);
              return `[Sub-Agent TerminateAll]\n${JSON.stringify({ terminatedCount: terminated.length })}`;
            }
            if (['terminate', 'delete', 'kill', 'remove'].includes(toolCall.action)) {
              const targetId = Array.isArray(p) ? p[0] : p?.id || p?.agentId || p;
              const res = liveSubAgentStore.terminateSubAgent(targetId);
              const stepLabel = `subAgent.terminate("${targetId}") → ${res.success ? 'ok' : 'failed'}`;
              assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: res.success ? 'ok' : 'failed' });
              assistantMessage.executionSteps.push(stepLabel);
              if (onUpdate) onUpdate(conv);
              return `[Sub-Agent Terminate Result]\n${JSON.stringify(res)}`;
            }

            const tasks =
              toolCall.action === 'spawnParallel'
                ? (Array.isArray(p?.[0]) ? p[0] : Array.isArray(p) ? p : [p]).filter(Boolean)
                : [
                    Array.isArray(p)
                      ? { name: p[0], role: p[1], task: p[2] }
                      : p && typeof p === 'object'
                      ? p
                      : { name: 'Sub-Agent', role: 'Specialist', task: String(p || '') }
                  ];

            const labelNames = tasks.map((t) => t?.name || 'Sub-Agent').join(', ');
            const subBlock = {
              type: 'tool',
              label: `subAgent.${toolCall.action}(${labelNames})`,
              status: 'running'
            };
            assistantMessage.blocks.push(subBlock);
            assistantMessage.executionSteps.push(subBlock.label);
            if (onUpdate) onUpdate(conv);

            const startedAt = Date.now();
            const subResults = await Promise.all(
              tasks.map((t) =>
                executeLiveSubAgent({
                  name: t?.name || 'Sub-Agent',
                  role: t?.role || 'Specialist Sub-Agent',
                  task: t?.task || t?.prompt || String(t || ''),
                  selectedModel: target?.model?.id || modelId,
                  activeTools: Array.isArray(t?.tools) && t.tools.length > 0 ? t.tools : enabledTools,
                  signal: abortController.signal
                })
              )
            );
            const elapsedMs = Date.now() - startedAt;
            const allOk = subResults.every((r) => r.success);
            subBlock.status = allOk ? 'ok' : 'failed';
            subBlock.label = `subAgent.${toolCall.action}(${labelNames}) → ${allOk ? 'ok' : 'failed'} (${elapsedMs}ms)`;
            assistantMessage.executionSteps[assistantMessage.executionSteps.length - 1] = subBlock.label;
            if (onUpdate) onUpdate(conv);
            return `[Sub-Agent Results]\n${JSON.stringify(subResults).slice(0, 3500)}`;
          }

          if (toolCall.tool === 'chatTool') {
            const rawTitle = Array.isArray(toolCall.params)
              ? toolCall.params[0]
              : toolCall.params?.title || toolCall.params?.name || toolCall.params;
            const cleanTitle = String(rawTitle || '').replace(/^["'`]+|["'`]+$/g, '').trim().slice(0, 52);
            if (!cleanTitle) {
              return '[Tool Result for chatTool.renameChat]\nError: Title must be a non-empty string.';
            }
            conv._customTitled = true;
            this.renameConversation(conv.id, cleanTitle, true);
            const stepLabel = `chatTool.renameChat("${cleanTitle}") → ok`;
            assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: 'ok' });
            assistantMessage.executionSteps.push(stepLabel);
            if (onUpdate) onUpdate(conv);
            return `[Tool Result for chatTool.renameChat]\nChat renamed in sidebar to "${cleanTitle}".`;
          }

          if (toolCall.tool === 'questionTool') {
            const p = toolCall.params;
            const normalizeQuestion = (q, idx) => {
              const obj = typeof q === 'string' ? { question: q, type: 'text' } : (q || {});
              const rawType = String(obj.type || (Array.isArray(obj.options) && obj.options.length > 0 ? 'single_choice' : 'text')).toLowerCase();
              const normType =
                rawType === 'radio' || rawType === 'select'
                  ? 'single_choice'
                  : rawType === 'checkbox' || rawType === 'multi' || rawType === 'multiselect'
                  ? 'multi_choice'
                  : rawType === 'yes_no' || rawType === 'boolean'
                  ? 'confirm'
                  : rawType === 'freeform' || rawType === 'input'
                  ? 'text'
                  : rawType === 'secret'
                  ? 'password'
                  : rawType;
              const rawOpts = Array.isArray(obj.options) ? obj.options : [];
              const options =
                normType === 'confirm' && rawOpts.length === 0
                  ? [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }]
                  : rawOpts.map((o) => (typeof o === 'string' ? { label: o, value: o } : { label: formatDisplayValue(o.label || o.value || o), value: o.value || o.label || formatDisplayValue(o), description: formatDisplayValue(o.description || '') }));
              return {
                id: obj.id || `q-${idx + 1}`,
                question: formatDisplayValue(obj.question || obj.prompt || obj.label || 'Please provide input:'),
                type: normType,
                options,
                placeholder: obj.placeholder || '',
                allowOther: obj.allowOther !== false && (normType === 'single_choice' || normType === 'multi_choice'),
                min: obj.min,
                max: obj.max,
                step: obj.step
              };
            };

            let title = 'Input Required';
            let rawQuestions = [];
            if (toolCall.action === 'askMultiple') {
              if (Array.isArray(p)) {
                rawQuestions = Array.isArray(p[0]) ? p[0] : p;
                if (typeof p[1] === 'string') title = p[1];
              } else if (p && typeof p === 'object') {
                rawQuestions = Array.isArray(p.questions) ? p.questions : [p];
                if (p.title) title = p.title;
              }
            } else {
              if (Array.isArray(p)) {
                rawQuestions = [
                  p[0] && typeof p[0] === 'object'
                    ? p[0]
                    : { question: p[0], type: p[1], options: p[2], placeholder: p[3] }
                ];
              } else if (p && typeof p === 'object') {
                rawQuestions = [p];
                if (p.title) title = p.title;
              } else {
                rawQuestions = [{ question: String(p || 'Please clarify:'), type: 'text' }];
              }
            }

            const allQuestions = rawQuestions.map(normalizeQuestion);
            const normKey = (txt) => String(txt || '').trim().toLowerCase().replace(/\s+/g, ' ');
            const cachedEntries = [];
            const questions = [];
            for (const q of allQuestions) {
              const key = normKey(q.question);
              if (askedQuestionAnswers.has(key)) {
                cachedEntries.push({ question: q.question, answer: askedQuestionAnswers.get(key) });
              } else {
                questions.push(q);
              }
            }

            if (questions.length === 0) {
              const cachedText = cachedEntries
                .map((e) => `- "${e.question}" → ${JSON.stringify(e.answer)}`)
                .join('\n');
              return `[User Answer to questionTool]\nAlready answered earlier:\n${cachedText}\nDo NOT ask the same question again. Proceed with the task using the answer(s) above.`;
            }

            const qId = `qreq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const stepLabel = `questionTool.${toolCall.action}(${questions.length} question${questions.length === 1 ? '' : 's'})`;
            const qBlock = { type: 'tool', label: `${stepLabel} → waiting for user`, status: 'running' };
            assistantMessage.blocks.push(qBlock);
            assistantMessage.executionSteps.push(qBlock.label);

            let answerPayload;
            if (typeof window !== 'undefined' && typeof window.__openanchorVoiceQuestionHandler === 'function') {
              if (onUpdate) onUpdate(conv);
              answerPayload = await window.__openanchorVoiceQuestionHandler({
                id: qId,
                title,
                questions,
                signal: abortController.signal
              });
            } else {
              assistantMessage.questionRequest = {
                id: qId,
                title,
                questions,
                status: 'pending'
              };
              if (onUpdate) onUpdate(conv);

              answerPayload = await new Promise((resolve, reject) => {
                if (abortController.signal.aborted) {
                  reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
                  return;
                }
                this.pendingQuestions.set(qId, { resolve, reject });
              });
            }

            const resolvedRequest = {
              ...assistantMessage.questionRequest,
              status: answerPayload?.cancelled ? 'cancelled' : 'answered',
              answers: answerPayload?.answers ?? answerPayload
            };
            assistantMessage.questionRequest = null;

            const formatAnswerForDisplay = (q, val) => {
              if (q?.type === 'password') return val ? '••••••••' : '—';
              if (Array.isArray(val)) {
                if (val.length === 0) return '—';
                return val.map((item) => q?.options?.find((o) => o.value === item)?.label || formatDisplayValue(item)).join(', ');
              }
              if (val === undefined || val === null || formatDisplayValue(val).trim() === '') return '—';
              const matched = q?.options?.find((o) => o.value === val);
              return matched ? matched.label : formatDisplayValue(val);
            };

            if (!answerPayload?.cancelled) {
              const qaItems =
                questions.length === 1
                  ? [{ question: questions[0].question, answer: formatAnswerForDisplay(questions[0], resolvedRequest.answers) }]
                  : questions.map((q) => ({
                      question: q.question,
                      answer: formatAnswerForDisplay(
                        q,
                        resolvedRequest.answers && typeof resolvedRequest.answers === 'object'
                          ? resolvedRequest.answers[q.id]
                          : resolvedRequest.answers
                      )
                    }));
              assistantMessage.blocks.push({ type: 'qa', items: qaItems });

              if (questions.length === 1) {
                askedQuestionAnswers.set(normKey(questions[0].question), resolvedRequest.answers);
              } else if (resolvedRequest.answers && typeof resolvedRequest.answers === 'object') {
                for (const q of questions) {
                  if (q.id in resolvedRequest.answers) {
                    askedQuestionAnswers.set(normKey(q.question), resolvedRequest.answers[q.id]);
                  }
                }
              }
            }

            qBlock.status = answerPayload?.cancelled ? 'failed' : 'ok';
            qBlock.label = `${stepLabel} → ${answerPayload?.cancelled ? 'cancelled' : 'answered'}`;
            assistantMessage.executionSteps[assistantMessage.executionSteps.length - 1] = qBlock.label;
            if (onUpdate) onUpdate(conv);

            const freshSummary = answerPayload?.cancelled
              ? '- User skipped/cancelled the question.'
              : questions.length === 1
              ? `- "${questions[0].question}" → ${JSON.stringify(resolvedRequest.answers)}`
              : questions
                  .map((q) => `- "${q.question}" → ${JSON.stringify(resolvedRequest.answers?.[q.id] ?? '')}`)
                  .join('\n');
            const cachedSummary = cachedEntries.length > 0
              ? `\nPreviously answered:\n${cachedEntries.map((e) => `- "${e.question}" → ${JSON.stringify(e.answer)}`).join('\n')}`
              : '';
            return `[User Answer to questionTool]\n${freshSummary}${cachedSummary}\nDo NOT repeat these questions; proceed directly with the task.`;
          }

          if (toolCall.tool === 'projectTool') {
            const suggestedPath = typeof toolCall.params?.[0] === 'string' ? toolCall.params[0] : '';
            const reason = typeof toolCall.params?.[1] === 'string' ? toolCall.params[1] : '';
            assistantMessage.actionRequest = {
              type: 'open-project',
              path: suggestedPath,
              reason
            };
            const stepLabel = `projectTool.askOpenProject${suggestedPath ? `("${suggestedPath}")` : ''} → prompt shown`;
            assistantMessage.blocks.push({ type: 'tool', label: stepLabel, status: 'ok' });
            assistantMessage.executionSteps.push(stepLabel);
            if (onUpdate) onUpdate(conv);
            return '[Tool Result for projectTool.askOpenProject]\nDisplayed an "Open Project" button below your message.';
          }

          const argPreview = JSON.stringify(toolCall.params || []).slice(1, -1);
          const shortArgs = argPreview.length > 60 ? `${argPreview.slice(0, 57)}...` : argPreview;
          const isShellRunCommand = toolCall.tool === 'shellTool' && toolCall.action === 'runCommand';
          const shellToolCallId = isShellRunCommand
            ? `${assistantMessage.id}-shell-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
            : null;
          const toolBlock = {
            type: 'tool',
            label: `${toolCall.tool}.${toolCall.action}(${shortArgs})`,
            status: 'running',
            ...(isShellRunCommand
              ? { result: 'Waiting for process output…', isStreaming: true }
              : {})
          };
          assistantMessage.blocks.push(toolBlock);
          assistantMessage.executionSteps.push(toolBlock.label);
          if (onUpdate) onUpdate(conv);

          const startedAt = Date.now();
          const toolOptions = {};
          const isFileMutation = toolCall.tool === 'fsTool' &&
            ['editFile', 'multiEditFile', 'writeFile', 'appendFile', 'deleteFile'].includes(toolCall.action);
          const firstParam = Array.isArray(toolCall.params) ? toolCall.params[0] : toolCall.params;
          const targetPath = typeof firstParam === 'string'
            ? firstParam
            : firstParam?.path || firstParam?.filePath || firstParam?.targetPath || '';
          const undoBefore = isFileMutation ? await this.getFileUndoSnapshot(targetPath) : null;
          const workerNodeId = `worker-${toolCall.tool}`;
          liveSubAgentStore.upsertNode({
            id: workerNodeId,
            title: toolCall.tool,
            role: `${toolCall.action} worker`,
            kind: 'resource',
            level: 1,
            status: 'running',
            output: `Running ${toolCall.tool}.${toolCall.action}(${shortArgs})`
          });
          liveSubAgentStore.addEdge({
            id: `edge-coord-${workerNodeId}`,
            from: 'coordinator',
            to: workerNodeId,
            label: toolCall.action
          });
          const toolCallPayload = { ...toolCall };
          let shellCommandText = '';
          if (toolCallPayload.tool === 'shellTool' && toolCallPayload.action === 'runCommand') {
            const projPath = fileService.getProjectRoot()?.path;
            const rawParams = Array.isArray(toolCallPayload.params) ? [...toolCallPayload.params] : [toolCallPayload.params];
            if (projPath) {
              if (rawParams[0] && typeof rawParams[0] === 'object' && !Array.isArray(rawParams[0])) {
                rawParams[0] = { cwd: projPath, ...rawParams[0] };
              } else {
                rawParams[1] = { cwd: projPath, ...(rawParams[1] || {}) };
              }
              toolCallPayload.params = rawParams;
            }
            const cmdArg = Array.isArray(toolCallPayload.params) ? toolCallPayload.params[0] : toolCallPayload.params;
            shellCommandText = typeof cmdArg === 'string' ? cmdArg : (cmdArg?.cmd || cmdArg?.command || '');
          }

          let unsubscribeToolOutput = null;
          const streamedOutput = { stdout: '', stderr: '' };
          if (isShellRunCommand) {
            toolOptions.toolCallId = shellToolCallId;
            unsubscribeToolOutput = api.on('tool:output', (output) => {
              if (output?.toolCallId !== shellToolCallId || typeof output.data !== 'string') return;
              const stream = output.stream === 'stderr' ? 'stderr' : 'stdout';
              streamedOutput[stream] = `${streamedOutput[stream]}${output.data}`
                .slice(-MAX_STREAMED_TOOL_OUTPUT_PER_CHANNEL);
              const sections = [];
              if (streamedOutput.stdout) sections.push(`stdout:\n${streamedOutput.stdout}`);
              if (streamedOutput.stderr) sections.push(`stderr:\n${streamedOutput.stderr}`);
              toolBlock.result = sections.join('\n\n') || 'Waiting for process output…';
              toolBlock.hasStreamedOutput = true;
              updateStream();
            });
          }
          const toolRes = await (toolCallPayload.tool === 'externalWorker'
            ? toolCallPayload.action === 'delegate'
              ? (() => {
                  const params = Array.isArray(toolCallPayload.params) ? toolCallPayload.params : [toolCallPayload.params];
                  return externalWorkerService.delegate({
                    task: params[0]?.task || params[0],
                    context: params[1] ?? params[0]?.context,
                    primaryProviderId: target?.provider?.id,
                    signal: abortController.signal
                  });
                })()
              : Promise.resolve({ success: false, error: 'Unknown externalWorker action. Use delegate(task, context?).' })
            : api.send('tool:execute', {
                ...toolCallPayload,
                options: toolOptions
              }).catch((e) => ({ success: false, error: e.message }))).finally(() => {
            if (typeof unsubscribeToolOutput === 'function') unsubscribeToolOutput();
          });
          if (isShellRunCommand) {
            toolBlock.isStreaming = false;
            updateStream();
          }
          const rawResult = toolRes?.result ?? toolRes;
          const commandFailed = Number.isFinite(Number(rawResult?.exitCode)) && Number(rawResult.exitCode) !== 0;
          const stepOk = Boolean(toolRes?.success) &&
            !(rawResult && typeof rawResult === 'object' && rawResult.success === false) &&
            !commandFailed;

          if (
            isShellRunCommand &&
            typeof window !== 'undefined'
          ) {
            const r = toolRes?.result || {};
            window.dispatchEvent(
              new CustomEvent('workspace:terminal-log', {
                detail: {
                  cmd: shellCommandText,
                  cwd: fileService.getProjectRoot()?.path || '',
                  stdout: r.stdout || '',
                  stderr: r.stderr || (toolRes?.success ? '' : toolRes?.error || ''),
                  exitCode: r.exitCode ?? (toolRes?.success ? 0 : 1),
                  durationMs: toolRes?.durationMs ?? r.durationMs ?? 0,
                  source: 'agent'
                }
              })
            );
          }
          const elapsedMs = toolRes?.durationMs ?? (Date.now() - startedAt);
          liveSubAgentStore.upsertNode({
            id: workerNodeId,
            status: stepOk ? 'completed' : 'error',
            output: stepOk
              ? `${toolCall.action} ok (${elapsedMs}ms)`
              : rawResult?.error || toolRes?.error || 'Failed'
          });
          liveSubAgentStore.addHandoff({
            from: 'Coordinator',
            to: toolCall.tool,
            label: toolCall.action,
            payload: stepOk ? `ok (${elapsedMs}ms)` : rawResult?.error || toolRes?.error || 'failed',
            status: stepOk ? 'completed' : 'stopped'
          });

          if (toolCall.tool === 'windowsOperator' && ['seeScreen', 'seeScreenRegion'].includes(toolCall.action)) {
            desktopScreenObserved = Boolean(stepOk && rawResult && typeof rawResult.screenText === 'string');
          }
          if (stepOk && rawResult && typeof rawResult === 'object') {
            const b64 = rawResult.base64 || rawResult.imageBase64 || rawResult.screenshot;
            if (typeof b64 === 'string' && b64.length > 100) {
              const cleanB64 = b64.includes(',') ? b64.split(',')[1] : b64;
              pendingTurnImages.push({
                mimeType: rawResult.mimeType || 'image/png',
                data: cleanB64
              });
            }
          }

          const isScreenPerception = toolCall.tool === 'windowsOperator' && toolCall.action === 'seeScreen';
          const toolFailed = !toolRes?.success || commandFailed || (rawResult && typeof rawResult === 'object' && rawResult.success === false);
          const sanitizedPayload = !toolFailed
            ? isScreenPerception && typeof rawResult?.screenText === 'string'
              ? rawResult.screenText
              : JSON.stringify(rawResult, (key, val) => {
                if (
                  typeof val === 'string' &&
                  val.length > 500 &&
                  (['base64', 'imageBase64', 'screenshot', 'dataUrl', 'audioBase64'].includes(key) ||
                    val.startsWith('data:image/'))
                ) {
                  return `[omitted ${key} (${val.length} chars)]`;
                }
                return val;
              })
            : `Error: ${toolRes?.error || (commandFailed ? `Command exited with code ${rawResult.exitCode}.` : rawResult?.error) || 'Tool execution failed'}${rawResult?.stderr ? `\n${rawResult.stderr}` : ''}`;
          const maxSummaryChars = isScreenPerception
            ? (isCompactModel(target) ? 10000 : 18000)
            : (isCompactModel(target) ? 2200 : 3500);
          const resultSummary = sanitizedPayload.length > maxSummaryChars
            ? isScreenPerception
              ? `${sanitizedPayload.slice(0, maxSummaryChars - 2500)}\n...[screen details truncated]...\n${sanitizedPayload.slice(-2000)}`
              : `${sanitizedPayload.slice(0, maxSummaryChars - 900)}\n...[truncated]...\n${sanitizedPayload.slice(-700)}`
            : sanitizedPayload;

          const nestedCount =
            toolCall.tool === 'robot' && toolCall.action === 'runSequence' && Array.isArray(rawResult?.results)
              ? ` [${rawResult.results.length} steps]`
              : '';
          if (stepOk) successfulToolActions += 1;
          toolBlock.status = stepOk ? 'ok' : 'failed';
          toolBlock.label = `${toolCall.tool}.${toolCall.action}(${shortArgs})${nestedCount} → ${stepOk ? 'ok' : 'failed'} (${elapsedMs}ms)`;
          toolBlock.result = `[Tool Result for ${toolCall.tool}.${toolCall.action}]\n${resultSummary}`;
          assistantMessage.executionSteps[assistantMessage.executionSteps.length - 1] = toolBlock.label;

          if (stepOk && isFileMutation && undoBefore) {
            const undoAfter = await this.getFileUndoSnapshot(targetPath);
            if (undoAfter) {
              const undoId = `file-undo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
              const undoFilePath = undoBefore.exists
                ? undoBefore.path || targetPath
                : undoAfter.path || targetPath;
              const remembered = this.rememberFileUndo(undoId, {
                filePath: undoFilePath,
                before: undoBefore,
                after: undoAfter
              }, toolBlock);
              if (!remembered) toolBlock.undoUnavailableReason = 'Undo is unavailable for this file.';
            } else toolBlock.undoUnavailableReason = 'Undo is unavailable for this file.';
          } else if (stepOk && isFileMutation) {
            toolBlock.undoUnavailableReason = 'Undo is unavailable for this file.';
          }

          if (stepOk && isFileMutation) mutatedFiles = true;
          if (onUpdate) onUpdate(conv);

          return `[Tool Result for ${toolCall.tool}.${toolCall.action}]\n${resultSummary}`;
        };

        const runSingleTool = async (toolCall, index) => {
          const taskId = planTaskIds[index];
          liveSubAgentStore.updatePlanTask(taskId, 'running', 'Action is running', planRunId);
          const blockCountBefore = assistantMessage.blocks.length;
          try {
            const result = await executeToolCall(toolCall);
            const actionBlocks = assistantMessage.blocks
              .slice(blockCountBefore)
              .filter((block) => block.type === 'tool');
            const failed = actionBlocks.some((block) =>
              ['failed', 'error', 'stopped'].includes(block.status)
            );
            liveSubAgentStore.updatePlanTask(
              taskId,
              failed ? 'blocked' : 'completed',
              failed ? 'Action failed; see the chat trace for details' : 'Finished successfully',
              planRunId
            );
            return result;
          } catch (error) {
            liveSubAgentStore.updatePlanTask(taskId, 'blocked', 'Action failed; see the chat trace for details', planRunId);
            throw error;
          }
        };

        if (repeatedToolBatch) {
          toolResultSummaries.push(
            `Loop guard: this exact tool-call batch was already run and has now repeated ${repeatedToolBatchCount} time(s). It was not run again. Choose a different action based on the results already in the conversation, or state the specific blocker. Do not claim completion unless the results confirm it.`
          );
        } else if (
          hasSequentialUi ||
          toolCalls.length === 1 ||
          toolCalls.some((call) => call.tool === 'skillTool' && call.action === 'discoverTools')
        ) {
          for (const [index, tc] of toolCalls.entries()) {
            if (abortController.signal.aborted) break;
            toolResultSummaries.push(await runSingleTool(tc, index));
          }
        } else {
          const results = await Promise.all(toolCalls.map((tc, index) => runSingleTool(tc, index)));
          toolResultSummaries.push(...results);
        }

        const planTaskSnapshot = liveSubAgentStore.getSnapshot().planTasks;
        const currentBatchTasks = planTaskIds
          .map((id) => planTaskSnapshot.find((task) => task.id === id))
          .filter(Boolean);
        previousBatchHadBlockedActions = currentBatchTasks.some((task) => task.status === 'blocked');
        if (!previousBatchHadBlockedActions) blockedActionRetries = 0;
        const taskStatusLines = currentBatchTasks.map((task) => `- ${task.title}: ${task.status}`);
        const hasUnfinishedActions = currentBatchTasks.some((task) =>
          ['pending', 'queued', 'running', 'blocked', 'cancelled'].includes(task.status)
        );
        toolResultSummaries.push([
          'Execution checklist status (authoritative):',
          ...taskStatusLines,
          previousBatchHadBlockedActions
            ? 'Tool call correction required: read the exact failure above. Correct the tool name, action, or argument shape, or choose a materially different tool. Do not repeat the same failed call unchanged.'
            : '',
          hasUnfinishedActions
            ? 'At least one action is unfinished or blocked. Do not stop or claim success: continue with a different recovery or verification action. If no safe or available recovery remains, explain the specific blocker.'
            : 'These actions completed; verify the user-requested outcome itself before giving the final answer.'
        ].join('\n'));

        if (mutatedFiles && typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('workspace:refresh-project'));
        }

        const cleanTurnAssistant = turnRawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim() || '(tool_call)';
        loopMessages.push({ role: 'assistant', content: cleanTurnAssistant });
        loopMessages.push({
          role: 'user',
          content: toolResultSummaries.join('\n\n')
        });
        appendSteeringInstructions();
        compactLoopMessages(loopMessages, protectedPrefixCount, loopCharBudget);

        if (repeatedToolBatchCount >= 2) {
          loopMessages.push({
            role: 'user',
            content: 'The same tool-call batch repeated without progress. Do not call tools again. Give a concise, accurate outcome, and name the specific blocker if the task is incomplete. Do not claim success unless the tool results confirm it.'
          });
          turn = turnLimit - 2;
        }
      }

      runContext.acceptingSteering = false;
      assistantMessage.questionRequest = null;
      if (!assistantMessage.content) {
        if (!abortController.signal.aborted) {
          try {
            const finalResponse = await fetch(`${API_BASE_URL}/api/chat`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: abortController.signal,
              body: JSON.stringify({
                provider: {
                  type: target.provider.type,
                  baseURL: target.provider.baseURL,
                  apiKey: target.apiKey
                },
                model: target.model.id,
                messages: [
                  ...loopMessages,
                  { role: 'user', content: 'The tool work has finished, but your last response was empty. Give a concise final status based on the tool results already in this conversation. Do not call tools. If the work is incomplete, state the precise blocker.' }
                ]
              })
            });
            const finalResult = await finalResponse.json().catch(() => ({}));
            const finalText = stripToolCallBlocks(finalResult?.content || '').trim();
            if (finalResponse.ok && finalResult?.success && finalText && parseToolCalls(finalText).length === 0) {
              assistantMessage.content = finalText;
              assistantMessage.blocks = [{ type: 'text', text: finalText }];
            }
          } catch (_) { }
        }
      }
      if (!assistantMessage.content) {
        const fallback = abortController.signal.aborted
          ? '*Generation stopped by user.*'
          : assistantMessage.executionSteps.length > 0
            ? `Task may be incomplete: The model returned no final response. Executed steps:\n${assistantMessage.executionSteps.map((s) => `- ${formatExecutionStep(s)}`).join('\n')}`
            : '(No response returned by model)';
        assistantMessage.content = fallback;
        assistantMessage.blocks.push({ type: 'text', text: fallback });
      }
      if (this.activeRun === runContext) this.activeRun = null;
      if (this.activeAbortController === abortController) this.activeAbortController = null;
      assistantMessage.isExecuting = false;
      const taskFinishStatus = assistantMessage.content.startsWith('Task may be incomplete:')
        ? 'error'
        : abortController.signal.aborted
          ? 'stopped'
          : 'completed';
      liveSubAgentStore.finishTask(taskFinishStatus, assistantMessage.content.slice(0, 240), planRunId);
      if (!conv._customTitled && conv.messages.filter((m) => m.role === 'user').length === 1) {
        this.autoTitleConversation(conv, content, target, onUpdate);
      }
      }
    } catch (err) {
      runContext.acceptingSteering = false;
      if (this.activeRun === runContext) this.activeRun = null;
      if (this.activeAbortController === abortController) this.activeAbortController = null;
      assistantMessage.isExecuting = false;
      assistantMessage.questionRequest = null;
      for (const b of assistantMessage.blocks) {
        if (b?.type === 'tool' && b.status === 'running') {
          b.status = 'failed';
          if (typeof b.label === 'string' && b.label.includes('waiting for user')) {
            b.label = b.label.replace('waiting for user', 'stopped');
          }
        }
      }
      assistantMessage.questionRequest = null;
      liveSubAgentStore.finishTask(err?.name === 'AbortError' ? 'stopped' : 'error', err?.message || '', planRunId);
      if (err?.name === 'AbortError') {
        if (!assistantMessage.content) {
          const stoppedMsg = '*Generation stopped by user.*';
          assistantMessage.content = stoppedMsg;
          assistantMessage.blocks.push({ type: 'text', text: stoppedMsg });
        }
      } else {
        assistantMessage.isError = true;
        assistantMessage.diagnostic = createDiagnostic(err, { hasProvider: true });
        const stepsSummary =
          assistantMessage.executionSteps.length > 0
            ? `\n\nExecuted steps:\n${assistantMessage.executionSteps.map((s) => `- ${formatExecutionStep(s)}`).join('\n')}`
            : '';
        assistantMessage.content = `**${assistantMessage.diagnostic.title}**\n\n${assistantMessage.diagnostic.message}${stepsSummary}\n\n> ${assistantMessage.diagnostic.suggestion}`;
        assistantMessage.blocks.push({ type: 'text', text: assistantMessage.content });
      }
    }

    if (streamUpdateTimer) {
      clearTimeout(streamUpdateTimer);
      streamUpdateTimer = null;
    }
    this.saveConversations();
    updateStream(true);
    await api.send('ghost:cursor:hide').catch(() => {});
    return assistantMessage;
  }
}

export const chatService = new ChatService();
