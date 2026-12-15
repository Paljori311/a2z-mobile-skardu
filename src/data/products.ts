export type StockStatus = 'In Stock' | 'Limited Stock' | 'Out of Stock';

export interface Product {
  id: string;
  name: string;
  brand: 'Samsung' | 'Apple' | 'Xiaomi' | 'Vivo' | 'Realme' | 'Infinix' | 'Tecno' | string;
  category: 'smartphones' | 'accessories';
  condition: 'Brand New' | 'Certified Used';
  conditionRating?: string; // e.g. "10/10 Sealed" or "9.9/10 Flawless"
  price: number;
  originalPrice?: number;
  description?: string;
  ram?: string;
  storage?: string;
  battery?: string;
  camera?: string;
  display?: string;
  features: string[];
  stockStatus: StockStatus;
  stockQuantity?: number; // e.g. 2 for limited stock
  inStock: boolean; // boolean convenience
  warranty: string;
  ptaStatus: 'PTA Approved' | 'Official Box Packed' | 'Non-PTA (Call for info)' | string;
  tag?: string;
  image?: string;
  imageAlt: string;
}

export interface PromoBanner {
  id?: string;
  enabled: boolean;
  headline: string;
  badge: string;
  discountText: string;
  linkText?: string;
  linkUrl?: string;
}

export interface CustomerOrder {
  id: string;
  databaseId?: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod:
    | 'Cash on Delivery (COD)'
    | 'Easypaisa'
    | 'JazzCash'
    | 'Self-Pickup from Shop 57-58, Ali Plaza'
    // Legacy labels retained for previously saved orders; checkout no longer offers these methods.
    | 'Debit / Credit Card'
    | 'Bank Transfer';
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  items?: Array<{
    productId: string;
    productName: string;
    productPrice: number;
    quantity: number;
    brand?: string;
    image?: string;
  }>;
  notes?: string;
  timestamp: string;
  status: 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';
}

export interface StoreInfo {
  name: string;
  tagline: string;
  ceo: string;
  address: string;
  whatsappNumber: string; // e.g. '923555119884'
  displayPhone: string; // e.g. '+92 355 5119884'
  secondaryPhone: string; // e.g. '+92 340 8103337'
  landline: string; // e.g. '05815 553391'
  email: string;
  facebook: string;
  facebookHandle: string;
  hours: string;
  googleMapsUrl: string;
  deliveryCoverage: string;
  // Payment Account Information
  easypaisaTitle: string;
  easypaisaNumber: string;
  jazzcashTitle: string;
  jazzcashNumber: string;
  bankName: string;
  bankAccountTitle: string;
  bankIban: string;
}

export const DEFAULT_PROMO: PromoBanner = {
  enabled: true,
  badge: 'Special Announcement',
  headline: 'Exclusive In-Store Offers at Ali Plaza',
  discountText: 'Free UV Tempered Glass + Heavy Duty Cover with every smartphone purchase this week!',
  linkText: 'Inquire via WhatsApp',
  linkUrl: '#smartphones'
};

export const STORE_INFO: StoreInfo = {
  name: 'A2Z Mobile Skardu',
  tagline: 'Your Trusted Smartphone & Service Partner in Baltistan',
  ceo: 'Muhammad Ilyas',
  address: 'Shop No. 57, 58, 2nd Floor, Ali Plaza, Hussaini Chowk, Skardu, Gilgit-Baltistan',
  whatsappNumber: '923555119884', // Muhammad Ilyas - Scom primary WhatsApp
  displayPhone: '+92 355 5119884',
  secondaryPhone: '+92 340 8103337',
  landline: '05815 553391',
  email: 'Muhammad.ilyas7007@gmail.com',
  facebook: 'https://facebook.com/A2z-mobile-skardu',
  facebookHandle: 'A2z-mobile-skardu',
  hours: 'Mon - Sat: 10:00 AM - 10:00 PM | Sun: 02:00 PM - 09:00 PM',
  googleMapsUrl: 'https://maps.app.goo.gl/GXWGRsBA16NnxUVo7',
  deliveryCoverage: 'Same-day delivery across Skardu city (Hussaini Chowk, Yadgar, Link Road, Airport Road, Katpana). Express shipping to Shigar, Khaplu, and Rondu.',
  // Payment Accounts for Muhammad Ilyas
  easypaisaTitle: 'Muhammad Ilyas',
  easypaisaNumber: '03555119884',
  jazzcashTitle: 'Muhammad Ilyas',
  jazzcashNumber: '03408103337',
  bankName: 'Habib Bank Limited (HBL) Skardu',
  bankAccountTitle: 'Muhammad Ilyas',
  bankIban: 'PK12HABB0005815553391001'
};

