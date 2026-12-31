/**
 * SANCTUM ACOUSTICS — 100% Procedural Web Audio DSP Engine for PAVAN.DEV
 * Zero external audio files. Tuned harmoniously to D Dorian / D Minor Pentatonic.
 * Signal chain:
 *   [SFX Bus + Ambient Bus] -> Stereo Hall Convolver Reverb (wet/dry sends)
 *     -> Warm Low-Shelf / High-Shelf EQ -> DynamicsCompressor -> Master Gain -> destination
 */

export type SectionMood =
  | 'hero'
  | 'home'
  | 'morph'
  | 'chakra'
  | 'about'
  | 'projects'
  | 'skills'
  | 'journey'
  | 'achievements'
  | 'wins'
  | 'contact'
  | 'loop-bridge';

// Unified D Dorian / D Minor Pentatonic palette
const SCALE = {
  D2: 73.42,
  A2: 110.0,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
} as const;

const CHIME_NOTES = [SCALE.A4, SCALE.C5, SCALE.D5, SCALE.E5];
const LOADING_NOTES = [SCALE.D4, SCALE.E4, SCALE.A4, SCALE.C5, SCALE.D5];
const PROJECT_NOTES = [SCALE.D4, SCALE.E4, SCALE.A4, SCALE.D5];

const MOOD_CUTOFF: Record<string, number> = {
  hero: 480,
  home: 480,
  morph: 260,
  chakra: 260,
  about: 260,
  projects: 380,
  skills: 340,
  journey: 300,
  achievements: 300,
  wins: 300,
  contact: 280,
  'loop-bridge': 440,
};

const MAX_SFX_VOICES = 12;
const DEFAULT_MASTER_VOLUME = 0.58; // Guaranteed >= 50% audible baseline on open

