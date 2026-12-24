
import { env } from 'node:process';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { Firestore } from '@google-cloud/firestore';
import { ExternalAccountClient } from 'google-auth-library';
import { getVercelOidcToken } from '@vercel/oidc';

function createWifAuthClient() {
  const projectNumber = env.GCP_PROJECT_NUMBER;
  const serviceAccountEmail = env.GCP_SERVICE_ACCOUNT_EMAIL;
  const poolId = env.GCP_WORKLOAD_IDENTITY_POOL_ID;
  const providerId = env.GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID;

  if (!projectNumber || !serviceAccountEmail || !poolId || !providerId) {
    throw new Error(
      'Google Workload Identity Federation environment variables are incomplete.'
    );
  }

  const authClient = ExternalAccountClient.fromJSON({
    type: 'external_account',
    audience: `//iam.googleapis.com/projects/${projectNumber}/locations/global/workloadIdentityPools/${poolId}/providers/${providerId}`,
    subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
    token_url: 'https://sts.googleapis.com/v1/token',
    service_account_impersonation_url:
      `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccountEmail}:generateAccessToken`,
    subject_token_supplier: {
      getSubjectToken: async () => getVercelOidcToken(),
    },
  });

  if (!authClient) {
    throw new Error('Could not initialize Google Workload Identity Federation.');
  }

  return authClient;
}

const hasFirestoreEmulator = Boolean(env.FIRESTORE_EMULATOR_HOST);
const hasAuthEmulator = Boolean(env.FIREBASE_AUTH_EMULATOR_HOST);

if (hasFirestoreEmulator !== hasAuthEmulator) {
  throw new Error(
    'Both Firebase Auth and Firestore emulator hosts must be configured together.'
  );
}

const isEmulator = hasFirestoreEmulator && hasAuthEmulator;

const projectId = isEmulator
  ? env.GCP_PROJECT_ID || env.GCLOUD_PROJECT || 'a2z-mobile-dc750'
  : env.GCP_PROJECT_ID;

if (!projectId) {
  throw new Error('GCP_PROJECT_ID is required.');
}

const wifAuthClient = isEmulator ? null : createWifAuthClient();

const firebaseCredential = wifAuthClient
  ? {
      async getAccessToken() {
        const result = await wifAuthClient.getAccessToken();

        if (!result.token) {
          throw new Error(
            'Google authentication did not return an access token.'
          );
        }

        const expiryDate = wifAuthClient.credentials.expiry_date;

        return {
          access_token: result.token,
          expires_in: expiryDate
            ? Math.max(1, Math.floor((expiryDate - Date.now()) / 1000))
            : 3600,
        };
      },
    }
  : undefined;

const existingApp = getApps().find(
  (app) => app.name === 'a2z-vercel-api'
);

export const adminApp = existingApp ?? initializeApp(
  isEmulator
    ? { projectId }
    : { projectId, credential: firebaseCredential },
  'a2z-vercel-api'
);

export const adminAuth = getAuth(adminApp);

export const adminDb = isEmulator
  ? new Firestore({
      projectId,
      host: env.FIRESTORE_EMULATOR_HOST,
      ssl: false,
    })
  : new Firestore({
      projectId,
      authClient: wifAuthClient!,
    });
