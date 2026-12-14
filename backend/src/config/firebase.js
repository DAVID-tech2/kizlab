import admin from 'firebase-admin';

let db = null;
let auth = null;
let initialized = false;
let hasServiceAccount = false;

export function initFirebaseAdmin() {
  if (initialized) return { db, auth, hasServiceAccount };
  initialized = true;

  const projectId = process.env.FIREBASE_PROJECT_ID || 'kizlab';
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  try {
    if (rawJson && rawJson.trim().startsWith('{')) {
      const serviceAccount = JSON.parse(rawJson);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id || projectId,
      });
      hasServiceAccount = true;
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId,
      });
      hasServiceAccount = true;
    } else {
      // Initialize with projectId only; Admin operations requiring service account
      // will report clearly until FIREBASE_SERVICE_ACCOUNT_JSON is provided.
      admin.initializeApp({ projectId });
      hasServiceAccount = false;
    }

    db = admin.firestore();
    auth = admin.auth();
  } catch (err) {
    console.warn('[Firebase Admin] Initialization warning:', err.message);
  }

  return { db, auth, hasServiceAccount };
}

export function getFirestoreDb() {
  if (!initialized) initFirebaseAdmin();
  return db;
}

export function getFirebaseAuth() {
  if (!initialized) initFirebaseAdmin();
  return auth;
}

export function isAdminSdkReady() {
  if (!initialized) initFirebaseAdmin();
  return hasServiceAccount;
}
