import { STORE_INFO, StoreInfo } from '../data/products';

export function formatPKR(amount: number): string {
  return 'PKR ' + Math.round(amount).toLocaleString('en-PK');
}

export function getActiveWhatsAppNumber(customNumber?: string): string {
  if (customNumber && customNumber.trim()) {
    return customNumber.replace(/[^0-9]/g, '');
  }
  try {
    const saved = localStorage.getItem('a2z_store_info_v2');
    if (saved) {
      const parsed: StoreInfo = JSON.parse(saved);
      if (parsed.whatsappNumber) {
        return parsed.whatsappNumber.replace(/[^0-9]/g, '');
      }
    }
  } catch (e) {
    // ignore
  }
  return STORE_INFO.whatsappNumber;
}

export function createWhatsAppUrl(message: string, customPhone?: string): string {
  const number = getActiveWhatsAppNumber(customPhone);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function openWhatsApp(message: string, customPhone?: string): void {
  window.open(createWhatsAppUrl(message, customPhone), '_blank', 'noopener,noreferrer');
}
