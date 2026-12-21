const test = require('node:test');
const assert = require('node:assert/strict');
const { executeTool } = require('../src/tools');

test('runCommand forwards stdout and stderr chunks through tool options', async () => {
  const streamedOutput = [];
  const command = `${JSON.stringify(process.execPath)} -e "process.stdout.write('live-stdout'); process.stderr.write('live-stderr')"`;
  const result = await executeTool('shellTool', 'runCommand', [command, {}], {
    onOutput: (chunk) => streamedOutput.push(chunk)
  });

  assert.equal(result.result.exitCode, 0);
  assert.ok(streamedOutput.some((chunk) => chunk.stream === 'stdout' && chunk.data.includes('live-stdout')));
  assert.ok(streamedOutput.some((chunk) => chunk.stream === 'stderr' && chunk.data.includes('live-stderr')));
});
