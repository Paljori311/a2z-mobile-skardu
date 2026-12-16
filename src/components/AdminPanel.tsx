import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { signInAdmin, signOutAdmin, changeAdminPassword } from '../services/auth';
import {
  X, Lock, Unlock, Plus, Edit, Trash2, CheckCircle2, AlertCircle,
  Package, Megaphone, ShoppingCart, Settings, Eye, EyeOff, Search,
  RefreshCw, Check, ArrowRight, Shield, Phone, MapPin, DollarSign,
  AlertTriangle, Smartphone, CreditCard, Building, ExternalLink, Image as ImageIcon,
  UploadCloud, Camera
} from 'lucide-react';
import { Product, PromoBanner, CustomerOrder, StoreInfo, StockStatus } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onUpdateProducts: (newProducts: Product[]) => void;
  promo: PromoBanner;
  onUpdatePromo: (newPromo: PromoBanner) => void;
  orders: CustomerOrder[];
  onUpdateOrders: (newOrders: CustomerOrder[]) => Promise<boolean>;
  storeInfo: StoreInfo;
  onUpdateStoreInfo: (newInfo: StoreInfo) => void;
  onResetDefaults: () => void;
  isDark: boolean;
  authUser: User | null;
  isAdminAuthorized: boolean;
}

