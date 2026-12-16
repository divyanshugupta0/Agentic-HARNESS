const { BrowserWindow, screen } = require('electron');
const path = require('node:path');
const ghost = require('../tools/windowsControl/ghost');

let cursorWindow = null;
let moveTimer = null;
let moveGeneration = 0;

function ensureCursorWindow() {
  if (cursorWindow && !cursorWindow.isDestroyed()) return cursorWindow;

  cursorWindow = new BrowserWindow({
    width: 46,
    height: 54,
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
  cursorWindow.setIgnoreMouseEvents(true, { forward: true });
  cursorWindow.setAlwaysOnTop(true, 'floating');
  cursorWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  cursorWindow.loadFile(path.join(__dirname, '../renderer/ai-cursor.html'));
  cursorWindow.on('closed', () => { cursorWindow = null; });
  return cursorWindow;
}

function getArgs(params) {
  return Array.isArray(params) ? params : [params];
}

async function showAiCursorForGhostAction(action, params) {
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
  if (!pointIsOnTarget) return false;

  const dipPoint = screen.screenToDipPoint({ x: Math.round(point.x), y: Math.round(point.y) });
  const targetTopLeft = screen.screenToDipPoint({ x: targetWindow.x, y: targetWindow.y });
  const targetBottomRight = screen.screenToDipPoint({
    x: targetWindow.x + targetWindow.width,
    y: targetWindow.y + targetWindow.height
  });
  const x = Math.max(targetTopLeft.x, Math.min(dipPoint.x, targetBottomRight.x - 46));
  const y = Math.max(targetTopLeft.y, Math.min(dipPoint.y, targetBottomRight.y - 54));
  const overlay = ensureCursorWindow();
  const target = { x: Math.round(x), y: Math.round(y) };
  const generation = ++moveGeneration;
  if (moveTimer) {
    clearInterval(moveTimer);
    moveTimer = null;
  }

  if (!overlay.isVisible()) {
    overlay.setBounds({ ...target, width: 46, height: 54 });
  } else {
    const [startX, startY] = overlay.getPosition();
    const distance = Math.hypot(target.x - startX, target.y - startY);
    const duration = Math.min(700, Math.max(180, distance * 0.55));
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (generation !== moveGeneration || overlay.isDestroyed()) {
        clearInterval(timer);
        if (moveTimer === timer) moveTimer = null;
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
        if (moveTimer === timer) moveTimer = null;
      }
    }, 16);
    moveTimer = timer;
  }
  if (!overlay.isVisible()) overlay.showInactive();
  return true;
}

function hideAiCursor() {
  moveGeneration += 1;
  if (moveTimer) {
    clearInterval(moveTimer);
    moveTimer = null;
  }
  if (cursorWindow && !cursorWindow.isDestroyed()) cursorWindow.hide();
}

module.exports = { showAiCursorForGhostAction, hideAiCursor };
