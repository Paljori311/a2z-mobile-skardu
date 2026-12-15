import React, { useState, useEffect } from 'react';
import {
  X, CheckCircle2, ShieldCheck, MapPin, Phone, User, Store,
  Truck, DollarSign, MessageCircle, ArrowRight,
  Smartphone, AlertCircle, Copy, Check, Plus, Minus,
  ShoppingBag, Trash2
} from 'lucide-react';
import { Product, CustomerOrder, StoreInfo } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

export interface OrderItem {
  product: Product;
  quantity: number;
}

const EMPTY_ORDER_ITEMS: OrderItem[] = [];

function createSubmissionId(): string {
  return typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface DirectOrderModalProps {
  product: Product | null;
  cartItems?: OrderItem[];
  onClose: () => void;
  onOrderPlaced: (order: CustomerOrder) => Promise<{ orderNumber: string; totalAmount: number; deliveryFee: number }>; 
  storeInfo: StoreInfo;
  isDark: boolean;
  onAddMoreProducts?: (currentProduct?: Product) => void;
  onClearCart?: () => void;
}

export const DirectOrderModal: React.FC<DirectOrderModalProps> = ({
  product,
  cartItems = EMPTY_ORDER_ITEMS,
  onClose,
  onOrderPlaced,
  storeInfo,
  isDark,
  onAddMoreProducts,
  onClearCart
}) => {
  // Local list of items being ordered
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    if (cartItems.length > 0) {
      setItems(cartItems);
    } else if (product) {
      setItems([{ product, quantity: 1 }]);
    } else {
      setItems([]);
    }
    // Reset checkout-only state whenever a new order flow is opened.
    setIsSuccess(false);
    setIsSubmitting(false);
    setWhatsAppMessage('');
    setConfirmedTotal(null);
    setOrderId('');
    setSubmissionId(createSubmissionId());
    setPlacedOrderSummary([]);
    setErrorMsg('');
  }, [product, cartItems]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfilmentType, setFulfilmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<CustomerOrder['paymentMethod']>('Cash on Delivery (COD)');
  const [notes, setNotes] = useState('');

  // Online wallet transaction reference
  const [walletRef, setWalletRef] = useState('');

  // State
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [whatsAppMessage, setWhatsAppMessage] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState<number | null>(null);
  const [orderId, setOrderId] = useState('');
  const [submissionId, setSubmissionId] = useState(createSubmissionId);
  const [placedOrderSummary, setPlacedOrderSummary] = useState<OrderItem[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // The modal is controlled by the parent props. Do not keep it mounted just
  // because its internal item state still contains the previous checkout.
  if (!product && cartItems.length === 0) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = fulfilmentType === 'pickup' ? 0 : subtotal > 25000 ? 0 : 350;
  const grandTotal = subtotal + deliveryFee;

  const handleUpdateItemQty = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const next = item.quantity + delta;
            return next > 0 ? { ...item, quantity: next } : null;
          }
          return item;
        })
        .filter(Boolean) as OrderItem[]
    );
  };

  const handleRemoveItem = (productId: string) => {
    if (items.length <= 1) {
      setErrorMsg('You must have at least one product in your order.');
      setTimeout(() => setErrorMsg(''), 3000);
      return;
    }
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      setErrorMsg('Please add at least one product to place an order.');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Please enter your full name and contact phone number.');
      return;
    }

    if (fulfilmentType === 'delivery' && !deliveryAddress.trim()) {
      setErrorMsg('Please enter your complete delivery address and nearest landmark in Skardu.');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg('');
    const primaryProduct = items[0].product;
    const itemsSummaryTitle =
      items.length === 1
        ? primaryProduct.name
        : `${primaryProduct.name} + ${items.length - 1} other item${items.length > 2 ? 's' : ''}`;

    const newOrder: CustomerOrder = {
      id: submissionId,
      customerName: customerName.trim(),
      phone: customerPhone.trim(),
      address:
        fulfilmentType === 'pickup'
          ? 'Self-Pickup at Shop 57-58, 2nd Floor, Ali Plaza, Skardu'
          : deliveryAddress.trim(),
      paymentMethod,
      productId: primaryProduct.id,
      productName: itemsSummaryTitle,
      productPrice: subtotal,
      quantity: items.reduce((s, i) => s + i.quantity, 0),
      items: items.map((i) => ({
        productId: i.product.id,
        productName: i.product.name,
        productPrice: i.product.price,
        quantity: i.quantity,
        brand: i.product.brand,
        image: i.product.image
      })),
      notes: notes.trim()
        ? walletRef.trim()
          ? `${notes.trim()} | Trx ID: ${walletRef.trim()}`
          : notes.trim()
        : walletRef.trim()
        ? `Trx ID: ${walletRef.trim()}`
        : undefined,
      timestamp: new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' }),
      status: 'Pending',
    };


    try {
      // Only show success after Firestore confirms that the order was saved.
      const savedOrder = await onOrderPlaced(newOrder);
      setOrderId(savedOrder.orderNumber);
      setConfirmedTotal(savedOrder.totalAmount);
      setPlacedOrderSummary([...items]);

      // The confirmation and WhatsApp message use the server-calculated amount.
      const itemLines = items.map((item, index) =>
        `  ${index + 1}. *${item.product.name}* (Qty: ${item.quantity}) - ${formatPKR(item.product.price * item.quantity)} [${item.product.condition || 'Verified'}]`,
      ).join('\n');
      const confirmedMessage =
        `*🛒 NEW ORDER [#${savedOrder.orderNumber}]*\n` +
        `*Store:* A2Z Mobile Skardu\n` +
        `*Attention:* Muhammad Ilyas (CEO)\n\n` +
        `*Products Ordered (${items.length}):*\n${itemLines}\n\n` +
        `*Subtotal:* ${formatPKR(savedOrder.totalAmount - savedOrder.deliveryFee)}\n` +
        `*Delivery Fee:* ${savedOrder.deliveryFee === 0 ? 'FREE' : formatPKR(savedOrder.deliveryFee)}\n` +
        `*Total Payable:* ${formatPKR(savedOrder.totalAmount)}\n\n` +
        `*Customer Details:*\n` +
        `• *Name:* ${customerName.trim()}\n` +
        `• *Phone / WhatsApp:* ${customerPhone.trim()}\n` +
        `• *Fulfillment:* ${newOrder.address}\n` +
        `• *Payment Method:* ${paymentMethod}\n` +
        (walletRef.trim() ? `• *Transaction / Ref:* ${walletRef.trim()}\n` : '') +
        (notes.trim() ? `• *Customer Note:* ${notes.trim()}\n` : '') +
        `\nAssalam-o-Alaikum, I have placed this order on the A2Z Mobile website. Please confirm dispatch schedule. Thank you!`;
      setWhatsAppMessage(confirmedMessage);
      onClearCart?.();
      setIsSuccess(true);
    } catch (error) {
      console.error('Order submission failed:', error);
      const detail = error instanceof Error && error.message ? error.message : 'Please check your internet connection and try again.';
      setErrorMsg(`Your order has not been confirmed. ${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-xl border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[92vh] transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className={`absolute top-5 right-5 disabled:opacity-40 disabled:cursor-not-allowed p-2 rounded-xl transition-colors ${
            isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-black'
          }`}
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          /* Confirmation Success State */
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="text-xs font-mono text-emerald-500 font-bold uppercase tracking-wider">
                Order Logged & Saved in Database
              </span>
              <h3 className="text-2xl font-extrabold mt-1">
                Thank You, {customerName}!
              </h3>
              <p className={`text-xs mt-1 max-w-sm mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Your order <span className="font-mono font-bold text-red-500">#{orderId}</span> has been saved in the showroom order system. You can send its details to the shop using WhatsApp below.
              </p>
            </div>

            {/* List of placed items */}
            <div
              className={`p-4 rounded-2xl border text-left text-xs space-y-2 max-w-md mx-auto ${
                isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="font-bold text-slate-300 pb-1 border-b border-slate-800">
                Ordered Products ({placedOrderSummary.length}):
              </div>
              {placedOrderSummary.map((item) => (
                <div key={item.product.id} className="flex justify-between items-center py-0.5">
                  <span className="text-slate-300 truncate max-w-[220px]">
                    {item.product.name} (x{item.quantity})
                  </span>
                  <span className="font-mono font-bold text-red-400">
                    {formatPKR(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-800 font-bold">
                <span className="text-slate-400">Total Payable:</span>
                <span className="font-mono text-base text-red-500">{formatPKR(confirmedTotal ?? grandTotal)}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Payment:</span>
                <span className="font-semibold text-slate-300">{paymentMethod}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => openWhatsApp(whatsAppMessage, storeInfo.whatsappNumber)}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all shadow-lg shadow-emerald-600/20"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Order Details on WhatsApp ({storeInfo.displayPhone})</span>
              </button>
              <button
                onClick={onClose}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Order Checkout Form */
          <div>
            <div className="mb-4 pr-8">
              <div className="flex items-center gap-2 text-xs text-red-500 font-bold uppercase tracking-wider">
                <img
                  src="/assets/aistudio/a2z_official_emblem.png"
                  alt="A2Z Mobile Emblem"
                  className="w-4 h-3.5 object-contain"
                />
                <span>Direct Checkout • A2Z Mobile Skardu</span>
              </div>
              <h3 className="text-2xl font-extrabold mt-1">
                Order Checkout
              </h3>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Order multiple phones & accessories together with fast Skardu delivery or Ali Plaza showroom pickup.
              </p>
            </div>

            {/* Selected Products List (Multi-item support!) */}
            <div className="mb-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-red-500" />
                  <span>Items in this Order ({items.length})</span>
                </span>

                {/* Add More Products Button */}
                {onAddMoreProducts && (
                  <button
                    type="button"
                    onClick={() => {
                      if (product) onAddMoreProducts(product);
                      else onAddMoreProducts();
                      onClose();
                    }}
                    className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ Add More Products</span>
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className={`p-2.5 rounded-2xl border flex items-center justify-between gap-3 ${
                      isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    {item.product.image && (
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 shrink-0 border border-slate-700/50 flex items-center justify-center p-0.5">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-red-500 font-bold truncate">
                        {item.product.brand} • {item.product.condition}
                      </div>
                      <div className="text-xs font-bold truncate">{item.product.name}</div>
                      <div className="text-[11px] font-mono font-bold text-slate-300">
                        {formatPKR(item.product.price)}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`flex items-center border rounded-lg ${isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-300 bg-white'}`}>
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(item.product.id, -1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-red-500 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="px-1 text-xs font-bold font-mono">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(item.product.id, 1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-red-500 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.product.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Customer Full Name */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ali Raza"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                        : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              {/* Mobile Phone / WhatsApp */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Mobile Phone / WhatsApp Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0355-5119884 or 0300-1234567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className={`w-full pl-9 pr-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                        : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                    }`}
                  />
                </div>
              </div>

              {/* Fulfilment Toggle: Delivery vs Pickup */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Fulfillment Option <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfilmentType('delivery')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      fulfilmentType === 'delivery'
                        ? 'bg-red-600/10 border-red-500 text-red-500 font-bold shadow-sm'
                        : isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-400'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Home Delivery in Skardu</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfilmentType('pickup')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                      fulfilmentType === 'pickup'
                        ? 'bg-red-600/10 border-red-500 text-red-500 font-bold shadow-sm'
                        : isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-400'
                        : 'bg-slate-50 border-slate-300 text-slate-600'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Self-Pickup (Ali Plaza)</span>
                  </button>
                </div>
              </div>

              {/* Delivery Address Field */}
              {fulfilmentType === 'delivery' ? (
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Delivery Address & Nearest Landmark in Skardu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <textarea
                      rows={2}
                      required
                      placeholder="e.g. Near Yadgar Chowk, Airport Road, or Link Road Skardu"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className={`w-full pl-9 pr-3.5 py-1.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors resize-none ${
                        isDark
                          ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                          : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                      }`}
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  <Store className="w-4 h-4 text-red-500 shrink-0" />
                  <span>
                    Pick up directly from <strong className="font-bold">Shop 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk, Skardu</strong>.
                  </span>
                </div>
              )}

              {/* Payment Method Selection */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Select Preferred Payment Method <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { key: 'Cash on Delivery (COD)', label: 'Cash on Delivery', icon: DollarSign },
                    { key: 'Easypaisa', label: 'Easypaisa', icon: Smartphone },
                    { key: 'JazzCash', label: 'JazzCash', icon: Smartphone },
                    { key: 'Self-Pickup from Shop 57-58, Ali Plaza', label: 'Pay at Shop', icon: Store }
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = paymentMethod === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setPaymentMethod(m.key as any)}
                        className={`p-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center text-center gap-1 transition-all ${
                          isSelected
                            ? 'bg-red-600/10 border-red-500 text-red-500 font-bold shadow-sm'
                            : isDark
                            ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                            : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="leading-tight text-[11px]">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment details for Easypaisa, JazzCash, Card, Bank */}
              {paymentMethod === 'Easypaisa' && (
                <div className={`p-3.5 rounded-2xl border space-y-1.5 text-xs ${isDark ? 'bg-slate-950 border-emerald-950/60' : 'bg-emerald-50 border-emerald-200'}`}>
                  <div className="font-bold text-emerald-500 flex justify-between">
                    <span>Easypaisa Account:</span>
                    <span>{storeInfo.easypaisaTitle}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Mobile Number:</span>
                    <div className="flex items-center gap-1.5 font-mono font-bold text-emerald-400">
                      <span>{storeInfo.easypaisaNumber}</span>
                      <button type="button" onClick={() => handleCopy(storeInfo.easypaisaNumber, 'easypaisa')} className="p-1 hover:text-white">
                        {copiedField === 'easypaisa' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional: Enter Easypaisa Transaction ID (TID)"
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-xs mt-1"
                  />
                </div>
              )}

              {paymentMethod === 'JazzCash' && (
                <div className={`p-3.5 rounded-2xl border space-y-1.5 text-xs ${isDark ? 'bg-slate-950 border-rose-950/60' : 'bg-rose-50 border-rose-200'}`}>
                  <div className="font-bold text-rose-500 flex justify-between">
                    <span>JazzCash Account:</span>
                    <span>{storeInfo.jazzcashTitle}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Mobile Number:</span>
                    <div className="flex items-center gap-1.5 font-mono font-bold text-rose-400">
                      <span>{storeInfo.jazzcashNumber}</span>
                      <button type="button" onClick={() => handleCopy(storeInfo.jazzcashNumber, 'jazzcash')} className="p-1 hover:text-white">
                        {copiedField === 'jazzcash' ? <Check className="w-3 h-3 text-rose-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional: Enter JazzCash Transaction ID"
                    value={walletRef}
                    onChange={(e) => setWalletRef(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-900 text-xs mt-1"
                  />
                </div>
              )}


              {/* Optional Notes */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Optional Note / Color Choice
                </label>
                <input
                  type="text"
                  placeholder="e.g. Call before dispatch, color preference"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={`w-full px-3 py-1.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                  }`}
                />
              </div>

              {errorMsg && (
                <p className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 p-2 rounded-xl flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </p>
              )}

              {/* Pricing Breakdown & Submission Button */}
              <div className={`pt-2.5 border-t space-y-1.5 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items):</span>
                  <span className="font-mono font-bold">{formatPKR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Delivery ({fulfilmentType === 'pickup' ? 'Shop Pickup' : 'Skardu City'}):</span>
                  <span className="font-mono font-bold text-emerald-500">
                    {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Payable:</div>
                    <div className="text-2xl font-extrabold font-mono text-red-500 tabular-nums">
                      {formatPKR(confirmedTotal ?? grandTotal)}
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs shadow-xl shadow-red-600/30 transition-all active:scale-[0.99]"
                  >
                    <span>{isSubmitting ? 'Saving Order…' : 'Confirm & Place Order'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="text-[10px] text-center text-slate-400">
                All products verified genuine • Direct confirmation with Muhammad Ilyas at Ali Plaza Skardu
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
