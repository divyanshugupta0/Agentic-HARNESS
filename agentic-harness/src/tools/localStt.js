const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const STT_MARKER = '__LOCAL_STT_JSON__';
const WHISPER_SCRIPT = path.join(__dirname, 'audio', 'local_whisper_stt.py');

let workerProc = null;
let workerBuffer = '';
let pendingResolve = null;
let queue = Promise.resolve();

let whisperProc = null;
let whisperBuffer = '';
let whisperPendingResolve = null;
let whisperUnavailable = false;

const PS_SCRIPT = `
$ProgressPreference = 'SilentlyContinue'
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$culture = [System.Globalization.CultureInfo]::new('en-US')
$rec = $null
try {
  $rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine($culture)
} catch {
  $rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine
}
$rec.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
[Console]::Out.WriteLine('${STT_MARKER}' + (@{ ready = $true } | ConvertTo-Json -Compress))
[Console]::Out.Flush()

while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line -or $line -eq '__EXIT__') { break }
  $wavPath = $line.Trim()
  if (-not $wavPath) { continue }
  try {
    $rec.SetInputToWaveFile($wavPath)
    $res = $rec.Recognize()
    $rec.SetInputToNull()
    $txt = if ($res -and $res.Text) { $res.Text.Trim() } else { '' }
    [Console]::Out.WriteLine('${STT_MARKER}' + (@{ ok = $true; text = $txt } | ConvertTo-Json -Compress))
  } catch {
    try { $rec.SetInputToNull() } catch {}
    $errMsg = $_.Exception.Message
    [Console]::Out.WriteLine('${STT_MARKER}' + (@{ ok = $false; error = $errMsg } | ConvertTo-Json -Compress))
  }
  [Console]::Out.Flush()
}
if ($rec) { $rec.Dispose() }
`;

function resetWorker() {
  if (workerProc) {
    try {
      workerProc.kill();
    } catch (_) {}
  }
  workerProc = null;
  workerBuffer = '';
  if (pendingResolve) {
    const resolve = pendingResolve;
    pendingResolve = null;
    resolve({ ok: false, error: 'Local STT worker restarted' });
  }
}

function ensureWorker() {
  if (process.platform !== 'win32') {
    return Promise.reject(new Error('Local Windows Speech Recognition is only supported on Windows.'));
  }
  if (workerProc && !workerProc.killed && workerProc.exitCode === null) {
    return Promise.resolve(workerProc);
  }

  return new Promise((resolve, reject) => {
    const encoded = Buffer.from(PS_SCRIPT, 'utf16le').toString('base64');
    const proc = spawn('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });

    workerProc = proc;
    workerBuffer = '';
    let settled = false;

    const startupTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resetWorker();
        reject(new Error('Local STT worker startup timed out'));
      }
    }, 12000);

    proc.stdout.on('data', (chunk) => {
      workerBuffer += chunk.toString('utf8');
      const lines = workerBuffer.split(/\r?\n/);
      workerBuffer = lines.pop() || '';
      for (const raw of lines) {
        const idx = raw.indexOf(STT_MARKER);
        if (idx === -1) continue;
        const jsonStr = raw.slice(idx + STT_MARKER.length).trim();
        let parsed;
        try {
          parsed = JSON.parse(jsonStr);
        } catch (_) {
          continue;
        }
        if (parsed.ready && !settled) {
          settled = true;
          clearTimeout(startupTimer);
          resolve(proc);
          continue;
        }
        if (pendingResolve) {
          const cb = pendingResolve;
          pendingResolve = null;
          cb(parsed);
        }
      }
    });

    proc.on('error', (err) => {
      clearTimeout(startupTimer);
      if (!settled) {
        settled = true;
        reject(err);
      }
      resetWorker();
    });

    proc.on('exit', () => {
      clearTimeout(startupTimer);
      if (!settled) {
        settled = true;
        reject(new Error('Local STT worker exited unexpectedly'));
      }
      resetWorker();
    });
  });
}

function runWorkerOnFile(wavPath) {
  return ensureWorker().then(
    (proc) =>
      new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (pendingResolve) {
            pendingResolve = null;
          }
          resetWorker();
          resolve({ ok: false, error: 'Local speech recognition timed out' });
        }, 10000);

        pendingResolve = (res) => {
          clearTimeout(timer);
          resolve(res);
        };

        proc.stdin.write(`${wavPath}\n`);
      })
  );
}

