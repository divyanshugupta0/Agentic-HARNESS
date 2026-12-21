import { get, getDatabase as createFirebaseDatabase, ref } from 'firebase/database';
import { firebaseApp, isFirebaseConfigured } from '../firebase/firebaseConfig.js';
import { BUILTIN_TOOLS } from '../constants/tools.js';
import { TOOL_SKILL_CATEGORIES } from '../utils/toolLoop.js';
import { verifySignedSkillBundle } from '../utils/signedSkillBundle.js';

export const SKILL_CATEGORY_LABELS = Object.freeze({
  workspace: 'Workspace & coding',
  web: 'Web research & browser',
  desktop: 'Desktop & UI',
  system: 'System information',
  agents: 'Custom tools & agents',
  interaction: 'Conversation & audio'
});

const SKILL_CATEGORY_IDS = new Set(Object.keys(SKILL_CATEGORY_LABELS));
const BUILTIN_TOOL_IDS = new Set(BUILTIN_TOOLS.map(({ id }) => id));
const INSTALLED_SKILLS_KEY = 'agentic_harness_installed_skills';
const DATABASE_URL = String(import.meta.env?.VITE_FIREBASE_DATABASE_URL || '').trim();
const PUBLIC_SIGNING_KEY = String(import.meta.env?.VITE_SKILL_MARKETPLACE_PUBLIC_KEY || '').trim();
const SEMVER_PATTERN = /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
let installedSkillsWarning = '';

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
  const signature = String(skill.signature || '').trim();
  const tools = [...new Set(
    (Array.isArray(skill.tools) ? skill.tools : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean)
  )];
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
    tools.length === 0 ||
    tools.some((toolId) => !BUILTIN_TOOL_IDS.has(toolId))
  ) {
    throw new Error(`The skill "${id}" references tools not shipped with this app.`);
  }
  const expectedCategories = TOOL_SKILL_CATEGORIES
    .filter(({ tools: categoryTools }) => categoryTools.some((toolId) => tools.includes(toolId)))
    .map(({ id: categoryId }) => categoryId);
  if (
    toolCategories.length === 0 ||
    toolCategories.some((toolCategory) => !SKILL_CATEGORY_IDS.has(toolCategory)) ||
    expectedCategories.length !== toolCategories.length ||
    expectedCategories.some((toolCategory, index) => toolCategory !== toolCategories[index])
  ) {
    throw new Error(`The skill "${id}" has tool categories that do not match its registered tools.`);
  }
  if (!publishedBy || !signature) {
    throw new Error(`The skill "${id}" is missing its publisher signature.`);
  }

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    tools,
    toolCategories,
    publishedAt,
    publishedBy,
    signature
  };
}

async function verifyAndNormalizeSkill(skill) {
  await verifySignedSkillBundle(skill, PUBLIC_SIGNING_KEY);
  return normalizeSkillManifest(skill);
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

async function readInstalledSkills() {
  const stored = localStorage.getItem(INSTALLED_SKILLS_KEY);
  installedSkillsWarning = '';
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
  const skills = [];
  const rejected = [];
  for (const manifest of parsed) {
    try {
      skills.push(await verifyAndNormalizeSkill(manifest));
    } catch (error) {
      rejected.push(error);
    }
  }
  if (rejected.length > 0) {
    installedSkillsWarning = `Skipped ${rejected.length} unverified installed skill${rejected.length === 1 ? '' : 's'}: ${rejected[0].message}`;
    console.error(installedSkillsWarning);
  }
  return skills;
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
    const skills = await Promise.all(Object.values(value).map(verifyAndNormalizeSkill));
    return skills.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getInstalledSkills({ strict = false } = {}) {
    try {
      const skills = await readInstalledSkills();
      if (strict && installedSkillsWarning) throw new Error(installedSkillsWarning);
      return skills;
    } catch (error) {
      console.error('Unable to load installed Marketplace skills:', error);
      if (strict) throw error;
      return [];
    }
  },

  async installSkill(skill) {
    const manifest = await verifyAndNormalizeSkill(skill);
    const installed = await readInstalledSkills();
    const next = installed.filter((item) => item.id !== manifest.id);
    next.push(manifest);
    writeInstalledSkills(next);
    return manifest;
  },

  async uninstallSkill(skillId) {
    const installed = await readInstalledSkills();
    const next = installed.filter((item) => item.id !== skillId);
    writeInstalledSkills(next);
    return next;
  }
};
