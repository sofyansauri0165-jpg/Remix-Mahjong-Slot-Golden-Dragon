import React from 'react';
import { Pause, Repeat } from 'lucide-react';
import { FREE_SPIN_MULTIPLIER, REEL_COUNT, ROW_COUNT } from '../game/config';
import { formatCredits } from '../game/storage';
import { GridCoord, LineWin, SymbolId } from '../game/types';
import { MahjongTile } from './MahjongTile';
import { PaylineOverlay } from './PaylineOverlay';

interface ReelCabinetProps {
  grid: SymbolId[][];
  reelStrips: SymbolId[][];
  reelStopped: boolean[];
  reelJustLanded: boolean[];
  isSpinning: boolean;
  turbo: boolean;
  anticipationReel: number | null;
  winningCoords: Set<string>;
  lineWins: LineWin[];
  activeLineIndex: number | null;
  scatterPositions: GridCoord[];
  showWinDimming: boolean;
  freeSpinsRemaining: number;
  freeSpinTotalWin: number;
  freeSpinAuto: boolean;
  onToggleFreeSpinAuto: () => void;
  lastWinBanner: {
    text: string;
    subtext?: string;
    color?: 'gold' | 'emerald';
  } | null;
}

export const ReelCabinet: React.FC<ReelCabinetProps> = ({
  grid,
  reelStrips,
  reelStopped,
  reelJustLanded,
  isSpinning,
  turbo,
  anticipationReel,
  winningCoords,
  lineWins,
  activeLineIndex,
  scatterPositions,
  showWinDimming,
  freeSpinsRemaining,
  freeSpinTotalWin,
  freeSpinAuto,
  onToggleFreeSpinAuto,
  lastWinBanner,
}) => {
  const scatterSet = new Set(scatterPositions.map((p) => `${p.reel}-${p.row}`));

  return (
    <div className="relative w-full max-w-[940px] mx-auto">
      {/* Free Spin Active Strip (appears gracefully when Free Spins are active) */}
      {freeSpinsRemaining > 0 && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#064e3b]/95 via-[#0b5d44]/95 to-[#064e3b]/95 border border-[#f5c644]/75 shadow-[0_6px_22px_rgba(16,185,129,0.28)]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="font-display text-sm sm:text-base font-bold tracking-wide text-[#ffe899]">
              Putaran Gratis Aktif
            </span>
            <span className="text-xs sm:text-sm text-emerald-100 tabular-nums">
              Sisa: <strong className="text-white">{freeSpinsRemaining}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-emerald-400/60">·</span>
            <span className="text-xs sm:text-sm text-emerald-100">
              Pengali: <strong className="text-[#ffe899]">{FREE_SPIN_MULTIPLIER}×</strong>
            </span>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-emerald-100">
            <span className="tabular-nums">
              Total Bonus: <strong className="text-[#ffe899]">{formatCredits(freeSpinTotalWin)}</strong>
            </span>
            <button
              type="button"
              onClick={onToggleFreeSpinAuto}
              className={[
                'px-3 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap active:scale-95',
                freeSpinAuto
                  ? 'bg-rose-800/90 hover:bg-rose-700 border-rose-300/80 text-white shadow-[0_0_12px_rgba(244,63,94,0.35)]'
                  : 'bg-gradient-to-b from-[#f6d365] to-[#c98b1e] hover:brightness-110 border-[#fff2bf] text-[#210608]',
              ].join(' ')}
            >
              {freeSpinAuto ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span>Jeda Auto</span>
                </>
              ) : (
                <>
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Auto Spin</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Outer Imperial Lacquered Cabinet Frame */}
      <div className="relative rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 imperial-frame">
        {/* Ornate antique gold corner brackets */}
        <span className="pointer-events-none absolute top-1.5 left-1.5 w-6 h-6 border-t-2 border-l-2 border-[#f6d365]/80 rounded-tl-lg" />
        <span className="pointer-events-none absolute top-1.5 right-1.5 w-6 h-6 border-t-2 border-r-2 border-[#f6d365]/80 rounded-tr-lg" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-6 h-6 border-b-2 border-l-2 border-[#f6d365]/80 rounded-bl-lg" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-6 h-6 border-b-2 border-r-2 border-[#f6d365]/80 rounded-br-lg" />

        {/* Inner golden bezel + emerald felt reel bed */}
        <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-[#d4a644]/55 bg-gradient-to-b from-[#06241a] via-[#0a3627] to-[#051d15] shadow-[inset_0_10px_30px_rgba(0,0,0,0.75)]">
          {/* Top/Bottom ambient depth vignette across reels */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black/60 to-transparent z-20" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/60 to-transparent z-20" />

          {/* Payline SVG Overlay */}
          <PaylineOverlay lineWins={lineWins} activeIndex={activeLineIndex} />

          {/* 5 Columns × 3 Rows Matrix */}
          <div className="relative grid grid-cols-5 gap-1.5 sm:gap-2.5 p-2 sm:p-3">
            {Array.from({ length: REEL_COUNT }, (_, reelIdx) => {
              const columnSpinning = isSpinning && !reelStopped[reelIdx];
              const isAnticipating = columnSpinning && anticipationReel === reelIdx;
              const columnSymbols = grid[reelIdx];
              const strip = reelStrips[reelIdx] || columnSymbols;

              return (
                <div
                  key={reelIdx}
                  className={[
                    'relative rounded-lg sm:rounded-xl overflow-hidden bg-gradient-to-b from-black/45 via-black/15 to-black/45 border border-[#d4a644]/22',
                    isAnticipating ? 'animate-scatter-anticipation z-10' : '',
                  ].join(' ')}
                >
                  {/* Gold hairline separator shine */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[#f6d365]/25 to-transparent z-10" />

                  {/* Aspect-ratio container matching exact 3 square rows */}
                  <div className="relative grid grid-rows-3 gap-1 sm:gap-1.5 p-0.5 sm:p-1 aspect-[1/3]">
                    {!columnSpinning ? (
                      Array.from({ length: ROW_COUNT }, (__, rowIdx) => {
                        const coordKey = `${reelIdx}-${rowIdx}`;
                        const isWinning = winningCoords.has(coordKey) || scatterSet.has(coordKey);
                        const isDimmed = showWinDimming && !isWinning;

                        return (
                          <div key={rowIdx} className="relative w-full h-full flex items-center justify-center">
                            <MahjongTile
                              symbolId={columnSymbols[rowIdx]}
                              isWinning={isWinning}
                              isDimmed={isDimmed}
                              isLanding={reelJustLanded[reelIdx]}
                              landingDelayMs={rowIdx * 24}
                            />
                          </div>
                        );
                      })
                    ) : (
                      /* Spinning vertical reel strip (mathematically seamless double loop) */
                      <div className="absolute inset-0 overflow-hidden">
                        <div
                          className={[
                            'flex flex-col w-full',
                            turbo ? 'animate-reel-spin-fast' : 'animate-reel-spin',
                          ].join(' ')}
                          style={{
                            height: `${((strip.length * 2) / ROW_COUNT) * 100}%`,
                            filter: 'blur(1.2px) brightness(1.06)',
                          }}
                        >
                          {[...strip, ...strip].map((symId, i) => (
                            <div
                              key={`${reelIdx}-s-${i}`}
                              className="w-full shrink-0 flex items-center justify-center p-1 sm:p-1.5"
                              style={{ height: `${100 / (strip.length * 2)}%` }}
                            >
                              <MahjongTile symbolId={symId} compact />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status / Win Ticker Ribbon integrated neatly at bottom lip of cabinet */}
        <div className="mt-2 min-h-[28px] flex items-center justify-center text-center px-3">
          {lastWinBanner ? (
            <div
              className={[
                'flex flex-wrap items-center justify-center gap-x-2 text-xs sm:text-sm font-semibold tracking-wide',
                lastWinBanner.color === 'emerald' ? 'text-emerald-300' : 'text-[#ffe38f]',
              ].join(' ')}
            >
              <span>{lastWinBanner.text}</span>
              {lastWinBanner.subtext && (
                <>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span className="text-[#faf3e0]/85 font-normal">{lastWinBanner.subtext}</span>
                </>
              )}
            </div>
          ) : (
            <div className="text-[11px] sm:text-xs text-[#d8c499]/75 tracking-wide">
              20 Payline Aktif · 3+ Scatter Teratai memicu Putaran Gratis 2×
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
