import { getFirebaseAuth, getFirestoreDb, isAdminSdkReady } from '../config/firebase.js';

/**
 * Verifies a Firebase ID token from `Authorization: Bearer <token>` and
 * ensures the caller is an authorized KIZLAB admin (either `admin: true`
 * custom claim or an allowlisted `admins/{uid}` document in Firestore).
 */
export async function verifyAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
  }

  if (!isAdminSdkReady()) {
    return res.status(503).json({
      error: 'Firebase Admin SDK service account is not configured on the backend server.',
    });
  }

  try {
    const auth = getFirebaseAuth();
    const db = getFirestoreDb();
    const decoded = await auth.verifyIdToken(match[1], true);

    let isAdmin = decoded.admin === true;
    if (!isAdmin && db) {
      const adminDoc = await db.collection('admins').doc(decoded.uid).get();
      isAdmin = adminDoc.exists && adminDoc.data()?.role === 'admin';
    }

    if (!isAdmin) {
      return res.status(403).json({ error: 'Forbidden: Admin privileges required.' });
    }

    req.user = decoded;
    return next();
  } catch (err) {
    console.warn('[verifyAdmin] Token verification failed:', err.message);
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}
