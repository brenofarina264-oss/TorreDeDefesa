'use strict';

const SAVE_KEY = 'td_save_v4';
const SUMMON_COST = 100;
const DECK_SIZE = 6;
const WHEEL_REFRESH_MS = 10 * 60 * 1000;
const PHASES_PER_WORLD = 6;
const ORIGINAL_WORLD_COUNT = 5;
const EXTRACTION_UNLOCK_WORLD_COUNT = 6;
const WAVES_PER_PHASE = 15;
const RAID_WAVES = 10;
const EXTRACTION_WAVES = 50;
const EXTRACTION_START_HP_MAX = 100;
const EXTRACTION_GROWTH_MAX = 200;
const EXTRACTION_STANDARD_HP = 12;
const EXTRACTION_STANDARD_GROWTH = 30;
const EXTRACTION_GUARDIAN_WAVES = [10, 20, 30, 40, 45, 50];
const EVO_MAX_LEVEL = 230;
const ORIGINAL_TOWER_CAP = 100;
const BALANCE_VERSION = 2;

const SHINY_CHANCE_PERCENT = 0.5;
const SHINY_DAMAGE_MULT = 2;
const SHINY_XP_MULT = 2;

const RARITY_DPS = {
  comum: 25, raro: 46, epico: 84, lendario: 275,
  mitico: 1120, mestre: 2460, lenda: 5400, secreto: 10400, divino: 18200,
  rei: 2250, celestial: 22000
};

const LEGACY_XP_START = {
  comum: 100, raro: 200, epico: 800, lendario: 2000,
  mitico: 5000, mestre: 9000, lenda: 14000, secreto: 20000, divino: 30000,
  rei: 5000, celestial: 30000
};

// Curva usada pela versao 1 (balanceVersion 1). Mantida apenas para migrar
// saves antigos preservando o nivel das cartas.
const LEGACY_V1_XP_START = {
  comum: 112, raro: 172, epico: 240, lendario: 325,
  mitico: 420, mestre: 535, lenda: 665, secreto: 810, divino: 980,
  rei: 520, celestial: 1050
};

// Custo base de XP por nivel. A curva cresce como nivel^1.25, entao os
// primeiros niveis sao rapidos e os ultimos ficam progressivamente mais caros.
// Referencia: ~2000 XP levam uma carta comum do nivel 1 ao 5.
const RARITY_XP_START = {
  comum: 150, raro: 178, epico: 212, lendario: 254,
  mitico: 304, mestre: 364, lenda: 436, secreto: 522, divino: 620,
  rei: 235, celestial: 656
};

// Variacao de dificuldade por fase (6 fases por mundo). Fases com multiplicador
// menor sao mais tranquilas e rendem menos gemas; as maiores sao mais duras e
// recompensam melhor. A ultima fase de cada mundo e o boss.
const PHASE_THREAT = [0.9, 1.08, 0.96, 1.18, 1.02, 1.32];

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
    mobScale: 1.65, bossHp: 116000, bossArmor: 0.34, bossSpeed: 29, summonInterval: 2.65,
    crystals: 10, startingGold: 650, waveGold: 28,
    gems: 100, coins: 95, gold: 180, repeatReward: 0.27,
    drop: 'rei01', dropChance: 1,
    desc: 'O Colosso comanda a defesa da Terra e invoca lacaios na onda final.'
  },
  universo: {
    id: 'universo', name: 'Universo', color: '#a78bfa',
    mobScale: 2.55, bossHp: 940000, bossArmor: 0.39, bossSpeed: 31, summonInterval: 1.95,
    crystals: 24, startingGold: 1450, waveGold: 52,
    gems: 210, coins: 220, gold: 420, repeatReward: 0.42,
    drop: 'cel01', dropChance: 0.14,
    desc: 'Enfrente planetas e inimigos blindados. O chefe invoca reforços durante a onda final.'
  },
  estelar: {
    id: 'estelar', name: 'Estelar', color: '#38bdf8',
    mobScale: 5.2, bossHp: 1900000, bossArmor: 0.44, bossSpeed: 34, summonInterval: 1.6,
    crystals: 48, startingGold: 3200, waveGold: 110,
    gems: 520, coins: 500, gold: 1100, repeatReward: 0.50, xpMult: 3,
    dropChance: 0.4, relicDrop: 'boneco',
    desc: 'Cerca de 2× a Raid Universo. Não dropa torre: entrega uma relíquia ofensiva sem desvantagens.'
  },
  caos: {
    id: 'caos', name: 'Caos', color: '#f43f5e',
    mobScale: 12.0, bossHp: 4700000, bossArmor: 0.49, bossSpeed: 37, summonInterval: 1.3,
    crystals: 80, startingGold: 5200, waveGold: 180,
    gems: 900, coins: 850, gold: 2200, repeatReward: 0.55, xpMult: 6,
    dropChance: 0.4, relicDrop: 'cadencia',
    desc: 'Cerca de 5× a Raid Universo. Não dropa torre: entrega uma relíquia de cadência sem desvantagens.'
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

/* Reliquias exclusivas das novas raids: apenas buffs, sem desvantagens. */
const RAID_RELIC_DROPS = {
  boneco: { id: 'raid_boneco', name: 'Núcleo do Boneco', rarity: 'divino', raidOnly: true, mods: [{ stat: 'damage', value: 1 }] },
  cadencia: { id: 'raid_cadencia', name: 'Selo do Boneco', rarity: 'divino', raidOnly: true, mods: [{ stat: 'rate', value: 0.75 }] }
};
for (const def of Object.values(RAID_RELIC_DROPS)) RELIC_CATALOG.push(def);

/* Loja rotativa: min 4, max 16, +4 a cada 10 minutos */
const SHOP_REFRESH_MS = 10 * 60 * 1000;
const FOODS = [
  { id: 'apple', name: 'Maçã', icon: '🍎', xp: 150, price: 24, stock: 96, color: '#ffa4ab' },
  { id: 'bread', name: 'Pão', icon: '🍞', xp: 400, price: 54, stock: 72, color: '#ffd49a' },
  { id: 'soup', name: 'Sopa', icon: '🥣', xp: 950, price: 108, stock: 48, color: '#93e8c6' },
  { id: 'roast', name: 'Assado', icon: '🍗', xp: 2100, price: 192, stock: 32, color: '#f1b095' },
  { id: 'feast', name: 'Banquete', icon: '🍱', xp: 4200, price: 330, stock: 20, color: '#cbb3ff' },
  { id: 'supreme', name: 'Bolo Supremo', icon: '🎂', xp: 12000, price: 870, stock: 10, color: '#ffda84' },
  { id: 'stew', name: 'Ensopado Estelar', icon: '🍲', xp: 26000, price: 1800, stock: 6, color: '#8fd3ff' },
  { id: 'ambrosia', name: 'Ambrósia', icon: '🍯', xp: 56000, price: 3600, stock: 4, color: '#ffe08a' },
  { id: 'eclipse', name: 'Essência do Eclipse', icon: '🌘', xp: 135000, price: 8800, stock: 3, color: '#f0a2ce' }
];
const FOOD_BY_ID = Object.fromEntries(FOODS.map((food) => [food.id, food]));
const DAILY_CONTRACTS = [
  { id: 'campaign', name: 'Vença 2 fases da campanha', goal: 2, gems: 60 },
  { id: 'endless', name: 'Conclua 20 ondas no Infinito', goal: 20, gems: 90 },
  { id: 'raid', name: 'Vença uma Raid', goal: 1, gems: 150 }
];
const DAILY_CONTRACT_BY_ID = Object.fromEntries(DAILY_CONTRACTS.map((contract) => [contract.id, contract]));
const SHOP_MIN = 4;
const SHOP_MAX = 16;
const SHOP_BATCH = 4;
const EXCHANGE_OFFERS = {
  coins: { from: 'gold', to: 'coins', cost: 10, reward: 1 },
  gold: { from: 'coins', to: 'gold', cost: 1, reward: 10 },
  crystals: { from: 'coins', to: 'crystals', cost: 10000, reward: 1 },
  gems: { from: 'coins', to: 'gems', cost: 100, reward: 1 }
};
const EXCHANGE_LABELS = { gold: 'ouro', coins: 'moedas', crystals: 'cristais', gems: 'gemas' };

const WORLDS = [
  { name: 'Mundo 1 - Gelo', short: 'Gelo', accent: '#7dd3fc', bg: '#081426', road1: '#243c52', road2: '#33566f', boss: 'Pé Grande', bossColor: '#bae6fd', hpMult: 1, startGold: 205 },
  { name: 'Mundo 2 - Vulcão', short: 'Vulcão', accent: '#fb923c', bg: '#1a0d0a', road1: '#4a241a', road2: '#6b3424', boss: 'Dragão do Vulcão', bossColor: '#ef4444', hpMult: 1.58, startGold: 300 },
  { name: 'Mundo 3 - Floresta', short: 'Floresta', accent: '#4ade80', bg: '#07140c', road1: '#1f3f26', road2: '#2f5a33', boss: 'Ent Ancião', bossColor: '#22c55e', hpMult: 2.45, startGold: 425 },
  { name: 'Mundo 4 - Deserto', short: 'Deserto', accent: '#facc15', bg: '#161207', road1: '#4a3d1a', road2: '#6b5924', boss: 'Escorpião Rei', bossColor: '#f59e0b', hpMult: 5.2, startGold: 640, bossScale: 1.18,
    vanguard: ['runner', 'armored', 'tank'], midBossLives: 6 },
  { name: 'Mundo 5 - Cosmos', short: 'Cosmos', accent: '#a78bfa', bg: '#0d0a1a', road1: '#2f2450', road2: '#3f3270', boss: 'Devorador de Mundos', bossColor: '#c026d3', hpMult: 16.5, startGold: 1160, bossScale: 1.15,
    vanguard: ['armored', 'regen', 'splitter'], midBossLives: 8, recommendedDeck: 'Leve uma torre Mítica ou o Rei Soberano da Raid Terra.' },
  { name: 'Mundo 6 - Abismo', short: 'Abismo', accent: '#63e4df', bg: '#08272e', road1: '#235b60', road2: '#3b777a', boss: 'Leviatã do Abismo', bossColor: '#43e6c4', hpMult: 29, startGold: 1500, bossScale: 2,
    phaseRewardMult: 1.35, chest: { gems: 520, coins: 230, crystals: 36 },
    vanguard: ['runner', 'regen', 'splitter'], phases: ['Recife das Lanternas', 'Fenda das Correntes', 'Conchas da Fossa', 'Portões Afogados', 'Jardim de Coral', 'Trono do Leviatã'] },
  { name: 'Mundo 7 - Forja', short: 'Forja', accent: '#ffc782', bg: '#241e1a', road1: '#6b5340', road2: '#846d53', boss: 'Titã da Forja', bossColor: '#fb9b54', hpMult: 58, startGold: 1750, bossScale: 2.45,
    phaseRewardMult: 1.8, chest: { gems: 900, coins: 430, crystals: 65 },
    vanguard: ['armored', 'tank', 'healer'], phases: ['Caldeiras de Latão', 'Passagem das Engrenagens', 'Prensas de Ferro', 'Galeria das Fornalhas', 'Pátio dos Martelos', 'Coração da Forja'] },
  { name: 'Mundo 8 - Aurora', short: 'Aurora', accent: '#fde1ad', bg: '#223046', road1: '#4a5f7c', road2: '#6b78a0', boss: 'Sentinela da Aurora', bossColor: '#ffe1a0', hpMult: 140, startGold: 2550, bossScale: 3.14,
    mustDefeatBoss: true, recommendedDeck: 'Leve uma torre Secreta ou Divina', waveGold: 80,
    phaseRewardMult: 3, phaseCrystals: 12, bossCrystals: 32, chest: { gems: 2000, coins: 850, crystals: 140 },
    vanguard: ['runner', 'healer', 'armored'], phases: ['Relógio do Amanhecer', 'Torres suspensas', 'Ponte Celeste', 'Obeliscos de Mármore', 'Jardins do Sol', 'Cidadela da Aurora'] },
  { name: 'Mundo 9 - Eclipse', short: 'Eclipse', accent: '#ffa6d5', bg: '#171026', road1: '#452747', road2: '#664360', boss: 'Guardião do Eclipse', bossColor: '#ff97c8', hpMult: 900, startGold: 3100, bossScale: 2.55,
    mustDefeatBoss: true, recommendedDeck: 'Recomendado: Divino de nível 100 ou mais com passiva Anômala e torres de apoio.', waveGold: 220, xpMult: 5,
    phaseRewardMult: 9, phaseCrystals: 28, bossCrystals: 85, chest: { gems: 8000, coins: 3200, crystals: 420 },
    midBossLives: 10, vanguard: ['armored', 'tank', 'healer', 'regen'], phases: ['Portões da Penumbra', 'Vale das Sombras', 'Observatório Partido', 'Coroa de cinzas', 'Maré Obscura', 'Trono do Eclipse'] }
];

const DIFFICULTIES = [
  { id: 'normal', name: 'Normal', reward: 1, evo: 1, hp: 1, speed: 1, lives: 20, color: '#4ade80', desc: 'Recompensas padrão' },
  { id: 'dificil', name: 'Difícil', reward: 1.35, evo: 1.12, hp: 1.3, speed: 1.04, lives: 18, color: '#facc15', desc: '1,35× recompensas · 18 vidas' },
  { id: 'extremo', name: 'Extremo', reward: 1.75, evo: 1.28, hp: 1.68, speed: 1.09, lives: 15, color: '#f97316', desc: '1,75× recompensas · 15 vidas' },
  { id: 'hardcore', name: 'Hardcore', reward: 0, evo: 1.65, hp: 2.15, speed: 1.15, lives: 12, color: '#ef4444', desc: '1,65× XP · 12 vidas · sem moedas, ouro ou gemas permanentes' }
];
const DIFFICULTIES_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));
const DIFF_RANK = { normal: 1, dificil: 2, extremo: 3, hardcore: 4 };
const EXTRACTION_DIFFICULTIES = [
  ...DIFFICULTIES.filter(d => d.id !== 'hardcore').map(d => ({ ...d, crystalBonus: (DIFF_RANK[d.id] - 1) * 4 })),
  { id: 'pesadelo', name: 'Pesadelo', reward: 2.4, evo: 1.55, hp: 2.15, speed: 1.16, lives: 12, crystalBonus: 15, color: '#fb7185' },
  { id: 'olimpo', name: 'Olimpo', reward: 3.3, evo: 1.9, hp: 2.7, speed: 1.23, lives: 9, crystalBonus: 24, color: '#d8b4fe' }
];
const EXTRACTION_DIFFICULTIES_BY_ID = Object.fromEntries(EXTRACTION_DIFFICULTIES.map(d => [d.id, d]));

const ENDLESS_DIFFICULTIES = [
  { id: 'normal', name: 'Normal', hp: 1, gems: 1, rewards: 1, color: '#7fe3b5' },
  { id: 'extremo', name: 'Extremo', hp: 20, gems: 20, rewards: 20, color: '#ff8d91' },
  { id: 'pesadelo', name: 'Pesadelo', hp: 400, gems: 400, rewards: 20, color: '#c6a4ff' }
];

const MODES = [
  { id: 'endless', name: 'Infinito', color: '#38bdf8', extra: 'Normal · Extremo · Pesadelo', mobileDesc: 'Três dificuldades. Um chefe a cada 10 ondas.', desc: 'Escolha a dificuldade e enfrente ondas sem fim. As gemas aumentam conforme você avança.' },
  { id: 'raid', name: 'Raid', color: '#c026d3', extra: '10 ondas · quatro frentes', mobileDesc: 'Derrote chefes por torres exclusivas ou relíquias.', desc: 'Defenda a arena por 10 ondas e derrote o chefe final. Terra e Universo disputam torres exclusivas; Estelar e Caos rendem apenas relíquias sem desvantagens.' },
  { id: 'extraction', name: 'Extração da Grécia', color: '#fbbf24', extra: '50 ondas · 5 dificuldades', mobileDesc: 'Ajuste o desafio e enfrente os guardiões.', desc: 'Enfrente seis ondas de guardiões, incluindo a dupla da onda final. Ajuste o desafio para aumentar o prêmio da vitória.' },
  { id: 'coinRush', name: 'Rush das Moedas', color: '#ffc674', extra: 'Moedas, ouro e XP de torres', mobileDesc: 'Um chefe por onda. Moedas, ouro e XP crescem a cada vitória.', desc: 'Derrote um chefe por onda. Cada vitória paga mais moedas e ouro, e o XP das torres aumenta conforme você avança.' },
  { id: 'training', name: 'Treinamento', color: '#4ade80', extra: 'Ouro infinito · Sem XP de cartas', mobileDesc: 'Teste torres em alvos fixos ou ondas infinitas.', desc: 'Teste torres livremente nos alvos fixos ou em ondas infinitas. Não concede XP de cartas.' }
];
const MODES_BY_ID = Object.fromEntries(MODES.map((m) => [m.id, m]));

const DEFAULT_SAVE = {
  balanceVersion: BALANCE_VERSION,
  gems: 500,
  coins: 0,
  gold: 150,
  owned: ['c01'],
  deck: ['c01'],
  shiny: [],
  crystals: 0,
  passives: {},
  passiveLocks: {},
  potentials: {},
  potentialLocks: {},
  playerXp: 0,
  skills: [],
  levelRewardsClaimed: [],
  devUnlocked: false,
  summons: 0,
  wheel: null,
  evolution: {},
  raidCleared: { terra: false, universo: false, estelar: false, caos: false },
  relics: [],
  relicSlots: {},
  nextRelicId: 1,
  shop: null,
  foodInventory: {},
  foodPurchases: null,
  redeemedCodes: [],
  dailyContracts: null,
  wheelChances: null,
  progress: { unlocked: { '0-0': true }, best: {}, firstClears: {}, worldChests: [], extractionUnlocked: false }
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
  const start = RARITY_XP_START[rarity] || 150;
  const lv = Math.max(1, level);
  const steps = lv <= ORIGINAL_TOWER_CAP ? lv : ORIGINAL_TOWER_CAP + (lv - ORIGINAL_TOWER_CAP) * 0.58;
  return Math.round(start * steps ** 1.25);
}

const TOWER_XP_THRESHOLDS = Object.fromEntries(Object.keys(RARITIES).map((rarity) => {
  const thresholds = [0, 0];
  for (let level = 1; level < EVO_MAX_LEVEL; level++) {
    thresholds.push(thresholds[level] + xpForLevel(rarity, level));
  }
  return [rarity, thresholds];
}));

function levelFromXp(xp, rarity) {
  const thresholds = TOWER_XP_THRESHOLDS[rarity];
  let low = 1;
  let high = EVO_MAX_LEVEL;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (xp >= thresholds[middle]) low = middle;
    else high = middle - 1;
  }
  return low;
}

function damageMultiplierForLevel(level) {
  const lv = Math.max(1, Math.min(EVO_MAX_LEVEL, level));
  // O dano dobra a cada 50 niveis (progressao suave, sem picos).
  return 2 ** ((lv - 1) / 50);
}

function towerRarity(id) {
  const t = TOWER_BY_ID[id];
  return t ? t.rarity : 'comum';
}

function legacyXpCost(fromVersion, rarity, level) {
  if (fromVersion >= 1) {
    const start = LEGACY_V1_XP_START[rarity] || 112;
    const steps = level - 1;
    return Math.round(start * (1 + steps * 0.065 + steps ** 2 * 0.0012));
  }
  return Math.round(LEGACY_XP_START[rarity] * (1 + (level - 1) * 0.12));
}

