import React, { useState } from 'react';
import { Flame, Repeat, ShieldAlert, TrendingUp, Trophy, X, Zap } from 'lucide-react';
import { formatCredits } from '../game/storage';
import { AutoSpinConfig, AutoSpinOption } from '../game/types';

interface AutoSpinModalProps {
  currentBet: number;
  balance: number;
  defaultTurbo: boolean;
  onStart: (config: AutoSpinConfig) => void;
  onClose: () => void;
}

const SPIN_COUNTS: { label: string; value: AutoSpinOption }[] = [
  { label: '10', value: 10 },
  { label: '30', value: 30 },
  { label: '50', value: 50 },
  { label: '80', value: 80 },
  { label: '100', value: 100 },
  { label: '500', value: 500 },
  { label: '1000', value: 1000 },
  { label: '∞', value: -1 },
];

const SINGLE_WIN_MULTS = [0, 10, 20, 50, 100];
const PROFIT_LOSS_MULTS = [0, 20, 50, 100, 250];

export const AutoSpinModal: React.FC<AutoSpinModalProps> = ({
  currentBet,
  balance,
  defaultTurbo,
  onStart,
  onClose,
}) => {
  const [count, setCount] = useState<AutoSpinOption>(50);
  const [quickSpin, setQuickSpin] = useState(true);
  const [turbo, setTurbo] = useState(defaultTurbo);
  const [skipWinScreens, setSkipWinScreens] = useState(false);
  const [stopOnBonus, setStopOnBonus] = useState(true);
  const [stopOnSingleWinMult, setStopOnSingleWinMult] = useState(50);
  const [stopOnProfitMult, setStopOnProfitMult] = useState(0);
  const [stopOnLossMult, setStopOnLossMult] = useState(0);

  const handleConfirm = () => {
    onStart({
      count,
      turbo,
      quickSpin,
      skipWinScreens,
      stopOnBonus,
      stopOnSingleWinMult,
      stopOnProfitMult,
      stopOnLossMult,
    });
  };

  const countLabel = count === -1 ? 'Tanpa Batas' : `${count} Putaran`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Putaran Otomatis"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/78 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl border border-[#d4a644]/60 bg-gradient-to-b from-[#25070c] via-[#170508] to-[#110305] shadow-[0_26px_76px_rgba(0,0,0,0.88)] animate-modal-in overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-3.5 border-b border-[#d4a644]/25 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold tracking-wide gold-metal-text flex items-center gap-2">
              <Repeat className="w-4 h-4 text-[#f6d365]" />
              <span>Putaran Otomatis</span>
            </h2>
            <p className="text-xs text-[#d8c499]/80 mt-0.5 tabular-nums">
              Taruhan: {formatCredits(currentBet)} · Saldo: {formatCredits(balance)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup pengaturan auto spin"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#320c12] hover:bg-[#49121b] border border-[#d4a644]/35 text-[#f6d365] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Config Body */}
        <div className="p-4 sm:p-5 overflow-y-auto imperial-scroll space-y-4">
          {/* Speed Toggles */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !turbo;
                setTurbo(next);
                if (next) setQuickSpin(true);
              }}
              aria-pressed={turbo}
              className={[
                'flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all',
                turbo
                  ? 'bg-gradient-to-b from-amber-500/35 to-amber-700/25 border-[#f6d365] text-[#fff1b8] shadow-[0_0_16px_rgba(246,211,101,0.22)]'
                  : 'bg-black/35 border-[#d4a644]/22 text-[#d8c499] hover:text-white',
              ].join(' ')}
            >
              <Flame className={['w-4 h-4', turbo ? 'text-[#fde047]' : 'opacity-70'].join(' ')} />
              <span>Spin Turbo</span>
            </button>
            <button
              type="button"
              onClick={() => setQuickSpin((v) => !v)}
              aria-pressed={quickSpin}
              className={[
                'flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all',
                quickSpin
                  ? 'bg-gradient-to-b from-emerald-600/35 to-emerald-800/25 border-emerald-400/70 text-emerald-100'
                  : 'bg-black/35 border-[#d4a644]/22 text-[#d8c499] hover:text-white',
              ].join(' ')}
            >
              <Zap className={['w-4 h-4', quickSpin ? 'text-emerald-300' : 'opacity-70'].join(' ')} />
              <span>Spin Cepat</span>
            </button>
          </div>

          {/* Number of Spins Selector Grid */}
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#d8c499] mb-2">
              <span>Jumlah Putaran Otomatis</span>
              <span className="font-mono text-[#ffe899] tabular-nums">{countLabel}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SPIN_COUNTS.map((opt) => {
                const active = count === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCount(opt.value)}
                    className={[
                      'h-11 rounded-xl border font-mono text-sm sm:text-base font-bold transition-all active:scale-95 tabular-nums',
                      active
                        ? 'bg-gradient-to-b from-[#f6d365] to-[#c98b1e] border-[#fff2bf] text-[#210608] shadow-[0_4px_14px_rgba(246,211,101,0.35)]'
                        : 'bg-[#2a0a0f] hover:bg-[#3f1017] border-[#d4a644]/30 text-[#faf3e0]',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Classic Slot Toggle Switches */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setStopOnBonus((v) => !v)}
              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-black/32 border border-[#d4a644]/20 hover:border-[#d4a644]/40 transition-colors text-left"
            >
              <div>
                <div className="text-xs sm:text-sm font-semibold text-white">Berhenti saat Free Spin</div>
                <div className="text-[11px] text-[#d8c499]/70">Otomatis jeda ketika 3+ Scatter terpicu</div>
              </div>
              <span
                className={[
                  'px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0',
                  stopOnBonus ? 'bg-emerald-700 text-emerald-100' : 'bg-[#320c12] text-[#d8c499]/70',
                ].join(' ')}
              >
                {stopOnBonus ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSkipWinScreens((v) => !v)}
              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-black/32 border border-[#d4a644]/20 hover:border-[#d4a644]/40 transition-colors text-left"
            >
              <div>
                <div className="text-xs sm:text-sm font-semibold text-white">Lewati Layar Menang</div>
                <div className="text-[11px] text-[#d8c499]/70">Tutup popup Big/Mega Win otomatis lebih cepat</div>
              </div>
              <span
                className={[
                  'px-2.5 py-1 rounded-md text-[11px] font-bold shrink-0',
                  skipWinScreens ? 'bg-emerald-700 text-emerald-100' : 'bg-[#320c12] text-[#d8c499]/70',
                ].join(' ')}
              >
                {skipWinScreens ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* Advanced Stop Conditions */}
          <div className="pt-2 border-t border-[#d4a644]/20 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d8c499]/70">
              Batas Berhenti Otomatis
            </div>

            {/* Stop on Single Win */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-[#f3e6cb] font-medium">
                  <Trophy className="w-3.5 h-3.5 text-[#f6d365]" />
                  <span>Jika menang tunggal ≥</span>
                </span>
                <span className="font-mono text-[#ffe899] tabular-nums">
                  {stopOnSingleWinMult === 0
                    ? 'Nonaktif'
                    : `${stopOnSingleWinMult}× (${formatCredits(stopOnSingleWinMult * currentBet)})`}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {SINGLE_WIN_MULTS.map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setStopOnSingleWinMult(mult)}
                    className={[
                      'py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-colors',
                      stopOnSingleWinMult === mult
                        ? 'bg-[#d4a644] border-[#ffe899] text-[#1f0609]'
                        : 'bg-black/35 border-[#d4a644]/22 text-[#d8c499] hover:text-white',
                    ].join(' ')}
                  >
                    {mult === 0 ? 'Off' : `${mult}×`}
                  </button>
                ))}
              </div>
            </div>

            {/* Stop on Profit */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-[#f3e6cb] font-medium">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Jika saldo naik ≥</span>
                </span>
                <span className="font-mono text-emerald-300 tabular-nums">
                  {stopOnProfitMult === 0
                    ? 'Nonaktif'
                    : `+${formatCredits(stopOnProfitMult * currentBet)}`}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {PROFIT_LOSS_MULTS.map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setStopOnProfitMult(mult)}
                    className={[
                      'py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-colors',
                      stopOnProfitMult === mult
                        ? 'bg-emerald-600 border-emerald-300 text-white'
                        : 'bg-black/35 border-[#d4a644]/22 text-[#d8c499] hover:text-white',
                    ].join(' ')}
                  >
                    {mult === 0 ? 'Off' : `+${mult}×`}
                  </button>
                ))}
              </div>
            </div>

            {/* Stop on Loss */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-[#f3e6cb] font-medium">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  <span>Jika saldo turun ≥</span>
                </span>
                <span className="font-mono text-rose-300 tabular-nums">
                  {stopOnLossMult === 0
                    ? 'Nonaktif'
                    : `-${formatCredits(stopOnLossMult * currentBet)}`}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {PROFIT_LOSS_MULTS.map((mult) => (
                  <button
                    key={mult}
                    type="button"
                    onClick={() => setStopOnLossMult(mult)}
                    className={[
                      'py-1.5 rounded-lg border text-[11px] font-mono font-semibold transition-colors',
                      stopOnLossMult === mult
                        ? 'bg-rose-700 border-rose-300 text-white'
                        : 'bg-black/35 border-[#d4a644]/22 text-[#d8c499] hover:text-white',
                    ].join(' ')}
                  >
                    {mult === 0 ? 'Off' : `-${mult}×`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Confirm CTA */}
        <div className="p-4 border-t border-[#d4a644]/25 bg-[#120406]/90 shrink-0">
          <button
            type="button"
            disabled={balance < currentBet}
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl bg-gradient-to-b from-[#10b981] via-[#059669] to-[#047857] hover:brightness-110 disabled:opacity-45 border border-[#fef08a]/80 font-display text-sm sm:text-base font-extrabold tracking-wider text-white shadow-[0_8px_24px_rgba(16,185,129,0.35)] transition-all active:scale-[0.99]"
          >
            MULAI PUTAR OTOMATIS ({count === -1 ? '∞' : count})
          </button>
        </div>
      </div>
    </div>
  );
};
