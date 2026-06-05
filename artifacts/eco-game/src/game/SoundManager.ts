// Web Audio API sound system — singleton
class SoundManager {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicOscs: OscillatorNode[] = [];

  _musicVol = 35;
  _sfxVol = 70;

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new AudioContext();
      const master = this.ctx.createGain();
      master.gain.value = 1;
      master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this._sfxVol / 100;
      this.sfxGain.connect(master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this._musicVol / 100;
      this.musicGain.connect(master);
    } catch {
      // Web Audio unavailable
    }
  }

  resume() {
    if (this.ctx?.state === "suspended") this.ctx.resume().catch(() => {});
  }

  setMusicVol(v: number) {
    this._musicVol = v;
    if (this.musicGain) this.musicGain.gain.value = v / 100;
  }

  setSfxVol(v: number) {
    this._sfxVol = v;
    if (this.sfxGain) this.sfxGain.gain.value = v / 100;
  }

  private tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.28, attack = 0.005) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + attack);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + Math.max(dur, 0.01));
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + dur + 0.05);
  }

  private noise(dur: number, vol: number, cutoff = 4000) {
    if (!this.ctx || !this.sfxGain) return;
    const len = Math.ceil(this.ctx.sampleRate * Math.min(dur, 1));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = cutoff;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.sfxGain);
    src.start(this.ctx.currentTime);
  }

  click()         { this.tone(900, 0.05, "square", 0.1); }
  pickup()        { this.tone(660, 0.09, "sine", 0.22); this.tone(880, 0.13, "sine", 0.16); }
  sortCorrect()   { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.15, "sine", 0.2), i * 80)); }
  sortWrong()     { this.tone(220, 0.3, "sawtooth", 0.18); setTimeout(() => this.tone(185, 0.25, "sawtooth", 0.16), 150); }
  plantTree()     { [330, 440, 550].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, "sine", 0.18), i * 55)); }
  shootShotgun()  { this.noise(0.14, 0.5, 2000); this.tone(65, 0.15, "sawtooth", 0.55); }
  shootPistol()   { this.noise(0.06, 0.3, 5000); this.tone(180, 0.07, "square", 0.32); }
  shootMachineGun() { this.noise(0.03, 0.2, 3500); }
  monsterKill()   { this.noise(0.1, 0.42, 1000); this.tone(130, 0.2, "sawtooth", 0.36); }
  bossHit()       { this.noise(0.16, 0.65, 1200); this.tone(55, 0.35, "sawtooth", 0.55); setTimeout(() => this.tone(75, 0.25, "square", 0.38), 85); }
  levelComplete() { [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this.tone(f, 0.2, "sine", 0.28), i * 110)); }
  gameWin()       { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, "sine", 0.32), i * 120)); setTimeout(() => [523, 659, 784].forEach(f => this.tone(f, 1.0, "sine", 0.15)), 900); }

  shootRocket() {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(130, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.7);
    g.gain.setValueAtTime(0.5, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.7);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.75);
  }

  startMusic(level: number) {
    this.stopMusic();
    if (!this.ctx || !this.musicGain) return;
    const freqs = level === 0 ? [82, 110, 164] :
                  level === 1 ? [110, 138, 165, 220] :
                  level === 2 ? [92, 116, 138] :
                  level === 3 ? [82, 110, 123] :
                  level === 4 ? [73, 92, 110] : [65, 82, 98];
    freqs.forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = i === freqs.length - 1 ? "triangle" : "sine";
      osc.frequency.value = freq;
      g.gain.value = Math.max(0.018, 0.055 - i * 0.009);
      osc.connect(g);
      g.connect(this.musicGain!);
      osc.start();
      this.musicOscs.push(osc);
    });
    if (level >= 2) {
      const pulse = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      pulse.type = "square";
      pulse.frequency.value = level >= 4 ? 36 : 44;
      pg.gain.value = 0;
      const lfo = this.ctx.createOscillator();
      const lg = this.ctx.createGain();
      lfo.frequency.value = level >= 4 ? 4 : level === 3 ? 3 : 2;
      lg.gain.value = 0.036;
      lfo.connect(lg);
      lg.connect(pg.gain);
      pulse.connect(pg);
      pg.connect(this.musicGain);
      pulse.start();
      lfo.start();
      this.musicOscs.push(pulse, lfo);
    }
  }

  stopMusic() {
    this.musicOscs.forEach(o => { try { o.stop(); } catch {} });
    this.musicOscs = [];
  }
}

export const soundManager = new SoundManager();
