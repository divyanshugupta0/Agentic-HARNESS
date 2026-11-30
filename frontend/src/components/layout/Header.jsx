import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Folder,
  LayoutGrid,
  GitBranch,
  PanelLeftClose,
  PanelLeft
} from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { TABS } from '../../constants/navigation';
import { SettingsModal } from '../settings/SettingsModal';

export function Header() {
  const {
    currentTab,
    setCurrentTab,
    isSidebarCollapsed,
    toggleSidebar,
    toggleMobileSidebar
  } = useWorkspace();
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  useEffect(() => {
    const onOpenSettings = () => setIsSettingsModalOpen(true);
    window.addEventListener('app:open-settings', onOpenSettings);
    return () => window.removeEventListener('app:open-settings', onOpenSettings);
  }, []);

  return (
    <header className="header" id="app-header">
      <div className="header__left">
        <button
          type="button"
          className="btn-icon"
          onClick={() => {
            if (window.innerWidth <= 768) {
              toggleMobileSidebar();
            } else {
              toggleSidebar();
            }
          }}
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          aria-label={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          id="sidebar-toggle-btn"
        >
          {isSidebarCollapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Center Modular Navigation Tabs */}
      <nav
        className="header__tabs"
        id="header-navigation-tabs"
        aria-label="Primary workspace views. Scroll horizontally for more options."
      >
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
          <span>Editor</span>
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

      <div className="header__right" />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        id="settings-modal"
      />
    </header>
  );
}
