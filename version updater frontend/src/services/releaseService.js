import { canonicalKey, canonicalVersion } from '../utils/semver.js';

const ACTIVE_RELEASE_KEY = 'agentic_harness_updater_active_release';
const HISTORY_REGISTRY_KEY = 'agentic_harness_updater_release_registry';

const DEMO_FEED_ENDPOINT = 'https://demo-feed.agentic-harness.local/appUpdates/windows/latest.json';

const SEED_RELEASES = [
  {
    version: '1.2.0',
    downloadUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/AgenticHarness-Setup-1.2.0.exe',
    latestYmlUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.2.0/latest.yml',
    fileName: 'AgenticHarness-Setup-1.2.0.exe',
    sha512: '9nQmR4kL2vP8xT1wY6zB3cF5hJ7mN0pQ2rS4tU6vW8xY0zA2bC4dE6fG8hI0jK2lM4nO6pQ8rS0tU2vW4xY6z==',
    size: 84932608,
    mandatory: false,
    releaseNotes:
      '### Agentic-HARNESS Desktop v1.2.0\n- Added multi-provider model routing with live SSE streaming\n- Hardened Electron preload IPC channel allowlist\n- Improved workspace file tree indexing & memory store caching',
    publishedAt: Date.now() - 1000 * 60 * 60 * 36,
    publishedBy: 'demo-admin'
  },
  {
    version: '1.1.0',
    downloadUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/AgenticHarness-Setup-1.1.0.exe',
    latestYmlUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.1.0/latest.yml',
    fileName: 'AgenticHarness-Setup-1.1.0.exe',
    sha512: '4kL8mN2pQ6rS0tU4vW8xY2zA6bC0dE4fG8hI2jK6lM0nO4pQ8rS2tU6vW0xY4zA8bC2dE6fG0hI4jK8lM2nO6p==',
    size: 81240064,
    mandatory: true,
    releaseNotes:
      '### Security & Runtime Patch v1.1.0\n- Mandatory sandbox boundary patch for shellTool execution\n- Fixed PiP overlay focus restoration on Windows 11',
    publishedAt: Date.now() - 1000 * 60 * 60 * 24 * 9,
    publishedBy: 'demo-admin'
  },
  {
    version: '1.0.0',
    downloadUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/AgenticHarness-Setup-1.0.0.exe',
    latestYmlUrl: 'https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.0.0/latest.yml',
    fileName: 'AgenticHarness-Setup-1.0.0.exe',
    sha512: '1aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7aB9cD1eF3gH5iJ7kL9mN1oP3qR5sT7uV9wX1yZ3aB5cD7e==',
    size: 76546048,
    mandatory: false,
    releaseNotes:
      '### Initial GA Release v1.0.0\n- Autonomous agent workspace, file editor, and local tool sandbox\n- SQLite session & desktop OAuth handoff support',
    publishedAt: Date.now() - 1000 * 60 * 60 * 24 * 21,
    publishedBy: 'demo-admin'
  }
];

function ensureSeeded() {
  try {
    const existingHistory = localStorage.getItem(HISTORY_REGISTRY_KEY);
    const existingActive = localStorage.getItem(ACTIVE_RELEASE_KEY);

    if (!existingHistory && !existingActive) {
      const registry = {};
      for (const release of SEED_RELEASES) {
        registry[canonicalKey(release.version)] = release;
      }
      localStorage.setItem(HISTORY_REGISTRY_KEY, JSON.stringify(registry));
      localStorage.setItem(ACTIVE_RELEASE_KEY, JSON.stringify(SEED_RELEASES[0]));
    }
  } catch {
    // Ignore storage errors
  }
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clean service layer backing release metadata and registry operations.
 * Uses localStorage + realistic sample data in demo mode until Firebase Realtime Database
 * configuration is connected.
 */
export const releaseService = {
  getFeedEndpoint() {
    return DEMO_FEED_ENDPOINT;
  },

  isDemoMode() {
    return true;
  },

  async fetchState() {
    ensureSeeded();
    const activeRelease = readJson(ACTIVE_RELEASE_KEY, null);
    const history = readJson(HISTORY_REGISTRY_KEY, {});
    return { activeRelease, history };
  },

  async publishRelease(payload) {
    ensureSeeded();
    const cleanVer = canonicalVersion(payload.version);
    const key = canonicalKey(cleanVer);
    const record = {
      ...payload,
      version: cleanVer,
      publishedAt: Date.now()
    };

    writeJson(ACTIVE_RELEASE_KEY, record);

    const history = readJson(HISTORY_REGISTRY_KEY, {});
    history[key] = record;
    writeJson(HISTORY_REGISTRY_KEY, history);

    return { activeRelease: record, history };
  },

  async promoteRelease(key) {
    const history = readJson(HISTORY_REGISTRY_KEY, {});
    const target = history[key];
    if (!target) {
      throw new Error('Selected release was not found in the registry.');
    }
    const promoted = {
      ...target,
      promotedAt: Date.now()
    };
    writeJson(ACTIVE_RELEASE_KEY, promoted);
    return { activeRelease: promoted, history };
  },

  async deleteHistoryEntry(key) {
    const history = readJson(HISTORY_REGISTRY_KEY, {});
    delete history[key];
    writeJson(HISTORY_REGISTRY_KEY, history);
    return history;
  },

  async clearHistory(activeRelease) {
    const nextHistory = {};
    if (activeRelease?.version) {
      nextHistory[canonicalKey(activeRelease.version)] = { ...activeRelease };
    }
    writeJson(HISTORY_REGISTRY_KEY, nextHistory);
    return nextHistory;
  }
};
