const { BrowserWindow, screen } = require('electron');
const path = require('path');

let orbWindow = null;
let orbAnchorBounds = null;
let cursorFollowTimer = null;
let cursorRestoreTimer = null;
let cursorFollowActive = false;
let lastOrbState = {
  phase: 'idle',
  statusText: 'IDLE'
};

function createOrbWindow() {
  if (orbWindow && !orbWindow.isDestroyed()) {
    return orbWindow;
  }

  const { width, height, x, y } = screen.getPrimaryDisplay().workArea;
  const orbSize = 132;
  orbAnchorBounds = {
    x: x + width - orbSize - 24,
    y: y + height - orbSize - 40,
    width: orbSize,
    height: orbSize + 20
  };

  orbWindow = new BrowserWindow({
    ...orbAnchorBounds,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  try {
    orbWindow.setContentProtection(true);
  } catch (_) {}

  orbWindow.loadFile(path.join(__dirname, '../renderer/orb.html'));
  orbWindow.webContents.once('did-finish-load', () => {
    if (orbWindow && !orbWindow.isDestroyed()) {
      orbWindow.webContents.send('orb:state', lastOrbState);
    }
  });

  orbWindow.on('closed', () => {
    orbWindow = null;
  });

  return orbWindow;
}

function showOrbWindow() {
  const win = createOrbWindow();
  if (!win.isVisible()) {
    win.showInactive();
  }
  if (!win.webContents.isLoading()) {
    win.webContents.send('orb:state', lastOrbState);
  }
  // The floating orb is also the visible cursor. Keep it attached to the real
  // pointer for the whole time it is shown, not just during one tool call.
  followSystemCursorWithOrb(true);
}

function hideOrbWindow() {
  stopOrbCursorFollow();
  if (orbWindow && !orbWindow.isDestroyed() && orbWindow.isVisible()) {
    orbWindow.hide();
  }
}

function toggleOrbWindow() {
  if (orbWindow && !orbWindow.isDestroyed() && orbWindow.isVisible()) {
    hideOrbWindow();
    return false;
  }
  showOrbWindow();
  return true;
}

function updateOrbState(nextState = {}) {
  lastOrbState = { ...lastOrbState, ...nextState };
  if (orbWindow && !orbWindow.isDestroyed() && !orbWindow.webContents.isLoading()) {
    orbWindow.webContents.send('orb:state', lastOrbState);
  }
}

function moveOrbWindow(dx = 0, dy = 0) {
  if (!orbWindow || orbWindow.isDestroyed() || cursorFollowActive) return;
  const [x, y] = orbWindow.getPosition();
  const nextX = Math.round(x + Number(dx || 0));
  const nextY = Math.round(y + Number(dy || 0));
  orbWindow.setPosition(nextX, nextY);
  if (orbAnchorBounds) {
    orbAnchorBounds = { ...orbAnchorBounds, x: nextX, y: nextY };
  }
}

function stopOrbCursorFollow() {
  if (cursorRestoreTimer) {
    clearTimeout(cursorRestoreTimer);
    cursorRestoreTimer = null;
  }
  if (cursorFollowTimer) {
    clearInterval(cursorFollowTimer);
    cursorFollowTimer = null;
  }
  if (!cursorFollowActive) return;
  cursorFollowActive = false;
  if (!orbWindow || orbWindow.isDestroyed()) return;
  if (orbAnchorBounds) orbWindow.setBounds(orbAnchorBounds);
  orbWindow.setIgnoreMouseEvents(false);
  if (!orbWindow.webContents.isLoading()) orbWindow.webContents.send('orb:cursor-mode', false);
}

function followSystemCursorWithOrb(enabled) {
  if (!orbWindow || orbWindow.isDestroyed() || !orbWindow.isVisible()) return false;
  if (!enabled) {
    if (cursorRestoreTimer) clearTimeout(cursorRestoreTimer);
    cursorRestoreTimer = null;
    return true;
  }

  if (cursorRestoreTimer) {
    clearTimeout(cursorRestoreTimer);
    cursorRestoreTimer = null;
  }
  if (cursorFollowActive) return true;

  cursorFollowActive = true;
  orbWindow.setIgnoreMouseEvents(true, { forward: true });
  orbWindow.setBounds({ ...orbWindow.getBounds(), width: 56, height: 56 });
  if (!orbWindow.webContents.isLoading()) orbWindow.webContents.send('orb:cursor-mode', true);
  const positionAtCursor = () => {
    if (!cursorFollowActive || !orbWindow || orbWindow.isDestroyed() || !orbWindow.isVisible()) return;
    const point = screen.getCursorScreenPoint();
    // The pointer tip in the compact orb graphic is about (23, 20) DIP from
    // its top-left. Align that tip to the real Windows cursor position.
    orbWindow.setPosition(Math.round(point.x - 23), Math.round(point.y - 20));
  };
  positionAtCursor();
  cursorFollowTimer = setInterval(positionAtCursor, 16);
  return true;
}

function closeOrbWindow() {
  stopOrbCursorFollow();
  if (orbWindow && !orbWindow.isDestroyed()) {
    orbWindow.close();
  }
  orbWindow = null;
}

module.exports = {
  createOrbWindow,
  showOrbWindow,
  hideOrbWindow,
  closeOrbWindow,
  moveOrbWindow,
  toggleOrbWindow,
  updateOrbState,
  followSystemCursorWithOrb
};

