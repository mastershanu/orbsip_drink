export type ProductCategory = 'Orchard' | 'Tropical' | 'Citrus & Berry' | 'Coconut Series';

export interface PackOption {
  id: string;
  label: string;
  cans: number;
  discountPercent: number;
}

export interface NutritionalComponent {
  parameter: string;
  unit: string;
  result: string;
}

export interface JuiceProduct {
  id: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  image: string;
  unitPriceInr: number;
  volumeMl: number;
  pulpNote: string;
  orbProfile: string;
  tagline: string;
  description: string;
  tastingNotes: string[];
  bestServed: string;
  nutritionFacts: NutritionalComponent[];
  theme: {
    primary: string;
    softBg: string;
    orbColor: string;
    accentText: string;
    borderTint: string;
  };
}

export const BRAND_ASSETS = {
  wordmark: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.35.48_AM_b6508901.jpeg',
  logo: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.40_PM__2__af21fe4c.jpeg',
  mascot: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.40_PM__1__45d2fbc2.jpeg',
};

export const COMPANY_INFO = {
  legalName: 'ORBSIP INNOVATION HUB AND VENTURES PRIVATE LIMITED',
  shortBrand: 'OrbSip',
  tagline: 'Fresh. Fun. Just Orbs.',
  subTagline: 'Fresh Juice + Edible Orbs + A Little Surprise',
  addressLine1: 'No.173, Mogappair West',
  cityStatePin: 'Chennai, 600037',
  fullAddress: 'No.173, Mogappair West, Chennai, 600037',
  instagramHandle: 'orbsip_hub',
  instagramUrl: 'https://www.instagram.com/orbsip_hub/',
  email: 'core.orbsip@gmail.com',
  phoneDisplay: '+91 81220 20864',
  phoneHref: '+918122020864',
  hours: 'Mon – Sat · 9:00 AM – 7:30 PM IST',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=No.173%2C+Mogappair+West%2C+Chennai%2C+600037',
};

export const PACK_OPTIONS: PackOption[] = [
  { id: 'single', label: 'Single Can (1)', cans: 1, discountPercent: 0 },
  { id: 'pack6', label: 'Tasting Box (6)', cans: 6, discountPercent: 5 },
  { id: 'pack12', label: 'Family Crate (12)', cans: 12, discountPercent: 10 },
  { id: 'pack24', label: 'Event Case (24)', cans: 24, discountPercent: 15 },
];

export const LAB_REPORT_META = {
  reportNo: 'TNTH/M-3441/2026-27',
  labName: 'Tamilnadu Test House Private Limited',
  date: '10.09.2026',
  note: 'BQL - Below Quantification Limit, LOQ - Limit of Quantification',
};

export const LAB_NUTRITION_FACTS: NutritionalComponent[] = [
  { parameter: 'Energy', unit: 'Kcal/100g', result: '46.89' },
  { parameter: 'Total Carbohydrate', unit: '%', result: '11.34' },
  { parameter: 'Total Sugar', unit: '%', result: '11.56' },
  { parameter: 'Added Sugar', unit: '%', result: '3.19' },
  { parameter: 'Total Fat', unit: '%', result: '0.17' },
  { parameter: 'Saturated Fat', unit: '%', result: '0.08' },
  { parameter: 'Cholesterol', unit: '%', result: 'BQL(LOQ:0.1)' },
  { parameter: 'Total Protein', unit: '%', result: 'BQL(LOQ:0.1)' },
  { parameter: 'Sodium Value', unit: '%', result: 'BQL(LOQ:0.1)' },
  { parameter: 'Total Fibre', unit: '%', result: '0.04' },
];

