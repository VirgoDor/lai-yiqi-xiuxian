// 《来一起修仙》Web Audio API 五声音阶古风程序化音效与淡雅古琴背景循环
// 严格遵循首次用户手势后解锁，无外链音频，零爆音

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export class InkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  unlock() {
    if (this.muted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.startAmbientLoop();
      }
    } catch {}
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted && this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    } else if (!this.muted && this.unlocked && !this.bgmTimer) {
      this.startAmbientLoop();
    }
  }

  startAmbientLoop() {
    if (this.bgmTimer || this.muted) return;
    const motif = [0, 2, 3, 5, 3, 2, 1, 4];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running' || document.hidden) return;
      const note = PENTATONIC[motif[this.bgmStep % motif.length]];
      this.bgmStep += 1;
      this.pluck(note * 0.5, 0.032, 1.35, 'triangle');
    }, 1750);
  }

  pluck(freq, vol = 0.08, dur = 0.45, type = 'triangle') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.min(0.16, vol), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playTap() {
    this.pluck(392, 0.045, 0.14, 'sine');
  }

  playMeditate() {
    const f = PENTATONIC[Math.floor(Math.random() * 5) + 2];
    this.pluck(f, 0.075, 0.55, 'triangle');
    this.pluck(f * 1.5, 0.03, 0.42, 'sine');
  }

  // 每把武器专属普攻音色
  playWeaponAttack(vfxType) {
    if (vfxType === 'bamboo') {
      this.pluck(523.25, 0.08, 0.24, 'triangle');
      this.pluck(659.25, 0.05, 0.2, 'sine');
    } else if (vfxType === 'ink_heavy') {
      this.pluck(146.83, 0.12, 0.34, 'sawtooth');
      this.pluck(110, 0.09, 0.3, 'triangle');
    } else if (vfxType === 'frost') {
      this.pluck(880, 0.07, 0.28, 'sine');
      this.pluck(1174.66, 0.05, 0.32, 'triangle');
    } else if (vfxType === 'flame') {
      this.pluck(293.66, 0.095, 0.26, 'sawtooth');
      this.pluck(440, 0.06, 0.24, 'triangle');
    } else if (vfxType === 'lotus') {
      this.pluck(587.33, 0.08, 0.42, 'sine');
      this.pluck(440, 0.06, 0.45, 'triangle');
    } else if (vfxType === 'thunder') {
      this.pluck(659.25, 0.1, 0.18, 'square');
      this.pluck(196, 0.11, 0.28, 'sawtooth');
    } else if (vfxType === 'taixu') {
      this.pluck(523.25, 0.09, 0.6, 'triangle');
      this.pluck(783.99, 0.07, 0.65, 'sine');
    } else {
      this.pluck(440, 0.08, 0.26, 'triangle');
    }
  }

  playAlchemy(exploded = false) {
    if (exploded) {
      this.pluck(130.8, 0.11, 0.35, 'sawtooth');
    } else {
      this.pluck(523.25, 0.08, 0.45, 'sine');
      setTimeout(() => this.pluck(659.25, 0.08, 0.55, 'triangle'), 90);
    }
  }

  playForge() {
    this.pluck(329.63, 0.09, 0.24, 'triangle');
    setTimeout(() => this.pluck(587.33, 0.08, 0.38, 'sine'), 80);
  }

  playThunder() {
    this.pluck(98, 0.13, 0.52, 'sawtooth');
    this.pluck(146.8, 0.09, 0.42, 'triangle');
  }

  playBreakthrough(success) {
    if (success) {
      [392, 440, 523.25, 659.25].forEach((f, idx) => {
        setTimeout(() => this.pluck(f, 0.09, 0.6, 'triangle'), idx * 85);
      });
    } else {
      this.pluck(220, 0.09, 0.45, 'sawtooth');
      setTimeout(() => this.pluck(164.8, 0.08, 0.5, 'triangle'), 120);
    }
  }
}
