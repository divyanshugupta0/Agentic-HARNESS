const fs = require('node:fs');
const http = require('node:http');
const { createRequire } = require('node:module');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const updaterDir = path.join(rootDir, 'version updater frontend');
const electronDir = path.join(rootDir, 'agentic-harness');
const viteBin = path.join(updaterDir, 'node_modules', 'vite', 'bin', 'vite.js');
const electronMain = path.join(electronDir, 'src', 'main', 'main.js');

const children = new Set();
let stopping = false;
let exitCode = 0;

function readConfiguredPort() {
  const configPath = path.join(updaterDir, 'vite.config.js');
  if (fs.existsSync(configPath)) {
    const content = fs.readFileSync(configPath, 'utf8');
    const match = content.match(/port\s*:\s*(\d+)/);
    if (match) {
      const port = Number(match[1]);
      if (Number.isInteger(port) && port > 0 && port <= 65535) return port;
    }
  }
  return 5174;
}

function isPortAvailable(port, host = 'localhost') {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE' || error.code === 'EACCES') {
        resolve(false);
      } else {
        reject(error);
      }
    });
    server.listen(port, host, () => {
      server.close((error) => (error ? reject(error) : resolve(true)));
    });
  });
}

async function findAvailablePort(preferredPort, host = 'localhost') {
  for (let port = preferredPort; port <= 65535; port += 1) {
    if (await isPortAvailable(port, host)) return port;
  }
  throw new Error('No available port found for Version Updater Vite server.');
}

function isUpdaterHealthy(port, host = 'localhost') {
  return new Promise((resolve) => {
    const req = http.get({ hostname: host, port, path: '/', timeout: 1500 }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        resolve(res.statusCode === 200 && body.includes('/src/main.js'));
      });
    });
    req.once('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.once('error', () => resolve(false));
  });
}

async function waitForServer(port, host = 'localhost', timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline && !stopping) {
    if (await isUpdaterHealthy(port, host)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

function stopAll(code = 0) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill('SIGTERM');
    }
  }
  if (children.size === 0) {
    process.exitCode = exitCode;
  }
}

function resolveElectronBinary() {
  try {
    const electronRequire = createRequire(path.join(electronDir, 'package.json'));
    return electronRequire('electron');
  } catch {
    const fallback = path.join(
      electronDir,
      'node_modules',
      'electron',
      'dist',
      process.platform === 'win32' ? 'electron.exe' : 'electron'
    );
    if (fs.existsSync(fallback)) return fallback;
    throw new Error('Electron binary not found in agentic-harness/node_modules. Run npm --prefix agentic-harness install.');
  }
}

process.once('SIGINT', () => stopAll(0));
process.once('SIGTERM', () => stopAll(0));

async function main() {
  if (!fs.existsSync(viteBin)) {
    throw new Error('Version Updater dependencies are not installed. Run: cd "version updater frontend" && npm install');
  }

  const preferredPort = Number(process.env.UPDATER_PORT) || readConfiguredPort();
  const alreadyRunning = await isUpdaterHealthy(preferredPort);
  const port = alreadyRunning ? preferredPort : await findAvailablePort(preferredPort);
  const devUrl = `http://localhost:${port}`;

  if (alreadyRunning) {
    console.log(`Reusing Version Updater Vite server at ${devUrl}`);
  } else {
    console.log(`Starting Version Updater Vite server at ${devUrl}...`);
    const vite = spawn(
      process.execPath,
      [viteBin, '--host', 'localhost', '--port', String(port), '--strictPort'],
      {
        cwd: updaterDir,
        env: process.env,
        stdio: 'inherit'
      }
    );
    children.add(vite);

    vite.once('error', (error) => {
      console.error('Version Updater Vite server failed to start:', error);
      stopAll(1);
    });

    vite.once('close', (code) => {
      children.delete(vite);
      if (!stopping) {
        console.error(`Version Updater Vite server exited unexpectedly (code ${code}).`);
        stopAll(code || 1);
      } else if (children.size === 0) {
        process.exitCode = exitCode;
      }
    });

    const ready = await waitForServer(port);
    if (!ready) {
      if (!stopping) {
        console.error(`Timed out waiting for Version Updater Vite server at ${devUrl}.`);
        stopAll(1);
      }
      return;
    }
  }

  const electronBinary = resolveElectronBinary();
  const electronEnv = {
    ...process.env,
    VITE_DEV_SERVER_URL: devUrl
  };
  delete electronEnv.ELECTRON_RUN_AS_NODE;

  console.log(`Launching Electron with Version Updater (${devUrl})...`);
  const electron = spawn(electronBinary, [electronMain], {
    cwd: electronDir,
    env: electronEnv,
    stdio: 'inherit'
  });
  children.add(electron);

  electron.once('error', (error) => {
    console.error('Electron failed to launch:', error);
    stopAll(1);
  });

  electron.once('close', (code) => {
    children.delete(electron);
    if (!stopping) {
      stopAll(code || 0);
    } else if (children.size === 0) {
      process.exitCode = exitCode;
    }
  });
}

main().catch((error) => {
  console.error('Unable to start Version Updater desktop environment:', error.message || error);
  stopAll(1);
});
