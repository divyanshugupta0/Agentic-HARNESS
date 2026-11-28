const SEMVER_REGEX = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;

export function canonicalVersion(version) {
  return String(version || '').trim().replace(/^v/i, '');
}

export function canonicalKey(version) {
  return `v${canonicalVersion(version).replace(/[.#$/[\]]/g, '_')}`;
}

export function parseSemver(version) {
  const match = String(version || '').trim().match(SEMVER_REGEX);
  if (!match) return null;
  const [, major, minor, patch, pre] = match;
  return {
    major: Number(major),
    minor: Number(minor),
    patch: Number(patch),
    prerelease: pre ? pre.split('.') : []
  };
}

export function isValidSemver(version) {
  return parseSemver(version) !== null;
}

function comparePrerelease(aParts, bParts) {
  if (aParts.length === 0 && bParts.length === 0) return 0;
  if (aParts.length === 0) return 1;
  if (bParts.length === 0) return -1;

  const len = Math.max(aParts.length, bParts.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= aParts.length) return -1;
    if (i >= bParts.length) return 1;

    const a = aParts[i];
    const b = bParts[i];
    const aNum = /^\d+$/.test(a);
    const bNum = /^\d+$/.test(b);

    if (aNum && bNum) {
      const diff = Number(a) - Number(b);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    } else if (aNum !== bNum) {
      return aNum ? -1 : 1;
    } else if (a !== b) {
      return a > b ? 1 : -1;
    }
  }
  return 0;
}

/**
 * Compares two semantic version strings.
 * Returns 1 if a > b, -1 if a < b, 0 if equal, or null if either version is invalid.
 */
export function compareSemver(a, b) {
  const parsedA = parseSemver(a);
  const parsedB = parseSemver(b);
  if (!parsedA || !parsedB) return null;

  for (const field of ['major', 'minor', 'patch']) {
    if (parsedA[field] > parsedB[field]) return 1;
    if (parsedA[field] < parsedB[field]) return -1;
  }

  return comparePrerelease(parsedA.prerelease, parsedB.prerelease);
}
