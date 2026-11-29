import { $ } from '../utils/dom.js';
import { formatBytes } from '../utils/format.js';
import { canonicalVersion, isValidSemver } from '../utils/semver.js';
import { confirmAction } from '../components/modal.js';
import { showToast } from '../components/toast.js';

export function renderPublishPageMarkup() {
  return `
    <section id="tab-publish" class="tab-content" role="tabpanel" aria-labelledby="tabBtnPublish">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Release Dispatcher</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              Publish Windows Release
            </h2>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <button type="button" id="fillSampleBtn" class="btn btn-secondary btn-sm">
              Fill Sample Data
            </button>
          </div>
        </div>

        <div class="quick-fill-banner">
          <div class="quick-fill-info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
            <span><strong>GitHub Fast-Fill:</strong> Paste a GitHub Release tag URL to auto-configure endpoints</span>
          </div>
          <div style="display: flex; gap: 8px; flex: 1; max-width: 500px;">
            <input
              id="githubAutoUrl"
              type="url"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/tag/v1.3.0"
              style="padding: 8px 12px; font-size: 12px;"
            />
            <button type="button" id="parseGithubBtn" class="btn btn-indigo btn-sm">Auto-Detect</button>
          </div>
        </div>

        <form id="releaseForm" class="publisher-form" novalidate style="margin-top: 20px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="version">
                Semantic Version
                <span class="form-hint">e.g. 1.3.0</span>
              </label>
              <input id="version" class="font-mono" placeholder="1.3.0" required aria-required="true" />
              <span class="field-error" id="err-version"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="mandatory">
                Update Policy
                <span class="form-hint">Client behavior</span>
              </label>
              <select id="mandatory">
                <option value="false">Optional Update (User Prompted)</option>
                <option value="true">Required / Critical (Immediate Force Install)</option>
              </select>
              <span class="field-error"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="downloadUrl">
              Direct Download URL (.exe)
              <span class="form-hint">Must be an HTTPS URL</span>
            </label>
            <input
              id="downloadUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/AgenticHarness-Setup-1.3.0.exe"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-downloadUrl"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="latestYmlUrl">
              latest.yml Manifest URL (electron-updater)
              <span class="form-hint">Used for checksum &amp; delta calculation</span>
            </label>
            <input
              id="latestYmlUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-latestYmlUrl"></span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="sha512">
                SHA-512 Checksum (Base64)
                <span class="form-hint">
                  <a href="#tools" id="jumpToHashStudioLink" style="color: var(--brand-teal); font-weight: 600;">Compute in Studio →</a>
                </span>
              </label>
              <input id="sha512" class="font-mono" placeholder="Base64-encoded 64-byte hash" required aria-required="true" />
              <span class="field-error" id="err-sha512"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="fileSize">
                Installer Size (Bytes)
                <span class="form-hint" id="sizeFormattedHint">Optional</span>
              </label>
              <input id="fileSize" type="number" class="font-mono" placeholder="e.g. 84932608" min="0" />
              <span class="field-error" id="err-fileSize"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="releaseNotes">
              Release Notes / Changelog
              <span class="form-hint">Markdown supported · Max 4000 characters</span>
            </label>
            <textarea
              id="releaseNotes"
              rows="5"
              maxlength="4000"
              placeholder="- Improved agent orchestration&#10;- Updated Electron preload security&#10;- Fixed workspace persistence"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">
              Firebase Realtime Payload Preview
              <span class="form-hint">JSON written to /appUpdates/windows/latest (demo local storage)</span>
            </label>
            <pre class="code-block" id="payloadPreview"></pre>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; margin-top: 6px;">
            <button type="submit" id="publishButton" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Publish Release
            </button>
            <span id="publishStatusIndicator" class="stat-sub"></span>
          </div>
        </form>
      </div>
    </section>
  `;
}

