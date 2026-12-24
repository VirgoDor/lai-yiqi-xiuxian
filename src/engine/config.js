// 《来一起修仙》核心静态配置与数值表（零 DOM 依赖，可供后端无缝复用）

export const config = {
  offlineCapHours: 8,
  baseQiPerSec: 2.6,
  meditateBaseGain: 14,
  meditateCooldownMs: 320,
  spiritRegenSec: 120,
  maxSpiritBase: 40,
  exploreCostSpirit: 4,
  duelCostSpirit: 4,
  dualCultivateBonus: 0.45,
  dualDurationSec: 7200,
  guardianDurationSec: 14400,
  elementAdvantage: 1.2,
  tribulationFailKeepRatio: 0.85,
  tribulationPityStep: 0.1,
  speedOptions: [1, 3, 10],
};

export const PALETTE = {
  paper: '#F4EFE3',
  paperDeep: '#E9E0CC',
  ink: '#232927',
  inkMuted: '#5A635E',
  jade: '#3A6B5C',
  jadeLight: '#6F9E8D',
  vermilion: '#B83B2A',
  gold: '#C5943E',
};

export const ELEMENTS = {
  metal: { id: 'metal', name: '金', title: '庚金剑灵根', color: '#B8893A', soft: '#F5EBD4', counters: 'wood', desc: '剑意锋锐，高暴击破甲' },
  wood: { id: 'wood', name: '木', title: '青木长生根', color: '#3A7B5C', soft: '#E1EFE7', counters: 'earth', desc: '生生不息，回血毒伤续航' },
  water: { id: 'water', name: '水', title: '玄水太阴根', color: '#386B8C', soft: '#E0ECF4', counters: 'fire', desc: '柔能克刚，灵盾减伤稳健' },
  fire: { id: 'fire', name: '火', title: '离火赤阳根', color: '#C04832', soft: '#F6E4DE', counters: 'metal', desc: '焚天烈焰，高伤灼烧爆发' },
  earth: { id: 'earth', name: '土', title: '厚土玄黄根', color: '#8A6B3F', soft: '#EFE7D8', counters: 'water', desc: '稳如泰山，厚血反震守御' },
};

export const ELEMENT_LIST = Object.values(ELEMENTS);

export const SUB_REALMS = ['初期', '中期', '后期', '圆满'];

export const REALMS = [
  { id: 0, name: '练气', qiReqBase: 100, hp: 160, atk: 24, def: 10, spd: 12, qiRateMult: 1.0, bolts: 0, baseSuccess: 1.0, maxPlots: 2, maxGuardians: 1, unlockText: '洞府打坐 · 基础药园 · 青云外山' },
  { id: 1, name: '筑基', qiReqBase: 280, hp: 310, atk: 44, def: 20, spd: 16, qiRateMult: 1.8, bolts: 3, baseSuccess: 0.68, maxPlots: 3, maxGuardians: 1, unlockText: '三道青雷小劫 · 幽篁药谷 · 灵品丹器' },
  { id: 2, name: '结丹', qiReqBase: 680, hp: 560, atk: 78, def: 36, spd: 21, qiRateMult: 3.1, bolts: 5, baseSuccess: 0.62, maxPlots: 4, maxGuardians: 2, unlockText: '护法位增至2 · 寒潭古洞 · 紫霄丹劫' },
  { id: 3, name: '元婴', qiReqBase: 1550, hp: 980, atk: 132, def: 60, spd: 27, qiRateMult: 5.2, bolts: 6, baseSuccess: 0.58, maxPlots: 4, maxGuardians: 2, unlockText: '赤炎火山 · 玄品仙兵 · 元婴九雷' },
  { id: 4, name: '化神', qiReqBase: 3400, hp: 1680, atk: 220, def: 96, spd: 34, qiRateMult: 8.6, bolts: 7, baseSuccess: 0.55, maxPlots: 5, maxGuardians: 3, unlockText: '护法位增至3 · 沧溟剑冢 · 神识倍增' },
  { id: 5, name: '炼虚', qiReqBase: 7200, hp: 2850, atk: 360, def: 152, spd: 42, qiRateMult: 14.0, bolts: 7, baseSuccess: 0.52, maxPlots: 6, maxGuardians: 3, unlockText: '药园满6田 · 蓬莱废墟 · 虚空风雷' },
  { id: 6, name: '合体', qiReqBase: 14800, hp: 4700, atk: 580, def: 240, spd: 52, qiRateMult: 22.5, bolts: 8, baseSuccess: 0.5, maxPlots: 6, maxGuardians: 3, unlockText: '太虚仙品图谱 · 五行大成' },
  { id: 7, name: '大乘', qiReqBase: 30000, hp: 7800, atk: 920, def: 380, spd: 64, qiRateMult: 36.0, bolts: 9, baseSuccess: 0.48, maxPlots: 6, maxGuardians: 3, unlockText: '九霄紫金大劫 · 问鼎天骄' },
  { id: 8, name: '真仙', qiReqBase: 62000, hp: 12800, atk: 1480, def: 600, spd: 78, qiRateMult: 58.0, bolts: 9, baseSuccess: 0.45, maxPlots: 6, maxGuardians: 3, unlockText: '登仙留名 · 逍遥天地' },
];

