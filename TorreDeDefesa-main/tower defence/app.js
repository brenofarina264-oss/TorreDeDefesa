'use strict';

const SAVE_KEY = 'td_save_v4';
const SUMMON_COST = 100;
const DECK_SIZE = 6;
const WHEEL_REFRESH_MS = 10 * 60 * 1000;
const PHASES_PER_WORLD = 6;
const WAVES_PER_PHASE = 15;
const EXTRACTION_WAVES = 50;
const EXTRACTION_START_HP_MAX = 8;
const EXTRACTION_GROWTH_MAX = 20;
const EVO_MAX_LEVEL = 100;
const BALANCE_VERSION = 1;

const RARITY_DPS = {
  comum: 25, raro: 41, epico: 66, lendario: 105,
  mitico: 157, mestre: 226, lenda: 325, secreto: 455, divino: 640,
  rei: 238, celestial: 690
};

const LEGACY_XP_START = {
  comum: 100, raro: 200, epico: 800, lendario: 2000,
  mitico: 5000, mestre: 9000, lenda: 14000, secreto: 20000, divino: 30000,
  rei: 5000, celestial: 30000
};

const RARITY_XP_START = {
  comum: 112, raro: 172, epico: 240, lendario: 325,
  mitico: 420, mestre: 535, lenda: 665, secreto: 810, divino: 980,
  rei: 520, celestial: 1050
};

const RARITY_AVG_DPS = (() => {
  const avg = {};
  for (const r of Object.keys(RARITIES)) {
    const attackers = TOWER_CATALOG.filter((t) => t.rarity === r && t.damage > 0);
    const sum = attackers.reduce((a, t) => a + t.damage * t.rate, 0);
    avg[r] = attackers.length ? sum / attackers.length : 1;
  }
  return avg;
})();

/* Recompensas de Raid (Terra x Universo) */
const RAID_WORLDS = {
  terra: {
    id: 'terra', name: 'Terra', color: '#4ade80',
    hpMult: 1, gems: 100, coins: 95, gold: 180, repeatReward: 0.27,
    drop: 'rei01', dropChance: 1,
    desc: 'O Colosso invoca lacaios. Vencer garante Rei Soberano. A primeira vitória rende mais recursos.'
  },
  universo: {
    id: 'universo', name: 'Universo', color: '#a78bfa',
    hpMult: 3.4, gems: 210, coins: 220, gold: 420, repeatReward: 0.42,
    drop: 'cel01', dropChance: 0.14,
    desc: 'O chefe invoca planetas e inimigos blindados. A vitória tem 14% de chance de conceder Aurora Celestial.'
  }
};

/* Reliquias: 2 slots por torre, compradas com ouro persistente */
const RELIC_COST = {
  comum: 60, raro: 135, epico: 290, lendario: 560,
  mitico: 1000, mestre: 1700, lenda: 2800, secreto: 4250, divino: 6200
};

const RELIC_SELL_GEMS = {
  comum: 3, raro: 7, epico: 14, lendario: 25,
  mitico: 42, mestre: 63, lenda: 94, secreto: 135, divino: 180
};

const RELIC_EFFECT_LABEL = { damage: 'dano', rate: 'cadencia', range: 'alcance' };

/* Catalogo: 20 comuns, 2 divinas e 10 de cada outra raridade (92 no total) */
const RELIC_RARITY_COUNTS = {
  comum: 20, raro: 10, epico: 10, lendario: 10, mitico: 10,
  mestre: 10, lenda: 10, secreto: 10, divino: 2
};

const LEGACY_RELIC_POWER = {
  comum: 0.05, raro: 0.08, epico: 0.12, lendario: 0.18,
  mitico: 0.26, mestre: 0.36, lenda: 0.50, secreto: 0.68, divino: 1.0
};

const RELIC_POWER = {
  comum: 0.05, raro: 0.075, epico: 0.10, lendario: 0.13,
  mitico: 0.16, mestre: 0.19, lenda: 0.22, secreto: 0.25, divino: 0.29
};
const RELIC_STOCK_CHANCES = [33, 28, 17, 11, 6, 3, 1.3, 0.55, 0.15];

/* Cada padrao tem pelo menos um buff e um debuff */
const RELIC_PATTERNS = [
  [{ stat: 'damage', dir: 1 }, { stat: 'rate', dir: -1 }],
  [{ stat: 'rate', dir: 1 }, { stat: 'damage', dir: -1 }],
  [{ stat: 'range', dir: 1 }, { stat: 'rate', dir: -1 }],
  [{ stat: 'damage', dir: 1 }, { stat: 'range', dir: -1 }],
  [{ stat: 'rate', dir: 1 }, { stat: 'range', dir: -1 }],
  [{ stat: 'damage', dir: 1 }, { stat: 'rate', dir: 1 }, { stat: 'range', dir: -1 }],
  [{ stat: 'range', dir: 1 }, { stat: 'rate', dir: 1 }, { stat: 'damage', dir: -1 }],
  [{ stat: 'damage', dir: 1 }, { stat: 'range', dir: 1 }, { stat: 'rate', dir: -1 }],
  [{ stat: 'damage', dir: 1 }, { stat: 'rate', dir: -1 }, { stat: 'range', dir: -1 }],
  [{ stat: 'rate', dir: 1 }, { stat: 'damage', dir: -1 }, { stat: 'range', dir: -1 }]
];

const RELIC_PREFIX = ['Pedra', 'Cristal', 'Amuleto', 'Selo', 'Coroa', 'Núcleo', 'Talismã', 'Fragmento', 'Anel', 'Cetro', 'Orbe', 'Brasão', 'Lágrima', 'Chama', 'Elo', 'Gema', 'Runa', 'Relicário', 'Adorno', 'Estrela', 'Sol', 'Lua', 'Véu', 'Ídolo', 'Tótem'];
const RELIC_SUFFIX = ['do Vazio', 'do Fogo', 'do Gelo', 'da Tempestade', 'do Rei', 'do Titã', 'das Estrelas', 'do Abismo', 'da Aurora', 'do Dragão', 'da Fênix', 'do Caos', 'da Ordem', 'do Sangue', 'da Sombra', 'da Luz', 'do Trovão', 'da Terra', 'do Mar', 'do Vento'];

const RELIC_CATALOG = (() => {
  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const catalog = [];
  const usedNames = new Set();
  RARITY_ORDER.forEach((rarity, orderIdx) => {
    const count = RELIC_RARITY_COUNTS[rarity] || 0;
    const power = RELIC_POWER[rarity] || 0.05;
    for (let i = 0; i < count; i++) {
      const rng = makeRng((orderIdx + 1) * 100003 + i * 7919 + 17);
      let name = RELIC_PREFIX[Math.floor(rng() * RELIC_PREFIX.length)] + ' ' +
        RELIC_SUFFIX[Math.floor(rng() * RELIC_SUFFIX.length)];
      if (usedNames.has(name)) name += ' ' + (i + 1);
      usedNames.add(name);
      const pattern = RELIC_PATTERNS[Math.floor(rng() * RELIC_PATTERNS.length)];
      const mods = pattern.map((p) => {
        const variance = p.dir > 0 ? (0.9 + rng() * 0.5) : (0.45 + rng() * 0.35);
        const val = Math.round(power * variance * p.dir * 1000) / 1000;
        return { stat: p.stat, value: val };
      });
      catalog.push({ id: rarity + '_' + i, name, rarity, mods });
    }
  });
  return catalog;
})();

/* Loja rotativa: min 4, max 16, +4 a cada 10 minutos */
const SHOP_REFRESH_MS = 10 * 60 * 1000;
const SHOP_MIN = 4;
const SHOP_MAX = 16;
const SHOP_BATCH = 4;
const COINS_PER_GOLD = 10;

const WORLDS = [
  { name: 'Mundo 1 - Gelo', short: 'Gelo', accent: '#7dd3fc', bg: '#081426', road1: '#243c52', road2: '#33566f', boss: 'Pe Grande', bossColor: '#bae6fd', hpMult: 1 },
  { name: 'Mundo 2 - Vulcao', short: 'Vulcao', accent: '#fb923c', bg: '#1a0d0a', road1: '#4a241a', road2: '#6b3424', boss: 'Dragao do Vulcao', bossColor: '#ef4444', hpMult: 1.58 },
  { name: 'Mundo 3 - Floresta', short: 'Floresta', accent: '#4ade80', bg: '#07140c', road1: '#1f3f26', road2: '#2f5a33', boss: 'Ent Anciao', bossColor: '#22c55e', hpMult: 2.45 },
  { name: 'Mundo 4 - Deserto', short: 'Deserto', accent: '#facc15', bg: '#161207', road1: '#4a3d1a', road2: '#6b5924', boss: 'Escorpiao Rei', bossColor: '#f59e0b', hpMult: 3.75 },
  { name: 'Mundo 5 - Cosmos', short: 'Cosmos', accent: '#a78bfa', bg: '#0d0a1a', road1: '#2f2450', road2: '#3f3270', boss: 'Devorador de Mundos', bossColor: '#c026d3', hpMult: 5.70 }
];

const DIFFICULTIES = [
  { id: 'normal', name: 'Normal', reward: 1, evo: 1, hp: 1, speed: 1, lives: 20, color: '#4ade80', desc: 'Recompensas padrão' },
  { id: 'dificil', name: 'Difícil', reward: 1.35, evo: 1.12, hp: 1.3, speed: 1.04, lives: 18, color: '#facc15', desc: '1,35× recompensas · 18 vidas' },
  { id: 'extremo', name: 'Extremo', reward: 1.75, evo: 1.28, hp: 1.68, speed: 1.09, lives: 15, color: '#f97316', desc: '1,75× recompensas · 15 vidas' },
  { id: 'hardcore', name: 'Hardcore', reward: 0, evo: 1.65, hp: 2.15, speed: 1.15, lives: 12, color: '#ef4444', desc: '1,65× XP · 12 vidas · sem moedas, ouro ou gemas permanentes' }
];
const DIFFICULTIES_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));
const DIFF_RANK = { normal: 1, dificil: 2, extremo: 3, hardcore: 4 };

const MODES = [
  { id: 'endless', name: 'Infinito', color: '#38bdf8', extra: 'Recompensas por ondas', desc: 'Sobreviva a ondas sem fim, com um chefe a cada 10 ondas. Quanto mais longe, maior a recompensa.' },
  { id: 'raid', name: 'Raid', color: '#c026d3', extra: 'Terra x Universo', desc: 'Enfrente um chefe colossal que invoca lacaios. Escolha Terra (Rei Soberano garantido) ou Universo (14% de chance de Aurora Celestial).' },
  { id: 'extraction', name: 'Extração da Grécia', color: '#fbbf24', extra: '50 ondas · Gemas em massa', desc: 'Modo de alto risco e alta recompensa. Escolha a vida inicial dos inimigos e a escala de força por onda: quanto maior o desafio e a dificuldade, mais gemas, moedas e ouro você recebe ao concluir as 50 ondas.' },
  { id: 'training', name: 'Treinamento', color: '#4ade80', extra: 'Ouro infinito · XP nas ondas', desc: 'Teste torres nos alvos fixos ou enfrente ondas para ganhar XP. Os alvos fixos servem para praticar.' }
];
const MODES_BY_ID = Object.fromEntries(MODES.map((m) => [m.id, m]));

const DEFAULT_SAVE = {
  balanceVersion: BALANCE_VERSION,
  gems: 500,
  coins: 0,
  gold: 150,
  owned: ['c01'],
  deck: ['c01'],
  summons: 0,
  wheel: null,
  evolution: {},
  raidCleared: { terra: false, universo: false },
  relics: [],
  relicSlots: {},
  nextRelicId: 1,
  shop: null,
  wheelChances: null,
  progress: { unlocked: { '0-0': true }, best: {}, firstClears: {} }
};

/* ---------------------------- Auxiliares ------------------------------- */

function clampDeck(deck, owned) {
  const seen = new Set();
  const out = [];
  for (const id of deck) {
    if (!TOWER_BY_ID[id]) continue;
    if (!owned.includes(id)) continue;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= DECK_SIZE) break;
  }
  return out;
}

function hexToRgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
}

function xpForLevel(rarity, level) {
  const start = RARITY_XP_START[rarity] || 100;
  const steps = level - 1;
  return Math.round(start * (1 + steps * 0.065 + steps ** 2 * 0.0012));
}

function levelFromXp(xp, rarity) {
  let lvl = 1;
  let rem = Math.max(0, xp || 0);
  while (lvl < EVO_MAX_LEVEL) {
    const need = xpForLevel(rarity, lvl);
    if (rem < need) break;
    rem -= need;
    lvl++;
  }
  return lvl;
}

function damageMultiplierForLevel(level) {
  const lv = Math.max(1, Math.min(EVO_MAX_LEVEL, level));
  // Preserve the starting damage and hit the two milestones exactly.
  return 2 ** (lv <= 50 ? (lv - 1) / 49 : lv / 50);
}

function towerRarity(id) {
  const t = TOWER_BY_ID[id];
  return t ? t.rarity : 'comum';
}

function xpForDamage(id, damage, difficultyMult) {
  const dps = RARITY_DPS[towerRarity(id)];
  return damage * 0.018 * difficultyMult / (dps / RARITY_DPS.comum) ** 0.20;
}

function migrateEvolution(evolution) {
  const upgraded = {};
  for (const [id, xp] of Object.entries(evolution)) {
    if (!TOWER_BY_ID[id] || !Number.isFinite(xp) || xp < 0) continue;
    const rarity = towerRarity(id);
    let remaining = xp;
    let converted = 0;
    for (let level = 1; level < EVO_MAX_LEVEL; level++) {
      const oldCost = Math.round(LEGACY_XP_START[rarity] * (1 + (level - 1) * 0.12));
      const newCost = xpForLevel(rarity, level);
      if (remaining < oldCost) {
        converted += newCost * (remaining / oldCost);
        break;
      }
      remaining -= oldCost;
      converted += newCost;
    }
    upgraded[id] = converted;
  }
  return upgraded;
}

function startingGoldFor(config) {
  if (config.mode === 'training') return 999999;
  if (config.mode === 'raid') return config.raidWorld === 'universo' ? 1100 : 550;
  if (config.mode === 'extraction') return 390;
  if (config.mode === 'endless') return 235;
  const world = Math.max(0, Math.min(WORLDS.length - 1, Math.floor(Number(config.world) || 0)));
  return [205, 300, 425, 550, 720][world] + (config.phase || 0) * (8 + world * 3);
}

function diffName(id) {
  return (DIFFICULTIES_BY_ID[id] || DIFFICULTIES_BY_ID.normal).name;
}

