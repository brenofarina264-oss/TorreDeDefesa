'use strict';

/* ---------------------------- Passivas das torres ---------------------- */

const PASSIVE_CHANCE_PERCENT = 10;

const PASSIVE_RARITY_WEIGHTS = { comum: 58, raro: 28, epico: 11, lendario: 3 };

const PASSIVE_RARITY_ORDER = ['comum', 'raro', 'epico', 'lendario'];
const PASSIVE_TOTAL_WEIGHT = PASSIVE_RARITY_ORDER.reduce((total, rarity) => total + (PASSIVE_RARITY_WEIGHTS[rarity] || 0), 0);

const PASSIVE_RARITY_COLORS = {
  comum: '#9fb0cf',
  raro: '#4ade80',
  epico: '#a78bfa',
  lendario: '#f472b6'
};

const PASSIVE_REROLL_COST = {
  comum: 1,
  raro: 2,
  epico: 3,
  lendario: 5,
  mitico: 7,
  mestre: 9,
  lenda: 12,
  secreto: 15,
  divino: 19,
  rei: 23,
  celestial: 28
};

const PASSIVES = [
  { id: 'forca1', name: 'Força 1', rarity: 'comum', mods: { damage: 0.20 }, desc: '+20% de dano.' },
  { id: 'rapidez1', name: 'Rapidez 1', rarity: 'comum', mods: { rate: 0.12 }, desc: '+12% de cadência.' },
  { id: 'rage1', name: 'Rage 1', rarity: 'comum', mods: { damage: 0.08, rate: 0.08 }, desc: '+8% de dano e +8% de cadência.' },
  { id: 'alcance1', name: 'Alcance 1', rarity: 'comum', mods: { range: 0.15 }, desc: '+15% de alcance.' },
  { id: 'foco1', name: 'Foco 1', rarity: 'comum', mods: { damage: 0.06, range: 0.08 }, desc: '+6% de dano e +8% de alcance.' },

  { id: 'forca2', name: 'Força 2', rarity: 'raro', mods: { damage: 0.40 }, desc: '+40% de dano.' },
  { id: 'rapidez2', name: 'Rapidez 2', rarity: 'raro', mods: { rate: 0.24 }, desc: '+24% de cadência.' },
  { id: 'rage2', name: 'Rage 2', rarity: 'raro', mods: { damage: 0.18, rate: 0.14 }, desc: '+18% de dano e +14% de cadência.' },
  { id: 'mira2', name: 'Mira 2', rarity: 'raro', mods: { damage: 0.10, range: 0.30 }, desc: '+10% de dano e +30% de alcance.' },
  { id: 'guardiao2', name: 'Guardião 2', rarity: 'raro', mods: { rate: 0.08, range: 0.20 }, desc: '+8% de cadência e +20% de alcance.' },

  { id: 'forca3', name: 'Força 3', rarity: 'epico', mods: { damage: 0.65 }, desc: '+65% de dano.' },
  { id: 'rapidez3', name: 'Rapidez 3', rarity: 'epico', mods: { rate: 0.38 }, desc: '+38% de cadência.' },
  { id: 'rage3', name: 'Rage 3', rarity: 'epico', mods: { damage: 0.30, rate: 0.22 }, desc: '+30% de dano e +22% de cadência.' },
  { id: 'mestre', name: 'Mestre das Bênçãos', rarity: 'epico', mods: { damage: 0.35, rate: 0.20, range: 0.12 }, desc: '+35% de dano, +20% de cadência e +12% de alcance.' },
  { id: 'berserker', name: 'Berserker', rarity: 'epico', mods: { damage: 0.80, range: -0.15 }, desc: '+80% de dano e -15% de alcance.' },
  { id: 'estrategista', name: 'Estrategista', rarity: 'epico', mods: { damage: -0.10, rate: 0.25, range: 0.35 }, desc: '+25% de cadência, +35% de alcance e -10% de dano.' },

  { id: 'anjo', name: 'Anjo', rarity: 'lendario', mods: { damage: 1.00, rate: 0.50, range: -0.10 }, desc: '+100% de dano, +50% de cadência e -10% de alcance.' },
  { id: 'tita', name: 'Titã', rarity: 'lendario', mods: { damage: 1.30, rate: -0.15, range: 0.10 }, desc: '+130% de dano, +10% de alcance e -15% de cadência.' },
  { id: 'atirador', name: 'Atirador', rarity: 'lendario', mods: { damage: 0.70, rate: -0.25, range: 0.55 }, desc: '+70% de dano, +55% de alcance e -25% de cadência.' },
  { id: 'fenix', name: 'Fênix', rarity: 'lendario', mods: { damage: 0.85, rate: 0.30 }, desc: '+85% de dano e +30% de cadência.' },
  { id: 'tempestade', name: 'Tempestade', rarity: 'lendario', mods: { damage: 0.45, rate: 0.45, range: 0.12 }, desc: '+45% de dano, +45% de cadência e +12% de alcance.' },
  { id: 'colosso', name: 'Colosso', rarity: 'lendario', mods: { damage: 1.60, rate: -0.25, range: -0.08 }, desc: '+160% de dano, -8% de alcance e -25% de cadência.' }
];

const PASSIVE_BY_ID = {};
for (const passive of PASSIVES) PASSIVE_BY_ID[passive.id] = passive;

function passiveColor(passive) {
  return passive ? (PASSIVE_RARITY_COLORS[passive.rarity] || '#9fb0cf') : '#9fb0cf';
}

function passiveRollPool(rarity, excludeId) {
  const group = PASSIVES.filter((passive) => passive.rarity === rarity);
  const available = group.filter((passive) => passive.id !== excludeId);
  if (available.length) return available;
  return group.length ? group : PASSIVES;
}
