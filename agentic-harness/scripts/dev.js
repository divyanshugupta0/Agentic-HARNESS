const { spawn, execSync } = require('node:child_process');
const { createRequire } = require('node:module');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '../..');
const frontendDir = path.join(rootDir, 'frontend');
const backendDir = path.join(rootDir, 'backend');
const backendRequire = createRequire(path.join(backendDir, 'package.json'));
const dotenv = backendRequire('dotenv');
const backendEnvPath = path.join(backendDir, '.env');
const backendFileEnv = fs.existsSync(backendEnvPath)
  ? dotenv.parse(fs.readFileSync(backendEnvPath))
  : {};
const frontendEnv = ['.env', '.env.local', '.env.development', '.env.development.local']
  .reduce((result, fileName) => {
    const envPath = path.join(frontendDir, fileName);
    return fs.existsSync(envPath) ? { ...result, ...dotenv.parse(fs.readFileSync(envPath)) } : result;
  }, {});
const runtimeEnv = { ...backendFileEnv, ...process.env };
runtimeEnv.AGENTIC_HARNESS_DESKTOP = '1';
const configuredFrontendUrl = new URL(runtimeEnv.FRONTEND_URL || 'http://localhost:5173');
const frontendUrl = configuredFrontendUrl.origin;
const backendPort = Number(runtimeEnv.PORT || 3001);

function get(url) {
  return new Promise((resolve) => {
    const request = http.get(url, { timeout: 1000 }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => {
        body += chunk;
      });
      response.on('end', () => resolve({ status: response.statusCode, body }));
    });
    request.once('timeout', () => {
      request.destroy();
      resolve(null);
    });
    request.once('error', () => resolve(null));
  });
}

async function waitForServices(timeoutMs = 30000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const [frontend, backend] = await Promise.all([
      get(frontendUrl),
      get(`http://localhost:${backendPort}/health`)
    ]);
    const frontendReady =
      frontend?.status === 200 &&
      frontend.body.includes('app-root') &&
      frontend.body.includes('main.jsx');
    let backendReady = false;
    try {
      backendReady = backend?.status === 200 && JSON.parse(backend.body).status === 'ok';
    } catch {}
    if (frontendReady && backendReady) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Frontend and authentication backend did not become ready in time.');
}

async function main() {
  console.log('Building the frontend for Electron...');
  execSync('npm run build', { stdio: 'inherit', cwd: frontendDir });

  const serviceManager = spawn(
    process.execPath,
    [path.join(rootDir, 'scripts', 'web-dev.js')],
    { cwd: rootDir, env: runtimeEnv, stdio: 'inherit' }
  );
  serviceManager.once('error', (error) => {
    console.error('Unable to start frontend/backend services:', error);
  });

  try {
    await waitForServices();
  } catch (error) {
    serviceManager.kill();
    throw error;
  }

  let electronBinary;
  try {
    electronBinary = require('electron');
  } catch {
    electronBinary = path.join(__dirname, '../node_modules/electron/dist/electron.exe');
  }

  const electronEnv = { ...runtimeEnv };
  delete electronEnv.ELECTRON_RUN_AS_NODE;
  electronEnv.VITE_DEV_SERVER_URL = frontendUrl;
  electronEnv.AUTH_API_URL = runtimeEnv.AUTH_API_URL || runtimeEnv.VITE_AUTH_API_URL || frontendEnv.VITE_AUTH_API_URL || runtimeEnv.AUTH_PUBLIC_URL || `http://localhost:${backendPort}`;

  console.log('Launching Agentic Harness in an Electron window...');
  const electron = spawn(electronBinary, [path.join(__dirname, '../src/main/main.js')], {
    cwd: rootDir,
    env: electronEnv,
    stdio: 'inherit'
  });

  let stopping = false;
  const stopServices = () => {
    if (stopping) return;
    stopping = true;
    if (electron.exitCode === null && electron.signalCode === null) {
      electron.kill();
    }
    if (serviceManager.exitCode === null && serviceManager.signalCode === null) {
      serviceManager.kill();
    }
  };

  process.once('SIGINT', stopServices);
  process.once('SIGTERM', stopServices);
  serviceManager.once('close', (code) => {
    if (!stopping && code !== 0) {
      console.error(`Frontend/backend service manager exited unexpectedly (${code}).`);
      electron.kill();
    }
  });
  electron.once('error', (error) => {
    console.error('Unable to launch Electron:', error);
    stopServices();
    process.exitCode = 1;
  });
  electron.once('close', (code) => {
    stopServices();
    console.log(`Electron process exited with code ${code}`);
    process.exitCode = code || 0;
  });
}

main().catch((error) => {
  console.error('Unable to start Agentic Harness Desktop:', error);
  process.exitCode = 1;
});