function normalizeRelic(raw, legacy = false) {
  if (!raw || !RARITIES[raw.rarity] || typeof raw.id !== 'number') return null;
  let mods = [];
  if (Array.isArray(raw.mods)) {
    mods = raw.mods
      .filter((m) => m && RELIC_EFFECT_LABEL[m.stat] && Number.isFinite(m.value))
      .map((m) => ({ stat: m.stat, value: m.value }));
  } else if (raw.effect && Number.isFinite(raw.value)) {
    mods = [{ stat: raw.effect, value: raw.value }];
  }
  if (!mods.length) return null;
  if (legacy && LEGACY_RELIC_POWER[raw.rarity]) {
    const scale = RELIC_POWER[raw.rarity] / LEGACY_RELIC_POWER[raw.rarity];
    mods = mods.map((mod) => ({ stat: mod.stat, value: Math.round(mod.value * scale * 1000) / 1000 }));
  }
  const name = (typeof raw.name === 'string' && raw.name) ? raw.name : (RARITIES[raw.rarity].name + ' Relíquia');
  let defId = raw.defId || null;
  if (!defId && typeof RELIC_CATALOG !== 'undefined') {
    const match = RELIC_CATALOG.find((r) => r.name === name && r.rarity === raw.rarity)
      || RELIC_CATALOG.find((r) => r.name === name);
    if (match) defId = match.id;
  }
  return {
    id: raw.id,
    defId,
    rarity: raw.rarity,
    name,
    mods,
    sell: RELIC_SELL_GEMS[raw.rarity] || 3
  };
}

function normalizeShopRelic(raw, legacy = false) {
  const relic = normalizeRelic(raw, legacy);
  if (!relic) return null;
  relic.price = RELIC_COST[relic.rarity] || 0;
  return relic;
}

const App = {
  state: null,
  pendingStart: null
};

App.getWheelChances = function () {
  const out = {};
  const wc = this.state && this.state.wheelChances;
  for (const id of RARITY_ORDER) {
    const base = RARITIES[id].chance;
    const v = wc && Number.isFinite(parseFloat(wc[id])) ? parseFloat(wc[id]) : base;
    out[id] = Math.max(0, v);
  }
  return out;
};

/* ---------------------------- Persistência ----------------------------- */

App.load = function () {
  let data = null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) data = JSON.parse(raw);
  } catch (e) { data = null; }
  if (!data || typeof data !== 'object') {
    this.state = JSON.parse(JSON.stringify(DEFAULT_SAVE));
  } else {
    const refundedGems = ForgedTowers.restore(data.owned, data.workshop);
    const legacyBalance = !(data.balanceVersion >= BALANCE_VERSION);
    const p = data.progress || {};
    const unlocked = (p.unlocked && typeof p.unlocked === 'object') ? p.unlocked : {};
    let best = (p.best && typeof p.best === 'object') ? p.best : {};
    if (p.cleared && typeof p.cleared === 'object') {
      for (const k of Object.keys(p.cleared)) {
        if (p.cleared[k] && !(best[k] >= 1)) best[k] = 1;
      }
    }
    if (!unlocked['0-0']) unlocked['0-0'] = true;
    const firstClears = (p.firstClears && typeof p.firstClears === 'object') ? Object.assign({}, p.firstClears) : {};
    // Saves antigos nao tinham o controle por dificuldade: considera premiado
    // tudo que ja estiver coberto pelo melhor rank da fase.
    const rewardDiffs = ['normal', 'dificil', 'extremo', 'hardcore'];
    if (!p.firstClears || typeof p.firstClears !== 'object') {
      for (const k of Object.keys(best)) {
        const rec = Math.max(0, Number(best[k]) || 0);
        for (const id of rewardDiffs) {
          if (DIFF_RANK[id] <= rec) firstClears[k + '-' + id] = true;
        }
      }
    }
    const relics = Array.isArray(data.relics)
      ? data.relics.map((relic) => normalizeRelic(relic, legacyBalance)).filter(Boolean)
      : [];
    let nextRelicId = Number.isFinite(data.nextRelicId) ? data.nextRelicId : 1;
    for (const r of relics) if (r.id >= nextRelicId) nextRelicId = r.id + 1;
    let shop = null;
    if (data.shop && Array.isArray(data.shop.stock)) {
      const stock = data.shop.stock.map((relic) => normalizeShopRelic(relic, legacyBalance)).filter(Boolean);
      for (const r of stock) if (r.id >= nextRelicId) nextRelicId = r.id + 1;
      shop = {
        stock,
        refreshAt: Number.isFinite(data.shop.refreshAt) ? data.shop.refreshAt : (Date.now() + SHOP_REFRESH_MS)
      };
    }
    let wheelChances = null;
    if (data.wheelChances && typeof data.wheelChances === 'object') {
      wheelChances = {};
      for (const id of RARITY_ORDER) {
        const v = parseFloat(data.wheelChances[id]);
        if (Number.isFinite(v) && v >= 0) wheelChances[id] = v;
      }
      if (!Object.keys(wheelChances).length) wheelChances = null;
    }
    const evolution = (data.evolution && typeof data.evolution === 'object') ? data.evolution : {};
    const owned = Array.isArray(data.owned) ? data.owned.filter((id) => TOWER_BY_ID[id]) : [];
    this.state = {
      balanceVersion: BALANCE_VERSION,
      gems: (Number.isFinite(data.gems) ? data.gems : DEFAULT_SAVE.gems) + refundedGems,
      coins: Number.isFinite(data.coins) ? data.coins : 0,
      gold: Number.isFinite(data.gold) ? data.gold : DEFAULT_SAVE.gold,
      owned,
      deck: Array.isArray(data.deck) ? data.deck : [],
      summons: Number.isFinite(data.summons) ? data.summons : 0,
      wheel: data.wheel || null,
      evolution: legacyBalance ? migrateEvolution(evolution) : evolution,
      raidCleared: {
        terra: Boolean(data.raidCleared?.terra ?? owned.includes('rei01')),
        universo: Boolean(data.raidCleared?.universo ?? owned.includes('cel01'))
      },
      relics,
      relicSlots: (data.relicSlots && typeof data.relicSlots === 'object') ? data.relicSlots : {},
      nextRelicId,
      shop,
      wheelChances,
      progress: { unlocked, best, firstClears }
    };
    this.state.deck = clampDeck(this.state.deck, this.state.owned);
    if (legacyBalance && !this.state.owned.some((id) => {
      const tower = TOWER_BY_ID[id];
      return tower.damage > 0 && tower.cost <= startingGoldFor({ mode: 'campaign' });
    })) {
      this.state.owned.push('c01');
      if (this.state.deck.length < DECK_SIZE) this.state.deck.unshift('c01');
    }
  }
  this.save();
};

App.save = function () {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
  } catch (e) { /* armazenamento indisponível */ }
};

App.getDeck = function () {
  return this.state.deck.map((id) => TOWER_BY_ID[id]).filter(Boolean);
};

App.canStartWithDeck = function (config) {
  const deck = this.getDeck();
  if (config.mode === 'training') return deck.length > 0;
  const gold = startingGoldFor(config);
  return deck.some((tower) => tower.damage > 0 && tower.cost <= gold);
};

App.grantTower = function (tower) {
  if (!tower) return { dup: false, coins: 0, tower: null };
  if (this.state.owned.includes(tower.id)) {
    const coins = (RARITIES[tower.rarity] && RARITIES[tower.rarity].dupCoins) || 10;
    this.state.coins += coins;
    this.save();
    return { dup: true, coins, tower };
  }
  this.state.owned.push(tower.id);
  this.save();
  return { dup: false, coins: 0, tower };
};

/* ---------------------- Reliquias (loja/inventario) -------------------- */

App.relicModsHtml = function (relic) {
  return (relic.mods || []).map((m) => {
    const label = RELIC_EFFECT_LABEL[m.stat] || m.stat;
    const pct = Math.round(Math.abs(m.value) * 100);
    const cls = m.value > 0 ? 'mod-buff' : 'mod-debuff';
    return '<span class="relic-mod ' + cls + '">' + (m.value > 0 ? '+' : '-') + pct + '% ' + label + '</span>';
  }).join(' ');
};

App.relicModsText = function (relic) {
  return (relic.mods || []).map((m) => {
    const label = RELIC_EFFECT_LABEL[m.stat] || m.stat;
    return (m.value > 0 ? '+' : '-') + Math.round(Math.abs(m.value) * 100) + '% ' + label;
  }).join(', ');
};

App.relicSellValue = function (relic) {
  return Number.isFinite(relic.sell) ? relic.sell : (RELIC_SELL_GEMS[relic.rarity] || 5);
};

App.relicEquippedOn = function (relicId) {
  const slots = this.state.relicSlots || {};
  for (const towerId of Object.keys(slots)) {
    const arr = slots[towerId];
    if (!Array.isArray(arr)) continue;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === relicId) return { towerId, slot: i };
    }
  }
  return null;
};

App.getRelicBonus = function (towerId) {
  const bonus = { damage: 0, rate: 0, range: 0 };
  const arr = (this.state.relicSlots && this.state.relicSlots[towerId]) || [];
  if (!Array.isArray(arr)) return bonus;
  for (const relicId of arr) {
    if (relicId == null) continue;
    const relic = this.state.relics.find((r) => r.id === relicId);
    if (!relic || !Array.isArray(relic.mods)) continue;
    for (const m of relic.mods) {
      if (bonus[m.stat] != null) bonus[m.stat] += m.value;
    }
  }
  return bonus;
};

/* --------------------- Estoque rotativo da loja ------------------------ */

App.makeShopRelic = function () {
  let roll = Math.random() * 100;
  const index = RELIC_STOCK_CHANCES.findIndex((chance) => (roll -= chance) < 0);
  const rarity = RARITY_ORDER[index < 0 ? RARITY_ORDER.length - 1 : index];
  const pool = RELIC_CATALOG.filter((relic) => relic.rarity === rarity);
  const def = pool[Math.floor(Math.random() * pool.length)];
  return {
    id: this.state.nextRelicId++,
    defId: def.id,
    rarity: def.rarity,
    name: def.name,
    mods: def.mods.map((m) => ({ stat: m.stat, value: m.value })),
    price: RELIC_COST[def.rarity] || 0,
    sell: RELIC_SELL_GEMS[def.rarity] || 5
  };
};

App.ensureShop = function () {
  const now = Date.now();
  if (!this.state.shop || !Array.isArray(this.state.shop.stock)) {
    this.state.shop = { stock: [], refreshAt: now + SHOP_REFRESH_MS };
    for (let i = 0; i < SHOP_MIN; i++) this.state.shop.stock.push(this.makeShopRelic());
    this.save();
    return;
  }
  const shop = this.state.shop;
  if (!Number.isFinite(shop.refreshAt)) shop.refreshAt = now + SHOP_REFRESH_MS;
  if (now >= shop.refreshAt) {
    shop.refreshAt = now + SHOP_REFRESH_MS;
    if (shop.stock.length < SHOP_MAX) {
      const add = Math.min(SHOP_BATCH, SHOP_MAX - shop.stock.length);
      for (let i = 0; i < add; i++) shop.stock.push(this.makeShopRelic());
    }
    this.save();
  }
  let changed = false;
  while (shop.stock.length < SHOP_MIN) {
    shop.stock.push(this.makeShopRelic());
    changed = true;
  }
  if (changed) this.save();
};

App.tickShop = function () {
  if (!this.state || !this.state.shop) return;
  const remaining = Math.max(0, this.state.shop.refreshAt - Date.now());
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const el = document.getElementById('shopTimer');
  if (el) el.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  if (remaining <= 0) {
    this.ensureShop();
    const screen = document.getElementById('screen-shop');
    if (screen && !screen.classList.contains('hidden')) this.renderShop();
  }
};

/* ---------------------------- Evolução --------------------------------- */

App.getEvoXp = function (id) {
  return this.state.evolution[id] || 0;
};

App.getTowerLevel = function (id) {
  return levelFromXp(this.getEvoXp(id), towerRarity(id));
};

App.getEvoInfo = function (id) {
  const rarity = towerRarity(id);
  const xp = this.getEvoXp(id);
  const level = levelFromXp(xp, rarity);
  const need = xpForLevel(rarity, level);
  let rem = xp;
  for (let l = 1; l < level; l++) rem -= xpForLevel(rarity, l);
  const max = level >= EVO_MAX_LEVEL;
  return {
    xp,
    level,
    need,
    into: max ? need : Math.max(0, rem),
    pct: max ? 100 : Math.min(100, Math.floor((rem / need) * 100)),
    max,
    mult: damageMultiplierForLevel(level)
  };
};

App.getTowerStats = function (def) {
  const level = this.getTowerLevel(def.id);
  const progress = (level - 1) / (EVO_MAX_LEVEL - 1);
  const bonus = this.getRelicBonus(def.id);
  let baseDamage = 0;
  if (def.workshop?.version === 2) {
    const power = def.workshop.power;
    baseDamage = def.damage * (power.min === power.max ? power.min : 1);
  } else if (def.damage > 0 && def.rate > 0) {
    const avg = RARITY_AVG_DPS[def.rarity];
    const attackBias = Math.sqrt((def.damage * def.rate) / avg);
    const areaBudget = def.mapDamage ? 0.34 : (def.splash || 0) * 0.0045;
    const chainBudget = (def.chain || 0) * 0.055;
    const controlBudget = (1 - (def.slow || 1)) * 0.36;
    const burnBudget = ((def.burn || 0) + (def.poison || 0)) / (def.damage * def.rate) * 0.65;
    const rangeBudget = Math.max(0, def.range - 120) * 0.002;
    const utility = 1 + areaBudget + chainBudget + controlBudget + burnBudget + rangeBudget;
    const damage = RARITY_DPS[def.rarity] * attackBias / (utility * def.rate);
    baseDamage = Math.round(damage * 10) / 10;
  }
  const dmgMult = damageMultiplierForLevel(level);
  const dmgBonus = Math.max(0.55, Math.min(1.42, 1 + bonus.damage));
  const rangeBonus = Math.max(0.55, Math.min(1.35, 1 + bonus.range));
  const rateBonus = Math.max(0.55, Math.min(1.38, 1 + bonus.rate));
  return {
    level,
    baseDamage,
    damage: Math.round(baseDamage * dmgMult * dmgBonus * 10) / 10,
    range: Math.round(def.range * (1 + progress * 0.18) * rangeBonus),
    rate: def.rate > 0 ? Math.round(def.rate * (1 + progress * 0.22) * rateBonus * 100) / 100 : 0
  };
};

