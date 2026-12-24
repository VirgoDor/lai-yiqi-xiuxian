// 《来一起修仙》清雅水墨宣纸 Canvas 2D 渲染器
// 支持：多层淡墨山水、男女水墨纸娃娃 4 部位实时换装（飞剑/道袍/发冠/灵靴）、
// 7 把飞剑专属普攻特效、五行法诀特效、药园/炼丹/双修/渡劫天雷演出

import { ELEMENTS, EQUIPMENT_BY_ID, HERBS_BY_ID, PALETTE } from './engine/config.js';

export class InkRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.scene = 'cave'; // title | cave | explore | garden | alchemy | forge | duel | tribulation
    this.zoneTheme = 'bamboo';
    this.shake = 0;
    this.flash = 0;
    this.flashColor = '#FFF8E8';
    this.particles = [];
    this.slashes = [];
    this.bolts = [];
    this.popups = [];
    this.ripples = [];
    this.sealStamp = null; // { text, color, alpha, scale }
    this.duelVisual = null; // { attacker, defender, attackerHp, attackerMaxHp, defenderHp, defenderMaxHp, attackerLunge, defenderLunge, attackerHurt, defenderHurt }
    this.motes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 0.137) % 1,
      y: (i * 0.291) % 1,
      r: 1.3 + (i % 3) * 0.9,
      sp: 0.015 + (i % 5) * 0.006,
      phase: i * 1.1,
    }));
    this.paperGrain = null;
    this.drawCalls = 0;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(180, Math.round(rect.height));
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
  }

  buildPaperGrain() {
    const off = document.createElement('canvas');
    off.width = 128;
    off.height = 128;
    const g = off.getContext('2d');
    g.fillStyle = PALETTE.paper;
    g.fillRect(0, 0, 128, 128);
    // 细腻宣纸纤维与淡墨颗粒
    for (let i = 0; i < 240; i += 1) {
      const x = (i * 53) % 128;
      const y = (i * 97) % 128;
      g.fillStyle = i % 2 === 0 ? 'rgba(130,115,90,0.032)' : 'rgba(255,252,244,0.05)';
      g.fillRect(x, y, 2 + (i % 5), 1);
    }
    this.paperGrain = this.ctx.createPattern(off, 'repeat');
  }

  setScene(scene, zoneTheme = 'bamboo') {
    this.scene = scene;
    if (zoneTheme) this.zoneTheme = zoneTheme;
  }

  triggerMeditateRipple(gainText) {
    const cx = (this.width || 360) * 0.5;
    const cy = (this.height || 260) * 0.62;
    this.ripples.push({ x: cx, y: cy, r: 16, maxR: 120, alpha: 0.72, color: PALETTE.jade });
    for (let i = 0; i < 10; i += 1) {
      const ang = (Math.PI * 2 * i) / 10 + this.time;
      this.particles.push({
        x: cx + Math.cos(ang) * 58,
        y: cy + Math.sin(ang) * 32,
        vx: -Math.cos(ang) * 58,
        vy: -Math.sin(ang) * 36 - 12,
        life: 0.75,
        maxLife: 0.75,
        r: 2.6,
        color: i % 3 === 0 ? PALETTE.gold : PALETTE.jade,
        kind: 'mote',
      });
    }
    if (gainText) this.spawnPopup(cx, cy - 58, gainText, PALETTE.jade);
  }

  spawnPopup(x, y, text, color = PALETTE.vermilion, big = false) {
    this.popups.push({ x, y, vy: -34, text, color, big, life: 1.05, maxLife: 1.05 });
  }

  triggerSeal(text, color = PALETTE.vermilion) {
    this.sealStamp = { text, color, life: 1.9, maxLife: 1.9 };
  }

  triggerTribulationBolts(count, success) {
    const w = this.width || 360;
    const h = this.height || 260;
    this.bolts = [];
    for (let i = 0; i < count; i += 1) {
      this.bolts.push({
        delay: i * 0.26,
        duration: 0.28,
        elapsed: 0,
        targetX: w * 0.5 + (i % 2 === 0 ? -10 : 10),
        targetY: h * 0.62,
        color: i >= count - 2 ? '#C5943E' : '#6A53A8',
        triggered: false,
      });
    }
    this.tribulationResult = { success, done: false };
  }

  // 每把飞剑专属普攻特效 + 五行法诀特效
  spawnAttackVfx(vfxType, fromX, fromY, toX, toY, isCrit = false) {
    const dir = toX >= fromX ? 1 : -1;
    const mx = (fromX + toX) * 0.5;
    const my = (fromY + toY) * 0.5;

    if (vfxType === 'bamboo') {
      // 青竹木剑：翠竹剑叶斩
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#4E8F64', core: '#E3F7DF', width: 5, life: 0.44, maxLife: 0.44, radius: 46 });
      for (let i = 0; i < 12; i += 1) {
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 40,
          y: my + (Math.random() - 0.5) * 35,
          vx: dir * (75 + Math.random() * 90),
          vy: (Math.random() - 0.5) * 75,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8,
          life: 0.65,
          maxLife: 0.65,
          r: 6,
          color: i % 2 === 0 ? '#4B8E62' : '#7EC28E',
          kind: 'leaf',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 7 : 3.5);
    } else if (vfxType === 'ink_heavy') {
      // 玄铁重剑：墨浪裂空劈
      this.slashes.push({ type: 'heavy', x: toX, y: toY, dir, color: '#232927', core: '#9BA5A0', width: 11, life: 0.48, maxLife: 0.48, radius: 56 });
      for (let i = 0; i < 14; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 45 + Math.random() * 110;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 0.55,
          maxLife: 0.55,
          r: 2.5 + Math.random() * 4.5,
          color: i % 3 === 0 ? '#5D6663' : '#1E2422',
          kind: 'inkdrop',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 11 : 6.5);
    } else if (vfxType === 'frost') {
      // 寒霜灵剑：霜华冰晶刺
      this.slashes.push({ type: 'beam', fromX, fromY, toX, toY, color: '#64A8D1', core: '#F0FAFF', width: 5, life: 0.4, maxLife: 0.4 });
      for (let i = 0; i < 14; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: toX + (Math.random() - 0.5) * 20,
          y: toY + (Math.random() - 0.5) * 20,
          vx: Math.cos(ang) * (50 + Math.random() * 85),
          vy: Math.sin(ang) * (50 + Math.random() * 85),
          rot: ang,
          vrot: 4,
          life: 0.62,
          maxLife: 0.62,
          r: 5 + Math.random() * 3,
          color: i % 2 === 0 ? '#7EC2E8' : '#EBF8FF',
          kind: 'shard',
        });
      }
      this.ripples.push({ x: toX, y: toY, r: 8, maxR: 54, alpha: 0.65, color: '#5A9BC2' });
      this.shake = Math.max(this.shake, isCrit ? 8 : 4.5);
    } else if (vfxType === 'flame') {
      // 赤焰飞剑：离火流焰斩
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#C9442A', core: '#FFE299', width: 8, life: 0.46, maxLife: 0.46, radius: 52 });
      for (let i = 0; i < 16; i += 1) {
        this.particles.push({
          x: mx + (Math.random() - 0.5) * 55,
          y: my + (Math.random() - 0.5) * 30,
          vx: dir * (65 + Math.random() * 80),
          vy: -30 - Math.random() * 75,
          life: 0.6,
          maxLife: 0.6,
          r: 3 + Math.random() * 4,
          color: i % 3 === 0 ? '#FFD27A' : '#D44D2E',
          kind: 'ember',
        });
      }
      this.flash = 0.16;
      this.flashColor = '#FFE6D4';
      this.shake = Math.max(this.shake, isCrit ? 9 : 5.5);
    } else if (vfxType === 'lotus') {
      // 青莲灵剑：青莲水墨剑气
      this.ripples.push({ x: toX, y: toY, r: 10, maxR: 68, alpha: 0.78, color: '#3F9A84' });
      this.slashes.push({ type: 'lotus', x: toX, y: toY, dir, color: '#3F9A84', core: '#E4FFF6', width: 6, life: 0.52, maxLife: 0.52, radius: 50 });
      for (let i = 0; i < 14; i += 1) {
        const ang = (Math.PI * 2 * i) / 14;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 76,
          vy: Math.sin(ang) * 54,
          rot: ang,
          vrot: 5,
          life: 0.65,
          maxLife: 0.65,
          r: 6,
          color: i % 2 === 0 ? '#49AA93' : '#C5943E',
          kind: 'petal',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 8.5 : 5);
    } else if (vfxType === 'thunder') {
      // 紫霄雷剑：紫电惊雷贯
      this.slashes.push({ type: 'lightning', fromX, fromY, toX, toY, color: '#6E4BB8', core: '#F5EAFF', width: 5, life: 0.42, maxLife: 0.42 });
      for (let i = 0; i < 14; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 95,
          vy: Math.sin(ang) * 95,
          life: 0.42,
          maxLife: 0.42,
          r: 2.5,
          color: i % 2 === 0 ? '#8E6BE0' : '#FFE999',
          kind: 'mote',
        });
      }
      this.flash = 0.24;
      this.flashColor = '#EFE4FF';
      this.shake = Math.max(this.shake, isCrit ? 11 : 7);
    } else if (vfxType === 'taixu') {
      // 太虚仙剑：金墨莲华剑芒
      this.slashes.push({ type: 'arc', x: toX, y: toY, dir, color: '#C5943E', core: '#FFF9DF', width: 9, life: 0.56, maxLife: 0.56, radius: 60 });
      this.slashes.push({ type: 'lotus', x: toX, y: toY, dir: -dir, color: '#232927', core: '#E5BD67', width: 6, life: 0.56, maxLife: 0.56, radius: 44 });
      this.ripples.push({ x: toX, y: toY, r: 12, maxR: 82, alpha: 0.82, color: '#C5943E' });
      for (let i = 0; i < 18; i += 1) {
        const ang = (Math.PI * 2 * i) / 18;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * (70 + (i % 3) * 28),
          vy: Math.sin(ang) * (58 + (i % 3) * 22),
          rot: ang,
          vrot: 4,
          life: 0.72,
          maxLife: 0.72,
          r: 6.5,
          color: i % 3 === 0 ? '#232927' : '#DFB254',
          kind: 'petal',
        });
      }
      this.flash = 0.26;
      this.flashColor = '#FFF5D8';
      this.shake = Math.max(this.shake, 10);
    } else {
      // 五行主动法诀特效 elem_metal | elem_wood | elem_water | elem_fire | elem_earth
      const elemKey = vfxType.replace('elem_', '');
      const el = ELEMENTS[elemKey] || ELEMENTS.metal;
      this.slashes.push({ type: 'beam', fromX, fromY, toX, toY, color: el.color, core: '#FFFDF6', width: 7, life: 0.45, maxLife: 0.45 });
      this.ripples.push({ x: toX, y: toY, r: 10, maxR: 62, alpha: 0.75, color: el.color });
      for (let i = 0; i < 12; i += 1) {
        const ang = (Math.PI * 2 * i) / 12;
        this.particles.push({
          x: toX,
          y: toY,
          vx: Math.cos(ang) * 78,
          vy: Math.sin(ang) * 60,
          life: 0.55,
          maxLife: 0.55,
          r: 3.5,
          color: el.color,
          kind: 'mote',
        });
      }
      this.shake = Math.max(this.shake, isCrit ? 9 : 5);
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
      r.alpha -= safeDt * 1.1;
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
        this.shake = 10;
        this.flash = 0.28;
        this.flashColor = '#EFE8FF';
        this.ripples.push({ x: b.targetX, y: b.targetY, r: 14, maxR: 88, alpha: 0.82, color: b.color });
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

    // 1. 宣纸底色与四边淡墨晕染
    this.drawBackdrop(ctx, w, h);

    // 2. 根据当前场景绘制主体内容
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
    } else {
      // title / cave / explore
      this.drawCaveOrExploreScene(ctx, w, h, state, app);
    }

    // 3. 灵气涟漪、武器剑气特效、粒子、飘字、雷电与印章
    this.drawEffects(ctx, w, h);

    // 4. 闪光层
    if (this.flash > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flash;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawBackdrop(ctx, w, h) {
    ctx.fillStyle = this.paperGrain || PALETTE.paper;
    ctx.fillRect(0, 0, w, h);
    this.drawCalls += 1;

    // 柔和宣纸天地渐变
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (this.scene === 'tribulation') {
      sky.addColorStop(0, 'rgba(38,44,54,0.44)');
      sky.addColorStop(0.55, 'rgba(65,70,82,0.18)');
      sky.addColorStop(1, 'rgba(244,239,227,0.12)');
    } else if (this.scene === 'explore' && this.zoneTheme === 'flame') {
      sky.addColorStop(0, 'rgba(184,78,52,0.14)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else if (this.scene === 'explore' && this.zoneTheme === 'frost') {
      sky.addColorStop(0, 'rgba(72,126,160,0.15)');
      sky.addColorStop(1, 'rgba(244,239,227,0)');
    } else {
      sky.addColorStop(0, 'rgba(110,148,132,0.12)');
      sky.addColorStop(0.65, 'rgba(244,239,227,0)');
      sky.addColorStop(1, 'rgba(92,102,94,0.09)');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 淡墨红日/残月
    ctx.save();
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.24, 24, 0, Math.PI * 2);
    ctx.fillStyle = this.scene === 'tribulation' ? 'rgba(130,115,175,0.22)' : 'rgba(184,59,42,0.13)';
    ctx.fill();
    ctx.restore();

    // 远山淡墨两层
    this.drawMountainLayer(ctx, w, h, h * 0.62, 26, 'rgba(58,86,78,0.13)', 0.4);
    this.drawMountainLayer(ctx, w, h, h * 0.73, 20, 'rgba(42,60,56,0.18)', 1.7);

    // 流动淡白云岚
    const drift = (this.time * 9) % (w + 160);
    ctx.fillStyle = 'rgba(249,246,238,0.58)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((drift + i * 165) % (w + 160)) - 80;
      const cy = h * (0.28 + i * 0.14);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 56 + i * 12, 10 + i * 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 左侧轻摇竹枝剪影
    this.drawBambooAccent(ctx, 18, h * 0.86, h * 0.56);

    // 漂浮灵气微尘
    for (const m of this.motes) {
      const mx = m.x * w + Math.sin(this.time * 0.9 + m.phase) * 8;
      const my = m.y * h;
      ctx.fillStyle = m.r > 2 ? 'rgba(197,148,62,0.28)' : 'rgba(58,107,92,0.24)';
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 宣纸内框细墨线
    ctx.strokeStyle = 'rgba(35,41,39,0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(7, 7, w - 14, h - 14);
  }

  drawMountainLayer(ctx, w, h, baseY, amp, color, offset) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const y = baseY - Math.sin(x * 0.012 + offset) * amp - Math.cos(x * 0.025 - offset) * (amp * 0.45);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    this.drawCalls += 1;
  }

  drawBambooAccent(ctx, x, bottomY, height) {
    const sway = Math.sin(this.time * 1.1) * 4;
    ctx.save();
    ctx.strokeStyle = 'rgba(48,74,64,0.28)';
    ctx.lineWidth = 2.4;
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
      ctx.ellipse(bx + 12, by - 4, 12, 3, -0.35 + sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 18, by + 4, 9, 2.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCaveOrExploreScene(ctx, w, h, state, app) {
    const cx = w * 0.5;
    const baseY = h * 0.78;

    // 聚灵阵水墨法环
    ctx.save();
    ctx.translate(cx, baseY + 6);
    ctx.scale(1, 0.32);
    ctx.strokeStyle = 'rgba(58,107,92,0.38)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 56, this.time * 0.45, this.time * 0.45 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 若正在双修，在右侧绘出道侣同修身影与太极连线
    const dual = state?.dualCultivation && state.dualCultivation.endsAt > Date.now() ? state.dualCultivation : null;
    if (dual && this.scene === 'cave') {
      // 双修灵气连线
      ctx.save();
      ctx.strokeStyle = 'rgba(184,59,42,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, baseY - 40);
      ctx.quadraticCurveTo(cx, baseY - 68 + Math.sin(this.time * 3) * 6, w * 0.65, baseY - 40);
      ctx.stroke();
      ctx.restore();

      this.drawCultivator(ctx, w * 0.35, baseY, { appearance: app, scale: 0.96, facing: 1, seated: true });
      this.drawCultivator(ctx, w * 0.66, baseY, {
        appearance: { ...(dual.appearance || {}), gender: dual.gender || 'female' },
        scale: 0.9,
        facing: -1,
        seated: true,
        ghostTint: true,
      });
    } else {
      // 护法远景小影
      const gCount = Math.min(3, state?.guardians?.length || 0);
      for (let i = 0; i < gCount; i += 1) {
        const gx = i === 0 ? w * 0.18 : i === 1 ? w * 0.82 : w * 0.26;
        const gy = baseY - 12 - i * 4;
        const g = state.guardians[i];
        this.drawCultivator(ctx, gx, gy, {
          appearance: { gender: g.gender || 'male', sword: 'bamboo_sword', robe: 'linen_robe', crown: 'wood_pin', boots: 'cloth_boots' },
          scale: 0.55,
          facing: gx < cx ? 1 : -1,
          seated: false,
          ghostTint: true,
        });
      }

      // 主角（站立展示 4 部位换装，包括灵靴与飞剑！）
      this.drawCultivator(ctx, cx, baseY, {
        appearance: app,
        scale: this.scene === 'title' ? 1.15 : 1.06,
        facing: 1,
        seated: false,
      });
    }
  }

  drawForgePreviewScene(ctx, w, h, app) {
    const cx = w * 0.5;
    const baseY = h * 0.8;
    // 剑台青石底座
    ctx.fillStyle = 'rgba(48,60,56,0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 6, 86, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    this.drawCultivator(ctx, cx, baseY, { appearance: app, scale: 1.16, facing: 1, seated: false });
  }

  drawGardenScene(ctx, w, h, state) {
    const plots = state?.plots || [];
    const maxPlots = 6;
    const cols = 3;
    const startX = w * 0.22;
    const gapX = w * 0.28;
    const startY = h * 0.44;
    const gapY = h * 0.3;
    const now = Date.now();

    for (let i = 0; i < maxPlots; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * gapX;
      const y = startY + row * gapY;
      const plot = plots[i];

      // 灵田方框
      ctx.save();
      ctx.fillStyle = 'rgba(138,118,86,0.18)';
      ctx.strokeStyle = 'rgba(58,107,92,0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 34, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (plot?.herbId) {
        const herb = HERBS_BY_ID[plot.herbId];
        const total = Math.max(1000, plot.readyAt - plot.plantedAt);
        const pct = Math.min(1, Math.max(0.15, (now - plot.plantedAt) / total));
        const sway = Math.sin(this.time * 2.2 + i) * 3;
        ctx.strokeStyle = herb?.color || PALETTE.jade;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x, y + 10);
        ctx.quadraticCurveTo(x + sway, y - 10 * pct, x + sway * 1.4, y - 28 * pct);
        ctx.stroke();

        ctx.fillStyle = herb?.color || PALETTE.jade;
        ctx.beginPath();
        ctx.ellipse(x - 7 + sway, y - 14 * pct, 8 * pct, 3.5 * pct, -0.5, 0, Math.PI * 2);
        ctx.ellipse(x + 8 + sway, y - 18 * pct, 8 * pct, 3.5 * pct, 0.5, 0, Math.PI * 2);
        ctx.fill();

        if (pct >= 1) {
          ctx.fillStyle = PALETTE.gold;
          ctx.beginPath();
          ctx.arc(x + sway * 1.4, y - 30, 4.5 + Math.sin(this.time * 5) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawAlchemyScene(ctx, w, h) {
    const cx = w * 0.5;
    const cy = h * 0.62;
    ctx.save();
    // 丹火
    const fH = 18 + Math.sin(this.time * 9) * 5;
    ctx.fillStyle = 'rgba(208,76,46,0.58)';
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 32);
    ctx.quadraticCurveTo(cx, cy + 32 - fH * 1.4, cx + 24, cy + 32);
    ctx.fill();
    // 三足青铜水墨丹炉
    ctx.fillStyle = '#384A44';
    ctx.strokeStyle = '#232927';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 42, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 炉盖与金纹
    ctx.fillStyle = '#C5943E';
    ctx.fillRect(cx - 28, cy - 26, 56, 6);
    ctx.beginPath();
    ctx.arc(cx, cy - 31, 8, 0, Math.PI * 2);
    ctx.fill();
    // 丹烟
    ctx.strokeStyle = 'rgba(58,107,92,0.35)';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 10, cy - 38);
      ctx.bezierCurveTo(
        cx + i * 16 + Math.sin(this.time * 2 + i) * 10,
        cy - 65,
        cx + i * 8 - Math.sin(this.time * 2 + i) * 10,
        cy - 88,
        cx + i * 14,
        cy - 112,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  drawTribulationScene(ctx, w, h, app) {
    const cx = w * 0.5;
    const baseY = h * 0.8;
    // 压顶水墨劫云
    ctx.save();
    ctx.fillStyle = 'rgba(36,40,52,0.55)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(w * (0.18 + i * 0.16), 28 + Math.sin(this.time * 2 + i) * 4, 48, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 护劫灵罩
    ctx.save();
    ctx.strokeStyle = 'rgba(197,148,62,0.58)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, baseY - 50, 56 + Math.sin(this.time * 6) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    this.drawCultivator(ctx, cx, baseY, { appearance: app, scale: 1.05, facing: 1, seated: false });
  }

  drawDuelScene(ctx, w, h) {
    const d = this.duelVisual;
    const baseY = h * 0.8;
    const ax = w * 0.27 + (d.attackerLunge || 0);
    const dx = w * 0.73 - (d.defenderLunge || 0);

    // 水墨擂台地线
    ctx.strokeStyle = 'rgba(35,41,39,0.2)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, baseY + 8);
    ctx.lineTo(w * 0.9, baseY + 8);
    ctx.stroke();

    this.drawCultivator(ctx, ax, baseY, {
      appearance: d.attacker.appearance,
      scale: 0.98,
      facing: 1,
      hurt: d.attackerHurt,
    });
    this.drawCultivator(ctx, dx, baseY, {
      appearance: d.defender.appearance,
      scale: 0.98,
      facing: -1,
      hurt: d.defenderHurt,
    });

    // 双方简洁水墨气血条
    this.drawHpBar(ctx, 18, 16, w * 0.4, d.attacker.name, d.attackerHp, d.attackerMaxHp, d.attackerShield || 0, ELEMENTS[d.attacker.element]?.color || PALETTE.jade);
    this.drawHpBar(ctx, w - 18 - w * 0.4, 16, w * 0.4, d.defender.name, d.defenderHp, d.defenderMaxHp, d.defenderShield || 0, PALETTE.vermilion);
  }

  drawHpBar(ctx, x, y, width, name, hp, maxHp, shield, fill) {
    const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    ctx.save();
    ctx.font = '600 12px "Songti SC", "PingFang SC", serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`${name}  ${hp}/${maxHp}`, x, y + 11);
    ctx.fillStyle = 'rgba(35,41,39,0.12)';
    ctx.fillRect(x, y + 16, width, 7);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y + 16, width * pct, 7);
    if (shield > 0) {
      ctx.fillStyle = 'rgba(72,142,188,0.8)';
      ctx.fillRect(x, y + 24, width * Math.min(1, shield / Math.max(1, maxHp)), 3);
    }
    ctx.restore();
  }

  // 核心纸娃娃绘制器：根据 gender + 飞剑/道袍/发冠/灵靴 实时改变外观
  drawCultivator(ctx, x, y, { appearance = {}, scale = 1, facing = 1, seated = false, hurt = 0, ghostTint = false } = {}) {
    const gender = appearance.gender === 'female' ? 'female' : 'male';
    const swordTpl = EQUIPMENT_BY_ID[appearance.sword || 'bamboo_sword'] || EQUIPMENT_BY_ID.bamboo_sword;
    const robeTpl = EQUIPMENT_BY_ID[appearance.robe || 'linen_robe'] || EQUIPMENT_BY_ID.linen_robe;
    const crownTpl = EQUIPMENT_BY_ID[appearance.crown || 'wood_pin'] || EQUIPMENT_BY_ID.wood_pin;
    const bootsTpl = EQUIPMENT_BY_ID[appearance.boots || 'cloth_boots'] || EQUIPMENT_BY_ID.cloth_boots;

    const bob = Math.sin(this.time * 2.4 + x * 0.02) * 2.2;
    const robe = robeTpl.visual;
    const crown = crownTpl.visual;
    const boots = bootsTpl.visual;
    const sword = swordTpl.visual;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * scale, scale);
    if (ghostTint) ctx.globalAlpha = 0.76;

    // 脚下淡墨影
    ctx.fillStyle = 'rgba(35,41,39,0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // === 4. 灵靴（足下云气 + 履饰外观）===
    if (!seated) {
      if (boots.aura) {
        ctx.strokeStyle = boots.aura;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 2, 26 + Math.sin(this.time * 4) * 2, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = boots.main;
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.4;
      // 左靴 & 右靴
      ctx.beginPath();
      ctx.roundRect(-14, -9, 11, 11, [3, 6, 3, 2]);
      ctx.roundRect(3, -9, 12, 11, [3, 6, 3, 2]);
      ctx.fill();
      ctx.stroke();
      // 靴口镶边
      ctx.fillStyle = boots.trim;
      ctx.fillRect(-13, -9, 9, 3);
      ctx.fillRect(4, -9, 10, 3);
    }

    // === 2. 道袍（仙袍主色 / 飘带 / 男女剪裁）===
    if (robe.ribbon) {
      const wave = Math.sin(this.time * 3.1) * 7;
      ctx.strokeStyle = robe.secondary;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-12, -52);
      ctx.bezierCurveTo(-34, -46 + wave, -38, -22 - wave, -26, -8);
      ctx.moveTo(12, -52);
      ctx.bezierCurveTo(32, -42 - wave, 36, -24 + wave, 26, -12);
      ctx.stroke();
    }

    ctx.fillStyle = hurt > 0.2 ? '#E8B8B0' : robe.primary;
    ctx.strokeStyle = robe.trim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (seated) {
      ctx.moveTo(-12, -56);
      ctx.lineTo(12, -56);
      ctx.quadraticCurveTo(28, -28, 30, -2);
      ctx.lineTo(-30, -2);
      ctx.quadraticCurveTo(-28, -28, -12, -56);
    } else if (gender === 'female') {
      // 女修广袖仙裙轮廓
      ctx.moveTo(-11, -66);
      ctx.lineTo(11, -66);
      ctx.lineTo(25, -42);
      ctx.lineTo(14, -40);
      ctx.quadraticCurveTo(22, -18, 25, -7);
      ctx.lineTo(-25, -7);
      ctx.quadraticCurveTo(-22, -18, -14, -40);
      ctx.lineTo(-25, -42);
    } else {
      // 男修挺拔道袍轮廓
      ctx.moveTo(-13, -68);
      ctx.lineTo(13, -68);
      ctx.lineTo(22, -42);
      ctx.lineTo(14, -40);
      ctx.lineTo(18, -8);
      ctx.lineTo(-18, -8);
      ctx.lineTo(-14, -40);
      ctx.lineTo(-22, -42);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 交领与下摆纹样
    ctx.strokeStyle = robe.secondary;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-8, seated ? -56 : -66);
    ctx.lineTo(3, seated ? -40 : -48);
    ctx.moveTo(8, seated ? -56 : -66);
    ctx.lineTo(-3, seated ? -40 : -48);
    ctx.stroke();

    // 腰带与流苏
    const waistY = seated ? -30 : -42;
    ctx.fillStyle = robe.sash;
    ctx.fillRect(-13, waistY, 26, 5);
    ctx.fillStyle = robe.secondary;
    ctx.fillRect(-2, waistY + 5, 4, 14);

    // 头部与墨发
    const headY = seated ? -69 : -81;
    // 背后长发
    ctx.fillStyle = '#202624';
    ctx.beginPath();
    if (gender === 'female') {
      ctx.ellipse(0, headY + 8, 16, 20, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(-2, headY + 5, 13, 15, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // 宣纸白面庞
    ctx.fillStyle = '#F7EDE0';
    ctx.strokeStyle = '#3A3E3C';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, headY, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 清雅眉眼（墨点与淡眉）
    ctx.fillStyle = '#232927';
    ctx.beginPath();
    ctx.arc(-3.6, headY - 0.5, 1.3, 0, Math.PI * 2);
    ctx.arc(4.2, headY - 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    if (gender === 'female') {
      ctx.fillStyle = 'rgba(184,59,42,0.45)';
      ctx.beginPath();
      ctx.arc(0.4, headY + 4.8, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 发髻
    ctx.fillStyle = '#1E2322';
    ctx.beginPath();
    ctx.arc(0, headY - 12, gender === 'female' ? 6.5 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    if (gender === 'female') {
      ctx.beginPath();
      ctx.arc(-8, headY - 9, 4.5, 0, Math.PI * 2);
      ctx.arc(8, headY - 9, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // === 3. 发冠（6 款不同头饰外观，男女细分）===
    this.drawCrown(ctx, 0, headY - 13, crown, gender);

    // === 1. 飞剑（悬浮身侧，7 把专属剑形与剑意灵光）===
    const sx = 34;
    const sy = (seated ? -44 : -56) + Math.sin(this.time * 3.4) * 5;
    this.drawSword(ctx, sx, sy, sword);

    ctx.restore();
    this.drawCalls += 6;
  }

  drawCrown(ctx, cx, cy, crown, gender) {
    ctx.save();
    if (crown.glow) {
      ctx.fillStyle = 'rgba(220,174,76,0.28)';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = crown.main;
    ctx.fillStyle = crown.main;
    ctx.lineWidth = 2;

    if (crown.style === 'pin') {
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy + 2);
      ctx.lineTo(cx + 13, cy - 3);
      ctx.stroke();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx + 13, cy - 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (crown.style === 'jade' || crown.style === 'circlet') {
      ctx.beginPath();
      ctx.roundRect(cx - 7, cy - 6, 14, 7, 3);
      ctx.fill();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 2.5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (crown.style === 'phoenix' || crown.style === 'thunder') {
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 2);
      ctx.lineTo(cx - 6, cy - 9);
      ctx.lineTo(cx, cy - 5);
      ctx.lineTo(cx + 6, cy - 9);
      ctx.lineTo(cx + 10, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
      if (gender === 'female') {
        // 步摇垂珠
        ctx.strokeStyle = crown.main;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy + 2);
        ctx.lineTo(cx - 12, cy + 10);
        ctx.moveTo(cx + 10, cy + 2);
        ctx.lineTo(cx + 12, cy + 10);
        ctx.stroke();
      }
    } else {
      // 太虚金莲冠
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(cx + i * 4, cy - 4 - (2 - Math.abs(i)) * 2.5, 3, 6.5, i * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = crown.gem;
      ctx.beginPath();
      ctx.arc(cx, cy - 5, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSword(ctx, x, y, sword) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.32 + Math.sin(this.time * 2.1) * 0.06);

    // 剑意灵光
    ctx.fillStyle = sword.aura;
    ctx.beginPath();
    ctx.ellipse(0, -10, sword.shape === 'heavy' ? 11 : 7, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 剑身
    const bw = sword.shape === 'heavy' ? 6.5 : sword.shape === 'immortal' ? 5.2 : 3.8;
    ctx.fillStyle = sword.blade;
    ctx.strokeStyle = '#232927';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(bw, -26);
    ctx.lineTo(bw * 0.85, 10);
    ctx.lineTo(-bw * 0.85, 10);
    ctx.lineTo(-bw, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 剑脊高光
    ctx.strokeStyle = sword.edge;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(0, 8);
    ctx.stroke();

    // 剑格
    ctx.fillStyle = sword.guard;
    ctx.beginPath();
    ctx.roundRect(-bw * 2.2, 9, bw * 4.4, 4.2, 2);
    ctx.fill();

    // 剑柄与剑穗
    ctx.fillStyle = '#3B342E';
    ctx.fillRect(-2, 13, 4, 10);
    ctx.strokeStyle = sword.tassel;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 23);
    ctx.quadraticCurveTo(4 + Math.sin(this.time * 5) * 3, 29, 2, 34);
    ctx.stroke();

    ctx.restore();
  }

  drawEffects(ctx, w, h) {
    // 涟漪
    for (const r of this.ripples) {
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 剑气/法诀特效
    for (const s of this.slashes) {
      const a = Math.max(0, s.life / s.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      if (s.type === 'arc' || s.type === 'heavy' || s.type === 'lotus') {
        ctx.translate(s.x, s.y);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.width * (0.6 + a * 0.6);
        ctx.lineCap = 'round';
        ctx.beginPath();
        const start = s.dir > 0 ? -1.2 : Math.PI - 1.2;
        ctx.arc(0, 0, s.radius * (1.18 - a * 0.25), start, start + 2.2);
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
        ctx.lineWidth = 2.2;
        ctx.stroke();
      } else if (s.type === 'lightning') {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(s.fromX, s.fromY);
        for (let i = 1; i < 6; i += 1) {
          const t = i / 6;
          ctx.lineTo(
            s.fromX + (s.toX - s.fromX) * t + (Math.random() - 0.5) * 18,
            s.fromY + (s.toY - s.fromY) * t + (Math.random() - 0.5) * 26,
          );
        }
        ctx.lineTo(s.toX, s.toY);
        ctx.stroke();
        ctx.strokeStyle = s.core;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 天劫落雷
    for (const b of this.bolts) {
      if (b.elapsed >= b.delay && b.elapsed <= b.delay + b.duration) {
        const a = 1 - (b.elapsed - b.delay) / b.duration;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(b.targetX + (Math.random() - 0.5) * 30, 12);
        for (let step = 1; step <= 5; step += 1) {
          const t = step / 5;
          ctx.lineTo(b.targetX + (Math.random() - 0.5) * 26, 12 + (b.targetY - 12) * t);
        }
        ctx.stroke();
        ctx.strokeStyle = '#FFFDF4';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 粒子
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      if (p.rot) ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'leaf' || p.kind === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.5, 0, 0, Math.PI * 2);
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

    // 飘字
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

    // 朱砂印章落款（渡劫成功 / 破境）
    if (this.sealStamp) {
      const s = this.sealStamp;
      const a = Math.min(1, s.life / 0.6);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(w * 0.5, h * 0.34);
      ctx.fillStyle = 'rgba(244,239,227,0.92)';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-64, -22, 128, 44, 6);
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 20px "Songti SC", "STSong", serif';
      ctx.fillStyle = s.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, 0, 1);
      ctx.restore();
    }
  }
}
