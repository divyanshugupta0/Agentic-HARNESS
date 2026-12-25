import { $, $$, copyToClipboard, escapeHtml } from '../utils/dom.js';
import { formatTimestamp } from '../utils/format.js';
import { canonicalVersion, isValidSemver } from '../utils/semver.js';
import { confirmAction } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { SKILL_CATEGORIES, SKILL_TOOL_CATEGORIES } from '../services/skillService.js';
import { bytesToBase64, MAX_TOOL_BUNDLE_BYTES, parseToolBundle } from '../services/toolBundle.js';

const CATEGORY_LABELS = Object.fromEntries(
  SKILL_CATEGORIES.map(({ id, label }) => [id, label])
);

export function renderSkillsPageMarkup() {
  return `
    <section id="tab-skills" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSkills">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Agent Capability Registry</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-violet)" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <path d="M8 7h8M8 11h8" />
              </svg>
              Publish Agent Skill
            </h2>
          </div>
          <span class="pill pill-channel">Firebase · JavaScript Tool Bundle</span>
        </div>

        <div class="quick-fill-banner skills-publish-note">
          <div class="quick-fill-info">
            <span class="skills-note-icon" aria-hidden="true">i</span>
            <span>Upload JavaScript tools with a tool-bundle.json manifest. Code runs in an isolated runtime and can access only the capabilities selected by the publisher.</span>
          </div>
        </div>

        <details class="tool-zip-requirements" open>
          <summary>How to write and package executable tools</summary>
          <p>Make a ZIP with <code>tool-bundle.json</code> at the ZIP root and exactly one root-level <code>.js</code> entry file for each tool. Do not put the files inside a parent folder.</p>
          <p>Use this file layout:</p>
          <pre class="code-block">my-skill.zip
├── tool-bundle.json
└── sample-tool.js</pre>
          <p>Manifest IDs must be unique lowercase IDs. The parameter schema is a JSON Schema object and is shown to the model when it calls the tool.</p>
          <pre class="code-block">{
  "tools": [{
    "id": "sample-tool",
    "name": "Sample tool",
    "description": "What the tool does",
    "entry": "sample-tool.js",
    "parameters": { "type": "object", "properties": {} }
  }]
}</pre>
          <p>Each entry file must export an async CommonJS function. The runtime calls it with the arguments object and an API containing <code>callTool</code>:</p>
          <pre class="code-block">module.exports = async function(args, api) {
  const exists = await api.callTool('fsTool', 'fileExists', args.path);
  return { path: args.path, exists };
};</pre>
          <ul>
            <li>Define 1–32 tools. Each tool needs a unique ID, a name (up to 80 characters), a description (up to 500 characters), an included <code>.js</code> entry filename, and an object parameters schema.</li>
            <li>ZIP limits: 256 KB compressed, 1 MB unpacked, 64 files, and 128 KB per JavaScript entry.</li>
            <li>Use safe relative paths. Supported compression is stored or deflate; encrypted and ZIP64 archives are not accepted.</li>
            <li>Code runs in an isolated runtime. Call <code>await api.callTool(capabilityId, actionName, arg1, arg2)</code>; each argument after the action becomes one native tool parameter. Select that capability below or calls will be rejected.</li>
            <li>Use exact capability IDs and action names registered in the app. Check the app tool registry for each capability's supported actions and parameter order.</li>
            <li>Do not use imports, network APIs, Node.js APIs, or filesystem APIs directly. Return plain JSON-compatible values and throw clear errors for invalid inputs.</li>
            <li>Declare arguments in <code>parameters</code>, including <code>required</code>, types, enums, and useful limits, and validate them in your entry code.</li>
            <li>For actions that send messages, upload files, or affect other people, require <code>confirm: true</code> and return a confirmation-needed result until approved.</li>
            <li>Zip the root-level files, upload the ZIP, select every capability the code calls, and publish a higher semantic version. Users must install that version to receive the updated code.</li>
          </ul>
          <p>Example: <code>await api.callTool('fsTool', 'fileExists', args.path)</code> calls the native action with one parameter. Pass multiple parameters as separate arguments.</p>
        </details>

        <form id="publishSkillForm" class="publisher-form" novalidate style="margin-top: 20px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="skillId">
                Skill ID
                <span class="form-hint">Stable lowercase slug</span>
              </label>
              <input id="skillId" class="font-mono" placeholder="repo-auditor" maxlength="64" required />
              <span class="field-error" id="err-skillId"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="skillName">
                Skill Name
                <span class="form-hint">Up to 100 characters</span>
              </label>
              <input id="skillName" placeholder="Repository Auditor" maxlength="100" required />
              <span class="field-error" id="err-skillName"></span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="skillVersion">
                Semantic Version
                <span class="form-hint">e.g. 1.0.0</span>
              </label>
              <input id="skillVersion" class="font-mono" placeholder="1.0.0" required />
              <span class="field-error" id="err-skillVersion"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="skillCategory">
                Skill Category
                <span class="form-hint">Organizes this skill in the registry</span>
              </label>
              <select id="skillCategory" required>
                <option value="">Select a category</option>
                ${SKILL_CATEGORIES.map(({ id, label }) => `<option value="${id}">${label}</option>`).join('')}
              </select>
              <span class="field-error" id="err-skillCategory"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillDescription">
              Description
              <span class="form-hint">Shown in the skill catalog · Max 500 characters</span>
            </label>
            <textarea id="skillDescription" rows="2" maxlength="500" placeholder="What should the agent use this skill for?" required></textarea>
            <span class="field-error" id="err-skillDescription"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillBundle">Tool bundle ZIP
              <span class="form-hint">Up to 256 KB compressed; include tool-bundle.json at the ZIP root</span>
            </label>
            <input id="skillBundle" type="file" accept=".zip,application/zip" required />
            <span class="field-error" id="err-skillBundle"></span>
            <span class="form-hint" id="skillBundleSummary"></span>
          </div>

          <fieldset class="skills-category-fieldset">
            <legend class="form-label">Capabilities available to this bundle</legend>
            <p class="form-hint">These admin-defined capabilities are exposed to the bundle at runtime. Do not select capabilities the code does not need.</p>
            <label class="skills-category-option skills-select-all-option">
              <input type="checkbox" id="skillToolsSelectAll" />
              <span><strong>Select all permissions</strong><small class="skills-capability-actions">Selects every supported capability below.</small></span>
            </label>
            <div class="skills-tool-groups" id="skillTools">
              ${SKILL_TOOL_CATEGORIES.map(({ id, label, tools }) => `
                <fieldset class="skills-tool-group">
                  <legend>${label}</legend>
                  <div class="skills-category-options">
                    ${tools.map((tool) => `
                      <label class="skills-category-option">
                        <input type="checkbox" name="skillTool" value="${tool.id}" data-tool-category="${id}" />
                        <span><strong>${tool.label}</strong>${tool.actions ? `<small class="skills-capability-actions">Actions: ${escapeHtml(tool.actions)}</small>` : ''}</span>
                      </label>
                    `).join('')}
                  </div>
                </fieldset>
              `).join('')}
            </div>
            <span class="field-error" id="err-skillTools"></span>
          </fieldset>

          <div class="form-group">
            <label class="form-label" for="skillInstructions">
              Skill Instructions
              <span class="form-hint">Plain text / Markdown · Max 20,000 characters</span>
            </label>
            <textarea id="skillInstructions" rows="8" maxlength="20000" placeholder="Describe the workflow, constraints, and expected output for this skill." required></textarea>
            <span class="field-error" id="err-skillInstructions"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillPayloadPreview">
              Manifest Preview
              <span class="form-hint">Manifest and versioned code are saved separately in Firebase</span>
            </label>
            <pre class="code-block" id="skillPayloadPreview"></pre>
          </div>

          <div class="skills-publish-actions">
            <button type="submit" id="publishSkillButton" class="btn btn-primary btn-lg">
              Publish Skill
            </button>
            <span id="publishSkillStatus" class="stat-sub"></span>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Published Catalog</span>
            <h2 class="card-title">Active Skills</h2>
          </div>
          <span class="pill pill-channel" id="skillsRegistryStatus">Loading registry…</span>
        </div>
        <div id="publishedSkillsList" class="history-list"></div>
      </div>
    </section>
  `;
}

