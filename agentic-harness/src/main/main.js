// Electron main process entry point
const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { registerHandlers } = require('./ipcHandlers');
const { showPipWindow, hidePipWindow, isAgentRunning } = require('./pipWindow');

let mainWindow;

function createWindow() {
  // Completely remove the default application menu bar (File, Edit, View, Window, Help)
  Menu.setApplicationMenu(null);

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  const appIconPath = app.isPackaged
    ? path.join(process.resourcesPath, 'anchor.ico')
    : path.resolve(__dirname, '../../build/icon.ico');
  const windowIcon = fs.existsSync(appIconPath) ? appIconPath : undefined;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 900,
    minHeight: 650,
    backgroundColor: devServerUrl ? '#F5F7FC' : '#0a0d14',
    title: devServerUrl ? 'OpenAnchor · Version Updater' : 'OpenAnchor',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: devServerUrl ? '#F5F7FC' : '#0a0d14',
      symbolColor: devServerUrl ? '#0f172a' : '#f8fafc',
      height: 38
    },
    ...(windowIcon ? { icon: windowIcon } : {}),
    autoHideMenuBar: true, // Hide menu bar
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false
    }
  });
  mainWindow.maximize();

  // Explicitly remove menu from the window instance
  mainWindow.removeMenu();
  mainWindow.setMenuBarVisibility(false);

  // Allow F12 or Ctrl+Shift+I (Cmd+Option+I on macOS) to toggle DevTools even with menu removed
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    const isF12 = input.key === 'F12';
    const isInspectorShortcut =
      (input.control || input.meta) && input.shift && input.key.toLowerCase() === 'i';
    if (isF12 || isInspectorShortcut) {
      event.preventDefault();
      mainWindow.webContents.toggleDevTools();
    }
  });

  // Automatically grant microphone & clipboard permissions
  const ALLOWED_PERMISSIONS = new Set([
    'media',
    'audioCapture',
    'microphone',
    'clipboard-read',
    'clipboard-sanitized-write'
  ]);
  session.defaultSession.setPermissionCheckHandler((_webContents, permission) => {
    return ALLOWED_PERMISSIONS.has(permission);
  });
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(ALLOWED_PERMISSIONS.has(permission));
  });

  // Resolve frontend build path: development workspace, packaged resources, or fallback.
  const workspaceDist = path.resolve(__dirname, '../../../frontend/dist/index.html');
  const packagedDist = path.join(process.resourcesPath, 'frontend', 'dist', 'index.html');
  const fallbackRenderer = path.resolve(__dirname, '../renderer/index.html');

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else if (fs.existsSync(workspaceDist)) {
    mainWindow.loadFile(workspaceDist);
  } else if (fs.existsSync(packagedDist)) {
    mainWindow.loadFile(packagedDist);
  } else {
    mainWindow.loadFile(fallbackRenderer);
  }

  mainWindow.on('minimize', () => {
    if (isAgentRunning()) showPipWindow();
  });
  mainWindow.on('blur', () => {
    if (isAgentRunning()) showPipWindow();
  });
  mainWindow.on('focus', () => {
    hidePipWindow();
  });
  mainWindow.on('restore', () => {
    hidePipWindow();
  });
  mainWindow.on('closed', () => {
    hidePipWindow();
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    registerHandlers();
    createWindow();
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
