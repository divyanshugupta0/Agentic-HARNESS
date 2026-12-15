// Electron main process entry point
const { app, BrowserWindow, Menu, session, ipcMain } = require('electron');
const http = require('node:http');
const path = require('path');
const fs = require('fs');
const { registerHandlers } = require('./ipcHandlers');
const { showPipWindow, hidePipWindow, isAgentRunning } = require('./pipWindow');
const { transcribeWavBase64 } = require('../tools/localStt');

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
        if (pathname === '/api/audio/transcribe-local') {
          const result = await transcribeWavBase64(body?.wavBase64);
          response.writeHead(result?.success ? 200 : 400, { 'Content-Type': 'application/json' }).end(JSON.stringify(result));
          return;
        }
        if (pathname === '/api/audio/transcribe-whisper') {
          const { wavBase64, provider, model } = body || {};
          if (!wavBase64) {
            response.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ success: false, error: 'Missing WAV audio data' }));
            return;
          }
          const pType = String(provider?.type || '').toLowerCase();
          const apiKey = String(provider?.apiKey || '').trim();
          const baseURL = String(provider?.baseURL || '').replace(/\/$/, '');

          if (pType === 'gemini') {
            const result = await routeModelRequest({
              provider,
              model: model || 'gemini-2.5-flash',
              messages: [
                {
                  role: 'user',
                  content:
                    'Transcribe the exact spoken words in this audio verbatim as plain text. The speaker may speak English, Hindi, or mixed Hindi-English (Hinglish). Output ONLY the transcript words in the exact language spoken, with no quotes or commentary. If there is no speech or only background noise, output nothing.'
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
          form.append('prompt', 'Transcribe accurately in English, Hindi, or mixed Hindi-English (Hinglish) as spoken.');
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

  await new Promise((resolve, reject) => {
    rendererServer.once('error', reject);
    rendererServer.listen(0, 'localhost', resolve);
  });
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
    ipcMain.on('app:get-api-base-url', (event) => {
      event.returnValue = packagedRendererUrl
        || process.env.AUTH_API_URL
        || process.env.VITE_AUTH_API_URL
        || '';
    });
    registerHandlers();
    createWindow();
  });
}

app.on('before-quit', () => {
  if (rendererServer) rendererServer.close();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
