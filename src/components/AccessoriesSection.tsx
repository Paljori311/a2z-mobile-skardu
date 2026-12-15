import React from 'react';
import { ShoppingBag, Check, ShieldCheck, Zap, MessageCircle } from 'lucide-react';
import { Product, StoreInfo } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

interface AccessoriesSectionProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const AccessoriesSection: React.FC<AccessoriesSectionProps> = ({
  products,
  onAddToCart,
  onOrderNow,
  storeInfo,
  isDark
}) => {
  const [addedId, setAddedId] = React.useState<string | null>(null);

  // Filter to accessories category
  const accessoriesList = products.filter((p) => p.category === 'accessories');

  const handleAdd = (product: Product) => {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleAskWhatsApp = (product: Product) => {
    openWhatsApp(
      `Assalam-o-Alaikum, I am inquiring about the availability of genuine *${product.name}* (${formatPKR(product.price)}) at A2Z Mobile Skardu showroom. Thank you.`,
      storeInfo.whatsappNumber
    );
  };

  return (
    <section
      id="accessories"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-900/30 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-1">
              Genuine Smartphone Accessories
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Original Power & Audio Gear
            </h2>
            <p className={`text-sm mt-1 max-w-xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Protect your smartphone with certified GaN fast chargers, heavy-duty braided cables, cold-weather tested power banks, and ANC wireless earbuds.
            </p>
          </div>
          <div
            className={`flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl shrink-0 border ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-300 text-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-red-500" />
            <span>100% Genuine Pin & Surge Protection</span>
          </div>
        </div>

        {/* Feature Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-12">
          <div
            className={`lg:col-span-5 rounded-3xl overflow-hidden border relative group shadow-2xl ${
              isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
          >
            <img
              src="/src/assets/images/accessories_collection_1793202098031.jpg"
              alt="High quality smartphone accessories in Skardu showroom"
              className="w-full h-72 sm:h-80 object-cover group-hover:scale-102 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-slate-800 text-xs text-white">
              <span className="text-red-400 font-bold block mb-0.5 uppercase tracking-wider text-[11px]">
                High Durability & Extreme Cold Tested
              </span>
              <p className="text-slate-300">
                Charging cables and battery banks selected specifically to retain charge and prevent stiffness in Baltistan winters.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accessoriesList.map((item) => {
              const isAdded = addedId === item.id;
              const isOutOfStock = item.stockStatus === 'Out of Stock' || item.inStock === false;

              return (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border flex flex-col justify-between transition-all hover:border-red-500/50 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <div className="flex items-center gap-1.5 font-bold text-red-500 uppercase tracking-wider text-[10px]">
                        <img
                          src="/assets/aistudio/a2z_official_emblem.png"
                          alt="A to Z Logo"
                          className="w-3.5 h-3 object-contain"
                        />
                        <span>A to Z • {item.brand}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.stockStatus === 'In Stock'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : item.stockStatus === 'Limited Stock'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {item.stockStatus}
                      </span>
                    </div>

                    <h3 className={`font-bold text-sm mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {item.name}
                    </h3>

                    <ul className="space-y-1 mb-4">
                      {item.features.slice(0, 2).map((feat, idx) => (
                        <li key={idx} className="text-xs flex items-center gap-1.5 text-slate-400">
                          <Zap className="w-3 h-3 text-red-500 shrink-0" />
                          <span className="truncate">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                    <div className="flex items-baseline justify-between">
                      <div className={`text-base font-extrabold font-mono tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {formatPKR(item.price)}
                      </div>
                      <div className="text-[10px] text-slate-400">{item.warranty}</div>
                    </div>

                    {/* Order Now Button */}
                    <button
                      onClick={() => onOrderNow(item)}
                      disabled={isOutOfStock}
                      className={`w-full py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1 ${
                        !isOutOfStock
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-md shadow-red-600/30'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      <span>{isOutOfStock ? 'Out of Stock' : 'Order Now'}</span>
                    </button>

                    {/* Add to Cart & Ask on WhatsApp */}
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleAdd(item)}
                        disabled={isOutOfStock}
                        className={`py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border ${
                          isOutOfStock
                            ? 'bg-slate-800 border-slate-800 text-slate-500 cursor-not-allowed'
                            : isAdded
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                            : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5 text-red-500" />
                            <span>Cart</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleAskWhatsApp(item)}
                        className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                        title="Inquire on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
