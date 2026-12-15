# A2Z Mobile Skardu — Production setup (deployment intentionally disabled)

This repository is prepared for Firebase Hosting, but **has not been deployed**.
No Firebase project has been created or selected from this workspace. No remote Firebase resources have been changed.

## Current safe state

- Hosting target is `dist` with a single-page-app rewrite to `/index.html`.
- Firebase Web configuration is read from `VITE_FIREBASE_*` environment variables.
- The previous AI Studio Firebase config has been removed from the source tree so it cannot silently connect this build to the old project.
- `.env*` and `.firebaserc` are ignored by Git. Commit `.env.example` and `.firebaserc.example` only.
- `npm run build` now refuses to produce a production bundle if required Firebase values are missing or still placeholders.
- `firebase.json` configures Hosting and the callable Functions source. Firestore rules remain unlinked until Emulator Suite tests pass; Storage is not configured.
- The legacy standalone HTML page and downloadable ZIPs that contained a hard-coded admin password and card-entry form have been removed from `public/` and quarantined outside the project bundle. The old project-download control is disabled until a secure admin-only export service exists.
- The checkout no longer offers unsupported card or bank-transfer payment choices and no longer collects cardholder/card number/expiry/CVV fields. Available options remain COD, Easypaisa, JazzCash and shop pickup.
- `firestore.rules` now uses the `admin: true` custom claim for management permissions and private order reads. Direct client order writes and updates are denied; trusted callable Functions create orders and manage status transitions. The rules are not yet attached to `firebase.json` and have not passed Emulator Suite tests. Do not deploy them until those tests pass.

## 1. Create the Firebase project yourself

1. Open https://console.firebase.google.com/ and sign in with the Google account that should own the A2Z project.
2. Create a new project, for example `a2z-mobile-skardu-prod` (Firebase project IDs must be globally unique; choose another ID if unavailable).
3. Register a Web app in Project settings → General → Your apps.
4. Copy the Web app configuration values into `.env.production.local` as described below.
5. Enable Authentication → Sign-in method → Email/Password only when ready to configure administrator identities.
6. Create the Cloud Firestore database only after the data model and secure rules have been reviewed. The callable Functions are configured for `asia-south1`; choose the same Firestore location if available because the database location cannot be changed later. Do not enable public access rules.
7. Enable Cloud Storage only when the app's image-upload implementation and Storage rules are ready.

Creating a Firebase project, enabling paid services, choosing a billing plan, or enabling products can have account/billing consequences. Cloud Functions deployment requires a billing-enabled Firebase/Google Cloud project. Review current pricing and region availability in your own console before enabling it.

## 2. Configure the local production build

Use Node.js 24.12.0 or newer and npm 10 or newer (the lockfile includes packages declaring Node >=24.12.0).

PowerShell, from the repository root:

```powershell
Copy-Item .env.example .env.production.local
```

Edit `.env.production.local` and replace every placeholder with values from the NEW Firebase Web app:

```dotenv
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_FIREBASE_MEASUREMENT_ID=
```

These Firebase Web config values are client-side identifiers. Never put service-account JSON, Admin SDK private keys, payment secrets, or other server credentials in any `VITE_` variable. Anything prefixed `VITE_` is bundled into browser code.

Install and verify locally:

```powershell
npm ci
npm run lint
npm run build
npm run preview
```

The build script validates the Firebase variables before invoking Vite. If lint or build fails, fix the error before continuing.

## 3. Select the Firebase project locally (no deployment)

Install the Firebase CLI and authenticate:

```powershell
npm install --global firebase-tools
firebase login
firebase projects:list
firebase use --add
```

Choose the newly created A2Z project and give it the `default` alias. This creates a local `.firebaserc`, which is intentionally ignored by Git. Verify the selected project before any future remote command:

```powershell
firebase use
```