export const PRODUCTS: JuiceProduct[] = [
  {
    id: 'apple-juice',
    name: 'Apple Juice',
    shortName: 'Apple',
    category: 'Orchard',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.39_PM_e68a5c61.jpeg',
    unitPriceInr: 75,
    volumeMl: 350,
    pulpNote: 'Real Apple Pulp',
    orbProfile: 'Crisp orchard nectar orbs',
    tagline: 'Orchard-crisp sweetness with a delicate popping finish.',
    description:
      'Pressed for balanced honeyed brightness and layered with finely suspended apple pulp alongside our signature edible orbs that burst cleanly on every sip.',
    tastingNotes: ['Crisp red apple', 'Honeyed finish', 'Gentle tart snap'],
    bestServed: 'Serve chilled at 4–6 °C. Swirl gently before opening so the edible orbs rise evenly.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#C43E3A',
      softBg: '#FDF3F2',
      orbColor: 'rgba(218, 92, 86, 0.36)',
      accentText: '#8E2623',
      borderTint: 'rgba(196, 62, 58, 0.16)',
    },
  },
  {
    id: 'guava-juice',
    name: 'Guava Juice',
    shortName: 'Guava',
    category: 'Tropical',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.39_PM__1__2e0718c9.jpeg',
    unitPriceInr: 75,
    volumeMl: 350,
    pulpNote: 'Real Pink Guava Pulp',
    orbProfile: 'Blush guava nectar orbs',
    tagline: 'Velvety pink guava aroma lifted by playful popping pearls.',
    description:
      'Fragrant tropical guava pulp crafted for silky body and vibrant rosy flavor, paired with soft edible orbs that echo freshly sliced ripe guava.',
    tastingNotes: ['Ripe pink guava', 'Silky lush pulp', 'Refreshing floral lift'],
    bestServed: 'Chill thoroughly and enjoy straight from the can or over crushed ice with a mint leaf.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#C84E6E',
      softBg: '#FDF3F6',
      orbColor: 'rgba(229, 114, 146, 0.38)',
      accentText: '#8C2A45',
      borderTint: 'rgba(200, 78, 110, 0.16)',
    },
  },
  {
    id: 'orange-juice',
    name: 'Orange Juice',
    shortName: 'Orange',
    category: 'Citrus & Berry',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.38_PM_da2f192f.jpeg',
    unitPriceInr: 75,
    volumeMl: 350,
    pulpNote: 'Real Citrus Pulp',
    orbProfile: 'Zesty sunrise citrus orbs',
    tagline: 'Bright sun-ripened orange zest with a juicy orb pop.',
    description:
      'Vibrant morning citrus layered with plump orange pulp vesicles and buoyant citrus-flavored edible orbs for an unmistakable spark of freshness.',
    tastingNotes: ['Sweet orange juice', 'Bright citrus zest', 'Juicy clean finish'],
    bestServed: 'Best enjoyed ice-cold straight after a morning walk or afternoon break.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#D47614',
      softBg: '#FEF7EE',
      orbColor: 'rgba(242, 165, 52, 0.38)',
      accentText: '#8E4B06',
      borderTint: 'rgba(212, 118, 20, 0.18)',
    },
  },
  {
    id: 'watermelon-juice',
    name: 'Watermelon Juice',
    shortName: 'Watermelon',
    category: 'Tropical',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.38_PM__2__521ca366.jpeg',
    unitPriceInr: 70,
    volumeMl: 350,
    pulpNote: 'Real Watermelon Pulp',
    orbProfile: 'Cool melon dew orbs',
    tagline: 'Cooling Chennai-summer hydration with a crisp melon burst.',
    description:
      'Light, ultra-refreshing watermelon juice loaded with juicy fruit character and translucent pink edible orbs made to beat the coastal heat.',
    tastingNotes: ['Chilled red melon', 'Featherlight sweetness', 'Crisp cool finish'],
    bestServed: 'Store cold and flip the can once softly before pulling the tab.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#CF4652',
      softBg: '#FDF2F3',
      orbColor: 'rgba(235, 102, 112, 0.36)',
      accentText: '#91242E',
      borderTint: 'rgba(207, 70, 82, 0.16)',
    },
  },
  {
    id: 'coconut-juice',
    name: 'Coconut Juice',
    shortName: 'Coconut',
    category: 'Coconut Series',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.37_PM_4a8cd6cf.jpeg',
    unitPriceInr: 85,
    volumeMl: 350,
    pulpNote: 'Real Coconut Pulp',
    orbProfile: 'Silky clear coconut orbs',
    tagline: 'Pure coastal coconut refreshment with bouncy clear orbs.',
    description:
      'Clean, naturally hydrating coconut juice blended with delicate coconut pulp slivers and crystal-clear edible orbs that feel soothing and invigorating.',
    tastingNotes: ['Coastal coconut water', 'Creamy light body', 'Cooling mineral lift'],
    bestServed: 'Ideal chilled post-workout or alongside spicy South Indian meals.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#1678B5',
      softBg: '#F1F8FD',
      orbColor: 'rgba(66, 174, 232, 0.34)',
      accentText: '#0E4E78',
      borderTint: 'rgba(22, 120, 181, 0.16)',
    },
  },
  {
    id: 'mango-juice',
    name: 'Mango Juice',
    shortName: 'Mango',
    category: 'Tropical',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.37_PM__1__2ad0d713.jpeg',
    unitPriceInr: 80,
    volumeMl: 350,
    pulpNote: 'Real Mango Pulp',
    orbProfile: 'Golden mango nectar orbs',
    tagline: 'Rich golden mango nectar paired with sunshine popping orbs.',
    description:
      'Thick, sun-drenched mango pulp crafted for nostalgic summer richness and elevated with tangy-sweet golden edible orbs for an extra dimension of texture.',
    tastingNotes: ['Lush golden mango', 'Bright tropical tang', 'Velvety nectar coat'],
    bestServed: 'Chill well and savor slowly — great in tall glasses over ice.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#B98A08',
      softBg: '#FDF9EC',
      orbColor: 'rgba(238, 191, 46, 0.38)',
      accentText: '#7D5C03',
      borderTint: 'rgba(185, 138, 8, 0.18)',
    },
  },
  {
    id: 'strawberry-juice',
    name: 'Strawberry Juice',
    shortName: 'Strawberry',
    category: 'Citrus & Berry',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-20_at_12.15.46_PM_01d0129d.jpeg',
    unitPriceInr: 85,
    volumeMl: 350,
    pulpNote: 'Real Strawberry Pulp',
    orbProfile: 'Rose berry bursting orbs',
    tagline: 'Playful ripe strawberry aroma with soft rose-pink orbs.',
    description:
      'Luscious berry juice made with real strawberry pulp for natural rosy depth and floating berry-infused edible orbs that pop with bright garden sweetness.',
    tastingNotes: ['Sweet garden berry', 'Bright floral nose', 'Silky tangy pop'],
    bestServed: 'Pour chilled into a clear glass to watch the glowing rose orbs shimmer.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#C43866',
      softBg: '#FEF2F6',
      orbColor: 'rgba(232, 118, 158, 0.38)',
      accentText: '#872042',
      borderTint: 'rgba(196, 56, 102, 0.16)',
    },
  },
  {
    id: 'tender-coconut-pop',
    name: 'Tender Coconut Pop',
    shortName: 'Tender Coconut Pop',
    category: 'Coconut Series',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_7.52.38_PM__1__3691e820.jpeg',
    unitPriceInr: 90,
    volumeMl: 350,
    pulpNote: 'Tender Coconut + Real Fruit Boba',
    orbProfile: 'Juicy popping fruit boba',
    tagline: 'Signature young coconut elixir with real fruit boba bursts.',
    description:
      'Our standout twist on coastal tender coconut water — ultra-clean young coconut refreshment combined with lively popping fruit boba for pure sip-and-pop delight.',
    tastingNotes: ['Young green coconut', 'Delicate sweet clarity', 'Playful boba pop'],
    bestServed: 'Serve frosty cold as a signature house refreshment for gatherings and events.',
    nutritionFacts: LAB_NUTRITION_FACTS,
    theme: {
      primary: '#1E8A78',
      softBg: '#F0FAF8',
      orbColor: 'rgba(66, 188, 168, 0.36)',
      accentText: '#115B4E',
      borderTint: 'rgba(30, 138, 120, 0.17)',
    },
  },
];

export function calculatePackUnitPrice(product: JuiceProduct, packId: string): number {
  const pack = PACK_OPTIONS.find((p) => p.id === packId) ?? PACK_OPTIONS[0];
  const rawTotal = product.unitPriceInr * pack.cans;
  return Math.round(rawTotal * (1 - pack.discountPercent / 100));
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
