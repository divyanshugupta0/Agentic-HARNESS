import { get, getDatabase as createFirebaseDatabase, ref } from 'firebase/database';
import { firebaseApp, isFirebaseConfigured } from '../firebase/firebaseConfig.js';
import { TOOL_SKILL_CATEGORIES } from '../utils/toolLoop.js';
import { base64ToBytes, parseToolBundle } from './toolBundle.js';

export const SKILL_CATEGORY_LABELS = Object.freeze({
  workspace: 'Workspace & coding',
  web: 'Web research & browser',
  desktop: 'Desktop & UI',
  system: 'System information',
  agents: 'Agent orchestration',
  interaction: 'Conversation & audio'
});

const SKILL_CATEGORY_IDS = new Set(Object.keys(SKILL_CATEGORY_LABELS));
const CAPABILITY_IDS = new Set([
  'fsTool', 'shellTool', 'httpTool', 'systemTool', 'gitTool', 'searchTool',
  'robot', 'ghost', 'windowsOperator', 'stagehand', 'browserMcp',
  'chromeDevToolsMcp', 'liveAudio'
]);
const LEGACY_TOOL_IDS = new Set([
  ...CAPABILITY_IDS,
  'projectTool', 'subAgent', 'questionTool', 'chatTool', 'customToolManager'
]);
const INSTALLED_SKILLS_KEY = 'agentic_harness_installed_skills';
const DATABASE_URL = String(import.meta.env?.VITE_FIREBASE_DATABASE_URL || '').trim();
const SEMVER_PATTERN = /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) =>
      `${JSON.stringify(key)}:${canonicalJson(value[key])}`
    ).join(',')}}`;
  }
  return JSON.stringify(value);
}

function normalizeSkillManifest(skill) {
  if (!skill || typeof skill !== 'object' || Array.isArray(skill)) {
    throw new Error('The skill registry contains an invalid manifest.');
  }

  const id = String(skill.id || '').trim().toLowerCase();
  const name = String(skill.name || '').trim();
  const version = String(skill.version || '').trim();
  const category = String(skill.category || '').trim();
  const description = String(skill.description || '').trim();
  const instructions = String(skill.instructions || '').trim();
  const publishedAt = Number(skill.publishedAt);
  const publishedBy = String(skill.publishedBy || '').trim();
  const legacyManifest = !Array.isArray(skill.permissions);
  const permissions = [...new Set(
    (Array.isArray(skill.permissions) ? skill.permissions : Array.isArray(skill.tools) ? skill.tools : [])
      .map((item) => typeof item === 'string' ? item.trim() : '')
      .filter(Boolean)
  )];
  const tools = (Array.isArray(skill.tools) ? skill.tools : [])
    .filter((tool) => tool && typeof tool === 'object' && !Array.isArray(tool))
    .map((tool) => ({
      id: String(tool.id || '').trim(),
      name: String(tool.name || '').trim(),
      description: String(tool.description || '').trim(),
      entry: String(tool.entry || '').trim(),
      parameters: tool.parameters
    }));
  const toolIds = new Set();
  for (const tool of tools) {
    if (
      !/^[a-z][a-z0-9_-]{0,47}$/.test(tool.id) ||
      toolIds.has(tool.id) ||
      !tool.name ||
      tool.name.length > 80 ||
      !tool.description ||
      tool.description.length > 500 ||
      !tool.entry ||
      tool.entry.startsWith('/') ||
      tool.entry.includes('/') ||
      tool.entry.includes('\\') ||
      tool.entry.split('/').some((part) => part === '..' || part === '.') ||
      !tool.entry.endsWith('.js') ||
      !tool.parameters ||
      typeof tool.parameters !== 'object' ||
      Array.isArray(tool.parameters) ||
      tool.parameters.type !== 'object' ||
      JSON.stringify(tool.parameters).length > 32 * 1024
    ) {
      throw new Error(`The skill "${id}" contains an invalid tool definition.`);
    }
    toolIds.add(tool.id);
  }
  const bundleVersionKey = String(skill.bundleVersionKey || '');
  if (tools.length > 32 || (bundleVersionKey && (!/^[a-z0-9._-]{1,64}$/.test(bundleVersionKey) || tools.length === 0))) {
    throw new Error(`The skill "${id}" has an invalid code-bundle reference.`);
  }
  const toolCategories = [...new Set(
    (Array.isArray(skill.toolCategories) ? skill.toolCategories : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean)
  )];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 64) {
    throw new Error('The skill registry contains a manifest with an invalid ID.');
  }
  if (!name || name.length > 100 || !SEMVER_PATTERN.test(version)) {
    throw new Error(`The skill "${id}" has an invalid name or version.`);
  }
  if (!SKILL_CATEGORY_IDS.has(category) || !description || description.length > 500) {
    throw new Error(`The skill "${id}" has invalid category or description metadata.`);
  }
  if (!instructions || instructions.length > 20000) {
    throw new Error(`The skill "${id}" has invalid instructions.`);
  }
  if (!Number.isFinite(publishedAt) || publishedAt <= 0) {
    throw new Error(`The skill "${id}" has an invalid publish timestamp.`);
  }
  if (
    permissions.some((permission) =>
      !CAPABILITY_IDS.has(permission) && !(legacyManifest && LEGACY_TOOL_IDS.has(permission))
    )
  ) {
    throw new Error(`The skill "${id}" declares an unsupported capability.`);
  }
  const expectedCategories = TOOL_SKILL_CATEGORIES
    .filter(({ tools: categoryTools }) => categoryTools.some((toolId) => permissions.includes(toolId)))
    .map(({ id: categoryId }) => categoryId);
  if (legacyManifest && permissions.includes('customToolManager') && !expectedCategories.includes('agents')) {
    expectedCategories.push('agents');
  }
  if (
    permissions.length === 0 ||
    toolCategories.length === 0 ||
    toolCategories.some((toolCategory) => !SKILL_CATEGORY_IDS.has(toolCategory)) ||
    expectedCategories.length !== toolCategories.length ||
    expectedCategories.some((toolCategory, index) => toolCategory !== toolCategories[index])
  ) {
    throw new Error(`The skill "${id}" has tool categories that do not match its registered tools.`);
  }
  if (!publishedBy) {
    throw new Error(`The skill "${id}" is missing its publisher ID.`);
  }

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    tools,
    permissions,
    toolCategories,
    bundleVersionKey,
    publishedAt,
    publishedBy,
    ...(typeof skill.bundleBase64 === 'string' ? { bundleBase64: skill.bundleBase64 } : {})
  };
}

function getSkillDatabase() {
  if (!isFirebaseConfigured || !firebaseApp) {
    throw new Error('Firebase is not configured for the Marketplace. Set the VITE_FIREBASE_* values and restart the app.');
  }
  if (!DATABASE_URL) {
    throw new Error('Marketplace skills need VITE_FIREBASE_DATABASE_URL set to the Realtime Database URL.');
  }
  return createFirebaseDatabase(firebaseApp, DATABASE_URL);
}

function readInstalledSkills() {
  const stored = localStorage.getItem(INSTALLED_SKILLS_KEY);
  if (!stored) return [];

  let parsed;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    throw new Error(`Installed skills data is invalid: ${error.message}`);
  }
  if (!Array.isArray(parsed)) {
    throw new Error('Installed skills data is invalid. Remove the corrupted Marketplace skills data and try again.');
  }
  return parsed.map(normalizeSkillManifest);
}

function writeInstalledSkills(skills) {
  try {
    localStorage.setItem(INSTALLED_SKILLS_KEY, JSON.stringify(skills));
  } catch (error) {
    throw new Error(`Unable to save installed skills: ${error.message}`);
  }
}

export const skillMarketplaceService = {
  async fetchPublishedSkills() {
    let snapshot;
    try {
      snapshot = await get(ref(getSkillDatabase(), 'skills/active'));
    } catch (error) {
      if (/PERMISSION_DENIED|permission denied/i.test(`${error?.code || ''} ${error?.message || ''}`)) {
        throw new Error(
          'Firebase denied access to skills/active. Deploy the portal database.rules.json and confirm the app and portal use the same Realtime Database URL.'
        );
      }
      throw error;
    }
    const value = snapshot.val() || {};
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('The published skills registry has an invalid format.');
    }
    const skills = Object.values(value).map(normalizeSkillManifest);
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getInstalledSkills({ strict = false } = {}) {
    try {
      return readInstalledSkills();
    } catch (error) {
      console.error('Unable to load installed Marketplace skills:', error);
      if (strict) throw error;
      return [];
    }
  },

  async installSkill(skill) {
    const manifest = normalizeSkillManifest(skill);
    if (!manifest.bundleVersionKey) {
      throw new Error('This published skill has no executable bundle. Republish it from the portal with a tool ZIP.');
    }
    const bundleSnapshot = await get(ref(
      getSkillDatabase(),
      `skills/bundles/${manifest.id}/${manifest.bundleVersionKey}`
    ));
    const bundleBase64 = bundleSnapshot.val();
    if (typeof bundleBase64 !== 'string' || !bundleBase64) {
      throw new Error(`The code bundle for "${manifest.name}" is missing from Firebase.`);
    }
    const bundle = parseToolBundle(base64ToBytes(bundleBase64));
    if (
      bundle.tools.length !== manifest.tools.length ||
      bundle.tools.some((tool, index) =>
          tool.id !== manifest.tools[index]?.id ||
          tool.entry !== manifest.tools[index]?.entry ||
          tool.name !== manifest.tools[index]?.name ||
          tool.description !== manifest.tools[index]?.description ||
          canonicalJson(tool.parameters) !== canonicalJson(manifest.tools[index]?.parameters)
      )
    ) {
      throw new Error(`The code bundle for "${manifest.name}" does not match its published manifest.`);
    }
    manifest.bundleBase64 = bundleBase64;
    const installed = readInstalledSkills();
    const next = installed.filter((item) => item.id !== manifest.id);
    next.push(manifest);
    writeInstalledSkills(next);
    return manifest;
  },

  async uninstallSkill(skillId) {
    const installed = readInstalledSkills();
    const next = installed.filter((item) => item.id !== skillId);
    writeInstalledSkills(next);
    return next;
  }
};
