import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { SMARTPHONES, ACCESSORIES } from '../../src/data/products';

async function main() {
  const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

  if (emulatorHost !== '127.0.0.1:8081') {
    throw new Error('Safety stop: only the local Firestore emulator is allowed.');
  }

  const projectId = 'responsive-keyword-fcxst';
  const products = [...SMARTPHONES, ...ACCESSORIES];

  if (products.length === 0) {
    throw new Error('Product catalog is empty.');
  }

  const ids = products.map((product) => product.id);

  if (new Set(ids).size !== ids.length) {
    throw new Error('Duplicate product IDs found.');
  }

  for (const product of products) {
    if (
      !product.id ||
      !product.name ||
      !Number.isFinite(product.price) ||
      !Number.isInteger(product.stockQuantity)
    ) {
      throw new Error(`Invalid product data: ${product.id || 'unknown'}`);
    }
  }

  const app = initializeApp({ projectId }, 'local-product-seed');
  const db = getFirestore(app);

  try {
    db.settings({ ignoreUndefinedProperties: true });

    const batch = db.batch();

    for (const product of products) {
      batch.set(
        db.collection('products').doc(product.id),
        { ...product },
        { merge: true }
      );
    }

    await batch.commit();

    console.log(`Successfully seeded ${products.length} products.`);
    console.log(`Firestore emulator: ${emulatorHost}`);
    console.log('Product IDs:');
    ids.forEach((id) => console.log(`- ${id}`));
  } finally {
    await deleteApp(app);
  }
}

main().catch((error) => {
  console.error('Product seeding failed:', error);
  process.exitCode = 1;
});
