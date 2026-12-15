import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'Are all smartphones sold at A2Z Mobile PTA approved?',
    answer:
      'Yes, all brand-new devices sold at A2Z Mobile Skardu are official box-packed and approved by the Pakistan Telecommunication Authority (PTA). For certified pre-owned devices, each phone is verified via the official PTA DIRBS IMEI system before sale, ensuring seamless network connectivity across Jazz, Scom, Telenor, Zong, and Ufone throughout Gilgit-Baltistan and nationwide.'
  },
  {
    question: 'How does the installment plan (Kisht) work at A2Z Mobile Skardu?',
    answer:
      'Our installment program is tailored for local residents and government or private employees living in Skardu. Customers provide their original CNIC, one local guarantor reference from Skardu district, and a minimum 20% to 30% down payment. Payment tenures range from 3 to 12 months with quick physical verification at our Ali Plaza showroom within 24 to 48 hours.'
  },
  {
    question: 'Do you offer checking and official manufacturer warranties?',
    answer:
      'Brand-new phones come with a full 1-Year official manufacturer warranty honored by authorized service networks across Pakistan (Samsung / Airlink, Xiaomi / Smart Link, Vivo, Carlcare). Certified pre-owned phones include a 15 to 30-day in-shop hardware checking warranty from Muhammad Ilyas.'
  },
  {
    question: 'What payment options can I use when ordering on the website?',
    answer:
      'You can choose Cash on Delivery (COD) upon receipt anywhere in Skardu city, direct Easypaisa or JazzCash mobile transfer, debit/credit card payment, direct bank deposit, or self-pickup from our showroom at Shop 57, 58, 2nd Floor, Ali Plaza.'
  },
  {
    question: 'Do you provide delivery to other towns in Baltistan (Shigar, Khaplu)?',
    answer:
      'Yes! We provide same-day doorstep delivery within Skardu city (Hussaini Chowk, Link Road, Yadgar, New Bazaar, Airport Road). We also coordinate daily secure express transport van dispatches to Shigar, Khaplu (Ghanche), and Rondu.'
  }
];

interface FaqSectionProps {
  isDark: boolean;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ isDark }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section
      id="faq"
      className={`py-16 md:py-24 border-b transition-colors ${
        isDark ? 'border-slate-800 bg-slate-900/40 text-white' : 'border-slate-200 bg-slate-100 text-slate-900'
      }`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="text-xs font-bold uppercase tracking-wider text-red-500 mb-2 flex items-center justify-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className={`text-sm mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Clear facts on PTA compliance, installment requirements, warranties, and phone delivery in Skardu.
          </p>
        </div>

        {/* Accordion list */}
        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-colors ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base hover:text-red-500 transition-colors"
                  aria-expanded={isOpen}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-red-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    className={`px-5 pb-5 text-xs sm:text-sm leading-relaxed border-t pt-3 ${
                      isDark ? 'border-slate-800 text-slate-300' : 'border-slate-100 text-slate-600'
                    }`}
                  >
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
