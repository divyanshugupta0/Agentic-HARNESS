export function renderHeaderMarkup() {
  return `
    <header class="app-header">
      <div class="header-left">
        <button
          id="sidebarToggleBtn"
          type="button"
          class="icon-btn"
          aria-label="Toggle sidebar"
          aria-expanded="true"
          aria-controls="appSidebar"
          title="Collapse sidebar"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 class="app-title" id="activeSectionTitle">Overview &amp; Endpoint</h1>
        <span class="version-chip" id="headerChannelChip">Windows · x64</span>
      </div>

      <div class="header-right">
        <span id="connectionStatus" class="status online" aria-live="polite">
          <span class="status-dot"></span>
          <span id="statusText">Local Registry Active</span>
        </span>

        <button id="refreshBtn" type="button" class="icon-btn" title="Refresh all data" aria-label="Refresh data">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"></path>
          </svg>
        </button>
      </div>
    </header>
  `;
}
