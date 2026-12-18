/** Sons doux du potager, synthetises en Web Audio. */
import { MUSIC_INTERVAL_MS, noteAt, type MusicMood } from "./music";

export class PotagerAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private musicDesired = false;
  private mood: MusicMood = "printemps";
  private weather: "soleil" | "pluie" = "soleil";
  private rainSource: AudioBufferSourceNode | null = null;
  enabled = true;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(enabled ? 0.4 : 0, this.ctx.currentTime, 0.03);
    if (!enabled) {
      this.pauseMusic();
      this.stopRain();
    } else {
      if (this.musicDesired) this.resumeMusic();
      this.updateRain();
    }
  }

  /** Demarre la boucle d'ambiance ; sans effet si le son est coupe ou deja lancee. */
  startMusic() {
    this.musicDesired = true;
    this.resumeMusic();
  }

  stopMusic() {
    this.musicDesired = false;
    this.pauseMusic();
  }

  /** Change la couleur de la boucle selon la saison du potager. */
  setSeason(mood: MusicMood) {
    this.mood = mood;
  }

  private resumeMusic() {
    if (!this.enabled || this.musicTimer !== null) return;
    const tick = () => {
      const note = noteAt(this.musicStep, this.mood);
      this.musicStep += 1;
      this.tone(note.freq, note.duration, "sine", note.velocity);
      if (note.bass !== undefined) this.tone(note.bass, 1.8, "triangle", 0.028);
      for (const freq of note.chord ?? []) this.tone(freq, 2.2, "sine", 0.016);
      if (note.bird) {
        this.tone(1568, 0.06, "sine", 0.02);
        this.tone(2093, 0.05, "sine", 0.016, 0.09);
      }
    };
    tick();
    this.musicTimer = window.setInterval(tick, MUSIC_INTERVAL_MS);
  }

  private pauseMusic() {
    if (this.musicTimer === null) return;
    window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  /** Ambiance de pluie : bruit doux filtre, sans ressource externe. */
  setWeather(weather: "soleil" | "pluie") {
    this.weather = weather;
    this.updateRain();
  }

  private updateRain() {
    if (this.weather !== "pluie" || !this.enabled) {
      this.stopRain();
      return;
    }
    if (this.rainSource) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const length = Math.floor(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.012;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
    this.rainSource = source;
  }

  private stopRain() {
    try {
      this.rainSource?.stop();
    } catch {
      /* deja arrete */
    }
    this.rainSource = null;
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.4;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  private tone(freq: number, duration: number, type: OscillatorType = "sine", gain = 0.09, delay = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gain, start + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(g);
    g.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  click() {
    this.tone(330, 0.06, "triangle", 0.05);
  }

  plant() {
    this.tone(220, 0.1, "sine", 0.08);
    this.tone(330, 0.1, "triangle", 0.05, 0.06);
  }

  water() {
    this.tone(700, 0.08, "sine", 0.05);
    this.tone(520, 0.12, "sine", 0.04, 0.07);
  }

  harvest() {
    this.tone(523, 0.12, "triangle", 0.09);
    this.tone(659, 0.16, "triangle", 0.08, 0.08);
  }

  goldenHarvest() {
    [659, 784, 988, 1319].forEach((f, i) => this.tone(f, 0.16, "triangle", 0.08, i * 0.07));
    this.tone(1568, 0.3, "sine", 0.05, 0.32);
  }

  cook() {
    this.tone(392, 0.1, "triangle", 0.07);
    this.tone(523, 0.12, "triangle", 0.07, 0.08);
    this.tone(784, 0.16, "sine", 0.06, 0.16);
  }

  error() {
    this.tone(180, 0.12, "square", 0.04);
    this.tone(140, 0.16, "square", 0.035, 0.08);
  }

  sleep() {
    this.tone(392, 0.18, "sine", 0.07);
    this.tone(294, 0.22, "sine", 0.06, 0.16);
  }

  unlock() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.08, i * 0.1));
  }

  dispose() {
    this.stopMusic();
    this.stopRain();
    try {
      void this.ctx?.close();
    } catch {
      /* deja ferme */
    }
    this.ctx = null;
    this.master = null;
  }
}
