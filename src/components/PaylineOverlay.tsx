import React from 'react';
import { PAYLINES, REEL_COUNT, ROW_COUNT } from '../game/config';
import { LineWin } from '../game/types';

interface PaylineOverlayProps {
  lineWins: LineWin[];
  activeIndex: number | null;
}

/**
 * Draws luminous SVG payline trajectories connecting exact cell centers
 * inside the 5×3 reel matrix during win celebrations.
 */
export const PaylineOverlay: React.FC<PaylineOverlayProps> = ({ lineWins, activeIndex }) => {
  if (!lineWins.length) return null;

  const visibleWins =
    activeIndex !== null && lineWins[activeIndex] ? [lineWins[activeIndex]] : lineWins.slice(0, 6);

  return (
    <svg
      viewBox="0 0 500 300"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-30 w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <filter id="paylineGlow" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {visibleWins.map((win) => {
        const payline = PAYLINES.find((p) => p.id === win.lineId);
        if (!payline) return null;
        const pts = payline.rows
          .map((row, reel) => {
            const x = (reel + 0.5) * (500 / REEL_COUNT);
            const y = (row + 0.5) * (300 / ROW_COUNT);
            return `${x},${y}`;
          })
          .join(' ');

        const winningPts = win.positions
          .map(({ reel, row }) => {
            const x = (reel + 0.5) * (500 / REEL_COUNT);
            const y = (row + 0.5) * (300 / ROW_COUNT);
            return `${x},${y}`;
          })
          .join(' ');

        return (
          <g key={win.lineId} filter="url(#paylineGlow)">
            {/* Subtle full line guide */}
            <polyline
              points={pts}
              fill="none"
              stroke={win.lineColor}
              strokeWidth="2.5"
              strokeOpacity="0.28"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Glowing active matching run */}
            <polyline
              points={winningPts}
              fill="none"
              stroke={win.lineColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.92"
            />
            <polyline
              points={winningPts}
              fill="none"
              stroke="#fff8db"
              strokeWidth="2.2"
              strokeDasharray="10 14"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-payline-dash"
            />
          </g>
        );
      })}
    </svg>
  );
};
