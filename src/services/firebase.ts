import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer, connectFirestoreEmulator } from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';

const env = import.meta.env;

const requiredFirebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

const missingConfig = Object.entries(requiredFirebaseConfig)
  .filter(([, value]) => !value?.trim())
  .map(([key]) => key);

if (missingConfig.length > 0) {
  throw new Error(
    `Firebase is not configured. Add these values to your local .env file: ${missingConfig.join(', ')}`,
  );
}

const firebaseConfig = {
  ...requiredFirebaseConfig,
  ...(env.VITE_FIREBASE_MEASUREMENT_ID
    ? { measurementId: env.VITE_FIREBASE_MEASUREMENT_ID }
    : {}),
};

// Each deployment receives configuration for its own Firebase project.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

if (env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8081);
}

/** Verify Firestore connectivity without exposing data or writing test records. */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'settings', 'connection_test'));
    console.info('Firestore connection check completed.');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore client is offline.');
    } else {
      console.warn('Firestore connection check was not successful:', error);
    }
    return false;
  }
}

// Preserve the existing non-blocking connectivity check.
void testFirestoreConnection();

export default app;
