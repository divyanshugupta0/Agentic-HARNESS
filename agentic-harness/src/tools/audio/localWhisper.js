const { app, BrowserWindow } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const MARKER = '__LOCAL_WHISPER_JSON__';
const unpackedWorker = process.resourcesPath
  ? path.join(process.resourcesPath, 'app.asar.unpacked', 'src', 'tools', 'audio', 'local_whisper.py')
  : null;
const workerScript = unpackedWorker && fs.existsSync(unpackedWorker)
  ? unpackedWorker
  : path.join(__dirname, 'local_whisper.py');

const ALLOWED_MODELS = new Set(['base', 'small', 'medium']);
let worker = null;
let workerModelSize = 'base';
let workerBuffer = '';
let startupPromise = null;
let resolveStartup = null;
let rejectStartup = null;
const pendingRequests = [];

function failWorker(error) {
  worker = null;
  workerBuffer = '';
  const failure = error instanceof Error ? error : new Error(String(error || 'Local Whisper worker stopped'));
  if (rejectStartup) {
    const reject = rejectStartup;
    resolveStartup = null;
    rejectStartup = null;
    reject(failure);
  }
  while (pendingRequests.length) pendingRequests.shift().reject(failure);
  startupPromise = null;
}

function handleWorkerLine(rawLine) {
  const markerIndex = rawLine.indexOf(MARKER);
  if (markerIndex === -1) return;
  let payload;
  try {
    payload = JSON.parse(rawLine.slice(markerIndex + MARKER.length).trim());
  } catch (_) {
    return;
  }

  if (payload.progress === true) {
    for (const window of BrowserWindow.getAllWindows()) {
      if (!window.isDestroyed()) window.webContents.send('audio:whisper-progress', payload);
    }
    return;
  }
  if (payload.ready === false) {
    for (const window of BrowserWindow.getAllWindows()) {
      if (!window.isDestroyed()) {
        window.webContents.send('audio:whisper-progress', {
          stage: 'error',
          model: workerModelSize,
          message: payload.error || 'Local Whisper could not start'
        });
      }
    }
  }

  if (payload.ready === true && resolveStartup) {
    const resolve = resolveStartup;
    resolveStartup = null;
    rejectStartup = null;
    resolve(payload);
    return;
  }
  if (payload.ready === false && rejectStartup) {
    const reject = rejectStartup;
    resolveStartup = null;
    rejectStartup = null;
    reject(new Error(payload.error || 'Local Whisper could not start'));
    return;
  }
  const pending = pendingRequests.shift();
  if (pending) {
    if (payload.success) pending.resolve(payload);
    else pending.reject(new Error(payload.error || 'Local Whisper transcription failed'));
  }
}

function normalizeModelSize(model) {
  const value = String(model || 'base').toLowerCase().trim();
  return ALLOWED_MODELS.has(value) ? value : 'base';
}

function ensureWorker(modelSize = 'base') {
  const targetModel = normalizeModelSize(modelSize);
  if (worker && !worker.killed && worker.exitCode === null && !startupPromise && workerModelSize === targetModel) {
    return Promise.resolve({ engine: 'faster-whisper', model: workerModelSize, device: 'cpu-int8' });
  }
  if (worker && workerModelSize !== targetModel) {
    const oldWorker = worker;
    failWorker(new Error('Switching local Whisper model'));
    try { oldWorker.kill(); } catch (_) {}
  }
  if (startupPromise) return startupPromise;
  if (!fs.existsSync(workerScript)) {
    return Promise.reject(new Error('The local Whisper worker is missing from this installation. Rebuild and reinstall OpenAnchor.'));
  }

  workerModelSize = targetModel;
  const cacheDir = path.join(app.getPath('userData'), 'models', 'whisper');
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  let startupTimeout = null;
  startupPromise = new Promise((resolve, reject) => {
    resolveStartup = resolve;
    rejectStartup = reject;
    worker = spawn(python, ['-u', workerScript], {
      cwd: path.dirname(workerScript),
      env: {
        ...process.env,
        OPENANCHOR_WHISPER_CACHE: cacheDir,
        OPENANCHOR_WHISPER_MODEL: targetModel
      },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });

    const activeWorker = worker;
    startupTimeout = setTimeout(() => {
      if (activeWorker === worker && rejectStartup) {
        failWorker(new Error('Local Whisper setup timed out. Check that Python and internet access are available for the first-time install/model download.'));
        try { activeWorker.kill(); } catch (_) {}
      }
    }, 15 * 60 * 1000);

    activeWorker.stdout.on('data', (chunk) => {
      workerBuffer += chunk.toString('utf8');
      const lines = workerBuffer.split(/\r?\n/);
      workerBuffer = lines.pop() || '';
      for (const line of lines) handleWorkerLine(line);
    });
    activeWorker.stderr.on('data', (chunk) => {
      const message = chunk.toString('utf8').trim();
      if (message) console.info('[Local Whisper]', message.slice(-1200));
    });
    activeWorker.once('error', (error) => {
      clearTimeout(startupTimeout);
      failWorker(new Error(`Unable to start local Whisper. Install Python 3 and ensure it is available as "${python}": ${error.message}`));
    });
    activeWorker.once('exit', (code) => {
      clearTimeout(startupTimeout);
      if (activeWorker === worker) {
        failWorker(new Error(`Local Whisper worker exited (${code ?? 'unknown exit code'}).`));
      }
    });
  });
  startupPromise.finally(() => {
    if (startupTimeout) clearTimeout(startupTimeout);
    startupTimeout = null;
  }).catch(() => {});
  return startupPromise;
}

async function transcribeLocalWhisper({ wavBase64, language = 'auto', model = 'base' } = {}) {
  if (typeof wavBase64 !== 'string' || !wavBase64.trim()) {
    throw new Error('No audio data was provided to local Whisper.');
  }
  await ensureWorker(model);
  return new Promise((resolve, reject) => {
    if (!worker || worker.killed || worker.exitCode !== null) {
      reject(new Error('Local Whisper worker is not running.'));
      return;
    }
    pendingRequests.push({ resolve, reject });
    try {
      worker.stdin.write(JSON.stringify({ wavBase64, language }) + '\n');
    } catch (error) {
      const index = pendingRequests.findIndex((pending) => pending.resolve === resolve);
      if (index !== -1) pendingRequests.splice(index, 1);
      reject(error);
    }
  });
}

async function warmupLocalWhisper({ model = 'base' } = {}) {
  return ensureWorker(model);
}

module.exports = { transcribeLocalWhisper, warmupLocalWhisper };
