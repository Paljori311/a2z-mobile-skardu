# A2Z Mobile Skardu — Handoff

**Updated:** 2026-12-15 (continued session)
**Source inspected:** `a2z_skardu.zip`
**Working copy:** `/mnt/data/a2z_work`
**Live website:** https://a2z-mobile-skardu.vercel.app/
**Deployment:** GitHub + Vercel (not verified in this session)

## 1. Project status

- Existing React 19 + TypeScript + Vite 8 frontend is present.
- Firebase Authentication and `admin: true` custom-claim authorization are implemented in source.
- Firestore products, announcements, settings, and orders services are present.
- Cloud Functions callable endpoints exist for customer order creation and administrator order-status changes.
- Checkout function performs server-side product/price/stock checks, transactionally reserves stock, and creates orders with request-ID idempotency.
- Admin status function validates role and status transitions and restores stock on cancellation.
- Overall status: **PARTIAL — production readiness not established**.

## 2. Completed this session

- Inspected the attached ZIP structure, project documentation, Firebase configuration, Firestore rules, frontend Firebase/auth/order services, and Cloud Functions source.
- Confirmed `firebase.json` currently links `firestore.rules` (older documentation incorrectly says the rules are unlinked).
- Confirmed Firestore emulator port is `8081` in both `firebase.json` and frontend emulator connection.
- Removed these three obsolete artifacts from `public/` in the working copy:
  - `public/a2z-mobile-skardu.html`
  - `public/a2z-mobile-skardu-latest.zip`
  - `public/a2z-mobile-skardu-ready-to-run.zip`
- Kept local environment values out of this handoff and the sanitized working source.

## 3. Continued P0 security review (2026-12-15)

- Reopened the working source and this handoff before continuing.
- Re-ran `npm --prefix functions run build`: **PASS** (`tsc` completed with exit code 0).
- Reviewed the actual Firestore rules and callable Functions source. Rules deny direct client order creation, updates, and deletes; order reads require `admin: true`. Product, announcement, and settings writes require the admin custom claim.
- Verified the admin status UI calls `updateAdminOrderStatus`; `updateOrderStatusInDb` has no references elsewhere in `src/` and is a dead direct-write helper. It was not removed because the current release is blocked on emulator testing and no frontend build can currently be run.
- Confirmed an unresolved P0 abuse-control gap: `createCustomerOrder` is callable without requiring authentication and does not set `enforceAppCheck`. Guest checkout appears intentional, so simply requiring Firebase Auth would break the customer flow. App Check needs a configured provider/site key and Firebase Console setup before enforcement can safely be enabled.
- Identified a settings-scope hardening opportunity: Firestore currently allows public reads across the entire `/settings/{settingId}` collection. The app currently reads `settings/store_config` and `settings/connection_test`; the store config contains public contact and payment instructions. Consider narrowing anonymous reads to those exact documents, but do not deploy a rules change before emulator tests.
- Verified the Admin SDK claim-grant script reads service-account credentials from a local file / application default credentials and does not embed a credential in website source.
- Firebase CLI and root dependencies are not installed in this working environment; Firestore Emulator and browser end-to-end tests remain blocked.

## 4. Modified files

- Deleted the three legacy artifacts listed above from `public/`.
- Updated `PROJECT_STATUS.md` with the 2026-12-15 archive verification findings.
- Created `A2Z_HANDOFF.md`.
- No application source logic, Firestore rules, production database, or deployment settings were changed.

## 5. Errors / risks found

- The archive unexpectedly contained a legacy standalone HTML admin page with hard-coded legacy admin password strings and a legacy CVV-related field, plus two downloadable ZIP copies. These were removed from `public/` in the working copy.
- The same legacy artifacts also existed in stale `dist/` in the uploaded archive. `dist/` is generated output and was not included in the working copy; a fresh production build is required after dependencies/configuration are ready.
- `.env.local` was present in the uploaded ZIP with populated Firebase client configuration entries. Values were not exposed. Do not share or commit local environment files; rotate/review credentials if any non-public secrets were ever placed there.
- `firebase.json` links Firestore rules for deployment, while older docs claim otherwise. Rules have not been emulator-tested.
- App Check / callable abuse controls are not evidenced in the source.
- No Storage rules/configuration or verified secure product-image upload flow were found.
- `updateOrderStatusInDb` direct client helper remains in `src/services/storeDb.ts`; current admin path appears to use the callable. Confirm all references before removal.
- `functions/package.json` targets Node 22; root `package.json` requires Node >=24.12.0. Verify Vercel and local build runtime compatibility.
- No `vercel.json` or Git metadata was included, so Vercel/GitHub configuration cannot be verified from the ZIP.

