/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  History,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AutoSpinModal } from './components/AutoSpinModal';
import { ControlDock } from './components/ControlDock';
import { HistoryModal, PaytableModal, SettingsModal } from './components/Modals';
import { ParticleBurstHandle, ParticleCanvas } from './components/ParticleCanvas';
import { ReelCabinet } from './components/ReelCabinet';
import { WinOverlay, WinOverlayState } from './components/WinOverlay';
import { audioEngine } from './game/audio';
import {
  ASSETS,
  BET_LEVELS,
  INITIAL_BALANCE,
  REEL_COUNT,
  SYMBOLS,
} from './game/config';
import {
  buildDecorativeStrip,
  createSeedLabel,
  evaluateSpin,
  generateSpinGrid,
} from './game/rng';
import {
  formatCredits,
  loadPersistedState,
  savePersistedState,
} from './game/storage';
import {
  AutoSpinConfig,
  AutoSpinSession,
  GameSettings,
  HistoryEntry,
  PersistedGameState,
  SpinPhase,
  SpinResult,
  SymbolId,
} from './game/types';

type ActiveModal = 'none' | 'paytable' | 'history' | 'settings' | 'autospin';

const INITIAL_GRID: SymbolId[][] = [
  ['red', 'dragon', 'coin'],
  ['coin', 'wild', 'green'],
  ['phoenix', 'dragon', 'scatter'],
  ['white', 'wild', 'red'],
  ['green', 'phoenix', 'coin'],
];

