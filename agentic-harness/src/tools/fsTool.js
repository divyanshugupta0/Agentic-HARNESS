/**
 * Agentic Harness - File System Tool
 * Filesystem operations for local paths.
 */

const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');

function pickPath(arg) {
  if (arg && typeof arg === 'object' && !Array.isArray(arg)) {
    return arg.path ?? arg.filePath ?? arg.dirPath ?? arg.targetPath ?? '';
  }
  return arg;
}

function normalizeLineEndings(text) {
  let normalized = '';
  const offsets = [0];
  for (let index = 0; index < text.length;) {
    if (text[index] === '\r') {
      index += text[index + 1] === '\n' ? 2 : 1;
      normalized += '\n';
    } else {
      normalized += text[index];
      index += 1;
    }
    offsets.push(index);
  }
  return { text: normalized, offsets };
}

function getFileLineEnding(content) {
  return content.match(/\r\n|\r|\n/)?.[0] || '\n';
}

function useLineEnding(text, lineEnding) {
  return text.replace(/\r\n|\r|\n/g, lineEnding);
}

/**
 * Check if a file or directory exists
 * @param {string} targetPath
 * @returns {Promise<boolean>}
 */
async function fileExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read text content of a file, optionally sliced by 1-based startLine/endLine.
 * @param {string|Object} filePathOrObj
 * @param {string|Object} [encodingOrOpts='utf-8']
 * @returns {Promise<string|Object>}
 */
async function readFile(filePathOrObj, encodingOrOpts = 'utf-8') {
  const isObj = filePathOrObj && typeof filePathOrObj === 'object' && !Array.isArray(filePathOrObj);
  const opts = isObj ? filePathOrObj : (typeof encodingOrOpts === 'object' && encodingOrOpts ? encodingOrOpts : {});
  const filePath = pickPath(filePathOrObj);
  const enc = opts.encoding || (typeof encodingOrOpts === 'string' ? encodingOrOpts : 'utf-8');
  const raw = await fs.readFile(filePath, enc);

  if (opts.startLine !== undefined || opts.endLine !== undefined || opts.withLineNumbers) {
    const lines = raw.split(/\r?\n/);
    const totalLines = lines.length;
    const start = Math.max(1, Number(opts.startLine) || 1);
    const maxEnd = Math.min(totalLines, start + 799);
    const end = opts.endLine !== undefined ? Math.min(totalLines, Math.max(start, Number(opts.endLine))) : maxEnd;
    const slice = lines.slice(start - 1, end);
    const numbered = opts.withLineNumbers === false
      ? slice.join('\n')
      : slice.map((line, idx) => `${start + idx}: ${line}`).join('\n');
    return {
      success: true,
      path: path.resolve(filePath),
      startLine: start,
      endLine: end,
      totalLines,
      truncated: end < totalLines && opts.endLine === undefined,
      content: numbered
    };
  }
  return raw;
}

/**
 * Surgically replace exact target text in a file without rewriting the whole file.
 */
