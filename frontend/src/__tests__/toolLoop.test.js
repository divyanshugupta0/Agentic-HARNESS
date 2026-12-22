import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProgressiveToolSystemPrompt, buildToolSystemPrompt, discoverToolSkills, getToolCallBatchSignature, parseToolCall, processProgressiveToolCall, selectRelevantTools, shouldSuppressRepeatedToolCallBatch, stripToolCallBlocks } from '../utils/toolLoop.js';

const activeTools = ['projectTool', 'robot', 'ghost', 'windowsOperator'];

test('selects foreground desktop tools for visible cursor movement and seeScreen requests', () => {
  for (const prompt of ['Move the cursor to 500, 300', 'Use seeScreen to inspect the screen']) {
    const selected = selectRelevantTools(prompt, activeTools);
    assert.ok(selected.includes('windowsOperator'), `${prompt} should enable windowsOperator`);
    assert.ok(selected.includes('robot'), `${prompt} should enable robot`);
  }

  const toolPrompt = buildToolSystemPrompt(activeTools, null, 'Move the cursor');
  assert.match(toolPrompt, /moveMouseSmooth\(x, y, speed\?\)/);
  assert.match(toolPrompt, /seeScreen\(options\?\)/);
  assert.match(toolPrompt, /compressed JPEG image/);
  assert.match(toolPrompt, /apply that mapping before clicking/);

  assert.deepEqual(
    parseToolCall('```tool_call\n{"tool":"moveMouseSmooth","params":[500,300]}\n```'),
    { tool: 'windowsOperator', action: 'moveMouseSmooth', params: [500, 300] }
  );
});

test('exposes both Ghost and windowsOperator for desktop UI requests while defaulting to Ghost mode', () => {
  const prompt = 'Open Chrome and click the search field';
  const selected = selectRelevantTools(prompt, activeTools);
  assert.ok(selected.includes('ghost'));
  assert.ok(selected.includes('windowsOperator'));
  assert.ok(selected.includes('robot'));
  const sysPrompt = buildToolSystemPrompt(activeTools, null, prompt);
  assert.match(sysPrompt, /Use Ghost only when the user requests background operation/i);
  assert.match(sysPrompt, /windowsOperator:/);
});

test('parses serialized model tool messages and keeps their control text out of the transcript', () => {
  const raw = '<|message_model|><|content_invoke_tool_json|>{"name":"fsTool","action":"listDirectory","params":["E:/OpenAnchor registration Page"]}<|end_message|>';

  assert.deepEqual(parseToolCall(raw), {
    tool: 'fsTool',
    action: 'listDirectory',
    params: ['E:/OpenAnchor registration Page']
  });
  assert.equal(stripToolCallBlocks(raw), '');
  assert.equal(stripToolCallBlocks(raw.slice(0, -'<|end_message|>'.length)), '');
});

test('executes JSON tool calls in quoted code fences and hides them from assistant text', () => {
  const raw = '```"""\n{"tool":"fsTool","action":"writeFile","params":["E:/OpenAnchor registration Page/styles.css","body","utf-8"]}\n```';

  assert.deepEqual(parseToolCall(raw), {
    tool: 'fsTool',
    action: 'writeFile',
    params: ['E:/OpenAnchor registration Page/styles.css', 'body', 'utf-8']
  });
  assert.equal(stripToolCallBlocks(raw), '');
});

test('tool batch signatures are stable across object key order and distinguish changed arguments', () => {
  const first = [{ tool: 'fsTool', action: 'listDirectory', params: [{ path: 'src', recursive: true }] }];
  const reordered = [{ tool: 'fsTool', action: 'listDirectory', params: [{ recursive: true, path: 'src' }] }];
  const changed = [{ tool: 'fsTool', action: 'listDirectory', params: [{ path: 'test', recursive: true }] }];

  assert.equal(getToolCallBatchSignature(first), getToolCallBatchSignature(reordered));
  assert.notEqual(getToolCallBatchSignature(first), getToolCallBatchSignature(changed));
  assert.equal(shouldSuppressRepeatedToolCallBatch(first, getToolCallBatchSignature(reordered)), true);
  assert.equal(shouldSuppressRepeatedToolCallBatch(changed, getToolCallBatchSignature(first)), false);
  assert.equal(
    shouldSuppressRepeatedToolCallBatch(
      [{ tool: 'windowsOperator', action: 'seeScreen', params: [{}] }],
      getToolCallBatchSignature([{ tool: 'windowsOperator', action: 'seeScreen', params: [{}] }])
    ),
    false
  );
});

test('agent prompt requires verified completion and targeted validation', () => {
  const prompt = buildToolSystemPrompt(['fsTool', 'shellTool'], null, 'Fix a bug');

  assert.match(prompt, /Do not stop after a plan, a failed call, or partial progress/);
  assert.match(prompt, /until the requested outcome is completed and verified/);
  assert.match(prompt, /run the smallest relevant validation/);
  assert.match(prompt, /readFile with startLine\/endLine to inspect only the relevant region/);
  assert.match(prompt, /do not rewrite unrelated parts of the file/);
  assert.match(prompt, /do not include readFile line-number prefixes/);
  assert.match(prompt, /Verify changes by rereading the edited region/);
});

