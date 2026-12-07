'use strict';

(function (global) {
  function rgba(hex, a) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return 'rgba(255,255,255,' + a + ')';
    const n = parseInt(hex.slice(1, 7), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function poly(ctx, pts, fill, stroke, lw) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }

  function starPath(ctx, x, y, spikes, outerR, innerR, rot) {
    ctx.beginPath();
    const step = Math.PI / spikes;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (rot || 0) + i * step;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  /* ========================================================================
   *  48 campaign phase paths (8 worlds × 6 phases) + special modes
   *  Grid is 24 cols (0..23) x 15 rows (0..14). Orthogonal, non-overlapping.
   * ====================================================================== */

  const CAMPAIGN_PATHS = [
    // Mundo 1 - Gelo (6 fases)
    [
      [[-1, 2], [5, 2], [5, 11], [11, 11], [11, 3], [18, 3], [18, 12], [24, 12]],
      [[-1, 12], [4, 12], [4, 3], [10, 3], [10, 9], [16, 9], [16, 2], [21, 2], [21, 7], [24, 7]],
      [[3, -1], [3, 12], [11, 12], [11, 3], [19, 3], [19, 9], [21, 9], [21, 15]],
      [[-1, 7], [6, 7], [6, 2], [14, 2], [14, 12], [7, 12], [7, 10], [2, 10], [2, 13], [20, 13], [20, 5], [24, 5]],
      [[-1, 1], [11, 1], [11, 5], [3, 5], [3, 9], [13, 9], [13, 13], [20, 13], [20, 3], [24, 3]],
      [[-1, 3], [4, 3], [4, 12], [9, 12], [9, 2], [15, 2], [15, 12], [20, 12], [20, 4], [24, 4]]
    ],
    // Mundo 2 - Vulcão (6 fases)
    [
      [[-1, 10], [7, 10], [7, 3], [15, 3], [15, 11], [24, 11]],
      [[2, -1], [2, 12], [9, 12], [9, 4], [16, 4], [16, 12], [21, 12], [21, -1]],
      [[-1, 2], [20, 2], [20, 7], [4, 7], [4, 12], [24, 12]],
      [[-1, 13], [5, 13], [5, 8], [2, 8], [2, 2], [12, 2], [12, 11], [19, 11], [19, 3], [24, 3]],
      [[11, -1], [11, 4], [3, 4], [3, 11], [14, 11], [14, 7], [21, 7], [21, 13], [24, 13]],
      [[-1, 7], [3, 7], [3, 2], [10, 2], [10, 12], [16, 12], [16, 2], [21, 2], [21, 10], [24, 10]]
    ],
    // Mundo 3 - Floresta (6 fases)
    [
      [[-1, 4], [8, 4], [8, 10], [16, 10], [16, 4], [24, 4]],
      [[-1, 1], [6, 1], [6, 7], [12, 7], [12, 2], [19, 2], [19, 12], [24, 12]],
      [[2, 15], [2, 4], [9, 4], [9, 12], [17, 12], [17, 3], [21, 3], [21, 9], [24, 9]],
      [[-1, 12], [11, 12], [11, 6], [4, 6], [4, 2], [17, 2], [17, 10], [24, 10]],
      [[-1, 3], [5, 3], [5, 9], [2, 9], [2, 13], [14, 13], [14, 5], [20, 5], [20, 11], [24, 11]],
      [[-1, 11], [3, 11], [3, 2], [8, 2], [8, 8], [13, 8], [13, 2], [19, 2], [19, 12], [24, 12]]
    ],
    // Mundo 4 - Deserto (6 fases)
    [
      [[-1, 7], [5, 7], [5, 2], [13, 2], [13, 12], [20, 12], [20, 7], [24, 7]],
      [[-1, 2], [9, 2], [9, 7], [3, 7], [3, 12], [16, 12], [16, 4], [24, 4]],
      [[6, -1], [6, 10], [12, 10], [12, 3], [19, 3], [19, 12], [24, 12]],
      [[-1, 11], [4, 11], [4, 3], [11, 3], [11, 7], [17, 7], [17, 2], [21, 2], [21, 13], [24, 13]],
      [[-1, 2], [20, 2], [20, 8], [13, 8], [13, 5], [5, 5], [5, 12], [17, 12], [17, 10], [24, 10]],
      [[-1, 1], [6, 1], [6, 13], [11, 13], [11, 3], [17, 3], [17, 12], [22, 12], [22, 6], [24, 6]]
    ],
    // Mundo 5 - Cosmos (6 fases)
    [
      [[-1, 5], [7, 5], [7, 12], [14, 12], [14, 2], [24, 2]],
      [[-1, 13], [8, 13], [8, 4], [15, 4], [15, 11], [21, 11], [21, 2], [24, 2]],
      [[4, -1], [4, 9], [11, 9], [11, 2], [18, 2], [18, 12], [24, 12]],
      [[-1, 2], [13, 2], [13, 6], [4, 6], [4, 12], [19, 12], [19, 4], [24, 4]],
      [[10, 15], [10, 9], [3, 9], [3, 2], [17, 2], [17, 12], [22, 12], [22, 5], [24, 5]],
      [[-1, 6], [3, 6], [3, 2], [9, 2], [9, 12], [14, 12], [14, 2], [20, 2], [20, 11], [24, 11]]
    ],
    [ // Abismo
      [[-1, 4], [4, 4], [4, 11], [10, 11], [10, 3], [17, 3], [17, 10], [24, 10]],
      [[5, -1], [5, 9], [11, 9], [11, 2], [18, 2], [18, 11], [22, 11], [22, 15]],
      [[-1, 12], [7, 12], [7, 4], [3, 4], [3, 1], [14, 1], [14, 11], [21, 11], [21, 5], [24, 5]],
      [[2, 15], [2, 7], [8, 7], [8, 2], [15, 2], [15, 12], [20, 12], [20, 7], [24, 7]],
      [[-1, 8], [4, 8], [4, 13], [12, 13], [12, 6], [8, 6], [8, 2], [19, 2], [19, 9], [24, 9]],
      [[-1, 3], [4, 3], [4, 12], [10, 12], [10, 2], [15, 2], [15, 12], [20, 12], [20, 3], [24, 3]]
    ],
    [ // Forja
      [[-1, 6], [6, 6], [6, 12], [13, 12], [13, 4], [19, 4], [19, 10], [24, 10]],
      [[-1, 2], [9, 2], [9, 8], [4, 8], [4, 13], [15, 13], [15, 6], [22, 6], [22, 1], [24, 1]],
      [[3, -1], [3, 10], [9, 10], [9, 4], [15, 4], [15, 11], [22, 11], [22, -1]],
      [[-1, 11], [5, 11], [5, 2], [12, 2], [12, 8], [18, 8], [18, 3], [22, 3], [22, 12], [24, 12]],
      [[3, 15], [3, 4], [10, 4], [10, 13], [16, 13], [16, 3], [21, 3], [21, 9], [24, 9]],
      [[-1, 5], [3, 5], [3, 12], [9, 12], [9, 3], [14, 3], [14, 12], [20, 12], [20, 3], [24, 3]]
    ],
    [ // Aurora
      [[-1, 10], [5, 10], [5, 3], [12, 3], [12, 11], [18, 11], [18, 5], [24, 5]],
      [[4, -1], [4, 11], [10, 11], [10, 6], [17, 6], [17, 2], [21, 2], [21, 12], [24, 12]],
      [[-1, 2], [11, 2], [11, 6], [3, 6], [3, 12], [18, 12], [18, 3], [24, 3]],
      [[5, 15], [5, 5], [12, 5], [12, 11], [18, 11], [18, 3], [22, 3], [22, 15]],
      [[-1, 11], [4, 11], [4, 3], [10, 3], [10, 12], [16, 12], [16, 4], [21, 4], [21, 9], [24, 9]],
      [[-1, 7], [4, 7], [4, 2], [10, 2], [10, 12], [15, 12], [15, 2], [20, 2], [20, 11], [24, 11]]
    ],
    [ // Eclipse
      [[-1, 7], [4, 7], [4, 2], [10, 2], [10, 10], [17, 10], [17, 4], [24, 4]],
      [[3, -1], [3, 11], [8, 11], [8, 5], [14, 5], [14, 12], [21, 12], [21, 7], [24, 7]],
      [[-1, 3], [9, 3], [9, 8], [3, 8], [3, 12], [15, 12], [15, 2], [20, 2], [20, 10], [24, 10]],
      [[5, 15], [5, 6], [10, 6], [10, 2], [16, 2], [16, 11], [21, 11], [21, 5], [24, 5]],
      [[-1, 10], [4, 10], [4, 4], [9, 4], [9, 12], [14, 12], [14, 2], [19, 2], [19, 8], [24, 8]],
      [[-1, 7], [4, 7], [4, 2], [9, 2], [9, 12], [14, 12], [14, 2], [19, 2], [19, 11], [22, 11], [22, 6], [24, 6]]
    ]
  ];

  const SPECIAL_PATHS = {
    endless: [[-1, 3], [6, 3], [6, 11], [12, 11], [12, 2], [18, 2], [18, 12], [24, 12]],
    coinRush: [[-1, 7], [4, 7], [4, 3], [10, 3], [10, 11], [17, 11], [17, 5], [24, 5]],
    raid_terra: [[-1, 7], [4, 7], [4, 2], [10, 2], [10, 12], [16, 12], [16, 3], [21, 3], [21, 10], [24, 10]],
    raid_universo: [[-1, 2], [4, 2], [4, 12], [10, 12], [10, 3], [16, 3], [16, 12], [21, 12], [21, 5], [24, 5]],
    training: [[-1, 1], [3, 1], [3, 4], [9, 4], [9, 1], [14, 1], [14, 8], [5, 8], [5, 11], [18, 11], [18, 5], [21, 5], [21, 13], [24, 13]],
    extraction: [[-1, 12], [4, 12], [4, 3], [9, 3], [9, 10], [14, 10], [14, 2], [19, 2], [19, 12], [24, 12]]
  };

  function getGridPath(config) {
    config = config || {};
    const mode = config.mode || 'campaign';
    if (mode === 'training') return SPECIAL_PATHS.training;
    if (mode === 'endless') return SPECIAL_PATHS.endless;
    if (mode === 'coinRush') return SPECIAL_PATHS.coinRush;
    if (mode === 'extraction') return SPECIAL_PATHS.extraction;
    if (mode === 'raid') {
      return config.raidWorld && config.raidWorld !== 'terra' ? SPECIAL_PATHS.raid_universo : SPECIAL_PATHS.raid_terra;
    }
    const w = Math.max(0, Math.min(CAMPAIGN_PATHS.length - 1, config.world || 0));
    const p = Math.max(0, Math.min(CAMPAIGN_PATHS[w].length - 1, config.phase || 0));
    return CAMPAIGN_PATHS[w][p];
  }

  /* ========================================================================
   *  Original enemy colors used by combat effects
   * ====================================================================== */

  const WORLD_ENEMY_THEMES = {
    world0: { // Gelo
      grunt:    { name: 'Bola de Neve Malvada', kind: 'ice_snowball', color: '#e0f2fe', accent: '#38bdf8' },
      runner:   { name: 'Floco Cortante',       kind: 'ice_shard',    color: '#67e8f9', accent: '#0284c7' },
      tank:     { name: 'Boneco de Neve do Mal',kind: 'ice_snowman',  color: '#f8fafc', accent: '#f97316' },
      armored:  { name: 'Golem de Gelo',        kind: 'ice_cube',     color: '#93c5fd', accent: '#1d4ed8' },
      regen:    { name: 'Slime Glacial',        kind: 'ice_slime',    color: '#22d3ee', accent: '#bae6fd' },
      healer:   { name: 'Xamã da Nevasca',      kind: 'ice_shaman',   color: '#bae6fd', accent: '#38bdf8' },
      splitter: { name: 'Boneco Gêmeo',         kind: 'ice_twin',     color: '#e2e8f0', accent: '#0ea5e9' }
    },
    world1: { // Vulcão
      grunt:    { name: 'Diabrete de Brasa',    kind: 'lava_imp',     color: '#fb923c', accent: '#dc2626' },
      runner:   { name: 'Faísca Infernal',      kind: 'lava_wisp',    color: '#fde047', accent: '#f97316' },
      tank:     { name: 'Bruto de Magma',       kind: 'lava_brute',   color: '#7c2d12', accent: '#f97316' },
      armored:  { name: 'Cavaleiro Obsidiana',  kind: 'lava_knight',  color: '#334155', accent: '#ef4444' },
      regen:    { name: 'Gosma de Lava',        kind: 'lava_ooze',    color: '#ea580c', accent: '#fef08a' },
      healer:   { name: 'Sacerdote das Cinzas', kind: 'lava_priest',  color: '#991b1b', accent: '#fde047' },
      splitter: { name: 'Bomba Magmática',      kind: 'lava_bomb',    color: '#451a03', accent: '#fb923c' }
    },
    world2: { // Floresta
      grunt:    { name: 'Goblin Silvestre',     kind: 'for_goblin',   color: '#4ade80', accent: '#166534' },
      runner:   { name: 'Vespa Venenosa',       kind: 'for_wasp',     color: '#facc15', accent: '#15803d' },
      tank:     { name: 'Tronco Furioso',       kind: 'for_stump',    color: '#78350f', accent: '#22c55e' },
      armored:  { name: 'Besouro de Casco',     kind: 'for_beetle',   color: '#1e3a2f', accent: '#86efac' },
      regen:    { name: 'Cogumelo Vivo',        kind: 'for_shroom',   color: '#34d399', accent: '#f43f5e' },
      healer:   { name: 'Fada Sombria',         kind: 'for_fairy',    color: '#a7f3d0', accent: '#22d3ee' },
      splitter: { name: 'Vagem Espinhosa',      kind: 'for_pod',      color: '#15803d', accent: '#bef264' }
    },
    world3: { // Deserto
      grunt:    { name: 'Escaravelho Maldito',  kind: 'des_scarab',   color: '#d97706', accent: '#fef08a' },
      runner:   { name: 'Cobra das Dunas',      kind: 'des_viper',    color: '#facc15', accent: '#92400e' },
      tank:     { name: 'Múmia Colossal',       kind: 'des_mummy',    color: '#e7d3a3', accent: '#16a34a' },
      armored:  { name: 'Guardião Arenito',     kind: 'des_anubis',   color: '#b45309', accent: '#fde047' },
      regen:    { name: 'Lodo de Areia',        kind: 'des_sand',     color: '#eab308', accent: '#78350f' },
      healer:   { name: 'Sacerdote do Sol',     kind: 'des_priest',   color: '#fef08a', accent: '#d97706' },
      splitter: { name: 'Urna Amaldiçoada',     kind: 'des_urn',      color: '#ca8a04', accent: '#34d399' }
    },
    world4: { // Cosmos
      grunt:    { name: 'Sonda Sombria',        kind: 'cos_probe',    color: '#7c3aed', accent: '#f472b6' },
      runner:   { name: 'Cometa Maligno',       kind: 'cos_comet',    color: '#38bdf8', accent: '#e879f9' },
      tank:     { name: 'Titã Estelar',         kind: 'cos_titan',    color: '#312e81', accent: '#c084fc' },
      armored:  { name: 'Couraça Astral',       kind: 'cos_prism',    color: '#64748b', accent: '#e879f9' },
      regen:    { name: 'Nebulosa Viva',        kind: 'cos_nebula',   color: '#a855f7', accent: '#67e8f9' },
      healer:   { name: 'Oráculo Lunar',        kind: 'cos_oracle',   color: '#c4b5fd', accent: '#22d3ee' },
      splitter: { name: 'Estrela Instável',     kind: 'cos_pulsar',   color: '#e879f9', accent: '#fde047' }
    },
    endless: {
      grunt:    { name: 'Espectro Sombrio',     kind: 'end_wraith',   color: '#6366f1', accent: '#a5b4fc' },
      runner:   { name: 'Centelha Abissal',     kind: 'end_spark',    color: '#22d3ee', accent: '#fff' },
      tank:     { name: 'Colosso Rúnico',       kind: 'end_rune',     color: '#475569', accent: '#38bdf8' },
      armored:  { name: 'Sentinela de Aço',     kind: 'end_steel',    color: '#94a3b8', accent: '#f43f5e' },
      regen:    { name: 'Plasma Vivo',          kind: 'end_plasma',   color: '#34d399', accent: '#a7f3d0' },
      healer:   { name: 'Acólito Arcano',       kind: 'end_acolyte',  color: '#38bdf8', accent: '#f0abfc' },
      splitter: { name: 'Cubo Fractal',         kind: 'end_cube',     color: '#f472b6', accent: '#e0e7ff' }
    },
    raid_terra: {
      grunt:    { name: 'Soldado de Barro',     kind: 'rt_clay',      color: '#a16207', accent: '#4ade80' },
      runner:   { name: 'Lobo de Pedra',        kind: 'rt_wolf',      color: '#78716c', accent: '#facc15' },
      armored:  { name: 'Guardião Férreo',      kind: 'rt_iron',      color: '#64748b', accent: '#ffd166' }
    },
    raid_universo: {
      planet:   { name: 'Planeta Sombrio',      kind: 'ru_planet',    color: '#8b5cf6', accent: '#f472b6' },
      armored:  { name: 'Asteroide Blindado',   kind: 'ru_asteroid',  color: '#64748b', accent: '#a78bfa' }
    },
    extraction: {
      grunt:    { name: 'Hoplita de Bronze',    kind: 'gr_hoplite',   color: '#d4af37', accent: '#1d4ed8' },
      runner:   { name: 'Harpia',               kind: 'gr_harpy',     color: '#e2e8f0', accent: '#38bdf8' },
      tank:     { name: 'Minotauro',            kind: 'gr_minotaur',  color: '#92400e', accent: '#fde047' },
      armored:  { name: 'Colosso de Mármore',   kind: 'gr_marble',    color: '#e2e8f0', accent: '#94a3b8' },
      regen:    { name: 'Ninfa do Olival',      kind: 'gr_nymph',     color: '#86efac', accent: '#15803d' },
      healer:   { name: 'Oráculo de Delfos',    kind: 'gr_oracle',    color: '#fef3c7', accent: '#f59e0b' },
      splitter: { name: 'Hidra de Lerna',       kind: 'gr_hydra',     color: '#15803d', accent: '#facc15' }
    }
  };

  function getThemeKey(gameObj) {
    const mode = (gameObj && gameObj.mode) || 'campaign';
    if (mode === 'endless') return 'endless';
    if (mode === 'coinRush') return 'coinRush';
    if (mode === 'extraction') return 'extraction';
    if (mode === 'raid') return gameObj.raidWorld && gameObj.raidWorld !== 'terra' ? 'raid_universo' : 'raid_terra';
    if (mode === 'training') return 'world0';
    return 'world' + Math.max(0, Math.min(CAMPAIGN_PATHS.length - 1, (gameObj && gameObj.world) || 0));
  }

  function getEnemyVisual(type, gameObj) {
    const k = getThemeKey(gameObj);
    if (!WORLD_ENEMY_THEMES[k] && ENEMY_MODELS[k]) {
      const i = ['grunt', 'runner', 'tank', 'armored', 'regen', 'healer', 'splitter'].indexOf(type);
      const model = ENEMY_MODELS[k][i] || ENEMY_MODELS[k][0];
      return { name: model[0], kind: model[1], color: model[2], accent: model[4] };
    }
    const tbl = WORLD_ENEMY_THEMES[k] || WORLD_ENEMY_THEMES.world0;
    return tbl[type] || WORLD_ENEMY_THEMES.world0[type] || null;
  }

  // [name, silhouette, light, shadow, trim]. Later entries expand the visual roster.
  const ENEMY_MODELS = {
    world0: [
      ['Boneco de neve', 'snowman', '#f0fbff', '#7da7be', '#ed8665'],
      ['Raposa ártica', 'fox', '#e4effb', '#7186a5', '#b0e9fb'],
      ['Coruja da geada', 'owl', '#d9e3f1', '#6d719f', '#8cddf6'],
      ['Golem de gelo', 'golem', '#85d9ed', '#2b648f', '#d9fcff'],
      ['Xamã da nevasca', 'mage', '#97bad9', '#4c638b', '#e5fbff'],
      ['Carneiro nevado', 'horned', '#d8e9f3', '#7888a8', '#b4cced'],
      ['Lagarto da geada', 'lizard', '#b5cadc', '#537895', '#e9eeff'],
      ['Pinguim de gelo', 'penguin', '#829cbc', '#333e60', '#dfefff'],
      ['Cavaleiro congelado', 'knight', '#83b4cb', '#325574', '#a9ecff'],
      ['Serpente de avalanche', 'serpent', '#8ed7e8', '#2c678a', '#e5efff']
    ],
    world1: [
      ['Diabrete de brasa', 'goblin', '#ec845f', '#843d43', '#f7c46d'],
      ['Salamandra vulcânica', 'lizard', '#ed9859', '#743839', '#ffdc83'],
      ['Golem de magma', 'golem', '#966760', '#4f343b', '#ff9e49'],
      ['Morcego de cinzas', 'bat', '#a4727c', '#583248', '#f9956c'],
      ['Cavaleiro de obsidiana', 'knight', '#80627b', '#403447', '#f89064'],
      ['Carneiro de lava', 'horned', '#ab645f', '#623340', '#ffd07b'],
      ['Sacerdote das cinzas', 'mage', '#c37a68', '#672f43', '#f4b963'],
      ['Escorpião de brasa', 'scorpion', '#d57355', '#773f48', '#ffbc71'],
      ['Sorvedouro de calor', 'jelly', '#f99a5c', '#a34751', '#ffe599'],
      ['Hidra de magma', 'hydra', '#d98064', '#823d44', '#ffcb65']
    ],
    world2: [
      ['Goblin silvestre', 'goblin', '#a3b85a', '#466337', '#ebaf67'],
      ['Tronco andarilho', 'stump', '#a8815f', '#543d3a', '#a7c469'],
      ['Cogumelo vivo', 'fungus', '#d98073', '#894656', '#f5d6a1'],
      ['Vespa da mata', 'wasp', '#e5ae53', '#674c3d', '#d1f3ba'],
      ['Besouro de musgo', 'beetle', '#78aa75', '#34584d', '#d3d985'],
      ['Fada da clareira', 'fairy', '#8ad1ab', '#426d6e', '#f7d686'],
      ['Cobra de cipó', 'serpent', '#a3ac61', '#495f43', '#e3d88b'],
      ['Raposa do bosque', 'fox', '#d2a068', '#68494c', '#f3d6ac'],
      ['Coruja de carvalho', 'owl', '#b29b69', '#5a4c50', '#e2cd84'],
      ['Javali do espinheiro', 'horned', '#a77c71', '#5b494c', '#e8d4a6']
    ],
    world3: [
      ['Escaravelho dourado', 'beetle', '#d5a856', '#725036', '#50cebe'],
      ['Cobra das dunas', 'serpent', '#ddad6f', '#865543', '#f5db91'],
      ['Múmia do oásis', 'mummy', '#dfc6a0', '#8c715f', '#80c9ac'],
      ['Escorpião do deserto', 'scorpion', '#ce9569', '#874f49', '#ffe09a'],
      ['Gênio de areia', 'djinn', '#7bc3ba', '#42767e', '#edb766'],
      ['Chacal das ruínas', 'wolf', '#c68d6c', '#69534c', '#f7d796'],
      ['Sacerdote do sol', 'mage', '#d3ab67', '#775746', '#76d7cd'],
      ['Falcão dourado', 'owl', '#d6ad70', '#805340', '#fbe4af'],
      ['Sentinela do templo', 'knight', '#d5ac65', '#665144', '#56c5b5'],
      ['Guardião de arenito', 'golem', '#d3a87d', '#85634e', '#f4d582']
    ],
    world4: [
      ['Sonda de reconhecimento', 'probe', '#8cb9ec', '#495184', '#e8a2e7'],
      ['Lula de nebulosa', 'jelly', '#c792e3', '#665187', '#a0ede8'],
      ['Guerreiro de meteorito', 'golem', '#a395ca', '#524f7f', '#7de3e8'],
      ['Mariposa lunar', 'fairy', '#b4a4e9', '#574779', '#e8cdff'],
      ['Androide orbital', 'robot', '#a0b3d6', '#4a537f', '#8ce1ed'],
      ['Serpente de cometa', 'serpent', '#8da5d7', '#4b5c88', '#eb9ed3'],
      ['Oráculo lunar', 'mage', '#c8b6e0', '#644e80', '#a6e5f9'],
      ['Carapaça de asteroide', 'beetle', '#9289b4', '#514b79', '#bd99eb'],
      ['Sentinela astral', 'knight', '#b0a8d2', '#53527c', '#ffb2df'],
      ['Medusa de Andrômeda', 'hydra', '#a38dde', '#53487d', '#a1edea']
    ],
    world5: [
      ['Lula-lanterna', 'jelly', '#6ae7d2', '#23596b', '#c4f6ff'],
      ['Enguia de correnteza', 'serpent', '#67c2cb', '#174957', '#e5ffbf'],
      ['Caranguejo de casco negro', 'scorpion', '#68a6b7', '#143e53', '#f7ad92'],
      ['Guardião da Fossa', 'golem', '#5f9b9b', '#1a4549', '#77ffe0'],
      ['Ninfa das águas', 'fairy', '#9cc8dc', '#342d57', '#a2ffe9'],
      ['Pescador sem luz', 'mage', '#7b97b0', '#204951', '#f7ebae'],
      ['Polvo de coral', 'jelly', '#75d6c7', '#285560', '#ffa47f']
    ],
    world6: [
      ['Operário de latão', 'robot', '#deab71', '#57403e', '#ffe8a8'],
      ['Drone de faísca', 'probe', '#ccb776', '#68594b', '#fb923c'],
      ['Prensa ambulante', 'golem', '#ad8469', '#4f3d3c', '#f6b96a'],
      ['Cavaleiro rebitado', 'knight', '#c7aa8a', '#55464a', '#ffc276'],
      ['Soldador de cobre', 'mage', '#bc8968', '#553f40', '#78e9df'],
      ['Aranha de pistão', 'scorpion', '#e5b889', '#624b3d', '#ff8f79'],
      ['Vigia da caldeira', 'robot', '#c59763', '#694b3b', '#fde68a']
    ],
    world7: [
      ['Arauto do amanhecer', 'fairy', '#ead8f7', '#706492', '#fff1bd'],
      ['Coruja prismática', 'owl', '#c9ddf6', '#5d6f9c', '#ffefb0'],
      ['Guardião de nuvem', 'golem', '#ccd4ef', '#637393', '#f9d9ef'],
      ['Sentinela de alabastro', 'knight', '#eee6e2', '#817099', '#ffe3a7'],
      ['Tecelão da aurora', 'mage', '#d8c4ec', '#665580', '#ffd99c'],
      ['Mensageiro solar', 'fairy', '#ffddc4', '#9b6d92', '#f8f4fb'],
      ['Estrela peregrina', 'probe', '#e5ddff', '#695e98', '#fde68a']
    ],
    world8: [
      ['Sombra de obsidiana', 'djinn', '#be87ad', '#443244', '#ffb99c'],
      ['Corvo da penumbra', 'owl', '#9988b4', '#452945', '#fbb1cf'],
      ['Colosso eclipsado', 'golem', '#b57694', '#412538', '#ffbd9c'],
      ['Cavaleiro do ocaso', 'knight', '#8a7ba3', '#352747', '#ffe0ae'],
      ['Tecelão de cinzas', 'mummy', '#b4a0b5', '#52303f', '#ffadca'],
      ['Astrólogo rubro', 'mage', '#c288ad', '#4a2c4c', '#ffe1b6'],
      ['Fragmento lunar', 'probe', '#aaa1ce', '#393053', '#ffc5dc']
    ],
    endless: [
      ['Espectro do abismo', 'djinn', '#a493dc', '#4e467d', '#d3c3ff'],
      ['Carrasco rúnico', 'knight', '#8d97b3', '#424760', '#d68bc7'],
      ['Morcego abissal', 'bat', '#a076ad', '#53395f', '#d1a7ef'],
      ['Olho do vazio', 'jelly', '#a583d1', '#4e426e', '#eaaee9'],
      ['Colosso de runas', 'golem', '#7c91b2', '#3e4b64', '#9cd3f5'],
      ['Acólito da fenda', 'mage', '#9380ba', '#494065', '#dcb8eb'],
      ['Cão abissal', 'wolf', '#898bab', '#42475d', '#dba2eb'],
      ['Guardião de ossos', 'mummy', '#c1a8b7', '#675466', '#d7b7fb'],
      ['Rei de espinhos', 'horned', '#a76b91', '#5c385e', '#e6a8e4'],
      ['Hidra do vazio', 'hydra', '#8a87bc', '#4a426f', '#ecabdb']
    ],
    raid_terra: [
      ['Soldado de barro', 'knight', '#bc9b77', '#665446', '#acd483'],
      ['Lobo de basalto', 'wolf', '#a19d95', '#525057', '#f0c484'],
      ['Escorpião de minério', 'scorpion', '#b19c80', '#62564d', '#9ed78f'],
      ['Guardião de ferro', 'iron', '#a3aeae', '#50585f', '#efb36e'],
      ['Touro tectônico', 'horned', '#ad8970', '#5d4745', '#eabc83']
    ],
    raid_universo: [
      ['Cavaleiro do eclipse', 'eclipse', '#9a8ac7', '#443960', '#f89bbd'],
      ['Colosso de meteoro', 'meteor', '#a18cac', '#493c66', '#e8b0e7'],
      ['Cefalópode do eclipse', 'jelly', '#ad82c8', '#5e467d', '#ffafdf'],
      ['Sentinela de saturno', 'saturn', '#a18cce', '#524479', '#f4bb8f'],
      ['Devorador de estrelas', 'hydra', '#b189c5', '#4f3b71', '#fba6b7']
    ],
    extraction: [
      ['Hoplita de bronze', 'knight', '#d5ac66', '#775b4e', '#77c7e5'],
      ['Harpia do Egeu', 'owl', '#d9cbad', '#7e6870', '#84cddb'],
      ['Minotauro', 'horned', '#c49a70', '#79544e', '#e8d28c'],
      ['Colosso de mármore', 'golem', '#d9d4c2', '#8b939e', '#8ccdf0'],
      ['Ninfa do olival', 'fairy', '#9dbca2', '#537874', '#e5ce7e'],
      ['Hidra de Lerna', 'hydra', '#9bad73', '#4b6c57', '#f3c679'],
      ['Oráculo de Delfos', 'mage', '#d6b791', '#967269', '#8adddf'],
      ['Serpente de bronze', 'serpent', '#bc986d', '#745e4e', '#7bceb2'],
      ['Cão de Hades', 'wolf', '#9c8181', '#584b58', '#f5a57d'],
      ['Autômato de Hefesto', 'robot', '#d2ad7e', '#846451', '#f6d881']
    ],
    training: [
      ['Recruta de palha', 'mummy', '#d9bd83', '#8d7057', '#8dc8bd'],
      ['Batedor de pano', 'goblin', '#96b9ac', '#55767b', '#edd29b'],
      ['Vigia de madeira', 'stump', '#bf9e70', '#796052', '#d9a377'],
      ['Pássaro de corda', 'owl', '#b4b2c4', '#716e8f', '#f1ce8d'],
      ['Autômato de treino', 'robot', '#a8b8be', '#627481', '#eeaa7e'],
      ['Escudeiro de prática', 'knight', '#9eabc5', '#5d6887', '#e7b881'],
      ['Alvo voador', 'probe', '#adbfcc', '#6b798f', '#e9b390'],
      ['Mascote de feltro', 'wolf', '#c2a193', '#807079', '#f5dba6'],
      ['Marionete de arena', 'mage', '#b7a5cc', '#706a94', '#e5bc89'],
      ['Golem de cortiça', 'golem', '#cca97b', '#8b6b55', '#e5d38f']
    ]
  };

  function getEnemyModel(e, gameObj) {
    const theme = gameObj && gameObj.mode === 'training' ? 'training' : getThemeKey(gameObj);
    const roster = ENEMY_MODELS[theme];
    let tier = 0;
    if (theme.startsWith('world')) tier = (gameObj && gameObj.phase) || 0;
    if (theme === 'endless' || theme === 'extraction' || theme === 'training') {
      tier = Math.floor(Math.max(0, (e.spawnWave || 1) - 1) / 5);
    }
    // Consecutive spawns cycle through the unlocked appearances without consuming game RNG.
    const count = Math.min(roster.length, 5 + tier);
    return roster[(e.id || 0) % count];
  }

  /* ========================================================================
   *  Map Background & Road Texture Cache (High Detail, 60 FPS)
   * ====================================================================== */

  const mapCache = { key: '', canvas: null };
  const campaignMapCache = new Map();
  const campaignDetails = new WeakMap();

  function isCampaignBoard(mode, cols, rows) {
    // The small arena on the home screen has its own routes and animation.
    return mode === 'campaign' && cols === 24 && rows === 15;
  }

  function seeded(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildMapCanvas(gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH) {
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d');
    const mode = gameObj.mode || 'campaign';
    const world = gameObj.world || 0;
    const phase = gameObj.phase || 0;
    if (isCampaignBoard(mode, COLS, ROWS)) {
      const detail = CampaignScenery.paint(c, world, phase, W, H, TILE, COLS, ROWS, PATH);
      if (detail) {
        campaignDetails.set(cv, detail);
        return cv;
      }
    }
    const themeKey = getThemeKey(gameObj);
    const rng = seeded((world + 1) * 9973 + (phase + 1) * 313 + (mode === 'raid' ? 777 : mode === 'endless' ? 555 : 11));

    // Helper: set of path cells so props avoid covering the road
    const blocked = new Set();
    for (let i = 0; i < GRID_PATH.length - 1; i++) {
      const [c1, r1] = GRID_PATH[i];
      const [c2, r2] = GRID_PATH[i + 1];
      const dc = Math.sign(c2 - c1);
      const dr = Math.sign(r2 - r1);
      let gc = c1, gr = r1;
      blocked.add(gc + ',' + gr);
      while (gc !== c2 || gr !== r2) {
        gc += dc; gr += dr;
        blocked.add(gc + ',' + gr);
      }
    }

    // 1. Base Ground Gradient & Terrain Texture per World
    if (themeKey === 'world0') { // Gelo
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#07172b'); g.addColorStop(0.5, '#0d2642'); g.addColorStop(1, '#071324');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 28; i++) {
        const px = rng() * W, py = rng() * H, pr = 30 + rng() * 75;
        const sg = c.createRadialGradient(px, py, 2, px, py, pr);
        sg.addColorStop(0, 'rgba(186,230,253,0.11)');
        sg.addColorStop(1, 'rgba(186,230,253,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
      c.strokeStyle = 'rgba(125,211,252,0.15)'; c.lineWidth = 1.3;
      for (let i = 0; i < 22; i++) {
        let x = rng() * W, y = rng() * H;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (rng() - 0.5) * 48; y += (rng() - 0.5) * 38; c.lineTo(x, y); }
        c.stroke();
      }
    } else if (themeKey === 'world1') { // Vulcão
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#170907'); g.addColorStop(0.5, '#290f0a'); g.addColorStop(1, '#120605');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) {
        const px = rng() * W, py = rng() * H, pr = 35 + rng() * 65;
        const sg = c.createRadialGradient(px, py, 2, px, py, pr);
        sg.addColorStop(0, 'rgba(239,68,68,0.11)');
        sg.addColorStop(1, 'rgba(239,68,68,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
      for (let i = 0; i < 24; i++) {
        let x = rng() * W, y = rng() * H;
        c.strokeStyle = 'rgba(249,115,22,0.22)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (rng() - 0.5) * 65; y += (rng() - 0.5) * 48; c.lineTo(x, y); }
        c.stroke();
        c.strokeStyle = 'rgba(253,224,71,0.16)'; c.lineWidth = 1; c.stroke();
      }
    } else if (themeKey === 'world2') { // Floresta
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#07170d'); g.addColorStop(0.5, '#0c2715'); g.addColorStop(1, '#06130b');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const px = rng() * W, py = rng() * H, pr = 32 + rng() * 70;
        const sg = c.createRadialGradient(px, py, 4, px, py, pr);
        sg.addColorStop(0, i % 3 === 0 ? 'rgba(132,204,22,0.08)' : 'rgba(74,222,128,0.10)');
        sg.addColorStop(1, 'rgba(74,222,128,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
      // Subtle forest floor roots
      c.strokeStyle = 'rgba(120,53,15,0.22)'; c.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        let x = rng() * W, y = rng() * H;
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + (rng() - 0.5) * 50, y + (rng() - 0.5) * 40, x + (rng() - 0.5) * 80, y + (rng() - 0.5) * 60);
        c.stroke();
      }
    } else if (themeKey === 'world3') { // Deserto
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#1f1607'); g.addColorStop(0.5, '#2d200b'); g.addColorStop(1, '#161005');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(250,204,21,0.09)'; c.lineWidth = 2.2;
      for (let y = 18; y < H; y += 34) {
        c.beginPath();
        for (let x = 0; x <= W; x += 36) {
          const wy = y + Math.sin(x * 0.016 + y) * 8;
          if (x === 0) c.moveTo(x, wy); else c.lineTo(x, wy);
        }
        c.stroke();
      }
    } else if (mode === 'campaign' && world >= 5 && CampaignScenery.paintGround(c, world, phase, W, H)) {
      // The frontier maps share their palette with the menu preview.
    } else if (themeKey === 'world4' || themeKey === 'raid_universo') { // Cosmos / Raid Universo
      const g = c.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.65);
      g.addColorStop(0, '#1d123d'); g.addColorStop(0.6, '#0f0924'); g.addColorStop(1, '#060412');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
        const px = rng() * W, py = rng() * H, pr = 40 + rng() * 95;
        const sg = c.createRadialGradient(px, py, 2, px, py, pr);
        sg.addColorStop(0, i % 2 ? 'rgba(192,38,211,0.13)' : 'rgba(56,189,248,0.11)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
      for (let i = 0; i < 95; i++) {
        circle(c, rng() * W, rng() * H, 0.7 + rng() * 1.2, 'rgba(255,255,255,' + (0.22 + rng() * 0.55) + ')');
      }
      // Subtle constellation lines
      c.strokeStyle = 'rgba(167,139,250,0.09)'; c.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const x1 = rng() * W, y1 = rng() * H;
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + (rng() - 0.5) * 90, y1 + (rng() - 0.5) * 90); c.stroke();
      }
    } else if (themeKey === 'coinRush') {
      const ground = c.createLinearGradient(0, 0, W, H);
      ground.addColorStop(0, '#332341');
      ground.addColorStop(.55, '#443147');
      ground.addColorStop(1, '#241c30');
      c.fillStyle = ground;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) {
        const x = rng() * W;
        const y = rng() * H;
        if (blocked.has(Math.floor(x / TILE) + ',' + Math.floor(y / TILE))) continue;
        c.save();
        c.translate(x, y);
        c.rotate((rng() - .5) * .8);
        c.beginPath();
        c.ellipse(0, 0, 2 + rng() * 7, 2 + rng() * 2, 0, 0, Math.PI * 2);
        c.fillStyle = i % 4 === 0 ? '#ffd88364' : '#b584452d';
        c.fill();
        c.restore();
      }
    } else if (themeKey === 'extraction') { // Grécia: mármore, mar Egeu e ouro
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#061923'); g.addColorStop(0.55, '#0a2a38'); g.addColorStop(1, '#07161f');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const seaGlow = c.createRadialGradient(W * 0.5, H * 1.05, 30, W * 0.5, H * 1.05, W * 0.7);
      seaGlow.addColorStop(0, 'rgba(56,189,248,0.18)');
      seaGlow.addColorStop(1, 'rgba(56,189,248,0)');
      c.fillStyle = seaGlow; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 22; i++) {
        const px = rng() * W, py = rng() * H, pr = 30 + rng() * 90;
        const mg = c.createRadialGradient(px, py, 2, px, py, pr);
        mg.addColorStop(0, i % 3 === 0 ? 'rgba(255,207,122,0.10)' : 'rgba(226,232,240,0.07)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = mg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
      // Faixa de meandro grego no topo
      c.strokeStyle = 'rgba(255,207,122,0.16)'; c.lineWidth = 2;
      for (let x = 0; x < W; x += 34) {
        c.beginPath();
        c.moveTo(x, 0); c.lineTo(x, 15); c.lineTo(x + 20, 15); c.lineTo(x + 20, 6);
        c.lineTo(x + 9, 6); c.lineTo(x + 9, 22);
        c.stroke();
      }
      // Veios de mármore
      c.strokeStyle = 'rgba(226,232,240,0.07)'; c.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        let x = rng() * W, y = rng() * H;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) { x += (rng() - 0.5) * 80; y += (rng() - 0.5) * 45; c.lineTo(x, y); }
        c.stroke();
      }
    } else if (themeKey === 'raid_terra') {
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0d1a14'); g.addColorStop(0.5, '#162b20'); g.addColorStop(1, '#0a140f');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(74,222,128,0.14)'; c.lineWidth = 1.6;
      for (let i = 0; i < 24; i++) {
        let x = rng() * W, y = rng() * H;
        c.beginPath(); c.moveTo(x, y);
        for (let k = 0; k < 3; k++) { x += (rng() - 0.5) * 55; y += (rng() - 0.5) * 45; c.lineTo(x, y); }
        c.stroke();
      }
    } else { // Endless citadel
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#091526'); g.addColorStop(0.5, '#10223d'); g.addColorStop(1, '#08111f');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 16; i++) {
        const px = rng() * W, py = rng() * H, pr = 35 + rng() * 65;
        const sg = c.createRadialGradient(px, py, 2, px, py, pr);
        sg.addColorStop(0, 'rgba(56,189,248,0.09)');
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(px, py, pr, 0, Math.PI * 2); c.fill();
      }
    }

    // 2. Subtle Tile Grid & Environmental Tile Props on Non-Path Tiles
    for (let col = 0; col < COLS; col++) {
      for (let row = 0; row < ROWS; row++) {
        const x = col * TILE;
        const y = row * TILE;
        const cx = x + TILE / 2;
        const cy = y + TILE / 2;
        if ((col + row) % 2 === 0) {
          c.fillStyle = 'rgba(255,255,255,0.018)';
          c.fillRect(x, y, TILE, TILE);
        }
        if (blocked.has(col + ',' + row)) continue;
        // Subtle characteristic ground props on buildable tiles (keeps towers clearly visible)
        const roll = rng();
        if (roll < 0.17) {
          c.save();
          c.translate(cx + (rng() - 0.5) * 12, cy + (rng() - 0.5) * 12);
          if (themeKey === 'world0') {
            starPath(c, 0, 0, 6, 5.5, 1.8, rng() * 3);
            c.fillStyle = 'rgba(186,230,253,0.18)'; c.fill();
          } else if (themeKey === 'world1') {
            poly(c, [[-5, 3], [-2, -4], [4, -3], [5, 4]], 'rgba(41,37,36,0.55)', 'rgba(249,115,22,0.25)', 1);
          } else if (themeKey === 'world2') {
            circle(c, -2.5, 0, 3.6, 'rgba(34,197,94,0.18)');
            circle(c, 2.5, 1.5, 3, 'rgba(74,222,128,0.18)');
            circle(c, 0, -2.5, 2.5, 'rgba(134,239,172,0.16)');
          } else if (themeKey === 'world3') {
            poly(c, [[-6, 4], [0, -5], [6, 4]], 'rgba(217,119,6,0.16)', 'rgba(250,204,21,0.16)', 1);
          } else if (themeKey === 'world4' || themeKey === 'raid_universo') {
            starPath(c, 0, 0, 4, 4.5, 1.3, rng());
            c.fillStyle = 'rgba(192,132,252,0.22)'; c.fill();
          } else if (themeKey === 'extraction') {
            // Coluna grega ou ramo de oliveira em miniatura
            if (rng() < 0.5) {
              rr(c, -4, -6, 8, 12, 2);
              c.fillStyle = 'rgba(226,232,240,0.16)'; c.fill();
              c.strokeStyle = 'rgba(255,207,122,0.22)'; c.lineWidth = 1; c.stroke();
              c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, -6); c.moveTo(-5, 6); c.lineTo(5, 6); c.stroke();
            } else {
              circle(c, -2, 0, 3.2, 'rgba(74,222,128,0.16)', 'rgba(134,239,172,0.22)', 1);
              circle(c, 2.5, -2, 2.6, 'rgba(74,222,128,0.14)', 'rgba(134,239,172,0.2)', 1);
              circle(c, 1.5, 3, 2.2, 'rgba(255,207,122,0.14)', 'rgba(255,207,122,0.22)', 1);
            }
          } else if (themeKey === 'raid_terra') {
            poly(c, [[-4, 4], [0, -5], [4, 4]], 'rgba(74,222,128,0.18)', 'rgba(255,209,102,0.18)', 1);
          } else {
            rr(c, -4, -4, 8, 8, 2);
            c.strokeStyle = 'rgba(56,189,248,0.18)'; c.lineWidth = 1; c.stroke();
          }
          c.restore();
        }
      }
    }

    // Subtle grid lines
    c.strokeStyle = 'rgba(255,255,255,0.045)';
    c.lineWidth = 1;
    for (let col = 0; col <= COLS; col++) {
      c.beginPath(); c.moveTo(col * TILE, 0); c.lineTo(col * TILE, H); c.stroke();
    }
    for (let row = 0; row <= ROWS; row++) {
      c.beginPath(); c.moveTo(0, row * TILE); c.lineTo(W, row * TILE); c.stroke();
    }

    // 3. Textured World-Themed Road
    const roadStyles = {
      world0: { outer: '#1e3a5f', inner: '#38618c', rim: '#bae6fd', dash: 'rgba(224,242,254,0.38)' },
      world1: { outer: '#431407', inner: '#292524', rim: '#f97316', dash: 'rgba(251,146,60,0.4)' },
      world2: { outer: '#14331d', inner: '#3f2e21', rim: '#4ade80', dash: 'rgba(134,239,172,0.32)' },
      world3: { outer: '#45310f', inner: '#785a28', rim: '#facc15', dash: 'rgba(254,240,138,0.32)' },
      world4: { outer: '#2e1065', inner: '#1e1b4b', rim: '#c084fc', dash: 'rgba(240,171,252,0.42)' },
      world5: { outer: '#163d47', inner: '#33616e', rim: '#71dace', dash: 'rgba(178,250,229,0.45)' },
      world6: { outer: '#483728', inner: '#77614e', rim: '#dca26a', dash: 'rgba(255,214,164,0.46)' },
      world7: { outer: '#424b70', inner: '#67789c', rim: '#efdaa3', dash: 'rgba(255,249,225,0.55)' },
      world8: { outer: '#432746', inner: '#664360', rim: '#dd8cae', dash: 'rgba(255,211,213,0.5)' },
      coinRush: { outer: '#69403d', inner: '#7c5249', rim: '#f8c66f', dash: 'rgba(255,222,156,0.58)' },
      endless:{ outer: '#1e293b', inner: '#0f172a', rim: '#38bdf8', dash: 'rgba(125,211,252,0.38)' },
      extraction: { outer: '#475569', inner: '#cbd5e1', rim: '#fbbf24', dash: 'rgba(29,78,216,0.55)' },
      raid_terra: { outer: '#1a2e1a', inner: '#2f3e2f', rim: '#4ade80', dash: 'rgba(255,209,102,0.4)' },
      raid_universo: { outer: '#2e1065', inner: '#190e36', rim: '#a78bfa', dash: 'rgba(224,242,254,0.42)' }
    };
    const rs = roadStyles[themeKey] || roadStyles.world0;

    c.lineJoin = 'round';
    c.lineCap = 'round';
    const tracePath = () => {
      c.beginPath();
      c.moveTo(PATH[0].x, PATH[0].y);
      for (let i = 1; i < PATH.length; i++) c.lineTo(PATH[i].x, PATH[i].y);
    };

    // Road shadow & curb glow
    tracePath();
    c.strokeStyle = 'rgba(0,0,0,0.48)';
    c.lineWidth = TILE * 1.04;
    c.stroke();

    tracePath();
    c.strokeStyle = rs.outer;
    c.lineWidth = TILE * 0.92;
    c.stroke();

    tracePath();
    c.strokeStyle = rs.inner;
    c.lineWidth = TILE * 0.74;
    c.stroke();

    // Subtle stone/brick/ice slab markers along road segments
    c.save();
    for (let i = 0; i < PATH.length - 1; i++) {
      const p0 = PATH[i], p1 = PATH[i + 1];
      const dx = p1.x - p0.x, dy = p1.y - p0.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.floor(dist / 22);
      const ang = Math.atan2(dy, dx);
      for (let s = 1; s < steps; s++) {
        const u = s / steps;
        const sx = p0.x + dx * u;
        const sy = p0.y + dy * u;
        c.save();
        c.translate(sx, sy);
        c.rotate(ang);
        c.strokeStyle = 'rgba(0,0,0,0.22)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, -TILE * 0.34);
        c.lineTo(0, TILE * 0.34);
        c.stroke();
        c.restore();
      }
    }
    c.restore();

    // Glowing rail border & center guide dashes
    tracePath();
    c.strokeStyle = rgba(rs.rim, 0.35);
    c.lineWidth = TILE * 0.78;
    c.stroke();

    tracePath();
    c.strokeStyle = rs.inner;
    c.lineWidth = TILE * 0.66;
    c.stroke();

    c.setLineDash([10, 14]);
    tracePath();
    c.strokeStyle = rs.dash;
    c.lineWidth = 2;
    c.stroke();
    c.setLineDash([]);

    // Entry & Exit Portal Markers
    const startP = PATH[0], endP = PATH[PATH.length - 1];
    const clampIn = (p) => ({
      x: Math.max(12, Math.min(W - 12, p.x)),
      y: Math.max(12, Math.min(H - 12, p.y))
    });
    const sp = clampIn(startP);
    const ep = clampIn(endP);
    circle(c, sp.x, sp.y, 12, rgba(rs.rim, 0.25), rs.rim, 2);
    circle(c, ep.x, ep.y, 12, 'rgba(239,68,68,0.25)', '#ef4444', 2);

    return cv;
  }

  function drawMapBackground(ctx, gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH, time, visuals = true) {
    const mode = gameObj.mode || 'campaign';
    const key = [mode, gameObj.world || 0, gameObj.phase || 0, gameObj.raidWorld || 'terra', W, H].join(':');
    if (isCampaignBoard(mode, COLS, ROWS)) {
      if (!campaignMapCache.has(key)) {
        if (PortMobile.enabled && campaignMapCache.size >= 6) campaignMapCache.delete(campaignMapCache.keys().next().value);
        campaignMapCache.set(key, buildMapCanvas(gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH));
      }
      const cached = campaignMapCache.get(key);
      ctx.drawImage(cached, 0, 0);
      CampaignScenery.paintDetail(ctx, campaignDetails.get(cached), visuals ? gameObj.sceneryDetail : null);
      return;
    }
    if (mapCache.key !== key || !mapCache.canvas) {
      mapCache.key = key;
      mapCache.canvas = buildMapCanvas(gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH);
    }
    ctx.drawImage(mapCache.canvas, 0, 0);
    if (!visuals) return;

    // Lightweight animated ambient atmosphere per world
    const tk = getThemeKey(gameObj);
    ctx.save();
    if (tk === 'world0') { // drifting snow
      ctx.fillStyle = 'rgba(224,242,254,0.45)';
      for (let i = 0; i < 22; i++) {
        const x = ((i * 79 + time * (16 + (i % 4) * 6)) % W);
        const y = ((i * 53 + time * (22 + (i % 3) * 8)) % H);
        ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 2) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tk === 'world1') { // rising embers
      ctx.fillStyle = 'rgba(251,146,60,0.5)';
      for (let i = 0; i < 18; i++) {
        const x = ((i * 83 + Math.sin(time * 2 + i) * 14) % W + W) % W;
        const y = H - ((i * 61 + time * (26 + (i % 3) * 10)) % H);
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tk === 'world2') { // forest fireflies
      for (let i = 0; i < 14; i++) {
        const x = (i * 97 + Math.sin(time + i) * 18) % W;
        const y = (i * 67 + Math.cos(time * 0.9 + i) * 14) % H;
        const a = 0.25 + 0.35 * Math.sin(time * 3 + i * 2);
        circle(ctx, x, y, 1.8, 'rgba(190,242,100,' + a + ')');
      }
    } else if (tk === 'world3') { // desert sand wisps
      ctx.strokeStyle = 'rgba(253,224,71,0.14)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 8; i++) {
        const x = ((i * 140 + time * 55) % (W + 60)) - 30;
        const y = 40 + i * 70;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 28, y - 3); ctx.stroke();
      }
    } else if (tk === 'world4' || tk === 'raid_universo') { // twinkling stars
      for (let i = 0; i < 16; i++) {
        const a = 0.2 + 0.5 * Math.abs(Math.sin(time * 2 + i));
        circle(ctx, (i * 113 + 30) % W, (i * 71 + 25) % H, 1.4, 'rgba(240,171,252,' + a + ')');
      }
    } else if (tk === 'extraction') { // poeira dourada e brilho do Egeu
      for (let i = 0; i < 18; i++) {
        const x = ((i * 89 + Math.sin(time * 0.8 + i) * 22) % W + W) % W;
        const y = ((i * 61 + time * (8 + (i % 4) * 3)) % H + H) % H;
        const a = 0.18 + 0.3 * Math.abs(Math.sin(time * 1.6 + i));
        circle(ctx, x, y, 1.5, 'rgba(255,207,122,' + a + ')');
      }
      ctx.strokeStyle = 'rgba(125,211,252,0.10)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) {
        const x = ((i * 150 + time * 26) % (W + 80)) - 40;
        const y = H - 18 - (i % 3) * 16;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y - 4, x + 52, y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Paint each model once. The battle only moves and lights its cached image.
  const enemySprites = new WeakMap();

  function enemyPainter(ctx, model) {
    const [, , light, shade, trim] = model;
    const ink = '#1d2438';
    const pale = '#fff2d8';
    const coat = ctx.createLinearGradient(-15, -24, 13, 28);
    coat.addColorStop(0, light);
    coat.addColorStop(1, shade);

    const shape = (points, fill = coat, line = ink, width = 1.9) => poly(ctx, points, fill, line, width);
    const oval = (x, y, rx, ry, fill = coat, rotation = 0) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = ink;
      ctx.stroke();
    };
    const line = (points, color = trim, width = 1.8) => {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const curve = (points, fill) => {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const control of points.slice(1)) ctx.quadraticCurveTo(...control);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;
      ctx.stroke();
    };
    const dot = (x, y, radius, color = trim) => circle(ctx, x, y, radius, color);
    const eye = (x, y, radius = 3) => {
      dot(x, y, radius + 1.4, ink);
      dot(x, y, radius, pale);
      dot(x + radius * 0.25, y, radius * 0.53, ink);
      dot(x + radius * 0.15, y - radius * 0.35, radius * 0.26, '#ffffff');
    };
    const pair = (y, dx = 5, size = 2.6) => {
      eye(-dx, y, size);
      eye(dx, y, size);
    };
    const feet = (y = 17) => {
      oval(-7, y, 5, 3, shade);
      oval(7, y, 5, 3, shade);
    };
    const jewel = (x, y, r = 4) => {
      shape([[x,y-r],[x+r*0.68,y],[x,y+r],[x-r*0.68,y]], trim, ink, 1.25);
      line([[x,y-r+1],[x-r*0.52,y],[x,y+0.7]], pale, 0.9);
    };

    return { shape, oval, line, curve, dot, eye, pair, feet, jewel, ink, pale, light, shade, trim, coat };
  }

  const creatureArt = {
    snowman(p) {
      const { shape, oval, line, dot, pair, trim, shade, pale, ink } = p;
      line([[-8,4],[-18,-1],[-22,-8]], ink, 4);
      line([[8,5],[18,-2],[21,-10]], ink, 4);
      line([[18,-2],[23,-3]], trim, 2);
      line([[-18,-1],[-23,-2]], trim, 2);
      oval(0, 9, 13, 11);
      oval(-1, -7, 10.5, 10.5);
      shape([[-10,-1],[-3,1],[9,-3],[10,2],[6,4],[10,12],[5,14],[1,5],[-7,4]], trim);
      shape([[-14,-14],[11,-15],[10,-11],[-12,-11]], shade);
      shape([[-8,-14],[-6,-23],[5,-24],[8,-15]], shade);
      line([[-6,-16],[6,-17]], trim, 2.3);
      pair(-9, 3.8, 1.65);
      shape([[-1,-7],[9,-6],[0,-3]], '#f39166', ink, 1.3);
      dot(-1, 9, 1.5, ink); dot(-1, 15, 1.5, ink);
      line([[-8,11],[-7,14],[-4,16]], pale, 1.65);
    },
    wolf(p) {
      const { shape, oval, curve, line, dot, pair, feet, light, shade, trim, pale } = p;
      curve([[9,13],[28,11,23,-7],[13,-3,10,6],[7,9,9,13]], light);
      feet(17);
      oval(-1, 8, 12, 10);
      shape([[-12,-6],[-15,-22],[-3,-14],[3,-14],[15,-22],[13,-5],[9,5],[0,11],[-9,5]]);
      shape([[-11,-8],[-12,-17],[-5,-11]], trim, null);
      shape([[11,-8],[12,-17],[5,-11]], trim, null);
      shape([[-10,-1],[-4,0],[0,-4],[4,0],[10,-1],[5,6],[0,9],[-5,6]], pale, shade, 1);
      pair(-5, 5, 2.35);
      dot(0, 2, 2, shade);
      line([[0,4],[-2,6],[0,7],[2,6]], shade, 1.25);
    },
    fox(p) {
      const { shape, oval, curve, line, eye, feet, light, shade, trim, pale, ink, coat } = p;
      feet(16);
      oval(-4, 7, 10, 10);
      curve([[-2,13],[13,24,22,9],[27,1,18,-3],[19,2,12,3],[8,11,-2,13]], light);
      shape([[10,10],[17,6],[19,1],[18,-3],[23,-1],[24,4],[21,10],[17,13]], pale, null);
      shape([[-15,-7],[-16,-20],[-7,-14],[-3,-16],[-2,-22],[5,-13],[10,-8],[15,-2],[11,3],[3,6],[-9,1]], coat);
      shape([[-12,-9],[-14,-17],[-8,-12]], trim, null);
      shape([[-7,-1],[1,-3],[8,-2],[15,-2],[11,3],[3,6],[-6,3]], pale, shade, 0.9);
      eye(3, -6, 2.65);
      line([[8,-1],[12,0],[14,-1]], ink, 1.5);
    },
    owl(p) {
      const { shape, oval, line, pair, feet, trim, light, shade, pale } = p;
      feet(16);
      oval(0, 3, 10, 15);
      for (const side of [-1, 1]) {
        shape([[side*4,-3],[side*16,-10],[side*22,-8],[side*18,3],[side*16,8],[side*13,6],[side*10,14],[side*5,12]]);
        line([[side*20,-6],[side*13,0],[side*8,8]], light, 1.75);
        line([[side*17,0],[side*13,6]], shade, 1.4);
      }
      shape([[-11,-7],[-12,-19],[-4,-14],[4,-14],[12,-19],[11,-7],[6,2],[-6,2]]);
      oval(-5, -8, 4.5, 4.4, pale); oval(5, -8, 4.5, 4.4, pale);
      pair(-8, 5, 1.8);
      shape([[-2,-5],[2,-5],[0,0]], trim);
      line([[-5,6],[0,8],[5,6]], trim, 2);
      line([[-3,11],[0,12],[3,11]], light, 1.5);
    },
    golem(p) {
      const { shape, line, jewel, pair, light, shade, trim } = p;
      shape([[-12,8],[-3,8],[-3,20],[-15,20],[-16,16]], shade);
      shape([[3,8],[12,8],[16,16],[15,20],[3,20]], shade);
      shape([[-16,-9],[-11,-18],[8,-19],[16,-12],[18,6],[11,14],[-9,13],[-17,6]]);
      shape([[-17,-7],[-22,-6],[-24,2],[-22,12],[-15,13],[-11,3]], shade);
      shape([[17,-7],[22,-6],[24,2],[22,12],[15,13],[11,3]]);
      shape([[-10,-13],[-6,-22],[7,-21],[12,-13],[9,-5],[-7,-4]], light);
      shape([[-8,-10],[9,-11],[6,-5],[-5,-5]], shade, null);
      pair(-9, 4, 1.5);
      jewel(0, 3, 5);
      line([[-21,7],[-17,4],[-19,-1]], trim, 1.85);
      line([[21,8],[18,4],[21,1]], trim, 1.85);
      line([[-10,8],[-4,12],[2,10],[6,12],[11,8]], light, 1.5);
    },
    mage(p) {
      const { shape, oval, line, jewel, pair, trim, light, shade, pale, ink } = p;
      line([[15,18],[19,-16]], ink, 4.6);
      line([[15,18],[19,-16]], trim, 2.2);
      jewel(19, -18, 7);
      shape([[-7,-9],[7,-8],[12,5],[16,18],[5,20],[-6,19],[-16,15],[-12,3]]);
      shape([[-7,-8],[-2,2],[-4,15],[-11,16],[-8,3]], light, null);
      line([[-13,14],[-3,17],[9,17]], trim, 1.8);
      oval(0, -8, 8, 8, shade);
      oval(0, -7, 4.6, 5.2, pale);
      pair(-7, 2.2, 1.2);
      shape([[-12,-10],[-7,-13],[-3,-23],[5,-21],[7,-14],[13,-11],[8,-8],[-7,-8]]);
      line([[-7,-12],[0,-11],[9,-12]], trim, 1.75);
      jewel(0, 4, 3.8);
    },
    horned(p) {
      const { shape, oval, curve, line, pair, feet, light, shade, trim, pale } = p;
      feet(18);
      oval(0, 6, 14, 12);
      curve([[-6,-11],[-22,-10,-19,-23],[-26,-8,-15,-4],[-7,-4,-6,-11]], pale);
      curve([[6,-11],[22,-10,19,-23],[26,-8,15,-4],[7,-4,6,-11]], pale);
      shape([[-10,-10],[-4,-15],[4,-15],[10,-10],[12,0],[6,9],[-6,9],[-12,0]]);
      oval(0, 3, 7, 5, light);
      pair(-5, 4.7, 2.2);
      oval(0, 3.4, 3, 1.8, shade);
      line([[-7,10],[-4,13],[0,11],[4,13],[7,10]], trim, 1.8);
    },
    lizard(p) {
      const { shape, oval, curve, line, pair, feet, light, shade, trim } = p;
      curve([[4,12],[23,16,21,-4],[19,5,7,3],[-1,5,4,12]], shade);
      feet(15);
      oval(0, 5, 11, 12);
      for (const x of [-9,-3,3,9]) shape([[x-3,5],[x,-1],[x+3,5]], trim, shade, 1);
      shape([[-10,-10],[-6,-16],[6,-16],[10,-10],[9,-2],[5,1],[-5,1],[-10,-2]]);
      shape([[-7,-5],[7,-5],[9,-1],[5,3],[-5,3],[-9,-1]], light);
      pair(-9, 5, 2.75);
      line([[-5,0],[3,0],[6,-1]], shade, 1.35);
    },
    penguin(p) {
      const { shape, oval, line, pair, feet, light, trim, pale } = p;
      feet(16);
      shape([[-8,-5],[-17,4],[-16,10],[-9,8]]);
      shape([[8,-5],[17,4],[16,10],[9,8]]);
      oval(0, 3, 11, 15);
      oval(0, 5, 7, 10, pale);
      oval(0, -9, 10, 9);
      pair(-9, 3.9, 1.75);
      shape([[-4,-6],[4,-6],[0,-1]], '#ffbd73');
      shape([[-10,-1],[-2,1],[9,-2],[9,2],[7,3],[9,10],[5,11],[2,4],[-8,3]], trim);
      line([[-8,2],[-1,3],[6,2]], light, 1.2);
    },
    knight(p) {
      const { shape, line, jewel, feet, light, shade, trim, ink } = p;
      feet(18);
      shape([[-10,-8],[10,-8],[14,5],[8,16],[-8,16],[-14,5]]);
      line([[15,15],[19,-18]], ink, 4.1);
      line([[15,15],[19,-18]], light, 2.15);
      shape([[19,-24],[22,-16],[17,-15]], trim);
      shape([[-17,-3],[-12,-7],[-7,-1],[-8,10],[-13,14],[-18,9]], shade);
      jewel(-12, 3, 4);
      shape([[-10,-9],[-8,-17],[0,-20],[8,-17],[10,-9],[6,-2],[-6,-2]]);
      shape([[-8,-12],[8,-12],[6,-7],[-6,-7]], ink, null);
      line([[-6,-10],[-1,-9],[6,-10]], trim, 1.5);
      line([[-5,-17],[0,-19],[5,-17]], light, 1.5);
      line([[-5,4],[0,8],[6,4]], trim, 1.6);
    },
    serpent(p) {
      const { shape, curve, line, pair, dot, shade, light, trim } = p;
      curve([[-18,11],[-15,2,-6,6],[-14,8,-10,12],[3,13,8,7],[11,2,5,-1],[1,-7,8,-7],[19,-2,17,8],[14,20,0,20],[-17,21,-18,11]], shade);
      line([[-11,16],[-1,16],[9,14],[13,10]], trim, 2.2);
      shape([[-12,-10],[-10,-16],[-5,-19],[5,-19],[10,-16],[12,-10],[7,-5],[4,4],[-4,4],[-7,-5]]);
      shape([[-5,-6],[5,-6],[6,-2],[3,3],[-3,3],[-6,-2]], light);
      pair(-10, 5, 2.35);
      dot(-2, -4, 1, shade); dot(2, -4, 1, shade);
      line([[0,2],[0,7],[-2,9]], '#ef8e83', 1.4);
      line([[0,7],[2,9]], '#ef8e83', 1.4);
    },
    goblin(p) {
      const { shape, oval, line, pair, feet, light, shade, trim, pale } = p;
      feet(17);
      shape([[-8,-1],[8,-1],[13,10],[7,16],[-7,16],[-12,9]], shade);
      oval(-11, 8, 3.5, 5, light);
      oval(11, 8, 3.5, 5, light);
      shape([[-8,-10],[-19,-16],[-16,-6],[-8,-2]]);
      shape([[8,-10],[19,-16],[16,-6],[8,-2]]);
      line([[-17,-13],[-11,-6]], trim, 2);
      line([[17,-13],[11,-6]], trim, 2);
      shape([[-11,-9],[-8,-15],[-2,-17],[7,-15],[12,-9],[11,-1],[5,6],[-5,5],[-11,-1]]);
      shape([[-6,-13],[-2,-19],[4,-16],[7,-12]], shade);
      pair(-7, 5, 2.35);
      oval(0, -3, 3, 2, light);
      line([[-5,1],[0,3],[5,1]], shade, 1.5);
      shape([[-5,1],[-3,-2],[-3,2]], pale, null);
      shape([[5,1],[3,-2],[3,2]], pale, null);
      line([[-6,10],[6,10]], trim, 2.1);
    },
    stump(p) {
      const { shape, oval, line, pair, light, shade, trim, ink } = p;
      shape([[-10,8],[-14,14],[-19,18],[-7,17],[-4,11],[1,12],[9,20],[15,19],[11,10]], shade);
      line([[-10,3],[-18,-3],[-21,-11]], ink, 5);
      line([[10,3],[17,-4],[21,-7]], ink, 5);
      line([[-10,3],[-18,-3],[-21,-11]], light, 2.2);
      line([[10,3],[17,-4],[21,-7]], light, 2.2);
      shape([[-13,-13],[-9,-17],[9,-17],[13,-12],[10,-2],[13,11],[5,15],[-6,15],[-13,10]]);
      oval(0, -14, 11, 5, light);
      oval(0, -14, 6, 2.5, shade);
      shape([[-12,-14],[-8,-23],[-2,-16],[5,-21],[11,-15],[7,-11],[1,-13],[-8,-10]], trim);
      pair(-3, 4.7, 2.7);
      line([[-7,1],[-9,6],[-7,10]], shade, 2);
      line([[7,1],[9,6],[7,10]], shade, 2);
      line([[-4,6],[0,7],[4,6]], ink, 2);
    },
    fungus(p) {
      const { shape, curve, oval, line, pair, feet, dot, trim, pale, shade } = p;
      feet(15);
      oval(0, 5, 9, 12, pale);
      shape([[-7,4],[-12,6],[-13,10],[-7,10]], trim);
      shape([[7,4],[12,6],[13,10],[7,10]], trim);
      curve([[-18,-3],[-17,-17,-5,-21],[9,-25,16,-11],[20,-5,18,-1],[1,5,-18,-3]], shade);
      curve([[-18,-6],[-17,-19,-4,-22],[9,-24,17,-11],[8,-4,-5,-4],[-12,-4,-18,-6]], p.coat);
      dot(-9, -13, 2.7, pale); dot(1, -16, 3.5, pale); dot(10, -13, 2.6, trim);
      pair(4, 3.7, 1.9);
      line([[-2,9],[0,10],[3,9]], shade, 1.6);
    },
    wasp(p) {
      const { shape, oval, line, pair, light, shade, trim, pale } = p;
      oval(-12, -5, 5.5, 11, trim, -0.6); oval(12, -5, 5.5, 11, trim, 0.6);
      line([[-17,-12],[-12,-5],[-9,0]], pale, 1.35);
      line([[17,-12],[12,-5],[9,0]], pale, 1.35);
      shape([[-5,12],[5,12],[0,22]], shade);
      oval(0, 5, 9, 12);
      line([[-7,3],[0,5],[7,3]], shade, 4);
      line([[-6,9],[0,11],[6,9]], shade, 3.2);
      oval(0, -7, 8, 7, light);
      line([[-4,-12],[-7,-19],[-10,-19]], shade, 2.2);
      line([[4,-12],[7,-19],[10,-19]], shade, 2.2);
      pair(-7, 3.4, 2.25);
    },
    beetle(p) {
      const { shape, oval, line, pair, jewel, ink, light, shade, trim } = p;
      for (const side of [-1, 1]) {
        for (const y of [-5, 2, 9]) {
          const leg = [[side*7,y],[side*14,y+1],[side*18,y+5]];
          line(leg, ink, 3.9); line(leg, shade, 2.1);
        }
        shape([[side*3,-7],[side*11,-14],[side*9,-22],[side*5,-18],[side*5,-13]], light);
      }
      oval(0, 3, 11.5, 14);
      oval(0, -8, 7, 6, shade);
      line([[0,-2],[0,15]], trim, 1.9);
      line([[-6,0],[-8,5],[-6,10]], light, 2);
      line([[6,0],[8,5],[6,10]], light, 1.4);
      pair(-9, 3.2, 1.55);
      jewel(0, 4, 3.6);
    },
    fairy(p) {
      const { shape, oval, line, pair, jewel, trim, pale, light, shade } = p;
      for (const side of [-1, 1]) {
        oval(side*12, -4, 6, 12, trim, side*0.7);
        oval(side*10, 6, 5, 7, light, side*-0.6);
        line([[side*5,1],[side*14,-10],[side*19,-12]], pale, 1.25);
        line([[side*7,3],[side*14,0],[side*18,-2]], pale, 1.1);
      }
      shape([[-4,-3],[4,-3],[5,6],[9,12],[4,16],[0,13],[-4,16],[-9,12],[-5,6]], shade);
      oval(0, -7, 6.5, 7.6, light);
      shape([[-7,-7],[-6,-14],[0,-17],[7,-13],[7,-7],[1,-11],[-2,-8]], shade);
      pair(-7, 2.5, 1.65);
      jewel(0, 4, 4);
    },
    mummy(p) {
      const { shape, oval, line, pair, feet, light, shade, trim } = p;
      feet(18);
      shape([[-7,-5],[8,-7],[12,11],[7,16],[-8,15],[-12,8]]);
      oval(-12, 6, 4, 8, light, -0.28); oval(12, 4, 4, 8, light, 0.35);
      oval(0, -8, 9, 11);
      shape([[-8,-11],[8,-14],[8,-7],[-8,-6]], shade, null);
      pair(-10, 4, 2.0);
      line([[-7,-15],[-1,-16],[6,-17]], light, 2);
      line([[-8,-5],[2,-7],[7,-7]], light, 2.35);
      line([[-7,0],[2,-2],[7,-3]], shade, 2);
      line([[-8,6],[1,2],[8,3]], light, 2.25);
      line([[-7,12],[1,8],[7,9],[12,8]], shade, 2);
      line([[-4,14],[2,12],[7,13]], trim, 1.4);
    },
    scorpion(p) {
      const { shape, oval, line, pair, shade, light, trim, ink } = p;
      for (const side of [-1, 1]) {
        for (const y of [-2, 4, 9]) line([[0,y],[side*11,y],[side*16,y+6]], ink, 2.8);
        shape([[side*8,-5],[side*14,-9],[side*17,-15],[side*22,-12],[side*18,-9],[side*22,-8],[side*19,-4],[side*13,-2]]);
        line([[side*11,-5],[side*16,-9],[side*18,-12]], light, 1.65);
      }
      line([[0,10],[0,18],[7,20],[13,16],[13,9]], ink, 6.5);
      line([[0,10],[0,18],[7,20],[13,16],[13,9]], trim, 3.4);
      shape([[10,8],[15,6],[17,10],[12,13]], shade);
      oval(0, 3, 9, 11);
      line([[-6,4],[0,7],[6,4]], trim, 1.7);
      line([[-5,9],[0,11],[5,9]], shade, 1.6);
      pair(-4, 3.6, 2.1);
    },
    djinn(p) {
      const { shape, oval, curve, line, pair, jewel, shade, light, trim } = p;
      curve([[-11,-8],[-17,-23,-2,-23],[13,-25,14,-9],[20,-4,13,5],[17,16,23,15],[13,23,5,16],[3,13,-5,13],[-20,14,-14,0],[-14,-4,-11,-8]], p.coat);
      line([[-11,2],[-9,10],[-1,12]], light, 2.1);
      line([[6,12],[13,16],[18,17]], trim, 1.85);
      oval(0, -7, 9, 8, shade);
      shape([[-9,-12],[-5,-18],[0,-20],[6,-18],[10,-13],[4,-12],[-4,-12]], trim);
      pair(-7, 4.4, 2.4);
      jewel(0, 2, 4.5);
    },
    probe(p) {
      const { shape, oval, line, dot, jewel, trim, light, shade, ink } = p;
      for (const side of [-1, 1]) {
        shape([[side*7,-7],[side*17,-15],[side*22,-9],[side*19,4],[side*14,10],[side*6,7]], shade);
        line([[side*20,-8],[side*17,2],[side*12,6]], trim, 2.6);
        dot(side*14, -6, 1.45, light);
      }
      shape([[-6,5],[6,5],[9,12],[5,16],[-5,16],[-9,12]], shade);
      oval(0, -2, 12, 13);
      oval(0, -3, 8, 6, ink);
      jewel(0, -3, 4.8);
      line([[-7,-11],[-2,-14],[4,-14],[8,-10]], light, 1.6);
      line([[-4,15],[0,20],[4,15]], trim, 2);
    },
    jelly(p) {
      const { shape, curve, line, eye, oval, shade, trim, light, ink } = p;
      for (const x of [-11,-4,4,11]) {
        line([[x,4],[x*1.26,10],[x*0.82,16],[x*1.14,20]], ink, 4.6);
        line([[x,4],[x*1.26,10],[x*0.82,16],[x*1.14,20]], trim, 2.15);
      }
      curve([[-17,1],[-16,-14,0,-18],[15,-18,17,0],[9,8,0,5],[-10,8,-17,1]], p.coat);
      shape([[-14,0],[-8,3],[-4,1],[0,4],[4,1],[8,3],[14,0],[13,4],[7,7],[0,6],[-7,7],[-13,4]], shade, null);
      oval(0, -5, 8, 7, shade);
      eye(0, -5, 5.2);
      line([[-12,-6],[-9,-11],[-5,-13]], light, 2.1);
    },
    robot(p) {
      const { shape, oval, line, dot, jewel, feet, light, shade, trim, ink } = p;
      feet(16);
      shape([[-9,-3],[9,-3],[10,10],[6,14],[-6,14],[-10,10]]);
      oval(-11, 6, 3.7, 6, shade, -0.2); oval(11, 6, 3.7, 6, shade, 0.2);
      line([[4,-13],[7,-21],[11,-21]], ink, 2.7);
      dot(11, -21, 2, trim);
      shape([[-12,-15],[-8,-18],[8,-18],[12,-15],[12,-5],[8,-2],[-8,-2],[-12,-5]]);
      shape([[-9,-13],[9,-13],[9,-6],[-9,-6]], ink);
      line([[-6,-9],[-2,-9]], trim, 2.7);
      line([[2,-9],[6,-9]], trim, 2.7);
      jewel(0, 5, 4);
      line([[-6,11],[6,11]], light, 1.7);
    },
    iron(p) {
      const { shape, oval, line, dot, jewel, trim, light, shade, ink } = p;
      for (const side of [-1, 1]) {
        shape([[side*3,9],[side*11,9],[side*15,18],[side*5,20]], shade);
        shape([[side*9,-10],[side*21,-15],[side*23,-7],[side*20,4],[side*12,3]]);
        oval(side*17, 8, 6, 7, shade);
        line([[side*14,5],[side*19,4],[side*21,8]], light, 1.6);
        dot(side*16, -8, 1.6, trim);
      }
      shape([[-14,-8],[0,-15],[14,-8],[11,10],[0,16],[-11,10]]);
      shape([[-9,-16],[-4,-21],[4,-21],[9,-16],[6,-8],[-6,-8]], shade);
      line([[-6,-15],[0,-13],[6,-15]], trim, 2.2);
      jewel(0, 1, 5.5);
      line([[-10,7],[-8,10],[-4,11]], light, 1.6);
      dot(0, 9, 1.5, ink);
    },
    eclipse(p) {
      const { shape, oval, line, jewel, light, shade, trim, ink } = p;
      shape([[-5,-8],[-11,0],[-18,13],[-10,11],[-5,18],[0,15],[6,20],[11,12],[19,15],[12,1],[5,-8]], shade);
      line([[-4,-5],[-10,5],[-14,12]], light, 1.9);
      line([[5,-5],[10,5],[15,12]], trim, 1.4);
      oval(0, -8, 11, 11, trim);
      oval(1, -9, 8.3, 8.3, ink);
      line([[-7,-9],[-3,-8],[2,-10],[6,-9]], light, 1.7);
      shape([[-8,-17],[-12,-22],[-5,-20],[0,-24],[5,-20],[12,-22],[8,-17]], shade);
      jewel(0, 5, 4);
    },
    meteor(p) {
      const { shape, line, dot, eye, shade, light, trim } = p;
      shape([[-16,12],[-13,1],[-8,-4],[-5,-15],[4,-20],[7,-24],[14,-18],[11,-12],[18,-13],[13,-6],[20,-7],[16,-2],[9,5],[8,14],[1,20],[-10,19]], trim);
      shape([[-18,9],[-15,0],[-9,-6],[-3,-7],[6,-3],[10,4],[7,14],[0,20],[-11,18]], shade);
      shape([[-14,1],[-9,-5],[-1,-5],[5,0],[4,5],[-8,10],[-14,8]]);
      line([[-13,10],[-6,8],[-6,14],[-2,17]], trim, 1.85);
      line([[2,-5],[6,-11],[8,-17]], light, 1.4);
      eye(-4, 3, 3.65);
      dot(18, -16, 1.45, light);
    },
    saturn(p) {
      const { shape, oval, line, eye, trim, light, shade } = p;
      oval(0, 0, 21, 7.2, shade, -0.36);
      oval(0, 0, 12, 14, p.coat, -0.35);
      line([[-17,10],[-8,9],[4,6],[15,0],[21,-5]], trim, 2.1);
      line([[-14,12],[-5,11],[8,7],[17,2]], light, 1.05);
      line([[-6,-9],[0,-11],[5,-9]], light, 1.75);
      eye(0, -2, 4.1);
      shape([[-5,10],[0,16],[4,9]], shade);
    },
    bat(p) {
      const { shape, curve, line, oval, pair, trim, light, shade } = p;
      for (const side of [-1, 1]) {
        curve([[side*3,1],[side*12,-17,side*23,-16],[side*19,-7,side*21,6],[side*14,0,side*12,10],[side*10,7,side*5,12],[side*3,8,side*3,1]], shade);
        line([[side*5,3],[side*11,-5],[side*21,-14]], light, 1.7);
        line([[side*9,-2],[side*15,0],[side*19,2]], trim, 1.1);
      }
      oval(0, 6, 7, 10);
      shape([[-8,-8],[-10,-18],[-3,-14],[3,-14],[10,-18],[8,-8],[7,-1],[0,4],[-7,-1]]);
      pair(-7, 3.8, 2.3);
      shape([[-4,-1],[0,1],[4,-1],[2,4],[0,2],[-2,4]], trim, shade, 0.9);
    },
    hydra(p) {
      const { shape, oval, line, eye, shade, trim, light, ink } = p;
      oval(0, 13, 12, 7, shade);
      for (const x of [-14, 14, 0]) {
        const y = x === 0 ? -14 : -5;
        const neck = [[0,12],[x*0.68,6],[x,y]];
        line(neck, ink, 7.5);
        line(neck, light, 4.5);
        shape([[x-6,y],[x-5,y-5],[x-3,y-9],[x,y-6],[x+4,y-8],[x+6,y-3],[x+7,y+2],[x+4,y+5],[x-4,y+4]]);
        eye(x, y-1, 2.4);
        line([[x-3,y+3],[x+4,y+3]], trim, 1.2);
      }
      shape([[-12,11],[-6,9],[-2,12],[4,9],[11,13],[7,17],[-6,17]], shade);
      line([[-7,14],[-2,15],[3,14],[7,15]], trim, 1.6);
    },
    dummy(p) {
      const { shape, oval, line, trim, light, shade, ink } = p;
      oval(0, 19, 14, 4, shade);
      line([[0,20],[0,-6]], ink, 5);
      line([[0,20],[0,-6]], light, 2.5);
      shape([[-13,-7],[-8,-17],[7,-17],[13,-10],[12,2],[6,8],[-7,8],[-13,2]]);
      oval(0, -4, 9, 8, trim);
      oval(0, -4, 5.6, 5, '#f5cbc1');
      oval(0, -4, 2.5, 2.3, '#a05058');
      line([[-9,7],[-15,12],[-18,11]], shade, 3);
      line([[9,7],[15,12],[18,11]], shade, 3);
    }
  };

  const PRACTICE_TARGET = ['Alvo de treinamento', 'dummy', '#d6b886', '#755552', '#bf6a68'];
  const PRACTICE_BOSS = ['Mestre da arena', 'robot', '#c5a97e', '#535a6d', '#ff9c78'];

  function enemySprite(model) {
    let canvas = enemySprites.get(model);
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = 104;
      const ctx = canvas.getContext('2d');
      ctx.translate(52, 52);
      ctx.scale(2, 2);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      creatureArt[model[1]](enemyPainter(ctx, model));
      enemySprites.set(model, canvas);
    }
    return canvas;
  }

  function drawTexturedEnemy(ctx, e, model, time, visuals) {
    const sprite = enemySprite(model);
    const r = e.radius;
    const sway = e.dummy ? 0 : Math.sin(time * 7 + (e.id || 0)) * 0.8;

    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.78, r * 0.82, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0a0f1f99';
    ctx.fill();
    if (visuals && e.hitFlash > 0) ctx.filter = 'brightness(1.55)';
    ctx.drawImage(sprite, -r * 1.2, -r * 1.2 + sway, r * 2.4, r * 2.4);
    ctx.restore();
  }

  /* ========================================================================
   *  Scary, Huge, Ultra-Detailed Bosses (Tower-Level Detail!)
   * ====================================================================== */

  function drawBossEyes(ctx, ex, ey, r, glowCol, pupilCol) {
    ctx.save();
    for (const s of [-1, 1]) {
      const cx = ex + s * r * 0.28;
      // Glowing socket shadow
      circle(ctx, cx, ey, r * 0.19, '#09040a');
      // Fierce glowing iris
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.ellipse(cx, ey, r * 0.15, r * 0.095, s * -0.28, 0, Math.PI * 2);
      ctx.fill();
      // Vertical razor slit pupil
      ctx.fillStyle = pupilCol || '#09040a';
      ctx.beginPath();
      ctx.ellipse(cx, ey, r * 0.04, r * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();
      // Jagged brow ridge
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + s * r * 0.2, ey - r * 0.16);
      ctx.lineTo(cx - s * r * 0.12, ey - r * 0.05);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBoss(ctx, e, gameObj, time, visuals) {
    const r = e.radius;
    const flash = visuals && e.hitFlash > 0;
    const world = e.appearanceWorld ?? gameObj?.world ?? 0;
    const mode = gameObj ? (gameObj.mode || 'campaign') : 'campaign';
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);
    const stomp = Math.sin(time * 4.8) * 2.5;

    ctx.save();
    ctx.translate(e.x, e.y + stomp);

    // Menacing boss shadow & pulsing dread aura
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.92, r * 1.18, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    if (visuals) {
      const auraG = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r + 14 + pulse * 5);
      auraG.addColorStop(0, rgba(e.color, 0.26));
      auraG.addColorStop(0.7, rgba(e.color, 0.12));
      auraG.addColorStop(1, rgba(e.color, 0));
      ctx.fillStyle = auraG;
      ctx.beginPath(); ctx.arc(0, 0, r + 14 + pulse * 5, 0, Math.PI * 2); ctx.fill();
      circle(ctx, 0, 0, r + 4 + pulse * 3, null, rgba(e.color, 0.5), 1.8);
    }

    if (e.type === 'raidboss') {
      const uni = gameObj && gameObj.raidWorld && gameObj.raidWorld !== 'terra';
      if (uni) {
        // RAID UNIVERSO: Soberano Astral (Terrifying Eclipsed Death-Planet & Eldritch Eye)
        for (let i = 0; i < 8; i++) {
          const a = time * 1.3 + (i * Math.PI) / 4;
          ctx.strokeStyle = flash ? '#fff' : '#a855f7';
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
          ctx.quadraticCurveTo(Math.cos(a + 0.45) * (r + 16), Math.sin(a + 0.45) * (r + 16), Math.cos(a - 0.2) * (r + 25), Math.sin(a - 0.2) * (r + 25));
          ctx.stroke();
          circle(ctx, Math.cos(a - 0.2) * (r + 25), Math.sin(a - 0.2) * (r + 25), 3, '#f43f5e');
        }
        ctx.save(); ctx.rotate(-0.28);
        ctx.strokeStyle = flash ? '#fff' : '#f0abfc'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.48, r * 0.44, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.34, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        const pg = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
        pg.addColorStop(0, flash ? '#fff' : '#3b0764');
        pg.addColorStop(0.65, flash ? '#fff' : '#1e103d');
        pg.addColorStop(1, '#090314');
        circle(ctx, 0, 0, r, pg, '#e879f9', 3);
        // Jagged void crust fissures
        starPath(ctx, 0, 0, 10, r * 0.82, r * 0.64, -time * 0.8);
        ctx.fillStyle = '#070210'; ctx.fill(); ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.8; ctx.stroke();
        // Giant staring crimson-gold eldritch eye
        ctx.fillStyle = flash ? '#fff' : '#f43f5e';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.48, r * 0.27, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090414';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.12, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
        circle(ctx, -5, -4, 3.5, '#fde047');
      } else {
        // RAID TERRA: Colosso Primordial (Tectonic Horned Mountain Titan)
        const armSwing = Math.sin(time * 4) * 6;
        // Massive jagged stone-pauldrons & spiked gauntlets
        for (const s of [-1, 1]) {
          poly(ctx, [[s * r * 0.6, -12], [s * r * 1.38, -24 + armSwing * s], [s * r * 1.28, 18 + armSwing * s], [s * r * 0.55, 14]], flash ? '#fff' : '#1f2937', '#4ade80', 2.4);
          poly(ctx, [[s * r * 1.0, 14 + armSwing * s], [s * r * 1.24, 30 + armSwing * s], [s * r * 0.8, 26 + armSwing * s]], '#ffd166');
        }
        const tg = ctx.createLinearGradient(0, -r, 0, r);
        tg.addColorStop(0, flash ? '#fff' : '#44403c');
        tg.addColorStop(1, flash ? '#fff' : '#1c1917');
        poly(ctx, [[0, -r], [r * 0.92, -r * 0.4], [r * 0.78, r * 0.88], [-r * 0.78, r * 0.88], [-r * 0.92, -r * 0.4]], tg, '#ffd166', 2.8);
        // Tectonic glowing fissures
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.1); ctx.lineTo(0, 8); ctx.lineTo(r * 0.55, -r * 0.1); ctx.stroke();
        // Glowing tectonic core
        starPath(ctx, 0, 8, 6, r * 0.42, r * 0.18, time);
        ctx.fillStyle = '#4ade80'; ctx.fill(); ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.4; ctx.stroke();
        // Horned crown & glowing eyes
        poly(ctx, [[-18, -r * 0.65], [-34, -r * 1.32], [-6, -r * 0.85]], '#ffd166', '#78350f', 1.4);
        poly(ctx, [[18, -r * 0.65], [34, -r * 1.32], [6, -r * 0.85]], '#ffd166', '#78350f', 1.4);
        drawBossEyes(ctx, 0, -r * 0.34, r, '#fef08a', '#dc2626');
      }
      ctx.restore();
      return;
    }

    if (mode === 'extraction') {
      // EXTRAÇÃO: Zeus Olímpico (tempestade, mármore e ouro)
      const arm = Math.sin(time * 4.2) * 5;
      // Nuvens de tempestade ao redor
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + time * 0.35;
        const rr = r * 1.5 + Math.sin(time * 2 + i) * 7;
        circle(ctx, Math.cos(a) * rr, Math.sin(a) * rr * 0.62, r * (0.2 + (i % 3) * 0.05),
          flash ? '#fff' : 'rgba(51,65,85,0.72)', 'rgba(148,163,184,0.5)', 1.2);
      }
      // Raios dourados
      ctx.strokeStyle = flash ? '#fff' : '#fde047';
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        const a = time * 1.1 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * r * 0.9;
        const sy = Math.sin(a) * r * 0.9;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a + 0.5) * r * 0.55, sy + Math.sin(a + 0.5) * r * 0.55);
        ctx.lineTo(sx + Math.cos(a - 0.1) * r * 0.95, sy + Math.sin(a - 0.1) * r * 0.95);
        ctx.stroke();
      }
      // Corpo de mármore com braços
      for (const s of [-1, 1]) {
        poly(ctx, [[s * r * 0.56, -r * 0.2], [s * r * 1.18, r * 0.05 + arm * s], [s * r * 1.05, r * 0.45], [s * r * 0.5, r * 0.38]],
          flash ? '#fff' : '#cbd5e1', '#fbbf24', 2);
      }
      const bodyG = ctx.createLinearGradient(0, -r, 0, r);
      bodyG.addColorStop(0, flash ? '#fff' : '#f8fafc');
      bodyG.addColorStop(0.7, flash ? '#fff' : '#cbd5e1');
      bodyG.addColorStop(1, flash ? '#fff' : '#64748b');
      poly(ctx, [[0, -r * 0.95], [r * 0.78, -r * 0.2], [r * 0.6, r * 0.92], [-r * 0.6, r * 0.92], [-r * 0.78, -r * 0.2]], bodyG, '#fbbf24', 2.6);
      // Peitoral de ouro
      poly(ctx, [[-r * 0.45, -r * 0.25], [0, -r * 0.42], [r * 0.45, -r * 0.25], [r * 0.3, r * 0.18], [0, r * 0.3], [-r * 0.3, r * 0.18]], flash ? '#fff' : '#fbbf24', '#b45309', 1.6);
      // Rosto e barba branca
      circle(ctx, 0, -r * 0.37, r * 0.4, flash ? '#fff' : '#f1f5f9', '#94a3b8', 1.6);
      poly(ctx, [[-r * 0.34, -r * 0.2], [r * 0.34, -r * 0.2], [r * 0.22, r * 0.32], [0, r * 0.5], [-r * 0.22, r * 0.32]], flash ? '#fff' : '#e2e8f0', '#94a3b8', 1.2);
      // Coroa de louros dourada
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const lx = s * (r * 0.3 + i * r * 0.07);
          const ly = -r * 0.7 + i * r * 0.04;
          poly(ctx, [[lx, ly], [lx + s * r * 0.11, ly - r * 0.08], [lx + s * r * 0.05, ly + r * 0.05]], '#fde047', '#b45309', 0.8);
        }
      }
      // Raio na mão direita
      ctx.save();
      ctx.translate(r * 0.92, r * 0.02 + arm);
      poly(ctx, [[-r * 0.12, -r * 0.45], [r * 0.2, -r * 0.08], [r * 0.02, -r * 0.02], [r * 0.26, r * 0.46], [-r * 0.18, r * 0.06], [0, 0]], flash ? '#fff' : '#fef08a', '#f59e0b', 1.2);
      ctx.restore();
      drawBossEyes(ctx, 0, -r * 0.4, r, '#38bdf8', '#0c4a6e');
      ctx.restore();
      return;
    }

    if (mode === 'endless') {
      // ENDLESS BOSS: Senhor do Abismo
      const flap = Math.sin(time * 5) * 7;
      for (const s of [-1, 1]) {
        poly(ctx, [[s * 10, -4], [s * r * 1.48, -32 - flap], [s * r * 1.25, 16], [s * r * 0.7, 6], [s * 10, 14]], flash ? '#fff' : '#1e1b4b', '#38bdf8', 2.2);
      }
      const eg = ctx.createRadialGradient(0, -4, 4, 0, 0, r);
      eg.addColorStop(0, flash ? '#fff' : '#312e81');
      eg.addColorStop(1, flash ? '#fff' : '#090d1f');
      poly(ctx, [[0, -r], [r * 0.88, 0], [0, r], [-r * 0.88, 0]], eg, '#6366f1', 2.8);
      // Horned abyssal helm & floating crown shards
      poly(ctx, [[-12, -r * 0.6], [-24, -r * 1.25], [-4, -r * 0.82]], '#38bdf8');
      poly(ctx, [[12, -r * 0.6], [24, -r * 1.25], [4, -r * 0.82]], '#38bdf8');
      circle(ctx, 0, 8, r * 0.32, '#38bdf8', '#fff', 1.8);
      drawBossEyes(ctx, 0, -r * 0.25, r, '#f43f5e');
      ctx.restore();
      return;
    }

    // Campaign world bosses.
    switch (world) {
      case 0: { // Mundo 1: Pé Grande (Terrifying Abominable Frost Yeti)
        const arm = Math.sin(time * 5) * 6;
        // Massive clawed frostbitten arms
        for (const s of [-1, 1]) {
          poly(ctx, [[s * r * 0.68, -8], [s * r * 1.38, 6 + arm * s], [s * r * 1.1, 26 + arm * s], [s * r * 0.52, 14]], flash ? '#fff' : '#94a3b8', '#38bdf8', 2.2);
          // Razor ice claws
          for (let c = -1; c <= 1; c++) {
            poly(ctx, [[s * (r * 0.95 + c * 4), 22 + arm * s], [s * (r * 1.08 + c * 4), 34 + arm * s], [s * (r * 0.86 + c * 4), 24 + arm * s]], '#e0f2fe');
          }
        }
        // Jagged glacial shoulder crystals
        poly(ctx, [[-r * 0.5, -r * 0.45], [-r * 1.05, -r * 1.18], [-r * 0.15, -r * 0.72]], '#7dd3fc', '#fff', 1.6);
        poly(ctx, [[r * 0.5, -r * 0.45], [r * 1.05, -r * 1.18], [r * 0.15, -r * 0.72]], '#7dd3fc', '#fff', 1.6);
        // Sculpted muscular fur torso
        const yg = ctx.createRadialGradient(-6, -8, 4, 0, 0, r);
        yg.addColorStop(0, flash ? '#fff' : '#f1f5f9');
        yg.addColorStop(0.7, flash ? '#fff' : '#cbd5e1');
        yg.addColorStop(1, '#475569');
        circle(ctx, 0, 2, r * 0.94, yg, '#7dd3fc', 2.8);
        // Dark frostbitten skull face
        poly(ctx, [[-r * 0.48, -r * 0.48], [0, -r * 0.62], [r * 0.48, -r * 0.48], [r * 0.4, r * 0.35], [0, r * 0.5], [-r * 0.4, r * 0.35]], flash ? '#fff' : '#1e293b', '#bae6fd', 1.8);
        // Snarling jagged fangs & dark maw
        poly(ctx, [[-15, 3], [15, 3], [10, 17], [-10, 17]], '#020617', '#38bdf8', 1.2);
        poly(ctx, [[-12, 3], [-8, 13], [-4, 3]], '#ffffff');
        poly(ctx, [[4, 3], [8, 13], [12, 3]], '#ffffff');
        poly(ctx, [[-3, 17], [0, 9], [3, 17]], '#e0f2fe');
        drawBossEyes(ctx, 0, -r * 0.24, r, '#38bdf8', '#ef4444');
        break;
      }
      case 1: { // Mundo 2: Dragão do Vulcão (Scary Inferno Magma Wyrm)
        const flap = Math.sin(time * 6) * 8;
        // Spiked dragon tail behind
        ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(0, r * 0.7); ctx.quadraticCurveTo(r * 0.9, r * 1.1, r * 1.2, r * 0.45); ctx.stroke();
        poly(ctx, [[r * 1.15, r * 0.38], [r * 1.42, r * 0.25], [r * 1.25, r * 0.6]], '#f97316');
        // Tattered demonic inferno wings with glowing magma ribs
        for (const s of [-1, 1]) {
          poly(ctx, [[s * 8, -6], [s * r * 1.54, -r * 0.95 - flap], [s * r * 1.32, 16], [s * r * 0.85, 6], [s * 8, 12]], flash ? '#fff' : '#450a0a', '#fb923c', 2.4);
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(s * 10, -4); ctx.lineTo(s * r * 1.35, -r * 0.75 - flap); ctx.stroke();
        }
        // Armored obsidian body + molten furnace chest
        const dg = ctx.createLinearGradient(0, -r, 0, r);
        dg.addColorStop(0, flash ? '#fff' : '#451a03');
        dg.addColorStop(1, flash ? '#fff' : '#180907');
        poly(ctx, [[0, -r * 1.05], [r * 0.8, -r * 0.2], [r * 0.58, r * 0.92], [-r * 0.58, r * 0.92], [-r * 0.8, -r * 0.2]], dg, '#ef4444', 2.8);
        // Scale ridges
        ctx.strokeStyle = 'rgba(251,146,60,0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(0, 10); ctx.lineTo(r * 0.45, 0); ctx.stroke();
        circle(ctx, 0, 12, r * 0.32, '#f97316', '#fde047', 2);
        circle(ctx, 0, 12, r * 0.16, '#fef08a');
        // Twin massive obsidian horns
        poly(ctx, [[-12, -r * 0.58], [-30, -r * 1.32], [-4, -r * 0.84]], '#fde047', '#dc2626', 1.8);
        poly(ctx, [[12, -r * 0.58], [30, -r * 1.32], [4, -r * 0.84]], '#fde047', '#dc2626', 1.8);
        // Jagged dragon fangs
        poly(ctx, [[-10, -2], [-6, 6], [-2, -2]], '#fef08a');
        poly(ctx, [[2, -2], [6, 6], [10, -2]], '#fef08a');
        drawBossEyes(ctx, 0, -r * 0.34, r, '#fde047', '#dc2626');
        break;
      }
      case 2: { // Mundo 3: Ent Ancião (Gnarled Nightmare Treant)
        const sway = Math.sin(time * 3.5) * 5;
        for (const s of [-1, 1]) {
          poly(ctx, [[s * r * 0.58, -4], [s * r * 1.36, -18 + sway * s], [s * r * 1.28, 22 + sway * s], [s * r * 0.52, 16]], flash ? '#fff' : '#451a03', '#22c55e', 2.2);
          // Thorny root claws
          poly(ctx, [[s * r * 1.2, 20 + sway * s], [s * r * 1.44, 34 + sway * s], [s * r * 1.05, 28 + sway * s]], '#84cc16');
        }
        const eg = ctx.createLinearGradient(0, -r, 0, r);
        eg.addColorStop(0, flash ? '#fff' : '#573014');
        eg.addColorStop(1, flash ? '#fff' : '#261306');
        poly(ctx, [[-r * 0.72, r * 0.92], [-r * 0.88, -r * 0.48], [-r * 0.45, -r * 1.2], [0, -r * 0.86], [r * 0.45, -r * 1.2], [r * 0.88, -r * 0.48], [r * 0.72, r * 0.92]], eg, '#4ade80', 2.8);
        // Cursed sap bark cracks
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.6); ctx.lineTo(-r * 0.2, 0); ctx.moveTo(r * 0.45, -r * 0.6); ctx.lineTo(r * 0.2, 0); ctx.stroke();
        // Gaping nightmare hollow maw with wooden teeth
        poly(ctx, [[-14, 4], [0, 22], [14, 4]], '#090404', '#dc2626', 1.8);
        poly(ctx, [[-10, 4], [-6, 12], [-2, 4]], '#fde047');
        poly(ctx, [[2, 4], [6, 12], [10, 4]], '#fde047');
        drawBossEyes(ctx, 0, -r * 0.26, r, '#ef4444', '#fde047');
        break;
      }
      case 3: { // Mundo 4: Escorpião Rei (Colossal Pharaoh Deathstalker)
        const snap = Math.sin(time * 6) * 0.2;
        // Articulated armored scorpion legs
        ctx.strokeStyle = flash ? '#fff' : '#b45309'; ctx.lineWidth = 3.2;
        for (let i = 0; i < 3; i++) {
          const ly = -4 + i * 10;
          const legWob = Math.sin(time * 7 + i) * 3;
          ctx.beginPath();
          ctx.moveTo(-r * 0.65, ly); ctx.lineTo(-r * 1.15, ly - 4 + legWob); ctx.lineTo(-r * 1.28, ly + 8 + legWob);
          ctx.moveTo(r * 0.65, ly); ctx.lineTo(r * 1.15, ly - 4 - legWob); ctx.lineTo(r * 1.28, ly + 8 - legWob);
          ctx.stroke();
        }
        // Twin massive serrated pincers
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(s * r * 0.65, -8);
          ctx.rotate(s * snap);
          poly(ctx, [[0, 0], [s * 26, -16], [s * 34, -4], [s * 16, 1], [s * 30, 10], [s * 14, 12]], flash ? '#fff' : '#92400e', '#facc15', 2);
          ctx.restore();
        }
        // Segmented golden-obsidian carapace
        const sg = ctx.createRadialGradient(0, -6, 4, 0, 2, r * 0.9);
        sg.addColorStop(0, flash ? '#fff' : '#57360d');
        sg.addColorStop(1, flash ? '#fff' : '#1c1204');
        circle(ctx, 0, 2, r * 0.88, sg, '#f59e0b', 2.8);
        // Towering curved stinger tail over head
        ctx.strokeStyle = flash ? '#fff' : '#d97706'; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.moveTo(0, r * 0.68); ctx.quadraticCurveTo(r * 0.8, -r * 1.15, 0, -r * 1.22); ctx.stroke();
        poly(ctx, [[-4, -r * 1.22], [0, -r * 1.48], [4, -r * 1.22]], '#4ade80', '#fde047', 1.6);
        circle(ctx, 0, -r * 1.18, 6, '#4ade80', '#fde047', 1.6);
        // Pharaoh nemes crown & venomous eyes
        poly(ctx, [[-16, -r * 0.42], [0, -r * 0.84], [16, -r * 0.42]], '#facc15', '#78350f', 1.6);
        drawBossEyes(ctx, 0, -r * 0.18, r, '#4ade80', '#09040a');
        break;
      }
      case 5: { // Leviatã do Abismo
        for (let i = 5; i >= 0; i--) {
          const x = Math.sin(i * 0.85 + time * 3.6) * r * i * 0.17;
          const y = r * (0.26 + i * 0.22);
          circle(ctx, x, y, r * (0.45 - i * 0.047), '#1b5666', '#58c7b8', 1.6);
        }
        for (const side of [-1, 1]) {
          poly(ctx, [[side * r * .42, -r * .21], [side * r * 1.44, -r * .54], [side * r * 1.13, r * .54], [side * r * .3, r * .28]], '#24627b', '#74d4cc', 2);
        }
        poly(ctx, [[0, -r], [r * .64, -r * .39], [r * .42, r * .45], [0, r * .66], [-r * .42, r * .45], [-r * .64, -r * .39]], flash ? '#fff' : '#3d91a4', '#b4f6e1', 2);
        drawBossEyes(ctx, 0, -r * .29, r, '#abffdb', '#123c58');
        for (const side of [-1, 1]) poly(ctx, [[side * r * .24, r * .22], [side * r * .36, r * .75], [side * r * .08, r * .48]], '#d6f8ed');
        break;
      }
      case 6: { // Titã da Forja
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * r * .93, r * .22);
          starPath(ctx, 0, 0, 10, r * .49, r * .38, side * time * 1.5);
          ctx.fillStyle = '#a67852'; ctx.fill();
          ctx.strokeStyle = '#f5bd82'; ctx.lineWidth = 2; ctx.stroke();
          circle(ctx, 0, 0, r * .16, '#322923', '#e9a261', 1.5);
          ctx.restore();
        }
        poly(ctx, [[-r * .74, -r * .72], [r * .74, -r * .72], [r * .93, r * .37], [r * .45, r], [-r * .45, r], [-r * .93, r * .37]], flash ? '#fff' : '#967256', '#ffca8b', 2.4);
        ctx.fillStyle = '#332b31';
        ctx.fillRect(-r * .5, -r * .45, r, r * .28);
        drawBossEyes(ctx, 0, -r * .30, r, '#ffd081', '#411b20');
        circle(ctx, 0, r * .36, r * .3, '#673922', '#e6aa69', 2);
        circle(ctx, 0, r * .36, r * (.12 + pulse * .06), '#ffcd74');
        break;
      }
      case 7: { // Sentinela da Aurora
        circle(ctx, 0, -r * .15, r * 1.12, null, '#ffe1a0', 2);
        for (const side of [-1, 1]) {
          for (let i = 0; i < 3; i++) {
            poly(ctx, [[0, r * .2], [side * r * (1.66 - i * .18), r * (-.67 + i * .43)], [side * r * (.99 - i * .09), r * (.3 + i * .19)]], i === 0 ? '#f0dfea' : '#b9c6e8', '#e6d3a4', 1.4);
          }
        }
        starPath(ctx, 0, 0, 8, r * .92, r * .66, time * .3);
        ctx.fillStyle = flash ? '#fff' : '#9e9ec8'; ctx.fill();
        ctx.strokeStyle = '#fff0bb'; ctx.lineWidth = 2.4; ctx.stroke();
        poly(ctx, [[0, -r * .83], [r * .54, -r * .17], [0, r * .69], [-r * .54, -r * .17]], '#68729a', '#fff5d3', 1.8);
        drawBossEyes(ctx, 0, -r * .21, r, '#fff1ba', '#7964a4');
        break;
      }
      case 8: { // Guardião do Eclipse
        circle(ctx, 0, -r * .09, r * 1.16, null, '#ffbcaa', 3);
        const spin = time * .36;
        for (let i = 0; i < 8; i++) {
          const angle = spin + i * Math.PI / 4;
          ctx.save();
          ctx.rotate(angle);
          poly(ctx, [[r * .87, 0], [r * 1.5, -r * .16], [r * 1.35, r * .2]], '#ab598b', '#ffabbf', 1.6);
          ctx.restore();
        }
        poly(ctx, [[0, -r], [r * .82, -r * .36], [r * .92, r * .45], [0, r * .92], [-r * .92, r * .45], [-r * .82, -r * .36]], flash ? '#fff' : '#4a2e56', '#ffc2b7', 2.5);
        circle(ctx, 0, -r * .18, r * .48, '#ffc596', '#ffe3b9', 1.3);
        circle(ctx, r * .12, -r * .24, r * .39, '#25162f');
        drawBossEyes(ctx, 0, r * .21, r, '#ffb1cf', '#672350');
        break;
      }
      default: { // Devorador de Mundos
        // Writhing cosmic tentacles with glowing void tips
        for (let i = 0; i < 8; i++) {
          const a = time * 1.6 + (i * Math.PI) / 4;
          ctx.strokeStyle = flash ? '#fff' : '#a855f7'; ctx.lineWidth = 4;
          const tx = Math.cos(a - 0.2) * (r + 22);
          const ty = Math.sin(a - 0.2) * (r + 22);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
          ctx.quadraticCurveTo(Math.cos(a + 0.38) * (r + 13), Math.sin(a + 0.38) * (r + 13), tx, ty);
          ctx.stroke();
          circle(ctx, tx, ty, 3, '#f0abfc');
        }
        // Jagged spinning void-teeth maw
        starPath(ctx, 0, 0, 14, r + 4, r * 0.74, -time * 1.2);
        ctx.fillStyle = flash ? '#fff' : '#090414'; ctx.fill();
        ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.6; ctx.stroke();
        // Second inner teeth ring
        starPath(ctx, 0, 0, 10, r * 0.68, r * 0.46, time * 1.5);
        ctx.fillStyle = '#2e1065'; ctx.fill(); ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.6; ctx.stroke();
        // Giant staring eldritch eye
        circle(ctx, 0, 0, r * 0.46, '#4c1d95', '#f0abfc', 2);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.36, r * 0.19, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#020617';
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.09, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        circle(ctx, -4, -3, 2.5, '#fde047');
        break;
      }
    }

    ctx.restore();
  }

  function drawEnemySprite(ctx, e, gameObj, time, visuals = true) {
    if (e.dummy) {
      drawTexturedEnemy(ctx, e, PRACTICE_TARGET, time, visuals);
    } else if (e.boss && gameObj && gameObj.mode === 'training') {
      drawTexturedEnemy(ctx, e, PRACTICE_BOSS, time, visuals);
    } else if (e.boss) {
      drawBoss(ctx, e, gameObj, time, visuals);
    } else {
      drawTexturedEnemy(ctx, e, getEnemyModel(e, gameObj), time, visuals);
    }
  }

  global.WorldArt = {
    getGridPath,
    getEnemyVisual,
    drawMapBackground,
    drawEnemySprite
  };
})(window);
