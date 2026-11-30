// Web Audio API synthesizer for FocusFlow Ambient Soundscape, Tick, and Completion Chime

class FocusSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private padOsc1: OscillatorNode | null = null;
  private padOsc2: OscillatorNode | null = null;
  private masterGain: GainNode | null = null;
  private isPlayingAmbient = false;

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
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startAmbient(volumePercent: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.isPlayingAmbient) {
      this.setAmbientVolume(volumePercent);
      return;
    }

    const masterGain = ctx.createGain();
    const vol = Math.max(0, Math.min(1, volumePercent / 100)) * 0.22;
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), ctx.currentTime + 0.6);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Warm filtered brown noise (rain texture)
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.2;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(680, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.55, ctx.currentTime);

    whiteNoise.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(masterGain);
    whiteNoise.start();
    this.noiseNode = whiteNoise;

    // Subtle 432Hz + 216Hz warm binaural drone
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.08, ctx.currentTime);
    padGain.connect(masterGain);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(216, ctx.currentTime);
    osc1.connect(padGain);
    osc1.start();

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(220, ctx.currentTime); // gentle 4Hz theta beat
    osc2.connect(padGain);
    osc2.start();

    this.padOsc1 = osc1;
    this.padOsc2 = osc2;
    this.isPlayingAmbient = true;
  }

  public setAmbientVolume(volumePercent: number): void {
    if (!this.ctx || !this.masterGain || !this.isPlayingAmbient) return;
    const vol = Math.max(0.001, Math.min(1, volumePercent / 100) * 0.22);
    this.masterGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.08);
  }

  public stopAmbient(): void {
    if (!this.isPlayingAmbient) return;
    try {
      if (this.noiseNode && 'stop' in this.noiseNode) {
        (this.noiseNode as AudioBufferSourceNode).stop();
      }
      this.padOsc1?.stop();
      this.padOsc2?.stop();
      this.masterGain?.disconnect();
    } catch {
      // Ignore cleanup errors
    }
    this.noiseNode = null;
    this.padOsc1 = null;
    this.padOsc2 = null;
    this.masterGain = null;
    this.isPlayingAmbient = false;
  }

  public playTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(240, ctx.currentTime + 0.025);
    gain.gain.setValueAtTime(0.025, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.035);
  }

  public playCompletionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [432, 648, 864];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.12 / (idx + 1), now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    });
  }
}

export const soundEngine = new FocusSoundEngine();
