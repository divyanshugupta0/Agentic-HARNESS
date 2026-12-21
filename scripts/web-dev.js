const fs = require('node:fs');
const http = require('node:http');
const { createRequire } = require('node:module');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');
const backendDir = path.join(rootDir, 'backend');
const electronDir = path.join(rootDir, 'agentic-harness');
const backendRequire = createRequire(path.join(backendDir, 'package.json'));
const dotenv = backendRequire('dotenv');
const backendEnvPath = path.join(backendDir, '.env');
const backendFileEnv = fs.existsSync(backendEnvPath)
  ? dotenv.parse(fs.readFileSync(backendEnvPath))
  : {};
const backendEnv = { ...backendFileEnv, ...process.env };
const services = new Set();
let stopping = false;
let exitCode = 0;

function isPortAvailable(port, host) {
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
      server.close((error) => error ? reject(error) : resolve(true));
    });
  });
}

async function findFrontendPort(preferredPort, host) {
  for (let port = preferredPort; port <= 65535; port += 1) {
    if (await isPortAvailable(port, host)) return port;
  }
  for (let port = 5173; port < preferredPort; port += 1) {
    if (await isPortAvailable(port, host)) return port;
  }
  throw new Error('No available port found for the frontend (checked 5173-65535).');
}

function isFrontendHealthy(port, host) {
  return new Promise((resolve) => {
    const request = http.get({ hostname: host, port, path: '/', timeout: 1500 }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        resolve(
          response.statusCode === 200 &&
          body.includes('app-root') &&
          body.includes('main.jsx')
        );
      });
    });
    request.once('timeout', () => {
      request.destroy();
      resolve(false);
    });
    request.once('error', () => resolve(false));
  });
}

function checkDesktopAuthEndpoint(port) {
  return new Promise((resolve) => {
    const request = http.request({
      hostname: 'localhost',
      port,
      path: '/auth/desktop/start',
      method: 'POST',
      timeout: 1500,
      headers: { 'Content-Type': 'application/json' }
    }, (response) => {
      // An unsupported provider is intentional: a 400 proves that this is the
      // OpenAnchor route without creating a login ticket or starting OAuth.
      response.resume();
      response.once('end', () => resolve(response.statusCode === 400));
    });
    request.once('timeout', () => {
      request.destroy();
      resolve(false);
    });
    request.once('error', () => resolve(false));
    request.end(JSON.stringify({ provider: '__openanchor_startup_probe__' }));
  });
}

async function isBackendHealthy(port) {
  return new Promise((resolve) => {
    const request = http.get({ hostname: 'localhost', port, path: '/health', timeout: 1500 }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        try {
          resolve(response.statusCode === 200 && JSON.parse(body).status === 'ok');
        } catch {
          resolve(false);
        }
      });
    });
    request.once('timeout', () => {
      request.destroy();
      resolve(false);
    });
    request.once('error', () => resolve(false));
  }).then(async (healthy) => healthy && checkDesktopAuthEndpoint(port));
}

function stopServices(code) {
  if (stopping) return;
  stopping = true;
  exitCode = code;
  for (const service of services) {
    if (service.exitCode === null && service.signalCode === null) {
      service.kill('SIGTERM');
    }
  }
}

function startService(name, entry, cwd, args, env) {
  const service = spawn(process.execPath, [entry, ...args], {
    cwd,
    env,
    stdio: 'inherit'
  });
  services.add(service);

  service.once('error', (error) => {
    console.error(`${name} failed to start:`, error);
    stopServices(1);
  });
  service.once('close', (code, signal) => {
    services.delete(service);
    if (!stopping) {
      console.error(`${name} exited unexpectedly (${signal || `code ${code}`}); stopping the other service.`);
      stopServices(1);
    }
    if (stopping && services.size === 0) {
      process.exitCode = exitCode;
    }
  });
}

process.once('SIGINT', () => stopServices(0));
process.once('SIGTERM', () => stopServices(0));

