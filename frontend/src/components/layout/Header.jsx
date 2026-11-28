import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Folder,
  LayoutGrid,
  LayoutDashboard,
  GitBranch,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Search,
  Check,
  Sparkles,
  PanelLeftClose,
  PanelLeft,
<<<<<<< HEAD
  Menu,
  Settings,
  Pause,
  Play,
  Square,
  Check
=======
  Circle,
  Settings,
  Monitor,
  ShieldCheck,
  Mic,
  Cpu
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
} from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useChat } from '../../hooks/useChat';
import { TABS } from '../../constants/navigation';
import { providerService } from '../../services/providerService';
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
<<<<<<< HEAD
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
=======
  const { currentTab, setCurrentTab, isSidebarCollapsed, toggleSidebar, openLiveAudio } = useWorkspace();
  const { selectedModel, setSelectedModel, agentStatus } = useChat();
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [availableModels, setAvailableModels] = useState(() => providerService.getAvailableModels());
  const [configuredProviders, setConfiguredProviders] = useState(() => providerService.getConfiguredProviders());
  const [activeProviderId, setActiveProviderId] = useState(null);
  const [modelSearch, setModelSearch] = useState('');

<<<<<<< HEAD
  const activeModelObj =
    AVAILABLE_MODELS.find((m) => m.id === selectedModel) || AVAILABLE_MODELS[0];
=======
  useEffect(() => {
    return providerService.subscribe(() => {
      setAvailableModels(providerService.getAvailableModels());
      setConfiguredProviders(providerService.getConfiguredProviders());
    });
  }, []);

  const activeModelObj = availableModels.find((m) => m.id === selectedModel) || availableModels[0] || null;
  const selectedProvider = configuredProviders.find((p) => p.id === activeProviderId) || null;

  const closeModelModal = () => {
    setIsModelModalOpen(false);
    setActiveProviderId(null);
    setModelSearch('');
  };
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607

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
<<<<<<< HEAD
          <span>{activeModelObj.name}</span>
          <ChevronDown size={12} style={{ color: 'var(--text-muted)' }} />
=======
          <span>{activeModelObj ? activeModelObj.name : 'No Model Configured'}</span>
          <ChevronDown size={12} />
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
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
          id="tab-windows"
          className={`header__tab-btn ${currentTab === TABS.WINDOWS ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.WINDOWS)}
          title="Windows OS & Ghost Background Automation"
        >
          <Monitor size={15} />
          <span>Windows OS</span>
        </button>

        <button
          type="button"
          id="tab-custom-tools"
          className={`header__tab-btn ${currentTab === TABS.CUSTOM_TOOLS ? 'header__tab-btn--active' : ''}`}
          onClick={() => setCurrentTab(TABS.CUSTOM_TOOLS)}
          title="Custom AI Tools & Verification Gate"
        >
          <ShieldCheck size={15} />
          <span>Custom Tools</span>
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

<<<<<<< HEAD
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
=======
      {/* Right Section: PersonaPlex Live Audio, Settings & Agent Status Pill */}
      <div className="header__right" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Live Audio Button */}
        <button
          type="button"
          onClick={openLiveAudio}
          title="Launch Live Audio Mode (Gemini & ChatGPT style Liquid Orb)"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(168, 85, 247, 0.25))',
            border: '1px solid var(--accent-cyan)',
            color: 'var(--text-primary)',
            fontSize: '11px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 0 12px rgba(56, 189, 248, 0.2)'
          }}
        >
          <Mic size={13} color="var(--accent-cyan)" />
          <span>Live Audio</span>
        </button>
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607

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
<<<<<<< HEAD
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
=======
        onClose={closeModelModal}
        title={selectedProvider ? selectedProvider.name : 'Select AI Agent Foundation Model'}
        id="model-selector-modal"
      >
        <div className="model-picker">
          {configuredProviders.length === 0 ? (
            <div className="model-picker__empty">
              <p>
                No providers configured. Add an API key in Settings to unlock models.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  closeModelModal();
                  setIsSettingsModalOpen(true);
                }}
              >
                Open Settings
              </button>
            </div>
          ) : !selectedProvider ? (
            <div className="model-picker__list">
              {configuredProviders.map((prov) => {
                const hasActiveModel = (prov.models || []).some((m) => m.id === selectedModel);
                return (
                  <button
                    key={prov.id}
                    type="button"
                    className={`model-picker__provider-row${hasActiveModel ? ' model-picker__provider-row--active' : ''}`}
                    onClick={() => {
                      setActiveProviderId(prov.id);
                      setModelSearch('');
                    }}
                  >
                    <div className="model-picker__provider-left">
                      <span className="model-picker__provider-icon">
                        <Cpu size={16} />
                      </span>
                      <span className="model-picker__provider-name">{prov.name}</span>
                    </div>
                    <ChevronRight size={16} className="model-picker__arrow" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="model-picker__models-view">
              <div className="model-picker__toolbar">
                <button
                  type="button"
                  className="model-picker__back-btn"
                  onClick={() => {
                    setActiveProviderId(null);
                    setModelSearch('');
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>Providers</span>
                </button>

                <div className="model-picker__search">
                  <Search size={14} className="model-picker__search-icon" />
                  <input
                    type="text"
                    className="model-picker__search-input"
                    placeholder={`Search ${selectedProvider.name} models...`}
                    value={modelSearch}
                    onChange={(e) => setModelSearch(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="model-picker__models-list">
                {(() => {
                  const q = modelSearch.trim().toLowerCase();
                  const filtered = (selectedProvider.models || []).filter(
                    (m) =>
                      !q ||
                      m.name.toLowerCase().includes(q) ||
                      m.id.toLowerCase().includes(q) ||
                      (m.tag && m.tag.toLowerCase().includes(q))
                  );
                  if (filtered.length === 0) {
                    return (
                      <div className="model-picker__empty">
                        <p>No models match "{modelSearch}".</p>
                      </div>
                    );
                  }
                  return filtered.map((model) => {
                    const isSelected = selectedModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        className={`model-picker__model-row${isSelected ? ' model-picker__model-row--selected' : ''}`}
                        onClick={() => {
                          providerService.setActiveTarget({
                            providerId: selectedProvider.id,
                            modelId: model.id
                          });
                          setSelectedModel(model.id);
                          closeModelModal();
                        }}
                      >
                        <div className="model-picker__model-info">
                          <span className="model-picker__model-name">{model.name}</span>
                          <span className="model-picker__model-meta">
                            {model.id} • Context: {model.context || 'Standard'}
                          </span>
                        </div>
                        <div className="model-picker__model-right">
                          <span
                            className={`model-picker__tag${
                              model.tag === 'Free' ? ' model-picker__tag--free' : ''
                            }`}
                          >
                            {model.tag || 'Ready'}
                          </span>
                          {isSelected && <Check size={15} className="model-picker__check" />}
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>
          )}
>>>>>>> 2b20bd65ef68d25a0243eaccf8ab5e251a197607
        </div>
      </Modal>
    </header>
  );
}
