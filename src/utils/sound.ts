/**
 * Lightweight Web Audio API retro 8-bit chiptune sound effects synthesizer.
 * Zero external audio assets required; respects user mute toggle cleanly.
 */

const STORAGE_KEY = 'marmara_club_sound_enabled';

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean;

  constructor() {
    this.enabled = true;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored !== null) {
          this.enabled = stored === 'true';
        }
      }
    } catch {
      this.enabled = true;
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(value: boolean): void {
    this.enabled = value;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, String(value));
      }
    } catch {
      // ignore storage errors in private browsing
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playClick();
    }
    return next;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.06,
    delay = 0,
    slideTo?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public playClick(): void {
    this.tone(520, 0.055, 'square', 0.045, 0, 680);
  }

  public playBubble(): void {
    this.tone(420, 0.06, 'triangle', 0.06, 0, 580);
    this.tone(660, 0.07, 'triangle', 0.05, 0.045, 760);
  }

  public playTabLocked(): void {
    this.tone(240, 0.07, 'square', 0.04, 0);
    this.tone(190, 0.09, 'square', 0.04, 0.065);
  }

  public playWeekAdvance(): void {
    this.tone(392, 0.07, 'square', 0.05, 0);
    this.tone(523.25, 0.07, 'square', 0.05, 0.065);
    this.tone(659.25, 0.11, 'square', 0.055, 0.13);
  }

  public playExamBell(): void {
    this.tone(587.33, 0.09, 'triangle', 0.07, 0);
    this.tone(440, 0.09, 'triangle', 0.06, 0.1);
    this.tone(587.33, 0.16, 'triangle', 0.07, 0.2);
  }

  public playYearComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.28 : 0.1, 'square', 0.055, idx * 0.09);
    });
  }

  public playBoost(): void {
    this.tone(523.25, 0.05, 'triangle', 0.055, 0, 784);
    this.tone(784, 0.08, 'triangle', 0.055, 0.05, 1046.5);
  }

  public playPurchase(): void {
    this.tone(523.25, 0.06, 'square', 0.05, 0);
    this.tone(659.25, 0.06, 'square', 0.05, 0.06);
    this.tone(783.99, 0.07, 'square', 0.055, 0.12);
    this.tone(1046.5, 0.12, 'triangle', 0.06, 0.18);
  }

  public playPlacePop(): void {
    this.tone(330, 0.05, 'triangle', 0.07, 0, 660);
    this.tone(660, 0.08, 'square', 0.045, 0.045, 880);
  }

  public playTaskComplete(): void {
    this.tone(523.25, 0.055, 'triangle', 0.055, 0);
    this.tone(659.25, 0.06, 'triangle', 0.055, 0.055);
    this.tone(783.99, 0.1, 'square', 0.045, 0.11);
  }

  public playDiceTick(): void {
    this.tone(360 + Math.random() * 180, 0.035, 'square', 0.035, 0);
  }

  public playMeetingWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, i === 3 ? 0.22 : 0.075, 'square', 0.05, i * 0.075);
    });
  }

  public playMeetingFail(): void {
    this.tone(349.23, 0.1, 'sawtooth', 0.045, 0);
    this.tone(293.66, 0.11, 'sawtooth', 0.045, 0.1);
    this.tone(220, 0.2, 'sawtooth', 0.05, 0.21);
  }

  public playTypewriterTick(): void {
    this.tone(680, 0.035, 'square', 0.04, 0, 920);
    this.tone(860, 0.045, 'triangle', 0.045, 0.03, 1080);
  }

  public playStampThud(): void {
    this.tone(180, 0.08, 'triangle', 0.085, 0, 90);
    this.tone(523.25, 0.07, 'square', 0.045, 0.07);
    this.tone(783.99, 0.12, 'square', 0.05, 0.13);
  }

  public playScribbleError(): void {
    this.tone(250, 0.06, 'sawtooth', 0.045, 0, 175);
    this.tone(190, 0.08, 'sawtooth', 0.045, 0.055, 140);
  }

  public playApplause(): void {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, 0.065, 'triangle', 0.05, i * 0.045);
    });
  }

  public playAwkwardSilence(): void {
    this.tone(280, 0.09, 'triangle', 0.04, 0, 240);
    this.tone(215, 0.14, 'triangle', 0.04, 0.1, 180);
  }

  public playCameraShutter(): void {
    this.tone(1100, 0.025, 'square', 0.05, 0, 420);
    this.tone(840, 0.04, 'triangle', 0.045, 0.04, 1280);
  }
}

export const soundFX = new RetroSoundEngine();

