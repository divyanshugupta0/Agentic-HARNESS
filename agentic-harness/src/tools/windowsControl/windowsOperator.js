/**
 * Agentic Harness - Full Windows Human Operator Tool
 * Provides complete human-like desktop access and computer-use capabilities:
 * mouse navigation, clicks, drag-and-drop, typing, system hotkeys (Win+R, Alt+Tab, Ctrl+C/V),
 * application launching/closing, window management, screen perception, and text-to-speech.
 */

const path = require('path');
const os = require('os');
const fs = require('fs');
const {
  runPowerShell: runPersistentPowerShell,
  runPowerShellIsolated,
  getActiveWindow: getActiveWindowFast
} = require('./robot');

const isWindows = process.platform === 'win32';

/**
 * Execute PowerShell script via shared persistent worker (compiles Win32 types once)
 */
async function runPowerShell(script) {
  if (!isWindows) {
    throw new Error('Windows Operator requires Windows OS.');
  }
  return await runPersistentPowerShell(script);
}

// C# Win32 User32 & GDI interop definition (guarded in PowerShell so worker restarts are always safe)
const WIN32_OPERATOR_CORE = `
if (-not ('WinHumanCore' -as [type])) {
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Drawing;
using System.Drawing.Imaging;

public class WinHumanCore {
    [DllImport("user32.dll")]
    public static extern bool SetProcessDPIAware();

    [DllImport("user32.dll")]
    public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint dwData, int dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, int dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern bool SetCursorPos(int X, int Y);

    [DllImport("user32.dll")]
    public static extern bool GetCursorPos(out POINT lpPoint);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll")]
    public static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
    public static extern int GetWindowText(IntPtr hWnd, System.Text.StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    public static extern IntPtr SendMessage(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    [DllImport("user32.dll")]
    public static extern IntPtr GetDC(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern int ReleaseDC(IntPtr hWnd, IntPtr hDC);

    [DllImport("gdi32.dll")]
    public static extern IntPtr CreateCompatibleDC(IntPtr hdc);

    [DllImport("gdi32.dll")]
    public static extern IntPtr CreateCompatibleBitmap(IntPtr hdc, int nWidth, int nHeight);

    [DllImport("gdi32.dll")]
    public static extern IntPtr SelectObject(IntPtr hdc, IntPtr hgdiobj);

    [DllImport("gdi32.dll")]
    public static extern bool BitBlt(IntPtr hdcDest, int nXDest, int nYDest, int nWidth, int nHeight, IntPtr hdcSrc, int nXSrc, int nYSrc, int dwRop);

    [DllImport("gdi32.dll")]
    public static extern bool DeleteDC(IntPtr hdc);

    [DllImport("gdi32.dll")]
    public static extern bool DeleteObject(IntPtr hObject);

    [StructLayout(LayoutKind.Sequential)]
    public struct POINT {
        public int X;
        public int Y;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }
}
"@ -ReferencedAssemblies System.Drawing;
try { [WinHumanCore]::SetProcessDPIAware() | Out-Null } catch {}
}
`;

// Virtual-Key codes dictionary for reliable human hotkey simulation
const VK_MAP = {
  // Modifiers
  win: 0x5B,
  windows: 0x5B,
  lwin: 0x5B,
  rwin: 0x5C,
  ctrl: 0x11,
  control: 0x11,
  alt: 0x12,
  menu: 0x12,
  shift: 0x10,

  // Common controls
  enter: 0x0D,
  return: 0x0D,
  esc: 0x1B,
  escape: 0x1B,
  tab: 0x09,
  space: 0x20,
  backspace: 0x08,
  delete: 0x2E,
  del: 0x2E,
  insert: 0x2D,
  home: 0x24,
  end: 0x23,
  pageup: 0x21,
  pagedown: 0x22,
  up: 0x26,
  down: 0x28,
  left: 0x25,
  right: 0x27,

  // Function keys
  f1: 0x70, f2: 0x71, f3: 0x72, f4: 0x73, f5: 0x74, f6: 0x75,
  f7: 0x76, f8: 0x77, f9: 0x78, f10: 0x79, f11: 0x7A, f12: 0x7B,

  // Letters (A-Z: 0x41 - 0x5A)
  a: 0x41, b: 0x42, c: 0x43, d: 0x44, e: 0x45, f: 0x46, g: 0x47,
  h: 0x48, i: 0x49, j: 0x4A, k: 0x4B, l: 0x4C, m: 0x4D, n: 0x4E,
  o: 0x4F, p: 0x50, q: 0x51, r: 0x52, s: 0x53, t: 0x54, u: 0x55,
  v: 0x56, w: 0x57, x: 0x58, y: 0x59, z: 0x5A,

  // Numbers (0-9: 0x30 - 0x39)
  '0': 0x30, '1': 0x31, '2': 0x32, '3': 0x33, '4': 0x34,
  '5': 0x35, '6': 0x36, '7': 0x37, '8': 0x38, '9': 0x39
};

const MOUSE_FLAGS = {
  LEFT_DOWN: 0x02,
  LEFT_UP: 0x04,
  RIGHT_DOWN: 0x08,
  RIGHT_UP: 0x10,
  MIDDLE_DOWN: 0x20,
  MIDDLE_UP: 0x40,
  WHEEL: 0x0800,
  HWHEEL: 0x01000
};

// --- MOUSE & CURSOR INTERACTIONS (LIKE HUMAN) ---

/**
 * Move cursor smoothly like a human hand
 * @param {number} targetX
 * @param {number} targetY
 * @param {number} [speed=1]
 */