App.applyEvolution = function (damageByTower, evoMult) {
  const result = { totalXp: 0, leveled: [] };
  if (!damageByTower) return result;
  const mult = evoMult || 1;
  for (const id of Object.keys(damageByTower)) {
    const base = damageByTower[id];
    if (!(base > 0)) continue;
    const rarity = towerRarity(id);
    const xp = xpForDamage(id, base, mult);
    if (xp <= 0) continue;
    const before = levelFromXp(this.getEvoXp(id), rarity);
    this.state.evolution[id] = this.getEvoXp(id) + xp;
    const after = levelFromXp(this.state.evolution[id], rarity);
    result.totalXp += xp;
    if (after > before) result.leveled.push({ id, from: before, to: after });
  }
  this.save();
  return result;
};

/* ---------------------------- Navegação -------------------------------- */

const SCREENS = ['home', 'campaign', 'modes', 'deck', 'summon', 'shop', 'exchange', 'settings', 'results', 'game'];

App.showScreen = function (name) {
  TowerDrag.cancel();
  if (name !== 'game') document.getElementById('screen-game').classList.remove('training-layout');
  for (const s of SCREENS) {
    document.getElementById('screen-' + s).classList.toggle('hidden', s !== name);
  }
  if (name !== 'game') window.GameAudio?.enterMenu();
};

App.hideDifficulty = function () {
  const m = document.getElementById('difficultyModal');
  if (m) m.classList.add('hidden');
};

App.goHome = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('home');
  this.renderHome();
};

App.showCampaign = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('campaign');
  this.renderCampaign();
};

App.showModes = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('modes');
  this.renderModes();
};

App.showExchange = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('exchange');
  this.renderExchange();
};

App.showSettings = function (fromPause = false) {
  this.settingsFromPause = fromPause;
  if (fromPause) document.getElementById('pauseModal').classList.add('hidden');
  this.showScreen('settings');
  for (const input of document.querySelectorAll('[data-volume]')) {
    input.value = GameAudio.getVolume(input.dataset.volume);
    input.closest('.volume-row').querySelector('output').textContent = `${input.value}%`;
  }
  document.getElementById('btnSettingsBack').focus();
};

App.closeSettings = function () {
  if (this.settingsFromPause && window.Game?.active) {
    this.showScreen('game');
    document.getElementById('pauseModal').classList.remove('hidden');
    document.getElementById('btnPauseSettings').focus();
  } else {
    this.goHome();
    document.getElementById('btnSettings').focus();
  }
  this.settingsFromPause = false;
};

App.renderHome = function () {
  document.getElementById('homeGems').textContent = this.state.gems;
  document.getElementById('homeCoins').textContent = this.state.coins;
  const goldEl = document.getElementById('homeGold');
  if (goldEl) goldEl.textContent = this.state.gold || 0;
  document.getElementById('homeOwned').textContent = this.state.owned.length;
  document.getElementById('homeDeck').textContent = this.state.deck.length + '/' + DECK_SIZE;

  const statusEl = document.getElementById('homeDeckStatus');
  if (statusEl) {
    statusEl.textContent = this.state.deck.length > 0
      ? this.state.deck.length + '/' + DECK_SIZE + ' equipadas · editar'
      : 'Clique para montar';
  }

  const slotsWrap = document.getElementById('homeDeckSlots');
  if (slotsWrap) {
    slotsWrap.innerHTML = '';
    const deckDefs = this.getDeck();
    for (let i = 0; i < DECK_SIZE; i++) {
      const def = deckDefs[i];
      const slot = document.createElement('div');
      if (def) {
        const rar = RARITIES[def.rarity] || { color: '#94a3b8' };
        slot.className = 'hdp-slot filled';
        slot.style.setProperty('--slot-col', rar.color);
        slot.title = def.name + ' (Lv' + this.getTowerLevel(def.id) + ')';
        const cv = document.createElement('canvas');
        cv.width = 32;
        cv.height = 32;
        if (window.TowerArt && cv.getContext) {
          TowerArt.drawMiniIcon(cv.getContext('2d'), def, 32);
        }
        slot.appendChild(cv);
      } else {
        slot.className = 'hdp-slot empty';
        slot.textContent = '+';
      }
      slotsWrap.appendChild(slot);
    }
  }

  // Furthest unlocked world/phase for quick progress badge
  let maxW = 0, maxP = 0;
  for (let w = 0; w < WORLDS.length; w++) {
    for (let f = 0; f < PHASES_PER_WORLD; f++) {
      if (this.isUnlocked(w, f)) { maxW = w; maxP = f; }
    }
  }
  const progEl = document.getElementById('homeProgressText');
  if (progEl) {
    const wInfo = WORLDS[maxW] || WORLDS[0];
    progEl.textContent = 'Mundo ' + (maxW + 1) + ' (' + wInfo.short + ') · Fase ' + (maxP + 1);
  }
  if (!homeArena.userPicked) {
    homeArena.setWorld(maxW, false);
  } else {
    homeArena.syncLabel();
  }
};

/* ---------- Home Live Arena Diorama ---------- */
const homeArena = {
  world: 0,
  userPicked: false,
  rafId: 0,
  lastTime: 0,
  elapsed: 0,
  spawnTimer: 0.4,
  enemies: [],
  projectiles: [],
  sparks: [],
  towers: [
    { c: 2, r: 3, x: 100, y: 140, cd: 0, atk: 0, angle: -0.6 },
    { c: 5, r: 2, x: 220, y: 100, cd: 0.3, atk: 0, angle: 0.2 },
    { c: 8, r: 3, x: 340, y: 140, cd: 0.6, atk: 0, angle: -1.1 }
  ],
  gridPath: [[-1, 1], [3, 1], [3, 4], [7, 4], [7, 1], [11, 1]],
  path: [[-1, 1], [3, 1], [3, 4], [7, 4], [7, 1], [11, 1]].map(([c, r]) => ({ x: c * 40 + 20, y: r * 40 + 20 })),
  enemyId: 0,

  setWorld(wIdx, fromUser) {
    this.world = Math.max(0, Math.min(WORLDS.length - 1, wIdx || 0));
    if (fromUser) this.userPicked = true;
    this.enemies.length = 0;
    this.projectiles.length = 0;
    this.sparks.length = 0;
    this.spawnTimer = 0.15;
    this.syncLabel();
  },

  syncLabel() {
    const w = WORLDS[this.world] || WORLDS[0];
    const lbl = document.getElementById('homeStageWorldLabel');
    if (lbl) lbl.textContent = w.name + ' · Chefe: ' + w.boss;
    document.querySelectorAll('#homeWorldTabs .hw-tab').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.world) === this.world);
    });
  },

  getShowcaseDefs() {
    const deck = App.getDeck();
    const fallbackIds = ['c01', 'r02', 'e02'];
    const list = [];
    for (const d of deck) {
      if (d && (d.rate > 0 || d.damage > 0) && list.length < 3) list.push(d);
    }
    for (const id of fallbackIds) {
      if (list.length >= 3) break;
      const def = TOWER_BY_ID[id];
      if (def && !list.includes(def)) list.push(def);
    }
    while (list.length < 3 && TOWER_CATALOG.length) list.push(TOWER_CATALOG[list.length % TOWER_CATALOG.length]);
    return list;
  },

  step(dt) {
    this.elapsed += dt;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < 6) {
      this.spawnTimer = 1.35;
      this.enemyId++;
      const cycle = ['grunt', 'runner', 'armored', 'tank', 'healer', 'boss'];
      const type = cycle[this.enemyId % cycle.length];
      const isBoss = type === 'boss';
      this.enemies.push({
        id: this.enemyId,
        type,
        boss: isBoss,
        x: this.path[0].x,
        y: this.path[0].y,
        wp: 0,
        dist: 0,
        speed: isBoss ? 28 : (type === 'runner' ? 68 : 46),
        radius: isBoss ? 28 : (type === 'tank' ? 14 : 11),
        color: WORLDS[this.world] ? WORLDS[this.world].bossColor : '#ef4444',
        hitFlash: 0
      });
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;
      let move = e.speed * dt;
      while (move > 0) {
        const next = this.path[e.wp + 1];
        if (!next) { this.enemies.splice(i, 1); move = 0; break; }
        const dx = next.x - e.x, dy = next.y - e.y;
        const d = Math.hypot(dx, dy);
        if (d <= move) {
          e.x = next.x; e.y = next.y; e.wp++; e.dist += d; move -= d;
          if (e.wp >= this.path.length - 1) { this.enemies.splice(i, 1); move = 0; }
        } else {
          e.x += (dx / d) * move; e.y += (dy / d) * move; e.dist += move; move = 0;
        }
      }
    }

    const defs = this.getShowcaseDefs();
    for (let i = 0; i < this.towers.length; i++) {
      const tw = this.towers[i];
      const def = defs[i] || TOWERS[0];
      if (tw.atk > 0) tw.atk = Math.max(0, tw.atk - dt * 3.2);
      tw.cd -= dt;
      let best = null, bestDist = -1;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - tw.x, e.y - tw.y) <= 175 && e.dist > bestDist) {
          best = e; bestDist = e.dist;
        }
      }
      if (best) {
        const desired = Math.atan2(best.y - tw.y, best.x - tw.x);
        const diff = Math.atan2(Math.sin(desired - tw.angle), Math.cos(desired - tw.angle));
        tw.angle += diff * Math.min(1, 10 * dt);
        if (tw.cd <= 0) {
          tw.cd = 0.72 + i * 0.14;
          tw.atk = 1;
          this.projectiles.push({
            def, x: tw.x, y: tw.y, vx: Math.cos(desired) * 260, vy: Math.sin(desired) * 260,
            target: best, size: 4.5, life: 1.2
          });
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.target && this.enemies.includes(p.target)) {
        const dx = p.target.x - p.x, dy = p.target.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        p.vx = (dx / d) * 270; p.vy = (dy / d) * 270;
        if (d < 12) {
          p.target.hitFlash = 0.08;
          for (let s = 0; s < 4; s++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 25 + Math.random() * 45;
            this.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color: p.def.color, life: 0.35, max: 0.35 });
          }
          this.projectiles.splice(i, 1);
          continue;
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life <= 0) this.projectiles.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
      if (sp.life <= 0) this.sparks.splice(i, 1);
    }
  },

  render() {
    const cv = document.getElementById('homeArenaCanvas');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const gameMock = { mode: 'campaign', world: this.world, phase: this.world };
    if (window.WorldArt) {
      WorldArt.drawMapBackground(ctx, gameMock, cv.width, cv.height, 40, 11, 7, this.path, this.gridPath, this.elapsed);
    } else {
      ctx.fillStyle = '#081426';
      ctx.fillRect(0, 0, cv.width, cv.height);
    }

    const defs = this.getShowcaseDefs();
    if (window.TowerArt) {
      for (let i = 0; i < this.towers.length; i++) {
        const tw = this.towers[i];
        const def = defs[i] || TOWERS[0];
        ctx.save();
        ctx.translate(tw.x, tw.y);
        TowerArt.drawBattlefield(ctx, def, { t: this.elapsed, atk: tw.atk, angle: tw.angle, level: 2 });
        ctx.restore();
      }
      for (const p of this.projectiles) {
        TowerArt.drawProjectile(ctx, p);
      }
    }

    if (window.WorldArt) {
      for (const e of this.enemies) {
        WorldArt.drawEnemySprite(ctx, e, gameMock, this.elapsed);
      }
    }

    for (const sp of this.sparks) {
      ctx.globalAlpha = Math.max(0, sp.life / sp.max);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      const homeEl = document.getElementById('screen-home');
      if (homeEl && !homeEl.classList.contains('hidden')) {
        let dt = (now - this.lastTime) / 1000;
        if (dt > 0.05) dt = 0.05;
        this.step(dt);
        this.render();
      }
      this.lastTime = now;
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }
};

/* ---------------------------- Progresso -------------------------------- */

App.isUnlocked = function (w, f) {
  return !!this.state.progress.unlocked[w + '-' + f];
};

App.bestRank = function (w, f) {
  return this.state.progress.best[w + '-' + f] || 0;
};

App.isCleared = function (w, f) {
  return this.bestRank(w, f) >= 1;
};

App.isHardcoreUnlocked = function (w, f) {
  return this.bestRank(w, f) >= DIFF_RANK.extremo;
};

App.isCampaignComplete = function () {
  for (let w = 0; w < WORLDS.length; w++) {
    for (let f = 0; f < PHASES_PER_WORLD; f++) {
      if (this.bestRank(w, f) < 1) return false;
    }
  }
  return true;
};

App.completePhase = function (w, f, rank, diffId) {
  rank = rank || 1;
  const k = w + '-' + f;
  const cur = this.state.progress.best[k] || 0;
  this.state.progress.best[k] = Math.max(cur, rank);
  if (!this.state.progress.firstClears) this.state.progress.firstClears = {};
  const diff = diffId || (DIFFICULTIES[rank - 1] ? DIFFICULTIES[rank - 1].id : 'normal');
  const clearKey = k + '-' + diff;
  const firstClear = !this.state.progress.firstClears[clearKey];
  this.state.progress.firstClears[clearKey] = true;
  let next = null;
  if (f < PHASES_PER_WORLD - 1) next = { w, f: f + 1 };
  else if (w < WORLDS.length - 1) next = { w: w + 1, f: 0 };
  if (next) this.state.progress.unlocked[next.w + '-' + next.f] = true;
  this.save();
  return { next, firstClear };
};

/* ---------------------------- Extração -------------------------------- */

App.getExtractionRewards = function (startHp, growthPct, diffId) {
  const diff = DIFFICULTIES_BY_ID[diffId] || DIFFICULTIES_BY_ID.normal;
  const hp = Math.max(1, Math.min(EXTRACTION_START_HP_MAX, Number(startHp) || 1));
  const growth = Math.max(0, Math.min(EXTRACTION_GROWTH_MAX, Number(growthPct) || 0)) / 100;
  const challenge = hp * (1 + growth * (EXTRACTION_WAVES - 1));
  const finalHp = extractionHpScale(EXTRACTION_WAVES) * challenge * diff.hp;
  const gems = Math.round((165 + Math.sqrt(challenge) * 55 + Math.log2(challenge) * 32) * diff.reward);
  return {
    gems,
    coins: Math.round(gems * 0.85),
    gold: Math.round(gems * 1.2),
    finalHp
  };
};

function extractionHpScale(wave) {
  const steps = wave - 1;
  return 1.28 + steps * 0.168 + steps ** 2 * 0.011;
}

/* ---------------------------- Campanha --------------------------------- */

