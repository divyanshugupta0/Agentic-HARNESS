const { spawn } = require('child_process');
const fs = require('fs');

const sessions = new Map();
let seq = 0;

function resolveShell(requestedShell) {
  const isWin = process.platform === 'win32';
  if (isWin) {
    if (requestedShell === 'cmd') {
      return { bin: process.env.ComSpec || 'cmd.exe', args: ['/Q'], label: 'cmd' };
    }
    return {
      bin: 'powershell.exe',
      args: ['-NoLogo', '-NoExit', '-ExecutionPolicy', 'Bypass'],
      label: 'powershell'
    };
  }
  const bash = requestedShell === 'sh' ? '/bin/sh' : process.env.SHELL || '/bin/bash';
  return { bin: bash, args: [], label: requestedShell || 'bash' };
}

function stripAnsi(str) {
  // Remove ANSI CSI / OSC escape sequences, normalize CRLF, and trim trailing table padding
  return String(str || '')
    .replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '')
    .replace(/\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
}

function createTerminalSession({ cwd, shell, onData, onExit } = {}) {
  const id = `term-${++seq}-${Date.now().toString(36)}`;
  const resolvedCwd = cwd && fs.existsSync(cwd) ? cwd : process.cwd();
  const shellSpec = resolveShell(shell);

  const child = spawn(shellSpec.bin, shellSpec.args, {
    cwd: resolvedCwd,
    env: {
      ...process.env,
      TERM: 'dumb',
      NO_COLOR: '1',
      FORCE_COLOR: '0'
    },
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const session = {
    id,
    shell: shellSpec.label,
    cwd: resolvedCwd,
    child,
    listeners: new Set()
  };

  if (typeof onData === 'function') {
    session.listeners.add(onData);
  }

  const broadcast = (chunk, stream) => {
    const clean = stripAnsi(chunk.toString('utf8'));
    if (!clean) return;
    for (const cb of session.listeners) {
      try {
        cb({ id, stream, data: clean });
      } catch (_) {}
    }
  };

  child.stdout.on('data', (chunk) => broadcast(chunk, 'stdout'));
  child.stderr.on('data', (chunk) => broadcast(chunk, 'stderr'));

  child.on('exit', (code) => {
    sessions.delete(id);
    if (typeof onExit === 'function') {
      try {
        onExit({ id, exitCode: code ?? 0 });
      } catch (_) {}
    }
  });

  child.on('error', (err) => {
    broadcast(`\n[Terminal error: ${err.message}]\n`, 'stderr');
  });

  sessions.set(id, session);
  return { id, shell: session.shell, cwd: session.cwd, pid: child.pid };
}

function writeTerminalSession(id, data) {
  const session = sessions.get(id);
  if (!session || !session.child || session.child.killed) {
    return { success: false, error: 'Terminal session not found' };
  }
  try {
    session.child.stdin.write(data);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function interruptTerminalSession(id) {
  const session = sessions.get(id);
  if (!session || !session.child || session.child.killed) {
    return { success: false, error: 'Terminal session not found' };
  }
  try {
    if (process.platform === 'win32') {
      // Write Ctrl+C byte and/or break signal
      session.child.stdin.write('\x03');
    } else {
      session.child.kill('SIGINT');
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

function killTerminalSession(id) {
  const session = sessions.get(id);
  if (!session) return { success: false };
  try {
    if (process.platform === 'win32' && session.child?.pid) {
      spawn('taskkill', ['/PID', String(session.child.pid), '/T', '/F'], { windowsHide: true });
    } else {
      session.child.kill('SIGTERM');
    }
  } catch (_) {}
  sessions.delete(id);
  return { success: true };
}

function subscribeTerminalSession(id, listener) {
  const session = sessions.get(id);
  if (!session) return () => {};
  session.listeners.add(listener);
  return () => session.listeners.delete(listener);
}

module.exports = {
  createTerminalSession,
  writeTerminalSession,
  interruptTerminalSession,
  killTerminalSession,
  subscribeTerminalSession
};