export const SMARTPHONES: Product[] = [
  {
    id: 'samsung-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    brand: 'Samsung',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Box Pack Sealed',
    price: 389999,
    originalPrice: 410000,
    description: 'Flagship AI powerhouse with titanium frame, integrated S-Pen, flat 2600-nit Dynamic AMOLED 2X, and 200MP quad camera with 100x Space Zoom.',
    ram: '12GB',
    storage: '256GB / 512GB',
    battery: '5000 mAh · 45W Fast Charge',
    camera: '200MP Quad Camera + 100x Space Zoom',
    display: '6.8" Dynamic AMOLED 2X 120Hz',
    features: ['Titanium Frame', 'S-Pen Built-in', 'Galaxy AI Suite', 'Gorilla Armor Glass'],
    stockStatus: 'In Stock',
    stockQuantity: 4,
    inStock: true,
    warranty: '1 Year Official Samsung Pakistan Warranty',
    ptaStatus: 'Official Box Packed',
    tag: 'Flagship Choice',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Samsung Galaxy S24 Ultra Titanium Gray'
  },
  {
    id: 'iphone-15-pro-used',
    name: 'Apple iPhone 15 Pro',
    brand: 'Apple',
    category: 'smartphones',
    condition: 'Certified Used',
    conditionRating: '9.9/10 Flawless · 98% Battery Health',
    price: 315000,
    originalPrice: 340000,
    description: 'Aerospace-grade titanium design, customizable Action Button, powerful A17 Pro chip for console gaming, and 48MP main camera with 3x optical telephoto.',
    ram: '8GB',
    storage: '128GB / 256GB',
    battery: '3274 mAh · USB-C 3.0',
    camera: '48MP Main + 12MP 3x Telephoto + Ultra Wide',
    display: '6.1" Super Retina XDR OLED 120Hz ProMotion',
    features: ['Aerospace Titanium', 'Action Button', 'A17 Pro Chip', 'Face ID & USB-C'],
    stockStatus: 'Limited Stock',
    stockQuantity: 2,
    inStock: true,
    warranty: '30-Day In-Store Hardware Replacement Warranty',
    ptaStatus: 'PTA Approved',
    tag: 'Certified Pre-Owned',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Apple iPhone 15 Pro Natural Titanium'
  },
  {
    id: 'samsung-a55-5g',
    name: 'Samsung Galaxy A55 5G',
    brand: 'Samsung',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 134999,
    originalPrice: 142000,
    description: 'Premium metal frame, Gorilla Glass Victus+, 50MP OIS triple camera system, IP67 water and dust resistance, and 4 guaranteed major Android OS updates.',
    ram: '8GB',
    storage: '256GB',
    battery: '5000 mAh · 25W Charging',
    camera: '50MP OIS Triple Camera + 32MP Selfie',
    display: '6.6" Super AMOLED 120Hz HDR10+',
    features: ['Metal Frame', 'IP67 Water Resistant', 'Knox Vault Security', '4 OS Updates'],
    stockStatus: 'In Stock',
    stockQuantity: 8,
    inStock: true,
    warranty: '1 Year Official Airlink / Samsung Warranty',
    ptaStatus: 'Official Box Packed',
    tag: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Samsung Galaxy A55 Awesome Navy'
  },
  {
    id: 'redmi-note-13-pro-plus',
    name: 'Xiaomi Redmi Note 13 Pro+',
    brand: 'Xiaomi',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 129999,
    originalPrice: 139000,
    description: 'Groundbreaking 200MP OIS camera with 4x lossless zoom, ultra-fast 120W HyperCharge (0-100% in 19 mins), IP68 certified waterproof rating, and 1.5K curved AMOLED.',
    ram: '12GB',
    storage: '512GB',
    battery: '5000 mAh · 120W HyperCharge in Box',
    camera: '200MP OIS Ultra-Clear + 8MP Wide',
    display: '6.67" 1.5K Curved AMOLED 120Hz',
    features: ['120W In-Box Charger', 'IP68 Certified Waterproof', 'Dimensity 7200-Ultra'],
    stockStatus: 'In Stock',
    stockQuantity: 5,
    inStock: true,
    warranty: '1 Year Official Xiaomi Pakistan Warranty',
    ptaStatus: 'Official Box Packed',
    tag: 'Value King',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Redmi Note 13 Pro Plus Midnight Black'
  },
  {
    id: 'vivo-v30-5g',
    name: 'Vivo V30 5G (Studio Aura Light)',
    brand: 'Vivo',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 124999,
    originalPrice: 130000,
    description: 'Equipped with Smart Color Temperature Aura Light for studio-grade night portraits, ultra-slim 7.45mm 3D curved body, 50MP autofocus selfie, and 80W FlashCharge.',
    ram: '12GB (+12GB Extended)',
    storage: '256GB',
    battery: '5000 mAh · 80W FlashCharge',
    camera: '50MP VCS True Color + 50MP AF Front',
    display: '6.78" 3D Curved AMOLED 120Hz 2800 nits',
    features: ['Smart Aura Ring Light', 'Ultra Slim 7.45mm', 'Snapdragon 7 Gen 3'],
    stockStatus: 'In Stock',
    stockQuantity: 6,
    inStock: true,
    warranty: '1 Year Official Vivo Pakistan Warranty',
    ptaStatus: 'Official Box Packed',
    tag: 'Portrait Pro',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Vivo V30 5G Peacock Green'
  },
  {
    id: 'realme-12-pro-plus',
    name: 'Realme 12 Pro+ 5G (Periscope Zoom)',
    brand: 'Realme',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 139999,
    originalPrice: 149000,
    description: 'Luxury watch dial design co-created with Ollivier Saveo, vegan leather back, 64MP Periscope 120x SuperZoom with Sony IMX890 OIS flagship sensor.',
    ram: '12GB',
    storage: '512GB',
    battery: '5000 mAh · 67W SUPERVOOC',
    camera: '64MP Periscope Zoom + 50MP Sony IMX890 OIS',
    display: '6.7" 120Hz Curved OLED',
    features: ['Luxury Watch Dial Design', 'Vegan Leather Back', 'Snapdragon 7s Gen 2'],
    stockStatus: 'In Stock',
    stockQuantity: 3,
    inStock: true,
    warranty: '1 Year Official Realme Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Realme 12 Pro Plus Submarine Blue'
  },
  {
    id: 'infinix-zero-30-5g',
    name: 'Infinix Zero 30 5G (4K 60FPS Vlog)',
    brand: 'Infinix',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 89999,
    originalPrice: 95000,
    description: 'Vlogging specialist with 50MP 4K 60FPS front camera, 108MP OIS rear sensor, 144Hz 3D curved AMOLED display, and Dimensity 8020 high-speed processor.',
    ram: '12GB (+9GB Extended)',
    storage: '256GB',
    battery: '5000 mAh · 68W Super Charge',
    camera: '108MP OIS Main + 50MP 4K Front Vlog',
    display: '6.78" 3D Curved AMOLED 144Hz',
    features: ['144Hz Ultra Smooth', '4K 60FPS Front Video', 'Dimensity 8020 5G'],
    stockStatus: 'In Stock',
    stockQuantity: 5,
    inStock: true,
    warranty: '1 Year Official Carlcare Pakistan Warranty',
    ptaStatus: 'Official Box Packed',
    tag: 'Vlogger Choice',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Infinix Zero 30 5G Golden Hour'
  },
  {
    id: 'tecno-camon-30-pro',
    name: 'Tecno Camon 30 Pro 5G',
    brand: 'Tecno',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 94999,
    originalPrice: 99999,
    description: 'Professional action imaging with 50MP Sony IMX890 sensor with OIS, 50MP eye-tracking selfie, 144Hz AMOLED screen, and Dolby Atmos dual speakers.',
    ram: '12GB',
    storage: '512GB',
    battery: '5000 mAh · 70W Ultra Charge',
    camera: '50MP Sony IMX890 OIS + 50MP Front',
    display: '6.78" AMOLED 144Hz',
    features: ['Action Cam Dual Flash', 'Dolby Atmos Stereo', 'Dimensity 8200 Ultimate'],
    stockStatus: 'In Stock',
    stockQuantity: 4,
    inStock: true,
    warranty: '1 Year Official Tecno Pakistan Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Tecno Camon 30 Pro Iceland Silver'
  },
  {
    id: 'samsung-s22-ultra-used',
    name: 'Samsung Galaxy S22 Ultra (Pre-Owned)',
    brand: 'Samsung',
    category: 'smartphones',
    condition: 'Certified Used',
    conditionRating: '9.6/10 Clean · Battery Health 94%',
    price: 168000,
    originalPrice: 185000,
    description: 'Certified pre-owned flagship with integrated S-Pen, 108MP camera with 100x Space Zoom, Snapdragon 8 Gen 1 processor, and tested motherboard.',
    ram: '12GB',
    storage: '256GB',
    battery: '5000 mAh · 45W Fast Charge',
    camera: '108MP 100x Zoom + Periscope Telephoto',
    display: '6.8" Dynamic AMOLED 2X 120Hz',
    features: ['Integrated S-Pen', 'Water Resistant IP68', 'Snapdragon 8 Gen 1'],
    stockStatus: 'Limited Stock',
    stockQuantity: 1,
    inStock: true,
    warranty: '15-Day In-Store Hardware Checking Warranty',
    ptaStatus: 'PTA Approved',
    tag: 'Hot Deal',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Samsung Galaxy S22 Ultra Burgundy'
  },
  {
    id: 'xiaomi-redmi-note-12-used',
    name: 'Redmi Note 12 (Certified Pre-Owned)',
    brand: 'Xiaomi',
    category: 'smartphones',
    condition: 'Certified Used',
    conditionRating: '9.8/10 Mint Condition',
    price: 36500,
    originalPrice: 42000,
    description: 'Clean pre-owned device tested by Muhammad Ilyas. Features smooth 120Hz AMOLED display, 50MP AI triple camera, and reliable 5000mAh battery.',
    ram: '6GB',
    storage: '128GB',
    battery: '5000 mAh · 33W Fast Charger',
    camera: '50MP Triple Camera + 13MP Front',
    display: '6.67" AMOLED 120Hz',
    features: ['Snapdragon 685', 'Headphone Jack', 'Side Fingerprint'],
    stockStatus: 'In Stock',
    stockQuantity: 3,
    inStock: true,
    warranty: '7-Day Checking Warranty',
    ptaStatus: 'PTA Approved',
    tag: 'Budget Pick',
    image: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Redmi Note 12 Ice Blue'
  },
  {
    id: 'vivo-y27s-new',
    name: 'Vivo Y27s 4G',
    brand: 'Vivo',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Box Pack Sealed',
    price: 49999,
    originalPrice: 53000,
    description: 'Durable daily driver with IP54 water & dust resistance, 44W FlashCharge (0-30% in 15 mins), Snapdragon 680 efficiency, and 50MP dual AI camera.',
    ram: '8GB (+8GB Extended)',
    storage: '128GB',
    battery: '5000 mAh · 44W FlashCharge',
    camera: '50MP Dual AI Camera',
    display: '6.64" FHD+ Sunlight Display 90Hz',
    features: ['IP54 Water Resistance', 'Snapdragon 680', 'Matte Crystal Finish'],
    stockStatus: 'In Stock',
    stockQuantity: 6,
    inStock: true,
    warranty: '1 Year Official Vivo Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1589492477829-5e65395b66cc?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Vivo Y27s Burgundy Black'
  },
  {
    id: 'infinix-hot-40-pro',
    name: 'Infinix Hot 40 Pro',
    brand: 'Infinix',
    category: 'smartphones',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 43999,
    originalPrice: 47000,
    description: 'Budget gaming powerhouse with Helio G99 chip, 108MP camera, 120Hz FHD+ punch-hole screen, Magic Ring dynamic notifications, and stereo speakers.',
    ram: '8GB',
    storage: '256GB',
    battery: '5000 mAh · 33W FastCharge',
    camera: '108MP Portrait Camera',
    display: '6.78" FHD+ 120Hz Punch-Hole',
    features: ['Magic Ring Notification', 'Helio G99 Gaming Chip', 'Dual Speakers'],
    stockStatus: 'In Stock',
    stockQuantity: 4,
    inStock: true,
    warranty: '1 Year Official Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Infinix Hot 40 Pro Starlit Black'
  }
];

