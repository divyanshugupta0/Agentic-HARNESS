const assert = require('node:assert/strict');
const { redactDeep } = require('../Guardrails/guardrails');
const { checkConfirmationRequired } = require('../src/tools/safetyGate');
const { tryFastPath } = require('../src/tools/fastPath');

async function run() {
  // 1. Deep secret redaction (patterns + env secrets + nested objects)
  process.env.TEST_OPENANCHOR_API_SECRET = 'super-secret-token-value-987654';
  const dirty = {
    stdout: 'Key is nvapi-abcdefghijklmnopqrstuvwx and jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTYifQ.signature12345',
    nested: ['password: mySecretPass123', 'env=' + process.env.TEST_OPENANCHOR_API_SECRET],
    apiKey: 'plain-api-key-field',
    safe: 'Normal workspace output'
  };
  const clean = redactDeep(dirty);
  assert.ok(clean.stdout.includes('[REDACTED_NVIDIA_KEY]'), 'Should redact NVIDIA key');
  assert.ok(clean.stdout.includes('[REDACTED_JWT]'), 'Should redact JWT');
  assert.ok(clean.nested[0].includes('[REDACTED_SECRET]'), 'Should redact labelled password');
  assert.ok(clean.nested[1].includes('[REDACTED_ENV_SECRET]'), 'Should redact env secret value');
  assert.equal(clean.apiKey, '[REDACTED_FIELD]', 'Should redact apiKey object field');
  assert.equal(clean.safe, 'Normal workspace output', 'Should preserve safe text');
  delete process.env.TEST_OPENANCHOR_API_SECRET;

  // 2. Two-step confirmation gate
  assert.ok(checkConfirmationRequired('fsTool', 'deleteFile', ['foo.txt']), 'deleteFile should require confirmation');
  assert.ok(checkConfirmationRequired('shellTool', 'runCommand', ['shutdown /s /t 0']), 'shutdown should require confirmation');
  assert.ok(checkConfirmationRequired('httpTool', 'httpPost', ['https://example.com/hook', {}]), 'external POST should require confirmation');
  assert.equal(checkConfirmationRequired('httpTool', 'httpPost', ['http://127.0.0.1:8000/api', {}]), null, 'localhost POST should not require confirmation');
  assert.equal(checkConfirmationRequired('fsTool', 'readFile', ['README.md']), null, 'readFile should not require confirmation');

  // 3. Fast-path local commands
  const timeRes = await tryFastPath('What time is it?');
  assert.equal(timeRes?.matched, true);
  assert.equal(timeRes?.intent, 'time');

  const dateRes = await tryFastPath("What's today's date?");
  assert.equal(dateRes?.matched, true);
  assert.equal(dateRes?.intent, 'date');

  const complexRes = await tryFastPath('open chrome and search for Node.js docs');
  assert.equal(complexRes, null, 'Multi-step prompt should not be hijacked by fast-path');

  console.log('All OpenUltron feature tests passed!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

