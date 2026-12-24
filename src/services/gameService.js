// 《来一起修仙》统一业务服务层（GameService）
// 阶段一使用 LocalSimService（本地存档 + AI江湖引擎）；
// 阶段二/三升级联机网游时，只需将底层切换为 RemoteApiService，前端 UI 与画布零重写。

import { ELEMENTS, EQUIPMENT_BY_ID, RANDOM_NAMES, config } from '../engine/config.js';
import {
  addLog,
  advanceTimestamps,
  attemptBreakthrough,
  captureGuardian,
  claimGuardians,
  computePlayerStats,
  createInitialState,
  duelDaoist,
  equipItem,
  exploreZone,
  forgeEquipment,
  giftDaoist,
  harvestPlot,
  plantHerb,
  refinePill,
  releaseGuardian,
  resolveAdventure,
  salvageItem,
  startDualCultivation,
  upgradeArray,
  usePill,
} from '../engine/rules.js';

const STORAGE_KEY = 'lai_yiqi_xiuxian_save_v1';

async function readStoredState() {
  try {
    const sdkStorage = typeof window !== 'undefined' ? window.OpenDesignGameSDK?.storage : null;
    if (sdkStorage && typeof sdkStorage.getJson === 'function') {
      const data = await sdkStorage.getJson(STORAGE_KEY);
      if (data && typeof data === 'object') return data;
    }
  } catch {}
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    }
  } catch {}
  return null;
}

async function writeStoredState(state) {
  try {
    const sdkStorage = typeof window !== 'undefined' ? window.OpenDesignGameSDK?.storage : null;
    if (sdkStorage && typeof sdkStorage.setJson === 'function') {
      await sdkStorage.setJson(STORAGE_KEY, state);
      return;
    }
  } catch {}
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

export class LocalSimService {
  constructor() {
    this.state = createInitialState({ now: Date.now() });
    this.hydrated = false;
    this.offlineReport = null;
    this.lastMeditateAt = 0;
  }

  async init() {
    const now = Date.now();
    const saved = await readStoredState();
    if (saved && saved.version === 1 && saved.equipment && saved.timestamps) {
      // 仅在未发生本地新创角操作时合并存档
      if (!this.state.created) {
        this.state = saved;
        const delta = advanceTimestamps(this.state, now);
        if (delta.elapsedSec >= 60 && delta.qiGained > 0) {
          this.offlineReport = delta;
          addLog(
            this.state,
            `闭关归来（计 ${Math.round(delta.elapsedSec / 60)} 分钟），吐纳修为 +${Math.floor(delta.qiGained)}。`,
            now,
          );
        }
      }
    }
    this.hydrated = true;
    return { state: this.state, offlineReport: this.offlineReport };
  }

  getStateSnapshot() {
    return this.state;
  }

  async save() {
    await writeStoredState(this.state);
  }

  async createCharacter({ name, gender, element }) {
    const now = Date.now();
    const cleanName = (name || '').trim().slice(0, 8) || (gender === 'female' ? RANDOM_NAMES.female[0] : RANDOM_NAMES.male[0]);
    const el = ELEMENTS[element] ? element : 'metal';
    this.state = createInitialState({ name: cleanName, gender, element: el, now, seed: now % 100000 });
    this.state.created = true;
    addLog(this.state, `【${cleanName}】身怀${ELEMENTS[el].title}，踏入青云洞府，自此问道长生！`, now);
    await this.save();
    return { ok: true, state: this.state };
  }

  tick(now = Date.now()) {
    if (!this.state.created) return { elapsedSec: 0, qiGained: 0 };
    return advanceTimestamps(this.state, now);
  }

  async meditate(now = Date.now()) {
    if (now - this.lastMeditateAt < config.meditateCooldownMs) {
      return { ok: false, throttled: true };
    }
    this.lastMeditateAt = now;
    const stats = computePlayerStats(this.state);
    const gain = Math.max(config.meditateBaseGain, Math.round(stats.qiPerSec * 4.5));
    this.state.qi = Number((this.state.qi + gain).toFixed(2));
    this.state.score += 6;
    await this.save();
    return { ok: true, gain };
  }

  async setSpeed(speed) {
    if (!config.speedOptions.includes(speed)) return { ok: false };
    advanceTimestamps(this.state, Date.now());
    this.state.speed = speed;
    await this.save();
    return { ok: true, speed };
  }

  async upgradeArray() {
    const res = upgradeArray(this.state, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async attemptBreakthrough() {
    const now = Date.now();
    advanceTimestamps(this.state, now);
    const res = attemptBreakthrough(this.state, now, now);
    if (res.ok) await this.save();
    return res;
  }

  async plantHerb(plotId, herbId) {
    const res = plantHerb(this.state, plotId, herbId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async harvestPlot(plotId) {
    const res = harvestPlot(this.state, plotId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async refinePill(pillId) {
    const now = Date.now();
    const res = refinePill(this.state, pillId, now, now);
    if (res.ok) await this.save();
    return res;
  }

  async usePill(pillId, targetElement = null) {
    const res = usePill(this.state, pillId, targetElement, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async forgeEquipment(templateId) {
    const now = Date.now();
    const res = forgeEquipment(this.state, templateId, now, now);
    if (res.ok) await this.save();
    return res;
  }

  async equipItem(uid) {
    const res = equipItem(this.state, uid, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async salvageItem(uid) {
    const res = salvageItem(this.state, uid, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async updateLoadout({ actives, passives }) {
    if (Array.isArray(actives) && actives.length >= 1 && actives.length <= 3) {
      this.state.loadout.actives = [...actives];
    }
    if (Array.isArray(passives) && passives.length >= 1 && passives.length <= 2) {
      this.state.loadout.passives = [...passives];
    }
    addLog(this.state, '重新排布五行功法运转周天。', Date.now());
    await this.save();
    return { ok: true };
  }

  async exploreZone(zoneId) {
    const now = Date.now();
    advanceTimestamps(this.state, now);
    const res = exploreZone(this.state, zoneId, now, now);
    if (res.ok) await this.save();
    return res;
  }

  async resolveAdventure(choiceIdx) {
    const res = resolveAdventure(this.state, choiceIdx, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async duelDaoist(daoistId, mode = 'spar') {
    const now = Date.now();
    advanceTimestamps(this.state, now);
    const res = duelDaoist(this.state, daoistId, mode, now, now);
    if (res.ok) await this.save();
    return res;
  }

  async captureGuardian(daoistId) {
    const res = captureGuardian(this.state, daoistId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async claimGuardians() {
    const now = Date.now();
    advanceTimestamps(this.state, now);
    const res = claimGuardians(this.state, now);
    if (res.ok) await this.save();
    return res;
  }

  async releaseGuardian(daoistId) {
    const res = releaseGuardian(this.state, daoistId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async giftDaoist(daoistId) {
    const res = giftDaoist(this.state, daoistId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async startDualCultivation(daoistId) {
    const res = startDualCultivation(this.state, daoistId, Date.now());
    if (res.ok) await this.save();
    return res;
  }

  async resetSave() {
    this.state = createInitialState({ now: Date.now() });
    this.state.created = false;
    await this.save();
    return { ok: true };
  }

  getEquippedWeaponMeta() {
    const id = this.state.equipment?.sword?.templateId || 'bamboo_sword';
    return EQUIPMENT_BY_ID[id] || EQUIPMENT_BY_ID.bamboo_sword;
  }
}

export function createGameService() {
  return new LocalSimService();
}
