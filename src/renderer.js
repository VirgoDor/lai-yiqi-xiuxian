// 《来一起修仙》重制版高清清雅水墨宣纸 Canvas 2D 渲染器
// 严格锚定 .scenic-window 实时可视区域，确保任意竖屏比例下主角4部位换装、丹炉、药园与斗法双雄100%完整居中展示

import { ELEMENTS, EQUIPMENT_BY_ID, HERBS_BY_ID, PALETTE } from './engine/config.js';

export class InkRenderer {
  constructor(canvas, scenicEl = null) {
    this.canvas = canvas;
    this.scenicEl = scenicEl;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.scene = 'cave';
    this.zoneTheme = 'bamboo';
    this.shake = 0;
    this.flash = 0;
    this.flashColor = '#FFF8E8';
    this.particles = [];
    this.slashes = [];
    this.bolts = [];
    this.popups = [];
    this.ripples = [];
    this.sealStamp = null;
    this.duelVisual = null;
    this.scenicBounds = { top: 72, bottom: 340, height: 268 };
    this.motes = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.137) % 1,
      y: (i * 0.291) % 1,
      r: 1.2 + (i % 4) * 0.75,
      sp: 0.012 + (i % 5) * 0.005,
      phase: i * 1.17,
    }));
    this.cranes = [
      { x: 0.18, y: 0.19, sp: 0.018, s: 0.95, p: 0 },
      { x: 0.26, y: 0.26, sp: 0.015, s: 0.76, p: 1.6 },
    ];
    this.paperGrain = null;
    this.drawCalls = 0;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = w;
      this.height = h;
      this.buildPaperGrain();
    } else if (!this.width) {
      this.width = w;
      this.height = h;
      this.buildPaperGrain();
    }

    if (this.scenicEl) {
      const sRect = this.scenicEl.getBoundingClientRect();
      const top = Math.max(52, sRect.top - rect.top);
      const bottom = Math.max(top + 180, sRect.bottom - rect.top);
      this.scenicBounds = { top, bottom, height: bottom - top };
    } else {
      this.scenicBounds = { top: 72, bottom: Math.round(h * 0.44), height: Math.round(h * 0.44) - 72 };
    }
  }

  buildPaperGrain() {
    const off = document.createElement('canvas');
    off.width = 160;
    off.height = 160;
    const g = off.getContext('2d');
    g.fillStyle = PALETTE.paper;
    g.fillRect(0, 0, 160, 160);
    for (let i = 0; i < 360; i += 1) {
      const x = (i * 61) % 160;
      const y = (i * 107) % 160;
      g.fillStyle = i % 3 === 0 ? 'rgba(128,110,82,0.036)' : 'rgba(255,253,245,0.055)';
      g.fillRect(x, y, 2 + (i % 7), 1);
    }
    this.paperGrain = this.ctx.createPattern(off, 'repeat');
  }

  setScene(scene, zoneTheme = 'bamboo') {
    this.scene = scene;
    if (zoneTheme) this.zoneTheme = zoneTheme;
  }

  getStageMetrics() {
    const w = this.width || 390;
    const { top, bottom, height } = this.scenicBounds;
    // 角色站立脚底精准落在可视窗底部上方 46px，保证从发冠到灵靴 100% 露出且不压底栏按钮
    const baseY = bottom - 46;
    const midY = top + height * 0.5;
    const heroScale = Math.max(0.95, Math.min(1.52, height / 215));
    return { w, top, bottom, height, cx: w * 0.5, baseY, midY, heroScale };
  }

  getFocalCenter() {
    const m = this.getStageMetrics();
    return { x: m.cx, y: m.baseY - 52 * m.heroScale };
  }

  triggerMeditateRipple(gainText) {
    const m = this.getStageMetrics();
    this.ripples.push({ x: m.cx, y: m.baseY, r: 20, maxR: 138, alpha: 0.78, color: PALETTE.jade });
    this.ripples.push({ x: m.cx, y: m.baseY, r: 10, maxR: 88, alpha: 0.65, color: PALETTE.gold });
    for (let i = 0; i < 14; i += 1) {
      const ang = (Math.PI * 2 * i) / 14 + this.time;
      this.particles.push({
        x: m.cx + Math.cos(ang) * 76,
        y: m.baseY - 12 + Math.sin(ang) * 32,
        vx: -Math.cos(ang) * 66,
        vy: -Math.sin(ang) * 32 - 16,
        life: 0.85,
        maxLife: 0.85,
        r: 2.8,
        color: i % 3 === 0 ? PALETTE.gold : PALETTE.jade,
        kind: 'mote',
      });
    }
    if (gainText) this.spawnPopup(m.cx, m.baseY - 120 * m.heroScale, gainText, PALETTE.jade, true);
  }

  spawnPopup(x, y, text, color = PALETTE.vermilion, big = false) {
    this.popups.push({ x, y, vy: -36, text, color, big, life: 1.1, maxLife: 1.1 });
  }

  triggerSeal(text, color = PALETTE.vermilion) {
    this.sealStamp = { text, color, life: 2.0, maxLife: 2.0 };
  }

  triggerTribulationBolts(count, success) {
    const m = this.getStageMetrics();
    this.bolts = [];
    for (let i = 0; i < count; i += 1) {
      this.bolts.push({
        delay: i * 0.26,
        duration: 0.3,
        elapsed: 0,
        targetX: m.cx + (i % 2 === 0 ? -12 : 12),
        targetY: m.baseY - 56 * m.heroScale,
        color: i >= count - 2 ? '#C5943E' : '#6A53A8',
        triggered: false,
      });
    }
    this.tribulationResult = { success, done: false };
  }

  spawnAttackVfx(vfxType, fromX, fromY, toX, toY, isCrit = false) {
    const dir = toX >= fromX ? 1 : -1;
    const mx = (fromX + toX) * 0.5;
    const my = (fromY + toY) * 0.5;

    if (vfxType === 'bamboo') {
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#3E8458', core: '#E4F9DF', width: 6, life: 0.48, maxLife: 0.48, radius: 56 });
      for (let i = 0; i < 16; i += 1) {
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 48,
          y: my + (Math.random() - 0.5) * 40,
          vx: dir * (82 + Math.random() * 96),
          vy: (Math.random() - 0.5) * 82,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 9,
          life: 0.72,
          maxLife: 0.72,
          r: 6.5,
          color: i % 2 === 0 ? '#3E8458' : '#7BC48B',
          kind: 'leaf',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 7.5 : 4);
    } else if (vfxType === 'ink_heavy') {
      this.slashes.push({ type: 'heavy', x: toX, y: toY, dir, color: '#1E2422', core: '#9BA5A0', width: 13, life: 0.52, maxLife: 0.52, radius: 66 });
      for (let i = 0; i < 18; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 52 + Math.random() * 120;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 0.58,
          maxLife: 0.58,
          r: 2.5 + Math.random() * 5,
          color: i % 3 === 0 ? '#5D6663' : '#1E2422',
          kind: 'inkdrop',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 12 : 7);
    } else if (vfxType === 'frost') {
      this.slashes.push({ type: 'beam', fromX, fromY, toX, toY, color: '#569BC6', core: '#F2FBFF', width: 6, life: 0.44, maxLife: 0.44 });
      for (let i = 0; i < 18; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: toX + (Math.random() - 0.5) * 24,
          y: toY + (Math.random() - 0.5) * 24,
          vx: Math.cos(ang) * (58 + Math.random() * 92),
          vy: Math.sin(ang) * (58 + Math.random() * 92),
          rot: ang,
          vrot: 4.5,
          life: 0.66,
          maxLife: 0.66,
          r: 5.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? '#7EC2E8' : '#EFFAFF',
          kind: 'shard',
        });
      }
      this.ripples.push({ x: toX, y: toY, r: 8, maxR: 64, alpha: 0.7, color: '#5A9BC2' });
      this.shake = Math.max(this.shake, isCrit ? 8.5 : 5);
    } else if (vfxType === 'flame') {
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#C94228', core: '#FFE5A1', width: 9, life: 0.5, maxLife: 0.5, radius: 60 });
      for (let i = 0; i < 20; i += 1) {
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 60,
          y: my + (Math.random() - 0.5) * 34,
          vx: dir * (72 + Math.random() * 88),
          vy: -36 - Math.random() * 84,
          life: 0.64,
          maxLife: 0.64,
          r: 3.2 + Math.random() * 4.2,
          color: i % 3 === 0 ? '#FFD47C' : '#D44A2C',
          kind: 'ember',
        });
      }
      this.flash = 0.16;
      this.flashColor = '#FFE8D8';
      this.shake = Math.max(this.shake, isCrit ? 9.5 : 6);
    } else if (vfxType === 'lotus') {
      this.ripples.push({ x: toX, y: toY, r: 12, maxR: 78, alpha: 0.82, color: '#3B9580' });
      this.slashes.push({ type: 'lotus', x: toX, y: toY, dir, color: '#3B9580', core: '#E6FFF7', width: 7, life: 0.56, maxLife: 0.56, radius: 56 });
      for (let i = 0; i < 16; i += 1) {
        const ang = (Math.PI * 2 * i) / 16;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 82,
          vy: Math.sin(ang) * 58,
          rot: ang,
          vrot: 5.2,
          life: 0.7,
          maxLife: 0.7,
          r: 6.5,
          color: i % 2 === 0 ? '#49AA93' : '#C5943E',
          kind: 'petal',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 9 : 5.5);
    } else if (vfxType === 'thunder') {
      this.slashes.push({ type: 'lightning', fromX, fromY, toX, toY, color: '#6E4BB8', core: '#F7EEFF', width: 6, life: 0.45, maxLife: 0.45 });
      for (let i = 0; i < 18; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 105,
          vy: Math.sin(ang) * 105,
          life: 0.46,
          maxLife: 0.46,
          r: 2.8,
          color: i % 2 === 0 ? '#8E6BE0' : '#FFE999',
          kind: 'mote',
        });
      }
      this.flash = 0.24;
      this.flashColor = '#EFE4FF';
      this.shake = Math.max(this.shake, isCrit ? 12 : 7.5);
    } else if (vfxType === 'taixu') {
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#C5943E', core: '#FFF9DF', width: 10, life: 0.6, maxLife: 0.6, radius: 68 });
      this.slashes.push({ type: 'lotus', x: toX, y: toY, dir: -dir, color: '#232927', core: '#E5BD67', width: 7, life: 0.6, maxLife: 0.6, radius: 48 });
      this.ripples.push({ x: toX, y: toY, r: 14, maxR: 92, alpha: 0.85, color: '#C5943E' });
      for (let i = 0; i < 22; i += 1) {
        const ang = (Math.PI * 2 * i) / 22;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * (76 + (i % 3) * 30),
          vy: Math.sin(ang) * (62 + (i % 3) * 24),
          rot: ang,
          vrot: 4.5,
          life: 0.78,
          maxLife: 0.78,
          r: 7,
          color: i % 3 === 0 ? '#232927' : '#DFB254',
          kind: 'petal',
        });
      }
      this.flash = 0.28;
      this.flashColor = '#FFF5D8';
      this.shake = Math.max(this.shake, 11);
    } else {
      const elemKey = vfxType.replace('elem_', '');
      const el = ELEMENTS[elemKey] || ELEMENTS.metal;
      this.slashes.push({ type: 'beam', fromX, fromY, toX, toY, color: el.color, core: '#FFFDF6', width: 8, life: 0.48, maxLife: 0.48 });
      this.ripples.push({ x: toX, y: toY, r: 12, maxR: 72, alpha: 0.78, color: el.color });
      for (let i = 0; i < 14; i += 1) {
        const ang = (Math.PI * 2 * i) / 14;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 84,
          vy: Math.sin(ang) * 64,
          life: 0.58,
          maxLife: 0.58,
          r: 3.6,
          color: el.color,
          kind: 'mote',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 9.5 : 5.5);
    }
  }

  update(dt) {
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.time += safeDt;
    this.shake = Math.max(0, this.shake - safeDt * 24);
    this.flash = Math.max(0, this.flash - safeDt * 1.4);

    if (this.duelVisual) {
      this.duelVisual.attackerLunge *= Math.exp(-12 * safeDt);
      this.duelVisual.defenderLunge *= Math.exp(-12 * safeDt);
      this.duelVisual.attackerHurt = Math.max(0, this.duelVisual.attackerHurt - safeDt * 3.5);
      this.duelVisual.defenderHurt = Math.max(0, this.duelVisual.defenderHurt - safeDt * 3.5);
    }

    for (const m of this.motes) {
      m.y -= m.sp * safeDt;
      if (m.y < -0.05) m.y = 1.05;
    }
    for (const c of this.cranes) {
      c.x += c.sp * safeDt;
      if (c.x > 1.15) c.x = -0.15;
    }

    this.particles = this.particles.filter((p) => {
      p.life -= safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      if (p.rot !== undefined) p.rot += (p.vrot || 0) * safeDt;
      return p.life > 0;
    });

    this.slashes = this.slashes.filter((s) => {
      s.life -= safeDt;
      return s.life > 0;
    });

    this.ripples = this.ripples.filter((r) => {
      r.r += (r.maxR - r.r) * Math.min(1, safeDt * 6.5);
      r.alpha -= safeDt * 1.05;
      return r.alpha > 0.02;
    });

    this.popups = this.popups.filter((p) => {
      p.life -= safeDt;
      p.y += p.vy * safeDt;
      p.vy *= 0.94;
      return p.life > 0;
    });

    if (this.sealStamp) {
      this.sealStamp.life -= safeDt;
      if (this.sealStamp.life <= 0) this.sealStamp = null;
    }

    let anyBoltAlive = false;
    for (const b of this.bolts) {
      b.elapsed += safeDt;
      if (b.elapsed >= b.delay && !b.triggered) {
        b.triggered = true;
        this.shake = 11;
        this.flash = 0.28;
        this.flashColor = '#EFE8FF';
        this.ripples.push({ x: b.targetX, y: b.targetY + 24, r: 16, maxR: 96, alpha: 0.85, color: b.color });
      }
      if (b.elapsed < b.delay + b.duration) anyBoltAlive = true;
    }
    if (this.bolts.length && !anyBoltAlive && this.tribulationResult && !this.tribulationResult.done) {
      this.tribulationResult.done = true;
      this.triggerSeal(this.tribulationResult.success ? '破境成！' : '淬体保元', this.tribulationResult.success ? PALETTE.vermilion : '#5A635E');
    }
  }

  render(state, previewAppearance = null) {
    this.resize();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    this.drawCalls = 0;

    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    this.drawBackdrop(ctx, w, h);

    const app = previewAppearance || { ...state.appearance, gender: state.gender };

    if (this.scene === 'duel' && this.duelVisual) {
      this.drawDuelScene(ctx, w, h);
    } else if (this.scene === 'garden') {
      this.drawGardenScene(ctx, w, h, state);
    } else if (this.scene === 'alchemy') {
      this.drawAlchemyScene(ctx, w, h);
    } else if (this.scene === 'tribulation') {
      this.drawTribulationScene(ctx, w, h, app);
    } else if (this.scene === 'forge') {
      this.drawForgePreviewScene(ctx, w, h, app);
    } else if (this.scene === 'bond') {
      this.drawBondScene(ctx, w, h, state, app);
    } else {
      this.drawCaveOrExploreScene(ctx, w, h, state, app);
    }

    this.drawEffects(ctx, w, h);

    if (this.flash > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flash;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawBackdrop(ctx, w, h) {
    const m = this.getStageMetrics();
    ctx.fillStyle = this.paperGrain || PALETTE.paper;
    ctx.fillRect(0, 0, w, h);
    this.drawCalls += 1;

    const sky = ctx.createLinearGradient(0, 0, 0, m.bottom + 80);
    if (this.scene === 'tribulation') {
      sky.addColorStop(0, 'rgba(34,40,56,0.52)');
      sky.addColorStop(0.6, 'rgba(65,68,86,0.2)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else if (this.scene === 'bond') {
      sky.addColorStop(0, 'rgba(54,74,88,0.24)');
      sky.addColorStop(0.65, 'rgba(195,148,112,0.08)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else if (this.scene === 'explore' && this.zoneTheme === 'flame') {
      sky.addColorStop(0, 'rgba(186,74,48,0.18)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else if (this.scene === 'explore' && this.zoneTheme === 'frost') {
      sky.addColorStop(0, 'rgba(62,122,162,0.18)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else {
      sky.addColorStop(0, 'rgba(84,132,116,0.18)');
      sky.addColorStop(0.58, 'rgba(176,196,184,0.08)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 淡墨红日/清月锚定在可视窗上 1/3
    ctx.save();
    const sunX = w * 0.77;
    const sunY = m.top + m.height * 0.25;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 46);
    if (this.scene === 'bond') {
      sunGrad.addColorStop(0, 'rgba(255,248,220,0.92)');
      sunGrad.addColorStop(0.6, 'rgba(235,212,162,0.32)');
      sunGrad.addColorStop(1, 'rgba(244,239,227,0)');
    } else {
      sunGrad.addColorStop(0, 'rgba(192,66,46,0.24)');
      sunGrad.addColorStop(0.65, 'rgba(192,66,46,0.07)');
      sunGrad.addColorStop(1, 'rgba(244,239,227,0)');
    }
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 三层青绿淡墨远山锚定在可视窗内
    this.drawMountainLayer(ctx, w, m.bottom + 80, m.top + m.height * 0.62, 32, 'rgba(66,104,94,0.12)', 0.5);
    this.drawMountainLayer(ctx, w, m.bottom + 80, m.top + m.height * 0.76, 24, 'rgba(50,78,72,0.16)', 2.1);
    this.drawMountainLayer(ctx, w, m.bottom + 80, m.bottom - 14, 15, 'rgba(38,56,52,0.14)', 4.0);

    // 右侧山巅古亭剪影
    this.drawPavilionSilhouette(ctx, w * 0.85, m.top + m.height * 0.56);

    // 远空水墨仙鹤
    for (const c of this.cranes) {
      this.drawInkCrane(ctx, c.x * w, m.top + c.y * m.height + Math.sin(this.time * 2 + c.p) * 3, c.s, this.time * 5 + c.p);
    }

    // 漂浮云岚
    const drift = (this.time * 8) % (w + 220);
    ctx.fillStyle = 'rgba(250,247,239,0.68)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((drift + i * 165) % (w + 220)) - 110;
      const cy = m.top + m.height * (0.32 + i * 0.19);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 66 + i * 14, 11 + i * 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 左上古松枝与左下翠竹
    this.drawPineBranch(ctx, 0, m.top + 18, 76);
    this.drawBambooAccent(ctx, 16, m.bottom - 8, m.height * 0.62);

    // 灵气微尘
    for (const mDot of this.motes) {
      const mx = mDot.x * w + Math.sin(this.time * 0.9 + mDot.phase) * 9;
      const my = m.top + mDot.y * m.height;
      ctx.fillStyle = mDot.r > 2.2 ? 'rgba(197,148,62,0.36)' : 'rgba(58,107,92,0.28)';
      ctx.beginPath();
      ctx.arc(mx, my, mDot.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawMountainLayer(ctx, w, fillBottom, baseY, amp, color, offset) {
    ctx.beginPath();
    ctx.moveTo(0, fillBottom);
    for (let x = 0; x <= w; x += 20) {
      const y = baseY - Math.sin(x * 0.011 + offset) * amp - Math.cos(x * 0.023 - offset) * (amp * 0.48);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, fillBottom);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    this.drawCalls += 1;
  }

  drawPavilionSilhouette(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(42,58,54,0.28)';
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(0, -10, 20, 0);
    ctx.lineTo(14, 3);
    ctx.lineTo(-14, 3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.quadraticCurveTo(0, -16, 14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-9, 3, 2, 12);
    ctx.fillRect(7, 3, 2, 12);
    ctx.fillRect(-13, 14, 26, 3);
    ctx.restore();
  }

  drawPineBranch(ctx, x, y, len) {
    ctx.save();
    ctx.strokeStyle = 'rgba(35,44,41,0.34)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.quadraticCurveTo(x + len * 0.45, y + 6, x + len, y + 18);
    ctx.stroke();
    ctx.fillStyle = 'rgba(48,78,66,0.24)';
    for (let i = 0; i < 4; i += 1) {
      const bx = x + 16 + i * 16;
      const by = y + 3 + i * 4;
      ctx.beginPath();
      ctx.ellipse(bx, by, 14, 5, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawInkCrane(ctx, x, y, s, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(35,41,39,0.44)';
    ctx.lineWidth = 1.4;
    const wy = Math.sin(flap) * 4;
    ctx.beginPath();
    ctx.moveTo(-9, wy);
    ctx.quadraticCurveTo(-3, -4, 0, 0);
    ctx.quadraticCurveTo(4, -4, 10, wy);
    ctx.stroke();
    ctx.restore();
  }

  drawBambooAccent(ctx, x, bottomY, height) {
    const sway = Math.sin(this.time * 1.1) * 4;
    ctx.save();
    ctx.strokeStyle = 'rgba(46,72,62,0.28)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, bottomY);
    ctx.quadraticCurveTo(x + sway * 0.5, bottomY - height * 0.5, x + 8 + sway, bottomY - height);
    ctx.stroke();
    ctx.fillStyle = 'rgba(54,94,78,0.24)';
    for (let i = 1; i <= 4; i += 1) {
      const t = i / 4.4;
      const bx = x + t * (8 + sway);
      const by = bottomY - t * height;
      ctx.beginPath();
      ctx.ellipse(bx + 12, by - 4, 13, 3, -0.35 + sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 19, by + 4, 9.5, 2.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawTaijiArray(ctx, cx, cy, rx, ry, accent = 'rgba(58,107,92,0.42)') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.82, this.time * 0.35, this.time * 0.35 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 8; i += 1) {
      const a = (Math.PI * 2 * i) / 8 + this.time * 0.22;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(197,148,62,0.58)' : accent;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * rx * 0.91, Math.sin(a) * rx * 0.91, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCaveOrExploreScene(ctx, w, h, state, app) {
    const m = this.getStageMetrics();
    this.drawTaijiArray(ctx, m.cx, m.baseY + 4, 96 * m.heroScale * 0.85, 24);

    const dual = state?.dualCultivation && state.dualCultivation.endsAt > Date.now() ? state.dualCultivation : null;
    if (dual && this.scene === 'cave') {
      this.drawDualLink(ctx, w * 0.34, m.baseY - 48 * m.heroScale, w * 0.66, m.baseY - 48 * m.heroScale);
      this.drawCultivator(ctx, w * 0.34, m.baseY, { appearance: app, scale: m.heroScale * 0.95, facing: 1, seated: true });
      this.drawCultivator(ctx, w * 0.66, m.baseY, {
        appearance: { ...(dual.appearance || {}), gender: dual.gender || 'female' },
        scale: m.heroScale * 0.92,
        facing: -1,
        seated: true,
        ghostTint: true,
      });
    } else {
      const gCount = Math.min(3, state?.guardians?.length || 0);
      for (let i = 0; i < gCount; i += 1) {
        const gx = i === 0 ? w * 0.18 : i === 1 ? w * 0.82 : w * 0.26;
        const gy = m.baseY - 8 - i * 4;
        const g = state.guardians[i];
        this.drawCultivator(ctx, gx, gy, {
          appearance: { gender: g.gender || 'male', sword: 'bamboo_sword', robe: 'linen_robe', crown: 'wood_pin', boots: 'cloth_boots' },
          scale: m.heroScale * 0.56,
          facing: gx < m.cx ? 1 : -1,
          seated: false,
          ghostTint: true,
        });
      }
      this.drawCultivator(ctx, m.cx, m.baseY, {
        appearance: app,
        scale: m.heroScale * 1.12,
        facing: 1,
        seated: false,
      });
    }
  }

  drawBondScene(ctx, w, h, state, app) {
    const m = this.getStageMetrics();
    this.drawTaijiArray(ctx, m.cx, m.baseY + 4, 118, 28, 'rgba(197,148,62,0.55)');
    const dual = state?.dualCultivation && state.dualCultivation.endsAt > Date.now() ? state.dualCultivation : null;
    if (dual) {
      this.drawDualLink(ctx, w * 0.33, m.baseY - 48 * m.heroScale, w * 0.67, m.baseY - 48 * m.heroScale);
      this.drawCultivator(ctx, w * 0.33, m.baseY, { appearance: app, scale: m.heroScale * 1.0, facing: 1, seated: true });
      this.drawCultivator(ctx, w * 0.67, m.baseY, {
        appearance: { ...(dual.appearance || {}), gender: dual.gender || 'female' },
        scale: m.heroScale * 0.96,
        facing: -1,
        seated: true,
      });
    } else {
      this.drawCultivator(ctx, m.cx, m.baseY, { appearance: app, scale: m.heroScale * 1.08, facing: 1, seated: false });
    }
  }

  drawDualLink(ctx, x1, y1, x2, y2) {
    const mx = (x1 + x2) * 0.5;
    const wave = Math.sin(this.time * 3) * 10;
    ctx.save();
    ctx.strokeStyle = 'rgba(58,107,92,0.48)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, y1 - 30 + wave, x2, y2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(184,59,42,0.42)';
    ctx.beginPath();
    ctx.moveTo(x1, y1 + 8);
    ctx.quadraticCurveTo(mx, y1 + 26 - wave, x2, y2 + 8);
    ctx.stroke();
    ctx.restore();
  }

  drawForgePreviewScene(ctx, w, h, app) {
    const m = this.getStageMetrics();
    ctx.save();
    ctx.fillStyle = 'rgba(58,76,70,0.14)';
    ctx.beginPath();
    ctx.ellipse(m.cx, m.baseY + 5, 78, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    this.drawTaijiArray(ctx, m.cx, m.baseY + 4, 70, 15, 'rgba(197,148,62,0.48)');
    ctx.restore();
    this.drawCultivator(ctx, m.cx, m.baseY, { appearance: app, scale: m.heroScale * 1.18, facing: 1, seated: false });
  }

  drawGardenScene(ctx, w, h, state) {
    const m = this.getStageMetrics();
    const plots = state?.plots || [];
    const cols = 3;
    const startX = w * 0.22;
    const gapX = w * 0.28;
    const startY = m.top + m.height * 0.42;
    const gapY = m.height * 0.34;
    const now = Date.now();

    for (let i = 0; i < 6; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * gapX;
      const y = startY + row * gapY;
      const plot = plots[i];

      ctx.save();
      ctx.fillStyle = 'rgba(138,118,86,0.24)';
      ctx.strokeStyle = 'rgba(58,107,92,0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(x, y + 10, 40, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (plot?.herbId) {
        const herb = HERBS_BY_ID[plot.herbId];
        const total = Math.max(1000, plot.readyAt - plot.plantedAt);
        const pct = Math.min(1, Math.max(0.22, (now - plot.plantedAt) / total));
        const sway = Math.sin(this.time * 2.2 + i) * 3.5;
        ctx.strokeStyle = herb?.color || PALETTE.jade;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 8);
        ctx.quadraticCurveTo(x + sway, y - 14 * pct, x + sway * 1.4, y - 38 * pct);
        ctx.stroke();
        ctx.fillStyle = herb?.color || PALETTE.jade;
        ctx.beginPath();
        ctx.ellipse(x - 8 + sway, y - 18 * pct, 9.5 * pct, 4 * pct, -0.5, 0, Math.PI * 2);
        ctx.ellipse(x + 9 + sway, y - 24 * pct, 9.5 * pct, 4 * pct, 0.5, 0, Math.PI * 2);
        ctx.fill();
        if (pct >= 1) {
          ctx.fillStyle = PALETTE.gold;
          ctx.beginPath();
          ctx.arc(x + sway * 1.4, y - 40, 5.5 + Math.sin(this.time * 5) * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawAlchemyScene(ctx, w, h) {
    const m = this.getStageMetrics();
    const cy = m.baseY - 46;
    ctx.save();
    this.drawTaijiArray(ctx, m.cx, m.baseY + 2, 92, 22, 'rgba(184,59,42,0.42)');
    const fH = 24 + Math.sin(this.time * 9) * 6;
    ctx.fillStyle = 'rgba(208,76,46,0.65)';
    ctx.beginPath();
    ctx.moveTo(m.cx - 30, m.baseY - 2);
    ctx.quadraticCurveTo(m.cx, m.baseY - 2 - fH * 1.5, m.cx + 30, m.baseY - 2);
    ctx.fill();
    ctx.fillStyle = '#2E3D38';
    ctx.fillRect(m.cx - 34, cy + 20, 8, 24);
    ctx.fillRect(m.cx + 26, cy + 20, 8, 24);
    ctx.fillStyle = '#384D46';
    ctx.strokeStyle = '#1E2523';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(m.cx, cy + 4, 52, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C5943E';
    ctx.fillRect(m.cx - 34, cy - 28, 68, 7.5);
    ctx.beginPath();
    ctx.arc(m.cx, cy - 34, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(58,107,92,0.42)';
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(m.cx + i * 12, cy - 44);
      ctx.bezierCurveTo(
        m.cx + i * 18 + Math.sin(this.time * 2 + i) * 12,
        cy - 74,
        m.cx + i * 10 - Math.sin(this.time * 2 + i) * 12,
        cy - 98,
        m.cx + i * 16,
        cy - 122,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  drawTribulationScene(ctx, w, h, app) {
    const m = this.getStageMetrics();
    ctx.save();
    ctx.fillStyle = 'rgba(34,38,52,0.65)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.ellipse(w * (0.12 + i * 0.15), m.top + 28 + Math.sin(this.time * 2 + i) * 4, 54, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(197,148,62,0.72)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(m.cx, m.baseY - 56 * m.heroScale, 64 * m.heroScale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    this.drawCultivator(ctx, m.cx, m.baseY, { appearance: app, scale: m.heroScale * 1.08, facing: 1, seated: false });
  }

  drawDuelScene(ctx, w, h) {
    const m = this.getStageMetrics();
    const d = this.duelVisual;
    const ax = w * 0.25 + (d.attackerLunge || 0);
    const dx = w * 0.75 - (d.defenderLunge || 0);

    ctx.strokeStyle = 'rgba(35,41,39,0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, m.baseY + 8);
    ctx.lineTo(w * 0.92, m.baseY + 8);
    ctx.stroke();

    this.drawCultivator(ctx, ax, m.baseY, {
      appearance: d.attacker.appearance,
      scale: m.heroScale * 1.02,
      facing: 1,
      hurt: d.attackerHurt,
    });
    this.drawCultivator(ctx, dx, m.baseY, {
      appearance: d.defender.appearance,
      scale: m.heroScale * 1.02,
      facing: -1,
      hurt: d.defenderHurt,
    });

    const barY = m.top + 8;
    this.drawHpBar(ctx, 18, barY, w * 0.38, d.attacker.name, d.attackerHp, d.attackerMaxHp, d.attackerShield || 0, ELEMENTS[d.attacker.element]?.color || PALETTE.jade);
    this.drawHpBar(ctx, w - 18 - w * 0.38, barY, w * 0.38, d.defender.name, d.defenderHp, d.defenderMaxHp, d.defenderShield || 0, PALETTE.vermilion);
    ctx.save();
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath();
    ctx.roundRect(w * 0.5 - 13, barY + 4, 26, 26, 5);
    ctx.fill();
    ctx.font = '700 13px "Songti SC", serif';
    ctx.fillStyle = '#FFFDF7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('斗', w * 0.5, barY + 18);
    ctx.restore();
  }

  drawHpBar(ctx, x, y, width, name, hp, maxHp, shield, fill) {
    const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    ctx.save();
    ctx.font = '700 12px "Songti SC", "PingFang SC", serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`${name} ${hp}/${maxHp}`, x, y + 11);
    ctx.fillStyle = 'rgba(35,41,39,0.12)';
    ctx.beginPath();
    ctx.roundRect(x, y + 16, width, 8, 4);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y + 16, width * pct, 8, 4);
    ctx.fill();
    if (shield > 0) {
      ctx.fillStyle = 'rgba(72,142,188,0.85)';
      ctx.fillRect(x, y + 26, width * Math.min(1, shield / Math.max(1, maxHp)), 3);
    }
    ctx.restore();
  }

  drawCultivator(ctx, x, y, { appearance = {}, scale = 1, facing = 1, seated = false, hurt = 0, ghostTint = false } = {}) {
    const gender = appearance.gender === 'female' ? 'female' : 'male';
    const swordTpl = EQUIPMENT_BY_ID[appearance.sword || 'bamboo_sword'] || EQUIPMENT_BY_ID.bamboo_sword;
    const robeTpl = EQUIPMENT_BY_ID[appearance.robe || 'linen_robe'] || EQUIPMENT_BY_ID.linen_robe;
    const crownTpl = EQUIPMENT_BY_ID[appearance.crown || 'wood_pin'] || EQUIPMENT_BY_ID.wood_pin;
    const bootsTpl = EQUIPMENT_BY_ID[appearance.boots || 'cloth_boots'] || EQUIPMENT_BY_ID.cloth_boots;

    const bob = Math.sin(this.time * 2.2 + x * 0.02) * 2.4;
    const sway = Math.sin(this.time * 2.6 + x * 0.01) * 4;
    const robe = robeTpl.visual;
    const crown = crownTpl.visual;
    const boots = bootsTpl.visual;
    const sword = swordTpl.visual;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * scale, scale);
    if (ghostTint) ctx.globalAlpha = 0.78;

    ctx.fillStyle = 'rgba(35,41,39,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const halo = ctx.createRadialGradient(0, seated ? -42 : -62, 6, 0, seated ? -42 : -62, 56);
    halo.addColorStop(0, sword.aura || 'rgba(58,107,92,0.16)');
    halo.addColorStop(1, 'rgba(244,239,227,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, seated ? -42 : -62, 56, 0, Math.PI * 2);
    ctx.fill();

    if (!seated) {
      if (boots.aura) {
        ctx.strokeStyle = boots.aura;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 2, 28 + Math.sin(this.time * 4) * 2.5, 7.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = boots.main;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-14, -10, 11, 12, [3, 6, 3, 2]);
      ctx.roundRect(3, -10, 12, 12, [3, 6, 3, 2]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = boots.trim;
      ctx.fillRect(-13, -10, 9, 3.2);
      ctx.fillRect(4, -10, 10, 3.2);
    }

    if (robe.ribbon) {
      ctx.strokeStyle = robe.secondary;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-12, seated ? -48 : -64);
      ctx.bezierCurveTo(-36, -54 + sway, -42, -24 - sway, -28 + sway * 0.5, -8);
      ctx.moveTo(12, seated ? -48 : -64);
      ctx.bezierCurveTo(36, -50 - sway, 40, -24 + sway, 28 - sway * 0.5, -10);
      ctx.stroke();
    }

    ctx.fillStyle = '#202624';
    ctx.beginPath();
    if (gender === 'female') {
      ctx.moveTo(-12, seated ? -68 : -84);
      ctx.quadraticCurveTo(-20 - sway * 0.4, seated ? -38 : -48, -16 - sway * 0.6, seated ? -16 : -26);
      ctx.lineTo(16 - sway * 0.4, seated ? -16 : -26);
      ctx.quadraticCurveTo(20, seated ? -38 : -48, 12, seated ? -68 : -84);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = hurt > 0.2 ? '#E8B8B0' : robe.primary;
    ctx.strokeStyle = robe.trim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (seated) {
      ctx.moveTo(-12, -62);
      ctx.lineTo(12, -62);
      ctx.quadraticCurveTo(30, -30, 33, -2);
      ctx.lineTo(-33, -2);
      ctx.quadraticCurveTo(-30, -30, -12, -62);
    } else if (gender === 'female') {
      ctx.moveTo(-10, -78);
      ctx.lineTo(10, -78);
      ctx.lineTo(28, -48);
      ctx.lineTo(13, -46);
      ctx.quadraticCurveTo(25, -20, 29, -8);
      ctx.lineTo(-29, -8);
      ctx.quadraticCurveTo(-25, -20, -13, -46);
      ctx.lineTo(-28, -48);
    } else {
      ctx.moveTo(-13, -82);
      ctx.lineTo(13, -82);
      ctx.lineTo(25, -48);
      ctx.lineTo(14, -46);
      ctx.lineTo(21, -8);
      ctx.lineTo(-21, -8);
      ctx.lineTo(-14, -46);
      ctx.lineTo(-25, -48);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = robe.secondary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8, seated ? -62 : -79);
    ctx.lineTo(4, seated ? -44 : -56);
    ctx.moveTo(8, seated ? -62 : -79);
    ctx.lineTo(-4, seated ? -44 : -56);
    ctx.stroke();

    if (!seated) {
      ctx.strokeStyle = robe.secondary;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(gender === 'female' ? -24 : -18, -14);
      ctx.lineTo(gender === 'female' ? 24 : 18, -14);
      ctx.stroke();
    }

    const waistY = seated ? -33 : -50;
    ctx.fillStyle = robe.sash;
    ctx.beginPath();
    ctx.roundRect(-13, waistY, 26, 5.5, 2);
    ctx.fill();
    ctx.fillStyle = robe.secondary;
    ctx.fillRect(-2.5, waistY + 5.5, 5, 19);

    const headY = seated ? -76 : -95;
    ctx.fillStyle = '#F7EDE0';
    ctx.fillRect(-3.5, headY + 8, 7, 7);

    ctx.fillStyle = '#1E2322';
    ctx.beginPath();
    ctx.ellipse(0, headY + 2, gender === 'female' ? 14.5 : 13, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8EFE2';
    ctx.strokeStyle = '#383E3C';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(0, headY, 11.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E2322';
    ctx.beginPath();
    ctx.arc(0, headY - 3, 11.3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.fill();

    ctx.fillStyle = '#232927';
    ctx.beginPath();
    ctx.arc(-3.6, headY + 0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(4.2, headY + 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    if (gender === 'female') {
      ctx.fillStyle = 'rgba(184,59,42,0.52)';
      ctx.beginPath();
      ctx.arc(0.4, headY + 5.2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#1C2120';
    ctx.beginPath();
    ctx.arc(0, headY - 12.5, gender === 'female' ? 6.5 : 5.8, 0, Math.PI * 2);
    ctx.fill();
    if (gender === 'female') {
      ctx.beginPath();
      ctx.arc(-8.5, headY - 9.5, 4.6, 0, Math.PI * 2);
      ctx.arc(8.5, headY - 9.5, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawCrown(ctx, 0, headY - 13.5, crown, gender);

    const sx = 40;
    const sy = (seated ? -48 : -68) + Math.sin(this.time * 3.2) * 5.5;
    this.drawSword(ctx, sx, sy, sword);

    ctx.restore();
    this.drawCalls += 7;
  }

  drawCrown(ctx, cx, cy, crown, gender) {
    ctx.save();
    if (crown.glow) {
      ctx.fillStyle = 'rgba(220,174,76,0.32)';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = crown.main;
    ctx.fillStyle = crown.main;
    ctx.lineWidth = 2;

    if (crown.style === 'pin') {
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 2);
      ctx.lineTo(cx + 14, cy - 3);
      ctx.stroke();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx + 14, cy - 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (crown.style === 'jade' || crown.style === 'circlet') {
      ctx.beginPath();
      ctx.roundRect(cx - 8, cy - 7, 16, 8, 3);
      ctx.fill();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (crown.style === 'phoenix' || crown.style === 'thunder') {
      ctx.beginPath();
      ctx.moveTo(cx - 11, cy + 2);
      ctx.lineTo(cx - 7, cy - 10);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 7, cy - 10);
      ctx.lineTo(cx + 11, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 3.5, 3, 0, Math.PI * 2);
      ctx.fill();
      if (gender === 'female') {
        ctx.strokeStyle = crown.main;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cx - 11, cy + 2);
        ctx.lineTo(cx - 13, cy + 12);
        ctx.moveTo(cx + 11, cy + 2);
        ctx.lineTo(cx + 13, cy + 12);
        ctx.stroke();
      }
    } else {
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx + i * 4.2, cy - 4 - (2 - Math.abs(i)) * 2.8, 3.2, 7, i * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 5.5, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSword(ctx, x, y, sword) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.28 + Math.sin(this.time * 2.1) * 0.06);

    ctx.fillStyle = sword.aura;
    ctx.beginPath();
    ctx.ellipse(0, -12, sword.shape === 'heavy' ? 12 : 8, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    const bw = sword.shape === 'heavy' ? 7 : sword.shape === 'immortal' ? 5.6 : 4;
    ctx.fillStyle = sword.blade;
    ctx.strokeStyle = '#232927';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(bw, -30);
    ctx.lineTo(bw * 0.85, 11);
    ctx.lineTo(-bw * 0.85, 11);
    ctx.lineTo(-bw, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = sword.edge;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 9);
    ctx.stroke();

    ctx.fillStyle = sword.guard;
    ctx.beginPath();
    ctx.roundRect(-bw * 2.3, 10, bw * 4.6, 4.5, 2);
    ctx.fill();

    ctx.fillStyle = '#3B342E';
    ctx.fillRect(-2.1, 14.5, 4.2, 11);
    ctx.strokeStyle = sword.tassel;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 25.5);
    ctx.quadraticCurveTo(4 + Math.sin(this.time * 5) * 3.5, 32, 2, 38);
    ctx.stroke();

    ctx.restore();
  }

  drawEffects(ctx, w, h) {
    const m = this.getStageMetrics();
    for (const r of this.ripples) {
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const s of this.slashes) {
      const a = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (s.type === 'arc' || s.type === 'heavy' || s.type === 'lotus') {
        ctx.translate(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width * (0.6 + a * 0.65);
        ctx.lineCap = 'round';
        ctx.beginPath();
        const start = s.dir > 0 ? -1.2 : Math.PI - 1.2;
        ctx.arc(0, 0, s.radius * (1.2 - a * 0.25), start, start + 2.2);
        ctx.stroke();
        ctx.strokeStyle = s.core;
        ctx.lineWidth = Math.max(2, s.width * 0.35);
        ctx.stroke();
      } else if (s.type === 'beam') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width * (0.7 + a * 0.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.fromX, s.fromY);
        ctx.lineTo(s.toX, s.toY);
        ctx.stroke();
        ctx.strokeStyle = s.core;
        ctx.lineWidth = 2.4;
        ctx.stroke();
      } else if (s.type === 'lightning') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(s.fromX, s.fromY);
        for (let i = 1; i < 6; i += 1) {
          const t = i / 6;
          ctx.lineTo(
            s.fromX + (s.toX - s.fromX) * t + (Math.random() - 0.5) * 20,
            s.fromY + (s.toY - s.fromY) * t + (Math.random() - 0.5) * 28,
          );
        }
        ctx.lineTo(s.toX, s.toY);
        ctx.stroke();
        ctx.strokeStyle = s.core;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const b of this.bolts) {
      if (b.elapsed >= b.delay && b.elapsed <= b.delay + b.duration) {
        const a = 1 - (b.elapsed - b.delay) / b.duration;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(b.targetX + (Math.random() - 0.5) * 32, m.top + 12);
        for (let step = 1; step <= 5; step += 1) {
          const t = step / 5;
          ctx.lineTo(b.targetX + (Math.random() - 0.5) * 28, m.top + 12 + (b.targetY - m.top - 12) * t);
        }
        ctx.stroke();
        ctx.strokeStyle = '#FFFDF4';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }
    }

    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      if (p.rot) ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'leaf' || p.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.lineTo(p.r * 0.55, 0);
        ctx.lineTo(0, p.r);
        ctx.lineTo(-p.r * 0.55, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const pop of this.popups) {
      const a = Math.min(1, pop.life / (pop.maxLife * 0.55));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = pop.big ? '700 18px "Songti SC", "PingFang SC", serif' : '700 14px "Songti SC", "PingFang SC", serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFDF7';
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    if (this.sealStamp) {
      const s = this.sealStamp;
      const a = Math.min(1, s.life / 0.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(m.cx, m.top + m.height * 0.34);
      ctx.fillStyle = 'rgba(248,243,231,0.94)';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-72, -24, 144, 48, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 21px "Songti SC", "STSong", serif';
      ctx.fillStyle = s.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, 0, 1);
      ctx.restore();
    }
  }
}
