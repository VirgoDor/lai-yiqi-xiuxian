// 《来一起修仙》重制版主入口：全屏水墨画境、环绕式6件套换装台、五声音阶音效与自动化自检

import { InkAudio } from './audio.js';
import {
  ACTIVE_SKILLS,
  ELEMENT_LIST,
  ELEMENTS,
  EQUIP_SLOTS,
  EQUIPMENT_BY_ID,
  EXPLORE_ZONES,
  GRADES,
  HERBS,
  HERBS_BY_ID,
  PILL_RECIPES,
  RANDOM_NAMES,
  REALMS,
  config,
} from './engine/config.js';
import {
  advanceTimestamps,
  attemptBreakthrough,
  buildPlayerCombatant,
  captureGuardian,
  claimGuardians,
  computeNpcCombatant,
  computePlayerStats,
  createInitialState,
  equipItem,
  forgeEquipment,
  getRealmInfo,
  getTribulationChance,
  getUnlockedSkills,
  giftDaoist,
  harvestPlot,
  plantHerb,
  refinePill,
  simulateDuel,
  startDualCultivation,
  usePill,
} from './engine/rules.js';
import { InkRenderer } from './renderer.js';
import { createGameService } from './services/gameService.js';

const service = createGameService();
const audio = new InkAudio();
const canvas = document.getElementById('scene');
const scenicEl = document.getElementById('scenic-window');
const renderer = new InkRenderer(canvas, scenicEl);

const ui = {
  hudRealm: document.getElementById('hud-realm'),
  hudName: document.getElementById('hud-name'),
  hudQiText: document.getElementById('hud-qi-text'),
  hudQiFill: document.getElementById('hud-qi-fill'),
  hudStones: document.getElementById('hud-stones'),
  hudSpirit: document.getElementById('hud-spirit'),
  hudOre: document.getElementById('hud-ore'),
  btnSpeed: document.getElementById('btn-speed'),
  btnSound: document.getElementById('btn-sound'),
  scenicWindow: scenicEl,
  sceneTag: document.getElementById('scene-tag'),
  flankStage: document.getElementById('flank-gear-stage'),
  flankLeft: document.getElementById('flank-left'),
  flankRight: document.getElementById('flank-right'),
  scenicCaption: document.getElementById('scenic-caption'),
  canvasOverlayBtns: document.getElementById('canvas-overlay-btns'),
  duelControls: document.getElementById('duel-controls'),
  btnDuelSpeed: document.getElementById('btn-duel-speed'),
  titleScreen: document.getElementById('title-screen'),
  inputName: document.getElementById('input-name'),
  genderGroup: document.getElementById('gender-group'),
  elementGroup: document.getElementById('element-group'),
  elementHint: document.getElementById('element-hint'),
  btnContinue: document.getElementById('btn-continue'),
  playPanel: document.getElementById('play-panel'),
  tabBar: document.getElementById('tab-bar'),
  toast: document.getElementById('toast'),
  modal: document.getElementById('modal'),
  modalBody: document.getElementById('modal-body'),
};

const appState = {
  phase: 'ready',
  tab: 'cave',
  craftSub: 'forge',
  duelSub: 'arena',
  bondSub: 'guardian',
  selectedHerb: 'dew_grass',
  createGender: 'male',
  createElement: 'metal',
  duelPlayback: null,
  duelSpeed: 1,
  lastDuelReport: null,
  tick: 0,
  fps: 60,
  toastTimer: null,
};

function showToast(msg) {
  ui.toast.textContent = msg;
  ui.toast.hidden = false;
  clearTimeout(appState.toastTimer);
  appState.toastTimer = setTimeout(() => {
    ui.toast.hidden = true;
  }, 2200);
}

function showModal(html) {
  ui.modalBody.innerHTML = html;
  ui.modal.hidden = false;
}

function closeModal() {
  ui.modal.hidden = true;
  ui.modalBody.innerHTML = '';
}