export const ACTIVE_SKILLS = [
  // 金
  { id: 'metal_slash', name: '青锋剑诀', element: 'metal', unlockRealm: 0, mult: 1.42, critBonus: 0.16, armorPierce: 0.2, desc: '凝剑气破空，附加高暴击与破甲' },
  { id: 'metal_pierce', name: '庚金破甲', element: 'metal', unlockRealm: 1, mult: 1.55, critBonus: 0.12, armorPierce: 0.45, desc: '无视敌方近半防御，专克铁桶' },
  { id: 'metal_myriad', name: '万剑归宗', element: 'metal', unlockRealm: 2, mult: 1.88, critBonus: 0.25, armorPierce: 0.3, desc: '百剑齐发，金系绝学爆发收割' },
  // 木
  { id: 'wood_heal', name: '活血术', element: 'wood', unlockRealm: 0, mult: 0.95, healPct: 0.18, desc: '经典青木回春诀，攻守兼备回复气血' },
  { id: 'wood_venom', name: '蚀骨藤毒', element: 'wood', unlockRealm: 1, mult: 1.2, dotDmg: 0.36, dotTurns: 3, desc: '灵藤缠身，持续3回合毒伤侵蚀' },
  { id: 'wood_eternal', name: '青木长生诀', element: 'wood', unlockRealm: 2, mult: 1.38, healPct: 0.24, desc: '引古木生机，重创敌手并大幅回春' },
  // 水
  { id: 'water_ward', name: '玄水御术', element: 'water', unlockRealm: 0, mult: 1.12, shieldPct: 0.22, desc: '凝玄水为幕，打击同时获得灵力护盾' },
  { id: 'water_frost', name: '冰心清灵', element: 'water', unlockRealm: 1, mult: 1.36, shieldPct: 0.16, weakenPct: 0.18, desc: '寒气封脉，削弱敌方下回合攻势' },
  { id: 'water_ocean', name: '沧溟镇海', element: 'water', unlockRealm: 2, mult: 1.65, shieldPct: 0.26, desc: '引沧海洪波，破敌并筑厚重水盾' },
  // 火
  { id: 'fire_palm', name: '赤焰掌', element: 'fire', unlockRealm: 0, mult: 1.48, dotDmg: 0.22, dotTurns: 2, desc: '炽热掌劲破敌，附带2回合灼烧' },
  { id: 'fire_burst', name: '爆炎诀', element: 'fire', unlockRealm: 1, mult: 1.68, critBonus: 0.15, desc: '压缩离火轰爆，迅猛抢血' },
  { id: 'fire_sky', name: '离火焚天', element: 'fire', unlockRealm: 2, mult: 1.92, dotDmg: 0.34, dotTurns: 3, desc: '天火倾泻，兼具爆发与烈焰灼烧' },
  // 土
  { id: 'earth_root', name: '培元术', element: 'earth', unlockRealm: 0, mult: 1.08, shieldPct: 0.24, healPct: 0.08, desc: '固本培元，凝土盾并微幅回血' },
  { id: 'earth_mountain', name: '厚土镇岳', element: 'earth', unlockRealm: 1, mult: 1.45, thornBonus: 0.2, desc: '山岳镇压，提升自身反震之力' },
  { id: 'earth_vajra', name: '金刚不坏', element: 'earth', unlockRealm: 2, mult: 1.56, shieldPct: 0.32, desc: '化身玄黄法相，极厚护盾硬撼强敌' },
];

export const PASSIVE_SKILLS = [
  { id: 'p_metal_edge', name: '剑心通明', element: 'metal', unlockRealm: 0, stats: { atkPct: 0.12, crit: 0.08 }, desc: '攻击 +12%，暴击 +8%' },
  { id: 'p_metal_break', name: '无坚不摧', element: 'metal', unlockRealm: 2, stats: { atkPct: 0.2, crit: 0.12 }, desc: '攻击 +20%，暴击 +12%' },
  { id: 'p_wood_vital', name: '春风化雨', element: 'wood', unlockRealm: 0, stats: { hpPct: 0.1, regen: 0.05 }, desc: '生命 +10%，每回合自愈 5% 气血' },
  { id: 'p_wood_spirit', name: '灵木生息', element: 'wood', unlockRealm: 2, stats: { hpPct: 0.18, regen: 0.08 }, desc: '生命 +18%，每回合自愈 8% 气血' },
  { id: 'p_water_mirror', name: '止水明镜', element: 'water', unlockRealm: 0, stats: { startShield: 0.16, dodge: 0.06 }, desc: '开局获 16% 护盾，闪避 +6%' },
  { id: 'p_water_tide', name: '潮汐周天', element: 'water', unlockRealm: 2, stats: { startShield: 0.26, defPct: 0.14 }, desc: '开局获 26% 护盾，防御 +14%' },
  { id: 'p_fire_soul', name: '焚心烈意', element: 'fire', unlockRealm: 0, stats: { atkPct: 0.15, elemDmg: 0.1 }, desc: '攻击 +15%，五行法伤 +10%' },
  { id: 'p_fire_sun', name: '大日真经', element: 'fire', unlockRealm: 2, stats: { atkPct: 0.22, lifesteal: 0.08 }, desc: '攻击 +22%，攻击吸血 +8%' },
  { id: 'p_earth_body', name: '玄黄炼体', element: 'earth', unlockRealm: 0, stats: { hpPct: 0.16, defPct: 0.12 }, desc: '生命 +16%，防御 +12%' },
  { id: 'p_earth_thorn', name: '山岳反震', element: 'earth', unlockRealm: 2, stats: { hpPct: 0.2, thorn: 0.18 }, desc: '生命 +20%，受击反伤 18%' },
];

