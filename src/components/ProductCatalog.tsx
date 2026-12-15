import React, { useState, useMemo } from 'react';
import { Search, ShoppingBag, Eye, MessageCircle, SlidersHorizontal, Check, Zap, AlertTriangle, Sparkles } from 'lucide-react';
import { Product, StoreInfo } from '../data/products';
import { formatPKR, openWhatsApp } from '../utils/format';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  storeInfo: StoreInfo;
  isDark: boolean;
}

const BRANDS = ['All', 'Samsung', 'Apple', 'Xiaomi', 'Vivo', 'Realme', 'Infinix', 'Tecno'] as const;

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  onAddToCart,
  onSelectProduct,
  onOrderNow,
  storeInfo,
  isDark
}) => {
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [selectedStock, setSelectedStock] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [addedId, setAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // Show only smartphones in this section
        if (product.category !== 'smartphones') return false;

        const matchesBrand = selectedBrand === 'All' || product.brand.toLowerCase() === selectedBrand.toLowerCase();

        const matchesCondition =
          selectedCondition === 'All' ||
          (selectedCondition === 'Brand New' && product.condition === 'Brand New') ||
          (selectedCondition === 'Certified Used' && product.condition === 'Certified Used');

        const matchesStock =
          selectedStock === 'All' ||
          (selectedStock === 'In Stock' && product.stockStatus === 'In Stock') ||
          (selectedStock === 'Limited Stock' && product.stockStatus === 'Limited Stock') ||
          (selectedStock === 'Out of Stock' && product.stockStatus === 'Out of Stock');

        const query = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !query ||
          product.name.toLowerCase().includes(query) ||
          product.brand.toLowerCase().includes(query) ||
          (product.storage && product.storage.toLowerCase().includes(query)) ||
          (product.ram && product.ram.toLowerCase().includes(query));

        return matchesBrand && matchesCondition && matchesStock && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return 0;
      });
  }, [products, selectedBrand, selectedCondition, selectedStock, searchQuery, sortBy]);

  const handleAddToCart = (product: Product) => {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  const handleAskWhatsApp = (product: Product) => {
    const text = `Assalam-o-Alaikum Muhammad Ilyas bhai, I am inquiring about *${product.name}* (${product.condition}, ${formatPKR(product.price)}, Stock: ${product.stockStatus}) at A2Z Mobile Skardu. Could you please confirm if this device is available right now at your Ali Plaza showroom? Thank you.`;
    openWhatsApp(text, storeInfo.whatsappNumber);
  };

  return (
    <section
      id="smartphones"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-950/80 text-white' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-red-500" />
              <span>Live Showroom & Wholesaler Stock</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Explore Available Smartphones
            </h2>
            <p className={`text-sm mt-1 max-w-xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Every device is inspected, tested, and certified PTA-approved with official warranty by Muhammad Ilyas at Ali Plaza.
            </p>
          </div>
          <div
            className={`text-xs px-3.5 py-2 rounded-xl shrink-0 flex items-center gap-2 border ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Showroom: Shop 57, 58, 2nd Floor, Ali Plaza</span>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="space-y-4 mb-8">
          {/* Brand Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {BRANDS.map((brand) => (
              <button
                key={brand}
                onClick={() => setSelectedBrand(brand)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 ${
                  selectedBrand === brand
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/30'
                    : isDark
                    ? 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    : 'bg-slate-100 border border-slate-300 text-slate-600 hover:text-black hover:border-slate-400'
                }`}
              >
                {brand === 'All' ? 'All Brands' : brand}
              </button>
            ))}
          </div>

          {/* Search, Condition, Stock & Sort Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search phone model, specs (e.g. S24, 256GB, Redmi, iPhone)..."
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 transition-colors ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-white placeholder:text-slate-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-red-500"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Condition Filter */}
            <div className="sm:col-span-2">
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                  isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="All">All Conditions</option>
                <option value="Brand New">Brand New Sealed</option>
                <option value="Certified Used">Certified Used</option>
              </select>
            </div>

            {/* Stock Status Filter */}
            <div className="sm:col-span-2">
              <select
                value={selectedStock}
                onChange={(e) => setSelectedStock(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                  isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="All">All Stock Status</option>
                <option value="In Stock">In Stock Only</option>
                <option value="Limited Stock">Limited Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            {/* Sort Filter */}
            <div className="sm:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className={`w-full px-3 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                  isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="featured">Sort: Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const isAdded = addedId === product.id;
              const isOutOfStock = product.stockStatus === 'Out of Stock' || product.inStock === false;
              const isLimited = product.stockStatus === 'Limited Stock';

              return (
                <article
                  key={product.id}
                  className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 group hover:shadow-xl ${
                    isDark
                      ? 'bg-slate-900/90 border-slate-800 hover:border-red-900/60 hover:shadow-black/60'
                      : 'bg-white border-slate-200 hover:border-red-300 hover:shadow-slate-200'
                  }`}
                >
                  <div>
                    {/* Visual Media Showcase with Real Smartphone Photo */}
                    <div className="relative h-52 bg-slate-950 overflow-hidden flex items-center justify-center p-2">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.imageAlt || product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-tr from-slate-900 to-slate-800 flex items-center justify-center">
                          <span className="text-sm font-bold text-slate-400 font-mono">{product.brand}</span>
                        </div>
                      )}

                      {/* Top Floating Badge Bar with "A to Z" Branding */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                        {/* A to Z Official Store Emblem Badge */}
                        <div className="px-2 py-0.5 rounded-lg bg-slate-950/90 backdrop-blur-md border border-red-900/40 text-[10px] font-bold text-white flex items-center gap-1.5 shadow-md">
                          <img
                            src="/assets/aistudio/a2z_official_emblem.png"
                            alt="A to Z Logo Emblem"
                            className="w-3.5 h-3 object-contain"
                          />
                          <span>A to Z Mobile</span>
                        </div>

                        {/* Condition Badge */}
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider backdrop-blur-md shadow-md ${
                            product.condition === 'Brand New'
                              ? 'bg-red-600/90 text-white'
                              : 'bg-amber-500/90 text-slate-950'
                          }`}
                        >
                          {product.condition}
                        </span>
                      </div>

                      {/* Stock Status Badge at Bottom of Image */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                        <div>
                          {isOutOfStock ? (
                            <span className="px-2 py-0.5 rounded-lg bg-rose-950/90 border border-rose-800/80 text-rose-300 text-[10px] font-bold flex items-center gap-1 shadow-md">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              Out of Stock
                            </span>
                          ) : isLimited ? (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-950/90 border border-amber-800/80 text-amber-300 text-[10px] font-bold flex items-center gap-1 shadow-md animate-pulse">
                              <AlertTriangle className="w-3 h-3 text-amber-400" />
                              Limited Stock ({product.stockQuantity || 2} Left)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-lg bg-emerald-950/90 border border-emerald-800/80 text-emerald-300 text-[10px] font-bold flex items-center gap-1 shadow-md">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              In Stock
                            </span>
                          )}
                        </div>

                        <span className="px-2 py-0.5 rounded-lg bg-slate-950/90 text-[10px] font-mono text-slate-300 border border-slate-800">
                          {product.ptaStatus}
                        </span>
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="p-4 space-y-3">
                      <div>
                        <div className="text-[11px] font-semibold text-red-500 uppercase tracking-wider">
                          {product.brand}
                        </div>
                        <h3 className={`font-bold text-base leading-snug group-hover:text-red-500 transition-colors ${
                          isDark ? 'text-white' : 'text-slate-900'
                        }`}>
                          {product.name}
                        </h3>
                        <p className={`text-xs mt-1 line-clamp-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {product.conditionRating || product.description || product.warranty}
                        </p>
                      </div>

                      {/* Specs Row */}
                      <div className={`grid grid-cols-2 gap-2 text-xs pt-2 border-t ${
                        isDark ? 'border-slate-800 text-slate-300' : 'border-slate-200 text-slate-700'
                      }`}>
                        {product.ram && (
                          <div className="truncate">
                            <span className="text-slate-400 text-[11px]">RAM: </span>
                            <span className="font-semibold">{product.ram}</span>
                          </div>
                        )}
                        {product.storage && (
                          <div className="truncate">
                            <span className="text-slate-400 text-[11px]">ROM: </span>
                            <span className="font-semibold">{product.storage}</span>
                          </div>
                        )}
                        {product.battery && (
                          <div className="truncate col-span-2">
                            <span className="text-slate-400 text-[11px]">Battery: </span>
                            <span className="font-semibold">{product.battery}</span>
                          </div>
                        )}
                      </div>

                      {/* Price Section */}
                      <div className="pt-1">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-xl font-extrabold font-mono tabular-nums ${
                            isDark ? 'text-white' : 'text-slate-900'
                          }`}>
                            {formatPKR(product.price)}
                          </span>
                          {product.originalPrice && (
                            <span className="text-xs text-slate-400 line-through font-mono tabular-nums">
                              {formatPKR(product.originalPrice)}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Installments from{' '}
                          <span className="text-red-500 font-bold tabular-nums">
                            {formatPKR(Math.ceil((product.price * 0.75) / 6))}/mo
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions Module: Exactly 3 Required Options (Add to Cart, Ask on WhatsApp, Order Now) */}
                  <div className={`p-4 pt-0 space-y-2 border-t mt-2 ${isDark ? 'border-slate-800/80' : 'border-slate-100'}`}>
                    {/* OPTION 1: PRIMARY ORDER NOW BUTTON */}
                    <button
                      onClick={() => onOrderNow(product)}
                      disabled={isOutOfStock}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md ${
                        !isOutOfStock
                          ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white shadow-red-600/25 active:scale-[0.99]'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 fill-current" />
                      <span>{isOutOfStock ? 'Out of Stock' : 'Order Now (COD / Online)'}</span>
                    </button>

                    {/* OPTION 2 & 3: ADD TO CART + ASK ON WHATSAPP + VIEW DETAILS */}
                    <div className="grid grid-cols-12 gap-2">
                      {/* ADD TO CART BUTTON */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={isOutOfStock}
                        className={`col-span-6 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-semibold transition-all border ${
                          isOutOfStock
                            ? 'bg-slate-800 border-slate-800 text-slate-500 cursor-not-allowed'
                            : isAdded
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                            : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
                        }`}
                        title="Add to shopping cart"
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-white" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5 text-red-500" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>

                      {/* ASK ON WHATSAPP BUTTON */}
                      <button
                        onClick={() => handleAskWhatsApp(product)}
                        className="col-span-4 flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
                        title="Ask Muhammad Ilyas on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span className="truncate">Ask WhatsApp</span>
                      </button>

                      {/* QUICK VIEW SPECS MODAL TRIGGER */}
                      <button
                        onClick={() => onSelectProduct(product)}
                        title="View device specifications"
                        className={`col-span-2 flex items-center justify-center py-2 rounded-xl border transition-colors ${
                          isDark
                            ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                            : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div
            className={`text-center py-16 rounded-2xl border ${
              isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50 border-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold">No smartphones found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
              We couldn't find any phone matching "{searchQuery}" with the selected brand or stock filters.
            </p>
            <button
              onClick={() => {
                setSelectedBrand('All');
                setSelectedCondition('All');
                setSelectedStock('All');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-xs font-semibold text-white shadow-md shadow-red-600/30"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
