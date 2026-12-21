const { BrowserWindow, screen } = require('electron');
const path = require('node:path');
const ghost = require('../tools/windowsControl/ghost');

const CURSOR_PALETTE = [
  '#1769e8', // Blue (main / default)
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#6366f1'  // Indigo
];

const CURSOR_WIDTH = 140;
const CURSOR_HEIGHT = 54;

const cursors = new Map();
let paletteIndex = 0;

function getCursorEntry(agentId = 'default', agentName = 'AI') {
  const key = String(agentId || 'default');
  if (cursors.has(key)) {
    const entry = cursors.get(key);
    if (agentName && agentName !== entry.label) {
      entry.label = String(agentName).slice(0, 16);
      if (entry.window && !entry.window.isDestroyed() && !entry.window.webContents.isLoading()) {
        entry.window.webContents
          .executeJavaScript(`window.setCursorStyle?.(${JSON.stringify(entry.label)}, ${JSON.stringify(entry.color)})`)
          .catch(() => { });
      }
    }
    return entry;
  }

  const color = key === 'default'
    ? CURSOR_PALETTE[0]
    : CURSOR_PALETTE[1 + (paletteIndex++ % (CURSOR_PALETTE.length - 1))];
  const entry = {
    id: key,
    label: String(agentName || (key === 'default' ? 'AI' : key)).slice(0, 16),
    color,
    window: null,
    moveTimer: null,
    hideTimer: null,
    moveGeneration: 0
  };
  cursors.set(key, entry);
  return entry;
}

