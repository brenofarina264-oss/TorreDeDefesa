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
   *  30 Distinct Campaign Phase Paths (5 Worlds x 6 Phases) + Special Modes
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
    ]
  ];

  const SPECIAL_PATHS = {
    endless: [[-1, 3], [6, 3], [6, 11], [12, 11], [12, 2], [18, 2], [18, 12], [24, 12]],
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
    if (mode === 'extraction') return SPECIAL_PATHS.extraction;
    if (mode === 'raid') {
      return config.raidWorld === 'universo' ? SPECIAL_PATHS.raid_universo : SPECIAL_PATHS.raid_terra;
    }
    const w = Math.max(0, Math.min(CAMPAIGN_PATHS.length - 1, config.world || 0));
    const p = Math.max(0, Math.min(CAMPAIGN_PATHS[w].length - 1, config.phase || 0));
    return CAMPAIGN_PATHS[w][p];
  }

  /* ========================================================================
   *  World-Specific Characteristic Enemy Visuals (non-repeating per map!)
   *  Keep regular enemies crisp & simpler than towers; Bosses huge & detailed!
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
    if (mode === 'extraction') return 'extraction';
    if (mode === 'raid') return gameObj.raidWorld === 'universo' ? 'raid_universo' : 'raid_terra';
    if (mode === 'training') return 'world0';
    return 'world' + Math.max(0, Math.min(4, (gameObj && gameObj.world) || 0));
  }

  function getEnemyVisual(type, gameObj) {
    const k = getThemeKey(gameObj);
    const tbl = WORLD_ENEMY_THEMES[k] || WORLD_ENEMY_THEMES.world0;
    return tbl[type] || WORLD_ENEMY_THEMES.world0[type] || null;
  }

  /* ========================================================================
   *  Map Background & Road Texture Cache (High Detail, 60 FPS)
   * ====================================================================== */

  const mapCache = { key: '', canvas: null };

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

  function drawMapBackground(ctx, gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH, time) {
    const mode = gameObj.mode || 'campaign';
    const key = [mode, gameObj.world || 0, gameObj.phase || 0, gameObj.raidWorld || 'terra', W, H].join(':');
    if (mapCache.key !== key || !mapCache.canvas) {
      mapCache.key = key;
      mapCache.canvas = buildMapCanvas(gameObj, W, H, TILE, COLS, ROWS, PATH, GRID_PATH);
    }
    ctx.drawImage(mapCache.canvas, 0, 0);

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

  /* ========================================================================
   *  Regular Enemy Drawing (Crisp, Distinct per World, Simpler than Towers)
   * ====================================================================== */

  function drawAngryEyes(ctx, ex, ey, r, eyeCol) {
    ctx.fillStyle = eyeCol || '#fef08a';
    ctx.beginPath(); ctx.arc(ex - r * 0.28, ey, r * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + r * 0.28, ey, r * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ex - r * 0.48, ey - r * 0.22); ctx.lineTo(ex - r * 0.12, ey - r * 0.08);
    ctx.moveTo(ex + r * 0.48, ey - r * 0.22); ctx.lineTo(ex + r * 0.12, ey - r * 0.08);
    ctx.stroke();
  }

  function drawRegularEnemy(ctx, e, gameObj, time) {
    const vis = getEnemyVisual(e.type, gameObj);
    const kind = vis ? vis.kind : e.type;
    const baseCol = e.hitFlash > 0 ? '#ffffff' : (vis ? vis.color : e.color);
    const accCol = e.hitFlash > 0 ? '#ffffff' : (vis ? vis.accent : '#fde047');
    const r = e.radius;
    const wob = Math.sin(time * 7 + e.id) * 1.1;

    ctx.save();
    ctx.translate(e.x, e.y + wob * 0.5);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.85, r * 0.85, r * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    switch (kind) {
      /* ---------------- MUNDO 1: GELO ---------------- */
      case 'ice_snowball': // Bola de Neve Malvada
        circle(ctx, 0, 0, r, baseCol, accCol, 1.8);
        circle(ctx, -r * 0.3, -r * 0.3, r * 0.22, '#ffffff');
        drawAngryEyes(ctx, 0, -1, r, '#0284c7');
        break;
      case 'ice_shard': // Floco Cortante
        ctx.save(); ctx.rotate(time * 5 + e.id);
        starPath(ctx, 0, 0, 6, r + 2, r * 0.45, 0);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.restore();
        drawAngryEyes(ctx, 0, 0, r * 0.9, '#0f172a');
        break;
      case 'ice_snowman': // Boneco de Neve do Mal
        circle(ctx, 0, 3, r * 0.85, baseCol, '#94a3b8', 1.5);
        circle(ctx, 0, -r * 0.45, r * 0.58, baseCol, '#94a3b8', 1.5);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-r * 0.5, -r * 0.95, r, 3);
        ctx.fillRect(-r * 0.34, -r * 1.4, r * 0.68, r * 0.48);
        poly(ctx, [[0, -r * 0.38], [r * 0.55, -r * 0.28], [0, -r * 0.2]], accCol);
        drawAngryEyes(ctx, 0, -r * 0.52, r * 0.75, '#ef4444');
        break;
      case 'ice_twin': // Boneco Gêmeo (dois mini-bonecos lado a lado que se dividem)
        circle(ctx, -r * 0.36, 1, r * 0.62, baseCol, accCol, 1.5);
        circle(ctx, r * 0.36, 1, r * 0.62, baseCol, accCol, 1.5);
        poly(ctx, [[-r * 0.55, -r * 0.4], [-r * 0.36, -r * 0.9], [-r * 0.17, -r * 0.4]], accCol);
        poly(ctx, [[r * 0.17, -r * 0.4], [r * 0.36, -r * 0.9], [r * 0.55, -r * 0.4]], accCol);
        drawAngryEyes(ctx, 0, 0, r * 0.8, '#0284c7');
        break;
      case 'ice_cube': // Golem de Gelo
        rr(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 3);
        ctx.fillStyle = baseCol; ctx.fill();
        ctx.strokeStyle = accCol; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.7); ctx.lineTo(0, -r * 0.2); ctx.stroke();
        drawAngryEyes(ctx, 0, -1, r, '#e0f2fe');
        break;
      case 'ice_slime': // Slime Glacial
        ctx.beginPath();
        ctx.arc(0, 2, r * 0.92, Math.PI, 0);
        ctx.quadraticCurveTo(r * 0.92, r * 0.8, 0, r * 0.8);
        ctx.quadraticCurveTo(-r * 0.92, r * 0.8, -r * 0.92, 2);
        ctx.closePath();
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        drawAngryEyes(ctx, 0, 0, r, '#0f172a');
        break;
      case 'ice_shaman': // Xamã da Nevasca
        poly(ctx, [[0, -r * 1.15], [r * 0.85, r * 0.85], [-r * 0.85, r * 0.85]], baseCol, accCol, 1.6);
        circle(ctx, 0, -r * 1.15, 3, '#fff');
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 2);
        break;

      /* ---------------- MUNDO 2: VULCÃO ---------------- */
      case 'lava_imp': // Diabrete de Brasa
        poly(ctx, [[-r * 0.55, -r * 0.45], [-r * 0.85, -r * 1.25], [-r * 0.15, -r * 0.75]], accCol);
        poly(ctx, [[r * 0.55, -r * 0.45], [r * 0.85, -r * 1.25], [r * 0.15, -r * 0.75]], accCol);
        circle(ctx, 0, 0, r * 0.88, baseCol, '#450a0a', 1.6);
        drawAngryEyes(ctx, 0, -1, r, '#fef08a');
        break;
      case 'lava_wisp': // Faísca Infernal
        poly(ctx, [[0, -r * 1.25], [r * 0.75, -r * 0.1], [r * 0.4, r * 0.9], [-r * 0.4, r * 0.9], [-r * 0.75, -r * 0.1]], baseCol, accCol, 1.5);
        drawAngryEyes(ctx, 0, 0, r * 0.8, '#dc2626');
        break;
      case 'lava_brute': // Bruto de Magma
        rr(ctx, -r * 0.95, -r * 0.85, r * 1.9, r * 1.7, 5);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-r * 0.4, r * 0.4); ctx.lineTo(0, 0); ctx.lineTo(r * 0.5, r * 0.3); ctx.stroke();
        drawAngryEyes(ctx, 0, -3, r, '#fde047');
        break;
      case 'lava_knight': // Cavaleiro Obsidiana
        poly(ctx, [[0, -r * 1.1], [r * 0.95, -r * 0.2], [r * 0.7, r], [-r * 0.7, r], [-r * 0.95, -r * 0.2]], baseCol, accCol, 2);
        poly(ctx, [[-r * 0.5, -r * 0.7], [-r * 0.9, -r * 1.2], [-r * 0.2, -r * 0.9]], accCol);
        poly(ctx, [[r * 0.5, -r * 0.7], [r * 0.9, -r * 1.2], [r * 0.2, -r * 0.9]], accCol);
        ctx.fillStyle = accCol; ctx.fillRect(-r * 0.45, -2, r * 0.9, 3);
        break;
      case 'lava_ooze': // Gosma de Lava
        circle(ctx, 0, 2, r * 0.88, baseCol, '#7c2d12', 1.6);
        circle(ctx, -3, -r * 0.7, 3, accCol);
        circle(ctx, 4, -r * 0.55, 2.2, accCol);
        drawAngryEyes(ctx, 0, 1, r * 0.85, '#0f172a');
        break;
      case 'lava_priest': // Sacerdote das Cinzas
        poly(ctx, [[0, -r * 1.05], [r * 0.9, r * 0.8], [-r * 0.9, r * 0.8]], baseCol, accCol, 1.6);
        circle(ctx, 0, -r * 0.35, 3.2, accCol);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 3);
        break;
      case 'lava_bomb': // Bomba Magmática
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(4, -r * 1.25); ctx.stroke();
        circle(ctx, 4, -r * 1.28, 2.6, '#ef4444');
        circle(ctx, 0, 0, r * 0.95, baseCol, accCol, 2);
        drawAngryEyes(ctx, 0, 0, r * 0.85, accCol);
        break;

      /* ---------------- MUNDO 3: FLORESTA ---------------- */
      case 'for_goblin': // Goblin Silvestre
        poly(ctx, [[-r * 0.7, -3], [-r * 1.35, -7], [-r * 0.4, -7]], baseCol);
        poly(ctx, [[r * 0.7, -3], [r * 1.35, -7], [r * 0.4, -7]], baseCol);
        circle(ctx, 0, 0, r * 0.9, baseCol, accCol, 1.6);
        drawAngryEyes(ctx, 0, -1, r, '#fde047');
        break;
      case 'for_wasp': // Vespa Venenosa
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.ellipse(-5, -r * 0.7, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(5, -r * 0.7, 5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
        circle(ctx, 0, 0, r * 0.9, baseCol, '#0f172a', 1.4);
        ctx.fillStyle = accCol; ctx.fillRect(-r * 0.6, 2, r * 1.2, 2.5);
        drawAngryEyes(ctx, 0, -2, r * 0.8, '#dc2626');
        break;
      case 'for_stump': // Tronco Furioso
        rr(ctx, -r * 0.85, -r * 0.95, r * 1.7, r * 1.9, 4);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = accCol; ctx.fillRect(-r * 0.85, -r * 0.95, r * 1.7, 4);
        drawAngryEyes(ctx, 0, -1, r, '#fde047');
        break;
      case 'for_beetle': // Besouro de Casco
        ctx.strokeStyle = accCol; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-4, -r * 0.7); ctx.lineTo(-7, -r * 1.25);
        ctx.moveTo(4, -r * 0.7); ctx.lineTo(7, -r * 1.25); ctx.stroke();
        circle(ctx, 0, 0, r * 0.95, baseCol, accCol, 1.8);
        ctx.beginPath(); ctx.moveTo(0, -r * 0.75); ctx.lineTo(0, r * 0.75); ctx.stroke();
        drawAngryEyes(ctx, 0, -r * 0.3, r * 0.75, '#fef08a');
        break;
      case 'for_shroom': // Cogumelo Vivo
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-r * 0.42, 0, r * 0.84, r * 0.85);
        ctx.beginPath(); ctx.arc(0, 1, r, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = baseCol; ctx.fill();
        circle(ctx, -r * 0.35, -r * 0.4, 2.2, accCol);
        circle(ctx, r * 0.35, -r * 0.3, 2, accCol);
        drawAngryEyes(ctx, 0, 2, r * 0.75, '#0f172a');
        break;
      case 'for_fairy': // Fada Sombria
        poly(ctx, [[0, 0], [-r * 1.15, -r * 0.7], [-r * 0.95, r * 0.4]], 'rgba(134,239,172,0.5)');
        poly(ctx, [[0, 0], [r * 1.15, -r * 0.7], [r * 0.95, r * 0.4]], 'rgba(134,239,172,0.5)');
        circle(ctx, 0, 0, r * 0.72, baseCol, accCol, 1.5);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 0);
        break;
      case 'for_pod': // Vagem Espinhosa
        starPath(ctx, 0, 0, 7, r + 1.5, r * 0.68, 0.2);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        drawAngryEyes(ctx, 0, 0, r * 0.8, accCol);
        break;

      /* ---------------- MUNDO 4: DESERTO ---------------- */
      case 'des_scarab': // Escaravelho Maldito
        poly(ctx, [[-r * 0.6, -2], [-r * 1.15, 2], [-r * 0.5, 5]], accCol);
        poly(ctx, [[r * 0.6, -2], [r * 1.15, 2], [r * 0.5, 5]], accCol);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r, 0, 0, Math.PI * 2);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        drawAngryEyes(ctx, 0, -r * 0.25, r * 0.75, '#0f172a');
        break;
      case 'des_viper': // Cobra das Dunas
        poly(ctx, [[-r * 0.5, r * 0.8], [r * 0.7, r * 0.4], [-r * 0.5, 0], [r * 0.6, -r * 0.8], [-r * 0.2, -r]], baseCol, accCol, 1.8);
        drawAngryEyes(ctx, 0, -r * 0.45, r * 0.7, '#ef4444');
        break;
      case 'des_mummy': // Múmia Colossal
        rr(ctx, -r * 0.8, -r * 0.9, r * 1.6, r * 1.8, 5);
        ctx.fillStyle = baseCol; ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.75, -4); ctx.lineTo(r * 0.75, -1);
        ctx.moveTo(-r * 0.75, 4); ctx.lineTo(r * 0.75, 7);
        ctx.stroke();
        drawAngryEyes(ctx, 0, -4, r * 0.85, accCol);
        break;
      case 'des_anubis': // Guardião Arenito
        poly(ctx, [[-r * 0.6, -r * 0.5], [-r * 0.75, -r * 1.35], [-r * 0.25, -r * 0.75]], baseCol, accCol, 1.3);
        poly(ctx, [[r * 0.6, -r * 0.5], [r * 0.75, -r * 1.35], [r * 0.25, -r * 0.75]], baseCol, accCol, 1.3);
        rr(ctx, -r * 0.75, -r * 0.75, r * 1.5, r * 1.6, 3);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.8; ctx.stroke();
        drawAngryEyes(ctx, 0, -1, r * 0.8, accCol);
        break;
      case 'des_sand': // Lodo de Areia
        poly(ctx, [[-r * 0.9, -r * 0.5], [r * 0.9, -r * 0.5], [r * 0.35, r * 0.9], [-r * 0.35, r * 0.9]], baseCol, accCol, 1.6);
        drawAngryEyes(ctx, 0, -2, r * 0.8, '#0f172a');
        break;
      case 'des_priest': // Sacerdote do Sol
        circle(ctx, 0, -r * 0.55, r * 0.5, accCol);
        rr(ctx, -r * 0.7, -r * 0.2, r * 1.4, r * 1.1, 3);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#78350f'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, r * 0.35);
        break;
      case 'des_urn': // Urna Amaldiçoada
        ctx.fillStyle = baseCol; ctx.strokeStyle = accCol; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.5, -r * 0.9); ctx.lineTo(r * 0.5, -r * 0.9);
        ctx.quadraticCurveTo(r * 0.95, 0, r * 0.45, r * 0.9);
        ctx.lineTo(-r * 0.45, r * 0.9);
        ctx.quadraticCurveTo(-r * 0.95, 0, -r * 0.5, -r * 0.9);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        drawAngryEyes(ctx, 0, -1, r * 0.75, accCol);
        break;

      /* ---------------- MUNDO 5: COSMOS ---------------- */
      case 'cos_probe': // Sonda Sombria
        ctx.strokeStyle = accCol; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-4, -r * 0.7); ctx.lineTo(-7, -r * 1.2);
        ctx.moveTo(4, -r * 0.7); ctx.lineTo(7, -r * 1.2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * 0.65, 0, 0, Math.PI * 2);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        circle(ctx, 0, 0, r * 0.32, accCol);
        break;
      case 'cos_comet': // Cometa Maligno
        poly(ctx, [[0, -r * 0.9], [r * 1.1, 0], [0, r * 0.9], [-r * 1.2, 0]], baseCol, accCol, 1.6);
        circle(ctx, r * 0.15, 0, r * 0.4, '#fff');
        drawAngryEyes(ctx, 0, -1, r * 0.75, '#0f172a');
        break;
      case 'cos_titan': // Titã Estelar
        circle(ctx, -r * 0.9, -r * 0.4, 3.2, accCol);
        circle(ctx, r * 0.9, -r * 0.4, 3.2, accCol);
        poly(ctx, [[0, -r], [r * 0.85, -r * 0.3], [r * 0.65, r], [-r * 0.65, r], [-r * 0.85, -r * 0.3]], baseCol, accCol, 2);
        drawAngryEyes(ctx, 0, -1, r * 0.85, accCol);
        break;
      case 'cos_prism': // Couraça Astral
        ctx.save(); ctx.rotate(Math.sin(time * 2 + e.id) * 0.15);
        poly(ctx, [[0, -r * 1.05], [r, 0], [0, r * 1.05], [-r, 0]], baseCol, accCol, 2);
        ctx.restore();
        drawAngryEyes(ctx, 0, 0, r * 0.75, accCol);
        break;
      case 'cos_nebula': // Nebulosa Viva
        circle(ctx, -3, -2, r * 0.68, baseCol);
        circle(ctx, 4, 2, r * 0.62, accCol);
        drawAngryEyes(ctx, 0, 0, r * 0.8, '#fff');
        break;
      case 'cos_oracle': // Oráculo Lunar
        circle(ctx, 0, 0, r * 0.95, baseCol, accCol, 1.6);
        circle(ctx, r * 0.28, -2, r * 0.65, '#1e1b4b');
        ctx.fillStyle = accCol; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', -3, 0);
        break;
      case 'cos_pulsar': // Estrela Instável
        starPath(ctx, 0, 0, 5, r + 2, r * 0.55, time * 2);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        drawAngryEyes(ctx, 0, 0, r * 0.75, '#0f172a');
        break;

      /* ---------------- MODO INFINITO & RAIDS ---------------- */
      case 'end_wraith': // Espectro Sombrio
        poly(ctx, [[0, -r], [r * 0.85, r * 0.85], [0, r * 0.55], [-r * 0.85, r * 0.85]], baseCol, accCol, 1.6);
        drawAngryEyes(ctx, 0, -2, r * 0.75, '#fff');
        break;
      case 'end_spark': // Centelha Abissal
        starPath(ctx, 0, 0, 4, r + 2, r * 0.35, time * 5);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.4; ctx.stroke();
        break;
      case 'end_rune': // Colosso Rúnico
        rr(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 3);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 2; ctx.stroke();
        poly(ctx, [[0, -5], [5, 0], [0, 5], [-5, 0]], null, accCol, 1.5);
        break;
      case 'end_steel': // Sentinela de Aço
        poly(ctx, [[-r * 0.8, -r], [r * 0.8, -r], [r * 0.9, r * 0.8], [0, r], [-r * 0.9, r * 0.8]], baseCol, accCol, 2);
        ctx.fillStyle = accCol; ctx.fillRect(-r * 0.5, -2, r, 3);
        break;
      case 'end_plasma': // Plasma Vivo
        circle(ctx, 0, 0, r * 0.75, baseCol, accCol, 1.6);
        ctx.strokeStyle = accCol; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.45, time * 2, 0, Math.PI * 2); ctx.stroke();
        break;
      case 'end_acolyte': // Acólito Arcano
        poly(ctx, [[0, -r], [r * 0.85, 0], [0, r], [-r * 0.85, 0]], baseCol, accCol, 1.6);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+', 0, 0);
        break;
      case 'end_cube': // Cubo Fractal
        ctx.save(); ctx.rotate(time * 2.5);
        rr(ctx, -r * 0.75, -r * 0.75, r * 1.5, r * 1.5, 2);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.restore();
        break;
      case 'rt_clay': // Soldado de Barro
        rr(ctx, -r * 0.85, -r * 0.85, r * 1.7, r * 1.7, 5);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 1.8; ctx.stroke();
        drawAngryEyes(ctx, 0, -2, r * 0.85, accCol);
        break;
      case 'rt_wolf': // Lobo de Pedra
        poly(ctx, [[-r * 0.65, -r * 0.4], [-r * 0.85, -r * 1.15], [-r * 0.2, -r * 0.7]], baseCol);
        poly(ctx, [[r * 0.65, -r * 0.4], [r * 0.85, -r * 1.15], [r * 0.2, -r * 0.7]], baseCol);
        poly(ctx, [[0, -r * 0.8], [r, 0], [0, r * 0.85], [-r, 0]], baseCol, accCol, 1.6);
        drawAngryEyes(ctx, 0, -1, r * 0.8, '#fde047');
        break;
      case 'rt_iron': // Guardião Férreo
        poly(ctx, [[-r * 0.85, -r * 0.9], [r * 0.85, -r * 0.9], [r * 0.7, r], [-r * 0.7, r]], baseCol, accCol, 2.2);
        circle(ctx, -r * 0.45, -r * 0.5, 1.6, accCol);
        circle(ctx, r * 0.45, -r * 0.5, 1.6, accCol);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-r * 0.45, -1, r * 0.9, 3);
        break;
      case 'ru_planet': // Planeta Sombrio
        ctx.strokeStyle = accCol; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.35, r * 0.4, -0.3, 0, Math.PI * 2); ctx.stroke();
        circle(ctx, 0, 0, r * 0.9, baseCol, '#e0e7ff', 1.6);
        drawAngryEyes(ctx, 0, -2, r * 0.85, '#fde047');
        break;
      case 'ru_asteroid': // Asteroide Blindado
        poly(ctx, [[-r * 0.8, -r * 0.6], [0, -r], [r * 0.95, -r * 0.4], [r * 0.8, r * 0.7], [-r * 0.3, r], [-r, r * 0.3]], baseCol, accCol, 2);
        circle(ctx, -3, -2, 2.5, '#334155');
        circle(ctx, 4, 3, 2, '#334155');
        break;

      /* ---------------- EXTRAÇÃO: GRÉCIA ---------------- */
      case 'gr_hoplite': // Hoplita de Bronze
        circle(ctx, 0, 1, r * 0.72, baseCol, '#78350f', 1.6);
        // Elmo coríntio com crista
        poly(ctx, [[-r * 0.62, -r * 0.35], [0, -r * 1.05], [r * 0.62, -r * 0.35], [r * 0.42, r * 0.18], [-r * 0.42, r * 0.18]], baseCol, accCol, 1.5);
        ctx.fillStyle = accCol;
        ctx.fillRect(-r * 0.08, -r * 1.25, r * 0.16, r * 0.7);
        drawAngryEyes(ctx, 0, -r * 0.28, r * 0.7, '#0f172a');
        // Escudo e lança
        circle(ctx, -r * 0.55, r * 0.3, r * 0.42, '#1e3a8a', '#d4af37', 1.4);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.75); ctx.lineTo(r * 0.5, -r * 0.95); ctx.stroke();
        poly(ctx, [[r * 0.5, -r * 1.12], [r * 0.42, -r * 0.85], [r * 0.62, -r * 0.9]], '#e2e8f0');
        break;
      case 'gr_harpy': // Harpia
        const flap = Math.sin(time * 7 + e.id) * r * 0.28;
        for (const s of [-1, 1]) {
          poly(ctx, [[s * r * 0.3, -2], [s * r * 1.45, -r * 0.75 - flap], [s * r * 1.25, r * 0.25], [s * r * 0.35, r * 0.4]], baseCol, accCol, 1.4);
        }
        circle(ctx, 0, 0, r * 0.58, baseCol, accCol, 1.5);
        poly(ctx, [[-r * 0.18, r * 0.8], [0, r * 1.15], [r * 0.18, r * 0.8]], accCol);
        drawAngryEyes(ctx, 0, -r * 0.1, r * 0.55, '#0f172a');
        break;
      case 'gr_minotaur': // Minotauro
        circle(ctx, 0, r * 0.08, r * 0.82, baseCol, '#451a03', 1.8);
        for (const s of [-1, 1]) {
          poly(ctx, [[s * r * 0.45, -r * 0.45], [s * r * 0.95, -r * 1.1], [s * r * 0.24, -r * 0.62]], '#e2e8f0', accCol, 1.3);
        }
        ctx.fillStyle = '#451a03';
        ctx.beginPath(); ctx.ellipse(0, r * 0.3, r * 0.42, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
        circle(ctx, -r * 0.12, r * 0.26, 1.2, '#0f172a');
        circle(ctx, r * 0.12, r * 0.26, 1.2, '#0f172a');
        drawAngryEyes(ctx, 0, -r * 0.22, r * 0.7, '#fde047');
        break;
      case 'gr_marble': // Colosso de Mármore
        rr(ctx, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, 4);
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = accCol; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.strokeStyle = 'rgba(71,85,105,0.7)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.5); ctx.lineTo(-r * 0.15, -r * 0.1); ctx.lineTo(-r * 0.35, r * 0.45); ctx.stroke();
        drawAngryEyes(ctx, 0, -r * 0.15, r * 0.7, '#1d4ed8');
        break;
      case 'gr_nymph': // Ninfa do Olival
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + time * 0.6;
          poly(ctx, [[Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55], [Math.cos(a + 0.4) * r * 1.05, Math.sin(a + 0.4) * r * 1.05], [Math.cos(a + 0.8) * r * 0.55, Math.sin(a + 0.8) * r * 0.55]], i % 2 ? baseCol : accCol);
        }
        circle(ctx, 0, 0, r * 0.55, '#f0fdf4', '#15803d', 1.4);
        drawAngryEyes(ctx, 0, 0, r * 0.5, '#166534');
        break;
      case 'gr_oracle': // Oráculo de Delfos
        poly(ctx, [[0, -r], [r * 0.85, r * 0.85], [0, r * 0.45], [-r * 0.85, r * 0.85]], baseCol, accCol, 1.6);
        circle(ctx, 0, -r * 0.12, r * 0.28, accCol, '#fff7ed', 1.2);
        ctx.fillStyle = 'rgba(255,237,213,0.75)';
        ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.45, 0, Math.PI * 2); ctx.fill();
        drawAngryEyes(ctx, 0, -r * 0.12, r * 0.55, '#78350f');
        break;
      case 'gr_hydra': // Hidra de Lerna
        for (const s of [-1, 0, 1]) {
          const hx = s * r * 0.5;
          const hy = s === 0 ? -r * 0.45 : -r * 0.05;
          ctx.strokeStyle = baseCol; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(0, r * 0.4); ctx.quadraticCurveTo(hx * 0.6, r * 0.1, hx, hy); ctx.stroke();
          circle(ctx, hx, hy, r * 0.34, baseCol, accCol, 1.4);
          drawAngryEyes(ctx, hx, hy - 1, r * 0.3, '#fde047');
        }
        circle(ctx, 0, r * 0.35, r * 0.55, baseCol, accCol, 1.6);
        break;
      default:
        circle(ctx, 0, 0, r, baseCol, 'rgba(0,0,0,0.5)', 1.8);
        drawAngryEyes(ctx, 0, -1, r, '#fff');
    }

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

  function drawBoss(ctx, e, gameObj, time) {
    const r = e.radius;
    const flash = e.hitFlash > 0;
    const world = gameObj ? (gameObj.world || 0) : 0;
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
    const auraG = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r + 14 + pulse * 5);
    auraG.addColorStop(0, rgba(e.color, 0.26));
    auraG.addColorStop(0.7, rgba(e.color, 0.12));
    auraG.addColorStop(1, rgba(e.color, 0));
    ctx.fillStyle = auraG;
    ctx.beginPath(); ctx.arc(0, 0, r + 14 + pulse * 5, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 0, 0, r + 4 + pulse * 3, null, rgba(e.color, 0.5), 1.8);

    if (e.type === 'raidboss') {
      const uni = gameObj && gameObj.raidWorld === 'universo';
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

    // 5 Campaign World Bosses — Tower-Level Multi-Layered Dread Designs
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
      default: { // Mundo 5: Devorador de Mundos (Cosmic Eldritch Singularity Maw)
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

  function drawEnemySprite(ctx, e, gameObj, time) {
    if (e.boss) {
      drawBoss(ctx, e, gameObj, time);
    } else {
      drawRegularEnemy(ctx, e, gameObj, time);
    }
  }

  global.WorldArt = {
    getGridPath,
    getEnemyVisual,
    drawMapBackground,
    drawEnemySprite
  };
})(window);