function resetWhisperWorker() {
  if (whisperProc) {
    try {
      whisperProc.kill();
    } catch (_) {}
  }
  whisperProc = null;
  whisperBuffer = '';
  if (whisperPendingResolve) {
    const resolve = whisperPendingResolve;
    whisperPendingResolve = null;
    resolve({ ok: false, error: 'Whisper STT worker restarted' });
  }
}

function ensureWhisperWorker() {
  if (whisperUnavailable || !fs.existsSync(WHISPER_SCRIPT)) {
    return Promise.reject(new Error('faster-whisper worker unavailable'));
  }
  if (whisperProc && !whisperProc.killed && whisperProc.exitCode === null) {
    return Promise.resolve(whisperProc);
  }

  return new Promise((resolve, reject) => {
    const pythonCmd = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    const proc = spawn(pythonCmd, ['-u', WHISPER_SCRIPT], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true
    });

    whisperProc = proc;
    whisperBuffer = '';
    let settled = false;

    const startupTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resetWhisperWorker();
        reject(new Error('Whisper STT worker startup timed out'));
      }
    }, 45000);

    proc.stdout.on('data', (chunk) => {
      whisperBuffer += chunk.toString('utf8');
      const lines = whisperBuffer.split(/\r?\n/);
      whisperBuffer = lines.pop() || '';
      for (const raw of lines) {
        const idx = raw.indexOf(STT_MARKER);
        if (idx === -1) continue;
        const jsonStr = raw.slice(idx + STT_MARKER.length).trim();
        let parsed;
        try {
          parsed = JSON.parse(jsonStr);
        } catch (_) {
          continue;
        }
        if (parsed.ready === false && !settled) {
          settled = true;
          clearTimeout(startupTimer);
          whisperUnavailable = true;
          resetWhisperWorker();
          reject(new Error(parsed.error || 'faster-whisper not installed'));
          return;
        }
        if (parsed.ready && !settled) {
          settled = true;
          clearTimeout(startupTimer);
          resolve(proc);
          continue;
        }
        if (whisperPendingResolve) {
          const cb = whisperPendingResolve;
          whisperPendingResolve = null;
          cb(parsed);
        }
      }
    });

    proc.on('error', (err) => {
      clearTimeout(startupTimer);
      whisperUnavailable = true;
      if (!settled) {
        settled = true;
        reject(err);
      }
      resetWhisperWorker();
    });

    proc.on('exit', () => {
      clearTimeout(startupTimer);
      if (!settled) {
        settled = true;
        reject(new Error('Whisper STT worker exited unexpectedly'));
      }
      resetWhisperWorker();
    });
  });
}

function runWhisperOnFile(wavPath) {
  return ensureWhisperWorker().then(
    (proc) =>
      new Promise((resolve) => {
        const timer = setTimeout(() => {
          if (whisperPendingResolve) {
            whisperPendingResolve = null;
          }
          resetWhisperWorker();
          resolve({ ok: false, error: 'Whisper speech recognition timed out' });
        }, 20000);

        whisperPendingResolve = (res) => {
          clearTimeout(timer);
          resolve(res);
        };

        proc.stdin.write(`${wavPath}\n`);
      })
  );
}

/**
 * Transcribes a base64-encoded PCM WAV audio buffer locally.
 * Prefers faster-whisper (int8, bilingual Hindi+English) and falls back to Windows System.Speech.
 * @param {string} wavBase64
 * @returns {Promise<{success: boolean, text?: string, engine?: string, error?: string}>}
 */
function transcribeWavBase64(wavBase64) {
  if (!wavBase64 || typeof wavBase64 !== 'string') {
    return Promise.resolve({ success: false, error: 'Missing WAV audio data' });
  }

  const task = async () => {
    const tmpPath = path.join(os.tmpdir(), `agy-stt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.wav`);
    try {
      const buf = Buffer.from(wavBase64, 'base64');
      await fs.promises.writeFile(tmpPath, buf);
      if (!whisperUnavailable) {
        try {
          const wRes = await runWhisperOnFile(tmpPath);
          if (wRes?.ok) {
            return { success: true, text: String(wRes.text || '').trim(), engine: 'faster-whisper-int8' };
          }
        } catch (_) {}
      }
      const res = await runWorkerOnFile(tmpPath);
      if (!res?.ok) {
        return { success: false, error: res?.error || 'Local transcription failed' };
      }
      return { success: true, text: String(res.text || '').trim(), engine: 'windows-system-speech' };
    } catch (err) {
      return { success: false, error: err?.message || 'Local transcription error' };
    } finally {
      fs.promises.unlink(tmpPath).catch(() => {});
    }
  };

  const next = queue.then(task, task);
  queue = next.catch(() => {});
  return next;
}

module.exports = {
  transcribeWavBase64
};

