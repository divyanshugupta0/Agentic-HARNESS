const assert = require('node:assert/strict');
const test = require('node:test');

const robot = require('../src/tools/windowsControl/robot');
const originalRunPowerShell = robot.runPowerShell;
const capturedScripts = [];

robot.runPowerShell = async (script) => {
  capturedScripts.push(script);
  if (script.includes('__UIA_JSON__')) {
    return '__UIA_JSON__' + JSON.stringify({
      x: -1920,
      y: 0,
      w: 1920,
      h: 1080,
      cx: -1800,
      cy: 100,
      win: 'Test window',
      ui: [{ type: 'Button', name: 'Save', x: -1000, y: 100 }]
    });
  }
  if (script.includes('__OCR_JSON__')) {
    return '__OCR_JSON__' + JSON.stringify({
      err: null,
      ocrErr: null,
      ocr: [{
        id: 1,
        text: 'Save file',
        x: -1000,
        y: 100,
        bounds: { x: -1020, y: 90, width: 40, height: 20 }
      }],
      words: [{
        id: 1,
        lineId: 1,
        text: 'Save',
        x: -1010,
        y: 100,
        bounds: { x: -1020, y: 90, width: 20, height: 20 }
      }]
    });
  }
  return '';
};

const windowsOperator = require('../src/tools/windowsControl/windowsOperator');

test('seeScreen exposes OCR word coordinates in absolute desktop space', async () => {
  try {
    const screen = await windowsOperator.seeScreen();

    assert.deepEqual(screen.origin, { x: -1920, y: 0 });
    assert.deepEqual(screen.ocrWords[0], {
      id: 1,
      lineId: 1,
      text: 'Save',
      x: -1010,
      y: 100,
      bounds: { x: -1020, y: 90, width: 20, height: 20 }
    });
    assert.match(screen.screenText, /"Save" @ \(-1010,100\)/);
    assert.match(capturedScripts.join('\n'), /\$b\.Left \+ \$r\.X/);
    assert.match(capturedScripts.join('\n'), /__OCR_JSON__/);
  } finally {
    robot.runPowerShell = originalRunPowerShell;
  }
});
