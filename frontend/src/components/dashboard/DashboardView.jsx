import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  FileCode2,
  FolderOpen,
  GitBranch,
  History,
  Layers,
  MessageSquarePlus,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  Wrench
} from 'lucide-react';
import { useChat } from '../../hooks/useChat';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useAuth } from '../../hooks/useAuth';
import { TABS } from '../../constants/navigation';
<<<<<<< HEAD
import { AVAILABLE_MODELS, MODEL_UNAVAILABLE } from '../../constants/models';
=======
import { getAvailableModels } from '../../constants/models';
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e
import { BUILTIN_TOOLS } from '../../constants/tools';
import { pluginService } from '../../services/pluginService';
import { formatClockTime } from '../../utils/formatDate';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';

/**
 * Strip leading decorative emojis from backend/service trace lines so UI stays icon-consistent.
 */
function cleanTraceText(text = '') {
  return String(text).replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\s]+/u, '').trim();
}

export function DashboardView() {
  const {
    conversations,
    activeConversation,
    selectedModel,
    activeTools,
    agentStatus,
    sendMessage,
    createNewChat,
    selectConversation,
    pauseAgent,
    resumeAgent,
    stopAgent
  } = useChat();
  const { setCurrentTab, files, recentlyModified, openFile } = useWorkspace();
  const { user, isAuthenticated } = useAuth();
  const [quickGoal, setQuickGoal] = useState('');

  const availableModels = getAvailableModels();
  const activeModelObj =
<<<<<<< HEAD
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0] || MODEL_UNAVAILABLE;
=======
    availableModels.find((m) => m.id === selectedModel) ||
    availableModels[0] || {
      id: 'unconfigured',
      name: 'No Model Configured',
      provider: 'No Provider',
      tag: 'Unconfigured',
      context: '—'
    };
