const { BrowserWindow, screen } = require('electron');
const path = require('path');

let pipWindow = null;
let isCompactMode = false;
let lastState = {
  running: false,
  model: '',
  phase: 'idle',
  statusText: '',
  previewText: '',
  steps: [],
  tokens: 0,
  hasQuestion: false,
  questionPrompt: '',
  audioModeActive: false
};

function createPipWindow() {
  if (pipWindow && !pipWindow.isDestroyed()) {
    return pipWindow;
  }

  const { width, height, x, y } = screen.getPrimaryDisplay().workArea;
  const pipWidth = 400;
  const pipHeight = 288;

  pipWindow = new BrowserWindow({
    width: pipWidth,
    height: pipHeight,
    minWidth: 320,
    minHeight: 112,
    x: x + width - pipWidth - 18,
    y: y + height - pipHeight - 18,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    show: false,
    backgroundColor: '#070b14',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Exclude PiP window from Windows screen capture (seeScreen / captureScreen)
  try {
    pipWindow.setContentProtection(true);
  } catch (_) { }

  pipWindow.loadFile(path.join(__dirname, '../renderer/pip.html'));
  pipWindow.webContents.once('did-finish-load', () => {
    if (pipWindow && !pipWindow.isDestroyed()) {
      pipWindow.webContents.send('pip:state', lastState);
    }
  });

  pipWindow.on('closed', () => {
    pipWindow = null;
  });

  return pipWindow;
}

function showPipWindow() {
  if (lastState.audioModeActive) return;
  const win = createPipWindow();
  if (!win.isVisible()) {
    win.showInactive();
  }
  if (!win.webContents.isLoading()) {
    win.webContents.send('pip:state', lastState);
  }
}

function hidePipWindow() {
  if (pipWindow && !pipWindow.isDestroyed() && pipWindow.isVisible()) {
    pipWindow.hide();
  }
}

function updatePipState(state) {
  lastState = { ...lastState, ...state };
  if (lastState.audioModeActive) {
    hidePipWindow();
  }
  if (pipWindow && !pipWindow.isDestroyed() && !pipWindow.webContents.isLoading()) {
    pipWindow.webContents.send('pip:state', lastState);
  }
}

function isAgentRunning() {
  return Boolean(lastState.running) && !lastState.audioModeActive;
}

function togglePipCompact() {
  if (!pipWindow || pipWindow.isDestroyed()) return false;
  isCompactMode = !isCompactMode;
  const bounds = pipWindow.getBounds();
  const { width, height, x, y } = screen.getPrimaryDisplay().workArea;
  const nextW = isCompactMode ? 380 : 400;
  const nextH = isCompactMode ? 124 : 276;
  const nextX = Math.min(bounds.x, x + width - nextW - 12);
  const nextY = Math.max(y + 12, Math.min(bounds.y + (bounds.height - nextH), y + height - nextH - 12));
  pipWindow.setBounds({ x: nextX, y: nextY, width: nextW, height: nextH });
  return isCompactMode;
}

function setPipOpacity(opacity) {
  if (!pipWindow || pipWindow.isDestroyed()) return;
  const clamped = Math.max(0.55, Math.min(1, Number(opacity) || 1));
  pipWindow.setOpacity(clamped);
}

function closePipWindow() {
  if (pipWindow && !pipWindow.isDestroyed()) {
    pipWindow.close();
  }
  pipWindow = null;
}

module.exports = {
  showPipWindow,
  hidePipWindow,
  closePipWindow,
  updatePipState,
  isAgentRunning,
  togglePipCompact,
  setPipOpacity
};