export function updateSkillPayloadPreview() {
  const preview = $('#skillPayloadPreview');
  if (!preview) return;
  const payload = {
    id: $('#skillId')?.value.trim().toLowerCase() || '',
    name: $('#skillName')?.value.trim() || '',
    version: canonicalVersion($('#skillVersion')?.value) || '',
    category: $('#skillCategory')?.value || '',
    description: $('#skillDescription')?.value.trim() || '',
    permissions: Array.from($$('#skillTools input:checked')).map((input) => input.value),
    tools: selectedBundle?.tools || [],
    instructions: $('#skillInstructions')?.value.trim() || ''
  };
  preview.textContent = JSON.stringify(payload, null, 2);
}

function clearValidation() {
  ['skillId', 'skillName', 'skillVersion', 'skillCategory', 'skillDescription', 'skillInstructions', 'skillBundle'].forEach((id) => {
    $(`#${id}`)?.classList.remove('invalid');
    const error = $(`#err-${id}`);
    if (error) error.textContent = '';
  });
  $('#err-skillTools').textContent = '';
  $('#err-skillBundle').textContent = '';
}

function setFieldError(id, message) {
  $(`#${id}`)?.classList.add('invalid');
  const error = $(`#err-${id}`);
  if (error) error.textContent = message;
}