>>>>>>> 89def9bcae9df8d72328804b975234d97edf5d9e

  const plugins = useMemo(() => pluginService.getPlugins(), []);
  const enabledPluginsCount = plugins.filter((p) => p.installed && p.enabled).length;

  const stats = useMemo(() => {
    let totalMessages = 0;
    let totalSteps = 0;
    let completedMissions = 0;

    conversations.forEach((conv) => {
      const msgs = conv.messages || [];
      totalMessages += msgs.length;
      const hasCompletedAssistant = msgs.some((m) => m.role === 'assistant' && !m.isExecuting && m.content);
      if (hasCompletedAssistant) completedMissions += 1;
      msgs.forEach((m) => {
        if (Array.isArray(m.executionSteps)) {
          totalSteps += m.executionSteps.length;
        }
      });
    });

    const dirtyFiles = files.filter((f) => f.isDirty).length;
    return { totalMessages, totalSteps, completedMissions, dirtyFiles };
  }, [conversations, files]);

  const agentFleet = useMemo(() => {
    const isRunning = agentStatus === 'running';
    const isPaused = agentStatus === 'paused';
    const hasCompletedAny = stats.completedMissions > 0;

    return [
      {
        id: 'research-agent',
        name: 'Research Assistant',
        role: 'Primary Orchestrator',
        desc: 'Decomposes goals, manages multi-turn context, and coordinates sandboxed tools.',
        status: isRunning ? 'running' : isPaused ? 'paused' : hasCompletedAny ? 'completed' : 'idle',
        icon: Bot,
        tags: [activeModelObj.name, 'IPC Bridge']
      },
      {
        id: 'planner-node',
        name: 'Reasoning & Planner',
        role: 'Chain-of-Thought Engine',
        desc: 'Generates structured multi-step execution plans and verifies completion criteria.',
        status: isRunning ? 'running' : isPaused ? 'paused' : 'active',
        icon: Brain,
        tags: [activeModelObj.tag, `${activeModelObj.context} ctx`]
      },
      {
        id: 'tool-sandbox',
        name: 'Tool Sandbox Executor',
        role: 'Allowlisted Runtime',
        desc: 'Executes filesystem, terminal, and HTTP calls within strict Electron boundaries.',
        status: isRunning ? 'running' : activeTools.length > 0 ? 'active' : 'idle',
        icon: Terminal,
        tags: activeTools.length > 0 ? activeTools : ['No tools active']
      },
      {
        id: 'memory-store',
        name: 'Memory & Context Store',
        role: 'Short-Term & Vector State',
        desc: 'Maintains persistent session conversations, workspace buffers, and step traces.',
        status: conversations.length > 0 ? 'active' : 'idle',
        icon: Layers,
        tags: [`${conversations.length} sessions`, `${files.length} files`]
      }
    ];
  }, [agentStatus, stats.completedMissions, activeModelObj, activeTools, conversations.length, files.length]);

  const recentActivities = useMemo(() => {
    const events = [];

    conversations.forEach((conv) => {
      const msgs = conv.messages || [];
      msgs.forEach((msg) => {
        if (msg.role === 'user') {
          events.push({
            id: `evt-u-${msg.id}`,
            title: `Mission dispatched: "${conv.title}"`,
            meta: `Prompt submitted · ${msg.timestamp || formatClockTime(conv.updatedAt)}`,
            icon: Rocket,
            sortTime: new Date(conv.updatedAt || Date.now()).getTime()
          });
        } else if (msg.role === 'assistant') {
          const stepsCount = msg.executionSteps?.length || 0;
          const lastStep = stepsCount > 0 ? cleanTraceText(msg.executionSteps[stepsCount - 1]) : null;
          events.push({
            id: `evt-a-${msg.id}`,
            title: msg.isExecuting
              ? `Agent executing "${conv.title}"`
              : lastStep || `Completed response for "${conv.title}"`,
            meta: `${stepsCount} steps traced · ${msg.timestamp || formatClockTime(conv.updatedAt)}`,
            icon: msg.isExecuting ? Activity : CheckCircle2,
            sortTime: new Date(conv.updatedAt || Date.now()).getTime() + 1
          });
        }
      });
    });

    recentlyModified.slice(0, 3).forEach((file) => {
      events.push({
        id: `evt-f-${file.id}`,
        title: `Workspace file updated: ${file.name}`,
        meta: `${file.path} · ${formatClockTime(file.updatedAt)}`,
        icon: FileCode2,
        sortTime: new Date(file.updatedAt || Date.now()).getTime()
      });
    });

    return events.sort((a, b) => b.sortTime - a.sortTime).slice(0, 7);
  }, [conversations, recentlyModified]);

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    const trimmed = quickGoal.trim();
    if (!trimmed || agentStatus === 'running') return;
    setQuickGoal('');
    createNewChat(trimmed.slice(0, 36) || 'New Agent Mission');
    setCurrentTab(TABS.CHAT);
    sendMessage(trimmed);
  };

  const handleNewMission = () => {
    createNewChat('New Agent Mission');
    setCurrentTab(TABS.CHAT);
  };

  const handleOpenConversation = (convId) => {
    selectConversation(convId);
    setCurrentTab(TABS.CHAT);
  };

  return (
    <div className="dashboard" id="dashboard-view">
      <div className="platform-container">
        {/* Hero Header */}
        <section className="platform-hero">
          <div className="platform-hero__copy">
            <span className="platform-eyebrow">
              <ShieldCheck size={12} />
              Local-First Agentic Runtime
            </span>
            <h1 className="platform-title">
              {isAuthenticated && user?.name
                ? `Welcome back, ${user.name}`
                : 'Agentic Harness Control Center'}
            </h1>
            <p className="platform-subtitle">
              Orchestrate autonomous missions with <strong>{activeModelObj.name}</strong> across{' '}
              <strong>{activeTools.length}</strong> sandboxed tools and{' '}
              <strong>{enabledPluginsCount}</strong> active marketplace extensions.
            </p>
          </div>

          <div className="platform-hero__actions">
            {agentStatus === 'running' && (
              <Button variant="secondary" icon={Pause} onClick={pauseAgent}>
                Pause Run
              </Button>
            )}
            {agentStatus === 'paused' && (
              <Button variant="secondary" icon={Play} onClick={resumeAgent}>
                Resume Run
              </Button>
            )}
            {(agentStatus === 'running' || agentStatus === 'paused') && (
              <Button variant="danger" icon={Square} onClick={stopAgent}>
                Stop
              </Button>
            )}
            <Button
              variant="secondary"
              icon={GitBranch}
              onClick={() => setCurrentTab(TABS.ORCHESTRATION)}
            >
              Orchestration
            </Button>
            <Button variant="primary" icon={MessageSquarePlus} onClick={handleNewMission}>
              New Mission
            </Button>
          </div>
        </section>

        {/* Quick Mission Launcher */}
        <form className="dashboard__quick-launch" onSubmit={handleQuickLaunch}>
          <Sparkles size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))', flexShrink: 0 }} />
          <input
            type="text"
            className="dashboard__quick-launch-input"
            placeholder="Dispatch an autonomous mission directly to the Agent Workspace..."
            value={quickGoal}
            onChange={(e) => setQuickGoal(e.target.value)}
            disabled={agentStatus === 'running'}
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={ArrowRight}
            disabled={!quickGoal.trim() || agentStatus === 'running'}
          >
            Launch Mission
          </Button>
        </form>

        {/* Statistics Cards */}
        <section className="dashboard__stats-grid" aria-label="Platform statistics">
          <div className="stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">Runtime Status</span>
              <div className="stat-card__icon">
                <Cpu size={17} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span className="stat-card__value" style={{ fontSize: '20px', textTransform: 'capitalize' }}>
                {agentStatus}
              </span>
              <StatusBadge status={agentStatus} />
            </div>
            <div className="stat-card__meta">
              <span>{activeModelObj.name}</span>
              <span>{activeModelObj.provider}</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">Missions & Turns</span>
              <div className="stat-card__icon">
                <History size={17} />
              </div>
            </div>
            <div className="stat-card__value">{conversations.length}</div>
            <div className="stat-card__meta">
              <span>{stats.completedMissions} completed</span>
              <span>{stats.totalMessages} messages</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">Execution Steps</span>
              <div className="stat-card__icon">
                <Wrench size={17} />
              </div>
            </div>
            <div className="stat-card__value">{stats.totalSteps}</div>
            <div className="stat-card__meta">
              <span>{activeTools.length} / {BUILTIN_TOOLS.length} tools armed</span>
              <span>Sandbox active</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card__top">
              <span className="stat-card__label">Workspace & Plugins</span>
              <div className="stat-card__icon">
                <FolderOpen size={17} />
              </div>
            </div>
            <div className="stat-card__value">{files.length}</div>
            <div className="stat-card__meta">
              <span>{stats.dirtyFiles > 0 ? `${stats.dirtyFiles} unsaved` : 'All files synced'}</span>
              <span>{enabledPluginsCount} plugins enabled</span>
            </div>
          </div>
        </section>

        {/* Agent Fleet Status */}
        <section className="surface-panel">
          <div className="surface-panel__header">
            <div className="surface-panel__title-wrap">
              <Bot size={17} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
              <div>
                <h2 className="surface-panel__title">Agent Subsystem Status</h2>
                <p className="surface-panel__subtitle">
                  Live health and tool bindings across the harness execution loop
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowRight}
              onClick={() => setCurrentTab(TABS.ORCHESTRATION)}
            >
              Inspect Pipeline
            </Button>
          </div>

          <div className="surface-panel__body">
            <div className="agent-fleet-grid">
              {agentFleet.map((agent) => {
                const Icon = agent.icon;
                return (
                  <div key={agent.id} className="agent-mini-card">
                    <div className="agent-mini-card__top">
                      <div className="agent-mini-card__name">
                        <Icon size={15} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                        <span>{agent.name}</span>
                      </div>
                      <StatusBadge status={agent.status} />
                    </div>
                    <p className="agent-mini-card__desc">{agent.desc}</p>
                    <div className="agent-mini-card__tags">
                      {agent.tags.map((tag) => (
                        <span key={tag} className="mono-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow Execution History + Recent Agent Activities */}
        <section className="dashboard__split-grid">
          <div className="surface-panel">
            <div className="surface-panel__header">
              <div className="surface-panel__title-wrap">
                <History size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                <div>
                  <h2 className="surface-panel__title">Workflow Execution History</h2>
                  <p className="surface-panel__subtitle">
                    Click any mission to resume in Agent Workspace
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setCurrentTab(TABS.CHAT)}>
                Open Workspace
              </Button>
            </div>

            <div className="surface-panel__body">
              {conversations.length === 0 ? (
                <div className="empty-state-box">
                  <div className="empty-state-box__icon">
                    <History size={20} />
                  </div>
                  <div className="empty-state-box__title">No workflow executions yet</div>
                  <p className="empty-state-box__desc">
                    Launch your first mission above or open the Agent Workspace to start executing tasks.
                  </p>
                  <Button variant="primary" size="sm" onClick={handleNewMission}>
                    Start First Mission
                  </Button>
                </div>
              ) : (
                <div className="history-list">
                  {conversations.slice(0, 6).map((conv) => {
                    const msgs = conv.messages || [];
                    const isActiveConv = activeConversation?.id === conv.id;
                    const isConvExecuting =
                      msgs.some((m) => m.isExecuting) || (isActiveConv && agentStatus === 'running');
                    const hasCompleted = msgs.some((m) => m.role === 'assistant' && !m.isExecuting && m.content);
                    const stepTotal = msgs.reduce(
                      (acc, m) => acc + (Array.isArray(m.executionSteps) ? m.executionSteps.length : 0),
                      0
                    );
                    const convStatus = isConvExecuting ? 'running' : hasCompleted ? 'completed' : 'idle';

                    return (
                      <button
                        key={conv.id}
                        type="button"
                        className="history-row"
                        onClick={() => handleOpenConversation(conv.id)}
                      >
                        <div className="history-row__main">
                          <span className="history-row__title">{conv.title}</span>
                          <div className="history-row__meta">
                            <span>{msgs.length} messages</span>
                            <span>{stepTotal} execution steps</span>
                            <span>{formatClockTime(conv.updatedAt)}</span>
                          </div>
                        </div>
                        <StatusBadge status={convStatus} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="surface-panel">
            <div className="surface-panel__header">
              <div className="surface-panel__title-wrap">
                <Activity size={16} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />
                <div>
                  <h2 className="surface-panel__title">Recent Agent Activities</h2>
                  <p className="surface-panel__subtitle">
                    Live events across missions and workspace artifacts
                  </p>
                </div>
              </div>
              {recentlyModified[0] && (
                <Button variant="ghost" size="sm" onClick={() => openFile(recentlyModified[0].id)}>
                  Latest File
                </Button>
              )}
            </div>

            <div className="surface-panel__body">
              {recentActivities.length === 0 ? (
                <div className="empty-state-box">
                  <div className="empty-state-box__icon">
                    <Activity size={20} />
                  </div>
                  <div className="empty-state-box__title">No recent agent activity</div>
                  <p className="empty-state-box__desc">
                    Agent logs, tool traces, and modified workspace files will stream here automatically.
                  </p>
                </div>
              ) : (
                <div className="activity-feed">
                  {recentActivities.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.id} className="activity-item">
                        <div className="activity-item__icon">
                          <Icon size={14} />
                        </div>
                        <div className="activity-item__body">
                          <div className="activity-item__title">{item.title}</div>
                          <div className="activity-item__time">{item.meta}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