export function updatePayloadPreview(publisherUid = 'demo-admin') {
  const previewEl = $('#payloadPreview');
  if (!previewEl) return;

  const version = $('#version')?.value.trim() || '1.0.0';
  const downloadUrl = $('#downloadUrl')?.value.trim() || '';
  const latestYmlUrl = $('#latestYmlUrl')?.value.trim() || '';
  const sha512 = $('#sha512')?.value.trim() || '';
  const fileSize = $('#fileSize')?.value.trim();
  const mandatory = $('#mandatory')?.value === 'true';
  const releaseNotes = $('#releaseNotes')?.value.trim() || '';

  const fileName = downloadUrl
    ? decodeURIComponent(downloadUrl.split('/').pop() || 'AgenticHarness-Setup.exe')
    : `AgenticHarness-Setup-${canonicalVersion(version) || '1.0.0'}.exe`;

  const payload = {
    version: canonicalVersion(version) || '1.0.0',
    downloadUrl,
    latestYmlUrl,
    fileName,
    sha512,
    size: fileSize ? Number(fileSize) : null,
    mandatory,
    releaseNotes,
    publishedAt: Date.now(),
    publishedBy: publisherUid
  };

  previewEl.textContent = JSON.stringify(payload, null, 2);

  const hint = $('#sizeFormattedHint');
  if (hint) {
    hint.textContent = fileSize ? formatBytes(fileSize) : 'Optional';
  }
}

function clearValidation() {
  ['version', 'downloadUrl', 'latestYmlUrl', 'sha512', 'fileSize'].forEach((id) => {
    $(`#${id}`)?.classList.remove('invalid');
    const err = $(`#err-${id}`);
    if (err) err.textContent = '';
  });
}

function setFieldError(id, message) {
  $(`#${id}`)?.classList.add('invalid');
  const err = $(`#err-${id}`);
  if (err) err.textContent = message;
}

