import React, { useState } from 'react';
import {
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  FREE_SPIN_AWARDS,
  FREE_SPIN_MULTIPLIER,
  INITIAL_BALANCE,
  PAYLINES,
  SYMBOL_ORDER,
  SYMBOLS,
} from '../game/config';
import { formatCredits } from '../game/storage';
import { GameSettings, HistoryEntry, PersistedGameState } from '../game/types';
import { MahjongTile } from './MahjongTile';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({
  title,
  subtitle,
  onClose,
  maxWidthClass = 'max-w-3xl',
  children,
}) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label={title}
    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className={[
        'w-full max-h-[88vh] flex flex-col rounded-2xl border border-[#d4a644]/55 bg-gradient-to-b from-[#25070c] via-[#170508] to-[#110305] shadow-[0_24px_72px_rgba(0,0,0,0.85)] animate-modal-in overflow-hidden',
        maxWidthClass,
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#d4a644]/25 shrink-0">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-wide gold-metal-text">
            {title}
          </h2>
          {subtitle && <p className="text-xs sm:text-sm text-[#d8c499]/80 mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          aria-label="Tutup jendela"
          onClick={onClose}
          className="w-9 h-9 rounded-lg flex items-center justify-center bg-[#320c12] hover:bg-[#49121b] border border-[#d4a644]/35 text-[#f6d365] transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 sm:p-5 overflow-y-auto imperial-scroll">{children}</div>
    </div>
  </div>
);

/* ── Paytable Modal ───────────────────────────────────────────────────────── */

interface PaytableModalProps {
  currentBet: number;
  onClose: () => void;
}

export const PaytableModal: React.FC<PaytableModalProps> = ({ currentBet, onClose }) => {
  const [tab, setTab] = useState<'symbols' | 'paylines' | 'rules'>('symbols');

  return (
    <ModalShell
      title="Tabel Pembayaran"
      subtitle={`Nilai hadiah dihitung dari taruhan saat ini: ${formatCredits(currentBet)} kredit virtual`}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      {/* Segmented filter tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-[#d4a644]/20 w-fit mb-4">
        {[
          { id: 'symbols', label: 'Simbol & Hadiah' },
          { id: 'paylines', label: '20 Payline' },
          { id: 'rules', label: 'Fitur Bonus' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'symbols' | 'paylines' | 'rules')}
            className={[
              'px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap',
              tab === item.id
                ? 'bg-[#d4a644] text-[#1f0609]'
                : 'text-[#d8c499] hover:text-white',
            ].join(' ')}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'symbols' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SYMBOL_ORDER.map((id) => {
            const sym = SYMBOLS[id];
            return (
              <div
                key={id}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-black/30 border border-[#d4a644]/22"
              >
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] shrink-0">
                  <MahjongTile symbolId={id} compact />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#ffe899] truncate">
                      {sym.name}
                    </h3>
                    <span className="text-xs text-[#d8c499]/70">{sym.chineseChar}</span>
                  </div>
                  <p className="text-[11px] text-[#d8c499]/75 mb-2 line-clamp-1">{sym.subtitle}</p>
                  <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-xs tabular-nums">
                    {([5, 4, 3] as const).map((cnt) => (
                      <div key={cnt} className="rounded-lg bg-[#2a0a0e]/90 border border-[#d4a644]/18 py-1 px-1.5">
                        <div className="text-[10px] text-[#d8c499]/70">{cnt}×</div>
                        <div className="font-bold text-[#fff1b8]">
                          {formatCredits(Math.round(currentBet * sym.payouts[cnt]))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'paylines' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {PAYLINES.map((line) => (
            <div
              key={line.id}
              className="rounded-xl bg-black/35 border border-[#d4a644]/20 p-2.5 flex flex-col items-center gap-1.5"
            >
              <div className="w-full flex items-center justify-between text-[11px]">
                <span className="font-mono font-bold text-[#ffe899]">#{line.id}</span>
                <span className="text-[#d8c499]/70 truncate ml-1">{line.name}</span>
              </div>
              <div className="grid grid-cols-5 gap-1 w-full">
                {[0, 1, 2].map((row) =>
                  [0, 1, 2, 3, 4].map((reel) => {
                    const active = line.rows[reel] === row;
                    return (
                      <div
                        key={`${line.id}-${row}-${reel}`}
                        className="aspect-square rounded-[3px] border border-white/10"
                        style={{
                          backgroundColor: active ? line.color : 'rgba(255,255,255,0.06)',
                        }}
                      />
                    );
                  }),
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'rules' && (
        <div className="space-y-4 text-sm text-[#f3e6cb] leading-relaxed">
          <div className="rounded-xl bg-black/30 border border-[#d4a644]/22 p-4">
            <h3 className="font-display font-bold text-[#ffe899] mb-1">Wild Giok (Pengganti)</h3>
            <p className="text-[#e7d7b5]/85">
              Simbol Wild Giok menggantikan semua simbol Mahjong reguler (Naga Emas, Phoenix, Koin Emas, Mahjong Merah, Hijau, dan Putih) untuk melengkapi kombinasi kemenangan dari kiri ke kanan. Kombinasi murni 5× Wild Giok memberikan hadiah tertinggi 50× taruhan!
            </p>
          </div>
          <div className="rounded-xl bg-black/30 border border-[#d4a644]/22 p-4">
            <h3 className="font-display font-bold text-[#ffe899] mb-1">Scatter Teratai & Putaran Gratis</h3>
            <p className="text-[#e7d7b5]/85">
              Simbol Scatter dihitung di mana saja pada papan 5×3 tanpa perlu mengikuti garis payline. Minimal 3 Scatter memicu Putaran Gratis dengan pengali kemenangan <strong className="text-emerald-300">{FREE_SPIN_MULTIPLIER}×</strong>:
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-xs tabular-nums">
              {([3, 4, 5] as const).map((cnt) => (
                <div key={cnt} className="rounded-lg bg-[#0a3627]/70 border border-emerald-400/35 p-2.5 text-center">
                  <div className="text-emerald-200 font-semibold">{cnt} Scatter</div>
                  <div className="text-white font-bold text-sm mt-0.5">{FREE_SPIN_AWARDS[cnt]} Free Spin</div>
                  <div className="text-[#ffe899] text-[11px] mt-0.5">
                    +{formatCredits(currentBet * SYMBOLS.scatter.payouts[cnt])}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-black/30 border border-[#d4a644]/22 p-4">
            <h3 className="font-display font-bold text-[#ffe899] mb-1">Catatan Kredit Virtual</h3>
            <p className="text-[#e7d7b5]/85">
              Seluruh kredit dalam permainan ini bersifat virtual murni untuk hiburan arcade. Tidak ada deposit, penarikan uang, maupun transaksi uang sungguhan. Anda dapat mereset saldo virtual kapan saja melalui menu Pengaturan atau tombol Reset Saldo.
            </p>
          </div>
        </div>
      )}
    </ModalShell>
  );
};

/* ── History Modal ────────────────────────────────────────────────────────── */

interface HistoryModalProps {
  state: PersistedGameState;
  onClearHistory: () => void;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ state, onClearHistory, onClose }) => {
  const winRate =
    state.totalSpins > 0 ? Math.round((state.totalWinsCount / state.totalSpins) * 100) : 0;

  return (
    <ModalShell
      title="Riwayat Permainan"
      subtitle="Statistik dan 50 putaran virtual terakhir yang tersimpan di perangkat ini"
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      {/* Summary KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        {[
          { label: 'Total Putaran', value: formatCredits(state.totalSpins) },
          { label: 'Tingkat Menang', value: `${winRate}%` },
          { label: 'Menang Terbesar', value: formatCredits(state.biggestWin) },
          { label: 'Total Kemenangan', value: formatCredits(state.totalWonAmount) },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl bg-black/35 border border-[#d4a644]/22 px-3 py-2.5">
            <div className="text-[11px] text-[#d8c499]/75">{kpi.label}</div>
            <div className="font-mono text-base sm:text-lg font-bold text-[#fff1b8] tabular-nums mt-0.5">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {state.history.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#d8c499]/75 border border-dashed border-[#d4a644]/25 rounded-xl">
          Belum ada riwayat putaran. Tekan SPIN untuk mulai bermain!
        </div>
      ) : (
        <>
          <div className="flex justify-end mb-2.5">
            <button
              type="button"
              onClick={onClearHistory}
              className="flex items-center gap-1.5 text-xs font-medium text-rose-300 hover:text-rose-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Hapus Riwayat</span>
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#d4a644]/22">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-black/50 text-[#d8c499]/80 text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 font-medium">Waktu</th>
                  <th className="py-2.5 px-3 font-medium">Jenis</th>
                  <th className="py-2.5 px-3 font-medium text-right">Taruhan</th>
                  <th className="py-2.5 px-3 font-medium text-right">Menang</th>
                  <th className="py-2.5 px-3 font-medium text-right">Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4a644]/12 font-mono tabular-nums">
                {state.history.map((entry: HistoryEntry) => {
                  const timeLabel = new Date(entry.timestamp).toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  });
                  const typeLabel =
                    entry.tier === 'jackpot'
                      ? 'Jackpot'
                      : entry.freeSpinsAwarded > 0
                        ? `Bonus +${entry.freeSpinsAwarded} FS`
                        : entry.isFreeSpin
                          ? 'Free Spin'
                          : entry.lineCount > 0
                            ? `${entry.lineCount} Garis`
                            : 'Putaran';

                  return (
                    <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-2.5 px-3 text-[#d8c499]/85">{timeLabel}</td>
                      <td className="py-2.5 px-3 font-sans text-[#faf3e0]">
                        {typeLabel}
                        {entry.topSymbol && entry.win > 0 && (
                          <span className="text-[#d8c499]/65 text-[11px]">
                            {' · '}
                            {SYMBOLS[entry.topSymbol].name}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right text-[#e7d7b5]/80">
                        {entry.isFreeSpin ? '0' : formatCredits(entry.bet)}
                      </td>
                      <td
                        className={[
                          'py-2.5 px-3 text-right font-semibold',
                          entry.win > 0 ? 'text-[#ffe899]' : 'text-[#d8c499]/45',
                        ].join(' ')}
                      >
                        {entry.win > 0 ? `+${formatCredits(entry.win)}` : '0'}
                      </td>
                      <td
                        className={[
                          'py-2.5 px-3 text-right',
                          entry.net > 0
                            ? 'text-emerald-300'
                            : entry.net < 0
                              ? 'text-rose-300/85'
                              : 'text-[#d8c499]/65',
                        ].join(' ')}
                      >
                        {entry.net > 0
                          ? `+${formatCredits(entry.net)}`
                          : entry.net < 0
                            ? formatCredits(entry.net)
                            : '0'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </ModalShell>
  );
};

/* ── Settings Modal ───────────────────────────────────────────────────────── */

interface SettingsModalProps {
  settings: GameSettings;
  balance: number;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetBalance: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  balance,
  onUpdateSettings,
  onResetBalance,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ModalShell
      title="Pengaturan"
      subtitle="Atur audio, kecepatan reel, dan saldo kredit virtual"
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        {/* Audio Toggle */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-black/30 border border-[#d4a644]/20">
          <div className="flex items-center gap-3">
            {settings.muted ? (
              <VolumeX className="w-5 h-5 text-rose-300 shrink-0" />
            ) : (
              <Volume2 className="w-5 h-5 text-[#f6d365] shrink-0" />
            )}
            <div>
              <div className="text-sm font-semibold text-white">Efek Suara</div>
              <div className="text-xs text-[#d8c499]/75">Suara putaran, gong Scatter, dan kemenangan</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ muted: !settings.muted })}
            className={[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
              settings.muted
                ? 'bg-[#3c0f16] text-rose-200 border border-rose-400/40'
                : 'bg-emerald-800/80 text-emerald-100 border border-emerald-300/50',
            ].join(' ')}
          >
            {settings.muted ? 'Mati' : 'Aktif'}
          </button>
        </div>

        {/* Volume Slider */}
        <div className="p-3.5 rounded-xl bg-black/30 border border-[#d4a644]/20">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-semibold text-white">Volume Audio</span>
            <span className="font-mono text-xs text-[#ffe899] tabular-nums">
              {Math.round(settings.sfxVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(settings.sfxVolume * 100)}
            disabled={settings.muted}
            onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })}
            className="w-full accent-[#f6d365] disabled:opacity-40"
          />
        </div>

        {/* Ambient Wind Chimes */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-black/30 border border-[#d4a644]/20">
          <div>
            <div className="text-sm font-semibold text-white">Musik Lonceng Istana</div>
            <div className="text-xs text-[#d8c499]/75">Melodi pentatonik lembut di latar belakang</div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ ambientEnabled: !settings.ambientEnabled })}
            className={[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
              settings.ambientEnabled
                ? 'bg-emerald-800/80 text-emerald-100 border border-emerald-300/50'
                : 'bg-[#2f0a10] text-[#d8c499] border border-[#d4a644]/30',
            ].join(' ')}
          >
            {settings.ambientEnabled ? 'Aktif' : 'Mati'}
          </button>
        </div>

        {/* Turbo Toggle */}
        <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-black/30 border border-[#d4a644]/20">
          <div>
            <div className="text-sm font-semibold text-white">Mode Putaran Cepat</div>
            <div className="text-xs text-[#d8c499]/75">Hentikan gulungan reel lebih singkat</div>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ turbo: !settings.turbo })}
            className={[
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
              settings.turbo
                ? 'bg-amber-600/35 text-[#ffe899] border border-[#f6d365]'
                : 'bg-[#2f0a10] text-[#d8c499] border border-[#d4a644]/30',
            ].join(' ')}
          >
            {settings.turbo ? 'Aktif' : 'Normal'}
          </button>
        </div>

        {/* Reset Virtual Balance */}
        <div className="p-4 rounded-xl bg-[#2a080d] border border-[#d4a644]/35">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[#ffe899]">Reset Saldo Virtual</div>
              <div className="text-xs text-[#d8c499]/80 mt-0.5 tabular-nums">
                Saldo saat ini: {formatCredits(balance)} kredit · Reset ke {formatCredits(INITIAL_BALANCE)}
              </div>
            </div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4a1019] hover:bg-[#611521] border border-[#d4a644]/45 text-xs font-semibold text-[#fff1b8] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-lg text-xs text-[#d8c499] hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetBalance();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold transition-colors"
                >
                  Ya, Reset
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="text-[11px] text-center text-[#d8c499]/60">
          Permainan arcade kredit virtual murni — tanpa deposit, tanpa penarikan, bukan judi uang asli.
        </p>
      </div>
    </ModalShell>
  );
};
