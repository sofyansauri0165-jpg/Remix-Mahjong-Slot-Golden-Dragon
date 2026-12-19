import React, { useState } from 'react';
import { SYMBOLS } from '../game/config';
import { SymbolId } from '../game/types';

interface MahjongTileProps {
  symbolId: SymbolId;
  isWinning?: boolean;
  isDimmed?: boolean;
  isLanding?: boolean;
  landingDelayMs?: number;
  compact?: boolean;
  className?: string;
}

/** Authentic 3D-beveled ivory Mahjong tiles for classic symbols (Red, Green, White, Coin). */
const CarvedMahjongSvg: React.FC<{ id: 'red' | 'green' | 'white' | 'coin' }> = ({ id }) => {
  if (id === 'red') {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="ivoryFaceRed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffef7" />
            <stop offset="55%" stopColor="#f5eedc" />
            <stop offset="100%" stopColor="#dfd1b2" />
          </linearGradient>
          <linearGradient id="crimsonInk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e11d48" />
            <stop offset="50%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        {/* Inner jade backing rim */}
        <rect x="6" y="10" width="108" height="104" rx="16" fill="#0d4a34" />
        <rect x="6" y="6" width="108" height="101" rx="15" fill="url(#ivoryFaceRed)" stroke="#e7d9b8" strokeWidth="2" />
        {/* Recessed decorative frame */}
        <rect x="14" y="13" width="92" height="87" rx="10" fill="none" stroke="#c9b48d" strokeWidth="1.5" opacity="0.7" />
        <rect x="18" y="17" width="84" height="79" rx="7" fill="none" stroke="#b91c1c" strokeWidth="1" opacity="0.22" />
        {/* Corner imperial flourishes */}
        <circle cx="22" cy="21" r="2.2" fill="#b91c1c" opacity="0.65" />
        <circle cx="98" cy="21" r="2.2" fill="#b91c1c" opacity="0.65" />
        <circle cx="22" cy="92" r="2.2" fill="#b91c1c" opacity="0.65" />
        <circle cx="98" cy="92" r="2.2" fill="#b91c1c" opacity="0.65" />
        {/* Carved 中 calligraphy */}
        <text
          x="60"
          y="74"
          textAnchor="middle"
          fontFamily="'Noto Serif SC', 'Songti SC', Georgia, serif"
          fontWeight="900"
          fontSize="66"
          fill="url(#crimsonInk)"
          style={{ filter: 'drop-shadow(0 1.5px 0 rgba(255,255,255,0.7))' }}
        >
          中
        </text>
        {/* Top glossy bone highlight */}
        <path d="M18 11 C40 8, 80 8, 102 11 C106 12, 108 18, 104 20 C82 14, 38 14, 16 20 C12 18, 14 12, 18 11Z" fill="#ffffff" opacity="0.55" />
      </svg>
    );
  }

  if (id === 'green') {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="ivoryFaceGreen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fdfef8" />
            <stop offset="55%" stopColor="#eef2e4" />
            <stop offset="100%" stopColor="#d1dec4" />
          </linearGradient>
          <linearGradient id="jadeInk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="55%" stopColor="#047857" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>
        {/* Maroon lacquer backing edge */}
        <rect x="6" y="10" width="108" height="104" rx="16" fill="#5e1620" />
        <rect x="6" y="6" width="108" height="101" rx="15" fill="url(#ivoryFaceGreen)" stroke="#d6e2cb" strokeWidth="2" />
        <rect x="14" y="13" width="92" height="87" rx="10" fill="none" stroke="#98b498" strokeWidth="1.5" opacity="0.7" />
        <rect x="18" y="17" width="84" height="79" rx="7" fill="none" stroke="#047857" strokeWidth="1" opacity="0.22" />
        <circle cx="22" cy="21" r="2.2" fill="#047857" opacity="0.65" />
        <circle cx="98" cy="21" r="2.2" fill="#047857" opacity="0.65" />
        <circle cx="22" cy="92" r="2.2" fill="#047857" opacity="0.65" />
        <circle cx="98" cy="92" r="2.2" fill="#047857" opacity="0.65" />
        {/* Carved 發 calligraphy */}
        <text
          x="60"
          y="74"
          textAnchor="middle"
          fontFamily="'Noto Serif SC', 'Songti SC', Georgia, serif"
          fontWeight="900"
          fontSize="60"
          fill="url(#jadeInk)"
          style={{ filter: 'drop-shadow(0 1.5px 0 rgba(255,255,255,0.72))' }}
        >
          發
        </text>
        <path d="M18 11 C40 8, 80 8, 102 11 C106 12, 108 18, 104 20 C82 14, 38 14, 16 20 C12 18, 14 12, 18 11Z" fill="#ffffff" opacity="0.55" />
      </svg>
    );
  }

  if (id === 'white') {
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="ivoryFaceWhite" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#edf2f7" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="cobaltRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="50%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <rect x="6" y="10" width="108" height="104" rx="16" fill="#1e3a5f" />
        <rect x="6" y="6" width="108" height="101" rx="15" fill="url(#ivoryFaceWhite)" stroke="#d8e2ec" strokeWidth="2" />
        {/* Classic White Dragon (白板) ornate rectangular border */}
        <rect x="19" y="18" width="82" height="77" rx="8" fill="none" stroke="url(#cobaltRim)" strokeWidth="6" />
        <rect x="27" y="26" width="66" height="61" rx="4" fill="none" stroke="#b9933c" strokeWidth="2" strokeDasharray="6 4" />
        {/* Corner lattice dots */}
        <rect x="16" y="15" width="9" height="9" rx="2" fill="#d4a644" />
        <rect x="95" y="15" width="9" height="9" rx="2" fill="#d4a644" />
        <rect x="16" y="89" width="9" height="9" rx="2" fill="#d4a644" />
        <rect x="95" y="89" width="9" height="9" rx="2" fill="#d4a644" />
        <text
          x="60"
          y="71"
          textAnchor="middle"
          fontFamily="'Noto Serif SC', 'Songti SC', Georgia, serif"
          fontWeight="800"
          fontSize="44"
          fill="#1e3a8a"
          opacity="0.88"
        >
          白
        </text>
        <path d="M18 11 C40 8, 80 8, 102 11 C106 12, 108 18, 104 20 C82 14, 38 14, 16 20 C12 18, 14 12, 18 11Z" fill="#ffffff" opacity="0.6" />
      </svg>
    );
  }

  // Coin (Koin Emas - 財)
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <defs>
        <radialGradient id="coinBg" cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#6f111c" />
          <stop offset="70%" stopColor="#3c080f" />
          <stop offset="100%" stopColor="#1e0306" />
        </radialGradient>
        <radialGradient id="coinGold" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fff7c2" />
          <stop offset="35%" stopColor="#f5c644" />
          <stop offset="75%" stopColor="#c48318" />
          <stop offset="100%" stopColor="#7a4c09" />
        </radialGradient>
        <linearGradient id="coinFrame" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fce49c" />
          <stop offset="50%" stopColor="#c88d26" />
          <stop offset="100%" stopColor="#85560e" />
        </linearGradient>
      </defs>
      <rect x="6" y="10" width="108" height="104" rx="16" fill="#290409" />
      <rect x="6" y="6" width="108" height="101" rx="15" fill="url(#coinBg)" stroke="url(#coinFrame)" strokeWidth="3.5" />
      {/* Secondary back coin peeking */}
      <circle cx="43" cy="64" r="24" fill="#b47b19" stroke="#f7d472" strokeWidth="2.5" opacity="0.88" />
      <circle cx="77" cy="64" r="24" fill="#9c6611" stroke="#f7d472" strokeWidth="2.5" opacity="0.88" />
      {/* Primary gleaming square-hole imperial coin */}
      <circle cx="60" cy="54" r="34" fill="url(#coinGold)" stroke="#fff0b5" strokeWidth="2.5" />
      <circle cx="60" cy="54" r="27" fill="none" stroke="#855009" strokeWidth="2" />
      {/* Square center hole */}
      <rect x="51" y="45" width="18" height="18" rx="2" fill="#3a080e" stroke="#f7d472" strokeWidth="2.2" />
      {/* Engraved compass characters */}
      <text x="60" y="39" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6d3d03" fontFamily="Georgia, serif">招</text>
      <text x="60" y="79" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6d3d03" fontFamily="Georgia, serif">財</text>
      <text x="39" y="59" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6d3d03" fontFamily="Georgia, serif">進</text>
      <text x="81" y="59" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6d3d03" fontFamily="Georgia, serif">寶</text>
      {/* Subtle coin specular shine */}
      <path d="M35 39 A28 28 0 0 1 82 35" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
};