function formatSec(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s < 60) return `${s}秒`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}分${s % 60}秒`;
  const h = Math.floor(m / 60);
  return `${h}时${m % 60}分`;
}

function buildCreationElementButtons() {
  ui.elementGroup.innerHTML = ELEMENT_LIST.map((el) => {
    const active = el.id === appState.createElement;
    return `<button type="button" class="elem-btn${active ? ' active' : ''}" data-element="${el.id}" style="border-color:${active ? el.color : ''};background:${active ? el.soft : ''};color:${el.color}">${el.name}</button>`;
  }).join('');
  const cur = ELEMENTS[appState.createElement];
  const counterName = ELEMENTS[cur.counters]?.name || '';
  ui.elementHint.textContent = `${cur.title}：${cur.desc}（${cur.name}克${counterName}）`;
}

function renderFlankGearSlots() {
  const st = service.getStateSnapshot();
  const makeSlot = (slotId) => {
    const meta = EQUIP_SLOTS.find((s) => s.id === slotId);
    const inst = st.equipment[slotId];
    const tpl = inst ? EQUIPMENT_BY_ID[inst.templateId] : null;
    const g = inst ? GRADES[inst.grade] : GRADES.common;
    const sub = slotId === 'sword' && tpl ? tpl.vfxName : (meta.visible ? `${meta.name} · 外观` : meta.name);
    return `
      <div class="gear-medallion${meta.visible ? ' visible-slot' : ''}" style="border-color:${g.color}66">
        <span class="gear-glyph" style="color:${g.color};border-color:${g.color}55">${meta.icon}</span>
        <div class="gear-txt">
          <strong style="color:${g.color}">${inst ? inst.name : '未戴'}</strong>
          <small>${sub}</small>
        </div>
      </div>
    `;
  };
  ui.flankLeft.innerHTML = ['crown', 'robe', 'boots'].map(makeSlot).join('');
  ui.flankRight.innerHTML = ['sword', 'jade', 'seal'].map(makeSlot).join('');
}

function syncSceneMode() {
  const st = service.getStateSnapshot();
  const stats = computePlayerStats(st);
  const dual = st.dualCultivation && st.dualCultivation.endsAt > Date.now() ? st.dualCultivation : null;

  ui.flankStage.hidden = true;
  ui.scenicCaption.hidden = true;

  if (appState.phase === 'ready') {
    renderer.setScene('title');
    ui.sceneTag.textContent = '初入仙途';
    ui.canvasOverlayBtns.hidden = true;
    ui.duelControls.hidden = true;
    return;
  }
  if (appState.duelPlayback) {
    renderer.setScene('duel');
    ui.sceneTag.textContent = '水墨斗法';
    ui.canvasOverlayBtns.hidden = true;
    ui.duelControls.hidden = false;
    return;
  }
  ui.duelControls.hidden = true;

  if (appState.tab === 'cave') {
    renderer.setScene('cave');
    ui.sceneTag.textContent = '青云洞府';
    ui.canvasOverlayBtns.hidden = false;
    ui.scenicCaption.hidden = false;
    ui.scenicCaption.textContent = dual
      ? `与【${dual.daoistName}】太极双修中 · 修为 +${dual.bonusPct}%`
      : `聚灵阵 ${st.arrayLevel} 重 · +${stats.qiPerSec} 修为/秒`;
  } else if (appState.tab === 'explore') {
    const z = EXPLORE_ZONES.find((x) => x.id === st.selectedZoneId) || EXPLORE_ZONES[0];
    renderer.setScene('explore', z.theme);
    ui.sceneTag.textContent = z.name;
    ui.canvasOverlayBtns.hidden = true;
    ui.scenicCaption.hidden = false;
    ui.scenicCaption.textContent = `${z.name} · ${z.desc}`;
  } else if (appState.tab === 'craft') {
    if (appState.craftSub === 'garden') {
      renderer.setScene('garden');
      ui.sceneTag.textContent = '洞府药园';
      ui.canvasOverlayBtns.hidden = true;
    } else if (appState.craftSub === 'alchemy') {
      renderer.setScene('alchemy');
      ui.sceneTag.textContent = '丹火炼炉';
      ui.canvasOverlayBtns.hidden = true;
    } else {
      renderer.setScene('forge');
      ui.sceneTag.textContent = '剑台换装';
      ui.flankStage.hidden = false;
      renderFlankGearSlots();
      ui.canvasOverlayBtns.hidden = false;
      ui.scenicCaption.hidden = false;
      const sw = service.getEquippedWeaponMeta();
      ui.scenicCaption.textContent = `当前飞剑：${sw.name} · ${sw.vfxName}`;
    }
  } else if (appState.tab === 'duel') {
    renderer.setScene('cave');
    ui.sceneTag.textContent = '江湖论道';
    ui.canvasOverlayBtns.hidden = false;
    ui.scenicCaption.hidden = false;
    ui.scenicCaption.textContent = `当前战力 ${stats.power} · 五行克制增伤 +20%`;
  } else {
    renderer.setScene('bond');
    ui.sceneTag.textContent = '仙缘洞天';
    ui.canvasOverlayBtns.hidden = true;
    ui.scenicCaption.hidden = false;
    ui.scenicCaption.textContent = dual
      ? `月夜双修 · 道侣【${dual.daoistName}】同运太极`
      : `洞府护法 ${st.guardians.length}/${REALMS[st.realmIdx].maxGuardians} · 寻道侣共修长生`;
  }
}

function updateTopbar() {
  const st = service.getStateSnapshot();
  const info = getRealmInfo(st.realmIdx, st.subRealm);
  const stats = computePlayerStats(st);
  const pct = Math.min(100, Math.round((st.qi / Math.max(1, info.qiReq)) * 100));

  ui.hudRealm.textContent = info.label;
  ui.hudName.textContent = st.created ? `${st.name} · ${ELEMENTS[st.element].name}灵根` : '待择仙名';
  ui.hudQiText.textContent = `${Math.floor(st.qi)} / ${info.qiReq}`;
  ui.hudQiFill.style.width = `${pct}%`;
  ui.hudStones.innerHTML = `<i>石</i><b>${Math.floor(st.spiritStones)}</b>`;
  ui.hudSpirit.innerHTML = `<i>神</i><b>${st.spirit}/${stats.maxSpirit}</b>`;
  ui.hudOre.innerHTML = `<i>矿</i><b>${st.ore}</b>`;
  ui.btnSpeed.textContent = `${st.speed}x速`;
  ui.btnSpeed.classList.toggle('active', st.speed > 1);
  ui.btnSound.textContent = audio.muted ? '静音' : '琴音';
}

function renderPlayPanel() {
  if (appState.phase === 'ready') return;
  const st = service.getStateSnapshot();
  const info = getRealmInfo(st.realmIdx, st.subRealm);
  const stats = computePlayerStats(st);

  if (appState.duelPlayback) {
    renderDuelPanel();
    return;
  }

  if (appState.tab === 'cave') {
    const chance = Math.round(getTribulationChance(st) * 100);
    const readyBreak = st.qi >= info.qiReq && !info.isMax;
    const arrayCost = Math.round(45 * Math.pow(1.65, st.arrayLevel - 1));
    const breakLabel = info.isMax
      ? '已登真仙'
      : (info.isMajorBreak && info.realm.bolts > 0)
        ? `渡劫突破 (${chance}%)`
        : '冲关破境';

    ui.playPanel.innerHTML = `
      <div class="drawer-ornament"><span></span><i>洞 府 吐 纳</i><span></span></div>
      <div class="scroll-card">
        <div class="card-head">
          <span class="card-title">战力 ${stats.power}</span>
          <span class="card-sub">离线蓄灵上限 8 小时</span>
        </div>
        <div class="stat-strip">
          <div class="stat-box"><small>气血 / 防御</small><strong>${stats.maxHp} / ${stats.def}</strong></div>
          <div class="stat-box"><small>攻击 / 暴击</small><strong>${stats.atk} / ${Math.round(stats.crit * 100)}%</strong></div>
          <div class="stat-box"><small>破境丹 / 保底</small><strong>+${Math.round((st.tribulationPillBuff || 0) * 100)}% / +${Math.round((st.tribulationPity || 0) * 100)}%</strong></div>
        </div>
        <div class="btn-grid-2">
          <button type="button" class="jade-btn" id="btn-meditate" data-action="meditate">调息聚灵</button>
          <button type="button" class="vermilion-btn" id="btn-breakthrough" data-action="breakthrough" ${readyBreak ? '' : 'disabled'}>${breakLabel}</button>
        </div>
        <div class="row-card" style="margin-top:8px">
          <div class="row-info">
            <strong>聚灵阵 ${st.arrayLevel} 重 → ${st.arrayLevel + 1} 重</strong>
            <p>提升洞府打坐与离线吐纳倍率（当前 +${stats.qiPerSec}/秒）</p>
          </div>
          <div class="row-actions">
            ${st.pills.break_pill > 0 && info.isMajorBreak && info.realm.bolts > 0 ? `<button type="button" class="ink-btn small" data-use-pill="break_pill">服破境丹(${st.pills.break_pill})</button>` : ''}
            <button type="button" class="ink-btn small" data-action="upgrade_array">升阵(${arrayCost}石)</button>
          </div>
        </div>
      </div>

      <div class="scroll-card">
        <div class="card-head"><span class="card-title">修仙卷轴日记</span><span class="card-sub">本地自动存档</span></div>
        <div class="book-log">
          ${st.logs.slice(0, 5).map((l) => `<div>${l.text}</div>`).join('')}
        </div>
      </div>
    `;
  } else if (appState.tab === 'explore') {
    const adv = st.activeAdventure;
    ui.playPanel.innerHTML = `
      <div class="drawer-ornament"><span></span><i>神 识 历 练</i><span></span></div>
      ${adv ? `
        <div class="scroll-card highlight">
          <div class="card-head"><span class="card-title" style="color:var(--vermilion)">秘境奇遇 · ${adv.title}</span><span class="card-sub">请择道心</span></div>
          <p style="margin:0 0 8px;font-size:12.5px;line-height:1.55">${adv.desc}</p>
          <div class="list-col">
            ${adv.choices.map((c, idx) => `<button type="button" class="jade-btn small" data-adv-choice="${idx}">${c.label}</button>`).join('')}
          </div>
        </div>
      ` : ''}
      <div class="scroll-card">
        <div class="card-head"><span class="card-title">山河秘境录</span><span class="card-sub">掉灵草 / 灵矿 / 图谱 / 奇遇</span></div>
        <div class="list-col">
          ${EXPLORE_ZONES.map((z) => {
            const locked = st.realmIdx < z.minRealm;
            const reqName = REALMS[z.minRealm].name;
            return `
              <div class="row-card">
                <div class="row-info">
                  <strong>${z.name} <span class="badge" style="background:var(--jade-soft);color:var(--jade-deep)">${reqName}+</span></strong>
                  <p>${z.desc}（耗神识 ${z.spiritCost}）</p>
                </div>
                <div class="row-actions">
                  <button type="button" class="${locked ? 'ink-btn' : 'vermilion-btn'} small" data-explore="${z.id}" ${locked ? 'disabled' : ''}>${locked ? '未解锁' : '历练'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      ${appState.lastDuelReport ? `
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">最近斗法战报</span><span class="card-sub">${appState.lastDuelReport.summary}</span></div>
          <div class="book-log">${appState.lastDuelReport.lines.slice(-4).map((t) => `<div>${t}</div>`).join('')}</div>
        </div>
      ` : ''}
    `;
  } else if (appState.tab === 'craft') {
    const subTabs = `
      <div class="subtabs">
        <button type="button" class="subtab${appState.craftSub === 'forge' ? ' active' : ''}" data-craft-sub="forge">换装与炼器</button>
        <button type="button" class="subtab${appState.craftSub === 'garden' ? ' active' : ''}" data-craft-sub="garden">洞府药园</button>
        <button type="button" class="subtab${appState.craftSub === 'alchemy' ? ' active' : ''}" data-craft-sub="alchemy">丹火炼丹</button>
      </div>
    `;

    if (appState.craftSub === 'forge') {
      const bagHtml = st.bag.length
        ? st.bag.slice(0, 10).map((item) => {
            const tpl = EQUIPMENT_BY_ID[item.templateId];
            const g = GRADES[item.grade] || GRADES.common;
            const slotName = EQUIP_SLOTS.find((s) => s.id === item.slot)?.name || item.slot;
            const extra = item.slot === 'sword' && tpl ? ` · 普攻「${tpl.vfxName}」` : '';
            return `
              <div class="row-card">
                <div class="row-info">
                  <strong style="color:${g.color}">[${g.name}${slotName}] ${item.name}</strong>
                  <p>${(item.affixes || []).map((a) => `${a.label}+${Math.round(a.value * 100)}%`).join(' / ')}${extra}</p>
                </div>
                <div class="row-actions">
                  <button type="button" class="jade-btn small" data-equip="${item.uid}">穿戴</button>
                  <button type="button" class="ink-btn small" data-salvage="${item.uid}">分解</button>
                </div>
              </div>
            `;
          }).join('')
        : '<div class="card-sub">乾坤袋暂空，可在下方炼器图谱锻造新装。</div>';

      const bpHtml = st.blueprints.map((bid) => {
        const tpl = EQUIPMENT_BY_ID[bid];
        if (!tpl) return '';
        const g = GRADES[tpl.grade];
        const can = st.spiritStones >= tpl.cost.stones && st.ore >= tpl.cost.ore;
        return `
          <div class="row-card">
            <div class="row-info">
              <strong style="color:${g.color}">${tpl.name} <span class="badge" style="background:var(--paper-deep);color:var(--ink)">${EQUIP_SLOTS.find((s) => s.id === tpl.slot)?.name}</span></strong>
              <p>需 ${tpl.cost.stones} 灵石 + ${tpl.cost.ore} 灵矿${tpl.vfxName ? ` · 专属普攻「${tpl.vfxName}」` : ''}</p>
            </div>
            <div class="row-actions">
              <button type="button" class="vermilion-btn small" data-forge="${tpl.id}" ${can ? '' : 'disabled'}>锻造</button>
            </div>
          </div>
        `;
      }).join('');

      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card gold-frame">
          <div class="card-head"><span class="card-title">乾坤袋（穿戴即时更新上方外观）</span><span class="card-sub">${st.bag.length} 件</span></div>
          <div class="list-col">${bagHtml}</div>
          <div class="ext-strip" style="margin-top:8px">
            <span class="ext-chip">本命法宝 · 待启</span>
            <span class="ext-chip">灵兽 · 待启</span>
            <span class="ext-chip">傀儡 · 待启</span>
            <span class="ext-chip">坐骑 · 待启</span>
            <span class="ext-chip">法则 · 待启</span>
          </div>
        </div>
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">炼器图谱坊</span><span class="card-sub">灵矿 ${st.ore}</span></div>
          <div class="list-col">${bpHtml}</div>
        </div>
      `;
    } else if (appState.craftSub === 'garden') {
      const maxPlots = REALMS[st.realmIdx].maxPlots;
      const now = Date.now();
      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">择灵草种子</span><span class="card-sub">${HERBS.map((h) => `${h.name}${st.herbs[h.id] || 0}`).join(' · ')}</span></div>
          <div class="btn-grid-2">
            ${HERBS.map((h) => `
              <button type="button" class="seg-btn${appState.selectedHerb === h.id ? ' active' : ''}" data-select-herb="${h.id}">
                ${h.name} (${h.seedCost}石 · ${h.growSec}s)
              </button>
            `).join('')}
          </div>
        </div>
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">洞府青石灵田（${maxPlots}/6 块）</span><span class="card-sub">随境界自动拓田</span></div>
          <div class="plot-grid">
            ${st.plots.map((p, idx) => {
              const locked = idx >= maxPlots;
              if (locked) {
                return `<div class="plot-card locked"><strong>${idx + 1} 号灵田</strong><span class="card-sub">高阶境界解锁</span></div>`;
              }
              if (!p.herbId) {
                return `
                  <div class="plot-card">
                    <strong>${idx + 1} 号灵田 · 空置</strong>
                    <button type="button" class="jade-btn small" data-plant="${idx}">种${HERBS_BY_ID[appState.selectedHerb].name}</button>
                  </div>
                `;
              }
              const h = HERBS_BY_ID[p.herbId];
              const rem = Math.max(0, (p.readyAt - now) / 1000);
              const ready = rem <= 0;
              return `
                <div class="plot-card">
                  <strong>${h.name}</strong>
                  <span class="card-sub">${ready ? '灵光成熟，可采收' : `尚需 ${formatSec(rem)}`}</span>
                  <button type="button" class="${ready ? 'vermilion-btn' : 'ink-btn'} small" data-harvest="${idx}" ${ready ? '' : 'disabled'}>${ready ? '采收' : '生长中'}</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">古法炼丹炉</span><span class="card-sub">丹香四溢有几率双出</span></div>
          <div class="list-col">
            ${PILL_RECIPES.map((r) => {
              const costText = Object.entries(r.cost.herbs).map(([hid, q]) => `${HERBS_BY_ID[hid].name}×${q}`).join(' + ');
              const own = st.pills[r.id] || 0;
              return `
                <div class="row-card">
                  <div class="row-info">
                    <strong>${r.name} <span class="badge" style="background:var(--jade-soft);color:var(--jade-deep)">存 ${own}</span></strong>
                    <p>${r.desc}<br>消耗：${r.cost.stones} 灵石 + ${costText}</p>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="vermilion-btn small" data-refine="${r.id}">炼制</button>
                    <button type="button" class="jade-btn small" data-use-pill="${r.id}" ${own > 0 ? '' : 'disabled'}>服用</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
  } else if (appState.tab === 'duel') {
    const subTabs = `
      <div class="subtabs">
        <button type="button" class="subtab${appState.duelSub === 'arena' ? ' active' : ''}" data-duel-sub="arena">江湖斗法（抓护法）</button>
        <button type="button" class="subtab${appState.duelSub === 'skills' ? ' active' : ''}" data-duel-sub="skills">五行功法配招</button>
      </div>
    `;
    if (appState.duelSub === 'arena') {
      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">江湖道友名录</span><span class="card-sub">耗神识 ${config.duelCostSpirit} · 击败收护法</span></div>
          <div class="list-col">
            ${st.daoists.map((d) => {
              const infoD = getRealmInfo(d.realmIdx, d.subRealm);
              const el = ELEMENTS[d.element];
              const isG = st.guardians.some((g) => g.daoistId === d.id);
              const counterHint = ELEMENTS[st.element].counters === d.element ? ' · 我克彼' : (ELEMENTS[d.element].counters === st.element ? ' · 彼克我' : '');
              return `
                <div class="row-card">
                  <span class="row-avatar" style="background:${el.soft};color:${el.color}">${d.name.slice(0, 1)}</span>
                  <div class="row-info">
                    <strong>${d.name} <span class="badge" style="background:${el.soft};color:${el.color}">${el.name}·${infoD.label}</span>${isG ? ' <span class="badge" style="background:var(--vermilion-soft);color:var(--vermilion)">护法中</span>' : ''}</strong>
                    <p>${d.sect} · ${d.personality}${counterHint}</p>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="ink-btn small" data-duel="${d.id}" data-mode="spar">切磋</button>
                    <button type="button" class="vermilion-btn small" data-duel="${d.id}" data-mode="duel">斗法</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else {
      const unlocked = getUnlockedSkills(st.realmIdx);
      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">主动法诀（${st.loadout.actives.length}/3）</span><span class="card-sub">斗法中轮替施展</span></div>
          <div class="list-col">
            ${unlocked.actives.map((s) => {
              const eq = st.loadout.actives.includes(s.id);
              const el = ELEMENTS[s.element];
              return `
                <div class="row-card">
                  <div class="row-info">
                    <strong>${s.name} <span class="badge" style="background:${el.soft};color:${el.color}">${el.name}系</span></strong>
                    <p>${s.desc}</p>
                  </div>
                  <button type="button" class="${eq ? 'jade-btn' : 'ink-btn'} small" data-toggle-active="${s.id}">${eq ? '已装' : '装配'}</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">被动心法（${st.loadout.passives.length}/2）</span><span class="card-sub">周天常驻加持</span></div>
          <div class="list-col">
            ${unlocked.passives.map((s) => {
              const eq = st.loadout.passives.includes(s.id);
              const el = ELEMENTS[s.element];
              return `
                <div class="row-card">
                  <div class="row-info">
                    <strong>${s.name} <span class="badge" style="background:${el.soft};color:${el.color}">${el.name}系</span></strong>
                    <p>${s.desc}</p>
                  </div>
                  <button type="button" class="${eq ? 'jade-btn' : 'ink-btn'} small" data-toggle-passive="${s.id}">${eq ? '已装' : '装配'}</button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
  } else if (appState.tab === 'bond') {
    const subTabs = `
      <div class="subtabs">
        <button type="button" class="subtab${appState.bondSub === 'guardian' ? ' active' : ''}" data-bond-sub="guardian">洞府护法 (${st.guardians.length}/${REALMS[st.realmIdx].maxGuardians})</button>
        <button type="button" class="subtab${appState.bondSub === 'dual' ? ' active' : ''}" data-bond-sub="dual">道侣双修</button>
      </div>
    `;
    if (appState.bondSub === 'guardian') {
      const now = Date.now();
      const totalS = st.guardians.reduce((acc, g) => acc + Math.floor(g.pendingStones || 0), 0);
      const totalQ = st.guardians.reduce((acc, g) => acc + Math.floor(g.pendingQi || 0), 0);
      ui.playPanel.innerHTML = `
        ${subTabs}
        <div class="scroll-card gold-frame">
          <div class="card-head">
            <span class="card-title">护法供奉玉匣</span>
            <button type="button" class="vermilion-btn small" data-action="claim_guardians" ${totalS + totalQ > 0 ? '' : 'disabled'}>一键领取 (${totalS}石/${totalQ}修)</button>
          </div>
          ${st.guardians.length ? `
            <div class="list-col">
              ${st.guardians.map((g) => {
                const el = ELEMENTS[g.element] || ELEMENTS.metal;
                return `
                  <div class="row-card">
                    <span class="row-avatar" style="background:${el.soft};color:${el.color}">${g.name.slice(0, 1)}</span>
                    <div class="row-info">
                      <strong>${g.name} <span class="badge" style="background:var(--jade-soft);color:var(--jade-deep)">${getRealmInfo(g.realmIdx, g.subRealm).label}</span></strong>
                      <p>待领：灵石 ${Math.floor(g.pendingStones || 0)} · 修为 ${Math.floor(g.pendingQi || 0)} · 余 ${formatSec((g.until - now) / 1000)}</p>
                    </div>
                    <button type="button" class="ink-btn small" data-release-guardian="${g.daoistId}">释放</button>
                  </div>
                `;
              }).join('')}
            </div>
          ` : '<p class="card-sub">尚未收服护法。前往「斗法」页击败道友即可收入洞府为你产出灵石与修为经验。</p>'}
        </div>
      `;
    } else {
      const now = Date.now();
      const dual = st.dualCultivation && st.dualCultivation.endsAt > now ? st.dualCultivation : null;
      ui.playPanel.innerHTML = `
        ${subTabs}
        ${dual ? `
          <div class="scroll-card highlight">
            <div class="card-head"><span class="card-title" style="color:var(--vermilion)">月夜双修 · ${dual.daoistName}</span><span class="card-sub">余 ${formatSec((dual.endsAt - now) / 1000)}</span></div>
            <p class="card-sub">挂机修为 +${dual.bonusPct}%，渡劫获道侣护持 +8% 成功率。</p>
          </div>
        ` : ''}
        <div class="scroll-card">
          <div class="card-head"><span class="card-title">红尘结缘录</span><span class="card-sub">好感达 40 即可邀约双修</span></div>
          <div class="list-col">
            ${st.daoists.slice(0, 12).map((d) => {
              const el = ELEMENTS[d.element];
              const canDual = d.affinity >= 40;
              return `
                <div class="row-card">
                  <span class="row-avatar" style="background:${el.soft};color:${el.color}">${d.name.slice(0, 1)}</span>
                  <div class="row-info">
                    <strong>${d.name} <span class="badge" style="background:var(--vermilion-soft);color:var(--vermilion)">好感 ${d.affinity}</span></strong>
                    <p>${d.title} · “${d.quote}”</p>
                  </div>
                  <div class="row-actions">
                    <button type="button" class="ink-btn small" data-gift="${d.id}">赠礼(15石)</button>
                    <button type="button" class="jade-btn small" data-dual="${d.id}" ${canDual ? '' : 'disabled'}>双修</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
  }
}

function renderDuelPanel() {
  const pb = appState.duelPlayback;
  if (!pb) return;
  const st = service.getStateSnapshot();
  const shown = pb.duel.rounds.slice(0, pb.index).slice(-5).reverse();
  const skillsHtml = (st.loadout.actives || []).map((sid) => {
    const sk = ACTIVE_SKILLS.find((x) => x.id === sid);
    if (!sk) return '';
    const el = ELEMENTS[sk.element];
    return `<div class="skill-pill" style="background:${el.soft};color:${el.color}">${sk.name}</div>`;
  }).join('');

  ui.playPanel.innerHTML = `
    <div class="drawer-ornament"><span></span><i>五 行 斗 法 战 报</i><span></span></div>
    <div class="scroll-card">
      <div class="card-head">
        <span class="card-title">${pb.attacker.name} VS ${pb.defender.name}</span>
        <span class="card-sub">第 ${Math.min(pb.duel.turns, shown[0]?.turn || 1)} 回合</span>
      </div>
      <div class="skill-medallions">${skillsHtml}</div>
      <div class="book-log">
        ${shown.length ? shown.map((r) => `<div>${r.text}</div>`).join('') : '<div>双方拱手定势，剑气初起……</div>'}
      </div>
    </div>
  `;
}

function startDuelPlayback({ attacker, defender, duel, rewards, daoist = null, zone = null }) {
  appState.duelPlayback = {
    attacker,
    defender,
    duel,
    rewards,
    daoist,
    zone,
    index: 0,
    timer: 0,
  };
  renderer.duelVisual = {
    attacker,
    defender,
    attackerHp: duel.attackerMaxHp,
    attackerMaxHp: duel.attackerMaxHp,
    defenderHp: duel.defenderMaxHp,
    defenderMaxHp: duel.defenderMaxHp,
    attackerShield: 0,
    defenderShield: 0,
    attackerLunge: 0,
    defenderLunge: 0,
    attackerHurt: 0,
    defenderHurt: 0,
  };
  syncSceneMode();
  renderPlayPanel();
}

function finishDuelPlayback() {
  const pb = appState.duelPlayback;
  if (!pb) return;
  const won = pb.duel.winner === 'attacker';
  appState.lastDuelReport = {
    summary: won ? `胜 ${pb.defender.name}` : `负于 ${pb.defender.name}`,
    lines: pb.duel.rounds.map((r) => r.text),
  };
  appState.duelPlayback = null;
  renderer.duelVisual = null;
  syncSceneMode();
  updateTopbar();
  renderPlayPanel();

  const rewardStr = won && pb.rewards
    ? `获得 灵石 +${pb.rewards.stones}、修为 +${pb.rewards.qi}${pb.rewards.ore ? `、灵矿 +${pb.rewards.ore}` : ''}${pb.rewards.blueprintId ? `，更拾得图谱【${EQUIPMENT_BY_ID[pb.rewards.blueprintId].name}】！` : '。'}`
    : '胜败乃修仙常事，可调整五行功法或锻造强力飞剑再战。';

  const canCapture = Boolean(won && pb.daoist && pb.rewards?.canCapture);
  showModal(`
    <h3>${won ? '斗法大胜！' : '惜败遁走'}</h3>
    <p>${pb.attacker.name} 与 ${pb.defender.name} 激战 ${pb.duel.turns} 回合。</p>
    <p>${rewardStr}</p>
    <div class="btn-grid-2">
      ${canCapture ? `<button type="button" class="vermilion-btn small" data-capture="${pb.daoist.id}">收为护法</button>` : ''}
      <button type="button" class="jade-btn small" data-action="close_modal">收剑归去</button>
    </div>
  `);
}

function stepDuelPlayback(dt) {
  const pb = appState.duelPlayback;
  if (!pb) return;
  pb.timer -= dt * appState.duelSpeed;
  if (pb.timer > 0) return;

  if (pb.index >= pb.duel.rounds.length) {
    finishDuelPlayback();
    return;
  }

  const r = pb.duel.rounds[pb.index];
  pb.index += 1;
  pb.timer = 0.62;

  const m = renderer.getStageMetrics();
  const ax = m.w * 0.25;
  const dx = m.w * 0.75;
  const cy = m.baseY - 56 * m.heroScale;
  const dv = renderer.duelVisual;
  if (dv) {
    dv.attackerHp = r.attackerHp;
    dv.defenderHp = r.defenderHp;
    dv.attackerShield = r.attackerShield || 0;
    dv.defenderShield = r.defenderShield || 0;
    if (r.actor === 'attacker') {
      dv.attackerLunge = 28;
      if (!r.isDodged && r.damage > 0) dv.defenderHurt = 1;
      renderer.spawnAttackVfx(r.vfxType, ax + 24, cy, dx - 18, cy, r.isCrit);
      renderer.spawnPopup(dx, cy - 52, r.isDodged ? '闪避' : `-${r.damage}${r.isCrit ? '!' : ''}`, r.isCrit ? '#B63827' : '#222927', r.isCrit);
    } else {
      dv.defenderLunge = 28;
      if (!r.isDodged && r.damage > 0) dv.attackerHurt = 1;
      renderer.spawnAttackVfx(r.vfxType, dx - 24, cy, ax + 18, cy, r.isCrit);
      renderer.spawnPopup(ax, cy - 52, r.isDodged ? '闪避' : `-${r.damage}${r.isCrit ? '!' : ''}`, '#B63827', r.isCrit);
    }
    audio.playWeaponAttack(r.vfxType);
  }
  renderDuelPanel();
}

function triggerSwordDemoVfx() {
  const sword = service.getEquippedWeaponMeta();
  const m = renderer.getStageMetrics();
  const cy = m.baseY - 58 * m.heroScale;
  renderer.spawnAttackVfx(sword.vfxType, m.cx - 8, cy, m.cx + 112, cy - 10, true);
  renderer.spawnPopup(m.cx + 34, cy - 58, `${sword.name}·${sword.vfxName}`, '#B63827', false);
  audio.playWeaponAttack(sword.vfxType);
}

async function enterPlaying(fromExisting = false) {
  audio.unlock();
  if (!fromExisting) {
    await service.createCharacter({
      name: ui.inputName.value,
      gender: appState.createGender,
      element: appState.createElement,
    });
  }
  appState.phase = 'playing';
  ui.titleScreen.hidden = true;
  ui.playPanel.hidden = false;
  ui.tabBar.hidden = false;
  syncSceneMode();
  updateTopbar();
  renderPlayPanel();
  try {
    window.OpenDesignGameSDK?.lifecycle?.gameplayStart?.();
  } catch {}
}

async function handleAction(el) {
  audio.unlock();
  const action = el.dataset.action;

  if (action === 'random_name') {
    const pool = RANDOM_NAMES[appState.createGender] || RANDOM_NAMES.male;
    ui.inputName.value = pool[Math.floor(Math.random() * pool.length)];
    audio.playTap();
    return;
  }
  if (action === 'start') {
    await enterPlaying(false);
    audio.playBreakthrough(true);
    return;
  }
  if (action === 'continue') {
    await enterPlaying(true);
    audio.playTap();
    if (service.offlineReport && service.offlineReport.qiGained > 0) {
      showModal(`
        <h3>闭关归来</h3>
        <p>离洞 ${Math.round(service.offlineReport.elapsedSec / 60)} 分钟（单次离线蓄灵上限 8 小时），洞府聚灵阵共为你吐纳修为 <strong>+${Math.floor(service.offlineReport.qiGained)}</strong>。</p>
        <button type="button" class="jade-btn small" data-action="close_modal">收归丹田</button>
      `);
    }
    return;
  }
  if (action === 'toggle_sound') {
    audio.setMuted(!audio.muted);
    updateTopbar();
    return;
  }
  if (action === 'cycle_speed') {
    const cur = service.getStateSnapshot().speed || 1;
    const idx = (config.speedOptions.indexOf(cur) + 1) % config.speedOptions.length;
    await service.setSpeed(config.speedOptions[idx]);
    updateTopbar();
    showToast(`岁月流速已切至 ${config.speedOptions[idx]}x`);
    audio.playTap();
    return;
  }
  if (action === 'meditate') {
    const res = await service.meditate();
    if (res.ok) {
      renderer.triggerMeditateRipple(`+${res.gain} 修为`);
      audio.playMeditate();
      updateTopbar();
      renderPlayPanel();
    }
    return;
  }
  if (action === 'test_sword') {
    triggerSwordDemoVfx();
    return;
  }
  if (action === 'upgrade_array') {
    const res = await service.upgradeArray();
    showToast(res.ok ? `聚灵阵升至 ${res.level} 重！` : res.reason);
    if (res.ok) audio.playForge();
    syncSceneMode();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (action === 'breakthrough') {
    const res = await service.attemptBreakthrough();
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    if (res.major && res.bolts > 0) {
      renderer.setScene('tribulation');
      ui.sceneTag.textContent = '九霄天劫';
      renderer.triggerTribulationBolts(res.bolts, res.success);
      audio.playThunder();
      setTimeout(() => {
        audio.playBreakthrough(res.success);
        syncSceneMode();
      }, res.bolts * 260 + 250);
      showToast(res.success ? `渡劫成功！晋升【${res.newLabel}】` : '渡劫未成，已保 85% 修为并获雷劫淬体 +10%');
    } else {
      renderer.triggerSeal(`晋入${res.newLabel}`);
      audio.playBreakthrough(true);
      showToast(`冲关成功！步入【${res.newLabel}】`);
    }
    if (service.getStateSnapshot().realmIdx === REALMS.length - 1 && service.getStateSnapshot().subRealm === 3) {
      appState.phase = 'win';
    }
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (action === 'claim_guardians') {
    const res = await service.claimGuardians();
    showToast(res.ok ? `收取护法供奉：灵石 +${res.stones}、修为 +${res.qi}` : res.reason);
    if (res.ok) audio.playAlchemy(false);
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (action === 'duel_speed') {
    appState.duelSpeed = appState.duelSpeed === 1 ? 2 : 1;
    ui.btnDuelSpeed.textContent = `${appState.duelSpeed}x战速`;
    return;
  }
  if (action === 'duel_skip') {
    finishDuelPlayback();
    return;
  }
  if (action === 'close_modal') {
    closeModal();
    return;
  }

  if (el.dataset.gender) {
    appState.createGender = el.dataset.gender;
    ui.genderGroup.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.gender === appState.createGender));
    ui.inputName.value = RANDOM_NAMES[appState.createGender][0];
    audio.playTap();
    return;
  }
  if (el.dataset.element) {
    appState.createElement = el.dataset.element;
    buildCreationElementButtons();
    audio.playTap();
    return;
  }
  if (el.dataset.tab) {
    appState.tab = el.dataset.tab;
    ui.tabBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === appState.tab));
    audio.playTap();
    syncSceneMode();
    renderPlayPanel();
    return;
  }
  if (el.dataset.craftSub) {
    appState.craftSub = el.dataset.craftSub;
    audio.playTap();
    syncSceneMode();
    renderPlayPanel();
    return;
  }
  if (el.dataset.duelSub) {
    appState.duelSub = el.dataset.duelSub;
    audio.playTap();
    renderPlayPanel();
    return;
  }
  if (el.dataset.bondSub) {
    appState.bondSub = el.dataset.bondSub;
    audio.playTap();
    renderPlayPanel();
    return;
  }
  if (el.dataset.explore) {
    const res = await service.exploreZone(el.dataset.explore);
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    syncSceneMode();
    if (res.kind === 'battle') {
      startDuelPlayback(res);
    } else if (res.kind === 'gather') {
      audio.playAlchemy(false);
      showToast(res.msg);
      updateTopbar();
      renderPlayPanel();
    } else {
      audio.playTap();
      updateTopbar();
      renderPlayPanel();
    }
    return;
  }
  if (el.dataset.advChoice !== undefined) {
    const res = await service.resolveAdventure(Number(el.dataset.advChoice));
    if (res.ok) {
      audio.playAlchemy(false);
      showToast(res.text);
    }
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.selectHerb) {
    appState.selectedHerb = el.dataset.selectHerb;
    audio.playTap();
    renderPlayPanel();
    return;
  }
  if (el.dataset.plant !== undefined) {
    const res = await service.plantHerb(Number(el.dataset.plant), appState.selectedHerb);
    showToast(res.ok ? '灵草已播下，静待灵露滋养' : res.reason);
    if (res.ok) audio.playTap();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.harvest !== undefined) {
    const res = await service.harvestPlot(Number(el.dataset.harvest));
    showToast(res.ok ? `采收【${res.herbName}】×${res.qty}` : res.reason);
    if (res.ok) audio.playAlchemy(false);
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.refine) {
    const res = await service.refinePill(el.dataset.refine);
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    audio.playAlchemy(res.exploded);
    showToast(res.exploded ? '火候略躁，丹炉微震！' : (res.doubleDrop ? '丹香双出，炼成 2 枚！' : '丹成出炉！'));
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.usePill) {
    const res = await service.usePill(el.dataset.usePill);
    showToast(res.ok ? res.msg : res.reason);
    if (res.ok) audio.playMeditate();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.forge) {
    const res = await service.forgeEquipment(el.dataset.forge);
    showToast(res.ok ? `锻成【${res.item.name}】，已收入乾坤袋！` : res.reason);
    if (res.ok) audio.playForge();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.equip) {
    const res = await service.equipItem(el.dataset.equip);
    if (res.ok) {
      showToast(`已穿戴【${res.item.name}】，外观已更新！`);
      syncSceneMode();
      if (res.item.slot === 'sword') {
        triggerSwordDemoVfx();
      } else {
        audio.playForge();
      }
      updateTopbar();
      renderPlayPanel();
    }
    return;
  }
  if (el.dataset.salvage) {
    const res = await service.salvageItem(el.dataset.salvage);
    showToast(res.ok ? `分解得 ${res.stones} 灵石、${res.ore} 灵矿` : res.reason);
    if (res.ok) audio.playTap();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.duel) {
    const res = await service.duelDaoist(el.dataset.duel, el.dataset.mode || 'spar');
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    startDuelPlayback(res);
    return;
  }
  if (el.dataset.capture) {
    const res = await service.captureGuardian(el.dataset.capture);
    closeModal();
    showToast(res.ok ? `成功收服【${res.guardian.name}】为洞府护法！` : res.reason);
    if (res.ok) audio.playBreakthrough(true);
    syncSceneMode();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.releaseGuardian) {
    const res = await service.releaseGuardian(el.dataset.releaseGuardian);
    showToast(res.ok ? '已释放该护法' : res.reason);
    syncSceneMode();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.gift) {
    const res = await service.giftDaoist(el.dataset.gift);
    showToast(res.ok ? `赠礼成功！好感升至 ${res.affinity}` : res.reason);
    if (res.ok) audio.playTap();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.dual) {
    const res = await service.startDualCultivation(el.dataset.dual);
    showToast(res.ok ? `已与【${res.dual.daoistName}】开启双修！` : res.reason);
    if (res.ok) audio.playBreakthrough(true);
    syncSceneMode();
    updateTopbar();
    renderPlayPanel();
    return;
  }
  if (el.dataset.toggleActive) {
    const st = service.getStateSnapshot();
    const id = el.dataset.toggleActive;
    let list = [...st.loadout.actives];
    if (list.includes(id)) {
      if (list.length <= 1) return showToast('至少保留 1 个主动法诀');
      list = list.filter((x) => x !== id);
    } else {
      if (list.length >= 3) list.shift();
      list.push(id);
    }
    await service.updateLoadout({ actives: list });
    audio.playTap();
    renderPlayPanel();
    return;
  }
  if (el.dataset.togglePassive) {
    const st = service.getStateSnapshot();
    const id = el.dataset.togglePassive;
    let list = [...st.loadout.passives];
    if (list.includes(id)) {
      if (list.length <= 1) return showToast('至少保留 1 个被动心法');
      list = list.filter((x) => x !== id);
    } else {
      if (list.length >= 2) list.shift();
      list.push(id);
    }
    await service.updateLoadout({ passives: list });
    audio.playTap();
    updateTopbar();
    renderPlayPanel();
  }
}

document.getElementById('app').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button');
  if (btn && !btn.disabled) {
    handleAction(btn);
  }
});

ui.scenicWindow.addEventListener('click', async (ev) => {
  if (ev.target.closest('button')) return;
  audio.unlock();
  if (appState.phase !== 'playing' || appState.duelPlayback) return;
  if (appState.tab === 'craft' && appState.craftSub === 'forge') {
    triggerSwordDemoVfx();
    return;
  }
  const res = await service.meditate();
  if (res.ok) {
    renderer.triggerMeditateRipple(`+${res.gain} 修为`);
    audio.playMeditate();
    updateTopbar();
    if (appState.tab === 'cave') renderPlayPanel();
  }
});

window.addEventListener('keydown', (ev) => {
  if (ev.target && ev.target.tagName === 'INPUT') return;
  const k = ev.key.toLowerCase();
  if (k === ' ' || k === 'enter') {
    ev.preventDefault();
    if (appState.phase === 'ready') {
      enterPlaying(false);
    } else {
      service.meditate().then((r) => {
        if (r.ok) {
          audio.unlock();
          audio.playMeditate();
          renderer.triggerMeditateRipple(`+${r.gain} 修为`);
          updateTopbar();
        }
      });
    }
  } else if (k === 't' && appState.phase === 'playing') {
    audio.unlock();
    triggerSwordDemoVfx();
  } else if (['1', '2', '3', '4', '5'].includes(k) && appState.phase === 'playing') {
    const tabs = ['cave', 'explore', 'craft', 'duel', 'bond'];
    appState.tab = tabs[Number(k) - 1];
    ui.tabBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === appState.tab));
    syncSceneMode();
    renderPlayPanel();
  }
});

let lastFrame = performance.now();
let uiSyncAcc = 0;

function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
  lastFrame = now;
  appState.fps = Math.round(appState.fps * 0.88 + (1 / dt) * 0.12);

  if (appState.phase === 'playing') {
    appState.tick += 1;
    service.tick(Date.now());
    stepDuelPlayback(dt);
    uiSyncAcc += dt;
    if (uiSyncAcc >= 0.45) {
      uiSyncAcc = 0;
      updateTopbar();
      if (appState.tab === 'craft' && appState.craftSub === 'garden') {
        renderPlayPanel();
      }
    }
  }

  const st = service.getStateSnapshot();
  const previewApp = appState.phase === 'ready'
    ? { gender: appState.createGender, sword: 'bamboo_sword', robe: 'bamboo_robe', crown: 'jade_crown', boots: 'bamboo_boots' }
    : null;
  renderer.update(dt);
  renderer.render(st, previewApp);
  requestAnimationFrame(loop);
}

function runSelfTests() {
  const checks = {};
  const check = (name, detail, fn) => {
    try {
      checks[name] = { pass: Boolean(fn()), detail };
    } catch (err) {
      checks[name] = { pass: false, detail: String(err?.message || err) };
    }
  };

  check('character_and_dto_extensions', '创角生成男女外观与6件常规装备，并预留本命法宝/灵兽/傀儡/坐骑/法则槽位', () => {
    const s = createInitialState({ name: '云舒', gender: 'female', element: 'water', now: 1000, seed: 7 });
    const slotsOk = ['sword', 'robe', 'crown', 'boots', 'jade', 'seal'].every((k) => Boolean(s.equipment[k]));
    const extOk = s.extensions && 'natalArtifact' in s.extensions && 'spiritBeast' in s.extensions && 'puppet' in s.extensions && 'mount' in s.extensions && Array.isArray(s.extensions.laws);
    return s.gender === 'female' && s.appearance.crown === 'wood_pin' && slotsOk && extOk;
  });

  check('offline_8h_cap_and_timestamps', '时间戳离线结算严格遵守8小时上限并正常恢复神识', () => {
    const s = createInitialState({ now: 1000, seed: 11 });
    s.spirit = 10;
    const delta = advanceTimestamps(s, 1000 + 12 * 3600 * 1000);
    return delta.elapsedSec === 8 * 3600 && delta.qiGained > 1000 && s.spirit > 10;
  });

  check('dressup_4parts_and_weapon_vfx', '换装飞剑/道袍/发冠/灵靴实时同步 appearance，且每把飞剑对应独立普攻特效', () => {
    const s = createInitialState({ now: 1000, seed: 22 });
    s.spiritStones = 9999;
    s.ore = 999;
    const f1 = forgeEquipment(s, 'flame_sword', 2000, 1);
    const f2 = forgeEquipment(s, 'crane_robe', 2000, 2);
    const f3 = forgeEquipment(s, 'ink_band', 2000, 3);
    const f4 = forgeEquipment(s, 'frost_boots', 2000, 4);
    equipItem(s, f1.item.uid, 2000);
    equipItem(s, f2.item.uid, 2000);
    equipItem(s, f3.item.uid, 2000);
    equipItem(s, f4.item.uid, 2000);
    const swordVfx = EQUIPMENT_BY_ID[s.appearance.sword]?.vfxType;
    const bambooVfx = EQUIPMENT_BY_ID.bamboo_sword?.vfxType;
    return s.appearance.sword === 'flame_sword'
      && s.appearance.robe === 'crane_robe'
      && s.appearance.crown === 'ink_band'
      && s.appearance.boots === 'frost_boots'
      && swordVfx === 'flame'
      && swordVfx !== bambooVfx;
  });

  check('deterministic_duel_and_elements', '五行回合斗法确定性可复现，普攻携带当前武器特效并产生清晰胜负', () => {
    const s = createInitialState({ element: 'metal', now: 1000, seed: 33 });
    const a = buildPlayerCombatant(s);
    const d = computeNpcCombatant({ name: '木妖', element: 'wood', realmIdx: 0, subRealm: 0 });
    const r1 = simulateDuel(a, d, 999);
    const r2 = simulateDuel(a, d, 999);
    const hasBasicVfx = r1.rounds.some((x) => x.actionType === 'basic' && x.vfxType === 'bamboo');
    return r1.winner === 'attacker' && r1.turns === r2.turns && hasBasicVfx;
  });

  check('garden_and_alchemy_loop', '药园播种、成熟采收与炼丹服丹闭环正常', () => {
    const s = createInitialState({ now: 1000, seed: 44 });
    plantHerb(s, 1, 'dew_grass', 1000);
    const harv = harvestPlot(s, 1, 1000 + 30000);
    const ref = refinePill(s, 'qi_pill', 50000, 777);
    const beforeQi = s.qi;
    const used = usePill(s, 'qi_pill', null, 50000);
    return harv.ok && ref.ok && used.ok && s.qi > beforeQi;
  });

  check('tribulation_and_pity_guarantee', '练气圆满引导必成，筑基圆满渡劫失败保留85%修为并叠加+10%雷劫淬体保底', () => {
    const guided = createInitialState({ now: 1000, seed: 55 });
    guided.subRealm = 3;
    guided.qi = 1000;
    const gRes = attemptBreakthrough(guided, 2000, 1);
    if (!gRes.ok || !gRes.success || gRes.bolts !== 0 || guided.realmIdx !== 1) return false;

    const s = createInitialState({ now: 1000, seed: 55 });
    s.realmIdx = 1;
    s.subRealm = 3;
    s.qi = 1000;
    let sawFail = false;
    let sawWin = false;
    for (let seed = 1; seed <= 40 && (!sawFail || !sawWin); seed += 1) {
      const clone = JSON.parse(JSON.stringify(s));
      const res = attemptBreakthrough(clone, 2000, seed);
      if (res.major && res.bolts === 3 && !res.success && clone.qi === 850 && clone.tribulationPity === 0.1) sawFail = true;
      if (res.major && res.bolts === 3 && res.success && clone.realmIdx === 2 && clone.subRealm === 0) sawWin = true;
    }
    return sawFail && sawWin;
  });

  check('dual_cultivation_and_guardian_rewards', '道侣双修提升修为速率，抓护法可定时产出并领取灵石与修为经验', () => {
    const s = createInitialState({ now: 1000, seed: 66 });
    const baseRate = computePlayerStats(s).qiPerSec;
    giftDaoist(s, 'npc_02', 1000);
    const dual = startDualCultivation(s, 'npc_02', 1000);
    const boostedRate = computePlayerStats(s).qiPerSec;
    const cap = captureGuardian(s, 'npc_01', 1000);
    advanceTimestamps(s, 1000 + 600000);
    const claimed = claimGuardians(s, 1000 + 600000);
    return dual.ok && boostedRate > baseRate && cap.ok && claimed.ok && claimed.stones > 0 && claimed.qi > 0;
  });

  return checks;
}

window.__omGame = {
  getState() {
    const st = service.getStateSnapshot();
    const result = appState.phase === 'win' ? 'win' : appState.phase === 'loss' ? 'loss' : null;
    return {
      selfId: 'player-1',
      players: {
        'player-1': {
          connected: true,
          x: Math.round(st.qi) % 100,
          y: st.realmIdx * 10 + st.subRealm,
          z: st.duelWins,
        },
      },
      phase: appState.phase,
      result,
    };
  },
  getStats() {
    const st = service.getStateSnapshot();
    const stats = computePlayerStats(st);
    return {
      fps: appState.fps,
      drawCalls: renderer.drawCalls,
      triangles: 0,
      entities: 1 + st.guardians.length + (st.dualCultivation ? 1 : 0),
      tick: appState.tick,
      score: st.score,
      level: st.realmIdx + 1,
      realm: getRealmInfo(st.realmIdx, st.subRealm).label,
      qi: Math.floor(st.qi),
      spiritStones: Math.floor(st.spiritStones),
      spirit: st.spirit,
      power: stats.power,
    };
  },
  sendAction(action) {
    if (!action) return false;
    const type = typeof action === 'string' ? action : action.type;
    if (type === 'start') {
      enterPlaying(false);
      return true;
    }
    if (type === 'meditate') {
      service.meditate();
      renderer.triggerMeditateRipple('+修为');
      updateTopbar();
      return true;
    }
    if (type === 'test_sword') {
      triggerSwordDemoVfx();
      return true;
    }
    if (type === 'tab' && action.tab) {
      appState.tab = action.tab;
      syncSceneMode();
      renderPlayPanel();
      return true;
    }
    if (type === 'win') {
      appState.phase = 'win';
      return true;
    }
    if (type === 'loss') {
      appState.phase = 'loss';
      return true;
    }
    if (type === 'restart') {
      service.resetSave().then(() => {
        appState.phase = 'ready';
        ui.titleScreen.hidden = false;
        ui.playPanel.hidden = true;
        ui.tabBar.hidden = true;
        syncSceneMode();
        updateTopbar();
      });
      return true;
    }
    return false;
  },
  runSelfTests,
};

(async function boot() {
  buildCreationElementButtons();
  try {
    await window.OpenDesignGameSDK?.init?.();
    window.OpenDesignGameSDK?.platform?.onAudioChange?.((muted) => {
      audio.setMuted(Boolean(muted));
      updateTopbar();
    });
  } catch {}

  const { state } = await service.init();
  if (state.created) {
    ui.btnContinue.hidden = false;
  }
  syncSceneMode();
  updateTopbar();
  requestAnimationFrame(loop);

  try {
    window.OpenDesignGameSDK?.lifecycle?.firstFrameReady?.();
    window.OpenDesignGameSDK?.lifecycle?.ready?.();
  } catch {}
})();
