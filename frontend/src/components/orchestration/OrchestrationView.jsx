import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Brain,
  Check,
  CheckCircle2,
  Cpu,
  GitBranch,
  Layers,
  MessageSquare,
  Pause,
  Play,
  ShieldCheck,
  Square,
  Terminal,
  Wrench
} from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
<<<<<<< HEAD
import { AVAILABLE_MODELS, MODEL_UNAVAILABLE } from '../../constants/models';
=======
import { getAvailableModels } from '../../constants/models';
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
import { BUILTIN_TOOLS } from '../../constants/tools';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';

function cleanStepText(text = '') {
  return String(text).replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, '').trim();
}

export function OrchestrationView() {
  const {
    conversations,
    activeConversation,
    selectConversation,
    selectedModel,
    activeTools,
    toggleTool,
    agentStatus,
    pauseAgent,
    resumeAgent,
    stopAgent
  } = useChat();
  const { setCurrentTab } = useWorkspace();

  const [selectedStageId, setSelectedStageId] = useState('supervisor');
  const targetConversation = activeConversation || conversations[0] || null;

  const availableModels = getAvailableModels();
  const activeModelObj =
<<<<<<< HEAD
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0] || MODEL_UNAVAILABLE;
=======
    availableModels.find((m) => m.id === selectedModel) ||
    availableModels[0] || {
      id: 'unconfigured',
      name: 'No Model Configured',
      tag: 'Unconfigured'
    };
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e

  const latestAssistantMsg = useMemo(() => {
    const msgs = targetConversation?.messages || [];
    return [...msgs].reverse().find((m) => m.role === 'assistant') || null;
  }, [targetConversation]);

  const pipelineStages = useMemo(() => {
    const isRunning = agentStatus === 'running';
    const isPaused = agentStatus === 'paused';
    const isStopped = agentStatus === 'stopped';
    const stepsCount = latestAssistantMsg?.executionSteps?.length || 0;
    const isDone = Boolean(latestAssistantMsg && !latestAssistantMsg.isExecuting && latestAssistantMsg.content);

    const resolveStageStatus = (minSteps) => {
      if (isStopped) return 'stopped';
      if (isPaused) return 'paused';
      if (isRunning) {
        return stepsCount >= minSteps ? 'completed' : 'running';
      }
      if (isDone) return 'completed';
      return 'idle';
    };

    return [
      {
        id: 'intake',
        title: 'Memory & Intake',
        agent: 'MemoryStore',
        ipc: 'memoryStore.addMessage',
        status: targetConversation?.messages?.length ? 'completed' : resolveStageStatus(1),
        icon: Layers,
        responsibility: 'Captures user mission prompt, hydrates short-term context, and indexes session state.',
        bindings: ['Local Storage', 'Context Window']
      },
      {
        id: 'supervisor',
        title: 'Supervisor & Planner',
        agent: 'BaseAgent (research-agent)',
        ipc: 'agent:start / pause / resume',
        status: resolveStageStatus(2),
        icon: Brain,
        responsibility: 'Decomposes objective into deterministic steps using the selected foundation model.',
        bindings: [activeModelObj.name, activeModelObj.tag]
      },
      {
        id: 'sandbox',
        title: 'Tool Sandbox Gate',
        agent: 'Allowlisted Tool Runtime',
        ipc: 'fsTool · shellTool · httpTool',
        status: resolveStageStatus(5),
        icon: Terminal,
        responsibility: 'Executes allowlisted filesystem, shell, HTTP, and search operations within Electron boundaries.',
        bindings: activeTools.length > 0 ? activeTools : ['None selected']
      },
      {
        id: 'verifier',
        title: 'Synthesis & Output',
        agent: 'Response Synthesizer',
        ipc: 'agent:result',
        status: isDone && !isRunning ? 'completed' : resolveStageStatus(6),
        icon: ShieldCheck,
        responsibility: 'Validates completion metrics, attaches execution trace, and emits final response.',
        bindings: ['Trace Formatter', 'Audit Log']
      }
    ];
  }, [agentStatus, latestAssistantMsg, targetConversation, activeModelObj, activeTools]);

  const selectedStage =
    pipelineStages.find((s) => s.id === selectedStageId) || pipelineStages[1];

  const agentRoster = useMemo(() => {
    const isRunning = agentStatus === 'running';
    const isPaused = agentStatus === 'paused';
    const hasRun = Boolean(latestAssistantMsg);

    return [
      {
        id: 'research-assistant',
        name: 'Research Assistant',
        source: 'agents.json · baseAgent.js',
        status: isRunning ? 'running' : isPaused ? 'paused' : hasRun ? 'completed' : 'active',
        responsibility:
          'Primary autonomous coordinator responsible for goal decomposition, reasoning traces, and tool dispatch.',
        tools: ['fsTool', 'shellTool', 'httpTool', 'webSearch']
      },
      {
        id: 'sandbox-executor',
        name: 'Sandbox Tool Executor',
        source: 'ipcHandlers.js',
        status: isRunning ? 'running' : activeTools.length ? 'active' : 'idle',
        responsibility:
          'Enforces allowlisted command execution, workspace file isolation, and HTTP request boundaries.',
        tools: activeTools
      },
      {
        id: 'memory-coordinator',
        name: 'Memory & Context Agent',
        source: 'memoryStore.js',
        status: conversations.length ? 'active' : 'idle',
        responsibility:
          'Tracks multi-turn conversation turns, short-term memory entries, and mission history persistence.',
        tools: ['Context Cache', 'Session Store']
      }
    ];
  }, [agentStatus, latestAssistantMsg, activeTools, conversations.length]);

  const commLog = useMemo(() => {
    const msgs = targetConversation?.messages || [];
    const events = [];

    msgs.forEach((msg) => {
      if (msg.role === 'user') {
        events.push({
          id: `comm-u-${msg.id}`,
          from: 'Operator',
          to: 'Supervisor Agent',
          channel: 'agent:start',
          payload: msg.content,
          time: msg.timestamp,
          status: 'completed'
        });
      } else if (msg.role === 'assistant') {
        if (msg.thinking) {
          const lines = msg.thinking.split('\n').filter(Boolean);
          events.push({
            id: `comm-t-${msg.id}`,
            from: 'Supervisor Agent',
            to: 'Planner Engine',
            channel: activeModelObj.id,
            payload: cleanStepText(lines[0]),
            time: msg.timestamp,
            status: msg.isExecuting ? 'running' : 'completed'
          });
        }
        (msg.executionSteps || []).forEach((step, idx) => {
          const cleaned = cleanStepText(step);
          const isToolPhase = idx === 0 || cleaned.toLowerCase().includes('step');
          events.push({
            id: `comm-s-${msg.id}-${idx}`,
            from: isToolPhase ? 'Planner Engine' : 'MemoryStore',
            to: isToolPhase ? 'Tool Sandbox' : 'Synthesizer',
            channel: `step:${idx + 1}`,
            payload: cleaned,
            time: msg.timestamp,
            status: 'completed'
          });
        });
        if (msg.content && !msg.isExecuting) {
          events.push({
            id: `comm-r-${msg.id}`,
            from: 'Synthesizer',
            to: 'Agent Workspace',
            channel: 'agent:result',
            payload: msg.isError
              ? 'Reported sanitized diagnostic guidance to operator.'
              : 'Delivered verified execution summary and response artifact.',
            time: msg.timestamp,
            status: msg.isError ? 'stopped' : 'completed'
          });
        }
      }
    });

    return events;
  }, [targetConversation, activeModelObj.id]);

  return (
    <div className="orchestration" id="orchestration-view">
      <div className="platform-container">
        {/* Hero Header */}
        <section className="platform-hero">
          <div className="platform-hero__copy">
            <span className="platform-eyebrow">
              <GitBranch size={12} />
              Agent Orchestration & Execution Graph
            </span>
            <h1 className="platform-title">Multi-Stage Agent Pipeline</h1>
            <p className="platform-subtitle">
              Inspect live node transitions, manage sandbox tool permissions, and trace agent-to-agent handoffs across your local harness runtime.
            </p>
          </div>

          <div className="platform-hero__actions">
            {conversations.length > 0 && (
              <select
                aria-label="Inspect mission trace"
                value={targetConversation?.id || ''}
                onChange={(e) => selectConversation(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-default)',
                  color: 'var(--text-primary)',
                  fontSize: '12.5px',
                  maxWidth: '240px'
                }}
              >
                {conversations.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            )}

            {agentStatus === 'running' && (
              <Button variant="secondary" size="sm" icon={Pause} onClick={pauseAgent}>
                Pause
              </Button>
            )}
            {agentStatus === 'paused' && (
              <Button variant="secondary" size="sm" icon={Play} onClick={resumeAgent}>
                Resume
              </Button>
            )}
            {(agentStatus === 'running' || agentStatus === 'paused') && (
              <Button variant="danger" size="sm" icon={Square} onClick={stopAgent}>
                Stop
              </Button>
            )}

            <Button
              variant="primary"
              size="sm"
              icon={MessageSquare}
              onClick={() => setCurrentTab(TABS.CHAT)}
            >
              Open Workspace
            </Button>
          </div>
        </section>

        {/* Visual Pipeline Graph */}
        <section className="surface-panel">
          <div className="surface-panel__header">
            <div className="surface-panel__title-wrap">
              <Cpu size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
              <div>
                <h2 className="surface-panel__title">Execution Workflow Graph</h2>
                <p className="surface-panel__subtitle">
                  Click a node to inspect responsibilities, IPC channel bindings, and live tool configuration
                </p>
              </div>
            </div>
            <StatusBadge status={agentStatus} />
          </div>

          <div className="surface-panel__body">
            <div className="orchestration__pipeline">
              {pipelineStages.map((stage, index) => {
                const Icon = stage.icon;
                const isSelected = selectedStage.id === stage.id;
                return (
                  <React.Fragment key={stage.id}>
                    <button
                      type="button"
                      className={`pipeline-stage ${isSelected ? 'pipeline-stage--selected' : ''} ${
                        stage.status === 'running'
                          ? 'pipeline-stage--running'
                          : stage.status === 'completed'
                          ? 'pipeline-stage--completed'
                          : ''
                      }`}
                      onClick={() => setSelectedStageId(stage.id)}
                    >
                      <div className="agent-mini-card__top">
                        <div className="agent-mini-card__name">
                          <Icon size={15} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                          <span>{stage.title}</span>
                        </div>
                        <StatusBadge status={stage.status} />
                      </div>
                      <span className="mono-chip">{stage.agent}</span>
                      <p className="agent-mini-card__desc">{stage.responsibility}</p>
                      <div className="agent-mini-card__tags">
                        {stage.bindings.map((b) => (
                          <span key={b} className="mono-chip">
                            {b}
                          </span>
                        ))}
                      </div>
                    </button>

                    {index < pipelineStages.length - 1 && (
                      <div className="pipeline-connector" aria-hidden="true">
                        <ArrowRight size={18} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Selected Node Inspector + Live Tool Toggles */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '14px',
                padding: '14px 16px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-default)'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '520px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Stage Inspector: {selectedStage.title}
                  </span>
                  <span className="mono-chip">{selectedStage.ipc}</span>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {selectedStage.responsibility}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: 500 }}>
                  Sandbox Tools:
                </span>
                {BUILTIN_TOOLS.map((tool) => {
                  const enabled = activeTools.includes(tool.id);
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className={`prompt-composer__tool-badge ${enabled ? 'prompt-composer__tool-badge--active' : ''}`}
                      title={tool.description}
                    >
                      {enabled ? <Check size={12} /> : <Wrench size={12} />}
                      <span>{tool.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Agent Roster & Agent-to-Agent Communication */}
        <section className="orchestration__grid">
          <div className="surface-panel">
            <div className="surface-panel__header">
              <div className="surface-panel__title-wrap">
                <Bot size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                <div>
                  <h2 className="surface-panel__title">Registered Agents & Responsibilities</h2>
                  <p className="surface-panel__subtitle">
                    Active runtime definitions and tool capabilities
                  </p>
                </div>
              </div>
            </div>

            <div className="surface-panel__body">
              {agentRoster.map((agent) => (
                <div key={agent.id} className="agent-mini-card">
                  <div className="agent-mini-card__top">
                    <div>
                      <div className="agent-mini-card__name">
                        <Bot size={15} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                        <span>{agent.name}</span>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                        {agent.source}
                      </span>
                    </div>
                    <StatusBadge status={agent.status} />
                  </div>
                  <p className="agent-mini-card__desc">{agent.responsibility}</p>
                  <div className="agent-mini-card__tags">
                    {agent.tools.length > 0 ? (
                      agent.tools.map((t) => (
                        <span key={t} className="mono-chip">
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="mono-chip">No active tools bound</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-panel">
            <div className="surface-panel__header">
              <div className="surface-panel__title-wrap">
                <CheckCircle2 size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                <div>
                  <h2 className="surface-panel__title">Agent-to-Agent Communication</h2>
                  <p className="surface-panel__subtitle">
                    {targetConversation
                      ? `Handoff trace for "${targetConversation.title}"`
                      : 'Select or run a mission to inspect inter-agent messages'}
                  </p>
                </div>
              </div>
            </div>

            <div className="surface-panel__body" style={{ maxHeight: '460px', overflowY: 'auto' }}>
              {commLog.length === 0 ? (
                <div className="empty-state-box">
                  <div className="empty-state-box__icon">
                    <GitBranch size={20} />
                  </div>
                  <div className="empty-state-box__title">No handoff messages recorded</div>
                  <p className="empty-state-box__desc">
                    Send a prompt in Agent Workspace to observe real-time handoffs between Supervisor, Planner, Tool Sandbox, and MemoryStore.
                  </p>
                  <Button variant="primary" size="sm" onClick={() => setCurrentTab(TABS.CHAT)}>
                    Go to Agent Workspace
                  </Button>
                </div>
              ) : (
                commLog.map((evt) => (
                  <div key={evt.id} className="comm-message">
                    <div className="comm-message__route">
                      <span className="comm-message__agents">
                        <span>{evt.from}</span>
                        <ArrowRight size={12} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                        <span>{evt.to}</span>
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="mono-chip">{evt.channel}</span>
                        <StatusBadge status={evt.status} />
                      </div>
                    </div>
                    <div className="comm-message__payload">{evt.payload}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
