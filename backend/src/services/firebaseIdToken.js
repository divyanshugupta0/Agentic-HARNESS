const crypto = require('node:crypto');

const GOOGLE_SIGNING_KEYS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let cachedKeys = null;
let keysExpireAt = 0;

function invalidToken(message = 'Invalid Firebase ID token') {
  const error = new Error(message);
  error.code = 'FIREBASE_TOKEN_INVALID';
  return error;
}

async function getSigningKeys(forceRefresh = false) {
  if (!forceRefresh && cachedKeys && Date.now() < keysExpireAt) return cachedKeys;

  const response = await fetch(GOOGLE_SIGNING_KEYS_URL, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error(`Firebase signing-key service returned HTTP ${response.status}`);

  const payload = await response.json();
  if (!Array.isArray(payload.keys)) throw new Error('Firebase signing-key response is invalid');
  const maxAge = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/i)?.[1] || 3600);
  cachedKeys = payload.keys;
  keysExpireAt = Date.now() + Math.min(maxAge, 24 * 60 * 60) * 1000;
  return cachedKeys;
}

function decodeJsonSegment(segment) {
  try {
    return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
  } catch {
    throw invalidToken();
  }
}

async function findSigningKey(keyId) {
  let keys = await getSigningKeys();
  let key = keys.find((candidate) => candidate.kid === keyId);
  if (!key) {
    keys = await getSigningKeys(true);
    key = keys.find((candidate) => candidate.kid === keyId);
  }
  if (!key || key.kty !== 'RSA' || key.alg !== 'RS256' || key.use !== 'sig') {
    throw invalidToken();
  }
  return key;
}

async function verifyFirebaseIdToken(token) {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID is not configured on the backend');

  if (typeof token !== 'string' || token.length > 8192) throw invalidToken();
  const parts = token.split('.');
  if (parts.length !== 3) throw invalidToken();

  const header = decodeJsonSegment(parts[0]);
  const claims = decodeJsonSegment(parts[1]);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw invalidToken();

  const key = await findSigningKey(header.kid);
  const publicKey = crypto.createPublicKey({ key, format: 'jwk' });
  const signedBytes = Buffer.from(`${parts[0]}.${parts[1]}`);
  let signature;
  try {
    signature = Buffer.from(parts[2], 'base64url');
  } catch {
    throw invalidToken();
  }
  if (!crypto.verify('RSA-SHA256', signedBytes, publicKey, signature)) throw invalidToken();

  const now = Math.floor(Date.now() / 1000);
  if (
    claims.aud !== projectId
    || claims.iss !== `https://securetoken.google.com/${projectId}`
    || typeof claims.sub !== 'string'
    || !claims.sub.length
    || claims.sub.length > 128
    || !Number.isInteger(claims.exp)
    || claims.exp <= now
    || !Number.isInteger(claims.iat)
    || claims.iat > now + 60
    || !Number.isInteger(claims.auth_time)
    || claims.auth_time > now + 60
    || (claims.nbf !== undefined && (!Number.isInteger(claims.nbf) || claims.nbf > now))
  ) {
    throw invalidToken();
  }

  return { ...claims, uid: claims.sub };
}

module.exports = { verifyFirebaseIdToken };
