/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductCatalog } from './components/ProductCatalog';
import { AccessoriesSection } from './components/AccessoriesSection';
import { InstallmentCalculator } from './components/InstallmentCalculator';
import { ServicesSection } from './components/ServicesSection';
import { AboutSection } from './components/AboutSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { DirectOrderModal } from './components/DirectOrderModal';
import { AdminPanel } from './components/AdminPanel';
import {
  Product,
  PromoBanner,
  CustomerOrder,
  StoreInfo,
  SMARTPHONES,
  ACCESSORIES,
  DEFAULT_PROMO,
  STORE_INFO,
} from './data/products';
import {
  subscribeProducts,
  saveProductToDb,
  deleteProductFromDb,
  subscribeOrders,
  seedCatalogIfEmpty,
  subscribeAnnouncements,
  saveAnnouncementToDb,
  subscribeStoreSettings,
  saveStoreSettingsToDb
} from './services/storeDb';
import { Check, Bell, ShieldCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { observeAuthState } from './services/auth';
import { createCustomerOrder, updateAdminOrderStatus } from './services/orders';

const STORAGE_KEYS = {
  PRODUCTS: 'a2z_products_v3',
  PROMO: 'a2z_promo_v3',
  STORE_INFO: 'a2z_store_info_v2',
  THEME: 'a2z_theme'
};

export default function App() {
  // Firebase Authentication and server-issued administrator role claim.
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(false);

  useEffect(() => observeAuthState((user, authorized) => {
    setAuthUser(user);
    setIsAdminAuthorized(authorized);
  }), []);

  // Remove legacy private order data that older builds cached in browser storage.
  useEffect(() => {
    try { localStorage.removeItem('a2z_orders_v3'); } catch { /* storage may be unavailable */ }
  }, []);

  useEffect(() => {
    if (!isAdminAuthorized) return;
    seedCatalogIfEmpty().catch((error) => {
      console.error('Admin catalogue initialization failed:', error);
    });
  }, [isAdminAuthorized]);

  // Theme State (Dark vs Light)
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      if (savedTheme !== null) {
        return savedTheme === 'dark';
      }
    } catch (e) {
      // fallback
    }
    return true; // Default to luxury dark showroom
  });

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.THEME, next ? 'dark' : 'light');
      } catch (e) {}
      return next;
    });
  };

  // 1. Products State (Smartphones + Accessories combined in single catalog)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saved products:', e);
    }
    return [...SMARTPHONES, ...ACCESSORIES];
  });

  // 2. Promotional Announcement State
  const [promo, setPromo] = useState<PromoBanner>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROMO);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved promo banner:', e);
    }
    return DEFAULT_PROMO;
  });

  // 3. Customer Direct Orders State
  // Customer order data is private and is loaded from Firestore only for an authorized admin.
  const [orders, setOrders] = useState<CustomerOrder[]>([]);

  // 4. Store Information & Payment Accounts State
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STORE_INFO);
      if (saved) {
        return { ...STORE_INFO, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Failed to parse saved store info:', e);
    }
    return STORE_INFO;
  });

  // Real-time Firestore Subscriptions with local caching
  useEffect(() => {
    const unsubProducts = subscribeProducts((dbProducts) => {
      if (dbProducts && dbProducts.length > 0) {
        setProducts(dbProducts);
      }
    });

    const unsubPromo = subscribeAnnouncements((promoData) => {
      if (promoData) setPromo(promoData);
    });

    const unsubSettings = subscribeStoreSettings((settingsData) => {
      if (settingsData) setStoreInfo(settingsData);
    });

    return () => {
      unsubProducts();
      unsubPromo();
      unsubSettings();
    };
  }, []);

  // Customer order records are private: only subscribe after the verified admin claim is present.
  useEffect(() => {
    if (!isAdminAuthorized) {
      setOrders([]);
      return;
    }
    const unsubOrders = subscribeOrders((dbOrders) => {
      if (!Array.isArray(dbOrders)) return;
      const converted: CustomerOrder[] = dbOrders.map((o: any) => {
        let mappedStatus: CustomerOrder['status'] = 'Pending';
        const rawStatus = String(o.status || '').toLowerCase();
        if (rawStatus === 'confirmed') mappedStatus = 'Confirmed';
        else if (rawStatus === 'shipped' || rawStatus === 'dispatched') mappedStatus = 'Dispatched';
        else if (rawStatus === 'delivered') mappedStatus = 'Delivered';
        else if (rawStatus === 'cancelled') mappedStatus = 'Cancelled';

        let mappedPayment: CustomerOrder['paymentMethod'] = 'Cash on Delivery (COD)';
        const rawPayment = String(o.paymentMethod || '').toLowerCase();
        if (rawPayment.includes('easypaisa')) mappedPayment = 'Easypaisa';
        else if (rawPayment.includes('jazzcash')) mappedPayment = 'JazzCash';
        else if (rawPayment.includes('card')) mappedPayment = 'Debit / Credit Card';
        else if (rawPayment.includes('bank')) mappedPayment = 'Bank Transfer';
        else if (rawPayment.includes('pickup')) mappedPayment = 'Self-Pickup from Shop 57-58, Ali Plaza';

        const safeItems: any[] = Array.isArray(o.items) ? o.items : [];
        const firstItem = safeItems[0] || {};

        return {
          id: o.orderNumber || o.id || `A2Z-${Math.floor(1000 + Math.random() * 9000)}`,
          databaseId: o.id,
          customerName: o.customerName || 'Customer',
          phone: o.customerPhone || o.phone || '',
          address: o.deliveryAddress || o.address || 'Skardu',
          paymentMethod: mappedPayment,
          productId: firstItem.productId || o.productId || 'general',
          productName: firstItem.name || firstItem.productName || o.productName || 'Smartphone',
          productPrice: Number(firstItem.price || firstItem.productPrice || o.productPrice || o.totalAmount) || 0,
          quantity: Number(firstItem.quantity || o.quantity) || 1,
          items: safeItems.map((item: any) => ({
            productId: item.productId || 'general',
            productName: item.name || item.productName || 'Item',
            productPrice: Number(item.price || item.productPrice) || 0,
            quantity: Number(item.quantity) || 1,
            brand: item.brand,
                })),
          notes: o.notes || '',
          timestamp: o.createdAt
            ? new Date(o.createdAt).toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })
            : o.timestamp || 'Recently',
          status: mappedStatus
        };
      });
      setOrders(converted);
    });
    return () => unsubOrders();
  }, [isAdminAuthorized]);

  // UI Interactive States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);
  const [orderModalProduct, setOrderModalProduct] = useState<Product | null>(null);
  const [orderModalCartItems, setOrderModalCartItems] = useState<CartItem[]>([]);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleCheckoutCart = () => {
    if (cartItems.length === 0) return;
    setOrderModalProduct(null);
    setOrderModalCartItems(cartItems);
    setIsCartOpen(false);
  };

  // Cart Handlers
  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    showToast(`Added "${product.name}" to shopping cart`);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Order Handlers
  const handlePlaceOrder = async (newOrder: CustomerOrder): Promise<{ orderNumber: string; totalAmount: number; deliveryFee: number }> => {
    let paymentMethod: 'cod' | 'easypaisa' | 'jazzcash' | 'pickup' = 'cod';
    if (newOrder.paymentMethod.includes('Easypaisa')) paymentMethod = 'easypaisa';
    else if (newOrder.paymentMethod.includes('JazzCash')) paymentMethod = 'jazzcash';
    else if (newOrder.paymentMethod.includes('Pickup')) paymentMethod = 'pickup';

    const savedOrder = await createCustomerOrder({
      requestId: newOrder.id,
      customerName: newOrder.customerName,
      customerPhone: newOrder.phone,
      deliveryAddress: newOrder.address,
      paymentMethod,
      items: (newOrder.items || []).map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        expectedPrice: item.productPrice,
      })),
      notes: newOrder.notes,
    });

    if (isAdminAuthorized) {
      const savedCustomerOrder: CustomerOrder = { ...newOrder, id: savedOrder.orderNumber, databaseId: savedOrder.orderId };
      setOrders((prev) => [savedCustomerOrder, ...prev.filter((order) => order.id !== savedOrder.orderNumber)]);
    }
    showToast(`Order #${savedOrder.orderNumber} saved successfully.`);
    return savedOrder;
  };

  const handleOpenOrderModal = (product: Product) => {
    setOrderModalProduct(product);
    setOrderModalCartItems([]);
  };

  // Admin Handlers
  const handleUpdateProducts = async (updatedProducts: Product[]) => {
    try {
      const updatedIds = new Set(updatedProducts.map((product) => product.id));
      const deletedProductIds = products
        .filter((product) => !updatedIds.has(product.id))
        .map((product) => product.id);

      await Promise.all([
        ...updatedProducts.map((product) => saveProductToDb(product)),
        ...deletedProductIds.map((productId) => deleteProductFromDb(productId)),
      ]);

      setProducts(updatedProducts);
      showToast('Inventory and products saved successfully.');
    } catch (error) {
      console.error('Product save failed:', error);
      showToast('Product changes could not be saved. Please refresh and try again.');
    }
  };

  const handleUpdatePromo = async (updatedPromo: PromoBanner) => {
    try {
      await saveAnnouncementToDb(updatedPromo);
      setPromo(updatedPromo);
      showToast('Announcement banner saved successfully.');
    } catch (error) {
      console.error('Announcement save failed:', error);
      showToast('Announcement could not be saved. Please try again.');
    }
  };

  const handleUpdateOrders = async (
  updatedOrders: CustomerOrder[]
): Promise<boolean> => {
  const previousByDatabaseId = new Map(
    orders.map((order) => [
      order.databaseId || order.id,
      order.status,
    ])
  );

  const changedOrders = updatedOrders.filter(
    (order) =>
      previousByDatabaseId.get(order.databaseId || order.id) !==
      order.status
  );

  if (changedOrders.length === 0) return true;

  const results = await Promise.allSettled(
    changedOrders.map((order) => {
      let mappedStatus:
        | 'pending'
        | 'confirmed'
        | 'shipped'
        | 'delivered'
        | 'cancelled' = 'pending';

      if (order.status === 'Confirmed') mappedStatus = 'confirmed';
      else if (order.status === 'Dispatched') mappedStatus = 'shipped';
      else if (order.status === 'Delivered') mappedStatus = 'delivered';
      else if (order.status === 'Cancelled') mappedStatus = 'cancelled';

      return updateAdminOrderStatus(
        order.databaseId || order.id,
        mappedStatus
      );
    })
  );

  const successfulUpdates = new Map<string, CustomerOrder['status']>();

  results.forEach((result, index) => {
    const order = changedOrders[index];
    const databaseId = order.databaseId || order.id;

    if (result.status === 'fulfilled') {
      successfulUpdates.set(databaseId, order.status);
    } else {
      console.error(
        `Order update failed for ${databaseId}:`,
        result.reason
      );
    }
  });

  // Update only orders confirmed by the backend.
  setOrders((currentOrders) =>
    currentOrders.map((order) => {
      const databaseId = order.databaseId || order.id;
      const successfulStatus = successfulUpdates.get(databaseId);

      return successfulStatus
        ? { ...order, status: successfulStatus }
        : order;
    })
  );

  const succeeded = successfulUpdates.size;
  const failed = changedOrders.length - succeeded;

  if (failed === 0) {
    showToast('Order status updates saved successfully.');
    return true;
  }

  if (succeeded === 0) {
    showToast('Order updates failed. Please check your permissions and try again.');
    return false;
  }

  showToast(
    `${succeeded} order(s) saved; ${failed} failed. Please review the failed orders.`
  );

  return false;
};

  const handleUpdateStoreInfo = async (newInfo: StoreInfo) => {
    try {
      await saveStoreSettingsToDb(newInfo);
      setStoreInfo(newInfo);
      showToast('Store contact and payment settings saved successfully.');
    } catch (error) {
      console.error('Store settings save failed:', error);
      showToast('Store settings could not be saved. Please try again.');
    }
  };

  const handleResetDefaults = () => {
    const defaultList = [...SMARTPHONES, ...ACCESSORIES];
    setProducts(defaultList);
    setPromo(DEFAULT_PROMO);
    setStoreInfo(STORE_INFO);
    showToast('Catalog, store contacts and announcements reset to defaults');
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-200 selection:bg-red-600 selection:text-white ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* Navigation Header */}
      <Header
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        promo={promo}
        onOpenAdmin={() => setIsAdminOpen(true)}
        storeInfo={storeInfo}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero storeInfo={storeInfo} isDark={isDark} />

        {/* 1. Smartphones Live Catalog */}
        <ProductCatalog
          products={products}
          onAddToCart={handleAddToCart}
          onSelectProduct={(p) => setModalProduct(p)}
          onOrderNow={handleOpenOrderModal}
          storeInfo={storeInfo}
          isDark={isDark}
        />

        {/* 2. Accessories Section */}
        <AccessoriesSection
          products={products}
          onAddToCart={handleAddToCart}
          onOrderNow={handleOpenOrderModal}
          storeInfo={storeInfo}
          isDark={isDark}
        />

        {/* 3. Installments Calculator (Kisht) */}
        <InstallmentCalculator storeInfo={storeInfo} isDark={isDark} />

        {/* 4. Professional Component-Level Mobile Services */}
        <ServicesSection storeInfo={storeInfo} isDark={isDark} />

        {/* 5. About Showroom, Interactive Map & CEO Card */}
        <AboutSection storeInfo={storeInfo} isDark={isDark} />

        {/* 6. FAQ Section */}
        <FaqSection isDark={isDark} />
      </main>

      {/* Footer with links and Owner Admin portal trigger */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} storeInfo={storeInfo} isDark={isDark} />

      {/* Product Quick View Modal */}
      <ProductModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOpenOrderModal}
        storeInfo={storeInfo}
        isDark={isDark}
      />

      {/* Direct Order Now Modal (COD, Easypaisa, JazzCash, Card, Bank, Pickup) */}
      <DirectOrderModal
        product={orderModalProduct}
        cartItems={orderModalCartItems.length > 0 ? orderModalCartItems : undefined}
        onClose={() => {
          setOrderModalProduct(null);
          setOrderModalCartItems([]);
        }}
        onOrderPlaced={handlePlaceOrder}
        storeInfo={storeInfo}
        isDark={isDark}
        onAddMoreProducts={(currentProduct) => {
          if (currentProduct) {
            handleAddToCart(currentProduct);
          }
          setOrderModalProduct(null);
          setOrderModalCartItems([]);
          showToast('Item added to cart! Browse below to pick more products.');
        }}
        onClearCart={handleClearCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        storeInfo={storeInfo}
        isDark={isDark}
        onOpenOrderModal={handleOpenOrderModal}
        onCheckoutCart={handleCheckoutCart}
      />

      {/* Firebase-authenticated Admin Portal; dashboard authorization is a separate P0.2 step. */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        products={products}
        onUpdateProducts={handleUpdateProducts}
        promo={promo}
        onUpdatePromo={handleUpdatePromo}
        orders={orders}
        onUpdateOrders={handleUpdateOrders}
        storeInfo={storeInfo}
        onUpdateStoreInfo={handleUpdateStoreInfo}
        onResetDefaults={handleResetDefaults}
        isDark={isDark}
        authUser={authUser}
        isAdminAuthorized={isAdminAuthorized}
      />

      {/* Floating WhatsApp Action */}
      <WhatsAppFloat storeInfo={storeInfo} />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-slate-900 text-white border border-slate-700 text-xs font-semibold shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-2.5 h-2.5" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