async function moveMouseSmooth(targetX, targetY, speed = 1) {
  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    ${WIN32_OPERATOR_CORE}
    $start = [System.Windows.Forms.Cursor]::Position;
    $endX = ${Math.round(targetX)}; $endY = ${Math.round(targetY)};
    $steps = ${Math.max(12, Math.floor(25 / (speed || 1)))};
    for ($i = 1; $i -le $steps; $i++) {
      $curX = [int]($start.X + (($endX - $start.X) * $i / $steps));
      $curY = [int]($start.Y + (($endY - $start.Y) * $i / $steps));
      [WinHumanCore]::SetCursorPos($curX, $curY);
      Start-Sleep -Milliseconds 6;
    }
  `;
  // Cursor movement must not wait behind a slow screen/UIA command on the
  // persistent worker. This isolated call is bounded and still uses the real
  // Windows pointer, with the interpolation above providing visible motion.
  await runPowerShellIsolated(script, 5000);
  return { success: true, x: targetX, y: targetY };
}

function buildSelfCloseClickGuardPs() {
  return `
    $fg = [WinHumanCore]::GetForegroundWindow();
    if ($fg -ne [IntPtr]::Zero) {
      [uint32]$fgPid = 0;
      [WinHumanCore]::GetWindowThreadProcessId($fg, [ref]$fgPid) | Out-Null;
      $sb = New-Object System.Text.StringBuilder 256;
      [WinHumanCore]::GetWindowText($fg, $sb, 256) | Out-Null;
      $fgTitle = $sb.ToString().ToLowerInvariant();
      $isOwn = ($fgPid -eq ${process.pid}) -or $fgTitle.Contains('openanchor') -or $fgTitle.Contains('agentic harness') -or $fgTitle.Contains('agentic-harness');
      if ($isOwn) {
        $wr = New-Object WinHumanCore+RECT;
        $pt = New-Object WinHumanCore+POINT;
        if ([WinHumanCore]::GetWindowRect($fg, [ref]$wr) -and [WinHumanCore]::GetCursorPos([ref]$pt)) {
          if ($pt.Y -ge $wr.Top -and $pt.Y -le ($wr.Top + 48) -and $pt.X -ge ($wr.Right - 56) -and $pt.X -le $wr.Right) {
            Write-Output "BLOCKED_SELF_CLOSE";
            exit 0;
          }
        }
      }
    }
  `;
}

function isOwnAppWindowInfo(active) {
  const lower = String(active?.title || '').toLowerCase();
  const procLower = String(active?.processName || '').toLowerCase();
  return (
    active?.processId === process.pid ||
    lower.includes('openanchor') ||
    lower.includes('agentic harness') ||
    lower.includes('agentic-harness') ||
    procLower === 'electron' ||
    procLower === 'openanchor'
  );
}

/**
 * Click at specific coordinates or current position
 * @param {number} [x]
 * @param {number} [y]
 * @param {'left'|'right'|'middle'} [button='left']
 */
async function click(x = null, y = null, button = 'left') {
  const hasCoordinates = x !== null && y !== null;
  if (hasCoordinates && (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y)))) {
    throw new Error('Click coordinates must be finite numbers.');
  }

  let down = MOUSE_FLAGS.LEFT_DOWN;
  let up = MOUSE_FLAGS.LEFT_UP;
  if (button === 'right') {
    down = MOUSE_FLAGS.RIGHT_DOWN;
    up = MOUSE_FLAGS.RIGHT_UP;
  } else if (button === 'middle') {
    down = MOUSE_FLAGS.MIDDLE_DOWN;
    up = MOUSE_FLAGS.MIDDLE_UP;
  }

  const guardPs = button === 'left' ? buildSelfCloseClickGuardPs() : '';
  const moveCursorPs = hasCoordinates
    ? `[WinHumanCore]::SetCursorPos(${Math.round(Number(x))}, ${Math.round(Number(y))}) | Out-Null;`
    : '';
  const script = `
    ${WIN32_OPERATOR_CORE}
    ${moveCursorPs}
    ${guardPs}
    [WinHumanCore]::mouse_event(${down}, 0, 0, 0, 0);
    Start-Sleep -Milliseconds 35;
    [WinHumanCore]::mouse_event(${up}, 0, 0, 0, 0);
  `;
  const out = await runPowerShell(script);
  if (String(out || '').includes('BLOCKED_SELF_CLOSE')) {
    throw new Error('Blocked: Click targets OpenAnchor\'s own window close button.');
  }
  return { success: true, button, x, y };
}

/**
 * Double click at coordinates or current position
 */
async function doubleClick(x = null, y = null) {
  const hasCoordinates = x !== null && y !== null;
  if (hasCoordinates && (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y)))) {
    throw new Error('Double-click coordinates must be finite numbers.');
  }

  const moveCursorPs = hasCoordinates
    ? `[WinHumanCore]::SetCursorPos(${Math.round(Number(x))}, ${Math.round(Number(y))}) | Out-Null;`
    : '';
  const script = `
    ${WIN32_OPERATOR_CORE}
    ${moveCursorPs}
    ${buildSelfCloseClickGuardPs()}
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_DOWN}, 0, 0, 0, 0);
    Start-Sleep -Milliseconds 25;
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_UP}, 0, 0, 0, 0);
    Start-Sleep -Milliseconds 50;
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_DOWN}, 0, 0, 0, 0);
    Start-Sleep -Milliseconds 25;
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_UP}, 0, 0, 0, 0);
  `;
  const out = await runPowerShell(script);
  if (String(out || '').includes('BLOCKED_SELF_CLOSE')) {
    throw new Error('Blocked: Double-click targets OpenAnchor\'s own window close button.');
  }
  return { success: true, action: 'doubleClick', x, y };
}

/**
 * Right-click (context menu) at coordinates or current position
 */
async function rightClick(x = null, y = null) {
  return await click(x, y, 'right');
}

/**
 * Human drag-and-drop from start coordinates to end coordinates
 */
async function dragAndDrop(fromX, fromY, toX, toY, speed = 1) {
  await moveMouseSmooth(fromX, fromY, 2);
  const script = `
    ${WIN32_OPERATOR_CORE}
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_DOWN}, 0, 0, 0, 0);
  `;
  await runPowerShell(script);
  await moveMouseSmooth(toX, toY, speed);
  const releaseScript = `
    ${WIN32_OPERATOR_CORE}
    Start-Sleep -Milliseconds 50;
    [WinHumanCore]::mouse_event(${MOUSE_FLAGS.LEFT_UP}, 0, 0, 0, 0);
  `;
  await runPowerShell(releaseScript);
  return { success: true, from: { x: fromX, y: fromY }, to: { x: toX, y: toY } };
}

/**
 * Scroll mouse wheel (vertical or horizontal), optionally at specific (x, y) coordinates.
 * @param {'down'|'up'|'left'|'right'|Object} [direction='down']
 * @param {number|'small'|'medium'|'page'|'large'} [amount=3]
 * @param {number|null} [x=null]
 * @param {number|null} [y=null]
 */
async function scroll(direction = 'down', amount = 3, x = null, y = null) {
  let dir = direction;
  let amt = amount;
  let tx = x;
  let ty = y;
  if (direction && typeof direction === 'object' && !Array.isArray(direction)) {
    dir = direction.direction || 'down';
    amt = direction.amount ?? direction.clicks ?? 3;
    tx = direction.x ?? x;
    ty = direction.y ?? y;
  }
  const normDir = String(dir || 'down').toLowerCase();
  const presetMap = { small: 1, medium: 4, page: 8, large: 12 };
  const clicks = Math.max(
    1,
    Math.min(100, Number.isFinite(Number(amt)) ? Math.round(Number(amt)) : (presetMap[String(amt).toLowerCase()] || 3))
  );
  if (tx !== null && tx !== undefined && ty !== null && ty !== undefined) {
    await moveMouseSmooth(tx, ty, 1);
  }
  const isHorizontal = normDir === 'left' || normDir === 'right';
  const flag = isHorizontal ? MOUSE_FLAGS.HWHEEL : MOUSE_FLAGS.WHEEL;
  const sign = normDir === 'down' || normDir === 'left' ? -1 : 1;
  const delta = sign * clicks * 120;
  const script = `
    ${WIN32_OPERATOR_CORE}
    $dw = [BitConverter]::ToUInt32([BitConverter]::GetBytes([int](${delta})), 0);
    [WinHumanCore]::mouse_event(${flag}, 0, 0, $dw, 0);
  `;
  await runPowerShell(script);
  return { success: true, direction: normDir, clicks, x: tx, y: ty };
}

async function scrollAt(x, y, direction = 'down', amount = 3) {
  return await scroll(direction, amount, x, y);
}

// --- KEYBOARD & SYSTEM HOTKEYS (LIKE HUMAN) ---

/**
 * Press a combination of keys together (e.g. ['win', 'r'], ['ctrl', 'c'], ['alt', 'tab'], ['alt', 'f4'])
 * Uses native Win32 keybd_event API for 100% reliable hardware-level hotkeys.
 * @param {...string} keys - e.g. ('win', 'r') or ('ctrl', 'shift', 'esc')
 */
async function pressHotkey(...keys) {
  const keyList = keys
    .flat(Infinity)
    .flatMap((k) => String(k).toLowerCase().split('+').map((s) => s.trim()).filter(Boolean));
  const vkCodes = keyList.map(k => VK_MAP[k]).filter(Boolean);

  if (vkCodes.length === 0) {
    throw new Error(`Unrecognized hotkey combination: [${keyList.join(' + ')}]`);
  }

  const isCloseCombo =
    (keyList.includes('alt') && keyList.includes('f4')) ||
    (keyList.includes('ctrl') && (keyList.includes('w') || keyList.includes('q')));
  if (isCloseCombo) {
    const active = await getActiveWindowFast();
    if (isOwnAppWindowInfo(active)) {
      throw new Error(`Blocked: Hotkey [${keyList.join(' + ')}] would close OpenAnchor's own window.`);
    }
  }

  // Generate C# down calls in order, then up calls in reverse order
  const downCalls = vkCodes.map(vk => `[WinHumanCore]::keybd_event(${vk}, 0, 0, 0);`).join('\n');
  const upCalls = [...vkCodes].reverse().map(vk => `[WinHumanCore]::keybd_event(${vk}, 0, 2, 0);`).join('\n');

  const script = `
    ${WIN32_OPERATOR_CORE}
    ${downCalls}
    Start-Sleep -Milliseconds 60;
    ${upCalls}
  `;
  await runPowerShell(script);
  return { success: true, hotkey: keyList.join(' + ') };
}

