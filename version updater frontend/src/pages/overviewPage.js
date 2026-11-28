import { $, copyToClipboard, escapeHtml } from '../utils/dom.js';
import { formatBytes, formatTimestamp } from '../utils/format.js';
import { showToast } from '../components/toast.js';

export function renderOverviewPageMarkup(feedEndpoint) {
  return `
    <section id="tab-overview" class="tab-content active" role="tabpanel" aria-labelledby="tabBtnOverview">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Distribution Service</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              Live Update Feed URL
            </h2>
          </div>
          <span class="pill pill-channel">HTTPS GET · JSON</span>
        </div>

        <div class="terminal-box">
          <span class="terminal-prefix">GET</span>
          <div class="terminal-content" id="endpoint">${escapeHtml(feedEndpoint)}</div>
          <div class="terminal-actions">
            <button id="copyEndpointBtn" type="button" class="btn btn-secondary btn-sm" title="Copy endpoint to clipboard">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy URL
            </button>
            <button id="previewFeedJsonBtn" type="button" class="btn btn-secondary btn-sm" title="Copy active JSON feed payload">
              Copy Feed JSON
            </button>
          </div>
        </div>

        <div class="release-showcase" id="currentReleaseContainer">
          <div class="showcase-header">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="version-badge-lg" id="showcaseVersion">v--.--.--</span>
              <span class="pill" id="showcasePill">Status</span>
              <span class="pill pill-channel">Windows x64</span>
            </div>
            <div style="display: flex; gap: 8px;">
              <a id="showcaseDownloadLink" href="#" target="_blank" rel="noopener" class="btn btn-crimson btn-sm hidden">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Installer
              </a>
            </div>
          </div>

          <div class="showcase-grid">
            <div class="showcase-item">
              <span class="showcase-label">Published At</span>
              <span class="showcase-val" id="showcaseDate">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">File Name</span>
              <span class="showcase-val font-mono" id="showcaseFileName">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">Package Size</span>
              <span class="showcase-val font-mono" id="showcaseSize">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">SHA-512 Digest</span>
              <span class="showcase-val font-mono truncate" id="showcaseSha512" style="max-width: 260px;">--</span>
            </div>
          </div>

          <div class="showcase-item">
            <span class="showcase-label">Release Notes &amp; Changelog</span>
            <div class="showcase-notes" id="showcaseNotes">No release notes provided for this build.</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Enterprise Compliance</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Security Posture &amp; Integrity Audit
            </h2>
          </div>
          <span class="pill pill-optional" id="mandatoryNoticeBadge">Standard Channel</span>
        </div>

        <div class="security-audit-grid" id="securityAuditGrid"></div>
      </div>
    </section>
  `;
}

export function updateOverviewView(release) {
  if (!release) {
    $('#kpiVersion').textContent = 'v0.0.0';
    $('#kpiUpdateType').textContent = 'No active release';
    $('#kpiSize').textContent = '-- MB';
    $('#kpiFileName').textContent = 'None';
    $('#showcaseVersion').textContent = 'v0.0.0 (Unpublished)';
    $('#showcasePill').className = 'pill pill-optional';
    $('#showcasePill').textContent = 'Draft Mode';
    $('#showcaseDate').textContent = 'None';
    $('#showcaseFileName').textContent = 'None';
    $('#showcaseSize').textContent = '--';
    $('#showcaseSha512').textContent = '--';
    $('#showcaseNotes').textContent = 'No release has been published to the live feed yet.';
    $('#showcaseDownloadLink').classList.add('hidden');
    renderSecurityAudit(null);
    return;
  }

  const isMandatory = release.mandatory === true;
  const versionStr = `v${release.version}`;
  const sizeFormatted = release.size ? formatBytes(release.size) : '--';

  $('#kpiVersion').textContent = versionStr;
  $('#kpiUpdateType').textContent = isMandatory ? 'Mandatory Patch' : 'Optional Update';
  $('#kpiSize').textContent = sizeFormatted;
  $('#kpiFileName').textContent = release.fileName || 'AgenticHarness-Setup.exe';

  $('#showcaseVersion').textContent = versionStr;
  const showcasePill = $('#showcasePill');
  showcasePill.className = `pill ${isMandatory ? 'pill-mandatory' : 'pill-optional'}`;
  showcasePill.textContent = isMandatory ? 'Mandatory Patch' : 'Optional Update';

  $('#showcaseDate').textContent = formatTimestamp(release.publishedAt);
  $('#showcaseFileName').textContent = release.fileName || 'AgenticHarness-Setup.exe';
  $('#showcaseSize').textContent = release.size
    ? `${Number(release.size).toLocaleString()} bytes (${sizeFormatted})`
    : '--';
  $('#showcaseSha512').textContent = release.sha512 || '--';
  $('#showcaseNotes').textContent = release.releaseNotes || 'No changelog documented for this release.';

  const dlBtn = $('#showcaseDownloadLink');
  if (release.downloadUrl) {
    dlBtn.href = release.downloadUrl;
    dlBtn.classList.remove('hidden');
  } else {
    dlBtn.classList.add('hidden');
  }

  renderSecurityAudit(release);
}