async function editFile(filePathOrObj, targetArg, replacementArg, replaceAllArg = false) {
  const isObj = filePathOrObj && typeof filePathOrObj === 'object' && !Array.isArray(filePathOrObj);
  const filePath = pickPath(filePathOrObj);
  const target = isObj ? filePathOrObj.target : targetArg;
  const replacement = isObj ? (filePathOrObj.replacement ?? '') : (replacementArg ?? '');
  const replaceAll = Boolean(isObj ? filePathOrObj.replaceAll : replaceAllArg);

  if (!filePath || typeof target !== 'string' || !target.length) {
    return { success: false, error: 'editFile requires a valid path and non-empty target string.' };
  }
  if (typeof replacement !== 'string') {
    return { success: false, error: 'editFile replacement must be a string.' };
  }

  const content = await fs.readFile(filePath, 'utf-8');
  const normalizedContent = normalizeLineEndings(content);
  const normalizedTarget = normalizeLineEndings(target).text;
  const firstIdx = normalizedContent.text.indexOf(normalizedTarget);
  if (firstIdx === -1) {
    return { success: false, error: `Target text not found in ${filePath}` };
  }

  if (!replaceAll) {
    const secondIdx = normalizedContent.text.indexOf(normalizedTarget, firstIdx + normalizedTarget.length);
    if (secondIdx !== -1) {
      return {
        success: false,
        error: `Target text appears multiple times in ${filePath}. Provide more surrounding context or set replaceAll: true.`
      };
    }
    const originalStart = normalizedContent.offsets[firstIdx];
    const originalEnd = normalizedContent.offsets[firstIdx + normalizedTarget.length];
    const updated =
      content.slice(0, originalStart) +
      useLineEnding(replacement, getFileLineEnding(content)) +
      content.slice(originalEnd);
    await fs.writeFile(filePath, updated, 'utf-8');
    return { success: true, path: path.resolve(filePath), replacements: 1 };
  }

  const matches = [];
  let searchFrom = 0;
  while (true) {
    const matchIndex = normalizedContent.text.indexOf(normalizedTarget, searchFrom);
    if (matchIndex === -1) break;
    matches.push(matchIndex);
    searchFrom = matchIndex + normalizedTarget.length;
  }
  let updated = content;
  const normalizedReplacement = useLineEnding(replacement, getFileLineEnding(content));
  for (const matchIndex of matches.reverse()) {
    const originalStart = normalizedContent.offsets[matchIndex];
    const originalEnd = normalizedContent.offsets[matchIndex + normalizedTarget.length];
    updated = updated.slice(0, originalStart) + normalizedReplacement + updated.slice(originalEnd);
  }
  await fs.writeFile(filePath, updated, 'utf-8');
  return { success: true, path: path.resolve(filePath), replacements: matches.length };
}

/**
 * Apply multiple non-overlapping surgical edits to a single file atomically.
 */
async function multiEditFile(filePathOrObj, editsArg) {
  const isObj = filePathOrObj && typeof filePathOrObj === 'object' && !Array.isArray(filePathOrObj);
  const filePath = pickPath(filePathOrObj);
  const edits = Array.isArray(isObj ? filePathOrObj.edits : editsArg) ? (isObj ? filePathOrObj.edits : editsArg) : [];
  if (!filePath || edits.length === 0) {
    return { success: false, error: 'multiEditFile requires a valid path and non-empty edits array.' };
  }

  const content = await fs.readFile(filePath, 'utf-8');
  const normalizedContent = normalizeLineEndings(content);
  const lineEnding = getFileLineEnding(content);
  const located = [];
  for (let i = 0; i < edits.length; i++) {
    const { target, replacement = '' } = edits[i] || {};
    if (typeof target !== 'string' || !target.length) {
      return { success: false, error: `Edit #${i + 1} has an empty target.` };
    }
    if (typeof replacement !== 'string') {
      return { success: false, error: `Edit #${i + 1} replacement must be a string.` };
    }
    const normalizedTarget = normalizeLineEndings(target).text;
    const idx = normalizedContent.text.indexOf(normalizedTarget);
    if (idx === -1) {
      return { success: false, error: `Edit #${i + 1} target not found in ${filePath}.` };
    }
    if (normalizedContent.text.indexOf(normalizedTarget, idx + normalizedTarget.length) !== -1) {
      return { success: false, error: `Edit #${i + 1} target is ambiguous (appears multiple times).` };
    }
    located.push({
      start: idx,
      end: idx + normalizedTarget.length,
      originalStart: normalizedContent.offsets[idx],
      originalEnd: normalizedContent.offsets[idx + normalizedTarget.length],
      replacement: useLineEnding(replacement, lineEnding)
    });
  }

  located.sort((a, b) => a.start - b.start);
  for (let i = 1; i < located.length; i++) {
    if (located[i].start < located[i - 1].end) {
      return { success: false, error: 'Edits overlap; combine overlapping edits into one.' };
    }
  }

  let updated = content;
  for (const item of [...located].reverse()) {
    updated =
      updated.slice(0, item.originalStart) +
      item.replacement +
      updated.slice(item.originalEnd);
  }

  await fs.writeFile(filePath, updated, 'utf-8');
  return { success: true, path: path.resolve(filePath), replacements: located.length };
}