## 6. Tests and actual results

| Check | Result | Evidence / limitation |
|---|---|---|
| ZIP readable / source inventory | PASS | 5,957 archive entries; source extracted excluding dependencies, generated output, Git metadata, and `.env.local` |
| Legacy artifact scan | PASS (working copy) | Removed the three public legacy files; archive itself remains unchanged |
| Firebase / Firestore config inspection | PASS | Config JSON inspected; Firestore rules linked; emulator port 8081 |
| Auth / admin claim source inspection | PASS | `observeAuthState` checks server-issued `admin` claim |
| Cloud Functions behavior inspection | PASS (source only) | Both callable functions reviewed; no runtime test implied |
| `npm run lint` | FAIL / BLOCKED | Attempted; TypeScript reports missing `vite/client` type definitions because root dependencies are absent |
| `npm run build` | BLOCKED AS EXPECTED | Attempted; environment guard stopped because all six required Firebase Web config variables are absent in the sanitized working copy |
| `npm --prefix functions run build` | PASS | Re-run in continued session; TypeScript compiler exited successfully |
| Firestore rules / emulator tests | PENDING | Emulator not started; rules not validated |
| Checkout / admin / stock E2E | PENDING | No emulator or browser E2E run |
| Vercel / GitHub production verification | BLOCKED | No Vercel/GitHub connector access or repository metadata in ZIP |
| Production deployment | NOT PERFORMED | No deployment, push, Firebase writes, or destructive production action |

## 7. Remaining tasks

### P0 — Security / release blockers
1. Ensure the three legacy artifacts are absent from the current Git working tree and Vercel deploy output; deploy only from the cleaned source and a fresh build.
2. Verify the `.env.local` file was not committed to GitHub. Rotate any actual secrets if present; Firebase web config identifiers alone are not service-account secrets.
3. Run Firestore rules tests in the Emulator Suite before any deployment because `firebase.json` currently links the rules.
4. Test admin custom claim with both authorized and ordinary users.
5. Configure an App Check provider and enable/test callable enforcement without breaking guest checkout.
6. Narrow anonymous `/settings` reads to the intended public documents after emulator validation.

### P1 — Core workflows
1. Run emulator checkout test: authoritative pricing, stock deduction, duplicate request retry, out-of-stock rejection.
2. Run admin order status transitions and cancellation stock-restoration tests.
3. Verify product CRUD and catalog consistency.
4. Verify WhatsApp handoff, checkout success/failure handling, and mobile browser flows.

### P2 — Admin / operations
1. Verify announcements, store settings, product images, stock changes, and order management in browser.
2. Implement/review Storage rules and secure image upload if image upload is required.
3. Remove unused direct order update helper only after reference search and tests.

### P3 — Optional
- UI polish only after P0/P1/P2 verification.

## 8. Current working position

The working copy at `/mnt/data/a2z_work` contains the source files with the three legacy `public/` artifacts removed, plus the updated status and handoff documents. The uploaded ZIP was not modified. A sanitized replacement source ZIP was created at `/mnt/data/A2Z_Mobile_Skardu_cleaned_source.zip`; it includes the handoff and updated project status, excludes `.env.local`, `.firebaserc`, `dist/`, dependency folders, logs, and the removed legacy public artifacts.

## 9. Exact next action

Next: obtain the Firebase App Check site key/provider choice and verify Firebase Console access; then install root dependencies under Node.js >=24.12.0, run lint/build, and set up Firebase Emulator Suite with a demo project. Execute Firestore rules tests and callable order/admin stock tests before changing or deploying any rules/functions.

## 10. Git status / latest commit

- Git metadata is absent from the supplied ZIP.
- Git status: **UNKNOWN / NOT AVAILABLE**.
- Latest commit: **UNKNOWN / NOT AVAILABLE**.
- Do not assume changes are committed.

## 11. Deployment status

- Live URL provided by owner: https://a2z-mobile-skardu.vercel.app/
- Current live status and deployment commit: **NOT VERIFIED**.
- No GitHub push, Vercel deployment, Firebase deployment, or production data change was performed.

## 12. Important warnings

- Do not upload or commit `.env.local`, service-account JSON, private keys, or other secrets.
- Do not deploy Firestore rules until emulator tests pass.
- Do not deploy Functions until runtime compatibility, billing implications, and emulator tests are reviewed.
- Do not run production deployment or push to the production branch without explicit owner approval.
- Source code is authoritative over older documentation where they disagree.

## 13. Continued execution — 2026-12-16

