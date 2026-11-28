export function renderTabNavMarkup() {
  return `
    <div id="sidebarBackdrop" class="sidebar-backdrop"></div>
    <aside id="appSidebar" class="sidebar" aria-label="Release Orchestrator Navigation">
      <div class="sidebar__header">
        <div class="sidebar__brand">
          <div class="sidebar__logo-badge">
            <img src="/assets/logo.svg" alt="Agentic-HARNESS" />
          </div>
          <div class="sidebar__brand-meta">
            <span class="sidebar__brand-text">Agentic Harness</span>
            <span class="sidebar__brand-sub">Version Updater</span>
          </div>
        </div>
        <button id="mobileCloseBtn" type="button" class="icon-btn sidebar__mobile-close" aria-label="Close navigation">
          ✕
        </button>
      </div>

      <nav class="sidebar__nav" aria-label="Orchestrator sections">
        <div class="sidebar__group">
          <span class="sidebar__group-title">Orchestrator</span>

          <button class="tab-btn active" type="button" role="tab" aria-selected="true" data-tab="tab-overview" data-title="Overview &amp; Endpoint" id="tabBtnOverview">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Overview &amp; Endpoint</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-publish" data-title="Publish Release" id="tabBtnPublish">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            </svg>
            <span>Publish Release</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-history" data-title="Release Registry" id="tabBtnHistory">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 8 12 12 14 14" />
            </svg>
            <span>Release Registry</span>
            <span class="tab-badge" id="historyCountBadge">0</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-tools" data-title="SHA-512 &amp; Manifest Studio" id="tabBtnTools">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span>SHA-512 &amp; Manifest</span>
          </button>

          <button class="tab-btn" type="button" role="tab" aria-selected="false" data-tab="tab-simulator" data-title="Desktop App Update Simulator" id="tabBtnSimulator">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <span>Update Simulator</span>
          </button>
        </div>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__profile">
          <div class="user-avatar" id="userAvatar">A</div>
          <div class="sidebar__profile-info">
            <span id="headerUserEmail" class="sidebar__username font-mono">admin@agentic-harness.local</span>
            <span class="sidebar__user-status">Demo Administrator</span>
          </div>
        </div>
        <button id="signOutBtn" type="button" class="btn btn-secondary btn-sm" style="width: 100%;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  `;
}
