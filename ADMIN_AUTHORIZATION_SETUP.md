# A2Z administrator authorization setup (P0.2)

The website checks the Firebase ID token custom claim `admin: true`. A successful email/password sign-in alone does not unlock the dashboard.

## One-time owner action

1. In Firebase Console, confirm that `razaghulam311@gmail.com` is the intended administrator account under Authentication → Users.
2. Download a service-account key only if you understand the risk and can store it securely. Prefer Google Application Default Credentials in a trusted admin workstation when available.
3. Keep the JSON key outside this repository. Never email it, paste it into chat, put it in `.env.local`, or commit it to Git.
4. Open a terminal in `admin-tools` and run `npm install`.
5. Set these environment variables in PowerShell (replace the project ID with the exact A2Z Firebase project ID):

```powershell
$env:FIREBASE_PROJECT_ID = "your-a2z-project-id"
$env:A2Z_ADMIN_EMAIL = "razaghulam311@gmail.com"
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\secure\a2z-firebase-adminsdk.json"
npm run grant-admin
```

If Application Default Credentials are already configured, omit `GOOGLE_APPLICATION_CREDENTIALS`.

6. Verify the script output names the expected email and project ID.
7. Sign out of the A2Z website and sign in again. The new ID token should contain `admin: true`.
8. Verify that a second ordinary Firebase user can sign in but cannot open the management dashboard or read orders.
9. Securely remove the downloaded service-account key when it is no longer needed, according to your organization's credential policy.

Do not run this against an unknown or production project. Confirm the project ID before granting the role. Never use a service-account key in browser code.


## Emulator-only administrator (development)

For local rules testing, start the emulators with `firebase.emulator.json`, create a throwaway user in the Auth Emulator UI, and run the claim tool with:

```powershell
$env:FIREBASE_PROJECT_ID = "demo-a2z-mobile"
$env:A2Z_ADMIN_EMAIL = "your-test-admin@example.test"
$env:FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099"
$env:FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080"
npm run grant-admin
```

This emulator-only mode does not require a service-account key. Do not use it as a replacement for the real project owner claim-grant procedure.
