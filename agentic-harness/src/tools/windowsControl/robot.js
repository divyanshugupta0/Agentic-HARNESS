/**
 * Agentic Harness - Windows Control & Desktop Automation Tool (Robot.js)
 * Provides programmatic control of mouse, keyboard, screen capture,
 * window management, and system automation on Windows (with native fallback).
 */

const { execFile, spawn } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

// Attempt to load native robotjs if installed; fallback to Windows automation driver
let nativeRobot = null;
try {
  nativeRobot = require('robotjs');
} catch (_) {
  // Native robotjs is optional; built-in Windows automation driver will be used
}

const isWindows = process.platform === 'win32';

/**
 * Persistent PowerShell worker so Add-Type / Win32 APIs compile once
 * and subsequent mouse/keyboard calls execute in milliseconds.
 */
let psWorker = null;
let psWorkerInitialized = false;
let psQueue = Promise.resolve();
let psCmdCounter = 0;

function getOrStartWorker() {
  if (psWorker && !psWorker.killed && psWorker.exitCode === null) {
    return psWorker;
  }
  psWorkerInitialized = false;
  psWorker = spawn('powershell.exe', [
    '-NoProfile',
    '-NoLogo',
    '-ExecutionPolicy', 'Bypass',
    '-Command', '-'
  ], {
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe']
  });
  psWorker.on('exit', () => {
    psWorker = null;
    psWorkerInitialized = false;
  });
  psWorker.on('error', () => {
    psWorker = null;
    psWorkerInitialized = false;
  });
  return psWorker;
}

function execOnWorker(script) {
  return new Promise((resolve, reject) => {
    const worker = getOrStartWorker();
    const id = ++psCmdCounter;
    const endMarker = `__ROBOT_DONE_${id}__`;
    const errMarker = `__ROBOT_ERR_${id}__`;

    let outBuf = '';
    let errBuf = '';
    let settled = false;

    const cleanup = () => {
      worker.stdout.off('data', onOut);
      worker.stderr.off('data', onErr);
      worker.off('exit', onExit);
    };

    const onOut = (chunk) => {
      outBuf += chunk.toString();
      const idx = outBuf.indexOf(endMarker);
      if (idx !== -1 && !settled) {
        settled = true;
        cleanup();
        const result = outBuf.slice(0, idx).trim();
        if (errBuf.trim() && result.includes(errMarker)) {
          return reject(new Error(`PowerShell automation failed: ${errBuf.trim()}`));
        }
        resolve(result);
      }
    };

    const onErr = (chunk) => {
      errBuf += chunk.toString();
    };

    const onExit = () => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('PowerShell automation worker exited unexpectedly'));
      }
    };

    worker.stdout.on('data', onOut);
    worker.stderr.on('data', onErr);
    worker.once('exit', onExit);

    const initBlock = !psWorkerInitialized ? `${USER32_TYPE_DEFINITION}\n` : '';
    psWorkerInitialized = true;

    const cleanScript = script.includes('public class WinRobot')
      ? script.replace(USER32_TYPE_DEFINITION, '')
      : script;

    const fullPayload = `${initBlock}try {\n${cleanScript}\n} catch { Write-Error $_; Write-Output "${errMarker}" }`;
    const b64 = Buffer.from(fullPayload, 'utf16le').toString('base64');
    const oneLine = `Invoke-Expression ([System.Text.Encoding]::Unicode.GetString([System.Convert]::FromBase64String('${b64}'))); Write-Output '${endMarker}'\n`;
    worker.stdin.write(oneLine);
  });
}

function runPowerShell(script) {
  if (!isWindows) {
    return Promise.reject(new Error('Native desktop automation driver currently requires Windows OS.'));
  }
  const run = psQueue.then(() => execOnWorker(script));
  psQueue = run.catch(() => {});
  return run;
}

function runPowerShellIsolated(script, timeoutMs = 5000) {
  if (!isWindows) {
    return Promise.reject(new Error('Native desktop automation driver currently requires Windows OS.'));
  }
  const encodedScript = Buffer.from(script, 'utf16le').toString('base64');
  return new Promise((resolve, reject) => {
    execFile('powershell.exe', [
      '-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodedScript
    ], {
      encoding: 'utf8',
      windowsHide: true,
      timeout: timeoutMs,
      maxBuffer: 1024 * 1024
    }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(error.killed
          ? `PowerShell operation timed out after ${timeoutMs} ms.`
          : stderr?.trim() || error.message));
        return;
      }
      resolve(String(stdout || '').trim());
    });
  });
}

