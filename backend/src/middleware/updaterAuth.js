const { verifyFirebaseIdToken } = require('../services/firebaseIdToken');

function configuredAdminUids() {
  return new Set(
    String(process.env.UPDATER_ADMIN_UIDS || '')
      .split(',')
      .map((uid) => uid.trim())
      .filter(Boolean)
  );
}

async function requireUpdaterUser(req, res, next) {
  const adminUids = configuredAdminUids();
  if (!adminUids.size) {
    return res.status(503).json({ error: 'Updater access is not configured. Add Firebase UIDs to UPDATER_ADMIN_UIDS.' });
  }

  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'A Firebase sign-in is required.' });
  }

  try {
    const decoded = await verifyFirebaseIdToken(match[1]);
    if (!adminUids.has(decoded.uid)) {
      return res.status(403).json({ error: 'This Firebase account is not authorized to manage releases.' });
    }
    req.user = {
      id: decoded.uid,
      uid: decoded.uid,
      email: decoded.email || null,
      name: decoded.name || null
    };
    return next();
  } catch (error) {
    if (error.code === 'FIREBASE_TOKEN_INVALID') {
      return res.status(401).json({ error: 'Your Firebase sign-in has expired. Please sign in again.' });
    }
    console.error('Updater Firebase authentication failed:', error.message);
    return res.status(503).json({ error: 'Firebase token verification is unavailable. Check FIREBASE_PROJECT_ID and the backend network connection.' });
  }
}

module.exports = { requireUpdaterUser };