let selectedBundle = null;
let editingSkillId = null;

async function collectSkillPayload() {
  const file = $('#skillBundle')?.files?.[0];
  if (!file && !editingSkillId) throw new Error('Select a tool bundle ZIP.');
  if (!file && editingSkillId) return {
    id: $('#skillId').value.trim().toLowerCase(), name: $('#skillName').value.trim(),
    version: canonicalVersion($('#skillVersion').value), category: $('#skillCategory').value,
    description: $('#skillDescription').value.trim(),
    permissions: Array.from($$('#skillTools input:checked')).map((input) => input.value),
    instructions: $('#skillInstructions').value.trim(), keepExistingBundle: true
  };
  if (file.size > MAX_TOOL_BUNDLE_BYTES) throw new Error('Tool ZIP must be 256 KB or smaller.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const bundle = parseToolBundle(bytes);
  return {
    id: $('#skillId').value.trim().toLowerCase(),
    name: $('#skillName').value.trim(),
    version: canonicalVersion($('#skillVersion').value),
    category: $('#skillCategory').value,
    description: $('#skillDescription').value.trim(),
    permissions: Array.from($$('#skillTools input:checked')).map((input) => input.value),
    bundle: { tools: bundle.tools, base64: bytesToBase64(bytes) },
    instructions: $('#skillInstructions').value.trim()
  };
}

export function renderSkillsLoading() {
  const list = $('#publishedSkillsList');
  const status = $('#skillsRegistryStatus');
  if (list) list.innerHTML = '<div class="skills-empty-state">Loading published skills…</div>';
  if (status) status.textContent = 'Loading registry…';
}

export function renderSkillsError(error) {
  const list = $('#publishedSkillsList');
  const status = $('#skillsRegistryStatus');
  if (list) {
    list.innerHTML = `<div class="skills-empty-state skills-error-state">${escapeHtml(error?.message || 'Unable to load the skills registry.')}</div>`;
  }
  if (status) status.textContent = 'Registry unavailable';
}

export function updateSkillsView(skills = {}) {
  window.__publishedSkills = skills || {};
  const list = $('#publishedSkillsList');
  const status = $('#skillsRegistryStatus');
  const badge = $('#skillsCountBadge');
  const entries = Object.values(skills || {})
    .filter((skill) => skill && typeof skill === 'object' && skill.id)
    .sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id)));

  if (badge) badge.textContent = String(entries.length);
  if (status) status.textContent = `${entries.length} active skill${entries.length === 1 ? '' : 's'}`;
  if (!list) return;
  if (entries.length === 0) {
    list.innerHTML = `
      <div class="skills-empty-state">
        <strong>No skills published yet</strong>
        <span>Publish a versioned manifest above to add the first skill to the catalog.</span>
      </div>
    `;
    return;
  }

  list.innerHTML = entries.map((skill) => `
    <article class="history-card skill-registry-card">
      <div class="history-card-header">
        <div class="history-main-info">
          <span class="history-version">${escapeHtml(skill.name || skill.id)}</span>
          <span class="pill pill-success">v${escapeHtml(skill.version || '0.0.0')}</span>
          <span class="pill pill-channel">${escapeHtml(CATEGORY_LABELS[skill.category] || skill.category || 'Uncategorized')}</span>
        </div>
        <div class="history-actions">
          <button type="button" class="btn btn-secondary btn-sm copy-skill-manifest-btn" data-skill-id="${escapeHtml(skill.id)}">
            Copy Manifest
          </button>
          <button type="button" class="btn btn-secondary btn-sm edit-skill-btn" data-skill-id="${escapeHtml(skill.id)}">Edit</button>
          <button type="button" class="btn btn-danger btn-sm delete-skill-btn" data-skill-id="${escapeHtml(skill.id)}">Delete</button>
        </div>
      </div>
      <div class="skills-manifest-meta">
        <span class="font-mono">${escapeHtml(skill.id)}</span>
        <span>Published ${escapeHtml(formatTimestamp(skill.publishedAt))}</span>
      </div>
      <p class="skills-manifest-description">${escapeHtml(skill.description || '')}</p>
      <div class="skills-category-tags">
          ${(Array.isArray(skill.tools) ? skill.tools : []).map((tool) => `
            <span class="pill pill-channel">${escapeHtml(tool.name || tool.id || tool)}</span>
          `).join('')}
          ${(Array.isArray(skill.permissions) ? skill.permissions : []).map((permission) => `
            <span class="pill pill-channel">Capability: ${escapeHtml(permission)}</span>
          `).join('')}
      </div>
      <details class="skills-instructions-details">
        <summary>View skill instructions</summary>
        <pre>${escapeHtml(skill.instructions || '')}</pre>
      </details>
    </article>
  `).join('');

  list.querySelectorAll('.copy-skill-manifest-btn').forEach((button) => {
    button.addEventListener('click', async () => {
      const skill = entries.find((item) => item.id === button.dataset.skillId);
      if (!skill) return;
      try {
        await copyToClipboard(JSON.stringify(skill, null, 2));
        showToast('Skill manifest copied to clipboard', 'info');
      } catch {
        showToast('Unable to copy skill manifest', 'error');
      }
    });
  });
}