// Win32 Mouse event flags
const MOUSE_FLAGS = {
  MOVE: 0x0001,
  LEFT_DOWN: 0x0002,
  LEFT_UP: 0x0004,
  RIGHT_DOWN: 0x0008,
  RIGHT_UP: 0x0010,
  MIDDLE_DOWN: 0x0020,
  MIDDLE_UP: 0x0040,
  WHEEL: 0x0800,
  HWHEEL: 0x01000
};

// C# User32 wrapper definition for fast Win32 API calls
const USER32_TYPE_DEFINITION = `
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Drawing;

public class Win32Robot {
    [DllImport("user32.dll")]
    public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, int dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern bool SetCursorPos(int X, int Y);

    [DllImport("user32.dll")]
    public static extern bool GetCursorPos(out RECT_PT lpPoint);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT_BOX lpRect);

    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
    public static extern int GetWindowText(IntPtr hWnd, System.Text.StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT_PT { public int X; public int Y; }

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT_BOX { public int Left; public int Top; public int Right; public int Bottom; }
}
"@;
`;

/**
 * Get the current primary screen resolution
 * @returns {Promise<{ width: number, height: number }>}
 */
async function getScreenSize() {
  if (nativeRobot) {
    return nativeRobot.getScreenSize();
  }

  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds;
    Write-Output "$($b.Width),$($b.Height)";
  `;
  const output = await runPowerShell(script);
  const [w, h] = output.split(',').map(n => parseInt(n.trim(), 10));
  return { width: w || 1920, height: h || 1080 };
}

/**
 * Get current mouse cursor position
 * @returns {Promise<{ x: number, y: number }>}
 */
async function getMousePos() {
  if (nativeRobot) {
    return nativeRobot.getMousePos();
  }

  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    $p = [System.Windows.Forms.Cursor]::Position;
    Write-Output "$($p.X),$($p.Y)";
  `;
  const output = await runPowerShell(script);
  const [x, y] = output.split(',').map(n => parseInt(n.trim(), 10));
  return { x: x || 0, y: y || 0 };
}

/**
 * Move the mouse pointer instantly to coordinates (x, y)
 * @param {number} x
 * @param {number} y
 */
async function moveMouse(x, y) {
  if (nativeRobot) {
    nativeRobot.moveMouse(x, y);
    return { success: true, x, y };
  }

  const script = `
    ${USER32_TYPE_DEFINITION}
    [Win32Robot]::SetCursorPos(${Math.round(x)}, ${Math.round(y)});
  `;
  await runPowerShell(script);
  return { success: true, x, y };
}

/**
 * Smoothly move the mouse from current position to (x, y)
 * @param {number} targetX
 * @param {number} targetY
 * @param {number} [speed=1] - 1 is normal, higher is faster
 */
