# A2Z Mobile Skardu — Project Status & Audit

**Audit date:** 2026-12-12  
**Inputs:** `A2Z.zip` and subsequently supplied `functions.zip`  
**Scope:** Archive structure, source/configuration review, frontend/backend contract comparison, and Cloud Functions TypeScript build.  
**Not performed:** No live Firebase project access, production deployment, live database writes, or browser end-to-end test.

## A. Project overview

- Frontend: React 19 + TypeScript, Vite 8, Tailwind CSS 4.
- Backend: Firebase Cloud Functions v2 callable functions, TypeScript, Node.js 22.
- Database: Cloud Firestore, with Admin SDK access inside trusted functions.
- Authentication: Firebase Authentication; admin authorization uses the `admin: true` custom claim.
- Hosting: Firebase Hosting configured to serve `dist`.
- Region: callable functions and frontend Functions client use `asia-south1`.
- Main frontend collections: `products`, `orders`, `announcements`, `settings`.
- External interaction: WhatsApp handoff; payment methods are represented as COD, Easypaisa, JazzCash, and pickup. No automated payment gateway was found.

## B. Backend restoration result

The supplied `functions.zip` contains:
- `functions/src/index.ts`
- `functions/lib/index.js` (compiled output)
- `functions/package.json`
- `functions/package-lock.json`
- `functions/tsconfig.json`
- A bundled `node_modules` directory (not copied into the restored project; dependencies should be installed from the lockfile).

Two callable functions were found:
1. `createCustomerOrder`
   - Validates customer details, payment method, request ID, item count, quantities, product IDs, and displayed prices.
   - Reads authoritative product prices and stock from Firestore.
   - Uses a Firestore transaction to reserve stock and create an order.
   - Uses a request ID-derived order document ID for retry idempotency.
   - Calculates a delivery fee of 350 unless pickup is selected or subtotal exceeds 25,000.
2. `updateAdminOrderStatus`
   - Requires the Firebase Auth custom claim `admin: true`.
   - Validates order status transitions.
   - Restocks product quantities when an order is cancelled.
   - Updates order and inventory in a Firestore transaction.

**Build verification:** `npm run build` in the extracted `functions` directory completed successfully using the dependencies bundled in the backup. This verifies TypeScript compilation only, not deployed runtime behavior.

## C. Frontend/backend compatibility

Verified by source inspection:
- `src/services/orders.ts` calls `createCustomerOrder` and `updateAdminOrderStatus`.
- The frontend Functions client and both callable functions use `asia-south1`.
- `firebase.json` deploys Functions from `functions/` and runs the Functions build as a predeploy step.
- Firestore rules deny direct client creation/update/deletion of orders; the Admin SDK in callable functions bypasses client rules as intended.
- `App.tsx` uses the callable `updateAdminOrderStatus` for admin status changes.

**Configuration correction applied in this restored archive:** `firebase.json` Firestore emulator port changed from `8085` to `8080` to match `connectFirestoreEmulator(db, '127.0.0.1', 8080)` in `src/services/firebase.ts`.

## D. Module status table

Status is based on source inspection and the limited build test. No live end-to-end modules are certified COMPLETE.

| Module | Frontend | Backend/API | Database | Overall |
|---|---|---|---|---|
| Public showroom | Present | N/A | Static + settings reads | NEEDS TESTING |
| Admin dashboard | Partial | No dedicated analytics API found | No analytics model found | PARTIAL |
| Authentication | Present | Firebase Auth SDK | Firebase Auth | NEEDS TESTING |
| Admin authorization | Present | Custom claim checks; callable enforcement | Firestore rules | NEEDS TESTING |
| Admin panel | Present | Firestore client + callable | Firestore | PARTIAL |
| Customer management | Not found | Not found | No customer model found | PENDING |
| Product catalogue | Present | Firestore service | `products` | NEEDS TESTING |
| Product CRUD | Present | Firestore client writes | `products` | PARTIAL / NEEDS TESTING |
| Inventory / stock | Present | Callable stock reservation/restock; admin product writes | Product stock fields | PARTIAL |
| Categories & brands | Basic fields/filters | No dedicated API | Embedded in products | PARTIAL |
| Purchases / suppliers | Not found | Not found | Not found | PENDING |
| Sales / POS | Not found | Not found | Not found | PENDING |
| Customer checkout / orders | Present | `createCustomerOrder` callable found and build-verified | `orders` + `products` | PARTIAL / NEEDS E2E TEST |
| Admin order status | Present | `updateAdminOrderStatus` callable found and build-verified | `orders` + `products` | PARTIAL / NEEDS E2E TEST |
| Invoices / receipts | Not found | Not found | Not found | PENDING |
| Payments | Manual methods/instructions | No gateway integration found | Order payment fields | PARTIAL |
| Expenses | Not found | Not found | Not found | PENDING |
| Returns / refunds | Not found | Cancellation restock only; no refund workflow | Order/product docs | PARTIAL |
| Reports / analytics | Limited dashboard UI | No reporting API found | No reporting schema found | PENDING |
| Notifications | WhatsApp handoff | No push/email/SMS backend found | No notification model found | PARTIAL |
| Store settings | Present | Firestore client writes | `settings` | NEEDS TESTING |
| Promotions | Present | Firestore client writes | `announcements` | NEEDS TESTING |
| Repair services | Informational UI | WhatsApp handoff | No repair ticket model found | PARTIAL |
| Installment calculator | Present | Local calculation / inquiry | No installment ledger found | PARTIAL |
| Security & validation | Client validation | Server validation in order callables; admin claim check | Rules present | NEEDS SECURITY TESTING |

