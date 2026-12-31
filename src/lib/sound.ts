import { mechanicalAudio } from '../audio/mechanicalAudio';

/**
 * Unified portfolio sound facade — Machined Obsidian & Antique Brass Sanctuary.
 * Zero external audio files; synthesized live via Web Audio API.
 */
class SoundEngine {
  public enabled = false;

  public toggle(): boolean {
    if (!this.enabled) {
      this.enabled = true;
      mechanicalAudio.setEnabled(true);
      // Immediately play rich harmonic bronze bell chime so the user hears it turn on
      mechanicalAudio.playWelcomeChime();
    } else {
      mechanicalAudio.playKeyThock(0.04);
      this.enabled = false;
      mechanicalAudio.setEnabled(false);
    }
    return this.enabled;
  }

  public hover(): void {
    mechanicalAudio.playHoverTick();
  }

  public nav(stepIndex = 0): void {
    mechanicalAudio.playNavBell(stepIndex);
  }

  public ping(freq = 520, duration = 0.08, gainLevel = 0.12): void {
    if (!this.enabled) return;
    // Delegate crisp UI chimes through the audible mechanical engine
    void freq;
    void duration;
    void gainLevel;
    mechanicalAudio.playDetentTick();
  }

  public boom(): void {
    if (!this.enabled) return;
    mechanicalAudio.playKeyThock(0.03);
  }

  /** Satisfying tactile mechanical keyboard switch thock */
  public thock(): void {
    mechanicalAudio.playKeyThock(0.08);
  }

  /** Crisp brass detent tick for chakra snaps, vernier ticks & split-flaps */
  public detent(): void {
    mechanicalAudio.playDetentTick();
  }
}

export const soundEngine = new SoundEngine();