async function moveMouseSmooth(targetX, targetY, speed = 1) {
  if (nativeRobot && nativeRobot.moveMouseSmooth) {
    nativeRobot.moveMouseSmooth(targetX, targetY);
    return { success: true, x: targetX, y: targetY };
  }

  const steps = Math.max(10, Math.floor(30 / (speed || 1)));

  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    ${USER32_TYPE_DEFINITION}
    $start = [System.Windows.Forms.Cursor]::Position;
    $startX = $start.X; $startY = $start.Y;
    $endX = ${Math.round(targetX)}; $endY = ${Math.round(targetY)};
    $steps = ${steps};
    for ($i = 1; $i -le $steps; $i++) {
      $curX = [int]($startX + (($endX - $startX) * $i / $steps));
      $curY = [int]($startY + (($endY - $startY) * $i / $steps));
      [Win32Robot]::SetCursorPos($curX, $curY);
      Start-Sleep -Milliseconds 8;
    }
  `;
  await runPowerShellIsolated(script, 5000);
  return { success: true, x: targetX, y: targetY };
}

/**
 * Click a mouse button
 * @param {'left'|'right'|'middle'} [button='left']
 * @param {boolean} [double=false]
 */
async function mouseClick(button = 'left', double = false) {
  if (nativeRobot) {
    nativeRobot.mouseClick(button, double);
    return { success: true, button, double };
  }

  let downFlag = MOUSE_FLAGS.LEFT_DOWN;
  let upFlag = MOUSE_FLAGS.LEFT_UP;

  if (button === 'right') {
    downFlag = MOUSE_FLAGS.RIGHT_DOWN;
    upFlag = MOUSE_FLAGS.RIGHT_UP;
  } else if (button === 'middle') {
    downFlag = MOUSE_FLAGS.MIDDLE_DOWN;
    upFlag = MOUSE_FLAGS.MIDDLE_UP;
  }

  const clicks = double ? 2 : 1;
  const guardPs = button === 'left' ? `
    $fg = [Win32Robot]::GetForegroundWindow();
    if ($fg -ne [IntPtr]::Zero) {
      [uint32]$fgPid = 0;
      [Win32Robot]::GetWindowThreadProcessId($fg, [ref]$fgPid) | Out-Null;
      $sb = New-Object System.Text.StringBuilder 256;
      [Win32Robot]::GetWindowText($fg, $sb, 256) | Out-Null;
      $fgTitle = $sb.ToString().ToLowerInvariant();
      $isOwn = ($fgPid -eq ${process.pid}) -or $fgTitle.Contains('openanchor') -or $fgTitle.Contains('agentic harness') -or $fgTitle.Contains('agentic-harness');
      if ($isOwn) {
        $wr = New-Object Win32Robot+RECT_BOX;
        $pt = New-Object Win32Robot+RECT_PT;
        if ([Win32Robot]::GetWindowRect($fg, [ref]$wr) -and [Win32Robot]::GetCursorPos([ref]$pt)) {
          if ($pt.Y -ge $wr.Top -and $pt.Y -le ($wr.Top + 48) -and $pt.X -ge ($wr.Right - 56) -and $pt.X -le $wr.Right) {
            Write-Output "BLOCKED_SELF_CLOSE";
            return;
          }
        }
      }
    }
  ` : '';
  const script = `
    ${USER32_TYPE_DEFINITION}
    ${guardPs}
    for ($i = 0; $i -lt ${clicks}; $i++) {
      [Win32Robot]::mouse_event(${downFlag}, 0, 0, 0, 0);
      Start-Sleep -Milliseconds 25;
      [Win32Robot]::mouse_event(${upFlag}, 0, 0, 0, 0);
      Start-Sleep -Milliseconds 40;
    }
  `;
  const out = await runPowerShell(script);
  if (String(out || '').includes('BLOCKED_SELF_CLOSE')) {
    throw new Error('Blocked: Click targets OpenAnchor\'s own window close button.');
  }
  return { success: true, button, double };
}

/**
 * Toggle mouse button down or up
 * @param {'down'|'up'} [down='down']
 * @param {'left'|'right'|'middle'} [button='left']
 */
async function mouseToggle(down = 'down', button = 'left') {
  if (nativeRobot) {
    nativeRobot.mouseToggle(down, button);
    return { success: true, down, button };
  }

  let flag = down === 'down' ? MOUSE_FLAGS.LEFT_DOWN : MOUSE_FLAGS.LEFT_UP;
  if (button === 'right') {
    flag = down === 'down' ? MOUSE_FLAGS.RIGHT_DOWN : MOUSE_FLAGS.RIGHT_UP;
  } else if (button === 'middle') {
    flag = down === 'down' ? MOUSE_FLAGS.MIDDLE_DOWN : MOUSE_FLAGS.MIDDLE_UP;
  }

  const script = `
    ${USER32_TYPE_DEFINITION}
    [Win32Robot]::mouse_event(${flag}, 0, 0, 0, 0);
  `;
  await runPowerShell(script);
  return { success: true, down, button };
}

/**
 * Drag mouse to specified coordinates
 * @param {number} x
 * @param {number} y
 */
async function dragMouse(x, y) {
  if (nativeRobot) {
    nativeRobot.dragMouse(x, y);
    return { success: true, x, y };
  }

  await mouseToggle('down', 'left');
  await moveMouseSmooth(x, y, 1.5);
  await mouseToggle('up', 'left');
  return { success: true, x, y };
}

/**
 * Scroll mouse wheel (vertical or horizontal), optionally at (x, y) coordinates.
 * @param {'up'|'down'|'left'|'right'} [direction='down']
 * @param {number|'small'|'medium'|'page'|'large'} [amount=3]
 * @param {number|null} [x=null]
 * @param {number|null} [y=null]
 */
async function mouseScroll(direction = 'down', amount = 3, x = null, y = null) {
  const normDir = String(direction || 'down').toLowerCase();
  const presetMap = { small: 1, medium: 4, page: 8, large: 12 };
  const clicks = Math.max(
    1,
    Math.min(100, Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : (presetMap[String(amount).toLowerCase()] || 3))
  );

  if (x !== null && x !== undefined && y !== null && y !== undefined) {
    await moveMouse(x, y);
  }

  if (nativeRobot && nativeRobot.scrollMouse && (normDir === 'up' || normDir === 'down')) {
    nativeRobot.scrollMouse(0, normDir === 'down' ? -clicks * 120 : clicks * 120);
    return { success: true, direction: normDir, amount: clicks, x, y };
  }

  const isHorizontal = normDir === 'left' || normDir === 'right';
  const flag = isHorizontal ? MOUSE_FLAGS.HWHEEL : MOUSE_FLAGS.WHEEL;
  const sign = normDir === 'down' || normDir === 'left' ? -1 : 1;
  const delta = sign * clicks * 120;
  const script = `
    ${USER32_TYPE_DEFINITION}
    $dw = [BitConverter]::ToUInt32([BitConverter]::GetBytes([int](${delta})), 0);
    [Win32Robot]::mouse_event(${flag}, 0, 0, $dw, 0);
  `;
  await runPowerShell(script);
  return { success: true, direction: normDir, amount: clicks, x, y };
}

/**
 * Type a string of text into the active window
 * @param {string} text
 */
async function typeString(text) {
  if (!text || typeof text !== 'string') return { success: false };

  if (nativeRobot) {
    nativeRobot.typeString(text);
    return { success: true, length: text.length };
  }

  // Escape special SendKeys characters: { } + ^ % ~ ( ) [ ]
  const escaped = text
    .replace(/\{/g, '{{}')
    .replace(/\}/g, '{}}')
    .replace(/\+/g, '{+}')
    .replace(/\^/g, '{^}')
    .replace(/%/g, '{%}')
    .replace(/~/g, '{~}')
    .replace(/\(/g, '{(}')
    .replace(/\)/g, '{)}')
    .replace(/\[/g, '{[}')
    .replace(/\]/g, '{]}')
    .replace(/"/g, '`"');

  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    [System.Windows.Forms.SendKeys]::SendWait("${escaped}");
  `;
  await runPowerShell(script);
  return { success: true, length: text.length };
}

/**
 * Type text with delay between keystrokes
 * @param {string} text
 * @param {number} [cpm=600] - Characters per minute
 */
async function typeStringDelayed(text, cpm = 600) {
  if (nativeRobot && nativeRobot.typeStringDelayed) {
    nativeRobot.typeStringDelayed(text, cpm);
    return { success: true };
  }

  const delayMs = Math.max(10, Math.floor(60000 / (cpm || 600)));
  for (const char of text) {
    await typeString(char);
    await new Promise(r => setTimeout(r, delayMs));
  }
  return { success: true };
}

/**
 * Tap a specific key (e.g. 'enter', 'tab', 'escape', 'backspace', 'down', 'up')
 * @param {string} key
 * @param {string|Array<string>} [modifiers] - 'control', 'alt', 'shift', 'command'
 */
async function keyTap(key, modifiers = []) {
  if (nativeRobot) {
    nativeRobot.keyTap(key, modifiers);
    return { success: true, key, modifiers };
  }

  const keyMap = {
    enter: '{ENTER}',
    return: '{ENTER}',
    tab: '{TAB}',
    escape: '{ESC}',
    esc: '{ESC}',
    backspace: '{BACKSPACE}',
    delete: '{DELETE}',
    up: '{UP}',
    down: '{DOWN}',
    left: '{LEFT}',
    right: '{RIGHT}',
    home: '{HOME}',
    end: '{END}',
    pageup: '{PGUP}',
    pagedown: '{PGDN}',
    f1: '{F1}', f2: '{F2}', f3: '{F3}', f4: '{F4}',
    f5: '{F5}', f6: '{F6}', f7: '{F7}', f8: '{F8}',
    f9: '{F9}', f10: '{F10}', f11: '{F11}', f12: '{F12}',
    space: ' '
  };

  const keyLower = String(key).toLowerCase();
  const sendKey = keyMap[keyLower] || key;

  const mods = Array.isArray(modifiers) ? modifiers : [modifiers].filter(Boolean);
  let prefix = '';
  for (const mod of mods) {
    const m = mod.toLowerCase();
    if (m === 'ctrl' || m === 'control') prefix += '^';
    if (m === 'alt') prefix += '%';
    if (m === 'shift') prefix += '+';
  }

  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    [System.Windows.Forms.SendKeys]::SendWait("${prefix}${sendKey}");
  `;
  await runPowerShell(script);
  return { success: true, key, modifiers: mods };
}

