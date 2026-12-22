const assert = require('node:assert/strict');
const test = require('node:test');
const Module = require('node:module');

const windowsOperator = require('../src/tools/windowsControl/windowsOperator');

test('seeScreen returns only a compressed image and skips OCR/UIA', async () => {
  const originalLoad = Module._load;
  let jpegQuality = 0;
  let requestedThumbnailSize = null;
  const image = {
    isEmpty: () => false,
    getSize: () => ({ width: 1280, height: 720 }),
    resize: () => image,
    crop: () => image,
    toJPEG: (quality) => { jpegQuality = quality; return Buffer.from('compressed-jpeg'); }
  };
  Module._load = function loadWithElectronCapture(request, parent, isMain) {
    if (request === 'electron') {
      return {
        screen: { getPrimaryDisplay: () => ({ id: '1', scaleFactor: 1, size: { width: 1920, height: 1080 }, bounds: { x: 0, y: 0, width: 1920, height: 1080 } }) },
        desktopCapturer: { getSources: async (options) => { requestedThumbnailSize = options.thumbnailSize; return [{ display_id: '1', thumbnail: image }]; } }
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    const screen = await windowsOperator.seeScreen();

    assert.equal(screen.mode, 'compressed-image');
    assert.equal(screen.mimeType, 'image/jpeg');
    assert.equal(screen.base64, Buffer.from('compressed-jpeg').toString('base64'));
    assert.deepEqual(screen.origin, { x: 0, y: 0 });
    assert.deepEqual(screen.coordinateScale, { x: 1.5, y: 1.5 });
    assert.deepEqual(requestedThumbnailSize, { width: 1920, height: 1080 });
    assert.match(screen.screenText, /x=0\+imageX\*1\.5000, y=0\+imageY\*1\.5000/);
    assert.equal(jpegQuality, 65);
  } finally {
    Module._load = originalLoad;
  }
});
