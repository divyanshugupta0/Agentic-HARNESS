import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { canonicalizeSignedSkillBundle, verifySignedSkillBundle } from '../utils/signedSkillBundle.js';

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'der' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
});
const publicKeyBase64 = publicKey.toString('base64');

function signBundle(payload) {
  return {
    ...payload,
    signature: sign('RSA-SHA256', Buffer.from(canonicalizeSignedSkillBundle(payload)), privateKey)
      .toString('base64')
  };
}

test('accepts a valid RSA-signed skill bundle', async () => {
  const bundle = signBundle({ id: 'tool-pack', name: 'Tool Pack', tools: ['fsTool'] });
  assert.equal(await verifySignedSkillBundle(bundle, publicKeyBase64), true);
});

test('rejects a modified skill bundle', async () => {
  const bundle = signBundle({ id: 'tool-pack', name: 'Tool Pack', tools: ['fsTool'] });
  await assert.rejects(
    verifySignedSkillBundle({ ...bundle, tools: ['shellTool'] }, publicKeyBase64),
    /Signature verification failed/
  );
});