### Source re-open and verification
- Reopened `/mnt/data/a2z_skardu.zip`, the cleaned source archive, and the current handoff before continuing.
- Extracted the cleaned source to `/mnt/data/a2z_project` for continued inspection. This is the current working source directory for this session.
- Confirmed the frontend currently reads only `settings/store_config` (store settings subscription) and `settings/connection_test` (non-blocking connectivity check). `saveStoreSettingsToDb` writes `store_config`; admin rules protect writes.
- Confirmed guest checkout is intentional in `createCustomerOrder`; do not require Firebase Authentication for customer order creation as a shortcut.
- Confirmed `createCustomerOrder` is a callable with `maxInstances: 5` but currently has no `enforceAppCheck` option. App Check enforcement cannot be safely switched on until the web provider/site key and Firebase Console configuration are set up and guest checkout is verified.
- Rechecked cancellation logic: restocking occurs only when transitioning from a non-cancelled state to `cancelled`; a repeated cancellation does not restock again.

### Dependency / test attempt
- Runtime in this execution environment: Node.js `v22.16.0`, npm `10.9.2`.
- Root `package.json` requires Node.js `>=24.12.0`; multiple installed Firebase packages also declare Node.js `>=24.12.0`.
- Ran `npm ci --no-audit --no-fund` twice in `/mnt/data/a2z_project`; both attempts timed out before dependencies were installed. No usable root `node_modules/.bin/tsc` or `vite` was present afterward.
- Therefore root lint/build remain **BLOCKED**, not passed. No Firebase CLI/emulator available; Firestore rules tests remain **PENDING**.

### Changes this continuation
- No application source code, Firestore rules, Functions, or production configuration changed.
- No App Check enforcement was enabled because provider configuration and runtime verification are missing.
- No production deployment, GitHub push, Firebase deploy, or database mutation occurred.

### Exact next action
1. Run this project with Node.js `>=24.12.0` and complete `npm ci` in the root.
2. Run `npm run lint` and `npm run build` with the six required Firebase web environment values supplied securely (do not put them in a committed file).
3. Install/use Firebase CLI and run Firestore rules tests in the Emulator Suite using a demo project ID.
4. Add emulator assertions for public reads of only `store_config` and `connection_test`, denial of other settings docs to unauthenticated users, admin-only writes, private order reads, and denial of direct order writes.
5. Configure Firebase App Check for the deployed web app, verify valid/invalid token behavior with guest checkout, and only then enable callable enforcement.

### Current state / Git / deployment
- Working source: `/mnt/data/a2z_project` (extracted from cleaned archive; no app code changed in this continuation).
- Updated session records: `/mnt/data/a2z_work/A2Z_HANDOFF.md` and `/mnt/data/a2z_work/PROJECT_STATUS.md`.
- Git metadata and commit remain unavailable from the supplied ZIP.
- Production website remains unverified; no deployments or pushes performed.

## Continued execution � 2026-12-18

### Backend migration
- Firebase Cloud Functions deployment was avoided because the owner chose to remain on Firebase Spark.
- Customer order creation and admin order-status operations were migrated to Vercel API routes.
- Added:
  - api/orders.ts
  - api/admin/order-status.ts
  - api/_lib/firebase-admin.ts
  - api/_lib/http.ts
- Updated src/services/orders.ts to call the Vercel API routes.
- Google Cloud Workload Identity Federation was configured for the Vercel production environment.
- Production WIF authentication has NOT yet been verified through a deployment.

### Local verification
- Firebase Auth and Firestore emulators started successfully.
- Local admin account authenticated and dashboard opened.
- Catalogue seeding: PASS.
- Customer order creation: PASS.
- Stock deduction: PASS.
- Admin cancellation: PASS.
- Stock restoration: PASS.
- Duplicate cancellation protection: PASS.
- Pending ? Confirmed ? Shipped ? Delivered: PASS.
- Duplicate checkout request/idempotency test: NOT TESTED.
- Production Firebase data was not modified by these local tests.

### Code quality
- npm run lint: PASS.
- npm run build: PASS.
- Vite emitted a non-blocking __dirname configuration warning.
- Build output generated successfully for Firebase project a2z-mobile-dc750.

### Git and deployment
- Pending changes include API routes, package files, .gitignore, src/services/orders.ts and handoff documentation.
- Backup files remain untracked and must not be committed.
- .env.local and .vercel are ignored by Git.
- .env.example is explicitly allowed.
- No commit, push, or production deployment has been confirmed.
- Production deployment remains NOT PERFORMED.

### Remaining work
1. Review all API source files and security behavior.
2. Test duplicate checkout request idempotency.
3. Verify production WIF authentication after an approved deployment.
4. Review environment variables and Vercel production configuration.
5. Review Git changes and remove unnecessary backup files.
6. Obtain explicit approval before production deployment.