function migrateEvolution(evolution, fromVersion) {
  const upgraded = {};
  for (const [id, xp] of Object.entries(evolution)) {
    if (!TOWER_BY_ID[id] || !Number.isFinite(xp) || xp < 0) continue;
    const rarity = towerRarity(id);
    let remaining = xp;
    let converted = 0;
    for (let level = 1; level < ORIGINAL_TOWER_CAP; level++) {
      const oldCost = legacyXpCost(fromVersion, rarity, level);
      const newCost = xpForLevel(rarity, level);
      if (remaining < oldCost) {
        converted += newCost * (remaining / oldCost);
        break;
      }
      remaining -= oldCost;
      converted += newCost;
    }
    // Guarda o XP arredondado, mas garante o mesmo nivel de antes da migracao.
    upgraded[id] = Math.round(converted);
  }
  return upgraded;
}

function startingGoldFor(config) {
  if (config.mode === 'training') return 999999;
  if (config.mode === 'raid') return (RAID_WORLDS[config.raidWorld] || RAID_WORLDS.terra).startingGold;
  if (config.mode === 'extraction') return 1150;
  if (config.mode === 'coinRush') return 650;
  if (config.mode === 'endless') return 235;
  const world = Math.max(0, Math.min(WORLDS.length - 1, Math.floor(Number(config.world) || 0)));
  return WORLDS[world].startGold + (config.phase || 0) * (8 + world * 3);
}

function diffName(id) {
  return (DIFFICULTIES_BY_ID[id] || DIFFICULTIES_BY_ID.normal).name;
}

function normalizePassiveList(raw) {
  const list = Array.isArray(raw) ? raw : (raw ? [raw] : []);
  const out = [];
  for (const pid of list) {
    if (!PASSIVE_BY_ID[pid] || out.includes(pid) || out.length >= 2) continue;
    out.push(pid);
  }
  return out;
}

function normalizePassiveLock(raw) {
  if (raw === true) return { primary: true, secondary: false };
  if (raw && typeof raw === 'object') return { primary: Boolean(raw.primary), secondary: Boolean(raw.secondary) };
  return { primary: false, secondary: false };
}

function normalizeFoodCounts(raw) {
  const counts = {};
  for (const { id } of FOODS) {
    const amount = raw?.[id];
    if (Number.isSafeInteger(amount) && amount > 0) counts[id] = amount;
  }
  return counts;
}

function normalizeDailyContracts(raw) {
  if (typeof raw?.day !== 'string') return null;
  const counts = {};
  for (const { id, goal } of DAILY_CONTRACTS) {
    const count = raw.counts?.[id];
    if (Number.isSafeInteger(count) && count > 0) counts[id] = Math.min(goal, count);
  }
  const claimed = Array.isArray(raw.claimed)
    ? [...new Set(raw.claimed.filter((id) => Object.hasOwn(DAILY_CONTRACT_BY_ID, id) && counts[id] === DAILY_CONTRACT_BY_ID[id].goal))]
    : [];
  return { day: raw.day, counts, claimed };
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

let cachedSkillIds;
let cachedSkillBonuses;

App.getSkillBonuses = function () {
  const ids = this.state?.skills;
  if (!cachedSkillBonuses || ids !== cachedSkillIds) {
    cachedSkillIds = ids;
    cachedSkillBonuses = SkillTree.bonuses(ids);
  }
  return cachedSkillBonuses;
};

App.luckyChance = function (chance) {
  return SkillTree.chance(chance, this.getSkillBonuses().luck);
};

App.rollLucky = function (chance, random = Math.random) {
  return random() < this.luckyChance(chance);
};

App.scaleGain = function (amount) {
  return Math.round(amount * this.getSkillBonuses().gains);
};

App.getWheelChances = function (withLuck = true) {
  const wc = this.state && this.state.wheelChances;
  const baseWeights = RARITY_ORDER.map(id => {
    const base = RARITIES[id].chance;
    const v = wc && Number.isFinite(parseFloat(wc[id])) ? parseFloat(wc[id]) : base;
    return Math.max(0, v);
  });
  const weights = withLuck ? SkillTree.rarityWeights(baseWeights, this.getSkillBonuses().luck) : baseWeights;
  return Object.fromEntries(RARITY_ORDER.map((id, index) => [id, weights[index]]));
};

/* ---------------------------- Persistência ----------------------------- */

function campaignPlayerXp(world, phase, rank) {
  const difficulty = 1 + (rank - 1) * 0.28;
  return Math.round((65 + world * 26) * PHASE_THREAT[phase] * difficulty);
}

function legacyCampaignXp(best) {
  let xp = 0;
  for (let world = 0; world < WORLDS.length; world++) {
    for (let phase = 0; phase < PHASES_PER_WORLD; phase++) {
      const rank = Number(best[world + '-' + phase]);
      if (Number.isInteger(rank) && rank >= 1 && rank <= DIFF_RANK.hardcore) {
        xp += campaignPlayerXp(world, phase, rank);
      }
    }
  }
  return xp;
}

function nextCampaignPhase(world, phase) {
  if (phase + 1 < PHASES_PER_WORLD) return { w: world, f: phase + 1 };
  return world + 1 < WORLDS.length ? { w: world + 1, f: 0 } : null;
}

function campaignCleared(best, worldCount = WORLDS.length) {
  for (let w = 0; w < worldCount; w++) {
    for (let f = 0; f < PHASES_PER_WORLD; f++) {
      if (!(best[w + '-' + f] >= 1)) return false;
    }
  }
  return true;
}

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
    const legacyRelics = !(data.balanceVersion >= 1);
    const savedVersion = Number.isFinite(data.balanceVersion) ? data.balanceVersion : 0;
    const p = data.progress || {};
    const unlocked = (p.unlocked && typeof p.unlocked === 'object') ? p.unlocked : {};
    let best = (p.best && typeof p.best === 'object') ? p.best : {};
    if (p.cleared && typeof p.cleared === 'object') {
      for (const k of Object.keys(p.cleared)) {
        if (p.cleared[k] && !(best[k] >= 1)) best[k] = 1;
      }
    }
    if (!unlocked['0-0']) unlocked['0-0'] = true;
    for (let w = 0; w < WORLDS.length; w++) {
      for (let f = 0; f < PHASES_PER_WORLD; f++) {
        if (!(best[w + '-' + f] >= 1)) continue;
        unlocked[w + '-' + f] = true;
        const next = nextCampaignPhase(w, f);
        if (next) unlocked[next.w + '-' + next.f] = true;
      }
    }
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
      ? data.relics.map((relic) => normalizeRelic(relic, legacyRelics)).filter(Boolean)
      : [];
    let nextRelicId = Number.isFinite(data.nextRelicId) ? data.nextRelicId : 1;
    for (const r of relics) if (r.id >= nextRelicId) nextRelicId = r.id + 1;
    let shop = null;
    if (data.shop && Array.isArray(data.shop.stock)) {
      const stock = data.shop.stock.map((relic) => normalizeShopRelic(relic, legacyRelics)).filter(Boolean);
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
    const passives = {};
    if (data.passives && typeof data.passives === 'object') {
      for (const id of Object.keys(data.passives)) {
        const list = normalizePassiveList(data.passives[id])
          .filter((pid) => owned.includes(id) && passiveFitsTower(PASSIVE_BY_ID[pid], TOWER_BY_ID[id]));
        if (list.length) passives[id] = list;
      }
    }
    const passiveLocks = {};
    if (data.passiveLocks && typeof data.passiveLocks === 'object') {
      for (const id of Object.keys(data.passiveLocks)) {
        if (!passives[id]) continue;
        const lock = normalizePassiveLock(data.passiveLocks[id]);
        if (lock.primary || lock.secondary) passiveLocks[id] = lock;
      }
    }
    this.state = {
      balanceVersion: BALANCE_VERSION,
      gems: (Number.isFinite(data.gems) ? data.gems : DEFAULT_SAVE.gems) + refundedGems,
      coins: Number.isFinite(data.coins) ? data.coins : 0,
      gold: Number.isFinite(data.gold) ? data.gold : DEFAULT_SAVE.gold,
      owned,
      deck: Array.isArray(data.deck) ? data.deck : [],
      shiny: Array.isArray(data.shiny) ? data.shiny.filter((id) => TOWER_BY_ID[id] && owned.includes(id)) : [],
      crystals: Number.isFinite(data.crystals) ? Math.max(0, Math.floor(data.crystals)) : 0,
      passives,
      passiveLocks,
      playerXp: Number.isFinite(data.playerXp) ? Math.max(0, Math.floor(data.playerXp)) : legacyCampaignXp(best),
      levelRewardsClaimed: Array.isArray(data.levelRewardsClaimed)
        ? Array.from(new Set(data.levelRewardsClaimed
          .map((level) => Math.floor(Number(level)))
          .filter((level) => Number.isFinite(level) && level >= 5 && level % 5 === 0)))
        : [],
      devUnlocked: Boolean(data.devUnlocked),
      summons: Number.isFinite(data.summons) ? data.summons : 0,
      wheel: data.wheel || null,
      evolution: legacyBalance ? migrateEvolution(evolution, savedVersion) : evolution,
      raidCleared: Object.fromEntries(Object.keys(RAID_WORLDS).map((key) => {
        const fallback = key === 'terra' ? owned.includes('rei01') : (key === 'universo' ? owned.includes('cel01') : false);
        return [key, Boolean(data.raidCleared?.[key] ?? fallback)];
      })),
      relics,
      relicSlots: (data.relicSlots && typeof data.relicSlots === 'object') ? data.relicSlots : {},
      nextRelicId,
      shop,
      foodInventory: normalizeFoodCounts(data.foodInventory),
      foodPurchases: Number.isSafeInteger(data.foodPurchases?.period)
        ? { period: data.foodPurchases.period, counts: normalizeFoodCounts(data.foodPurchases.counts) }
        : null,
      redeemedCodes: Array.isArray(data.redeemedCodes)
        ? [...new Set(data.redeemedCodes.filter((code) => Object.hasOwn(REWARD_CODES, code)))]
        : [],
      dailyContracts: normalizeDailyContracts(data.dailyContracts),
      wheelChances,
      progress: {
        unlocked, best, firstClears,
        worldChests: Array.isArray(p.worldChests)
          ? [...new Set(p.worldChests.filter((w) => Number.isInteger(w) && w >= 0 && w < WORLDS.length))]
          : [],
        extractionUnlocked: Boolean(p.extractionUnlocked ?? campaignCleared(best, ORIGINAL_WORLD_COUNT))
      }
    };
    this.state.deck = clampDeck(this.state.deck, this.state.owned);
    if (legacyBalance && !this.state.owned.some((id) => {
      const tower = TOWER_BY_ID[id];
      return tower.damage > 0 && this.getTowerCost(tower) <= startingGoldFor({ mode: 'campaign' });
    })) {
      this.state.owned.push('c01');
      if (this.state.deck.length < DECK_SIZE) this.state.deck.unshift('c01');
    }
  }
  this.state.potentials = Object.fromEntries(this.state.owned.map(id => [id, normalizeTowerPotential(data?.potentials?.[id])]));
  this.state.potentialLocks = Object.fromEntries(this.state.owned.map(id => [id, normalizePotentialLocks(data?.potentialLocks?.[id])])
    .filter(([, locks]) => locks.length));
  this.state.skills = SkillTree.restore(data?.skills, this.getPlayerLevelInfo(this.state.playerXp).level - 1);
  this.save();
};

App.save = function (state = this.state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    return false;
  }
};

App.getDeck = function () {
  return this.state.deck.map((id) => TOWER_BY_ID[id]).filter(Boolean);
};

App.canStartWithDeck = function (config) {
  const deck = this.getDeck();
  if (config.mode === 'training') return deck.length > 0;
  const gold = startingGoldFor(config);
  return deck.some((tower) => tower.damage > 0 && this.getTowerCost(tower) <= gold);
};

App.isShiny = function (id) {
  return Array.isArray(this.state.shiny) && this.state.shiny.includes(id);
};

App.getTowerPassiveIds = function (id) {
  const map = this.state.passives;
  return normalizePassiveList(map && map[id]);
};

App.getTowerPassiveId = function (id) {
  return this.getTowerPassiveIds(id)[0] || null;
};

App.getTowerPassives = function (id) {
  return this.getTowerPassiveIds(id).map((pid) => PASSIVE_BY_ID[pid]).filter(Boolean);
};

App.getTowerPassive = function (id) {
  const list = this.getTowerPassives(id);
  if (!list.length) return null;
  if (list.length === 1) return list[0];
  const mods = {};
  for (const passive of list) {
    for (const [stat, value] of Object.entries(passive.mods || {})) {
      mods[stat] = (mods[stat] || 0) + value;
    }
  }
  const rarity = list.reduce((best, passive) => {
    return PASSIVE_RARITY_ORDER.indexOf(passive.rarity) > PASSIVE_RARITY_ORDER.indexOf(best.rarity) ? passive : best;
  }).rarity;
  const tileLimits = list.map((passive) => passive.tileLimit).filter((value) => Number.isFinite(value));
  const combined = {
    id: list.map((passive) => passive.id).join('+'),
    name: list.map((passive) => passive.name).join(' + '),
    rarity,
    mods,
    desc: list.map((passive) => passive.desc).join(' '),
    double: true
  };
  if (tileLimits.length) combined.tileLimit = Math.min(...tileLimits);
  return combined;
};

App.getTowerCost = function (def) {
  const discount = this.getTowerPassive(def.id)?.mods.cost || 0;
  return Math.max(1, Math.round(def.cost * (1 + discount)));
};

App.getTowerXpMultiplier = function (id) {
  return (1 + (this.getTowerPassive(id)?.mods.xp || 0)) * potentialMultiplier(this.getTowerPotential(id).xp) * this.getSkillBonuses().towerXp;
};

App.getTowerPotential = function (id) {
  return this.state.potentials[id] || NEUTRAL_POTENTIAL;
};

App.getPotentialLocks = function (id) {
  return this.state.potentialLocks[id] || [];
};

App.togglePotentialLock = function (id, factor) {
  if (!this.state.owned.includes(id) || !POTENTIAL_KEYS.includes(factor)) return { error: 'Potencial indisponível.' };
  const locks = this.getPotentialLocks(id);
  const locked = !locks.includes(factor);
  const potentialLocks = { ...this.state.potentialLocks };
  const next = locked ? [...locks, factor] : locks.filter(key => key !== factor);
  if (next.length) potentialLocks[id] = next;
  else delete potentialLocks[id];
  const state = { ...this.state, potentialLocks };
  if (!this.save(state)) return { error: 'Não foi possível salvar a trava.' };
  this.state = state;
  return { locked };
};

