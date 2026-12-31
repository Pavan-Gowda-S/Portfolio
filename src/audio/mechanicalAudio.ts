/**
 * Zero-network procedural Web Audio engine — "Machined Obsidian & Antique Brass Sanctuary".
 * Lazily creates a single shared AudioContext + soft master compressor on first user gesture.
 * All cues are tuned for clear audibility on both laptop and mobile speakers without clipping.
 */
class MechanicalAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private droneNodes: { osc1: OscillatorNode; osc2: OscillatorNode; gain: GainNode } | null = null;
  public enabled = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master compressor + gain bus keeps every cue crisp, warm, and loud enough on laptop speakers
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, this.ctx.currentTime);
      comp.knee.setValueAtTime(18, this.ctx.currentTime);
      comp.ratio.setValueAtTime(4, this.ctx.currentTime);
      comp.attack.setValueAtTime(0.004, this.ctx.currentTime);
      comp.release.setValueAtTime(0.18, this.ctx.currentTime);

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.85, this.ctx.currentTime);

      comp.connect(master);
      master.connect(this.ctx.destination);
      this.masterGain = comp as unknown as GainNode;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.noiseBuf && this.ctx) {
      const len = Math.floor(this.ctx.sampleRate * 0.045);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }

    return this.ctx;
  }

  private getDest(): AudioNode | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    return this.masterGain ?? ctx.destination;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
      this.startAmbientDrone();
    } else {
      this.stopAmbientDrone();
    }
  }

  /** Warm subtle sanctum ambient pad (low A1 + A2 fifth-filtered drone) */
  private startAmbientDrone(): void {
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest || this.droneNodes) return;

    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(190, now);
    lp.Q.setValueAtTime(1.2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.032, now + 1.4);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(55, now); // A1

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(82.41, now); // E2 (open sacred fifth)

    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(dest);

    osc1.start(now);
    osc2.start(now);
    this.droneNodes = { osc1, osc2, gain: g };
  }

  private stopAmbientDrone(): void {
    if (!this.droneNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const { osc1, osc2, gain } = this.droneNodes;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      osc1.stop(now + 0.4);
      osc2.stop(now + 0.4);
    } catch {
      // ignore if already stopped
    }
    this.droneNodes = null;
  }

  /**
   * Sacred Brass Welcome Chime — played immediately when toggling Audio ON
   * so visitors hear a rich harmonic bronze bell confirming the sound engine is live.
   */
  public playWelcomeChime(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    const partials = [
      { freq: 293.66, amp: 0.16, dur: 1.25, delay: 0 }, // D4
      { freq: 440.0, amp: 0.13, dur: 1.1, delay: 0.055 }, // A4
      { freq: 587.33, amp: 0.11, dur: 0.95, delay: 0.11 }, // D5
      { freq: 880.0, amp: 0.06, dur: 0.85, delay: 0.16 }, // A5 shimmer
    ];

    for (const p of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now + p.delay);
      osc.frequency.exponentialRampToValueAtTime(p.freq * 0.996, now + p.delay + p.dur);

      g.gain.setValueAtTime(0.0001, now + p.delay);
      g.gain.linearRampToValueAtTime(p.amp, now + p.delay + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.delay + p.dur);

      osc.connect(g).connect(dest);
      osc.start(now + p.delay);
      osc.stop(now + p.delay + p.dur + 0.04);
    }
  }

  /** Subtle machined-brass hover tick for top navigation buttons & cards */
  public playHoverTick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.025);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.Q.setValueAtTime(2.2, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(bp).connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Resonant bronze navigation chime + tactile tap when clicking a top nav link */
  public playNavBell(stepIndex = 0): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    // Pentatonic brass scale matching the obsidian & gold aesthetic
    const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
    const baseFreq = scale[Math.abs(stepIndex) % scale.length];

    // 1) Tactile click thock
    this.playKeyThock(0.05);

    // 2) Warm bell harmonic
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.45);

    // 3) Octave sparkle
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2, now);
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.045, now + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc2.connect(g2).connect(dest);
    osc2.start(now);
    osc2.stop(now + 0.26);
  }

  /**
   * Satisfying tactile PBT mechanical switch key-thock:
   * - 24ms low-pass-filtered noise burst for switch click
   * - punchy damped triangle body thump sweeping 185Hz -> 62Hz
   */
  public playKeyThock(pitchVariance = 0.08): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest) return;
    const now = ctx.currentTime;
    const pitch = 1 + (Math.random() * 2 - 1) * pitchVariance;

    if (this.noiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1400 * pitch, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
      noise.connect(lp).connect(ng).connect(dest);
      noise.start(now);
      noise.stop(now + 0.028);
    }

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(62 * pitch, now + 0.055);
    og.gain.setValueAtTime(0.36, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.062);
    osc.connect(og).connect(dest);
    osc.start(now);
    osc.stop(now + 0.068);
  }

  /** Crisp antique-brass detent tick for chakra snaps, vernier ticks, and split-flaps */
  public playDetentTick(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const dest = this.getDest();
    if (!ctx || !dest) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2200, now);
    osc.frequency.exponentialRampToValueAtTime(1600, now + 0.018);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2000, now);
    bp.Q.setValueAtTime(2.6, now);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    osc.connect(bp).connect(g).connect(dest);
    osc.start(now);
    osc.stop(now + 0.026);
  }
}

export const mechanicalAudio = new MechanicalAudioEngine();
