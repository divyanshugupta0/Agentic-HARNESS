const assert = require('node:assert/strict');
const test = require('node:test');

const robot = require('../src/tools/windowsControl/robot');
const originalRunPowerShell = robot.runPowerShell;
const capturedScripts = [];
robot.runPowerShell = async (script) => {
  capturedScripts.push(script);
  return '';
};

const windowsOperator = require('../src/tools/windowsControl/windowsOperator');

test('coordinate click moves and clicks in one persistent PowerShell call', {
  skip: process.platform !== 'win32'
}, async () => {
  capturedScripts.length = 0;
  const result = await windowsOperator.click(320, 240);

  assert.equal(result.success, true);
  assert.equal(capturedScripts.length, 1);
  assert.match(capturedScripts[0], /SetCursorPos\(320, 240\)/);
  assert.ok(capturedScripts[0].indexOf('SetCursorPos(320, 240)') < capturedScripts[0].lastIndexOf('mouse_event('));
});

test('doubleClick moves and double-clicks in one persistent PowerShell call', {
  skip: process.platform !== 'win32'
}, async () => {
  capturedScripts.length = 0;
  const result = await windowsOperator.doubleClick(640, 480);

  assert.equal(result.success, true);
  assert.equal(capturedScripts.length, 1);
  assert.match(capturedScripts[0], /SetCursorPos\(640, 480\)/);
  assert.equal((capturedScripts[0].match(/\[WinHumanCore\]::mouse_event/g) || []).length, 4);
});

test('rejects invalid click coordinates before invoking Windows automation', {
  skip: process.platform !== 'win32'
}, async () => {
  capturedScripts.length = 0;
  await assert.rejects(() => windowsOperator.click(Number.NaN, 10), /finite numbers/);
  assert.equal(capturedScripts.length, 0);
});

test.after(() => {
  robot.runPowerShell = originalRunPowerShell;
});
