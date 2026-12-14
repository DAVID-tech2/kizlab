import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import admin from 'firebase-admin';

const backendEnv = path.resolve(import.meta.dirname, '../backend/.env');
if (fs.existsSync(backendEnv)) {
  const dotenv = await import('dotenv');
  dotenv.config({ path: backendEnv });
}

const targetEmail = process.argv[2];
if (!targetEmail) {
  console.error('Usage: node set-admin.mjs <user-email>');
  process.exit(1);
}

const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const projectId = process.env.FIREBASE_PROJECT_ID || 'kizlab';

if (rawJson && rawJson.trim().startsWith('{')) {
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(rawJson)), projectId });
} else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  admin.initializeApp({ credential: admin.credential.applicationDefault(), projectId });
} else {
  console.error('Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS first.');
  process.exit(1);
}

const user = await admin.auth().getUserByEmail(targetEmail);
await admin.auth().setCustomUserClaims(user.uid, { admin: true });
await admin.firestore().collection('admins').doc(user.uid).set(
  {
    email: user.email,
    role: 'admin',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  },
  { merge: true }
);

console.log(`Granted KIZLAB admin privileges to ${user.email} (uid: ${user.uid}).`);