/**
 * Capture full desktop screen or a region, saving to a PNG image file
 * @param {string} [outputPath] - Destination filepath (.png)
 * @param {Object} [bounds] - Optional { x, y, width, height }
 * @returns {Promise<{ path: string, width: number, height: number }>}
 */
async function captureScreen(outputPath = null, bounds = null) {
  const targetPath = outputPath || path.join(os.tmpdir(), `agentic_screenshot_${Date.now()}.png`);

  const script = `
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing;
    $bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds;
    $x = ${bounds?.x !== undefined ? bounds.x : '$bounds.X'};
    $y = ${bounds?.y !== undefined ? bounds.y : '$bounds.Y'};
    $w = ${bounds?.width !== undefined ? bounds.width : '$bounds.Width'};
    $h = ${bounds?.height !== undefined ? bounds.height : '$bounds.Height'};

    $bmp = New-Object System.Drawing.Bitmap($w, $h);
    $g = [System.Drawing.Graphics]::FromImage($bmp);
    $g.CopyFromScreen($x, $y, 0, 0, (New-Object System.Drawing.Size($w, $h)));
    $bmp.Save('${targetPath.replace(/\\/g, '\\\\')}', [System.Drawing.Imaging.ImageFormat]::Png);
    $g.Dispose();
    $bmp.Dispose();
    Write-Output "$w,$h";
  `;

  const output = await runPowerShell(script);
  const [w, h] = output.split(',').map(n => parseInt(n.trim(), 10));

  return {
    path: path.resolve(targetPath),
    width: w || 1920,
    height: h || 1080
  };
}

