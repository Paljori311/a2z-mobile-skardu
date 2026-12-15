import React from 'react';
import { StoreInfo } from '../data/products';
import { openWhatsApp } from '../utils/format';
import { Logo } from './Logo';
import { Phone, Mail, MapPin, Facebook, Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin?: () => void;
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin, storeInfo, isDark }) => {
  return (
    <footer
      className={`text-xs border-t transition-colors ${
        isDark ? 'bg-slate-950 text-slate-400 border-slate-800' : 'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Info with Official Logo */}
          <div className="md:col-span-2 space-y-4">
            <Logo variant={isDark ? 'light' : 'dark'} size="lg" />
            <p className="text-xs leading-relaxed max-w-sm">
              Skardu's premier destination for genuine new & certified pre-owned smartphones, official warranties, original accessories, and component-level repairs.
            </p>
            <div
              className={`p-3.5 rounded-2xl border text-[11px] space-y-1.5 max-w-sm ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-700 shadow-sm'
              }`}
            >
              <div className="font-bold flex items-center justify-between">
                <span>Management & Ownership:</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600/10 text-red-500 border border-red-500/20">
                  Verified Business
                </span>
              </div>
              <div>
                Founder & CEO: <span className="text-red-500 font-bold">{storeInfo.ceo}</span>
              </div>
              <div className="flex items-start gap-1.5 pt-0.5">
                <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                <span>{storeInfo.address}</span>
              </div>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="space-y-2">
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Explore Showroom
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#smartphones" className="hover:text-red-500 transition-colors flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">1.</span> Smartphones Catalog
                </a>
              </li>
              <li>
                <a href="#accessories" className="hover:text-red-500 transition-colors flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">2.</span> Original Accessories
                </a>
              </li>
              <li>
                <a href="#installments" className="hover:text-red-500 transition-colors flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">3.</span> Installment Calculator (Kisht)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-red-500 transition-colors flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">4.</span> Precision Repair Lab
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-red-500 transition-colors flex items-center gap-1.5">
                  <span className="text-red-500 font-bold">5.</span> About Showroom & CEO
                </a>
              </li>
              <li className="pt-2">
                <button
                  onClick={onOpenAdmin}
                  className="flex items-center gap-1.5 text-red-500 hover:text-red-600 text-[11px] font-bold transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Owner Admin Panel</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Direct */}
          <div className="space-y-2">
            <h4 className={`text-xs font-bold uppercase tracking-wider mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Direct Contact
            </h4>
            <div className="space-y-2">
              <a
                href={`https://wa.me/${storeInfo.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-red-500 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-500" />
                <span className="font-mono font-bold">{storeInfo.displayPhone}</span>
                <span className="text-[10px] text-slate-400">(Scom WhatsApp)</span>
              </a>

              <a
                href={`tel:${storeInfo.secondaryPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 hover:text-red-500 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-blue-500" />
                <span className="font-mono">{storeInfo.secondaryPhone}</span>
                <span className="text-[10px] text-slate-400">(Telenor)</span>
              </a>

              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-mono">Landline: {storeInfo.landline}</span>
              </div>

              <a
                href={`mailto:${storeInfo.email}`}
                className="flex items-center gap-2 hover:text-red-500 transition-colors truncate"
              >
                <Mail className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span className="truncate">{storeInfo.email}</span>
              </a>

              <div className="flex items-center gap-2">
                <Facebook className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <a href={storeInfo.facebook} target="_blank" rel="noopener noreferrer" className="hover:underline truncate">
                  {storeInfo.facebookHandle}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={`pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] ${isDark ? 'border-slate-800 text-slate-500' : 'border-slate-300 text-slate-500'}`}>
          <div>
            © 2026 A2Z Mobile Skardu • Founded & Managed by Muhammad Ilyas (CEO).
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <a
              href={storeInfo.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-red-500 transition-colors flex items-center gap-1"
            >
              <MapPin className="w-3 h-3 text-red-500" />
              <span>Google Maps Location</span>
            </a>
            <span>•</span>
            <button
              onClick={() =>
                openWhatsApp(
                  'Assalam-o-Alaikum, I am inquiring about product availability and showroom services at A2Z Mobile Skardu.',
                  storeInfo.whatsappNumber
                )
              }
              className="hover:text-red-500 transition-colors"
            >
              WhatsApp Inquiry
            </button>
            <span>•</span>
            <button
              onClick={onOpenAdmin}
              className="text-red-500 hover:text-red-600 font-bold"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