## E. Implemented functionality discovered

- React/Vite customer-facing showroom and admin UI.
- Firebase Auth integration and admin custom-claim checks.
- Firestore product, announcement, and settings service wrappers.
- Customer order callable with server-side price/stock checks, transactional stock reservation, and retry idempotency.
- Admin order-status callable with role check, allowed transitions, and cancellation restocking.
- Firestore rules prevent direct client order writes.
- Product deletion persistence fix from the audit patch is included in this restored archive: deleted IDs are sent to Firestore and remote deletion errors are propagated.
- Cloud Functions TypeScript build passed in the isolated extracted backend directory.

## F. Known issues and risks

1. **Live integration remains unverified.** No Firebase credentials or live project access were supplied; no deployment or emulator E2E test was performed.
2. **Emulator port mismatch fixed in this restored archive.** The frontend uses Firestore emulator port 8080 while the original `firebase.json` used 8085. The restored archive now uses 8080.
3. **Order creation is a public callable.** Input validation, stock checks, and idempotency exist, but App Check enforcement / abuse controls were not found in the callable options. Decide and test an App Check rollout before production enforcement.
4. **No automated payment verification.** Easypaisa/JazzCash are payment method labels/instructions, not integrated gateway transactions.
5. **No full customer identity/profile workflow** was found.
6. **Inventory has no stock movement ledger or purchase receiving workflow.**
7. **The original frontend contains a direct `updateOrderStatusInDb` helper** that would conflict with the Firestore rule denying client order updates if called. Current `App.tsx` status-change path uses the callable instead; confirm the unused helper has no other callers before removing it.
8. **Legacy artifacts** under `dist/` and `public/` need a security/content review before deploying a fresh build. Do not deploy old build output blindly.
9. **Production environment values** are not included; configure them locally and never commit secrets.
10. **Payment/customer data privacy** and public settings fields should be reviewed against actual business requirements.

## G. Development roadmap

### Priority 1 — Restore and verify existing MVP
- Install frontend dependencies from lockfile.
- Install Functions dependencies from `functions/package-lock.json`.
- Configure local Firebase environment values without overwriting existing `.env` files.
- Run frontend typecheck/build and Functions build.
- Start Auth, Firestore, and Functions emulators.
- Test admin claim behavior, product CRUD, customer order creation, stock deduction, duplicate request retry, order status transitions, cancellation restock, and unauthorized admin calls.
- Verify Firestore rules using emulator tests.

### Priority 2 — Fix existing MVP defects
- Resolve any build/runtime failures discovered in emulator/browser testing.
- Confirm product deletion persistence and reset-to-default persistence.
- Remove or isolate unused direct order-update helper after reference checks.
- Review product schema consistency between seed data, admin writes, order functions, and Firestore rules.

### Priority 3 — Complete shop operations
- Customer records, suppliers, purchases/receiving, stock movement ledger.
- POS sales and invoice/receipt generation.
- Returns, refunds, expenses, and payment reconciliation.
- Reports and audit logs.

### Priority 4 — Production readiness
- App Check / callable abuse protection.
- Security rules tests and least-privilege review.
- Backup/restore and monitoring.
- Fresh production build and controlled deployment.

## H. Last verified status

**2026-12-12**
- Original frontend archive inspected.
- Backend backup received and inspected.
- Callable names and region match frontend wrappers.
- Functions TypeScript build: **PASS**.
- Emulator Firestore port mismatch: **corrected in restored archive**.
- Live Firebase integration: **NOT TESTED**.
- Browser end-to-end tests: **NOT RUN**.
- Production deployment: **NOT PERFORMED**.

**Overall:** Existing MVP is materially more complete now that the missing backend source has been recovered, but it remains PARTIAL / NEEDS TESTING until emulator and browser workflows pass.


## Follow-up archive verification — 2026-12-15

The newly supplied `a2z_skardu.zip` was inspected independently. This archive differs from earlier preparation notes in several important ways:

