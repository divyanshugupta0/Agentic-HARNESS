import { get, ref, update } from '@firebase/database';
import { canonicalKey, canonicalVersion, compareSemver, isValidSemver } from '../utils/semver.js';
import { getUpdaterDatabase, requireUpdaterAdmin } from './updaterAdmin.js';
import { parseToolBundle } from './toolBundle.js';

export const SKILL_TOOL_CATEGORIES = [
  {
    id: 'workspace',
    label: 'Workspace & coding',
    tools: [
      { id: 'fsTool', label: 'File system' },
      { id: 'shellTool', label: 'Shell & processes' },
      { id: 'gitTool', label: 'Git' }
    ]
  },
  {
    id: 'web',
    label: 'Web research & browser',
    tools: [
      { id: 'searchTool', label: 'Web search' },
      { id: 'httpTool', label: 'HTTP requests' },
      { id: 'stagehand', label: 'Stagehand browser' },
      { id: 'browserMcp', label: 'Browser MCP' },
      { id: 'chromeDevToolsMcp', label: 'Chrome DevTools MCP' }
    ]
  },
  {
    id: 'desktop',
    label: 'Desktop & UI',
    tools: [
      { id: 'windowsOperator', label: 'Windows operator' },
      { id: 'robot', label: 'Robot control' },
      { id: 'ghost', label: 'Ghost background automation' }
    ]
  },
  { id: 'system', label: 'System information', tools: [{ id: 'systemTool', label: 'System information' }] },
  {
    id: 'interaction',
    label: 'Conversation & audio',
    tools: [
      { id: 'liveAudio', label: 'Live audio' }
    ]
  }
];

export const SKILL_CATEGORIES = [
  { id: 'workspace', label: 'Workspace & coding' },
  { id: 'web', label: 'Web research & browser' },
  { id: 'desktop', label: 'Desktop & UI' },
  { id: 'system', label: 'System information' },
  { id: 'agents', label: 'Agent orchestration' },
  { id: 'interaction', label: 'Conversation & audio' }
];
const CATEGORY_IDS = new Set(SKILL_CATEGORIES.map(({ id }) => id));
const TOOL_CATEGORY_BY_ID = new Map(
  SKILL_TOOL_CATEGORIES.flatMap(({ id, tools }) => tools.map((tool) => [tool.id, id]))
);

function normalizeSkill(payload = {}) {
  const id = String(payload.id || '').trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64) {
    throw new Error('Skill ID must be a lowercase slug, for example repo-auditor.');
  }

  const name = String(payload.name || '').trim();
  if (!name || name.length > 100) {
    throw new Error('Skill name is required and must be 100 characters or fewer.');
  }

  const version = canonicalVersion(payload.version);
  if (!isValidSemver(version)) {
    throw new Error('Skill version must use semantic version format, for example 1.0.0.');
  }

  const category = String(payload.category || '').trim();
  if (!CATEGORY_IDS.has(category)) {
    throw new Error('Select a supported skill category.');
  }

  const description = String(payload.description || '').trim();
  if (!description || description.length > 500) {
    throw new Error('Skill description is required and must be 500 characters or fewer.');
  }

  const instructions = String(payload.instructions || '').trim();
  if (!instructions || instructions.length > 20000) {
    throw new Error('Skill instructions are required and must be 20,000 characters or fewer.');
  }

  const permissions = [...new Set(
    (Array.isArray(payload.permissions) ? payload.permissions : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean)
  )];
  if (permissions.length === 0 || permissions.some((permission) => !TOOL_CATEGORY_BY_ID.has(permission)) ||
      permissions.includes('customToolManager')) {
    throw new Error('Select at least one supported capability, excluding the legacy custom tool manager.');
  }
  const bundleBase64 = String(payload.bundle?.base64 || '');
  if (!bundleBase64 || bundleBase64.length > 350000) {
    throw new Error('Upload a valid tool ZIP bundle before publishing.');
  }
  let bundleBytes;
  try {
    const binary = atob(bundleBase64);
    bundleBytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    throw new Error('The uploaded tool bundle is not valid base64 data.');
  }
  const bundle = parseToolBundle(bundleBytes);
  const tools = bundle.tools;
  const toolCategories = SKILL_TOOL_CATEGORIES
    .filter(({ id, tools: categoryTools }) => categoryTools.some((tool) => permissions.includes(tool.id)))
    .map(({ id }) => id);

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    tools,
    permissions: permissions.sort(),
    toolCategories,
    bundle: { tools, base64: bundleBase64 }
  };
}

async function readPublishedSkills(database) {
  const snapshot = await get(ref(database, 'skills/active'));
  return snapshot.val() || {};
}

export const skillService = {
  async fetchPublishedSkills() {
    const database = getUpdaterDatabase();
    await requireUpdaterAdmin(database);
    return readPublishedSkills(database);
  },

  async publishSkill(payload) {
    const database = getUpdaterDatabase();
    const uid = await requireUpdaterAdmin(database);
    if (payload?.keepExistingBundle && !payload.bundle) {
      const current = (await readPublishedSkills(database))[String(payload.id || '').trim()];
      if (!current?.bundleVersionKey) throw new Error('The existing skill bundle could not be found. Upload a replacement ZIP.');
      const snapshot = await get(ref(database, `skills/bundles/${current.id}/${current.bundleVersionKey}`));
      const base64 = snapshot.val();
      if (typeof base64 !== 'string' || !base64) throw new Error('The existing skill bundle is missing. Upload a replacement ZIP.');
      payload = { ...payload, bundle: { base64 } };
    }
    const skill = normalizeSkill(payload);
    const activeSnapshot = await get(ref(database, `skills/active/${skill.id}`));
    const activeSkill = activeSnapshot.val();
    if (activeSkill && compareSemver(skill.version, activeSkill.version) <= 0) {
      throw new Error(`Publish a version newer than the active v${activeSkill.version}.`);
    }

    const { bundle, ...manifestFields } = skill;
    const manifest = {
      ...manifestFields,
      publishedAt: Date.now(),
      publishedBy: uid
    };
    const versionKey = canonicalKey(skill.version).toLowerCase();
    manifest.bundleVersionKey = versionKey;
    await update(ref(database), {
      [`skills/active/${skill.id}`]: manifest,
      [`skills/versions/${skill.id}/${versionKey}`]: manifest,
      [`skills/bundles/${skill.id}/${versionKey}`]: bundle.base64
    });
    return readPublishedSkills(database);
  },

  async deleteSkill(skillId) {
    const database = getUpdaterDatabase();
    await requireUpdaterAdmin(database);
    const id = String(skillId || '').trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('Invalid skill ID.');
    await update(ref(database), { [`skills/active/${id}`]: null });
    return readPublishedSkills(database);
  }
};