export const ACCESSORIES: Product[] = [
  {
    id: 'anker-nano-30w',
    name: 'Anker Nano 30W GaN Fast Charger (Type-C)',
    brand: 'Samsung',
    category: 'accessories',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 4800,
    originalPrice: 5500,
    description: 'Compact GaN III technology charger for rapid high-speed charging of Galaxy S24, iPhone 15/16, and tablets with active heat safety control.',
    features: ['GaN III Technology', 'PD 3.0 & PPS Support', 'Over-heat Protection'],
    stockStatus: 'In Stock',
    stockQuantity: 12,
    inStock: true,
    warranty: '6 Months Replacement Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Anker 30W Fast Charger'
  },
  {
    id: 'samsung-original-45w',
    name: 'Original Samsung 45W Super Fast Charger 2.0',
    brand: 'Samsung',
    category: 'accessories',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 6500,
    originalPrice: 7500,
    description: 'Original Samsung Super Fast Charger with 5A E-marked braided Type-C cable. Fully powers Samsung S24 Ultra, S23 Ultra, and A55 at peak speed.',
    features: ['Includes 5A E-Marked Type-C Cable', 'Charges S24 Ultra rapidly', '100% Genuine Pin'],
    stockStatus: 'In Stock',
    stockQuantity: 10,
    inStock: true,
    warranty: '6 Months Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1622445262464-84b14e0745b1?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Samsung 45W Original Charger'
  },
  {
    id: 'anker-powercore-20k',
    name: 'Baseus 20,000mAh 65W Fast Power Bank',
    brand: 'Xiaomi',
    category: 'accessories',
    condition: 'Brand New',
    conditionRating: '10/10 Box Pack',
    price: 11500,
    originalPrice: 13000,
    description: 'Heavy duty 65W PD high-capacity power bank capable of charging laptops, MacBooks, and smartphones multiple times. LED digital status readout.',
    features: ['65W Output charges Laptops & Phones', 'Digital LED Battery Display', '3 Output Ports'],
    stockStatus: 'In Stock',
    stockQuantity: 7,
    inStock: true,
    warranty: '6 Months Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1609592424109-dd9892f1b177?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Power Bank 20000mAh'
  },
  {
    id: 'airbuds-pro-tws',
    name: 'Soundpeats Air4 Pro Hybrid ANC Earbuds',
    brand: 'Apple',
    category: 'accessories',
    condition: 'Brand New',
    conditionRating: '10/10 Sealed Box',
    price: 13999,
    originalPrice: 15500,
    description: 'Adaptive Active Noise Cancellation, Snapdragon Sound with aptX Lossless audio, 3-mic AI call noise reduction, and 26-hour total battery life.',
    features: ['Adaptive Active Noise Cancellation', 'Snapdragon Sound & aptX Lossless', '26-Hour Battery Life'],
    stockStatus: 'In Stock',
    stockQuantity: 8,
    inStock: true,
    warranty: '6 Months Warranty',
    ptaStatus: 'Official Box Packed',
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=700&auto=format&fit=crop&q=80',
    imageAlt: 'Wireless Earbuds with ANC'
  }
];
