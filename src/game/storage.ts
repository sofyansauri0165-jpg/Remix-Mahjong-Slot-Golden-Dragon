import { BET_LEVELS, DEFAULT_SETTINGS, INITIAL_BALANCE } from './config';
import { PersistedGameState } from './types';

const STORAGE_KEY = 'mahjong_slot_golden_dragon_v1';
const MAX_HISTORY_ITEMS = 50;

export function getDefaultState(): PersistedGameState {
  return {
    balance: INITIAL_BALANCE,
    betIndex: 2, // Default bet: 50 virtual credits
    freeSpinsRemaining: 0,
    freeSpinTotalWin: 0,
    totalSpins: 0,
    totalWinsCount: 0,
    totalBetAmount: 0,
    totalWonAmount: 0,
    biggestWin: 0,
    history: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadPersistedState(): PersistedGameState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedGameState>;
    const defaults = getDefaultState();

    const safeBalance =
      typeof parsed.balance === 'number' && Number.isFinite(parsed.balance) && parsed.balance >= 0
        ? Math.floor(parsed.balance)
        : defaults.balance;

    const safeBetIndex =
      typeof parsed.betIndex === 'number' &&
      Number.isInteger(parsed.betIndex) &&
      parsed.betIndex >= 0 &&
      parsed.betIndex < BET_LEVELS.length
        ? parsed.betIndex
        : defaults.betIndex;

    return {
      balance: safeBalance,
      betIndex: safeBetIndex,
      freeSpinsRemaining:
        typeof parsed.freeSpinsRemaining === 'number' && parsed.freeSpinsRemaining >= 0
          ? Math.floor(parsed.freeSpinsRemaining)
          : 0,
      freeSpinTotalWin:
        typeof parsed.freeSpinTotalWin === 'number' && parsed.freeSpinTotalWin >= 0
          ? Math.floor(parsed.freeSpinTotalWin)
          : 0,
      totalSpins: typeof parsed.totalSpins === 'number' && parsed.totalSpins >= 0 ? parsed.totalSpins : 0,
      totalWinsCount:
        typeof parsed.totalWinsCount === 'number' && parsed.totalWinsCount >= 0 ? parsed.totalWinsCount : 0,
      totalBetAmount:
        typeof parsed.totalBetAmount === 'number' && parsed.totalBetAmount >= 0 ? parsed.totalBetAmount : 0,
      totalWonAmount:
        typeof parsed.totalWonAmount === 'number' && parsed.totalWonAmount >= 0 ? parsed.totalWonAmount : 0,
      biggestWin: typeof parsed.biggestWin === 'number' && parsed.biggestWin >= 0 ? parsed.biggestWin : 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY_ITEMS) : [],
      settings: {
        muted: Boolean(parsed.settings?.muted ?? defaults.settings.muted),
        sfxVolume:
          typeof parsed.settings?.sfxVolume === 'number' &&
          parsed.settings.sfxVolume >= 0 &&
          parsed.settings.sfxVolume <= 1
            ? parsed.settings.sfxVolume
            : defaults.settings.sfxVolume,
        ambientEnabled: Boolean(parsed.settings?.ambientEnabled ?? defaults.settings.ambientEnabled),
        turbo: Boolean(parsed.settings?.turbo ?? defaults.settings.turbo),
        reducedMotion: Boolean(parsed.settings?.reducedMotion ?? defaults.settings.reducedMotion),
      },
    };
  } catch {
    return getDefaultState();
  }
}

export function savePersistedState(state: PersistedGameState): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: PersistedGameState = {
      ...state,
      history: state.history.slice(0, MAX_HISTORY_ITEMS),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatCredits(amount: number): string {
  return Math.max(0, Math.round(amount)).toLocaleString('id-ID');
}
