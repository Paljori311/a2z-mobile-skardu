import React, { useState } from 'react';
import { Calculator, MessageCircle, CheckCircle2, Info, ArrowUpRight } from 'lucide-react';
import { formatPKR, openWhatsApp } from '../utils/format';
import { StoreInfo } from '../data/products';

interface InstallmentCalculatorProps {
  storeInfo: StoreInfo;
  isDark: boolean;
}

export const InstallmentCalculator: React.FC<InstallmentCalculatorProps> = ({ storeInfo, isDark }) => {
  const [phonePrice, setPhonePrice] = useState<number>(120000);
  const [downPercent, setDownPercent] = useState<number>(30);
  const [months, setMonths] = useState<number>(6);

  const downPayment = Math.round((phonePrice * downPercent) / 100);
  const remaining = phonePrice - downPayment;
  const markupRate = 0.02 * months;
  const totalPayable = remaining * (1 + markupRate);
  const monthlyInstallment = Math.ceil(totalPayable / months);

  const handleApplyWhatsApp = () => {
    const message =
      `*A2Z Mobile Skardu • Installment Plan Application*\n` +
      `*Attention:* Muhammad Ilyas (CEO)\n\n` +
      `• *Device Retail Value:* ${formatPKR(phonePrice)}\n` +
      `• *Down Payment:* ${formatPKR(downPayment)} (${downPercent}%)\n` +
      `• *Financed Principal:* ${formatPKR(remaining)}\n` +
      `• *Selected Tenure:* ${months} Months\n` +
      `• *Estimated Monthly Kisht:* ${formatPKR(monthlyInstallment)} / month\n\n` +
      `Assalam-o-Alaikum, I would like to apply for this installment (Kisht) plan at A2Z Mobile Skardu. Could you please share the required CNIC documentation, verification process, and approval timeline? Thank you.`;
    openWhatsApp(message, storeInfo.whatsappNumber);
  };

  const PRESETS = [
    { label: 'Budget Pick (PKR 45K)', value: 45000 },
    { label: 'Galaxy A-Series (PKR 95K)', value: 95000 },
    { label: 'Pro 5G (PKR 140K)', value: 140000 },
    { label: 'Flagship Ultra (PKR 320K)', value: 320000 },
  ];

  return (
    <section
      id="installments"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-900/40 text-white' : 'border-slate-200 bg-slate-100 text-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-2">
            Flexible Kisht Financing
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Smart Installment Calculator
          </h2>
          <p className={`text-sm sm:text-base mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Own your desired phone today with easy, transparent monthly payments for local residents and salaried employees in Skardu.
          </p>
        </div>

        {/* Main Calculator Card */}
        <div
          className={`max-w-5xl mx-auto rounded-3xl border p-6 sm:p-10 shadow-2xl transition-colors ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Input Controls Column */}
            <div className="lg:col-span-7 space-y-7">
              {/* Phone Price */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="priceRange" className="text-sm font-bold">
                    Phone Retail Price (PKR)
                  </label>
                  <span className="text-lg font-bold font-mono tabular-nums text-red-500">
                    {formatPKR(phonePrice)}
                  </span>
                </div>
                <input
                  id="priceRange"
                  type="range"
                  min="25000"
                  max="450000"
                  step="5000"
                  value={phonePrice}
                  onChange={(e) => setPhonePrice(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600"
                />

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setPhonePrice(preset.value)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                        phonePrice === preset.value
                          ? 'bg-red-600/10 border-red-500 text-red-500 font-bold'
                          : isDark
                          ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                          : 'bg-slate-100 border-slate-300 text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Down Payment % */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label htmlFor="downRange" className="text-sm font-bold">
                    Down Payment: <span className="text-red-500 font-bold">{downPercent}%</span>
                  </label>
                  <span className="text-sm font-mono tabular-nums font-semibold">
                    {formatPKR(downPayment)}
                  </span>
                </div>
                <input
                  id="downRange"
                  type="range"
                  min="20"
                  max="70"
                  step="5"
                  value={downPercent}
                  onChange={(e) => setDownPercent(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
                <div className="flex gap-2 mt-2">
                  {[20, 30, 40, 50].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => setDownPercent(pct)}
                      className={`text-xs px-3 py-1 rounded-lg transition-all border ${
                        downPercent === pct
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold border-transparent shadow-md shadow-red-600/30'
                          : isDark
                          ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                          : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-black'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Tenure Duration */}
              <div>
                <label className="block text-sm font-bold mb-2">
                  Payment Tenure
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 6, 9, 12].map((m) => (
                    <button
                      key={m}
                      onClick={() => setMonths(m)}
                      className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                        months === m
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 border-red-500 text-white shadow-lg shadow-red-600/25'
                          : isDark
                          ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                          : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {m} Months
                    </button>
                  ))}
                </div>
              </div>

              {/* Eligibility Checklist */}
              <div
                className={`p-4 rounded-2xl border space-y-2 text-xs ${
                  isDark ? 'bg-slate-950/70 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-red-500">
                  <Info className="w-3.5 h-3.5" />
                  <span>Simple Eligibility for Skardu District Residents</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Original CNIC + 1 Photocopy</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>1 Local Guarantor in Skardu</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Utility Bill or Salary Slip</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Approval within 24 to 48 hours</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Calculation Output Column */}
            <div
              className={`lg:col-span-5 flex flex-col justify-between p-6 sm:p-7 rounded-2xl border shadow-xl space-y-6 ${
                isDark
                  ? 'bg-gradient-to-br from-slate-950 to-slate-900 border-red-950/60'
                  : 'bg-gradient-to-br from-red-50/50 to-white border-red-200'
              }`}
            >
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-red-500">
                  Estimated Plan Summary
                </span>
                <div className="mt-4">
                  <div className="text-xs text-slate-400">Estimated Monthly Installment (Kisht)</div>
                  <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums tracking-tight mt-1 text-red-500">
                    {formatPKR(monthlyInstallment)}
                    <span className="text-sm font-normal text-slate-400"> / month</span>
                  </div>
                </div>
              </div>

              {/* Itemized Numbers */}
              <div className="space-y-3 pt-4 border-t border-slate-700/50 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected Retail Value:</span>
                  <span className="font-mono font-bold tabular-nums">{formatPKR(phonePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Down Payment ({downPercent}%):</span>
                  <span className="text-emerald-500 font-mono font-bold tabular-nums">-{formatPKR(downPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Financed Balance:</span>
                  <span className="font-mono font-bold tabular-nums">{formatPKR(remaining)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tenure Duration:</span>
                  <span className="font-bold">{months} Equal Months</span>
                </div>
              </div>

              {/* Call to action */}
              <div className="pt-2">
                <button
                  onClick={handleApplyWhatsApp}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-xl shadow-red-600/25 transition-all group"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Apply on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
                <p className="text-[10px] text-center text-slate-400 mt-2">
                  Final approval processed directly by {storeInfo.ceo} at Shop 57, 58, Ali Plaza.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