export const GRADES = {
  common: { id: 'common', name: '凡品', color: '#5A635E', mult: 1.0, affixCount: 1 },
  spirit: { id: 'spirit', name: '灵品', color: '#3A6B5C', mult: 1.35, affixCount: 2 },
  xuan: { id: 'xuan', name: '玄品', color: '#694A9E', mult: 1.8, affixCount: 2 },
  immortal: { id: 'immortal', name: '仙品', color: '#C5943E', mult: 2.45, affixCount: 3 },
};

export const EQUIP_SLOTS = [
  { id: 'sword', name: '飞剑', visible: true, icon: '剑' },
  { id: 'robe', name: '道袍', visible: true, icon: '袍' },
  { id: 'crown', name: '发冠', visible: true, icon: '冠' },
  { id: 'boots', name: '灵靴', visible: true, icon: '靴' },
  { id: 'jade', name: '玉佩', visible: false, icon: '玉' },
  { id: 'seal', name: '法印', visible: false, icon: '印' },
];

// 6大常规装备图谱：其中飞剑、道袍、发冠、灵靴带完整 visual 纸娃娃参数，每把飞剑带独立 vfxType 普攻特效
export const EQUIPMENT_CATALOG = [
  // === 1. 飞剑 (7把，每把专属外观 + 专属普攻特效) ===
  {
    id: 'bamboo_sword', slot: 'sword', name: '青竹木剑', grade: 'common', tier: 0,
    cost: { stones: 25, ore: 2 }, stats: { atk: 12, crit: 0.03 },
    vfxType: 'bamboo', vfxName: '翠竹剑叶斩',
    visual: { blade: '#6C9B6E', edge: '#DDF0D8', guard: '#5D4B34', tassel: '#3A6B5C', aura: 'rgba(92,155,105,0.35)', shape: 'slim' },
  },
  {
    id: 'iron_sword', slot: 'sword', name: '玄铁重剑', grade: 'common', tier: 1,
    cost: { stones: 65, ore: 5 }, stats: { atk: 24, crit: 0.04, def: 6 },
    vfxType: 'ink_heavy', vfxName: '墨浪裂空劈',
    visual: { blade: '#353C3B', edge: '#9CA6A2', guard: '#7A674B', tassel: '#232927', aura: 'rgba(35,41,39,0.38)', shape: 'heavy' },
  },
  {
    id: 'frost_sword', slot: 'sword', name: '寒霜灵剑', grade: 'spirit', tier: 2,
    cost: { stones: 140, ore: 10 }, stats: { atk: 42, crit: 0.07, spd: 4 },
    vfxType: 'frost', vfxName: '霜华冰晶刺',
    visual: { blade: '#77B5D9', edge: '#EEF9FF', guard: '#3B6785', tassel: '#5C98BF', aura: 'rgba(104,178,220,0.45)', shape: 'crystal' },
  },
  {
    id: 'flame_sword', slot: 'sword', name: '赤焰飞剑', grade: 'spirit', tier: 3,
    cost: { stones: 240, ore: 16 }, stats: { atk: 68, crit: 0.1 },
    vfxType: 'flame', vfxName: '离火流焰斩',
    visual: { blade: '#D4563A', edge: '#FFE5B4', guard: '#8B2E1E', tassel: '#C9422B', aura: 'rgba(218,88,52,0.48)', shape: 'flame' },
  },
  {
    id: 'lotus_sword', slot: 'sword', name: '青莲灵剑', grade: 'xuan', tier: 4,
    cost: { stones: 420, ore: 26 }, stats: { atk: 108, crit: 0.12, hp: 140 },
    vfxType: 'lotus', vfxName: '青莲水墨剑气',
    visual: { blade: '#46A58F', edge: '#E6FFF6', guard: '#C5943E', tassel: '#46A58F', aura: 'rgba(70,165,143,0.48)', shape: 'lotus' },
  },
  {
    id: 'thunder_sword', slot: 'sword', name: '紫霄雷剑', grade: 'xuan', tier: 5,
    cost: { stones: 720, ore: 40 }, stats: { atk: 168, crit: 0.16, spd: 8 },
    vfxType: 'thunder', vfxName: '紫电惊雷贯',
    visual: { blade: '#7B5BC2', edge: '#F0E4FF', guard: '#C9A44B', tassel: '#6C47B5', aura: 'rgba(130,92,214,0.52)', shape: 'lightning' },
  },
  {
    id: 'taixu_sword', slot: 'sword', name: '太虚仙剑', grade: 'immortal', tier: 6,
    cost: { stones: 1350, ore: 65 }, stats: { atk: 270, crit: 0.2, spd: 12 },
    vfxType: 'taixu', vfxName: '金墨莲华剑芒',
    visual: { blade: '#E4BD62', edge: '#FFFDF2', guard: '#2B3330', tassel: '#B83B2A', aura: 'rgba(205,155,62,0.58)', shape: 'immortal' },
  },

  // === 2. 道袍 (6套，实时换装外观) ===
  {
    id: 'linen_robe', slot: 'robe', name: '青布道衣', grade: 'common', tier: 0,
    cost: { stones: 25, ore: 2 }, stats: { hp: 55, def: 6 },
    visual: { primary: '#CBD4CE', secondary: '#7D8E85', trim: '#46544D', sash: '#6E7A73', ribbon: false },
  },
  {
    id: 'bamboo_robe', slot: 'robe', name: '墨竹青衫', grade: 'common', tier: 1,
    cost: { stones: 70, ore: 5 }, stats: { hp: 115, def: 13 },
    visual: { primary: '#9FC1B0', secondary: '#3A6B5C', trim: '#23362F', sash: '#B83B2A', ribbon: false },
  },
  {
    id: 'crane_robe', slot: 'robe', name: '霜雪鹤氅', grade: 'spirit', tier: 2,
    cost: { stones: 155, ore: 11 }, stats: { hp: 220, def: 24, dodge: 0.03 },
    visual: { primary: '#E8EFF2', secondary: '#5585A6', trim: '#2F4D63', sash: '#4B7FA3', ribbon: true },
  },
  {
    id: 'ember_robe', slot: 'robe', name: '赤霞云纹袍', grade: 'spirit', tier: 3,
    cost: { stones: 280, ore: 18 }, stats: { hp: 370, def: 38, atk: 16 },
    visual: { primary: '#E6B7A5', secondary: '#B83B2A', trim: '#5B1F19', sash: '#D29B44', ribbon: true },
  },
  {
    id: 'astral_robe', slot: 'robe', name: '紫霄星斗衣', grade: 'xuan', tier: 4,
    cost: { stones: 520, ore: 30 }, stats: { hp: 640, def: 64, crit: 0.05 },
    visual: { primary: '#BFB3DC', secondary: '#5A4191', trim: '#2E234A', sash: '#D5AE56', ribbon: true },
  },
  {
    id: 'taixu_robe', slot: 'robe', name: '太虚金丝仙袍', grade: 'immortal', tier: 5,
    cost: { stones: 1100, ore: 55 }, stats: { hp: 1120, def: 110, atk: 35 },
    visual: { primary: '#F5E7C4', secondary: '#C5943E', trim: '#232927', sash: '#B83B2A', ribbon: true },
  },

  // === 3. 发冠 (6款，男修束发冠/金箍，女修步摇/玉簪/凤钗实时换装) ===
  {
    id: 'wood_pin', slot: 'crown', name: '青木道簪', grade: 'common', tier: 0,
    cost: { stones: 20, ore: 2 }, stats: { maxSpirit: 4, atk: 5 },
    visual: { style: 'pin', main: '#7A5C3D', gem: '#6F9E8D', glow: false },
  },
  {
    id: 'jade_crown', slot: 'crown', name: '碧玉束发冠', grade: 'common', tier: 1,
    cost: { stones: 60, ore: 4 }, stats: { maxSpirit: 8, atk: 11, def: 4 },
    visual: { style: 'jade', main: '#4C8B76', gem: '#E8FFF5', glow: false },
  },
  {
    id: 'ink_band', slot: 'crown', name: '玄墨流云箍', grade: 'spirit', tier: 2,
    cost: { stones: 135, ore: 9 }, stats: { maxSpirit: 12, atk: 22, crit: 0.04 },
    visual: { style: 'circlet', main: '#2F3836', gem: '#77B5D9', glow: false },
  },
  {
    id: 'coral_crown', slot: 'crown', name: '朱砂赤金冠', grade: 'spirit', tier: 3,
    cost: { stones: 250, ore: 16 }, stats: { maxSpirit: 16, atk: 38, hp: 90 },
    visual: { style: 'phoenix', main: '#C9963F', gem: '#C9422B', glow: true },
  },
  {
    id: 'thunder_crown', slot: 'crown', name: '紫霄雷纹冠', grade: 'xuan', tier: 4,
    cost: { stones: 480, ore: 28 }, stats: { maxSpirit: 22, atk: 65, crit: 0.07 },
    visual: { style: 'thunder', main: '#6E4CB5', gem: '#F1DC8B', glow: true },
  },
  {
    id: 'lotus_crown', slot: 'crown', name: '太虚金莲冠', grade: 'immortal', tier: 5,
    cost: { stones: 980, ore: 50 }, stats: { maxSpirit: 32, atk: 110, hp: 220 },
    visual: { style: 'lotus', main: '#DCAA48', gem: '#FFF5D0', glow: true },
  },

  // === 4. 灵靴 (6双，实时改变履饰配色与足下云气) ===
  {
    id: 'cloth_boots', slot: 'boots', name: '素履布靴', grade: 'common', tier: 0,
    cost: { stones: 20, ore: 2 }, stats: { spd: 3, dodge: 0.02 },
    visual: { main: '#4A524F', trim: '#C9C2B2', aura: null },
  },
  {
    id: 'bamboo_boots', slot: 'boots', name: '踏竹青靴', grade: 'common', tier: 1,
    cost: { stones: 55, ore: 4 }, stats: { spd: 6, dodge: 0.04, hp: 35 },
    visual: { main: '#386354', trim: '#BCE0CE', aura: 'rgba(84,152,124,0.35)' },
  },
  {
    id: 'frost_boots', slot: 'boots', name: '寒玉轻云靴', grade: 'spirit', tier: 2,
    cost: { stones: 130, ore: 9 }, stats: { spd: 10, dodge: 0.06, def: 10 },
    visual: { main: '#426F8E', trim: '#E2F3FC', aura: 'rgba(116,184,224,0.45)' },
  },
  {
    id: 'flame_boots', slot: 'boots', name: '踏火流云靴', grade: 'spirit', tier: 3,
    cost: { stones: 240, ore: 15 }, stats: { spd: 15, dodge: 0.08, atk: 18 },
    visual: { main: '#9E3726', trim: '#F6CE88', aura: 'rgba(218,92,58,0.45)' },
  },
  {
    id: 'thunder_boots', slot: 'boots', name: '逐电疾风靴', grade: 'xuan', tier: 4,
    cost: { stones: 460, ore: 26 }, stats: { spd: 22, dodge: 0.11, crit: 0.04 },
    visual: { main: '#573F8E', trim: '#E9DBFF', aura: 'rgba(136,96,220,0.5)' },
  },
  {
    id: 'lotus_boots', slot: 'boots', name: '步莲登仙履', grade: 'immortal', tier: 5,
    cost: { stones: 920, ore: 46 }, stats: { spd: 32, dodge: 0.15, hp: 180 },
    visual: { main: '#C4943B', trim: '#FFF8E2', aura: 'rgba(215,168,72,0.58)' },
  },

  // === 5. 玉佩 ===
  { id: 'green_jade', slot: 'jade', name: '青灵玉佩', grade: 'common', tier: 0, cost: { stones: 30, ore: 2 }, stats: { hp: 40, qiRate: 0.08 } },
  { id: 'heart_jade', slot: 'jade', name: '润心碧玉', grade: 'spirit', tier: 2, cost: { stones: 145, ore: 10 }, stats: { hp: 160, qiRate: 0.16, regen: 0.02 } },
  { id: 'ancient_jade', slot: 'jade', name: '聚灵古玉', grade: 'xuan', tier: 4, cost: { stones: 450, ore: 26 }, stats: { hp: 420, qiRate: 0.28, regen: 0.04 } },
  { id: 'taiji_jade', slot: 'jade', name: '太极仙玉', grade: 'immortal', tier: 5, cost: { stones: 980, ore: 48 }, stats: { hp: 850, qiRate: 0.45, regen: 0.06 } },

  // === 6. 法印 ===
  { id: 'wood_seal', slot: 'seal', name: '青木道印', grade: 'common', tier: 0, cost: { stones: 35, ore: 2 }, stats: { elemDmg: 0.06, tribulation: 0.04 } },
  { id: 'water_seal', slot: 'seal', name: '玄水法印', grade: 'spirit', tier: 2, cost: { stones: 155, ore: 10 }, stats: { elemDmg: 0.12, tribulation: 0.08, def: 14 } },
  { id: 'thunder_seal', slot: 'seal', name: '九霄雷印', grade: 'xuan', tier: 4, cost: { stones: 480, ore: 28 }, stats: { elemDmg: 0.2, tribulation: 0.12, atk: 42 } },
  { id: 'chaos_seal', slot: 'seal', name: '混元仙印', grade: 'immortal', tier: 5, cost: { stones: 1050, ore: 52 }, stats: { elemDmg: 0.32, tribulation: 0.18, atk: 90 } },
];