export const MahjongTile: React.FC<MahjongTileProps> = ({
  symbolId,
  isWinning = false,
  isDimmed = false,
  isLanding = false,
  landingDelayMs = 0,
  compact = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const symbol = SYMBOLS[symbolId];
  const hasImage = Boolean(symbol.image) && !imgError;

  const isSpecial = symbolId === 'wild' || symbolId === 'scatter';
  const frameStyle =
    symbolId === 'wild'
      ? 'border-emerald-300/80 shadow-[inset_0_0_16px_rgba(16,185,129,0.45)]'
      : symbolId === 'scatter'
        ? 'border-amber-300/90 shadow-[inset_0_0_18px_rgba(245,158,11,0.5)]'
        : symbolId === 'dragon'
          ? 'border-[#f1ca63]/85 shadow-[inset_0_0_14px_rgba(241,202,99,0.3)]'
          : symbolId === 'phoenix'
            ? 'border-rose-300/75 shadow-[inset_0_0_14px_rgba(225,73,87,0.3)]'
            : 'border-transparent';

  return (
    <div
      style={isLanding ? { animationDelay: `${landingDelayMs}ms` } : undefined}
      className={[
        'relative w-full h-full flex items-center justify-center rounded-xl transition-[transform,opacity,filter] duration-200 will-change-transform',
        isLanding ? 'animate-tile-slam' : '',
        isWinning ? 'z-20 animate-win-pulse rounded-xl' : '',
        isDimmed ? 'opacity-38 saturate-[0.55] scale-[0.96]' : 'opacity-100',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {symbol.image ? (
        <div
          className={[
            'relative w-[92%] h-[92%] rounded-xl overflow-hidden border-2 bg-gradient-to-br from-[#2a0a0e] to-[#0f0406]',
            frameStyle,
          ].join(' ')}
        >
          {hasImage ? (
            <img
              src={symbol.image}
              alt={symbol.name}
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover select-none"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#4d1118] to-[#190507] text-[#f5c644]">
              <span className="font-display text-2xl sm:text-3xl font-bold">{symbol.chineseChar}</span>
              {!compact && <span className="text-[10px] font-semibold mt-0.5 text-[#faf3e0]">{symbol.name}</span>}
            </div>
          )}

          {/* Subtle glossy foil sweep for winning or high-tier symbols */}
          {(isWinning || isSpecial) && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className={[
                  'w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent',
                  isWinning ? 'animate-gold-sheen' : 'opacity-0',
                ].join(' ')}
              />
            </div>
          )}

          {/* Crisp gameplay identifier labels for Wild & Scatter so fast reels stay instantly readable */}
          {!compact && symbolId === 'wild' && (
            <span className="pointer-events-none absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-emerald-950/85 to-transparent pt-2.5 pb-0.5 text-center font-display text-[10px] sm:text-xs font-extrabold tracking-[0.18em] text-emerald-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              WILD
            </span>
          )}
          {!compact && symbolId === 'scatter' && (
            <span className="pointer-events-none absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-[#5a0b12]/88 to-transparent pt-2.5 pb-0.5 text-center font-display text-[10px] sm:text-xs font-extrabold tracking-[0.14em] text-[#ffe899] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
              SCATTER
            </span>
          )}
        </div>
      ) : (
        <div className="w-[94%] h-[94%] drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]">
          <CarvedMahjongSvg id={symbolId as 'red' | 'green' | 'white' | 'coin'} />
        </div>
      )}
    </div>
  );
};
