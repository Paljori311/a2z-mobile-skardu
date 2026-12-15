import { existsSync, readFileSync } from 'node:fs';

// Read the production environment files without requiring installed packages.
// Existing shell variables take precedence, matching Vite's normal behavior.
for (const file of ['.env.production.local', '.env.production', '.env.local', '.env']) {
  if (!existsSync(file)) continue;
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)?\s*$/);
    if (!match || Object.hasOwn(process.env, match[1])) continue;
    let value = (match[2] ?? '').trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '').trim();
    }
    process.env[match[1]] = value;
  }
}

const required = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

const missing = required.filter((key) => {
  const value = process.env[key]?.trim();
  return !value || /^(replace-with|your[-_ ]|changeme)/i.test(value);
});

if (missing.length > 0) {
  console.error('Production build blocked: configure the new Firebase Web app values first.');
  console.error(`Missing or placeholder values: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env.production.local and fill in values from your NEW Firebase project.');
  process.exit(1);
}

console.log(`Firebase production configuration detected for project: ${process.env.VITE_FIREBASE_PROJECT_ID}`);
