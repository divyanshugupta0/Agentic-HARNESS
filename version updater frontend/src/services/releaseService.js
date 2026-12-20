import { get, getDatabase, ref, update } from '@firebase/database';
import { canonicalKey, canonicalVersion, compareSemver, isValidSemver } from '../utils/semver.js';
import { authService, firebaseApp } from './firebase.js';

const DATABASE_URL = (import.meta.env.VITE_FIREBASE_DATABASE_URL || '').replace(/\/+$/, '');
const FEED = DATABASE_URL ? `${DATABASE_URL}/updater/active.json` : '';

function getDatabaseInstance() {
  if (!firebaseApp) {
    throw new Error('Firebase is not configured. Set the VITE_FIREBASE_* values and rebuild the portal.');
  }
  if (!DATABASE_URL) {
    throw new Error('Realtime Database is not configured. Set VITE_FIREBASE_DATABASE_URL in the build environment and rebuild the portal.');
  }
  return getDatabase(firebaseApp, DATABASE_URL);
}

function versionKey(version) {
  return canonicalKey(version).toLowerCase();
}

function safeReleaseKey(key) {
  if (typeof key !== 'string' || !/^v[a-z0-9_+-]+$/i.test(key)) {
    throw new Error('Invalid release key.');
  }
  return key;
}

function authError(error) {
  if (/PERMISSION_DENIED|permission denied/i.test(`${error?.code || ''} ${error?.message || ''}`)) {
    const denied = new Error(
      'Realtime Database denied access. Check database.rules.json and add your Firebase Auth UID as true under updaterAdmins in Realtime Database.'
    );
    denied.status = 403;
    return denied;
  }
  return error;
}

async function requireAdmin(database) {
  try {
    const uid = await authService.getCurrentUserId();
    const adminSnapshot = await get(ref(database, `updaterAdmins/${uid}`));
    if (adminSnapshot.val() !== true) {
      const error = new Error(
        `This Firebase account is not authorized to manage releases. Add updaterAdmins/${uid} = true in Realtime Database.`
      );
      error.status = 403;
      throw error;
    }
    return uid;
  } catch (error) {
    throw authError(error);
  }
}

function normalizeRelease(payload) {
  const version = canonicalVersion(payload.version);
  if (!isValidSemver(version)) {
    throw new Error('Version must use semantic version format, for example 1.3.0.');
  }

  const httpsUrl = (value, label) => {
    let url;
    try {
      url = new URL(String(value || ''));
    } catch {
      throw new Error(`${label} must be a valid HTTPS URL.`);
    }
    if (url.protocol !== 'https:') throw new Error(`${label} must be a valid HTTPS URL.`);
    return url.href;
  };

  const fileName = String(payload.fileName || '').trim();
  if (!fileName || fileName.length > 255 || /[\\/]/.test(fileName)) {
    throw new Error('Enter a valid installer filename.');
  }

  const sha512 = String(payload.sha512 || '').trim();
  if (sha512.length < 20 || sha512.length > 512) {
    throw new Error('A valid SHA-512 checksum is required.');
  }

  const size = payload.size == null || payload.size === '' ? null : Number(payload.size);
  if (size !== null && (!Number.isSafeInteger(size) || size <= 0)) {
    throw new Error('File size must be a positive integer number of bytes.');
  }

  return {
    version,
    downloadUrl: httpsUrl(payload.downloadUrl, 'downloadUrl'),
    latestYmlUrl: httpsUrl(payload.latestYmlUrl, 'latestYmlUrl'),
    fileName,
    sha512,
    size,
    mandatory: payload.mandatory === true || payload.mandatory === 'true',
    releaseNotes: String(payload.releaseNotes || '').slice(0, 20000)
  };
}

async function readState(database) {
  const [activeSnapshot, historySnapshot] = await Promise.all([
    get(ref(database, 'updater/active')),
    get(ref(database, 'updater/releases'))
  ]);
  return {
    activeRelease: activeSnapshot.val() || null,
    history: historySnapshot.val() || {}
  };
}

async function writeUpdates(database, values) {
  const updates = Object.fromEntries(
    Object.entries(values).map(([path, value]) => [`updater/${path}`, value])
  );
  await update(ref(database), updates);
}

export const releaseService = {
  getFeedEndpoint() {
    return FEED;
  },

  async fetchState() {
    const database = getDatabaseInstance();
    await requireAdmin(database);
    return readState(database);
  },

  async publishRelease(payload) {
    const database = getDatabaseInstance();
    const uid = await requireAdmin(database);
    const release = {
      ...normalizeRelease(payload),
      publishedAt: Date.now(),
      publishedBy: uid
    };
    const key = versionKey(release.version);
    const state = await readState(database);
    const updates = {
      active: release,
      [`releases/${key}`]: release
    };
    if (state.activeRelease) {
      const oldKey = versionKey(state.activeRelease.version);
      if (oldKey !== key) updates[`releases/${oldKey}`] = state.history[oldKey] || state.activeRelease;
    }
    await writeUpdates(database, updates);
    return readState(database);
  },

  async promoteRelease(key) {
    const database = getDatabaseInstance();
    await requireAdmin(database);
    const safeKey = safeReleaseKey(key);
    const state = await readState(database);
    const release = state.history[safeKey];
    if (!release) throw new Error('Selected release was not found in the registry.');
    const promoted = { ...release, promotedAt: Date.now() };
    await writeUpdates(database, {
      active: promoted,
      [`releases/${safeKey}`]: promoted
    });
    return readState(database);
  },

  async deleteHistoryEntry(key) {
    const database = getDatabaseInstance();
    await requireAdmin(database);
    const safeKey = safeReleaseKey(key);
    const state = await readState(database);
    if (!state.history[safeKey]) throw new Error('Release was not found.');
    const active = state.activeRelease;
    if (active && versionKey(active.version) === safeKey) {
      throw new Error('Promote another release before deleting the active release.');
    }
    await writeUpdates(database, { [`releases/${safeKey}`]: null });
    return (await readState(database)).history;
  },

  async clearHistory() {
    const database = getDatabaseInstance();
    await requireAdmin(database);
    const state = await readState(database);
    const activeKey = state.activeRelease ? versionKey(state.activeRelease.version) : null;
    const updates = Object.keys(state.history)
      .filter((key) => key !== activeKey)
      .reduce((changes, key) => {
        changes[`releases/${safeReleaseKey(key)}`] = null;
        return changes;
      }, {});
    if (Object.keys(updates).length) await writeUpdates(database, updates);
    return (await readState(database)).history;
  },

  async simulateUpdate(installedVersion, remoteVersion) {
    const database = getDatabaseInstance();
    await requireAdmin(database);
    const { activeRelease } = await readState(database);
    if (!activeRelease) return { outcome: 'no-release', updateAvailable: false, activeRelease: null };

    const release = remoteVersion
      ? { ...activeRelease, version: canonicalVersion(remoteVersion) }
      : activeRelease;
    if (!isValidSemver(release.version)) {
      throw new Error('Remote version must be valid semantic version.');
    }
    if (!isValidSemver(installedVersion)) {
      throw new Error('Installed version must be valid semantic version (MAJOR.MINOR.PATCH).');
    }

    const comparison = compareSemver(release.version, installedVersion);
    return {
      outcome: comparison > 0
        ? (release.mandatory ? 'mandatory-update' : 'update-available')
        : comparison === 0 ? 'up-to-date' : 'ahead-of-release',
      updateAvailable: comparison > 0,
      activeRelease: release
    };
  }
};
