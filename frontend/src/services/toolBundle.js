import { strFromU8, unzipSync } from 'fflate';

export const MAX_TOOL_BUNDLE_BYTES = 256 * 1024;
const MAX_UNPACKED_BYTES = 1024 * 1024;
const MAX_TOOL_SOURCE_BYTES = 128 * 1024;
const TOOL_ID_PATTERN = /^[a-z][a-z0-9_-]{0,47}$/;

function validateZipDirectory(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const searchStart = Math.max(0, bytes.length - 65_557);
  let endOffset = -1;
  for (let offset = bytes.length - 22; offset >= searchStart; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      endOffset = offset;
      break;
    }
  }
  if (endOffset < 0 || view.getUint16(endOffset + 4, true) !== 0 ||
      view.getUint16(endOffset + 6, true) !== 0 ||
      view.getUint16(endOffset + 8, true) !== view.getUint16(endOffset + 10, true)) {
    throw new Error('Tool ZIP has an invalid or multi-disk directory.');
  }
  const count = view.getUint16(endOffset + 10, true);
  const directorySize = view.getUint32(endOffset + 12, true);
  let offset = view.getUint32(endOffset + 16, true);
  if (count === 0 || count > 64 || offset + directorySize > endOffset) {
    throw new Error('Tool ZIP has an invalid file directory.');
  }

  let totalSize = 0;
  for (let index = 0; index < count; index += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('Tool ZIP has a malformed file entry.');
    const flags = view.getUint16(offset + 8, true);
    const method = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const unpackedSize = view.getUint32(offset + 24, true);
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    if ((flags & 1) !== 0 || (method !== 0 && method !== 8) ||
        compressedSize === 0xffffffff || unpackedSize === 0xffffffff) {
      throw new Error('Tool ZIP uses encryption, unsupported compression, or ZIP64.');
    }
    totalSize += unpackedSize;
    if (totalSize > MAX_UNPACKED_BYTES || compressedSize > bytes.length) {
      throw new Error('Tool ZIP expands beyond the 1 MB unpacked size limit.');
    }
    offset += 46 + nameLength + extraLength + commentLength;
    if (offset > endOffset) throw new Error('Tool ZIP has a malformed file directory.');
  }
}

export function parseToolBundle(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length === 0 || bytes.length > MAX_TOOL_BUNDLE_BYTES) {
    throw new Error('Tool ZIP must be between 1 byte and 256 KB.');
  }

  validateZipDirectory(bytes);
  const entries = unzipSync(bytes);
  const paths = Object.keys(entries);
  if (paths.length > 64) throw new Error('Tool ZIP cannot contain more than 64 files.');

  let unpackedSize = 0;
  for (const path of paths) {
    if (
      !path ||
      path.startsWith('/') ||
      path.includes('\\') ||
      path.split('/').some((part) => part === '..' || part === '.')
    ) {
      throw new Error(`Tool ZIP contains an unsafe path: ${path}`);
    }
    unpackedSize += entries[path].length;
    if (unpackedSize > MAX_UNPACKED_BYTES) {
      throw new Error('Tool ZIP expands beyond the 1 MB unpacked size limit.');
    }
  }

  const manifestBytes = entries['tool-bundle.json'];
  if (!manifestBytes) throw new Error('Tool ZIP must contain a root tool-bundle.json manifest.');

  let manifest;
  try {
    manifest = JSON.parse(strFromU8(manifestBytes));
  } catch {
    throw new Error('tool-bundle.json must contain valid JSON.');
  }
  if (!Array.isArray(manifest.tools) || manifest.tools.length === 0 || manifest.tools.length > 32) {
    throw new Error('The bundle manifest must define between 1 and 32 tools.');
  }

  const seenToolIds = new Set();
  const tools = manifest.tools.map((tool) => {
    const id = String(tool?.id || '').trim();
    const name = String(tool?.name || '').trim();
    const description = String(tool?.description || '').trim();
    const entry = String(tool?.entry || '').trim();
    const parameters = tool?.parameters;

    if (!TOOL_ID_PATTERN.test(id) || seenToolIds.has(id)) {
      throw new Error(`Tool ID "${id}" is invalid or duplicated.`);
    }
    seenToolIds.add(id);
    if (!name || name.length > 80 || !description || description.length > 500) {
      throw new Error(`Tool "${id}" needs a name and a description (80 and 500 characters max).`);
    }
    if (
      !entry ||
      entry.startsWith('/') ||
      entry.includes('/') ||
      entry.includes('\\') ||
      entry.split('/').some((part) => part === '..' || part === '.') ||
      !entry.endsWith('.js') ||
      !entries[entry]
    ) {
      throw new Error(`Tool "${id}" must reference an included JavaScript entry file.`);
    }
    if (
      !parameters ||
      typeof parameters !== 'object' ||
      Array.isArray(parameters) ||
      parameters.type !== 'object' ||
      JSON.stringify(parameters).length > 32 * 1024
    ) {
      throw new Error(`Tool "${id}" must define an object parameters schema under 32 KB.`);
    }
    if (entries[entry].length > MAX_TOOL_SOURCE_BYTES) {
      throw new Error(`Tool source "${entry}" exceeds the 128 KB limit.`);
    }

    return { id, name, description, entry, parameters };
  });

  const files = Object.fromEntries(
    paths
      .filter((path) => path.endsWith('.js'))
      .map((path) => [path, strFromU8(entries[path])])
  );
  if (Object.keys(files).length !== tools.length) {
    throw new Error('The ZIP must contain exactly one JavaScript entry file per tool.');
  }

  return { tools, files };
}

export function bytesToBase64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

export function base64ToBytes(value) {
  const encoded = String(value || '');
  if (!encoded || encoded.length > 350000) throw new Error('Stored tool bundle exceeds the allowed size.');
  const binary = atob(encoded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