/**
 * Type text like a human typing on a physical keyboard
 * @param {string} text
 * @param {number} [delayMs=15] - Delay between characters
 */
async function type(text, delayMs = 15) {
  if (!text) return { success: true };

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
 * Click on an input box and type text into it
 */
async function clickAndType(x, y, text) {
  await click(x, y);
  await new Promise(r => setTimeout(r, 100));
  return await type(text);
}

// Common Human System Shortcuts
const openStartMenu = async () => pressHotkey('win');
const openRunDialog = async () => pressHotkey('win', 'r');
const showDesktop = async () => pressHotkey('win', 'd');
const switchApp = async () => pressHotkey('alt', 'tab');
const copy = async () => pressHotkey('ctrl', 'c');
const paste = async () => pressHotkey('ctrl', 'v');
const selectAll = async () => pressHotkey('ctrl', 'a');
const save = async () => pressHotkey('ctrl', 's');
const closeActiveWindow = async () => {
  const active = await getActiveWindow();
  if (isOwnAppWindowInfo(active)) {
    throw new Error('Security Violation: Agent is strictly prohibited from closing its own application window via Alt+F4.');
  }
  return pressHotkey('alt', 'f4');
};
const openTaskManager = async () => pressHotkey('ctrl', 'shift', 'esc');

// --- APPLICATION & WINDOW MANAGEMENT (LIKE HUMAN) ---

/**
 * Launch any Windows application or executable by name or path
 * @param {string} appNameOrPath - e.g. 'notepad', 'chrome', 'calc', 'explorer', 'cmd', or full path
 * @param {string} [args=''] - Command line arguments
 */
const UWP_URI_ALIASES = {
  whatsapp: 'whatsapp:',
  spotify: 'spotify:',
  settings: 'ms-settings:',
  calculator: 'calc:',
  store: 'ms-windows-store:',
  mail: 'mailto:',
  calendar: 'outlookcal:'
};

const APP_EXECUTABLE_ALIASES = {
  'microsoft edge': 'msedge',
  edge: 'msedge',
  'google chrome': 'chrome',
  chrome: 'chrome',
  'visual studio code': 'code',
  'vs code': 'code'
};

async function launchApp(appNameOrPath, args = '') {
  if (Array.isArray(appNameOrPath)) appNameOrPath = appNameOrPath[0];
  if (appNameOrPath && typeof appNameOrPath === 'object') {
    appNameOrPath = appNameOrPath.name || appNameOrPath.app || appNameOrPath.path || '';
  }
  const rawName = String(appNameOrPath || '').trim();
  if (!rawName) {
    throw new Error('Application name or path is required');
  }
  const normalizedName = rawName.toLowerCase();
  const mapped = UWP_URI_ALIASES[normalizedName] || APP_EXECUTABLE_ALIASES[normalizedName] || rawName;
  const safePath = mapped.replace(/"/g, '`"');
  const argPart = args ? ` -ArgumentList "${String(args).replace(/"/g, '`"')}"` : '';
  const script = `
    $target = "${safePath}";
    if ($target -eq 'msedge') {
      $edgePaths = @(
        (Join-Path \${env:ProgramFiles(x86)} 'Microsoft\\Edge\\Application\\msedge.exe'),
        (Join-Path $env:ProgramFiles 'Microsoft\\Edge\\Application\\msedge.exe')
      );
      $edgePath = $edgePaths | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1;
      if ($edgePath) { $target = $edgePath; }
    }
    Start-Process -FilePath $target${argPart} -ErrorAction Stop;
    Start-Sleep -Milliseconds 900;
    Write-Output "LAUNCHED";
  `;
  await runPowerShell(script);
  return { success: true, app: mapped };
}

/**
 * Open any file, folder, or web URL using the default Windows application
 * (Equivalent to human double-clicking a file in Windows Explorer)
 * @param {string} target - Path to file, folder, or URL
 */
async function openWithDefault(target) {
  const script = `
    Start-Process -FilePath "${target.replace(/"/g, '`"')}";
  `;
  await runPowerShell(script);
  return { success: true, target };
}

/**
 * Gracefully close a window (sends WM_CLOSE like human clicking the 'X' button)
 * Protected against self-termination.
 * @param {string} windowTitleQuery
 */
async function closeWindow(windowTitleQuery) {
  const queryLower = String(windowTitleQuery || '').trim().toLowerCase();
  if (!queryLower) {
    throw new Error('closeWindow requires a non-empty windowTitleQuery.');
  }
  if (queryLower.includes('openanchor') || queryLower.includes('agentic harness') || queryLower.includes('agentic-harness') || queryLower === 'electron') {
    throw new Error(`Security Violation: Agent is strictly prohibited from closing its own application window ("${windowTitleQuery}").`);
  }

  const script = `
    Add-Type -AssemblyName UIAutomationClient;
    ${WIN32_OPERATOR_CORE}
    $query = "${String(windowTitleQuery).replace(/"/g, '`"')}";
    $root = [System.Windows.Automation.AutomationElement]::RootElement;
    $all = $root.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition);
    foreach ($w in $all) {
      $wPid = $w.Current.ProcessId;
      if ($wPid -eq ${process.pid}) { continue; }
      $wName = [string]$w.Current.Name;
      $wProc = (Get-Process -Id $wPid -ErrorAction SilentlyContinue).ProcessName;
      if ($wName -like "*openanchor*" -or $wName -like "*agentic harness*" -or $wProc -eq "electron" -or $wProc -eq "OpenAnchor") { continue; }
      if ($wName -like "*$query*" -or $wProc -like "*$query*") {
        $h = [IntPtr]$w.Current.NativeWindowHandle;
        [WinHumanCore]::SendMessage($h, 0x0010, [IntPtr]0, [IntPtr]0); # 0x0010 = WM_CLOSE
        Write-Output "CLOSED";
        exit 0;
      }
    }
    Write-Output "NOT_FOUND";
  `;
  const output = await runPowerShell(script);
  return { success: output === 'CLOSED', query: windowTitleQuery };
}

/**
 * Maximize, minimize, or restore a window
 * @param {string} windowTitleQuery
 * @param {'maximize'|'minimize'|'restore'} [action='maximize']
 */
async function setWindowState(windowTitleQuery, action = 'maximize') {
  const cmdMap = {
    maximize: 3, // SW_MAXIMIZE
    minimize: 6, // SW_MINIMIZE
    restore: 9   // SW_RESTORE
  };
  const flag = cmdMap[action] || 3;

  const script = `
    Add-Type -AssemblyName UIAutomationClient;
    ${WIN32_OPERATOR_CORE}
    $query = "${windowTitleQuery.replace(/"/g, '`"')}";
    $root = [System.Windows.Automation.AutomationElement]::RootElement;
    $all = $root.FindAll([System.Windows.Automation.TreeScope]::Children, [System.Windows.Automation.Condition]::TrueCondition);
    foreach ($w in $all) {
      if ($w.Current.Name -like "*$query*" -or (Get-Process -Id $w.Current.ProcessId -ErrorAction SilentlyContinue).ProcessName -like "*$query*") {
        $h = [IntPtr]$w.Current.NativeWindowHandle;
        [WinHumanCore]::ShowWindow($h, ${flag});
        [WinHumanCore]::SetForegroundWindow($h);
        Write-Output "SUCCESS";
        exit 0;
      }
    }
    Write-Output "NOT_FOUND";
  `;
  const output = await runPowerShell(script);
  return { success: output === 'SUCCESS', action, query: windowTitleQuery };
}

/**
 * Switch focus to a specific window
 * @param {string} windowTitleQuery
 */
async function switchWindow(windowTitleQuery) {
  return await setWindowState(windowTitleQuery, 'restore');
}

// --- EYES & PERCEPTION ---

let seeScreenWorkerReady = false;

/**
 * Capture screen UI elements & OCR text with exact system-cursor (x, y) pixel coordinates.
 * Returns compact text-only perception by default so any LLM can click exact pixels via robot/windowsOperator.
 * @param {string|Object} [optionsOrPath] - Optional outputPath string or { outputPath, includeImage, maxElements, maxOcrLines, maxOcrWords }
 * @returns {Promise<Object>}
 */
async function seeScreen(optionsOrPath = null, yArg = null, wArg = null, hArg = null, extraOpts = {}) {
  let opts = {};
  if (typeof optionsOrPath === 'number' && typeof yArg === 'number' && typeof wArg === 'number' && typeof hArg === 'number') {
    opts = { ...(extraOpts && typeof extraOpts === 'object' ? extraOpts : {}), region: { x: optionsOrPath, y: yArg, width: wArg, height: hArg } };
  } else if (Array.isArray(optionsOrPath) && optionsOrPath.length >= 4) {
    opts = { ...(extraOpts && typeof extraOpts === 'object' ? extraOpts : {}), region: { x: optionsOrPath[0], y: optionsOrPath[1], width: optionsOrPath[2], height: optionsOrPath[3] } };
  } else if (typeof optionsOrPath === 'string') {
    opts = { outputPath: optionsOrPath, includeImage: true };
  } else if (optionsOrPath && typeof optionsOrPath === 'object') {
    opts = optionsOrPath;
  }

  const rawReg = opts.region || (Number.isFinite(Number(opts.width)) && Number.isFinite(Number(opts.height))
    ? { x: opts.x ?? opts.left ?? 0, y: opts.y ?? opts.top ?? 0, width: opts.width, height: opts.height }
    : null);
  const explicitRegion = rawReg && Number.isFinite(Number(rawReg.width)) && Number.isFinite(Number(rawReg.height)) && Number(rawReg.width) > 4 && Number(rawReg.height) > 4
    ? {
        x: Math.round(Number(rawReg.x ?? rawReg.left ?? 0)),
        y: Math.round(Number(rawReg.y ?? rawReg.top ?? 0)),
        width: Math.round(Number(rawReg.width)),
        height: Math.round(Number(rawReg.height))
      }
    : null;
  const windowQuery = typeof opts.windowQuery === 'string' ? opts.windowQuery.trim() : '';
  const escapedWinQuery = windowQuery.replace(/'/g, "''");

  const outputPath = opts.outputPath || null;
  const includeImage = Boolean(opts.includeImage || outputPath);
  // A screenshot plus UI Automation is usually sufficient for a visual model;
  // OCR is optional there because it is the most expensive part of perception.
  const includeOcr = opts.includeOcr === undefined ? !includeImage : Boolean(opts.includeOcr);
  const maxElements = Number.isFinite(Number(opts.maxElements)) ? Math.max(10, Math.min(200, Number(opts.maxElements))) : includeImage ? 60 : 80;
  const maxOcrLines = Number.isFinite(Number(opts.maxOcrLines)) ? Math.max(10, Math.min(200, Number(opts.maxOcrLines))) : includeImage ? 50 : 100;
  const maxOcrWords = Number.isFinite(Number(opts.maxOcrWords)) ? Math.max(10, Math.min(500, Number(opts.maxOcrWords))) : includeImage ? 80 : 160;
  const includeRaw = Boolean(opts.includeRaw);
  const targetPath = outputPath || (includeImage ? path.join(os.tmpdir(), `human_eye_${Date.now()}.jpg`) : '');
  const escapedPath = targetPath.replace(/'/g, "''");

  const initSeeScreenScript = `
    ${WIN32_OPERATOR_CORE}
    if (-not $script:seeScreenReady) {
      Add-Type -AssemblyName System.Windows.Forms, System.Drawing, UIAutomationClient, UIAutomationTypes, System.Runtime.WindowsRuntime
      [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
      [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
      [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
      $script:asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
        $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'
      })[0]
      $script:ocrEngine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
      function global:Await-ScreenWinRT($op, $type) {
        $t = $script:asTaskGeneric.MakeGenericMethod($type).Invoke($null, @($op))
        $t.Wait(); return $t.Result
      }
      $script:seeScreenReady = $true
    }
  `;

  const regionSetupPs = `
    $screenBounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $regX = $screenBounds.Left
    $regY = $screenBounds.Top
    $regW = $screenBounds.Width
    $regH = $screenBounds.Height
    $targetHwnd = [WinHumanCore]::GetForegroundWindow()
    if ('${escapedWinQuery}' -ne '') {
      $matchedProc = Get-Process | Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero -and ($_.MainWindowTitle -like '*${escapedWinQuery}*' -or $_.ProcessName -like '*${escapedWinQuery}*') } | Select-Object -First 1
      if ($matchedProc) {
        $targetHwnd = $matchedProc.MainWindowHandle
        $wRect = New-Object WinHumanCore+RECT
        if ([WinHumanCore]::GetWindowRect($targetHwnd, [ref]$wRect)) {
          $rx = [Math]::Max($screenBounds.Left, $wRect.Left)
          $ry = [Math]::Max($screenBounds.Top, $wRect.Top)
          $rr = [Math]::Min($screenBounds.Right, $wRect.Right)
          $rb = [Math]::Min($screenBounds.Bottom, $wRect.Bottom)
          if ($rr -gt $rx -and $rb -gt $ry) {
            $regX = $rx; $regY = $ry; $regW = ($rr - $rx); $regH = ($rb - $ry)
          }
        }
      }
    }
    ${explicitRegion ? `
    $rx = [Math]::Max($screenBounds.Left, ${explicitRegion.x})
    $ry = [Math]::Max($screenBounds.Top, ${explicitRegion.y})
    $rr = [Math]::Min($screenBounds.Right, ${explicitRegion.x + explicitRegion.width})
    $rb = [Math]::Min($screenBounds.Bottom, ${explicitRegion.y + explicitRegion.height})
    if ($rr -gt $rx -and $rb -gt $ry) {
      $regX = $rx; $regY = $ry; $regW = ($rr - $rx); $regH = ($rb - $ry)
    }` : ''}
  `;

  const uiaScript = `
    ${initSeeScreenScript}
    ${regionSetupPs}
    $c = [System.Windows.Forms.Cursor]::Position
    $fh = $targetHwnd
    $sb = New-Object System.Text.StringBuilder 256
    [WinHumanCore]::GetWindowText($fh, $sb, 256) | Out-Null
    $ui = New-Object System.Collections.ArrayList
    $seen = New-Object System.Collections.Generic.HashSet[string]
    $regRight = $regX + $regW
    $regBottom = $regY + $regH
    try {
      if ($fh -ne [IntPtr]::Zero) {
        $rEl = [System.Windows.Automation.AutomationElement]::FromHandle($fh)
        if ($rEl) {
          $wk = [System.Windows.Automation.TreeWalker]::ControlViewWalker
          $ok = @('Button','Edit','Hyperlink','MenuItem','TabItem','CheckBox','RadioButton','ComboBox','ListItem','TreeItem')
          $q = New-Object System.Collections.Generic.Queue[object]
          $q.Enqueue(@{ e = $rEl; d = 0 })
          $sw = [System.Diagnostics.Stopwatch]::StartNew(); $v = 0
          while ($q.Count -gt 0 -and $ui.Count -lt ${maxElements} -and $v -lt 250 -and $sw.ElapsedMilliseconds -lt 800) {
            $it = $q.Dequeue(); $el = $it.e; $dp = $it.d; $v++
            try {
              $p = $el.Current
              if (-not $p.IsOffscreen) {
                $ct = $p.ControlType.ProgrammaticName -replace '^ControlType\\.', ''
                if ($ok -contains $ct) {
                  $nm = ($p.Name -replace '\\s+', ' ').Trim()
                  if ($nm) {
                    if ($nm.Length -gt 60) { $nm = $nm.Substring(0, 60) }
                    $rc = $p.BoundingRectangle
                    if (-not $rc.IsEmpty -and $rc.Width -ge 4 -and $rc.Height -ge 4) {
                      $cx = [int][Math]::Round($rc.Left + $rc.Width / 2.0)
                      $cy = [int][Math]::Round($rc.Top + $rc.Height / 2.0)
                      if ($cx -ge $regX -and $cy -ge $regY -and $cx -le $regRight -and $cy -le $regBottom -and $seen.Add("$ct|$nm|$cx|$cy")) {
                        [void]$ui.Add(@{ type = $ct; name = $nm; x = $cx; y = $cy })
                      }
                    }
                  }
                }
                if ($dp -lt 9) {
                  $ch = $wk.GetFirstChild($el); $sc = 0
                  while ($null -ne $ch -and $sc -lt 40) { $q.Enqueue(@{ e = $ch; d = ($dp + 1) }); $ch = $wk.GetNextSibling($ch); $sc++ }
                }
              }
            } catch {}
          }
        }
      }
    } catch {}
    Write-Output ('__UIA_JSON__' + (@{ x = $regX; y = $regY; w = $regW; h = $regH; sw = $screenBounds.Width; sh = $screenBounds.Height; cx = $c.X; cy = $c.Y; win = $sb.ToString().Trim(); ui = @($ui) } | ConvertTo-Json -Depth 4 -Compress))
  `;

  const ocrScript = `
    ${initSeeScreenScript}
    ${regionSetupPs}
    $ocr = New-Object System.Collections.ArrayList
    $ocrWords = New-Object System.Collections.ArrayList
    $capErr = $null
    $ocrErr = $null
    $bmp = New-Object System.Drawing.Bitmap($regW, $regH)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    try {
      $g.CopyFromScreen([System.Drawing.Point]::new($regX, $regY), [System.Drawing.Point]::Empty, [System.Drawing.Size]::new($regW, $regH))
    } catch {
      try {
        $hdcSrc = [WinHumanCore]::GetDC([IntPtr]::Zero)
        $hdcDest = [WinHumanCore]::CreateCompatibleDC($hdcSrc)
        $hBmp = [WinHumanCore]::CreateCompatibleBitmap($hdcSrc, $regW, $regH)
        $hOld = [WinHumanCore]::SelectObject($hdcDest, $hBmp)
        $okBlt = [WinHumanCore]::BitBlt($hdcDest, 0, 0, $regW, $regH, $hdcSrc, $regX, $regY, 0x00CC0020)
        [WinHumanCore]::SelectObject($hdcDest, $hOld) | Out-Null
        [WinHumanCore]::DeleteDC($hdcDest) | Out-Null
        [WinHumanCore]::ReleaseDC([IntPtr]::Zero, $hdcSrc) | Out-Null
        if ($okBlt) {
          $bmp.Dispose()
          $bmp = [System.Drawing.Image]::FromHbitmap($hBmp)
        } else {
          $capErr = $_.Exception.Message
        }
        [WinHumanCore]::DeleteObject($hBmp) | Out-Null
      } catch {
        $capErr = $_.Exception.Message
      }
    } finally { $g.Dispose() }
    if (${includeOcr ? '$true' : '$false'} -and -not $capErr -and $script:ocrEngine) {
      try {
        $ms = New-Object System.IO.MemoryStream; $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Bmp); $by = $ms.ToArray(); $ms.Dispose()
        $ras = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
        $wr = New-Object Windows.Storage.Streams.DataWriter($ras); $wr.WriteBytes($by); $wr.StoreAsync().GetResults() | Out-Null; $wr.DetachStream() | Out-Null; $wr.Dispose(); $ras.Seek(0)
        $dec = Await-ScreenWinRT ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $sbmp = Await-ScreenWinRT ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $res = Await-ScreenWinRT ($script:ocrEngine.RecognizeAsync($sbmp)) ([Windows.Media.Ocr.OcrResult])
        $sbmp.Dispose(); $ras.Dispose()
        foreach ($ln in $res.Lines) {
          if ($ocr.Count -ge ${maxOcrLines}) { break }
          $tx = ($ln.Text -replace '\\s+', ' ').Trim()
          if (-not $tx) { continue }
          if ($tx.Length -gt 80) { $tx = $tx.Substring(0, 80) }
          $x0 = 99999; $y0 = 99999; $x1 = 0; $y1 = 0
          foreach ($word in $ln.Words) {
            $r = $word.BoundingRect
            if ($r.Width -le 0 -or $r.Height -le 0) { continue }
            if ($r.X -lt $x0) { $x0 = $r.X }; if ($r.Y -lt $y0) { $y0 = $r.Y }
            if ($r.X + $r.Width -gt $x1) { $x1 = $r.X + $r.Width }; if ($r.Y + $r.Height -gt $y1) { $y1 = $r.Y + $r.Height }
            $wordText = ($word.Text -replace '\\s+', ' ').Trim()
            if ($wordText -and $ocrWords.Count -lt ${maxOcrWords}) {
              $left = [int][Math]::Floor($regX + $r.X); $top = [int][Math]::Floor($regY + $r.Y)
              $right = [int][Math]::Ceiling($regX + $r.X + $r.Width); $bottom = [int][Math]::Ceiling($regY + $r.Y + $r.Height)
              [void]$ocrWords.Add(@{
                id = $ocrWords.Count + 1; lineId = $ocr.Count + 1; text = $wordText
                x = [int][Math]::Round($regX + $r.X + $r.Width / 2.0)
                y = [int][Math]::Round($regY + $r.Y + $r.Height / 2.0)
                bounds = @{ x = $left; y = $top; width = ($right - $left); height = ($bottom - $top) }
              })
            }
          }
          if ($x1 -gt $x0 -and $y1 -gt $y0) {
            $left = [int][Math]::Floor($regX + $x0); $top = [int][Math]::Floor($regY + $y0)
            $right = [int][Math]::Ceiling($regX + $x1); $bottom = [int][Math]::Ceiling($regY + $y1)
            [void]$ocr.Add(@{
              id = $ocr.Count + 1; text = $tx
              x = [int][Math]::Round(($left + $right) / 2.0); y = [int][Math]::Round(($top + $bottom) / 2.0)
              bounds = @{ x = $left; y = $top; width = ($right - $left); height = ($bottom - $top) }
            })
          }
        }
      } catch { $ocrErr = $_.Exception.Message }
    } elseif (${includeOcr ? '$true' : '$false'} -and -not $capErr) {
      $ocrErr = 'Windows OCR engine is unavailable.'
    }
    if (${includeImage ? '$true' : '$false'} -and -not $capErr -and '${escapedPath}') {
      try {
        $out = $bmp
        if ($regW -gt 1280) {
          $nh = [int][Math]::Round($regH * (1280.0 / $regW)); $out = New-Object System.Drawing.Bitmap(1280, $nh)
          $sg = [System.Drawing.Graphics]::FromImage($out); $sg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::Bilinear; $sg.DrawImage($bmp, 0, 0, 1280, $nh); $sg.Dispose(); $bmp.Dispose()
        }
        $jc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
        $ep = New-Object System.Drawing.Imaging.EncoderParameters(1); $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, 72L)
        $out.Save('${escapedPath}', $jc, $ep); $ep.Dispose(); $out.Dispose()
      } catch { try { $bmp.Dispose() } catch {} }
    } else { $bmp.Dispose() }
    Write-Output ('__OCR_JSON__' + (@{ err = $capErr; ocrErr = $ocrErr; ocr = @($ocr); words = @($ocrWords) } | ConvertTo-Json -Depth 6 -Compress))
  `;

  // Do not serialize two heavyweight perception scripts behind the shared
  // PowerShell worker. A stuck UIA/OCR request is killed at the deadline and
  // cannot block unrelated input calls queued on that worker.
  const [uiaResult, ocrResult] = await Promise.allSettled([
    runPowerShellIsolated(uiaScript, 8000),
    includeOcr || includeImage
      ? runPowerShellIsolated(ocrScript, 10000)
      : Promise.resolve('__OCR_JSON__{}')
  ]);
  const uiaOut = uiaResult.status === 'fulfilled' ? uiaResult.value : '';
  const ocrOut = ocrResult.status === 'fulfilled' ? ocrResult.value : '';
  let uia = {};
  let ocr = {};
  const uIdx = uiaOut.indexOf('__UIA_JSON__');
  if (uIdx !== -1) { try { uia = JSON.parse(uiaOut.slice(uIdx + 12).trim()); } catch (_) {} }
  const oIdx = ocrOut.indexOf('__OCR_JSON__');
  if (oIdx !== -1) { try { ocr = JSON.parse(ocrOut.slice(oIdx + 12).trim()); } catch (_) {} }

  const parsed = {
    origin: { x: uia.x || 0, y: uia.y || 0 },
    width: uia.w,
    height: uia.h,
    screenWidth: uia.sw || uia.w || 1920,
    screenHeight: uia.sh || uia.h || 1080,
    cursor: { x: uia.cx || 0, y: uia.cy || 0 },
    activeWindow: uia.win || '',
    captureError: ocr.err || ocr.ocrErr || (ocrResult.status === 'rejected' ? ocrResult.reason?.message : null) ||
      (uiaResult.status === 'rejected' ? uiaResult.reason?.message : null) || null,
    uiElements: uia.ui || [],
    ocrLines: ocr.ocr || [],
    ocrWords: ocr.words || []
  };

  const width = parsed.width || 1920;
  const height = parsed.height || 1080;
  const origin = parsed.origin || { x: 0, y: 0 };
  const cursor = parsed.cursor || { x: 0, y: 0 };
  const activeWindow = parsed.activeWindow || '';
  const uiElements = Array.isArray(parsed.uiElements) ? parsed.uiElements : [];
  const ocrLines = Array.isArray(parsed.ocrLines) ? parsed.ocrLines : [];
  const ocrWords = Array.isArray(parsed.ocrWords) ? parsed.ocrWords : [];

  const isRegionMode = Boolean(explicitRegion || windowQuery);
  const scopeLabel = isRegionMode
    ? `Region: ${width}x${height} at (${origin.x},${origin.y}) (Screen: ${parsed.screenWidth}x${parsed.screenHeight})`
    : `Screen: ${width}x${height} at (${origin.x},${origin.y})`;

  const textLines = [
    `${scopeLabel} | Coordinates are absolute desktop pixels | Cursor: (${cursor.x},${cursor.y}) | ActiveWindow: "${activeWindow}"`
  ];
  if (parsed.captureError) {
    textLines.push(`CaptureNote: ${parsed.captureError}`);
  }
  if (uiElements.length > 0) {
    textLines.push('UI Elements (exact click x,y):');
    for (const el of uiElements.slice(0, 40)) {
      textLines.push(`- ${el.type} "${el.name}" @ (${el.x},${el.y})`);
    }
  }
  if (ocrLines.length > 0) {
    textLines.push('OCR text lines (use word targets below; line centers can fall between words):');
    for (const line of ocrLines.slice(0, 30)) {
      textLines.push(`- [L${line.id}] "${line.text}" bounds (${line.bounds.x},${line.bounds.y},${line.bounds.width},${line.bounds.height})`);
    }
  }
  if (ocrWords.length > 0) {
    textLines.push('OCR word targets (click at the word center x,y; bounds are x,y,width,height):');
    for (const word of ocrWords.slice(0, includeImage ? 60 : 100)) {
      textLines.push(`- [W${word.id}, L${word.lineId}] "${word.text}" @ (${word.x},${word.y}) bounds (${word.bounds.x},${word.bounds.y},${word.bounds.width},${word.bounds.height})`);
    }
  }

  let base64 = '';
  const resolvedPath = targetPath ? path.resolve(targetPath) : '';
  if (includeImage && resolvedPath && fs.existsSync(resolvedPath)) {
    try {
      base64 = fs.readFileSync(resolvedPath).toString('base64');
      if (!outputPath) fs.unlinkSync(resolvedPath);
    } catch (_) {}
  }

  return {
    ...(outputPath ? { path: resolvedPath } : {}),
    width,
    height,
    origin,
    cursor,
    activeWindow,
    mode: includeImage ? 'text+image' : 'text-only-uia-ocr',
    screenText: textLines.join('\n'),
    ...(includeRaw ? { uiElements: uiElements.slice(0, 60), ocrLines, ocrWords } : {}),
    uiElementsCount: uiElements.length,
    ocrLinesCount: ocrLines.length,
    ocrWordsCount: ocrWords.length,
    ...(includeImage && base64 ? { mimeType: 'image/jpeg', base64 } : {})
  };
}

async function seeScreenRegion(x, y, width, height, options = {}) {
  return await seeScreen({ ...(options && typeof options === 'object' ? options : {}), region: { x, y, width, height } });
}

/**
 * Get active foreground window title
 */
async function getActiveWindow() {
  return getActiveWindowFast();
}

// --- SYSTEM VOICE & NOTIFICATION ---

/**
 * Speak text out loud through Windows Text-to-Speech (SAPI TTS)
 * @param {string} text
 * @param {number} [rate=0] - Speech rate from -10 to 10
 */
async function speak(text, rate = 0) {
  const safeText = text.replace(/"/g, '`"');
  const script = `
    Add-Type -AssemblyName System.Speech;
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer;
    $synth.Rate = ${rate};
    $synth.Speak("${safeText}");
  `;
  await runPowerShell(script);
  return { success: true, spoken: text };
}

