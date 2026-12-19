import React, { useEffect, useState } from 'react';
import { ASSETS } from '../game/config';
import { formatCredits } from '../game/storage';
import { WinTier } from '../game/types';

export interface WinOverlayState {
  tier: WinTier;
  amount: number;
  freeSpinsAwarded?: number;
  isFreeSpinSummary?: boolean;
  label?: string;
}

interface WinOverlayProps {
  overlay: WinOverlayState | null;
  onDismiss: () => void;
  onStartAutoFreeSpins?: () => void;
  onCoinTick: (step: number) => void;
}

export const WinOverlay: React.FC<WinOverlayProps> = ({
  overlay,
  onDismiss,
  onStartAutoFreeSpins,
  onCoinTick,
}) => {
  const [shownAmount, setShownAmount] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!overlay) {
      setShownAmount(0);
      return;
    }

    const target = overlay.amount;
    if (target <= 0) {
      setShownAmount(0);
      return;
    }

    const durationMs = overlay.tier === 'jackpot' ? 2200 : overlay.tier === 'mega' ? 1600 : 1200;
    const startTime = performance.now();
    let frameId = 0;
    let lastTickStep = -1;

    const animate = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShownAmount(Math.round(target * eased));

      const step = Math.floor(progress * 12);
      if (step !== lastTickStep && progress < 1) {
        lastTickStep = step;
        onCoinTick(step);
      }

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setShownAmount(target);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [overlay, onCoinTick]);

  if (!overlay) return null;

  const isJackpot = overlay.tier === 'jackpot';
  const isFreeSpinTrigger = Boolean(overlay.freeSpinsAwarded && overlay.freeSpinsAwarded > 0);
  const titleText = overlay.label
    ? overlay.label
    : overlay.isFreeSpinSummary
      ? 'Bonus Putaran Gratis Selesai'
      : isJackpot
        ? 'JACKPOT NAGA EMAS'
        : overlay.tier === 'mega'
          ? 'KEMENANGAN MEGA'
          : isFreeSpinTrigger
            ? 'PUTARAN GRATIS'
            : 'KEMENANGAN BESAR';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titleText}
      onClick={onDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-sm"
    >
      {/* Subtle rotating golden radial rays behind dragon */}
      <div
        className="pointer-events-none absolute w-[680px] h-[680px] rounded-full opacity-35 animate-dragon-aura"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(246,211,101,0.45) 0deg 10deg, transparent 10deg 24deg)',
          maskImage: 'radial-gradient(circle, black 10%, transparent 70%)',
          WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 70%)',
        }}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl overflow-hidden border-2 border-[#f6d365] bg-gradient-to-b from-[#2f070c] via-[#190407] to-[#110304] shadow-[0_30px_90px_rgba(0,0,0,0.85),0_0_60px_rgba(246,211,101,0.35)] animate-modal-in text-center"
      >
        {/* Cinematic Golden Dragon Header Banner */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-[#1a0407]">
          {!imgError ? (
            <img
              src={ASSETS.jackpotDragon}
              alt="Naga Emas Kekaisaran"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#5a1018] via-[#2b060a] to-[#0f0204]">
              <span className="font-display text-6xl font-bold gold-metal-text">龍</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#190407] via-[#190407]/30 to-transparent" />
        </div>

        {/* Celebration Readout */}
        <div className="px-6 pb-6 -mt-8 relative z-10">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-wider gold-metal-text drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            {titleText}
          </h2>

          {overlay.amount > 0 && (
            <div className="mt-3 font-mono text-4xl sm:text-5xl font-bold text-[#fff5cc] tabular-nums drop-shadow-[0_0_24px_rgba(246,211,101,0.75)]">
              +{formatCredits(shownAmount)}
            </div>
          )}

          {isFreeSpinTrigger && (
            <div className="mt-3 text-sm sm:text-base font-semibold text-emerald-300">
              +{overlay.freeSpinsAwarded} Putaran Gratis dengan Pengali 2×
            </div>
          )}

          <p className="mt-2 text-xs text-[#d8c499]/75">Kredit virtual ditambahkan ke saldo permainan</p>

          {isFreeSpinTrigger && onStartAutoFreeSpins ? (
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onStartAutoFreeSpins}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-b from-[#10b981] to-[#047857] border border-[#fef08a]/80 text-white font-display text-sm font-extrabold tracking-wider hover:brightness-110 transition-all active:scale-95 shadow-[0_6px_20px_rgba(16,185,129,0.4)]"
              >
                Putar Otomatis
              </button>
              <button
                type="button"
                onClick={onDismiss}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-b from-[#f6d365] to-[#c48318] text-[#220709] font-display text-sm font-extrabold tracking-wider hover:brightness-110 transition-all active:scale-95 shadow-[0_6px_20px_rgba(246,211,101,0.35)]"
              >
                Putar Manual
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onDismiss}
              className="mt-5 px-8 py-2.5 rounded-xl bg-gradient-to-b from-[#f6d365] to-[#c48318] text-[#220709] font-display text-sm font-extrabold tracking-wider hover:brightness-110 transition-all active:scale-95 shadow-[0_6px_20px_rgba(246,211,101,0.35)]"
            >
              Lanjutkan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
