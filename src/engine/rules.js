// 《来一起修仙》纯确定性核心引擎（零 DOM 依赖，支持原样迁移至 Node 后端防作弊校验）
import {
  ACTIVE_SKILLS,
  ADVENTURES,
  AFFIX_POOL,
  AI_DAOISTS,
  ELEMENTS,
  EQUIPMENT_BY_ID,
  EQUIPMENT_CATALOG,
  EXPLORE_ZONES,
  GRADES,
  HERBS_BY_ID,
  PASSIVE_SKILLS,
  PILLS_BY_ID,
  REALMS,
  SUB_REALMS,
  config,
} from './config.js';

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function getRealmInfo(realmIdx, subRealm) {
  const r = REALMS[Math.min(REALMS.length - 1, Math.max(0, realmIdx))];
  const sub = SUB_REALMS[Math.min(3, Math.max(0, subRealm))];
  const isMax = realmIdx === REALMS.length - 1 && subRealm === 3;
  const qiReq = Math.round(r.qiReqBase * (1 + subRealm * 0.55));
  return {
    realm: r,
    subName: sub,
    label: `${r.name}${sub}`,
    qiReq,
    isMajorBreak: subRealm === 3 && realmIdx < REALMS.length - 1,
    isMax,
  };
}

export function makeItemInstance(templateId, rng, forcedGrade = null) {
  const tpl = EQUIPMENT_BY_ID[templateId];
  if (!tpl) return null;
  const gradeKey = forcedGrade || tpl.grade || 'common';
  const grade = GRADES[gradeKey] || GRADES.common;
  const affixes = [];
  const pool = [...AFFIX_POOL];
  const count = grade.affixCount;
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    const idx = Math.floor(rng() * pool.length);
    const chosen = pool.splice(idx, 1)[0];
    const val = Number((chosen.min + rng() * (chosen.max - chosen.min)).toFixed(3));
    affixes.push({ key: chosen.key, label: chosen.label, value: val, pct: chosen.pct });
  }
  const uid = `${templateId}_${Math.floor(rng() * 1e9).toString(36)}`;
  return {
    uid,
    templateId,
    slot: tpl.slot,
    name: tpl.name,
    grade: gradeKey,
    enhance: 0,
    affixes,
  };
}

