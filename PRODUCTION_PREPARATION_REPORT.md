# A2Z Mobile Skardu — Production preparation report

**Status: prepared locally; NOT deployed.** No Firebase project was created, no Hosting release was made, and no production Firebase data, rules, users, or billing settings were changed.

## Files changed

- `src/services/firebase.ts` — removed the fixed AI Studio config import; initialize Firebase from the selected environment's `VITE_FIREBASE_*` settings and fail with a clear message when required settings are missing.
- `src/vite-env.d.ts` — typed the Firebase Vite environment variables.
- `.env.example` — contains placeholders for a new Firebase Web app; no credentials are included.
- `scripts/check-firebase-env.mjs` — production build guard checks the production Firebase configuration without requiring installed packages.
- `package.json`, `package-lock.json` — declare Node.js `>=24.12.0` and npm `>=10`; production build runs the Firebase config guard before Vite.
- `firebase.json` — Hosting-only config (`dist`, SPA rewrite, cache behavior and baseline response headers). No Firestore or Storage deploy targets are declared.
- `.firebaserc.example` — placeholder project alias template; the real `.firebaserc` remains local and ignored.
- `README.md`, `PRODUCTION_DEPLOYMENT.md` — setup and release-gate instructions.
- `firestore.rules`, `security_spec.md` — the original unsafe rules were replaced in the 2026-12-06 follow-up with an admin-claim access model; the new rules remain unlinked from production deployment pending emulator validation.
- `firebase-blueprint.json` — new order payment-method enum narrowed to COD, Easypaisa, JazzCash and pickup.
- `src/components/DirectOrderModal.tsx` — removed cardholder/card number/expiry/CVV entry and removed unapproved bank-transfer choice. Checkout choices remain COD, Easypaisa, JazzCash and shop pickup.
- `src/data/products.ts`, `src/App.tsx`, `src/components/AdminPanel.tsx` — removed new card-data handling/display and retained old card/bank payment labels only for compatibility with previously stored order records.
- `src/components/AdminPanel.tsx` — disabled the public ZIP download control until an administrator-only export service exists.

## Quarantined legacy public artifacts

The following files were removed from `public/` and moved outside the project bundle to `/mnt/data/a2z_legacy_quarantine/`:

- `a2z-mobile-skardu.html`
- `a2z-mobile-skardu-latest.zip`
- `a2z-mobile-skardu-ready-to-run.zip`

The standalone HTML contained a hard-coded `admin123`/`ilyas123` administrator bypass and a card-details form. The ZIPs included the legacy HTML and the previous AI Studio Firebase project configuration. These artifacts are not in the Hosting output or the updated project ZIP.

The stale `dist/` folder was removed so an old build cannot accidentally be deployed. `node_modules/` was also removed after the interrupted install.

## Checks completed

- TypeScript/TSX syntax transpilation: **22 files, 0 syntax failures** (global TypeScript transpiler; not a full type-check).
- CSS parse: **35 top-level rules, 0 parse errors**.
- JSON parse: `firebase.json`, `package.json`, `package-lock.json`, `.firebaserc.example`, and `firebase-blueprint.json` all parse.
- Package engine metadata: `package.json` and lockfile root metadata match.
- Hosting config: `dist` target and SPA rewrite verified; no Firestore or Storage deployment targets.
- Legacy artifact scan: old standalone page and ZIPs are absent from `public/`; no default password or card-entry UI remains in deployable source.
- Environment guard: correctly blocks a build with missing values and passes with temporary dummy values; the temporary file was deleted.
- `node --check scripts/check-firebase-env.mjs`: passed.

## Checks blocked by this environment

- `npm ci --ignore-scripts --no-audit --no-fund` did not finish: npm registry requests failed with `EAI_AGAIN` and the command timed out. The environment only has Node.js 22.16.0, while the resolved Firebase packages and this project now require Node.js 24.12.0 or newer.
- `npm run lint` could not run because the interrupted dependency install left `vite/client` type definitions unavailable.
- A real Vite production build and browser test were not possible without a complete install and a real new Firebase Web app configuration.

Do not treat these blocked checks as passed.

## Remaining production blockers (updated 2026-12-06)

