
import { env } from 'node:process';

import {
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';

import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Emulator configuration
const hasFirestoreEmulator = Boolean(env.FIRESTORE_EMULATOR_HOST);
const hasAuthEmulator = Boolean(env.FIREBASE_AUTH_EMULATOR_HOST);

if (hasFirestoreEmulator !== hasAuthEmulator) {
  throw new Error(
    'Both Firebase Auth and Firestore emulator hosts must be configured together.'
  );
}

const isEmulator = hasFirestoreEmulator && hasAuthEmulator;

// Firebase project ID
const projectId =
  env.FIREBASE_PROJECT_ID ||
  env.GCP_PROJECT_ID ||
  env.GCLOUD_PROJECT ||
  (isEmulator ? 'a2z-mobile-dc750' : undefined);

if (!projectId) {
  throw new Error('FIREBASE_PROJECT_ID is required.');
}

// Existing Firebase Admin app
const existingApp = getApps().find(
  (app) => app.name === 'a2z-vercel-api'
);

// Initialize Firebase Admin
function initializeFirebaseAdmin() {
  if (existingApp) {
    return existingApp;
  }

  // Emulator does not need service account credentials
  if (isEmulator) {
    return initializeApp(
      { projectId },
      'a2z-vercel-api'
    );
  }

  const clientEmail = env.FIREBASE_CLIENT_EMAIL;

  const privateKey = env.FIREBASE_PRIVATE_KEY?.replace(
    /\\n/g,
    '\n'
  );

  if (!clientEmail || !privateKey) {
    throw new Error(
      'Firebase Admin credentials are missing. Check FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.'
    );
  }

  return initializeApp(
    {
      credential: cert({
        projectId,
        clientEmail,
        privateKey,
      }),
      projectId,
    },
    'a2z-vercel-api'
  );
}

export const adminApp = initializeFirebaseAdmin();

// Firebase Authentication
export const adminAuth = getAuth(adminApp);

// Cloud Firestore
export const adminDb = getFirestore(adminApp);
