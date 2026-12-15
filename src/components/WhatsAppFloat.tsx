import React from 'react';
import { MessageCircle } from 'lucide-react';
import { openWhatsApp } from '../utils/format';
import { StoreInfo } from '../data/products';

interface WhatsAppFloatProps {
  storeInfo: StoreInfo;
}

export const WhatsAppFloat: React.FC<WhatsAppFloatProps> = ({ storeInfo }) => {
  const handleClick = () => {
    openWhatsApp(
      'Assalam-o-Alaikum, I am inquiring about product availability and current smartphone pricing at A2Z Mobile Skardu. Could you please share currently available models? Thank you.',
      storeInfo.whatsappNumber
    );
  };

  return (
    <button
      onClick={handleClick}
      aria-label="Inquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm shadow-2xl shadow-emerald-950/60 hover:scale-105 active:scale-95 transition-all group border border-emerald-400/30"
    >
      <div className="relative">
        <MessageCircle className="w-5 h-5" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-300 animate-ping" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
      </div>
      <span className="font-semibold whitespace-nowrap">WhatsApp Inquiry</span>
    </button>
  );
};
