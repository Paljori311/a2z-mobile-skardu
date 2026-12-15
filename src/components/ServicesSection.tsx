import React, { useState } from 'react';
import { Wrench, BatteryCharging, Smartphone, Droplets, Zap, Shield, CheckCircle2, MessageCircle } from 'lucide-react';
import { openWhatsApp } from '../utils/format';
import { StoreInfo } from '../data/products';

interface ServiceItem {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  turnaround: string;
  description: string;
  warranty: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'screen',
    title: 'Screen & OLED Replacement',
    icon: Smartphone,
    turnaround: '45 - 90 mins',
    description: 'High-refresh AMOLED and original glass assemblies with true-tone calibration and zero ghost touch.',
    warranty: 'Tested on spot + 30-day warranty'
  },
  {
    id: 'battery',
    title: 'Battery Health Restoration',
    icon: BatteryCharging,
    turnaround: '30 - 45 mins',
    description: 'Fresh Grade-A battery cells with original capacity, IC protection against bulging, and full health calibration.',
    warranty: '90-day replacement warranty'
  },
  {
    id: 'charging',
    title: 'Charging Port & Mic Repair',
    icon: Zap,
    turnaround: '30 mins',
    description: 'Fix slow charging, loose Type-C/Lightning connectors, microphone voice cutout, and speaker buzzing.',
    warranty: '30-day warranty'
  },
  {
    id: 'water',
    title: 'Water Damage Ultrasound Care',
    icon: Droplets,
    turnaround: 'Same day',
    description: 'Ultrasonic chemical board cleaning, short-circuit diagnosis, and corrosion removal using thermal imaging.',
    warranty: 'Component diagnostic report'
  },
  {
    id: 'motherboard',
    title: 'Chip-Level Board Repair',
    icon: Wrench,
    turnaround: '1 - 2 days',
    description: 'Advanced micro-soldering, Power IC replacement, Baseband/No-Service network fixes, and dead phone recovery.',
    warranty: 'Hardware repair guarantee'
  },
  {
    id: 'security',
    title: 'Software & Data Transfer',
    icon: Shield,
    turnaround: '20 - 40 mins',
    description: 'Seamless phone-to-phone data transfer (photos, contacts, WhatsApp), official firmware flashing, and FRP help.',
    warranty: '100% Data privacy guaranteed'
  }
];

interface ServicesSectionProps {
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ storeInfo, isDark }) => {
  const [deviceModel, setDeviceModel] = useState('');
  const [selectedService, setSelectedService] = useState('Screen & OLED Replacement');

  const handleBookRepair = (e: React.FormEvent) => {
    e.preventDefault();
    const model = deviceModel.trim() || 'My Smartphone';
    const msg =
      `*A2Z Mobile Skardu • Repair Booking*\n` +
      `*Attention:* Muhammad Ilyas (CEO)\n\n` +
      `• *Device:* ${model}\n` +
      `• *Service Required:* ${selectedService}\n` +
      `• *Location:* Ali Plaza, 2nd Floor, Skardu\n\n` +
      `Assalam-o-Alaikum, I would like to inquire about repair diagnosis and genuine parts availability for my device at A2Z Mobile Skardu. Could you please share the estimated cost and workbench timeline? Thank you.`;
    openWhatsApp(msg, storeInfo.whatsappNumber);
  };

  return (
    <section
      id="services"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-1">
              Component-Level Repair Lab
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Professional Mobile Services
            </h2>
            <p className={`text-sm mt-1 max-w-xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Skardu's premier electronic workbench with optical microscopes, specialized micro-soldering tools, and genuine spare parts.
            </p>
          </div>
          <div
            className={`flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl border ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Walk-in repairs handled on 2nd Floor, Ali Plaza</span>
          </div>
        </div>

        {/* Visual Lab Showcase + Quick Booking Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-center">
          {/* Image Showcase */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-800 relative group shadow-2xl">
            <img
              src="/src/assets/images/repair_service_bench_1793202098762.jpg"
              alt="A2Z Mobile technician precision repair workbench in Skardu"
              className="w-full h-80 sm:h-96 object-cover group-hover:scale-102 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-slate-900/95 backdrop-blur-md border border-slate-800 text-xs text-white">
              <span className="text-red-400 font-bold uppercase tracking-wider block mb-0.5">
                Precision Hardware Workbench
              </span>
              <p className="text-slate-300">
                Specialized micro-tweezers, thermal diagnostic camera & temperature-controlled hot air stations to safeguard delicate motherboards.
              </p>
            </div>
          </div>

          {/* Quick Repair Form */}
          <div
            className={`lg:col-span-5 p-6 sm:p-8 rounded-3xl border shadow-xl ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}
          >
            <h3 className="text-lg font-bold mb-1">Get Instant Repair Estimate</h3>
            <p className={`text-xs mb-5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Select your phone model and fault for a direct quote on WhatsApp.
            </p>

            <form onSubmit={handleBookRepair} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Phone Model & Brand</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Samsung A54, iPhone 13, Redmi Note 12"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Fault Type</label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-red-500 cursor-pointer ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-white border-slate-300 text-slate-900'
                  }`}
                >
                  <option>Screen & OLED Replacement</option>
                  <option>Battery Health / Fast Drain</option>
                  <option>Charging Port Not Working</option>
                  <option>Water Damage / Phone Not Turning On</option>
                  <option>Broken Back Glass / Camera Lens</option>
                  <option>Speaker / Mic Issue</option>
                  <option>Software / FRP / Network Unlocking</option>
                </select>
              </div>

              <div
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  isDark ? 'bg-slate-950/60 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <div className="font-bold text-red-500">Showroom Workbench Policy:</div>
                <div>• Free preliminary inspection & diagnosis in Ali Plaza</div>
                <div>• 100% genuine replacement parts with check guarantee</div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-red-600/25 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Get Repair Quote on WhatsApp</span>
              </button>
            </form>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((srv) => {
            const Icon = srv.icon;
            return (
              <div
                key={srv.id}
                className={`p-6 rounded-2xl border transition-all hover:border-red-500/50 group ${
                  isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200 shadow-sm'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-bold text-base">{srv.title}</h3>
                  <span className="text-[11px] font-mono text-red-500 font-bold whitespace-nowrap">
                    {srv.turnaround}
                  </span>
                </div>
                <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {srv.description}
                </p>
                <div className={`pt-3 border-t flex items-center justify-between text-[11px] ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <span>{srv.warranty}</span>
                  <button
                    onClick={() => {
                      setSelectedService(srv.title);
                      openWhatsApp(`Assalam-o-Alaikum, I am inquiring about ${srv.title} repair service at A2Z Mobile Skardu. Thank you.`, storeInfo.whatsappNumber);
                    }}
                    className="text-red-500 hover:underline font-bold"
                  >
                    Inquire →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
