import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, MapPin, Store, ArrowRight, MessageCircle } from 'lucide-react';
import { Product, StoreInfo } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  storeInfo: StoreInfo;
  isDark: boolean;
  onOpenOrderModal?: (product: Product) => void;
  onCheckoutCart?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  storeInfo,
  isDark,
  onOpenOrderModal,
  onCheckoutCart
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfilment, setFulfilment] = useState<'Pickup' | 'Delivery'>('Pickup');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = fulfilment === 'Delivery' ? (subtotal > 25000 ? 0 : 350) : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Please enter your name and contact phone number.');
      return;
    }
    if (fulfilment === 'Delivery' && !deliveryAddress.trim()) {
      setErrorMsg('Please enter your delivery address in Skardu.');
      return;
    }
    setErrorMsg('');

    const itemLines = items
      .map(
        (item) =>
          `• ${item.product.name} (Qty: ${item.quantity}) - ${formatPKR(item.product.price * item.quantity)}`
      )
      .join('\n');

    const message =
      `*🛒 NEW CART ORDER - A2Z Mobile Skardu*\n` +
      `*Attention:* Muhammad Ilyas (CEO)\n\n` +
      `*Customer Name:* ${customerName.trim()}\n` +
      `*Phone Number:* ${customerPhone.trim()}\n` +
      `*Fulfillment:* ${fulfilment === 'Pickup' ? 'Self-Pickup from Shop 57-58, Ali Plaza' : `Home Delivery to: ${deliveryAddress.trim()}`}\n\n` +
      `*Order Items:*\n${itemLines}\n\n` +
      `*Subtotal:* ${formatPKR(subtotal)}\n` +
      (fulfilment === 'Delivery' ? `*Delivery:* ${deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}\n` : '') +
      `*Total Amount:* ${formatPKR(grandTotal)}\n\n` +
      `Assalam-o-Alaikum, I would like to place this cart order with A2Z Mobile Skardu. Could you please confirm product availability and dispatch schedule? Thank you.`;

    openWhatsApp(message, storeInfo.whatsappNumber);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div
          className={`w-screen max-w-md border-l shadow-2xl flex flex-col justify-between transition-colors ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}
        >
          {/* Header */}
          <div className={`p-5 border-b flex items-center justify-between ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-red-500" />
              <h2 className="text-base font-bold">Your Shopping Cart</h2>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition-colors ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-500 hover:text-black hover:bg-slate-100'
              }`}
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <ShoppingBag className="w-12 h-12 text-slate-400 mx-auto opacity-40" />
                <p className="text-sm font-bold">Your cart is empty</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Browse our smartphones and accessories showroom to add items to your cart.
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-xs font-bold text-white shadow-md shadow-red-600/30"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center text-xs text-slate-400 pb-1">
                  <span>{items.length} item{items.length > 1 ? 's' : ''} in cart</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={onClose}
                      className="text-red-500 hover:underline font-bold text-[11px]"
                    >
                      + Add More Products
                    </button>
                    <span className="text-slate-600">•</span>
                    <button
                      onClick={onClearCart}
                      className="text-slate-400 hover:text-rose-400 text-[11px]"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {items.map((item) => (
                  <div
                    key={item.product.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                      isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-red-500 font-bold uppercase truncate">
                        {item.product.brand} • {item.product.condition}
                      </div>
                      <h4 className="text-xs font-bold truncate">
                        {item.product.name}
                      </h4>
                      <div className="text-xs font-mono font-bold mt-0.5">
                        {formatPKR(item.product.price)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className={`flex items-center border rounded-lg ${isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-300 bg-white'}`}>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, -1)}
                          className="p-1 text-slate-400 hover:text-red-500"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-1.5 text-xs font-bold font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, 1)}
                          className="p-1 text-slate-400 hover:text-red-500"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => onRemoveItem(item.product.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Footer Checkout Module */}
          {items.length > 0 && (
            <div className={`p-5 border-t space-y-4 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <form onSubmit={handleCheckout} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFulfilment('Pickup')}
                    className={`p-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      fulfilment === 'Pickup'
                        ? 'bg-red-600/10 border-red-500 text-red-500'
                        : isDark
                        ? 'bg-slate-900 border-slate-800 text-slate-400'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Shop Pickup (Free)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfilment('Delivery')}
                    className={`p-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      fulfilment === 'Delivery'
                        ? 'bg-red-600/10 border-red-500 text-red-500'
                        : isDark
                        ? 'bg-slate-900 border-slate-800 text-slate-400'
                        : 'bg-white border-slate-300 text-slate-600'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Skardu Delivery</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                  <input
                    type="tel"
                    required
                    placeholder="WhatsApp Phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                {fulfilment === 'Delivery' && (
                  <input
                    type="text"
                    required
                    placeholder="Delivery Landmark / Road (e.g. Near Yadgar Chowk)"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${
                      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                )}

                {errorMsg && (
                  <p className="text-xs text-rose-500 font-semibold">{errorMsg}</p>
                )}

                {/* Subtotal Calculation */}
                <div className={`space-y-1 pt-2 border-t text-xs ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono font-bold">{formatPKR(subtotal)}</span>
                  </div>
                  {fulfilment === 'Delivery' && (
                    <div className="flex justify-between text-slate-400">
                      <span>Delivery in Skardu:</span>
                      <span className="text-emerald-500 font-mono font-bold">
                        {deliveryFee === 0 ? 'FREE' : formatPKR(deliveryFee)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-1">
                    <span>Grand Total:</span>
                    <span className="font-mono text-red-500 font-extrabold">{formatPKR(grandTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  {onCheckoutCart && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onCheckoutCart();
                      }}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-xl shadow-red-600/30 transition-all active:scale-[0.99]"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>Order All Items Now (Direct Checkout)</span>
                    </button>
                  )}

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Order via WhatsApp ({storeInfo.displayPhone})</span>
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-[11px] text-slate-400 hover:text-white underline"
                    >
                      + Add more phones or accessories
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
