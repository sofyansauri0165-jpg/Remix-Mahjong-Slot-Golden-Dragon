import {
  FREE_SPIN_AWARDS,
  FREE_SPIN_MULTIPLIER,
  PAYLINES,
  REEL_COUNT,
  ROW_COUNT,
  SYMBOL_ORDER,
  SYMBOLS,
} from './config';
import { GridCoord, LineWin, SpinResult, SymbolId, WinTier } from './types';

/**
 * Cryptographically strong floating-point RNG in [0, 1).
 * Falls back cleanly to Math.random only if Web Crypto is unavailable.
 */
export function nextRandomFloat(): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / (0xffffffff + 1);
  }
  return Math.random();
}

export function createSeedLabel(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(4);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  }
  return Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, '0')
    .toUpperCase();
}

/**
 * Pick a symbol according to weighted reel probabilities.
 * Enforces max 1 Scatter per column so Scatter symbols land cleanly like real arcade slots.
 */
export function pickWeightedSymbol(
  isFreeSpin: boolean,
  disallowScatter: boolean,
  rng: () => number = nextRandomFloat,
): SymbolId {
  const candidates = SYMBOL_ORDER.filter((id) => !(disallowScatter && id === 'scatter'));
  let totalWeight = 0;
  for (const id of candidates) {
    totalWeight += isFreeSpin ? SYMBOLS[id].freeSpinWeight : SYMBOLS[id].weight;
  }

  let cursor = rng() * totalWeight;
  for (const id of candidates) {
    cursor -= isFreeSpin ? SYMBOLS[id].freeSpinWeight : SYMBOLS[id].weight;
    if (cursor <= 0) {
      return id;
    }
  }
  return candidates[candidates.length - 1];
}

export function generateSpinGrid(
  isFreeSpin: boolean,
  rng: () => number = nextRandomFloat,
): SymbolId[][] {
  const grid: SymbolId[][] = [];
  for (let reel = 0; reel < REEL_COUNT; reel++) {
    const column: SymbolId[] = [];
    let hasScatterInColumn = false;
    for (let row = 0; row < ROW_COUNT; row++) {
      const symbol = pickWeightedSymbol(isFreeSpin, hasScatterInColumn, rng);
      if (symbol === 'scatter') {
        hasScatterInColumn = true;
      }
      column.push(symbol);
    }
    grid.push(column);
  }
  return grid;
}

/** Utility for building spinning strip visuals with rich symbol variety. */
export function buildDecorativeStrip(length = 14): SymbolId[] {
  const strip: SymbolId[] = [];
  for (let i = 0; i < length; i++) {
    strip.push(pickWeightedSymbol(false, i % 3 === 0));
  }
  return strip;
}

function classifyWinTier(totalWin: number, totalBet: number, lineWins: LineWin[]): WinTier {
  if (totalWin <= 0) return 'none';
  const ratio = totalWin / totalBet;
  const hasFiveOfHigh = lineWins.some(
    (w) => w.count === 5 && (w.symbolId === 'dragon' || w.symbolId === 'wild'),
  );
  if (hasFiveOfHigh || ratio >= 50) return 'jackpot';
  if (ratio >= 20) return 'mega';
  if (ratio >= 8) return 'big';
  return 'normal';
}

/**
 * Pure, testable payline & scatter evaluator.
 * - Evaluates all 20 paylines left-to-right starting at reel 0.
 * - WILD substitutes for every regular symbol (never Scatter).
 * - Scatter pays anywhere when 3, 4, or 5 appear and triggers Free Spins.
 */
export function evaluateSpin(
  grid: SymbolId[][],
  totalBet: number,
  isFreeSpin: boolean,
  rngSeedLabel = createSeedLabel(),
): SpinResult {
  const multiplier = isFreeSpin ? FREE_SPIN_MULTIPLIER : 1;
  const lineWins: LineWin[] = [];

  for (const payline of PAYLINES) {
    const lineSymbols = payline.rows.map((row, reel) => grid[reel][row]);

    // Determine the first non-wild regular symbol on this line
    let targetSymbol: SymbolId | null = null;
    for (const sym of lineSymbols) {
      if (sym === 'scatter') {
        break;
      }
      if (sym !== 'wild') {
        targetSymbol = sym;
        break;
      }
    }

    // Count leading wilds (used for pure wild line vs substituted line comparison)
    let wildCount = 0;
    for (const sym of lineSymbols) {
      if (sym === 'wild') wildCount++;
      else break;
    }

    let bestWin: LineWin | null = null;

    // Case 1: Pure Wild combination (3, 4, or 5 Wilds from reel 0)
    if (wildCount >= 3) {
      const count = wildCount as 3 | 4 | 5;
      const baseMult = SYMBOLS.wild.payouts[count];
      const payout = Math.round(totalBet * baseMult * multiplier);
      bestWin = {
        lineId: payline.id,
        lineColor: payline.color,
        symbolId: 'wild',
        count,
        positions: Array.from({ length: count }, (_, r) => ({ reel: r, row: payline.rows[r] })),
        baseMultiplier: baseMult,
        multiplierApplied: multiplier,
        payout,
      };
    }

    // Case 2: Regular symbol matched with Wild substitution
    if (targetSymbol !== null) {
      let matchCount = 0;
      for (const sym of lineSymbols) {
        if (sym === targetSymbol || sym === 'wild') {
          matchCount++;
        } else {
          break;
        }
      }

      if (matchCount >= 3) {
        const count = matchCount as 3 | 4 | 5;
        const baseMult = SYMBOLS[targetSymbol].payouts[count];
        const payout = Math.round(totalBet * baseMult * multiplier);
        if (!bestWin || payout > bestWin.payout) {
          bestWin = {
            lineId: payline.id,
            lineColor: payline.color,
            symbolId: targetSymbol,
            count,
            positions: Array.from({ length: count }, (_, r) => ({ reel: r, row: payline.rows[r] })),
            baseMultiplier: baseMult,
            multiplierApplied: multiplier,
            payout,
          };
        }
      }
    }

    if (bestWin && bestWin.payout > 0) {
      lineWins.push(bestWin);
    }
  }

  // Evaluate Scatter symbols anywhere on the 5×3 board
  const scatterPositions: GridCoord[] = [];
  for (let reel = 0; reel < REEL_COUNT; reel++) {
    for (let row = 0; row < ROW_COUNT; row++) {
      if (grid[reel][row] === 'scatter') {
        scatterPositions.push({ reel, row });
      }
    }
  }

  const scatterCount = scatterPositions.length;
  let scatterWin = 0;
  let freeSpinsAwarded = 0;
  if (scatterCount >= 3) {
    const capped = Math.min(scatterCount, 5) as 3 | 4 | 5;
    scatterWin = Math.round(totalBet * SYMBOLS.scatter.payouts[capped]);
    freeSpinsAwarded = FREE_SPIN_AWARDS[capped] ?? 8;
  }

  const lineWinTotal = lineWins.reduce((sum, w) => sum + w.payout, 0);
  const totalWin = lineWinTotal + scatterWin;
  const tier = classifyWinTier(totalWin, totalBet, lineWins);

  return {
    grid,
    lineWins,
    scatterPositions,
    scatterCount,
    scatterWin,
    freeSpinsAwarded,
    lineWinTotal,
    totalWin,
    multiplier,
    isFreeSpin,
    tier,
    rngSeedLabel,
  };
}
