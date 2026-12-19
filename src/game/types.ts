export type SymbolId =
  | 'red'
  | 'green'
  | 'white'
  | 'coin'
  | 'phoenix'
  | 'dragon'
  | 'wild'
  | 'scatter';

export type WinTier = 'none' | 'normal' | 'big' | 'mega' | 'jackpot';

export type SpinPhase = 'idle' | 'spinning' | 'stopping' | 'celebrating';

export type AutoSpinOption = 10 | 30 | 50 | 80 | 100 | 500 | 1000 | -1; // -1 = unlimited

export interface AutoSpinConfig {
  count: AutoSpinOption;
  turbo: boolean;
  quickSpin: boolean;
  skipWinScreens: boolean;
  stopOnBonus: boolean;
  /** Stop if a single spin win >= this multiple of totalBet (0 = disabled). */
  stopOnSingleWinMult: number;
  /** Stop if cumulative session profit >= this multiple of totalBet (0 = disabled). */
  stopOnProfitMult: number;
  /** Stop if cumulative session loss >= this multiple of totalBet (0 = disabled). */
  stopOnLossMult: number;
}

export interface AutoSpinSession {
  config: AutoSpinConfig;
  startBalance: number;
  remaining: number; // -1 = unlimited
  completed: number;
  netChange: number;
}

export interface SymbolDefinition {
  id: SymbolId;
  name: string;
  chineseChar: string;
  subtitle: string;
  tier: 'low' | 'mid' | 'high' | 'special';
  image?: string;
  accentColor: string;
  /** Multiplier applied to total bet for 3, 4, and 5 matching symbols on a payline (or anywhere for scatter). */
  payouts: {
    3: number;
    4: number;
    5: number;
  };
  /** Relative selection weight on base reels. */
  weight: number;
  /** Slightly boosted weight during Free Spins. */
  freeSpinWeight: number;
}

export interface GridCoord {
  reel: number; // 0..4
  row: number;  // 0..2
}

export interface PaylineDefinition {
  id: number; // 1..20
  name: string;
  color: string;
  rows: [number, number, number, number, number];
}

export interface LineWin {
  lineId: number;
  lineColor: string;
  symbolId: SymbolId;
  count: 3 | 4 | 5;
  positions: GridCoord[];
  baseMultiplier: number;
  multiplierApplied: number;
  payout: number;
}

export interface SpinResult {
  grid: SymbolId[][]; // [reel][row] => 5 columns x 3 rows
  lineWins: LineWin[];
  scatterPositions: GridCoord[];
  scatterCount: number;
  scatterWin: number;
  freeSpinsAwarded: number;
  lineWinTotal: number;
  totalWin: number;
  multiplier: number;
  isFreeSpin: boolean;
  tier: WinTier;
  rngSeedLabel: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  bet: number;
  win: number;
  net: number;
  isFreeSpin: boolean;
  freeSpinsAwarded: number;
  scatterCount: number;
  lineCount: number;
  tier: WinTier;
  topSymbol?: SymbolId;
  gridSnapshot: SymbolId[][];
}

export interface GameSettings {
  muted: boolean;
  sfxVolume: number; // 0..1
  ambientEnabled: boolean;
  turbo: boolean;
  reducedMotion: boolean;
}

export interface PersistedGameState {
  balance: number;
  betIndex: number;
  freeSpinsRemaining: number;
  freeSpinTotalWin: number;
  totalSpins: number;
  totalWinsCount: number;
  totalBetAmount: number;
  totalWonAmount: number;
  biggestWin: number;
  history: HistoryEntry[];
  settings: GameSettings;
}
