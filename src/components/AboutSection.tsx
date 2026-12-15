import React, { useState } from 'react';
import {
  MapPin, Phone, Mail, Facebook, Clock, ShieldCheck, Navigation,
  ExternalLink, UserCheck, Send, MessageCircle, Award
} from 'lucide-react';
import { StoreInfo } from '../data/products';
import { openWhatsApp } from '../utils/format';

interface AboutSectionProps {
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ storeInfo, isDark }) => {
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryMsg, setInquiryMsg] = useState('');
  const [cardImage, setCardImage] = useState<string>('/assets/aistudio/image_270bd3ca.png');

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const text =
      `*A2Z Mobile Skardu • Customer Showroom Inquiry*\n` +
      `*Attention:* Muhammad Ilyas (CEO)\n\n` +
      `• *Customer Name:* ${inquiryName.trim()}\n` +
      `• *Phone Number:* ${inquiryPhone.trim()}\n` +
      `• *Message:* ${inquiryMsg.trim()}\n\n` +
      `Assalam-o-Alaikum, I am inquiring about product availability and showroom services at A2Z Mobile Skardu. Could you please share further details? Thank you.`;
    openWhatsApp(text, storeInfo.whatsappNumber);
  };

  return (
    <section
      id="about"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-2">
            Leadership & Verified Showroom Hub
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            About A2Z Mobile Skardu
          </h2>
          <p className={`text-sm sm:text-base mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Skardu's premier technology showroom for brand-new official smartphones, certified pre-owned flagships, professional micro-repair lab, and transparent installment plans.
          </p>
        </div>

        {/* CEO Profile & Business Card */}
        <div
          className={`mb-16 rounded-3xl border p-6 sm:p-10 shadow-2xl relative overflow-hidden transition-colors ${
            isDark
              ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border-red-900/40'
              : 'bg-gradient-to-br from-slate-50 to-white border-slate-200'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Business Card Display */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-red-500">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  <span>Verified Business Card</span>
                </div>
                <div className="flex items-center gap-1 normal-case font-normal text-[11px]">
                  <button
                    onClick={() => setCardImage('/assets/aistudio/image_270bd3ca.png')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      cardImage === '/assets/aistudio/image_270bd3ca.png'
                        ? 'bg-red-600 text-white'
                        : isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Card
                  </button>
                  <button
                    onClick={() => setCardImage('/assets/aistudio/image_015d1b5a.png')}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      cardImage === '/assets/aistudio/image_015d1b5a.png'
                        ? 'bg-red-600 text-white'
                        : isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Photo
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl bg-slate-950 group relative">
                <img
                  src={cardImage}
                  alt="Muhammad Ilyas CEO - Official A2Z Mobile Business Card"
                  className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-300 max-h-80 mx-auto"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div
                className={`p-3 rounded-xl border text-[11px] text-center flex items-center justify-center gap-2 ${
                  isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Shop 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk</span>
              </div>
            </div>

            {/* CEO Profile Information */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/10 border border-red-500/30 text-red-500 text-xs font-bold uppercase tracking-wider mb-2">
                  <Award className="w-3.5 h-3.5" />
                  <span>Founder & Chief Executive Officer</span>
                </div>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  {storeInfo.ceo}
                </h3>
                <p className={`text-sm mt-2 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  "At A2Z Mobile Skardu, our mission is to ensure every resident in Baltistan receives 100% authentic, PTA-approved smartphones, reliable checking warranties, genuine accessories, and respectful customer service without inflated metropolitan markups."
                </p>
              </div>

              {/* Direct Contact Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Primary WhatsApp */}
                <a
                  href={`https://wa.me/${storeInfo.whatsappNumber}?text=Assalam-o-Alaikum%20Muhammad%20Ilyas%20bhai,%20I%20am%20inquiring%20about%20smartphone%20models%20at%20A2Z%20Mobile.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-3.5 rounded-xl border transition-colors flex items-center gap-3 group ${
                    isDark ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/50' : 'bg-white border-slate-200 hover:border-emerald-500 shadow-sm'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-emerald-600/10 text-emerald-500 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px]">Primary WhatsApp / Scom</div>
                    <div className="font-mono font-bold group-hover:text-emerald-500 transition-colors">
                      {storeInfo.displayPhone}
                    </div>
                  </div>
                </a>

                {/* Secondary Telenor Mobile */}
                <a
                  href={`tel:${storeInfo.secondaryPhone.replace(/\s+/g, '')}`}
                  className={`p-3.5 rounded-xl border transition-colors flex items-center gap-3 group ${
                    isDark ? 'bg-slate-950 border-slate-800 hover:border-blue-500/50' : 'bg-white border-slate-200 hover:border-blue-500 shadow-sm'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-blue-600/10 text-blue-500 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px]">Telenor Contact Line</div>
                    <div className="font-mono font-bold group-hover:text-blue-500 transition-colors">
                      {storeInfo.secondaryPhone}
                    </div>
                  </div>
                </a>

                {/* Skardu Telephone */}
                <a
                  href={`tel:${storeInfo.landline.replace(/\s+/g, '')}`}
                  className={`p-3.5 rounded-xl border transition-colors flex items-center gap-3 group ${
                    isDark ? 'bg-slate-950 border-slate-800 hover:border-amber-500/50' : 'bg-white border-slate-200 hover:border-amber-500 shadow-sm'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-amber-600/10 text-amber-500 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-[10px]">Skardu Landline</div>
                    <div className="font-mono font-bold group-hover:text-amber-500 transition-colors">
                      {storeInfo.landline}
                    </div>
                  </div>
                </a>

                {/* Official Email */}
                <a
                  href={`mailto:${storeInfo.email}`}
                  className={`p-3.5 rounded-xl border transition-colors flex items-center gap-3 group truncate ${
                    isDark ? 'bg-slate-950 border-slate-800 hover:border-red-500/50' : 'bg-white border-slate-200 hover:border-red-500 shadow-sm'
                  }`}
                >
                  <div className="w-9 h-9 rounded-lg bg-red-600/10 text-red-500 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-slate-400 text-[10px]">Official Email</div>
                    <div className="font-bold group-hover:text-red-500 transition-colors truncate">
                      {storeInfo.email}
                    </div>
                  </div>
                </a>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${storeInfo.whatsappNumber}?text=Assalam-o-Alaikum%20Muhammad%20Ilyas%20bhai,%20I%20am%20inquiring%20about%20A2Z%20Mobile%20Skardu.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp ({storeInfo.displayPhone})</span>
                </a>

                <a
                  href={storeInfo.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-colors ${
                    isDark ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Facebook className="w-4 h-4 text-blue-500" />
                  <span>Facebook: {storeInfo.facebookHandle}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Large Interactive Google Map Section */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-1">
                Central Skardu Showroom
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold">
                Visit Us at Ali Plaza, Hussaini Chowk
              </h3>
              <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Shop No. 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk, Skardu, Gilgit-Baltistan.
              </p>
            </div>

            <a
              href={storeInfo.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/25 transition-all shrink-0"
            >
              <Navigation className="w-4 h-4" />
              <span>Open in Google Maps App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Large Map Container */}
          <div
            className={`rounded-3xl overflow-hidden border shadow-2xl relative ${
              isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="relative w-full h-80 sm:h-[450px]">
              <iframe
                title="A2Z Mobile Skardu Location on Google Map"
                src="https://maps.google.com/maps?q=Hussaini%20Chowk,%20Skardu,%20Gilgit-Baltistan&t=&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className={`w-full h-full filter ${isDark ? 'invert-[88%] hue-rotate-[180deg] contrast-[95%]' : ''}`}
              />

              {/* Pin Overlay Card on Top of Map */}
              <div className="absolute top-4 left-4 right-4 sm:right-auto sm:max-w-md p-4 rounded-2xl bg-slate-950/95 backdrop-blur-md border border-red-900/50 shadow-2xl text-xs space-y-2 text-white">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <div className="w-3 h-3 rounded-full bg-red-600 animate-ping" />
                  <span>A2Z Mobile • Ali Plaza 2nd Floor</span>
                </div>
                <p className="text-slate-300">
                  Shop No. 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk, Skardu.
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                  <span>{storeInfo.hours}</span>
                  <a
                    href={storeInfo.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-400 hover:text-red-300 font-bold"
                  >
                    Get Directions →
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Info Bar below map */}
            <div className={`p-5 sm:p-6 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs ${isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Central Landmark</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    Hussaini Chowk commercial center, accessible via 2nd floor staircase.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Showroom Hours</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    {storeInfo.hours}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Delivery Coverage</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    {storeInfo.deliveryCoverage}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Direct Message to Muhammad Ilyas */}
          <div
            className={`mt-10 p-6 sm:p-8 rounded-3xl border shadow-xl ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <h4 className="text-lg font-bold mb-1">
              Direct Inquiry to Muhammad Ilyas (CEO)
            </h4>
            <p className={`text-xs mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Have questions about device stock availability, trade-ins, or installment terms? Message Muhammad Ilyas directly.
            </p>

            <form onSubmit={handleSendInquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ali Raza"
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="0355-1234567"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Your Message / Phone Model of Interest *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Assalam-o-Alaikum, I want to check availability and current price for Samsung Galaxy S24 Ultra and ask if installments are available..."
                  value={inquiryMsg}
                  onChange={(e) => setInquiryMsg(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 resize-none ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-red-600/30 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Send WhatsApp to Muhammad Ilyas →</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