export function bindPublishEvents({ onSwitchTab, onPublish, getUser }) {
  updatePayloadPreview(getUser()?.uid || 'demo-admin');

  ['version', 'downloadUrl', 'latestYmlUrl', 'sha512', 'fileSize', 'mandatory', 'releaseNotes'].forEach((id) => {
    const el = $(`#${id}`);
    el?.addEventListener('input', () => {
      el.classList.remove('invalid');
      const err = $(`#err-${id}`);
      if (err) err.textContent = '';
      updatePayloadPreview(getUser()?.uid || 'demo-admin');
    });
    el?.addEventListener('change', () => updatePayloadPreview(getUser()?.uid || 'demo-admin'));
  });

  $('#jumpToHashStudioLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    onSwitchTab('tab-tools');
  });

  $('#parseGithubBtn')?.addEventListener('click', () => {
    const rawUrl = ($('#githubAutoUrl')?.value || '').trim();
    if (!rawUrl) {
      showToast('Enter a GitHub release tag or asset URL first', 'error');
      return;
    }

    try {
      const parsed = new URL(rawUrl);
      if (!parsed.hostname.includes('github.com')) {
        showToast('URL must be hosted on github.com', 'error');
        return;
      }

      const parts = parsed.pathname.split('/').filter(Boolean);
      const owner = parts[0];
      const repo = parts[1];
      if (!owner || !repo) {
        showToast('Invalid GitHub repository URL', 'error');
        return;
      }

      let tag = '';
      if (parsed.pathname.includes('/releases/tag/')) {
        tag = parts[parts.indexOf('tag') + 1] || '';
      } else if (parsed.pathname.includes('/releases/download/')) {
        tag = parts[parts.indexOf('download') + 1] || '';
      }

      const cleanVersion = canonicalVersion(tag) || '1.0.0';
      $('#version').value = cleanVersion;

      const tagSegment = tag || `v${cleanVersion}`;
      const baseDownload = `https://github.com/${owner}/${repo}/releases/download/${tagSegment}`;
      $('#downloadUrl').value = `${baseDownload}/AgenticHarness-Setup-${cleanVersion}.exe`;
      $('#latestYmlUrl').value = `${baseDownload}/latest.yml`;

      clearValidation();
      updatePayloadPreview(getUser()?.uid || 'demo-admin');
      showToast(`Configured endpoints for ${owner}/${repo} v${cleanVersion}`, 'success');
    } catch {
      showToast('Invalid GitHub URL format', 'error');
    }
  });

  $('#fillSampleBtn')?.addEventListener('click', () => {
    $('#version').value = '1.3.0';
    $('#mandatory').value = 'false';
    $('#downloadUrl').value =
      'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/AgenticHarness-Setup-1.3.0.exe';
    $('#latestYmlUrl').value =
      'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml';
    $('#sha512').value =
      'y3uXk9P0oK8nQ+1bM7w4Z2dF9eH3rT1sV8aC6pL4mN2bV0xZ8qW6eR4tY2uI0oP8aS6dF4gH2jK0lZ8x==';
    $('#fileSize').value = '86420480';
    $('#releaseNotes').value =
      '### Agentic-HARNESS Desktop v1.3.0\n- Added parallel tool execution pipeline\n- Improved Electron updater SHA-512 verification\n- Reduced memory footprint during long agent sessions';
    clearValidation();
    updatePayloadPreview(getUser()?.uid || 'demo-admin');
    showToast('Sample release metadata populated', 'info');
  });

  $('#releaseForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearValidation();

    const versionRaw = $('#version').value.trim();
    const downloadUrlRaw = $('#downloadUrl').value.trim();
    const latestYmlUrlRaw = $('#latestYmlUrl').value.trim();
    const sha512Raw = $('#sha512').value.trim();
    const fileSizeRaw = $('#fileSize').value.trim();
    const mandatory = $('#mandatory').value === 'true';
    const releaseNotes = $('#releaseNotes').value.trim();

    let hasErrors = false;

    if (!isValidSemver(versionRaw)) {
      setFieldError('version', 'Enter a valid semantic version (e.g. 1.3.0 or 1.3.0-beta.1).');
      hasErrors = true;
    }

    let parsedDownloadUrl;
    try {
      parsedDownloadUrl = new URL(downloadUrlRaw);
      if (parsedDownloadUrl.protocol !== 'https:') {
        setFieldError('downloadUrl', 'Download URL must use HTTPS.');
        hasErrors = true;
      }
    } catch {
      setFieldError('downloadUrl', 'Enter a valid HTTPS download URL.');
      hasErrors = true;
    }

    let parsedYmlUrl;
    try {
      parsedYmlUrl = new URL(latestYmlUrlRaw);
      if (parsedYmlUrl.protocol !== 'https:') {
        setFieldError('latestYmlUrl', 'latest.yml URL must use HTTPS.');
        hasErrors = true;
      }
    } catch {
      setFieldError('latestYmlUrl', 'Enter a valid HTTPS latest.yml URL.');
      hasErrors = true;
    }

    if (sha512Raw.length < 20) {
      setFieldError('sha512', 'Enter a valid Base64 SHA-512 checksum (at least 20 characters).');
      hasErrors = true;
    }

    if (fileSizeRaw && (Number.isNaN(Number(fileSizeRaw)) || Number(fileSizeRaw) < 0)) {
      setFieldError('fileSize', 'Installer size must be a non-negative number of bytes.');
      hasErrors = true;
    }

    if (hasErrors) {
      showToast('Please fix the highlighted form errors before publishing', 'error');
      return;
    }

    const cleanVer = canonicalVersion(versionRaw);
    const confirmed = await confirmAction({
      title: `Publish v${cleanVer}?`,
      message: `This will set v${cleanVer} (${mandatory ? 'Mandatory' : 'Optional'}) as the active Agentic-HARNESS desktop release in the local registry.`,
      confirmLabel: 'Publish Release',
      isDanger: mandatory
    });

    if (!confirmed) return;

    const btn = $('#publishButton');
    const originalHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="status-dot"></span> Publishing…';

    try {
      const fileName = decodeURIComponent(
        parsedDownloadUrl.pathname.split('/').pop() || `AgenticHarness-Setup-${cleanVer}.exe`
      );
      await onPublish({
        version: cleanVer,
        downloadUrl: parsedDownloadUrl.href,
        latestYmlUrl: parsedYmlUrl.href,
        fileName,
        sha512: sha512Raw,
        size: fileSizeRaw ? Number(fileSizeRaw) : null,
        mandatory,
        releaseNotes,
        publishedBy: getUser()?.uid || 'demo-admin'
      });

      e.target.reset();
      updatePayloadPreview(getUser()?.uid || 'demo-admin');
      showToast(`Release v${cleanVer} published successfully`, 'success');
      onSwitchTab('tab-overview');
    } catch (err) {
      showToast(`Publish failed: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  });
}
