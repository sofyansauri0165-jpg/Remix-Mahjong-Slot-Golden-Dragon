import { WinTier } from './types';

/**
 * Procedural Web Audio synthesizer tailored to an imperial Chinese Mahjong arcade machine.
 * Zero external audio files required; unlocks gracefully on first user interaction.
 */
class ImperialAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.75;
  private ambientTimer: number | null = null;
  private ambientEnabled = false;
  private pentatonicStep = 0;

  private readonly pentatonicHz = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  public configure(muted: boolean, volume: number, ambientEnabled: boolean): void {
    this.muted = muted;
    this.volume = Math.max(0, Math.min(1, volume));
    this.ambientEnabled = ambientEnabled;
    this.syncAmbient();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    this.syncAmbient();
  }

  private syncAmbient(): void {
    if (this.ambientEnabled && !this.muted) {
      if (this.ambientTimer === null && typeof window !== 'undefined') {
        this.ambientTimer = window.setInterval(() => {
          if (this.muted || !this.ambientEnabled) return;
          this.playAmbientChime();
        }, 2800);
      }
    } else if (this.ambientTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private playAmbientChime(): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running' || this.muted) return;
    const now = ctx.currentTime;
    const freq = this.pentatonicHz[this.pentatonicStep % this.pentatonicHz.length] * (this.pentatonicStep % 3 === 0 ? 1 : 2);
    this.pentatonicStep = (this.pentatonicStep + (Math.random() > 0.45 ? 1 : 2)) % this.pentatonicHz.length;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const peak = 0.035 * this.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.5);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0,
    endFreq?: number,
  ): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    const vol = Math.max(0.0001, gainPeak * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.018, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Crisp jade tap for UI controls. */
  public playClick(): void {
    this.playTone(760, 0.07, 'triangle', 0.14, 0, 520);
  }

  /** Warm mahogany reel spin start sweep + wooden click. */
  public playSpinStart(): void {
    this.playTone(220, 0.12, 'triangle', 0.18, 0, 420);
    this.playTone(330, 0.16, 'sine', 0.11, 0.05, 190);
  }

  /** Authentic carved ivory Mahjong tile clack when each column locks in. */
  public playReelStop(reelIndex: number): void {
    const base = 175 + reelIndex * 22;
    this.playTone(base, 0.08, 'triangle', 0.24, 0, base * 0.58);
    this.playTone(base * 4.2, 0.045, 'square', 0.045, 0, base * 2.1);
  }

  /** Resonant golden temple chime when a Scatter lands on a reel. */
  public playScatterLand(count: number): void {
    const noteIdx = Math.min(count + 2, this.pentatonicHz.length - 1);
    const freq = this.pentatonicHz[noteIdx] * 1.5;
    this.playTone(freq, 0.45, 'sine', 0.19, 0);
    this.playTone(freq * 1.5, 0.6, 'triangle', 0.09, 0.04);
    this.playTone(freq * 0.5, 0.65, 'sine', 0.1, 0);
  }

  /** Crisp metallic coin tick during animated win roll-ups. */
  public playCoinTick(step = 0): void {
    const pitch = 1040 + (step % 7) * 95;
    this.playTone(pitch, 0.065, 'sine', 0.085, 0, pitch * 1.12);
  }

  /** Pentatonic celebratory motif scaled to win tier. */
  public playWin(tier: WinTier): void {
    if (tier === 'none') return;
    if (tier === 'normal') {
      [523.25, 659.25, 783.99].forEach((hz, i) => {
        this.playTone(hz, 0.28, 'triangle', 0.16, i * 0.07);
      });
      return;
    }

    if (tier === 'big') {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((hz, i) => {
        this.playTone(hz, 0.36, 'triangle', 0.18, i * 0.075);
        this.playTone(hz * 2, 0.24, 'sine', 0.06, i * 0.075 + 0.02);
      });
      return;
    }

    // Mega & Jackpot: full imperial dragon gong + cascading pentatonic fanfare
    this.playTone(98, 1.35, 'sawtooth', 0.14, 0, 72);
    this.playTone(147, 1.25, 'triangle', 0.16, 0.02, 110);
    const notes = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    notes.forEach((hz, i) => {
      this.playTone(hz, 0.48, 'triangle', 0.18, 0.08 + i * 0.075);
      this.playTone(hz * 1.5, 0.34, 'sine', 0.07, 0.1 + i * 0.075);
    });
    if (tier === 'jackpot') {
      this.playTone(1318.5, 0.9, 'sine', 0.16, 0.72);
      this.playTone(1567.98, 1.1, 'triangle', 0.14, 0.85);
    }
  }

  /** Ceremonial gong + ascending bell fanfare for Free Spins trigger. */
  public playFreeSpinTrigger(): void {
    this.playTone(110, 1.4, 'sawtooth', 0.12, 0, 86);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((hz, i) => {
      this.playTone(hz, 0.55, 'sine', 0.16, i * 0.09);
    });
  }

  public dispose(): void {
    if (this.ambientTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const audioEngine = new ImperialAudioEngine();
