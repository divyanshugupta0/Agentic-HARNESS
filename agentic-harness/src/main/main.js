// Electron main process entry point
const { app, BrowserWindow, Menu, session, ipcMain, globalShortcut } = require('electron');
const http = require('node:http');
const path = require('path');
const fs = require('fs');
const { registerHandlers } = require('./ipcHandlers');
const { showPipWindow, hidePipWindow, closePipWindow, isAgentRunning } = require('./pipWindow');
const { closeOrbWindow } = require('./orbWindow');

let mainWindow;
let rendererServer;
let packagedRendererUrl = '';

const modelRouterPath = app.isPackaged
  ? path.join(process.resourcesPath, 'backend', 'modelRouter.js')
  : path.resolve(__dirname, '../../../backend/src/services/modelRouter.js');
const { routeModelRequest, streamModelRequest, fetchProviderModels } = require(modelRouterPath);

const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

async function startPackagedRenderer(distDir) {
  const root = path.resolve(distDir);
  const indexFile = path.join(root, 'index.html');
  if (!fs.existsSync(indexFile)) throw new Error('The packaged frontend index.html was not found.');

  rendererServer = http.createServer(async (request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400).end('Invalid URL');
      return;
    }

    if (pathname === '/health') {
      response.writeHead(200, { 'Content-Type': 'application/json' }).end('{"status":"ok"}');
      return;
    }

    if (pathname.startsWith('/api/')) {
      try {
        if (request.method !== 'POST') {
          response.writeHead(405, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: false, error: 'Method not allowed' }));
          return;
        }
        const body = await readJsonRequest(request);
        if (pathname === '/api/models') {
          const models = await fetchProviderModels({ provider: body.provider });
          response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: true, models }));
          return;
        }
        if (pathname === '/api/chat') {
          const result = await routeModelRequest(body);
          response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: true, ...result }));
          return;
        }
        if (pathname === '/api/chat/stream') {
          response.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive'
          });
          const result = await streamModelRequest({
            ...body,
            onThinking: (thinkingDelta) => response.write(`data: ${JSON.stringify({ thinkingDelta })}\n\n`),
            onChunk: (delta) => response.write(`data: ${JSON.stringify({ delta })}\n\n`)
          });
          response.write(`data: ${JSON.stringify({ done: true, model: result.model, endpoint: result.endpoint })}\n\n`);
          response.end();
          return;
        }
        if (pathname === '/api/audio/transcribe-whisper') {
          const { wavBase64, provider, model, language } = body || {};
          if (!wavBase64) {
            response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: false, error: 'Missing WAV audio data' }));
            return;
          }
          const pType = String(provider?.type || '').toLowerCase();
          const apiKey = String(provider?.apiKey || '').trim();
          const defaultBase =
            pType === 'groq'
              ? 'https://api.groq.com/openai/v1'
              : pType === 'openai'
                ? 'https://api.openai.com/v1'
                : '';
          const baseURL = String(provider?.baseURL || defaultBase).replace(/\/$/, '');

          if (pType === 'gemini') {
            const result = await routeModelRequest({
              provider,
              model: model || 'gemini-2.5-flash',
              messages: [
                {
                  role: 'user',
                  content:
                    `Transcribe the attached audio verbatim. The speaker may use ${language && language !== 'auto' ? language : 'English, Hindi, or mixed Hindi-English (Hinglish)'}. Preserve the original language and script as spoken; do not translate, summarize, or add words. Keep names, numbers, and short command phrases faithful to the audio. If a word is unclear, omit only that word instead of guessing. Return only the transcript, with no labels or commentary. If there is no intelligible speech, return an empty response.`
                }
              ],
              audio: { mimeType: 'audio/wav', data: wavBase64 }
            });
            response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({
              success: true,
              text: String(result?.content || '').trim(),
              engine: 'gemini-stt'
            }));
            return;
          }

          if (!apiKey || !baseURL) {
            response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({
              success: false,
              error: 'Provider baseURL and apiKey are required for Whisper STT'
            }));
            return;
          }

          const wavBytes = Buffer.from(wavBase64, 'base64');
          const form = new FormData();
          form.append('file', new Blob([wavBytes], { type: 'audio/wav' }), 'speech.wav');
          form.append('model', baseURL.includes('groq.com') ? 'whisper-large-v3-turbo' : 'whisper-1');
          if (language && language !== 'auto') {
            form.append('language', String(language));
          }
          form.append('temperature', '0');
          form.append('response_format', 'json');

          const upstreamRes = await fetch(`${baseURL}/audio/transcriptions`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${apiKey}` },
            body: form,
            signal: AbortSignal.timeout(15000)
          });
          const payload = await upstreamRes.json().catch(() => ({}));
          if (!upstreamRes.ok) {
            response.writeHead(upstreamRes.status, { 'Content-Type': 'application/json' }).end(JSON.stringify({
              success: false,
              error: payload?.error?.message || `Whisper STT failed (HTTP ${upstreamRes.status})`
            }));
            return;
          }
          response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({
            success: true,
            text: String(payload?.text || '').trim(),
            engine: baseURL.includes('groq.com') ? 'groq-whisper-v3-turbo' : 'openai-whisper'
          }));
          return;
        }
        response.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: false, error: 'API endpoint not found' }));
      } catch (error) {
        const payload = { success: false, error: error?.message || 'Model request failed' };
        if (response.headersSent) {
          response.write(`data: ${JSON.stringify({ error: payload.error })}\n\n`);
          response.end();
        } else {
          response.writeHead(Number.isInteger(error?.status) ? error.status : 500, { 'Content-Type': 'application/json' });
          response.end(JSON.stringify(payload));
        }
      }
      return;
    }

    const requestedPath = path.resolve(root, `.${pathname}`);
    const isInsideRoot = requestedPath === root || requestedPath.startsWith(`${root}${path.sep}`);
    if (!isInsideRoot) {
      response.writeHead(403).end('Forbidden');
      return;
    }

    const filePath = fs.existsSync(requestedPath) && fs.statSync(requestedPath).isFile()
      ? requestedPath
      : indexFile;
    response.setHeader('Content-Type', CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', filePath === indexFile ? 'no-cache' : 'public, max-age=31536000, immutable');
    fs.createReadStream(filePath).on('error', () => {
      if (!response.headersSent) response.writeHead(500);
      response.end('Unable to load the app.');
    }).pipe(response);
  });

  const portFile = path.join(app.getPath('userData'), 'renderer-port.json');
  let savedPort = null;
  try {
    const parsedPort = JSON.parse(fs.readFileSync(portFile, 'utf8'))?.port;
    if (Number.isInteger(parsedPort) && parsedPort >= 1024 && parsedPort <= 65535) {
      savedPort = parsedPort;
    }
  } catch (_) { }

  const listenOn = (port) => new Promise((resolve, reject) => {
    const onError = (error) => {
      rendererServer.removeListener('listening', onListening);
      reject(error);
    };
    const onListening = () => {
      rendererServer.removeListener('error', onError);
      resolve();
    };
    rendererServer.once('error', onError);
    rendererServer.once('listening', onListening);
    rendererServer.listen(port, 'localhost');
  });

  if (savedPort !== null) {
    try {
      await listenOn(savedPort);
    } catch (error) {
      if (error.code !== 'EADDRINUSE') throw error;
    }
  }
  if (!rendererServer.listening) {
    await listenOn(0);
    try {
      fs.mkdirSync(path.dirname(portFile), { recursive: true });
      fs.writeFileSync(portFile, JSON.stringify({ port: rendererServer.address().port }), 'utf8');
    } catch (error) {
      console.warn('Unable to persist the renderer port:', error.message);
    }
  }
  const address = rendererServer.address();
  packagedRendererUrl = `http://localhost:${address.port}`;
  return packagedRendererUrl;
}

