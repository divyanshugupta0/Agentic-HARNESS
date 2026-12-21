import { $, $$, copyToClipboard, escapeHtml } from '../utils/dom.js';
import { formatTimestamp } from '../utils/format.js';
import { canonicalVersion, isValidSemver } from '../utils/semver.js';
import { confirmAction } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { SKILL_TOOL_CATEGORIES } from '../services/skillService.js';

const CATEGORY_LABELS = Object.fromEntries(
  SKILL_TOOL_CATEGORIES.map(({ id, label }) => [id, label])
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
          <span class="pill pill-channel">Firebase · Versioned Tool Bundle</span>
        </div>

        <div class="quick-fill-banner skills-publish-note">
          <div class="quick-fill-info">
            <span class="skills-note-icon" aria-hidden="true">i</span>
            <span>Bundles register tool IDs already shipped with the app. New implementations must be included in an app release; database entries contain no executable code.</span>
          </div>
        </div>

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
                ${SKILL_TOOL_CATEGORIES.map(({ id, label }) => `<option value="${id}">${label}</option>`).join('')}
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

          <fieldset class="skills-category-fieldset">
            <legend class="form-label">Tools in this bundle</legend>
            <p class="form-hint">Installed tools are registered in the app and callable by the agent. Only app-shipped tools can be selected.</p>
            <div class="skills-tool-groups" id="skillTools">
              ${SKILL_TOOL_CATEGORIES.map(({ id, label, tools }) => `
                <fieldset class="skills-tool-group">
                  <legend>${label}</legend>
                  <div class="skills-category-options">
                    ${tools.map((tool) => `
                      <label class="skills-category-option">
                        <input type="checkbox" name="skillTool" value="${tool.id}" data-tool-category="${id}" />
                        <span>${tool.label}</span>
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
              <span class="form-hint">Saved under skills/active and skills/versions in Firebase</span>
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
    tools: Array.from($$('#skillTools input:checked')).map((input) => input.value),
    toolCategories: [...new Set(Array.from($$('#skillTools input:checked')).map((input) => input.dataset.toolCategory))],
    instructions: $('#skillInstructions')?.value.trim() || ''
  };
  preview.textContent = JSON.stringify(payload, null, 2);
}

function clearValidation() {
  ['skillId', 'skillName', 'skillVersion', 'skillCategory', 'skillDescription', 'skillInstructions'].forEach((id) => {
    $(`#${id}`)?.classList.remove('invalid');
    const error = $(`#err-${id}`);
    if (error) error.textContent = '';
  });
  $('#err-skillTools').textContent = '';
}

function setFieldError(id, message) {
  $(`#${id}`)?.classList.add('invalid');
  const error = $(`#err-${id}`);
  if (error) error.textContent = message;
}

function collectSkillPayload() {
  return {
    id: $('#skillId').value.trim().toLowerCase(),
    name: $('#skillName').value.trim(),
    version: canonicalVersion($('#skillVersion').value),
    category: $('#skillCategory').value,
    description: $('#skillDescription').value.trim(),
    tools: Array.from($$('#skillTools input:checked')).map((input) => input.value),
    toolCategories: [...new Set(Array.from($$('#skillTools input:checked')).map((input) => input.dataset.toolCategory))],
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
        </div>
      </div>
      <div class="skills-manifest-meta">
        <span class="font-mono">${escapeHtml(skill.id)}</span>
        <span>Published ${escapeHtml(formatTimestamp(skill.publishedAt))}</span>
      </div>
      <p class="skills-manifest-description">${escapeHtml(skill.description || '')}</p>
      <div class="skills-category-tags">
        ${(Array.isArray(skill.tools) ? skill.tools : []).map((toolId) => `
          <span class="pill pill-channel">${escapeHtml(toolId)}</span>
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

export function bindSkillsEvents({ onPublish }) {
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
    updateSkillPayloadPreview();
  });

  $('#publishSkillForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearValidation();
    const payload = collectSkillPayload();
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
    if (payload.tools.length === 0) {
      $('#err-skillTools').textContent = 'Select at least one app-shipped tool for this bundle.';
      hasErrors = true;
    }
    if (hasErrors) {
      showToast('Please fix the highlighted skill manifest fields.', 'error');
      return;
    }

    const confirmed = await confirmAction({
      title: `Publish ${payload.name} v${payload.version}?`,
      message: `This publishes the ${payload.id} manifest to the Firebase skills registry. A new version must be higher than its current active version.`,
      confirmLabel: 'Publish Skill',
      isDanger: false
    });
    if (!confirmed) return;

    const button = $('#publishSkillButton');
    const originalHtml = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="status-dot"></span> Publishing…';
    $('#publishSkillStatus').textContent = 'Writing versioned manifest…';
    try {
      await onPublish(payload);
      event.target.reset();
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
