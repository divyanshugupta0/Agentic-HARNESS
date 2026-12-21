import test from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import { parseToolBundle } from '../services/toolBundle.js';

function createBundle({ entry = 'tool.js', source = 'module.exports = async () => ({ ok: true });', tools } = {}) {
  const manifest = {
    tools: tools || [{
      id: 'sample-tool',
      name: 'Sample tool',
      description: 'A sample plugin tool.',
      entry,
      parameters: { type: 'object', properties: {} }
    }]
  };
  return zipSync({
    'tool-bundle.json': strToU8(JSON.stringify(manifest)),
    [entry]: strToU8(source)
  });
}

test('parses a tool bundle manifest and its JavaScript entries', () => {
  const bundle = parseToolBundle(createBundle());
  assert.equal(bundle.tools[0].id, 'sample-tool');
  assert.match(bundle.files['tool.js'], /module\.exports/);
});

test('rejects unsafe ZIP paths before accepting bundle entries', () => {
  assert.throws(() => parseToolBundle(createBundle({ entry: '../escape.js' })), /unsafe path|included JavaScript/i);
});

test('rejects duplicate tool IDs', () => {
  const duplicate = zipSync({
    'tool-bundle.json': strToU8(JSON.stringify({ tools: [
      { id: 'duplicate', name: 'First', description: 'First tool', entry: 'first.js', parameters: { type: 'object' } },
      { id: 'duplicate', name: 'Second', description: 'Second tool', entry: 'second.js', parameters: { type: 'object' } }
    ] })),
    'first.js': strToU8('module.exports = () => 1;'),
    'second.js': strToU8('module.exports = () => 2;')
  });
  assert.throws(() => parseToolBundle(duplicate), /invalid or duplicated/i);
});

test('rejects ZIPs whose declared expanded size exceeds the limit', () => {
  const oversized = zipSync({
    'tool-bundle.json': strToU8('{}'),
    'payload.txt': new Uint8Array(1024 * 1024 + 1)
  });
  assert.throws(() => parseToolBundle(oversized), /1 MB/i);
});
