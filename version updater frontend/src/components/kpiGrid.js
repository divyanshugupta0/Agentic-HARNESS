export function renderKpiGridMarkup() {
  return `
    <section class="stats-grid" aria-label="Release Metrics">
      <div class="stat-card">
        <div class="stat-header">
          <span>Active Version</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 14 14" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiVersion">v---</div>
        <div class="stat-sub" id="kpiUpdateType">Checking status…</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Release Channel</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </span>
        </div>
        <div class="stat-value">Stable</div>
        <div class="stat-sub">Windows x64 / generic feed</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Package Size</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiSize">-- MB</div>
        <div class="stat-sub" id="kpiFileName">No asset linked</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Security Integrity</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiScore">100%</div>
        <div class="stat-sub" id="kpiSecuritySummary">HTTPS &amp; SHA-512 Validated</div>
      </div>
    </section>
  `;
}
