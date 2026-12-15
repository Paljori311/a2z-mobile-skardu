import React from 'react';
import { ArrowRight, ShieldCheck, Cpu, RefreshCw, Calculator, MessageCircle } from 'lucide-react';
import { openWhatsApp } from '../utils/format';
import { StoreInfo } from '../data/products';
import heroShowcaseImage from '../assets/images/hero_smartphones_showcase_1793202097707.jpg';

interface HeroProps {
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const Hero: React.FC<HeroProps> = ({ storeInfo, isDark }) => {
  const handleInquireNow = () => {
    openWhatsApp(
      'Assalam-o-Alaikum, I am inquiring about available smartphone models and current showroom pricing at A2Z Mobile Skardu. Could you please share the showroom catalog? Thank you.',
      storeInfo.whatsappNumber
    );
  };

  return (
    <section
      id="home"
      className={`relative pt-8 pb-16 md:pt-14 md:pb-24 overflow-hidden border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-slate-50 text-slate-900'
      }`}
    >
      {/* Signature Crimson Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-red-600/10 blur-[130px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Context kicker text */}
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-500">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span>Official Retailer & Wholesale Hub</span>
              <span className="text-slate-500" aria-hidden="true">•</span>
              <span>Shop 57, 58, Ali Plaza, Skardu</span>
            </div>

            {/* Hero Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-balance">
              Find your next phone.{' '}
              <span className="bg-gradient-to-r from-red-500 via-rose-500 to-amber-500 bg-clip-text text-transparent">
                Love every moment.
              </span>
            </h1>

            {/* Refined Body Lead */}
            <p className={`text-base sm:text-lg max-w-2xl leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Skardu's premier smartphone showroom for certified box-packed smartphones, genuine pre-owned flagships, expert component-level repairs, and instant installment plans under the leadership of{' '}
              <strong className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {storeInfo.ceo} (CEO)
              </strong>.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#smartphones"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold text-sm shadow-xl shadow-red-600/30 transition-all group"
              >
                <span>Browse Phones</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </a>

              <a
                href="#installments"
                className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border font-semibold text-sm transition-all ${
                  isDark
                    ? 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                    : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800 shadow-sm'
                }`}
              >
                <Calculator className="w-4 h-4 text-red-500" />
                <span>Installment Plans</span>
              </a>

              <button
                onClick={handleInquireNow}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Inquiry</span>
              </button>
            </div>

            {/* Trust Markers from the Business Card */}
            <div className={`pt-4 border-t grid grid-cols-3 gap-4 text-xs ${isDark ? 'border-slate-800/80 text-slate-400' : 'border-slate-200 text-slate-600'}`}>
              <div>
                <span className={`block font-bold text-sm tabular-nums ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {storeInfo.displayPhone}
                </span>
                <span>Direct WhatsApp & Call</span>
              </div>
              <div>
                <span className={`block font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  Shop 57, 58
                </span>
                <span>2nd Floor, Ali Plaza</span>
              </div>
              <div>
                <span className={`block font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  100% PTA Approved
                </span>
                <span>Verified DIRBS IMEI</span>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Column */}
          <div className="lg:col-span-5 relative">
            <div
              className={`relative rounded-3xl overflow-hidden border shadow-2xl group transition-all ${
                isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
              }`}
            >
              <img
                src={heroShowcaseImage}
                alt="Flagship smartphones at A2Z Mobile Skardu"
                className="w-full h-[360px] sm:h-[420px] object-cover group-hover:scale-102 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              {/* Scrim overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

              {/* Contiguous badge inside media frame */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-slate-950/90 backdrop-blur-md border border-red-900/40 flex items-center justify-between text-white shadow-xl">
                <div>
                  <div className="text-xs text-red-400 font-bold uppercase tracking-wider">A2Z Mobile Showroom</div>
                  <div className="text-sm font-bold text-white">Galaxy S24 Ultra & iPhone 15 Pro</div>
                  <div className="text-xs text-slate-400 font-mono">Ali Plaza, Hussaini Chowk</div>
                </div>
                <a
                  href="#smartphones"
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-md shadow-red-600/30 transition-colors"
                >
                  View Catalog
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Column Feature Strip */}
        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t transition-colors ${isDark ? 'border-slate-800/80' : 'border-slate-200'}`}>
          <div
            className={`p-4 rounded-2xl border transition-colors ${
              isDark ? 'bg-slate-900/50 border-slate-800/80 hover:border-red-900/40' : 'bg-white border-slate-200 hover:border-red-300 shadow-sm'
            }`}
          >
            <ShieldCheck className="w-5 h-5 text-red-500 mb-2" />
            <h2 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Official Warranties</h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Airlink, Carlcare, and official manufacturer stamps.</p>
          </div>

          <div
            className={`p-4 rounded-2xl border transition-colors ${
              isDark ? 'bg-slate-900/50 border-slate-800/80 hover:border-red-900/40' : 'bg-white border-slate-200 hover:border-red-300 shadow-sm'
            }`}
          >
            <RefreshCw className="w-5 h-5 text-emerald-500 mb-2" />
            <h2 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Fair Exchange Deals</h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Upgrade your old phone at maximum market trade-in value.</p>
          </div>

          <div
            className={`p-4 rounded-2xl border transition-colors ${
              isDark ? 'bg-slate-900/50 border-slate-800/80 hover:border-red-900/40' : 'bg-white border-slate-200 hover:border-red-300 shadow-sm'
            }`}
          >
            <Cpu className="w-5 h-5 text-amber-500 mb-2" />
            <h2 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Expert Repair Lab</h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Component-level screen and battery renewal in Ali Plaza.</p>
          </div>

          <div
            className={`p-4 rounded-2xl border transition-colors ${
              isDark ? 'bg-slate-900/50 border-slate-800/80 hover:border-red-900/40' : 'bg-white border-slate-200 hover:border-red-300 shadow-sm'
            }`}
          >
            <Calculator className="w-5 h-5 text-rose-500 mb-2" />
            <h2 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Easy Kisht Financing</h2>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Flexible 3 to 12 months plans for Skardu residents.</p>
          </div>
        </div>
      </div>
    </section>
  );
};
