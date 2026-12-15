import React, { useState } from 'react';
import { ShoppingBag, MessageCircle, MapPin, Phone, Menu, X, Mail, Shield, Sun, Moon } from 'lucide-react';
import { StoreInfo, PromoBanner } from '../data/products';
import { openWhatsApp } from '../utils/format';
import { Logo } from './Logo';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  promo: PromoBanner;
  storeInfo: StoreInfo;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  onOpenCart,
  onOpenAdmin,
  promo,
  storeInfo,
  isDark,
  onToggleTheme
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleQuickContact = () => {
    openWhatsApp(
      'Assalam-o-Alaikum, I am inquiring about product availability, stock status, and current pricing at A2Z Mobile Skardu. Could you please share showroom catalog details? Thank you.',
      storeInfo.whatsappNumber
    );
  };

  return (
    <>
      {/* Promotional Announcement Banner (Controlled by Admin Panel) */}
      {promo.enabled && (
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white text-xs py-2 px-4 shadow-inner relative z-50 transition-colors">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 truncate">
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                {promo.badge || 'Special Offer'}
              </span>
              <span className="font-bold truncate">{promo.headline}:</span>
              <span className="hidden sm:inline text-white/90 truncate">{promo.discountText}</span>
            </div>
            <a
              href={promo.linkUrl || '#smartphones'}
              className="text-[11px] font-bold underline hover:text-white/80 whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <span>{promo.linkText || 'Check Deals →'}</span>
            </a>
          </div>
        </div>
      )}

      {/* Top Location & Verified CEO Strip */}
      <div
        className={`border-b text-xs py-2 px-4 sm:px-6 transition-colors ${
          isDark
            ? 'bg-slate-900/90 border-slate-800 text-slate-300'
            : 'bg-slate-100 border-slate-200 text-slate-700'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span className="truncate">
              Shop 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk, Skardu
            </span>
          </div>
          <div className={`hidden md:flex items-center gap-5 shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            <span className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>
              CEO: {storeInfo.ceo}
            </span>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Phone className="w-3 h-3 text-red-500" />
              <span className="font-mono">{storeInfo.displayPhone}</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5 truncate">
              <Mail className="w-3 h-3 text-red-500" />
              <span className="truncate">{storeInfo.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${
          isDark
            ? 'bg-slate-950/95 border-slate-800/80 text-white'
            : 'bg-white/95 border-slate-200 text-slate-900 shadow-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-6">
          {/* Brand Logo with Official Delta Ribbon Emblem */}
          <a href="#home" className="group">
            <Logo variant={isDark ? 'light' : 'dark'} size="md" />
          </a>

          {/* Navigation Links */}
          <nav
            className={`hidden lg:flex items-center gap-8 text-sm font-semibold transition-colors ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            <a href="#smartphones" className="hover:text-red-500 transition-colors whitespace-nowrap">
              Smartphones
            </a>
            <a href="#accessories" className="hover:text-red-500 transition-colors whitespace-nowrap">
              Accessories
            </a>
            <a href="#installments" className="hover:text-red-500 transition-colors whitespace-nowrap">
              Installments
            </a>
            <a href="#services" className="hover:text-red-500 transition-colors whitespace-nowrap">
              Repairs Lab
            </a>
            <a href="#about" className="hover:text-red-500 transition-colors whitespace-nowrap">
              About & CEO
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Theme Toggle Button (Dark / Light) */}
            <button
              onClick={onToggleTheme}
              className={`p-2.5 rounded-xl border transition-all flex items-center justify-center ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-amber-400 hover:text-amber-300 hover:bg-slate-800'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-200'
              }`}
              title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle Dark and Light theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Admin Portal Button */}
            <button
              onClick={onOpenAdmin}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-semibold ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white hover:border-red-500/50'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-slate-900 hover:border-red-500/50'
              }`}
              title="Open Password-Protected Admin Panel"
            >
              <Shield className="w-4 h-4 text-red-500" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className={`relative p-2.5 rounded-xl border transition-all flex items-center gap-2 text-sm font-medium ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-200 hover:text-white hover:border-red-500/50'
                  : 'bg-slate-100 border-slate-300 text-slate-800 hover:text-black hover:border-red-500/50'
              }`}
              aria-label="View shopping cart"
            >
              <ShoppingBag className="w-4 h-4 text-red-500" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center tabular-nums shadow-sm shadow-red-600/50">
                  {cartCount}
                </span>
              )}
            </button>

            {/* WhatsApp Quick Inquiry CTA */}
            <button
              onClick={handleQuickContact}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/25 transition-all whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Inquiry</span>
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2.5 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-black'
              }`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            className={`lg:hidden border-t px-4 py-4 space-y-3 transition-colors ${
              isDark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'
            }`}
          >
            <a
              href="#smartphones"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold hover:text-red-500"
            >
              Smartphones Catalog
            </a>
            <a
              href="#accessories"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold hover:text-red-500"
            >
              Accessories
            </a>
            <a
              href="#installments"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold hover:text-red-500"
            >
              Installment Plans (Kisht)
            </a>
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold hover:text-red-500"
            >
              Mobile Repair Services
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-semibold hover:text-red-500"
            >
              About A2Z Mobile & Map
            </a>

            <div className={`pt-3 border-t flex flex-col gap-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between py-1">
                <span className="text-xs font-semibold text-slate-400">Appearance Theme:</span>
                <button
                  onClick={onToggleTheme}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 ${
                    isDark ? 'bg-slate-900 border-slate-700 text-amber-400' : 'bg-slate-100 border-slate-300 text-slate-800'
                  }`}
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                </button>
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border font-semibold text-xs transition-colors ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-slate-900'
                }`}
              >
                <Shield className="w-4 h-4 text-red-500" />
                <span>Admin Panel Login</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleQuickContact();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white font-semibold text-xs shadow-lg shadow-red-600/30"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp ({storeInfo.displayPhone})</span>
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
