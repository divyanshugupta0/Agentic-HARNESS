const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { editFile, multiEditFile } = require('../src/tools/fsTool');

test('editFile matches LF targets in CRLF files and keeps the file line endings', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'openanchor-fs-edit-'));
  const filePath = path.join(directory, 'sample.txt');

  try {
    await fs.writeFile(filePath, 'before\r\nold line\r\nafter\r\n', 'utf-8');
    const result = await editFile(filePath, 'old line\n', 'new line\n');

    assert.equal(result.success, true);
    assert.equal(await fs.readFile(filePath, 'utf-8'), 'before\r\nnew line\r\nafter\r\n');
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('editFile honors its positional replaceAll argument', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'openanchor-fs-edit-'));
  const filePath = path.join(directory, 'sample.txt');

  try {
    await fs.writeFile(filePath, 'old\r\nmiddle\r\nold\r\n', 'utf-8');
    const result = await editFile(filePath, 'old', 'new', true);

    assert.equal(result.success, true);
    assert.equal(result.replacements, 2);
    assert.equal(await fs.readFile(filePath, 'utf-8'), 'new\r\nmiddle\r\nnew\r\n');
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('multiEditFile matches LF targets in CRLF files and preserves untouched text', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'openanchor-fs-edit-'));
  const filePath = path.join(directory, 'sample.txt');

  try {
    await fs.writeFile(filePath, 'first\r\nkeep\r\nlast\r\n', 'utf-8');
    const result = await multiEditFile(filePath, [
      { target: 'first\n', replacement: 'start\n' },
      { target: 'last\n', replacement: 'finish\n' }
    ]);

    assert.equal(result.success, true);
    assert.equal(result.replacements, 2);
    assert.equal(await fs.readFile(filePath, 'utf-8'), 'start\r\nkeep\r\nfinish\r\n');
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
