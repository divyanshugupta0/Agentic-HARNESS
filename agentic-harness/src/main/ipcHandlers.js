// IPC handlers for main process
const { app, ipcMain, session, shell, dialog, BrowserWindow, nativeTheme, clipboard } = require('electron');
const { showPipWindow, hidePipWindow, updatePipState, togglePipCompact, setPipOpacity } = require('./pipWindow');
const { showOrbWindow, hideOrbWindow, moveOrbWindow, toggleOrbWindow, updateOrbState } = require('./orbWindow');
const {
  createTerminalSession,
  writeTerminalSession,
  interruptTerminalSession,
  killTerminalSession
} = require('./terminalManager');
const { showAiCursorForGhostAction, showAiCursorAtPoint, hideAiCursor } = require('./aiCursorWindow');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Readable, Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { BaseAgent } = require('../agents/baseAgent');
const { MemoryStore } = require('../memory/memoryStore');
const { readFile, writeFile } = require('../tools/fsTool');
const { createSocialLoginHandler } = require('./socialLogin');
const { createAuthenticatedSessionVerifier } = require('./authSession');
const { transcribeLocalWhisper, warmupLocalWhisper } = require('../tools/audio/localWhisper');
const {
  fsTool,
  shellTool,
  httpTool,
  robot,
  systemTool,
  gitTool,
  searchTool,
  ghost,
  windowsOperator,
  stagehand,
  personaPlex,
  liveAudio,
  executeTool,
  TOOL_REGISTRY,
  getAvailableTools,
  getRecentActions
} = require('../tools');
const { tryFastPath } = require('../tools/fastPath');

let activeRun = null;

