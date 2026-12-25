import { strToU8, zipSync } from 'fflate';

export const MAX_TOOL_BUNDLE_BYTES = 256 * 1024;
const MAX_UNPACKED_BYTES = 1024 * 1024;
const MAX_SOURCE_BYTES = 128 * 1024;
const MAX_SCHEMA_BYTES = 32 * 1024;
const MAX_TOOLS = 32;
const TOOL_ID_PATTERN = /^[a-z][a-z0-9_-]{0,47}$/;

export function buildToolBundle({ tools } = {}) {
  if (!Array.isArray(tools) || tools.length < 1 || tools.length > MAX_TOOLS) {
    throw new Error('Add between 1 and ' + MAX_TOOLS + ' tools to this bundle.');
  }

  const seenIds = new Set();
  const entries = {};
  const manifestTools = tools.map((draft, index) => {
    const toolId = String(draft?.id || '').trim().toLowerCase();
    const toolName = String(draft?.name || '').trim();
    const toolDescription = String(draft?.description || '').trim();
    const toolSource = String(draft?.source || '');
    const parameters = draft?.parameters;

    if (!TOOL_ID_PATTERN.test(toolId)) {
      throw new Error('Tool ' + (index + 1) + ': ID must start with a lowercase letter and contain only lowercase letters, numbers, hyphens, or underscores (48 characters max).');
    }
    if (seenIds.has(toolId)) throw new Error('Tool ID "' + toolId + '" is duplicated.');
    seenIds.add(toolId);
    if (!toolName || toolName.length > 80) throw new Error('Tool "' + toolId + '": enter a name of 80 characters or fewer.');
    if (!toolDescription || toolDescription.length > 500) throw new Error('Tool "' + toolId + '": enter a description of 500 characters or fewer.');
    if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters) || parameters.type !== 'object') {
      throw new Error('Tool "' + toolId + '": parameters must be a JSON Schema object with "type": "object".');
    }
    if (JSON.stringify(parameters).length > MAX_SCHEMA_BYTES) throw new Error('Tool "' + toolId + '": parameter schema exceeds 32 KB.');
    if (!toolSource.trim() || new TextEncoder().encode(toolSource).length > MAX_SOURCE_BYTES) {
      throw new Error('Tool "' + toolId + '": JavaScript source must be non-empty and no larger than 128 KB.');
    }

    const entry = toolId + '.js';
    entries[entry] = strToU8(toolSource);
    return { id: toolId, name: toolName, description: toolDescription, entry, parameters };
  });

  const manifest = { tools: manifestTools };
  entries['tool-bundle.json'] = strToU8(JSON.stringify(manifest, null, 2));
  const unpackedSize = Object.values(entries).reduce((total, bytes) => total + bytes.length, 0);
  if (unpackedSize > MAX_UNPACKED_BYTES) throw new Error('Generated bundle exceeds the 1 MB unpacked size limit.');

  const bytes = zipSync(entries);
  if (bytes.length > MAX_TOOL_BUNDLE_BYTES) throw new Error('Generated ZIP exceeds the 256 KB compressed size limit.');

  return {
    bytes,
    filename: 'tool-bundle-' + manifestTools[0].id + (manifestTools.length > 1 ? '-' + manifestTools.length + '-tools' : '') + '.zip',
    manifest
  };
}
