import { createRoot } from 'react-dom/client';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root was not found.');
const root = createRoot(rootElement);

const requiredFirebaseEnv = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;
const missingFirebaseEnv = requiredFirebaseEnv.filter((key) => !import.meta.env[key]?.trim());

if (missingFirebaseEnv.length > 0) {
  root.render(
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <section className="max-w-2xl w-full rounded-2xl border border-amber-500/30 bg-slate-900 p-6 sm:p-8">
        <p className="text-amber-400 text-xs font-bold uppercase tracking-widest">A2Z Mobile · Local setup required</p>
        <h1 className="mt-3 text-2xl font-bold">Firebase configuration is missing</h1>
        <p className="mt-3 text-slate-300">The website cannot connect to its Firebase project yet. This is why the page may otherwise appear blank.</p>
        <ol className="mt-5 list-decimal pl-5 space-y-2 text-sm text-slate-300">
          <li>In the project folder, copy <code className="text-white">.env.example</code> to <code className="text-white">.env.local</code>.</li>
          <li>Open Firebase Console → Project settings → General → Your apps.</li>
          <li>Copy the Web App configuration into the matching <code className="text-white">VITE_FIREBASE_*</code> entries.</li>
          <li>Save the file and restart the Vite server with <code className="text-white">npm run dev</code>.</li>
        </ol>
        <p className="mt-5 text-xs text-slate-500">Missing values: {missingFirebaseEnv.join(', ')}</p>
      </section>
    </main>,
  );
} else {
  void import('./App.tsx')
    .then(({ default: App }) => root.render(<App />))
    .catch((error: unknown) => {
      console.error('A2Z application startup failed:', error);
      root.render(
        <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
          <section className="max-w-xl rounded-2xl border border-rose-500/30 bg-slate-900 p-6">
            <h1 className="text-xl font-bold">A2Z could not start</h1>
            <p className="mt-2 text-sm text-slate-300">Open the browser developer console and share the first red error message so it can be diagnosed.</p>
          </section>
        </main>,
      );
    });
}
