import test from 'node:test';
import assert from 'node:assert/strict';
import { buildToolSystemPrompt, parseToolCall, selectRelevantTools } from '../utils/toolLoop.js';

const activeTools = ['fsTool', 'shellTool', 'robot', 'ghost', 'windowsOperator', 'searchTool'];

test('selects foreground desktop tools for visible cursor movement and seeScreen requests', () => {
  for (const prompt of ['Move the cursor to 500, 300', 'Use seeScreen to inspect the screen']) {
    const selected = selectRelevantTools(prompt, activeTools);
    assert.ok(selected.includes('windowsOperator'), `${prompt} should enable windowsOperator`);
    assert.ok(selected.includes('robot'), `${prompt} should enable robot`);
  }

  const toolPrompt = buildToolSystemPrompt(activeTools, null, 'Move the cursor');
  assert.match(toolPrompt, /moveMouseSmooth\(x, y, speed\?\)/);
  assert.match(toolPrompt, /seeScreen\(options\?\)/);
  assert.match(toolPrompt, /includeImage/);
  assert.match(toolPrompt, /exact pixel coordinates\/bounds/);
  assert.match(toolPrompt, /exact OCR word target coordinates/);

  assert.deepEqual(
    parseToolCall('```tool_call\n{"tool":"moveMouseSmooth","params":[500,300]}\n```'),
    { tool: 'windowsOperator', action: 'moveMouseSmooth', params: [500, 300] }
  );
});

test('keeps ordinary desktop UI requests in Ghost background mode', () => {
  const selected = selectRelevantTools('Open Chrome and click the search field', activeTools);
  assert.ok(selected.includes('ghost'));
  assert.ok(!selected.includes('windowsOperator'));
  assert.ok(!selected.includes('robot'));
});