/**
 * Display a native Windows message box or toast notification
 * @param {string} title
 * @param {string} message
 */
async function notify(title, message) {
  const script = `
    Add-Type -AssemblyName System.Windows.Forms;
    [System.Windows.Forms.MessageBox]::Show("${message.replace(/"/g, '`"')}", "${title.replace(/"/g, '`"')}");
  `;
  await runPowerShell(script);
  return { success: true };
}

// --- HIGH-LEVEL HUMAN WORKFLOW RUNNER ---

/** Run an ordered sequence of visible desktop actions from one tool call. */
async function runHumanWorkflow(input = [], options = {}) {
  const steps = Array.isArray(input) ? input : input?.steps;
  if (!Array.isArray(steps) || steps.length === 0) {
    throw new Error('runHumanWorkflow requires a non-empty steps array');
  }
  const maxSteps = Math.min(Math.max(Number(options.maxSteps ?? input?.maxSteps) || 60, 1), 100);
  if (steps.length > maxSteps) {
    throw new Error(`Workflow has ${steps.length} steps; the maximum is ${maxSteps}`);
  }
  const stopOnError = options.stopOnError ?? input?.stopOnError ?? true;
  const results = [];
  const wait = async (rawMs) => {
    const ms = Math.min(Math.max(Number(rawMs) || 0, 0), 15000);
    if (ms > 0) await new Promise((resolve) => setTimeout(resolve, ms));
    return ms;
  };
  const namedArgs = (step, action) => {
    switch (action) {
      case 'launchApp': return [step.app || step.target, step.args];
      case 'moveMouseSmooth': return [step.x, step.y, step.speed];
      case 'click': return [step.x, step.y, step.button];
      case 'doubleClick': case 'rightClick': return [step.x, step.y];
      case 'dragAndDrop': return [step.fromX, step.fromY, step.toX, step.toY, step.speed];
      case 'scroll': return [step.direction, step.amount ?? step.clicks, step.x, step.y];
      case 'scrollAt': return [step.x, step.y, step.direction, step.amount];
      case 'clickAndType': return [step.x, step.y, step.text];
      case 'type': return [step.text, step.keyDelayMs ?? step.charDelayMs];
      case 'pressHotkey': return [step.keys || step.hotkey];
      case 'openWithDefault': return [step.target];
      case 'closeWindow': case 'switchWindow': case 'focusWindow': case 'getActiveWindow': return [step.window];
      case 'setWindowState': return [step.window, step.state];
      case 'seeScreen': return [step.options || step.outputPath];
      case 'seeScreenRegion': return [step.x, step.y, step.width, step.height, step.options];
      case 'speak': return [step.text, step.rate];
      case 'notify': return [step.title, step.text || step.message];
      default: return [];
    }
  };
  const allowedActions = new Set([
    'launchApp', 'moveMouseSmooth', 'click', 'doubleClick', 'rightClick', 'dragAndDrop',
    'scroll', 'scrollAt', 'clickAndType', 'type', 'pressHotkey', 'openWithDefault',
    'closeWindow', 'setWindowState', 'switchWindow', 'openStartMenu', 'openRunDialog',
    'showDesktop', 'switchApp', 'copy', 'paste', 'selectAll', 'save', 'closeActiveWindow',
    'focusWindow',
    'openTaskManager', 'seeScreen', 'seeScreenRegion', 'getActiveWindow', 'speak', 'notify', 'wait'
  ]);

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    const action = step?.action;
    if (!step || typeof step !== 'object' || !allowedActions.has(action)) {
      const error = `Unsupported workflow action at step ${i + 1}: ${action || '(missing action)'}`;
      if (stopOnError && step?.continueOnError !== true) {
        return { success: false, stoppedAtStep: i + 1, stepsExecuted: results.length, error, trace: results };
      }
      results.push({ step: i + 1, action: action || null, success: false, error });
      continue;
    }

    const waitBeforeMs = await wait(step.waitBeforeMs ?? step.delayBeforeMs);
    try {
      let result;
      if (action === 'wait') {
        const waitedMs = await wait(step.ms ?? step.waitMs ?? 1000);
        result = { waitedMs };
      } else {
        const fn = module.exports[action];
        const params = Array.isArray(step.params)
          ? step.params
          : action !== 'launchApp' && Array.isArray(step.args)
          ? step.args
          : namedArgs(step, action);
        if (typeof fn !== 'function') throw new Error(`Workflow action is unavailable: ${action}`);
        result = await fn(...params);
      }
      const waitAfterMs = await wait(step.waitAfterMs ?? step.delayMs);
      results.push({ step: i + 1, action, success: true, waitBeforeMs, waitAfterMs, result });
    } catch (err) {
      const error = err?.message || String(err);
      results.push({ step: i + 1, action, success: false, waitBeforeMs, error });
      if (stopOnError && step.continueOnError !== true) {
        return { success: false, stoppedAtStep: i + 1, stepsExecuted: results.length, error, trace: results };
      }
    }
  }

  const success = results.every((entry) => entry.success);
  return { success, stepsExecuted: results.length, trace: results };
}

module.exports = {
  // Mouse
  moveMouseSmooth,
  click,
  doubleClick,
  rightClick,
  dragAndDrop,
  scroll,
  scrollAt,
  clickAndType,

  // Keyboard & Hotkeys
  type,
  typeString: type,
  pressHotkey,
  keyTap: pressHotkey,
  openStartMenu,
  openRunDialog,
  showDesktop,
  switchApp,
  copy,
  paste,
  selectAll,
  save,
  closeActiveWindow,
  openTaskManager,

  // Windows & App Lifecycle
  launchApp,
  openWithDefault,
  closeWindow,
  setWindowState,
  switchWindow,
  focusWindow: switchWindow,

  // Perception
  seeScreen,
  seeScreenRegion,
  getActiveWindow,

  // Speech & Notify
  speak,
  notify,

  // Workflow engine
  runHumanWorkflow
};
