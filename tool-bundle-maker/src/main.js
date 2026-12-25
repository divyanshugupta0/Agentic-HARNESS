import { buildToolBundle } from './bundle.js';
import './style.css';

const app = document.querySelector('#app');
const starterTool = {
  id: 'sample-tool',
  name: 'Sample tool',
  description: 'A sample Marketplace tool.',
  parameters: '{\n  "type": "object",\n  "properties": {}\n}',
  source: 'module.exports = async function (args, api) {\n  return { message: "Hello from my tool" };\n};'
};

app.innerHTML = `
  <main class="shell">
    <header class="header">
      <p class="eyebrow">Standalone admin utility · Local only</p>
      <h1>Tool Bundle Maker</h1>
      <p class="intro">Package related Marketplace tools into one ZIP, then upload it in the updater portal. For example, a WhatsApp skill can include search, type, send, and reply tools.</p>
    </header>

    <aside class="notice">
      This page does not publish to Firebase. Each tool has its own ID, schema, and JavaScript entry. Tools in one bundle share the capabilities granted during publishing.
    </aside>

    <form id="bundleForm" novalidate>
      <div class="section-heading">
        <div>
          <h2>Tools in this bundle</h2>
          <small>Add 1–32 related tools. Each tool gets its own manifest entry and JavaScript file.</small>
        </div>
        <button id="addTool" type="button" class="secondary-button">Add tool</button>
      </div>
      <div id="toolsList"></div>

      <details>
        <summary>Manifest preview</summary>
        <pre id="manifestPreview"></pre>
      </details>

      <div class="actions">
        <button type="submit">Build &amp; download ZIP</button>
        <span id="status" role="status" aria-live="polite"></span>
      </div>
      <p id="error" class="error" role="alert"></p>
    </form>

    <footer>Limits: 32 tools per bundle · 256 KB compressed ZIP · 1 MB unpacked · 128 KB JavaScript per tool.</footer>
  </main>
`;

const $ = (selector) => app.querySelector(selector);
const toolsList = $('#toolsList');

function addToolCard(tool = {}) {
  const card = document.createElement('section');
  card.className = 'tool-card';
  card.innerHTML = `
    <div class="tool-card__heading">
      <h3>Tool</h3>
      <button type="button" class="remove-tool secondary-button">Remove</button>
    </div>
    <div class="grid">
      <label><span>Tool ID</span><input data-field="id" maxlength="48" autocomplete="off" required /></label>
      <label><span>Tool name</span><input data-field="name" maxlength="80" required /></label>
    </div>
    <label><span>Description</span><textarea data-field="description" rows="2" maxlength="500" required></textarea></label>
    <label><span>Parameters JSON Schema</span><textarea data-field="parameters" class="code" rows="5" spellcheck="false" required></textarea></label>
    <label>
      <span>JavaScript source</span>
      <small>Export an async function. Use api.callTool(capability, action, ...params) only for capabilities granted during publishing.</small>
      <textarea data-field="source" class="code" rows="10" spellcheck="false" required></textarea>
    </label>
  `;
  card.querySelector('[data-field="id"]').value = tool.id || '';
  card.querySelector('[data-field="name"]').value = tool.name || '';
  card.querySelector('[data-field="description"]').value = tool.description || '';
  card.querySelector('[data-field="parameters"]').value = tool.parameters || '{\n  "type": "object",\n  "properties": {}\n}';
  card.querySelector('[data-field="source"]').value = tool.source || 'module.exports = async function (args, api) {\n  return { success: true };\n};';
  toolsList.append(card);
  updateToolHeadings();
}

function updateToolHeadings() {
  const cards = [...toolsList.querySelectorAll('.tool-card')];
  cards.forEach((card, index) => {
    card.querySelector('h3').textContent = 'Tool ' + (index + 1);
    card.querySelector('.remove-tool').disabled = cards.length === 1;
  });
}

function getDraft() {
  const tools = [...toolsList.querySelectorAll('.tool-card')].map((card) => {
    let parameters = null;
    try { parameters = JSON.parse(card.querySelector('[data-field="parameters"]').value); } catch (_) {}
    return {
      id: card.querySelector('[data-field="id"]').value,
      name: card.querySelector('[data-field="name"]').value,
      description: card.querySelector('[data-field="description"]').value,
      parameters,
      source: card.querySelector('[data-field="source"]').value
    };
  });
  return { tools };
}

function renderPreview() {
  const { tools } = getDraft();
  $('#manifestPreview').textContent = JSON.stringify({
    tools: tools.map((tool) => ({
      id: String(tool.id || '').trim().toLowerCase(),
      name: String(tool.name || '').trim(),
      description: String(tool.description || '').trim(),
      entry: String(tool.id || '').trim().toLowerCase() + '.js',
      parameters: tool.parameters
    }))
  }, null, 2);
}

addToolCard(starterTool);
$('#addTool').addEventListener('click', () => {
  if (toolsList.querySelectorAll('.tool-card').length >= 32) {
    $('#error').textContent = 'A bundle can contain up to 32 tools.';
    return;
  }
  const existingIds = new Set([...toolsList.querySelectorAll('[data-field="id"]')].map((input) => input.value.trim().toLowerCase()));
  let index = 1;
  while (existingIds.has('tool-' + index)) index += 1;
  addToolCard({ id: 'tool-' + index, name: 'Tool ' + index });
  $('#error').textContent = '';
  renderPreview();
});
toolsList.addEventListener('input', renderPreview);
toolsList.addEventListener('click', (event) => {
  const removeButton = event.target.closest('.remove-tool');
  if (!removeButton || toolsList.querySelectorAll('.tool-card').length <= 1) return;
  removeButton.closest('.tool-card').remove();
  updateToolHeadings();
  renderPreview();
});
$('#bundleForm').addEventListener('input', renderPreview);
renderPreview();

$('#bundleForm').addEventListener('submit', (event) => {
  event.preventDefault();
  $('#error').textContent = '';
  $('#status').textContent = '';

  try {
    const bundle = buildToolBundle(getDraft());
    const url = URL.createObjectURL(new Blob([bundle.bytes], { type: 'application/zip' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = bundle.filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('#status').textContent = bundle.filename + ' downloaded. Upload it manually in the updater portal.';
  } catch (error) {
    $('#error').textContent = error.message || 'Unable to build the ZIP.';
  }
});