export const EQUIPMENT_BY_ID = Object.fromEntries(EQUIPMENT_CATALOG.map((e) => [e.id, e]));

export const AFFIX_POOL = [
  { key: 'elemDmg', label: '五行增伤', min: 0.04, max: 0.12, pct: true },
  { key: 'crit', label: '会心暴击', min: 0.02, max: 0.07, pct: true },
  { key: 'qiRate', label: '聚灵效率', min: 0.05, max: 0.15, pct: true },
  { key: 'tribulation', label: '渡劫抗性', min: 0.03, max: 0.08, pct: true },
  { key: 'lifesteal', label: '剑意吸灵', min: 0.03, max: 0.07, pct: true },
  { key: 'dodge', label: '身法闪避', min: 0.02, max: 0.06, pct: true },
];

export const HERBS = [
  { id: 'dew_grass', name: '凝露草', growSec: 25, seedCost: 8, yieldQty: 2, color: '#5A9B76', desc: '清露所凝，炼制聚气丹与小还丹主材' },
  { id: 'nine_leaf', name: '九叶灵芝', growSec: 48, seedCost: 18, yieldQty: 2, color: '#B07B42', desc: '百年灵芝，炼制还神丹与破境丹必备' },
  { id: 'dragon_bloom', name: '龙血灵花', growSec: 80, seedCost: 38, yieldQty: 2, color: '#B84234', desc: '阳炎灵萃，高阶破境丹核心灵药' },
  { id: 'dao_tea', name: '悟道古茶', growSec: 120, seedCost: 70, yieldQty: 2, color: '#4E7D8B', desc: '一叶明道，可炼洗髓丹与高阶灵丹' },
];
export const HERBS_BY_ID = Object.fromEntries(HERBS.map((h) => [h.id, h]));

