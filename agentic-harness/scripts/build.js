// Production build script for Agentic Harness Desktop
const { execFileSync, execSync } = require('child_process');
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
  const pythonCommand = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const ttsScript = path.join(__dirname, '..', 'src', 'tools', 'audio', 'synthesize_neural.py');
  const ttsOutputDir = path.join(__dirname, '..', 'build', 'tts');
  const ttsWorkDir = path.join(__dirname, '..', 'build', 'tts-work');

  console.log('Bundling the standalone neural speech synthesizer...');
  try {
    execFileSync(pythonCommand, ['-c', 'import edge_tts, PyInstaller'], { stdio: 'ignore' });
  } catch {
    throw new Error(
      'Bundled natural speech requires Python with edge-tts and PyInstaller. ' +
      'Install the pinned build dependencies with: python -m pip install -r scripts/requirements-tts-build.txt'
    );
  }
  fs.mkdirSync(ttsOutputDir, { recursive: true });
  fs.mkdirSync(ttsWorkDir, { recursive: true });
  execFileSync(pythonCommand, [
    '-m', 'PyInstaller',
    '--noconfirm',
    '--clean',
    '--onefile',
    '--name', 'synthesize_neural',
    '--distpath', ttsOutputDir,
    '--workpath', ttsWorkDir,
    '--specpath', ttsWorkDir,
    ttsScript
  ], { stdio: 'inherit' });

  // 1. Build Vite frontend bundle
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
