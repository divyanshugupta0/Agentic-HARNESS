// Production build script for Agentic Harness Desktop
const { execSync } = require('child_process');
const { createRequire } = require('node:module');
const path = require('path');
const fs = require('fs');

const workspaceDir = path.resolve(__dirname, '../..');
const backendDir = path.join(workspaceDir, 'backend');
const backendRequire = createRequire(path.join(backendDir, 'package.json'));
const dotenv = backendRequire('dotenv');
const backendEnvPath = path.join(backendDir, '.env');
const backendEnv = fs.existsSync(backendEnvPath)
  ? dotenv.parse(fs.readFileSync(backendEnvPath))
  : {};
const firebaseEnvKeys = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID'
];

try {
  // Build the Vite frontend bundle. Local Kokoro is launched from its unpacked
  // Python worker by the desktop app; no cloud TTS executable is bundled.
  const frontendDir = path.resolve(__dirname, '../../frontend');
  if (fs.existsSync(frontendDir)) {
    console.log('Building Vite React production frontend...');
    const frontendBuildEnv = { ...process.env };
    for (const key of firebaseEnvKeys) {
      if (!frontendBuildEnv[key] && backendEnv[key]) frontendBuildEnv[key] = backendEnv[key];
    }
    execSync('npm run build', {
      stdio: 'inherit',
      cwd: frontendDir,
      env: frontendBuildEnv
    });
  }

  // 2. Package with electron-builder
  console.log('Packaging desktop application with electron-builder...');
  execSync('npm run package', {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..')
  });
  console.log('Build complete.');
} catch (err) {
  console.error('Build failed:', err.message);
  process.exit(1);
}
