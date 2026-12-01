
const crypto = require('node:crypto');

function releaseKey(version) {
  return `v${String(version).replace(/^v/i, '').trim()}`.toLowerCase();
}

function validVersion(value) {
  return typeof value === 'string'
    && /^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(value.trim());
}

function cleanRelease(payload, userId) {
  const version = String(payload.version || '').trim().replace(/^v/i, '');
  if (!validVersion(version)) {
    const error = new Error('Version must use semantic version format, for example 1.3.0.');
    error.status = 400; throw error;
  }
  for (const field of ['downloadUrl', 'latestYmlUrl']) {
    let url;
    try { url = new URL(String(payload[field] || '')); } catch {}
    if (!url || url.protocol !== 'https:') {
      const error = new Error(`${field} must be a valid HTTPS URL.`);
      error.status = 400; throw error;
    }
  }
  const sha512 = String(payload.sha512 || '').trim();
  if (!sha512 || sha512.length > 512) {
    const error = new Error('A valid SHA-512 checksum is required.');
    error.status = 400; throw error;
  }
  const size = payload.size === '' || payload.size == null ? null : Number(payload.size);
  if (size !== null && (!Number.isSafeInteger(size) || size <= 0)) {
    const error = new Error('File size must be a positive integer number of bytes.');
    error.status = 400; throw error;
  }
  const fileName = String(payload.fileName || '').trim();
  if (!fileName || fileName.length > 255 || /[\\/]/.test(fileName)) {
    const error = new Error('Enter a valid installer filename.');
    error.status = 400; throw error;
  }
  return {
    version,
    downloadUrl: String(payload.downloadUrl).trim(),
    latestYmlUrl: String(payload.latestYmlUrl).trim(),
    fileName,
    sha512,
    size,
    mandatory: payload.mandatory === true || payload.mandatory === 'true',
    releaseNotes: String(payload.releaseNotes || '').slice(0, 20000),
    publishedBy: userId || 'unknown'
  };
}

function createUpdaterService(database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS updater_releases (
      version_key TEXT PRIMARY KEY,
      version TEXT NOT NULL,
      release_json TEXT NOT NULL,
      published_at INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS updater_releases_published_idx
      ON updater_releases(published_at DESC);
  `);

  const getRows = () => database.prepare(
    'SELECT version_key, release_json, is_active FROM updater_releases ORDER BY published_at DESC'
  ).all();

  function state() {
    const rows = getRows();
    let activeRelease = null;
    const history = {};
    for (const row of rows) {
      const release = JSON.parse(row.release_json);
      history[row.version_key] = release;
      if (row.is_active) activeRelease = release;
    }
    return { activeRelease, history };
  }

  return {
    state,
    publish(payload, userId) {
      const release = cleanRelease(payload, userId);
      const key = releaseKey(release.version);
      const publishedAt = Date.now();
      const record = { ...release, publishedAt };
      database.transaction(() => {
        database.prepare('UPDATE updater_releases SET is_active = 0').run();
        database.prepare(`
          INSERT INTO updater_releases (version_key, version, release_json, published_at, is_active)
          VALUES (?, ?, ?, ?, 1)
          ON CONFLICT(version_key) DO UPDATE SET
            version = excluded.version,
            release_json = excluded.release_json,
            published_at = excluded.published_at,
            is_active = 1
        `).run(key, release.version, JSON.stringify(record), publishedAt);
      })();
      return this.state();
    },
    promote(key) {
      const row = database.prepare('SELECT release_json FROM updater_releases WHERE version_key = ?').get(key);
      if (!row) {
        const error = new Error('Selected release was not found in the registry.');
        error.status = 404; throw error;
      }
      const release = { ...JSON.parse(row.release_json), promotedAt: Date.now() };
      database.transaction(() => {
        database.prepare('UPDATE updater_releases SET is_active = 0').run();
        database.prepare(`
          UPDATE updater_releases SET is_active = 1, release_json = ? WHERE version_key = ?
        `).run(JSON.stringify(release), key);
      })();
      return this.state();
    },
    remove(key) {
      const row = database.prepare('SELECT is_active FROM updater_releases WHERE version_key = ?').get(key);
      if (!row) {
        const error = new Error('Release was not found.');
        error.status = 404; throw error;
      }
      if (row.is_active) {
        const error = new Error('Promote another release before deleting the active release.');
        error.status = 409; throw error;
      }
      database.prepare('DELETE FROM updater_releases WHERE version_key = ?').run(key);
      return this.state();
    },
    clearHistory() {
      database.prepare('DELETE FROM updater_releases WHERE is_active = 0').run();
      return this.state();
    },
    simulate(installedVersion, remoteVersion) {
      let activeRelease = state().activeRelease;
      if (!activeRelease) return { outcome: 'no-release', updateAvailable: false, activeRelease: null };
      if (remoteVersion) {
        if (!validVersion(remoteVersion)) {
          const error = new Error('Remote version must be valid semantic version.');
          error.status = 400; throw error;
        }
        activeRelease = { ...activeRelease, version: String(remoteVersion).replace(/^v/i, '') };
      }
      if (!validVersion(installedVersion)) {
        const error = new Error('Installed version must be valid semantic version (MAJOR.MINOR.PATCH).');
        error.status = 400; throw error;
      }
      const parse = (v) => {
        const clean = String(v).replace(/^v/i, '').split('+')[0];
        const [core, pre = ''] = clean.split('-', 2);
        return { core: core.split('.').map(Number), pre: pre ? pre.split('.') : [] };
      };
      const compare = (left, right) => {
        const a = parse(left), b = parse(right);
        for (let i = 0; i < 3; i++) {
          if (a.core[i] !== b.core[i]) return a.core[i] > b.core[i] ? 1 : -1;
        }
        if (!a.pre.length && !b.pre.length) return 0;
        if (!a.pre.length) return 1;
        if (!b.pre.length) return -1;
        for (let i = 0; i < Math.max(a.pre.length, b.pre.length); i++) {
          if (a.pre[i] === undefined) return -1;
          if (b.pre[i] === undefined) return 1;
          const an = /^\d+$/.test(a.pre[i]), bn = /^\d+$/.test(b.pre[i]);
          if (an && bn && Number(a.pre[i]) !== Number(b.pre[i])) return Number(a.pre[i]) > Number(b.pre[i]) ? 1 : -1;
          if (an !== bn) return an ? -1 : 1;
          if (a.pre[i] !== b.pre[i]) return a.pre[i] > b.pre[i] ? 1 : -1;
        }
        return 0;
      };
      const comparison = compare(activeRelease.version, installedVersion);
      return {
        outcome: comparison > 0 ? (activeRelease.mandatory ? 'mandatory-update' : 'update-available')
          : comparison === 0 ? 'up-to-date' : 'ahead-of-release',
        updateAvailable: comparison > 0,
        activeRelease
      };
    },
    generateHash(buffer) {
      const digest = crypto.createHash('sha512').update(buffer).digest();
      return { sha512: digest.toString('base64'), sha512Hex: digest.toString('hex'), size: buffer.length };
    }
  };
}

module.exports = { createUpdaterService, releaseKey };
