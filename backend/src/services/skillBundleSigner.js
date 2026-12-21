const crypto = require('node:crypto');

const TOOL_CATEGORY_TOOLS = {
  workspace: ['fsTool', 'shellTool', 'gitTool', 'projectTool'],
  web: ['searchTool', 'httpTool', 'stagehand', 'browserMcp', 'chromeDevToolsMcp'],
  desktop: ['windowsOperator', 'robot', 'ghost'],
  system: ['systemTool'],
  agents: ['customToolManager', 'subAgent'],
  interaction: ['questionTool', 'chatTool', 'liveAudio']
};
const CATEGORY_IDS = new Set(Object.keys(TOOL_CATEGORY_TOOLS));
const TOOL_IDS = new Set(Object.values(TOOL_CATEGORY_TOOLS).flat());
const VERSION_PATTERN = /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function createManifest(payload, publisherUid) {
  const id = String(payload.id || '').trim().toLowerCase();
  const name = String(payload.name || '').trim();
  const version = String(payload.version || '').trim().replace(/^v/i, '');
  const category = String(payload.category || '').trim();
  const description = String(payload.description || '').trim();
  const instructions = String(payload.instructions || '').trim();
  const tools = [...new Set(
    (Array.isArray(payload.tools) ? payload.tools : [])
      .map((toolId) => String(toolId || '').trim())
      .filter(Boolean)
  )].sort();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64) {
    throw Object.assign(new Error('Skill ID must be a lowercase slug of 64 characters or fewer.'), { status: 400 });
  }
  if (!name || name.length > 100) {
    throw Object.assign(new Error('Skill name is required and must be 100 characters or fewer.'), { status: 400 });
  }
  if (!VERSION_PATTERN.test(version)) {
    throw Object.assign(new Error('Skill version must use semantic version format, for example 1.0.0.'), { status: 400 });
  }
  if (!CATEGORY_IDS.has(category)) {
    throw Object.assign(new Error('Select a supported skill category.'), { status: 400 });
  }
  if (!description || description.length > 500) {
    throw Object.assign(new Error('Skill description is required and must be 500 characters or fewer.'), { status: 400 });
  }
  if (!instructions || instructions.length > 20000) {
    throw Object.assign(new Error('Skill instructions are required and must be 20,000 characters or fewer.'), { status: 400 });
  }
  if (tools.length === 0 || tools.some((toolId) => !TOOL_IDS.has(toolId))) {
    throw Object.assign(new Error('Select at least one supported app tool.'), { status: 400 });
  }

  const toolCategories = Object.keys(TOOL_CATEGORY_TOOLS)
    .filter((categoryId) => TOOL_CATEGORY_TOOLS[categoryId].some((toolId) => tools.includes(toolId)));

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    tools,
    toolCategories,
    publishedAt: Date.now(),
    publishedBy: publisherUid
  };
}

function getPrivateKey() {
  const pem = String(process.env.SKILL_BUNDLE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
  if (!pem) {
    throw Object.assign(new Error('Skill signing is not configured. Set SKILL_BUNDLE_PRIVATE_KEY on the backend.'), { status: 503 });
  }
  try {
    const key = crypto.createPrivateKey(pem);
    if (key.asymmetricKeyType !== 'rsa' || (key.asymmetricKeyDetails?.modulusLength || 0) < 2048) {
      throw new Error('The skill signing key must be an RSA private key with at least 2048 bits.');
    }
    return key;
  } catch (error) {
    throw Object.assign(new Error(`Skill signing key is invalid: ${error.message}`), { status: 503 });
  }
}

function signSkillBundle(payload, publisherUid) {
  if (typeof publisherUid !== 'string' || !publisherUid) {
    throw Object.assign(new Error('Authenticated publisher UID is required.'), { status: 401 });
  }
  const manifest = createManifest(payload || {}, publisherUid);
  const signature = crypto
    .sign('RSA-SHA256', Buffer.from(canonicalize(manifest)), getPrivateKey())
    .toString('base64');
  return { ...manifest, signature };
}

module.exports = { canonicalize, signSkillBundle };
