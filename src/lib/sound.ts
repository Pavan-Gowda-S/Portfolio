import { sanctumAudio } from '../audio/SanctumAudioEngine';

/**
 * Unified portfolio sound facade — delegates to Sanctum Acoustics DSP Engine.
 * Zero external audio files; 100% procedural Web Audio API.
 */
class SoundEngine {
  public get enabled(): boolean {
    return sanctumAudio.enabled;
  }

  public set enabled(val: boolean) {
    if (val) {
      void sanctumAudio.enableWithSound(false);
    } else {
      sanctumAudio.muteSilently();
    }
  }

  public toggle(): boolean {
    // Synchronously start toggle promise inside user gesture handler
    const willEnable = !sanctumAudio.enabled;
    void sanctumAudio.toggle();
    return willEnable;
  }

  public hover(): void {
    sanctumAudio.playHoverTick();
  }

  public nav(stepIndex = 0): void {
    sanctumAudio.playTouchClick();
    sanctumAudio.playProjectLock(stepIndex);
  }

  public ping(freq = 520, duration = 0.08, gainLevel = 0.08): void {
    void duration;
    sanctumAudio.playDetentTick(Math.max(800, Math.min(3400, freq * 3.2)), Math.min(0.12, gainLevel));
  }

  public boom(): void {
    sanctumAudio.playKeyPress(0, true);
  }

  public thock(keyIndex = 0, isWide = false): void {
    sanctumAudio.playKeyPress(keyIndex, isWide);
  }

  public detent(): void {
    sanctumAudio.playDetentTick();
  }
}

export const soundEngine = new SoundEngine();
export { sanctumAudio };