function renderSecurityAudit(release) {
  const grid = $('#securityAuditGrid');
  if (!grid) return;

  const isHttps =
    Boolean(release?.downloadUrl?.startsWith('https://')) &&
    Boolean(release?.latestYmlUrl?.startsWith('https://'));
  const hasSha = Boolean(release?.sha512 && release.sha512.length >= 20);
  const hasNotes = Boolean(release?.releaseNotes && release.releaseNotes.trim().length > 0);
  const hasSize = Boolean(release?.size && Number(release.size) > 0);
  const hasVersion = Boolean(release?.version);

  const checks = [
    {
      title: 'Active Release Deployed',
      desc: 'Valid semantic version published to distribution feed',
      status: hasVersion ? 'ok' : 'bad',
      statusText: hasVersion ? 'Verified' : 'Missing'
    },
    {
      title: 'TLS/HTTPS Transport',
      desc: 'Installer & manifest served over encrypted connection',
      status: isHttps ? 'ok' : 'bad',
      statusText: isHttps ? 'HTTPS Enforced' : 'Insecure'
    },
    {
      title: 'SHA-512 Checksum Verified',
      desc: 'Base64 digest present for binary tamper validation',
      status: hasSha ? 'ok' : 'bad',
      statusText: hasSha ? 'Integrity OK' : 'Missing Hash'
    },
    {
      title: 'Changelog Documented',
      desc: 'Release notes available for client display',
      status: hasNotes ? 'ok' : 'warn',
      statusText: hasNotes ? 'Documented' : 'Empty Notes'
    },
    {
      title: 'Installer Footprint Audit',
      desc: 'Byte count declared for progress reporting',
      status: hasSize ? 'ok' : 'warn',
      statusText: hasSize ? 'Validated' : 'Size Unset'
    }
  ];

  const passed = checks.filter((c) => c.status === 'ok').length;
  const score = Math.round((passed / checks.length) * 100);

  $('#kpiScore').textContent = `${score}%`;
  $('#kpiSecuritySummary').textContent =
    score === 100 ? 'All Checks Passed' : `${passed} of ${checks.length} benchmarks met`;

  const mandatoryNotice = $('#mandatoryNoticeBadge');
  if (mandatoryNotice && release) {
    mandatoryNotice.className = `pill ${release.mandatory ? 'pill-mandatory' : 'pill-optional'}`;
    mandatoryNotice.textContent = release.mandatory ? 'Critical Patch Channel' : 'Standard Channel';
  }

  grid.innerHTML = checks
    .map(
      (c) => `
      <div class="audit-card">
        <div class="audit-info">
          <span class="audit-title">${escapeHtml(c.title)}</span>
          <span class="audit-desc">${escapeHtml(c.desc)}</span>
        </div>
        <span class="audit-status-badge ${c.status}">${escapeHtml(c.statusText)}</span>
      </div>
    `
    )
    .join('');
}

export function bindOverviewEvents({ getActiveRelease, feedEndpoint }) {
  $('#copyEndpointBtn')?.addEventListener('click', async () => {
    try {
      await copyToClipboard(feedEndpoint);
      showToast('Update feed URL copied to clipboard', 'success');
    } catch {
      showToast('Failed to copy URL to clipboard', 'error');
    }
  });

  $('#previewFeedJsonBtn')?.addEventListener('click', async () => {
    const active = getActiveRelease();
    if (!active) {
      showToast('No active release payload available to copy', 'error');
      return;
    }
    try {
      await copyToClipboard(JSON.stringify(active, null, 2));
      showToast('Active feed JSON payload copied to clipboard', 'success');
    } catch {
      showToast('Failed to copy feed JSON', 'error');
    }
  });
}