function ensureCursorWindow(entry) {
  if (entry.window && !entry.window.isDestroyed()) return entry.window;

  const win = new BrowserWindow({
    width: CURSOR_WIDTH,
    height: CURSOR_HEIGHT,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    movable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.setIgnoreMouseEvents(true);
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.loadFile(path.join(__dirname, '../renderer/ai-cursor.html'), {
    query: { label: entry.label, color: entry.color }
  });
  win.on('closed', () => { entry.window = null; });
  entry.window = win;
  return win;
}

async function animateCursorTo(entry, x, y) {
  if (entry.hideTimer) {
    clearTimeout(entry.hideTimer);
    entry.hideTimer = null;
  }
  const overlay = ensureCursorWindow(entry);
  overlay.setAlwaysOnTop(true, 'screen-saver');
  const target = { x: Math.round(x), y: Math.round(y) };
  const generation = ++entry.moveGeneration;
  if (entry.moveTimer) {
    clearInterval(entry.moveTimer);
    entry.moveTimer = null;
  }

  if (!overlay.isVisible()) {
    overlay.setBounds({ ...target, width: CURSOR_WIDTH, height: CURSOR_HEIGHT });
  } else {
    const [startX, startY] = overlay.getPosition();
    const distance = Math.hypot(target.x - startX, target.y - startY);
    const duration = Math.min(700, Math.max(180, distance * 0.55));
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (generation !== entry.moveGeneration || overlay.isDestroyed()) {
        clearInterval(timer);
        if (entry.moveTimer === timer) entry.moveTimer = null;
        return;
      }
      const progress = Math.min(1, (Date.now() - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      overlay.setPosition(
        Math.round(startX + (target.x - startX) * eased),
        Math.round(startY + (target.y - startY) * eased)
      );
      if (progress >= 1) {
        clearInterval(timer);
        if (entry.moveTimer === timer) entry.moveTimer = null;
      }
    }, 16);
    entry.moveTimer = timer;
  }
  if (!overlay.isVisible()) overlay.showInactive();
  return true;
}

async function showAiCursorAtPoint(px, py, meta = {}) {
  const xNum = Number(px);
  const yNum = Number(py);
  if (!Number.isFinite(xNum) || !Number.isFinite(yNum)) return false;
  const dipPoint = screen.screenToDipPoint({ x: Math.round(xNum), y: Math.round(yNum) });
  const entry = getCursorEntry(meta?.agentId || 'default', meta?.agentName || 'AI');
  return animateCursorTo(entry, dipPoint.x, dipPoint.y);
}

async function showAiCursorForGhostAction(action, params, meta = {}) {
  const args = getArgs(params);
  let windowQuery = '';
  let elementQuery = '';
  let point = null;

  if (['clickElement', 'setText', 'selectElement', 'expandElement'].includes(action)) {
    windowQuery = String(args[0] || '');
    elementQuery = String(args[1] || '');
  } else {
    windowQuery = String(args[0] || '');
    if (action === 'pressKeyBackground') elementQuery = String(args[2] || '');
  }

  if (!windowQuery) return false;
  const windows = await ghost.listWindows(windowQuery);
  const targetWindow = windows.find((item) =>
    String(item.title || '').toLowerCase().includes(windowQuery.toLowerCase()) ||
    String(item.processName || '').toLowerCase().includes(windowQuery.toLowerCase())
  ) || windows[0];
  if (!targetWindow || targetWindow.width <= 0 || targetWindow.height <= 0) return false;

  if (['clickElement', 'setText', 'selectElement', 'expandElement'].includes(action) || elementQuery) {
    const elements = await ghost.inspectElements(windowQuery);
    const query = elementQuery.toLowerCase();
    const target = elements.find((item) =>
      String(item.automationId || '').toLowerCase() === query ||
      String(item.name || '').toLowerCase().includes(query)
    );
    if (target && target.width > 0 && target.height > 0) {
      point = {
        x: target.x + target.width / 2,
        y: target.y + target.height / 2
      };
    }
  } else if (action === 'clickCoordinates') {
    point = {
      x: targetWindow.x + Number(args[1] || 0),
      y: targetWindow.y + Number(args[2] || 0)
    };
  }

  if (!point) {
    point = {
      x: targetWindow.x + Math.min(targetWindow.width / 2, 320),
      y: targetWindow.y + Math.min(targetWindow.height / 2, 240)
    };
  }

  const pointIsOnTarget = await ghost.isWindowVisibleAtPoint(targetWindow.handle, point.x, point.y);
  if (!pointIsOnTarget && (!meta?.agentId || meta.agentId === 'default')) return false;

  const dipPoint = screen.screenToDipPoint({ x: Math.round(point.x), y: Math.round(point.y) });
  const targetTopLeft = screen.screenToDipPoint({ x: targetWindow.x, y: targetWindow.y });
  const targetBottomRight = screen.screenToDipPoint({
    x: targetWindow.x + targetWindow.width,
    y: targetWindow.y + targetWindow.height
  });
  const x = Math.max(targetTopLeft.x, Math.min(dipPoint.x, targetBottomRight.x - CURSOR_WIDTH));
  const y = Math.max(targetTopLeft.y, Math.min(dipPoint.y, targetBottomRight.y - CURSOR_HEIGHT));

  const entry = getCursorEntry(meta?.agentId || 'default', meta?.agentName || 'AI');
  return animateCursorTo(entry, x, y);
}

function getArgs(params) {
  return Array.isArray(params) ? params : [params];
}

function hideAiCursor(agentId = null, delayMs = 0) {
  const keys = agentId ? [String(agentId)] : Array.from(cursors.keys());
  for (const key of keys) {
    const entry = cursors.get(key);
    if (!entry) continue;
    if (entry.hideTimer) {
      clearTimeout(entry.hideTimer);
      entry.hideTimer = null;
    }
    const doHide = () => {
      entry.moveGeneration += 1;
      if (entry.moveTimer) {
        clearInterval(entry.moveTimer);
        entry.moveTimer = null;
      }
      if (entry.window && !entry.window.isDestroyed()) {
        entry.window.hide();
      }
    };
    if (delayMs > 0) {
      entry.hideTimer = setTimeout(doHide, delayMs);
    } else {
      doHide();
    }
  }
}

module.exports = { showAiCursorForGhostAction, showAiCursorAtPoint, hideAiCursor };
