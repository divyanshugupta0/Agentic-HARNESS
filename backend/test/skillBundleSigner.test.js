const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { canonicalize, signSkillBundle } = require('../src/services/skillBundleSigner');

const keyPair = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});

function withSigningKey(callback) {
  const previous = process.env.SKILL_BUNDLE_PRIVATE_KEY;
  process.env.SKILL_BUNDLE_PRIVATE_KEY = keyPair.privateKey;
  try {
    return callback();
  } finally {
    if (previous === undefined) delete process.env.SKILL_BUNDLE_PRIVATE_KEY;
    else process.env.SKILL_BUNDLE_PRIVATE_KEY = previous;
  }
}

const payload = {
  id: 'repo-auditor',
  name: 'Repository Auditor',
  version: '1.0.0',
  category: 'workspace',
  description: 'Audits project changes.',
  instructions: 'Inspect changed files.',
  tools: ['fsTool', 'gitTool']
};

test('signs normalized manifests with app-shipped tool IDs only', () => {
  withSigningKey(() => {
    const manifest = signSkillBundle(payload, 'publisher-uid');
    const { signature, ...unsignedManifest } = manifest;

    assert.equal(manifest.publishedBy, 'publisher-uid');
    assert.deepEqual(manifest.tools, ['fsTool', 'gitTool']);
    assert.deepEqual(manifest.toolCategories, ['workspace']);
    assert.equal(
      crypto.verify(
        'RSA-SHA256',
        Buffer.from(canonicalize(unsignedManifest)),
        keyPair.publicKey,
        Buffer.from(signature, 'base64')
      ),
      true
    );
  });
});

test('refuses tool IDs that are not shipped with the app', () => {
  withSigningKey(() => {
    assert.throws(
      () => signSkillBundle({ ...payload, tools: ['untrustedCodeRunner'] }, 'publisher-uid'),
      /supported app tool/
    );
  });
});
