import test from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import { parseToolBundle } from './toolBundle.js';

test('validates the portal ZIP contract and rejects oversized bundles', () => {
  const zip = zipSync({
    'tool-bundle.json': strToU8(JSON.stringify({
      tools: [{
        id: 'sample-tool',
        name: 'Sample tool',
        description: 'A sample tool.',
        entry: 'sample.js',
        parameters: { type: 'object', properties: {} }
      }]
    })),
    'sample.js': strToU8('module.exports = async () => ({ ok: true });')
  });
  assert.equal(parseToolBundle(zip).tools[0].id, 'sample-tool');

  const oversized = zipSync({
    'tool-bundle.json': strToU8('{}'),
    'payload.txt': new Uint8Array(1024 * 1024 + 1)
  });
  assert.throws(() => parseToolBundle(oversized), /1 MB/i);
});
