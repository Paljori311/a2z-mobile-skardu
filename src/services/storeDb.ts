import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { Product, SMARTPHONES, ACCESSORIES, PromoBanner, DEFAULT_PROMO, StoreInfo, STORE_INFO } from '../data/products';

export interface DbOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city: string;
  deliveryAddress: string;
  paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'pickup';
  paymentStatus: 'pending' | 'verified' | 'paid' | 'failed';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    brand?: string;
  }>;
  totalAmount: number;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

const LOCAL_PRODUCTS_KEY = 'a2z_products_v3';
const LOCAL_PROMO_KEY = 'a2z_promo_v3';
const LOCAL_SETTINGS_KEY = 'a2z_settings_v3';


/** Seed the initial catalogue only after the app has verified the admin custom claim. */
export async function seedCatalogIfEmpty(): Promise<void> {
  const productsCol = collection(db, 'products');
  const snapshot = await getDocs(productsCol);
  if (!snapshot.empty) return;

  const batch = writeBatch(db);
  for (const item of [...SMARTPHONES, ...ACCESSORIES]) {
    batch.set(doc(db, 'products', item.id), {
      ...item,
      price: Number(item.price),
      originalPrice: item.originalPrice ? Number(item.originalPrice) : Number(item.price),
      condition: item.condition.includes('New') ? 'New' : 'Used',
      stockStatus: item.stockStatus || 'In Stock',
      stockQuantity: item.stockQuantity ?? (item.stockStatus === 'Out of Stock' ? 0 : 5),
      inStock: item.stockStatus !== 'Out of Stock' && (item.stockQuantity ?? 5) > 0,
      updatedAt: new Date().toISOString(),
    });
  }
  await batch.commit();
}

// ---------------- PRODUCTS ----------------

export function subscribeProducts(callback: (products: Product[]) => void): () => void {
  const productsCol = collection(db, 'products');

  const unsubscribe = onSnapshot(
    productsCol,
    async (snapshot) => {
      if (snapshot.empty) {
        const local = localStorage.getItem(LOCAL_PRODUCTS_KEY);
        callback(local ? JSON.parse(local) : [...SMARTPHONES, ...ACCESSORIES]);
        return;
      }

      const products: Product[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        products.push({
          id: doc.id,
          name: data.name || '',
          brand: data.brand || 'Samsung',
          category: data.category || 'smartphones',
          condition: data.condition === 'New' || data.condition === 'Brand New' ? 'Brand New' : 'Certified Used',
          conditionRating: data.conditionRating || (data.condition === 'New' ? '10/10 Sealed Box' : '9.8/10 Mint'),
          price: Number(data.price) || 0,
          originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
          description: data.description || '',
          ram: data.ram || '',
          storage: data.storage || '',
          battery: data.battery || '',
          camera: data.camera || '',
          display: data.display || '',
          features: Array.isArray(data.features) ? data.features : [],
          stockStatus: data.stockStatus || (data.inStock === false ? 'Out of Stock' : 'In Stock'),
          stockQuantity: typeof data.stockQuantity === 'number' ? data.stockQuantity : 5,
          inStock: data.stockStatus !== 'Out of Stock',
          warranty: data.warranty || 'Official Warranty',
          ptaStatus: data.ptaStatus || 'PTA Approved',
          tag: data.tag || '',
          image: data.image || '',
          imageAlt: data.imageAlt || data.name || ''
        });
      });

      if (products.length > 0) {
        localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products));
        callback(products);
      } else {
        const local = localStorage.getItem(LOCAL_PRODUCTS_KEY);
        callback(local ? JSON.parse(local) : [...SMARTPHONES, ...ACCESSORIES]);
      }
    },
    (error) => {
      console.warn('Firestore products listener error, falling back to local storage:', error);
      const local = localStorage.getItem(LOCAL_PRODUCTS_KEY);
      callback(local ? JSON.parse(local) : [...SMARTPHONES, ...ACCESSORIES]);
    }
  );

  return unsubscribe;
}

export async function saveProductToDb(product: Product): Promise<void> {
  const docRef = doc(db, 'products', product.id);
  const payload = {
    ...product,
    price: Number(product.price),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : Number(product.price),
    condition: product.condition.includes('New') ? 'New' : 'Used',
    stockStatus: product.stockStatus || 'In Stock',
    stockQuantity: product.stockQuantity ?? (product.stockStatus === 'Out of Stock' ? 0 : 5),
    inStock: product.stockStatus !== 'Out of Stock' && (product.stockQuantity ?? 5) > 0,
    updatedAt: new Date().toISOString()
  };

  await setDoc(docRef, payload, { merge: true });

  // Update local cache only after the remote write succeeds.
  const local = localStorage.getItem(LOCAL_PRODUCTS_KEY);
  let list: Product[] = local ? JSON.parse(local) : [...SMARTPHONES, ...ACCESSORIES];
  const idx = list.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    list[idx] = product;
  } else {
    list.unshift(product);
  }
  localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(list));
}

