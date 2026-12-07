'use strict';

(function (global) {
  /* ========================================================================
   *  Relic Art & Power Animation Renderer (92 unique textures, drawings, VFX)
   * ====================================================================== */

  const PREFIX_KEYS = [
    'Pedra', 'Cristal', 'Amuleto', 'Selo', 'Coroa',
    'Núcleo', 'Talismã', 'Fragmento', 'Anel', 'Cetro',
    'Orbe', 'Brasão', 'Lágrima', 'Chama', 'Elo',
    'Gema', 'Runa', 'Relicário', 'Adorno', 'Estrela',
    'Sol', 'Lua', 'Véu', 'Ídolo', 'Tótem'
  ];

  const SUFFIX_THEMES = {
    'do Vazio':      { p: '#a855f7', s: '#e879f9', a: '#4c1d95', bg1: '#140826', bg2: '#070312', tex: 'void',     emblem: 'rift' },
    'do Fogo':       { p: '#f97316', s: '#fde047', a: '#9a3412', bg1: '#260e07', bg2: '#110604', tex: 'magma',    emblem: 'flame' },
    'do Gelo':       { p: '#38bdf8', s: '#e0f2fe', a: '#075985', bg1: '#081d2e', bg2: '#040e1a', tex: 'frost',    emblem: 'snowflake' },
    'da Tempestade': { p: '#6366f1', s: '#22d3ee', a: '#1e1b4b', bg1: '#0c1230', bg2: '#050817', tex: 'storm',    emblem: 'cyclone' },
    'do Rei':        { p: '#fbbf24', s: '#fef08a', a: '#991b1b', bg1: '#261a08', bg2: '#120b04', tex: 'royal',    emblem: 'fleur' },
    'do Titã':       { p: '#94a3b8', s: '#f59e0b', a: '#334155', bg1: '#171e29', bg2: '#0a0e14', tex: 'plates',   emblem: 'anvil' },
    'das Estrelas':  { p: '#818cf8', s: '#fef9c3', a: '#312e81', bg1: '#0c102b', bg2: '#050714', tex: 'stars',    emblem: 'constellation' },
    'do Abismo':     { p: '#14b8a6', s: '#5eead4', a: '#134e4a', bg1: '#061c1d', bg2: '#020b0c', tex: 'abyss',    emblem: 'tentacle' },
    'da Aurora':     { p: '#34d399', s: '#f472b6', a: '#065f46', bg1: '#071f1d', bg2: '#040d14', tex: 'aurora',   emblem: 'ribbon' },
    'do Dragão':     { p: '#ef4444', s: '#fbbf24', a: '#7f1d1d', bg1: '#24090b', bg2: '#0f0405', tex: 'scales',   emblem: 'horn' },
    'da Fênix':      { p: '#fb7185', s: '#fde047', a: '#be123c', bg1: '#280b14', bg2: '#12050a', tex: 'plumes',   emblem: 'feather' },
    'do Caos':       { p: '#e879f9', s: '#a3e635', a: '#701a75', bg1: '#210926', bg2: '#0c0412', tex: 'fracture', emblem: 'chaos' },
    'da Ordem':      { p: '#60a5fa', s: '#f8fafc', a: '#1e40af', bg1: '#0b1830', bg2: '#050b18', tex: 'mandala',  emblem: 'compass' },
    'do Sangue':     { p: '#e11d48', s: '#fda4af', a: '#4c0519', bg1: '#24050e', bg2: '#100206', tex: 'veins',    emblem: 'drop' },
    'da Sombra':     { p: '#94a3b8', s: '#c084fc', a: '#1e293b', bg1: '#0f1422', bg2: '#06080f', tex: 'mist',     emblem: 'crescent' },
    'da Luz':        { p: '#fde047', s: '#ffffff', a: '#a16207', bg1: '#221d08', bg2: '#0f0d04', tex: 'prism',    emblem: 'sunburst' },
    'do Trovão':     { p: '#facc15', s: '#38bdf8', a: '#854d0e', bg1: '#1d1908', bg2: '#0b0a04', tex: 'circuit',  emblem: 'bolt' },
    'da Terra':      { p: '#4ade80', s: '#d6d3d1', a: '#14532d', bg1: '#0b1e10', bg2: '#040d07', tex: 'strata',   emblem: 'leaf' },
    'do Mar':        { p: '#06b6d4', s: '#a5f3fc', a: '#155e75', bg1: '#061c24', bg2: '#030c12', tex: 'waves',    emblem: 'trident' },
    'do Vento':      { p: '#6ee7b7', s: '#f1f5f9', a: '#065f46', bg1: '#091f1a', bg2: '#040e0c', tex: 'wind',     emblem: 'swirl' }
  };

  const PARTICLE_SHAPES = ['circle', 'diamond', 'star', 'shard', 'drop', 'ring', 'cross', 'hex'];
  const TRAJECTORY_MODES = ['beam', 'arc', 'helix', 'wave', 'fan', 'spiral', 'meteor', 'ricochet', 'pulse', 'chain'];

  function rgba(hex, a) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return 'rgba(255,255,255,' + a + ')';
    const n = parseInt(hex.slice(1, 7), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function makeRng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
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

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.2, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.4; ctx.stroke(); }
  }

  function poly(ctx, pts, fill, stroke, lw) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.4; ctx.stroke(); }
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

  function ngon(ctx, x, y, sides, r, rot, fill, stroke, lw) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = (rot || 0) + (i / sides) * Math.PI * 2;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    poly(ctx, pts, fill, stroke, lw);
  }

  function bolt(ctx, x1, y1, x2, y2, segs, amp, seed) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let i = 1; i < segs; i++) {
      const u = i / segs;
      const n = Math.sin((seed || 0) * 12.9898 + i * 78.233) * 43758.5453;
      const off = ((n - Math.floor(n)) * 2 - 1) * amp;
      ctx.lineTo(x1 + dx * u + nx * off, y1 + dy * u + ny * off);
    }
    ctx.lineTo(x2, y2);
  }

  function parseRelicMeta(relic) {
    const name = (relic && relic.name) || 'Pedra da Luz';
    const rarity = (relic && relic.rarity) || 'comum';
    const rarObj = (global.RARITIES && global.RARITIES[rarity]) || { color: '#9ca3af', name: 'Comum', order: 0 };
    const parts = name.split(' ');
    const prefix = PREFIX_KEYS.includes(parts[0]) ? parts[0] : PREFIX_KEYS[hashStr(name) % PREFIX_KEYS.length];
    let suffix = parts.slice(1).join(' ');
    if (!SUFFIX_THEMES[suffix]) {
      const found = Object.keys(SUFFIX_THEMES).find((k) => name.includes(k));
      suffix = found || 'da Luz';
    }
    const theme = SUFFIX_THEMES[suffix];

    let catalogIdx = -1;
    if (global.RELIC_CATALOG && Array.isArray(global.RELIC_CATALOG)) {
      if (relic && relic.defId) {
        catalogIdx = global.RELIC_CATALOG.findIndex((r) => r.id === relic.defId);
      }
      if (catalogIdx < 0) {
        catalogIdx = global.RELIC_CATALOG.findIndex((r) => r.name === name && r.rarity === rarity);
      }
      if (catalogIdx < 0) {
        catalogIdx = global.RELIC_CATALOG.findIndex((r) => r.name === name);
      }
    }
    if (catalogIdx < 0) catalogIdx = hashStr(name + ':' + rarity) % 92;

    const defKey = (relic && relic.defId) || (rarity + '_' + catalogIdx + '_' + name);
    const seed = hashStr(defKey) ^ ((catalogIdx + 1) * 2654435761);
    const mods = (relic && Array.isArray(relic.mods)) ? relic.mods : [];
    const buffs = mods.filter((m) => m.value > 0);
    const debuffs = mods.filter((m) => m.value < 0);

    return {
      defKey,
      name,
      rarity,
      rarColor: rarObj.color,
      rarOrder: rarObj.order || 0,
      prefix,
      suffix,
      theme,
      catalogIdx,
      seed: seed >>> 0,
      mods,
      buffs,
      debuffs,
      hasDmgUp: buffs.some((m) => m.stat === 'damage'),
      hasRateUp: buffs.some((m) => m.stat === 'rate'),
      hasRangeUp: buffs.some((m) => m.stat === 'range'),
      hasDmgDown: debuffs.some((m) => m.stat === 'damage'),
      hasRateDown: debuffs.some((m) => m.stat === 'rate'),
      hasRangeDown: debuffs.some((m) => m.stat === 'range'),
      particleShape: PARTICLE_SHAPES[catalogIdx % PARTICLE_SHAPES.length],
      trajMode: TRAJECTORY_MODES[(catalogIdx * 3 + PREFIX_KEYS.indexOf(prefix)) % TRAJECTORY_MODES.length]
    };
  }

  /* ========================================================================
   *  Unique Procedural Texture Cache (per relic, no repeats)
   * ====================================================================== */

  const textureCache = new Map();

  function paintTexture(ctx, meta, w, h) {
    const th = meta.theme;
    const rng = makeRng(meta.seed + 911);
    const angle = (rng() * 0.8 - 0.4);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(0.55, th.bg2);
    grad.addColorStop(1, '#050812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Soft elemental ambient bloom tuned per relic index
    const bx = w * (0.28 + rng() * 0.44);
    const by = h * (0.25 + rng() * 0.35);
    const bloom = ctx.createRadialGradient(bx, by, 4, bx, by, w * 0.65);
    bloom.addColorStop(0, rgba(th.p, 0.24));
    bloom.addColorStop(0.55, rgba(meta.rarColor, 0.08));
    bloom.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(angle);
    ctx.translate(-w / 2, -h / 2);

    const step = 14 + (meta.catalogIdx % 7) * 2;
    switch (th.tex) {
      case 'scales': {
        ctx.strokeStyle = rgba(th.p, 0.17);
        ctx.lineWidth = 1.1;
        for (let y = -10; y < h + 20; y += step * 0.72) {
          const shift = (Math.floor(y / (step * 0.72)) % 2) * (step * 0.5);
          for (let x = -20; x < w + 20; x += step) {
            ctx.beginPath();
            ctx.arc(x + shift, y, step * 0.54, 0.15, Math.PI - 0.15);
            ctx.stroke();
          }
        }
        break;
      }
      case 'frost': {
        ctx.strokeStyle = rgba(th.s, 0.15);
        ctx.lineWidth = 1;
        for (let y = -16; y < h + 24; y += step * 1.1) {
          const shift = (Math.floor(y / (step * 1.1)) % 2) * (step * 0.5);
          for (let x = -16; x < w + 24; x += step) {
            ngon(ctx, x + shift, y, 6, step * 0.44, 0, null, rgba(th.p, 0.14), 1);
            if (rng() > 0.55) {
              ctx.beginPath();
              ctx.moveTo(x + shift - 4, y); ctx.lineTo(x + shift + 4, y);
              ctx.moveTo(x + shift, y - 4); ctx.lineTo(x + shift, y + 4);
              ctx.stroke();
            }
          }
        }
        break;
      }
      case 'magma': {
        for (let i = 0; i < 16; i++) {
          let cx = rng() * w, cy = rng() * h;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          for (let s = 0; s < 5; s++) {
            cx += (rng() - 0.5) * 38;
            cy += (rng() - 0.5) * 26;
            ctx.lineTo(cx, cy);
          }
          ctx.strokeStyle = rgba(i % 2 ? th.p : th.s, 0.18 + rng() * 0.12);
          ctx.lineWidth = 1 + rng() * 1.3;
          ctx.stroke();
        }
        break;
      }
      case 'void': {
        for (let i = 0; i < 8; i++) {
          const rx = w * (0.2 + rng() * 0.6);
          const ry = h * (0.2 + rng() * 0.5);
          ctx.strokeStyle = rgba(i % 2 ? th.p : th.s, 0.14);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 18 + i * 8, 8 + i * 4, rng() * Math.PI, 0, Math.PI * 1.6);
          ctx.stroke();
        }
        break;
      }
      case 'storm':
      case 'circuit': {
        ctx.strokeStyle = rgba(th.s, 0.16);
        ctx.lineWidth = 1.1;
        for (let i = 0; i < 12; i++) {
          const x1 = rng() * w, y1 = rng() * h;
          const x2 = x1 + (rng() - 0.5) * 70, y2 = y1 + (rng() - 0.5) * 50;
          bolt(ctx, x1, y1, x2, y2, 4, 6, meta.seed + i * 17);
          ctx.stroke();
        }
        break;
      }
      case 'royal':
      case 'mandala': {
        ctx.strokeStyle = rgba(th.p, 0.13);
        ctx.lineWidth = 1;
        for (let y = -10; y < h + 20; y += step * 1.4) {
          for (let x = -10; x < w + 20; x += step * 1.4) {
            ngon(ctx, x, y, 4, step * 0.45, Math.PI / 4, null, rgba(th.p, 0.12), 1);
            circle(ctx, x, y, 2, rgba(th.s, 0.14));
          }
        }
        break;
      }
      case 'plates':
      case 'strata': {
        for (let y = 0; y < h + 20; y += step) {
          ctx.fillStyle = rgba(th.p, 0.04 + rng() * 0.05);
          ctx.fillRect(-20, y, w + 40, step * 0.6);
          ctx.strokeStyle = rgba(th.s, 0.12);
          ctx.beginPath();
          ctx.moveTo(-20, y);
          ctx.lineTo(w + 20, y + (rng() - 0.5) * 8);
          ctx.stroke();
        }
        for (let i = 0; i < 10; i++) {
          circle(ctx, rng() * w, rng() * h, 1.5, rgba(th.s, 0.25));
        }
        break;
      }
      case 'stars': {
        const pts = [];
        for (let i = 0; i < 24; i++) {
          const sx = rng() * w, sy = rng() * h;
          pts.push([sx, sy]);
          circle(ctx, sx, sy, 0.8 + rng() * 1.4, rgba(th.s, 0.45));
        }
        ctx.strokeStyle = rgba(th.p, 0.18);
        ctx.lineWidth = 0.8;
        for (let i = 0; i < pts.length - 1; i += 2) {
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
          ctx.stroke();
        }
        break;
      }
      case 'waves':
      case 'aurora':
      case 'wind': {
        for (let y = 8; y < h + 16; y += 11) {
          ctx.beginPath();
          ctx.moveTo(-20, y);
          const amp = 4 + rng() * 6;
          const freq = 0.04 + rng() * 0.03;
          const ph = rng() * Math.PI * 2;
          for (let x = -20; x <= w + 20; x += 14) {
            ctx.lineTo(x, y + Math.sin(x * freq + ph) * amp);
          }
          ctx.strokeStyle = rgba(y % 22 < 11 ? th.p : th.s, 0.15);
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        break;
      }
      case 'veins':
      case 'abyss':
      case 'mist': {
        for (let i = 0; i < 14; i++) {
          const cx = rng() * w, cy = rng() * h;
          const r = 10 + rng() * 24;
          const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
          g.addColorStop(0, rgba(th.p, 0.18));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = rgba(th.s, 0.14);
        ctx.lineWidth = 1;
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          const sx = rng() * w, sy = rng() * h;
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(rng() * w, rng() * h, rng() * w, rng() * h);
          ctx.stroke();
        }
        break;
      }
      case 'prism':
      case 'fracture':
      case 'plumes':
      default: {
        for (let i = 0; i < 14; i++) {
          const px = rng() * w, py = rng() * h;
          const sz = 10 + rng() * 18;
          ngon(ctx, px, py, 3 + (i % 3), sz, rng() * Math.PI, rgba(i % 2 ? th.p : th.s, 0.07), rgba(th.s, 0.13), 0.9);
        }
        break;
      }
    }
    ctx.restore();

    // Unique faint watermark ring + corner notches specific to relic index
    ctx.save();
    ctx.strokeStyle = rgba(meta.rarColor, 0.22);
    ctx.lineWidth = 1;
    const sides = 5 + (meta.catalogIdx % 6);
    ngon(ctx, w * 0.5, h * 0.42, sides, 42 + (meta.catalogIdx % 5) * 3, (meta.catalogIdx * 0.37), null, rgba(th.s, 0.12), 1);
    // Subtle corner filigree
    ctx.strokeStyle = rgba(meta.rarColor, 0.35);
    ctx.lineWidth = 1.4;
    const cLen = 10;
    ctx.beginPath();
    ctx.moveTo(6, 6 + cLen); ctx.lineTo(6, 6); ctx.lineTo(6 + cLen, 6);
    ctx.moveTo(w - 6 - cLen, 6); ctx.lineTo(w - 6, 6); ctx.lineTo(w - 6, 6 + cLen);
    ctx.stroke();
    ctx.restore();
  }

  function drawBackgroundTexture(ctx, meta, w, h) {
    const cacheKey = meta.defKey + '|' + w + 'x' + h;
    if (typeof document !== 'undefined' && document.createElement) {
      let off = textureCache.get(cacheKey);
      if (!off) {
        off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        if (octx) paintTexture(octx, meta, w, h);
        textureCache.set(cacheKey, off);
      }
      ctx.drawImage(off, 0, 0);
    } else {
      paintTexture(ctx, meta, w, h);
    }
  }

  /* ========================================================================
   *  25 Distinct Relic Artifact Drawings (each infused with elemental suffix
   *  + unique per-relic geometric details)
   * ====================================================================== */

  function drawRuneSymbol(ctx, idx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const kind = idx % 10;
    if (kind === 0) {
      ctx.moveTo(0, -r); ctx.lineTo(0, r);
      ctx.moveTo(-r * 0.6, -r * 0.2); ctx.lineTo(0, -r * 0.7); ctx.lineTo(r * 0.6, -r * 0.2);
    } else if (kind === 1) {
      ctx.moveTo(-r * 0.5, -r); ctx.lineTo(r * 0.5, 0); ctx.lineTo(-r * 0.5, r);
      ctx.moveTo(r * 0.5, -r); ctx.lineTo(-r * 0.5, 0); ctx.lineTo(r * 0.5, r);
    } else if (kind === 2) {
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.65, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.65, 0); ctx.closePath();
    } else if (kind === 3) {
      ctx.moveTo(-r * 0.55, r); ctx.lineTo(0, -r); ctx.lineTo(r * 0.55, r);
      ctx.moveTo(-r * 0.4, r * 0.2); ctx.lineTo(r * 0.4, r * 0.2);
    } else if (kind === 4) {
      ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6);
      ctx.moveTo(r * 0.6, -r * 0.6); ctx.lineTo(-r * 0.6, r * 0.6);
      ctx.moveTo(0, -r); ctx.lineTo(0, r);
    } else if (kind === 5) {
      ctx.moveTo(-r * 0.4, -r); ctx.lineTo(-r * 0.4, r);
      ctx.moveTo(-r * 0.4, -r * 0.6); ctx.lineTo(r * 0.55, -r * 0.1); ctx.lineTo(-r * 0.4, r * 0.4);
    } else if (kind === 6) {
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.moveTo(0, -r); ctx.lineTo(0, r);
    } else if (kind === 7) {
      ctx.moveTo(-r * 0.6, -r * 0.8); ctx.lineTo(0, -r * 0.2); ctx.lineTo(r * 0.6, -r * 0.8);
      ctx.moveTo(0, -r * 0.2); ctx.lineTo(0, r);
    } else if (kind === 8) {
      ctx.moveTo(-r * 0.6, r * 0.6); ctx.lineTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6); ctx.lineTo(r * 0.6, -r * 0.6);
    } else {
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, r * 0.7); ctx.lineTo(-r * 0.7, r * 0.7); ctx.closePath();
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSuffixAccents(ctx, meta, r, t, active) {
    const th = meta.theme;
    const pulse = active ? (0.75 + 0.25 * Math.sin(t * 7)) : 0.45;
    ctx.save();
    switch (meta.suffix) {
      case 'do Dragão': {
        // Curved dragon horns flanking artifact
        ctx.fillStyle = th.p;
        ctx.strokeStyle = th.s;
        ctx.lineWidth = 1.2;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * r * 0.55, -r * 0.45);
          ctx.quadraticCurveTo(dir * r * 1.15, -r * 0.9, dir * r * 0.88, -r * 1.28);
          ctx.quadraticCurveTo(dir * r * 0.75, -r * 0.75, dir * r * 0.32, -r * 0.58);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'do Gelo': {
        // Sharp icicle spikes radiating behind
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + (active ? t * 0.4 : 0);
          ctx.save();
          ctx.rotate(a);
          poly(ctx, [[r * 0.7, -2.5], [r * 1.28, 0], [r * 0.7, 2.5]], rgba(th.s, 0.75), th.p, 0.8);
          ctx.restore();
        }
        break;
      }
      case 'do Fogo':
      case 'da Fênix': {
        // Stylized flame wings / crests
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * r * 0.5, r * 0.2);
          ctx.quadraticCurveTo(dir * r * 1.3, -r * 0.15, dir * r * 1.05, -r * 0.85 - (active ? Math.sin(t * 9 + dir) * 3 : 0));
          ctx.quadraticCurveTo(dir * r * 0.8, -r * 0.3, dir * r * 0.45, -r * 0.45);
          ctx.closePath();
          ctx.fillStyle = rgba(th.p, 0.65);
          ctx.fill();
          ctx.strokeStyle = th.s;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        break;
      }
      case 'do Trovão':
      case 'da Tempestade': {
        // Electric prongs
        ctx.strokeStyle = th.s;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4 + (active ? t * 1.2 : 0);
          const sx = Math.cos(a) * r * 0.72, sy = Math.sin(a) * r * 0.72;
          const ex = Math.cos(a) * r * 1.25, ey = Math.sin(a) * r * 1.25;
          bolt(ctx, sx, sy, ex, ey, 3, 3.2, meta.seed + i + (active ? Math.floor(t * 14) : 0));
          ctx.stroke();
        }
        break;
      }
      case 'do Mar': {
        // Tidal curl crests at bottom flanks
        ctx.strokeStyle = th.s;
        ctx.lineWidth = 1.8;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(dir * r * 0.85, r * 0.35, r * 0.42, dir > 0 ? Math.PI * 0.7 : -Math.PI * 0.4, dir > 0 ? Math.PI * 1.9 : Math.PI * 0.3);
          ctx.stroke();
        }
        break;
      }
      case 'do Rei':
      case 'da Luz': {
        // Radiant royal halo points behind
        ctx.strokeStyle = rgba(th.s, pulse);
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + (active ? t * 0.5 : 0);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
          ctx.lineTo(Math.cos(a) * r * (i % 2 === 0 ? 1.25 : 1.05), Math.sin(a) * r * (i % 2 === 0 ? 1.25 : 1.05));
          ctx.stroke();
        }
        break;
      }
      case 'do Vazio':
      case 'do Caos': {
        // Tilted orbital rift ring
        ctx.save();
        ctx.rotate(active ? t * 1.5 : 0.45);
        ctx.strokeStyle = rgba(th.s, 0.75);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.25, r * 0.42, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        break;
      }
      default: {
        // Subtle thematic floating nodes
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + (active ? t * 1.6 : 0.3);
          circle(ctx, Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, 2.2, th.s);
        }
        break;
      }
    }
    ctx.restore();
  }

  function drawArtifact(ctx, meta, cx, cy, scale, t, active) {
    const th = meta.theme;
    const varSeed = meta.catalogIdx;
    const r = 24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Pedestal shadow / ground aura
    ctx.fillStyle = rgba(th.p, active ? 0.32 : 0.16);
    ctx.beginPath();
    ctx.ellipse(0, 27, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Elemental aura glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, rgba(th.s, active ? 0.45 : 0.22));
    glow.addColorStop(0.6, rgba(th.p, active ? 0.22 : 0.08));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    circle(ctx, 0, 0, 34, glow);

    // Subtle suffix wings/horns/spikes behind the artifact
    drawSuffixAccents(ctx, meta, r, t, active);

    // Prefix-specific artifact motion on hover
    let dy = active ? Math.sin(t * 4.5) * 2.5 : 0;
    let rot = 0;
    if (active) {
      if (meta.prefix === 'Talismã' || meta.prefix === 'Amuleto') rot = Math.sin(t * 4) * 0.14;
      else if (meta.prefix === 'Estrela' || meta.prefix === 'Selo') rot = t * 0.6;
      else if (meta.prefix === 'Ídolo' || meta.prefix === 'Tótem') dy = -Math.abs(Math.sin(t * 5)) * 3.5;
    }
    ctx.translate(0, dy);
    ctx.rotate(rot);

    ctx.shadowColor = th.p;
    ctx.shadowBlur = active ? 14 : 6;

    switch (meta.prefix) {
      case 'Tótem': {
        // Carved stacked totem pillar with glowing eyes & side notches
        rr(ctx, -11, -24, 22, 48, 4);
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.p; ctx.lineWidth = 1.8; ctx.stroke();
        // Top crest & jaw bands
        poly(ctx, [[-14, -14], [14, -14], [11, -22], [-11, -22]], th.p, th.s, 1.2);
        poly(ctx, [[-13, 6], [13, 6], [11, 14], [-11, 14]], th.p, th.s, 1.1);
        // Glowing eyes
        circle(ctx, -4.5, -7, 2.5, active ? '#ffffff' : th.s);
        circle(ctx, 4.5, -7, 2.5, active ? '#ffffff' : th.s);
        drawRuneSymbol(ctx, varSeed, 0, 18, 4.5, th.s);
        break;
      }
      case 'Cristal': {
        // Multi-spire faceted crystal cluster
        const spikes = 3 + (varSeed % 3);
        for (let i = 0; i < spikes; i++) {
          const ox = (i - (spikes - 1) / 2) * 9;
          const hSp = i === Math.floor(spikes / 2) ? 26 : (17 + (i % 2) * 4);
          const tilt = (i - (spikes - 1) / 2) * 0.18;
          ctx.save();
          ctx.translate(ox, 16);
          ctx.rotate(tilt);
          poly(ctx, [[-6, 0], [-5, -hSp * 0.65], [0, -hSp], [5, -hSp * 0.65], [6, 0]], th.p, th.s, 1.4);
          poly(ctx, [[0, -hSp], [5, -hSp * 0.65], [0, -2]], rgba(th.s, 0.55));
          ctx.restore();
        }
        // Crystal base
        poly(ctx, [[-18, 16], [18, 16], [13, 22], [-13, 22]], th.a, th.p, 1.4);
        break;
      }
      case 'Selo': {
        // Engraved arcane seal disc
        const teeth = 10 + (varSeed % 6);
        ngon(ctx, 0, 0, teeth, 22, 0, th.a, th.p, 2);
        circle(ctx, 0, 0, 17, th.p, th.s, 1.4);
        circle(ctx, 0, 0, 13, th.bg2, th.s, 1);
        drawRuneSymbol(ctx, varSeed, 0, 0, 8, active ? '#ffffff' : th.s);
        break;
      }
      case 'Núcleo': {
        // Floating energy core with counter-rotating gyro rings
        const g1 = active ? t * 2.4 : 0.4;
        const g2 = active ? -t * 1.9 : -0.6;
        ctx.save(); ctx.rotate(g1);
        ctx.strokeStyle = th.p; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 0, 23, 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        ctx.save(); ctx.rotate(g2);
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 21, 7, Math.PI / 2.2, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        const cg = ctx.createRadialGradient(-3, -3, 1, 0, 0, 11);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.45, th.s);
        cg.addColorStop(1, th.p);
        circle(ctx, 0, 0, 11, cg, '#fff', 1.2);
        break;
      }
      case 'Talismã': {
        // Hanging talisman charm with cord & tassels
        ctx.strokeStyle = th.s; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-6, -24); ctx.lineTo(0, -15); ctx.lineTo(6, -24); ctx.stroke();
        rr(ctx, -12, -15, 24, 29, 5);
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.p; ctx.lineWidth = 1.8; ctx.stroke();
        drawRuneSymbol(ctx, varSeed, 0, -1, 7.5, th.s);
        // Hanging tassels
        for (const tx of [-7, 0, 7]) {
          ctx.strokeStyle = th.p; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(tx, 14); ctx.lineTo(tx, 23); ctx.stroke();
          circle(ctx, tx, 23, 1.8, th.s);
        }
        break;
      }
      case 'Anel': {
        // Ornate 3D ring with bezel gemstone
        ctx.strokeStyle = th.a; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.ellipse(0, 5, 19, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = th.p; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 5, 19, 10, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(0, 4, 19, 10, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
        // Top gemstone crown setting
        ngon(ctx, 0, -7, 6 + (varSeed % 3), 9, 0, th.s, '#ffffff', 1.5);
        circle(ctx, -2, -9, 2.2, '#ffffff');
        break;
      }
      case 'Orbe': {
        // Mystic crystal sphere on ornate claw pedestal
        poly(ctx, [[-12, 22], [-8, 12], [8, 12], [12, 22]], th.a, th.p, 1.4);
        const og = ctx.createRadialGradient(-6, -7, 2, 0, -2, 18);
        og.addColorStop(0, '#ffffff');
        og.addColorStop(0.35, th.s);
        og.addColorStop(0.8, th.p);
        og.addColorStop(1, th.a);
        circle(ctx, 0, -2, 17, og, th.s, 1.6);
        // Inner swirling wisp
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, -2, 9, active ? t * 4 : 0.4, (active ? t * 4 : 0.4) + 2.5);
        ctx.stroke();
        circle(ctx, -6, -9, 3.2, 'rgba(255,255,255,0.65)');
        break;
      }
      case 'Lágrima': {
        // Faceted teardrop jewel in filigree cradle
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.bezierCurveTo(14, -4, 16, 15, 0, 20);
        ctx.bezierCurveTo(-16, 15, -14, -4, 0, -22);
        ctx.closePath();
        const lg = ctx.createLinearGradient(0, -20, 0, 20);
        lg.addColorStop(0, th.s); lg.addColorStop(0.55, th.p); lg.addColorStop(1, th.a);
        ctx.fillStyle = lg; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.stroke();
        // Inner highlight drop
        poly(ctx, [[-2, -10], [3, 2], [-1, 10], [-6, 2]], 'rgba(255,255,255,0.4)');
        circle(ctx, 0, -23, 3, th.s, th.p, 1.2);
        break;
      }
      case 'Chama': {
        // Sacred brazier holding living sculpted flame
        poly(ctx, [[-14, 8], [14, 8], [9, 20], [-9, 20]], th.a, th.p, 1.5);
        const flicker = active ? Math.sin(t * 14) * 2.5 : 0;
        ctx.beginPath();
        ctx.moveTo(0, -24 + flicker);
        ctx.quadraticCurveTo(16, -6, 11, 8);
        ctx.lineTo(-11, 8);
        ctx.quadraticCurveTo(-16, -6, 0, -24 + flicker);
        ctx.closePath();
        ctx.fillStyle = th.p; ctx.fill();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.4; ctx.stroke();
        // Inner hot core tongue
        ctx.beginPath();
        ctx.moveTo(0, -12 - flicker * 0.5);
        ctx.quadraticCurveTo(7, 0, 5, 8);
        ctx.lineTo(-5, 8);
        ctx.quadraticCurveTo(-7, 0, 0, -12 - flicker * 0.5);
        ctx.closePath();
        ctx.fillStyle = th.s; ctx.fill();
        break;
      }
      case 'Gema': {
        // Brilliant-cut multifaceted jewel
        const sides = (varSeed % 2 === 0) ? 8 : 6;
        ngon(ctx, 0, 0, sides, 20, Math.PI / sides, th.p, th.s, 1.8);
        ngon(ctx, 0, 0, sides, 11, Math.PI / sides, th.s, '#ffffff', 1.1);
        for (let i = 0; i < sides; i++) {
          const a = Math.PI / sides + (i / sides) * Math.PI * 2;
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
          ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
          ctx.stroke();
        }
        break;
      }
      case 'Relicário': {
        // Ornate lantern reliquary with glowing window
        rr(ctx, -14, -14, 28, 34, 4);
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.p; ctx.lineWidth = 2; ctx.stroke();
        // Pointed roof
        poly(ctx, [[-17, -14], [0, -25], [17, -14]], th.p, th.s, 1.4);
        // Inner arched window
        const openGlow = active ? 1 : 0.65;
        rr(ctx, -7, -6, 14, 20, 7);
        ctx.fillStyle = rgba(th.s, openGlow); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
        circle(ctx, 0, 4, 3.5, '#ffffff');
        break;
      }
      case 'Adorno': {
        // Symmetrical winged filigree clasp/brooch
        for (const dir of [-1, 1]) {
          poly(ctx, [[0, -2], [dir * 22, -14], [dir * 18, 2], [dir * 10, 8], [0, 6]], th.p, th.s, 1.3);
          poly(ctx, [[dir * 4, 0], [dir * 16, -7], [dir * 13, 1]], rgba(th.s, 0.45));
        }
        ngon(ctx, 0, 2, 4, 9, 0, th.s, '#fff', 1.4);
        circle(ctx, 0, 15, 3.5, th.p, th.s, 1.1);
        break;
      }
      case 'Sol': {
        // Sculpted sun medallion with alternating rays
        const rays = 8 + (varSeed % 4) * 2;
        ctx.save();
        if (active) ctx.rotate(t * 0.7);
        for (let i = 0; i < rays; i++) {
          ctx.rotate((Math.PI * 2) / rays);
          const len = i % 2 === 0 ? 24 : 18;
          poly(ctx, [[-3, 10], [0, len], [3, 10]], i % 2 === 0 ? th.s : th.p);
        }
        ctx.restore();
        circle(ctx, 0, 0, 12, th.p, th.s, 2);
        circle(ctx, 0, 0, 6, '#ffffff');
        break;
      }
      case 'Véu': {
        // Flowing layered ethereal ceremonial veil from top clasp
        const wave = active ? Math.sin(t * 5) * 4 : 0;
        ctx.beginPath();
        ctx.moveTo(-10, -16);
        ctx.lineTo(10, -16);
        ctx.quadraticCurveTo(22 + wave, 4, 15 - wave, 22);
        ctx.quadraticCurveTo(0, 15, -15 - wave, 22);
        ctx.quadraticCurveTo(-22 + wave, 4, -10, -16);
        ctx.closePath();
        const vg = ctx.createLinearGradient(0, -16, 0, 22);
        vg.addColorStop(0, th.s); vg.addColorStop(0.5, rgba(th.p, 0.78)); vg.addColorStop(1, rgba(th.a, 0.55));
        ctx.fillStyle = vg; ctx.fill();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.4; ctx.stroke();
        // Top brooch clasp
        ngon(ctx, 0, -17, 4, 6, 0, th.s, '#fff', 1.2);
        break;
      }
      case 'Pedra': {
        // Carved standing rune monolith with glowing crack
        poly(ctx, [[-13, 21], [-15, -6], [-6, -22], [8, -20], [15, -3], [13, 21]], th.a, th.p, 1.8);
        // Bevel facet
        poly(ctx, [[-6, -22], [8, -20], [5, 18], [-8, 18]], 'rgba(255,255,255,0.08)');
        // Glowing fissure + rune
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-4, -14); ctx.lineTo(2, -4); ctx.lineTo(-3, 6); ctx.lineTo(4, 16); ctx.stroke();
        drawRuneSymbol(ctx, varSeed, 0, 0, 6.5, '#ffffff');
        break;
      }
      case 'Amuleto': {
        // Framed medallion on chain
        ctx.strokeStyle = th.s; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -17, 9, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
        ngon(ctx, 0, 2, 6, 17, 0, th.a, th.p, 2.2);
        circle(ctx, 0, 2, 10, th.p, th.s, 1.4);
        starPath(ctx, 0, 2, 4, 6.5, 2.5, 0);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        break;
      }
      case 'Coroa': {
        // Multi-spired royal crown
        const pts = [[-18, 14], [-21, -8], [-11, 2], [-7, -18], [0, -2], [7, -18], [11, 2], [21, -8], [18, 14]];
        poly(ctx, pts, th.p, th.s, 1.6);
        rr(ctx, -18, 10, 36, 7, 2);
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.2; ctx.stroke();
        // Crown peak gems
        for (const gx of [-21, -7, 7, 21]) {
          const gy = Math.abs(gx) > 15 ? -9 : -19;
          circle(ctx, gx, gy, 2.6, '#ffffff', th.s, 1);
        }
        ngon(ctx, 0, 13.5, 4, 4, 0, th.s);
        break;
      }
      case 'Fragmento': {
        // Levitating jagged shard with orbiting micro-splinters
        const split = active ? 2.5 : 0;
        poly(ctx, [[-3, -22 - split], [13, -6], [6, 18 + split], [-11, 8]], th.p, th.s, 1.6);
        poly(ctx, [[-14 - split, -10], [-5, -16], [-7, 2]], th.a, th.s, 1.2);
        poly(ctx, [[10 + split, 4], [18 + split, 13], [8, 19]], th.s, '#fff', 1);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(3, 0); ctx.lineTo(-1, 10); ctx.stroke();
        break;
      }
      case 'Cetro': {
        // Ornate diagonal scepter head & upper shaft
        ctx.save();
        ctx.rotate(-0.35);
        rr(ctx, -2.5, -2, 5, 28, 2);
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.p; ctx.lineWidth = 1.3; ctx.stroke();
        // Winged guard
        poly(ctx, [[-14, -4], [-5, -10], [5, -10], [14, -4], [5, 0], [-5, 0]], th.p, th.s, 1.3);
        // Finial orb/crystal
        ngon(ctx, 0, -15, 6, 8, 0, th.s, '#ffffff', 1.4);
        circle(ctx, 0, -15, 3, '#ffffff');
        ctx.restore();
        break;
      }
      case 'Elo': {
        // Interlocking twin arcane chain links
        ctx.save();
        ctx.rotate(-0.45);
        ctx.strokeStyle = th.p; ctx.lineWidth = 5;
        rr(ctx, -18, -8, 22, 16, 7); ctx.stroke();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.5;
        rr(ctx, -18, -8, 22, 16, 7); ctx.stroke();
        ctx.rotate(0.9);
        ctx.strokeStyle = th.a; ctx.lineWidth = 5;
        rr(ctx, -4, -8, 22, 16, 7); ctx.stroke();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.8;
        rr(ctx, -4, -8, 22, 16, 7); ctx.stroke();
        ctx.restore();
        circle(ctx, 0, 0, 4, '#ffffff', th.s, 1.2);
        break;
      }
      case 'Runa': {
        // Floating beveled slate tablet with radiant carved rune
        ngon(ctx, 0, 0, 6, 21, Math.PI / 6, th.a, th.p, 2);
        ngon(ctx, 0, 0, 6, 16, Math.PI / 6, th.bg2, rgba(th.s, 0.45), 1);
        drawRuneSymbol(ctx, varSeed, 0, 0, 10, active ? '#ffffff' : th.s);
        break;
      }
      case 'Estrela': {
        // 3D beveled multi-point astral star
        const ptsCount = 4 + (varSeed % 3);
        starPath(ctx, 0, 0, ptsCount, 22, 9, -Math.PI / 2);
        ctx.fillStyle = th.p; ctx.fill();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.6; ctx.stroke();
        starPath(ctx, 0, 0, ptsCount, 12, 5, -Math.PI / 2);
        ctx.fillStyle = th.s; ctx.fill();
        circle(ctx, 0, 0, 3.5, '#ffffff');
        break;
      }
      case 'Lua': {
        // Sculpted crescent moon cradling a glowing pearl orb
        ctx.beginPath();
        ctx.arc(-2, 0, 19, 0.55, Math.PI * 2 - 0.55, false);
        ctx.arc(6, 0, 15, Math.PI * 2 - 0.72, 0.72, true);
        ctx.closePath();
        ctx.fillStyle = th.p; ctx.fill();
        ctx.strokeStyle = th.s; ctx.lineWidth = 1.5; ctx.stroke();
        circle(ctx, 8, 0, 5.5, th.s, '#ffffff', 1.2);
        break;
      }
      case 'Ídolo': {
        // Ancient guardian idol bust with headdress & glowing core
        poly(ctx, [[-14, 21], [-11, 2], [-15, -8], [-7, -21], [7, -21], [15, -8], [11, 2], [14, 21]], th.a, th.p, 1.8);
        poly(ctx, [[-10, -14], [10, -14], [7, -21], [-7, -21]], th.p, th.s, 1.2);
        // Eyes + chest crystal
        poly(ctx, [[-7, -7], [-2, -5], [-6, -3]], th.s);
        poly(ctx, [[7, -7], [2, -5], [6, -3]], th.s);
        ngon(ctx, 0, 9, 4, 5.5, 0, th.s, '#ffffff', 1.1);
        break;
      }
      case 'Brasão':
      default: {
        // Heraldic shield crest with quartered field & emblem
        ctx.beginPath();
        ctx.moveTo(-16, -18);
        ctx.lineTo(16, -18);
        ctx.lineTo(16, 1);
        ctx.quadraticCurveTo(16, 16, 0, 23);
        ctx.quadraticCurveTo(-16, 16, -16, 1);
        ctx.closePath();
        ctx.fillStyle = th.a; ctx.fill();
        ctx.strokeStyle = th.p; ctx.lineWidth = 2.2; ctx.stroke();
        // Diagonal heraldic sash
        ctx.strokeStyle = th.p; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-12, -13); ctx.lineTo(12, 9); ctx.stroke();
        drawRuneSymbol(ctx, varSeed, 0, -2, 7, th.s);
        break;
      }
    }

    ctx.restore();
  }

  /* ========================================================================
   *  Hover Power Animations (showing HOW each relic works on a tower/target)
   * ====================================================================== */

  function drawParticleShape(ctx, shape, x, y, r, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    switch (shape) {
      case 'diamond':
        ngon(ctx, 0, 0, 4, r * 1.2, 0, color, '#fff', 0.8);
        break;
      case 'star':
        starPath(ctx, 0, 0, 4, r * 1.35, r * 0.55, 0);
        ctx.fill();
        break;
      case 'shard':
        poly(ctx, [[r * 1.4, 0], [-r * 0.7, -r * 0.6], [-r * 0.3, 0], [-r * 0.7, r * 0.6]], color, '#fff', 0.7);
        break;
      case 'drop':
        ctx.beginPath();
        ctx.moveTo(r * 1.2, 0);
        ctx.quadraticCurveTo(-r * 0.5, -r * 0.9, -r * 0.9, 0);
        ctx.quadraticCurveTo(-r * 0.5, r * 0.9, r * 1.2, 0);
        ctx.fill();
        break;
      case 'ring':
        circle(ctx, 0, 0, r, null, color, 1.5);
        break;
      case 'cross':
        ctx.strokeStyle = color; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
        break;
      case 'hex':
        ngon(ctx, 0, 0, 6, r * 1.1, 0, color, '#fff', 0.7);
        break;
      default:
        circle(ctx, 0, 0, r, color, '#fff', 0.7);
        break;
    }
    ctx.restore();
  }

  function drawPowerDemo(ctx, meta, w, h, t, hoverP) {
    if (hoverP <= 0.02) return;
    const th = meta.theme;
    const alpha = Math.min(1, hoverP * 1.35);

    const ax = w * 0.29;
    const ay = h * 0.36;
    const tx = w * 0.77;
    const ty = h * 0.36;

    // Tempo reflects rate buff vs debuff!
    const rateSpeed = meta.hasRateUp ? 2.25 : (meta.hasRateDown ? 0.72 : 1.3);
    const phase = (t * rateSpeed + (meta.catalogIdx % 7) * 0.13) % 1;

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1) Range visualization: expanding radar arc for +range, contracting tight aura for -range
    const baseRangeR = meta.hasRangeUp ? 54 : (meta.hasRangeDown ? 24 : 38);
    if (meta.hasRangeUp) {
      const scan = ((t * 0.9) % 1);
      circle(ctx, ax, ay, 18 + scan * 48, null, rgba(th.s, (1 - scan) * 0.65), 1.4);
      ctx.setLineDash([4, 4]);
      circle(ctx, ax, ay, baseRangeR, null, rgba('#7fe3b5', 0.48), 1.2);
      ctx.setLineDash([]);
    } else if (meta.hasRangeDown) {
      const shrink = 1 - ((t * 0.9) % 1);
      ctx.setLineDash([3, 3]);
      circle(ctx, ax, ay, 22 + shrink * 24, null, rgba('#ff9a9a', 0.45), 1.1);
      ctx.setLineDash([]);
    }

    // 2) Rate-down charge indicator (builds up energy before heavy strike)
    if (meta.hasRateDown && phase < 0.65) {
      const cp = phase / 0.65;
      circle(ctx, ax, ay, 24 * (1 - cp * 0.55), null, rgba(th.s, cp * 0.8), 1.8);
    }

    // 3) Target / Tower-Dummy crystal on right receiving relic power
    const hitWindow = meta.hasRateDown ? (phase > 0.68 && phase < 0.92) : (phase > 0.62 && phase < 0.95);
    const shakeX = hitWindow ? Math.sin(t * 48) * (meta.hasDmgUp ? 2.8 : 1.2) : 0;
    const tcx = tx + shakeX;
    const tcy = ty;

    // Stylized mini target / tower conduit crystal
    ngon(ctx, tcx, tcy, 6, 15, Math.PI / 6 + (hitWindow ? 0.15 : 0),
      hitWindow ? th.s : 'rgba(20, 32, 58, 0.9)',
      hitWindow ? '#ffffff' : rgba(th.p, 0.8), 1.6);
    ngon(ctx, tcx, tcy, 4, 7.5, t * 1.8, hitWindow ? '#ffffff' : th.p);

    // 4) Unique power trajectory from relic (ax,ay) -> target (tcx,tcy)
    const count = meta.hasRateUp ? 3 : (meta.hasDmgUp ? 2 : 1);
    for (let k = 0; k < count; k++) {
      const u = (phase + k / count) % 1;
      const sx = ax + 18;
      const ex = tcx - 12;
      const px = sx + (ex - sx) * u;
      let py = ay;
      const idx = meta.catalogIdx;

      switch (meta.trajMode) {
        case 'beam': {
          if (k === 0) {
            ctx.strokeStyle = rgba(th.s, 0.35 + 0.5 * Math.sin(t * 14));
            ctx.lineWidth = meta.hasDmgUp ? 3.8 : 2;
            ctx.beginPath(); ctx.moveTo(sx, ay); ctx.lineTo(ex, tcy); ctx.stroke();
          }
          py = ay + Math.sin(u * Math.PI * 2 + k * 2) * 3;
          break;
        }
        case 'arc': {
          py = ay - Math.sin(u * Math.PI) * (18 + (idx % 3) * 5) * (k % 2 === 0 ? 1 : -0.7);
          break;
        }
        case 'helix': {
          py = ay + Math.sin(u * Math.PI * 4 + k * Math.PI) * 14;
          break;
        }
        case 'wave': {
          py = ay + Math.sin(u * Math.PI * 3 + t * 5 + k) * 11;
          break;
        }
        case 'fan': {
          const spread = (k - (count - 1) / 2) * 16;
          py = ay + spread * Math.sin(u * Math.PI);
          break;
        }
        case 'spiral': {
          const rad = (1 - u) * 18;
          const a = u * Math.PI * 4 + k * 2.1;
          py = ay + Math.sin(a) * rad;
          break;
        }
        case 'meteor': {
          const mx = tcx - 26 + u * 26;
          const my = 10 + u * (tcy - 10);
          drawParticleShape(ctx, meta.particleShape, mx, my, meta.hasDmgUp ? 4.8 : 3.4, th.s, t * 6);
          continue;
        }
        case 'ricochet': {
          const bounceY = u < 0.5 ? (ay - u * 34) : (ay - 17 + (u - 0.5) * 34);
          py = bounceY + (k - 0.5) * 6;
          break;
        }
        case 'chain': {
          if (k === 0 && u > 0.25) {
            ctx.strokeStyle = th.s;
            ctx.lineWidth = meta.hasDmgUp ? 2.4 : 1.5;
            bolt(ctx, sx, ay, ex, tcy, 5, 8, Math.floor(t * 20) + idx);
            ctx.stroke();
          }
          py = ay;
          break;
        }
        case 'pulse':
        default: {
          circle(ctx, ax, ay, 14 + u * 66, null, rgba(th.s, (1 - u) * 0.7), meta.hasDmgUp ? 2.4 : 1.5);
          py = ay;
          break;
        }
      }

      const pSize = meta.hasDmgUp ? 4.4 : (meta.hasDmgDown ? 2.6 : 3.5);
      drawParticleShape(ctx, meta.particleShape, px, py, pSize, k % 2 === 0 ? th.s : th.p, t * 7 + k);
    }

    // 5) Impact / power burst on the target crystal
    if (hitWindow) {
      const burstR = meta.hasDmgUp ? 26 : 16;
      const bProg = ((t * rateSpeed) % 0.35) / 0.35;
      circle(ctx, tcx, tcy, 8 + bProg * burstR, null, rgba(th.s, 1 - bProg), meta.hasDmgUp ? 2.5 : 1.5);
      if (meta.hasDmgUp) {
        starPath(ctx, tcx, tcy, 4 + (meta.catalogIdx % 3), 18, 5, t * 3);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // 6) Suffix-specific elemental power manifestation (showing HOW the element acts)
    switch (meta.suffix) {
      case 'do Gelo': {
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + t * 1.1;
          ngon(ctx, tcx + Math.cos(a) * 18, tcy + Math.sin(a) * 18, 6, 3.5, t, rgba(th.s, 0.7), '#fff', 0.8);
        }
        break;
      }
      case 'do Fogo':
      case 'da Fênix': {
        for (let i = 0; i < 5; i++) {
          const ft = (t * 1.4 + i * 0.2) % 1;
          const fx = tcx + Math.sin(t * 6 + i * 2) * 10;
          const fy = tcy + 14 - ft * 36;
          circle(ctx, fx, fy, 3.2 * (1 - ft), rgba(i % 2 ? th.s : th.p, 1 - ft));
        }
        break;
      }
      case 'do Dragão': {
        ctx.fillStyle = rgba(th.p, 0.28 + 0.15 * Math.sin(t * 10));
        ctx.beginPath();
        ctx.moveTo(ax + 16, ay);
        ctx.lineTo(tcx, tcy - 16);
        ctx.lineTo(tcx, tcy + 16);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'do Trovão':
      case 'da Tempestade': {
        if ((Math.floor(t * 8) + meta.catalogIdx) % 2 === 0) {
          ctx.strokeStyle = th.s;
          ctx.lineWidth = 1.4;
          bolt(ctx, tcx, tcy, tcx + 18, tcy - 20, 3, 5, Math.floor(t * 18));
          ctx.stroke();
        }
        break;
      }
      case 'do Vazio':
      case 'do Caos': {
        const pull = 1 - ((t * 1.5) % 1);
        circle(ctx, tcx, tcy, 22 * pull, null, rgba(th.p, 1 - pull * 0.6), 1.6);
        break;
      }
      case 'do Sangue': {
        const ret = (t * 1.6) % 1;
        const rx = tcx + (ax - tcx) * ret;
        const ry = tcy + Math.sin(ret * Math.PI) * 14;
        circle(ctx, rx, ry, 3.2, th.p, th.s, 0.9);
        break;
      }
      case 'da Aurora':
      case 'do Vento':
      case 'do Mar': {
        ctx.strokeStyle = rgba(th.s, 0.55);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = ax + 14; x <= tcx; x += 6) {
          const wy = ay + Math.sin(x * 0.12 - t * 8) * 8;
          if (x === ax + 14) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
        break;
      }
      case 'da Terra':
      case 'do Titã': {
        for (let s = -1; s <= 1; s++) {
          const sh = hitWindow ? 16 : 9;
          poly(ctx, [[tcx + s * 9 - 3, tcy + 18], [tcx + s * 9, tcy + 18 - sh], [tcx + s * 9 + 3, tcy + 18]], th.p, th.s, 0.9);
        }
        break;
      }
      case 'da Ordem':
      case 'do Rei':
      case 'da Luz':
      case 'das Estrelas': {
        ngon(ctx, tcx, tcy, 3, 21, t * 1.4, null, rgba(th.s, 0.65), 1.2);
        ngon(ctx, tcx, tcy, 3, 21, -t * 1.4 + Math.PI, null, rgba(th.p, 0.5), 1.1);
        break;
      }
      default: {
        // Abyss / Shadow rising wisps
        for (let m = 0; m < 4; m++) {
          const mt = (t * 0.9 + m * 0.25) % 1;
          const mx = tcx + Math.sin(t * 4 + m * 2) * 12;
          const my = tcy + 16 - mt * 34;
          drawParticleShape(ctx, meta.particleShape, mx, my, 2.3 * (1 - mt * 0.4), rgba(th.s, 1 - mt), t * 4 + m);
        }
        break;
      }
    }

    // 7) Subtle elemental floating motes unique to relic
    for (let m = 0; m < 4; m++) {
      const mt = (t * 0.8 + m * 0.25 + (meta.catalogIdx % 5) * 0.1) % 1;
      const mx = ax + (m - 1.5) * 14 + Math.sin(t * 3 + m) * 5;
      const my = h * 0.62 - mt * 46;
      drawParticleShape(ctx, meta.particleShape, mx, my, 2.1 * (1 - mt * 0.5), rgba(th.s, (1 - mt) * 0.75), t * 4 + m);
    }

    ctx.restore();
  }

  /* ========================================================================
   *  Main Entry Point
   * ====================================================================== */

  function drawRelicCard(ctx, relic, w, h, t, hoverP, isHovered) {
    const meta = parseRelicMeta(relic);
    ctx.clearRect(0, 0, w, h);

    // 1. Unique per-relic textured background
    drawBackgroundTexture(ctx, meta, w, h);

    // 2. Smooth transition of artifact from center (idle) to left showcase (hover)
    const hp = isHovered ? Math.max(0, Math.min(1, hoverP || 0)) : 0;
    const ease = 1 - Math.pow(1 - hp, 3);
    const fitScale = Math.max(0.55, Math.min(1, h / 118));
    const cx = w * (0.5 - 0.21 * ease);
    const cy = h * 0.36;
    const sc = (1.0 - 0.14 * ease) * fitScale;

    // 3. Hover animation showing how the relic works
    drawPowerDemo(ctx, meta, w, h, t || 0, ease);

    // 4. Unique artifact drawing showing what the relic is
    drawArtifact(ctx, meta, cx, cy, sc, t || 0, isHovered);
  }

  function drawRelicIcon(ctx, relic, size) {
    const meta = parseRelicMeta(relic);
    ctx.clearRect(0, 0, size, size);
    drawBackgroundTexture(ctx, meta, size, size);
    drawArtifact(ctx, meta, size / 2, size / 2, size / 70, 0, false);
  }

  function describeRelicPower(relic) {
    const meta = parseRelicMeta(relic);
    const up = meta.buffs.map((m) => (m.stat === 'damage' ? 'Dano' : m.stat === 'rate' ? 'Cadência' : 'Alcance'));
    const down = meta.debuffs.map((m) => (m.stat === 'damage' ? 'Dano' : m.stat === 'rate' ? 'Cadência' : 'Alcance'));
    const upTxt = up.length ? ('+' + up.join('/')) : '';
    const downTxt = down.length ? ('-' + down.join('/')) : '';
    return [upTxt, downTxt].filter(Boolean).join(' · ');
  }

  global.RelicArt = {
    drawRelicCard,
    drawRelicIcon,
    parseRelicMeta,
    describeRelicPower,
    PREFIX_KEYS,
    SUFFIX_THEMES
  };
})(window);