/**
 * Get active foreground window title
 * @returns {Promise<{ title: string, handle: string }>}
 */
async function getActiveWindow() {
  const script = `
    ${USER32_TYPE_DEFINITION}
    $h = [Win32Robot]::GetForegroundWindow();
    $sb = New-Object System.Text.StringBuilder 256;
    [Win32Robot]::GetWindowText($h, $sb, 256) | Out-Null;
    Write-Output "$h|$($sb.ToString())";
  `;
  const output = await runPowerShellIsolated(script);
  const [h, ...titleParts] = output.split('|');
  return {
    handle: h?.trim() || '0',
    title: titleParts.join('|').trim() || 'Desktop'
  };
}

/**
 * Read text from Windows clipboard
 * @returns {Promise<string>}
 */
async function getClipboard() {
  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    Write-Output ([System.Windows.Forms.Clipboard]::GetText());
  `;
  return await runPowerShell(script);
}

/**
 * Write text to Windows clipboard
 * @param {string} text
 */
async function setClipboard(text) {
  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    [System.Windows.Forms.Clipboard]::SetText('${text.replace(/'/g, "''")}');
  `;
  await runPowerShell(script);
  return { success: true };
}

/**
 * Play a system beep sound
 * @param {number} [freq=750] - Frequency in Hz
 * @param {number} [duration=200] - Duration in ms
 */
async function beep(freq = 750, duration = 200) {
  if (!isWindows) return { success: true };
  const script = `[System.Console]::Beep(${freq}, ${duration});`;
  await runPowerShell(script);
  return { success: true, freq, duration };
}

let nestedExecutor = null;

function setNestedExecutor(executorFn) {
  nestedExecutor = typeof executorFn === 'function' ? executorFn : null;
}

