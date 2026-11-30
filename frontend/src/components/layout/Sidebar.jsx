import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Trash2,
  Pencil,
  Check,
  X,
  LogIn,
  LogOut,
  Settings,
  Bot,
  GitBranch,
  FolderOpen,
  LayoutGrid
} from 'lucide-react';
import { useWorkspace } from '../../hooks/useWorkspace';
import { useChat } from '../../hooks/useChat';
import { useAuth } from '../../hooks/useAuth';
import { TABS } from '../../constants/navigation';
import { liveSubAgentStore } from '../../services/multiAgentService';
import { groupConversationsByDate } from '../../utils/formatDate';
import { getAuthProviderLabel } from '../../utils/userProfile';
import { Modal } from '../common/Modal';
import { SettingsModal } from '../settings/SettingsModal';

const PRIMARY_NAV = [
  { id: TABS.CHAT, label: 'Agent Workspace', icon: MessageSquare },
  { id: TABS.ORCHESTRATION, label: 'Orchestration', icon: GitBranch },
  { id: TABS.FILES, label: 'Editor', icon: FolderOpen },
  { id: TABS.MARKETPLACE, label: 'Marketplace', icon: LayoutGrid }
];

export function Sidebar() {
  const {
    currentTab,
    setCurrentTab,
    isSidebarCollapsed,
    isMobileSidebarOpen,
    toggleSidebar,
    closeMobileSidebar,
    projectRoot
  } = useWorkspace();
  const {
    conversations,
    activeConversationId,
    selectConversation,
    createNewChat,
    deleteConversation,
    renameConversation,
    agentStatus,
    searchQuery,
    setSearchQuery
  } = useChat();
  const { user, isAuthenticated, signOut, openSignInModal } = useAuth();
  const [subAgentSnap, setSubAgentSnap] = useState(() => liveSubAgentStore.getSnapshot());

  useEffect(() => {
    if (isAuthenticated) setCurrentTab(TABS.CHAT);
  }, [isAuthenticated, setCurrentTab]);

  useEffect(() => {
    return liveSubAgentStore.subscribe((snap) => setSubAgentSnap(snap));
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [typingState, setTypingState] = useState(null); // { id, text }

  useEffect(() => {
    let intervalId = null;
    const onAnimateTitle = (e) => {
      const { id, title } = e.detail || {};
      if (!id || !title) return;
      if (intervalId) clearInterval(intervalId);
      let idx = 0;
      setTypingState({ id, text: '' });
      intervalId = setInterval(() => {
        idx += 1;
        if (idx >= title.length) {
          clearInterval(intervalId);
          intervalId = null;
          setTypingState(null);
        } else {
          setTypingState({ id, text: title.slice(0, idx) });
        }
      }, 24);
    };
    window.addEventListener('chat:title-animate', onAnimateTitle);
    return () => {
      window.removeEventListener('chat:title-animate', onAnimateTitle);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const handleShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const grouped = groupConversationsByDate(conversations);

  const handleNewChat = () => {
    createNewChat('New Agent Mission');
    setCurrentTab(TABS.CHAT);
    closeMobileSidebar();
  };

  const handleSelectNav = (tabId) => {
    setCurrentTab(tabId);
    closeMobileSidebar();
  };

  const handleStartRename = (e, conv) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditingTitle(conv.title);
  };

  const handleSaveRename = (e, id) => {
    e?.stopPropagation();
    if (editingTitle.trim()) {
      renameConversation(id, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleCancelRename = (e) => {
    e?.stopPropagation();
    setEditingId(null);
    setEditingTitle('');
  };

  const filteredConversations = searchQuery
    ? conversations.filter((c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
    : null;

  const renderConversationRow = (conv) => {
    const isActive = conv.id === activeConversationId;
    const isEditing = editingId === conv.id;

    return (
      <div
        key={conv.id}
        className={`sidebar__item ${isActive ? 'sidebar__item--active' : ''}`}
        onClick={() => {
          if (isEditing) return;
          selectConversation(conv.id);
          setCurrentTab(TABS.CHAT);
          closeMobileSidebar();
        }}
        title={conv.title}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !isEditing) {
            selectConversation(conv.id);
            setCurrentTab(TABS.CHAT);
            closeMobileSidebar();
          }
        }}
      >
        <MessageSquare size={14} style={{ flexShrink: 0 }} />
        {!isSidebarCollapsed && (
          <>
            {isEditing ? (
              <input
                type="text"
                className="sidebar__item-rename-input"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveRename(e, conv.id);
                  if (e.key === 'Escape') handleCancelRename(e);
                }}
                autoFocus
              />
            ) : (
              <span className="sidebar__item-title">
                {typingState && typingState.id === conv.id ? `${typingState.text}▍` : conv.title}
              </span>
            )}

            <div className="sidebar__item-actions">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '22px', height: '22px', color: 'var(--accent-emerald)' }}
                    onClick={(e) => handleSaveRename(e, conv.id)}
                    title="Save name"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '22px', height: '22px' }}
                    onClick={handleCancelRename}
                    title="Cancel"
                  >
                    <X size={12} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '22px', height: '22px' }}
                    onClick={(e) => handleStartRename(e, conv)}
                    title="Rename mission"
                  >
                    <Pencil size={11} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ width: '22px', height: '22px' }}
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      if (editingId === conv.id) setEditingId(null);
                      deleteConversation(conv.id);
                    }}
                    title="Delete mission"
                    aria-label={`Delete ${conv.title}`}
                  >
                    <Trash2 size={11} />
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <aside
      className={`sidebar ${isSidebarCollapsed ? 'sidebar--collapsed' : ''} ${isMobileSidebarOpen ? 'sidebar--mobile-open' : ''
        }`}
      id="sidebar-container"
    >
      {/* Top Section: Brand & Logo */}
      <div className="sidebar__header">
        <div className="sidebar__brand">
          <div className="sidebar__logo-badge">
            <Bot size={17} />
          </div>
          {!isSidebarCollapsed && (
            <div className="sidebar__brand-meta">
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span className="sidebar__brand-text">Agentic Harness</span>
                <span className={`sidebar__status-pill sidebar__status-pill--${agentStatus}`}>
                  {agentStatus === 'running' ? 'LIVE' : 'READY'}
                </span>
              </div>
              <span className="sidebar__brand-sub" title={projectRoot?.path || 'No workspace open'}>
                {projectRoot?.name ? `Workspace: ${projectRoot.name}` : 'Local Desktop Runtime'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions: New Mission & Search */}
      <div className="sidebar__actions">
        <button
          type="button"
          className="sidebar__new-chat-btn"
          onClick={handleNewChat}
          title="Start a new mission"
          id="sidebar-new-chat-button"
        >
          <Plus size={16} />
          {!isSidebarCollapsed && <span>New Mission</span>}
        </button>

        {!isSidebarCollapsed && (
          <button
            type="button"
            className="sidebar__search-btn"
            onClick={() => setIsSearchModalOpen(true)}
            id="sidebar-search-button"
          >
            <Search size={14} />
            <span>Search missions...</span>
            <span className="sidebar__search-shortcut">⌘K</span>
          </button>
        )}
      </div>

      {/* Platform Navigation Links */}
      <nav className="sidebar__nav" aria-label="Platform sections">
        {!isSidebarCollapsed && <span className="sidebar__section-label">Harness</span>}
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          const deployedCount = (subAgentSnap.nodes || []).filter((n) => String(n.id).startsWith('sub-')).length;
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar__nav-item ${active ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => handleSelectNav(item.id)}
              title={item.label}
            >
              <Icon size={15} style={{ flexShrink: 0 }} />
              {!isSidebarCollapsed && <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>}
              {!isSidebarCollapsed && item.id === TABS.ORCHESTRATION && deployedCount > 0 && (
                <span className="sidebar__nav-badge">{deployedCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Middle Section: Scrollable Mission History */}
      <div className="sidebar__history" id="sidebar-history-list">
        {!isSidebarCollapsed && conversations.length > 0 && !filteredConversations && (
          <div className="sidebar__history-header">
            <span className="sidebar__section-label">Missions</span>
            <span className="sidebar__history-count">{conversations.length}</span>
          </div>
        )}
        {filteredConversations ? (
          <div className="sidebar__group">
            {!isSidebarCollapsed && (
              <span className="sidebar__group-title">Search Results</span>
            )}
            {filteredConversations.length === 0 ? (
              !isSidebarCollapsed && (
                <div className="sidebar__empty-history">
                  No missions match "{searchQuery}"
                </div>
              )
            ) : (
              filteredConversations.map(renderConversationRow)
            )}
          </div>
        ) : conversations.length === 0 ? (
          !isSidebarCollapsed && (
            <div className="sidebar__empty-history">
              No missions yet. Start one above to begin.
            </div>
          )
        ) : (
          Object.entries(grouped).map(([groupTitle, list]) => {
            if (list.length === 0) return null;
            return (
              <div key={groupTitle} className="sidebar__group">
                {!isSidebarCollapsed && (
                  <span className="sidebar__group-title">{groupTitle}</span>
                )}
                {list.map(renderConversationRow)}
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Section: User Profile & Auth */}
      <div className="sidebar__footer" id="sidebar-user-profile">
        {isAuthenticated ? (
          <div className="sidebar__profile">
            <div className="sidebar__avatar" title={user.name}>
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            {!isSidebarCollapsed && (
              <>
                <div className="sidebar__profile-info">
                  <span className="sidebar__username">{user.name}</span>
                  <span className="sidebar__user-status">{getAuthProviderLabel(user)}</span>
                </div>
                <div style={{ display: 'flex', gap: '2px' }}>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => setIsSettingsModalOpen(true)}
                    title="Settings"
                  >
                    <Settings size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={signOut}
                    title="Sign Out"
                  >
                    <LogOut size={15} />
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--primary"
            style={{ width: '100%', padding: isSidebarCollapsed ? '8px 0' : undefined }}
            onClick={openSignInModal}
            id="sidebar-signin-button"
            title="Sign In"
          >
            <LogIn size={15} />
            {!isSidebarCollapsed && <span>Sign In</span>}
          </button>
        )}
      </div>

      {/* Search Modal */}
      <Modal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        title="Search Past Missions"
        id="sidebar-search-modal"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="auth-form__input-wrapper">
            <Search size={16} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="auth-form__input"
              placeholder="Type to filter missions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="btn-icon"
                style={{ width: '24px', height: '24px' }}
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <div
            style={{
              maxHeight: '280px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}
          >
            {conversations
              .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  className="history-row"
                  onClick={() => {
                    selectConversation(conv.id);
                    setCurrentTab(TABS.CHAT);
                    setIsSearchModalOpen(false);
                    closeMobileSidebar();
                  }}
                >
                  <div className="history-row__main">
                    <span className="history-row__title">{conv.title}</span>
                    <span className="history-row__meta">
                      {(conv.messages || []).length} messages
                    </span>
                  </div>
                </button>
              ))}
            {conversations.filter((c) =>
              c.title.toLowerCase().includes(searchQuery.toLowerCase())
            ).length === 0 && (
                <div className="sidebar__empty-history">
                  No matching missions found.
                </div>
              )}
          </div>
        </div>
      </Modal>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        id="sidebar-settings-modal"
      />
    </aside>
  );
}