1. The revised Firestore rules have not yet passed Firebase Emulator Suite tests and remain intentionally unlinked from production deployment.
2. The owner must grant the `admin: true` custom claim to the intended administrator using the trusted Admin SDK tool, then test an ordinary non-admin account.
3. The callable order function now validates server-side prices, reserves stock, calculates delivery totals, and uses an idempotency key; an admin-claim callable restores stock on pre-dispatch cancellation. Both flows still need emulator verification and owner confirmation of the cancellation policy.
4. Configure Firebase App Check and abuse/rate-limiting controls for the public callable endpoint.
5. Storage rules, product image storage migration, backup/restore, monitoring, and public settings/data review remain.
6. Payment and delivery policies must be confirmed by the business before being represented as final.

## Next owner actions

1. Install Node.js 24.12.0 or newer.
2. Create the new A2Z Firebase project and register a Web app in Firebase Console.
3. Copy `.env.example` to `.env.production.local` and enter the new Web app config values locally. Do not paste private credentials into chat or commit environment files.
4. Run `npm ci`, `npm run lint`, and `npm run build` locally; fix all errors before proceeding.
5. Resolve the security and checkout blockers above, preferably against a separate staging Firebase project or the Firebase Emulator Suite.
6. Only after a final review and separate explicit approval should any Hosting deployment be performed.

With no custom domain, Firebase Hosting can provide the project subdomain (`PROJECT_ID.web.app`) once an owner-approved deployment is eventually made. No deployment has been performed in this work.


## Follow-up development pass (2026-12-06)

The following local source changes were made after the original preparation report:

- `src/main.tsx` now displays a Firebase setup screen when required `VITE_FIREBASE_*` values are missing, instead of allowing a blank page caused by module initialization failure.
- `.env.example` now documents all six required Firebase Web App values.
- `src/components/DirectOrderModal.tsx` fixes stale modal state, adds a stable empty cart default, waits for the order persistence promise before showing success, prevents duplicate submission, and makes WhatsApp forwarding a deliberate success-screen action.
- `src/App.tsx` now derives dashboard access from the verified Firebase custom claim and subscribes to private orders only for authorized administrators.
- `src/services/auth.ts` verifies the ID token's `admin: true` custom claim; email/password sign-in alone does not grant access.
- `src/services/storeDb.ts` no longer stores private order records in browser local storage; initial catalogue seeding is restricted to a verified admin session.
- `src/services/orders.ts` calls a trusted callable Cloud Function for order creation.
- `functions/src/index.ts` validates order input, reads current product prices/stock from Firestore, calculates delivery charges and writes the order with the Admin SDK.
- `firestore.rules` now requires the admin claim for management writes and private order reads, and restricts customer order creation to pending orders. It remains unlinked from `firebase.json` until Emulator Suite tests pass.
- `admin-tools/` contains a trusted Admin SDK utility to grant the claim to the owner-selected Firebase user.
- `ADMIN_AUTHORIZATION_SETUP.md` documents the owner-operated claim grant procedure.

### Remaining release blockers

- The rules have not yet been compiled/tested in the Firebase Emulator Suite.
- Stock reservation/decrement and cancellation restocking are not yet implemented; current server checks stock availability but does not reserve it.
- Firebase App Check and callable endpoint abuse/rate-limiting controls must be configured before public launch.
- Storage rules and image upload storage migration are not implemented.
- No real Firebase project configuration or service-account credentials were included in the updated source bundle.
- No production deployment has been performed.


### Follow-up verification results (2026-12-06)

| Check | Result | Notes |
|---|---|---|
| TypeScript/TSX syntax transpilation | PASS | 25 frontend and Functions source files; zero syntax diagnostics using TypeScript 5.8.3. This is syntax-only, not a full semantic type-check. |
| JSON configuration parse | PASS | Root package, Hosting/Functions config, emulator config, Functions package/tsconfig, and admin-tools package parsed successfully. |
| Node script syntax | PASS | Firebase environment guard and admin-claim utility passed `node --check`. |
| `npm run lint` | BLOCKED | Dependencies are not installed in this working environment; `vite/client` type definitions are unavailable. |
| `npm run build` | BLOCKED AS EXPECTED | Production build guard correctly stopped because no real Firebase Web App configuration was supplied. |
| Functions compilation / Firestore rules compilation | NOT RUN | Functions dependencies and Firebase CLI/Emulator Suite are not installed in this working environment. |
| Browser / emulator interaction tests | NOT RUN | Requires the owner's Firebase project configuration or the local Emulator Suite. |
| Production deployment | NOT PERFORMED | No remote Firebase project, rules, functions, hosting, or billing settings were changed. |

The local execution environment is Node.js 22.16.0, below the repository requirement of Node.js 24.12.0. Complete local verification on the owner's machine using Node.js 24.12.0 or newer, then run the documented emulator tests before any deployment.