App.renderCampaign = function () {
  document.getElementById('campaignGems').textContent = this.state.gems;
  document.getElementById('campaignCoins').textContent = this.state.coins;

  const wrap = document.getElementById('worldsList');
  wrap.innerHTML = '';

  for (let w = 0; w < WORLDS.length; w++) {
    const world = WORLDS[w];
    let anyUnlocked = false;
    for (let f = 0; f < PHASES_PER_WORLD; f++) if (App.isUnlocked(w, f)) anyUnlocked = true;

    const card = document.createElement('div');
    card.className = 'world-card' + (anyUnlocked ? '' : ' locked');
    card.style.setProperty('--accent', world.accent);

    const head = document.createElement('div');
    head.className = 'world-head';
    head.innerHTML =
      '<span class="world-badge" style="color:' + world.accent + '">' + (w + 1) + '</span>' +
      '<h3>' + world.name + '</h3>' +
      '<span class="boss-tag">BOSS FINAL: <b>' + world.boss + '</b></span>';
    card.appendChild(head);

    const phases = document.createElement('div');
    phases.className = 'phases';
    for (let f = 0; f < PHASES_PER_WORLD; f++) {
      const unlocked = App.isUnlocked(w, f);
      const rank = App.bestRank(w, f);
      const boss = f === PHASES_PER_WORLD - 1;
      const btn = document.createElement('button');
      btn.className = 'phase-btn' +
        (unlocked ? '' : ' locked') +
        (rank >= 1 ? ' cleared' : '') +
        (boss ? ' boss' : '');
      btn.style.setProperty('--accent', world.accent);
      const sub = rank >= 1 ? diffName(DIFFICULTIES[rank - 1].id) : (WAVES_PER_PHASE + ' ondas');
      btn.innerHTML =
        '<span class="ph-name">Fase ' + (f + 1) + (boss ? ' BOSS' : '') + '</span>' +
        '<span class="ph-sub">' + sub + '</span>' +
        (rank >= 1 ? '<span class="ph-check">OK</span>' : '');
      if (unlocked) btn.addEventListener('click', () => App.openDifficulty(w, f));
      phases.appendChild(btn);
    }
    card.appendChild(phases);
    wrap.appendChild(card);
  }
};

App.openDifficulty = function (w, f) {
  const title = document.getElementById('diffTitle');
  const sub = document.getElementById('diffSub');
  const box = document.getElementById('diffOptions');
  title.textContent = 'Mundo ' + (w + 1) + ' - Fase ' + (f + 1);
  if (sub) sub.textContent = 'Escolha a dificuldade';
  box.innerHTML = '';

  for (const d of DIFFICULTIES) {
    const locked = d.id === 'hardcore' && !App.isHardcoreUnlocked(w, f);
    const btn = document.createElement('button');
    btn.className = 'diff-btn' + (locked ? ' locked' : '');
    btn.style.setProperty('--dc', d.color);
    let extra;
    if (d.id === 'hardcore') {
      extra = locked ? 'Vença no Extremo para liberar' : '1,65× XP por dano';
    } else {
      const firstClears = this.state.progress.firstClears || {};
      const firstReward = !firstClears[w + '-' + f + '-' + d.id];
      extra = d.desc + (d.hp > 1 ? ' - inimigos +' + Math.round((d.hp - 1) * 100) + '%' : '') +
        (firstReward ? ' - 1ª vitoria x3' : '');
    }
    btn.innerHTML =
      '<span class="dname">' + d.name + '</span>' +
      '<span class="ddesc">' + extra + '</span>';
    if (!locked) {
      btn.addEventListener('click', () => {
        App.hideDifficulty();
        App.startPhase(w, f, d.id);
      });
    }
    box.appendChild(btn);
  }

  document.getElementById('difficultyModal').classList.remove('hidden');
};

App.renderModes = function () {
  const wrap = document.getElementById('modesList');
  if (!wrap) return;
  const g = document.getElementById('modesGems');
  const c = document.getElementById('modesCoins');
  if (g) g.textContent = this.state.gems;
  if (c) c.textContent = this.state.coins;
  wrap.innerHTML = '';
  const campaignComplete = this.isCampaignComplete();
  for (const m of MODES) {
    const locked = m.id === 'extraction' && !campaignComplete;
    const card = document.createElement('div');
    card.className = 'mode-card' + (locked ? ' locked' : '');
    card.style.setProperty('--accent', m.color);
    card.innerHTML =
      '<h3>' + m.name + '</h3>' +
      '<p>' + m.desc + '</p>' +
      '<div class="mode-foot">' +
        '<span class="boss-tag">' + (locked ? 'Complete a campanha para liberar' : m.extra) + '</span>' +
        '<button class="btn btn-green"' + (locked ? ' disabled' : '') + '>' +
          (locked ? 'Bloqueado' : (m.id === 'raid' || m.id === 'extraction' ? 'Escolher' : 'Jogar')) +
        '</button>' +
      '</div>';
    if (!locked) {
      card.querySelector('button').addEventListener('click', () => {
        if (m.id === 'raid') App.openRaidSelect();
        else if (m.id === 'extraction') App.openExtractionSelect();
        else App.startMode(m.id);
      });
    }
    wrap.appendChild(card);
  }
};

App.openRaidSelect = function () {
  const box = document.getElementById('raidOptions');
  if (!box) return;
  box.innerHTML = '';
  for (const key of ['terra', 'universo']) {
    const rw = RAID_WORLDS[key];
    const dropTower = TOWER_BY_ID[rw.drop];
    const chance = rw.dropChance >= 1 ? 'garantida' : formatChance(rw.dropChance * 100);
    const btn = document.createElement('button');
    btn.className = 'diff-btn';
    btn.style.setProperty('--dc', rw.color);
    btn.innerHTML =
      '<span class="dname">' + rw.name + '</span>' +
      '<span class="ddesc">' + rw.desc + '</span>' +
      '<span class="ddesc">Drop: <b>' + (dropTower ? dropTower.name : '?') + '</b> (' + chance + ')</span>';
    btn.addEventListener('click', () => {
      App.hideRaidSelect();
      App.startMode('raid', { raidWorld: key });
    });
    box.appendChild(btn);
  }
  document.getElementById('raidModal').classList.remove('hidden');
};

App.hideRaidSelect = function () {
  const m = document.getElementById('raidModal');
  if (m) m.classList.add('hidden');
};

App.extractionUI = { difficulty: 'normal', startHp: 1, growth: 0 };

App.openExtractionSelect = function () {
  if (!this.isCampaignComplete()) return;
  this.extractionUI = { difficulty: 'normal', startHp: 1, growth: 0 };
  const hp = document.getElementById('exHpRange');
  const gr = document.getElementById('exGrowthRange');
  if (hp) hp.value = '1';
  if (gr) gr.value = '0';
  this.renderExtractionSelect();
  document.getElementById('extractionModal').classList.remove('hidden');
};

App.renderExtractionSelect = function () {
  const ui = this.extractionUI;
  const box = document.getElementById('extractionDiffs');
  if (!box) return;
  box.innerHTML = '';
  for (const d of DIFFICULTIES) {
    if (d.id === 'hardcore') continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ex-diff' + (ui.difficulty === d.id ? ' active' : '');
    btn.style.setProperty('--dc', d.color);
    btn.innerHTML =
      '<span class="dname">' + d.name + '</span>' +
      '<span class="ddesc">' + d.desc + '</span>';
    btn.addEventListener('click', () => {
      ui.difficulty = d.id;
      App.renderExtractionSelect();
    });
    box.appendChild(btn);
  }
  const hpVal = document.getElementById('exHpValue');
  const grVal = document.getElementById('exGrowthValue');
  if (hpVal) hpVal.textContent = ui.startHp + 'x';
  if (grVal) grVal.textContent = ui.growth + '%/onda';
  const rw = this.getExtractionRewards(ui.startHp, ui.growth, ui.difficulty);
  const preview = document.getElementById('exRewardPreview');
  if (preview) {
    preview.innerHTML =
      '<span class="ex-reward-item gems">Gemas <b>' + rw.gems + '</b></span>' +
      '<span class="ex-reward-item">Moedas <b>' + rw.coins + '</b></span>' +
      '<span class="ex-reward-item">Ouro <b>' + rw.gold + '</b></span>' +
      '<span class="ex-reward-note">Multiplicador de vida na onda 50: ~' + rw.finalHp.toFixed(1) + 'x</span>';
  }
};

App.hideExtractionSelect = function () {
  const m = document.getElementById('extractionModal');
  if (m) m.classList.add('hidden');
};

App.confirmExtraction = function () {
  const ui = this.extractionUI;
  this.hideExtractionSelect();
  this.startMode('extraction', {
    difficulty: ui.difficulty,
    extractionStartHp: ui.startHp,
    extractionGrowthPct: ui.growth
  });
};

App.startPhase = function (w, f, diffId) {
  if (!App.isUnlocked(w, f)) return;
  this.startConfiguredMatch({ mode: 'campaign', world: w, phase: f, difficulty: diffId || 'normal' });
};

App.startMode = function (modeId, extra) {
  if (modeId === 'extraction') {
    if (!this.isCampaignComplete()) return;
    if (!extra || extra.extractionStartHp == null) {
      this.openExtractionSelect();
      return;
    }
  }
  this.startConfiguredMatch({ mode: modeId, world: 0, phase: 0, difficulty: 'normal', ...extra });
};

App.startConfiguredMatch = function (config) {
  if (!this.canStartWithDeck(config)) {
    this.pendingStart = config;
    this.showScreen('deck');
    this.renderDeck();
    return;
  }
  this.pendingStart = null;
  this.showScreen('game');
  if (window.Game) window.Game.startMatch(config);
};

/* ---------------------------- Loja de reliquias ------------------------ */

App.setShopMsg = function (text, cls) {
  const el = document.getElementById('shopMsg');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'summon-msg' + (cls ? ' ' + cls : '');
};

