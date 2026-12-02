import { $, escapeHtml } from '../utils/dom.js';
import { compareSemver, isValidSemver } from '../utils/semver.js';

export function renderSimulatorPageMarkup() {
  return `
    <section id="tab-simulator" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSimulator">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client Verification Workbench</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-blue)" stroke-width="2">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
              </svg>
              Desktop App Update Simulator
            </h2>
          </div>
          <span class="pill pill-channel">SemVer Evaluation</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Test how the <strong>Open Anchor desktop app</strong> (Electron runtime) evaluates the remote
          release feed using semantic version comparison.
        </p>

        <div class="form-row" style="align-items: flex-end; margin-bottom: 20px;">
          <div class="form-group">
            <label class="form-label" for="simClientVersion">
              Installed Version
              <span class="form-hint">Version running on user's desktop</span>
            </label>
            <input id="simClientVersion" class="font-mono" placeholder="Installed version, e.g. 1.0.0" />
          </div>

          <div class="form-group">
            <label class="form-label" for="simRemoteVersion">
              Remote Release Version
              <span class="form-hint">Synced with active release (editable for testing)</span>
            </label>
            <input id="simRemoteVersion" class="font-mono" placeholder="Loaded from the active release" />
          </div>

          <div class="form-group" style="flex: 0 0 auto;">
            <button id="runSimBtn" type="button" class="btn btn-primary" style="height: 44px; white-space: nowrap;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Simulate Check
            </button>
          </div>
        </div>

        <div id="simResultBox" class="terminal-box" style="flex-direction: column; align-items: stretch; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong style="color: #38bdf8;">Simulation Outcome:</strong>
            <span id="simOutcomeBadge" class="pill pill-optional">Ready</span>
          </div>
          <div id="simLog" class="font-mono" style="font-size: 12px; color: #cbd5e1; line-height: 1.65;">
            Press "Simulate Check" to evaluate installed vs remote release.
          </div>
        </div>
      </div>
    </section>
  `;
}

export function syncSimulatorRemoteVersion(release) {
  const remoteInput = $('#simRemoteVersion');
  if (remoteInput && release?.version) {
    remoteInput.value = release.version;
  }
}

export function runSimulatorCheck(activeRelease) {
  const clientVer = ($('#simClientVersion')?.value || '').trim();
  const remoteVer = ($('#simRemoteVersion')?.value || '').trim();
  const outcomeBadge = $('#simOutcomeBadge');
  const logEl = $('#simLog');

  if (!outcomeBadge || !logEl) return;

  if (!remoteVer) {
    outcomeBadge.className = 'pill pill-optional';
    outcomeBadge.textContent = 'No Remote Release';
    logEl.textContent = 'No remote release version is available to compare against.';
    return;
  }

  if (!isValidSemver(clientVer) || !isValidSemver(remoteVer)) {
    outcomeBadge.className = 'pill pill-mandatory';
    outcomeBadge.textContent = 'Invalid Version';
    const invalidReasons = [];
    if (!isValidSemver(clientVer)) invalidReasons.push(`Installed version "${clientVer || '(empty)'}" is not valid SemVer.`);
    if (!isValidSemver(remoteVer)) invalidReasons.push(`Remote version "${remoteVer}" is not valid SemVer.`);
    logEl.innerHTML = [
      '[Error] Semantic version validation failed.',
      ...invalidReasons,
      '[Hint] Expected format: MAJOR.MINOR.PATCH (e.g. 1.2.0 or 1.2.0-beta.1).'
    ]
      .map(escapeHtml)
      .join('<br>');
    return;
  }

  const cmp = compareSemver(remoteVer, clientVer);
  const lines = [
    `[Client] Installed Version: ${clientVer}`,
    `[Remote] Feed Version:      ${remoteVer}`
  ];

  if (cmp > 0) {
    const isMandatory = activeRelease?.mandatory === true;
    outcomeBadge.className = `pill ${isMandatory ? 'pill-mandatory' : 'pill-channel'}`;
    outcomeBadge.textContent = isMandatory ? 'Mandatory Update Available' : 'Update Available';

    lines.push(`[Decision] Remote (${remoteVer}) > Installed (${clientVer})`);
    lines.push('[Action] AutoUpdater event: "update-available"');
    if (activeRelease?.downloadUrl) {
      lines.push(`[Download] ${activeRelease.downloadUrl}`);
    }
    lines.push('[Verification] Validating SHA-512 digest against downloaded package…');
    lines.push(
      isMandatory
        ? '[Policy] MANDATORY: Client enforces immediate install & restart.'
        : '[Policy] OPTIONAL: Client notifies user to install at convenience.'
    );
  } else if (cmp === 0) {
    outcomeBadge.className = 'pill pill-success';
    outcomeBadge.textContent = 'Already Up to Date';
    lines.push(`[Decision] Installed (${clientVer}) == Remote (${remoteVer})`);
    lines.push('[Action] AutoUpdater event: "update-not-available"');
    lines.push('[Status] No action required. Running latest build.');
  } else {
    outcomeBadge.className = 'pill pill-optional';
    outcomeBadge.textContent = 'Ahead of Remote';
    lines.push(`[Decision] Installed (${clientVer}) > Remote (${remoteVer})`);
    lines.push('[Status] Local developer or pre-release build detected.');
  }

  logEl.innerHTML = lines.map(escapeHtml).join('<br>');
}

export function bindSimulatorEvents({ getActiveRelease }) {
  $('#runSimBtn')?.addEventListener('click', () => runSimulatorCheck(getActiveRelease()));
  $('#simClientVersion')?.addEventListener('input', () => runSimulatorCheck(getActiveRelease()));
  $('#simRemoteVersion')?.addEventListener('input', () => runSimulatorCheck(getActiveRelease()));
}