export class SanctumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambientBus: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;

  private ambientStarted = false;
  private ambientInterval: number | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private ambientLfo: OscillatorNode | null = null;

  // Continuous velocity-mapped bearing noise (Chakra & Projects)
  private bearingSrc: AudioBufferSourceNode | null = null;
  private bearingFilter: BiquadFilterNode | null = null;
  private bearingGain: GainNode | null = null;
  private bearingStopTimer: number | null = null;
  private lastChakraDetentAngle = 0;

  // Continuous Loop Bridge shimmer state
  private loopWindSrc: AudioBufferSourceNode | null = null;
  private loopWindFilter: BiquadFilterNode | null = null;
  private loopWindGain: GainNode | null = null;
  private lastLoopSparkleIdx = -1;

  // State & guardrails (AUTO-ON by default on site open!)
  public enabled = true;
  public explicitlyMuted = false;
  public masterVolume = DEFAULT_MASTER_VOLUME;
  private tier: 1 | 2 | 3 = 1;
  private activeVoices = 0;
  private cooldowns = new Map<string, number>();
  private listeners = new Set<(enabled: boolean) => void>();
  private visibilityBound = false;
  private unlockBound = false;

  public subscribe(fn: (enabled: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emitState(): void {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  public setQualityTier(tier: 1 | 2 | 3): void {
    this.tier = tier;
  }

  public getContextState(): AudioContextState | 'uninitialized' {
    return this.ctx ? this.ctx.state : 'uninitialized';
  }

  private bindVisibility(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      if (document.hidden) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.15);
        window.setTimeout(() => {
          if (document.hidden && this.ctx && this.ctx.state === 'running') {
            void this.ctx.suspend();
          }
        }, 170);
      } else if (this.enabled) {
        void this.ctx.resume().then(() => {
          if (!this.ctx || !this.masterGain) return;
          const t = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(t);
          this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), t);
          this.masterGain.gain.linearRampToValueAtTime(this.masterVolume, t + 0.25);
        });
      }
    });
  }

  /**
   * Attempts immediate autoplay on site open (works where browser permits it)
   * and binds a one-time pointerdown/keydown/touchstart/wheel unlock so audio
   * activates automatically on the very first interaction without clicking Mute.
   */
  public installAutoUnlock(onFirstUnlock?: () => void): void {
    if (this.unlockBound || typeof window === 'undefined') return;
    this.unlockBound = true;

    const tryBoot = (isGesture: boolean) => {
      if (this.explicitlyMuted) return;
      this.enabled = true;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const activate = () => {
        if (this.explicitlyMuted) return;
        this.startAmbientSoundtrack();
        if (isGesture) {
          this.playSanctumIgnition();
        }
        this.emitState();
        onFirstUnlock?.();
      };
      if (ctx.state === 'running') {
        activate();
        cleanup();
      } else if (isGesture) {
        void ctx.resume().then(() => {
          activate();
          cleanup();
        });
      }
    };

    const onGesture = () => tryBoot(true);

    const cleanup = () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('touchstart', onGesture);
      window.removeEventListener('wheel', onGesture);
    };

    // Immediate attempt on page open
    tryBoot(false);

    // Fallback instant unlock on first gesture
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
    window.addEventListener('touchstart', onGesture, { passive: true });
    window.addEventListener('wheel', onGesture, { passive: true });
  }

  /** Creates a lush procedural stereo Hall Impulse Response */
  private buildHallImpulse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * durationSec);
    const impulse = ctx.createBuffer(2, len, rate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Soft early reflections + smooth exponential hall tail
        const early = i < rate * 0.04 ? (i % Math.floor(rate * 0.009) === 0 ? 0.55 : 0.18) : 1.0;
        const env = Math.pow(1 - t, 2.7) * early;
        const n = Math.random() * 2 - 1;
        // Gentle air absorption darkening over time
        lp = lp + (0.28 - t * 0.16) * (n - lp);
        data[i] = lp * env * 0.9;
      }
    }
    return impulse;
  }

  private buildNoiseBuffers(ctx: AudioContext): void {
    const len = Math.floor(ctx.sampleRate * 2.0);
    // White noise
    const white = ctx.createBuffer(1, len, ctx.sampleRate);
    const wd = white.getChannelData(0);
    for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
    this.whiteNoiseBuf = white;

    // Pink noise (Paul Kellet refined filter)
    const pink = ctx.createBuffer(1, len, ctx.sampleRate);
    const pd = pink.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    this.pinkNoiseBuf = pink;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Studio Master Chain:
      // [SFX + Ambient] -> Convolver Reverb (wet send) -> Low/High Shelf EQ -> Compressor -> Master Gain -> destination
      const sfxBus = ctx.createGain();
      sfxBus.gain.setValueAtTime(1.0, ctx.currentTime);

      const ambientBus = ctx.createGain();
      ambientBus.gain.setValueAtTime(1.0, ctx.currentTime);

      const lowShelf = ctx.createBiquadFilter();
      lowShelf.type = 'lowshelf';
      lowShelf.frequency.setValueAtTime(140, ctx.currentTime);
      lowShelf.gain.setValueAtTime(2.0, ctx.currentTime);

      const highShelf = ctx.createBiquadFilter();
      highShelf.type = 'highshelf';
      highShelf.frequency.setValueAtTime(4200, ctx.currentTime);
      highShelf.gain.setValueAtTime(-1.5, ctx.currentTime);

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(20, ctx.currentTime);
      comp.ratio.setValueAtTime(4.5, ctx.currentTime);
      comp.attack.setValueAtTime(0.004, ctx.currentTime);
      comp.release.setValueAtTime(0.18, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(Math.max(0.5, this.masterVolume), ctx.currentTime);

      // Wet Hall Convolver Send
      const reverb = ctx.createConvolver();
      reverb.buffer = this.buildHallImpulse(ctx, this.tier === 3 ? 0.9 : 2.2);
      const reverbWet = ctx.createGain();
      reverbWet.gain.setValueAtTime(this.tier === 3 ? 0.22 : 0.34, ctx.currentTime);

      // Dry & wet routing
      sfxBus.connect(lowShelf);
      ambientBus.connect(lowShelf);
      sfxBus.connect(reverb);
      ambientBus.connect(reverb);
      reverb.connect(reverbWet);
      reverbWet.connect(lowShelf);

      lowShelf.connect(highShelf);
      highShelf.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.sfxBus = sfxBus;
      this.ambientBus = ambientBus;
      this.reverbNode = reverb;
      this.reverbSendGain = reverbWet;
      this.masterGain = masterGain;

      this.buildNoiseBuffers(ctx);
      this.bindVisibility();
    }

    if (this.ctx.state === 'suspended' && this.enabled && !document.hidden) {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private canFire(key: string, cooldownMs: number): boolean {
    if (!this.enabled) return false;
    if (this.activeVoices >= MAX_SFX_VOICES) return false;
    const now = performance.now();
    const last = this.cooldowns.get(key) ?? 0;
    if (now - last < cooldownMs) return false;
    this.cooldowns.set(key, now);
    return true;
  }

  private trackVoice(node: AudioScheduledSourceNode, extraCleanup?: () => void): void {
    this.activeVoices++;
    node.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      try {
        node.disconnect();
      } catch {
        // noop
      }
      extraCleanup?.();
    };
  }

  /** Smooth -2.5dB sidechain duck on Ambient Bus for 400ms during hero SFX */
  private duckAmbient(): void {
    if (!this.ctx || !this.ambientBus) return;
    const now = this.ctx.currentTime;
    const g = this.ambientBus.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.1, g.value), now);
    g.linearRampToValueAtTime(0.75, now + 0.045); // ~ -2.5dB
    g.exponentialRampToValueAtTime(1.0, now + 0.45);
  }

  private makePanner(ctx: AudioContext, panValue: number): AudioNode {
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(Math.max(-1, Math.min(1, panValue)), ctx.currentTime);
      return p;
    }
    return ctx.createGain();
  }

  // =========================================================================
  // PUBLIC CONTROLS
  // =========================================================================

  public async enableWithSound(playIgnition = true): Promise<boolean> {
    this.explicitlyMuted = false;
    this.enabled = true;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    this.startAmbientSoundtrack();
    if (playIgnition) {
      this.playSanctumIgnition();
    } else {
      this.playSoundToggle(true);
    }
    this.emitState();
    return true;
  }

  public async toggle(): Promise<boolean> {
    if (!this.enabled) {
      this.explicitlyMuted = false;
      this.enabled = true;
      const ctx = this.ensureContext();
      if (!ctx) return false;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.5, this.masterVolume), now);
      }
      this.startAmbientSoundtrack();
      this.playSoundToggle(true);
      this.emitState();
      return true;
    } else {
      this.playSoundToggle(false);
      this.explicitlyMuted = true;
      this.enabled = false;
      this.stopContinuousSounds();
      this.stopAmbientSoundtrack();
      this.emitState();
      return false;
    }
  }

  public muteSilently(): void {
    this.explicitlyMuted = true;
    this.enabled = false;
    this.stopContinuousSounds();
    this.stopAmbientSoundtrack();
    this.emitState();
  }

  private stopContinuousSounds(): void {
    if (this.bearingGain && this.ctx) {
      this.bearingGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
    }
    if (this.loopWindGain && this.ctx) {
      this.loopWindGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05);
    }
  }

  // =========================================================================
  // 1. PLEASANT BACKGROUND SOUNDTRACK & SECTION MOOD MORPHING
  // =========================================================================

  public startAmbientSoundtrack(): void {
    if (this.ambientStarted || !this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientBus) return;
    this.ambientStarted = true;

    const now = ctx.currentTime;
    const masterPad = ctx.createGain();
    masterPad.gain.setValueAtTime(0.0001, now);
    masterPad.gain.exponentialRampToValueAtTime(0.24, now + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);
    filter.Q.setValueAtTime(1.2, now);
    this.ambientFilter = filter;

    masterPad.connect(filter);
    filter.connect(this.ambientBus);

    // Layer A: Warm Tanpura-inspired D2 + A2 foundation
    const tanpuraDefs: Array<{ freq: number; type: OscillatorType; gain: number; pan: number }> = [
      { freq: SCALE.D2, type: 'sine', gain: 0.24, pan: -0.18 },
      { freq: SCALE.A2, type: 'triangle', gain: 0.14, pan: 0.18 },
      // Layer B: Velvet Atmospheric Pad (D3 + A3 + E4)
      { freq: SCALE.D3, type: 'sine', gain: 0.11, pan: -0.35 },
      { freq: SCALE.A3, type: 'sine', gain: 0.08, pan: 0.35 },
      { freq: SCALE.E4, type: 'sine', gain: 0.032, pan: 0.08 },
    ];

    for (const def of tanpuraDefs) {
      const osc = ctx.createOscillator();
      osc.type = def.type;
      osc.frequency.setValueAtTime(def.freq, now);
      osc.detune.setValueAtTime((Math.random() - 0.5) * 4, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(def.gain, now);
      const pan = this.makePanner(ctx, def.pan);
      osc.connect(g).connect(pan).connect(masterPad);
      osc.start(now);
      this.ambientOscs.push(osc);
    }

    // Slow breathing 0.07Hz LFO modulating filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.07, now);
    lfoGain.gain.setValueAtTime(58, now);
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start(now);
    this.ambientLfo = lfo;

    // Layer C: Generative Golden Harmonics (every 6.5s - 10.5s)
    const scheduleNext = () => {
      const delay = 6500 + Math.random() * 4000;
      this.ambientInterval = window.setTimeout(() => {
        if (this.enabled && !document.hidden) {
          this.playGenerativeBell();
        }
        if (this.ambientStarted) scheduleNext();
      }, delay);
    };
    scheduleNext();
  }

  private playGenerativeBell(): void {
    const ctx = this.ctx;
    if (!ctx || !this.ambientBus || !this.enabled) return;
    const now = ctx.currentTime;
    const freq = CHIME_NOTES[Math.floor(Math.random() * CHIME_NOTES.length)];
    const pan = this.makePanner(ctx, (Math.random() - 0.5) * 1.1);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(g).connect(pan).connect(this.ambientBus);
    osc.start(now);
    osc.stop(now + 3.3);
    this.trackVoice(osc);
  }

  public stopAmbientSoundtrack(): void {
    if (!this.ambientStarted) return;
    this.ambientStarted = false;
    if (this.ambientInterval !== null) {
      window.clearTimeout(this.ambientInterval);
      this.ambientInterval = null;
    }
    const now = this.ctx?.currentTime ?? 0;
    for (const osc of this.ambientOscs) {
      try {
        osc.stop(now + 0.25);
      } catch {
        // noop
      }
    }
    this.ambientOscs = [];
    if (this.ambientLfo) {
      try {
        this.ambientLfo.stop(now + 0.25);
      } catch {
        // noop
      }
      this.ambientLfo = null;
    }
  }

  public setSectionMood(sectionId: string): void {
    if (!this.ctx || !this.ambientFilter) return;
    const target = MOOD_CUTOFF[sectionId] ?? 340;
    const now = this.ctx.currentTime;
    this.ambientFilter.frequency.cancelScheduledValues(now);
    this.ambientFilter.frequency.setValueAtTime(Math.max(120, this.ambientFilter.frequency.value), now);
    this.ambientFilter.frequency.linearRampToValueAtTime(target, now + 1.5);
  }

  // =========================================================================
  // 2. LOADING SEQUENCE
  // =========================================================================

  public playLoadingTick(progress: number): void {
    if (!this.canFire('loading', 110)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const idx = Math.min(LOADING_NOTES.length - 1, Math.floor(Math.max(0, Math.min(0.99, progress)) * LOADING_NOTES.length));
    const freq = LOADING_NOTES[idx];

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.06, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.18);
    this.trackVoice(osc);
  }

  public playLoadingComplete(): void {
    this.playSanctumIgnition();
  }

  // =========================================================================
  // 3. WEBSITE ENTRY / LIGHTS CONVERGING — SANCTUM IGNITION
  // =========================================================================

  public playSanctumIgnition(): void {
    if (!this.canFire('ignition', 600)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    this.duckAmbient();

    // Phase 1: Golden-air whoosh sweeping inward
    if (this.pinkNoiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.pinkNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.setValueAtTime(1.4, now);
      bp.frequency.setValueAtTime(260, now);
      bp.frequency.exponentialRampToValueAtTime(3400, now + 0.62);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime(0.22, now + 0.28);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      noise.connect(bp).connect(ng).connect(this.sfxBus);
      noise.start(now);
      noise.stop(now + 0.76);
      this.trackVoice(noise);
    }

    // Phase 2: Velvety obsidian sub-bloom + D-add9 golden harmonic chime
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(SCALE.D2, now + 0.25);
    sub.frequency.exponentialRampToValueAtTime(55, now + 1.4);
    sg.gain.setValueAtTime(0.0001, now + 0.25);
    sg.gain.linearRampToValueAtTime(0.26, now + 0.29);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
    sub.connect(sg).connect(this.sfxBus);
    sub.start(now + 0.25);
    sub.stop(now + 1.6);
    this.trackVoice(sub);

    const chord = [SCALE.D4, SCALE.A4, SCALE.E5, SCALE.D5];
    chord.forEach((f, i) => {
      const t = now + 0.34 + i * 0.04;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const pan = this.makePanner(ctx, (i - 1.5) * 0.28);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.45);
      osc.connect(g).connect(pan).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 1.5);
      this.trackVoice(osc);
    });
  }

  // =========================================================================
  // 4. HERO PORTRAIT SCATTER & REASSEMBLY
  // =========================================================================

  public playPortraitScatter(): void {
    if (!this.canFire('scatter', 280)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const grains = [587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 880];
    grains.forEach((freq, i) => {
      const t = now + i * 0.028;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const pan = this.makePanner(ctx, (Math.random() - 0.5) * 1.4);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g).connect(pan).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.16);
      this.trackVoice(osc);
    });

    if (this.whiteNoiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.whiteNoiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2200, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.09, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      noise.connect(hp).connect(ng).connect(this.sfxBus);
      noise.start(now);
      noise.stop(now + 0.25);
      this.trackVoice(noise);
    }
  }

  public playPortraitReassemble(): void {
    if (!this.canFire('reassemble', 320)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(SCALE.D3, now + 0.52);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.58);
    this.trackVoice(osc);
  }

  // =========================================================================
  // 5. HOYSALA CHAKRA VAULT SEQUENCE
  // =========================================================================

  private ensureBearingLoop(ctx: AudioContext): void {
    if (this.bearingSrc || !this.pinkNoiseBuf || !this.sfxBus) return;
    const src = ctx.createBufferSource();
    src.buffer = this.pinkNoiseBuf;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(140, ctx.currentTime);
    filter.Q.setValueAtTime(2.0, ctx.currentTime);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);

    src.connect(filter).connect(g).connect(this.sfxBus);
    src.start();
    this.bearingSrc = src;
    this.bearingFilter = filter;
    this.bearingGain = g;
  }

  public updateChakraRotation(angularVelocityDeg: number, currentAngleDeg = 0): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.ensureBearingLoop(ctx);
    const speed = Math.min(1, Math.abs(angularVelocityDeg) / 140);
    if (this.bearingGain && this.bearingFilter) {
      const now = ctx.currentTime;
      this.bearingGain.gain.setTargetAtTime(speed * 0.11 + 0.0001, now, 0.06);
      this.bearingFilter.frequency.setTargetAtTime(90 + speed * 160, now, 0.06);
    }
    if (this.bearingStopTimer !== null) window.clearTimeout(this.bearingStopTimer);
    this.bearingStopTimer = window.setTimeout(() => {
      if (this.bearingGain && this.ctx) {
        this.bearingGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.07);
      }
    }, 110);

    // Gear detent every 15 degrees
    if (Math.abs(currentAngleDeg - this.lastChakraDetentAngle) >= 15) {
      this.lastChakraDetentAngle = currentAngleDeg;
      this.playDetentTick(1800, 0.055);
    }
  }

  public playVaultUnlock(): void {
    if (!this.canFire('vault-unlock', 500)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    this.duckAmbient();

    // Heavy machined brass deadbolt clunk
    const freqs = [145, 390];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.55, now + 0.12);
      g.gain.setValueAtTime(idx === 0 ? 0.24 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(g).connect(this.sfxBus!);
      osc.start(now);
      osc.stop(now + 0.17);
      this.trackVoice(osc);
    });

    // Crisp pneumatic stone release hiss
    if (this.whiteNoiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.whiteNoiseBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1600, now + 0.08);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now + 0.08);
      ng.gain.linearRampToValueAtTime(0.11, now + 0.1);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      noise.connect(hp).connect(ng).connect(this.sfxBus);
      noise.start(now + 0.08);
      noise.stop(now + 0.28);
      this.trackVoice(noise);
    }
  }

  public playLotusApexOpen(): void {
    if (!this.canFire('lotus-open', 600)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const stone = ctx.createOscillator();
    const sg = ctx.createGain();
    stone.type = 'triangle';
    stone.frequency.setValueAtTime(SCALE.A2, now);
    stone.frequency.exponentialRampToValueAtTime(68, now + 0.45);
    sg.gain.setValueAtTime(0.14, now);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    stone.connect(sg).connect(this.sfxBus);
    stone.start(now);
    stone.stop(now + 0.5);
    this.trackVoice(stone);

    [SCALE.D4, SCALE.A4].forEach((f) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(g).connect(this.sfxBus!);
      osc.start(now);
      osc.stop(now + 1.15);
      this.trackVoice(osc);
    });
  }

  public playSanctuaryDoorsOpen(): void {
    if (!this.canFire('sanctuary-open', 700)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    this.duckAmbient();

    const chord = [SCALE.D3, SCALE.A3, SCALE.D4, SCALE.E4];
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const pan = this.makePanner(ctx, (idx - 1.5) * 0.25);
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.03);
      g.gain.setValueAtTime(0.0001, now + idx * 0.03);
      g.gain.linearRampToValueAtTime(idx < 2 ? 0.09 : 0.075, now + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
      osc.connect(g).connect(pan).connect(this.sfxBus!);
      osc.start(now + idx * 0.03);
      osc.stop(now + 1.72);
      this.trackVoice(osc);
    });
  }

  // =========================================================================
  // 6. ABOUT SECTION — FLOATING ANCIENT COINS
  // =========================================================================

  public playCoinAmbientClink(): void {
    if (!this.canFire('coin-ambient', 1800)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const pan = this.makePanner(ctx, (Math.random() - 0.5) * 1.4);

    const partials: Array<[number, number, number]> = [
      [2640, 0.025, 0.32],
      [4180, 0.014, 0.22],
      [SCALE.D5, 0.02, 0.38],
    ];
    for (const [freq, amp, dur] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g).connect(pan).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + dur + 0.03);
      this.trackVoice(osc);
    }
  }

  public playCoinTouch(): void {
    if (!this.canFire('coin-touch', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const partials: Array<[number, number, number]> = [
      [1760, 0.08, 0.45],
      [3520, 0.045, 0.32],
      [5280, 0.022, 0.18],
    ];
    for (const [freq, amp, dur] of partials) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + dur + 0.03);
      this.trackVoice(osc);
    }
  }

  // =========================================================================
  // 7. PROJECTS — ORBITAL CAROUSEL & TURNTABLE CHAKRA
  // =========================================================================

  public updateProjectTurn(velocity: number): void {
    this.updateChakraRotation(velocity * 0.65, 0);
  }

  public playProjectLock(index: number): void {
    if (!this.canFire('project-lock', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Weighty magnetic brass detent thump
    const thump = ctx.createOscillator();
    const tg = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(110, now);
    thump.frequency.exponentialRampToValueAtTime(65, now + 0.08);
    tg.gain.setValueAtTime(0.22, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    thump.connect(tg).connect(this.sfxBus);
    thump.start(now);
    thump.stop(now + 0.11);
    this.trackVoice(thump);

    // Pitch-stepped D-pentatonic chime for projects 01..04
    const freq = PROJECT_NOTES[Math.abs(index) % PROJECT_NOTES.length];
    const bell = ctx.createOscillator();
    const bg = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq, now);
    bg.gain.setValueAtTime(0.0001, now);
    bg.gain.linearRampToValueAtTime(0.095, now + 0.01);
    bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    bell.connect(bg).connect(this.sfxBus);
    bell.start(now);
    bell.stop(now + 0.45);
    this.trackVoice(bell);
  }

  // =========================================================================
  // 8. SKILLS — 3D MECHANICAL KEYBOARD ("CREAMY LUBED PBT THOCK")
  // =========================================================================

  public playKeyPress(keyIndex = 0, isWideModifier = false): void {
    if (!this.canFire('key-press', 55)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const pitchShift = isWideModifier ? 1.0 : 0.94 + ((Math.abs(keyIndex) % 8) / 7) * 0.16;

    // 1) Tactile switch click (bandpass noise 1350Hz)
    if (this.whiteNoiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.whiteNoiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((isWideModifier ? 1050 : 1350) * pitchShift, now);
      bp.Q.setValueAtTime(1.8, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.24, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + (isWideModifier ? 0.02 : 0.014));
      noise.connect(bp).connect(ng).connect(this.sfxBus);
      noise.start(now);
      noise.stop(now + 0.026);
      this.trackVoice(noise);
    }

    // 2) Rich damped keycap body thock
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    const startF = (isWideModifier ? 130 : 175) * pitchShift;
    const endF = (isWideModifier ? 48 : 62) * pitchShift;
    const dur = isWideModifier ? 0.058 : 0.048;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + dur);
    og.gain.setValueAtTime(isWideModifier ? 0.42 : 0.34, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.012);
    osc.connect(og).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + dur + 0.018);
    this.trackVoice(osc);
  }

  public playKeyLock(): void {
    if (!this.canFire('key-lock', 90)) return;
    this.playDetentTick(2100, 0.09);
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(SCALE.A4, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.3);
    this.trackVoice(osc);
  }

  // =========================================================================
  // 9. JOURNEY — VERNIER CHRONOMETER & FOLIOS
  // =========================================================================

  public playVernierTick(yearIndex = 0): void {
    if (!this.canFire('vernier', 65)) return;
    this.playDetentTick(2950 + (yearIndex % 5) * 90, 0.085);
  }

  public playFolioOpen(): void {
    if (!this.canFire('folio', 140)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    if (this.pinkNoiseBuf) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.pinkNoiseBuf;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 0.14);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      noise.connect(lp).connect(ng).connect(this.sfxBus);
      noise.start(now);
      noise.stop(now + 0.18);
      this.trackVoice(noise);
    }
    this.playDetentTick(1850, 0.06);
  }

  // =========================================================================
  // 10. WINS — SPLIT-FLAP, 3D MEDALLIONS & TOKEN TRAY
  // =========================================================================

  public playSplitFlapClack(): void {
    if (!this.canFire('split-flap', 48)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.018);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.025);
    this.trackVoice(osc);
    this.playDetentTick(1800, 0.055);
  }

  public playMedallionFlip(): void {
    if (!this.canFire('medallion', 140)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1174.66, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.22);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.39);
    this.trackVoice(osc);
  }

  public playTokenTick(): void {
    if (!this.canFire('token', 65)) return;
    this.playDetentTick(2350, 0.06);
  }

  // =========================================================================
  // 11. CONTACT — COPY, RESUME & TRANSMIT
  // =========================================================================

  public playCopySuccess(): void {
    if (!this.canFire('copy', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    [SCALE.A4, SCALE.D5].forEach((f, i) => {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(g).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.41);
      this.trackVoice(osc);
    });
  }

  public playDispatchTransmit(): void {
    if (!this.canFire('transmit', 400)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    this.duckAmbient();

    const sweep = ctx.createOscillator();
    const sg = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(220, now);
    sweep.frequency.exponentialRampToValueAtTime(880, now + 0.25);
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(0.09, now + 0.06);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    sweep.connect(sg).connect(this.sfxBus);
    sweep.start(now);
    sweep.stop(now + 0.3);
    this.trackVoice(sweep);

    // Antique-brass wax-seal stamp thump + resolution chord
    const t = now + 0.25;
    this.playKeyPress(0, true);
    [SCALE.D4, SCALE.A4, SCALE.D5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.03);
      g.gain.setValueAtTime(0.0001, t + i * 0.03);
      g.gain.linearRampToValueAtTime(0.1, t + i * 0.03 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(g).connect(this.sfxBus!);
      osc.start(t + i * 0.03);
      osc.stop(t + 1.2);
      this.trackVoice(osc);
    });
  }

  // =========================================================================
  // 12. UNIVERSAL HOVER, TOUCH & TOGGLE
  // =========================================================================

  public playDetentTick(freq = 2400, gain = 0.08): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const bp = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, now);
    bp.Q.setValueAtTime(2.6, now);
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);
    osc.connect(bp).connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.02);
    this.trackVoice(osc);
  }

  public playHoverTick(): void {
    if (!this.canFire('hover', 45)) return;
    this.playDetentTick(2800, 0.045);
  }

  public playTouchClick(): void {
    if (!this.canFire('touch', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.02);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.028);
    this.trackVoice(osc);
  }

  public playSoundToggle(isOn: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;
    const notes = isOn ? [SCALE.D4, SCALE.A4, SCALE.D5] : [SCALE.A3, SCALE.D3];
    notes.forEach((f, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(isOn ? 0.13 : 0.08, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (isOn ? 0.65 : 0.25));
      osc.connect(g).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + (isOn ? 0.68 : 0.28));
      this.trackVoice(osc);
    });
  }

  // =========================================================================
  // 13. INFINITE LOOP BRIDGE — ETHEREAL ASCENSION
  // =========================================================================

  public updateLoopBridgeAudio(progress: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.pinkNoiseBuf) return;

    if (!this.loopWindSrc) {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(1.5, ctx.currentTime);
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      src.connect(filter).connect(g).connect(this.sfxBus);
      src.start();
      this.loopWindSrc = src;
      this.loopWindFilter = filter;
      this.loopWindGain = g;
    }

    const now = ctx.currentTime;
    const active = progress >= 0.25 && progress <= 0.98;
    if (!active) {
      this.loopWindGain?.gain.setTargetAtTime(0.0001, now, 0.08);
      this.lastLoopSparkleIdx = -1;
      return;
    }

    const norm = Math.max(0, Math.min(1, (progress - 0.25) / 0.72));
    const swell = Math.sin(norm * Math.PI);
    this.loopWindGain?.gain.setTargetAtTime(swell * 0.14 + 0.0001, now, 0.06);
    this.loopWindFilter?.frequency.setTargetAtTime(300 + norm * 2100, now, 0.08);

    const sparkleIdx = Math.floor(norm * CHIME_NOTES.length * 1.4);
    if (sparkleIdx !== this.lastLoopSparkleIdx && sparkleIdx < CHIME_NOTES.length) {
      this.lastLoopSparkleIdx = sparkleIdx;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(CHIME_NOTES[sparkleIdx], now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(g).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.48);
      this.trackVoice(osc);
    }
  }
}

export const sanctumAudio = new SanctumAudioEngine();