function getByPath(obj, pathStr) {
  if (!obj || typeof pathStr !== 'string') return undefined;
  return pathStr.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function evaluateStepCondition(condition, context) {
  if (condition === undefined || condition === null || condition === 'always') return true;
  if (typeof condition === 'boolean') return condition;
  if (typeof condition === 'string') {
    const c = condition.trim();
    if (c === 'onSuccess' || c === 'prev.success') return Boolean(context.prev?.recovered ?? context.prev?.success);
    if (c === 'onError' || c === 'onFailed' || c === 'onFail' || c === 'prev.failed' || c === 'prev.error') {
      return Boolean(context.prev && !(context.prev.recovered ?? context.prev.success));
    }
    return Boolean(getByPath(context, c));
  }
  if (typeof condition === 'object') {
    const val = condition.path ? getByPath(context, condition.path) : context.prev?.result;
    if ('equals' in condition) return val === condition.equals;
    if ('notEquals' in condition) return val !== condition.notEquals;
    if ('includes' in condition) return String(val ?? '').toLowerCase().includes(String(condition.includes).toLowerCase());
    if ('notIncludes' in condition) return !String(val ?? '').toLowerCase().includes(String(condition.notIncludes).toLowerCase());
    if ('truthy' in condition) return Boolean(getByPath(context, condition.truthy));
    if ('falsy' in condition) return !getByPath(context, condition.falsy);
  }
  return true;
}

function isStepResultFailure(rawResult) {
  if (!rawResult || typeof rawResult !== 'object') return false;
  if (rawResult.success === false || rawResult.ok === false || rawResult.found === false) return true;
  return false;
}

function stripLargeImages(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(stripLargeImages);
  const copy = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v === 'string' && v.length > 500 && ['base64', 'imageBase64', 'screenshot', 'dataUrl'].includes(k)) {
      copy[k] = `[image omitted (${v.length} chars)]`;
    } else {
      copy[k] = v;
    }
  }
  return copy;
}

/**
 * Execute a nested sequence of tool steps with error, failure, retry, and conditional branching.
 * @param {Array<Object>|Object} stepsInput
 * @param {Object} [options]
 */
