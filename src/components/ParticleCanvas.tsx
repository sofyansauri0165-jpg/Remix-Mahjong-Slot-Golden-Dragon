import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface ParticleBurstHandle {
  spawnWinBurst: (intensity: 'normal' | 'big' | 'mega' | 'jackpot') => void;
  spawnCoinShower: (count: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'spark' | 'coin' | 'dust';
  rot: number;
  vrot: number;
  gravity: number;
}

interface ParticleCanvasProps {
  reducedMotion: boolean;
}

/**
 * High-DPI HTML5 Canvas overlay delivering falling 3D-shaded gold coins,
 * golden/emerald ember explosions on wins, and serene palace dust motes.
 */
export const ParticleCanvas = React.forwardRef<ParticleBurstHandle, ParticleCanvasProps>(
  ({ reducedMotion }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const rafRef = useRef<number | null>(null);
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;

    useImperativeHandle(ref, () => ({
      spawnWinBurst(intensity) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const cx = w * 0.5;
        const cy = h * 0.44;
        const count =
          intensity === 'jackpot' ? 140 : intensity === 'mega' ? 96 : intensity === 'big' ? 60 : 32;
        const colors = ['#fff5cc', '#f6d365', '#e5a92a', '#10b981', '#ef4444'];

        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (2.2 + Math.random() * (intensity === 'jackpot' ? 11 : 7.5)) * (0.7 + Math.random() * 0.6);
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * Math.min(480, w * 0.6),
            y: cy + (Math.random() - 0.5) * 180,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 2.5,
            size: 2.5 + Math.random() * 4.5,
            life: 0,
            maxLife: 45 + Math.random() * 45,
            color: colors[Math.floor(Math.random() * colors.length)],
            kind: 'spark',
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.25,
            gravity: 0.14,
          });
        }
      },
      spawnCoinShower(count) {
        if (reducedRef.current) return;
        const w = window.innerWidth;
        const safeCount = Math.min(120, Math.max(8, count));
        for (let i = 0; i < safeCount; i++) {
          particlesRef.current.push({
            x: w * 0.08 + Math.random() * w * 0.84,
            y: -30 - Math.random() * 280,
            vx: (Math.random() - 0.5) * 3.2,
            vy: 3.2 + Math.random() * 4.8,
            size: 11 + Math.random() * 7,
            life: 0,
            maxLife: 130 + Math.random() * 80,
            color: '#f5c644',
            kind: 'coin',
            rot: Math.random() * Math.PI * 2,
            vrot: 0.09 + Math.random() * 0.16,
            gravity: 0.11,
          });
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener('resize', resize);

      // Seed subtle ambient drifting palace dust motes
      const seedDust = () => {
        if (reducedRef.current) return;
        for (let i = 0; i < 24; i++) {
          particlesRef.current.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -0.18 - Math.random() * 0.35,
            size: 1.2 + Math.random() * 2.1,
            life: Math.random() * 220,
            maxLife: 240 + Math.random() * 140,
            color: i % 4 === 0 ? '#34d399' : '#f6d365',
            kind: 'dust',
            rot: 0,
            vrot: 0,
            gravity: 0,
          });
        }
      };
      seedDust();

      const drawCoin = (p: Particle) => {
        const flip = Math.max(0.22, Math.abs(Math.cos(p.rot)));
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.sin(p.rot * 0.7) * 0.45);
        ctx.scale(flip, 1);

        // Outer metallic rim
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fillStyle = '#c48318';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.86, 0, Math.PI * 2);
        ctx.fillStyle = '#f8d15e';
        ctx.fill();

        // Inner square Chinese coin hole
        const hole = p.size * 0.46;
        ctx.fillStyle = '#471014';
        ctx.fillRect(-hole / 2, -hole / 2, hole, hole);

        // Specular glint
        ctx.beginPath();
        ctx.arc(-p.size * 0.28, -p.size * 0.28, p.size * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fill();
        ctx.restore();
      };

      const tick = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        const list = particlesRef.current;
        let dustCount = 0;

        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += 1;

          if (p.kind === 'dust') {
            dustCount++;
            p.x += p.vx + Math.sin(p.life * 0.025) * 0.18;
            p.y += p.vy;
            if (p.y < -10) p.y = h + 10;
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            const alpha = Math.sin((Math.min(p.life, p.maxLife) / p.maxLife) * Math.PI) * 0.42;
            if (p.life >= p.maxLife) p.life = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0.06, alpha);
            ctx.fill();
            ctx.globalAlpha = 1;
            continue;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.gravity;
          p.rot += p.vrot;

          const remaining = 1 - p.life / p.maxLife;
          if (remaining <= 0 || p.y > h + 60) {
            list.splice(i, 1);
            continue;
          }

          if (p.kind === 'coin') {
            ctx.globalAlpha = Math.min(1, remaining * 1.4);
            drawCoin(p);
            ctx.globalAlpha = 1;
          } else {
            ctx.save();
            ctx.globalAlpha = Math.max(0, remaining);
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 8;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
          }
        }

        if (!reducedRef.current && dustCount < 18) {
          particlesRef.current.push({
            x: Math.random() * w,
            y: h + 8,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -0.25 - Math.random() * 0.3,
            size: 1.4 + Math.random() * 1.8,
            life: 0,
            maxLife: 240 + Math.random() * 120,
            color: '#f6d365',
            kind: 'dust',
            rot: 0,
            vrot: 0,
            gravity: 0,
          });
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);

      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
        }
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-40 w-full h-full"
        aria-hidden="true"
      />
    );
  },
);

ParticleCanvas.displayName = 'ParticleCanvas';