function readJsonRequest(request, maxBytes = 32 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let bytes = 0;
    request.setEncoding('utf8');
    request.on('data', (chunk) => {
      bytes += Buffer.byteLength(chunk);
      if (bytes > maxBytes) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
        request.destroy();
        return;
      }
      raw += chunk;
    });
    request.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON request body.'), { status: 400 }));
      }
    });
    request.on('error', reject);
  });
}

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
  mainWindow.once('ready-to-show', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
  });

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

  // Allow OAuth / Firebase sign-in popups to open cleanly in Electron
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (['http:', 'https:'].includes(parsed.protocol)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 520,
            height: 680,
            parent: mainWindow,
            autoHideMenuBar: true,
            webPreferences: {
              contextIsolation: true,
              nodeIntegration: false
            }
          }
        };
      }
    } catch (_) { }
    return { action: 'deny' };
  });

  // Resolve frontend build path: development workspace, packaged resources, or fallback.
  const workspaceDist = path.resolve(__dirname, '../../../frontend/dist/index.html');
  const packagedDist = path.join(process.resourcesPath, 'frontend', 'dist', 'index.html');
  const fallbackRenderer = path.resolve(__dirname, '../renderer/index.html');

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else if (app.isPackaged && fs.existsSync(packagedDist)) {
    startPackagedRenderer(path.dirname(packagedDist))
      .then((rendererUrl) => mainWindow && !mainWindow.isDestroyed() && mainWindow.loadURL(rendererUrl))
      .catch((error) => console.error('Unable to start the packaged renderer:', error));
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
    mainWindow = null;
    closePipWindow();
    closeOrbWindow();
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      createWindow();
    }
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    ipcMain.on('app:get-api-base-url', (event) => {
      event.returnValue = packagedRendererUrl
        || process.env.AUTH_API_URL
        || process.env.VITE_AUTH_API_URL
        || '';
    });
    registerHandlers();
    createWindow();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
    }
    const wakeHandler = () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('orb:wake');
      }
    };
    try {
      if (!globalShortcut.register('Alt+Space', wakeHandler)) {
        globalShortcut.register('CommandOrControl+Shift+O', wakeHandler);
      }
    } catch (_) { }
  });
}

app.on('will-quit', () => {
  try { globalShortcut.unregisterAll(); } catch (_) { }
});

app.on('before-quit', () => {
  if (rendererServer) rendererServer.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
