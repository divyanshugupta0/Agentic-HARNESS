import { $, copyToClipboard, escapeHtml } from '../utils/dom.js';
import { formatBytes, formatTimestamp } from '../utils/format.js';
import { canonicalVersion } from '../utils/semver.js';
import { confirmAction } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function renderHistoryPageMarkup() {
  return `
    <section id="tab-history" class="tab-content" role="tabpanel" aria-labelledby="tabBtnHistory">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Audit &amp; Rollback Hub</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-violet)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 14 14" />
              </svg>
              Historical Release Registry
            </h2>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button id="exportHistoryBtn" type="button" class="btn btn-secondary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export JSON
            </button>
            <button id="clearHistoryBtn" type="button" class="btn btn-danger btn-sm">
              Clear Registry
            </button>
          </div>
        </div>

        <div class="history-controls">
          <div class="search-box">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input id="historySearchInput" type="text" placeholder="Search by version, filename, or release notes…" />
          </div>
          <div>
            <select id="historyFilterSelect" aria-label="Filter releases" style="width: auto; padding: 10px 34px 10px 12px; font-size: 12px;">
              <option value="all">All Releases</option>
              <option value="mandatory">Mandatory Only</option>
              <option value="optional">Optional Only</option>
            </select>
          </div>
        </div>

        <div id="releaseHistoryList" class="history-list">
          <div style="text-align: center; padding: 40px; color: var(--fg-muted);">
            Loading release registry…
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderHistoryLoading() {
  const container = $('#releaseHistoryList');
  if (!container) return;
  container.innerHTML = `
    <div style="text-align: center; padding: 44px 20px; color: var(--fg-muted);">
      Synchronizing release registry…
    </div>
  `;
}

export function updateHistoryView({ history, activeRelease, onPromote, onDelete }) {
  const container = $('#releaseHistoryList');
  const badge = $('#historyCountBadge');

  const entries = Object.entries(history || {}).sort((a, b) => (b[1]?.publishedAt || 0) - (a[1]?.publishedAt || 0));
  if (badge) badge.textContent = String(entries.length);
  if (!container) return;

  if (entries.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 20px; color: var(--fg-muted);">
        <p style="font-size: 15px; font-weight: 700; color: var(--brand-navy);">No Historical Releases Recorded</p>
        <p style="font-size: 13px; margin-top: 4px;">Releases published through this dashboard will appear here with rollback and export controls.</p>
      </div>
    `;
    return;
  }

  const filterVal = $('#historyFilterSelect')?.value || 'all';
  const searchVal = ($('#historySearchInput')?.value || '').trim().toLowerCase();

  const filtered = entries.filter(([, r]) => {
    if (filterVal === 'mandatory' && !r.mandatory) return false;
    if (filterVal === 'optional' && r.mandatory) return false;
    if (searchVal) {
      const combined = `${r.version || ''} ${r.fileName || ''} ${r.releaseNotes || ''} ${r.sha512 || ''}`.toLowerCase();
      return combined.includes(searchVal);
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 36px; color: var(--fg-muted);">
        No releases match your search or filter criteria.
      </div>
    `;
    return;
  }

  container.innerHTML = filtered
    .map(([key, r]) => {
      const isActive =
        activeRelease && canonicalVersion(activeRelease.version) === canonicalVersion(r.version);
      const sizeFormatted = r.size ? formatBytes(r.size) : '--';
      const cleanVer = escapeHtml(r.version || key.replace(/^v/, ''));

      return `
        <article class="history-card ${isActive ? 'is-active-release' : ''}" data-key="${escapeHtml(key)}">
          <div class="history-card-header">
            <div class="history-main-info">
              <span class="history-version">v${cleanVer}</span>
              <span class="pill ${r.mandatory ? 'pill-mandatory' : 'pill-optional'}">
                ${r.mandatory ? 'Mandatory Patch' : 'Optional Update'}
              </span>
              ${
                isActive
                  ? '<span class="pill pill-success">● Active Live Release</span>'
                  : '<span class="pill pill-channel">Archived Release</span>'
              }
              <span class="pill pill-channel">Windows · x64</span>
            </div>

            <div class="history-actions">
              ${
                !isActive
                  ? `<button type="button" class="btn btn-secondary btn-sm rollback-btn" data-key="${escapeHtml(key)}">Rollback to this</button>`
                  : ''
              }
              ${
                r.downloadUrl
                  ? `<a href="${escapeHtml(r.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Download .exe</a>`
                  : ''
              }
              <button type="button" class="btn btn-secondary btn-sm copy-payload-btn" data-key="${escapeHtml(key)}">Copy JSON</button>
              ${isActive
                ? `<button type="button" class="btn btn-secondary btn-sm" disabled title="Promote another release before deleting the active release">Active release</button>`
                : `<button type="button" class="btn btn-danger btn-sm delete-history-btn" data-key="${escapeHtml(key)}" aria-label="Delete release v${cleanVer}">Delete</button>`}
            </div>
          </div>

          <div class="history-details-grid">
            <div class="history-detail-item">
              <span class="detail-label">Published At</span>
              <span class="detail-value">${escapeHtml(formatTimestamp(r.publishedAt))}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Installer Binary</span>
              <span class="detail-value font-mono">${escapeHtml(r.fileName || 'openanchor.setup.exe')}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Package Size</span>
              <span class="detail-value">${escapeHtml(sizeFormatted)} ${
                r.size ? `<span style="font-weight: 400; color: var(--fg-muted); font-size: 11px;">(${Number(r.size).toLocaleString()} B)</span>` : ''
              }</span>
            </div>
            <div class="history-detail-item" style="grid-column: 1 / -1;">
              <span class="detail-label">Base64 SHA-512 Checksum</span>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span class="detail-value font-mono" style="font-size: 12px; background: var(--bg-input); padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); flex: 1; overflow-x: auto; white-space: nowrap;">${escapeHtml(r.sha512 || 'No checksum available')}</span>
                ${
                  r.sha512
                    ? `<button type="button" class="btn btn-secondary btn-sm copy-sha-btn" data-sha="${escapeHtml(r.sha512)}">Copy Hash</button>`
                    : ''
                }
              </div>
            </div>
          </div>

          <div class="history-notes-box">
            <div class="detail-label" style="margin-bottom: 6px;">Release Notes &amp; Changelog</div>
            <div class="history-notes-content">${escapeHtml(r.releaseNotes || 'No changelog documented for this release.')}</div>
          </div>

          ${
            r.latestYmlUrl
              ? `
            <div class="history-manifest-link">
              <span class="detail-label">Manifest Endpoint:</span>
              <a href="${escapeHtml(r.latestYmlUrl)}" target="_blank" rel="noopener" class="font-mono" style="font-size: 12px; color: var(--brand-blue);">
                ${escapeHtml(r.latestYmlUrl)}
              </a>
            </div>
          `
              : ''
          }
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('.copy-sha-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await copyToClipboard(btn.dataset.sha || '');
        showToast('SHA-512 checksum copied to clipboard', 'info');
      } catch {
        showToast('Unable to copy checksum', 'error');
      }
    });
  });

  container.querySelectorAll('.copy-payload-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = history[btn.dataset.key];
      if (!target) return;
      try {
        await copyToClipboard(JSON.stringify(target, null, 2));
        showToast('Release payload copied to clipboard', 'info');
      } catch {
        showToast('Unable to copy payload', 'error');
      }
    });
  });

  container.querySelectorAll('.rollback-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.key;
      const target = history[key];
      if (!target) return;

      const confirmed = await confirmAction({
        title: `Promote v${target.version} to Live?`,
        message: `This will set version ${target.version} as the active live Open Anchor release.`,
        confirmLabel: 'Promote Release',
        isDanger: false
      });

      if (confirmed) {
        await onPromote(key);
      }
    });
  });

  container.querySelectorAll('.delete-history-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.key;
      const target = history[key];
      const confirmed = await confirmAction({
        title: 'Delete from Release Registry',
        message: `Remove version ${target?.version || key} from the historical registry? This cannot be undone.`,
        confirmLabel: 'Delete Entry',
        isDanger: true
      });

      if (confirmed) {
        try {
          await onDelete(key);
        } catch (error) {
          showToast(error?.message || 'Unable to delete this release.', 'error');
        }
      }
    });
  });
}

export function bindHistoryEvents({ getHistory, onFilterChange, onClearHistory }) {
  $('#historySearchInput')?.addEventListener('input', onFilterChange);
  $('#historyFilterSelect')?.addEventListener('change', onFilterChange);

  $('#exportHistoryBtn')?.addEventListener('click', () => {
    const history = getHistory() || {};
    const json = JSON.stringify(history, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `open-anchor-release-registry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Release registry exported as JSON', 'success');
  });

  $('#clearHistoryBtn')?.addEventListener('click', async () => {
    const confirmed = await confirmAction({
      title: 'Clear Release Registry',
      message: 'Delete all archived release entries? The currently active release will remain preserved.',
      confirmLabel: 'Clear Registry',
      isDanger: true
    });
    if (confirmed) {
      await onClearHistory();
    }
  });
}