async function main() {
  const configuredOrigin = new URL(backendEnv.FRONTEND_URL || 'http://localhost:5173');
  if (configuredOrigin.protocol !== 'http:') {
    throw new Error('The development frontend must use an http:// FRONTEND_URL.');
  }
  const preferredPort = Number(configuredOrigin.port) || 5173;
  const backendPort = Number(backendEnv.PORT || 3001);
  const frontendAlreadyRunning = await isFrontendHealthy(preferredPort, configuredOrigin.hostname);
  const frontendPort = frontendAlreadyRunning
    ? preferredPort
    : await findFrontendPort(preferredPort, configuredOrigin.hostname);
  const frontendUrl = `http://${configuredOrigin.hostname}:${frontendPort}`;
  const backendRunning = await isBackendHealthy(backendPort);

  if (!backendRunning && !(await isPortAvailable(backendPort, '0.0.0.0'))) {
    throw new Error(
      `Port ${backendPort} is already in use by a service that does not provide OpenAnchor desktop sign-in. ` +
      `Stop that service or set PORT in backend/.env to an available port, then restart the app.`
    );
  }

  if (backendRunning && frontendUrl !== configuredOrigin.origin) {
    throw new Error(
      `The backend is already running with CORS origin ${configuredOrigin.origin}, ` +
      `but the frontend port ${frontendPort} is available. Stop that backend or free its configured frontend port.`
    );
  }

  if (frontendAlreadyRunning) {
    console.log(`Reusing the frontend already running at ${frontendUrl}`);
  } else {
    console.log(`Starting frontend at ${frontendUrl}`);
  }
  if (backendRunning) {
    console.log(`Reusing the healthy authentication backend at http://localhost:${backendPort}`);
  } else {
    console.log('Starting authentication backend...');
    startService(
      'Backend',
      path.join(backendDir, 'src', 'server.js'),
      backendDir,
      [],
      { ...backendEnv, FRONTEND_URL: frontendUrl }
    );
  }

async function waitForFrontend(port, host, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline && !stopping) {
    if (await isFrontendHealthy(port, host)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

function startElectron(frontendUrl, backendPort) {
  let electronBinary;
  try {
    const electronRequire = createRequire(path.join(electronDir, 'package.json'));
    electronBinary = electronRequire('electron');
  } catch {
    const fallback = path.join(
      electronDir,
      'node_modules',
      'electron',
      'dist',
      process.platform === 'win32' ? 'electron.exe' : 'electron'
    );
    if (!fs.existsSync(fallback)) {
      console.warn('Electron binary not found; continuing with web dev servers only.');
      return;
    }
    electronBinary = fallback;
  }

  const electronEnv = {
    ...process.env,
    VITE_DEV_SERVER_URL: frontendUrl,
    AUTH_API_URL: `http://localhost:${backendPort}`
  };
  delete electronEnv.ELECTRON_RUN_AS_NODE;

  console.log(`Launching Electron desktop app (${frontendUrl})...`);
  const electron = spawn(electronBinary, [path.join(electronDir, 'src', 'main', 'main.js')], {
    cwd: electronDir,
    env: electronEnv,
    stdio: 'inherit'
  });
  services.add(electron);
  electron.once('error', (error) => {
    console.error('Electron failed to start:', error);
  });
  electron.once('close', () => {
    services.delete(electron);
  });
}

  if (!frontendAlreadyRunning) {
    const frontendServiceEnv = {
      ...process.env,
      VITE_AUTH_API_URL: process.env.VITE_AUTH_API_URL || backendEnv.VITE_AUTH_API_URL || `http://localhost:${backendPort}`,
      VITE_USER_API_URL: process.env.VITE_USER_API_URL || backendEnv.VITE_USER_API_URL || `http://localhost:${backendPort}`,
      ...Object.fromEntries(
        [
          'VITE_FIREBASE_API_KEY',
          'VITE_FIREBASE_AUTH_DOMAIN',
          'VITE_FIREBASE_PROJECT_ID',
          'VITE_FIREBASE_APP_ID',
          'VITE_FIREBASE_STORAGE_BUCKET',
          'VITE_FIREBASE_MESSAGING_SENDER_ID'
        ].map((key) => [key, process.env[key] || backendEnv[key]]).filter(([, value]) => value)
      )
    };
    startService(
      'Frontend',
      path.join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js'),
      frontendDir,
      ['--host', configuredOrigin.hostname, '--port', String(frontendPort), '--strictPort'],
      frontendServiceEnv
    );
  }

  if (
    process.env.AGENTIC_HARNESS_DESKTOP !== '1'
    && await waitForFrontend(frontendPort, configuredOrigin.hostname)
  ) {
    startElectron(frontendUrl, backendPort);
  }
}

main().catch((error) => {
  console.error('Unable to start the web development services:', error);
  process.exitCode = 1;
});