App.relicCardEl = function (relic, opts) {
  opts = opts || {};
  const rar = RARITIES[relic.rarity] || { color: '#9ca3af', glow: 'rgba(156,163,175,0.35)', name: 'Comum' };
  const card = document.createElement('div');
  card.className = 'relic-card' + (opts.stock ? ' stock-card' : '');
  card.style.borderLeftColor = rar.color;
  card.style.setProperty('--rar-glow', rar.glow || 'rgba(160,190,255,0.2)');

  const powerHint = (window.RelicArt && RelicArt.describeRelicPower)
    ? ('Poder na torre: ' + RelicArt.describeRelicPower(relic))
    : '';

  let footerHtml = '';
  if (opts.stock) {
    const cost = opts.cost != null ? opts.cost : (relic.price != null ? relic.price : RELIC_COST[relic.rarity]);
    const affordable = !!opts.affordable;
    footerHtml =
      '<div class="rc-foot">' +
        '<span class="rc-cost">' + cost + ' ouro</span>' +
        '<button class="btn ' + (affordable ? 'btn-gold' : 'btn-ghost') + ' buy-btn"' +
          (affordable ? '' : ' disabled') + '>Comprar</button>' +
      '</div>';
  } else {
    footerHtml =
      '<div class="rc-status">' + (opts.status || 'Guardada') + '</div>' +
      '<div class="rc-actions">' +
        '<button class="btn btn-blue rc-equip">Equipar</button>' +
        '<button class="btn btn-ghost rc-sell">Vender +' + (opts.sell || 0) + ' gemas</button>' +
      '</div>';
  }

  card.innerHTML =
    '<div class="rc-art">' +
      '<canvas class="rc-canvas" width="210" height="132"></canvas>' +
      '<div class="rc-specs">' +
        '<div class="rc-mods">' + this.relicModsHtml(relic) + '</div>' +
        (powerHint ? '<div class="rc-power-hint">' + powerHint + '</div>' : '') +
      '</div>' +
    '</div>' +
    '<div class="rc-head"><span class="rc-name">' + relic.name + '</span>' +
      '<span class="rc-rarity" style="color:' + rar.color + '">' + rar.name + '</span></div>' +
    footerHtml;

  const cv = card.querySelector('.rc-canvas');
  const cctx = cv && cv.getContext('2d');
  if (cctx && window.RelicArt) {
    RelicArt.drawRelicCard(cctx, relic, 210, 132, 0, 0, false);
    let rafId = 0;
    let startT = 0;
    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (card.isConnected) RelicArt.drawRelicCard(cctx, relic, 210, 132, 0, 0, false);
    };
    const start = () => {
      if (rafId) return;
      startT = performance.now();
      const tick = (now) => {
        if (!card.isConnected) { rafId = 0; return; }
        const elapsed = (now - startT) / 1000;
        const hp = Math.min(1, elapsed / 0.22);
        RelicArt.drawRelicCard(cctx, relic, 210, 132, elapsed, hp, true);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
  }

  return card;
};

App.renderShop = function () {
  this.ensureShop();
  const gems = document.getElementById('shopGems');
  const coins = document.getElementById('shopCoins');
  const gold = document.getElementById('shopGold');
  if (gems) gems.textContent = this.state.gems;
  if (coins) coins.textContent = this.state.coins;
  if (gold) gold.textContent = this.state.gold || 0;
  const rc = document.getElementById('relicCount');
  if (rc) rc.textContent = this.state.relics.length;
  const stock = (this.state.shop && this.state.shop.stock) || [];
  const sc = document.getElementById('shopCount');
  if (sc) sc.textContent = stock.length;

  const shop = document.getElementById('relicShop');
  if (shop) {
    shop.innerHTML = '';
    for (const relic of stock) {
      const cost = relic.price != null ? relic.price : RELIC_COST[relic.rarity];
      const affordable = (this.state.gold || 0) >= cost;
      const card = this.relicCardEl(relic, { stock: true, cost, affordable });
      const btn = card.querySelector('.buy-btn');
      if (affordable && btn) btn.addEventListener('click', () => App.buyRelicFromStock(relic.id));
      shop.appendChild(card);
    }
  }

  const inv = document.getElementById('relicInventory');
  if (inv) {
    inv.innerHTML = '';
    const relics = this.state.relics.slice().sort((a, b) => {
      const ra = (RARITIES[a.rarity] && RARITIES[a.rarity].order) || 0;
      const rb = (RARITIES[b.rarity] && RARITIES[b.rarity].order) || 0;
      return rb - ra || a.name.localeCompare(b.name);
    });
    if (!relics.length) {
      inv.innerHTML = '<div class="empty-note">Nenhuma relíquia ainda. Compre com seu ouro acima.</div>';
    }
    for (const relic of relics) {
      const where = this.relicEquippedOn(relic.id);
      let status = 'Guardada';
      if (where) {
        const t = TOWER_BY_ID[where.towerId];
        status = 'Equipada em ' + (t ? t.name : where.towerId) + ' (slot ' + (where.slot + 1) + ')';
      }
      const sell = this.relicSellValue(relic);
      const card = this.relicCardEl(relic, { stock: false, status, sell });
      card.querySelector('.rc-equip').addEventListener('click', () => App.openRelicAssign(relic.id));
      card.querySelector('.rc-sell').addEventListener('click', () => App.sellRelic(relic.id));
      inv.appendChild(card);
    }
  }
  this.tickShop();
};

App.buyRelicFromStock = function (relicId) {
  const shop = this.state.shop;
  if (!shop || !Array.isArray(shop.stock)) return;
  const idx = shop.stock.findIndex((r) => r.id === relicId);
  if (idx < 0) return;
  const relic = shop.stock[idx];
  const cost = relic.price != null ? relic.price : RELIC_COST[relic.rarity];
  if ((this.state.gold || 0) < cost) {
    this.setShopMsg('Ouro insuficiente para ' + relic.name + '.', 'bad');
    return;
  }
  this.state.gold -= cost;
  shop.stock.splice(idx, 1);
  this.state.relics.push(relic);
  while (shop.stock.length < SHOP_MIN) shop.stock.push(this.makeShopRelic());
  this.save();
  this.renderShop();
  this.renderHome();
  this.setShopMsg('Você comprou ' + relic.name + ' (' + this.relicModsText(relic) + ')!', 'good');
};

App.sellRelic = function (relicId) {
  const idx = this.state.relics.findIndex((r) => r.id === relicId);
  if (idx < 0) return;
  const relic = this.state.relics[idx];
  const gems = this.relicSellValue(relic);
  const slots = this.state.relicSlots || {};
  for (const t of Object.keys(slots)) {
    const arr = slots[t];
    if (!Array.isArray(arr)) continue;
    for (let i = 0; i < arr.length; i++) if (arr[i] === relicId) arr[i] = null;
  }
  this.state.relics.splice(idx, 1);
  this.state.gems += gems;
  this.save();
  this.renderShop();
  this.renderHome();
  this.setShopMsg('Você vendeu ' + relic.name + ' por ' + gems + ' gemas.', 'good');
};

/* ---------------------------- Troca de recursos ------------------------ */

App.setExchangeMsg = function (text, cls) {
  const el = document.getElementById('exchangeMsg');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'summon-msg' + (cls ? ' ' + cls : '');
};

App.renderExchange = function () {
  const gems = document.getElementById('exchangeGems');
  const coins = document.getElementById('exchangeCoins');
  const gold = document.getElementById('exchangeGold');
  if (gems) gems.textContent = this.state.gems;
  if (coins) coins.textContent = this.state.coins;
  if (gold) gold.textContent = this.state.gold || 0;
  this.setExchangeMsg('', '');
};

App.exchangeGoldToCoins = function () {
  const input = document.getElementById('exGoldInput');
  const amount = Math.floor(Number(input && input.value));
  if (!Number.isFinite(amount) || amount <= 0) {
    this.setExchangeMsg('Informe uma quantidade de ouro válida.', 'bad');
    return;
  }
  if ((this.state.gold || 0) < amount) {
    this.setExchangeMsg('Ouro insuficiente.', 'bad');
    return;
  }
  const coins = amount * COINS_PER_GOLD;
  this.state.gold -= amount;
  this.state.coins += coins;
  this.save();
  this.renderExchange();
  this.renderHome();
  this.setExchangeMsg('Você trocou ' + amount + ' ouro por ' + coins + ' moedas.', 'good');
};

App.exchangeCoinsToGold = function () {
  const input = document.getElementById('exCoinsInput');
  let amount = Math.floor(Number(input && input.value));
  if (!Number.isFinite(amount) || amount < COINS_PER_GOLD) {
    this.setExchangeMsg('Informe pelo menos ' + COINS_PER_GOLD + ' moedas.', 'bad');
    return;
  }
  amount -= amount % COINS_PER_GOLD;
  const gold = amount / COINS_PER_GOLD;
  if ((this.state.coins || 0) < amount) {
    this.setExchangeMsg('Moedas insuficientes.', 'bad');
    return;
  }
  this.state.coins -= amount;
  this.state.gold += gold;
  this.save();
  this.renderExchange();
  this.renderHome();
  this.setExchangeMsg('Você trocou ' + amount + ' moedas por ' + gold + ' ouro.', 'good');
};

App.setDevMsg = function (text, cls) {
  const el = document.getElementById('devMsg');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'summon-msg' + (cls ? ' ' + cls : '');
};

App.openDevPanel = function () {
  this.renderDevPanel();
  const m = document.getElementById('devModal');
  if (m) m.classList.remove('hidden');
};

App.closeDevPanel = function () {
  const m = document.getElementById('devModal');
  if (m) m.classList.add('hidden');
};

App.renderDevPanel = function () {
  const gems = document.getElementById('devGems');
  const coins = document.getElementById('devCoins');
  const gold = document.getElementById('devGold');
  if (gems) gems.value = this.state.gems;
  if (coins) coins.value = this.state.coins;
  if (gold) gold.value = this.state.gold || 0;

  const list = document.getElementById('devChances');
  if (list) {
    list.innerHTML = '';
    const chances = this.getWheelChances();
    for (const id of RARITY_ORDER) {
      const r = RARITIES[id];
      const row = document.createElement('label');
      row.className = 'dev-row';
      row.innerHTML =
        '<span style="color:' + r.color + '">' + r.name + '</span>' +
        '<input type="number" min="0" step="any" data-rarity="' + id + '" value="' + chances[id] + '">' +
        '<span class="dev-suffix">%</span>';
      list.appendChild(row);
    }
  }
  this.setDevMsg('', '');
};

App.saveDevValues = function () {
  const readInt = (id) => {
    const el = document.getElementById(id);
    const v = Math.floor(Number(el && el.value));
    return Number.isFinite(v) ? Math.max(0, v) : 0;
  };
  const chances = {};
  const inputs = document.querySelectorAll('#devChances input[data-rarity]');
  inputs.forEach((inp) => {
    const id = inp.dataset.rarity;
    let v = parseFloat(inp.value);
    if (!Number.isFinite(v) || v < 0) v = 0;
    chances[id] = v;
  });
  const total = RARITY_ORDER.reduce((sum, id) => sum + (chances[id] || 0), 0);
  if (!(total > 0)) {
    this.setDevMsg('A soma das chances precisa ser maior que zero.', 'bad');
    return;
  }
  this.state.gems = readInt('devGems');
  this.state.coins = readInt('devCoins');
  this.state.gold = readInt('devGold');
  this.state.wheelChances = chances;
  this.state.wheel = null;
  this.save();
  ensureWheel();
  this.renderHome();
  this.renderDevPanel();
  if (!document.getElementById('screen-summon').classList.contains('hidden')) this.renderSummon();
  this.setDevMsg('Salvo! Total da roleta: ' + total.toLocaleString('pt-BR', { maximumFractionDigits: 6 }) + '%.', 'good');
};

App.resetDevChances = function () {
  this.state.wheelChances = null;
  this.state.wheel = null;
  this.save();
  ensureWheel();
  this.renderHome();
  this.renderDevPanel();
  if (!document.getElementById('screen-summon').classList.contains('hidden')) this.renderSummon();
  this.setDevMsg('Chances restauradas ao padrão.', 'good');
};

App.openRelicAssign = function (relicId) {
  const relic = this.state.relics.find((r) => r.id === relicId);
  if (!relic) return;
  const rar = RARITIES[relic.rarity];
  document.getElementById('relicTitle').textContent = relic.name;
  document.getElementById('relicSub').innerHTML =
    '<span style="color:' + rar.color + '">' + rar.name + '</span> · ' + this.relicModsHtml(relic);

  const list = document.getElementById('relicTowerList');
  list.innerHTML = '';
  const owned = this.state.owned.filter((id) => TOWER_BY_ID[id]);
  if (!owned.length) {
    list.innerHTML = '<div class="empty-note">Voce ainda nao possui torres.</div>';
  }
  for (const id of owned) {
    const def = TOWER_BY_ID[id];
    const defRar = RARITIES[def.rarity];
    const arr = (this.state.relicSlots && this.state.relicSlots[id]) || [];
    const row = document.createElement('div');
    row.className = 'relic-tower-row';
    const slotsHtml = [0, 1].map((i) => {
      const rid = arr[i] != null ? arr[i] : null;
      let label = 'Slot ' + (i + 1) + ': vazio';
      let active = false;
      if (rid === relicId) {
        label = 'Slot ' + (i + 1) + ': ' + relic.name + ' (aqui)';
        active = true;
      } else if (rid != null) {
        const other = this.state.relics.find((r) => r.id === rid);
        label = 'Slot ' + (i + 1) + ': ' + (other ? other.name : '?');
      }
      return '<button class="relic-slot-btn' + (active ? ' active' : '') + '" data-t="' + id + '" data-s="' + i + '">' + label + '</button>';
    }).join('');
    row.innerHTML =
      '<div class="rt-name" style="color:' + defRar.color + '">' + def.name + '</div>' +
      '<div class="rt-slots">' + slotsHtml + '</div>';
    row.querySelectorAll('.relic-slot-btn').forEach((btn) => {
      btn.addEventListener('click', () => App.assignRelic(relicId, btn.dataset.t, parseInt(btn.dataset.s, 10)));
    });
    list.appendChild(row);
  }
  document.getElementById('relicModal').classList.remove('hidden');
};

App.assignRelic = function (relicId, towerId, slot) {
  if (!TOWER_BY_ID[towerId]) return;
  if (!this.state.relicSlots[towerId] || !Array.isArray(this.state.relicSlots[towerId])) {
    this.state.relicSlots[towerId] = [null, null];
  }
  const arr = this.state.relicSlots[towerId];
  if (arr[slot] === relicId) {
    arr[slot] = null;
  } else {
    for (const t of Object.keys(this.state.relicSlots)) {
      const other = this.state.relicSlots[t];
      if (!Array.isArray(other)) continue;
      for (let i = 0; i < other.length; i++) if (other[i] === relicId) other[i] = null;
    }
    arr[slot] = relicId;
  }
  this.save();
  this.renderShop();
  this.renderHome();
  this.openRelicAssign(relicId);
};

App.closeRelicAssign = function () {
  const m = document.getElementById('relicModal');
  if (m) m.classList.add('hidden');
};

/* ---------------------------- Resultados ------------------------------- */

App.showResults = function (data) {
  data = data || {};
  const rewards = data.rewards || { gems: 0, coins: 0, gold: 0 };
  const screen = document.getElementById('screen-results');
  if (screen) screen.style.setProperty('--res-accent', data.win ? '#7fe3b5' : '#ff8b8b');

  document.getElementById('resKicker').textContent = data.win ? 'VITORIA' : 'FIM DE JOGO';
  const title = document.getElementById('resTitle');
  title.textContent = data.title || '';
  title.style.color = data.win ? '#a6f3cf' : '#ffb3b3';
  document.getElementById('resSub').textContent = data.sub || '';

  const rw = document.getElementById('resRewards');
  rw.innerHTML = '';
  const addPill = (label, val) => {
    const p = document.createElement('span');
    p.className = 'pill';
    p.innerHTML = label + ' <b>+' + (val || 0).toLocaleString('pt-BR') + '</b>';
    rw.appendChild(p);
  };
  addPill('Gemas', rewards.gems);
  addPill('Moedas', rewards.coins);
  addPill('Ouro', rewards.gold);

  const dropEl = document.getElementById('resDrop');
  if (data.drop) {
    dropEl.textContent = data.drop;
    dropEl.classList.remove('hidden');
  } else {
    dropEl.classList.add('hidden');
    dropEl.textContent = '';
  }

  const bd = document.getElementById('resBreakdown');
  bd.innerHTML = '';
  if (!data.rows || !data.rows.length) {
    bd.innerHTML = '<div class="empty-note">Nenhum dano registrado nesta partida.</div>';
  } else {
    const head = document.createElement('div');
    head.className = 'res-row head';
    head.innerHTML = '<span>Torre</span><span>Dano</span><span>XP</span><span>Nivel</span>';
    bd.appendChild(head);
    for (const r of data.rows) {
      const row = document.createElement('div');
      row.className = 'res-row';
      row.innerHTML =
        '<span class="res-name" style="color:' + r.color + '">' + r.name +
          '<small>' + r.rarity + '</small></span>' +
        '<span>' + r.damage.toLocaleString('pt-BR') + '</span>' +
        '<span>+' + r.xp.toLocaleString('pt-BR') + '</span>' +
        '<span>Lv' + r.level + (r.gained > 0 ? ' <em>+' + r.gained + '</em>' : '') + '</span>';
      bd.appendChild(row);
    }
  }

  const bb = document.getElementById('resultButtons');
  bb.innerHTML = '';
  for (const b of (data.buttons || [])) {
    const btn = document.createElement('button');
    btn.className = 'btn ' + (b.cls || 'btn-ghost');
    btn.textContent = b.label;
    btn.addEventListener('click', b.onClick);
    bb.appendChild(btn);
  }

  this.showScreen('results');
};

/* ---------------------------- Deck ------------------------------------- */

App.attackTypeLabel = function (tower) {
  if (tower.workshop?.version === 2) return tower.workshop.behavior.tag;
  if (tower.workshop) return ['Único', 'Feixe', 'Cone', 'Ricochete'][tower.workshop.pattern];
  if (tower.income) return 'Farm';
  if (tower.buff) return 'Buff';
  if (tower.slowAura) return 'Slow';
  if (tower.mapDamage) return 'Mapa';
  if (tower.splash > 0) return 'Área';
  if (tower.damage > 0) return 'Único';
  return 'Suporte';
};

App.towerCardEl = function (tower, inDeck, onClick) {
  const rar = RARITIES[tower.rarity];
  const evo = this.getEvoInfo(tower.id);
  const stats = this.getTowerStats(tower);
  let statText;
  if (tower.income) {
    statText = 'Gera <b>' + tower.income + '</b> ouro/onda';
  } else if (tower.buff) {
    statText = 'Alc <b>' + stats.range + '</b> &middot; +' + Math.round(tower.buff.damage * 100) + '% dano';
  } else if (tower.slowAura) {
    statText = 'Alc <b>' + stats.range + '</b> &middot; lento';
  } else {
    statText = 'Dano <b>' + stats.damage + '</b> &middot; Alc <b>' + stats.range + '</b>';
  }
  const el = document.createElement('div');
  el.className = 'tcard' + (inDeck ? ' in-deck' : '');
  el.dataset.dragTower = tower.id;
  el.style.borderLeftColor = rar.color;
  el.style.setProperty('--rar-glow', rar.glow || 'rgba(160,190,255,0.2)');
  el.innerHTML =
    '<div class="tc-art"><canvas class="tc-canvas" width="160" height="78"></canvas></div>' +
    '<div class="tc-top">' +
      '<span class="tc-name">' + tower.name + '</span>' +
      '<span class="tc-rarity" style="color:' + rar.color + '">' + rar.name + '</span>' +
    '</div>' +
    '<div class="tc-stats"><span class="tc-type">' + this.attackTypeLabel(tower) + '</span> ' + statText + '</div>' +
    '<div class="tc-desc">' + (tower.desc || '') + '</div>' +
    '<div class="tc-cost">Custo ' + tower.cost + ' ouro</div>' +
    '<div class="tc-level">Lv <b>' + evo.level + '</b>' +
      '<span class="evo-bar"><i style="width:' + evo.pct + '%"></i></span>' +
    '</div>' +
    '<span class="tc-check">OK</span>';

  const cv = el.querySelector('.tc-canvas');
  const cctx = cv && cv.getContext('2d');
  if (cctx && window.TowerArt) {
    TowerArt.drawDeckCard(cctx, tower, 160, 78, 0, 0, false);
    let rafId = 0;
    let startT = 0;
    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (el.isConnected) TowerArt.drawDeckCard(cctx, tower, 160, 78, 0, 0, false);
    };
    const start = () => {
      if (rafId) return;
      startT = performance.now();
      const tick = (now) => {
        if (!el.isConnected) { rafId = 0; return; }
        const elapsed = (now - startT) / 1000;
        const hp = Math.min(1, elapsed / 0.18);
        TowerArt.drawDeckCard(cctx, tower, 160, 78, elapsed, hp, true);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };
    el.addEventListener('mouseenter', start);
    el.addEventListener('mouseleave', stop);
  }

  if (onClick) el.addEventListener('click', onClick);
  return el;
};

App.toggleDeck = function (id) {
  const i = this.state.deck.indexOf(id);
  if (i >= 0) {
    this.state.deck.splice(i, 1);
  } else {
    if (this.state.deck.length >= DECK_SIZE) return;
    this.state.deck.push(id);
  }
  this.updateDeck();
};

App.placeDeckTower = function (id, targetIndex) {
  if (!this.state.owned.includes(id)) return;
  const deck = this.state.deck;
  const target = Math.min(targetIndex, deck.length);
  const from = deck.indexOf(id);
  if (from === target) return;

  if (target < deck.length) {
    if (from >= 0) deck[from] = deck[target];
    deck[target] = id;
  } else {
    if (from >= 0) deck.splice(from, 1);
    else if (deck.length >= DECK_SIZE) return;
    deck.push(id);
  }
  this.updateDeck();
};

App.updateDeck = function () {
  this.save();
  this.renderDeck();
  this.renderHome();
};

App.renderDeck = function () {
  document.getElementById('deckGems').textContent = this.state.gems;
  document.getElementById('deckCoins').textContent = this.state.coins;
  document.getElementById('deckCount').textContent = this.state.deck.length + '/' + DECK_SIZE;
  document.getElementById('collectionCount').textContent = this.state.owned.length;

  const slotsEl = document.getElementById('deckSlots');
  slotsEl.innerHTML = '';
  for (let i = 0; i < DECK_SIZE; i++) {
    const id = this.state.deck[i];
    const slot = document.createElement('div');
    slot.dataset.deckSlot = i;
    if (id && TOWER_BY_ID[id]) {
      const tower = TOWER_BY_ID[id];
      const rar = RARITIES[tower.rarity];
      const evo = this.getEvoInfo(id);
      slot.className = 'slot filled';
      slot.dataset.dragTower = id;
      slot.style.borderLeftColor = rar.color;
      slot.style.borderLeftWidth = '3px';
      slot.innerHTML =
        '<canvas class="slot-art" width="38" height="38"></canvas>' +
        '<div>' +
          '<div style="font-weight:700;font-size:12.5px">' + tower.name + '</div>' +
          '<div style="font-size:10px;font-weight:700;color:' + rar.color + '">' + rar.name + '</div>' +
          '<div style="font-size:10px;color:#93a4c4">Lv ' + evo.level + '</div>' +
        '</div>';
      const scv = slot.querySelector('.slot-art');
      if (scv && window.TowerArt) TowerArt.drawMiniIcon(scv.getContext('2d'), tower, 38);
      slot.addEventListener('click', () => App.openTowerPopup(id));
    } else {
      slot.className = 'slot';
      slot.textContent = 'Vazio';
    }
    slotsEl.appendChild(slot);
  }

  const grid = document.getElementById('collectionGrid');
  grid.innerHTML = '';
  const owned = this.state.owned
    .map((id) => TOWER_BY_ID[id])
    .filter(Boolean)
    .sort((a, b) => {
      const ra = RARITIES[a.rarity].order;
      const rb = RARITIES[b.rarity].order;
      return ra - rb || a.name.localeCompare(b.name);
    });

  if (owned.length === 0) {
    const note = document.createElement('div');
    note.className = 'empty-note';
    note.textContent = 'Sua colecao esta vazia. Va em INVOCAR e tente a sorte na roleta!';
    grid.appendChild(note);
  }
  for (const tower of owned) {
    const inDeck = this.state.deck.includes(tower.id);
    grid.appendChild(this.towerCardEl(tower, inDeck, () => App.openTowerPopup(tower.id)));
  }

  const playBtn = document.getElementById('btnDeckPlay');
  if (this.pendingStart && !this.canStartWithDeck(this.pendingStart)) {
    playBtn.disabled = true;
    playBtn.textContent = this.pendingStart.mode === 'training' ? 'ESCOLHA AO MENOS 1 TORRE'
      : 'EQUIPE UMA TORRE DE ATAQUE DE ATÉ ' + startingGoldFor(this.pendingStart) + ' OURO';
  } else if (this.state.deck.length < 1) {
    playBtn.disabled = true;
    playBtn.textContent = 'ESCOLHA AO MENOS 1 TORRE';
  } else {
    playBtn.disabled = false;
    let label = 'IR PARA O MAPA';
    if (this.pendingStart) {
      const c = this.pendingStart;
      label = c.mode === 'campaign'
        ? 'JOGAR FASE ' + (c.phase + 1)
        : 'JOGAR ' + (MODES_BY_ID[c.mode] ? MODES_BY_ID[c.mode].name : c.mode);
    }
    playBtn.textContent = label;
  }
};

App.deckPrimary = function () {
  if (this.state.deck.length < 1) return;
  if (this.pendingStart) {
    this.startConfiguredMatch(this.pendingStart);
  } else {
    this.showCampaign();
  }
};

/* ---------------------------- Roleta ----------------------------------- */

const wheelState = { rot: 0, spinning: false };
let wheelCtx = null;
let flashState = null;
let flashLoop = false;

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function rollFeatured() {
  const ids = [];
  const pickN = (rarity, n) => {
    const pool = shuffleArray(TOWERS_BY_RARITY[rarity]);
    for (let i = 0; i < n && i < pool.length; i++) ids.push(pool[i].id);
  };
  pickN('comum', 2);
  pickN('raro', 2);
  for (const r of ['epico', 'lendario', 'mitico', 'mestre', 'lenda', 'secreto', 'divino']) {
    pickN(r, 1);
  }
  ids.sort((a, b) => {
    const ra = RARITIES[TOWER_BY_ID[a].rarity].order;
    const rb = RARITIES[TOWER_BY_ID[b].rarity].order;
    return ra - rb;
  });
  return ids;
}

function ensureWheel() {
  const now = Date.now();
  const w = App.state.wheel;
  if (!w || !Array.isArray(w.slots) || now >= w.refreshAt || w.slots.length !== 11) {
    App.state.wheel = { slots: rollFeatured(), refreshAt: now + WHEEL_REFRESH_MS };
    App.save();
  }
}

function pickRarity() {
  const chances = App.getWheelChances();
  const total = RARITY_ORDER.reduce((sum, id) => sum + (chances[id] || 0), 0);
  if (!(total > 0)) return 'comum';
  let roll = Math.random() * total;
  for (const id of RARITY_ORDER) {
    roll -= (chances[id] || 0);
    if (roll < 0) return id;
  }
  return 'comum';
}

function rollOne() {
  const slots = App.state.wheel.slots;
  const rarity = pickRarity();
  const cands = [];
  for (let i = 0; i < slots.length; i++) {
    const t = TOWER_BY_ID[slots[i]];
    if (t && t.rarity === rarity) cands.push(i);
  }
  if (cands.length === 0) {
    const i = Math.floor(Math.random() * slots.length);
    return { index: i, tower: TOWER_BY_ID[slots[i]] };
  }
  const index = cands[Math.floor(Math.random() * cands.length)];
  return { index, tower: TOWER_BY_ID[slots[index]] };
}

function grantTower(tower) {
  return App.grantTower(tower);
}

function getWheelLayout() {
  const slots = App.state.wheel.slots;
  const counts = {};
  for (const id of slots) {
    const t = TOWER_BY_ID[id];
    if (t) counts[t.rarity] = (counts[t.rarity] || 0) + 1;
  }
  const chances = App.getWheelChances();
  const weights = slots.map((id) => {
    const t = TOWER_BY_ID[id];
    return t ? (chances[t.rarity] || 0) / counts[t.rarity] : 0;
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  const out = [];
  for (let i = 0; i < slots.length; i++) {
    const w = weights[i] / total;
    const start = acc * Math.PI * 2;
    acc += w;
    out.push({ index: i, id: slots[i], start, end: acc * Math.PI * 2 });
  }
  return out;
}

function drawFlash(ctx, cx, cy, R) {
  if (!flashState) return;
  const now = performance.now();
  if (now >= flashState.until) { flashState = null; return; }
  const t = (now - flashState.start) / 1000;
  const pulse = 0.5 + 0.5 * Math.sin(t * flashState.freq * Math.PI * 2);
  const a = flashState.amp * pulse;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.beginPath();
  ctx.arc(cx, cy, R + 18, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(flashState.color, a * 0.45);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = hexToRgba(flashState.color, Math.min(1, a + 0.2));
  ctx.stroke();
  ctx.restore();
}

function drawWheel(rot) {
  const canvas = document.getElementById('wheel');
  if (!wheelCtx) wheelCtx = canvas.getContext('2d');
  const ctx = wheelCtx;
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const R = Math.min(cx, cy) - 24;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!App.state.wheel) return;

  const layout = getWheelLayout();

  ctx.save();
  ctx.shadowColor = 'rgba(255,207,122,0.4)';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
  ctx.fillStyle = '#0b1424';
  ctx.fill();
  ctx.restore();

  const visibleMax = RARITIES.mitico.order;

  for (const entry of layout) {
    const tower = TOWER_BY_ID[entry.id];
    if (!tower) continue;
    const rar = RARITIES[tower.rarity];
    const visible = rar.order <= visibleMax;
    const a0 = rot + entry.start;
    const a1 = rot + entry.end;
    const arc = a1 - a0;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a0, a1);
    ctx.closePath();
    ctx.fillStyle = visible ? hexToRgba(rar.color, 0.18) : hexToRgba('#6b7280', 0.10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (arc > 0.012) {
      ctx.beginPath();
      ctx.arc(cx, cy, R - 5, a0 + arc * 0.06, a1 - arc * 0.06);
      ctx.strokeStyle = visible ? rar.color : '#4b5563';
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    if (visible && arc > 0.10) {
      const mid = rot + (entry.start + entry.end) / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mid);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = rar.color;
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.fillText(tower.name, R - 24, 0);
      ctx.restore();
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fillStyle = '#141f34';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,122,0.4)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText('RODA', cx, cy - 8);
  ctx.fillStyle = '#9db0d2';
  ctx.font = '11px Segoe UI, sans-serif';
  ctx.fillText('DA SORTE', cx, cy + 10);

  drawFlash(ctx, cx, cy, R);

  const topY = cy - R;
  ctx.beginPath();
  ctx.moveTo(cx - 15, topY - 34);
  ctx.lineTo(cx + 15, topY - 34);
  ctx.lineTo(cx, topY + 6);
  ctx.closePath();
  ctx.fillStyle = '#fde047';
  ctx.fill();
  ctx.strokeStyle = '#0b1020';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function flashRarity(rarity) {
  const order = RARITIES[rarity].order;
  const freq = 3 + (order - 5) * 2.5;
  const amp = Math.min(0.9, 0.42 + (order - 5) * 0.14);
  const dur = 2000 + (order - 5) * 550;
  const now = performance.now();
  flashState = { color: RARITIES[rarity].color, start: now, until: now + dur, freq, amp };
  if (!flashLoop) {
    flashLoop = true;
    const loop = () => {
      if (!flashState || performance.now() >= flashState.until) {
        flashState = null;
        flashLoop = false;
        drawWheel(wheelState.rot);
        return;
      }
      drawWheel(wheelState.rot);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

function formatChance(c) {
  return c.toLocaleString('pt-BR', { maximumFractionDigits: 8 }) + '%';
}

function setSummonMsg(text, cls) {
  const el = document.getElementById('summonMsg');
  el.textContent = text || '';
  el.className = 'summon-msg' + (cls ? ' ' + cls : '');
}

function clearResults() {
  const box = document.getElementById('summonResults');
  box.classList.add('hidden');
  box.innerHTML = '';
}

function updateSummonButtons() {
  const g = App.state.gems;
  document.getElementById('btnSummon').disabled = wheelState.spinning || g < SUMMON_COST;
  document.getElementById('btnSummon10').disabled = wheelState.spinning || g < SUMMON_COST * 10;
  document.getElementById('btnSummon20').disabled = wheelState.spinning || g < SUMMON_COST * 20;
}

function refreshSummonResources() {
  document.getElementById('summonGems').textContent = App.state.gems;
  document.getElementById('summonCoins').textContent = App.state.coins;
}

App.renderSummon = function () {
  ensureWheel();
  refreshSummonResources();
  document.getElementById('wheelResult').textContent = '';

  const list = document.getElementById('featuredList');
  list.innerHTML = '';
  const visibleMax = RARITIES.mitico.order;
  for (const id of this.state.wheel.slots) {
    const tower = TOWER_BY_ID[id];
    if (!tower) continue;
    const rar = RARITIES[tower.rarity];
    if (rar.order > visibleMax) continue;
    const row = document.createElement('div');
    row.className = 'feat';
    row.style.borderLeftColor = rar.color;
    row.innerHTML =
      '<span class="fname">' + tower.name + '</span>' +
      '<span class="frar" style="color:' + rar.color + '">' + rar.name + '</span>';
    list.appendChild(row);
  }

  const rates = document.getElementById('ratesList');
  rates.innerHTML = '';
  const effective = this.getWheelChances();
  const total = RARITY_ORDER.reduce((sum, id) => sum + effective[id], 0);
  for (const id of RARITY_ORDER) {
    const r = RARITIES[id];
    const li = document.createElement('li');
    li.innerHTML =
      '<span style="color:' + r.color + '">' + r.name + (r.order > visibleMax ? ' (oculta)' : '') + '</span>' +
      '<span>' + formatChance(total > 0 ? 100 * (effective[id] / total) : (id === 'comum' ? 100 : 0)) + '</span>';
    rates.appendChild(li);
  }

  drawWheel(wheelState.rot);
  updateSummonButtons();
};

function spinToIndex(index, onDone) {
  const layout = getWheelLayout();
  const entry = layout.find((e) => e.index === index) || layout[0];
  const center = (entry.start + entry.end) / 2;
  const base = -Math.PI / 2 - center;
  let target = base;
  const minTarget = wheelState.rot + Math.PI * 2 * 4;
  while (target < minTarget) target += Math.PI * 2;
  const start = wheelState.rot;
  const duration = 2600;
  const t0 = performance.now();

  wheelState.spinning = true;
  updateSummonButtons();

  const frame = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    wheelState.rot = start + (target - start) * eased;
    drawWheel(wheelState.rot);
    if (p < 1) {
      requestAnimationFrame(frame);
    } else {
      wheelState.rot = target % (Math.PI * 2);
      wheelState.spinning = false;
      onDone();
    }
  };
  requestAnimationFrame(frame);
}

function revealSingle(tower, grant) {
  const rar = RARITIES[tower.rarity];
  const resultEl = document.getElementById('wheelResult');
  resultEl.innerHTML =
    'Voce obteve <span style="color:' + rar.color + '">' + tower.name + '</span>' +
    ' <small style="color:' + rar.color + '">(' + rar.name + ')</small>';
  resultEl.style.textShadow = '0 0 18px ' + rar.glow;
  if (grant.dup) setSummonMsg('Duplicada! +' + grant.coins + ' moedas.', 'good');
  else setSummonMsg('Nova torre adicionada a colecao!', 'good');
  App.renderHome();
  refreshSummonResources();
  updateSummonButtons();
}

const conquestState = { raf: 0, start: 0, item: null, mode: 'conquest', towerId: null, pickingSlot: null, slotStops: [] };

App.clearConquestSlotRafs = function () {
  while (conquestState.slotStops.length) {
    const fn = conquestState.slotStops.pop();
    if (fn) fn();
  }
};

App.closeConquest = function () {
  if (conquestState.raf) cancelAnimationFrame(conquestState.raf);
  conquestState.raf = 0;
  this.clearConquestSlotRafs();
  conquestState.mode = 'conquest';
  conquestState.towerId = null;
  conquestState.pickingSlot = null;
  const m = document.getElementById('conquestModal');
  if (m) m.classList.add('hidden');
};

App.updateConquestDeckBtn = function (towerId) {
  const deckBtn = document.getElementById('btnConquestDeck');
  const closeBtn = document.getElementById('btnConquestClose');
  const badgeEl = document.getElementById('cqBadge');
  if (!deckBtn) return;
  if (conquestState.mode !== 'deck' || !towerId) {
    deckBtn.classList.add('hidden');
    if (closeBtn) {
      closeBtn.textContent = 'Continuar';
      closeBtn.className = 'btn btn-green';
    }
    return;
  }
  const inDeck = this.state.deck.includes(towerId);
  const full = this.state.deck.length >= DECK_SIZE;
  deckBtn.classList.remove('hidden');
  if (inDeck) {
    deckBtn.disabled = false;
    deckBtn.textContent = 'Remover do Deck';
    deckBtn.className = 'btn btn-ghost';
    if (badgeEl) badgeEl.textContent = 'EQUIPADA NO DECK';
  } else if (full) {
    deckBtn.disabled = true;
    deckBtn.textContent = 'Deck Cheio (' + DECK_SIZE + '/' + DECK_SIZE + ')';
    deckBtn.className = 'btn btn-ghost';
    if (badgeEl) badgeEl.textContent = 'DETALHES DA TORRE';
  } else {
    deckBtn.disabled = false;
    deckBtn.textContent = 'Colocar no Deck';
    deckBtn.className = 'btn btn-green';
    if (badgeEl) badgeEl.textContent = 'DETALHES DA TORRE';
  }
  if (closeBtn) {
    closeBtn.textContent = 'Fechar';
    closeBtn.className = 'btn btn-ghost';
  }
};

App.renderConquestStats = function (tower) {
  const statsEl = document.getElementById('cqStats');
  if (!statsEl || !tower) return;
  statsEl.innerHTML = '';
  const addStat = (lbl, val) => {
    const s = document.createElement('span');
    s.className = 'pill';
    s.innerHTML = lbl + ' <b>' + val + '</b>';
    statsEl.appendChild(s);
  };
  if (tower.income) addStat('Renda', '+' + tower.income + '/onda');
  else if (tower.buff) addStat('Buff', '+' + Math.round(tower.buff.damage * 100) + '% dano');
  else if (tower.slowAura) addStat('Aura', 'Lentidão ' + Math.round((1 - tower.slowAura.factor) * 100) + '%');
  else {
    const st = this.getTowerStats(tower);
    addStat('Dano', st.damage);
    addStat('Alcance', st.range);
    addStat('Cadência', st.rate + '/s');
  }
  addStat('Nível', this.getTowerLevel(tower.id));
  addStat('Custo', tower.cost + ' ouro');
};

App.attachRelicCanvasPreview = function (el, canvas, relic, w, h) {
  const cctx = canvas && canvas.getContext('2d');
  if (!cctx || !window.RelicArt || !relic) return;
  RelicArt.drawRelicCard(cctx, relic, w, h, 0, 0, false);
  let rafId = 0;
  let startT = 0;
  const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (el.isConnected) RelicArt.drawRelicCard(cctx, relic, w, h, 0, 0, false);
  };
  conquestState.slotStops.push(stop);
  const start = () => {
    if (rafId) return;
    startT = performance.now();
    const tick = (now) => {
      if (!el.isConnected) { rafId = 0; return; }
      const elapsed = (now - startT) / 1000;
      const hp = Math.min(1, elapsed / 0.22);
      RelicArt.drawRelicCard(cctx, relic, w, h, elapsed, hp, true);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  };
  el.addEventListener('mouseenter', start);
  el.addEventListener('mouseleave', stop);
};

App.setTowerPopupRelic = function (towerId, slotIdx, relicId) {
  if (!TOWER_BY_ID[towerId]) return;
  if (!this.state.relicSlots[towerId] || !Array.isArray(this.state.relicSlots[towerId])) {
    this.state.relicSlots[towerId] = [null, null];
  }
  const arr = this.state.relicSlots[towerId];
  if (relicId == null) {
    arr[slotIdx] = null;
  } else {
    for (const t of Object.keys(this.state.relicSlots)) {
      const other = this.state.relicSlots[t];
      if (!Array.isArray(other)) continue;
      for (let i = 0; i < other.length; i++) {
        if (other[i] === relicId) other[i] = null;
      }
    }
    arr[slotIdx] = relicId;
  }
  conquestState.pickingSlot = null;
  this.save();
  const tower = TOWER_BY_ID[towerId];
  if (tower) this.renderConquestStats(tower);
  this.renderTowerPopupRelics(towerId);
  this.renderDeck();
  this.renderHome();
};

App.renderTowerPopupRelics = function (towerId) {
  const wrap = document.getElementById('cqRelics');
  const slotsBox = document.getElementById('cqRelicSlots');
  const pickerBox = document.getElementById('cqRelicPicker');
  if (!wrap || !slotsBox || !pickerBox) return;

  this.clearConquestSlotRafs();
  if (conquestState.mode !== 'deck' || !towerId) {
    wrap.classList.add('hidden');
    return;
  }
  wrap.classList.remove('hidden');
  slotsBox.innerHTML = '';

  const arr = (this.state.relicSlots && this.state.relicSlots[towerId]) || [null, null];
  for (let s = 0; s < 2; s++) {
    const rid = arr[s] != null ? arr[s] : null;
    const relic = rid != null ? this.state.relics.find((r) => r.id === rid) : null;
    const isPicking = conquestState.pickingSlot === s;

    const slotEl = document.createElement('div');
    slotEl.className = 'cqr-slot' + (relic ? ' filled' : '') + (isPicking ? ' active-pick' : '');

    if (relic) {
      const rar = RARITIES[relic.rarity] || { color: '#9ca3af', name: 'Comum' };
      slotEl.style.setProperty('--slot-rar', rar.color);
      slotEl.innerHTML =
        '<div class="cqr-art">' +
          '<canvas class="cqr-canvas" width="210" height="84"></canvas>' +
          '<div class="cqr-specs">' + this.relicModsHtml(relic) + '</div>' +
        '</div>' +
        '<div class="cqr-meta">' +
          '<span class="cqr-name">' + relic.name + '</span>' +
          '<span class="cqr-rar" style="color:' + rar.color + '">' + rar.name + '</span>' +
        '</div>' +
        '<div class="cqr-btns">' +
          '<button type="button" class="cqr-mini-btn cqr-swap">' + (isPicking ? 'Fechar lista' : 'Trocar') + '</button>' +
          '<button type="button" class="cqr-mini-btn danger cqr-remove">Remover</button>' +
        '</div>';
      const cv = slotEl.querySelector('.cqr-canvas');
      this.attachRelicCanvasPreview(slotEl, cv, relic, 210, 84);
      slotEl.querySelector('.cqr-art').addEventListener('click', () => {
        conquestState.pickingSlot = (conquestState.pickingSlot === s ? null : s);
        App.renderTowerPopupRelics(towerId);
      });
      slotEl.querySelector('.cqr-swap').addEventListener('click', (e) => {
        e.stopPropagation();
        conquestState.pickingSlot = (conquestState.pickingSlot === s ? null : s);
        App.renderTowerPopupRelics(towerId);
      });
      slotEl.querySelector('.cqr-remove').addEventListener('click', (e) => {
        e.stopPropagation();
        App.setTowerPopupRelic(towerId, s, null);
      });
    } else {
      slotEl.innerHTML =
        '<div class="cqr-slot-empty">' +
          '<b>+</b>' +
          '<span>Slot ' + (s + 1) + ' · Vazio</span>' +
          '<span style="font-size:9.5px;opacity:0.8">Clique para equipar</span>' +
        '</div>';
      slotEl.addEventListener('click', () => {
        conquestState.pickingSlot = (conquestState.pickingSlot === s ? null : s);
        App.renderTowerPopupRelics(towerId);
      });
    }
    slotsBox.appendChild(slotEl);
  }

  if (conquestState.pickingSlot == null) {
    pickerBox.classList.add('hidden');
    pickerBox.innerHTML = '';
    return;
  }

  const slotNum = conquestState.pickingSlot;
  pickerBox.classList.remove('hidden');
  pickerBox.innerHTML =
    '<div class="cqr-picker-head">' +
      '<span>Escolha uma relíquia para o Slot ' + (slotNum + 1) + '</span>' +
      '<button type="button" class="cqr-mini-btn" style="flex:none" id="btnCloseRelicPick">Fechar</button>' +
    '</div>' +
    '<div class="cqr-picker-grid" id="cqRelicPickerGrid"></div>';
  pickerBox.querySelector('#btnCloseRelicPick').addEventListener('click', () => {
    conquestState.pickingSlot = null;
    App.renderTowerPopupRelics(towerId);
  });

  const grid = pickerBox.querySelector('#cqRelicPickerGrid');
  const sortedRelics = this.state.relics.slice().sort((a, b) => {
    const ra = (RARITIES[a.rarity] && RARITIES[a.rarity].order) || 0;
    const rb = (RARITIES[b.rarity] && RARITIES[b.rarity].order) || 0;
    return rb - ra || a.name.localeCompare(b.name);
  });

  if (!sortedRelics.length) {
    grid.innerHTML =
      '<div class="empty-note" style="padding:14px 8px">' +
        'Nenhuma relíquia no inventário ainda. Visite a <b>Loja de Relíquias</b> para comprar!' +
      '</div>';
    return;
  }

  const currentRid = arr[slotNum];
  for (const r of sortedRelics) {
    const rar = RARITIES[r.rarity] || { color: '#9ca3af', name: 'Comum' };
    const where = this.relicEquippedOn(r.id);
    let sub = 'Livre';
    if (where) {
      if (where.towerId === towerId && where.slot === slotNum) sub = 'Equipada neste slot';
      else {
        const wt = TOWER_BY_ID[where.towerId];
        sub = 'Em ' + (wt ? wt.name : where.towerId) + ' (slot ' + (where.slot + 1) + ')';
      }
    }
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'cqr-pick-card' + (r.id === currentRid ? ' equipped-here' : '');
    card.style.setProperty('--slot-rar', rar.color);
    card.innerHTML =
      '<div class="cqr-pick-art">' +
        '<canvas width="160" height="68"></canvas>' +
        '<div class="cqr-specs">' + this.relicModsHtml(r) + '</div>' +
      '</div>' +
      '<div class="cqr-pick-name" style="color:' + rar.color + '">' + r.name + '</div>' +
      '<div class="cqr-pick-sub">' + sub + '</div>';
    const cv = card.querySelector('canvas');
    this.attachRelicCanvasPreview(card, cv, r, 160, 68);
    card.addEventListener('click', () => {
      App.setTowerPopupRelic(towerId, slotNum, r.id === currentRid ? null : r.id);
    });
    grid.appendChild(card);
  }
};

App.showConquestItem = function (item, customBadge) {
  if (!item || !item.tower) return;
  const tower = item.tower;
  const rar = RARITIES[tower.rarity] || { color: '#9ca3af', glow: 'rgba(156,163,175,0.35)', name: 'Comum' };
  const panel = document.querySelector('#conquestModal .conquest-panel');
  if (panel) {
    panel.style.setProperty('--cq-color', rar.color);
    panel.style.setProperty('--cq-glow', rar.glow);
  }
  const badgeEl = document.getElementById('cqBadge');
  if (badgeEl) {
    if (customBadge) badgeEl.textContent = customBadge;
    else if (item.isNew) badgeEl.textContent = 'NOVA TORRE CONQUISTADA!';
    else badgeEl.textContent = 'DUPLICADA · +' + (item.coins || 0) + ' MOEDAS';
  }
  document.getElementById('cqTitle').textContent = tower.name;
  document.getElementById('cqSub').textContent = rar.name + ' · ' + this.attackTypeLabel(tower);
  document.getElementById('cqDesc').textContent = tower.desc || '';

  this.renderConquestStats(tower);

  conquestState.item = item;
  conquestState.start = performance.now();
};

App.startConquestCanvasLoop = function () {
  const modal = document.getElementById('conquestModal');
  const canvas = document.getElementById('conquestCanvas');
  const cctx = canvas && canvas.getContext('2d');
  if (conquestState.raf) cancelAnimationFrame(conquestState.raf);
  const tick = (now) => {
    if (!modal || modal.classList.contains('hidden')) {
      conquestState.raf = 0;
      return;
    }
    if (cctx && window.TowerArt && conquestState.item) {
      const elapsed = (now - conquestState.start) / 1000;
      TowerArt.drawConquestFrame(cctx, conquestState.item.tower, canvas.width, canvas.height, elapsed);
    }
    conquestState.raf = requestAnimationFrame(tick);
  };
  conquestState.raf = requestAnimationFrame(tick);
};

App.openTowerPopup = function (towerId) {
  const tower = TOWER_BY_ID[towerId];
  if (!tower) return;
  conquestState.mode = 'deck';
  conquestState.towerId = towerId;
  conquestState.pickingSlot = null;

  const strip = document.getElementById('cqStrip');
  if (strip) {
    strip.innerHTML = '';
    strip.classList.add('hidden');
  }

  this.showConquestItem({ tower, isNew: false, count: 1 }, 'DETALHES DA TORRE');
  this.updateConquestDeckBtn(towerId);
  this.renderTowerPopupRelics(towerId);

  const modal = document.getElementById('conquestModal');
  if (modal) modal.classList.remove('hidden');
  this.startConquestCanvasLoop();
};

App.openConquest = function (items, opts) {
  if (!items || !items.length) return;
  opts = opts || {};
  conquestState.mode = 'conquest';
  conquestState.towerId = null;
  conquestState.pickingSlot = null;
  this.clearConquestSlotRafs();
  const relWrap = document.getElementById('cqRelics');
  if (relWrap) relWrap.classList.add('hidden');
  this.updateConquestDeckBtn(null);

  const sorted = items.slice().sort((a, b) => {
    const ra = (RARITIES[a.tower.rarity] && RARITIES[a.tower.rarity].order) || 0;
    const rb = (RARITIES[b.tower.rarity] && RARITIES[b.tower.rarity].order) || 0;
    if (rb !== ra) return rb - ra;
    return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
  });

  const strip = document.getElementById('cqStrip');
  strip.innerHTML = '';
  if (sorted.length > 1) {
    strip.classList.remove('hidden');
    sorted.forEach((it, idx) => {
      const rar = RARITIES[it.tower.rarity] || { color: '#9ca3af' };
      const chip = document.createElement('button');
      chip.className = 'cq-chip' + (idx === 0 ? ' active' : '');
      chip.style.setProperty('--cq-color', rar.color);
      const sub = it.isNew ? 'NOVO!' : (it.count > 1 ? 'x' + it.count : '+' + (it.coins || 0) + 'm');
      chip.innerHTML =
        '<canvas width="34" height="34"></canvas>' +
        '<span class="cqc-name" style="color:' + rar.color + '">' + it.tower.name + '</span>' +
        '<span class="cqc-sub">' + sub + '</span>';
      const cv = chip.querySelector('canvas');
      if (cv && window.TowerArt) TowerArt.drawMiniIcon(cv.getContext('2d'), it.tower, 34);
      chip.addEventListener('click', () => {
        strip.querySelectorAll('.cq-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        App.showConquestItem(it);
      });
      strip.appendChild(chip);
    });
  } else {
    strip.classList.add('hidden');
  }

  this.showConquestItem(sorted[0], opts.badge);
  const modal = document.getElementById('conquestModal');
  modal.classList.remove('hidden');
  this.startConquestCanvasLoop();
};

App.performSummon = function () {
  if (wheelState.spinning) return;
  if (this.state.gems < SUMMON_COST) {
    setSummonMsg('Gemas insuficientes!', 'bad');
    return;
  }
  ensureWheel();
  clearResults();

  const { index, tower } = rollOne();
  this.state.gems -= SUMMON_COST;
  this.state.summons += 1;
  const grant = grantTower(tower);
  this.save();

  refreshSummonResources();
  setSummonMsg('Invocando...', '');
  document.getElementById('wheelResult').textContent = '';
  spinToIndex(index, () => {
    revealSingle(tower, grant);
    if (RARITIES[tower.rarity].order > RARITIES.mitico.order) flashRarity(tower.rarity);
    setTimeout(() => {
      App.openConquest([{ tower, isNew: !grant.dup, coins: grant.coins, count: 1 }]);
    }, 280);
  });
};

App.performMulti = function (n) {
  if (wheelState.spinning) return;
  const cost = n * SUMMON_COST;
  if (this.state.gems < cost) {
    setSummonMsg('Gemas insuficientes para ' + n + 'x (' + cost + ').', 'bad');
    return;
  }
  ensureWheel();
  clearResults();

  this.state.gems -= cost;
  this.state.summons += n;

  const results = [];
  let best = null;
  for (let i = 0; i < n; i++) {
    const { tower } = rollOne();
    const grant = grantTower(tower);
    results.push({ tower, grant });
    if (!best || RARITIES[tower.rarity].order > RARITIES[best.rarity].order) best = tower;
  }
  this.save();
  refreshSummonResources();
  updateSummonButtons();
  document.getElementById('wheelResult').textContent = '';

  const box = document.getElementById('summonResults');
  box.classList.remove('hidden');
  box.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'sr-head';
  head.textContent = n + ' invocacoes';
  box.appendChild(head);

  const agg = new Map();
  for (const r of results) {
    const k = r.tower.id;
    if (!agg.has(k)) agg.set(k, { tower: r.tower, count: 0, coins: 0, isNew: false });
    const a = agg.get(k);
    a.count += 1;
    if (!r.grant.dup) a.isNew = true;
    if (r.grant.dup) a.coins += r.grant.coins;
  }
  for (const a of agg.values()) {
    const rar = RARITIES[a.tower.rarity];
    const row = document.createElement('div');
    row.className = 'sr-row';
    const extra = (a.count > 1 ? 'x' + a.count + ' ' : '') + (a.coins ? '+' + a.coins + ' moedas' : '');
    row.innerHTML =
      '<span style="color:' + rar.color + '">' + a.tower.name + '</span>' +
      '<span class="sr-extra">' + extra + '</span>';
    box.appendChild(row);
  }

  setSummonMsg(n + ' invocacoes concluidas!', 'good');
  App.renderHome();
  if (best && RARITIES[best.rarity].order > RARITIES.mitico.order) flashRarity(best.rarity);
  App.openConquest(Array.from(agg.values()));
};

/* ---------------------------- Timer da roleta -------------------------- */

App.tickWheel = function () {
  if (!this.state.wheel) return;
  const remaining = Math.max(0, this.state.wheel.refreshAt - Date.now());
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  const el = document.getElementById('refreshTimer');
  if (el) el.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');

  if (remaining <= 0 && !wheelState.spinning) {
    ensureWheel();
    if (!document.getElementById('screen-summon').classList.contains('hidden')) {
      this.renderSummon();
    }
    setSummonMsg('A roleta foi renovada!', 'good');
  }
};

/* ---------------------------- Inicialização ---------------------------- */

App.init = function () {
  this.load();
  this.ensureShop();
  this.renderHome();

  const deckScreen = document.getElementById('screen-deck');
  const deckSlots = document.getElementById('deckSlots');
  let highlightedSlot = null;
  function highlightSlot(slot) {
    if (highlightedSlot === slot) return;
    highlightedSlot?.classList.remove('deck-drop-target');
    highlightedSlot = slot;
    highlightedSlot?.classList.add('deck-drop-target');
  }
  TowerDrag.bind(deckScreen, {
    canDrag: () => !deckScreen.classList.contains('hidden'),
    locate: (tower, hit) => {
      const hover = hit?.closest('[data-deck-slot]');
      const length = this.state.deck.length;
      const openSpace = length < DECK_SIZE && hit?.closest('.deck-panel');
      const index = hover ? Math.min(Number(hover.dataset.deckSlot), length) : openSpace ? length : null;
      highlightSlot(index === null ? null : deckSlots.children[index]);
      return index;
    },
    clear: () => highlightSlot(null),
    drop: (tower, index) => this.placeDeckTower(tower.id, index)
  });

  document.getElementById('btnPlay').addEventListener('click', () => App.showCampaign());
  document.getElementById('btnModes').addEventListener('click', () => App.showModes());
  document.getElementById('btnDeck').addEventListener('click', () => {
    App.pendingStart = null;
    App.showScreen('deck');
    App.renderDeck();
  });
  document.getElementById('btnOpenSummon').addEventListener('click', () => {
    App.showScreen('summon');
    App.renderSummon();
  });
  const btnShop = document.getElementById('btnShop');
  if (btnShop) btnShop.addEventListener('click', () => {
    App.showScreen('shop');
    App.renderShop();
  });
  const btnExchange = document.getElementById('btnExchange');
  if (btnExchange) btnExchange.addEventListener('click', () => App.showExchange());
  document.getElementById('btnSettings').addEventListener('click', () => this.showSettings());
  document.getElementById('btnPauseSettings').addEventListener('click', () => this.showSettings(true));
  document.getElementById('btnSettingsBack').addEventListener('click', () => this.closeSettings());
  for (const input of document.querySelectorAll('[data-volume]')) {
    const output = input.closest('.volume-row').querySelector('output');
    input.addEventListener('input', () => {
      GameAudio.setVolume(input.dataset.volume, input.valueAsNumber);
      output.textContent = `${input.value}%`;
    });
  }
  for (const button of document.querySelectorAll('[data-audio-preview]')) {
    button.addEventListener('click', () => GameAudio.preview(button.dataset.audioPreview));
  }

  const resetDialog = document.getElementById('resetProgressDialog');
  const resetError = document.getElementById('resetProgressError');
  document.getElementById('btnResetProgress').addEventListener('click', () => {
    resetError.textContent = '';
    resetDialog.showModal();
  });
  document.getElementById('btnCancelResetProgress').addEventListener('click', () => resetDialog.close());
  document.getElementById('btnConfirmResetProgress').addEventListener('click', () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      resetError.textContent = 'Não foi possível apagar o progresso salvo neste navegador.';
      return;
    }
    window.location.reload();
  });
  window.addEventListener('storage', event => {
    if (event.key === SAVE_KEY && event.newValue === null) window.location.reload();
  });

  const btnExGold = document.getElementById('btnExGoldToCoins');
  if (btnExGold) btnExGold.addEventListener('click', () => App.exchangeGoldToCoins());
  const btnExCoins = document.getElementById('btnExCoinsToGold');
  if (btnExCoins) btnExCoins.addEventListener('click', () => App.exchangeCoinsToGold());

  const btnDev = document.getElementById('btnDev');
  if (btnDev) btnDev.addEventListener('click', () => App.openDevPanel());
  const btnDevSave = document.getElementById('btnDevSave');
  if (btnDevSave) btnDevSave.addEventListener('click', () => App.saveDevValues());
  const btnDevReset = document.getElementById('btnDevReset');
  if (btnDevReset) btnDevReset.addEventListener('click', () => App.resetDevChances());
  const btnDevCancel = document.getElementById('btnDevCancel');
  if (btnDevCancel) btnDevCancel.addEventListener('click', () => App.closeDevPanel());
  document.querySelectorAll('[data-home]').forEach((btn) => {
    btn.addEventListener('click', () => App.goHome());
  });
  document.getElementById('btnDeckPlay').addEventListener('click', () => App.deckPrimary());
  document.getElementById('btnSummon').addEventListener('click', () => App.performSummon());
  document.getElementById('btnSummon10').addEventListener('click', () => App.performMulti(10));
  document.getElementById('btnSummon20').addEventListener('click', () => App.performMulti(20));
  document.getElementById('btnDiffCancel').addEventListener('click', () => App.hideDifficulty());

  const btnRaidCancel = document.getElementById('btnRaidCancel');
  if (btnRaidCancel) btnRaidCancel.addEventListener('click', () => App.hideRaidSelect());
  const exHpRange = document.getElementById('exHpRange');
  if (exHpRange) exHpRange.addEventListener('input', () => {
    App.extractionUI.startHp = Number(exHpRange.value) || 1;
    App.renderExtractionSelect();
  });
  const exGrowthRange = document.getElementById('exGrowthRange');
  if (exGrowthRange) exGrowthRange.addEventListener('input', () => {
    App.extractionUI.growth = Number(exGrowthRange.value) || 0;
    App.renderExtractionSelect();
  });
  const btnExtractionStart = document.getElementById('btnExtractionStart');
  if (btnExtractionStart) btnExtractionStart.addEventListener('click', () => App.confirmExtraction());
  const btnExtractionCancel = document.getElementById('btnExtractionCancel');
  if (btnExtractionCancel) btnExtractionCancel.addEventListener('click', () => App.hideExtractionSelect());
  const btnRelicCancel = document.getElementById('btnRelicCancel');
  if (btnRelicCancel) btnRelicCancel.addEventListener('click', () => App.closeRelicAssign());
  const btnConquestDeck = document.getElementById('btnConquestDeck');
  if (btnConquestDeck) btnConquestDeck.addEventListener('click', () => {
    if (!conquestState.towerId) return;
    App.toggleDeck(conquestState.towerId);
    App.updateConquestDeckBtn(conquestState.towerId);
  });
  const btnConquestClose = document.getElementById('btnConquestClose');
  if (btnConquestClose) btnConquestClose.addEventListener('click', () => App.closeConquest());
  const conquestModal = document.getElementById('conquestModal');
  if (conquestModal) conquestModal.addEventListener('click', (e) => {
    if (e.target === conquestModal) App.closeConquest();
  });

  const btnDeckPreview = document.getElementById('homeDeckPreview');
  if (btnDeckPreview) {
    const openDeck = () => {
      App.pendingStart = null;
      App.showScreen('deck');
      App.renderDeck();
    };
    btnDeckPreview.addEventListener('click', openDeck);
    btnDeckPreview.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDeck(); }
    });
  }
  document.querySelectorAll('#homeWorldTabs .hw-tab').forEach((btn) => {
    btn.addEventListener('click', () => homeArena.setWorld(Number(btn.dataset.world), true));
  });
  homeArena.start();

  setInterval(() => App.tickWheel(), 1000);
  setInterval(() => App.tickShop(), 1000);
};

App.init();