/**
 * Write or overwrite content to a file, automatically creating parent directories
 * @param {string} filePath
 * @param {string|Buffer} content
 * @param {string} [encoding='utf-8']
 * @returns {Promise<{ success: boolean, path: string, bytesWritten: number }>}
 */
async function writeFile(filePathOrObj, content, encoding = 'utf-8') {
  const isObj = filePathOrObj && typeof filePathOrObj === 'object' && !Array.isArray(filePathOrObj);
  const filePath = pickPath(filePathOrObj);
  const body = isObj && filePathOrObj.content !== undefined ? filePathOrObj.content : content;
  const enc = isObj && filePathOrObj.encoding ? filePathOrObj.encoding : encoding;
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, body, enc);
  const stats = await fs.stat(filePath);
  return { success: true, path: path.resolve(filePath), bytesWritten: stats.size };
}

/**
 * Append content to the end of a file
 * @param {string} filePath
 * @param {string} content
 * @returns {Promise<{ success: boolean }>}
 */
async function appendFile(filePathOrObj, content) {
  const isObj = filePathOrObj && typeof filePathOrObj === 'object' && !Array.isArray(filePathOrObj);
  const filePath = pickPath(filePathOrObj);
  const body = isObj && filePathOrObj.content !== undefined ? filePathOrObj.content : content;
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.appendFile(filePath, body, 'utf-8');
  return { success: true };
}

/**
 * Delete a file
 * @param {string} filePath
 * @returns {Promise<{ success: boolean }>}
 */
async function deleteFile(filePath) {
  await fs.unlink(filePath);
  return { success: true };
}

/**
 * Create a directory recursively
 * @param {string} dirPath
 * @returns {Promise<{ success: boolean, path: string }>}
 */
async function createDirectory(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
  return { success: true, path: path.resolve(dirPath) };
}

/**
 * Remove a directory and its contents
 * @param {string} dirPath
 * @param {boolean} [recursive=true]
 * @returns {Promise<{ success: boolean }>}
 */
async function deleteDirectory(dirPath, recursive = true) {
  await fs.rm(dirPath, { recursive, force: true });
  return { success: true };
}

/**
 * List contents of a directory with metadata
 * @param {string} dirPath
 * @param {Object} [options] - { recursive: false, maxDepth: 2 }
 * @returns {Promise<Array<{ name: string, path: string, isDirectory: boolean, size: number, modified: Date }>>}
 */
async function listDirectory(dirPathOrObj = '.', options = {}) {
  const isObj = dirPathOrObj && typeof dirPathOrObj === 'object' && !Array.isArray(dirPathOrObj);
  const dirPath = pickPath(dirPathOrObj) || '.';
  const opts = isObj ? { ...dirPathOrObj, ...(options || {}) } : (options || {});
  const resolved = path.resolve(dirPath);
  const entries = await fs.readdir(resolved, { withFileTypes: true });

  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(resolved, entry.name);
    let size = 0;
    let modified = null;

    try {
      const stats = await fs.stat(fullPath);
      size = stats.size;
      modified = stats.mtime;
    } catch (_) {}

    const item = {
      name: entry.name,
      path: fullPath,
      isDirectory: entry.isDirectory(),
      size,
      modified
    };
    results.push(item);

    if (opts.recursive && entry.isDirectory() && (!opts.maxDepth || opts.maxDepth > 1)) {
      const subEntries = await listDirectory(fullPath, {
        ...opts,
        maxDepth: opts.maxDepth ? opts.maxDepth - 1 : undefined
      });
      results.push(...subEntries);
    }
  }

  return results;
}