export default function App() {
  const [persisted, setPersisted] = useState<PersistedGameState>(() => loadPersistedState());
  const [grid, setGrid] = useState<SymbolId[][]>(INITIAL_GRID);
  const [reelStrips, setReelStrips] = useState<SymbolId[][]>(() =>
    Array.from({ length: REEL_COUNT }, () => buildDecorativeStrip(6)),
  );
  const [phase, setPhase] = useState<SpinPhase>('idle');
  const [reelStopped, setReelStopped] = useState<boolean[]>(() => Array(REEL_COUNT).fill(true));
  const [reelJustLanded, setReelJustLanded] = useState<boolean[]>(() => Array(REEL_COUNT).fill(false));
  const [anticipationReel, setAnticipationReel] = useState<number | null>(null);
  const [currentResult, setCurrentResult] = useState<SpinResult | null>(null);
  const [displayWin, setDisplayWin] = useState(0);
  const [activeLineIndex, setActiveLineIndex] = useState<number | null>(null);
  const [autoSession, setAutoSession] = useState<AutoSpinSession | null>(null);
  const [freeSpinAuto, setFreeSpinAuto] = useState(false);
  const [winOverlay, setWinOverlay] = useState<WinOverlayState | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [toast, setToast] = useState<string | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const particleRef = useRef<ParticleBurstHandle | null>(null);
  const stopTimersRef = useRef<number[]>([]);
  const landingTimersRef = useRef<number[]>([]);
  const cycleTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const pendingSpinRef = useRef<{
    result: SpinResult;
    bet: number;
    isFreeSpin: boolean;
    wasFreeSpinSession: boolean;
    settled: boolean;
  } | null>(null);
  const latestStateRef = useRef(persisted);
  latestStateRef.current = persisted;
  const autoSessionRef = useRef<AutoSpinSession | null>(autoSession);
  autoSessionRef.current = autoSession;
  const freeSpinAutoRef = useRef(freeSpinAuto);
  freeSpinAutoRef.current = freeSpinAuto;
  const winOverlayRef = useRef(winOverlay);
  winOverlayRef.current = winOverlay;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const modalRef = useRef(activeModal);
  modalRef.current = activeModal;

  const totalBet = BET_LEVELS[persisted.betIndex];

  // Persist state smoothly whenever key data changes
  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  // Keep Web Audio engine in sync with user settings
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    audioEngine.configure(
      persisted.settings.muted,
      persisted.settings.sfxVolume,
      persisted.settings.ambientEnabled,
    );
    if (prefersReduced && !persisted.settings.reducedMotion) {
      setPersisted((prev) => ({
        ...prev,
        settings: { ...prev.settings, reducedMotion: true },
      }));
    }
  }, [persisted.settings]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => {
      stopTimersRef.current.forEach((id) => window.clearTimeout(id));
      landingTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (cycleTimerRef.current !== null) window.clearInterval(cycleTimerRef.current);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      audioEngine.dispose();
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const clearSpinTimers = useCallback(() => {
    stopTimersRef.current.forEach((id) => window.clearTimeout(id));
    stopTimersRef.current = [];
  }, []);

  const clearCycleTimer = useCallback(() => {
    if (cycleTimerRef.current !== null) {
      window.clearInterval(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
    setActiveLineIndex(null);
  }, []);

  // Winning coordinate lookup for reel highlight
  const winningCoords = useMemo(() => {
    const set = new Set<string>();
    if (!currentResult || phase === 'spinning' || phase === 'stopping') return set;
    if (activeLineIndex !== null && currentResult.lineWins[activeLineIndex]) {
      currentResult.lineWins[activeLineIndex].positions.forEach((p) => {
        set.add(`${p.reel}-${p.row}`);
      });
    } else {
      currentResult.lineWins.forEach((lw) => {
        lw.positions.forEach((p) => set.add(`${p.reel}-${p.row}`));
      });
    }
    return set;
  }, [currentResult, activeLineIndex, phase]);

  // Cycle through winning paylines gracefully after a win
  useEffect(() => {
    clearCycleTimer();
    if (
      currentResult &&
      currentResult.lineWins.length > 1 &&
      (phase === 'idle' || phase === 'celebrating')
    ) {
      let idx = 0;
      setActiveLineIndex(0);
      cycleTimerRef.current = window.setInterval(() => {
        idx = (idx + 1) % currentResult.lineWins.length;
        setActiveLineIndex(idx);
      }, 1500);
    }
    return clearCycleTimer;
  }, [currentResult, phase, clearCycleTimer]);

  const stopAutoWithReason = useCallback(
    (reason?: string) => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      autoSessionRef.current = null;
      setAutoSession(null);
      freeSpinAutoRef.current = false;
      setFreeSpinAuto(false);
      if (reason) showToast(reason);
    },
    [showToast],
  );

  const scheduleNextAutoIfNeeded = useCallback(
    (delayMs: number, triggerSpinFn: () => void) => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      const fsAutoActive =
        freeSpinAutoRef.current && latestStateRef.current.freeSpinsRemaining > 0;
      if (!autoSessionRef.current && !fsAutoActive) return;
      if (winOverlayRef.current !== null) return;
      if (modalRef.current !== 'none') return;

      autoTimerRef.current = window.setTimeout(() => {
        autoTimerRef.current = null;
        const stillFsAuto =
          freeSpinAutoRef.current && latestStateRef.current.freeSpinsRemaining > 0;
        if (
          (autoSessionRef.current !== null || stillFsAuto) &&
          phaseRef.current === 'idle' &&
          winOverlayRef.current === null &&
          modalRef.current === 'none'
        ) {
          triggerSpinFn();
        }
      }, delayMs);
    },
    [],
  );

  /** Update Auto Spin progress & evaluate real online-slot stop conditions. Returns true if session continues. */
  const evaluateAutoAfterSpin = useCallback(
    (result: SpinResult, bet: number, isFreeSpin: boolean): boolean => {
      const session = autoSessionRef.current;
      if (!session) return false;

      const delta = isFreeSpin ? result.totalWin : result.totalWin - bet;
      const nextCompleted = isFreeSpin ? session.completed : session.completed + 1;
      const nextRemaining =
        isFreeSpin || session.remaining === -1
          ? session.remaining
          : Math.max(0, session.remaining - 1);
      const nextNet = session.netChange + delta;

      const updated: AutoSpinSession = {
        ...session,
        completed: nextCompleted,
        remaining: nextRemaining,
        netChange: nextNet,
      };
      autoSessionRef.current = updated;
      setAutoSession(updated);

      const { config } = session;
      if (config.stopOnBonus && result.freeSpinsAwarded > 0) {
        stopAutoWithReason('Auto Spin berhenti: Bonus Free Spin terpicu!');
        return false;
      }
      if (config.stopOnSingleWinMult > 0 && result.totalWin >= bet * config.stopOnSingleWinMult) {
        stopAutoWithReason(
          `Auto Spin berhenti: Menang tunggal ≥ ${formatCredits(bet * config.stopOnSingleWinMult)}!`,
        );
        return false;
      }
      if (config.stopOnProfitMult > 0 && nextNet >= bet * config.stopOnProfitMult) {
        stopAutoWithReason(
          `Auto Spin berhenti: Target untung +${formatCredits(nextNet)} tercapai!`,
        );
        return false;
      }
      if (config.stopOnLossMult > 0 && -nextNet >= bet * config.stopOnLossMult) {
        stopAutoWithReason(
          `Auto Spin berhenti: Batas rugi ${formatCredits(nextNet)} tercapai.`,
        );
        return false;
      }
      if (nextRemaining === 0) {
        stopAutoWithReason(`Auto Spin selesai (${nextCompleted} putaran).`);
        return false;
      }
      return true;
    },
    [stopAutoWithReason],
  );

  // Settle spin result atomically ONCE (guarded by pendingSpinRef.current.settled)
  const finalizeSpin = useCallback(
    (triggerSpinFn: () => void) => {
      const pending = pendingSpinRef.current;
      if (!pending || pending.settled) return;
      pending.settled = true;
      clearSpinTimers();

      const { result, bet, isFreeSpin, wasFreeSpinSession } = pending;
      setReelStopped(Array(REEL_COUNT).fill(true));
      setAnticipationReel(null);
      setGrid(result.grid);
      setCurrentResult(result);
      setDisplayWin(result.totalWin);

      // Compute top symbol for history readability
      const bestLine = [...result.lineWins].sort((a, b) => b.payout - a.payout)[0];
      const topSymbol: SymbolId | undefined = bestLine
        ? bestLine.symbolId
        : result.scatterWin > 0
          ? 'scatter'
          : undefined;

      const entry: HistoryEntry = {
        id: `${Date.now()}-${result.rngSeedLabel}`,
        timestamp: Date.now(),
        bet,
        win: result.totalWin,
        net: isFreeSpin ? result.totalWin : result.totalWin - bet,
        isFreeSpin,
        freeSpinsAwarded: result.freeSpinsAwarded,
        scatterCount: result.scatterCount,
        lineCount: result.lineWins.length,
        tier: result.tier,
        topSymbol,
        gridSnapshot: result.grid,
      };

      let endedFreeSpinTotal = 0;
      let shouldShowFreeSpinSummary = false;
      const projectedFreeSpinsLeft = Math.max(
        0,
        latestStateRef.current.freeSpinsRemaining + result.freeSpinsAwarded,
      );

      setPersisted((prev) => {
        const nextBalance = prev.balance + result.totalWin;
        const nextFreeSpins = prev.freeSpinsRemaining + result.freeSpinsAwarded;
        const nextFreeSpinTotalWin =
          isFreeSpin || result.freeSpinsAwarded > 0
            ? prev.freeSpinTotalWin + result.totalWin
            : prev.freeSpinTotalWin;

        if (wasFreeSpinSession && nextFreeSpins === 0 && nextFreeSpinTotalWin > 0) {
          shouldShowFreeSpinSummary = true;
          endedFreeSpinTotal = nextFreeSpinTotalWin;
        }

        return {
          ...prev,
          balance: nextBalance,
          freeSpinsRemaining: nextFreeSpins,
          freeSpinTotalWin: shouldShowFreeSpinSummary ? 0 : nextFreeSpinTotalWin,
          totalSpins: prev.totalSpins + 1,
          totalWinsCount: prev.totalWinsCount + (result.totalWin > 0 ? 1 : 0),
          totalBetAmount: prev.totalBetAmount + (isFreeSpin ? 0 : bet),
          totalWonAmount: prev.totalWonAmount + result.totalWin,
          biggestWin: Math.max(prev.biggestWin, result.totalWin),
          history: [entry, ...prev.history].slice(0, 50),
        };
      });

      // Automatically clear freeSpinAuto when bonus round finishes
      const fsAutoContinues = freeSpinAutoRef.current && projectedFreeSpinsLeft > 0;
      if (freeSpinAutoRef.current && projectedFreeSpinsLeft <= 0) {
        freeSpinAutoRef.current = false;
        setFreeSpinAuto(false);
      }

      // Evaluate Auto Spin progress & stop conditions immediately once settled
      const autoStillActive = evaluateAutoAfterSpin(result, bet, isFreeSpin);
      const anyAutoActive = autoStillActive || fsAutoContinues;
      const skipScreens = Boolean(autoSessionRef.current?.config.skipWinScreens);
      const autoTurbo = Boolean(autoSessionRef.current?.config.turbo);
      const autoQuick = Boolean(autoSessionRef.current?.config.quickSpin);
      const nextDelay = autoTurbo || (fsAutoContinues && latestStateRef.current.settings.turbo)
        ? result.totalWin > 0
          ? 420
          : 180
        : autoQuick || fsAutoContinues
          ? result.totalWin > 0
            ? 680
            : 290
          : result.totalWin > 0
            ? 1150
            : 480;

      // Trigger Audio + Particles + Celebration Overlays
      if (result.freeSpinsAwarded > 0) {
        audioEngine.playFreeSpinTrigger();
        particleRef.current?.spawnWinBurst('mega');
        particleRef.current?.spawnCoinShower(48);
        setPhase('celebrating');
        setWinOverlay({
          tier: result.tier === 'none' ? 'big' : result.tier,
          amount: result.totalWin,
          freeSpinsAwarded: result.freeSpinsAwarded,
          label: isFreeSpin ? 'TAMBAHAN PUTARAN GRATIS' : 'PUTARAN GRATIS TERPICU',
        });
        return;
      }

      if (result.tier === 'jackpot' || result.tier === 'mega' || result.tier === 'big') {
        audioEngine.playWin(result.tier);
        particleRef.current?.spawnWinBurst(result.tier);
        particleRef.current?.spawnCoinShower(
          result.tier === 'jackpot' ? 96 : result.tier === 'mega' ? 68 : 40,
        );
        if (skipScreens && anyAutoActive) {
          setPhase('idle');
          scheduleNextAutoIfNeeded(Math.max(nextDelay, 720), triggerSpinFn);
          return;
        }
        setPhase('celebrating');
        setWinOverlay({
          tier: result.tier,
          amount: result.totalWin,
        });
        return;
      }

      if (shouldShowFreeSpinSummary) {
        audioEngine.playWin('big');
        particleRef.current?.spawnCoinShower(36);
        setPhase('celebrating');
        setWinOverlay({
          tier: 'big',
          amount: endedFreeSpinTotal,
          isFreeSpinSummary: true,
        });
        return;
      }

      if (result.totalWin > 0) {
        audioEngine.playWin('normal');
        particleRef.current?.spawnWinBurst('normal');
        if (result.totalWin >= bet * 2) {
          particleRef.current?.spawnCoinShower(18);
        }
      }

      setPhase('idle');

      if (anyAutoActive) {
        scheduleNextAutoIfNeeded(nextDelay, triggerSpinFn);
      }
    },
    [clearSpinTimers, evaluateAutoAfterSpin, scheduleNextAutoIfNeeded],
  );

  // Spin handler stored in a ref so delayed callbacks always invoke latest closure
  const startSpinRef = useRef<() => void>(() => {});

  const startSpin = useCallback(() => {
    audioEngine.unlock();
    if (phaseRef.current !== 'idle') return;
    if (winOverlayRef.current !== null) return;

    const snapshot = latestStateRef.current;
    const currentBet = BET_LEVELS[snapshot.betIndex];
    const isFreeSpin = snapshot.freeSpinsRemaining > 0;

    if (!isFreeSpin && snapshot.balance < currentBet) {
      stopAutoWithReason('Auto Spin berhenti: Saldo kredit virtual tidak mencukupi.');
      return;
    }

    // Clear previous win visuals
    clearCycleTimer();
    clearSpinTimers();
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }

    // Atomically deduct bet OR consume 1 free spin
    setPersisted((prev) => ({
      ...prev,
      balance: isFreeSpin ? prev.balance : Math.max(0, prev.balance - currentBet),
      freeSpinsRemaining: isFreeSpin ? Math.max(0, prev.freeSpinsRemaining - 1) : prev.freeSpinsRemaining,
    }));

    // Generate cryptographically random outcome up front
    const targetGrid = generateSpinGrid(isFreeSpin);
    const result = evaluateSpin(targetGrid, currentBet, isFreeSpin, createSeedLabel());

    pendingSpinRef.current = {
      result,
      bet: currentBet,
      isFreeSpin,
      wasFreeSpinSession: isFreeSpin,
      settled: false,
    };

    // Refresh visual reel strips
    setReelStrips(Array.from({ length: REEL_COUNT }, () => buildDecorativeStrip(6)));
    setCurrentResult(null);
    setDisplayWin(0);
    setReelStopped(Array(REEL_COUNT).fill(false));
    setReelJustLanded(Array(REEL_COUNT).fill(false));
    setAnticipationReel(null);
    setPhase('spinning');
    audioEngine.playSpinStart();

    // Sequential staggered stopping schedule (honors Auto Turbo & Quick Spin)
    const activeAuto = autoSessionRef.current;
    const isTurbo = activeAuto ? activeAuto.config.turbo : snapshot.settings.turbo;
    const isQuick = Boolean(activeAuto?.config.quickSpin) && !isTurbo;
    const baseDelay = isTurbo ? 180 : isQuick ? 310 : 520;
    const stepDelay = isTurbo ? 70 : isQuick ? 130 : 250;
    const skipAnticipation = isTurbo || isQuick;

    let scattersSeen = 0;
    let extraAnticipation = 0;

    for (let reel = 0; reel < REEL_COUNT; reel++) {
      const hasScatterInTarget = targetGrid[reel].some((s) => s === 'scatter');
      const delayForAnticipation = scattersSeen >= 2 && !skipAnticipation ? 380 : 0;
      extraAnticipation += delayForAnticipation;
      const stopAt = baseDelay + reel * stepDelay + extraAnticipation;

      if (scattersSeen >= 2 && !skipAnticipation) {
        const startAntId = window.setTimeout(() => {
          if (pendingSpinRef.current && !pendingSpinRef.current.settled) {
            setAnticipationReel(reel);
          }
        }, Math.max(0, stopAt - 480));
        stopTimersRef.current.push(startAntId);
      }

      if (hasScatterInTarget) scattersSeen += 1;

      const timerId = window.setTimeout(() => {
        if (!pendingSpinRef.current || pendingSpinRef.current.settled) return;

        // Reveal stopped column symbols immediately
        setGrid((prevGrid) => {
          const next = prevGrid.map((col) => [...col]);
          next[reel] = [...targetGrid[reel]];
          return next;
        });

        setReelStopped((prev) => {
          const next = [...prev];
          next[reel] = true;
          return next;
        });

        setReelJustLanded((prev) => {
          const next = [...prev];
          next[reel] = true;
          return next;
        });

        const clearLandId = window.setTimeout(() => {
          setReelJustLanded((prev) => {
            const next = [...prev];
            next[reel] = false;
            return next;
          });
        }, 360);
        landingTimersRef.current.push(clearLandId);

        audioEngine.playReelStop(reel);

        const totalScattersUpToNow = targetGrid
          .slice(0, reel + 1)
          .flat()
          .filter((s) => s === 'scatter').length;
        if (hasScatterInTarget) {
          audioEngine.playScatterLand(totalScattersUpToNow);
        }

        if (reel === REEL_COUNT - 1) {
          finalizeSpin(() => startSpinRef.current());
        }
      }, stopAt);

      stopTimersRef.current.push(timerId);
    }
  }, [clearCycleTimer, clearSpinTimers, finalizeSpin, stopAutoWithReason]);

  startSpinRef.current = startSpin;

  const handleQuickStop = useCallback(() => {
    audioEngine.unlock();
    if (!pendingSpinRef.current || pendingSpinRef.current.settled) return;
    setPhase('stopping');
    audioEngine.playReelStop(4);
    finalizeSpin(() => startSpinRef.current());
  }, [finalizeSpin]);

  const handleDismissWinOverlay = useCallback(() => {
    audioEngine.playClick();
    setWinOverlay(null);
    winOverlayRef.current = null;
    setPhase('idle');

    const fsAutoActive =
      freeSpinAutoRef.current && latestStateRef.current.freeSpinsRemaining > 0;
    if (autoSessionRef.current !== null || fsAutoActive) {
      scheduleNextAutoIfNeeded(600, () => startSpinRef.current());
    }
  }, [scheduleNextAutoIfNeeded]);

  const handleStartAutoFreeSpins = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    freeSpinAutoRef.current = true;
    setFreeSpinAuto(true);
    setWinOverlay(null);
    winOverlayRef.current = null;
    setPhase('idle');
    showToast('Putar Otomatis Free Spin aktif!');
    window.setTimeout(() => {
      if (
        freeSpinAutoRef.current &&
        latestStateRef.current.freeSpinsRemaining > 0 &&
        phaseRef.current === 'idle' &&
        winOverlayRef.current === null
      ) {
        startSpinRef.current();
      }
    }, 320);
  }, [showToast]);

  const handleToggleFreeSpinAuto = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    if (freeSpinAutoRef.current) {
      freeSpinAutoRef.current = false;
      setFreeSpinAuto(false);
      if (autoTimerRef.current !== null && !autoSessionRef.current) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      showToast('Auto Free Spin dijeda.');
    } else if (latestStateRef.current.freeSpinsRemaining > 0) {
      freeSpinAutoRef.current = true;
      setFreeSpinAuto(true);
      showToast('Auto Free Spin aktif!');
      if (phaseRef.current === 'idle' && winOverlayRef.current === null) {
        startSpinRef.current();
      }
    }
  }, [showToast]);

  // Auto-dismiss win overlay politely during active Auto Spin or Free Spin Auto
  useEffect(() => {
    if (!winOverlay || (!autoSession && !freeSpinAuto)) return;
    const waitMs = autoSession?.config.skipWinScreens
      ? 1200
      : winOverlay.tier === 'jackpot'
        ? 3800
        : winOverlay.tier === 'mega'
          ? 2800
          : 2200;
    const id = window.setTimeout(() => {
      if (winOverlayRef.current) {
        handleDismissWinOverlay();
      }
    }, waitMs);
    return () => window.clearTimeout(id);
  }, [winOverlay, autoSession, freeSpinAuto, handleDismissWinOverlay]);

  const handleStartAuto = useCallback((config: AutoSpinConfig) => {
    audioEngine.unlock();
    audioEngine.playClick();
    const session: AutoSpinSession = {
      config,
      startBalance: latestStateRef.current.balance,
      remaining: config.count,
      completed: 0,
      netChange: 0,
    };
    setActiveModal('none');
    setAutoSession(session);
    autoSessionRef.current = session;
    if (phaseRef.current === 'idle' && winOverlayRef.current === null) {
      startSpinRef.current();
    }
  }, []);

  const handleStopAuto = useCallback(() => {
    audioEngine.playClick();
    stopAutoWithReason('Auto Spin dihentikan.');
  }, [stopAutoWithReason]);

  const handleChangeBet = useCallback((nextIndex: number) => {
    audioEngine.unlock();
    audioEngine.playClick();
    setPersisted((prev) => ({
      ...prev,
      betIndex: Math.max(0, Math.min(BET_LEVELS.length - 1, nextIndex)),
    }));
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<GameSettings>) => {
    audioEngine.unlock();
    setPersisted((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleResetBalance = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick();
    stopAutoWithReason();
    setPersisted((prev) => ({
      ...prev,
      balance: INITIAL_BALANCE,
      freeSpinsRemaining: 0,
      freeSpinTotalWin: 0,
    }));
    showToast(`Saldo virtual direset ke ${formatCredits(INITIAL_BALANCE)} kredit.`);
  }, [showToast, stopAutoWithReason]);

  const handleClearHistory = useCallback(() => {
    audioEngine.playClick();
    setPersisted((prev) => ({
      ...prev,
      history: [],
      totalSpins: 0,
      totalWinsCount: 0,
      totalBetAmount: 0,
      totalWonAmount: 0,
      biggestWin: 0,
    }));
    showToast('Riwayat permainan dibersihkan.');
  }, [showToast]);

  // Keyboard shortcuts: Space / Enter to Spin or Stop, Esc to close modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (activeModal !== 'none') setActiveModal('none');
        else if (winOverlay) handleDismissWinOverlay();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        if (activeModal !== 'none') return;
        e.preventDefault();
        if (winOverlay) {
          handleDismissWinOverlay();
        } else if (phaseRef.current === 'spinning') {
          handleQuickStop();
        } else if (phaseRef.current === 'idle') {
          startSpinRef.current();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, winOverlay, handleDismissWinOverlay, handleQuickStop]);

  // Build concise win banner line under the cabinet
  const lastWinBanner = useMemo(() => {
    if (phase === 'spinning' || phase === 'stopping') {
      return {
        text: anticipationReel !== null ? 'Menunggu Scatter ke-3...' : 'Gulungan berputar...',
        color: anticipationReel !== null ? ('emerald' as const) : ('gold' as const),
      };
    }
    if (!currentResult || currentResult.totalWin <= 0) return null;

    if (currentResult.freeSpinsAwarded > 0) {
      return {
        text: `${currentResult.scatterCount} Scatter Teratai · +${currentResult.freeSpinsAwarded} Free Spin`,
        subtext: `Menang ${formatCredits(currentResult.totalWin)} kredit`,
        color: 'emerald' as const,
      };
    }

    if (activeLineIndex !== null && currentResult.lineWins[activeLineIndex]) {
      const lw = currentResult.lineWins[activeLineIndex];
      return {
        text: `Garis #${lw.lineId}: ${lw.count}× ${SYMBOLS[lw.symbolId].name}`,
        subtext: `+${formatCredits(lw.payout)} kredit`,
        color: 'gold' as const,
      };
    }

    return {
      text: `Menang ${formatCredits(currentResult.totalWin)} kredit`,
      subtext: `${currentResult.lineWins.length} payline cocok`,
      color: 'gold' as const,
    };
  }, [phase, anticipationReel, currentResult, activeLineIndex]);

  const showWinDimming =
    phase !== 'spinning' &&
    phase !== 'stopping' &&
    Boolean(currentResult && (currentResult.lineWins.length > 0 || currentResult.scatterCount >= 3));

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-[#0b0405] text-[#faf3e0] overflow-x-hidden">
      {/* Imperial Palace Backdrop Layer */}
      <div className="fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!backdropFailed ? (
          <img
            src={ASSETS.palaceBackdrop}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="w-full h-full object-cover object-center scale-[1.02] brightness-[0.62] contrast-[1.06]"
          />
        ) : (
          <div className="w-full h-full bg-[radial-gradient(circle_at_50%_30%,#4a0d15_0%,#1c0508_55%,#090203_100%)]" />
        )}
        {/* Rich maroon/obsidian atmospheric scrim so the slot cabinet pops crisply */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a0407]/72 via-[#120305]/45 to-[#090203]/88" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(8,2,3,0.72)_100%)]" />
      </div>

      {/* Subtle warm swaying palace lanterns on wide screens */}
      <div
        className="pointer-events-none hidden lg:block fixed top-14 left-6 z-10 w-16 h-24 rounded-full bg-amber-500/25 blur-2xl animate-lantern"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none hidden lg:block fixed top-16 right-6 z-10 w-16 h-24 rounded-full bg-amber-500/25 blur-2xl animate-lantern"
        style={{ animationDelay: '1.8s' }}
        aria-hidden="true"
      />

      {/* Full-viewport HTML5 Canvas for Coins, Ember Bursts, & Palace Dust */}
      <ParticleCanvas ref={particleRef} reducedMotion={persisted.settings.reducedMotion} />

      {/* Top Navigation Bar (Clean 3-Zone Header) */}
      <header className="relative z-20 w-full max-w-[1160px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#f6d365] via-[#d49724] to-[#7c4d08] p-0.5 shadow-[0_4px_16px_rgba(246,211,101,0.3)] shrink-0">
            <div className="w-full h-full rounded-[10px] bg-[#24060a] flex items-center justify-center font-display text-lg font-extrabold text-[#ffe899]">
              龍
            </div>
          </div>
          <span className="font-display text-base sm:text-xl font-extrabold tracking-wider gold-metal-text whitespace-nowrap">
            MAHJONG SLOT
          </span>
        </div>

        {/* Zone 2: Clean single-line utility navigation */}
        <nav className="hidden sm:flex items-center gap-5 text-sm font-medium text-[#e9d7b1]">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playClick();
              setActiveModal('paytable');
            }}
            className="flex items-center gap-1.5 hover:text-[#ffe899] transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>Paytable</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playClick();
              setActiveModal('history');
            }}
            className="flex items-center gap-1.5 hover:text-[#ffe899] transition-colors whitespace-nowrap"
          >
            <History className="w-4 h-4" />
            <span>Riwayat</span>
          </button>
          <button
            type="button"
            onClick={handleResetBalance}
            className="flex items-center gap-1.5 hover:text-[#ffe899] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Saldo</span>
          </button>
        </nav>

        {/* Zone 3: Quick Audio & Settings Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Paytable"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playClick();
              setActiveModal('paytable');
            }}
            className="sm:hidden w-10 h-10 rounded-xl flex items-center justify-center bg-[#23070b]/90 border border-[#d4a644]/40 text-[#f6d365]"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Riwayat"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playClick();
              setActiveModal('history');
            }}
            className="sm:hidden w-10 h-10 rounded-xl flex items-center justify-center bg-[#23070b]/90 border border-[#d4a644]/40 text-[#f6d365]"
          >
            <History className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={persisted.settings.muted ? 'Aktifkan suara' : 'Bisukan suara'}
            onClick={() => handleUpdateSettings({ muted: !persisted.settings.muted })}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#23070b]/90 hover:bg-[#380b12] border border-[#d4a644]/40 text-[#f6d365] transition-colors"
          >
            {persisted.settings.muted ? (
              <VolumeX className="w-4 h-4 text-rose-300" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            aria-label="Pengaturan"
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playClick();
              setActiveModal('settings');
            }}
            className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#23070b]/90 hover:bg-[#380b12] border border-[#d4a644]/40 text-[#f6d365] transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Playable Stage */}
      <main className="relative z-20 flex-1 flex flex-col justify-center items-center px-3 sm:px-6 pb-5 pt-1">
        {/* Compact Imperial Subtitle Title Banner */}
        <div className="text-center mb-2.5 sm:mb-3.5">
          <h1 className="font-display text-xl sm:text-3xl font-extrabold tracking-[0.14em] gold-metal-text drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
            GOLDEN DRAGON
          </h1>
          <p className="text-[11px] sm:text-xs text-[#e5d2ad]/80 tracking-wide mt-0.5">
            Arcade Mahjong 5×3 · Kredit Virtual Tanpa Uang Asli
          </p>
        </div>

        {/* Centerpiece 5×3 Slot Machine */}
        <ReelCabinet
          grid={grid}
          reelStrips={reelStrips}
          reelStopped={reelStopped}
          reelJustLanded={reelJustLanded}
          isSpinning={phase === 'spinning' || phase === 'stopping'}
          turbo={autoSession ? autoSession.config.turbo || autoSession.config.quickSpin : persisted.settings.turbo}
          anticipationReel={anticipationReel}
          winningCoords={winningCoords}
          lineWins={currentResult?.lineWins ?? []}
          activeLineIndex={activeLineIndex}
          scatterPositions={
            currentResult && currentResult.scatterCount >= 3 ? currentResult.scatterPositions : []
          }
          showWinDimming={showWinDimming}
          freeSpinsRemaining={persisted.freeSpinsRemaining}
          freeSpinTotalWin={persisted.freeSpinTotalWin}
          freeSpinAuto={freeSpinAuto}
          onToggleFreeSpinAuto={handleToggleFreeSpinAuto}
          lastWinBanner={lastWinBanner}
        />

        {/* Arcade Control Dock */}
        <ControlDock
          balance={persisted.balance}
          betIndex={persisted.betIndex}
          totalBet={totalBet}
          displayWin={displayWin}
          phase={phase}
          autoSession={autoSession}
          freeSpinsRemaining={persisted.freeSpinsRemaining}
          turbo={autoSession ? autoSession.config.turbo : persisted.settings.turbo}
          onSpin={startSpin}
          onStop={handleQuickStop}
          onChangeBet={handleChangeBet}
          onOpenAutoModal={() => {
            audioEngine.unlock();
            audioEngine.playClick();
            setActiveModal('autospin');
          }}
          onStopAuto={handleStopAuto}
          onToggleTurbo={() => handleUpdateSettings({ turbo: !persisted.settings.turbo })}
        />

        {/* Quiet Inline Reset Helper when virtual credits drop below minimum bet */}
        {persisted.balance < BET_LEVELS[0] && persisted.freeSpinsRemaining === 0 && phase === 'idle' && (
          <div className="mt-3 flex items-center gap-3 px-4 py-2 rounded-xl bg-[#2a090e]/95 border border-[#f6d365]/60 text-xs sm:text-sm text-[#fff1b8]">
            <span>Saldo virtual habis.</span>
            <button
              type="button"
              onClick={handleResetBalance}
              className="font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
            >
              Isi Ulang {formatCredits(INITIAL_BALANCE)}
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      {activeModal === 'autospin' && (
        <AutoSpinModal
          currentBet={totalBet}
          balance={persisted.balance}
          defaultTurbo={persisted.settings.turbo}
          onStart={handleStartAuto}
          onClose={() => setActiveModal('none')}
        />
      )}
      {activeModal === 'paytable' && (
        <PaytableModal currentBet={totalBet} onClose={() => setActiveModal('none')} />
      )}
      {activeModal === 'history' && (
        <HistoryModal
          state={persisted}
          onClearHistory={handleClearHistory}
          onClose={() => setActiveModal('none')}
        />
      )}
      {activeModal === 'settings' && (
        <SettingsModal
          settings={persisted.settings}
          balance={persisted.balance}
          onUpdateSettings={handleUpdateSettings}
          onResetBalance={handleResetBalance}
          onClose={() => setActiveModal('none')}
        />
      )}

      {/* Celebratory Golden Dragon Big Win / Mega Win / Jackpot / Free Spins Popup */}
      <WinOverlay
        overlay={winOverlay}
        onDismiss={handleDismissWinOverlay}
        onStartAutoFreeSpins={handleStartAutoFreeSpins}
        onCoinTick={(step) => audioEngine.playCoinTick(step)}
      />

      {/* Non-blocking Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] px-4 py-2.5 rounded-xl bg-[#24070b]/95 border border-[#f6d365]/65 text-xs sm:text-sm font-medium text-[#fff4c7] shadow-[0_10px_28px_rgba(0,0,0,0.75)] animate-toast-up whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