- The archive **does contain** the legacy standalone page and two downloadable ZIP artifacts under both `public/` and stale `dist/`. The standalone page contains the legacy hard-coded admin password strings and a legacy CVV-related field. The three `public/` artifacts have now been removed from the working source copy; `dist/` was excluded from the working copy because it is generated output and must be rebuilt.
- The archive includes `.env.local` with populated Firebase client configuration entries. Values were not displayed or copied into the working source. The updated source archive must exclude this local environment file.
- Contrary to earlier notes in this document and `PRODUCTION_DEPLOYMENT.md`, the supplied `firebase.json` **does link** `firestore.rules` for deployment. The rules are present but have not been emulator-tested in this session. Do not deploy them until rules tests pass.
- `firebase.json` and `src/services/firebase.ts` both currently configure the Firestore emulator at port `8081`.
- No `vercel.json` or `.git/` metadata is present in the supplied ZIP; GitHub integration, Vercel project settings, and live deployment state cannot be verified from this archive.
- Root `node_modules/` is absent. The root project requires Node.js `>=24.12.0`, while this inspection environment has Node.js `22.16.0`; root lint/build are therefore not run here.
- `functions/src/index.ts` contains the callable checkout and admin status functions, including transactional stock reservation and cancellation restocking. Their behavior remains unverified against an Emulator Suite.

**Changes in this follow-up working copy:** removed the three legacy artifacts from `public/`. No application logic, Firebase data, rules, deployment settings, or production resources were changed.


### 2026-12-15 execution test results

- `npm --prefix functions run build`: **PASS** — executed successfully with the Functions dependencies supplied in the archive.
- `npm run lint`: **BLOCKED/FAIL** — attempted; root TypeScript check stopped because `vite/client` type definitions are unavailable (root dependencies are not installed).
- `npm run build`: **BLOCKED AS EXPECTED** — attempted; the production environment guard stopped because the sanitized working copy does not contain the six required Firebase Web configuration values.
- Emulator, browser, checkout, admin, stock, and production deployment tests: **PENDING / NOT RUN**.


## Continued P0 checkpoint — 2026-12-15

- Reopened source and handoff; no production changes made.
- `npm --prefix functions run build`: PASS (re-run, TypeScript compiler exit code 0).
- Firestore rules source review: direct client order create/update/delete denied; order reads admin-claim-only; management writes admin-claim-only. Emulator validation remains pending.
- Confirmed the order creation callable currently has no App Check enforcement and allows unauthenticated guest calls. This is an abuse/stock-depletion risk; enabling enforcement requires client App Check initialization and Firebase Console provider/site-key setup. Do not require Firebase Auth unless guest checkout is intentionally discontinued.
- Public `/settings/{settingId}` reads are broader than current app use (`store_config`, `connection_test`). Narrowing public access is recommended after emulator tests.
- `updateOrderStatusInDb` is an unused direct-write helper; current admin UI uses the secure callable. No source logic changed in this checkpoint.
- Emulator, browser E2E, root lint/build, and live deployment checks remain blocked/pending because Firebase CLI and root dependencies/configuration are unavailable in this environment.

## Continuation update — 2026-12-16

- Reopened cleaned source and rechecked relevant implementation.
- Frontend settings reads are limited in current code to `settings/store_config` and `settings/connection_test`; current Firestore rules allow public reads across all settings documents. Tightening the rule to those two document IDs is a clear candidate, but it has **not** been applied because emulator tests are not yet available.
- Guest checkout is intentional. `createCustomerOrder` currently has no App Check enforcement; do not require Firebase Auth for guest checkout. Configure web App Check first, verify valid/invalid token behavior, then enable callable enforcement.
- Cancellation restocking is guarded against repeat cancellation in source review.
- Runtime is Node.js 22.16.0, below the root project's `>=24.12.0` requirement. Two root `npm ci --no-audit --no-fund` attempts timed out; root dependencies were not installed. Root lint/build remain BLOCKED.
- No source logic, rules, functions, production data, or deployment settings changed. Emulator, browser E2E, and production checks remain pending.
- Next: use Node >=24.12.0, install root dependencies, run lint/build, then run Firestore rules and callable workflow tests in Firebase Emulator Suite.

## Deployment readiness update - 2026-12-16

This section supersedes earlier pending test notes where later results are now available.

- Root lint: PASS.
- Root production build: PASS.
- Firebase Functions build: PASS.
- Local Auth, Firestore, and Functions emulators: PASS.
- Admin authentication and custom admin claim: PASS.
- Catalogue seeding: PASS.
- Customer checkout and stock deduction: PASS.
- Admin cancellation and stock restoration: PASS.
- Duplicate cancellation protection: PASS.
- Order status progression: PASS.
- Firestore public settings reads limited to store_config and connection_test: PASS in local emulator tests.
- Unauthenticated private settings read and write attempts: BLOCKED as intended.
- Admin store/payment settings save: PASS.
- Password form visibility: PASS. Actual password change: NOT TESTED.
- Password update handler authorization guard: implemented; lint and build PASS.
- Production deployment: NOT YET PERFORMED.
- Production Firebase project: a2z-mobile-dc750.

No production Firebase data has been changed during these local tests.

## Continued execution - 2026-12-18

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
