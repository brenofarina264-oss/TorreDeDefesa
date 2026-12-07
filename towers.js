'use strict';

const RARITIES = {
  comum:    { id: 'comum',    name: 'Comum',    chance: 54,        color: '#9ca3af', glow: 'rgba(156,163,175,0.35)', order: 0 },
  raro:     { id: 'raro',     name: 'Raro',     chance: 30,        color: '#3b82f6', glow: 'rgba(59,130,246,0.35)',  order: 1 },
  epico:    { id: 'epico',    name: 'Épico',    chance: 10,         color: '#a855f7', glow: 'rgba(168,85,247,0.35)',  order: 2 },
  lendario: { id: 'lendario', name: 'Lendário', chance: 4,       color: '#f59e0b', glow: 'rgba(245,158,11,0.35)',  order: 3 },
  mitico:   { id: 'mitico',   name: 'Mítico',   chance: 1.35,       color: '#ef4444', glow: 'rgba(239,68,68,0.35)',   order: 4 },
  mestre:   { id: 'mestre',   name: 'Mestre',   chance: 0.42,       color: '#14b8a6', glow: 'rgba(20,184,166,0.35)',  order: 5 },
  lenda:    { id: 'lenda',    name: 'Lenda',    chance: 0.15,      color: '#f97316', glow: 'rgba(249,115,22,0.35)',  order: 6 },
  secreto:  { id: 'secreto',  name: 'Secreto',  chance: 0.06,     color: '#e879f9', glow: 'rgba(232,121,249,0.35)', order: 7 },
  divino:   { id: 'divino',   name: 'Divino',   chance: 0.02, color: '#fde047', glow: 'rgba(253,224,71,0.45)',  order: 8 },
  // Exclusivas de Raid - nao entram na roleta (chance 0 / fora de RARITY_ORDER)
  rei:      { id: 'rei',      name: 'Rei',      chance: 0,         color: '#ffd166', glow: 'rgba(255,209,102,0.45)', order: 9 },
  celestial:{ id: 'celestial',name: 'Celestial',chance: 0,         color: '#e0f2fe', glow: 'rgba(224,242,254,0.5)',  order: 10 }
};

const DUP_COINS = {
  comum: 10,
  raro: 25,
  epico: 50,
  lendario: 95,
  mitico: 170,
  mestre: 300,
  lenda: 520,
  secreto: 850,
  divino: 1400,
  rei: 200,
  celestial: 1600
};
for (const id of Object.keys(DUP_COINS)) RARITIES[id].dupCoins = DUP_COINS[id];

const RARITY_ORDER = ['comum', 'raro', 'epico', 'lendario', 'mitico', 'mestre', 'lenda', 'secreto', 'divino'];