/**
 * Get detailed stats of a file or directory
 * @param {string} targetPath
 * @returns {Promise<Object>}
 */
async function getFileStats(targetPath) {
  const stats = await fs.stat(targetPath);
  return {
    path: path.resolve(targetPath),
    size: stats.size,
    isFile: stats.isFile(),
    isDirectory: stats.isDirectory(),
    created: stats.birthtime,
    modified: stats.mtime
  };
}

/**
 * Copy file from source to destination
 * @param {string} src
 * @param {string} dest
 */
async function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  await fs.mkdir(destDir, { recursive: true });
  await fs.copyFile(src, dest);
  return { success: true, src: path.resolve(src), dest: path.resolve(dest) };
}

/**
 * Search for files matching pattern in a directory
 * @param {string} dirPath
 * @param {string|RegExp} pattern
 * @param {boolean} [recursive=true]
 */
async function searchFiles(dirPath, pattern, recursive = true) {
  const all = await listDirectory(dirPath, { recursive, maxDepth: 5 });
  const regex = pattern instanceof RegExp ? pattern : new RegExp(pattern, 'i');
  return all.filter(item => regex.test(item.name));
}

const GREP_SKIP_DIRS = new Set(['node_modules', '.git', '__pycache__', '.venv', 'venv', '.next', 'dist', 'build']);

/**
 * Search file contents for a string or regex pattern, returning matching file paths and line numbers.
 */
async function grepSearch(dirPathOrObj, patternArg, options = {}) {
  const isObj = dirPathOrObj && typeof dirPathOrObj === 'object' && !Array.isArray(dirPathOrObj);
  const rootPath = path.resolve(pickPath(dirPathOrObj) || '.');
  const pattern = isObj ? dirPathOrObj.pattern : patternArg;
  const opts = isObj ? { ...dirPathOrObj, ...(options || {}) } : (options || {});
  if (!pattern) {
    return { success: false, error: 'grepSearch requires a pattern.' };
  }

  const maxResults = Math.min(500, Math.max(1, Number(opts.maxResults) || 100));
  const flags = opts.caseSensitive ? 'g' : 'gi';
  const regex = opts.isRegex
    ? new RegExp(pattern, flags)
    : new RegExp(String(pattern).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);

  const matches = [];
  const walk = async (target, depth = 0) => {
    if (matches.length >= maxResults || depth > 12) return;
    let stat;
    try { stat = await fs.stat(target); } catch { return; }

    if (stat.isFile()) {
      if (stat.size > 2 * 1024 * 1024) return;
      let text;
      try { text = await fs.readFile(target, 'utf-8'); } catch { return; }
      if (text.includes('\u0000')) return;
      const lines = text.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        regex.lastIndex = 0;
        if (regex.test(lines[i])) {
          matches.push({
            file: target,
            line: i + 1,
            text: lines[i].slice(0, 300)
          });
          if (matches.length >= maxResults) return;
        }
      }
      return;
    }

    if (stat.isDirectory()) {
      let entries;
      try { entries = await fs.readdir(target, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (matches.length >= maxResults) return;
        if (entry.isDirectory() && (GREP_SKIP_DIRS.has(entry.name) || entry.name.startsWith('dist-'))) continue;
        await walk(path.join(target, entry.name), depth + 1);
      }
    }
  };

  await walk(rootPath);
  return {
    success: true,
    root: rootPath,
    totalMatches: matches.length,
    truncated: matches.length >= maxResults,
    matches
  };
}

module.exports = {
  fileExists,
  readFile,
  writeFile,
  editFile,
  multiEditFile,
  appendFile,
  deleteFile,
  createDirectory,
  deleteDirectory,
  listDirectory,
  getFileStats,
  copyFile,
  searchFiles,
  grepSearch
};