App.spendPotentialReroll = function (id, random = Math.random) {
  if (!this.state.owned.includes(id)) return { error: 'Torre indisponível.' };
  const locks = this.getPotentialLocks(id);
  const unlocked = POTENTIAL_KEYS.filter(key => !locks.includes(key));
  if (!unlocked.length) return { error: 'Destrave pelo menos um fator para girar.' };
  const cost = this.passiveRerollCost(id);
  if (this.state.crystals < cost) return { error: 'Cristais insuficientes para este giro.' };
  const potential = { ...this.getTowerPotential(id) };
  const luck = this.getSkillBonuses().luck;
  for (const key of unlocked) potential[key] = rollPotentialGrade(random, luck);
  const state = {
    ...this.state,
    crystals: this.state.crystals - cost,
    potentials: { ...this.state.potentials, [id]: potential }
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar o novo potencial.' };
  this.state = state;
  return { potential, cost };
};

App.getPassiveLock = function (id) {
  return normalizePassiveLock(this.state.passiveLocks && this.state.passiveLocks[id]);
};

App.isPassiveSlotLocked = function (id, slot) {
  const lock = this.getPassiveLock(id);
  return slot === 1 ? lock.secondary : lock.primary;
};

App.isPassiveLocked = function (id) {
  const lock = this.getPassiveLock(id);
  return lock.primary || lock.secondary;
};

App.passiveRerollCost = function (id) {
  return PASSIVE_REROLL_COST[towerRarity(id)] || 1;
};

App.rollPassive = function (tower, excludeId) {
  const { groups, total } = passiveRollGroups(tower, excludeId, this.getSkillBonuses().luck);
  let roll = Math.random() * total;
  for (const { pool, weight } of groups) {
    if (roll < weight) return pool[Math.floor(Math.random() * pool.length)].id;
    roll -= weight;
  }
  return null;
};

App.grantTowerDrop = function (tower, random = Math.random) {
  if (!tower) return this.grantTower(tower);
  const potential = this.state.potentials[tower.id] || normalizeTowerPotential(null, random, this.getSkillBonuses().luck);
  const shiny = this.rollLucky(potentialShinyChance(potential.shiny, SHINY_CHANCE_PERCENT) / 100, random);
  const passiveId = this.rollLucky(PASSIVE_CHANCE_PERCENT / 100, random) ? this.rollPassive(tower) : null;
  return this.grantTower(tower, { potential, shiny, passiveId });
};

App.grantTower = function (tower, opts) {
  if (!tower) {
    return { dup: false, coins: 0, tower: null, shiny: false, becameShiny: false, passive: null, passiveChanged: false, passiveBlocked: false, isNew: false };
  }
  opts = opts || {};
  const wantShiny = !!opts.shiny;
  const newPassive = PASSIVE_BY_ID[opts.passiveId];
  const newPassiveId = newPassive && passiveFitsTower(newPassive, tower) ? newPassive.id : null;
  if (!Array.isArray(this.state.shiny)) this.state.shiny = [];
  if (!this.state.passives || typeof this.state.passives !== 'object') this.state.passives = {};
  if (!this.state.passiveLocks || typeof this.state.passiveLocks !== 'object') this.state.passiveLocks = {};
  const wasOwned = this.state.owned.includes(tower.id);
  const wasShiny = this.isShiny(tower.id);
  const oldPassiveIds = this.getTowerPassiveIds(tower.id);
  let becameShiny = false;
  let passiveChanged = false;
  let passiveBlocked = false;

  if (!wasOwned) this.state.owned.push(tower.id);
  if (!this.state.potentials[tower.id]) this.state.potentials[tower.id] = normalizeTowerPotential(opts.potential, Math.random, this.getSkillBonuses().luck);
  if (wantShiny && !wasShiny) {
    this.state.shiny.push(tower.id);
    becameShiny = true;
  }

  if (newPassiveId) {
    if (!oldPassiveIds.length || !this.isPassiveLocked(tower.id)) {
      if (!(oldPassiveIds.length === 1 && oldPassiveIds[0] === newPassiveId)) {
        this.state.passives[tower.id] = [newPassiveId];
        delete this.state.passiveLocks[tower.id];
        passiveChanged = true;
      }
    } else {
      passiveBlocked = true;
    }
  }

  const finalPassive = this.getTowerPassive(tower.id);

  if (wasOwned && !becameShiny && !passiveChanged) {
    const coins = this.scaleGain(RARITIES[tower.rarity]?.dupCoins || 10);
    this.state.coins += coins;
    this.save();
    return { dup: true, coins, tower, shiny: wasShiny, becameShiny: false, passive: finalPassive, passiveChanged: false, passiveBlocked, isNew: false };
  }

  this.save();
  return {
    dup: false,
    coins: 0,
    tower,
    shiny: wasShiny || becameShiny,
    becameShiny,
    passive: finalPassive,
    passiveChanged,
    passiveBlocked,
    isNew: !wasOwned
  };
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
  return this.scaleGain(Number.isFinite(relic.sell) ? relic.sell : (RELIC_SELL_GEMS[relic.rarity] || 5));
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

App.createRelicFromDef = function (def) {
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

App.grantRaidRelic = function (key) {
  const def = RAID_RELIC_DROPS[key];
  if (!def) return null;
  const relic = this.createRelicFromDef(def);
  this.state.relics.push(relic);
  this.save();
  return relic;
};

App.makeShopRelic = function () {
  const chances = SkillTree.rarityWeights(RELIC_STOCK_CHANCES, this.getSkillBonuses().luck);
  const rarity = RARITY_ORDER[SkillTree.weightedIndex(chances, Math.random)];
  const pool = RELIC_CATALOG.filter((relic) => relic.rarity === rarity && !relic.raidOnly);
  const def = pool[Math.floor(Math.random() * pool.length)];
  return this.createRelicFromDef(def);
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
  return Math.max(0, Number(this.state.evolution[id]) || 0);
};

App.getTowerLevel = function (id) {
  return levelFromXp(this.getEvoXp(id), towerRarity(id));
};

App.getEvoInfo = function (id) {
  const rarity = towerRarity(id);
  const xp = this.getEvoXp(id);
  const level = levelFromXp(xp, rarity);
  const need = xpForLevel(rarity, level);
  const rem = xp - TOWER_XP_THRESHOLDS[rarity][level];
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

App.getTowerStats = function (def, { baseOnly = false } = {}) {
  const level = baseOnly ? 1 : this.getTowerLevel(def.id);
  const progress = (level - 1) / (ORIGINAL_TOWER_CAP - 1);
  const bonus = baseOnly ? { damage: 0, range: 0, rate: 0 } : this.getRelicBonus(def.id);
  let baseDamage = 0;
  if (def.workshop?.version === 2) {
    const power = def.workshop.power;
    baseDamage = def.damage * (power.min === power.max ? power.min : 1) * RARITY_DPS.raro / 41;
  } else if (def.damage > 0 && def.rate > 0) {
    const avg = RARITY_AVG_DPS[def.rarity];
    const advanced = RARITIES[def.rarity].order >= RARITIES.lendario.order;
    const powerRatio = (def.damage * def.rate) / avg;
    const attackBias = advanced ? Math.max(0.82, Math.min(1.18, powerRatio ** 0.28)) : Math.sqrt(powerRatio);
    const areaBudget = def.mapDamage ? (advanced ? 0.62 : 0.34) : (def.splash || 0) * 0.0045;
    const chainBudget = (def.chain || 0) * (advanced ? 0.07 : 0.055);
    const controlBudget = (1 - (def.slow || 1)) * (advanced ? 0.49 : 0.36);
    const burnBudget = ((def.burn || 0) + (def.poison || 0)) / (def.damage * def.rate) * 0.65;
    const rangeBudget = Math.max(0, def.range - 120) * (advanced ? 0.0023 : 0.002);
    const multiTargetBonus = advanced ? areaBudget * chainBudget * 0.35 : 0;
    const utility = 1 + areaBudget + chainBudget + controlBudget + burnBudget + rangeBudget + multiTargetBonus;
    const damage = RARITY_DPS[def.rarity] * attackBias / (utility * def.rate);
    baseDamage = Math.round(damage * 10) / 10;
  }
  const dmgMult = damageMultiplierForLevel(level);
  const dmgBonus = Math.max(0.55, Math.min(1.42, 1 + bonus.damage));
  const shinyMult = !baseOnly && this.isShiny(def.id) ? SHINY_DAMAGE_MULT : 1;
  const rangeBonus = Math.max(0.55, Math.min(1.35, 1 + bonus.range));
  const rateBonus = Math.max(0.55, Math.min(1.38, 1 + bonus.rate));
  const passive = baseOnly ? null : this.getTowerPassive(def.id);
  const passiveDamage = 1 + ((passive && passive.mods.damage) || 0);
  const potentialDamage = baseOnly ? 1 : potentialMultiplier(this.getTowerPotential(def.id).damage);
  const skillDamage = baseOnly ? 1 : this.getSkillBonuses().damage;
  const passiveRate = 1 + ((passive && passive.mods.rate) || 0);
  const passiveRange = 1 + ((passive && passive.mods.range) || 0);
  return {
    level,
    baseDamage,
    shiny: shinyMult > 1,
    passive,
    damage: Math.round(baseDamage * dmgMult * dmgBonus * shinyMult * passiveDamage * potentialDamage * skillDamage * 10) / 10,
    range: Math.max(24, Math.round(def.range * (1 + progress * 0.18) * rangeBonus * passiveRange)),
    rate: def.rate > 0 ? Math.max(0.05, Math.round(def.rate * (1 + progress * 0.22) * rateBonus * passiveRate * 100) / 100) : 0
  };
};

function remainingTowerXp(id, currentXp) {
  return Math.max(0, TOWER_XP_THRESHOLDS[towerRarity(id)][EVO_MAX_LEVEL] - currentXp);
}

App.applyMatchXp = function (ids, amount) {
  const result = { totalXp: 0, leveled: [], perTower: {} };
  const base = Math.max(0, Math.round(amount || 0));
  if (!(base > 0)) return result;
  const unique = Array.from(new Set((ids || []).filter((id) => TOWER_BY_ID[id])));
  for (const id of unique) {
    const rarity = towerRarity(id);
    const shiny = this.isShiny(id);
    const currentXp = this.getEvoXp(id);
    const attemptedXp = Math.round(base * (shiny ? SHINY_XP_MULT : 1) * this.getTowerXpMultiplier(id));
    const xp = Math.min(attemptedXp, remainingTowerXp(id, currentXp));
    if (xp <= 0) continue;
    const before = levelFromXp(currentXp, rarity);
    this.state.evolution[id] = currentXp + xp;
    const after = levelFromXp(currentXp + xp, rarity);
    result.totalXp += xp;
    result.perTower[id] = { xp, before, after, shiny };
    if (after > before) result.leveled.push({ id, from: before, to: after });
  }
  this.save();
  return result;
};

/* ---------------------------- Nível do jogador -------------------------- */

const PLAYER_LEVEL_BASE_XP = 80;
const PLAYER_LEVEL_STEP_XP = 45;
const PLAYER_MAX_LEVEL = 1000;
const PLAYER_REWARD_STEP = 5;

function playerXpBeforeLevel(level) {
  const levels = level - 1;
  return levels * (PLAYER_LEVEL_BASE_XP + (levels - 1) * PLAYER_LEVEL_STEP_XP / 2);
}

const PLAYER_MAX_XP = playerXpBeforeLevel(PLAYER_MAX_LEVEL);

App.playerXpForLevel = function (level) {
  return PLAYER_LEVEL_BASE_XP + (Math.max(1, level) - 1) * PLAYER_LEVEL_STEP_XP;
};

App.getPlayerLevelInfo = function (totalXp) {
  const total = Math.min(PLAYER_MAX_XP, Math.max(0, Math.floor(totalXp || 0)));
  // O XP acumulado é a soma dos custos dos níveis anteriores.
  const offset = PLAYER_LEVEL_BASE_XP - PLAYER_LEVEL_STEP_XP / 2;
  const levels = Math.floor((Math.sqrt(offset ** 2 + 2 * PLAYER_LEVEL_STEP_XP * total) - offset) / PLAYER_LEVEL_STEP_XP);
  const level = levels + 1;
  return {
    level,
    xp: total - playerXpBeforeLevel(level),
    next: this.playerXpForLevel(level),
    maxed: level === PLAYER_MAX_LEVEL
  };
};

App.getSkillPoints = function () {
  const spent = this.state.skills.reduce((sum, id) => sum + SkillTree.byId.get(id).cost, 0);
  const level = this.getPlayerLevelInfo(this.state.playerXp).level;
  return { level, spent, available: level - 1 - spent };
};

App.buySkill = function (id) {
  const node = SkillTree.byId.get(id);
  if (!node) return { error: 'Habilidade indisponível.' };
  const owned = new Set(this.state.skills);
  if (owned.has(id)) return { error: 'Habilidade já adquirida.' };
  if (!SkillTree.reachable(node, owned)) return { error: 'Desbloqueie uma das habilidades conectadas primeiro.' };
  if (this.getSkillPoints().available < node.cost) return { error: 'Pontos de habilidade insuficientes.' };
  const state = { ...this.state, skills: [...owned, id] };
  if (!this.save(state)) return { error: 'Não foi possível salvar a habilidade.' };
  this.state = state;
  return { node };
};

App.resetSkills = function () {
  if (!this.state.skills.length) return { error: 'A árvore ainda está vazia.' };
  if (this.state.crystals < SkillTree.resetCost) return { error: 'Cristais insuficientes para resetar a árvore.' };
  const state = { ...this.state, crystals: this.state.crystals - SkillTree.resetCost, skills: [] };
  if (!this.save(state)) return { error: 'Não foi possível salvar o reset.' };
  this.state = state;
  return { ok: true };
};

App.addPlayerXp = function (baseXp) {
  const previousLevel = this.getPlayerLevelInfo(this.state.playerXp).level;
  const remaining = Math.max(0, PLAYER_MAX_XP - this.state.playerXp);
  const gain = Math.min(remaining, Math.round(baseXp * this.getSkillBonuses().playerXp));
  this.state.playerXp += gain;
  const level = this.getPlayerLevelInfo(this.state.playerXp).level;
  return { gain, level, leveled: level > previousLevel };
};

App.getLevelReward = function (level) {
  if (!Number.isSafeInteger(level) || level < PLAYER_REWARD_STEP || level > PLAYER_MAX_LEVEL || level % PLAYER_REWARD_STEP !== 0) return null;
  const tier = level / PLAYER_REWARD_STEP;
  return {
    level,
    crystals: this.scaleGain(Math.min(15, 3 + tier * 2)),
    gold: this.scaleGain(Math.min(500, 100 + level * 15)),
    gems: level % 10 === 0 ? this.scaleGain(10) : 0
  };
};

App.levelRewardText = function ({ crystals, gold, gems }) {
  return crystals + ' cristais · ' + gold + ' de ouro' + (gems ? ' · ' + gems + ' gemas' : '');
};

App.renderPlayerXp = function (prefix, info) {
  document.getElementById(prefix + 'Level').textContent = info.level.toLocaleString('pt-BR');
  document.getElementById(prefix + 'XpText').textContent = info.maxed
    ? 'Nível máximo'
    : info.xp.toLocaleString('pt-BR') + ' / ' + info.next.toLocaleString('pt-BR') + ' XP';
  const bar = document.getElementById(prefix + 'XpBar');
  bar.max = info.next;
  bar.value = info.maxed ? info.next : info.xp;
  bar.setAttribute('aria-label', info.maxed ? 'Nível máximo alcançado' : 'Experiência até o próximo nível');
};

App.claimLevelReward = function (level) {
  const reward = this.getLevelReward(level);
  const info = this.getPlayerLevelInfo(this.state.playerXp);
  if (!reward) return { error: 'Recompensa inválida.' };
  if (level > info.level) return { error: 'Você ainda não chegou a este nível.' };
  if (this.state.levelRewardsClaimed.includes(level)) return { error: 'Esta recompensa já foi resgatada.' };

  const state = {
    ...this.state,
    gems: this.state.gems + reward.gems,
    gold: this.state.gold + reward.gold,
    crystals: this.state.crystals + reward.crystals,
    levelRewardsClaimed: [...this.state.levelRewardsClaimed, level]
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar o resgate neste navegador.' };
  this.state = state;
  this.renderHome();
  return { error: null, reward };
};

App.renderLevelRewards = function () {
  const list = document.getElementById('levelRewardsList');
  const msg = document.getElementById('levelRewardsMsg');
  const info = this.getPlayerLevelInfo(this.state.playerXp);
  this.renderPlayerXp('levelRewards', info);

  const claimed = new Set(this.state.levelRewardsClaimed);
  list.replaceChildren();
  for (let level = PLAYER_REWARD_STEP; level <= PLAYER_MAX_LEVEL; level += PLAYER_REWARD_STEP) {
    const reward = this.getLevelReward(level);
    const isClaimed = claimed.has(level);
    const available = !isClaimed && level <= info.level;
    const row = document.createElement('div');
    row.className = 'level-reward-row' + (available ? ' available' : '') + (isClaimed ? ' claimed' : '');
    row.innerHTML =
      '<div class="level-reward-info">' +
        '<div class="level-reward-name">Nível ' + level + '</div>' +
        '<div class="level-reward-desc">' + this.levelRewardText(reward) + '</div>' +
      '</div>' +
      (available
        ? '<button type="button" class="btn btn-green level-reward-status" aria-label="Resgatar recompensa do nível ' + level + '">Resgatar</button>'
        : '<span class="level-reward-status">' + (isClaimed ? 'Resgatado' : 'Bloqueado') + '</span>');
    if (available) {
      row.querySelector('button').addEventListener('click', () => {
        const result = this.claimLevelReward(level);
        msg.classList.toggle('bad', Boolean(result.error));
        if (result.error) {
          msg.textContent = result.error;
          return;
        }
        this.renderLevelRewards();
        const focusTarget = list.querySelector('button') || document.getElementById('btnLevelRewardsClose');
        focusTarget.focus();
        msg.textContent = 'Recompensa do nível ' + level + ' resgatada.';
      });
    }
    list.appendChild(row);
  }
};

App.openLevelRewards = function () {
  const modal = document.getElementById('levelRewardsModal');
  if (modal.open) return;
  const msg = document.getElementById('levelRewardsMsg');
  msg.textContent = '';
  msg.classList.remove('bad');
  document.getElementById('levelRewardsMax').textContent = PLAYER_MAX_LEVEL;
  this.renderLevelRewards();
  modal.showModal();
  const list = document.getElementById('levelRewardsList');
  const firstPending = list.querySelector('.level-reward-row:not(.claimed)') || list.lastElementChild;
  list.scrollTop = firstPending.offsetTop;
};

App.getDailyContracts = function (now = new Date()) {
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
  const saved = this.state.dailyContracts;
  return saved?.day === day ? saved : { day, counts: {}, claimed: [] };
};

App.recordDailyContract = function (id) {
  if (!Object.hasOwn(DAILY_CONTRACT_BY_ID, id)) return;
  const task = DAILY_CONTRACT_BY_ID[id];
  const today = this.getDailyContracts();
  const count = today.counts[id] || 0;
  if (count >= task.goal) return;
  const state = { ...this.state, dailyContracts: { ...today, counts: { ...today.counts, [id]: count + 1 } } };
  if (this.save(state)) this.state = state;
};

App.claimDailyContract = function (id) {
  const task = Object.hasOwn(DAILY_CONTRACT_BY_ID, id) ? DAILY_CONTRACT_BY_ID[id] : null;
  const today = this.getDailyContracts();
  if (!task || (today.counts[id] || 0) < task.goal) return { error: 'Conclua o objetivo para resgatar as gemas.' };
  if (today.claimed.includes(id)) return { error: 'Este contrato já foi resgatado hoje.' };
  const gems = this.scaleGain(task.gems);
  const state = {
    ...this.state,
    gems: this.state.gems + gems,
    dailyContracts: { ...today, claimed: [...today.claimed, id] }
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar o resgate.' };
  this.state = state;
  this.renderHome();
  return { gems };
};

App.renderDailyBadge = function () {
  const today = this.getDailyContracts();
  const pending = DAILY_CONTRACTS.filter(({ id, goal }) => today.counts[id] === goal && !today.claimed.includes(id)).length;
  const badge = document.getElementById('dailyContractBadge');
  badge.dataset.day = today.day;
  badge.textContent = pending ? pending + ' para resgatar' : today.claimed.length + '/' + DAILY_CONTRACTS.length + ' resgatados';
  badge.classList.toggle('available', pending > 0);
};

App.renderDailyContracts = function () {
  const today = this.getDailyContracts();
  const list = document.getElementById('dailyContractList');
  list.dataset.day = today.day;
  list.innerHTML = DAILY_CONTRACTS.map(({ id, name, goal, gems }) => {
    const count = today.counts[id] || 0;
    const claimed = today.claimed.includes(id);
    const available = !claimed && count >= goal;
    const status = available
      ? '<button type="button" class="btn btn-green level-reward-status" data-contract="' + id + '">Resgatar</button>'
      : '<span class="level-reward-status">' + (claimed ? 'Resgatado' : count + ' / ' + goal) + '</span>';
    return '<article class="level-reward-row contract-row' + (available ? ' available' : '') + (claimed ? ' claimed' : '') + '">' +
      '<div class="level-reward-info"><div class="level-reward-name">' + name + '</div>' +
        '<div class="level-reward-desc">' + this.scaleGain(gems).toLocaleString('pt-BR') + ' gemas</div>' +
        '<progress class="hlc-bar" max="' + goal + '" value="' + count + '" aria-label="' + name + '"></progress></div>' +
      status + '</article>';
  }).join('');
};

/* ---------------------------- Navegação -------------------------------- */

const SCREENS = ['home', 'campaign', 'modes', 'deck', 'tower-index', 'summon', 'crystals', 'shop', 'exchange', 'settings', 'skills', 'versions', 'results', 'game'];

App.showScreen = function (name) {
  TowerDrag.cancel();
  if (name !== 'crystals') {
    if (crystalState.spinTimer) {
      clearTimeout(crystalState.spinTimer);
      crystalState.spinTimer = 0;
      crystalState.message = '';
    }
    this.stopFastSpin(false);
  }
  if (name !== 'game') document.getElementById('screen-game').classList.remove('training-layout');
  for (const s of SCREENS) {
    document.getElementById('screen-' + s).classList.toggle('hidden', s !== name);
  }
  PortMobile.enterScreen(name);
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
  document.getElementById('campaignChestMsg').textContent = '';
  this.showScreen('campaign');
  this.renderCampaign();
};

App.showModes = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('modes');
  this.renderModes();
};

App.showCrystals = function (towerId) {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  if (this.state.owned.includes(towerId)) {
    crystalState.selectedId = towerId;
    crystalState.tab = 'potential';
    crystalState.message = '';
    crystalState.messageClass = '';
  }
  this.showScreen('crystals');
  this.renderCrystals();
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
  this.setDevCodeMsg('', '');
  document.getElementById('devCodeInput').removeAttribute('aria-invalid');
  this.updateDevAccessUI();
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

App.showVersions = function () {
  if (window.Game) window.Game.stop();
  this.hideDifficulty();
  this.showScreen('versions');
  this.renderVersions();
};

App.renderVersions = function (versionId) {
  const versions = (typeof GAME_VERSIONS !== 'undefined' && Array.isArray(GAME_VERSIONS)) ? GAME_VERSIONS : [];
  const list = document.getElementById('versionsList');
  const detail = document.getElementById('versionDetail');
  const crystalsEl = document.getElementById('versionsCrystals');
  if (crystalsEl) crystalsEl.textContent = this.state.crystals || 0;
  if (!list || !detail) return;

  if (!versions.length) {
    list.innerHTML = '';
    detail.innerHTML = '<div class="empty-note">Nenhuma versão registrada ainda.</div>';
    return;
  }

  const selectedId = versionId || this.selectedVersionId || versions[0].id;
  const current = versions.find((v) => v.id === selectedId) || versions[0];
  this.selectedVersionId = current.id;

  list.innerHTML = '';
  for (const v of versions) {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'version-item' + (v.id === current.id ? ' active' : '');
    item.innerHTML =
      '<span class="v-row"><b class="v-name">' + v.version + '</b>' +
      (v.tag ? '<span class="v-tag">' + v.tag + '</span>' : '') + '</span>' +
      '<span class="v-date">' + v.date + '</span>' +
      '<span class="v-title">' + v.title + '</span>';
    item.addEventListener('click', () => App.renderVersions(v.id));
    list.appendChild(item);
  }

  const changes = (current.changes || []).map((c) =>
    '<div class="version-change"><h4>' + c.title + '</h4><p>' + c.text + '</p></div>'
  ).join('');
  const notes = (current.notes || []).map((n) => '<li>' + n + '</li>').join('');
  const codes = (current.codes || []).map((code) =>
    '<li><code>' + (REWARD_CODES[code].label || code) + '</code><span>' + describeCodeReward(REWARD_CODES[code]) + '</span></li>'
  ).join('');

  detail.innerHTML =
    '<div class="version-head">' +
      '<div><span class="version-kicker">Atualização</span>' +
      '<h2>' + current.version + '</h2>' +
      '<p class="version-title">' + current.title + '</p></div>' +
      '<span class="version-date">' + current.date + '</span>' +
    '</div>' +
    '<p class="version-summary">' + current.summary + '</p>' +
    '<div class="version-changes">' + changes + '</div>' +
    (codes ? '<section class="version-codes"><h4>Códigos de recompensa</h4><p>Resgate em Configurações, no campo Código de acesso.</p><ul>' + codes + '</ul></section>' : '') +
    (notes ? '<div class="version-notes"><h4>Observações</h4><ul>' + notes + '</ul></div>' : '');
};

App.renderHome = function () {
  document.getElementById('homeGems').textContent = this.state.gems.toLocaleString('pt-BR');
  document.getElementById('homeCoins').textContent = this.state.coins.toLocaleString('pt-BR');
  document.getElementById('homeGold').textContent = this.state.gold.toLocaleString('pt-BR');
  this.renderDailyBadge();

  const playerInfo = this.getPlayerLevelInfo(this.state.playerXp);
  this.renderPlayerXp('homePlayer', playerInfo);
  const earned = Math.floor(playerInfo.level / PLAYER_REWARD_STEP);
  const alreadyClaimed = this.state.levelRewardsClaimed.filter((level) => level <= playerInfo.level).length;
  const pending = earned - alreadyClaimed;
  const playerNextEl = document.getElementById('homePlayerNextReward');
  const nextLevel = (earned + 1) * PLAYER_REWARD_STEP;
  if (pending > 0) {
    playerNextEl.textContent = pending === 1 ? '1 recompensa disponível' : pending.toLocaleString('pt-BR') + ' recompensas disponíveis';
  } else {
    playerNextEl.textContent = playerInfo.maxed ? 'Todas as recompensas resgatadas' : 'Próxima recompensa no nível ' + nextLevel;
  }
  const rewardBadgeEl = document.getElementById('levelRewardBadge');
  rewardBadgeEl.textContent = pending.toLocaleString('pt-BR');
  rewardBadgeEl.classList.toggle('hidden', pending === 0);
  document.getElementById('btnLevelRewards').classList.toggle('has-reward', pending > 0);

  const statusEl = document.getElementById('homeDeckStatus');
  if (statusEl) {
    statusEl.textContent = PortMobile.enabled
      ? this.state.deck.length + '/' + DECK_SIZE + ' equipadas'
      : (this.state.deck.length > 0 ? this.state.deck.length + '/' + DECK_SIZE + ' equipadas · editar' : 'Clique para montar');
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
        const homePassive = this.getTowerPassive(def.id);
        slot.title = def.name + ' (Lv' + this.getTowerLevel(def.id) + ')' +
          (homePassive ? ' · ' + homePassive.name : '');
        const cv = document.createElement('canvas');
        cv.width = cv.height = PortMobile.enabled ? 96 : 32;
        if (window.TowerArt && cv.getContext) {
          TowerArt.drawMiniIcon(cv.getContext('2d'), def, cv.width);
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
  if (!PortMobile.enabled) {
    if (!homeArena.userPicked) homeArena.setWorld(maxW, false);
    else homeArena.syncLabel();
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
    if (!PortMobile.animations) this.render();
  },

  syncLabel() {
    const w = WORLDS[this.world] || WORLDS[0];
    const lbl = document.getElementById('homeStageWorldLabel');
    if (lbl) lbl.textContent = w.name + ' · Chefe: ' + w.boss;
    document.querySelectorAll('#homeWorldTabs .hw-tab').forEach((btn) => {
      const selected = Number(btn.dataset.world) === this.world;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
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
          for (let s = 0; PortMobile.vfx && s < 4; s++) {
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
    const time = PortMobile.animations ? this.elapsed : 0;
    if (window.WorldArt) {
      WorldArt.drawMapBackground(ctx, gameMock, cv.width, cv.height, 40, 11, 7, this.path, this.gridPath, time, PortMobile.vfx);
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
        TowerArt.drawBattlefield(ctx, def, { t: time, atk: PortMobile.animations ? tw.atk : 0, angle: tw.angle, level: 2, visuals: PortMobile.vfx });
        ctx.restore();
      }
      for (const p of this.projectiles) {
        if (PortMobile.vfx) TowerArt.drawProjectile(ctx, p);
      }
    }

    if (window.WorldArt) {
      for (const e of this.enemies) {
        WorldArt.drawEnemySprite(ctx, e, gameMock, time, PortMobile.vfx);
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
      if (homeEl && !homeEl.classList.contains('hidden') && !PortMobile.blocked && PortMobile.animations) {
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
  return campaignCleared(this.state.progress.best);
};

App.isExtractionUnlocked = function () {
  return Boolean(this.state.progress.extractionUnlocked) ||
    campaignCleared(this.state.progress.best, EXTRACTION_UNLOCK_WORLD_COUNT);
};

App.canEnterExtraction = function () {
  return this.isExtractionUnlocked();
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
  const next = nextCampaignPhase(w, f);
  if (next) this.state.progress.unlocked[next.w + '-' + next.f] = true;
  if (campaignCleared(this.state.progress.best, EXTRACTION_UNLOCK_WORLD_COUNT)) {
    this.state.progress.extractionUnlocked = true;
  }
  const playerProgress = this.addPlayerXp(campaignPlayerXp(w, f, rank));
  this.save();
  return { next, firstClear, playerProgress };
};

App.campaignFoodDrop = function (world, rng = Math.random) {
  const food = FOODS[world];
  if (!food) return null;
  const chances = SkillTree.rarityWeights([1, 1, 1], this.getSkillBonuses().luck);
  return { food, amount: this.scaleGain(2 + SkillTree.weightedIndex(chances, rng)) };
};

App.grantCampaignFoodDrop = function (world) {
  const drop = this.campaignFoodDrop(world);
  if (!drop) return null;
  const state = {
    ...this.state,
    foodInventory: {
      ...this.state.foodInventory,
      [drop.food.id]: (this.state.foodInventory[drop.food.id] || 0) + drop.amount
    }
  };
  if (!this.save(state)) return null;
  this.state = state;
  return drop;
};

/* ---------------------------- Extração -------------------------------- */

function extractionDifficulty(id) {
  return Object.hasOwn(EXTRACTION_DIFFICULTIES_BY_ID, id)
    ? EXTRACTION_DIFFICULTIES_BY_ID[id]
    : EXTRACTION_DIFFICULTIES_BY_ID.normal;
}

function extractionSettings(startHp, growthPct) {
  return {
    startHp: Math.max(1, Math.min(EXTRACTION_START_HP_MAX, Number(startHp) || 1)),
    growthPct: Math.max(0, Math.min(EXTRACTION_GROWTH_MAX, Number(growthPct) || 0))
  };
}

App.getExtractionRewards = function (startHp, growthPct, diffId) {
  const diff = extractionDifficulty(diffId);
  const settings = extractionSettings(startHp, growthPct);
  const hp = settings.startHp;
  const growth = settings.growthPct / 100;
  const challenge = hp * (1 + growth * (EXTRACTION_WAVES - 1));
  const gems = Math.round((425 + Math.sqrt(challenge) * 116 + Math.log2(challenge) * 70) * diff.reward);
  return {
    gems,
    coins: Math.round(gems * 0.85),
    gold: Math.round(gems * 1.2),
    crystals: Math.round((8 + (hp - 1) * 2 + growth * 80 + diff.crystalBonus) * 20),
    xp: extractionMatchXp(EXTRACTION_WAVES, true, diff.evo, settings),
    finalHp: extractionHpScale(EXTRACTION_WAVES, settings, diff.hp)
  };
};

function extractionHpScale(wave, { startHp, growthPct }, difficultyHp) {
  const steps = wave - 1;
  return (2.6 + steps * 0.34 + steps ** 2 * 0.022) * startHp * (1 + growthPct * steps / 100) * difficultyHp;
}

function extractionMatchXp(waves, win, multiplier, { startHp, growthPct }) {
  if (!win) return Math.round((1000 + 160 * waves) * multiplier);
  const steps = EXTRACTION_WAVES - 1;
  const extraHp = startHp / Math.min(EXTRACTION_STANDARD_HP, startHp);
  const standardGrowth = Math.min(EXTRACTION_STANDARD_GROWTH, growthPct);
  const extraGrowth = (1 + growthPct * steps / 100) / (1 + standardGrowth * steps / 100);
  return Math.round((20000 + 450 * waves) * multiplier * Math.sqrt(extraHp * extraGrowth));
}

/* ---------------------------- Campanha --------------------------------- */

App.getWorldChestRewards = function (world) {
  const rewards = WORLDS[world].chest ?? { gems: 100 + world * 55, coins: 45 + world * 25, crystals: 5 + world * 4 };
  return Object.fromEntries(Object.entries(rewards).map(([key, count]) => [key, this.scaleGain(count)]));
};

App.claimWorldChest = function (world) {
  if (!Number.isInteger(world) || !WORLDS[world] || !this.isCleared(world, PHASES_PER_WORLD - 1)) {
    return { error: 'Vença o chefe do mundo para abrir o baú.' };
  }
  if (this.state.progress.worldChests.includes(world)) return { error: 'Este baú já foi aberto.' };
  const reward = this.getWorldChestRewards(world);
  const next = {
    ...this.state,
    gems: this.state.gems + reward.gems, coins: this.state.coins + reward.coins, crystals: this.state.crystals + reward.crystals,
    progress: { ...this.state.progress, worldChests: [...this.state.progress.worldChests, world] }
  };
  if (!this.save(next)) return { error: 'Não foi possível salvar o resgate.' };
  this.state = next;
  this.renderHome();
  return { reward };
};

App.renderCampaign = function () {
  document.getElementById('campaignGems').textContent = this.state.gems.toLocaleString('pt-BR');
  document.getElementById('campaignCoins').textContent = this.state.coins.toLocaleString('pt-BR');

  const wrap = document.getElementById('worldsList');
  wrap.innerHTML = '';
  let cleared = 0;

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
      if (rank >= 1) cleared++;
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
        (world.phases ? '<span class="ph-area">' + world.phases[f] + '</span>' : '') +
        '<span class="ph-sub">' + (rank >= 1 ? '<span class="ph-check" aria-label="Concluída">✓</span> ' : '') + sub + '</span>';
      btn.disabled = !unlocked;
      if (unlocked) btn.addEventListener('click', () => App.openDifficulty(w, f));
      phases.appendChild(btn);
    }
    card.appendChild(phases);
    const reward = this.getWorldChestRewards(w);
    const claimed = this.state.progress.worldChests.includes(w);
    const chest = document.createElement('div');
    chest.className = 'world-chest';
    const available = !claimed && this.isCleared(w, PHASES_PER_WORLD - 1);
    chest.innerHTML = '<div><strong>Baú do mundo</strong><span>' + reward.gems.toLocaleString('pt-BR') + ' gemas · ' + reward.coins.toLocaleString('pt-BR') + ' moedas · ' + reward.crystals.toLocaleString('pt-BR') + ' cristais</span></div>' +
      (available ? '<button class="btn btn-gold" type="button">Abrir baú</button>' : '<small>' + (claimed ? 'Resgatado' : 'Vença o chefe') + '</small>');
    chest.querySelector('button')?.addEventListener('click', () => {
      const result = this.claimWorldChest(w);
      if (!result.error) {
        this.renderCampaign();
        wrap.children[w].querySelector('.world-chest').focus({ preventScroll: true });
      }
      document.getElementById('campaignChestMsg').textContent = result.error ||
        'Baú de ' + world.short + ' aberto. +' + reward.gems.toLocaleString('pt-BR') + ' gemas, +' +
        reward.coins.toLocaleString('pt-BR') + ' moedas e +' + reward.crystals.toLocaleString('pt-BR') + ' cristais.';
    });
    chest.tabIndex = -1;
    card.appendChild(chest);
    wrap.appendChild(card);
  }
  document.getElementById('campaignClears').textContent = cleared + ' / ' + (WORLDS.length * PHASES_PER_WORLD);
  document.getElementById('campaignProgress').max = WORLDS.length * PHASES_PER_WORLD;
  document.getElementById('campaignProgress').value = cleared;
  PortMobile.renderWorldTabs(wrap, WORLDS);
};

App.openDifficulty = function (w, f) {
  const title = document.getElementById('diffTitle');
  const sub = document.getElementById('diffSub');
  const box = document.getElementById('diffOptions');
  title.textContent = 'Mundo ' + (w + 1) + ' - Fase ' + (f + 1);
  const world = WORLDS[w];
  const hints = [world.phases?.[f], world.recommendedDeck];
  if (world.mustDefeatBoss && f === PHASES_PER_WORLD - 1) hints.push('Derrote a ' + world.boss + ' para concluir o mundo.');
  if (sub) sub.textContent = hints.filter(Boolean).join(' · ') || 'Escolha a dificuldade';
  box.innerHTML = '';

  for (const d of DIFFICULTIES) {
    const locked = d.id === 'hardcore' && !App.isHardcoreUnlocked(w, f);
    const btn = document.createElement('button');
    btn.className = 'diff-btn' + (locked ? ' locked' : '');
    btn.style.setProperty('--dc', d.color);
    let extra;
    if (d.id === 'hardcore') {
      extra = locked ? 'Vença no Extremo para liberar' : '1,65× XP de cartas ao fim da partida';
    } else {
      const firstClears = this.state.progress.firstClears || {};
      const firstReward = !firstClears[w + '-' + f + '-' + d.id];
      extra = d.desc + (d.hp > 1 ? ' - inimigos +' + Math.round((d.hp - 1) * 100) + '%' : '') +
        (firstReward ? ' · bônus de primeira vitória' : '');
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
  const extractionUnlocked = this.canEnterExtraction();
  for (const m of MODES) {
    if (m.id === 'training' && !this.state.devUnlocked) continue;
    const locked = m.id === 'extraction' && !extractionUnlocked;
    const card = document.createElement('div');
    card.className = 'mode-card' + (locked ? ' locked' : '');
    card.style.setProperty('--accent', m.color);
    card.innerHTML =
      '<h3>' + PortMobile.icon(m.id) + m.name + '</h3>' +
      '<p>' + (PortMobile.enabled ? m.mobileDesc : m.desc) + '</p>' +
      '<div class="mode-foot">' +
        '<span class="boss-tag">' + (locked ? 'Termine o Mundo 6 para liberar' : m.extra) + '</span>' +
        '<button class="btn btn-green"' + (locked ? ' disabled' : '') + '>' +
          (locked ? 'Bloqueado' : (['raid', 'extraction', 'endless'].includes(m.id) ? 'Escolher' : 'Jogar')) +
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
  if (this.isCampaignComplete()) {
    const upcoming = document.createElement('div');
    upcoming.className = 'mode-card mode-upcoming';
    upcoming.innerHTML = '<h3>Está por vir</h3>';
    wrap.appendChild(upcoming);
  }
};

App.openRaidSelect = function () {
  const box = document.getElementById('raidOptions');
  if (!box) return;
  box.innerHTML = '';
  for (const key of Object.keys(RAID_WORLDS)) {
    const rw = RAID_WORLDS[key];
    const dropTower = rw.drop ? TOWER_BY_ID[rw.drop] : null;
    const relicDef = rw.relicDrop ? RAID_RELIC_DROPS[rw.relicDrop] : null;
    const chance = rw.dropChance >= 1 ? 'garantida' : formatChance(rw.dropChance * 100);
    const prizeText = relicDef
      ? rw.crystals + ' cristais por vitória</b> · ' + relicDef.name + ' (' + chance + ', ' + this.relicModsText(relicDef) + ')'
      : (dropTower ? rw.crystals + ' cristais por vitória</b> · ' + dropTower.name + ' (' + chance + ')' : rw.crystals + ' cristais por vitória');
    const btn = document.createElement('button');
    btn.className = 'diff-btn';
    btn.style.setProperty('--dc', rw.color);
    btn.innerHTML =
      '<span class="dname">' + rw.name + '</span>' +
      '<span class="ddesc">' + rw.desc + '</span>' +
      '<span class="ddesc">' + RAID_WAVES + ' ondas · Chefe com ' + rw.bossHp.toLocaleString('pt-BR') +
        ' de vida e ' + Math.round(rw.bossArmor * 100) + '% de armadura</span>' +
      '<span class="raid-prize"><b>' + prizeText + '</span>';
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
  if (!this.canEnterExtraction()) return;
  this.extractionUI = { difficulty: 'normal', startHp: 1, growth: 0 };
  const hp = document.getElementById('exHpRange');
  const gr = document.getElementById('exGrowthRange');
  hp.max = EXTRACTION_START_HP_MAX;
  hp.value = '1';
  gr.max = EXTRACTION_GROWTH_MAX;
  gr.value = '0';
  this.renderExtractionSelect();
  document.getElementById('extractionModal').classList.remove('hidden');
  document.querySelector('#extractionDiffs [aria-pressed="true"]').focus({ preventScroll: true });
};

App.renderExtractionSelect = function () {
  const ui = this.extractionUI;
  const box = document.getElementById('extractionDiffs');
  if (!box) return;
  if (!box.childElementCount) {
    for (const d of EXTRACTION_DIFFICULTIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ex-diff';
      btn.dataset.difficulty = d.id;
      btn.style.setProperty('--dc', d.color);
      btn.innerHTML = '<span class="dname">' + d.name + '</span><span class="ddesc">' + d.lives + ' vidas</span>';
      btn.addEventListener('click', () => {
        this.extractionUI.difficulty = d.id;
        this.renderExtractionSelect();
      });
      box.appendChild(btn);
    }
  }
  for (const btn of box.children) {
    btn.setAttribute('aria-pressed', String(ui.difficulty === btn.dataset.difficulty));
  }
  const hpVal = document.getElementById('exHpValue');
  const grVal = document.getElementById('exGrowthValue');
  if (hpVal) hpVal.textContent = ui.startHp + '×';
  if (grVal) grVal.textContent = ui.growth + '%/onda';
  const rw = this.getExtractionRewards(ui.startHp, ui.growth, ui.difficulty);
  const preview = document.getElementById('exRewardPreview');
  if (preview) {
    preview.innerHTML =
      '<span class="ex-reward-item gems">Gemas <b>' + this.scaleGain(rw.gems).toLocaleString('pt-BR') + '</b></span>' +
      '<span class="ex-reward-item">Moedas <b>' + this.scaleGain(rw.coins).toLocaleString('pt-BR') + '</b></span>' +
      '<span class="ex-reward-item">Ouro <b>' + this.scaleGain(rw.gold).toLocaleString('pt-BR') + '</b></span>' +
      '<span class="ex-reward-item crystals">Cristais <b>' + this.scaleGain(rw.crystals).toLocaleString('pt-BR') + '</b></span>' +
      '<span class="ex-reward-item">XP base por torre <b>' + Math.round(rw.xp * this.getSkillBonuses().towerXp).toLocaleString('pt-BR') + '</b></span>' +
      '<span class="ex-reward-note">Vida dos inimigos na onda 50 · ' + rw.finalHp.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '× a vida base</span>';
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

App.openEndlessSelect = function () {
  const dialog = document.getElementById('endlessDialog');
  if (dialog.open) return;
  const choices = document.getElementById('endlessChoices');
  if (!choices.childElementCount) {
    for (const tier of ENDLESS_DIFFICULTIES) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ex-diff';
      button.style.setProperty('--dc', tier.color);
      button.dataset.endless = tier.id;
      button.innerHTML =
        '<span class="dname">' + tier.name + '</span>' +
        '<span class="ddesc">' + tier.hp + '× vida dos inimigos</span>' +
        '<span class="ddesc">' + tier.gems + '× gemas por onda</span>' +
        '<span class="ddesc">' + tier.rewards + '× XP de torres, moedas e ouro</span>';
      button.addEventListener('click', () => {
        dialog.close();
        this.startMode('endless', { endlessDifficulty: tier.id });
      });
      choices.append(button);
    }
  }
  dialog.showModal();
};

App.startMode = function (modeId, extra) {
  if (modeId === 'endlessExtreme') return this.startMode('endless', { ...extra, endlessDifficulty: 'extremo' });
  if (!Object.hasOwn(MODES_BY_ID, modeId)) return;
  if (modeId === 'training' && !this.state.devUnlocked) return;
  if (modeId === 'endless' && !extra?.endlessDifficulty && !extra?.extremeEndless) return this.openEndlessSelect();
  if (modeId === 'extraction') {
    if (!this.canEnterExtraction()) return;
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

App.shopTab = 'relics';

function foodShopWindow(purchases, now = Date.now()) {
  const period = Math.floor(now / SHOP_REFRESH_MS);
  return {
    period,
    counts: purchases?.period === period ? purchases.counts : {},
    refreshAt: (period + 1) * SHOP_REFRESH_MS
  };
}

function foodQuantityForm(food, maximum, action) {
  const disabled = maximum === 0 ? ' disabled' : '';
  return '<form class="food-quantity" data-food-id="' + food.id + '">' +
    '<input name="amount" type="number" inputmode="numeric" min="1" max="' + Math.max(1, maximum) + '" value="1" required' +
      ' aria-label="Quantidade de ' + food.name + '"' + disabled + '>' +
    '<button type="submit" class="btn btn-green" aria-label="' + action + ' ' + food.name + '"' + disabled + '>' +
      action + '</button></form>';
}

function foodStatus(id, message, success) {
  const status = document.getElementById(id);
  status.textContent = message;
  status.className = 'summon-msg ' + (success ? 'good' : 'bad');
}

function focusFoodAction(listId, foodId, fallback) {
  const form = document.getElementById(listId).querySelector('[data-food-id="' + foodId + '"]');
  (form?.querySelector('button:enabled') || fallback).focus({ preventScroll: true });
}

App.selectShopTab = function (tab) {
  this.shopTab = tab;
  for (const button of document.querySelectorAll('[data-shop-tab]')) {
    button.setAttribute('aria-pressed', String(button.dataset.shopTab === tab));
  }
  document.getElementById('shopRelicsPanel').classList.toggle('hidden', tab !== 'relics');
  document.getElementById('shopFoodPanel').classList.toggle('hidden', tab !== 'food');
  this.renderShop();
};

App.renderFoodShop = function () {
  const stock = foodShopWindow(this.state.foodPurchases);
  const grid = document.getElementById('foodShop');
  grid.dataset.period = stock.period;
  grid.innerHTML = FOODS.map((food) => {
    const remaining = Math.max(0, food.stock - (stock.counts[food.id] || 0));
    const owned = this.state.foodInventory[food.id] || 0;
    const maximum = Math.max(0, Math.min(remaining, Math.floor(this.state.coins / food.price)));
    return '<article class="food-card" style="--food-color:' + food.color + '">' +
      '<div class="food-art" aria-hidden="true">' + (PortMobile.icon(food.id) || food.icon) + '</div>' +
      '<div class="food-heading"><h3>' + food.name + '</h3><b>+' + food.xp.toLocaleString('pt-BR') + ' XP</b></div>' +
      (PortMobile.enabled ? '' : '<p>' + food.price + ' moedas por unidade</p>') +
      '<div class="food-stock">' +
      (PortMobile.enabled ? '<span title="Moedas por unidade">Moedas <b>' + food.price + '</b></span>' : '') +
      '<span>Estoque <b>' + remaining + (PortMobile.enabled ? '' : ' / ' + food.stock) + '</b></span><span>Na bolsa <b>' + owned + '</b></span></div>' +
      foodQuantityForm(food, maximum, remaining ? 'Comprar' : 'Esgotado') +
    '</article>';
  }).join('');
  const { totalUnits, totalCost } = planFoodPurchase(stock.counts, this.state.coins);
  const bulkButton = document.getElementById('btnBuyAllFoods');
  if (bulkButton) {
    bulkButton.disabled = totalUnits === 0;
    const label = totalUnits
      ? 'Comprar todas (' + totalUnits + ') · ' + totalCost.toLocaleString('pt-BR') + ' moedas'
      : 'Comprar todas';
    bulkButton.innerHTML = PortMobile.icon('shop') + label;
  }
  this.tickFoodShop();
};

App.tickFoodShop = function () {
  if (this.shopTab !== 'food' || document.getElementById('screen-shop').classList.contains('hidden')) return;
  const now = Date.now();
  const { period, refreshAt } = foodShopWindow(this.state.foodPurchases, now);
  if (document.getElementById('foodShop').dataset.period !== String(period)) {
    this.renderFoodShop();
    return;
  }
  const seconds = Math.ceil((refreshAt - now) / 1000);
  document.getElementById('foodShopTimer').textContent =
    String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
};

App.buyFood = function (id, amount) {
  if (!Object.hasOwn(FOOD_BY_ID, id) || !Number.isSafeInteger(amount) || amount < 1) return { error: 'Escolha uma quantidade válida.' };
  const food = FOOD_BY_ID[id];
  const { period, counts } = foodShopWindow(this.state.foodPurchases);
  const purchased = counts[id] || 0;
  if (amount + purchased > food.stock) return { error: 'O estoque disponível mudou. Confira a quantidade.' };
  const cost = food.price * amount;
  if (cost > this.state.coins) return { error: 'Moedas insuficientes para esta compra.' };
  const state = {
    ...this.state,
    coins: this.state.coins - cost,
    foodInventory: { ...this.state.foodInventory, [id]: (this.state.foodInventory[id] || 0) + amount },
    foodPurchases: { period, counts: { ...counts, [id]: purchased + amount } }
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar a compra.' };
  this.state = state;
  return { food, amount, cost };
};

function planFoodPurchase(counts, coins) {
  const items = [];
  let totalUnits = 0;
  let totalCost = 0;
  for (const food of [...FOODS].sort((a, b) => a.price - b.price)) {
    const remaining = food.stock - (counts[food.id] || 0);
    const amount = Math.min(remaining, Math.floor((coins - totalCost) / food.price));
    if (amount <= 0) continue;
    items.push({ id: food.id, amount });
    totalUnits += amount;
    totalCost += food.price * amount;
  }
  return { items, totalUnits, totalCost };
}

App.buyAllFoods = function () {
  const { period, counts } = foodShopWindow(this.state.foodPurchases);
  const { items, totalUnits, totalCost } = planFoodPurchase(counts, this.state.coins);
  if (!totalUnits) return { error: 'Nenhum alimento disponível dentro do seu saldo.' };
  const nextCounts = { ...counts };
  const foodInventory = { ...this.state.foodInventory };
  for (const { id, amount } of items) {
    nextCounts[id] = (counts[id] || 0) + amount;
    foodInventory[id] = (foodInventory[id] || 0) + amount;
  }
  const state = {
    ...this.state,
    coins: this.state.coins - totalCost,
    foodInventory,
    foodPurchases: { period, counts: nextCounts }
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar a compra.' };
  this.state = state;
  return { totalUnits, totalCost };
};

App.feedTower = function (towerId, foodId, amount) {
  if (!this.state.owned.includes(towerId) || !Object.hasOwn(FOOD_BY_ID, foodId)) return { error: 'Torre ou alimento indisponível.' };
  const stock = this.state.foodInventory[foodId] || 0;
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > stock) return { error: 'Quantidade indisponível na bolsa.' };
  const food = FOOD_BY_ID[foodId];
  const currentXp = this.getEvoXp(towerId);
  const unitXp = Math.round(food.xp * this.getTowerXpMultiplier(towerId));
  const remaining = remainingTowerXp(towerId, currentXp);
  if (remaining === 0) return { error: 'Esta torre já chegou ao nível máximo.' };
  if (amount > Math.ceil(remaining / unitXp)) return { error: 'Essa quantidade passa do necessário para o nível máximo.' };
  const gained = Math.min(amount * unitXp, remaining);
  const state = {
    ...this.state,
    foodInventory: { ...this.state.foodInventory, [foodId]: stock - amount },
    evolution: { ...this.state.evolution, [towerId]: currentXp + gained }
  };
  const startLevel = this.getTowerLevel(towerId);
  if (!this.save(state)) return { error: 'Não foi possível salvar o XP da torre.' };
  this.state = state;
  return { gained, startLevel, level: this.getTowerLevel(towerId) };
};

App.feedTowerAll = function (towerId) {
  if (!this.state.owned.includes(towerId)) return { error: 'Torre indisponível.' };
  const info = this.getEvoInfo(towerId);
  if (info.max) return { error: 'Esta torre já chegou ao nível máximo.' };
  const multiplier = this.getTowerXpMultiplier(towerId);
  const bag = { ...this.state.foodInventory };
  const foods = FOODS.slice().sort((a, b) => a.xp - b.xp);
  const used = [];
  let remaining = remainingTowerXp(towerId, info.xp);
  let gained = 0;
  for (const food of foods) {
    const stock = bag[food.id] || 0;
    if (!stock || remaining <= 0) continue;
    const unitXp = Math.round(food.xp * multiplier);
    const amount = Math.min(stock, Math.floor(remaining / unitXp));
    if (amount <= 0) continue;
    bag[food.id] = stock - amount;
    if (!bag[food.id]) delete bag[food.id];
    gained += amount * unitXp;
    remaining -= amount * unitXp;
    used.push({ food, amount });
  }
  if (remaining > 0) {
    const topUp = foods.find((food) => (bag[food.id] || 0) > 0);
    if (topUp) {
      const unitXp = Math.round(topUp.xp * multiplier);
      const stock = bag[topUp.id] || 0;
      bag[topUp.id] = stock - 1;
      if (!bag[topUp.id]) delete bag[topUp.id];
      gained += Math.min(unitXp, remaining);
      remaining = 0;
      const entry = used.find((item) => item.food.id === topUp.id);
      if (entry) entry.amount += 1;
      else used.push({ food: topUp, amount: 1 });
    }
  }
  if (gained <= 0) return { error: 'Sua bolsa não tem alimentos suficientes.' };
  const state = {
    ...this.state,
    foodInventory: bag,
    evolution: { ...this.state.evolution, [towerId]: info.xp + gained }
  };
  const startLevel = this.getTowerLevel(towerId);
  if (!this.save(state)) return { error: 'Não foi possível salvar o XP da torre.' };
  this.state = state;
  return { gained, used, startLevel, level: this.getTowerLevel(towerId) };
};

App.renderFeedTower = function (id) {
  const tower = TOWER_BY_ID[id];
  const info = this.getEvoInfo(id);
  const remaining = remainingTowerXp(id, info.xp);
  const multiplier = this.getTowerXpMultiplier(id);
  document.getElementById('feedTowerName').textContent = tower.name + ' · Nível ' + info.level;
  document.getElementById('feedTowerXp').textContent = info.max
    ? 'Nível máximo'
    : info.into.toLocaleString('pt-BR') + ' / ' + info.need.toLocaleString('pt-BR') + ' XP';
  const progress = document.getElementById('feedTowerProgress');
  progress.max = info.need;
  progress.value = info.into;
  const message = document.getElementById('feedTowerHint');
  message.textContent = info.max ? '' : 'Escolha um alimento da bolsa para dar XP a esta carta.' +
    (multiplier > 1 ? ' Bônus da passiva de +' + Math.round((multiplier - 1) * 100) + '% de XP.' : '');
  const list = document.getElementById('feedFoodList');
  const foodInBag = FOODS.filter(({ id }) => this.state.foodInventory[id] > 0);
  const bagCount = FOODS.reduce((total, food) => total + (this.state.foodInventory[food.id] || 0), 0);
  const feedAll = document.getElementById('btnFeedAll');
  if (feedAll) {
    feedAll.disabled = info.max || bagCount === 0;
    feedAll.textContent = bagCount
      ? 'Dar todas as comidas (' + bagCount + ')'
      : 'Dar todas as comidas';
  }
  list.innerHTML = foodInBag.length ? foodInBag.map((food) => {
    const stock = this.state.foodInventory[food.id];
    const unitXp = Math.round(food.xp * multiplier);
    const maximum = Math.min(stock, Math.ceil(remaining / unitXp));
    return '<div class="feed-food-row" style="--food-color:' + food.color + '">' +
      '<span class="feed-food-icon" aria-hidden="true">' + (PortMobile.icon(food.id) || food.icon) + '</span>' +
      '<div><strong>' + food.name + '</strong><small>+' + unitXp.toLocaleString('pt-BR') + ' XP · ' + stock + ' na bolsa</small></div>' +
      foodQuantityForm(food, maximum, 'Dar') + '</div>';
  }).join('') : '<p class="empty-note">Sua bolsa está vazia. Compre alimentos na Loja.</p>';
};

App.openFeedTower = function () {
  const id = conquestState.towerId;
  const dialog = document.getElementById('feedTowerDialog');
  if (conquestState.mode !== 'deck' || !this.state.owned.includes(id) || dialog.open) return;
  document.getElementById('feedMsg').textContent = '';
  this.renderFeedTower(id);
  dialog.showModal();
};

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
  const gems = document.getElementById('shopGems');
  const coins = document.getElementById('shopCoins');
  const gold = document.getElementById('shopGold');
  if (gems) gems.textContent = this.state.gems;
  if (coins) coins.textContent = this.state.coins;
  if (gold) gold.textContent = this.state.gold || 0;
  if (this.shopTab === 'food') {
    this.renderFoodShop();
    return;
  }
  this.ensureShop();
  const rc = document.getElementById('relicCount');
  if (rc) rc.textContent = this.state.relics.length;
  const stock = (this.state.shop && this.state.shop.stock) || [];
  const sc = document.getElementById('shopCount');
  if (sc) sc.textContent = stock.length;

  const renderCard = (relic, options, actions) => {
    const build = (close) => {
      const card = this.relicCardEl(relic, options);
      for (const [selector, action] of Object.entries(actions)) {
        card.querySelector(selector).addEventListener('click', () => {
          close?.();
          action();
        });
      }
      return card;
    };
    if (!PortMobile.enabled) return build();
    return PortMobile.relicTile(relic, options.stock ? options.cost + ' ouro' : options.status, build);
  };

  const shop = document.getElementById('relicShop');
  if (shop) {
    shop.innerHTML = '';
    for (const relic of stock) {
      const cost = relic.price != null ? relic.price : RELIC_COST[relic.rarity];
      const affordable = (this.state.gold || 0) >= cost;
      const actions = affordable ? { '.buy-btn': () => App.buyRelicFromStock(relic.id) } : {};
      shop.appendChild(renderCard(relic, { stock: true, cost, affordable }, actions));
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
      inv.appendChild(renderCard(relic, { stock: false, status, sell }, {
        '.rc-equip': () => App.openRelicAssign(relic.id),
        '.rc-sell': () => App.sellRelic(relic.id)
      }));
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
  for (const [id, key] of [['exchangeGems', 'gems'], ['exchangeCoins', 'coins'],
    ['exchangeGold', 'gold'], ['exchangeCrystals', 'crystals']]) {
    document.getElementById(id).textContent = (this.state[key] || 0).toLocaleString('pt-BR');
  }
  this.setExchangeMsg('', '');
};

function formatExchangeAmount(resource, amount) {
  const singular = { coins: 'moeda', crystals: 'cristal', gems: 'gema' };
  const label = resource === 'gold' ? 'de ouro' : amount === 1 ? singular[resource] : EXCHANGE_LABELS[resource];
  return amount.toLocaleString('pt-BR') + ' ' + label;
}

App.exchangeResources = function (id, amount) {
  if (!Object.hasOwn(EXCHANGE_OFFERS, id)) return;
  const { from, to, cost, reward } = EXCHANGE_OFFERS[id];
  if (!Number.isSafeInteger(amount) || amount < cost) {
    this.setExchangeMsg('Informe um valor inteiro a partir de ' + formatExchangeAmount(from, cost) + '.', 'bad');
    return;
  }
  const lots = Math.floor(amount / cost);
  const spent = lots * cost;
  const received = lots * reward;
  const balance = (this.state[to] || 0) + received;
  if (spent > (this.state[from] || 0)) {
    this.setExchangeMsg('Saldo de ' + EXCHANGE_LABELS[from] + ' insuficiente.', 'bad');
    return;
  }
  if (!Number.isSafeInteger(balance)) {
    this.setExchangeMsg('Use uma quantidade menor para trocar.', 'bad');
    return;
  }
  const state = { ...this.state, [from]: this.state[from] - spent, [to]: balance };
  if (!this.save(state)) {
    this.setExchangeMsg('Não foi possível salvar a troca.', 'bad');
    return;
  }
  this.state = state;
  this.renderExchange();
  this.renderHome();
  this.setExchangeMsg('Você trocou ' + formatExchangeAmount(from, spent) + ' por ' + formatExchangeAmount(to, received) + '.', 'good');
};

App.setDevMsg = function (text, cls) {
  const el = document.getElementById('devMsg');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'summon-msg' + (cls ? ' ' + cls : '');
};

App.setDevCodeMsg = function (text, cls) {
  const el = document.getElementById('devCodeMsg');
  if (!el) return;
  el.textContent = text || '';
  el.className = 'dev-code-msg' + (cls ? ' ' + cls : '');
};

App.updateDevAccessUI = function () {
  const unlocked = Boolean(this.state && this.state.devUnlocked);
  const box = document.getElementById('devUnlockedBox');
  if (box) box.classList.toggle('hidden', !unlocked);
};

function describeCodeReward(reward) {
  const resources = [['gems', 'gemas'], ['coins', 'moedas'], ['gold', 'de ouro'], ['crystals', 'cristais']];
  const parts = resources.filter(([id]) => reward[id]).map(([id, label]) => reward[id] + ' ' + label);
  for (const [id, amount] of Object.entries(reward.food || {})) {
    const food = FOOD_BY_ID[id];
    if (food) parts.push(amount + '× ' + food.name);
  }
  for (const id of reward.towers || []) {
    const tower = TOWER_BY_ID[id];
    if (tower) parts.push(tower.name + ' (torre)');
  }
  return parts.join(' · ');
}

App.redeemCode = function (code) {
  if (!Object.hasOwn(REWARD_CODES, code)) return { error: 'Código inválido.' };
  if (this.state.redeemedCodes.includes(code)) return { error: 'Este código já foi resgatado.' };
  const codeReward = REWARD_CODES[code];
  const reward = { ...codeReward };
  for (const currency of ['gems', 'coins', 'gold', 'crystals']) {
    if (reward[currency]) reward[currency] = this.scaleGain(reward[currency]);
  }
  if (reward.food) reward.food = Object.fromEntries(Object.entries(reward.food).map(([id, count]) => [id, this.scaleGain(count)]));
  const foodInventory = { ...this.state.foodInventory };
  for (const [id, amount] of Object.entries(reward.food || {})) {
    foodInventory[id] = (foodInventory[id] || 0) + amount;
  }
  const owned = Array.isArray(this.state.owned) ? [...this.state.owned] : [];
  const potentials = { ...this.state.potentials };
  let duplicateCoins = 0;
  for (const id of reward.towers || []) {
    const tower = TOWER_BY_ID[id];
    if (!tower) continue;
    if (owned.includes(id)) {
      duplicateCoins += this.scaleGain(RARITIES[tower.rarity]?.dupCoins || 10);
    } else {
      owned.push(id);
      potentials[id] = normalizeTowerPotential(null, Math.random, this.getSkillBonuses().luck);
    }
  }
  const state = {
    ...this.state,
    gems: this.state.gems + (reward.gems || 0),
    coins: this.state.coins + (reward.coins || 0) + duplicateCoins,
    gold: this.state.gold + (reward.gold || 0),
    crystals: this.state.crystals + (reward.crystals || 0),
    owned,
    potentials,
    foodInventory,
    redeemedCodes: [...this.state.redeemedCodes, code]
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar o resgate.' };
  this.state = state;
  this.renderHome();
  return { reward, duplicateCoins };
};

App.submitDevCode = function () {
  const input = document.getElementById('devCodeInput');
  const code = input.value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (code === 'dev') {
    const state = { ...this.state, devUnlocked: true };
    if (!this.save(state)) {
      this.setDevCodeMsg('Não foi possível salvar o acesso Dev.', 'bad');
      return;
    }
    this.state = state;
    input.value = '';
    input.removeAttribute('aria-invalid');
    this.updateDevAccessUI();
    this.setDevCodeMsg('Modo Dev ativo.', 'good');
    document.getElementById('btnOpenDevFromSettings').focus();
    return;
  }
  const result = this.redeemCode(code);
  if (result.reward) {
    input.value = '';
    input.removeAttribute('aria-invalid');
    this.setDevCodeMsg('Recompensa resgatada · ' + describeCodeReward(result.reward), 'good');
    return;
  }
  this.setDevCodeMsg(result.error, 'bad');
  input.setAttribute('aria-invalid', 'true');
  input.focus();
  input.select();
};

App.openDevPanel = function () {
  if (!this.state || !this.state.devUnlocked) {
    this.setDevCodeMsg('Digite o código dev em Configurações para liberar o painel.', 'bad');
    return;
  }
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
    const chances = this.getWheelChances(false);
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
  this.setDevMsg('Salvo! Total da roleta: ' + formatChance(total) + '.', 'good');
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
  const rewards = data.rewards || { gems: 0, coins: 0, gold: 0, crystals: 0 };
  const screen = document.getElementById('screen-results');
  if (screen) screen.style.setProperty('--res-accent', data.win ? '#7fe3b5' : '#ff8b8b');

  document.getElementById('resKicker').textContent = data.win ? 'VITÓRIA' : 'FIM DE JOGO';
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
  if (!data.hideGems) addPill('Gemas', rewards.gems);
  addPill('Moedas', rewards.coins);
  addPill('Ouro', rewards.gold);
  if (rewards.crystals > 0) {
    const p = document.createElement('span');
    p.className = 'pill crystals';
    p.innerHTML = 'Cristais <b>+' + rewards.crystals.toLocaleString('pt-BR') + '</b>';
    rw.appendChild(p);
  }
  for (const [id, amount] of Object.entries(rewards.food || {})) {
    const food = FOOD_BY_ID[id];
    if (!food || !(amount > 0)) continue;
    const p = document.createElement('span');
    p.className = 'pill food-pill';
    p.innerHTML = (PortMobile.icon(food.id) || food.icon) + ' ' + food.name + ' <b>+' + amount.toLocaleString('pt-BR') + '</b>';
    rw.appendChild(p);
  }
  if (data.xp > 0) {
    const p = document.createElement('span');
    p.className = 'pill shiny-pill';
    p.innerHTML = 'XP das cartas <b>+' + data.xp.toLocaleString('pt-BR') + '</b>';
    rw.appendChild(p);
  }
  if (data.playerXp > 0) {
    const p = document.createElement('span');
    p.className = 'pill player-xp';
    p.innerHTML = 'XP do jogador <b>+' + data.playerXp.toLocaleString('pt-BR') + '</b>' +
      (data.playerLevelUp ? ' · Nível ' + data.playerLevel : '');
    rw.appendChild(p);
  }

  const dropEl = document.getElementById('resDrop');
  if (data.drop) {
    dropEl.textContent = data.drop;
    dropEl.classList.remove('hidden');
  } else {
    dropEl.classList.add('hidden');
    dropEl.textContent = '';
  }

  const towerDamage = (data.damageReports || []).slice().sort((a, b) => b.damage - a.damage || a.number - b.number);
  const totalDamage = towerDamage.reduce((total, tower) => total + tower.damage, 0);
  document.getElementById('resDamageTotal').textContent = Math.round(totalDamage).toLocaleString('pt-BR');
  const damageList = document.getElementById('resTowerDamage');
  const highestDamage = towerDamage[0]?.damage || 1;
  damageList.innerHTML = towerDamage.length ? towerDamage.map(({ def, c, r, number, damage }) => {
    const color = RARITIES[def.rarity].color;
    return '<div class="damage-row" style="--damage-color:' + color + ';--damage-share:' + (100 * damage / highestDamage) + '%">' +
      '<div><strong style="color:' + color + '">' + def.name + '</strong><small>Torre ' + number + ' · Coluna ' + (c + 1) + ' · Linha ' + (r + 1) + '</small></div>' +
      '<b class="damage-value">' + Math.round(damage).toLocaleString('pt-BR') + '</b>' +
      '<span class="damage-share" aria-hidden="true"><span></span></span></div>';
  }).join('') : '<div class="empty-note">Nenhuma torre construída nesta partida.</div>';
  if (PortMobile.enabled) {
    const leader = document.getElementById('mobileDamageLeader');
    leader.replaceChildren(...Array.from(damageList.children).slice(0, 2).map(row => row.cloneNode(true)));
    document.querySelector('#mobileMatchReport .results-card-xp').open = false;
  }

  const bd = document.getElementById('resBreakdown');
  bd.innerHTML = '';
  if (!data.rows || !data.rows.length) {
    bd.innerHTML = '<div class="empty-note">Nenhuma torre usada nesta partida.</div>';
  } else {
    const head = document.createElement('div');
    head.className = 'res-row head';
    head.innerHTML = '<span>Carta</span><span>Dano</span><span>XP</span><span>Nível</span>';
    bd.appendChild(head);
    for (const r of data.rows) {
      const row = document.createElement('div');
      row.className = 'res-row' + (r.shiny ? ' shiny' : '');
      row.innerHTML =
        '<span class="res-name" style="color:' + (r.shiny ? '#fde047' : r.color) + '">' +
          (r.shiny ? '★ ' : '') + r.name +
          (r.passive ? '<em class="res-passive" style="color:' + passiveColor(r.passive) + '"> · ' + r.passive.name + '</em>' : '') +
          '<small>' + (r.shiny ? 'SHINY' : r.rarity) + '</small></span>' +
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

App.renderTowerIndex = function () {
  const source = document.getElementById('towerIndexSource');
  const rarity = document.getElementById('towerIndexRarity');
  const grid = document.getElementById('towerIndexGrid');
  const template = document.getElementById('towerIndexCard');
  const fusions = source.value === 'fusions';
  const catalog = fusions ? Array.from(TowerFusion.recipes.values()) : Object.values(TOWER_BY_ID);
  catalog.sort((a, b) => RARITIES[a.rarity].order - RARITIES[b.rarity].order);

  const available = new Set(catalog.map(tower => tower.rarity));
  for (const option of rarity.options) option.disabled = !!option.value && !available.has(option.value);
  if (rarity.selectedOptions[0].disabled) rarity.value = '';

  const shown = catalog.filter(tower => !rarity.value || tower.rarity === rarity.value);
  const numbers = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: PortMobile.enabled ? 0 : 1 });
  const cards = document.createDocumentFragment();
  for (const tower of shown) {
    const tier = RARITIES[tower.rarity];
    const card = template.content.firstElementChild.cloneNode(true);
    card.dataset.towerId = tower.id;
    card.style.setProperty('--index-rarity', tier.color);
    const canvas = card.querySelector('canvas');
    TowerArt.drawMiniIcon(canvas.getContext('2d'), tower, canvas.width);

    let stats;
    let detail;
    if (tower.parents) {
      const [base, material] = tower.parents;
      const baseStats = this.getTowerStats(base, { baseOnly: true });
      const materialStats = this.getTowerStats(material, { baseOnly: true });
      stats = TowerFusion.propose({ def: base, ...baseStats }, material, materialStats).result;
      detail = base.name + ' + ' + material.name;
    } else {
      stats = this.getTowerStats(tower, { baseOnly: true });
      if (tower.income) detail = '+' + numbers.format(tower.income) + ' ouro por segundo';
      else if (tower.buff) detail = 'Fortalece torres próximas';
      else if (tower.slowAura) detail = 'Retarda inimigos próximos';
      else if (tower.workshop) detail = 'Oficina';
      else if (tier.chance === 0) detail = 'Exclusiva de Raid';
      else if (tower.chain && !tower.splash) detail = 'Ataque em cadeia';
      else detail = this.attackTypeLabel(tower);
    }

    card.querySelector('.index-card-rarity').textContent = tier.name;
    card.querySelector('h3').textContent = tower.name;
    card.querySelector('.index-card-role').textContent = detail;
    card.querySelector('.index-hit').textContent = numbers.format(stats.damage);
    card.querySelector('.index-dps').textContent = numbers.format(stats.damage * stats.rate);
    if (PortMobile.enabled) {
      const [hit, dps] = card.querySelectorAll('dt');
      hit.textContent = 'Por acerto';
      dps.textContent = 'DPS';
      dps.title = 'Dano por segundo';
    }
    cards.appendChild(card);
  }
  grid.replaceChildren(cards);
  document.getElementById('towerIndexCount').textContent = shown.length +
    (fusions ? (shown.length === 1 ? ' fusão' : ' fusões') : (shown.length === 1 ? ' torre' : ' torres'));
};

App.getFarmIncome = function (tower, income = tower.income) {
  const mods = this.getTowerPassive(tower.id)?.mods;
  const boost = 1 + ((mods?.damage || 0) + (mods?.rate || 0) + (mods?.range || 0)) * 0.6;
  return income * Math.max(0.2, boost);
};

App.towerCardEl = function (tower, inDeck, onClick) {
  const rar = RARITIES[tower.rarity];
  const evo = this.getEvoInfo(tower.id);
  const stats = this.getTowerStats(tower);
  let statText;
  if (tower.income) {
    statText = 'Gera <b>' + (Math.round(this.getFarmIncome(tower) * 10) / 10) + '</b> ouro/s';
  } else if (tower.buff) {
    const buffPassive = this.getTowerPassive(tower.id);
    const buffDamage = tower.buff.damage * (buffPassive ? 1 + (buffPassive.mods.damage || 0) : 1);
    statText = 'Alc <b>' + stats.range + '</b> &middot; +' + Math.round(buffDamage * 100) + '% dano';
  } else if (tower.slowAura) {
    statText = 'Alc <b>' + stats.range + '</b> &middot; lento';
  } else {
    statText = 'Dano <b>' + stats.damage + '</b> &middot; Alc <b>' + stats.range + '</b>';
  }
  const el = document.createElement('div');
  const shiny = this.isShiny(tower.id);
  el.className = 'tcard' + (inDeck ? ' in-deck' : '') + (shiny ? ' shiny' : '');
  el.dataset.dragTower = tower.id;
  el.style.borderLeftColor = shiny ? '#fde047' : rar.color;
  el.style.setProperty('--rar-glow', shiny ? 'rgba(253,224,71,0.55)' : (rar.glow || 'rgba(160,190,255,0.2)'));
  const shinyTag = shiny ? '<span class="tc-shiny">★ SHINY</span>' : '';
  const passive = this.getTowerPassive(tower.id);
  const passiveTag = passive
    ? '<span class="tc-passive" style="--pc:' + passiveColor(passive) + '">' + passive.name + '</span>'
    : '';
  el.innerHTML =
    '<div class="tc-art"><canvas class="tc-canvas" width="160" height="78"></canvas></div>' +
    '<div class="tc-top">' +
      '<span class="tc-name">' + (shiny ? '★ ' : '') + tower.name + '</span>' +
      '<span class="tc-rarity" style="color:' + (shiny ? '#fde047' : rar.color) + '">' + (shiny ? 'SHINY' : rar.name) + '</span>' +
    '</div>' +
    (shinyTag || passiveTag ? '<div class="tc-tags">' + shinyTag + passiveTag + '</div>' : '') +
    '<div class="tc-stats"><span class="tc-type">' + this.attackTypeLabel(tower) + '</span> ' + statText + '</div>' +
    '<div class="tc-desc">' + (tower.desc || '') + '</div>' +
    '<div class="tc-cost">Custo ' + this.getTowerCost(tower) + ' ouro</div>' +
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
      if (rafId || !PortMobile.animations) return;
      startT = performance.now();
      const tick = (now) => {
        if (!el.isConnected) { rafId = 0; return; }
        const elapsed = Math.max(0, (now - startT) / 1000);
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
  const deckCrystals = document.getElementById('deckCrystals');
  if (deckCrystals) deckCrystals.textContent = this.state.crystals || 0;
  document.getElementById('deckCount').textContent = this.state.deck.length + '/' + DECK_SIZE;
  document.getElementById('collectionCount').textContent = this.state.owned.length;

  const slotsEl = document.getElementById('deckSlots');
  const mobileCollection = PortMobile.deckCollection;
  const renderTile = (tower, inDeck) => PortMobile.deckTile(tower, {
    inDeck, shiny: this.isShiny(tower.id), onClick: () => this.openTowerPopup(tower.id)
  });
  slotsEl.innerHTML = '';
  for (let i = 0; i < DECK_SIZE; i++) {
    const id = this.state.deck[i];
    const slot = document.createElement('div');
    slot.dataset.deckSlot = i;
    if (id && TOWER_BY_ID[id]) {
      const tower = TOWER_BY_ID[id];
      if (mobileCollection) {
        slot.className = 'slot filled';
        slot.appendChild(renderTile(tower, true));
        slotsEl.appendChild(slot);
        continue;
      }
      const rar = RARITIES[tower.rarity];
      const evo = this.getEvoInfo(id);
      const shiny = this.isShiny(id);
      const passive = this.getTowerPassive(id);
      slot.className = 'slot filled' + (shiny ? ' shiny' : '');
      slot.dataset.dragTower = id;
      slot.style.borderLeftColor = shiny ? '#fde047' : rar.color;
      slot.style.borderLeftWidth = '3px';
      slot.title = tower.name + (passive ? ' · ' + passive.name : '');
      slot.innerHTML =
        '<canvas class="slot-art" width="38" height="38"></canvas>' +
        '<div>' +
          '<div style="font-weight:700;font-size:12.5px">' + (shiny ? '★ ' : '') + tower.name + '</div>' +
          '<div style="font-size:10px;font-weight:700;color:' + (shiny ? '#fde047' : rar.color) + '">' + (shiny ? 'SHINY' : rar.name) + '</div>' +
          '<div style="font-size:10px;color:#93a4c4">Lv ' + evo.level +
            (passive ? '<span style="color:' + passiveColor(passive) + '"> · ' + passive.name + '</span>' : '') +
          '</div>' +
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
  const owned = this.state.owned
    .map((id) => TOWER_BY_ID[id])
    .filter(Boolean);
  if (mobileCollection) {
    const sortByDps = mobileCollection.sort.value === 'dps';
    const ranked = owned.map(tower => {
      const stats = sortByDps ? this.getTowerStats(tower) : null;
      return { tower, dps: stats ? stats.damage * stats.rate : 0 };
    }).sort((a, b) => b.dps - a.dps ||
      RARITIES[b.tower.rarity].order - RARITIES[a.tower.rarity].order || a.tower.name.localeCompare(b.tower.name, 'pt-BR'));
    mobileCollection.update(ranked.map(({ tower }) => tower), tower => renderTile(tower, this.state.deck.includes(tower.id)));
  } else {
    grid.innerHTML = '';
    owned.sort((a, b) => {
      const sa = this.isShiny(a.id) ? 1 : 0;
      const sb = this.isShiny(b.id) ? 1 : 0;
      const ra = RARITIES[a.rarity].order;
      const rb = RARITIES[b.rarity].order;
      return sb - sa || ra - rb || a.name.localeCompare(b.name);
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
  if (!w || !Array.isArray(w.slots) || !Number.isFinite(w.refreshAt) || now >= w.refreshAt ||
      w.slots.length !== 11 || w.slots.some(id => !TOWER_BY_ID[id])) {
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

const regularChanceFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, roundingMode: 'trunc' });
const rareChanceFormat = new Intl.NumberFormat('pt-BR', { maximumSignificantDigits: 3, roundingMode: 'trunc' });

function formatChance(percent) {
  const formatter = percent > 0 && percent < 1 ? rareChanceFormat : regularChanceFormat;
  return formatter.format(percent) + '%';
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
  const crystalsEl = document.getElementById('summonCrystals');
  if (crystalsEl) crystalsEl.textContent = App.state.crystals || 0;
  const balanceEl = document.getElementById('crystalsBalance');
  if (balanceEl) balanceEl.textContent = App.state.crystals || 0;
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
      '<span class="fname">' + (this.isShiny(tower.id) ? '★ ' : '') + tower.name + '</span>' +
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
  const shinyLi = document.createElement('li');
  shinyLi.className = 'shiny-rate';
  shinyLi.innerHTML =
    '<span style="color:#fde047">★ Shiny base (Potencial B)</span>' +
    '<span style="color:#fde047">' + formatChance(100 * this.luckyChance(SHINY_CHANCE_PERCENT / 100)) + '</span>';
  rates.appendChild(shinyLi);
  const passiveLi = document.createElement('li');
  passiveLi.className = 'passive-rate';
  passiveLi.innerHTML =
    '<span style="color:#67e8f9">◆ Passiva em qualquer invocação</span>' +
    '<span style="color:#67e8f9">' + formatChance(100 * this.luckyChance(PASSIVE_CHANCE_PERCENT / 100)) + '</span>';
  rates.appendChild(passiveLi);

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
  const shiny = grant.becameShiny || grant.shiny;
  const passive = grant.passive;
  resultEl.innerHTML =
    'Voce obteve <span style="color:' + rar.color + '">' + (shiny ? '★ ' : '') + tower.name + '</span>' +
    ' <small style="color:' + rar.color + '">(' + rar.name + (shiny ? ' SHINY' : '') + ')</small>' +
    (passive ? '<div class="wheel-passive" style="color:' + passiveColor(passive) + '">◆ ' + passive.name + ' · ' + passive.desc + '</div>' : '');
  resultEl.style.textShadow = shiny ? '0 0 22px #fde047' : '0 0 18px ' + rar.glow;
  if (grant.becameShiny) setSummonMsg('SHINY! Dano e XP em dobro.', 'good');
  else if (grant.passiveChanged) setSummonMsg('Passiva: ' + passive.name + '!', 'good');
  else if (grant.passiveBlocked) setSummonMsg('Passiva travada mantida: ' + passive.name + '.', 'good');
  else if (grant.dup) setSummonMsg('Duplicada! +' + grant.coins + ' moedas.', 'good');
  else setSummonMsg('Nova torre adicionada a colecao!', 'good');
  App.renderHome();
  refreshSummonResources();
  updateSummonButtons();
}

const conquestState = { raf: 0, start: 0, item: null, mode: 'conquest', towerId: null, pickingSlot: null, slotStops: [] };
const crystalState = {
  tab: 'passives', selectedId: null, spinTimer: 0, fastTimer: 0, fastSpinning: false,
  autoLocks: new Map(), message: '', messageClass: ''
};

App.clearConquestSlotRafs = function () {
  while (conquestState.slotStops.length) {
    const fn = conquestState.slotStops.pop();
    if (fn) fn();
  }
};

App.closeConquest = function () {
  const feeding = document.getElementById('feedTowerDialog');
  if (feeding.open) feeding.close();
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
  document.getElementById('btnFeedTower').classList.toggle('hidden', conquestState.mode !== 'deck' || !towerId);
  document.getElementById('btnTowerPotential').classList.toggle('hidden', conquestState.mode !== 'deck' || !towerId);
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
  if (tower.income) {
    addStat('Renda', '+' + (Math.round(this.getFarmIncome(tower) * 10) / 10) + ' ouro/s');
  } else if (tower.buff) {
    const p = this.getTowerPassive(tower.id);
    const bd = tower.buff.damage * (p ? 1 + (p.mods.damage || 0) : 1);
    const br = (tower.buff.rate || 0) * (p ? 1 + (p.mods.rate || 0) : 1);
    addStat('Buff', '+' + Math.round(bd * 100) + '% dano · +' + Math.round(br * 100) + '% cad');
  } else if (tower.slowAura) {
    const p = this.getTowerPassive(tower.id);
    const slowPower = p ? 1 + ((p.mods.damage || 0) + (p.mods.rate || 0)) * 0.25 : 1;
    const auraKind = tower.slowAura.slowType === 'magic' ? 'Lentidão mágica ' : 'Lentidão ';
    addStat('Aura', auraKind + Math.round((1 - Math.max(0.08, 1 - (1 - tower.slowAura.factor) * slowPower)) * 100) + '%');
  } else {
    const st = this.getTowerStats(tower);
    addStat('Dano', PortMobile.enabled ? PortMobile.formatStat(st.damage) : st.damage);
    if (PortMobile.enabled) addStat('DPS', PortMobile.formatStat(st.damage * st.rate));
    addStat('Alcance', st.range);
    addStat('Cadência', st.rate + '/s');
    if (tower.slow) {
      const slowKind = tower.slowType === 'magic' ? 'Mágica ' : '';
      addStat('Lentidão', slowKind + Math.round((1 - tower.slow) * 100) + '%');
    }
  }
  addStat('Nível', this.getTowerLevel(tower.id));
  addStat('Custo', this.getTowerCost(tower) + ' ouro');
  if (this.isShiny(tower.id)) {
    const s = document.createElement('span');
    s.className = 'pill shiny-pill';
    s.innerHTML = '★ Shiny <b>dano e XP x2</b>';
    statsEl.appendChild(s);
  }
};

App.renderPassivePanel = function (tower) {
  const box = document.getElementById('cqPassive');
  if (!box) return;
  if (!tower || !this.state.owned.includes(tower.id)) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');

  const passives = this.getTowerPassives(tower.id);

  let html = '<div class="cq-passive-head">Passiva da torre</div>';

  if (passives.length) {
    html += passives.map((passive, slot) => {
      const color = passiveColor(passive);
      const locked = this.isPassiveSlotLocked(tower.id, slot);
      return '<div class="cq-passive-card" style="--pc:' + color + '">' +
        '<div class="cq-passive-top">' +
          '<b style="color:' + color + '">◆ ' + passive.name + '</b>' +
          '<span class="cq-lock' + (locked ? ' on' : '') + '">' + (locked ? 'Travada' : 'Livre') + '</span>' +
        '</div>' +
        '<div class="cq-passive-desc">' + passive.desc + '</div>' +
      '</div>';
    }).join('');
  } else {
    html += '<div class="cq-passive-empty">Sem passiva.</div>';
  }

  box.innerHTML = html;
};

App.savePassiveLocks = function (id, lock) {
  const state = { ...this.state, passiveLocks: { ...this.state.passiveLocks, [id]: lock } };
  if (!this.save(state)) return false;
  this.state = state;
  return true;
};

App.togglePassiveLock = function (id, slot = 0) {
  if (document.getElementById('screen-crystals').classList.contains('hidden')) return;
  if (crystalState.spinTimer || crystalState.fastSpinning) return;
  const ids = this.getTowerPassiveIds(id);
  if (!ids[slot]) return;
  const lock = this.getPassiveLock(id);
  const key = slot === 1 ? 'secondary' : 'primary';
  lock[key] = !lock[key];
  if (this.savePassiveLocks(id, lock)) {
    crystalState.message = PASSIVE_BY_ID[ids[slot]].name + (lock[key] ? ' travada.' : ' destravada.');
    crystalState.messageClass = 'good';
  } else {
    crystalState.message = 'Não foi possível salvar a trava.';
    crystalState.messageClass = 'bad';
  }
  this.renderCrystals();
};

App.validatePassiveReroll = function (id) {
  if (document.getElementById('screen-crystals').classList.contains('hidden')) {
    return { error: 'Abra a aba Cristais para girar uma passiva.' };
  }
  if (!this.state.owned.includes(id)) return { error: 'Torre indisponível.' };
  const ids = this.getTowerPassiveIds(id);
  const lock = this.getPassiveLock(id);
  if (ids.length === 2 && lock.primary && lock.secondary) {
    return { error: 'As duas passivas estão travadas. Destrave uma para girar.' };
  }
  const cost = this.passiveRerollCost(id);
  const have = this.state.crystals || 0;
  if (have < cost) {
    return { error: 'Cristais insuficientes: precisa de ' + cost + ' e você tem ' + have + '.' };
  }
  return { error: null, cost };
};

App.spendPassiveReroll = function (id, autoLockIds) {
  const check = this.validatePassiveReroll(id);
  if (check.error) return check;
  const cost = check.cost;
  const tower = TOWER_BY_ID[id];
  const ids = this.getTowerPassiveIds(id);
  const lock = this.getPassiveLock(id);
  const next = ids.filter((_, slot) => slot === 1 ? lock.secondary : lock.primary);
  const nextLocks = next.map(() => true);
  const count = this.rollLucky(PASSIVE_DOUBLE_CHANCE_PERCENT / 100) ? 2 : 1;
  while (next.length < count) {
    const pid = this.rollPassive(tower, [...ids, ...next]);
    if (!pid) return { error: 'Nenhuma passiva disponível para este giro.' };
    next.push(pid);
    nextLocks.push(false);
  }
  if (next.length === 2 && lock.secondary && ids[1]) {
    next.reverse();
    nextLocks.reverse();
  }
  const autoLocked = [];
  for (const [slot, pid] of next.entries()) {
    if (nextLocks[slot] || !autoLockIds?.has(pid)) continue;
    nextLocks[slot] = true;
    autoLocked.push(PASSIVE_BY_ID[pid]);
  }

  const state = {
    ...this.state,
    crystals: this.state.crystals - cost,
    passiveLocks: {
      ...this.state.passiveLocks,
      [id]: {
        primary: nextLocks[0],
        secondary: Boolean(nextLocks[1])
      }
    },
    passives: { ...this.state.passives, [id]: next }
  };
  if (!this.save(state)) return { error: 'Não foi possível salvar a nova passiva.' };
  this.state = state;
  return {
    error: null,
    cost,
    passives: next.map((pid) => PASSIVE_BY_ID[pid]),
    doubled: next.length === 2,
    rolled: next.some(pid => !ids.includes(pid)),
    autoLocked
  };
};

App.stopFastSpin = function (note, cls) {
  if (crystalState.fastTimer) {
    clearInterval(crystalState.fastTimer);
    crystalState.fastTimer = 0;
  }
  const wasSpinning = crystalState.fastSpinning;
  crystalState.fastSpinning = false;
  if (note === false) return;
  if (typeof note === 'string') {
    crystalState.message = note;
    crystalState.messageClass = cls || '';
  } else if (wasSpinning) {
    crystalState.message = 'Giro automático cancelado.';
    crystalState.messageClass = 'good';
  }
  const screen = document.getElementById('screen-crystals');
  if (wasSpinning && screen && !screen.classList.contains('hidden')) this.renderCrystals();
};

App.fastSpinStep = function (id, autoLockIds) {
  if (!crystalState.fastSpinning) return;
  const screen = document.getElementById('screen-crystals');
  if (!screen || screen.classList.contains('hidden') || crystalState.selectedId !== id) {
    this.stopFastSpin(false);
    return;
  }
  const result = this.spendPassiveReroll(id, autoLockIds);
  if (result.error) {
    this.stopFastSpin(result.error, 'bad');
    return;
  }
  if (result.autoLocked.length) {
    const names = result.autoLocked.map(passive => passive.name).join(' e ');
    this.stopFastSpin('Trava automática: ' + names + ' · −' + result.cost + ' ◆.', 'good');
    return;
  }
  this.renderCrystals();
};

App.toggleFastSpin = function (id) {
  if (crystalState.fastSpinning) {
    this.stopFastSpin();
    return;
  }
  if (crystalState.spinTimer) return;
  const autoLockIds = crystalState.autoLocks.get(id);
  const ids = this.getTowerPassiveIds(id);
  const lock = this.getPassiveLock(id);
  const currentTargets = [];
  let lockedTargets = 0;
  for (const [slot, pid] of ids.entries()) {
    if (!autoLockIds?.has(pid)) continue;
    const key = slot === 1 ? 'secondary' : 'primary';
    if (lock[key]) {
      lockedTargets++;
      continue;
    }
    lock[key] = true;
    currentTargets.push(PASSIVE_BY_ID[pid].name);
  }
  if (currentTargets.length) {
    const saved = this.savePassiveLocks(id, lock);
    crystalState.message = saved ? 'Trava automática: ' + currentTargets.join(' e ') + '.' : 'Não foi possível salvar a trava.';
    crystalState.messageClass = saved ? 'good' : 'bad';
    this.renderCrystals();
    return;
  }
  if (lockedTargets && lockedTargets === autoLockIds.size) {
    crystalState.message = 'As passivas marcadas já estão travadas.';
    crystalState.messageClass = 'good';
    this.renderCrystals();
    return;
  }
  const check = this.validatePassiveReroll(id);
  if (check.error) {
    crystalState.message = check.error;
    crystalState.messageClass = 'bad';
    this.renderCrystals();
    return;
  }
  crystalState.fastSpinning = true;
  crystalState.message = 'Giro automático ativo · 10 giros por segundo.';
  crystalState.messageClass = 'good';
  crystalState.fastTimer = setInterval(() => this.fastSpinStep(id, autoLockIds), 100);
  this.renderCrystals();
};

App.renderCrystalRates = function (towerId) {
  const list = document.getElementById('crystalPassiveRates');
  const passiveIds = this.getTowerPassiveIds(towerId);
  const tower = TOWER_BY_ID[towerId];
  const targets = crystalState.autoLocks.get(towerId);
  const targetCount = targets?.size || 0;
  document.getElementById('crystalAutoLockCount').textContent = targetCount === 1 ? '1 marcada' : targetCount + ' marcadas';
  list.disabled = !tower || Boolean(crystalState.spinTimer) || crystalState.fastSpinning;
  const luck = this.getSkillBonuses().luck;
  const rateKey = (tower?.id || '') + ':' + passiveIds.join(',') + ':' + luck;
  if (list.dataset.rates === rateKey) return;

  const opened = new Set(Array.from(list.querySelectorAll('details[open]'), (group) => group.dataset.rarity));
  const { groups, total } = passiveRollGroups(tower, passiveIds, luck);
  document.getElementById('crystalDoubleChance').textContent = formatChance(100 * this.luckyChance(PASSIVE_DOUBLE_CHANCE_PERCENT / 100));
  list.innerHTML = groups.map(({ rarity, catalog, pool, weight }) => {
    const chance = total > 0 ? 100 * weight / total : 0;
    const chances = catalog.map((passive) => {
      const individualChance = pool.includes(passive) ? chance / pool.length : 0;
      const currentLabel = passiveIds.includes(passive.id) ? ' <small>Atual</small>' : '';
      return '<li><label class="crystal-rate-target"><input type="checkbox" data-passive="' + passive.id + '"' +
        (targets?.has(passive.id) ? ' checked' : '') + (passiveFitsTower(passive, tower) ? '' : ' disabled') +
        '><span>' + passive.name + currentLabel + '</span></label><b>' + formatChance(individualChance) + '</b></li>';
    }).join('');
    return '<details class="crystal-rate-group" data-rarity="' + rarity + '"' +
      ' style="--rarity-color:' + PASSIVE_RARITY_COLORS[rarity] + '"' + (opened.has(rarity) ? ' open' : '') + '>' +
        '<summary><span>' + (PASSIVE_RARITY_NAMES[rarity] || RARITIES[rarity]?.name || 'Anômala') + '</span><b>' + formatChance(chance) + '</b></summary>' +
        '<ul>' + chances + '</ul>' +
      '</details>';
  }).join('');
  list.dataset.rates = rateKey;
};

App.renderCrystals = function () {
  const balanceEl = document.getElementById('crystalsBalance');
  if (balanceEl) balanceEl.textContent = this.state.crystals || 0;
  const listEl = document.getElementById('crystalTowerList');
  const detailEl = document.getElementById('crystalDetail');
  if (!listEl || !detailEl) return;
  const showPotential = crystalState.tab === 'potential';
  document.getElementById('crystalPassiveControls').classList.toggle('hidden', showPotential || !this.state.owned.length);
  for (const tab of document.querySelectorAll('[data-crystal-tab]')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.crystalTab === crystalState.tab));
    tab.disabled = Boolean(crystalState.spinTimer);
  }
  document.querySelector('#screen-crystals :is(.crystal-rates, [aria-controls="mobileCrystalRates"])')?.classList.toggle('hidden', showPotential);

  const owned = this.state.owned
    .map((id) => TOWER_BY_ID[id])
    .filter(Boolean)
    .sort((a, b) => {
      const ra = RARITIES[a.rarity]?.order || 0;
      const rb = RARITIES[b.rarity]?.order || 0;
      return rb - ra || a.name.localeCompare(b.name, 'pt-BR');
    });

  let selectedId = crystalState.selectedId;
  if (!selectedId || !this.state.owned.includes(selectedId)) {
    selectedId = owned.length ? owned[0].id : null;
  }
  crystalState.selectedId = selectedId;
  if (!showPotential) this.renderCrystalRates(selectedId);
  listEl.innerHTML = '';

  if (!owned.length) {
    listEl.innerHTML = '<div class="empty-note">Você ainda não possui torres.</div>';
    detailEl.innerHTML = '<div class="empty-note">Invoque uma torre para usar seus cristais.</div>';
    return;
  }

  for (const tower of owned) {
    const passives = this.getTowerPassives(tower.id);
    const passive = this.getTowerPassive(tower.id);
    const cost = this.passiveRerollCost(tower.id);
    const rar = RARITIES[tower.rarity];
    const shiny = this.isShiny(tower.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'crystal-tower' + (tower.id === selectedId ? ' active' : '');
    btn.setAttribute('aria-pressed', String(tower.id === selectedId));
    btn.style.setProperty('--ct-color', shiny ? '#fde047' : rar.color);
    btn.innerHTML =
      '<canvas width="42" height="42"></canvas>' +
      '<span class="ct-main">' +
        '<b>' + (shiny ? '★ ' : '') + tower.name + '</b>' +
        '<small>' + rar.name + ' · ' + cost + ' ◆ por giro</small>' +
        (showPotential
          ? '<em class="potential-list-grades">' + POTENTIAL_KEYS.map(key => (key === 'shiny' ? 'Shiny' : POTENTIAL_FACTORS[key]) + ' ' + this.getTowerPotential(tower.id)[key]).join(' · ') + '</em>'
          : passives.length
          ? '<em style="color:' + passiveColor(passive) + '">◆ ' + passives.map((item) => item.name).join(' + ') + '</em>'
          : '<em class="muted">Sem passiva</em>') +
      '</span>' +
      '<span class="ct-pick">' + (tower.id === selectedId ? 'Selecionada' : 'Escolher') + '</span>';
    const cv = btn.querySelector('canvas');
    if (cv && window.TowerArt) TowerArt.drawMiniIcon(cv.getContext('2d'), tower, 42);
    btn.addEventListener('click', () => {
      if (crystalState.spinTimer) return;
      if (crystalState.fastSpinning) this.stopFastSpin(false);
      crystalState.selectedId = tower.id;
      crystalState.message = '';
      crystalState.messageClass = '';
      this.renderCrystals();
    });
    listEl.appendChild(btn);
  }

  if (showPotential) this.renderPotentialDetail(TOWER_BY_ID[selectedId], detailEl);
  else this.renderCrystalDetail(TOWER_BY_ID[selectedId]);
};

function potentialEffectLabel(factor, grade) {
  if (factor === 'shiny') return formatChance(100 * App.luckyChance(potentialShinyChance(grade, SHINY_CHANCE_PERCENT) / 100));
  const value = POTENTIAL_GRADES[grade].bonus;
  return (value > 0 ? '+' : '') + value + '%';
}

function potentialBadge(factor, grade) {
  const label = POTENTIAL_FACTORS[factor];
  const effect = potentialEffectLabel(factor, grade);
  return '<span class="potential-factor-name">' + label + '</span>' +
    '<b class="potential-grade" style="--grade-color:' + POTENTIAL_GRADES[grade].color + '">' + grade + '</b>' +
    '<span class="potential-effect">' + effect + '</span>';
}

App.renderPotentialDetail = function (tower, box) {
  const id = tower.id;
  const potential = this.getTowerPotential(id);
  const locks = this.getPotentialLocks(id);
  const cost = this.passiveRerollCost(id);
  const allLocked = locks.length === POTENTIAL_KEYS.length;
  const canRoll = !allLocked && this.state.crystals >= cost;
  const guide = PortMobile.enabled ? 'Gira fatores livres. Shiny vale ao obter esta torre.' : 'Gira todos os fatores livres. A chance Shiny vale quando esta torre sai.';
  box.innerHTML = '<div class="potential-head"><canvas class="crystal-portrait" width="64" height="64" aria-hidden="true"></canvas>' +
    '<div><h3 class="crystal-name">' + tower.name + '</h3><span class="crystal-kicker">' + RARITIES[tower.rarity].name + ' · Nv. ' + this.getTowerLevel(id) + '</span></div></div>' +
    '<div class="potential-factors">' + POTENTIAL_KEYS.map(key => {
      const locked = locks.includes(key);
      const action = locked ? 'Destravar' : 'Travar';
      return '<div class="potential-factor">' + potentialBadge(key, potential[key]) +
        '<button class="btn btn-ghost potential-lock" type="button" data-potential-lock="' + key +
        '" aria-pressed="' + locked + '" aria-label="' + action + ' ' + POTENTIAL_FACTORS[key] + '">' + action + '</button></div>';
    }).join('') + '</div>' +
    '<div class="potential-actions"><button id="btnRollPotential" class="btn btn-blue" type="button"' + (canRoll ? '' : ' disabled') + '>' +
      'Girar potencial · ' + cost + ' ◆</button>' +
    '<p class="potential-help">' + (allLocked ? 'Destrave um fator para girar.' : !canRoll ? 'Cristais insuficientes.' : guide) + '</p></div>' +
    '<p class="crystal-msg ' + crystalState.messageClass + '" role="status">' + crystalState.message + '</p>';
  const portrait = box.querySelector('canvas');
  TowerArt.drawMiniIcon(portrait.getContext('2d'), tower, portrait.width);

  const feedback = (message, error, selector) => {
    crystalState.message = message;
    crystalState.messageClass = error ? 'bad' : 'good';
    this.renderCrystals();
    box.querySelector(selector)?.focus({ preventScroll: true });
  };
  for (const button of box.querySelectorAll('[data-potential-lock]')) {
    button.addEventListener('click', () => {
      const factor = button.dataset.potentialLock;
      const result = this.togglePotentialLock(id, factor);
      feedback(result.error || (result.locked ? 'Trava ativada.' : 'Trava removida.'), result.error, '[data-potential-lock="' + factor + '"]');
    });
  }
  box.querySelector('#btnRollPotential').addEventListener('click', () => {
    const result = this.spendPotentialReroll(id);
    feedback(result.error || 'Potencial girado · −' + result.cost + ' ◆', result.error, '#btnRollPotential');
  });
};

App.renderCrystalDetail = function (tower) {
  const box = document.getElementById('crystalDetail');
  if (!box) return;
  if (!tower) {
    box.innerHTML = '<div class="empty-note">Escolha uma torre para roletar a passiva.</div>';
    return;
  }
  const passives = this.getTowerPassives(tower.id);
  const passive = this.getTowerPassive(tower.id);
  const lock = this.getPassiveLock(tower.id);
  const cost = this.passiveRerollCost(tower.id);
  const crystals = this.state.crystals || 0;
  const color = passiveColor(passive);
  const rar = RARITIES[tower.rarity];
  const shiny = this.isShiny(tower.id);
  const spinning = Boolean(crystalState.spinTimer);
  const fast = crystalState.fastSpinning;
  const bothLocked = passives.length === 2 && lock.primary && lock.secondary;
  const canStart = !spinning && !fast && !bothLocked && crystals >= cost;
  const targets = crystalState.autoLocks.get(tower.id);
  const targetIsCurrent = passives.some((item, slot) => targets?.has(item.id) && !(slot === 1 ? lock.secondary : lock.primary));
  const passiveRows = passives.length
    ? passives.map((item, slot) => {
      const locked = slot === 1 ? lock.secondary : lock.primary;
      return '<div class="crystal-passive-item">' +
        '<div class="crystal-passive-name" style="color:' + passiveColor(item) + '">' + item.name + '</div>' +
        '<div class="crystal-passive-desc">' + item.desc + '</div>' +
        '<div class="crystal-passive-tools">' +
          '<span class="crystal-lock-tag' + (locked ? ' on' : '') + '">' + (locked ? 'Travada' : 'Livre') + '</span>' +
          '<button type="button" class="btn btn-ghost crystal-lock-btn" data-slot="' + slot + '"' +
            (spinning || fast ? ' disabled' : '') + '>' + (locked ? 'Destravar' : 'Travar') + '</button>' +
        '</div>' +
      '</div>';
    }).join('')
    : '<div class="crystal-passive-name muted">Sem passiva</div>' +
      '<div class="crystal-passive-desc">Gire para sortear a primeira passiva da torre.</div>';
  const note = bothLocked
    ? 'Destrave uma passiva para girar.'
    : 'Chance de duas passivas por giro: ' + formatChance(100 * this.luckyChance(PASSIVE_DOUBLE_CHANCE_PERCENT / 100)) + '. As travadas permanecem.';

  box.innerHTML =
    '<div class="crystal-detail-head">' +
      '<canvas class="crystal-portrait" width="84" height="84"></canvas>' +
      '<div>' +
        '<div class="crystal-kicker">' + rar.name + ' · ' + this.attackTypeLabel(tower) + '</div>' +
        '<h3 class="crystal-name">' + (shiny ? '★ ' : '') + tower.name + '</h3>' +
        '<p class="crystal-sub">Lv ' + this.getTowerLevel(tower.id) + ' · ' + cost + ' ◆ por giro</p>' +
      '</div>' +
    '</div>' +
    '<div class="crystal-wheel' + (spinning || fast ? ' spinning' : '') + '" style="--pc:' + color + '">' +
      '<div class="crystal-orb">◆</div>' +
      passiveRows +
    '</div>' +
    '<p class="crystal-note">' + note + '</p>';

  const cv = box.querySelector('.crystal-portrait');
  if (cv && window.TowerArt) TowerArt.drawMiniIcon(cv.getContext('2d'), tower, 84);
  box.querySelectorAll('.crystal-lock-btn').forEach((lockBtn) => {
    lockBtn.addEventListener('click', () => this.togglePassiveLock(tower.id, Number(lockBtn.dataset.slot) || 0));
  });
  const fastBtn = document.getElementById('btnCrystalAutoSpin');
  fastBtn.disabled = !(fast || canStart || (!spinning && targetIsCurrent));
  const fastLabel = fast ? 'Cancelar' : 'Automático · 10/s';
  if (fastBtn.textContent !== fastLabel) fastBtn.textContent = fastLabel;
  const spinBtn = document.getElementById('btnCrystalSpin');
  spinBtn.disabled = !canStart;
  const spinLabel = spinning ? 'Girando…' : 'Girar passiva · ' + cost + ' ◆';
  if (spinBtn.textContent !== spinLabel) spinBtn.textContent = spinLabel;
  const msg = document.getElementById('crystalPassiveMsg');
  msg.className = 'crystal-msg ' + crystalState.messageClass;
  if (msg.textContent !== crystalState.message) msg.textContent = crystalState.message;
};

App.spinCrystals = function (id) {
  if (crystalState.spinTimer || crystalState.fastSpinning) return;
  const check = this.validatePassiveReroll(id);
  if (check.error) {
    crystalState.message = check.error;
    crystalState.messageClass = 'bad';
    this.renderCrystals();
    return;
  }
  crystalState.message = 'Girando a passiva...';
  crystalState.messageClass = '';
  crystalState.spinTimer = setTimeout(() => {
    crystalState.spinTimer = 0;
    const result = this.spendPassiveReroll(id);
    if (result.error) {
      crystalState.message = result.error;
      crystalState.messageClass = 'bad';
    } else {
      const names = result.passives.map((passive) => passive.name).join(' + ');
      const prefix = result.doubled ? 'Passiva dupla! ' : (result.rolled ? 'Nova passiva: ' : 'Passiva mantida: ');
      crystalState.message = prefix + names + '! (-' + result.cost + ' ◆)';
      crystalState.messageClass = 'good';
    }
    this.renderCrystals();
  }, 700);
  this.renderCrystals();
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
  const shiny = !!item.shiny || this.isShiny(tower.id);
  const rar = RARITIES[tower.rarity] || { color: '#9ca3af', glow: 'rgba(156,163,175,0.35)', name: 'Comum' };
  const accent = shiny ? '#fde047' : rar.color;
  const accentGlow = shiny ? 'rgba(253,224,71,0.55)' : rar.glow;
  const panel = document.querySelector('#conquestModal .conquest-panel');
  if (panel) {
    panel.style.setProperty('--cq-color', accent);
    panel.style.setProperty('--cq-glow', accentGlow);
    panel.classList.toggle('shiny', shiny);
  }
  const badgeEl = document.getElementById('cqBadge');
  if (badgeEl) {
    const passiveNow = this.getTowerPassive(tower.id);
    if (customBadge) badgeEl.textContent = customBadge;
    else if (item.isNew) badgeEl.textContent = 'NOVA TORRE CONQUISTADA!';
    else if (shiny && !item.coins) badgeEl.textContent = '★ TORRE SHINY!';
    else if (!item.coins && passiveNow) badgeEl.textContent = '◆ PASSIVA: ' + passiveNow.name;
    else badgeEl.textContent = 'DUPLICADA · +' + (item.coins || 0) + ' MOEDAS';
  }
  document.getElementById('cqTitle').textContent = (shiny ? '★ ' : '') + tower.name;
  document.getElementById('cqSub').textContent = (shiny ? 'SHINY · ' : '') + rar.name + ' · ' + this.attackTypeLabel(tower);
  document.getElementById('cqDesc').textContent = tower.desc || '';

  this.renderConquestStats(tower);
  this.renderPassivePanel(tower);
  const potentials = document.getElementById('cqPotential');
  const owned = this.state.owned.includes(tower.id);
  potentials.classList.toggle('hidden', !owned);
  if (owned) {
    const potential = this.getTowerPotential(tower.id);
    potentials.innerHTML = '<strong>Potencial</strong>' + POTENTIAL_KEYS.map(key =>
      '<div class="potential-summary-item">' + potentialBadge(key, potential[key]) + '</div>').join('');
  }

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
      const animate = PortMobile.animations && !(PortMobile.enabled && conquestState.mode === 'deck');
      const elapsed = animate ? (now - conquestState.start) / 1000 : 1.6;
      TowerArt.drawConquestFrame(cctx, conquestState.item.tower, canvas.width, canvas.height, elapsed);
      if (!animate) {
        conquestState.raf = 0;
        return;
      }
    }
    conquestState.raf = PortMobile.animations ? requestAnimationFrame(tick) : 0;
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
    const sa = a.shiny ? 1 : 0;
    const sb = b.shiny ? 1 : 0;
    if (sb !== sa) return sb - sa;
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
      const shiny = !!it.shiny;
      const chip = document.createElement('button');
      chip.className = 'cq-chip' + (idx === 0 ? ' active' : '') + (shiny ? ' shiny' : '');
      chip.style.setProperty('--cq-color', shiny ? '#fde047' : rar.color);
      const sub = shiny ? '★ SHINY' : it.isNew ? 'NOVO!' : (it.count > 1 ? 'x' + it.count : '+' + (it.coins || 0) + 'm');
      chip.innerHTML =
        '<canvas width="34" height="34"></canvas>' +
        '<span class="cqc-name" style="color:' + (shiny ? '#fde047' : rar.color) + '">' + (shiny ? '★ ' : '') + it.tower.name + '</span>' +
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
  const grant = this.grantTowerDrop(tower);
  this.save();

  refreshSummonResources();
  setSummonMsg('Invocando...', '');
  document.getElementById('wheelResult').textContent = '';
  spinToIndex(index, () => {
    revealSingle(tower, grant);
    if (grant.becameShiny) flashRarity(tower.rarity);
    else if (RARITIES[tower.rarity].order > RARITIES.mitico.order) flashRarity(tower.rarity);
    setTimeout(() => {
      App.openConquest([{
        tower,
        isNew: grant.isNew,
        shiny: grant.becameShiny || grant.shiny,
        coins: grant.coins,
        count: 1
      }]);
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
  let bestShiny = false;
  for (let i = 0; i < n; i++) {
    const { tower } = rollOne();
    const grant = this.grantTowerDrop(tower);
    results.push({ tower, grant });
    const rank = RARITIES[tower.rarity].order;
    const bestRank = best ? RARITIES[best.rarity].order : -1;
    if (!best || (grant.becameShiny && !bestShiny) || (grant.becameShiny === bestShiny && rank > bestRank)) {
      best = tower;
      bestShiny = grant.becameShiny || grant.shiny;
    }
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
    if (!agg.has(k)) agg.set(k, { tower: r.tower, count: 0, coins: 0, isNew: false, shiny: false, passive: null });
    const a = agg.get(k);
    a.count += 1;
    if (r.grant.isNew) a.isNew = true;
    if (r.grant.becameShiny || r.grant.shiny) a.shiny = true;
    if (r.grant.passive) a.passive = r.grant.passive;
    if (r.grant.dup) a.coins += r.grant.coins;
  }
  for (const a of agg.values()) {
    const rar = RARITIES[a.tower.rarity];
    const row = document.createElement('div');
    row.className = 'sr-row' + (a.shiny ? ' shiny' : '');
    const extra = (a.count > 1 ? 'x' + a.count + ' ' : '') + (a.coins ? '+' + a.coins + ' moedas' : '');
    row.innerHTML =
      '<span style="color:' + rar.color + '">' + (a.shiny ? '★ ' : '') + a.tower.name +
        (a.passive ? ' <em style="color:' + passiveColor(a.passive) + '">◆ ' + a.passive.name + '</em>' : '') +
      '</span>' +
      '<span class="sr-extra">' + extra + '</span>';
    box.appendChild(row);
  }

  setSummonMsg(n + ' invocacoes concluidas!', 'good');
  App.renderHome();
  if (best) flashRarity(best.rarity);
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
  SkillTreeView.init();
  this.ensureShop();
  if (!PortMobile.enabled) {
    const worldTabs = document.getElementById('homeWorldTabs');
    for (const [index, world] of WORLDS.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hw-tab';
      button.dataset.world = index;
      button.style.setProperty('--hw-col', world.accent);
      button.textContent = world.short;
      button.addEventListener('click', () => homeArena.setWorld(index, true));
      worldTabs.appendChild(button);
    }
  }
  this.renderHome();
  this.updateDevAccessUI();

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
  const indexButton = document.getElementById('btnTowerIndex');
  const indexRarity = document.getElementById('towerIndexRarity');
  for (const tier of Object.values(RARITIES)) indexRarity.add(new Option(tier.name, tier.id));
  indexButton.addEventListener('click', () => {
    this.showScreen('tower-index');
    this.renderTowerIndex();
    document.getElementById('towerIndexTitle').focus();
    window.scrollTo(0, 0);
  });
  document.getElementById('btnTowerIndexBack').addEventListener('click', () => {
    this.goHome();
    indexButton.focus();
  });
  indexRarity.addEventListener('change', () => this.renderTowerIndex());
  document.getElementById('towerIndexSource').addEventListener('change', () => this.renderTowerIndex());
  document.getElementById('btnOpenSummon').addEventListener('click', () => {
    App.showScreen('summon');
    App.renderSummon();
  });
  const btnCrystals = document.getElementById('btnCrystals');
  if (btnCrystals) btnCrystals.addEventListener('click', () => App.showCrystals());
  const btnLevelRewards = document.getElementById('btnLevelRewards');
  btnLevelRewards.addEventListener('click', () => App.openLevelRewards());
  const levelRewardsModal = document.getElementById('levelRewardsModal');
  document.getElementById('btnLevelRewardsClose').addEventListener('click', () => levelRewardsModal.close());
  levelRewardsModal.addEventListener('close', () => btnLevelRewards.focus());
  levelRewardsModal.addEventListener('click', (event) => {
    if (event.target !== levelRewardsModal) return;
    const bounds = levelRewardsModal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      levelRewardsModal.close();
    }
  });
  const dailyDialog = document.getElementById('dailyContractsDialog');
  const dailyButton = document.getElementById('btnDailyContracts');
  const dailyList = document.getElementById('dailyContractList');
  const dailyStatus = document.getElementById('dailyContractMsg');
  const dailyClose = document.getElementById('btnDailyContractsClose');
  dailyButton.addEventListener('click', () => {
    dailyStatus.textContent = '';
    App.renderDailyContracts();
    dailyDialog.showModal();
  });
  dailyClose.addEventListener('click', () => dailyDialog.close());
  dailyDialog.addEventListener('close', () => dailyButton.focus());
  dailyList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-contract]');
    if (!button) return;
    const result = App.claimDailyContract(button.dataset.contract);
    dailyStatus.classList.toggle('bad', Boolean(result.error));
    dailyStatus.textContent = result.error || '+' + result.gems + ' gemas resgatadas.';
    if (!result.error) {
      App.renderDailyContracts();
      (dailyList.querySelector('button') || dailyClose).focus();
    }
  });
  const btnShop = document.getElementById('btnShop');
  if (btnShop) btnShop.addEventListener('click', () => {
    App.showScreen('shop');
    document.getElementById('foodShopMsg').textContent = '';
    App.renderShop();
  });
  for (const button of document.querySelectorAll('[data-shop-tab]')) {
    button.addEventListener('click', () => App.selectShopTab(button.dataset.shopTab));
  }
  document.getElementById('foodShop').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const result = App.buyFood(form.dataset.foodId, form.elements.amount.valueAsNumber);
    if (result.error) {
      foodStatus('foodShopMsg', result.error, false);
      return;
    }
    App.renderShop();
    App.renderHome();
    focusFoodAction('foodShop', result.food.id, document.querySelector('[data-shop-tab="food"]'));
    foodStatus('foodShopMsg', result.amount + '× ' + result.food.name + ' comprado por ' + result.cost + ' moedas.', true);
  });
  const btnBuyAllFoods = document.getElementById('btnBuyAllFoods');
  if (btnBuyAllFoods) btnBuyAllFoods.addEventListener('click', () => {
    const result = App.buyAllFoods();
    if (result.error) {
      foodStatus('foodShopMsg', result.error, false);
      return;
    }
    App.renderShop();
    App.renderHome();
    foodStatus('foodShopMsg', result.totalUnits + (result.totalUnits === 1 ? ' alimento comprado por ' : ' alimentos comprados por ') + result.totalCost.toLocaleString('pt-BR') + ' moedas.', true);
  });
  document.getElementById('btnFeedTower').addEventListener('click', () => App.openFeedTower());
  const feedDialog = document.getElementById('feedTowerDialog');
  document.getElementById('btnFeedTowerClose').addEventListener('click', () => feedDialog.close());
  document.getElementById('feedFoodList').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!feedDialog.open || conquestState.mode !== 'deck') return;
    const form = event.target;
    const id = conquestState.towerId;
    const result = App.feedTower(id, form.dataset.foodId, form.elements.amount.valueAsNumber);
    if (result.error) {
      foodStatus('feedMsg', result.error, false);
      return;
    }
    App.renderFeedTower(id);
    App.renderConquestStats(TOWER_BY_ID[id]);
    App.renderDeck();
    App.renderHome();
    focusFoodAction('feedFoodList', form.dataset.foodId, document.getElementById('btnFeedTowerClose'));
    const levelUp = result.level > result.startLevel ? ' · Nível ' + result.level : '';
    foodStatus('feedMsg', '+' + result.gained.toLocaleString('pt-BR') + ' XP' + levelUp, true);
  });
  const btnFeedAll = document.getElementById('btnFeedAll');
  if (btnFeedAll) btnFeedAll.addEventListener('click', () => {
    if (!feedDialog.open || conquestState.mode !== 'deck') return;
    const id = conquestState.towerId;
    const result = App.feedTowerAll(id);
    if (result.error) {
      foodStatus('feedMsg', result.error, false);
      return;
    }
    App.renderFeedTower(id);
    App.renderConquestStats(TOWER_BY_ID[id]);
    App.renderDeck();
    App.renderHome();
    const levelUp = result.level > result.startLevel ? ' · Nível ' + result.level : '';
    const usedUnits = result.used.reduce((total, item) => total + item.amount, 0);
    foodStatus('feedMsg', '+' + result.gained.toLocaleString('pt-BR') + ' XP' + levelUp +
      ' · ' + usedUnits + ' unidades usadas.', true);
    document.getElementById('btnFeedTowerClose').focus({ preventScroll: true });
  });
  const btnExchange = document.getElementById('btnExchange');
  if (btnExchange) btnExchange.addEventListener('click', () => App.showExchange());
  const btnVersions = document.getElementById('btnVersions');
  if (btnVersions) btnVersions.addEventListener('click', () => App.showVersions());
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

  for (const form of document.querySelectorAll('[data-exchange]')) {
    const offer = EXCHANGE_OFFERS[form.dataset.exchange];
    const input = form.elements.amount;
    input.min = offer.cost;
    input.value = offer.cost;
    form.querySelector('.ex-rate').textContent =
      formatExchangeAmount(offer.from, offer.cost) + ' → ' + formatExchangeAmount(offer.to, offer.reward);
    form.addEventListener('submit', event => {
      event.preventDefault();
      App.exchangeResources(form.dataset.exchange, input.valueAsNumber);
    });
  }

  const devCodeForm = document.getElementById('devCodeForm');
  if (devCodeForm) devCodeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    App.submitDevCode();
  });
  document.getElementById('devCodeInput').addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
    App.setDevCodeMsg('', '');
  });
  const btnOpenDevFromSettings = document.getElementById('btnOpenDevFromSettings');
  if (btnOpenDevFromSettings) btnOpenDevFromSettings.addEventListener('click', () => App.openDevPanel());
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
  document.getElementById('btnTowerPotential').addEventListener('click', () => {
    const id = conquestState.towerId;
    this.closeConquest();
    this.showCrystals(id);
  });
  document.getElementById('crystalPassiveRates').addEventListener('change', event => {
    const checkbox = event.target;
    const passiveId = checkbox.dataset.passive;
    const towerId = crystalState.selectedId;
    if (!passiveId || checkbox.matches(':disabled') || !towerId) return;
    const targets = crystalState.autoLocks.get(towerId) || new Set();
    if (checkbox.checked) targets.add(passiveId);
    else targets.delete(passiveId);
    crystalState.autoLocks.set(towerId, targets);
    this.renderCrystalRates(towerId);
    this.renderCrystalDetail(TOWER_BY_ID[towerId]);
  });
  document.getElementById('btnCrystalAutoSpin').addEventListener('click', () => this.toggleFastSpin(crystalState.selectedId));
  document.getElementById('btnCrystalSpin').addEventListener('click', () => this.spinCrystals(crystalState.selectedId));
  for (const tab of document.querySelectorAll('[data-crystal-tab]')) {
    tab.addEventListener('click', () => {
      if (crystalState.tab === tab.dataset.crystalTab || crystalState.spinTimer) return;
      this.stopFastSpin(false);
      crystalState.tab = tab.dataset.crystalTab;
      crystalState.message = '';
      crystalState.messageClass = '';
      this.renderCrystals();
    });
  }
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
  if (!PortMobile.enabled) homeArena.start();

  setInterval(() => App.tickWheel(), 1000);
  setInterval(() => {
    App.tickShop();
    App.tickFoodShop();
    const today = App.getDailyContracts().day;
    if (document.getElementById('dailyContractBadge').dataset.day !== today) App.renderDailyBadge();
    if (dailyDialog.open && dailyList.dataset.day !== today) {
      dailyStatus.textContent = '';
      App.renderDailyContracts();
    }
  }, 1000);
};

App.init();
