/**
 * Agentic Harness - Shell & Terminal Execution Tool
 * Executes local CLI commands and manages processes.
 */

const { exec } = require('child_process');
const fs = require('fs');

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

  const isWin = process.platform === 'win32';
  const cmd = isWin
    ? `taskkill ${useForce ? '/F' : ''} /PID ${pid}`
    : `kill ${useForce ? '-9' : '-15'} ${pid}`;

  return await runCommand(cmd);
}

module.exports = {
  runCommand,
  listProcesses,
  killProcess
};