export const PILL_RECIPES = [
  {
    id: 'qi_pill', name: '聚气丹', desc: '服之灵气翻涌，立增修为',
    cost: { stones: 16, herbs: { dew_grass: 2 } },
    effect: { type: 'qi', base: 85 },
  },
  {
    id: 'spirit_pill', name: '还神丹', desc: '温养识海，立复 22 点神识',
    cost: { stones: 20, herbs: { dew_grass: 1, nine_leaf: 1 } },
    effect: { type: 'spirit', amount: 22 },
  },
  {
    id: 'break_pill', name: '破境丹', desc: '渡劫护心，下次渡劫成功率 +20%（最多叠2枚）',
    cost: { stones: 45, herbs: { nine_leaf: 2, dragon_bloom: 1 } },
    effect: { type: 'tribulation', bonus: 0.2 },
  },
  {
    id: 'wash_pill', name: '洗髓丹', desc: '重塑五行灵根，并获少量顿悟修为',
    cost: { stones: 65, herbs: { nine_leaf: 1, dao_tea: 1 } },
    effect: { type: 'wash' },
  },
];
export const PILLS_BY_ID = Object.fromEntries(PILL_RECIPES.map((p) => [p.id, p]));

// 初版 6 张水墨秘境（后续按境界细分扩充）
export const EXPLORE_ZONES = [
  {
    id: 'qingyun_outer', name: '青云外山', minRealm: 0, spiritCost: 4, theme: 'bamboo',
    desc: '翠竹轻烟，常有灵狐与山妖出没',
    monsters: [
      { name: '青鳞山妖', element: 'wood', realmIdx: 0, subRealm: 1, sword: 'bamboo_sword', robe: 'linen_robe', crown: 'wood_pin', boots: 'cloth_boots' },
      { name: '赤尾灵狐', element: 'fire', realmIdx: 0, subRealm: 2, sword: 'bamboo_sword', robe: 'bamboo_robe', crown: 'wood_pin', boots: 'cloth_boots' },
    ],
    rewards: { stones: [18, 34], ore: [1, 3], qi: [26, 46], herbs: ['dew_grass'], blueprints: ['bamboo_sword', 'linen_robe', 'wood_pin', 'cloth_boots', 'iron_sword', 'bamboo_robe', 'jade_crown', 'bamboo_boots'] },
  },
  {
    id: 'youhuang_valley', name: '幽篁药谷', minRealm: 1, spiritCost: 5, theme: 'valley',
    desc: '云深药香，隐现上古灵植与守谷毒蛟',
    monsters: [
      { name: '碧磷毒蛟', element: 'wood', realmIdx: 1, subRealm: 1, sword: 'iron_sword', robe: 'bamboo_robe', crown: 'jade_crown', boots: 'bamboo_boots' },
      { name: '石甲傀儡', element: 'earth', realmIdx: 1, subRealm: 3, sword: 'iron_sword', robe: 'bamboo_robe', crown: 'ink_band', boots: 'bamboo_boots' },
    ],
    rewards: { stones: [42, 74], ore: [3, 6], qi: [68, 115], herbs: ['dew_grass', 'nine_leaf'], blueprints: ['frost_sword', 'crane_robe', 'ink_band', 'frost_boots', 'heart_jade', 'water_seal'] },
  },
  {
    id: 'frost_cavern', name: '寒潭古洞', minRealm: 2, spiritCost: 6, theme: 'frost',
    desc: '玄冰镜水，藏有霜华灵脉与冰魄妖将',
    monsters: [
      { name: '玄冰妖将', element: 'water', realmIdx: 2, subRealm: 1, sword: 'frost_sword', robe: 'crane_robe', crown: 'ink_band', boots: 'frost_boots' },
      { name: '幽冥剑魂', element: 'metal', realmIdx: 2, subRealm: 3, sword: 'frost_sword', robe: 'crane_robe', crown: 'coral_crown', boots: 'frost_boots' },
    ],
    rewards: { stones: [95, 160], ore: [6, 11], qi: [165, 270], herbs: ['nine_leaf', 'dragon_bloom'], blueprints: ['flame_sword', 'ember_robe', 'coral_crown', 'flame_boots', 'lotus_sword'] },
  },
  {
    id: 'crimson_volcano', name: '赤炎火山', minRealm: 3, spiritCost: 7, theme: 'flame',
    desc: '熔岩赤霞，火鸦栖息于万年火晶矿脉',
    monsters: [
      { name: '三足火鸦', element: 'fire', realmIdx: 3, subRealm: 1, sword: 'flame_sword', robe: 'ember_robe', crown: 'coral_crown', boots: 'flame_boots' },
      { name: '熔岩魔尊', element: 'earth', realmIdx: 3, subRealm: 3, sword: 'flame_sword', robe: 'ember_robe', crown: 'thunder_crown', boots: 'flame_boots' },
    ],
    rewards: { stones: [195, 320], ore: [11, 19], qi: [380, 610], herbs: ['dragon_bloom', 'dao_tea'], blueprints: ['lotus_sword', 'astral_robe', 'thunder_crown', 'thunder_boots', 'ancient_jade', 'thunder_seal'] },
  },
  {
    id: 'sword_tomb', name: '沧溟剑冢', minRealm: 4, spiritCost: 8, theme: 'sword',
    desc: '万剑插崖，残存上古剑修无上剑意',
    monsters: [
      { name: '残剑守墓人', element: 'metal', realmIdx: 4, subRealm: 2, sword: 'thunder_sword', robe: 'astral_robe', crown: 'thunder_crown', boots: 'thunder_boots' },
      { name: '紫霄雷灵', element: 'metal', realmIdx: 5, subRealm: 0, sword: 'thunder_sword', robe: 'astral_robe', crown: 'lotus_crown', boots: 'thunder_boots' },
    ],
    rewards: { stones: [390, 640], ore: [18, 30], qi: [860, 1380], herbs: ['dragon_bloom', 'dao_tea'], blueprints: ['thunder_sword', 'taixu_sword', 'taixu_robe', 'lotus_crown', 'lotus_boots'] },
  },
  {
    id: 'penglai_ruins', name: '蓬莱废墟', minRealm: 5, spiritCost: 9, theme: 'immortal',
    desc: '海外仙山遗迹，蕴藏登仙秘宝与太虚仙图',
    monsters: [
      { name: '蓬莱古仙影', element: 'water', realmIdx: 5, subRealm: 3, sword: 'taixu_sword', robe: 'taixu_robe', crown: 'lotus_crown', boots: 'lotus_boots' },
      { name: '太虚镇界兽', element: 'earth', realmIdx: 6, subRealm: 2, sword: 'taixu_sword', robe: 'taixu_robe', crown: 'lotus_crown', boots: 'lotus_boots' },
    ],
    rewards: { stones: [760, 1280], ore: [28, 46], qi: [1950, 3100], herbs: ['dao_tea'], blueprints: ['taixu_sword', 'taixu_robe', 'lotus_crown', 'lotus_boots', 'taiji_jade', 'chaos_seal'] },
  },
];

