const { BrowserWindow, screen } = require('electron');
const path = require('path');

let orbWindow = null;
let orbAnchorBounds = null;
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
}

function hideOrbWindow() {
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
  if (!orbWindow || orbWindow.isDestroyed()) return;
  const [x, y] = orbWindow.getPosition();
  const nextX = Math.round(x + Number(dx || 0));
  const nextY = Math.round(y + Number(dy || 0));
  orbWindow.setPosition(nextX, nextY);
  if (orbAnchorBounds) {
    orbAnchorBounds = { ...orbAnchorBounds, x: nextX, y: nextY };
  }
}

function closeOrbWindow() {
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
  updateOrbState
};