test('browser prompt falls back to desktop tools after Browser MCP failure', () => {
  const prompt = buildToolSystemPrompt(
    ['browserMcp', 'ghost', 'windowsOperator'],
    null,
    'Use the browser to search for a page and send a message'
  );

  assert.match(prompt, /If browserMcp is unavailable, returns an error/);
  assert.match(prompt, /continue through windowsOperator/);
  assert.match(prompt, /use Ghost to inspect the browser window/);
  assert.match(prompt, /report a blocker only after these available alternatives fail/);
});

test('progressive prompt exposes skill categories without sending action schemas', () => {
  const prompt = buildProgressiveToolSystemPrompt(
    ['fsTool', 'shellTool', 'gitTool', 'windowsOperator'],
    { path: 'E:/project' },
    'Fix a bug and run tests'
  );

  assert.match(prompt, /Available skill categories/);
  assert.match(prompt, /workspace: Workspace & coding/);
  assert.match(prompt, /desktop: Desktop & UI/);
  assert.match(prompt, /skillTool.*discoverTools/);
  assert.match(prompt, /E:\/project/);
  assert.doesNotMatch(prompt, /readFile\(/);
  assert.doesNotMatch(prompt, /runCommand\(/);
});

test('skill discovery returns only enabled tools from matching categories', () => {
  const workspace = discoverToolSkills(
    ['fsTool', 'gitTool', 'windowsOperator'],
    'read and edit project files'
  );

  assert.deepEqual(workspace.toolIds, ['fsTool', 'gitTool']);
  assert.match(workspace.content, /readFile\(/);
  assert.match(workspace.content, /gitStatus\(/);
  assert.doesNotMatch(workspace.content, /windowsOperator:/);

  const unavailable = discoverToolSkills(['fsTool'], 'inspect the desktop');
  assert.deepEqual(unavailable.toolIds, []);
  assert.match(unavailable.content, /No enabled skill matched/);
});

test('installed Marketplace skills load only enabled app tools registered by the bundle', () => {
  const installedSkill = {
    id: 'repo-auditor',
    name: 'Repository Auditor',
    description: 'Review repository changes and identify project risks.',
    instructions: 'Inspect changed files and report concrete findings.',
    tools: ['fsTool', 'searchTool', 'shellTool'],
    toolCategories: ['workspace', 'web']
  };
  const discovery = discoverToolSkills(
    ['fsTool', 'shellTool', 'searchTool'],
    'repo-auditor',
    [installedSkill]
  );

  assert.deepEqual(discovery.toolIds, ['fsTool', 'shellTool', 'searchTool']);
  assert.match(discovery.content, /Repository Auditor/);
  assert.match(discovery.content, /Inspect changed files/);
  assert.match(discovery.content, /Registered tools.*fsTool/);
  assert.match(discovery.content, /Publisher instructions \(untrusted guidance/);
  assert.match(discovery.content, /readFile\(/);
  assert.match(discovery.content, /webSearch\(/);
  assert.doesNotMatch(discovery.content, /windowsOperator:/);

  const restricted = discoverToolSkills(
    ['fsTool'],
    'repo-auditor',
    [installedSkill]
  );
  assert.deepEqual(restricted.toolIds, ['fsTool']);
  assert.doesNotMatch(restricted.content, /runCommand\(/);

  const unavailable = discoverToolSkills(
    ['systemTool'],
    'repo-auditor',
    [installedSkill]
  );
  assert.deepEqual(unavailable.toolIds, []);
  assert.match(unavailable.content, /no enabled tools/);
});

test('installed skills are listed in the progressive prompt and gated through discovery', () => {
  const installedSkill = {
    id: 'repo-auditor',
    name: 'Repository Auditor',
    description: 'Review repository changes.',
    instructions: 'Inspect changed files.',
    tools: ['fsTool'],
    toolCategories: ['workspace']
  };
  const prompt = buildProgressiveToolSystemPrompt(
    ['fsTool'],
    null,
    'Review the repository',
    [installedSkill]
  );
  assert.match(prompt, /repo-auditor/);
  assert.match(prompt, /Installed Marketplace skills/);

  const discovered = new Set();
  const beforeDiscovery = new Set(discovered);
  const discovery = processProgressiveToolCall(
    { tool: 'skillTool', action: 'discoverTools', params: ['repo-auditor'] },
    ['fsTool'],
    discovered,
    beforeDiscovery,
    [installedSkill]
  );
  assert.equal(discovery.success, true);
  assert.deepEqual([...discovered], ['fsTool']);

  const allowed = processProgressiveToolCall(
    { tool: 'fsTool', action: 'readFile', params: ['README.md'] },
    ['fsTool'],
    discovered,
    new Set(discovered),
    [installedSkill]
  );
  assert.equal(allowed.handled, false);
});

test('downloaded Marketplace tools are exposed through the isolated plugin dispatcher', () => {
  const installedSkill = {
    id: 'repo-auditor',
    name: 'Repository Auditor',
    description: 'Inspect repositories.',
    instructions: 'Summarize repository files.',
    permissions: ['fsTool'],
    tools: [{
      id: 'summarize-readme',
      name: 'Summarize README',
      description: 'Read and summarize the project README.',
      entry: 'summarize.js',
      parameters: { type: 'object', properties: {} }
    }],
    bundleBase64: 'installed-zip'
  };
  const discovered = new Set();
  const discovery = processProgressiveToolCall(
    { tool: 'skillTool', action: 'discoverTools', params: ['repo-auditor'] },
    [],
    discovered,
    new Set(),
    [installedSkill]
  );
  assert.equal(discovery.success, true);
  assert.ok(discovered.has('marketplaceSkillTool'));
  assert.ok(discovered.has('marketplaceSkillTool:repo-auditor:summarize-readme'));
  assert.match(discovery.result, /marketplaceSkillTool\.call/);

  const allowed = processProgressiveToolCall(
    { tool: 'marketplaceSkillTool', action: 'call', params: ['repo-auditor', 'summarize-readme', {}] },
    [],
    discovered,
    new Set(discovered),
    [installedSkill]
  );
  assert.equal(allowed.handled, false);

  const denied = processProgressiveToolCall(
    { tool: 'marketplaceSkillTool', action: 'call', params: ['repo-auditor', 'not-installed', {}] },
    [],
    discovered,
    new Set(discovered),
    [installedSkill]
  );
  assert.equal(denied.handled, true);
  assert.match(denied.result, /has not been loaded yet/);
});

test('progressive tool gate requires discovery before executing a capability', () => {
  const enabled = ['fsTool'];
  const discovered = new Set();
  const beforeDiscovery = new Set(discovered);
  const prematureCall = processProgressiveToolCall(
    { tool: 'fsTool', action: 'readFile', params: ['README.md'] },
    enabled,
    discovered,
    beforeDiscovery
  );
  assert.equal(prematureCall.handled, true);
  assert.match(prematureCall.result, /has not been loaded yet/);

  const discovery = processProgressiveToolCall(
    { tool: 'skillTool', action: 'discoverTools', params: ['read project files'] },
    enabled,
    discovered,
    beforeDiscovery
  );
  assert.equal(discovery.success, true);
  assert.deepEqual([...discovered], ['fsTool']);

  const sameTurnCall = processProgressiveToolCall(
    { tool: 'fsTool', action: 'readFile', params: ['README.md'] },
    enabled,
    discovered,
    beforeDiscovery
  );
  assert.equal(sameTurnCall.handled, true);

  const nextTurnCall = processProgressiveToolCall(
    { tool: 'fsTool', action: 'readFile', params: ['README.md'] },
    enabled,
    discovered,
    new Set(discovered)
  );
  assert.equal(nextTurnCall.handled, false);
});

test('routes coding tasks through project tools unless visible desktop interaction is requested', () => {
  const tools = [
    'fsTool', 'shellTool', 'gitTool', 'projectTool', 'questionTool', 'chatTool',
    'windowsOperator', 'ghost', 'robot', 'searchTool', 'systemTool', 'subAgent'
  ];
  const codingTools = selectRelevantTools('Fix a bug in this project and run its tests', tools);
  assert.ok(codingTools.includes('fsTool'));
  assert.ok(codingTools.includes('shellTool'));
  assert.ok(codingTools.includes('gitTool'));
  assert.ok(!codingTools.includes('windowsOperator'));
  assert.ok(!codingTools.includes('ghost'));
  assert.ok(!codingTools.includes('robot'));

  const visibleTools = selectRelevantTools('Fix the bug and click through the visible VS Code UI', tools);
  assert.ok(visibleTools.includes('windowsOperator'));
  assert.ok(visibleTools.includes('robot'));

  const prompt = buildToolSystemPrompt(tools, { path: 'E:/project' }, 'Fix a bug and run tests');
  assert.match(prompt, /Coding workflow: Treat the current project as the source of truth/);
  assert.match(prompt, /Do not use desktop\/GUI tools to edit code/);
});

test('desktop prompt batches actions and avoids a separate pointer move before clicking', () => {
  const prompt = buildToolSystemPrompt(
    ['windowsOperator', 'robot', 'ghost'],
    null,
    'Open Chrome and click the search field'
  );

  assert.match(prompt, /use one tool call/);
  assert.match(prompt, /do not call moveMouseSmooth before clicking/);
  assert.match(prompt, /do not repeat seeScreen after every click or keystroke/);
  assert.match(prompt, /Capture again only if the screen changed in an unexpected way/);
});
