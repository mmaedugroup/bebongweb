// Pure Web Audio API procedural sound effects & gentle pastel music box

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicTimer: number | null = null;
  private musicActive = false;
  private musicDucked = false;
  private noteIdx = 0;

  // Pentatonic music-box lullaby melody (C5, E5, G5, A5, G5, E5, D5, G5...)
  private readonly melody = [523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 783.99];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public unlockAudio() {
    this.ensureContext();
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playTone(620, 0.08, 'sine', 0.1);
  }

  public playBubblePop() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.16, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.09);
    this.playTone(783.99, 0.25, 'triangle', 0.18, 0.18);
  }

  public playWrong() {
    // Soft gentle rubber boing — encouraging, never harsh
    this.playTone(280, 0.14, 'sine', 0.1, 0);
    this.playTone(230, 0.2, 'sine', 0.09, 0.11);
  }

  public playStar() {
    this.playTone(783.99, 0.12, 'sine', 0.14, 0);
    this.playTone(1046.5, 0.22, 'sine', 0.15, 0.08);
  }

  public playMagic() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.18, 'sine', 0.12, idx * 0.06);
    });
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 0.1, 0.2, 0.3, 0.42, 0.54];
    notes.forEach((n, i) => {
      this.playTone(n, i === notes.length - 1 ? 0.45 : 0.15, 'triangle', 0.17, delays[i]);
    });
  }

  public playLullaby() {
    const notes = [659.25, 587.33, 523.25, 392.0];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.45, 'sine', 0.09, idx * 0.32);
    });
  }

  public setBgMusicDuck(ducked: boolean) {
    this.musicDucked = ducked;
  }

  public startBgMusic() {
    if (this.musicActive) return;
    this.musicActive = true;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicActive || this.musicDucked) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') return;
      const freq = this.melody[this.noteIdx % this.melody.length];
      this.noteIdx += 1;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.025, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    }, 950);
  }

  public stopBgMusic() {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