export const ADVENTURES = [
  {
    id: 'ancient_cave',
    title: '古修坐化洞府',
    desc: '你在崖壁藤蔓后寻得一处灵气残留的古修石室，案上摆着玉简与灵石匣，但阵纹尚未散尽。',
    choices: [
      { label: '以礼三拜，取走玉简', outcome: { type: 'qi', mult: 1.5, stones: 0.7, text: '古修残魂颔首消散，一道清气灌顶，修为大进！' } },
      { label: '强行破阵，搜刮石匣', outcome: { type: 'treasure', stones: 1.8, ore: 2, text: '剑破残阵，收获满满一匣灵石与精炼灵矿！' } },
    ],
  },
  {
    id: 'spirit_spring',
    title: '山涧寒玉灵泉',
    desc: '一泓清泉自青石缝中涌出，水面浮着淡青雾气，嗅之神清气爽。',
    choices: [
      { label: '盘坐饮泉吐纳', outcome: { type: 'spirit', spirit: 10, qi: 1.0, text: '泉水入喉化作精纯灵气，识海清明，神识大复！' } },
      { label: '以玉瓶收集灵水浇灌药园', outcome: { type: 'herb', qty: 3, text: '收获数株滋养极佳的灵草，收入乾坤袋中。' } },
    ],
  },
  {
    id: 'wandering_alchemist',
    title: '云游散修丹师',
    desc: '林间遇一背负葫芦的老道，笑眯眯问你可愿以些许灵石换他一炉新丹。',
    choices: [
      { label: '赠予 20 灵石结个善缘', outcome: { type: 'pill', costStones: 20, pillId: 'break_pill', text: '老道大笑：“道友爽快！”递给你一枚温热的破境丹。' } },
      { label: '拱手请教丹道心得', outcome: { type: 'qi', mult: 1.1, stones: 0.4, text: '老道随口点拨火候要诀，你心有所悟，灵气微涨。' } },
    ],
  },
  {
    id: 'sword_stele',
    title: '残破剑碑悟道',
    desc: '荒草中矗立半截石碑，其上一道剑痕历经千年仍隐隐蜂鸣。',
    choices: [
      { label: '凝神参悟剑痕', outcome: { type: 'qi', mult: 1.65, stones: 0.3, text: '剑意入目，你仿佛看见古仙一剑斩落星河，修为猛涨！' } },
      { label: '拓印碑底炼器残纹', outcome: { type: 'blueprint', text: '你细心拓下碑底铭文，竟得一张珍稀炼器图谱！' } },
    ],
  },
];

