/**
 * Zero-network procedural Web Audio synthesizer.
 * Lazily creates a single shared AudioContext on first user gesture and respects global mute state.
 */
class MechanicalAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  public enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuf && this.ctx) {
      const len = Math.floor(this.ctx.sampleRate * 0.03);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) this.ensureContext();
  }

  /**
   * Tactile mechanical switch key-thock:
   * - 18ms low-pass-filtered noise burst (1100Hz cutoff) for switch click
   * - damped triangle body thump sweeping 165Hz -> 62Hz over 45ms
   */
  public playKeyThock(pitchVariance = 0.08): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitch = 1 + (Math.random() * 2 - 1) * pitchVariance;

    // 1) Click burst
    if (this.noiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1100 * pitch, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.08, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      noise.connect(lp).connect(ng).connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.02);
    }

    // 2) Body thump
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(62 * pitch, now + 0.045);
    og.gain.setValueAtTime(0.14, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    osc.connect(og).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.052);
  }

  /** Ultra-crisp 12ms brass detent ping (2400Hz) for chakra snaps, vernier ticks, and split-flaps */
  public playDetentTick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(3.2, now);
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
    osc.connect(bp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.015);
  }
}

export const mechanicalAudio = new MechanicalAudioEngine();
