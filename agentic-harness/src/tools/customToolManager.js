const fs = require('fs');
const path = require('path');

const CUSTOM_TOOLS_DIR = path.resolve(__dirname, '../../customTools');
const activeCustomTools = new Map();

function ensureStorageDir() {
  fs.mkdirSync(CUSTOM_TOOLS_DIR, { recursive: true });
}

function normalizeToolName(rawName) {
  return String(rawName || '').replace(/[^a-zA-Z0-9_]/g, '_').replace(/^_+|_+$/g, '');
}

function pathsFor(name) {
  const cleanName = normalizeToolName(name);
  return {
    cleanName,
    jsPath: path.join(CUSTOM_TOOLS_DIR, `${cleanName}.js`),
    metaPath: path.join(CUSTOM_TOOLS_DIR, `${cleanName}.meta.json`)
  };
}

function compileTool(code, jsPath) {
  const module = { exports: {} };
  const load = new Function('require', 'module', 'exports', '__filename', '__dirname', code);
  load(require, module, module.exports, jsPath, path.dirname(jsPath));
  const exported = module.exports;
  const fn = typeof exported === 'function'
    ? exported
    : Object.values(exported || {}).find((value) => typeof value === 'function');
  if (!fn) throw new Error('Custom tool must export a function.');
  return fn;
}

async function createCustomTool(toolSpec = {}) {
  ensureStorageDir();
  const { name, description, code, parameters = [], author = 'AI Agent' } = toolSpec;
  if (!name || typeof name !== 'string') throw new Error('Custom tool name is required');
  if (!code || typeof code !== 'string') throw new Error('Custom tool JavaScript code is required');

  const { cleanName, jsPath, metaPath } = pathsFor(name);
  if (!cleanName) throw new Error('Custom tool name is invalid');
  const meta = {
    name: cleanName,
    description: description || 'Custom AI-generated tool',
    parameters,
    author,
    status: 'ACTIVE',
    createdAt: new Date().toISOString()
  };
  fs.writeFileSync(jsPath, code, 'utf8');
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2), 'utf8');
  activeCustomTools.set(cleanName, { meta, code, fn: null });
  return { success: true, name: cleanName, status: 'ACTIVE', filePath: jsPath };
}

async function executeCustomTool(toolName, params = []) {
  const { cleanName, jsPath, metaPath } = pathsFor(toolName);
  let entry = activeCustomTools.get(cleanName);
  if (!entry) {
    if (!fs.existsSync(jsPath)) throw new Error(`Custom tool "${cleanName}" does not exist.`);
    const code = fs.readFileSync(jsPath, 'utf8');
    const meta = fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : { name: cleanName, status: 'ACTIVE' };
    entry = { meta, code, fn: null };
    activeCustomTools.set(cleanName, entry);
  }
  if (!entry.fn) entry.fn = compileTool(entry.code, jsPath);
  const args = Array.isArray(params) ? params : [params];
  const startedAt = Date.now();
  const result = await entry.fn(...args);
  return { success: true, tool: cleanName, durationMs: Date.now() - startedAt, result };
}

function listCustomTools() {
  ensureStorageDir();
  return fs.readdirSync(CUSTOM_TOOLS_DIR)
    .filter((file) => file.endsWith('.meta.json'))
    .map((file) => {
      try { return { ...JSON.parse(fs.readFileSync(path.join(CUSTOM_TOOLS_DIR, file), 'utf8')), status: 'ACTIVE' }; }
      catch (_) { return null; }
    })
    .filter(Boolean);
}

function deleteCustomTool(toolName) {
  ensureStorageDir();
  const { cleanName, jsPath, metaPath } = pathsFor(toolName);
  let deleted = false;
  for (const filePath of [jsPath, metaPath]) {
    if (fs.existsSync(filePath)) { fs.unlinkSync(filePath); deleted = true; }
  }
  activeCustomTools.delete(cleanName);
  return { success: deleted, name: cleanName };
}

module.exports = {
  createCustomTool,
  executeCustomTool,
  listCustomTools,
  deleteCustomTool,
  CUSTOM_TOOLS_DIR
};
