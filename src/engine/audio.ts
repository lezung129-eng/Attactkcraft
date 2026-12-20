class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume = 0.12
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  private playNoise(duration: number, filterFreq: number, volume = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playDeploy() {
    this.playTone(320, 620, 0.11, 'triangle', 0.1);
  }

  playSlash(isCrit = false) {
    this.playNoise(0.08, isCrit ? 3200 : 2100, isCrit ? 0.16 : 0.09);
    this.playTone(isCrit ? 520 : 340, 110, 0.1, 'sawtooth', isCrit ? 0.12 : 0.07);
  }

  playBow() {
    this.playTone(680, 240, 0.09, 'triangle', 0.07);
  }

  playExplosion(big = false) {
    this.playNoise(big ? 0.42 : 0.22, big ? 950 : 1250, big ? 0.24 : 0.14);
    this.playTone(big ? 130 : 170, 32, big ? 0.38 : 0.18, 'sawtooth', big ? 0.18 : 0.1);
  }

  playLightning() {
    this.playNoise(0.32, 4200, 0.2);
    this.playTone(980, 90, 0.28, 'sawtooth', 0.14);
  }

  playHeal() {
    this.playTone(440, 880, 0.22, 'sine', 0.11);
    setTimeout(() => this.playTone(660, 1320, 0.24, 'sine', 0.09), 70);
  }

  playTempest() {
    this.playNoise(0.55, 2600, 0.2);
    this.playTone(220, 740, 0.45, 'sawtooth', 0.13);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 1.02, 0.28, 'triangle', 0.13), i * 110);
    });
  }

  playDefeat() {
    [392, 349.23, 293.66, 220].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, freq * 0.94, 0.32, 'sawtooth', 0.11), i * 140);
    });
  }
}

export const soundEngine = new SoundEngine();
