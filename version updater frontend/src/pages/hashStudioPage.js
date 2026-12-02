import { $, copyToClipboard } from '../utils/dom.js';
import { formatBytes } from '../utils/format.js';
import { showToast } from '../components/toast.js';

export function renderHashStudioPageMarkup() {
  return `
    <section id="tab-tools" class="tab-content" role="tabpanel" aria-labelledby="tabBtnTools">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client-Side Cryptography</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-teal)" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              SHA-512 Hash &amp; Manifest Studio
            </h2>
          </div>
          <span class="pill pill-channel">Web Crypto API · 100% Local</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Electron-updater requires a <strong>Base64-encoded SHA-512 checksum</strong> and exact byte size.
          Drag and drop any built installer or file below to compute its digest locally in your browser.
        </p>

        <div id="hashDropzone" class="dropzone" tabindex="0" role="button" aria-label="Drop installer file or click to browse">
          <div class="dropzone-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div class="dropzone-text">
            <h3>Drop an Open Anchor installer or click to browse</h3>
            <p>Calculates Base64 SHA-512, Hexadecimal SHA-512, and exact byte length</p>
          </div>
          <input type="file" id="hashFileInput" class="hidden" />
        </div>

        <div id="hashResultBox" class="hash-result-box hidden">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong id="hashFileName" class="font-mono" style="color: var(--text-primary);">Setup.exe</strong>
            <span id="hashFileSize" class="pill pill-channel">0 Bytes</span>
          </div>

          <div class="form-group" style="margin-top: 8px;">
            <label class="form-label" for="hashBase64Output">
              Base64 SHA-512 Checksum (Standard electron-updater format)
              <button id="copyHashBase64Btn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashBase64Output" class="font-mono" readonly />
          </div>

          <div class="form-group">
            <label class="form-label" for="hashHexOutput">
              Hexadecimal SHA-512 Checksum
              <button id="copyHashHexBtn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashHexOutput" class="font-mono" readonly />
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap;">
            <button id="applyHashToFormBtn" type="button" class="btn btn-primary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Apply to Publisher Form
            </button>
            <button id="downloadLatestYmlBtn" type="button" class="btn btn-crimson btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Generate &amp; Download latest.yml
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function bindHashStudioEvents({ onApplyToForm }) {
  const dropzone = $('#hashDropzone');
  const fileInput = $('#hashFileInput');
  let lastComputedHashData = null;

  async function processFile(file) {
    const resultBox = $('#hashResultBox');
    const fileNameEl = $('#hashFileName');
    const fileSizeEl = $('#hashFileSize');
    const base64El = $('#hashBase64Output');
    const hexEl = $('#hashHexOutput');

    resultBox.classList.remove('hidden');
    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = `${Number(file.size).toLocaleString()} bytes (${formatBytes(file.size)})`;
    base64El.value = 'Calculating SHA-512 using Web Crypto API…';
    hexEl.value = 'Computing…';

    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-512', buffer);
      const bytes = new Uint8Array(digest);

      let binary = '';
      for (let i = 0; i < bytes.byteLength; i += 1) {
        binary += String.fromCharCode(bytes[i]);
      }

      const base64 = btoa(binary);
      const hex = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');

      base64El.value = base64;
      hexEl.value = hex;

      lastComputedHashData = {
        fileName: file.name,
        size: file.size,
        sha512Base64: base64,
        sha512Hex: hex
      };

      showToast('SHA-512 calculation complete', 'success');
    } catch (err) {
      base64El.value = `Error: ${err.message}`;
      hexEl.value = '';
      showToast(`Cryptography error: ${err.message}`, 'error');
    }
  }

  dropzone?.addEventListener('click', () => fileInput?.click());
  dropzone?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput?.click();
    }
  });

  ['dragenter', 'dragover'].forEach((eventName) => {
    dropzone?.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
  });

  ['dragleave', 'drop'].forEach((eventName) => {
    dropzone?.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });

  dropzone?.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  });

  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  });

  $('#copyHashBase64Btn')?.addEventListener('click', async () => {
    const val = $('#hashBase64Output')?.value;
    if (!val) return;
    await copyToClipboard(val);
    showToast('Base64 SHA-512 checksum copied', 'info');
  });

  $('#copyHashHexBtn')?.addEventListener('click', async () => {
    const val = $('#hashHexOutput')?.value;
    if (!val) return;
    await copyToClipboard(val);
    showToast('Hexadecimal SHA-512 checksum copied', 'info');
  });

  $('#applyHashToFormBtn')?.addEventListener('click', () => {
    if (!lastComputedHashData) return;
    onApplyToForm(lastComputedHashData);
  });

  $('#downloadLatestYmlBtn')?.addEventListener('click', () => {
    if (!lastComputedHashData) return;
    const version = $('#version')?.value.trim();
    if (!version) {
      showToast('Enter a release version before generating latest.yml.', 'error');
      return;
    }
    const { fileName, sha512Base64, size } = lastComputedHashData;

    const ymlContent =
      [
        `version: ${version}`,
        'files:',
        `  - url: ${fileName}`,
        `    sha512: ${sha512Base64}`,
        `    size: ${size}`,
        `path: ${fileName}`,
        `sha512: ${sha512Base64}`,
        `releaseDate: '${new Date().toISOString()}'`
      ].join('\n') + '\n';

    const blob = new Blob([ymlContent], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'latest.yml';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded generated latest.yml manifest', 'success');
  });
}
