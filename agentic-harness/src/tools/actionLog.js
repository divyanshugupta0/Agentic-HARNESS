const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const LOG_DIR = path.join(os.homedir(), '.openanchor');
const ACTION_LOG_PATH = path.join(LOG_DIR, 'action-log.jsonl');
const MAX_MEMORY_LOG = 200;
const recentActionBuffer = [];

function logAction({ tool, action, params, status = 'ok', durationMs = 0, error = null }) {
  const entry = {
    timestamp: new Date().toISOString(),
    tool,
    action,
    params,
    status,
    durationMs,
    ...(error ? { error: String(error) } : {})
  };

  recentActionBuffer.push(entry);
  if (recentActionBuffer.length > MAX_MEMORY_LOG) {
    recentActionBuffer.shift();
  }

  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    fs.appendFileSync(ACTION_LOG_PATH, JSON.stringify(entry) + '\n', 'utf8');
  } catch (_) {
    // Non-fatal if disk log cannot be written
  }
  return entry;
}

function getRecentActions(limit = 50) {
  const n = Math.max(1, Math.min(200, Number(limit) || 50));
  return recentActionBuffer.slice(-n).reverse();
}

module.exports = {
  logAction,
  getRecentActions,
  ACTION_LOG_PATH
};

