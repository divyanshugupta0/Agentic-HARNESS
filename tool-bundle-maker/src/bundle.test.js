import test from 'node:test';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
import { buildToolBundle } from './bundle.js';
import { parseToolBundle } from '../../frontend/src/services/toolBundle.js';

test('builds one ZIP with multiple independently registered tools', () => {
  const bundle = buildToolBundle({
    tools: [
      {
        id: 'whatsapp-search',
        name: 'Search messages',
        description: 'Search chats and messages.',
        parameters: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
        source: 'module.exports = async function (args) { return { matches: [] }; };'
      },
      {
        id: 'whatsapp-send',
        name: 'Send message',
        description: 'Send a message to a contact.',
        parameters: { type: 'object', properties: { contact: { type: 'string' }, text: { type: 'string' } }, required: ['contact', 'text'] },
        source: 'module.exports = async function (args) { return { sent: true }; };'
      }
    ]
  });
  const files = unzipSync(bundle.bytes);
  const manifest = JSON.parse(strFromU8(files['tool-bundle.json']));

  assert.equal(bundle.filename, 'tool-bundle-whatsapp-search-2-tools.zip');
  assert.deepEqual(manifest.tools.map((tool) => tool.id), ['whatsapp-search', 'whatsapp-send']);
  assert.equal(manifest.tools[0].entry, 'whatsapp-search.js');
  assert.equal(manifest.tools[1].entry, 'whatsapp-send.js');
  assert.ok(files['whatsapp-search.js']);
  assert.ok(files['whatsapp-send.js']);

  const parsed = parseToolBundle(bundle.bytes);
  assert.deepEqual(parsed.tools.map((tool) => tool.id), ['whatsapp-search', 'whatsapp-send']);
  assert.equal(typeof parsed.files['whatsapp-search.js'], 'string');
  assert.equal(typeof parsed.files['whatsapp-send.js'], 'string');
});

test('rejects invalid or duplicate tools and oversized source code', () => {
  const tool = {
    id: 'valid-tool',
    name: 'Valid tool',
    description: 'Valid description.',
    parameters: { type: 'object', properties: {} },
    source: 'module.exports = async () => ({ ok: true });'
  };
  assert.throws(() => buildToolBundle({ tools: [{ ...tool, id: '../bad' }] }), /Tool 1: ID/);
  assert.throws(() => buildToolBundle({ tools: [{ ...tool, parameters: [] }] }), /JSON Schema/);
  assert.throws(() => buildToolBundle({ tools: [tool, { ...tool }] }), /duplicated/);
  assert.throws(() => buildToolBundle({ tools: [{ ...tool, source: 'x'.repeat(128 * 1024 + 1) }] }), /128 KB/);
  assert.throws(() => buildToolBundle({ tools: [] }), /between 1 and 32/);
});