async function runSequence(stepsInput, options = {}, _state = { depth: 0, count: 0, lastImage: null }) {
  const MAX_DEPTH = 8;
  const MAX_STEPS = 60;
  if (_state.depth > MAX_DEPTH) {
    return { success: false, error: `Maximum nested tool depth (${MAX_DEPTH}) exceeded.`, results: [] };
  }

  const steps = Array.isArray(stepsInput)
    ? stepsInput
    : Array.isArray(stepsInput?.steps)
    ? stepsInput.steps
    : [];
  const opts = !Array.isArray(stepsInput) && stepsInput && typeof stepsInput === 'object' ? { ...stepsInput, ...options } : options;
  const stopOnError = opts.stopOnError !== false;

  const results = [];
  let prev = null;

  for (let i = 0; i < steps.length; i += 1) {
    if (_state.count >= MAX_STEPS) {
      return {
        success: false,
        error: `Maximum nested step count (${MAX_STEPS}) exceeded.`,
        results,
        ...(_state.lastImage || {})
      };
    }

    const step = steps[i];
    if (!step || typeof step !== 'object') continue;

    const cond = step.when ?? step.condition;
    if (!evaluateStepCondition(cond, { prev, results })) {
      const skipped = { step: i, tool: step.tool || 'robot', action: step.action || 'unknown', skipped: true, success: true };
      results.push(skipped);
      continue;
    }

    _state.count += 1;

    // Built-in wait/sleep shorthand
    if (step.action === 'wait' || step.action === 'sleep' || typeof step.waitMs === 'number') {
      const ms = Math.min(Math.max(Number(step.waitMs ?? step.params?.[0] ?? 200) || 0, 0), 15000);
      await new Promise((r) => setTimeout(r, ms));
      prev = { step: i, tool: 'robot', action: 'wait', success: true, result: { waitedMs: ms } };
      results.push(prev);
      continue;
    }

    const toolName = step.tool || 'robot';
    const actionName = step.action;
    const params = Array.isArray(step.params) ? step.params : step.params !== undefined ? [step.params] : [];
    const maxRetries = Math.min(Math.max(Number(step.retries) || 0, 0), 5);
    const retryDelayMs = Math.min(Math.max(Number(step.retryDelayMs) || 250, 0), 5000);

    let stepSuccess = false;
    let stepResult = null;
    let stepError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        if (toolName === 'robot' && actionName === 'runSequence') {
          const nestedRes = await runSequence(params[0], params[1] || {}, {
            depth: _state.depth + 1,
            count: _state.count,
            lastImage: _state.lastImage
          });
          _state.count = Math.max(_state.count, nestedRes._totalSteps || _state.count);
          stepResult = nestedRes;
          stepSuccess = nestedRes.success !== false;
          if (!stepSuccess) stepError = nestedRes.error || 'Nested sequence failed';
        } else if (nestedExecutor) {
          const execRes = await nestedExecutor(toolName, actionName, params);
          stepResult = execRes?.result ?? execRes;
          stepSuccess = execRes?.success !== false && !isStepResultFailure(stepResult);
          if (!stepSuccess) {
            stepError = execRes?.error || stepResult?.error || (stepResult?.found === false ? `${toolName}.${actionName} returned found: false` : `${toolName}.${actionName} failed`);
          }
        } else if (toolName === 'robot' && typeof module.exports[actionName] === 'function') {
          stepResult = await module.exports[actionName](...params);
          stepSuccess = !isStepResultFailure(stepResult);
          if (!stepSuccess) stepError = stepResult?.error || `${actionName} failed`;
        } else {
          throw new Error(`Nested executor unavailable for ${toolName}.${actionName}`);
        }
      } catch (err) {
        stepSuccess = false;
        stepError = err?.message || String(err);
      }

      if (stepSuccess) break;
      if (attempt < maxRetries && retryDelayMs > 0) {
        await new Promise((r) => setTimeout(r, retryDelayMs));
      }
    }

    if (stepResult && typeof stepResult === 'object') {
      const b64 = stepResult.base64 || stepResult.imageBase64 || stepResult.screenshot;
      if (typeof b64 === 'string' && b64.length > 100) {
        _state.lastImage = { screenshot: b64, mimeType: stepResult.mimeType || 'image/png' };
      }
    }

    const entry = {
      step: i,
      tool: toolName,
      action: actionName,
      success: stepSuccess,
      ...(stepSuccess ? { result: stripLargeImages(stepResult) } : { error: stepError, ...(stepResult ? { result: stripLargeImages(stepResult) } : {}) })
    };

    const failBranch = step.onError || step.onFailed || step.onFail;
    if (!stepSuccess && Array.isArray(failBranch) && failBranch.length > 0) {
      const branchRes = await runSequence(
        failBranch,
        { stopOnError },
        { depth: _state.depth + 1, count: _state.count, lastImage: _state.lastImage }
      );
      entry.onError = branchRes;
      stepSuccess = branchRes.success !== false;
      entry.recovered = stepSuccess;
    } else if (stepSuccess && Array.isArray(step.onSuccess) && step.onSuccess.length > 0) {
      const branchRes = await runSequence(
        step.onSuccess,
        { stopOnError },
        { depth: _state.depth + 1, count: _state.count, lastImage: _state.lastImage }
      );
      entry.onSuccess = branchRes;
      if (branchRes.success === false) {
        stepSuccess = false;
        entry.error = branchRes.error || 'onSuccess branch failed';
      }
    }

    prev = entry;
    results.push(entry);

    if (!stepSuccess && !step.continueOnError && stopOnError) {
      return {
        success: false,
        stoppedAtStep: i,
        error: entry.error || stepError || `Step ${i} (${toolName}.${actionName}) failed`,
        results,
        ...(_state.lastImage || {})
      };
    }

    const delayMs = Number(step.delayMs ?? step.waitAfterMs ?? 0);
    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, Math.min(delayMs, 10000)));
    }
  }

  return {
    success: true,
    executedSteps: results.length,
    results,
    ...(_state.lastImage || {})
  };
}

module.exports = {
  // Screen
  getScreenSize,
  captureScreen,

  // Mouse
  getMousePos,
  moveMouse,
  moveMouseSmooth,
  mouseClick,
  mouseToggle,
  dragMouse,
  mouseScroll,

  // Keyboard
  typeString,
  typeStringDelayed,
  keyTap,

  // Windows & System
  getActiveWindow,
  getClipboard,
  setClipboard,
  beep,

  // Nested & conditional sequence execution
  runSequence,
  setNestedExecutor,

  // Driver metadata
  driver: nativeRobot ? 'native-robotjs' : 'windows-powershell-win32',
  isNative: !!nativeRobot,
  runPowerShell,
  runPowerShellIsolated
};

