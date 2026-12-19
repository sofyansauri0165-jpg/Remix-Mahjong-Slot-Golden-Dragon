import React from 'react';
import {
  Minus,
  Plus,
  Repeat,
  RotateCw,
  Square,
  Zap,
} from 'lucide-react';
import { BET_LEVELS } from '../game/config';
import { formatCredits } from '../game/storage';
import { AutoSpinSession, SpinPhase } from '../game/types';

interface ControlDockProps {
  balance: number;
  betIndex: number;
  totalBet: number;
  displayWin: number;
  phase: SpinPhase;
  autoSession: AutoSpinSession | null;
  freeSpinsRemaining: number;
  turbo: boolean;
  onSpin: () => void;
  onStop: () => void;
  onChangeBet: (nextIndex: number) => void;
  onOpenAutoModal: () => void;
  onStopAuto: () => void;
  onToggleTurbo: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  balance,
  betIndex,
  totalBet,
  displayWin,
  phase,
  autoSession,
  freeSpinsRemaining,
  turbo,
  onSpin,
  onStop,
  onChangeBet,
  onOpenAutoModal,
  onStopAuto,
  onToggleTurbo,
}) => {
  const isSpinning = phase === 'spinning' || phase === 'stopping';
  const isAutoActive = autoSession !== null;
  const canAdjustBet = phase === 'idle' && !isAutoActive && freeSpinsRemaining === 0;

  const autoProgressPct =
    autoSession && autoSession.config.count > 0
      ? Math.min(100, Math.round((autoSession.completed / autoSession.config.count) * 100))
      : 0;

  return (
    <div className="relative w-full max-w-[940px] mx-auto mt-3 sm:mt-4">
      <div className="rounded-2xl bg-gradient-to-b from-[#23070b]/95 via-[#170508]/95 to-[#0f0305]/95 border border-[#d4a644]/40 overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {/* Live Auto Spin Status Ribbon (authentic online slot HUD bar) */}
        {autoSession && (
          <div className="relative bg-gradient-to-r from-[#063628]/95 via-[#094a36]/95 to-[#063628]/95 border-b border-emerald-400/35 px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-100 font-medium tabular-nums">
              <Repeat className="w-3.5 h-3.5 text-[#ffe899] animate-spin" />
              <span>
                Auto:{' '}
                <strong className="text-white">
                  {autoSession.remaining === -1
                    ? `${autoSession.completed} / ∞`
                    : `${autoSession.completed} / ${autoSession.config.count}`}
                </strong>
              </span>
              <span aria-hidden="true" className="text-emerald-400/50">·</span>
              <span className="text-emerald-200/90">
                {autoSession.config.turbo ? 'Turbo' : autoSession.config.quickSpin ? 'Cepat' : 'Normal'}
              </span>
            </div>

            <div className="flex items-center gap-3 tabular-nums">
              <span
                className={[
                  'font-mono font-semibold',
                  autoSession.netChange > 0
                    ? 'text-[#ffe899]'
                    : autoSession.netChange < 0
                      ? 'text-rose-300'
                      : 'text-emerald-100/80',
                ].join(' ')}
              >
                Sesi:{' '}
                {autoSession.netChange > 0
                  ? `+${formatCredits(autoSession.netChange)}`
                  : formatCredits(autoSession.netChange)}
              </span>
              <button
                type="button"
                onClick={onStopAuto}
                className="px-2 py-0.5 rounded bg-rose-800/90 hover:bg-rose-700 border border-rose-300/60 text-white text-[11px] font-semibold transition-colors"
              >
                Hentikan
              </button>
            </div>

            {/* Thin progress bar for finite auto spin sessions */}
            {autoSession.config.count > 0 && (
              <div className="absolute bottom-0 inset-x-0 h-[2px] bg-black/40">
                <div
                  className="h-full bg-gradient-to-r from-[#f6d365] to-emerald-300 transition-[width] duration-300"
                  style={{ width: `${autoProgressPct}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Main 3-Zone Control Row */}
        <div className="px-3 sm:px-5 py-3 sm:py-3.5 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
          {/* Left Zone: Balance & Bet Meters */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-3 sm:gap-5">
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-[#d8c499]/80">Saldo Kredit</div>
              <div className="font-mono text-base sm:text-xl font-bold text-[#fff1b8] tabular-nums leading-tight truncate">
                {formatCredits(balance)}
              </div>
            </div>

            <div className="h-8 w-px bg-[#d4a644]/25 shrink-0" aria-hidden="true" />

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                aria-label="Kurangi taruhan"
                disabled={!canAdjustBet || betIndex <= 0}
                onClick={() => onChangeBet(Math.max(0, betIndex - 1))}
                className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#320c12] hover:bg-[#49121b] border border-[#d4a644]/40 text-[#f6d365] disabled:opacity-35 transition-colors active:scale-95"
              >
                <Minus className="w-4 h-4" />
              </button>
              <div className="min-w-[64px] text-center">
                <div className="text-[11px] font-medium text-[#d8c499]/80">Taruhan</div>
                <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums leading-tight">
                  {formatCredits(totalBet)}
                </div>
              </div>
              <button
                type="button"
                aria-label="Tambah taruhan"
                disabled={!canAdjustBet || betIndex >= BET_LEVELS.length - 1}
                onClick={() => onChangeBet(Math.min(BET_LEVELS.length - 1, betIndex + 1))}
                className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#320c12] hover:bg-[#49121b] border border-[#d4a644]/40 text-[#f6d365] disabled:opacity-35 transition-colors active:scale-95"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Zone: AUTO + Oversized SPIN/STOP + Turbo */}
          <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={isAutoActive ? onStopAuto : onOpenAutoModal}
              className={[
                'h-11 sm:h-12 px-3.5 sm:px-4 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 active:scale-95',
                isAutoActive
                  ? 'bg-emerald-800/90 border-emerald-300 text-emerald-100 shadow-[0_0_18px_rgba(16,185,129,0.45)]'
                  : 'bg-[#2b0a0f] hover:bg-[#3f0e16] border-[#d4a644]/45 text-[#f6e4b5]',
              ].join(' ')}
            >
              <Repeat className={['w-4 h-4', isAutoActive ? 'animate-spin' : ''].join(' ')} />
              <span className="tabular-nums">
                {autoSession
                  ? autoSession.remaining === -1
                    ? 'AUTO ∞'
                    : `AUTO ${autoSession.remaining}`
                  : 'AUTO'}
              </span>
            </button>

            <button
              type="button"
              onClick={isSpinning ? onStop : onSpin}
              aria-label={isSpinning ? 'Hentikan putaran' : 'Putar slot'}
              className={[
                'relative w-20 h-20 sm:w-[88px] sm:h-[88px] rounded-full flex flex-col items-center justify-center border-2 transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#f6d365]/60 shrink-0',
                isSpinning
                  ? 'bg-gradient-to-b from-[#991b1b] via-[#7f1d1d] to-[#450a0a] border-[#fde047] shadow-[0_8px_24px_rgba(0,0,0,0.6),0_0_24px_rgba(239,68,68,0.5)]'
                  : freeSpinsRemaining > 0
                    ? 'bg-gradient-to-b from-[#10b981] via-[#047857] to-[#064e3b] border-[#fef08a] shadow-[0_8px_26px_rgba(0,0,0,0.6),0_0_26px_rgba(16,185,129,0.55)]'
                    : 'bg-gradient-to-b from-[#e11d48] via-[#9f1239] to-[#580819] border-[#f6d365] animate-spin-cta hover:brightness-110',
              ].join(' ')}
            >
              <span className="pointer-events-none absolute inset-1.5 rounded-full border border-[#fff2bf]/45" />
              {isSpinning ? (
                <>
                  <Square className="w-6 h-6 fill-[#ffe899] text-[#ffe899]" />
                  <span className="font-display text-[11px] font-bold tracking-wider text-[#ffe899] mt-0.5">
                    STOP
                  </span>
                </>
              ) : (
                <>
                  <RotateCw className="w-6 h-6 text-[#fff5cc] stroke-[2.5]" />
                  <span className="font-display text-xs sm:text-[13px] font-extrabold tracking-widest text-[#fff5cc] mt-0.5">
                    {freeSpinsRemaining > 0 ? 'GRATIS' : 'SPIN'}
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              {(isSpinning || isAutoActive) && (
                <button
                  type="button"
                  onClick={() => {
                    if (isAutoActive) onStopAuto();
                    if (isSpinning) onStop();
                  }}
                  aria-label="Stop"
                  className="h-11 sm:h-12 px-3 rounded-xl border border-rose-400/60 bg-rose-950/90 hover:bg-rose-900 text-rose-100 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors active:scale-95 whitespace-nowrap"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>STOP</span>
                </button>
              )}

              <button
                type="button"
                onClick={onToggleTurbo}
                aria-pressed={turbo}
                title={turbo ? 'Mode cepat aktif' : 'Aktifkan putaran cepat'}
                className={[
                  'h-11 sm:h-12 px-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-1 transition-colors whitespace-nowrap active:scale-95',
                  turbo
                    ? 'bg-amber-600/30 border-[#f6d365] text-[#ffe899]'
                    : 'bg-[#2b0a0f] hover:bg-[#3f0e16] border-[#d4a644]/40 text-[#d8c499]',
                ].join(' ')}
              >
                <Zap className={['w-4 h-4', turbo ? 'fill-[#ffe899] text-[#ffe899]' : ''].join(' ')} />
                <span className="hidden sm:inline">Cepat</span>
              </button>
            </div>
          </div>

          {/* Right Zone: Total Win Counter */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            <span className="md:hidden text-xs font-medium text-[#d8c499]/80">Total Kemenangan</span>
            <div className="text-right">
              <div className="hidden md:block text-[11px] font-medium text-[#d8c499]/80">
                Total Kemenangan
              </div>
              <div
                className={[
                  'font-mono text-lg sm:text-2xl font-bold tabular-nums leading-tight transition-colors',
                  displayWin > 0 ? 'gold-metal-text drop-shadow-[0_0_12px_rgba(246,211,101,0.45)]' : 'text-[#d8c499]/55',
                ].join(' ')}
              >
                {displayWin > 0 ? `+${formatCredits(displayWin)}` : '0'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