// Curated realistic images presets for quick selection
const IMAGE_PRESETS = [
  { label: 'Samsung S24 Ultra', url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=700&auto=format&fit=crop&q=80' },
  { label: 'iPhone 15/16 Pro', url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=700&auto=format&fit=crop&q=80' },
  { label: 'Samsung A55 5G', url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=700&auto=format&fit=crop&q=80' },
  { label: 'Xiaomi Redmi Note', url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700&auto=format&fit=crop&q=80' },
  { label: 'Vivo V-Series', url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80' },
  { label: 'Realme Pro Series', url: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=700&auto=format&fit=crop&q=80' },
  { label: 'Infinix Zero/Hot', url: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&auto=format&fit=crop&q=80' },
  { label: 'Tecno Camon/Spark', url: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700&auto=format&fit=crop&q=80' },
  { label: 'GaN Fast Charger', url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&auto=format&fit=crop&q=80' },
  { label: 'Fast Power Bank', url: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b177?w=700&auto=format&fit=crop&q=80' },
  { label: 'Wireless Earbuds', url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=700&auto=format&fit=crop&q=80' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  products,
  onUpdateProducts,
  promo,
  onUpdatePromo,
  orders,
  onUpdateOrders,
  storeInfo,
  onUpdateStoreInfo,
  onResetDefaults,
  isDark,
  authUser,
  isAdminAuthorized
}) => {
  // Firebase Authentication state is owned by App and observed from Firebase.
  const isAuthenticated = authUser !== null;
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Active Tab
  const [activeTab, setActiveTab] = useState<'products' | 'promos' | 'orders' | 'settings'>('products');

  // Search & Filters inside Admin
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'smartphones' | 'accessories'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'In Stock' | 'Limited Stock' | 'Out of Stock'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled'>('all');

  // Add / Edit Product Modal state
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formProduct, setFormProduct] = useState<Partial<Product>>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);

  // Direct Gallery / Device File Image Uploader
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      triggerToast('Please select a valid image file (JPG, PNG, WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawDataUrl = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setFormProduct((prev) => ({
            ...prev,
            image: optimizedDataUrl
          }));
          triggerToast('Picture uploaded & optimized from gallery!');
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Promo Form local state
  const [localPromo, setLocalPromo] = useState<PromoBanner>(promo);

  // Store Settings local form state
  const [localStoreInfo, setLocalStoreInfo] = useState<StoreInfo>(storeInfo);
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [passwordChangeFeedback, setPasswordChangeFeedback] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!isOpen) return null;

  // Sign in through Firebase Authentication; this does not grant admin authorization.
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      await signInAdmin(emailInput, passwordInput);
      setPasswordInput('');
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setAuthError('The email or password is incorrect.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many attempts. Please wait and try again later.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Email/password sign-in is not enabled in Firebase Console yet.');
      } else {
        setAuthError('Unable to sign in. Check your connection and Firebase Authentication setup.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOutAdmin();
      setEmailInput('');
      setPasswordInput('');
    } catch {
      setAuthError('Unable to sign out. Please try again.');
    }
  };

  const handleChangePassword = async () => {
    if (!authUser || !isAdminAuthorized) {
      setPasswordChangeFeedback('Only an authorized administrator can change this password.');
      return;
    }
    if (newAdminPassword.length < 6) {
      setPasswordChangeFeedback('Use a password with at least 6 characters.');
      return;
    }
    setIsChangingPassword(true);
    setPasswordChangeFeedback('');
    try {
      await changeAdminPassword(authUser, newAdminPassword);
      setPasswordChangeFeedback('Firebase account password updated successfully.');
      setNewAdminPassword('');
    } catch (error) {
      const code = (error as { code?: string })?.code;
      setPasswordChangeFeedback(code === 'auth/requires-recent-login'
        ? 'For security, sign out and sign in again before changing your password.'
        : 'Password could not be updated. Please try again.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Filtered products list
  const filteredProducts = products.filter((p) => {
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesStock = stockFilter === 'all' || p.stockStatus === stockFilter;
    const q = productSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q);
    return matchesCategory && matchesStock && matchesSearch;
  });

  // Stock Counters
  const inStockCount = products.filter((p) => p.stockStatus === 'In Stock').length;
  const limitedStockCount = products.filter((p) => p.stockStatus === 'Limited Stock').length;
  const outOfStockCount = products.filter((p) => p.stockStatus === 'Out of Stock').length;

  // Filtered orders list
  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    const q = orderSearch.toLowerCase().trim();
    const matchesSearch =
      !q ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      o.productName.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  // Order status counters
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;
  const confirmedOrdersCount = orders.filter((o) => o.status === 'Confirmed').length;
  const deliveredOrdersCount = orders.filter((o) => o.status === 'Delivered').length;
  const cancelledOrdersCount = orders.filter((o) => o.status === 'Cancelled').length;

  // Cycle Stock Status (In Stock -> Limited Stock -> Out of Stock)
  const handleCycleStock = (id: string) => {
    const updated = products.map((p) => {
      if (p.id !== id) return p;
      let nextStatus: StockStatus = 'In Stock';
      if (p.stockStatus === 'In Stock') nextStatus = 'Limited Stock';
      else if (p.stockStatus === 'Limited Stock') nextStatus = 'Out of Stock';
      else nextStatus = 'In Stock';

      return {
        ...p,
        stockStatus: nextStatus,
        inStock: nextStatus !== 'Out of Stock'
      };
    });
    onUpdateProducts(updated);
    triggerToast('Stock status updated');
  };

  // Open Add Product Modal
  const handleOpenAdd = () => {
    setEditingProductId(null);
    setFormProduct({
      id: `phone-${Date.now()}`,
      name: '',
      brand: 'Samsung',
      category: 'smartphones',
      condition: 'Brand New',
      conditionRating: '10/10 Box Pack Sealed',
      price: 55000,
      originalPrice: 60000,
      description: 'Official box-packed smartphone with 1-Year official warranty and verified PTA compliance.',
      ram: '8GB',
      storage: '256GB',
      battery: '5000 mAh · 33W',
      camera: '50MP OIS AI Triple Camera',
      display: '6.67" AMOLED 120Hz',
      features: ['Official Airlink / Carlcare Warranty', '100% PTA Approved Box Pack'],
      stockStatus: 'In Stock',
      stockQuantity: 5,
      inStock: true,
      warranty: '1 Year Official Warranty',
      ptaStatus: 'Official Box Packed',
      tag: '',
      image: IMAGE_PRESETS[0].url,
      imageAlt: 'Smartphone product showcase'
    });
    setIsEditingProduct(true);
  };

  // Open Edit Product Modal
  const handleOpenEdit = (p: Product) => {
    setEditingProductId(p.id);
    setFormProduct({ ...p });
    setIsEditingProduct(true);
  };

  // Save Product (Add or Update)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProduct.name?.trim()) return;

    const stockStatus = formProduct.stockStatus || 'In Stock';
    const isAvailable = stockStatus !== 'Out of Stock';

    if (editingProductId) {
      const updated = products.map((p) =>
        p.id === editingProductId
          ? ({ ...p, ...formProduct, stockStatus, inStock: isAvailable } as Product)
          : p
      );
      onUpdateProducts(updated);
      triggerToast(`Updated "${formProduct.name}" successfully`);
    } else {
      const newProd: Product = {
        ...(formProduct as Product),
        id: formProduct.id || `prod-${Date.now()}`,
        stockStatus,
        inStock: isAvailable,
        features: formProduct.features?.length ? formProduct.features : ['100% PTA Approved', 'Official Warranty']
      };
      onUpdateProducts([newProd, ...products]);
      triggerToast(`Added "${newProd.name}" to store catalog`);
    }
    setIsEditingProduct(false);
  };

  // Delete Product
  const handleDeleteProduct = (id: string) => {
    const updated = products.filter((p) => p.id !== id);
    onUpdateProducts(updated);
    setDeleteConfirmId(null);
    triggerToast('Product deleted from showroom catalog');
  };

  // Save Promo Announcement
  const handleSavePromo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePromo(localPromo);
    triggerToast('Website announcement banner updated live');
  };

  // Save Store Settings (Phone numbers, payment accounts)
  const handleSaveStoreInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateStoreInfo(localStoreInfo);

    triggerToast('Store & payment account settings updated live');
  };

  const handleUpdateOrderStatus = async (
  orderId: string,
  status: CustomerOrder['status']
) => {
  const updated = orders.map((order) =>
    order.id === orderId ? { ...order, status } : order
  );

  const success = await onUpdateOrders(updated);

  if (success) {
    triggerToast(`Order #${orderId} marked as ${status}`);
  }
};

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/80 backdrop-blur-md flex justify-end animate-in fade-in duration-200">
      <div
        className={`w-full max-w-4xl h-full flex flex-col justify-between border-l shadow-2xl overflow-hidden transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Top Header */}
        <div
          className={`p-4 sm:p-5 border-b flex items-center justify-between ${
            isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-500/20 flex items-center justify-center p-1.5 shrink-0">
              <img
                src="/assets/aistudio/a2z_official_emblem.png"
                alt="A2Z Mobile Emblem"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold leading-none">
                  A2Z Mobile Central Admin Panel
                </h2>
                {isAdminAuthorized ? (
                  <span className="text-[10px] font-mono bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Authorized
                  </span>
                ) : isAuthenticated ? (
                  <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2 py-0.5 rounded-full">Signed in · access pending</span>
                ) : (
                  <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2 py-0.5 rounded-full">
                    Locked
                  </span>
                )}
              </div>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Owner Portal • Muhammad Ilyas • Shop 57, 58, Ali Plaza
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className={`text-xs px-3 py-1.5 rounded-xl border font-semibold transition-colors ${
                  isDark ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-black'
                }`}
              >
                Lock & Logout
              </button>
            )}
            <button
              onClick={onClose}
              className={`p-2 rounded-xl border transition-colors ${
                isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-black'
              }`}
              aria-label="Close admin panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {!isAuthenticated ? (
            /* Firebase Email/Password Authentication Screen */
            <div className="max-w-md mx-auto py-16 text-center space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-red-600/10 border border-red-500/30 flex items-center justify-center p-3 mx-auto shadow-xl shadow-red-600/10">
                <img
                  src="/assets/aistudio/a2z_official_emblem.png"
                  alt="A2Z Mobile Emblem"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold">Administrator Sign In</h3>
                <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Sign in with the administrator email account configured in Firebase Authentication.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Administrator Email</label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="Enter administrator email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your Firebase account password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {authError && <p className="text-xs text-rose-500 mt-1.5">{authError}</p>}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <Unlock className="w-4 h-4" />
                  <span>Sign In</span>
                </button>
              </form>

              <p className={`text-[11px] ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>
                Your password is handled by Firebase Authentication. No default or shared website password is used.
              </p>
            </div>
          ) : !isAdminAuthorized ? (
            <div className="max-w-md mx-auto py-16 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto">
                <Shield className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-xl font-extrabold">Sign-in successful</h3>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Firebase has authenticated {authUser?.email || 'this account'}, but this account does not have the server-issued admin role. Ask the project owner to grant the admin claim to the approved account. Signing in alone never unlocks the dashboard.
              </p>
              <button onClick={handleLogout} className="px-5 py-2.5 rounded-xl bg-slate-800 text-white text-xs font-bold">
                Sign Out
              </button>
            </div>
          ) : (
            /* Authorized Admin Dashboard */
            /* Authenticated Admin Dashboard */
            <>
              {/* Tab Navigation */}
              <div className={`flex items-center gap-2 overflow-x-auto pb-1 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <button
                  onClick={() => setActiveTab('products')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'products'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : isDark
                      ? 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-100 border border-slate-300 text-slate-700 hover:text-black'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span>Products & Stock ({products.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab('promos')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'promos'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : isDark
                      ? 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-100 border border-slate-300 text-slate-700 hover:text-black'
                  }`}
                >
                  <Megaphone className="w-4 h-4" />
                  <span>Announcements</span>
                  {promo.enabled && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                </button>

                <button
                  onClick={() => setActiveTab('orders')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'orders'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : isDark
                      ? 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-100 border border-slate-300 text-slate-700 hover:text-black'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Customer Orders ({orders.length})</span>
                  {orders.filter((o) => o.status === 'Pending').length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-red-600 text-[10px] text-white font-mono font-bold">
                      {orders.filter((o) => o.status === 'Pending').length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                    activeTab === 'settings'
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : isDark
                      ? 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-100 border border-slate-300 text-slate-700 hover:text-black'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  <span>Store & Payments</span>
                </button>
              </div>

              {/* TAB 1: PRODUCT & STOCK MANAGEMENT */}
              {activeTab === 'products' && (
                <div className="space-y-4">
                  {/* Stock Metrics Quick Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Total Catalog</div>
                      <div className="text-xl font-extrabold font-mono mt-0.5">{products.length} Items</div>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'bg-slate-950 border-emerald-950/60' : 'bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-emerald-500 uppercase flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> In Stock
                      </div>
                      <div className="text-xl font-extrabold font-mono text-emerald-500 mt-0.5">{inStockCount} Devices</div>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'bg-slate-950 border-amber-950/60' : 'bg-amber-50 border-amber-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-amber-500 uppercase flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-500" /> Limited Stock
                      </div>
                      <div className="text-xl font-extrabold font-mono text-amber-500 mt-0.5">{limitedStockCount} Devices</div>
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl border ${
                        isDark ? 'bg-slate-950 border-rose-950/60' : 'bg-rose-50 border-rose-200'
                      }`}
                    >
                      <div className="text-[10px] font-bold text-rose-500 uppercase flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Out of Stock
                      </div>
                      <div className="text-xl font-extrabold font-mono text-rose-500 mt-0.5">{outOfStockCount} Devices</div>
                    </div>
                  </div>

                  {/* Low / Out of Stock Alert Banner for Admin */}
                  {(limitedStockCount > 0 || outOfStockCount > 0) && (
                    <div
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                        isDark ? 'bg-amber-950/30 border-amber-800/60 text-amber-300' : 'bg-amber-50 border-amber-300 text-amber-800'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
                        <span>
                          <strong>Inventory Alert:</strong> You have {limitedStockCount} items with limited stock and {outOfStockCount} items marked out of stock.
                        </span>
                      </div>
                      <button
                        onClick={() => setStockFilter(outOfStockCount > 0 ? 'Out of Stock' : 'Limited Stock')}
                        className="text-[11px] underline font-bold whitespace-nowrap"
                      >
                        Review Items →
                      </button>
                    </div>
                  )}

                  {/* Search, Filter & Add Button */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 flex-wrap">
                      <div className="relative flex-1 min-w-[180px]">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          placeholder="Search products by model or brand..."
                          value={productSearch}
                          onChange={(e) => setProductSearch(e.target.value)}
                          className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                            isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>

                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value as any)}
                        className={`px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                          isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <option value="all">All Categories</option>
                        <option value="smartphones">Smartphones</option>
                        <option value="accessories">Accessories</option>
                      </select>

                      <select
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value as any)}
                        className={`px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                          isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      >
                        <option value="all">All Stock</option>
                        <option value="In Stock">In Stock</option>
                        <option value="Limited Stock">Limited Stock</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>
                    </div>

                    <button
                      onClick={handleOpenAdd}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md shadow-red-600/30 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Product</span>
                    </button>
                  </div>

                  {/* Products Management Table */}
                  <div
                    className={`rounded-2xl border overflow-hidden ${
                      isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead
                          className={`border-b text-[10px] font-bold uppercase tracking-wider ${
                            isDark ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        >
                          <tr>
                            <th className="p-3">Device & Specs</th>
                            <th className="p-3">Brand</th>
                            <th className="p-3">Condition</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Stock Status (Click to Cycle)</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className={`divide-y ${isDark ? 'divide-slate-800/80' : 'divide-slate-200'}`}>
                          {filteredProducts.map((p) => (
                            <tr
                              key={p.id}
                              className={`transition-colors ${
                                isDark ? 'hover:bg-slate-900/50' : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="p-3">
                                <div className="flex items-center gap-3">
                                  {p.image ? (
                                    <img
                                      src={p.image}
                                      alt={p.name}
                                      className="w-9 h-9 rounded-lg object-cover border border-slate-700/50 shrink-0"
                                    />
                                  ) : (
                                    <div className="w-9 h-9 rounded-lg bg-red-600/10 text-red-500 font-bold flex items-center justify-center text-[10px] shrink-0">
                                      A2Z
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <div className="font-bold truncate max-w-[200px]">{p.name}</div>
                                    <div className="text-[10px] text-slate-400">
                                      {p.storage ? `${p.ram || ''} / ${p.storage}` : p.warranty}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td className="p-3">
                                <span className="font-semibold">{p.brand}</span>
                                <span className="block text-[10px] text-slate-400 capitalize">{p.category}</span>
                              </td>

                              <td className="p-3">
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    p.condition === 'Brand New'
                                      ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                                      : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                  }`}
                                >
                                  {p.condition}
                                </span>
                              </td>

                              <td className="p-3 font-mono font-bold">
                                {formatPKR(p.price)}
                              </td>

                              <td className="p-3">
                                <button
                                  onClick={() => handleCycleStock(p.id)}
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 border cursor-pointer ${
                                    p.stockStatus === 'In Stock'
                                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20'
                                      : p.stockStatus === 'Limited Stock'
                                      ? 'bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20'
                                      : 'bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500/20'
                                  }`}
                                  title="Click to switch status: In Stock → Limited Stock → Out of Stock"
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      p.stockStatus === 'In Stock'
                                        ? 'bg-emerald-500'
                                        : p.stockStatus === 'Limited Stock'
                                        ? 'bg-amber-500 animate-ping'
                                        : 'bg-rose-500'
                                    }`}
                                  />
                                  <span>{p.stockStatus}</span>
                                </button>
                              </td>

                              <td className="p-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => handleOpenEdit(p)}
                                    className={`p-1.5 rounded-lg border transition-colors ${
                                      isDark
                                        ? 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                                        : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-black'
                                    }`}
                                    title="Edit Product Details"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(p.id)}
                                    className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-colors"
                                    title="Delete Product"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: ANNOUNCEMENTS MANAGEMENT */}
              {activeTab === 'promos' && (
                <div className="max-w-2xl space-y-6">
                  <div>
                    <h3 className="text-base font-bold">Announcements & Promotional Offers</h3>
                    <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Publish announcements, flash discounts, or special event banners displayed to visitors across the entire website in real time.
                    </p>
                  </div>

                  <form onSubmit={handleSavePromo} className="space-y-4">
                    {/* Toggle Announcement Banner Active */}
                    <div
                      className={`p-4 rounded-2xl border flex items-center justify-between ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">Display Promo Announcement to Visitors</div>
                        <div className="text-[11px] text-slate-400">Shows marquee banner at the top of every page.</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={localPromo.enabled}
                          onChange={(e) => setLocalPromo({ ...localPromo, enabled: e.target.checked })}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Announcement Badge Label</label>
                      <input
                        type="text"
                        value={localPromo.badge}
                        onChange={(e) => setLocalPromo({ ...localPromo, badge: e.target.value })}
                        placeholder="e.g. Special Offer or Ramadan Announcement"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                          isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Headline</label>
                      <input
                        type="text"
                        value={localPromo.headline}
                        onChange={(e) => setLocalPromo({ ...localPromo, headline: e.target.value })}
                        placeholder="e.g. Exclusive In-Store Offers at Ali Plaza"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                          isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5">Discount & Promo Details</label>
                      <textarea
                        rows={3}
                        value={localPromo.discountText}
                        onChange={(e) => setLocalPromo({ ...localPromo, discountText: e.target.value })}
                        placeholder="e.g. Free UV Tempered Glass + Heavy Duty Cover with every smartphone purchase this week!"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 resize-none ${
                          isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                        }`}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5">Call to Action Link Text</label>
                        <input
                          type="text"
                          value={localPromo.linkText || ''}
                          onChange={(e) => setLocalPromo({ ...localPromo, linkText: e.target.value })}
                          placeholder="e.g. Inquire on WhatsApp"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                            isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5">Target Section / URL</label>
                        <input
                          type="text"
                          value={localPromo.linkUrl || ''}
                          onChange={(e) => setLocalPromo({ ...localPromo, linkUrl: e.target.value })}
                          placeholder="e.g. #smartphones or #installments"
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                            isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Live Preview Box */}
                    <div className="pt-2">
                      <div className="text-[11px] font-bold text-slate-400 mb-1.5">Live Visitor Preview:</div>
                      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white text-xs py-2 px-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2 truncate">
                          <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                            {localPromo.badge || 'Offer'}
                          </span>
                          <span className="font-bold truncate">{localPromo.headline}:</span>
                          <span className="text-white/90 truncate">{localPromo.discountText}</span>
                        </div>
                        <span className="text-[11px] font-bold underline whitespace-nowrap shrink-0">
                          {localPromo.linkText || 'Check Deals →'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save & Publish Live Announcement</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

               {/* TAB 3: CUSTOMER ORDERS MANAGEMENT */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold">Direct Customer Orders Log</h3>
                      <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        All orders placed via "Order Now" modal with full address, phone number, payment preference, and real-time database sync.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-500 font-bold border border-red-500/20">
                        Total Orders: {orders.length}
                      </span>
                    </div>
                  </div>

                  {/* Order Search & Status Filter Buttons */}
                  <div className="space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search orders by customer name, phone, order ID #, or phone model..."
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                            : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                    </div>

                    {/* Status Filter Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                      {[
                        { key: 'all', label: 'All Orders', count: orders.length },
                        { key: 'Pending', label: 'Pending', count: pendingOrdersCount, color: 'text-amber-500' },
                        { key: 'Confirmed', label: 'Confirmed', count: confirmedOrdersCount, color: 'text-blue-500' },
                        { key: 'Delivered', label: 'Delivered (Done)', count: deliveredOrdersCount, color: 'text-emerald-500' },
                        { key: 'Cancelled', label: 'Cancelled', count: cancelledOrdersCount, color: 'text-rose-500' },
                      ].map((tab) => (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setOrderStatusFilter(tab.key as any)}
                          className={`px-3 py-1.5 rounded-xl font-semibold shrink-0 transition-colors border flex items-center gap-1.5 ${
                            orderStatusFilter === tab.key
                              ? 'bg-red-600 text-white border-red-600 shadow-sm'
                              : isDark
                              ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                            orderStatusFilter === tab.key
                              ? 'bg-white/20 text-white'
                              : isDark
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-slate-200 text-slate-600'
                          }`}>
                            {tab.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div
                      className={`text-center py-16 rounded-2xl border text-xs ${
                        isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      <ShoppingCart className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
                      <div className="font-bold">
                        {orders.length === 0 ? 'No customer orders logged yet' : 'No orders matching your filter'}
                      </div>
                      <p className="mt-1">
                        {orders.length === 0
                          ? 'Orders placed on the website will be synced here in real time.'
                          : 'Try changing your search term or status filter above.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredOrders.map((order) => (
                        <div
                          key={order.id}
                          className={`p-4 rounded-2xl border space-y-3 transition-colors ${
                            isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-2.5 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-red-500 text-xs">#{order.id}</span>
                              <span className="text-slate-400 text-xs">•</span>
                              <span className="text-xs font-bold">{order.customerName}</span>
                              <span className="text-slate-400 text-xs">•</span>
                              <button
                                onClick={() => openWhatsApp(`Hello ${order.customerName}! Contacting you regarding order #${order.id} from A2Z Mobile Skardu showroom.`)}
                                className="text-emerald-500 font-mono text-xs flex items-center gap-1 hover:underline"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{order.phone}</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-400 font-mono">{order.timestamp}</span>
                              <select
                                value={order.status}
                                onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase cursor-pointer border ${
                                  order.status === 'Pending'
                                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                                    : order.status === 'Confirmed'
                                    ? 'bg-blue-500/10 text-blue-500 border-blue-500/30'
                                    : order.status === 'Dispatched'
                                    ? 'bg-indigo-500/10 text-indigo-500 border-indigo-500/30'
                                    : order.status === 'Cancelled'
                                    ? 'bg-rose-500/10 text-rose-500 border-rose-500/30'
                                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                                }`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Dispatched">Dispatched</option>
                                <option value="Delivered">Delivered (Completed)</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Device Ordered:</span>
                              <span className="font-bold">{order.productName} (x{order.quantity})</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Amount:</span>
                              <span className="font-mono font-bold text-red-500">{formatPKR(order.productPrice * order.quantity)}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Payment Method:</span>
                              <span className="font-semibold">{order.paymentMethod}</span>
                            </div>
                          </div>

                          <div
                            className={`text-xs p-2.5 rounded-xl border flex items-start gap-2 ${
                              isDark ? 'bg-slate-900 border-slate-800/80 text-slate-300' : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <span><strong>Fulfillment Address:</strong> {order.address}</span>
                              {order.notes && (
                                <div className="text-slate-400 text-[11px] mt-0.5">Note: "{order.notes}"</div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: STORE SETTINGS & PAYMENT ACCOUNTS */}
              {activeTab === 'settings' && (
                <div className="max-w-2xl space-y-6">
                  <div>
                    <h3 className="text-base font-bold">Store Contacts & Payment Accounts</h3>
                    <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Update Muhammad Ilyas's contact numbers, showroom location, Easypaisa/JazzCash accounts, and security password.
                    </p>
                  </div>

                  <form onSubmit={handleSaveStoreInfo} className="space-y-4">
                    {/* Contact Numbers Section */}
                    <div
                      className={`p-4 rounded-2xl border space-y-3 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        <span>Communication & WhatsApp Channels</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Primary WhatsApp Number (Scom) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. 923555119884"
                            value={localStoreInfo.whatsappNumber}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, whatsappNumber: e.target.value })}
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                          <span className="text-[10px] text-slate-400">Used for all customer inquiries and direct orders.</span>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold mb-1">
                            Display Phone (Formatted) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. +92 355 5119884"
                            value={localStoreInfo.displayPhone}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, displayPhone: e.target.value })}
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Telenor Line</label>
                          <input
                            type="text"
                            placeholder="03408103337"
                            value={localStoreInfo.secondaryPhone}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, secondaryPhone: e.target.value })}
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold mb-1">Skardu Landline</label>
                          <input
                            type="text"
                            placeholder="05815 553391"
                            value={localStoreInfo.landline}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, landline: e.target.value })}
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1">Official Email Address</label>
                        <input
                          type="email"
                          placeholder="Muhammad.ilyas7007@gmail.com"
                          value={localStoreInfo.email}
                          onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, email: e.target.value })}
                          className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Payment Account Details (Easypaisa, JazzCash, Bank) */}
                    <div
                      className={`p-4 rounded-2xl border space-y-3 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Customer Payment Receiving Accounts</span>
                      </div>

                      {/* Easypaisa */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Easypaisa Title</label>
                          <input
                            type="text"
                            value={localStoreInfo.easypaisaTitle}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, easypaisaTitle: e.target.value })}
                            placeholder="e.g. Muhammad Ilyas"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Easypaisa Mobile Number</label>
                          <input
                            type="text"
                            value={localStoreInfo.easypaisaNumber}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, easypaisaNumber: e.target.value })}
                            placeholder="e.g. 03555119884"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                      </div>

                      {/* JazzCash */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">JazzCash Title</label>
                          <input
                            type="text"
                            value={localStoreInfo.jazzcashTitle}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, jazzcashTitle: e.target.value })}
                            placeholder="e.g. Muhammad Ilyas"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">JazzCash Number</label>
                          <input
                            type="text"
                            value={localStoreInfo.jazzcashNumber}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, jazzcashNumber: e.target.value })}
                            placeholder="e.g. 03408103337"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                      </div>

                      {/* Bank Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1">Bank Name</label>
                          <input
                            type="text"
                            value={localStoreInfo.bankName}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, bankName: e.target.value })}
                            placeholder="e.g. HBL Skardu"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">Account Title</label>
                          <input
                            type="text"
                            value={localStoreInfo.bankAccountTitle}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, bankAccountTitle: e.target.value })}
                            placeholder="Muhammad Ilyas"
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold mb-1">IBAN Number</label>
                          <input
                            type="text"
                            value={localStoreInfo.bankIban}
                            onChange={(e) => setLocalStoreInfo({ ...localStoreInfo, bankIban: e.target.value })}
                            placeholder="PK12HABB..."
                            className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:outline-none focus:border-red-500 ${
                              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Update Firebase account password */}
                    <div
                      className={`p-4 rounded-2xl border space-y-2 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-bold text-red-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Firebase Account Security</span>
                      </div>
                      <label className="block text-xs font-semibold">Update account password</label>
                      <input
                        type="password"
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="Enter new password (minimum 6 characters)"
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-300'
                        }`}
                      />
                      <button
                        type="button"
                        disabled={isChangingPassword || newAdminPassword.length < 6}
                        onClick={handleChangePassword}
                        className="px-4 py-2 rounded-lg bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold"
                      >
                        {isChangingPassword ? 'Updating…' : 'Update Firebase Password'}
                      </button>
                      {passwordChangeFeedback && (
                        <p className="text-xs text-emerald-500 font-semibold">{passwordChangeFeedback}</p>
                      )}
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>Save Store & Payment Settings</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled
                          title="Project export is disabled until a secure, administrator-only export service is implemented."
                          className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 opacity-60 cursor-not-allowed ${
                            isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-300'
                              : 'bg-slate-100 border-slate-300 text-slate-600'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>Project export disabled</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Restore all showroom products and original defaults?')) {
                              onResetDefaults();
                              triggerToast('Restored original showroom catalog and settings');
                            }
                          }}
                          className={`px-4 py-2.5 rounded-xl border text-xs font-semibold ${
                            isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
                          }`}
                        >
                          Reset Defaults
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>

        {/* Global Action Toast inside Admin */}
        {toastMessage && (
          <div className="p-3 bg-emerald-600 text-white flex items-center justify-between text-xs font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirmId && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`p-6 rounded-2xl border max-w-sm text-center space-y-4 shadow-2xl ${
                isDark ? 'bg-slate-900 border-red-900/60' : 'bg-white border-red-200'
              }`}
            >
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
              <h4 className="text-base font-bold">Delete Product?</h4>
              <p className="text-xs text-slate-400">
                Are you sure you want to remove this product from the live catalog? This change will be reflected immediately.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className={`py-2 rounded-xl border text-xs font-semibold ${
                    isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteProduct(deleteConfirmId)}
                  className="py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white shadow-md shadow-red-600/30"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Product Modal Dialog */}
        {isEditingProduct && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`relative w-full max-w-2xl border rounded-3xl p-6 sm:p-7 shadow-2xl overflow-y-auto max-h-[92vh] ${
                isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <button
                onClick={() => setIsEditingProduct(false)}
                className={`absolute top-5 right-5 p-2 rounded-xl border ${
                  isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-black'
                }`}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mb-5">
                <h3 className="text-lg font-bold">
                  {editingProductId ? 'Edit Product Details' : 'Add New Product to Catalog'}
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Set price, stock status, specs, condition, and image to display live on the website.
                </p>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
                {/* Product Name */}
                <div>
                  <label className="block font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samsung Galaxy S24 Ultra or Vivo V30 5G"
                    value={formProduct.name || ''}
                    onChange={(e) => setFormProduct({ ...formProduct, name: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {/* Brand & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Brand *</label>
                    <select
                      value={formProduct.brand || 'Samsung'}
                      onChange={(e) => setFormProduct({ ...formProduct, brand: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="Samsung">Samsung</option>
                      <option value="Apple">Apple</option>
                      <option value="Xiaomi">Xiaomi</option>
                      <option value="Vivo">Vivo</option>
                      <option value="Realme">Realme</option>
                      <option value="Infinix">Infinix</option>
                      <option value="Tecno">Tecno</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Category *</label>
                    <select
                      value={formProduct.category || 'smartphones'}
                      onChange={(e) => setFormProduct({ ...formProduct, category: e.target.value as any })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="smartphones">Smartphones</option>
                      <option value="accessories">Accessories</option>
                    </select>
                  </div>
                </div>

                {/* Condition & Rating */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Condition *</label>
                    <select
                      value={formProduct.condition || 'Brand New'}
                      onChange={(e) => setFormProduct({ ...formProduct, condition: e.target.value as any })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="Brand New">Brand New Box Pack</option>
                      <option value="Certified Used">Certified Used / Pre-Owned</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Condition Rating</label>
                    <input
                      type="text"
                      placeholder="e.g. 10/10 Box Pack Sealed or 9.9/10 Flawless"
                      value={formProduct.conditionRating || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, conditionRating: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Price & Original Price */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Current Selling Price (PKR) *</label>
                    <input
                      type="number"
                      required
                      min="100"
                      value={formProduct.price || 0}
                      onChange={(e) => setFormProduct({ ...formProduct, price: Number(e.target.value) })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono font-bold focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Original Price (Strike-through)</label>
                    <input
                      type="number"
                      placeholder="Optional"
                      value={formProduct.originalPrice || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, originalPrice: e.target.value ? Number(e.target.value) : undefined })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs font-mono focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Stock Status & Quantity */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Stock Availability Status *</label>
                    <select
                      value={formProduct.stockStatus || 'In Stock'}
                      onChange={(e) => setFormProduct({ ...formProduct, stockStatus: e.target.value as any })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:border-red-500 cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Limited Stock">Limited Stock (Urgent Alert)</option>
                      <option value="Out of Stock">Out of Stock</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Remaining Stock Units</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 3"
                      value={formProduct.stockQuantity ?? 5}
                      onChange={(e) => setFormProduct({ ...formProduct, stockQuantity: Number(e.target.value) })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Product Picture Direct Upload Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-xs flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-red-500" />
                      <span>Product Picture (Direct Upload from Gallery / Files)</span>
                    </label>
                    {formProduct.image && (
                      <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" /> Picture Loaded
                      </span>
                    )}
                  </div>

                  {/* Upload Picture Bar & Preview */}
                  {formProduct.image ? (
                    <div
                      className={`p-3.5 rounded-2xl border flex items-center gap-4 ${
                        isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-300'
                      }`}
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-700/60 bg-black/40 shrink-0 flex items-center justify-center p-1">
                        <img
                          src={formProduct.image}
                          alt="Product Preview"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold truncate">
                          {formProduct.name || 'Product Image Preview'}
                        </div>
                        <div className="text-[10px] text-emerald-400 mt-0.5">
                          ✓ Ready for website catalog
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <label className="cursor-pointer text-[11px] px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold transition-all shadow-sm flex items-center gap-1.5">
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Change Picture</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleImageFileUpload}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setFormProduct({ ...formProduct, image: '' })}
                            className="text-[11px] px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 font-semibold transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* The Primary Upload Bar */
                    <label
                      className={`w-full border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:border-red-500 group ${
                        isDark
                          ? 'bg-slate-950/70 border-slate-800 hover:bg-slate-900'
                          : 'bg-slate-50 border-slate-300 hover:bg-red-50/20'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <div className="text-xs font-bold text-red-500">
                        Click here to upload picture directly from Gallery or Files
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                        Select from your phone gallery, take a photo with camera, or pick from PC files (JPG, PNG, WEBP)
                      </p>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-xl bg-red-600 text-white shadow-md shadow-red-600/20">
                        <Camera className="w-3.5 h-3.5" />
                        <span>Browse Gallery / Files</span>
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFileUpload}
                      />
                    </label>
                  )}

                  {/* Secondary Toggle: Or use web URL or brand presets */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShowUrlInput(!showUrlInput)}
                      className="text-[10px] text-slate-400 hover:text-red-500 underline flex items-center gap-1"
                    >
                      <span>{showUrlInput ? 'Hide Web URL & Presets' : 'Or paste a web link / select curated phone preset'}</span>
                    </button>

                    {showUrlInput && (
                      <div className="mt-2.5 p-3 rounded-xl border border-slate-800 space-y-2 bg-slate-950/40">
                        <input
                          type="text"
                          placeholder="https://..."
                          value={formProduct.image || ''}
                          onChange={(e) => setFormProduct({ ...formProduct, image: e.target.value })}
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:border-red-500 ${
                            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                        <div className="flex flex-wrap gap-1">
                          {IMAGE_PRESETS.map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => setFormProduct({ ...formProduct, image: p.url })}
                              className={`text-[9px] px-2 py-0.5 rounded border transition-colors ${
                                formProduct.image === p.url
                                  ? 'bg-red-600 border-red-500 text-white font-bold'
                                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Hardware Specifications */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">RAM</label>
                    <input
                      type="text"
                      placeholder="e.g. 8GB or 12GB"
                      value={formProduct.ram || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, ram: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Storage (ROM)</label>
                    <input
                      type="text"
                      placeholder="e.g. 256GB"
                      value={formProduct.storage || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, storage: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Battery</label>
                    <input
                      type="text"
                      placeholder="e.g. 5000 mAh · 45W"
                      value={formProduct.battery || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, battery: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Camera Optics</label>
                    <input
                      type="text"
                      placeholder="e.g. 200MP Quad OIS or 50MP AI Triple"
                      value={formProduct.camera || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, camera: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Display</label>
                    <input
                      type="text"
                      placeholder='e.g. 6.8" Dynamic AMOLED 2X 120Hz'
                      value={formProduct.display || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, display: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* PTA Status & Warranty */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">PTA Compliance Status</label>
                    <select
                      value={formProduct.ptaStatus || 'PTA Approved'}
                      onChange={(e) => setFormProduct({ ...formProduct, ptaStatus: e.target.value })}
                      className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="PTA Approved">PTA Approved</option>
                      <option value="Official Box Packed">Official Box Packed</option>
                      <option value="Non-PTA (Call for info)">Non-PTA (Call for info)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Warranty Coverage</label>
                    <input
                      type="text"
                      placeholder="e.g. 1 Year Official Airlink / Samsung Warranty"
                      value={formProduct.warranty || ''}
                      onChange={(e) => setFormProduct({ ...formProduct, warranty: e.target.value })}
                      className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block font-semibold mb-1">Overview Description</label>
                  <textarea
                    rows={2}
                    placeholder="Short device description for showroom visitors..."
                    value={formProduct.description || ''}
                    onChange={(e) => setFormProduct({ ...formProduct, description: e.target.value })}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 resize-none ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div className="pt-3 border-t flex justify-end gap-2 border-slate-700/50">
                  <button
                    type="button"
                    onClick={() => setIsEditingProduct(false)}
                    className={`px-4 py-2 rounded-xl border text-xs font-semibold ${
                      isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-red-600/30"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