Do not run `firebase deploy`, `firebase deploy --only hosting`, or any Firestore/Storage deployment command during this preparation stage. Also do not create a Hosting preview channel on the production project for casual testing: Firebase preview URLs are public and, by default, the app served there still talks to that project’s real backend. Use the Firebase Emulator Suite or a separate staging Firebase project for testing.


## 4. Local emulator preparation (before any deployment)

From the repository root, use a demo project ID so emulator work cannot target production:

```powershell
cd functions
npm install
npm run build
cd ..
npm install --global firebase-tools
firebase emulators:start --config firebase.emulator.json --project demo-a2z-mobile
```

The emulator config loads `firestore.rules` without attaching them to the production `firebase.json` Firestore deployment target. For emulator-only development, create `.env.local` with these demo values:

```dotenv
VITE_FIREBASE_API_KEY=demo-key
VITE_FIREBASE_AUTH_DOMAIN=demo-a2z-mobile.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=demo-a2z-mobile
VITE_FIREBASE_STORAGE_BUCKET=demo-a2z-mobile.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234567890:web:demo
VITE_USE_FIREBASE_EMULATORS=true
```

These are emulator placeholders, not production credentials. The frontend then connects Auth, Firestore and Functions to localhost emulators. Create the test admin account in the Auth Emulator UI at `http://127.0.0.1:4000`. In a second terminal, run `cd admin-tools`, `npm install`, set `FIREBASE_PROJECT_ID=demo-a2z-mobile`, `A2Z_ADMIN_EMAIL` to the test account email, and `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, then run `npm run grant-admin`. Sign out/in again; the app will seed the initial catalog under the admin claim. In a third terminal at the repository root, run `npm run dev`. Test anonymous order creation through the callable function, admin-only order reads/status updates, cancellation stock restoration, and non-admin denial. Stop the emulators with Ctrl+C.

Cloud Functions deployment requires a billing-enabled Firebase project. Do not enable billing or deploy Functions until the owner has reviewed the current Firebase pricing and approved the exact project.

## 5. Production release blockers (must be resolved first)

The previous source audit identified these blockers. Hosting the frontend does not fix them:

1. The revised Firestore rules restrict management writes and private order reads to the `admin: true` claim. They are not attached to `firebase.json` and must pass Emulator Suite tests before being added to deployment configuration.
2. The client now checks the Firebase ID token's server-issued `admin: true` custom claim. The owner must grant the claim to the intended account using the trusted Admin SDK tool, then test both admin and non-admin accounts.
3. Checkout now calls a trusted Cloud Function that reads catalog prices, reserves stock, calculates delivery charges, writes the order, and returns success only after the transaction commits. Order requests use an idempotency key to prevent duplicate reservations on retries. Admin cancellation before dispatch uses a separate claim-checked callable to restore stock; dispatched orders cannot be cancelled through this workflow. Both flows still require emulator tests and owner confirmation of the cancellation policy.
4. Card collection has been removed from this checkout. Do not reintroduce card numbers, expiry dates or CVV unless a compliant payment processor is integrated. Keep Easypaisa/JazzCash manual verification clearly represented.
5. Review public settings access, customer-data subscriptions/local storage, product-image storage and backup/restore before launch.
6. Test the revised Firestore rules in the Firebase Emulator Suite, including anonymous, ordinary-user, and custom-claim admin cases. Only after review should the rules path be added to Firebase deployment configuration. Storage rules are still not implemented.

Install and use Firebase Emulator Suite only after the rules and test cases are prepared. Never use production customer data for emulator tests.

## 6. Release approval gate

A future release requires all of the following:

- Successful `npm ci`, lint/type-check, production build and browser tests.
- Tested emulator flows for customer checkout, trusted server-side pricing, order persistence and administrator roles.
- Reviewed Firestore/Storage rules and no public customer-order reads/writes.
- Confirmed store policy, delivery charges and payment methods.
- Backup and rollback plan, monitoring and budget alerts.
- Explicit owner approval for the exact Firebase project and the exact deployment command.

Only after those conditions and a separate explicit approval should a hosting deployment be performed. This document does not authorize a deployment.
