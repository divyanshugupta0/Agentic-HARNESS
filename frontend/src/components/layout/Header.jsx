import React, { useState } from 'react';
import {
  MessageSquare,
  Folder,
  LayoutGrid,
  LayoutDashboard,
  GitBranch,
  ChevronDown,
  Sparkles,
  PanelLeftClose,
  PanelLeft,
  Menu,
  Settings,
  Pause,
  Play,
  Square,
  Check
} from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useChat } from '../../hooks/useChat';
import { TABS } from '../../constants/navigation';
import { AVAILABLE_MODELS } from '../../constants/models';
import { Modal } from '../common/Modal';
import { SettingsModal } from '../settings/SettingsModal';

const TAB_TITLES = {
  [TABS.DASHBOARD]: 'Dashboard',
  [TABS.CHAT]: 'Agent Workspace',
  [TABS.ORCHESTRATION]: 'Orchestration',
  [TABS.FILES]: 'Workspace Files',
  [TABS.MARKETPLACE]: 'Marketplace'
};

export function Header() {
  const {
    currentTab,
    setCurrentTab,
    isSidebarCollapsed,
    toggleSidebar,
    toggleMobileSidebar
  } = useWorkspace();
  const {
    selectedModel,
    setSelectedModel,
    agentStatus,
    pauseAgent,
    resumeAgent,
    stopAgent
  } = useChat();
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  const activeModelObj =
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];

  const getStatusColor = () => {
    if (agentStatus === 'running') return 'var(--accent-cyan)';
    if (agentStatus === 'paused') return 'var(--accent-amber)';
    if (agentStatus === 'stopped') return 'var(--accent-rose)';
    return 'var(--accent-emerald)';
  };

  return (
    <header className="header" id="app-header">
      <div className="header__left">
        <button
          type="button"
          className="btn-icon header__mobile-menu-btn"
          onClick={toggleMobileSidebar}
          title="Open navigation"
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>

        <button
          type="button"
          className="btn-icon header__desktop-toggle"
          onClick={toggleSidebar}
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          id="sidebar-toggle-btn"
        >
          {isSidebarCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="header__workspace-info">
          <span className="header__workspace-title">
            {TAB_TITLES[currentTab] || 'Workspace'}
          </span>
        </div>

        {/* Model Selector Badge */}
        <button
          type="button"
          className="header__model-badge"
          onClick={() => setIsModelModalOpen(true)}
          title="Change active foundation model"
          id="header-model-selector"
        >
          <Sparkles size={13} />
          <span>{activeModelObj.name}</span>
          <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
        </button>
      </div>

      {/* Center Modular Navigation Tabs */}
      <nav className="header__tabs" id="header-navigation-tabs" aria-label="Primary workspace views">
        <button
          type="button"
          id="tab-dashboard"
          className={`header__tab-btn ${currentTab === TABS.DASHBOARD ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.DASHBOARD)}
        >
          <LayoutDashboard size={14} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          id="tab-chat"
          className={`header__tab-btn ${currentTab === TABS.CHAT ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.CHAT)}
        >
          <MessageSquare size={14} />
          <span>Workspace</span>
        </button>

        <button
          type="button"
          id="tab-orchestration"
          className={`header__tab-btn ${currentTab === TABS.ORCHESTRATION ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.ORCHESTRATION)}
        >
          <GitBranch size={14} />
          <span>Orchestration</span>
        </button>

        <button
          type="button"
          id="tab-files"
          className={`header__tab-btn ${currentTab === TABS.FILES ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.FILES)}
        >
          <Folder size={14} />
          <span>Files</span>
        </button>

        <button
          type="button"
          id="tab-marketplace"
          className={`header__tab-btn ${currentTab === TABS.MARKETPLACE ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.MARKETPLACE)}
        >
          <LayoutGrid size={14} />
          <span>Marketplace</span>
        </button>
      </nav>

      {/* Right Section: Runtime Controls, Settings & Agent Status */}
      <div className="header__right">
        {(agentStatus === 'running' || agentStatus === 'paused') && (
          <div className="header__runtime-controls">
            <button
              type="button"
              className="btn-icon"
              style={{ width: '26px', height: '26px', color: 'var(--accent-amber)' }}
              onClick={agentStatus === 'paused' ? resumeAgent : pauseAgent}
              title={agentStatus === 'paused' ? 'Resume agent' : 'Pause agent'}
            >
              {agentStatus === 'paused' ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              type="button"
              className="btn-icon"
              style={{ width: '26px', height: '26px', color: 'var(--accent-rose)' }}
              onClick={stopAgent}
              title="Stop agent"
            >
              <Square size={13} />
            </button>
          </div>
        )}

        <div
          className="header__status-pill"
          id="agent-status-indicator"
          title={`Agent status: ${agentStatus}`}
        >
          <span
            className={`header__status-dot ${agentStatus === 'running' ? 'header__status-dot--running' : ''}`}
            style={{ backgroundColor: getStatusColor() }}
          />
          <span style={{ textTransform: 'capitalize' }}>
            {agentStatus}
          </span>
        </div>

        <button
          type="button"
          className="btn-icon"
          onClick={() => setIsSettingsModalOpen(true)}
          title="Settings"
          aria-label="Settings"
          id="settings-btn"
        >
          <Settings size={17} />
        </button>
      </div>

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        id="settings-modal"
      />

      {/* Model Selection Modal */}
      <Modal
        isOpen={isModelModalOpen}
        onClose={() => setIsModelModalOpen(false)}
        title="Select Foundation Model"
        id="model-selector-modal"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {AVAILABLE_MODELS.map((model) => {
            const isSelected = selectedModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => {
                  setSelectedModel(model.id);
                  setIsModelModalOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '13px 15px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isSelected
                    ? 'color-mix(in srgb, var(--accent-color, #3b82f6) 10%, var(--bg-tertiary))'
                    : 'var(--bg-primary)',
                  border: isSelected
                    ? '1px solid var(--accent-color, var(--accent-indigo))'
                    : '1px solid var(--border-subtle)',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                  textAlign: 'left',
                  width: '100%'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--text-primary)' }}>
                    {model.name}
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {model.provider} · Context window: {model.context}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono-chip">{model.tag}</span>
                  {isSelected && <Check size={15} style={{ color: 'var(--accent-color, var(--accent-cyan))' }} />}
                </div>
              </button>
            );
          })}
        </div>
      </Modal>
    </header>
  );
}
