/**
 * Agentic Harness - Shell & Terminal Execution Tool
 * Executes local CLI commands and manages processes.
 */

const { exec, spawn } = require('child_process');
const fs = require('fs');

const backgroundTasks = new Map();
let nextTaskCounter = 1;
const MAX_TASK_OUTPUT = 64 * 1024;

/**
 * Execute a shell command with security validation
 * @param {string} cmd - Command string
 * @param {Object} [options]
 * @param {number} [options.timeoutMs=30000] - Execution timeout
 * @param {string} [options.cwd] - Working directory
 * @returns {Promise<{ stdout: string, stderr: string, exitCode: number, durationMs: number }>}
 */
async function runCommand(cmdOrObj, options = {}) {
  const isObj = cmdOrObj && typeof cmdOrObj === 'object' && !Array.isArray(cmdOrObj);
  const cmd = isObj
    ? (cmdOrObj.cmd ?? cmdOrObj.command ?? cmdOrObj.script ?? '')
    : cmdOrObj;
  const opts = isObj ? { ...cmdOrObj, ...(options || {}) } : (options || {});

  const timeoutMs = opts.timeoutMs || 30000;
  const requestedCwd = opts.cwd;
  const cwd = requestedCwd && fs.existsSync(requestedCwd) ? requestedCwd : process.cwd();

  // 3. Local execution
  const startTime = Date.now();
  return new Promise((resolve, reject) => {
    const child = exec(
      cmd,
      {
        cwd,
        timeout: timeoutMs,
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true
      },
      (err, stdout, stderr) => {
        const durationMs = Date.now() - startTime;
        if (err && err.killed) {
          return reject(new Error(`Command timed out after ${timeoutMs}ms`));
        }

        resolve({
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          exitCode: err ? (err.code || 1) : 0,
          durationMs
        });
      }
    );
    if (typeof opts.onOutput === 'function') {
      child.stdout?.on('data', (chunk) => opts.onOutput({ stream: 'stdout', data: chunk.toString('utf8') }));
      child.stderr?.on('data', (chunk) => opts.onOutput({ stream: 'stderr', data: chunk.toString('utf8') }));
    }
  });
}

/**
 * List running processes on the system
 * @returns {Promise<Array<{ pid: number, name: string, memory: string }>>}
 */