export function createInitialState({ name = '清风子', gender = 'male', element = 'metal', now = Date.now(), seed = 1024 } = {}) {
  const rng = mulberry32(seed);
  const el = ELEMENTS[element] ? element : 'metal';

  const starterSword = makeItemInstance('bamboo_sword', rng, 'common');
  const starterRobe = makeItemInstance('linen_robe', rng, 'common');
  const starterCrown = makeItemInstance('wood_pin', rng, 'common');
  const starterBoots = makeItemInstance('cloth_boots', rng, 'common');
  const starterJade = makeItemInstance('green_jade', rng, 'common');
  const starterSeal = makeItemInstance('wood_seal', rng, 'common');

  const elemActives = ACTIVE_SKILLS.filter((s) => s.element === el && s.unlockRealm === 0).map((s) => s.id);
  const defaultActives = [...elemActives, 'wood_heal', 'water_ward'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
  const elemPassives = PASSIVE_SKILLS.filter((s) => s.element === el && s.unlockRealm === 0).map((s) => s.id);
  const defaultPassives = [...elemPassives, 'p_earth_body'].filter((v, i, a) => a.indexOf(v) === i).slice(0, 2);

  const daoists = AI_DAOISTS.map((d) => ({
    ...d,
    affinity: d.realmIdx === 0 ? 25 : 10,
    grudge: 0,
    isPartner: false,
    capturedUntil: 0,
  }));

  return {
    version: 1,
    created: false,
    playerId: 'local_player',
    name,
    gender: gender === 'female' ? 'female' : 'male',
    element: el,
    realmIdx: 0,
    subRealm: 0,
    qi: 36,
    spiritStones: 88,
    ore: 6,
    spirit: config.maxSpiritBase,
    arrayLevel: 1,
    score: 0,
    duelWins: 0,
    speed: 1,
    tribulationPillBuff: 0,
    tribulationPity: 0,
    appearance: {
      gender: gender === 'female' ? 'female' : 'male',
      sword: starterSword.templateId,
      robe: starterRobe.templateId,
      crown: starterCrown.templateId,
      boots: starterBoots.templateId,
    },
    equipment: {
      sword: starterSword,
      robe: starterRobe,
      crown: starterCrown,
      boots: starterBoots,
      jade: starterJade,
      seal: starterSeal,
    },
    // 为 M2/M3 后续独立养成系统预留标准数据结构
    extensions: {
      natalArtifact: null,
      spiritBeast: null,
      puppet: null,
      mount: null,
      laws: [],
    },
    bag: [
      makeItemInstance('iron_sword', rng, 'common'),
      makeItemInstance('bamboo_robe', rng, 'common'),
    ],
    blueprints: [
      'bamboo_sword', 'iron_sword', 'frost_sword', 'flame_sword',
      'linen_robe', 'bamboo_robe', 'crane_robe',
      'wood_pin', 'jade_crown', 'ink_band',
      'cloth_boots', 'bamboo_boots', 'frost_boots',
      'green_jade', 'wood_seal',
    ],
    herbs: { dew_grass: 4, nine_leaf: 2, dragon_bloom: 1, dao_tea: 0 },
    pills: { qi_pill: 1, spirit_pill: 1, break_pill: 1, wash_pill: 0 },
    plots: [
      { id: 0, herbId: 'dew_grass', plantedAt: now - 12000, readyAt: now + 13000 },
      { id: 1, herbId: null, plantedAt: 0, readyAt: 0 },
      { id: 2, herbId: null, plantedAt: 0, readyAt: 0 },
      { id: 3, herbId: null, plantedAt: 0, readyAt: 0 },
      { id: 4, herbId: null, plantedAt: 0, readyAt: 0 },
      { id: 5, herbId: null, plantedAt: 0, readyAt: 0 },
    ],
    loadout: {
      actives: defaultActives,
      passives: defaultPassives,
    },
    daoists,
    guardians: [],
    dualCultivation: null,
    activeAdventure: null,
    selectedZoneId: 'qingyun_outer',
    timestamps: {
      lastTickAt: now,
      lastSpiritAt: now,
      lastGuardianAt: now,
    },
    logs: [
      { time: now, text: '踏入青云洞府，一纸宣墨启仙途。可打坐聚灵、种草炼丹，亦可历练斗法收护法。' },
    ],
  };
}

export function getUnlockedSkills(realmIdx) {
  return {
    actives: ACTIVE_SKILLS.filter((s) => s.unlockRealm <= realmIdx),
    passives: PASSIVE_SKILLS.filter((s) => s.unlockRealm <= realmIdx),
  };
}

export function computePlayerStats(state) {
  const r = REALMS[Math.min(REALMS.length - 1, state.realmIdx)];
  const subMult = 1 + state.subRealm * 0.22;
  let hp = r.hp * subMult;
  let atk = r.atk * subMult;
  let def = r.def * subMult;
  let spd = r.spd + state.subRealm * 2;
  let crit = 0.08;
  let dodge = 0.04;
  let elemDmg = 0;
  let tribulationBonus = 0;
  let qiRateBonus = 0;
  let lifesteal = 0;
  let regen = 0;
  let startShield = 0;
  let thorn = 0;
  let maxSpirit = config.maxSpiritBase + state.realmIdx * 8;

  for (const slot of Object.keys(state.equipment)) {
    const inst = state.equipment[slot];
    if (!inst) continue;
    const tpl = EQUIPMENT_BY_ID[inst.templateId];
    if (!tpl) continue;
    const enhMult = 1 + (inst.enhance || 0) * 0.14;
    const s = tpl.stats || {};
    if (s.hp) hp += s.hp * enhMult;
    if (s.atk) atk += s.atk * enhMult;
    if (s.def) def += s.def * enhMult;
    if (s.spd) spd += s.spd * enhMult;
    if (s.crit) crit += s.crit;
    if (s.dodge) dodge += s.dodge;
    if (s.elemDmg) elemDmg += s.elemDmg;
    if (s.tribulation) tribulationBonus += s.tribulation;
    if (s.qiRate) qiRateBonus += s.qiRate;
    if (s.regen) regen += s.regen;
    if (s.maxSpirit) maxSpirit += Math.round(s.maxSpirit * enhMult);
    for (const af of inst.affixes || []) {
      if (af.key === 'elemDmg') elemDmg += af.value;
      if (af.key === 'crit') crit += af.value;
      if (af.key === 'qiRate') qiRateBonus += af.value;
      if (af.key === 'tribulation') tribulationBonus += af.value;
      if (af.key === 'lifesteal') lifesteal += af.value;
      if (af.key === 'dodge') dodge += af.value;
    }
  }

  let hpPct = 0;
  let atkPct = 0;
  let defPct = 0;
  for (const pid of state.loadout.passives || []) {
    const p = PASSIVE_SKILLS.find((x) => x.id === pid);
    if (!p) continue;
    if (p.stats.hpPct) hpPct += p.stats.hpPct;
    if (p.stats.atkPct) atkPct += p.stats.atkPct;
    if (p.stats.defPct) defPct += p.stats.defPct;
    if (p.stats.crit) crit += p.stats.crit;
    if (p.stats.dodge) dodge += p.stats.dodge;
    if (p.stats.elemDmg) elemDmg += p.stats.elemDmg;
    if (p.stats.lifesteal) lifesteal += p.stats.lifesteal;
    if (p.stats.regen) regen += p.stats.regen;
    if (p.stats.startShield) startShield += p.stats.startShield;
    if (p.stats.thorn) thorn += p.stats.thorn;
  }

  hp = Math.round(hp * (1 + hpPct));
  atk = Math.round(atk * (1 + atkPct));
  def = Math.round(def * (1 + defPct));
  spd = Math.round(spd);

  const dualActive = Boolean(state.dualCultivation && state.dualCultivation.endsAt > state.timestamps.lastTickAt);
  const dualMult = dualActive ? 1 + config.dualCultivateBonus : 1;
  const arrayMult = 1 + (state.arrayLevel - 1) * 0.28;
  const qiPerSec = Number((config.baseQiPerSec * r.qiRateMult * arrayMult * (1 + qiRateBonus) * dualMult).toFixed(2));
  const power = Math.round(hp * 0.35 + atk * 4.2 + def * 3.1 + spd * 2.5 + crit * 450);

  return {
    maxHp: hp,
    atk,
    def,
    spd,
    crit: Math.min(0.68, crit),
    dodge: Math.min(0.42, dodge),
    elemDmg,
    tribulationBonus,
    qiRateBonus,
    lifesteal: Math.min(0.35, lifesteal),
    regen,
    startShield,
    thorn,
    maxSpirit,
    qiPerSec,
    power,
  };
}

export function computeNpcCombatant(npc) {
  const r = REALMS[Math.min(REALMS.length - 1, npc.realmIdx || 0)];
  const subMult = 1 + (npc.subRealm || 0) * 0.2;
  const sword = EQUIPMENT_BY_ID[npc.appearance?.sword || npc.sword || 'bamboo_sword'] || EQUIPMENT_BY_ID.bamboo_sword;
  const hp = Math.round((r.hp * 0.92 + 45) * subMult);
  const atk = Math.round((r.atk * 0.9 + (sword.stats.atk || 10) * 0.55) * subMult);
  const def = Math.round((r.def * 0.88 + 6) * subMult);
  const spd = Math.round(r.spd + (npc.subRealm || 0) * 2);
  const skills = ACTIVE_SKILLS.filter((s) => s.element === npc.element && s.unlockRealm <= (npc.realmIdx || 0)).map((s) => s.id);
  return {
    id: npc.id || 'monster',
    name: npc.name,
    gender: npc.gender || 'male',
    element: npc.element || 'wood',
    realmIdx: npc.realmIdx || 0,
    subRealm: npc.subRealm || 0,
    appearance: npc.appearance || {
      gender: npc.gender || 'male',
      sword: npc.sword || 'bamboo_sword',
      robe: npc.robe || 'linen_robe',
      crown: npc.crown || 'wood_pin',
      boots: npc.boots || 'cloth_boots',
    },
    swordId: sword.id,
    swordName: sword.name,
    vfxType: sword.vfxType || 'bamboo',
    actives: skills.length ? skills : ['metal_slash'],
    stats: {
      maxHp: hp,
      atk,
      def,
      spd,
      crit: 0.08 + (npc.realmIdx || 0) * 0.015,
      dodge: 0.04,
      elemDmg: 0.06,
      lifesteal: 0,
      regen: npc.element === 'wood' ? 0.03 : 0,
      startShield: npc.element === 'water' ? 0.12 : 0,
      thorn: npc.element === 'earth' ? 0.08 : 0,
    },
    power: Math.round(hp * 0.35 + atk * 4.2 + def * 3.1 + spd * 2.5),
  };
}

export function buildPlayerCombatant(state) {
  const stats = computePlayerStats(state);
  const swordInst = state.equipment.sword;
  const swordTpl = EQUIPMENT_BY_ID[swordInst?.templateId || 'bamboo_sword'] || EQUIPMENT_BY_ID.bamboo_sword;
  return {
    id: state.playerId,
    name: state.name,
    gender: state.gender,
    element: state.element,
    realmIdx: state.realmIdx,
    subRealm: state.subRealm,
    appearance: { ...state.appearance, gender: state.gender },
    swordId: swordTpl.id,
    swordName: swordTpl.name,
    vfxType: swordTpl.vfxType || 'bamboo',
    actives: state.loadout.actives.length ? state.loadout.actives : ['metal_slash'],
    stats,
    power: stats.power,
  };
}

export function simulateDuel(attacker, defender, seed = 2026) {
  const rng = mulberry32(seed);
  const a = {
    ...attacker,
    hp: attacker.stats.maxHp,
    maxHp: attacker.stats.maxHp,
    shield: Math.round(attacker.stats.maxHp * (attacker.stats.startShield || 0)),
    dots: [],
    weaken: 0,
    skillCursor: 0,
    actionCount: 0,
  };
  const b = {
    ...defender,
    hp: defender.stats.maxHp,
    maxHp: defender.stats.maxHp,
    shield: Math.round(defender.stats.maxHp * (defender.stats.startShield || 0)),
    dots: [],
    weaken: 0,
    skillCursor: 0,
    actionCount: 0,
  };

  const rounds = [];
  const aFirst = a.stats.spd >= b.stats.spd;
  const order = aFirst ? ['attacker', 'defender'] : ['defender', 'attacker'];

  for (let turn = 1; turn <= 22 && a.hp > 0 && b.hp > 0; turn += 1) {
    for (const side of order) {
      if (a.hp <= 0 || b.hp <= 0) break;
      const actor = side === 'attacker' ? a : b;
      const target = side === 'attacker' ? b : a;

      if (actor.stats.regen > 0 && actor.hp < actor.maxHp) {
        const reg = Math.max(1, Math.round(actor.maxHp * actor.stats.regen));
        actor.hp = Math.min(actor.maxHp, actor.hp + reg);
      }
      let dotTotal = 0;
      actor.dots = actor.dots.filter((d) => {
        dotTotal += d.dmg;
        d.turns -= 1;
        return d.turns > 0;
      });
      if (dotTotal > 0) {
        actor.hp = Math.max(0, actor.hp - dotTotal);
        rounds.push({
          turn,
          actor: side === 'attacker' ? 'defender' : 'attacker',
          target: side,
          actionType: 'dot',
          vfxType: 'flame',
          element: target.element,
          damage: dotTotal,
          attackerHp: a.hp,
          defenderHp: b.hp,
          attackerShield: a.shield,
          defenderShield: b.shield,
          text: `${actor.name} 受到余毒/灼烧侵蚀，损失 ${dotTotal} 气血。`,
        });
        if (actor.hp <= 0) break;
      }

      actor.actionCount += 1;
      const useSkill = actor.actionCount % 2 === 0 && actor.actives.length > 0;
      const skill = useSkill
        ? ACTIVE_SKILLS.find((s) => s.id === actor.actives[actor.skillCursor % actor.actives.length])
        : null;
      if (useSkill) actor.skillCursor += 1;

      const elemUsed = skill ? skill.element : actor.element;
      const isAdvantage = ELEMENTS[elemUsed]?.counters === target.element;
      const isDodged = rng() < Math.max(0.02, target.stats.dodge - 0.01);

      let healAmt = 0;
      let shieldAmt = 0;
      let dmg = 0;
      let isCrit = false;
      let thornAmt = 0;

      if (skill?.healPct) {
        healAmt = Math.round(actor.maxHp * skill.healPct);
        actor.hp = Math.min(actor.maxHp, actor.hp + healAmt);
      }
      if (skill?.shieldPct) {
        shieldAmt = Math.round(actor.maxHp * skill.shieldPct);
        actor.shield += shieldAmt;
      }

      if (!isDodged) {
        const mult = skill ? skill.mult : 1.0;
        const pierce = skill?.armorPierce || 0;
        const effDef = target.stats.def * (1 - pierce);
        const atkVal = actor.stats.atk * (1 - actor.weaken) * mult;
        const baseDmg = Math.max(actor.stats.atk * 0.24, atkVal - effDef * 0.58);
        const elemBonus = 1 + (skill ? actor.stats.elemDmg : actor.stats.elemDmg * 0.45);
        const advBonus = isAdvantage ? config.elementAdvantage : 1.0;
        const variance = 0.93 + rng() * 0.14;
        isCrit = rng() < (actor.stats.crit + (skill?.critBonus || 0));
        const critMult = isCrit ? 1.55 : 1.0;

        dmg = Math.max(1, Math.round(baseDmg * elemBonus * advBonus * variance * critMult));
        let remain = dmg;
        if (target.shield > 0) {
          const absorbed = Math.min(target.shield, remain);
          target.shield -= absorbed;
          remain -= absorbed;
        }
        target.hp = Math.max(0, target.hp - remain);

        if (actor.stats.lifesteal > 0 && remain > 0) {
          const ls = Math.max(1, Math.round(remain * actor.stats.lifesteal));
          actor.hp = Math.min(actor.maxHp, actor.hp + ls);
          healAmt += ls;
        }
        if (target.stats.thorn > 0 && remain > 0 && target.hp > 0) {
          thornAmt = Math.max(1, Math.round(remain * target.stats.thorn));
          actor.hp = Math.max(0, actor.hp - thornAmt);
        }
        if (skill?.dotDmg) {
          target.dots.push({ dmg: Math.max(2, Math.round(actor.stats.atk * skill.dotDmg)), turns: skill.dotTurns || 2 });
        }
        if (skill?.weakenPct) {
          target.weaken = skill.weakenPct;
        }
      }

      actor.weaken = 0;

      const weaponTpl = EQUIPMENT_BY_ID[actor.swordId] || EQUIPMENT_BY_ID.bamboo_sword;
      const moveLabel = skill ? `【${skill.name}】` : `【${actor.swordName}·${weaponTpl.vfxName}】`;
      let text = '';
      if (isDodged) {
        text = `${actor.name} 施展 ${moveLabel}，却被 ${target.name} 身法闪过！`;
      } else {
        const advTag = isAdvantage ? '（五行克制）' : '';
        const critTag = isCrit ? '暴击' : '';
        const extra = [];
        if (healAmt > 0) extra.push(`回血+${healAmt}`);
        if (shieldAmt > 0) extra.push(`护盾+${shieldAmt}`);
        if (thornAmt > 0) extra.push(`遭反震-${thornAmt}`);
        text = `${actor.name} 祭出 ${moveLabel}${advTag}，造成 ${dmg} 点${critTag}伤害${extra.length ? `（${extra.join('，')}）` : ''}。`;
      }

      rounds.push({
        turn,
        actor: side,
        target: side === 'attacker' ? 'defender' : 'attacker',
        actionType: skill ? 'skill' : 'basic',
        weaponId: actor.swordId,
        vfxType: skill ? `elem_${skill.element}` : actor.vfxType,
        skillName: skill ? skill.name : weaponTpl.vfxName,
        element: elemUsed,
        damage: dmg,
        heal: healAmt,
        shield: shieldAmt,
        isCrit,
        isDodged,
        isAdvantage,
        attackerHp: a.hp,
        defenderHp: b.hp,
        attackerShield: a.shield,
        defenderShield: b.shield,
        text,
      });
    }
  }

  const winner = a.hp > 0 && (b.hp <= 0 || a.hp / a.maxHp >= b.hp / b.maxHp) ? 'attacker' : 'defender';
  return {
    winner,
    turns: rounds.length ? rounds[rounds.length - 1].turn : 0,
    attackerMaxHp: a.maxHp,
    defenderMaxHp: b.maxHp,
    attackerEndHp: a.hp,
    defenderEndHp: b.hp,
    rounds,
  };
}

export function addLog(state, text, now = Date.now()) {
  state.logs.unshift({ time: now, text });
  if (state.logs.length > 36) state.logs.length = 36;
}

export function advanceTimestamps(state, nowMs) {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const prevTick = state.timestamps.lastTickAt || safeNow;
  const rawElapsedSec = Math.max(0, (safeNow - prevTick) / 1000);
  if (rawElapsedSec < 0.05) {
    return { elapsedSec: 0, qiGained: 0, spiritGained: 0, guardianQi: 0, guardianStones: 0 };
  }

  const cappedSec = Math.min(rawElapsedSec, config.offlineCapHours * 3600);
  const effectiveSec = cappedSec * (state.speed || 1);

  const stats = computePlayerStats(state);
  const qiGained = Number((effectiveSec * stats.qiPerSec).toFixed(2));
  state.qi = Number((state.qi + qiGained).toFixed(2));
  state.timestamps.lastTickAt = safeNow;

  const spiritElapsed = Math.max(0, (safeNow - (state.timestamps.lastSpiritAt || safeNow)) / 1000) * (state.speed || 1);
  let spiritGained = 0;
  if (spiritElapsed >= config.spiritRegenSec) {
    const ticks = Math.floor(spiritElapsed / config.spiritRegenSec);
    const before = state.spirit;
    state.spirit = Math.min(stats.maxSpirit, state.spirit + ticks);
    spiritGained = state.spirit - before;
    state.timestamps.lastSpiritAt = safeNow - ((spiritElapsed % config.spiritRegenSec) / (state.speed || 1)) * 1000;
  }

  if (state.dualCultivation && safeNow >= state.dualCultivation.endsAt) {
    addLog(state, `与道侣【${state.dualCultivation.daoistName}】一轮双修圆满结束，灵气浑厚了不少。`, safeNow);
    state.dualCultivation = null;
  }

  const gElapsed = Math.min(
    Math.max(0, (safeNow - (state.timestamps.lastGuardianAt || safeNow)) / 1000),
    config.offlineCapHours * 3600,
  ) * (state.speed || 1);
  let guardianQi = 0;
  let guardianStones = 0;
  if (gElapsed >= 1 && state.guardians.length > 0) {
    for (const g of state.guardians) {
      const rateStone = 0.25 + (g.realmIdx + 1) * 0.18;
      const rateQi = 0.9 + (g.realmIdx + 1) * 0.85;
      const ds = gElapsed * rateStone;
      const dq = gElapsed * rateQi;
      g.pendingStones = Number(((g.pendingStones || 0) + ds).toFixed(2));
      g.pendingQi = Number(((g.pendingQi || 0) + dq).toFixed(2));
      guardianStones += ds;
      guardianQi += dq;
    }
    state.timestamps.lastGuardianAt = safeNow;
  }

  const expired = state.guardians.filter((g) => g.until <= safeNow);
  if (expired.length > 0) {
    state.guardians = state.guardians.filter((g) => g.until > safeNow);
    for (const g of expired) {
      const d = state.daoists.find((x) => x.id === g.daoistId);
      if (d) d.capturedUntil = 0;
      const bonusStones = Math.floor(g.pendingStones || 0);
      const bonusQi = Math.floor(g.pendingQi || 0);
      state.spiritStones += bonusStones;
      state.qi += bonusQi;
      addLog(state, `护法【${g.name}】期满离去，临行留下 ${bonusStones} 灵石与 ${bonusQi} 修为。`, safeNow);
    }
  }

  if ((state.speed || 1) > 1) {
    const extraMs = rawElapsedSec * ((state.speed || 1) - 1) * 1000;
    for (const plot of state.plots) {
      if (plot.herbId && plot.readyAt > safeNow) {
        plot.readyAt = Math.max(safeNow, plot.readyAt - extraMs);
      }
    }
  }

  return { elapsedSec: cappedSec, qiGained, spiritGained, guardianQi, guardianStones };
}

export function getTribulationChance(state) {
  const info = getRealmInfo(state.realmIdx, state.subRealm);
  if (!info.isMajorBreak || (info.realm.bolts || 0) === 0) return 1.0;
  const stats = computePlayerStats(state);
  const dualBonus = state.dualCultivation && state.dualCultivation.endsAt > state.timestamps.lastTickAt ? 0.08 : 0;
  const total = info.realm.baseSuccess + (state.tribulationPillBuff || 0) + (stats.tribulationBonus || 0) + dualBonus + (state.tribulationPity || 0);
  return Math.min(0.98, Math.max(0.25, Number(total.toFixed(2))));
}

export function attemptBreakthrough(state, now = Date.now(), seed = now) {
  const info = getRealmInfo(state.realmIdx, state.subRealm);
  if (info.isMax) {
    return { ok: false, reason: '已臻真仙圆满，傲视三界！' };
  }
  if (state.qi < info.qiReq) {
    return { ok: false, reason: `修为尚差 ${Math.ceil(info.qiReq - state.qi)}，请继续修炼。` };
  }

  if (!info.isMajorBreak) {
    state.qi = Number((state.qi - info.qiReq).toFixed(2));
    state.subRealm += 1;
    state.score += 120 * (state.realmIdx + 1);
    const nextInfo = getRealmInfo(state.realmIdx, state.subRealm);
    addLog(state, `冲关成功！步入【${nextInfo.label}】，灵脉更加宽广。`, now);
    return { ok: true, major: false, success: true, bolts: 0, newLabel: nextInfo.label };
  }

  const rng = mulberry32(seed);
  const bolts = info.realm.bolts || 0;
  const chance = getTribulationChance(state);
  const roll = rng();
  const success = bolts === 0 ? true : roll < chance;

  state.tribulationPillBuff = 0;

  if (success) {
    state.qi = Number((state.qi - info.qiReq).toFixed(2));
    state.realmIdx += 1;
    state.subRealm = 0;
    state.tribulationPity = 0;
    state.score += 480 * (state.realmIdx + 1);
    const nextInfo = getRealmInfo(state.realmIdx, state.subRealm);
    const newStats = computePlayerStats(state);
    state.spirit = Math.min(newStats.maxSpirit, state.spirit + 12);
    addLog(state, `${bolts > 0 ? '九霄天雷散尽，渡劫成功！' : '灵脉贯通，冲关破障！'}晋升【${nextInfo.label}】，神识与灵脉大涨！`, now);
    return { ok: true, major: true, success: true, bolts, chance, newLabel: nextInfo.label };
  }

  state.qi = Number((state.qi * config.tribulationFailKeepRatio).toFixed(2));
  state.tribulationPity = Math.min(0.4, Number(((state.tribulationPity || 0) + config.tribulationPityStep).toFixed(2)));
  addLog(state, `天劫难渡，护体灵光碎裂！幸保留 85% 修为，获「雷劫淬体」下次渡劫成功率 +10%。`, now);
  return { ok: true, major: true, success: false, bolts, chance, newLabel: info.label };
}

export function plantHerb(state, plotId, herbId, now = Date.now()) {
  const maxPlots = REALMS[state.realmIdx].maxPlots;
  if (plotId < 0 || plotId >= maxPlots) return { ok: false, reason: '该灵田尚未随境界解锁。' };
  const plot = state.plots[plotId];
  const herb = HERBS_BY_ID[herbId];
  if (!plot || !herb) return { ok: false, reason: '灵田或灵草无效。' };
  if (plot.herbId) return { ok: false, reason: '此灵田已有灵草生长中。' };
  if (state.spiritStones < herb.seedCost) return { ok: false, reason: `灵石不足（需 ${herb.seedCost}）。` };

  state.spiritStones -= herb.seedCost;
  plot.herbId = herbId;
  plot.plantedAt = now;
  plot.readyAt = now + herb.growSec * 1000;
  addLog(state, `在 ${plotId + 1} 号灵田播下【${herb.name}】种子。`, now);
  return { ok: true };
}

export function harvestPlot(state, plotId, now = Date.now()) {
  const plot = state.plots[plotId];
  if (!plot || !plot.herbId) return { ok: false, reason: '此灵田空置。' };
  if (now < plot.readyAt) return { ok: false, reason: '灵草尚未成熟。' };
  const herb = HERBS_BY_ID[plot.herbId];
  state.herbs[plot.herbId] = (state.herbs[plot.herbId] || 0) + herb.yieldQty;
  plot.herbId = null;
  plot.plantedAt = 0;
  plot.readyAt = 0;
  state.score += 18;
  addLog(state, `采收药园【${herb.name}】×${herb.yieldQty}。`, now);
  return { ok: true, herbName: herb.name, qty: herb.yieldQty };
}

export function refinePill(state, pillId, now = Date.now(), seed = now) {
  const recipe = PILLS_BY_ID[pillId];
  if (!recipe) return { ok: false, reason: '未知丹方。' };
  if (state.spiritStones < recipe.cost.stones) return { ok: false, reason: `灵石不足（需 ${recipe.cost.stones}）。` };
  for (const [hid, qty] of Object.entries(recipe.cost.herbs)) {
    if ((state.herbs[hid] || 0) < qty) {
      return { ok: false, reason: `缺少灵草【${HERBS_BY_ID[hid]?.name || hid}】×${qty}。` };
    }
  }

  state.spiritStones -= recipe.cost.stones;
  for (const [hid, qty] of Object.entries(recipe.cost.herbs)) {
    state.herbs[hid] -= qty;
  }

  const rng = mulberry32(seed);
  const roll = rng();
  if (roll < 0.08) {
    state.spiritStones += Math.floor(recipe.cost.stones * 0.35);
    addLog(state, `炼制【${recipe.name}】时火候稍躁，丹炉微震炸出焦炭，退还些许灵石。`, now);
    return { ok: true, exploded: true, qty: 0, grade: 'boom' };
  }
  const doubleDrop = roll > 0.78;
  const qty = doubleDrop ? 2 : 1;
  state.pills[pillId] = (state.pills[pillId] || 0) + qty;
  state.score += 35 * qty;
  addLog(state, `${doubleDrop ? '丹香四溢，一炉双丹！' : '丹火纯青，'}炼成【${recipe.name}】×${qty}。`, now);
  return { ok: true, exploded: false, qty, doubleDrop, grade: doubleDrop ? 'spirit' : 'common' };
}

export function usePill(state, pillId, targetElement = null, now = Date.now()) {
  const recipe = PILLS_BY_ID[pillId];
  if (!recipe || (state.pills[pillId] || 0) <= 0) return { ok: false, reason: '丹药库存不足。' };

  const stats = computePlayerStats(state);
  if (recipe.effect.type === 'qi') {
    const gain = Math.round(recipe.effect.base * REALMS[state.realmIdx].qiRateMult);
    state.pills[pillId] -= 1;
    state.qi = Number((state.qi + gain).toFixed(2));
    addLog(state, `服下【${recipe.name}】，周天灵气奔涌，修为 +${gain}。`, now);
    return { ok: true, msg: `修为 +${gain}` };
  }
  if (recipe.effect.type === 'spirit') {
    state.pills[pillId] -= 1;
    state.spirit = Math.min(stats.maxSpirit, state.spirit + recipe.effect.amount);
    addLog(state, `服下【${recipe.name}】，识海澄明，神识恢复 +${recipe.effect.amount}。`, now);
    return { ok: true, msg: `神识 +${recipe.effect.amount}` };
  }
  if (recipe.effect.type === 'tribulation') {
    if ((state.tribulationPillBuff || 0) >= 0.4) return { ok: false, reason: '破境丹药效已达上限（+40%），请先渡劫。' };
    state.pills[pillId] -= 1;
    state.tribulationPillBuff = Math.min(0.4, Number(((state.tribulationPillBuff || 0) + recipe.effect.bonus).toFixed(2)));
    addLog(state, `服下【${recipe.name}】，护心金光流转，下次渡劫成功率 +20%。`, now);
    return { ok: true, msg: '渡劫成功率 +20%' };
  }
  if (recipe.effect.type === 'wash') {
    const nextEl = ELEMENTS[targetElement] ? targetElement : ELEMENT_LIST[(ELEMENT_LIST.findIndex((e) => e.id === state.element) + 1) % ELEMENT_LIST.length].id;
    state.pills[pillId] -= 1;
    state.element = nextEl;
    addLog(state, `服下【洗髓丹】，脱胎换骨，重塑为【${ELEMENTS[nextEl].title}】！`, now);
    return { ok: true, msg: `重塑为${ELEMENTS[nextEl].name}灵根` };
  }
  return { ok: false, reason: '无法使用该丹药。' };
}

export function forgeEquipment(state, templateId, now = Date.now(), seed = now) {
  const tpl = EQUIPMENT_BY_ID[templateId];
  if (!tpl) return { ok: false, reason: '图谱不存在。' };
  if (!state.blueprints.includes(templateId)) return { ok: false, reason: '尚未获得此装备图谱。' };
  if (state.spiritStones < tpl.cost.stones) return { ok: false, reason: `灵石不足（需 ${tpl.cost.stones}）。` };
  if (state.ore < tpl.cost.ore) return { ok: false, reason: `灵矿不足（需 ${tpl.cost.ore}）。` };

  state.spiritStones -= tpl.cost.stones;
  state.ore -= tpl.cost.ore;
  const rng = mulberry32(seed);
  const item = makeItemInstance(templateId, rng, tpl.grade);
  state.bag.unshift(item);
  state.score += 55;
  addLog(state, `炉火纯青，锻成【${GRADES[item.grade].name}·${item.name}】！`, now);
  return { ok: true, item };
}

export function equipItem(state, uid, now = Date.now()) {
  const idx = state.bag.findIndex((x) => x.uid === uid);
  if (idx < 0) return { ok: false, reason: '乾坤袋中未找到该装备。' };
  const item = state.bag.splice(idx, 1)[0];
  const prev = state.equipment[item.slot];
  if (prev) state.bag.unshift(prev);
  state.equipment[item.slot] = item;

  if (item.slot === 'sword' || item.slot === 'robe' || item.slot === 'crown' || item.slot === 'boots') {
    state.appearance[item.slot] = item.templateId;
  }
  const tpl = EQUIPMENT_BY_ID[item.templateId];
  const extra = item.slot === 'sword' ? `（普攻特效：${tpl.vfxName}）` : '';
  addLog(state, `穿戴【${item.name}】${extra}，气度焕然一新！`, now);
  return { ok: true, item };
}

export function salvageItem(state, uid, now = Date.now()) {
  const idx = state.bag.findIndex((x) => x.uid === uid);
  if (idx < 0) return { ok: false, reason: '未找到装备。' };
  const [item] = state.bag.splice(idx, 1);
  const tpl = EQUIPMENT_BY_ID[item.templateId];
  const stones = Math.max(10, Math.round((tpl?.cost?.stones || 25) * 0.45));
  const ore = Math.max(1, Math.round((tpl?.cost?.ore || 2) * 0.5));
  state.spiritStones += stones;
  state.ore += ore;
  addLog(state, `熔炼分解【${item.name}】，得 ${stones} 灵石、${ore} 灵矿。`, now);
  return { ok: true, stones, ore };
}

export function exploreZone(state, zoneId, now = Date.now(), seed = now) {
  const zone = EXPLORE_ZONES.find((z) => z.id === zoneId) || EXPLORE_ZONES[0];
  if (state.realmIdx < zone.minRealm) {
    return { ok: false, reason: `需达【${REALMS[zone.minRealm].name}】方能踏入${zone.name}。` };
  }
  if (state.spirit < zone.spiritCost) {
    return { ok: false, reason: `神识不足（需 ${zone.spiritCost}，可服还神丹补充）。` };
  }

  state.selectedZoneId = zone.id;
  state.spirit -= zone.spiritCost;
  const rng = mulberry32(seed);
  const roll = rng();

  if (roll < 0.16) {
    const herbId = zone.rewards.herbs[Math.floor(rng() * zone.rewards.herbs.length)];
    const oreGain = randInt(rng, zone.rewards.ore[0], zone.rewards.ore[1] + 2);
    const stoneGain = randInt(rng, zone.rewards.stones[0], zone.rewards.stones[1]);
    state.herbs[herbId] = (state.herbs[herbId] || 0) + 2;
    state.ore += oreGain;
    state.spiritStones += stoneGain;
    state.score += 35;
    const msg = `在【${zone.name}】发现隐秘灵脉！采集 ${HERBS_BY_ID[herbId].name}×2、灵矿×${oreGain}、灵石×${stoneGain}。`;
    addLog(state, msg, now);
    return { ok: true, kind: 'gather', zone, msg, rewards: { herbId, ore: oreGain, stones: stoneGain } };
  }

  if (roll < 0.42) {
    const adv = ADVENTURES[Math.floor(rng() * ADVENTURES.length)];
    state.activeAdventure = { ...adv, zoneId: zone.id, seed };
    addLog(state, `游历【${zone.name}】偶遇奇遇：${adv.title}！`, now);
    return { ok: true, kind: 'adventure', zone, adventure: state.activeAdventure };
  }

  const mon = zone.monsters[Math.floor(rng() * zone.monsters.length)];
  const attacker = buildPlayerCombatant(state);
  const defender = computeNpcCombatant(mon);
  const duel = simulateDuel(attacker, defender, seed + 17);

  let rewards = null;
  if (duel.winner === 'attacker') {
    const stones = randInt(rng, zone.rewards.stones[0], zone.rewards.stones[1]);
    const ore = randInt(rng, zone.rewards.ore[0], zone.rewards.ore[1]);
    const qi = randInt(rng, zone.rewards.qi[0], zone.rewards.qi[1]);
    const herbId = zone.rewards.herbs[Math.floor(rng() * zone.rewards.herbs.length)];
    state.spiritStones += stones;
    state.ore += ore;
    state.qi = Number((state.qi + qi).toFixed(2));
    state.herbs[herbId] = (state.herbs[herbId] || 0) + 1;
    state.score += 80;

    let newBp = null;
    const missing = zone.rewards.blueprints.filter((b) => !state.blueprints.includes(b));
    if (missing.length > 0 && rng() < 0.42) {
      newBp = missing[Math.floor(rng() * missing.length)];
      state.blueprints.push(newBp);
    }
    rewards = { stones, ore, qi, herbId, blueprintId: newBp };
    addLog(state, `在【${zone.name}】斩退 ${mon.name}，获灵石+${stones}、修为+${qi}、灵矿+${ore}${newBp ? `，并拾得图谱【${EQUIPMENT_BY_ID[newBp].name}】！` : '。'}`, now);
  } else {
    const consQi = Math.round(zone.rewards.qi[0] * 0.35);
    state.qi = Number((state.qi + consQi).toFixed(2));
    addLog(state, `在【${zone.name}】惜败于 ${mon.name}，负伤遁走，战中略有所悟（修为+${consQi}）。`, now);
  }

  return { ok: true, kind: 'battle', zone, attacker, defender, duel, rewards };
}

export function resolveAdventure(state, choiceIdx, now = Date.now()) {
  const adv = state.activeAdventure;
  if (!adv) return { ok: false, reason: '当前无待抉择奇遇。' };
  const choice = adv.choices[choiceIdx] || adv.choices[0];
  const zone = EXPLORE_ZONES.find((z) => z.id === adv.zoneId) || EXPLORE_ZONES[0];
  const out = choice.outcome;
  const rng = mulberry32((adv.seed || now) + choiceIdx * 31);

  if (out.type === 'qi') {
    const qiGain = Math.round(zone.rewards.qi[1] * out.mult);
    const stoneGain = Math.round(zone.rewards.stones[0] * (out.stones || 0.5));
    state.qi = Number((state.qi + qiGain).toFixed(2));
    state.spiritStones += stoneGain;
  } else if (out.type === 'treasure') {
    const stoneGain = Math.round(zone.rewards.stones[1] * out.stones);
    state.spiritStones += stoneGain;
    state.ore += out.ore || 2;
  } else if (out.type === 'spirit') {
    const stats = computePlayerStats(state);
    state.spirit = Math.min(stats.maxSpirit, state.spirit + (out.spirit || 8));
    state.qi = Number((state.qi + zone.rewards.qi[0]).toFixed(2));
  } else if (out.type === 'herb') {
    const hid = zone.rewards.herbs[0] || 'dew_grass';
    state.herbs[hid] = (state.herbs[hid] || 0) + (out.qty || 2);
  } else if (out.type === 'pill') {
    if (state.spiritStones >= (out.costStones || 20)) {
      state.spiritStones -= out.costStones || 20;
      state.pills[out.pillId] = (state.pills[out.pillId] || 0) + 1;
    } else {
      state.qi += 25;
    }
  } else if (out.type === 'blueprint') {
    const unowned = EQUIPMENT_CATALOG.filter((e) => !state.blueprints.includes(e.id) && e.tier <= state.realmIdx + 2);
    if (unowned.length > 0) {
      const bp = unowned[Math.floor(rng() * unowned.length)];
      state.blueprints.push(bp.id);
    } else {
      state.spiritStones += 80;
    }
  }

  state.score += 50;
  state.activeAdventure = null;
  addLog(state, `【奇遇·${adv.title}】${out.text}`, now);
  return { ok: true, text: out.text };
}

export function duelDaoist(state, daoistId, mode = 'spar', now = Date.now(), seed = now) {
  const daoist = state.daoists.find((d) => d.id === daoistId);
  if (!daoist) return { ok: false, reason: '未找到该道友。' };
  if (state.spirit < config.duelCostSpirit) return { ok: false, reason: `神识不足（需 ${config.duelCostSpirit}）。` };

  state.spirit -= config.duelCostSpirit;
  const attacker = buildPlayerCombatant(state);
  const defender = computeNpcCombatant(daoist);
  const duel = simulateDuel(attacker, defender, seed);

  let rewards = null;
  if (duel.winner === 'attacker') {
    state.duelWins += 1;
    const stones = 24 + (daoist.realmIdx + 1) * 26;
    const qi = 32 + (daoist.realmIdx + 1) * 38;
    state.spiritStones += stones;
    state.qi = Number((state.qi + qi).toFixed(2));
    state.score += 110;
    if (mode === 'spar') {
      daoist.affinity = Math.min(100, daoist.affinity + 12);
      addLog(state, `与【${daoist.name}】友好切磋获胜！好感 +12，得灵石 +${stones}、修为 +${qi}。`, now);
    } else {
      daoist.grudge = Math.min(100, daoist.grudge + 10);
      addLog(state, `斗法击败【${daoist.name}】！夺得灵石 +${stones}、修为 +${qi}，现可将其收为护法！`, now);
    }
    rewards = { stones, qi, canCapture: mode === 'duel' };
  } else {
    daoist.affinity = Math.min(100, daoist.affinity + 4);
    addLog(state, `与【${daoist.name}】交锋落败，略作调息以图再战。`, now);
  }

  return { ok: true, daoist, attacker, defender, duel, rewards };
}

export function captureGuardian(state, daoistId, now = Date.now()) {
  const maxG = REALMS[state.realmIdx].maxGuardians;
  if (state.guardians.length >= maxG) {
    return { ok: false, reason: `当前境界最多收服 ${maxG} 位护法（境界提升可扩容）。` };
  }
  const daoist = state.daoists.find((d) => d.id === daoistId);
  if (!daoist) return { ok: false, reason: '未找到道友。' };
  if (state.guardians.some((g) => g.daoistId === daoistId)) {
    return { ok: false, reason: '该道友已在洞府担任护法。' };
  }

  const entry = {
    daoistId: daoist.id,
    name: daoist.name,
    gender: daoist.gender,
    element: daoist.element,
    realmIdx: daoist.realmIdx,
    subRealm: daoist.subRealm,
    capturedAt: now,
    until: now + config.guardianDurationSec * 1000,
    pendingStones: 18 + daoist.realmIdx * 12,
    pendingQi: 25 + daoist.realmIdx * 20,
  };
  daoist.capturedUntil = entry.until;
  state.guardians.push(entry);
  state.timestamps.lastGuardianAt = now;
  state.score += 140;
  addLog(state, `收服【${daoist.name}】为洞府护法，将持续为你上供灵石与修为经验！`, now);
  return { ok: true, guardian: entry };
}

export function claimGuardians(state, now = Date.now()) {
  if (!state.guardians.length) return { ok: false, reason: '当前暂无护法。' };
  let stones = 0;
  let qi = 0;
  for (const g of state.guardians) {
    const s = Math.floor(g.pendingStones || 0);
    const q = Math.floor(g.pendingQi || 0);
    stones += s;
    qi += q;
    g.pendingStones = Number(((g.pendingStones || 0) - s).toFixed(2));
    g.pendingQi = Number(((g.pendingQi || 0) - q).toFixed(2));
  }
  if (stones <= 0 && qi <= 0) return { ok: false, reason: '护法刚刚上供完毕，稍后再来收取。' };
  state.spiritStones += stones;
  state.qi = Number((state.qi + qi).toFixed(2));
  addLog(state, `收取护法供奉：灵石 +${stones}，修为 +${qi}。`, now);
  return { ok: true, stones, qi };
}

export function releaseGuardian(state, daoistId, now = Date.now()) {
  const idx = state.guardians.findIndex((g) => g.daoistId === daoistId);
  if (idx < 0) return { ok: false, reason: '未找到该护法。' };
  const [g] = state.guardians.splice(idx, 1);
  const d = state.daoists.find((x) => x.id === daoistId);
  if (d) {
    d.capturedUntil = 0;
    d.affinity = Math.min(100, d.affinity + 8);
  }
  addLog(state, `你大度释放了护法【${g.name}】，对方心存感激（好感 +8）。`, now);
  return { ok: true };
}

export function giftDaoist(state, daoistId, now = Date.now()) {
  const d = state.daoists.find((x) => x.id === daoistId);
  if (!d) return { ok: false, reason: '未找到道友。' };
  if (state.spiritStones < 15) return { ok: false, reason: '赠礼需 15 灵石。' };
  state.spiritStones -= 15;
  d.affinity = Math.min(100, d.affinity + 20);
  if (d.affinity >= 50) d.isPartner = true;
  addLog(state, `赠予【${d.name}】一匣灵石佳礼，好感 +20（当前 ${d.affinity}）${d.isPartner ? '，已达结缘双修之境！' : '。'}`, now);
  return { ok: true, affinity: d.affinity, isPartner: d.isPartner };
}

export function startDualCultivation(state, daoistId, now = Date.now()) {
  const d = state.daoists.find((x) => x.id === daoistId);
  if (!d) return { ok: false, reason: '未找到道友。' };
  if (d.affinity < 40) return { ok: false, reason: '好感需达 40 方可邀约双修（可先切磋或赠礼）。' };
  d.isPartner = true;
  state.dualCultivation = {
    daoistId: d.id,
    daoistName: d.name,
    gender: d.gender,
    element: d.element,
    appearance: d.appearance,
    startedAt: now,
    endsAt: now + config.dualDurationSec * 1000,
    bonusPct: Math.round(config.dualCultivateBonus * 100),
  };
  state.score += 90;
  addLog(state, `与道侣【${d.name}】共入太极双修！期间挂机修为 +${Math.round(config.dualCultivateBonus * 100)}%，渡劫更有道侣护持。`, now);
  return { ok: true, dual: state.dualCultivation };
}

export function upgradeArray(state, now = Date.now()) {
  const cost = Math.round(45 * Math.pow(1.65, state.arrayLevel - 1));
  if (state.spiritStones < cost) return { ok: false, reason: `升级聚灵阵需 ${cost} 灵石。` };
  state.spiritStones -= cost;
  state.arrayLevel += 1;
  state.score += 65;
  addLog(state, `洞府聚灵阵升至 ${state.arrayLevel} 重，灵气汇聚如潮！`, now);
  return { ok: true, level: state.arrayLevel, cost };
}
