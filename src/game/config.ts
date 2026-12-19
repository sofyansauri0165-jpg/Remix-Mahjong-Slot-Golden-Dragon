import { PaylineDefinition, SymbolDefinition, SymbolId } from './types';

export const REEL_COUNT = 5;
export const ROW_COUNT = 3;
export const INITIAL_BALANCE = 10000;
export const FREE_SPIN_MULTIPLIER = 2;

export const BET_LEVELS = [10, 20, 50, 100, 250, 500, 1000] as const;

export const ASSETS = {
  palaceBackdrop: '/src/assets/images/palace_backdrop_1797622912645.jpg',
  jackpotDragon: '/src/assets/images/dragon_jackpot_art_1797622912967.jpg',
  symbolDragon: '/src/assets/images/symbol_dragon_1797622912381.jpg',
  symbolPhoenix: '/src/assets/images/symbol_phoenix_1797622909770.jpg',
  symbolWild: '/src/assets/images/symbol_wild_1797622913175.jpg',
  symbolScatter: '/src/assets/images/symbol_scatter_1797622913268.jpg',
} as const;

/**
 * Symbol payout multipliers are expressed relative to the total bet per spin.
 * With 20 fixed paylines, hitting multiple lines simultaneously adds exciting payouts.
 */
export const SYMBOLS: Record<SymbolId, SymbolDefinition> = {
  dragon: {
    id: 'dragon',
    name: 'Naga Emas',
    chineseChar: '龍',
    subtitle: 'Simbol Jackpot Utama',
    tier: 'high',
    image: ASSETS.symbolDragon,
    accentColor: '#f5c242',
    payouts: { 3: 1.5, 4: 6, 5: 30 },
    weight: 6,
    freeSpinWeight: 8,
  },
  phoenix: {
    id: 'phoenix',
    name: 'Phoenix',
    chineseChar: '鳳',
    subtitle: 'Burung Api Kekaisaran',
    tier: 'high',
    image: ASSETS.symbolPhoenix,
    accentColor: '#e14957',
    payouts: { 3: 1.0, 4: 4, 5: 18 },
    weight: 8,
    freeSpinWeight: 10,
  },
  coin: {
    id: 'coin',
    name: 'Koin Emas',
    chineseChar: '財',
    subtitle: 'Koin Kemakmuran Kuno',
    tier: 'mid',
    accentColor: '#eab308',
    payouts: { 3: 0.6, 4: 2, 5: 8 },
    weight: 13,
    freeSpinWeight: 14,
  },
  red: {
    id: 'red',
    name: 'Mahjong Merah',
    chineseChar: '中',
    subtitle: 'Batu Naga Merah',
    tier: 'low',
    accentColor: '#dc2626',
    payouts: { 3: 0.3, 4: 1, 5: 4 },
    weight: 22,
    freeSpinWeight: 21,
  },
  green: {
    id: 'green',
    name: 'Mahjong Hijau',
    chineseChar: '發',
    subtitle: 'Batu Naga Hijau',
    tier: 'low',
    accentColor: '#10b981',
    payouts: { 3: 0.3, 4: 1, 5: 4 },
    weight: 22,
    freeSpinWeight: 21,
  },
  white: {
    id: 'white',
    name: 'Mahjong Putih',
    chineseChar: '白',
    subtitle: 'Batu Naga Putih',
    tier: 'low',
    accentColor: '#60a5fa',
    payouts: { 3: 0.25, 4: 0.8, 5: 3 },
    weight: 25,
    freeSpinWeight: 22,
  },
  wild: {
    id: 'wild',
    name: 'Wild Giok',
    chineseChar: '王',
    subtitle: 'Menggantikan semua simbol kecuali Scatter',
    tier: 'special',
    image: ASSETS.symbolWild,
    accentColor: '#34d399',
    payouts: { 3: 2.5, 4: 10, 5: 50 },
    weight: 4,
    freeSpinWeight: 7,
  },
  scatter: {
    id: 'scatter',
    name: 'Scatter Teratai',
    chineseChar: '福',
    subtitle: '3+ di mana saja memicu Free Spin + hadiah kredit',
    tier: 'special',
    image: ASSETS.symbolScatter,
    accentColor: '#fbbf24',
    payouts: { 3: 2, 4: 8, 5: 35 },
    weight: 5,
    freeSpinWeight: 4,
  },
};

export const SYMBOL_ORDER: SymbolId[] = [
  'wild',
  'scatter',
  'dragon',
  'phoenix',
  'coin',
  'red',
  'green',
  'white',
];

export const FREE_SPIN_AWARDS: Record<number, number> = {
  3: 8,
  4: 12,
  5: 20,
};

/** 20 Classic arcade paylines across 5 reels × 3 rows (row indices: 0 top, 1 middle, 2 bottom). */
export const PAYLINES: PaylineDefinition[] = [
  { id: 1, name: 'Tengah Lurus', color: '#f6d365', rows: [1, 1, 1, 1, 1] },
  { id: 2, name: 'Atas Lurus', color: '#ef4444', rows: [0, 0, 0, 0, 0] },
  { id: 3, name: 'Bawah Lurus', color: '#10b981', rows: [2, 2, 2, 2, 2] },
  { id: 4, name: 'Bentuk V', color: '#f59e0b', rows: [0, 1, 2, 1, 0] },
  { id: 5, name: 'V Terbalik', color: '#34d399', rows: [2, 1, 0, 1, 2] },
  { id: 6, name: 'Lengkungan Atas', color: '#fb7185', rows: [0, 0, 1, 0, 0] },
  { id: 7, name: 'Lengkungan Bawah', color: '#38bdf8', rows: [2, 2, 1, 2, 2] },
  { id: 8, name: 'Zigzag Atas', color: '#fcd34d', rows: [1, 0, 0, 0, 1] },
  { id: 9, name: 'Zigzag Bawah', color: '#4ade80', rows: [1, 2, 2, 2, 1] },
  { id: 10, name: 'Tangga Naik', color: '#fb923c', rows: [2, 1, 1, 1, 0] },
  { id: 11, name: 'Tangga Turun', color: '#f43f5e', rows: [0, 1, 1, 1, 2] },
  { id: 12, name: 'Gelombang A', color: '#a3e635', rows: [0, 1, 0, 1, 0] },
  { id: 13, name: 'Gelombang B', color: '#22d3ee', rows: [2, 1, 2, 1, 2] },
  { id: 14, name: 'Puncak Tengah', color: '#fde047', rows: [1, 0, 1, 0, 1] },
  { id: 15, name: 'Lembah Tengah', color: '#2dd4bf', rows: [1, 2, 1, 2, 1] },
  { id: 16, name: 'Pilar Kiri Atas', color: '#fca5a5', rows: [0, 0, 1, 2, 2] },
  { id: 17, name: 'Pilar Kiri Bawah', color: '#86efac', rows: [2, 2, 1, 0, 0] },
  { id: 18, name: 'Tebing Tengah A', color: '#fdba74', rows: [0, 1, 2, 2, 2] },
  { id: 19, name: 'Tebing Tengah B', color: '#6ee7b7', rows: [2, 1, 0, 0, 0] },
  { id: 20, name: 'Mahkota Naga', color: '#facc15', rows: [1, 0, 2, 0, 1] },
];

export const DEFAULT_SETTINGS = {
  muted: false,
  sfxVolume: 0.75,
  ambientEnabled: false,
  turbo: false,
  reducedMotion: false,
};