export function bindSkillsEvents({ onPublish, onDelete }) {
  updateSkillPayloadPreview();
  ['skillId', 'skillName', 'skillVersion', 'skillCategory', 'skillDescription', 'skillInstructions'].forEach((id) => {
    const field = $(`#${id}`);
    field?.addEventListener('input', () => {
      field.classList.remove('invalid');
      const error = $(`#err-${id}`);
      if (error) error.textContent = '';
      updateSkillPayloadPreview();
    });
    field?.addEventListener('change', updateSkillPayloadPreview);
  });
  $('#skillTools')?.addEventListener('change', () => {
    $('#err-skillTools').textContent = '';
    const all = $('#skillToolsSelectAll');
    const boxes = Array.from($$('#skillTools input'));
    if (all) {
      all.checked = boxes.length > 0 && boxes.every((input) => input.checked);
      all.indeterminate = boxes.some((input) => input.checked) && !all.checked;
    }
    updateSkillPayloadPreview();
  });
  $('#skillToolsSelectAll')?.addEventListener('change', (event) => {
    $$('#skillTools input').forEach((input) => { input.checked = event.target.checked; });
    event.target.indeterminate = false;
    $('#err-skillTools').textContent = '';
    updateSkillPayloadPreview();
  });
  $('#skillBundle')?.addEventListener('change', async (event) => {
    selectedBundle = null;
    const file = event.target.files?.[0];
    const summary = $('#skillBundleSummary');
    const error = $('#err-skillBundle');
    if (!file) {
      if (summary) summary.textContent = '';
      updateSkillPayloadPreview();
      return;
    }
    try {
      if (file.size > MAX_TOOL_BUNDLE_BYTES) throw new Error('Tool ZIP must be 256 KB or smaller.');
      const parsed = parseToolBundle(new Uint8Array(await file.arrayBuffer()));
      selectedBundle = parsed;
      if (summary) summary.textContent = `${parsed.tools.length} tools found: ${parsed.tools.map((tool) => tool.name).join(', ')}`;
      if (error) error.textContent = '';
    } catch (bundleError) {
      if (error) error.textContent = bundleError.message;
      if (summary) summary.textContent = '';
    }
    updateSkillPayloadPreview();
  });

  $('#publishedSkillsList')?.addEventListener('click', async (event) => {
    const editButton = event.target.closest('.edit-skill-btn');
    const deleteButton = event.target.closest('.delete-skill-btn');
    const skillId = editButton?.dataset.skillId || deleteButton?.dataset.skillId;
    if (!skillId) return;
    const skill = window.__publishedSkills?.[skillId];
    if (!skill) return;
    if (editButton) {
      editingSkillId = skill.id;
      $('#skillId').value = skill.id;
      $('#skillId').readOnly = true;
      $('#skillName').value = skill.name || '';
      $('#skillVersion').value = skill.version || '';
      $('#skillCategory').value = skill.category || '';
      $('#skillDescription').value = skill.description || '';
      $('#skillInstructions').value = skill.instructions || '';
      $$('#skillTools input').forEach((input) => { input.checked = (skill.permissions || []).includes(input.value); });
      $('#skillBundleSummary').textContent = 'Keeping existing bundle. Upload a ZIP only if replacing tool code.';
      $('#publishSkillButton').textContent = 'Publish Edited Skill';
      updateSkillPayloadPreview();
      $('#skillName').focus();
      return;
    }
    const confirmed = await confirmAction({
      title: `Delete ${skill.name || skill.id}?`,
      message: 'This removes the skill from the active catalog. Published version history and bundles are retained.',
      confirmLabel: 'Delete Skill', isDanger: true
    });
    if (!confirmed) return;
    try {
      await onDelete(skill.id);
      showToast(`Skill "${skill.name || skill.id}" removed from the active catalog`, 'success');
    } catch (error) { showToast(`Skill delete failed: ${error.message}`, 'error'); }
  });

  $('#publishSkillForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearValidation();
    let payload;
    try {
      payload = await collectSkillPayload();
    } catch (error) {
      setFieldError('skillBundle', error.message);
      return;
    }
    let hasErrors = false;

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload.id) || payload.id.length > 64) {
      setFieldError('skillId', 'Use a lowercase slug with letters, numbers, and single hyphens.');
      hasErrors = true;
    }
    if (!payload.name || payload.name.length > 100) {
      setFieldError('skillName', 'Enter a skill name of 100 characters or fewer.');
      hasErrors = true;
    }
    if (!isValidSemver(payload.version)) {
      setFieldError('skillVersion', 'Enter a valid semantic version (e.g. 1.0.0).');
      hasErrors = true;
    }
    if (!payload.category) {
      setFieldError('skillCategory', 'Select a skill category.');
      hasErrors = true;
    }
    if (!payload.description || payload.description.length > 500) {
      setFieldError('skillDescription', 'Enter a description of 500 characters or fewer.');
      hasErrors = true;
    }
    if (!payload.instructions || payload.instructions.length > 20000) {
      setFieldError('skillInstructions', 'Enter instructions of 20,000 characters or fewer.');
      hasErrors = true;
    }
    if (payload.permissions.length === 0) {
      $('#err-skillTools').textContent = 'Select at least one admin-granted capability.';
      hasErrors = true;
    }
    if (hasErrors) {
      showToast('Please fix the highlighted skill manifest fields.', 'error');
      return;
    }

    const confirmed = await confirmAction({
      title: `Publish ${payload.name} v${payload.version}?`,
      message: `This publishes ${(Array.isArray(payload.bundle?.tools) ? payload.bundle.tools.length : 0)} executable tool(s) and their code to Firebase. A new version must be higher than its current active version.`,
      confirmLabel: 'Publish Skill',
      isDanger: false
    });
    if (!confirmed) return;

    const button = $('#publishSkillButton');
    const originalHtml = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="status-dot"></span> Publishing…';
    $('#publishSkillStatus').textContent = 'Writing versioned manifest and code bundle…';
    try {
      if (payload.keepExistingBundle) {
        const original = window.__publishedSkills?.[payload.id];
        if (!original) throw new Error('The skill to edit is no longer in the active catalog.');
        const { keepExistingBundle, ...fields } = payload;
        payload = { ...fields, keepExistingBundle: true };
      }
      await onPublish(payload);
      event.target.reset();
      editingSkillId = null;
      $('#skillId').readOnly = false;
      $('#publishSkillButton').textContent = 'Publish Skill';
      selectedBundle = null;
      $('#skillBundleSummary').textContent = '';
      updateSkillPayloadPreview();
      showToast(`Skill "${payload.name}" v${payload.version} published`, 'success');
    } catch (error) {
      showToast(`Skill publish failed: ${error.message}`, 'error');
    } finally {
      button.disabled = false;
      button.innerHTML = originalHtml;
      $('#publishSkillStatus').textContent = '';
    }
  });
}
