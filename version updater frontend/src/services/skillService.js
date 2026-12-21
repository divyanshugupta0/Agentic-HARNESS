import { get, ref, update } from '@firebase/database';
import { canonicalKey, canonicalVersion, compareSemver, isValidSemver } from '../utils/semver.js';
import { getUpdaterDatabase, requireUpdaterAdmin } from './updaterAdmin.js';

export const SKILL_TOOL_CATEGORIES = [
  { id: 'workspace', label: 'Workspace & coding' },
  { id: 'web', label: 'Web research & browser' },
  { id: 'desktop', label: 'Desktop & UI' },
  { id: 'system', label: 'System information' },
  { id: 'agents', label: 'Custom tools & agents' },
  { id: 'interaction', label: 'Conversation & audio' }
];

const CATEGORY_IDS = new Set(SKILL_TOOL_CATEGORIES.map(({ id }) => id));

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

  const toolCategories = [...new Set(
    (Array.isArray(payload.toolCategories) ? payload.toolCategories : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean)
  )];
  if (toolCategories.length === 0 || toolCategories.some((item) => !CATEGORY_IDS.has(item))) {
    throw new Error('Select at least one valid tool category for this skill.');
  }

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    toolCategories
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
    const skill = normalizeSkill(payload);
    const activeSnapshot = await get(ref(database, `skills/active/${skill.id}`));
    const activeSkill = activeSnapshot.val();
    if (activeSkill && compareSemver(skill.version, activeSkill.version) <= 0) {
      throw new Error(`Publish a version newer than the active v${activeSkill.version}.`);
    }

    const manifest = {
      ...skill,
      publishedAt: Date.now(),
      publishedBy: uid
    };
    const versionKey = canonicalKey(skill.version).toLowerCase();
    await update(ref(database), {
      [`skills/active/${skill.id}`]: manifest,
      [`skills/versions/${skill.id}/${versionKey}`]: manifest
    });
    return readPublishedSkills(database);
  }
};
