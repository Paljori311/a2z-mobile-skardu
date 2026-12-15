import React from 'react';
import { X, Check, ShoppingBag, MessageCircle, ShieldCheck, Cpu, HardDrive, Smartphone, Battery, Zap, AlertCircle, AlertTriangle } from 'lucide-react';
import { Product, StoreInfo } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onOrderNow?: (product: Product) => void;
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOrderNow,
  storeInfo,
  isDark
}) => {
  if (!product) return null;

  const isOutOfStock = product.stockStatus === 'Out of Stock' || product.inStock === false;
  const isLimited = product.stockStatus === 'Limited Stock';

  const handleOrderWhatsApp = () => {
    const text =
      `*A2Z Mobile Skardu • Product Inquiry*\n\n` +
      `Product: *${product.name}*\n` +
      `Price: *${formatPKR(product.price)}*\n` +
      `Condition: ${product.condition} (${product.conditionRating || 'Verified'})\n` +
      `Stock Status: ${product.stockStatus}\n` +
      `PTA Status: ${product.ptaStatus}\n\n` +
      `Assalam-o-Alaikum, I am inquiring about product availability and ordering details for this device at A2Z Mobile Skardu. Could you please confirm current stock and delivery options? Thank you.`;
    openWhatsApp(text, storeInfo.whatsappNumber);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-2xl border rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[92vh] transition-colors ${
          isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-colors ${
            isDark ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-black'
          }`}
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1.5 mb-6 pr-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="text-red-500 font-extrabold flex items-center gap-1.5">
              <img
                src="/assets/aistudio/a2z_official_emblem.png"
                alt="A to Z Logo"
                className="w-4 h-3.5 object-contain"
              />
              <span>A to Z Mobile</span>
            </span>
            <span className="text-slate-400">•</span>
            <span>{product.brand}</span>
            <span className="text-slate-400">•</span>
            <span className={product.condition === 'Brand New' ? 'text-red-500 font-bold' : 'text-amber-500 font-bold'}>
              {product.condition}
            </span>
            <span className="text-slate-400">•</span>
            <span className="font-mono text-slate-400">{product.ptaStatus}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {product.name}
          </h2>

          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {product.conditionRating || 'Brand-sealed original packaging with official manufacturer warranty'}
          </p>
        </div>

        {/* Price & Stock Status Banner */}
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between mb-6 ${
            isDark ? 'bg-slate-950 border-red-950/60' : 'bg-red-50/50 border-red-200'
          }`}
        >
          <div>
            <div className="text-xs text-slate-400">Current Showroom Price</div>
            <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-red-500">
              {formatPKR(product.price)}
            </div>
            {product.originalPrice && (
              <div className="text-xs text-slate-400 line-through font-mono">
                {formatPKR(product.originalPrice)}
              </div>
            )}
          </div>

          <div className="text-right">
            {!isOutOfStock ? (
              isLimited ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-bold">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Limited Stock ({product.stockQuantity || 2} Left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Verified In Stock
                </span>
              )
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold">
                <AlertCircle className="w-3.5 h-3.5" />
                Out of Stock (Pre-order)
              </span>
            )}
            <div className="text-[11px] text-slate-400 mt-1">Shop 57, 58, Ali Plaza, Skardu</div>
          </div>
        </div>

        {/* Product Image preview if available */}
        {product.image && (
          <div className="relative h-48 rounded-2xl overflow-hidden border border-slate-700/40 mb-6 bg-slate-950">
            <img
              src={product.image}
              alt={product.imageAlt || product.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Product Description */}
        {product.description && (
          <div
            className={`p-4 rounded-2xl border mb-6 text-xs leading-relaxed ${
              isDark ? 'bg-slate-950/60 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="font-bold block mb-1">Product Overview:</span>
            {product.description}
          </div>
        )}

        {/* Detailed Specs Grid */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          {product.display && (
            <div className={`p-3.5 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Smartphone className="w-3.5 h-3.5 text-red-500" />
                <span>Display Screen</span>
              </div>
              <div className="text-sm font-bold">{product.display}</div>
            </div>
          )}

          {product.camera && (
            <div className={`p-3.5 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Cpu className="w-3.5 h-3.5 text-red-500" />
                <span>Camera Optics</span>
              </div>
              <div className="text-sm font-bold truncate">{product.camera}</div>
            </div>
          )}

          {product.storage && (
            <div className={`p-3.5 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <HardDrive className="w-3.5 h-3.5 text-red-500" />
                <span>Memory & Storage</span>
              </div>
              <div className="text-sm font-bold">
                {product.ram ? `${product.ram} / ` : ''}{product.storage}
              </div>
            </div>
          )}

          {product.battery && (
            <div className={`p-3.5 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                <Battery className="w-3.5 h-3.5 text-red-500" />
                <span>Battery & Charging</span>
              </div>
              <div className="text-sm font-bold">{product.battery}</div>
            </div>
          )}
        </div>

        {/* Key Highlights */}
        {product.features && product.features.length > 0 && (
          <div className="space-y-2 mb-6">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Key Highlights:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <Check className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Warranty */}
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 mb-6 ${
            isDark ? 'bg-red-950/20 border-red-900/40 text-rose-300' : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <ShieldCheck className="w-5 h-5 text-red-500 shrink-0" />
          <div>
            <span className="font-bold">Warranty Coverage: </span>
            <span>{product.warranty}</span>
          </div>
        </div>

        {/* Action Buttons: Order Now + Add to Cart + Ask WhatsApp */}
        <div className="space-y-3 pt-2 border-t border-slate-700/50">
          <button
            onClick={() => {
              if (onOrderNow) onOrderNow(product);
              onClose();
            }}
            disabled={isOutOfStock}
            className={`w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-white font-bold text-sm shadow-xl transition-all ${
              !isOutOfStock
                ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 shadow-red-600/30 active:scale-[0.99]'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>{isOutOfStock ? 'Currently Out of Stock' : 'Order Now (Cash on Delivery / Online)'}</span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => {
                onAddToCart(product);
                onClose();
              }}
              disabled={isOutOfStock}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs border transition-all ${
                !isOutOfStock
                  ? isDark
                    ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white'
                    : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900'
                  : 'bg-slate-800 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-red-500" />
              <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
            </button>

            <button
              onClick={handleOrderWhatsApp}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask on WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
