const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const updaterDir = path.join(rootDir, 'version updater frontend');
const viteBin = path.join(updaterDir, 'node_modules', 'vite', 'bin', 'vite.js');

let viteProcess = null;
let stopping = false;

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

function isPortAvailable(port, host = '127.0.0.1') {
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

async function findAvailablePort(preferredPort, host = '127.0.0.1') {
  for (let port = preferredPort; port <= 65535; port += 1) {
    if (await isPortAvailable(port, host)) return port;
  }
  throw new Error('No available port found for Version Updater Vite server.');
}

function stop() {
  if (stopping) return;
  stopping = true;
  if (viteProcess && viteProcess.exitCode === null && viteProcess.signalCode === null) {
    viteProcess.kill('SIGTERM');
  }
}

process.once('SIGINT', stop);
process.once('SIGTERM', stop);

async function main() {
  if (!fs.existsSync(viteBin)) {
    throw new Error('Version Updater dependencies are not installed. Run: npm --prefix "version updater frontend" install');
  }

  const preferredPort = Number(process.env.UPDATER_PORT) || readConfiguredPort();
  const port = await findAvailablePort(preferredPort);
  const devUrl = `http://127.0.0.1:${port}`;

  console.log(`Starting standalone Version Updater admin site at ${devUrl} (http://localhost:${port})...`);
  viteProcess = spawn(
    process.execPath,
    [viteBin, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: updaterDir,
      env: process.env,
      stdio: 'inherit'
    }
  );

  viteProcess.once('error', (error) => {
    console.error('Version Updater Vite server failed to start:', error);
    process.exitCode = 1;
  });

  viteProcess.once('close', (code) => {
    if (!stopping && code) {
      process.exitCode = code;
    }
  });
}

main().catch((error) => {
  console.error('Unable to start Version Updater admin site:', error.message || error);
  process.exitCode = 1;
});