// 18 位 AI 江湖道友（数据结构与未来联机真人玩家 DTO 保持一致）
export const AI_DAOISTS = [
  { id: 'npc_01', name: '林清风', title: '青云外门弟子', gender: 'male', element: 'metal', sect: '青云剑宗', personality: '爽朗剑痴', realmIdx: 0, subRealm: 1, appearance: { sword: 'bamboo_sword', robe: 'linen_robe', crown: 'wood_pin', boots: 'cloth_boots' }, quote: '剑出无悔，道友可敢接我一记青锋？' },
  { id: 'npc_02', name: '苏晚晴', title: '药谷采药女修', gender: 'female', element: 'wood', sect: '丹霞谷', personality: '温婉丹师', realmIdx: 0, subRealm: 2, appearance: { sword: 'bamboo_sword', robe: 'bamboo_robe', crown: 'wood_pin', boots: 'bamboo_boots' }, quote: '晨露未晞，这株凝露草正合入丹。' },
  { id: 'npc_03', name: '沈墨言', title: '云游散修', gender: 'male', element: 'water', sect: '散修盟', personality: '清冷寡言', realmIdx: 0, subRealm: 3, appearance: { sword: 'iron_sword', robe: 'crane_robe', crown: 'jade_crown', boots: 'cloth_boots' }, quote: '水善利万物而不争，道友请了。' },
  { id: 'npc_04', name: '叶红绫', title: '赤焰堂师妹', gender: 'female', element: 'fire', sect: '离火教', personality: '骄傲直率', realmIdx: 1, subRealm: 0, appearance: { sword: 'flame_sword', robe: 'ember_robe', crown: 'coral_crown', boots: 'flame_boots' }, quote: '输了可别哭着求饶，当我的护法去吧！' },
  { id: 'npc_05', name: '石镇岳', title: '厚土院铁塔', gender: 'male', element: 'earth', sect: '太玄道宫', personality: '憨厚护短', realmIdx: 1, subRealm: 1, appearance: { sword: 'iron_sword', robe: 'bamboo_robe', crown: 'ink_band', boots: 'bamboo_boots' }, quote: '任你剑法天花乱坠，先破我培元护体再说。' },
  { id: 'npc_06', name: '白凝霜', title: '寒潭冰心仙子', gender: 'female', element: 'water', sect: '太玄道宫', personality: '外冷内热', realmIdx: 1, subRealm: 2, appearance: { sword: 'frost_sword', robe: 'crane_robe', crown: 'jade_crown', boots: 'frost_boots' }, quote: '若能破我寒霜剑意，与你共修一程也无妨。' },
  { id: 'npc_07', name: '陆长歌', title: '竹林醉剑客', gender: 'male', element: 'metal', sect: '青云剑宗', personality: '潇洒不羁', realmIdx: 1, subRealm: 3, appearance: { sword: 'frost_sword', robe: 'bamboo_robe', crown: 'ink_band', boots: 'bamboo_boots' }, quote: '一壶浊酒三尺剑，人生何处不相逢？' },
  { id: 'npc_08', name: '柳青璃', title: '青木阁传人', gender: 'female', element: 'wood', sect: '丹霞谷', personality: '古灵精怪', realmIdx: 2, subRealm: 0, appearance: { sword: 'lotus_sword', robe: 'bamboo_robe', crown: 'jade_crown', boots: 'bamboo_boots' }, quote: '嘻嘻，你的药园看着灵气不错嘛~' },
  { id: 'npc_09', name: '萧炎阳', title: '离火真传', gender: 'male', element: 'fire', sect: '离火教', personality: '热血好战', realmIdx: 2, subRealm: 1, appearance: { sword: 'flame_sword', robe: 'ember_robe', crown: 'coral_crown', boots: 'flame_boots' }, quote: '来战！只有烈火才能淬出真金丹！' },
  { id: 'npc_10', name: '顾云舒', title: '琴剑女君', gender: 'female', element: 'metal', sect: '青云剑宗', personality: '清雅端方', realmIdx: 2, subRealm: 2, appearance: { sword: 'lotus_sword', robe: 'crane_robe', crown: 'coral_crown', boots: 'frost_boots' }, quote: '抚琴悟道，御剑斩尘，道友心境颇佳。' },
  { id: 'npc_11', name: '玄冥子', title: '魔宗暗影护法', gender: 'male', element: 'earth', sect: '幽冥宗', personality: '桀骜阴郁', realmIdx: 2, subRealm: 3, appearance: { sword: 'iron_sword', robe: 'astral_robe', crown: 'ink_band', boots: 'thunder_boots' }, quote: '正魔何干？拳头硬者，方配收人作护法！' },
  { id: 'npc_12', name: '秦紫鸢', title: '紫霄峰大师姐', gender: 'female', element: 'metal', sect: '太玄道宫', personality: '雷厉风行', realmIdx: 3, subRealm: 0, appearance: { sword: 'thunder_sword', robe: 'astral_robe', crown: 'thunder_crown', boots: 'thunder_boots' }, quote: '紫霄雷剑之下，无人能撑过十合。' },
  { id: 'npc_13', name: '姜子虚', title: '丹霞首席长老', gender: 'male', element: 'wood', sect: '丹霞谷', personality: '儒雅随和', realmIdx: 3, subRealm: 2, appearance: { sword: 'lotus_sword', robe: 'bamboo_robe', crown: 'jade_crown', boots: 'lotus_boots' }, quote: '修仙贵在养气，切莫贪功冒进。' },
  { id: 'npc_14', name: '洛清秋', title: '沧溟水仙', gender: 'female', element: 'water', sect: '沧溟岛', personality: '空灵诗意', realmIdx: 3, subRealm: 3, appearance: { sword: 'frost_sword', robe: 'crane_robe', crown: 'lotus_crown', boots: 'frost_boots' }, quote: '海月生沧溟，愿与道友共观潮起潮落。' },
  { id: 'npc_15', name: '燕南天', title: '无双剑尊', gender: 'male', element: 'metal', sect: '青云剑宗', personality: '豪迈霸气', realmIdx: 4, subRealm: 1, appearance: { sword: 'thunder_sword', robe: 'astral_robe', crown: 'thunder_crown', boots: 'thunder_boots' }, quote: '万年剑冢唯我独尊，你可愿试锋？' },
  { id: 'npc_16', name: '凤九歌', title: '赤凰圣女', gender: 'female', element: 'fire', sect: '离火教', personality: '明艳洒脱', realmIdx: 4, subRealm: 2, appearance: { sword: 'flame_sword', robe: 'ember_robe', crown: 'lotus_crown', boots: 'flame_boots' }, quote: '涅槃之火非寻常人可近，你倒是有几分胆气。' },
  { id: 'npc_17', name: '太虚散人', title: '蓬莱隐世大能', gender: 'male', element: 'earth', sect: '蓬莱仙岛', personality: '高深莫测', realmIdx: 5, subRealm: 1, appearance: { sword: 'taixu_sword', robe: 'taixu_robe', crown: 'lotus_crown', boots: 'lotus_boots' }, quote: '红尘一梦三千年，且看后生能否破虚。' },
  { id: 'npc_18', name: '云裳仙子', title: '九天玄女传人', gender: 'female', element: 'water', sect: '蓬莱仙岛', personality: '飘逸超然', realmIdx: 5, subRealm: 3, appearance: { sword: 'taixu_sword', robe: 'taixu_robe', crown: 'lotus_crown', boots: 'lotus_boots' }, quote: '若你能渡过九霄天劫，仙界再叙道缘。' },
];

export const RANDOM_NAMES = {
  male: ['林清渊', '顾长风', '苏墨白', '陆云帆', '萧玄真', '沈青崖', '叶无尘', '秦子衿'],
  female: ['云舒影', '苏青璃', '白晚舟', '林清秋', '洛凝霜', '柳若烟', '秦紫苏', '叶知微'],
};
