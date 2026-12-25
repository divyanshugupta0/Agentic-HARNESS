const fs = require('node:fs');
const path = require('node:path');

const packagePath = path.resolve(__dirname, '..', 'package.json');
const lockPath = path.resolve(__dirname, '..', 'package-lock.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
const match = String(packageJson.version || '').match(/^(\d+)\.(\d+)\.(\d+)(.*)$/);

if (!match || match[4]) {
  console.error(`Cannot revert bump for non-stable semantic version: ${packageJson.version}`);
  process.exit(1);
}

const patch = Number(match[3]);
if (patch === 0) {
  console.error(`Version ${packageJson.version} has no patch bump to revert.`);
  process.exit(1);
}

const previousVersion = `${match[1]}.${match[2]}.${patch - 1}`;
packageJson.version = previousVersion;
fs.writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

if (fs.existsSync(lockPath)) {
  const lockJson = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  lockJson.version = previousVersion;
  if (lockJson.packages?.['']) lockJson.packages[''].version = previousVersion;
  fs.writeFileSync(lockPath, `${JSON.stringify(lockJson, null, 2)}\n`);
}

console.log(`Reverted version bump: ${match[0]} -> ${previousVersion}`);
