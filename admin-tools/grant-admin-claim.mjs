import { applicationDefault, cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFile } from 'node:fs/promises';

const projectId = process.env.FIREBASE_PROJECT_ID;
const adminEmail = process.env.A2Z_ADMIN_EMAIL;
const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

if (!projectId || !adminEmail) {
  throw new Error('Set FIREBASE_PROJECT_ID and A2Z_ADMIN_EMAIL before running this tool.');
}

const isAuthEmulator = Boolean(process.env.FIREBASE_AUTH_EMULATOR_HOST);
let appOptions = { projectId };
if (!isAuthEmulator) {
  let credential = applicationDefault();
  if (serviceAccountPath) {
    const serviceAccount = JSON.parse(await readFile(serviceAccountPath, 'utf8'));
    credential = cert(serviceAccount);
  }
  appOptions = { ...appOptions, credential };
}

initializeApp(appOptions);
const auth = getAuth();
const user = await auth.getUserByEmail(adminEmail);
await auth.setCustomUserClaims(user.uid, {
  ...(user.customClaims || {}),
  admin: true,
});
console.log(`Administrator claim granted to ${adminEmail} (UID: ${user.uid}) in ${projectId}.`);
console.log('The user must sign out and sign in again to receive the updated ID token.');
