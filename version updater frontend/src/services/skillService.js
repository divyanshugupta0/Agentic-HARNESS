import { get, ref, update } from '@firebase/database';
import { canonicalKey, canonicalVersion, compareSemver, isValidSemver } from '../utils/semver.js';
import { getUpdaterDatabase, requireUpdaterAdmin } from './updaterAdmin.js';

export const SKILL_TOOL_CATEGORIES = [
  {
    id: 'workspace',
    label: 'Workspace & coding',
    tools: [
      { id: 'fsTool', label: 'File system' },
      { id: 'shellTool', label: 'Shell & processes' },
      { id: 'gitTool', label: 'Git' },
      { id: 'projectTool', label: 'Project workspace' }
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
    id: 'agents',
    label: 'Custom tools & agents',
    tools: [
      { id: 'customToolManager', label: 'Custom tool manager' },
      { id: 'subAgent', label: 'Sub-agent orchestration' }
    ]
  },
  {
    id: 'interaction',
    label: 'Conversation & audio',
    tools: [
      { id: 'questionTool', label: 'Interactive questions' },
      { id: 'chatTool', label: 'Chat controls' },
      { id: 'liveAudio', label: 'Live audio' }
    ]
  }
];

const CATEGORY_IDS = new Set(SKILL_TOOL_CATEGORIES.map(({ id }) => id));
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

  const tools = [...new Set(
    (Array.isArray(payload.tools) ? payload.tools : [])
      .map((item) => String(item || '').trim())
      .filter(Boolean)
  )];
  if (tools.length === 0 || tools.some((toolId) => !TOOL_CATEGORY_BY_ID.has(toolId))) {
    throw new Error('Select at least one supported app tool for this skill.');
  }
  const toolCategories = SKILL_TOOL_CATEGORIES
    .filter(({ id, tools: categoryTools }) => categoryTools.some((tool) => tools.includes(tool.id)))
    .map(({ id }) => id);

  return {
    id,
    name,
    version,
    category,
    description,
    instructions,
    tools: tools.sort(),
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
