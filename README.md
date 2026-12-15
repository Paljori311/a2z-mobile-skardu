# A2Z Mobile Skardu — Official Web Application

Modern showroom and e-commerce platform for **A2Z Mobile Skardu**, featuring genuine smartphones, accessories, flexible Kisht installment calculator, repair workbench lab, official branding, and an administrator dashboard whose production role authorization is still pending. Managed by **Muhammad Ilyas (CEO)**.

---

## 🚀 How to Run Locally in VS Code

This is a modern **React + Vite** single-page application. To run it properly, follow these steps:

### Prerequisites:
Make sure you have **Node.js 24.12.0 or newer** and **npm 10 or newer** installed on your computer:
👉 Download from: https://nodejs.org

---

### Step-by-Step Instructions:

1. **Extract the ZIP file** to a folder on your computer.
2. **Open the folder in VS Code** (`File` → `Open Folder...`).
3. **Open the VS Code Terminal**:
   - Press `` Ctrl + ` `` (backtick) or go to `Terminal` → `New Terminal`.
4. **Install all dependencies**:
   ```bash
   npm ci
   ```
5. **Configure Firebase before starting the app**:
   - Copy `.env.example` to `.env.local` for local development.
   - Create/select the A2Z Firebase project and register a Web app.
   - Fill the `VITE_FIREBASE_*` values from that Web app in `.env.local`.
6. **Start the development server**:
   ```bash
   npm run dev
   ```
7. **Open in your browser**:
   - Open your browser and go to: **`http://localhost:3000`** (or the URL shown in your terminal).

> ⚠️ **Important Note:** Do **not** double-click `index.html` directly from your file explorer to open it in a browser. Modern React applications use ES module imports which require a running local server (`npm run dev`) to work properly.

---

## 🔐 Admin Panel Access (Firebase Authentication)

The Admin Panel sign-in uses Firebase Authentication with an administrator email and password. The former hardcoded passwords (`admin123` and `ilyas123`) and browser-stored master password are no longer used.

Before signing in:

1. Create the new A2Z Firebase project in the [Firebase Console](https://console.firebase.google.com/) and register a Web app. Then configure the local environment values as described in `PRODUCTION_DEPLOYMENT.md`.
2. Go to **Authentication → Sign-in method** and enable **Email/Password**.
3. Go to **Authentication → Users → Add user** and create the administrator account using the intended personal/business email address.
4. Set the account password privately in Firebase Console. Do not place passwords in source code, README files, or chat messages.
5. Use that email and password in the website's Admin sign-in screen.

**Important security status:** Firebase Authentication sign-in is not sufficient for dashboard access. The app now checks the server-issued Firebase custom claim `admin: true`, and `firestore.rules` requires that claim for management writes and private order reads. The owner must grant the claim using `admin-tools/grant-admin-claim.mjs` from a trusted environment. The callable order function now validates product prices and creates order records server-side. Emulator tests, App Check/rate-limiting, and Storage rules remain release requirements.

To change the Firebase account password, use the account password update control in the Admin Panel after authorization is enabled, or manage the account in Firebase Console. Firebase may require a recent sign-in before allowing a password change.

---

## Production deployment status

The project is **prepared but not deployed**. The order checkout uses a callable Cloud Function in `functions/` to calculate prices and save orders. Cloud Functions deployment requires a billing-enabled Firebase project; review pricing before deployment. Read [`PRODUCTION_DEPLOYMENT.md`](./PRODUCTION_DEPLOYMENT.md) before creating or connecting any Firebase resources.

A production build requires the new Firebase Web app values in `.env.production.local`:

```powershell
Copy-Item .env.example .env.production.local
# Edit .env.production.local with values from your new Firebase Web app
npm ci
npm run lint
npm run build
```

The build guard intentionally stops the production build when Firebase values are missing or placeholders. For local development, missing values now display a setup screen instead of a blank page. The `firebase.json` file configures Hosting and Cloud Functions. Firestore rules remain intentionally unlinked until Emulator Suite tests pass; Storage rules are not configured. **Do not deploy the live site until the production blockers in `PRODUCTION_DEPLOYMENT.md` are resolved.**