async function listProcesses() {
  const isWin = process.platform === 'win32';
  const cmd = isWin
    ? 'tasklist /FO CSV /NH'
    : 'ps -eo pid,comm,%mem --sort=-%mem';

  const res = await runCommand(cmd);
  const lines = res.stdout.split('\n').filter(Boolean);

  if (isWin) {
    return lines.slice(0, 50).map(line => {
      const parts = line.split('","').map(p => p.replace(/"/g, '').trim());
      return {
        name: parts[0] || 'unknown',
        pid: parseInt(parts[1], 10) || 0,
        session: parts[2] || '',
        memory: parts[4] || ''
      };
    });
  }

  return lines.slice(1, 51).map(line => {
    const parts = line.trim().split(/\s+/);
    return {
      pid: parseInt(parts[0], 10) || 0,
      name: parts[1] || 'unknown',
      memory: parts[2] ? `${parts[2]}%` : ''
    };
  });
}

/**
 * Terminate a process by PID
 * @param {number} pid
 * @param {boolean} [force=false]
 */
async function killProcess(pidOrObj, force = false) {
  const isObj = pidOrObj && typeof pidOrObj === 'object';
  const pid = Number(isObj ? pidOrObj.pid : pidOrObj);
  const useForce = isObj && pidOrObj.force !== undefined ? Boolean(pidOrObj.force) : Boolean(force);
  if (!Number.isFinite(pid) || pid <= 0) {
    throw new Error('Valid numeric PID is required');
  }
  if (pid === process.pid || pid === process.ppid) {
    throw new Error('Blocked: Cannot kill OpenAnchor\'s own process.');
  }

  const isWin = process.platform === 'win32';
  const cmd = isWin
    ? `taskkill ${useForce ? '/F' : ''} /PID ${pid}`
    : `kill ${useForce ? '-9' : '-15'} ${pid}`;

  return await runCommand(cmd);
}

/**
 * Start a long-running command in the background (dev servers, watchers, builds).
 */
async function startBackgroundCommand(cmdOrObj, options = {}) {
  const isObj = cmdOrObj && typeof cmdOrObj === 'object' && !Array.isArray(cmdOrObj);
  const cmd = isObj ? (cmdOrObj.cmd ?? cmdOrObj.command ?? cmdOrObj.script ?? '') : cmdOrObj;
  const opts = isObj ? { ...cmdOrObj, ...(options || {}) } : (options || {});
  if (!cmd || !String(cmd).trim()) {
    throw new Error('Command string is required');
  }

  const requestedCwd = opts.cwd;
  const cwd = requestedCwd && fs.existsSync(requestedCwd) ? requestedCwd : process.cwd();
  const taskId = `task_${nextTaskCounter++}_${Date.now()}`;
  const child = spawn(String(cmd), {
    cwd,
    shell: true,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const entry = {
    taskId,
    command: String(cmd),
    cwd,
    pid: child.pid || null,
    status: 'running',
    exitCode: null,
    stdout: '',
    stderr: '',
    startedAt: Date.now(),
    endedAt: null,
    process: child
  };
  const appendOut = (key, chunk) => {
    entry[key] = (entry[key] + chunk.toString('utf8')).slice(-MAX_TASK_OUTPUT);
  };
  child.stdout?.on('data', (c) => appendOut('stdout', c));
  child.stderr?.on('data', (c) => appendOut('stderr', c));
  child.on('error', (err) => {
    entry.status = 'failed';
    entry.endedAt = Date.now();
    appendOut('stderr', `\n${err?.message || err}`);
  });
  child.on('exit', (code) => {
    if (entry.status === 'running') {
      entry.status = code === 0 ? 'completed' : 'failed';
    }
    entry.exitCode = code;
    entry.endedAt = Date.now();
  });

  backgroundTasks.set(taskId, entry);
  return {
    success: true,
    taskId,
    pid: entry.pid,
    command: entry.command,
    cwd: entry.cwd,
    status: entry.status
  };
}

function getCommandStatus(taskIdOrObj) {
  const taskId = typeof taskIdOrObj === 'object' ? taskIdOrObj?.taskId : taskIdOrObj;
  const entry = backgroundTasks.get(taskId);
  if (!entry) {
    return { success: false, error: `Unknown background task: ${taskId}` };
  }
  return {
    success: true,
    taskId: entry.taskId,
    command: entry.command,
    pid: entry.pid,
    status: entry.status,
    exitCode: entry.exitCode,
    durationMs: (entry.endedAt || Date.now()) - entry.startedAt,
    stdout: entry.stdout.slice(-8000),
    stderr: entry.stderr.slice(-4000)
  };
}

/** Wait for a tracked background command to finish without blocking the UI thread. */
async function waitForCommand(taskIdOrOptions, options = {}) {
  const isObject = taskIdOrOptions && typeof taskIdOrOptions === 'object' && !Array.isArray(taskIdOrOptions);
  const taskId = isObject ? taskIdOrOptions.taskId : taskIdOrOptions;
  const opts = isObject ? { ...taskIdOrOptions, ...(options || {}) } : (options || {});
  const requestedTimeout = Number(opts.timeoutMs);
  const requestedPoll = Number(opts.pollMs);
  const timeoutMs = Number.isFinite(requestedTimeout) && requestedTimeout > 0
    ? Math.min(requestedTimeout, 60 * 60 * 1000)
    : 15 * 60 * 1000;
  const pollMs = Number.isFinite(requestedPoll) && requestedPoll > 0
    ? Math.min(Math.max(requestedPoll, 250), 5000)
    : 1000;
  const startedAt = Date.now();
  const deadline = startedAt + timeoutMs;

  while (true) {
    const status = getCommandStatus(taskId);
    if (!status.success || status.status !== 'running') {
      return { ...status, waitedMs: Date.now() - startedAt, waitTimedOut: false };
    }
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) {
      return { ...status, waitedMs: Date.now() - startedAt, waitTimedOut: true };
    }
    await new Promise((resolve) => setTimeout(resolve, Math.min(pollMs, remainingMs)));
  }
}

function sendCommandInput(taskIdOrObj, inputArg) {
  const isObj = taskIdOrObj && typeof taskIdOrObj === 'object';
  const taskId = isObj ? taskIdOrObj.taskId : taskIdOrObj;
  const input = isObj ? (taskIdOrObj.input ?? '') : (inputArg ?? '');
  const entry = backgroundTasks.get(taskId);
  if (!entry) return { success: false, error: `Unknown background task: ${taskId}` };
  if (entry.status !== 'running' || !entry.process?.stdin?.writable) {
    return { success: false, error: `Task ${taskId} is not accepting input (status: ${entry.status}).` };
  }
  entry.process.stdin.write(String(input));
  return { success: true, taskId };
}

async function killBackgroundCommand(taskIdOrObj) {
  const taskId = typeof taskIdOrObj === 'object' ? taskIdOrObj?.taskId : taskIdOrObj;
  const entry = backgroundTasks.get(taskId);
  if (!entry) return { success: false, error: `Unknown background task: ${taskId}` };
  if (entry.status === 'running') {
    entry.status = 'killed';
    entry.endedAt = Date.now();
    try {
      if (process.platform === 'win32' && entry.pid) {
        await runCommand(`taskkill /F /T /PID ${entry.pid}`).catch(() => {});
      } else {
        entry.process.kill('SIGTERM');
      }
    } catch (_) {}
  }
  return { success: true, taskId, status: entry.status };
}

function listBackgroundCommands() {
  return Array.from(backgroundTasks.values()).map((e) => ({
    taskId: e.taskId,
    command: e.command,
    pid: e.pid,
    status: e.status,
    exitCode: e.exitCode,
    durationMs: (e.endedAt || Date.now()) - e.startedAt
  }));
}

module.exports = {
  runCommand,
  listProcesses,
  killProcess,
  startBackgroundCommand,
  getCommandStatus,
  waitForCommand,
  sendCommandInput,
  killBackgroundCommand,
  listBackgroundCommands
};
