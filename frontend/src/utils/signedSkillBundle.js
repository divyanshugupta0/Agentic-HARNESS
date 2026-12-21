function canonicalize(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalize).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalize(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function publicKeyBytes(publicKey) {
  const normalized = String(publicKey || '').trim();
  if (!normalized) throw new Error('Marketplace signing public key is not configured in the app.');
  const base64 = normalized
    .replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g, '');
  return decodeBase64(base64);
}

export async function verifySignedSkillBundle(bundle, publicKey) {
  if (!bundle || typeof bundle !== 'object' || Array.isArray(bundle)) {
    throw new Error('The skill bundle has an invalid format.');
  }
  if (typeof bundle.signature !== 'string' || !bundle.signature) {
    throw new Error(`Skill "${bundle.id || 'unknown'}" is unsigned and cannot be installed.`);
  }
  if (!globalThis.crypto?.subtle) {
    throw new Error('This app runtime does not support signed Marketplace bundles.');
  }

  const key = await crypto.subtle.importKey(
    'spki',
    publicKeyBytes(publicKey),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const { signature, ...unsignedManifest } = bundle;
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    decodeBase64(signature),
    new TextEncoder().encode(canonicalize(unsignedManifest))
  );
  if (!valid) {
    throw new Error(`Signature verification failed for skill "${bundle.id || 'unknown'}".`);
  }
  return true;
}

export { canonicalize as canonicalizeSignedSkillBundle };
