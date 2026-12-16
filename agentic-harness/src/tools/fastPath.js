const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const windowsOperator = require('./windowsControl/windowsOperator');
const { logAction } = require('./actionLog');

const execFileAsync = promisify(execFile);

const APP_ALIASES = {
  chrome: 'chrome',
  'google chrome': 'chrome',
  edge: 'msedge',
  'microsoft edge': 'msedge',
  notepad: 'notepad',
  calculator: 'calc',
  calc: 'calc',
  vscode: 'code',
  'vs code': 'code',
  'visual studio code': 'code',
  spotify: 'spotify',
  explorer: 'explorer',
  'file explorer': 'explorer',
  terminal: 'wt',
  'windows terminal': 'wt',
  powershell: 'powershell',
  cmd: 'cmd',
  paint: 'mspaint',
  settings: 'ms-settings:',
  'task manager': 'taskmgr'
};

async function sendVirtualKey(vkCode, repeat = 1) {
  if (process.platform !== 'win32') {
    return { supported: false };
  }
  const script = `
$ws = New-Object -ComObject WScript.Shell
for ($i = 0; $i -lt ${repeat}; $i++) {
  $ws.SendKeys([char]${vkCode})
}
`;
  await execFileAsync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { timeout: 4000 });
  return { supported: true };
}

/**
 * Attempt to handle a simple local command without calling any LLM.
 * Returns null if the prompt should go to the normal LLM agent loop.
 */
async function tryFastPath(rawText) {
  const text = String(rawText || '').trim();
  if (!text || text.length > 100) return null;

  const lower = text.toLowerCase().replace(/[?!.]+$/g, '').trim();
  const start = Date.now();

  // 1. Time
  if (/^(?:what\s+time\s+is\s+it|what(?:'s| is)\s+the\s+time|current\s+time|time\s+now|tell\s+me\s+the\s+time)$/.test(lower)) {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const reply = `It is currently **${now}**.`;
    logAction({ tool: 'fastPath', action: 'time', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'time', reply, durationMs: Date.now() - start };
  }

  // 2. Date
  if (/^(?:what(?:'s| is)?\s+(?:the\s+)?(?:date|today'?s\s+date)|what\s+day\s+is\s+it)$/.test(lower)) {
    const today = new Date().toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const reply = `Today is **${today}**.`;
    logAction({ tool: 'fastPath', action: 'date', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'date', reply, durationMs: Date.now() - start };
  }

  // 3. Volume controls (Windows)
  if (/^(?:mute|mute\s+(?:volume|audio|sound)|unmute(?:\s+(?:volume|audio|sound))?)$/.test(lower)) {
    await sendVirtualKey(173, 1);
    const reply = 'Toggled system audio mute.';
    logAction({ tool: 'fastPath', action: 'volume_mute', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'volume_mute', reply, durationMs: Date.now() - start };
  }

  if (/^(?:volume\s+up|turn\s+up\s+(?:the\s+)?volume|louder)$/.test(lower)) {
    await sendVirtualKey(175, 4);
    const reply = 'Increased system volume.';
    logAction({ tool: 'fastPath', action: 'volume_up', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'volume_up', reply, durationMs: Date.now() - start };
  }

  if (/^(?:volume\s+down|turn\s+down\s+(?:the\s+)?volume|quieter)$/.test(lower)) {
    await sendVirtualKey(174, 4);
    const reply = 'Decreased system volume.';
    logAction({ tool: 'fastPath', action: 'volume_down', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'volume_down', reply, durationMs: Date.now() - start };
  }

  // 4. Media controls
  if (/^(?:play\s*\/?\s*pause|pause\s+(?:music|media)|play\s+(?:music|media)|resume\s+(?:music|media))$/.test(lower)) {
    await sendVirtualKey(179, 1);
    const reply = 'Toggled media play/pause.';
    logAction({ tool: 'fastPath', action: 'media_play_pause', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'media_play_pause', reply, durationMs: Date.now() - start };
  }

  if (/^(?:next\s+(?:track|song)|skip\s+(?:track|song))$/.test(lower)) {
    await sendVirtualKey(176, 1);
    const reply = 'Skipped to the next track.';
    logAction({ tool: 'fastPath', action: 'media_next', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'media_next', reply, durationMs: Date.now() - start };
  }

  if (/^(?:previous\s+(?:track|song)|prev\s+(?:track|song))$/.test(lower)) {
    await sendVirtualKey(177, 1);
    const reply = 'Went back to the previous track.';
    logAction({ tool: 'fastPath', action: 'media_prev', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'media_prev', reply, durationMs: Date.now() - start };
  }

  if (/^(?:stop\s+(?:music|media))$/.test(lower)) {
    await sendVirtualKey(178, 1);
    const reply = 'Stopped media playback.';
    logAction({ tool: 'fastPath', action: 'media_stop', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'media_stop', reply, durationMs: Date.now() - start };
  }

  // 5. Lock PC
  if (/^(?:lock\s+(?:pc|screen|computer|my\s+pc|workstation))$/.test(lower)) {
    if (process.platform === 'win32') {
      await execFileAsync('rundll32.exe', ['user32.dll,LockWorkStation'], { timeout: 4000 });
    }
    const reply = 'Locked your PC.';
    logAction({ tool: 'fastPath', action: 'lock_pc', params: text, status: 'ok', durationMs: Date.now() - start });
    return { matched: true, intent: 'lock_pc', reply, durationMs: Date.now() - start };
  }

  // 6. Launch single app (strictly short direct commands so multi-step prompts still go to the LLM)
  const appMatch = lower.match(/^(?:open|launch|start)\s+([a-z0-9 ._-]{2,28})$/);
  if (appMatch) {
    const requested = appMatch[1].trim();
    const mapped = APP_ALIASES[requested];
    if (mapped) {
      await windowsOperator.launchApp(mapped);
      const reply = `Launched **${requested}**.`;
      logAction({ tool: 'fastPath', action: 'launch_app', params: mapped, status: 'ok', durationMs: Date.now() - start });
      return { matched: true, intent: 'launch_app', app: mapped, reply, durationMs: Date.now() - start };
    }
  }

  return null;
}

module.exports = { tryFastPath };