export async function deleteProductFromDb(productId: string): Promise<void> {
  // Do not report a local-only deletion as successful when Firestore rejects it.
  await deleteDoc(doc(db, 'products', productId));

  const local = localStorage.getItem(LOCAL_PRODUCTS_KEY);
  if (local) {
    const list: Product[] = JSON.parse(local);
    const updated = list.filter((p) => p.id !== productId);
    localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(updated));
  }
}

// ---------------- ORDERS ----------------

export function subscribeOrders(callback: (orders: DbOrder[]) => void): () => void {
  const ordersCol = collection(db, 'orders');

  const unsubscribe = onSnapshot(
    ordersCol,
    (snapshot) => {
      const orders: DbOrder[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        orders.push({
          id: d.id,
          orderNumber: data.orderNumber || d.id,
          customerName: data.customerName || 'Customer',
          customerPhone: data.customerPhone || '',
          customerEmail: data.customerEmail || '',
          city: data.city || 'Skardu',
          deliveryAddress: data.deliveryAddress || '',
          paymentMethod: data.paymentMethod || 'cod',
          paymentStatus: data.paymentStatus || 'pending',
          status: data.status || 'pending',
          items: Array.isArray(data.items) ? data.items : [],
          totalAmount: Number(data.totalAmount) || 0,
          notes: data.notes || '',
          createdAt: data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt
        });
      });

      // Sort newest first
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(orders);
    },
    (error) => {
      console.warn('Firestore orders listener failed; private order records were not loaded:', error);
      // Never fall back to browser storage for private customer order records.
      callback([]);
    }
  );

  return unsubscribe;
}

export async function updateOrderStatusInDb(
  orderId: string,
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
): Promise<void> {
  await updateDoc(doc(db, 'orders', orderId), {
    status,
    updatedAt: new Date().toISOString()
  });
}

// ---------------- ANNOUNCEMENTS ----------------

export function subscribeAnnouncements(callback: (promo: PromoBanner) => void): () => void {
  const docRef = doc(db, 'announcements', 'banner_primary');

  const unsubscribe = onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const promo: PromoBanner = {
          enabled: typeof data.enabled === 'boolean' ? data.enabled : true,
          headline: data.headline || DEFAULT_PROMO.headline,
          badge: data.badge || DEFAULT_PROMO.badge,
          discountText: data.discountText || DEFAULT_PROMO.discountText,
          linkText: data.linkText || DEFAULT_PROMO.linkText,
          linkUrl: data.linkUrl || DEFAULT_PROMO.linkUrl
        };
        localStorage.setItem(LOCAL_PROMO_KEY, JSON.stringify(promo));
        callback(promo);
      } else {
        const local = localStorage.getItem(LOCAL_PROMO_KEY);
        callback(local ? JSON.parse(local) : DEFAULT_PROMO);
      }
    },
    (err) => {
      console.warn('Firestore announcements listener error:', err);
      const local = localStorage.getItem(LOCAL_PROMO_KEY);
      callback(local ? JSON.parse(local) : DEFAULT_PROMO);
    }
  );

  return unsubscribe;
}

export async function saveAnnouncementToDb(promo: PromoBanner): Promise<void> {
  await setDoc(doc(db, 'announcements', 'banner_primary'), {
    ...promo,
    text: promo.headline + ' - ' + promo.discountText,
    active: promo.enabled,
    updatedAt: new Date().toISOString()
  });
  localStorage.setItem(LOCAL_PROMO_KEY, JSON.stringify(promo));
}

// ---------------- STORE SETTINGS ----------------

export function subscribeStoreSettings(callback: (info: StoreInfo) => void): () => void {
  const docRef = doc(db, 'settings', 'store_config');

  const unsubscribe = onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const info: StoreInfo = {
          ...STORE_INFO,
          ...data
        };
        localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(info));
        callback(info);
      } else {
        const local = localStorage.getItem(LOCAL_SETTINGS_KEY);
        callback(local ? JSON.parse(local) : STORE_INFO);
      }
    },
    (err) => {
      console.warn('Firestore settings listener error:', err);
      const local = localStorage.getItem(LOCAL_SETTINGS_KEY);
      callback(local ? JSON.parse(local) : STORE_INFO);
    }
  );

  return unsubscribe;
}

export async function saveStoreSettingsToDb(info: StoreInfo): Promise<void> {
  await setDoc(doc(db, 'settings', 'store_config'), {
    ...info,
    updatedAt: new Date().toISOString()
  });
  localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(info));
}