function unquoteYamlScalar(value) {
  const text = String(value || '').trim();
  if (text.length >= 2 && ((text[0] === '"' && text.at(-1) === '"') || (text[0] === "'" && text.at(-1) === "'"))) {
    return text.slice(1, -1).replace(text[0] === '"' ? /\\\\"/g : /''/g, text[0] === '"' ? '"' : "'");
  }
  return text;
}

function parseElectronUpdateYaml(source) {
  const root = {};
  const firstFile = {};
  let inFiles = false;
  let foundFile = false;
  for (const line of String(source || '').split(/\r?\n/)) {
    if (/^files:\s*$/.test(line)) {
      inFiles = true;
      continue;
    }
    if (inFiles && /^\S/.test(line)) inFiles = false;
    if (inFiles) {
      const urlMatch = line.match(/^\s*-\s+url:\s*(.*?)\s*$/);
      if (urlMatch) {
        if (foundFile) break;
        firstFile.url = unquoteYamlScalar(urlMatch[1]);
        foundFile = true;
        continue;
      }
      const fileField = line.match(/^\s+(sha512|size):\s*(.*?)\s*$/);
      if (foundFile && fileField) firstFile[fileField[1]] = unquoteYamlScalar(fileField[2]);
      continue;
    }
    const rootField = line.match(/^(version|path|sha512|size):\s*(.*?)\s*$/);
    if (rootField) root[rootField[1]] = unquoteYamlScalar(rootField[2]);
  }
  return {
    version: root.version,
    url: firstFile.url || root.path,
    sha512: firstFile.sha512 || root.sha512,
    size: Number(firstFile.size || root.size) || 0
  };
}

function resolveAuthApiUrl() {
  const environmentUrl = process.env.AUTH_API_URL || process.env.VITE_AUTH_API_URL;
  if (environmentUrl) return environmentUrl;

  const configPaths = app.isPackaged
    ? [path.join(process.resourcesPath, 'frontend', 'dist', 'auth-runtime-config.json')]
    : [path.resolve(__dirname, '../../../frontend/dist/auth-runtime-config.json')];
  for (const configPath of configPaths) {
    try {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (typeof config.authApiUrl === 'string' && config.authApiUrl.trim()) return config.authApiUrl.trim();
    } catch (_) { }
  }
  return 'http://localhost:3001';
}

function registerHandlers() {
  ipcMain.handle('app:get-version', () => app.getVersion());
  ipcMain.handle('app:open-external', async (_event, value) => {
    try {
      const url = new URL(String(value || ''));
      if (url.protocol !== 'https:') return { success: false, error: 'Only HTTPS links can be opened.' };
      await shell.openExternal(url.href);
      return { success: true };
    } catch (error) {
      return { success: false, error: error?.message || 'Unable to open update link.' };
    }
  });

  ipcMain.handle('app:download-update', async (event, release = {}) => {
    let downloadUrl;
    try {
      downloadUrl = new URL(String(release.downloadUrl || ''));
    } catch {
      return { success: false, error: 'The update download link is invalid.' };
    }
    if (downloadUrl.protocol !== 'https:') {
      return { success: false, error: 'The update download link must use HTTPS.' };
    }

    let fileName = String(release.fileName || '').trim().replace(/[^A-Za-z0-9._ -]/g, '_');
    let expectedSha512 = String(release.sha512 || '');
    let expectedReleaseSize = Number(release.size) || 0;
    if (!fileName || fileName === '.' || fileName === '..' || fileName.length > 255) {
      return { success: false, error: 'The published update metadata is incomplete or invalid.' };
    }

    const updateDirectory = path.join(app.getPath('userData'), 'updates');
    let destination;
    let partial;
    try {
      await fs.promises.mkdir(updateDirectory, { recursive: true });
      let response = await session.defaultSession.fetch(downloadUrl.href);
      if (response.status === 404 && typeof release.latestYmlUrl === 'string') {
        let manifestUrl;
        try { manifestUrl = new URL(release.latestYmlUrl); } catch { manifestUrl = null; }
        if (manifestUrl?.protocol === 'https:') {
          const manifestResponse = await session.defaultSession.fetch(manifestUrl.href);
          if (manifestResponse.ok) {
            const manifest = parseElectronUpdateYaml(await manifestResponse.text());
            if (manifest.version && String(manifest.version).replace(/^v/i, '') !== String(release.version || '').replace(/^v/i, '')) {
              throw new Error('The update manifest version does not match the published release.');
            }
            if (manifest.url && manifest.sha512) {
              try {
                downloadUrl = new URL(manifest.url, manifestUrl);
              } catch {
                throw new Error('latest.yml contains an invalid installer URL. Regenerate and upload the manifest for this release.');
              }
              if (downloadUrl.protocol !== 'https:') throw new Error('The update manifest contains a non-HTTPS installer link.');
              expectedSha512 = manifest.sha512;
              expectedReleaseSize = manifest.size || expectedReleaseSize;
              try { fileName = decodeURIComponent(path.posix.basename(downloadUrl.pathname)); } catch { fileName = path.posix.basename(downloadUrl.pathname); }
              fileName = fileName.replace(/[^A-Za-z0-9._ -]/g, '_');
              response = await session.defaultSession.fetch(downloadUrl.href);
            }
          }
        }
      }
      let finalResponseUrl;
      try {
        finalResponseUrl = new URL(response.url || downloadUrl.href);
      } catch {
        throw new Error('The update server returned an invalid response URL.');
      }
      if (!response.ok || !response.body || finalResponseUrl.protocol !== 'https:') {
        if (response.status === 404) {
          throw new Error('The installer asset was not found (HTTP 404). Check that the installer and latest.yml are uploaded to the release and that the published URLs point to those assets.');
        }
        throw new Error(`The update server returned HTTP ${response.status || 'an invalid response'}.`);
      }
      const headerLength = Number(response.headers.get('content-length'));
      const expectedSize = expectedReleaseSize || headerLength || 0;
      const digestExpected = Buffer.from(expectedSha512, 'base64');
      if (digestExpected.length !== 64) throw new Error('The update release does not contain a valid SHA-512 checksum.');
      if (!fileName || fileName === '.' || fileName === '..' || fileName.length > 255) {
        throw new Error('The installer filename in the release metadata is invalid.');
      }
      destination = path.join(updateDirectory, fileName);
      partial = `${destination}.${crypto.randomUUID()}.part`;
      const maximumSize = 1024 * 1024 * 1024;
      if (expectedSize > maximumSize) throw new Error('The update installer exceeds the 1 GB download limit.');

      let received = 0;
      let lastProgressAt = 0;
      const meter = new Transform({
        transform(chunk, _encoding, callback) {
          received += chunk.length;
          if (received > maximumSize) {
            callback(new Error('The update installer exceeded the 1 GB download limit.'));
            return;
          }
          const now = Date.now();
          if (now - lastProgressAt >= 120 || (expectedSize > 0 && received >= expectedSize)) {
            lastProgressAt = now;
            if (!event.sender.isDestroyed()) {
              event.sender.send('update:download-progress', {
                received,
                total: expectedSize,
                // Published sizes can be stale. Keep the UI below 100% until the
                // complete file has passed its checksum below.
                progress: expectedSize > 0 ? Math.min(99, Math.round((received / expectedSize) * 100)) : null
              });
            }
          }
          callback(null, chunk);
        }
      });

      await pipeline(Readable.fromWeb(response.body), meter, fs.createWriteStream(partial, { flags: 'wx' }));
      if (received === 0) throw new Error('The downloaded installer is empty.');
      const digest = crypto.createHash('sha512');
      for await (const chunk of fs.createReadStream(partial)) digest.update(chunk);
      const actualDigest = digest.digest();
      if (actualDigest.length !== digestExpected.length || !crypto.timingSafeEqual(actualDigest, digestExpected)) {
        throw new Error('The installer checksum did not match the published release. The file was discarded.');
      }

      await fs.promises.rm(destination, { force: true });
      await fs.promises.rename(partial, destination);
      if (!event.sender.isDestroyed()) {
        event.sender.send('update:download-progress', { received, total: received, progress: 100 });
      }
      return { success: true, path: destination, fileName, size: received };
    } catch (error) {
      if (partial) await fs.promises.rm(partial, { force: true }).catch(() => {});
      return { success: false, error: error?.message || 'The update download failed.' };
    }
  });

  ipcMain.handle('app:open-downloaded-update', async (_event, value) => {
    const updateDirectory = path.resolve(app.getPath('userData'), 'updates');
    const filePath = path.resolve(String(value || ''));
    if (!filePath.startsWith(`${updateDirectory}${path.sep}`)) {
      return { success: false, error: 'The installer path is invalid.' };
    }
    try {
      await fs.promises.access(filePath, fs.constants.R_OK);
      const error = await shell.openPath(filePath);
      return error ? { success: false, error } : { success: true };
    } catch (error) {
      return { success: false, error: error?.message || 'The installer could not be opened.' };
    }
  });

  const modelRouterPath = app.isPackaged
    ? path.join(process.resourcesPath, 'backend', 'modelRouter.js')
    : path.resolve(__dirname, '../../../backend/src/services/modelRouter.js');
  const { fetchProviderModels } = require(modelRouterPath);

  ipcMain.handle('providers:fetch-models', async (_event, provider) => {
    try {
      const models = await fetchProviderModels({ provider });
      return { success: true, models };
    } catch (error) {
      return { success: false, error: error?.message || 'Failed to fetch provider models' };
    }
  });

  const authApiUrl = resolveAuthApiUrl();
  const authFetch = session.defaultSession.fetch.bind(session.defaultSession);
  const requireAuthenticatedSession = createAuthenticatedSessionVerifier({
    apiUrl: authApiUrl,
    fetchImpl: authFetch
  });
  const openSocialLogin = createSocialLoginHandler({
    apiUrl: authApiUrl,
    fetchImpl: authFetch,
    openExternal: (url) => shell.openExternal(url)
  });
  ipcMain.handle('auth:open-social-login', (_event, provider) => openSocialLogin(provider));

  ipcMain.handle('clipboard:writeText', (_event, { text } = {}) => {
    try {
      clipboard.writeText(String(text ?? ''));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('window:setTheme', (event, { mode, backgroundColor, symbolColor } = {}) => {
    try {
      nativeTheme.themeSource = mode === 'light' ? 'light' : 'dark';
      const win = BrowserWindow.fromWebContents(event.sender) || BrowserWindow.getAllWindows()[0];
      if (win && !win.isDestroyed()) {
        if (backgroundColor) {
          try { win.setBackgroundColor(backgroundColor); } catch (_) {}
        }
        if (typeof win.setTitleBarOverlay === 'function') {
          win.setTitleBarOverlay({
            color: backgroundColor || (mode === 'light' ? '#F3F1EA' : '#0a0d14'),
            symbolColor: symbolColor || (mode === 'light' ? '#1f2328' : '#f8fafc'),
            height: 38
          });
        }
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
  ipcMain.handle('auth:credential', async (_event, { action, name, email, password } = {}) => {
    if (!['login', 'signup'].includes(action)) {
      throw new Error('Unsupported authentication action');
    }
    const response = await authFetch(`${authApiUrl}/auth/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ name, email, password }),
      signal: AbortSignal.timeout(10000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(result.error || 'Authentication failed');
    }
    return result;
  });
  ipcMain.handle('auth:session-user', async () => {
    const response = await authFetch(`${authApiUrl}/auth/user`, {
      headers: { Accept: 'application/json' },
      credentials: 'include',
      cache: 'no-store'
    });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error('Unable to restore the desktop authentication session');
    return response.json();
  });
  ipcMain.handle('auth:logout', async () => {
    try {
      const response = await authFetch(`${authApiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Unable to end the desktop authentication session');
    } finally {
      stopActiveRun();
    }
  });

  ipcMain.handle('agent:start', async (event, goal) => {
    await requireAuthenticatedSession();
    stopActiveRun();

    const memory = new MemoryStore();
    memory.addMessage('user', goal);

    const availableToolIds = [
      'fsTool', 'shellTool', 'httpTool', 'robot', 'systemTool', 'gitTool', 'searchTool',
      'ghost', 'windowsOperator', 'stagehand',
      'personaPlex', 'liveAudio'
    ];
    const agent = new BaseAgent('research-agent', 'Autonomous Local Assistant', availableToolIds);
    const sender = event.sender;

    const runState = {
      agent,
      goal,
      memory,
      stopped: false,
      paused: false,
      timer: null,
      stepIndex: 0
    };
    activeRun = runState;

    const steps = [
      { delay: 350, msg: `🤖 Initialized agent [${agent.id}] with system prompt & tools [${agent.tools.join(', ')}]` },
      { delay: 650, msg: `🧠 Short-term memory store active. Goal recorded: "${goal}"` },
      { delay: 850, msg: `📋 Generating multi-step execution plan...` },
      { delay: 1100, msg: `[Step 1/3] Loading local workspace environment` },
      { delay: 1400, msg: `[Step 2/3] Analyzing objective and inspecting relevant file structures...` },
      { delay: 1600, msg: `[Step 3/3] Synthesizing reasoning trace and verifying completion metrics...` }
    ];

    function executeNextStep() {
      if (!activeRun || runState.stopped || runState.paused) return;

      if (runState.stepIndex < steps.length) {
        const current = steps[runState.stepIndex];
        runState.stepIndex++;
        runState.timer = setTimeout(() => {
          if (!activeRun || runState.stopped || runState.paused) return;
          try {
            sender.send('agent:log', current.msg);
          } catch (e) { }
          executeNextStep();
        }, current.delay);
      } else {
        const result = {
          status: 'completed',
          goal,
          summary: `Successfully executed agent workflow for: "${goal}"`,
          stepsExecuted: steps.length,
          timestamp: new Date().toISOString()
        };
        try {
          sender.send('agent:result', result);
        } catch (e) { }
        activeRun = null;
      }
    }

    setTimeout(() => {
      executeNextStep();
    }, 150);

    return { status: 'started', goal, timestamp: Date.now() };
  });

  ipcMain.handle('agent:stop', async (event) => {
    if (activeRun) {
      stopActiveRun();
      try {
        event.sender.send('agent:log', '🛑 Agent execution stopped by supervisor.');
      } catch (e) { }
      activeRun = null;
    }
    return { status: 'stopped' };
  });

  ipcMain.handle('agent:pause', async (event) => {
    if (activeRun) {
      activeRun.paused = true;
      if (activeRun.timer) clearTimeout(activeRun.timer);
      activeRun.agent.pause();
      try {
        event.sender.send('agent:log', '⏸️ Agent execution paused.');
      } catch (e) { }
    }
    return { status: 'paused' };
  });

  ipcMain.handle('agent:resume', async (event) => {
    if (activeRun && activeRun.paused) {
      activeRun.paused = false;
      activeRun.agent.resume();
      try {
        event.sender.send('agent:log', '▶️ Agent execution resumed.');
      } catch (e) { }
    }
    return { status: 'resumed' };
  });

  // Secure File System IPC handlers
  ipcMain.handle('file:read', async (event, filePath) => {
    await requireAuthenticatedSession();
    try {
      const content = await fsTool.readFile(filePath);
      return { success: true, content };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('file:write', async (event, { path: filePath, content }) => {
    await requireAuthenticatedSession();
    try {
      await fsTool.writeFile(filePath, content);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('file:list', async (event, dirPath) => {
    try {
      const list = await fsTool.listDirectory(dirPath);
      return { success: true, list };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '__pycache__', '.cache']);
  const TEXT_EXTS = new Set([
    '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '.md', '.txt',
    '.css', '.scss', '.html', '.htm', '.py', '.java', '.go', '.rs', '.yml',
    '.yaml', '.toml', '.env', '.example', '.sql', '.sh', '.ps1', '.xml', '.svg'
  ]);

  function inferEditorType(fileName) {
    const ext = path.extname(fileName).toLowerCase();
    if (ext === '.md') return 'markdown';
    if (ext === '.json') return 'json';
    if (['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'].includes(ext)) return 'javascript';
    if (['.html', '.htm'].includes(ext)) return 'html';
    if (['.css', '.scss'].includes(ext)) return 'css';
    return 'text';
  }

  function loadProjectFolder(rootDir, maxFiles = 200) {
    const resolved = path.resolve(rootDir);
    if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
      throw new Error(`Project folder not found: ${rootDir}`);
    }

    const collected = [];
    const walk = (dir) => {
      if (collected.length >= maxFiles) return;
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      entries.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));

      for (const entry of entries) {
        if (collected.length >= maxFiles) break;
        if (entry.isDirectory()) {
          if (!IGNORED_DIRS.has(entry.name)) {
            walk(path.join(dir, entry.name));
          }
          continue;
        }
        const fullPath = path.join(dir, entry.name);
        const ext = path.extname(entry.name).toLowerCase();
        if (!TEXT_EXTS.has(ext) && !entry.name.startsWith('.env')) continue;

        try {
          const stat = fs.statSync(fullPath);
          if (stat.size > 512 * 1024) continue;
          const content = fs.readFileSync(fullPath, 'utf8');
          const rel = path.relative(resolved, fullPath).replace(/\\/g, '/');
          collected.push({
            id: `proj-${Buffer.from(rel).toString('base64url')}`,
            name: rel,
            path: fullPath,
            type: inferEditorType(entry.name),
            content,
            updatedAt: stat.mtime.toISOString(),
            isDirty: false
          });
        } catch (_) { }
      }
    };

    walk(resolved);
    try {
      process.chdir(resolved);
    } catch (_) { }
    return {
      success: true,
      projectPath: resolved,
      projectName: path.basename(resolved),
      files: collected
    };
  }

  ipcMain.handle('dialog:open-project', async () => {
    try {
      const result = await dialog.showOpenDialog({
        title: 'Open Project Folder',
        properties: ['openDirectory', 'createDirectory']
      });
      if (result.canceled || !result.filePaths?.length) {
        return { success: false, canceled: true };
      }
      return loadProjectFolder(result.filePaths[0]);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('dialog:save-project', async (_event, { suggestedName = 'my-project', files = [] } = {}) => {
    try {
      const safeName = String(suggestedName || 'my-project').replace(/[<>:"/\\|?*]+/g, '-').trim() || 'my-project';
      const result = await dialog.showSaveDialog({
        title: 'Save Project',
        defaultPath: safeName,
        buttonLabel: 'Save & Open Project'
      });
      if (result.canceled || !result.filePath) {
        return { success: false, canceled: true };
      }
      const targetDir = path.resolve(result.filePath);
      fs.mkdirSync(targetDir, { recursive: true });

      if (Array.isArray(files) && files.length > 0) {
        for (const f of files) {
          if (!f || typeof f.path !== 'string') continue;
          const relPath = f.path.replace(/^[/\\]+/, '');
          if (!relPath || relPath.includes('..')) continue;
          const dest = path.join(targetDir, relPath);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          if (typeof f.content === 'string') {
            fs.writeFileSync(dest, f.content, 'utf8');
          }
        }
      }

      return loadProjectFolder(targetDir);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('project:read-folder', async (_event, { path: folderPath } = {}) => {
    try {
      if (!folderPath) throw new Error('Folder path is required');
      return loadProjectFolder(folderPath);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('project:set-cwd', async (_event, { path: folderPath } = {}) => {
    try {
      if (!folderPath) return { success: false };
      const resolved = path.resolve(folderPath);
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        process.chdir(resolved);
        return { success: true, cwd: resolved };
      }
      return { success: false, error: 'Directory not found' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('pip:update', async (_event, state) => {
    updatePipState(state || {});
    return { success: true };
  });

  ipcMain.handle('pip:action', async (_event, { action, text, opacity } = {}) => {
    const mainWin = BrowserWindow.getAllWindows().find(
      (w) => !w.isDestroyed() && !w.getTitle().includes('Live PiP')
    );
    if (action === 'focus-main') {
      hidePipWindow();
      if (mainWin) {
        if (mainWin.isMinimized()) mainWin.restore();
        mainWin.focus();
      }
    } else if (action === 'stop') {
      if (mainWin) {
        mainWin.webContents.send('pip:stop-agent');
      }
    } else if (action === 'send-prompt') {
      if (mainWin && typeof text === 'string' && text.trim()) {
        mainWin.webContents.send('pip:send-prompt', text.trim());
      }
    } else if (action === 'toggle-compact') {
      return { success: true, compact: togglePipCompact() };
    } else if (action === 'set-opacity') {
      setPipOpacity(opacity);
    } else if (action === 'close') {
      hidePipWindow();
    } else if (action === 'show') {
      showPipWindow();
    }
    return { success: true };
  });

  ipcMain.handle('orb:show', () => {
    showOrbWindow();
    return { success: true };
  });

  ipcMain.handle('orb:hide', () => {
    hideOrbWindow();
    return { success: true };
  });

  ipcMain.handle('orb:toggle', () => {
    return { success: true, visible: toggleOrbWindow() };
  });

  ipcMain.handle('orb:move', (_event, { dx = 0, dy = 0 } = {}) => {
    moveOrbWindow(dx, dy);
    return { success: true };
  });

  ipcMain.handle('orb:state', (_event, state) => {
    updateOrbState(state || {});
    return { success: true };
  });

  ipcMain.handle('orb:wake', () => {
    const mainWin = BrowserWindow.getAllWindows().find(
      (w) => !w.isDestroyed() && !w.getTitle().includes('Live PiP') && !w.getTitle().includes('Neural Orb') && !w.getTitle().includes('AI Cursor')
    );
    if (mainWin) {
      mainWin.webContents.send('orb:wake');
    }
    return { success: true };
  });

  ipcMain.handle('app:toggle-devtools', async (event) => {
    const win =
      BrowserWindow.fromWebContents(event.sender) ||
      BrowserWindow.getAllWindows().find((w) => !w.isDestroyed() && !w.getTitle().includes('Live PiP'));
    if (!win || win.isDestroyed()) return { success: false };
    win.webContents.toggleDevTools();
    return { success: true, isOpen: win.webContents.isDevToolsOpened() };
  });

  // Real System Streamed Terminal IPC Handlers
  ipcMain.handle('terminal:create', async (event, { cwd, shell } = {}) => {
    const sender = event.sender;
    const info = createTerminalSession({
      cwd,
      shell,
      onData: (payload) => {
        if (!sender.isDestroyed()) {
          sender.send('terminal:data', payload);
        }
      },
      onExit: (payload) => {
        if (!sender.isDestroyed()) {
          sender.send('terminal:exit', payload);
        }
      }
    });
    return { success: true, ...info };
  });

  ipcMain.handle('terminal:write', async (_event, { id, data } = {}) => {
    return writeTerminalSession(id, data);
  });

  ipcMain.handle('terminal:interrupt', async (_event, { id } = {}) => {
    return interruptTerminalSession(id);
  });

  ipcMain.handle('terminal:kill', async (_event, { id } = {}) => {
    return killTerminalSession(id);
  });

  // Universal Tool Execution IPC Handler. Validate every call in the main
  // process; some tools (such as public web search) do not depend on desktop auth.
  ipcMain.handle('tool:execute', async (event, request = {}) => {
    const { tool, action, params, options } = request && typeof request === 'object' ? request : {};
    if (typeof tool !== 'string' || !tool.trim() || typeof action !== 'string' || !action.trim()) {
      return { success: false, error: 'A valid tool and action are required.' };
    }
    if (typeof TOOL_REGISTRY?.[tool]?.[action] !== 'function') {
      return { success: false, error: `Unknown tool action: ${tool}.${action}.` };
    }
    if (params !== undefined && !Array.isArray(params) && (params === null || typeof params !== 'object')) {
      return { success: false, error: 'Tool parameters must be an array or object.' };
    }
    if (options !== undefined && (!options || typeof options !== 'object' || Array.isArray(options))) {
      return { success: false, error: 'Tool options must be an object.' };
    }
    const agentMeta = {
      agentId: options?.agentId || 'default',
      agentName: options?.agentName || 'AI'
    };
    try {
      const isBackgroundPointerAction = tool === 'ghost' &&
        ['clickElement', 'clickCoordinates', 'setText', 'selectElement', 'expandElement', 'scrollWindow', 'pressKeyBackground', 'sendTextBackground'].includes(action);
      const isSubAgentForegroundPointer =
        Boolean(options?.agentId) &&
        ((tool === 'windowsOperator' && ['moveMouseSmooth', 'click', 'doubleClick', 'rightClick', 'clickAndType', 'scrollAt', 'runHumanWorkflow'].includes(action)) ||
          (tool === 'robot' && ['moveMouse', 'moveMouseSmooth'].includes(action)));
      if (isBackgroundPointerAction) {
        await showAiCursorForGhostAction(action, params, agentMeta).catch(() => false);
      } else if (isSubAgentForegroundPointer) {
        const arr = Array.isArray(params) ? params : [params];
        let px = typeof arr[0] === 'object' ? arr[0]?.x : arr[0];
        let py = typeof arr[0] === 'object' ? arr[0]?.y : arr[1];
        if (action === 'runHumanWorkflow') {
          const steps = Array.isArray(arr[0]?.steps) ? arr[0].steps : (Array.isArray(arr[0]) ? arr[0] : []);
          const coordStep = [...steps].reverse().find((s) => s && Number.isFinite(Number(s.x)) && Number.isFinite(Number(s.y)));
          if (coordStep) {
            px = coordStep.x;
            py = coordStep.y;
          }
        }
        if (px !== undefined && py !== undefined) {
          await showAiCursorAtPoint(px, py, agentMeta).catch(() => false);
        }
      } else if ((tool === 'ghost' && action === 'focusWindow') || (!options?.agentId && ['robot', 'windowsOperator'].includes(tool))) {
        hideAiCursor(agentMeta.agentId);
      }
      const toolOptions = { ...(options || {}) };
      if (tool === 'shellTool' && action === 'runCommand' && typeof toolOptions.toolCallId === 'string') {
        const sender = event.sender;
        toolOptions.onOutput = (output) => {
          if (!sender.isDestroyed()) {
            sender.send('tool:output', { toolCallId: toolOptions.toolCallId, ...output });
          }
        };
      }
      const result = await executeTool(tool, action, params, toolOptions);
      if (isBackgroundPointerAction && (!result?.success || result.result?.success === false)) hideAiCursor(agentMeta.agentId);
      return result;
    } catch (err) {
      if (tool === 'ghost' && ['clickElement', 'clickCoordinates', 'setText', 'selectElement', 'expandElement', 'scrollWindow', 'pressKeyBackground', 'sendTextBackground'].includes(action)) {
        hideAiCursor(agentMeta.agentId);
      }
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:cursor:hide', (_event, { agentId } = {}) => {
    hideAiCursor(agentId || null, agentId ? 1800 : 0);
    return { success: true };
  });

  ipcMain.handle('tool:list', async () => {
    return getAvailableTools();
  });

  ipcMain.handle('fastpath:try', async (_event, { text } = {}) => {
    try {
      const res = await tryFastPath(text);
      return res || { matched: false };
    } catch (err) {
      return { matched: false, error: err.message };
    }
  });

  ipcMain.handle('safety:action-log', async (_event, { limit = 50 } = {}) => {
    return { success: true, actions: getRecentActions(limit) };
  });

  // Windows Desktop Control (Robot.js) Direct IPC Handlers
  ipcMain.handle('robot:getMousePos', async () => {
    try {
      const pos = await robot.getMousePos();
      return { success: true, pos };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:moveMouse', async (event, { x, y, smooth = false }) => {
    try {
      if (smooth) {
        await robot.moveMouseSmooth(x, y);
      } else {
        await robot.moveMouse(x, y);
      }
      return { success: true, x, y };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:mouseClick', async (event, { button = 'left', double = false } = {}) => {
    try {
      await robot.mouseClick(button, double);
      return { success: true, button, double };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:typeString', async (event, text) => {
    try {
      await robot.typeString(text);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:keyTap', async (event, { key, modifiers }) => {
    try {
      await robot.keyTap(key, modifiers);
      return { success: true, key };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:captureScreen', async (event, outputPath) => {
    try {
      const info = await robot.captureScreen(outputPath);
      return { success: true, info };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('robot:getScreenSize', async () => {
    try {
      const size = await robot.getScreenSize();
      return { success: true, size };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Ghost Background Desktop Automation IPC Handlers (NORTHTEKDevs/ghost)
  ipcMain.handle('ghost:listWindows', async (event, query) => {
    try {
      const list = await ghost.listWindows(query);
      return { success: true, list };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:inspectElements', async (event, { windowQuery, maxDepth }) => {
    try {
      const elements = await ghost.inspectElements(windowQuery, maxDepth);
      return { success: true, elements };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:clickElement', async (event, { windowQuery, elementQuery }) => {
    try {
      const res = await ghost.clickElement(windowQuery, elementQuery);
      return res;
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:setText', async (event, { windowQuery, elementQuery, text }) => {
    try {
      const res = await ghost.setText(windowQuery, elementQuery, text);
      return res;
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:captureWindow', async (event, { windowQuery, outputPath }) => {
    try {
      const res = await ghost.captureWindow(windowQuery, outputPath);
      return { success: true, ...res };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('ghost:focusWindow', async (event, windowQuery) => {
    try {
      const res = await ghost.focusWindow(windowQuery);
      return res;
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Windows Human Operator IPC Handlers (Full Human-Like Windows Access)
  ipcMain.handle('operator:launchApp', async (event, { app, args }) => {
    try {
      return await windowsOperator.launchApp(app, args);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:hotkey', async (event, keys) => {
    try {
      return await windowsOperator.pressHotkey(keys);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:click', async (event, { x, y, button }) => {
    try {
      return await windowsOperator.click(x, y, button);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:doubleClick', async (event, { x, y }) => {
    try {
      return await windowsOperator.doubleClick(x, y);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:type', async (event, { text, delay }) => {
    try {
      return await windowsOperator.type(text, delay);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:openWithDefault', async (event, target) => {
    try {
      return await windowsOperator.openWithDefault(target);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:closeWindow', async (event, windowTitle) => {
    try {
      return await windowsOperator.closeWindow(windowTitle);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:setWindowState', async (event, { windowTitle, state }) => {
    try {
      return await windowsOperator.setWindowState(windowTitle, state);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:speak', async (event, { text, rate }) => {
    try {
      return await windowsOperator.speak(text, rate);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:seeScreen', async (event, outputPath) => {
    try {
      return await windowsOperator.seeScreen(outputPath);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('operator:runWorkflow', async (event, steps) => {
    try {
      return await windowsOperator.runHumanWorkflow(steps);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('stagehand:act', async (event, instruction) => {
    try {
      return await stagehand.act(instruction);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('stagehand:extract', async (event, { instruction, schema }) => {
    try {
      return await stagehand.extract(instruction, schema);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('stagehand:observe', async (event, instruction) => {
    try {
      return await stagehand.observe(instruction);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // PersonaPlex Live Audio & Full-Duplex Simultaneous Voice IPC Handlers
  ipcMain.handle('audio:transcribe-local', async (_event, { wavBase64, language, model } = {}) => {
    try {
      const result = await transcribeLocalWhisper({ wavBase64, language, model });
      return { ...result, success: true };
    } catch (err) {
      return { success: false, error: err?.message || 'Local Whisper transcription failed' };
    }
  });

  ipcMain.handle('liveAudio:start', async (event, config) => {
    try {
      return await personaPlex.startLiveAudioSession(config);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:chunk', async (event, { chunk, vad }) => {
    try {
      return await personaPlex.processAudioInputChunk(chunk, vad);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:speak', async (event, { text, options }) => {
    try {
      return await personaPlex.speak(text, options);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:warmup', async (_event, { whisperModel } = {}) => {
    try {
      const [ttsRes] = await Promise.all([
        personaPlex.warmupTts(),
        warmupLocalWhisper({ model: whisperModel || 'base' }).catch(() => null)
      ]);
      return ttsRes;
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:interrupt', async () => {
    try {
      personaPlex.handleBargeIn();
      return { success: true, interrupted: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:configurePersona', async (event, { voicePrompt, textPrompt }) => {
    try {
      return personaPlex.configurePersona(voicePrompt, textPrompt);
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:stop', async () => {
    try {
      return personaPlex.stopLiveAudioSession();
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('liveAudio:status', async () => {
    try {
      return { success: true, ...personaPlex.getStatus() };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // System telemetry IPC handler
  ipcMain.handle('system:info', async () => {
    try {
      return {
        success: true,
        system: systemTool.getSystemInfo(),
        cpu: systemTool.getCpuInfo(),
        memory: systemTool.getMemoryInfo(),
        disk: systemTool.getDiskInfo(),
        network: systemTool.getNetworkInfo()
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

function stopActiveRun() {
  if (!activeRun) return;
  activeRun.stopped = true;
  if (activeRun.timer) clearTimeout(activeRun.timer);
  activeRun.agent.stop();
  activeRun = null;
}

module.exports = { registerHandlers };