const TOWER_CATALOG = [
  // Comuns (10)
  { id: 'c01', name: 'Arqueiro',      rarity: 'comum', cost: 50,  range: 112, damage: 14,  rate: 2.6, projSpeed: 460, color: '#4ade80', splash: 0,  desc: 'Tiros rápidos e baratos.' },
  { id: 'c02', name: 'Lanceiro',      rarity: 'comum', cost: 55,  range: 105, damage: 18,  rate: 2.0, projSpeed: 420, color: '#86efac', splash: 0,  desc: 'Alcance curto, bom dano.' },
  { id: 'c03', name: 'Besteiro',      rarity: 'comum', cost: 65,  range: 130, damage: 24,  rate: 1.4, projSpeed: 500, color: '#a3e635', splash: 0,  desc: 'Tiros precisos de longe.' },
  { id: 'c04', name: 'Estilingue',    rarity: 'comum', cost: 45,  range: 100, damage: 10,  rate: 3.0, projSpeed: 360, color: '#bef264', splash: 0,  desc: 'Muito rápido, pouco dano.' },
  { id: 'c05', name: 'Guarda',        rarity: 'comum', cost: 60,  range: 95,  damage: 22,  rate: 1.6, projSpeed: 320, color: '#d9f99d', splash: 0,  desc: 'Defensor básico confiável.' },
  { id: 'c06', name: 'Dardo',         rarity: 'comum', cost: 40,  range: 115, damage: 9,   rate: 3.4, projSpeed: 520, color: '#6ee7b7', splash: 0,  desc: 'Rajadas leves de dardos.' },
  { id: 'c07', name: 'Pedreira',      rarity: 'comum', cost: 70,  range: 120, damage: 20,  rate: 1.2, projSpeed: 280, color: '#a8a29e', splash: 28, desc: 'Pedras com pequeno impacto.' },
  { id: 'c08', name: 'Vigia',         rarity: 'comum', cost: 55,  range: 140, damage: 11,  rate: 2.2, projSpeed: 480, color: '#93c5fd', splash: 0,  desc: 'Grande alcance inicial.' },
  { id: 'c09', name: 'Caçador',       rarity: 'comum', cost: 65,  range: 118, damage: 16,  rate: 2.3, projSpeed: 440, color: '#fca5a5', splash: 0,  desc: 'Equilibrado e versátil.' },
  { id: 'c10', name: 'Martelo',       rarity: 'comum', cost: 75,  range: 90,  damage: 30,  rate: 1.0, projSpeed: 260, color: '#cbd5e1', splash: 34, desc: 'Golpes pesados em área.' },

  // Raros (10)
  { id: 'r01', name: 'Canhão',        rarity: 'raro',  cost: 90,  range: 138, damage: 34,  rate: 0.8, projSpeed: 300, color: '#fb923c', splash: 46, desc: 'Explosões em área.' },
  { id: 'r02', name: 'Gelo',          rarity: 'raro',  cost: 70,  range: 104, damage: 6,   rate: 1.7, projSpeed: 380, color: '#38bdf8', splash: 0,  slow: 0.5, slowDur: 1.6, desc: 'Reduz a velocidade dos inimigos.' },
  { id: 'r03', name: 'Balestra Dupla',rarity: 'raro',  cost: 100, range: 125, damage: 20,  rate: 2.4, projSpeed: 500, color: '#60a5fa', splash: 0,  desc: 'Dispara projéteis potentes.' },
  { id: 'r04', name: 'Fogo Rápido',   rarity: 'raro',  cost: 110, range: 110, damage: 12,  rate: 4.2, projSpeed: 520, color: '#f87171', splash: 0,  desc: 'Alta cadência de tiro.' },
  { id: 'r05', name: 'Morteiro',      rarity: 'raro',  cost: 120, range: 155, damage: 45,  rate: 0.65,projSpeed: 240, color: '#fbbf24', splash: 55, desc: 'Longo alcance explosivo.' },
  { id: 'r06', name: 'Veneno',        rarity: 'raro',  cost: 95,  range: 115, damage: 8,   rate: 1.8, projSpeed: 340, color: '#4ade80', splash: 0,  slow: 0.75, slowDur: 2.2, slowType: 'magic', poison: 4, poisonDur: 2.5, desc: 'Envenena e aplica lentidão mágica.' },
  { id: 'r07', name: 'Tesla',         rarity: 'raro',  cost: 115, range: 120, damage: 22,  rate: 1.5, projSpeed: 700, color: '#22d3ee', splash: 0,  chain: 2, chainRange: 70, desc: 'Raios que saltam entre inimigos.' },
  { id: 'r08', name: 'Lâmina',        rarity: 'raro',  cost: 105, range: 100, damage: 28,  rate: 1.9, projSpeed: 420, color: '#e2e8f0', splash: 0,  desc: 'Lâminas giratórias afiadas.' },
  { id: 'r09', name: 'Cristal',       rarity: 'raro',  cost: 100, range: 128, damage: 26,  rate: 1.5, projSpeed: 400, color: '#c084fc', splash: 0,  desc: 'Energia cristalina concentrada.' },
  { id: 'r10', name: 'Arpão',         rarity: 'raro',  cost: 95,  range: 145, damage: 30,  rate: 1.1, projSpeed: 560, color: '#2dd4bf', splash: 0,  slow: 0.7, slowDur: 0.8, desc: 'Perfura e prende alvos.' },
  { id: 'r11', name: 'Fazenda de Ouro', rarity: 'raro', cost: 115,  range: 0,   damage: 0,   rate: 0,   projSpeed: 0,   color: '#facc15', splash: 0,  income: 20, desc: 'A primeira fazenda rende 20 de ouro por segundo durante as ondas. Fazendas extras rendem menos.' },
  { id: 'r12', name: 'Bandeira de Guerra', rarity: 'raro', cost: 120, range: 120, damage: 0, rate: 0, projSpeed: 0, color: '#f472b6', splash: 0, buff: { radius: 120, damage: 0.18, rate: 0.10 }, desc: 'Torres próximas ganham +18% de dano e +10% de cadência. O bônus não acumula.' },
  { id: 'r13', name: 'Pantano',       rarity: 'raro',  cost: 110, range: 116, damage: 0,   rate: 0,   projSpeed: 0,   color: '#22d3ee', splash: 0, slowAura: { factor: 0.7, range: 116, slowType: 'magic' }, desc: 'Aplica lentidão mágica aos inimigos próximos.' },

  // Épicos (5)
  { id: 'e01', name: 'Tempestade',    rarity: 'epico', cost: 160, range: 135, damage: 30,  rate: 2.0, projSpeed: 650, color: '#818cf8', splash: 0,  chain: 3, chainRange: 80, desc: 'Raios encadeados devastadores.' },
  { id: 'e02', name: 'Inferno',       rarity: 'epico', cost: 170, range: 125, damage: 20,  rate: 2.2, projSpeed: 360, color: '#f97316', splash: 30, burn: 8, burnDur: 2.5, desc: 'Queima inimigos em área.' },
  { id: 'e03', name: 'Nevasca',       rarity: 'epico', cost: 150, range: 120, damage: 12,  rate: 2.0, projSpeed: 340, color: '#7dd3fc', splash: 40, slow: 0.35, slowDur: 2.0, desc: 'Congela grupos inteiros.' },
  { id: 'e04', name: 'Canhão Plasma', rarity: 'epico', cost: 180, range: 145, damage: 55,  rate: 0.9, projSpeed: 380, color: '#d946ef', splash: 50, desc: 'Plasma explosivo pesado.' },
  { id: 'e05', name: 'Sentinela',     rarity: 'epico', cost: 165, range: 160, damage: 35,  rate: 1.6, projSpeed: 600, color: '#34d399', splash: 0,  desc: 'Alcance e precisão superiores.' },

  // Lendários (5)
  { id: 'l01', name: 'Dragão',        rarity: 'lendario', cost: 240, range: 140, damage: 45,  rate: 1.5, projSpeed: 420, color: '#ef4444', splash: 45, burn: 12, burnDur: 3.0, desc: 'Sopro de fogo explosivo.' },
  { id: 'l02', name: 'Trovão Rei',    rarity: 'lendario', cost: 230, range: 150, damage: 50,  rate: 1.3, projSpeed: 800, color: '#fde047', splash: 0,  chain: 4, chainRange: 90, desc: 'Tempestade de raios em cadeia.' },
  { id: 'l03', name: 'Cronomante',    rarity: 'lendario', cost: 220, range: 130, damage: 18,  rate: 2.5, projSpeed: 500, color: '#a78bfa', splash: 35, slow: 0.25, slowDur: 2.5, slowType: 'magic', desc: 'Distorce o tempo, aplicando lentidão mágica.' },
  { id: 'l04', name: 'Obliterator',   rarity: 'lendario', cost: 260, range: 135, damage: 80,  rate: 0.75,projSpeed: 320, color: '#f43f5e', splash: 60, desc: 'Destruição massiva em área.' },
  { id: 'l05', name: 'Caçador Sombrio',rarity:'lendario', cost: 235, range: 170, damage: 60,  rate: 1.2, projSpeed: 650, color: '#64748b', splash: 0,  desc: 'Sniper letal de longo alcance.' },

  // Míticos (5)
  { id: 'm01', name: 'Fênix',         rarity: 'mitico', cost: 320, range: 145, damage: 55,  rate: 1.8, projSpeed: 450, color: '#fb7185', splash: 40, burn: 18, burnDur: 3.5, desc: 'Chamas renascentes incineram tudo.' },
  { id: 'm02', name: 'Leviatã',       rarity: 'mitico', cost: 340, range: 140, damage: 40,  rate: 1.6, projSpeed: 360, color: '#0ea5e9', splash: 55, slow: 0.3, slowDur: 2.5, desc: 'Ondas glaciais esmagadoras.' },
  { id: 'm03', name: 'Vórtice',       rarity: 'mitico', cost: 330, range: 130, damage: 35,  rate: 2.2, projSpeed: 500, color: '#8b5cf6', splash: 50, slow: 0.6, slowDur: 1.2, slowType: 'magic', desc: 'Puxa e destrói grupos com lentidão mágica.' },
  { id: 'm04', name: 'Aniquilador',   rarity: 'mitico', cost: 360, range: 155, damage: 95,  rate: 0.9, projSpeed: 400, color: '#dc2626', splash: 65, desc: 'Cada tiro é uma catástrofe.' },
  { id: 'm05', name: 'Arcanjo',       rarity: 'mitico', cost: 350, range: 165, damage: 70,  rate: 1.4, projSpeed: 620, color: '#fef08a', splash: 30, desc: 'Luz sagrada perfurante.' },

  // Mestre (5)
  { id: 'ms01', name: 'Titan',        rarity: 'mestre', cost: 450, range: 150, damage: 120, rate: 0.8, projSpeed: 340, color: '#78716c', splash: 70, desc: 'Impactos que abalam o mapa.' },
  { id: 'ms02', name: 'Nexus Arcano', rarity: 'mestre', cost: 430, range: 155, damage: 65,  rate: 2.0, projSpeed: 550, color: '#2dd4bf', splash: 35, chain: 5, chainRange: 95, desc: 'Arco arcano entre múltiplos alvos.' },
  { id: 'ms03', name: 'Glacialis',    rarity: 'mestre', cost: 420, range: 145, damage: 45,  rate: 2.2, projSpeed: 420, color: '#bae6fd', splash: 55, slow: 0.2, slowDur: 3.0, desc: 'Era glacial em cada disparo.' },
  { id: 'ms04', name: 'Solaris',      rarity: 'mestre', cost: 440, range: 160, damage: 75,  rate: 1.6, projSpeed: 580, color: '#facc15', splash: 45, burn: 22, burnDur: 3.0, desc: 'Poder de uma estrela.' },
  { id: 'ms05', name: 'Executor',     rarity: 'mestre', cost: 460, range: 175, damage: 110, rate: 1.1, projSpeed: 700, color: '#f1f5f9', splash: 0,  desc: 'Precisão absoluta e letal.' },

  // Lenda (5)
  { id: 'lg01', name: 'Apocalipse',   rarity: 'lenda',  cost: 600, range: 160, damage: 150, rate: 0.9, projSpeed: 380, color: '#ff4500', splash: 80, burn: 30, burnDur: 4.0, desc: 'Destrói tudo em chamas.' },
  { id: 'lg02', name: 'Zero Absoluto',rarity: 'lenda',  cost: 580, range: 155, damage: 80,  rate: 1.8, projSpeed: 450, color: '#e0f2fe', splash: 65, slow: 0.15, slowDur: 3.5, desc: 'Congela o próprio tempo.' },
  { id: 'lg03', name: 'Zeus',         rarity: 'lenda',  cost: 620, range: 170, damage: 130, rate: 1.3, projSpeed: 900, color: '#fef9c3', splash: 40, chain: 6, chainRange: 110, desc: 'A ira dos deuses.' },
  { id: 'lg04', name: 'Devorador',    rarity: 'lenda',  cost: 640, range: 150, damage: 170, rate: 0.85,projSpeed: 360, color: '#7c3aed', splash: 75, desc: 'Consome ondas inteiras.' },
  { id: 'lg05', name: 'Celestial',    rarity: 'lenda',  cost: 610, range: 180, damage: 140, rate: 1.2, projSpeed: 650, color: '#f0abfc', splash: 50, desc: 'Poder vindo das estrelas.' },

  // Secreto (5)
  { id: 's01', name: 'Vazio',         rarity: 'secreto', cost: 800, range: 170, damage: 200, rate: 1.0, projSpeed: 500, color: '#c026d3', splash: 85, slow: 0.2, slowDur: 2.5, slowType: 'magic', desc: 'O vazio consome tudo com lentidão mágica.' },
  { id: 's02', name: 'Supernova',     rarity: 'secreto', cost: 850, range: 165, damage: 180, rate: 1.1, projSpeed: 420, color: '#ff6b6b', splash: 90, burn: 40, burnDur: 4.0, mapDamage: true, desc: 'Explosão estelar que atinge o mapa inteiro.' },
  { id: 's03', name: 'Eternidade',    rarity: 'secreto', cost: 820, range: 180, damage: 160, rate: 1.5, projSpeed: 700, color: '#67e8f9', splash: 55, chain: 7, chainRange: 120, desc: 'Raios infinitos pelo campo.' },
  { id: 's04', name: 'Ceifador',      rarity: 'secreto', cost: 880, range: 175, damage: 250, rate: 0.9, projSpeed: 550, color: '#1e293b', splash: 0,  desc: 'Um golpe, uma morte.' },
  { id: 's05', name: 'Genesis',       rarity: 'secreto', cost: 840, range: 170, damage: 190, rate: 1.2, projSpeed: 480, color: '#86efac', splash: 70, slow: 0.3, slowDur: 2.0, slowType: 'magic', burn: 25, burnDur: 3.0, desc: 'Cria e destrói mundos.' },

  // Divino (5)
  { id: 'd01', name: 'Onipotente',    rarity: 'divino',  cost: 1200, range: 200, damage: 400, rate: 1.2, projSpeed: 750, color: '#fde047', splash: 110, burn: 60, burnDur: 5.0, chain: 8, chainRange: 130, desc: 'Poder absoluto sobre o campo.' },
  { id: 'd02', name: 'Criador',       rarity: 'divino',  cost: 1150, range: 190, damage: 350, rate: 1.4, projSpeed: 650, color: '#fff7ed', splash: 100, slow: 0.1, slowDur: 4.0, slowType: 'magic', desc: 'A luz que molda a realidade.' },
  { id: 'd03', name: 'Juízo Final',   rarity: 'divino',  cost: 1250, range: 185, damage: 500, rate: 0.9, projSpeed: 500, color: '#fefce8', splash: 130, burn: 80, burnDur: 5.0, mapDamage: true, desc: 'O fim de todas as ondas: dano no mapa inteiro.' },
  { id: 'd04', name: 'Infinito',      rarity: 'divino',  cost: 1300, range: 210, damage: 320, rate: 1.8, projSpeed: 800, color: '#e0e7ff', splash: 80,  chain: 10, chainRange: 140, slow: 0.25, slowDur: 2.0, slowType: 'magic', desc: 'Poder sem limites.' },
  { id: 'd05', name: 'Ômega',         rarity: 'divino',  cost: 1400, range: 220, damage: 600, rate: 0.8, projSpeed: 600, color: '#fca5a5', splash: 140, burn: 50, burnDur: 4.0, slow: 0.2, slowDur: 3.0, slowType: 'magic', mapDamage: true, desc: 'A torre suprema: dano no mapa inteiro.' },

  // Exclusivas de Raid (nao aparecem na roleta)
  { id: 'rei01', name: 'Rei Soberano',    rarity: 'rei',       cost: 1100, range: 180, damage: 120, rate: 1.1, projSpeed: 520, color: '#ffd166', splash: 60, burn: 15, burnDur: 2.5, desc: 'Torre exclusiva da Raid Terra. Poder de um rei.' },
  { id: 'cel01', name: 'Aurora Celestial',rarity: 'celestial', cost: 100, range: 200, damage: 500, rate: 1.4, projSpeed: 700, color: '#c7d2fe', splash: 90, chain: 6, chainRange: 120, slow: 0.2, slowDur: 2.0, slowType: 'magic', desc: 'Torre exclusiva do Universo: dano divino das estrelas.' }
];

const TOWER_BY_ID = Object.fromEntries(TOWER_CATALOG.map(t => [t.id, t]));
const TOWERS_BY_RARITY = RARITY_ORDER.reduce((acc, r) => {
  acc[r] = TOWER_CATALOG.filter(t => t.rarity === r);
  return acc;
}, {});
