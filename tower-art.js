'use strict';

(function (global) {
  function rgba(hex, a) {
    if (!hex || hex[0] !== '#' || hex.length < 7) return 'rgba(255,255,255,' + a + ')';
    const n = parseInt(hex.slice(1, 7), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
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

  function drawCuteSlime(ctx, x, y, r, color, mood, t) {
    ctx.save();
    ctx.translate(x, y);
    const squish = 1 + Math.sin((t || 0) * 6) * 0.08;
    ctx.scale(squish, 2 - squish);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.75, r * 0.95, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // body
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.quadraticCurveTo(r, r * 0.78, 0, r * 0.75);
    ctx.quadraticCurveTo(-r, r * 0.78, -r, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // highlight
    circle(ctx, -r * 0.32, -r * 0.32, r * 0.22, 'rgba(255,255,255,0.45)');
    // eyes
    if (mood === 'frozen') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.15); ctx.lineTo(-r * 0.18, r * 0.05);
      ctx.moveTo(-r * 0.18, -r * 0.15); ctx.lineTo(-r * 0.42, r * 0.05);
      ctx.moveTo(r * 0.18, -r * 0.15); ctx.lineTo(r * 0.42, r * 0.05);
      ctx.moveTo(r * 0.42, -r * 0.15); ctx.lineTo(r * 0.18, r * 0.05);
      ctx.stroke();
    } else if (mood === 'dizzy') {
      circle(ctx, -r * 0.3, -r * 0.05, r * 0.14, null, '#0f172a', 1.3);
      circle(ctx, r * 0.3, -r * 0.05, r * 0.14, null, '#0f172a', 1.3);
    } else if (mood === 'sleepy') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.05); ctx.lineTo(-r * 0.15, -r * 0.05);
      ctx.moveTo(r * 0.15, -r * 0.05); ctx.lineTo(r * 0.45, -r * 0.05);
      ctx.stroke();
    } else {
      circle(ctx, -r * 0.3, -r * 0.05, r * 0.14, '#0f172a');
      circle(ctx, r * 0.3, -r * 0.05, r * 0.14, '#0f172a');
      circle(ctx, -r * 0.34, -r * 0.09, r * 0.05, '#fff');
      circle(ctx, r * 0.26, -r * 0.09, r * 0.05, '#fff');
      // cute blush
      circle(ctx, -r * 0.5, r * 0.14, r * 0.13, 'rgba(255,120,150,0.45)');
      circle(ctx, r * 0.5, r * 0.14, r * 0.13, 'rgba(255,120,150,0.45)');
    }
    ctx.restore();
  }

  function drawCuteTarget(ctx, x, y, r, hitFlash) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.6);
    ctx.lineTo(0, r * 1.45);
    ctx.stroke();
    circle(ctx, 0, 0, r, hitFlash ? '#fff' : '#f8fafc', '#dc2626', 2.2);
    circle(ctx, 0, 0, r * 0.62, '#ef4444');
    circle(ctx, 0, 0, r * 0.28, '#fef08a');
    ctx.restore();
  }

  /* ========================================================================
   *  Per-Tower Battlefield Drawings (all 60 towers)
   * ====================================================================== */

  const BASE_STYLE = {
    c01:'wood', c02:'stone', c03:'stone', c04:'wood', c05:'stone', c06:'wood', c07:'wood', c08:'stone', c09:'wood', c10:'iron',
    r01:'iron', r02:'frost', r03:'iron', r04:'iron', r05:'stone', r06:'stone', r07:'iron', r08:'iron', r09:'arcane', r10:'wood',
    r11:'wood', r12:'royal', r13:'swamp',
    e01:'arcane', e02:'magma', e03:'frost', e04:'iron', e05:'arcane',
    l01:'magma', l02:'royal', l03:'arcane', l04:'iron', l05:'void',
    m01:'magma', m02:'frost', m03:'void', m04:'magma', m05:'divine',
    ms01:'stone', ms02:'arcane', ms03:'frost', ms04:'divine', ms05:'iron',
    lg01:'magma', lg02:'frost', lg03:'divine', lg04:'void', lg05:'arcane',
    s01:'void', s02:'magma', s03:'arcane', s04:'void', s05:'arcane',
    d01:'divine', d02:'divine', d03:'divine', d04:'arcane', d05:'magma',
    rei01:'royal', cel01:'arcane'
  };

  const BASE_MATERIALS = {
    wood: ['#916242', '#452b25', '#d99d60'], stone: ['#697f92', '#2e3c50', '#a6b9c8'],
    iron: ['#6a7e92', '#27364a', '#a8c0d3'], frost: ['#699db9', '#21465f', '#bdeeff'],
    magma: ['#79524f', '#382831', '#f58358'], arcane: ['#655889', '#312849', '#b5a1eb'],
    void: ['#63497d', '#2b203e', '#b695d9'], divine: ['#9b7949', '#53412f', '#f8d894'],
    swamp: ['#567a65', '#233e39', '#8ec293'], royal: ['#94704d', '#50362c', '#f6bf71']
  };

  const TOWER_FIGURES = {
    c01: ['hood', 'bow', '#5d8850', '#d6a65d'],
    c02: ['helm', 'spear', '#557987', '#e6cb86'],
    c03: ['cap', 'crossbow', '#71624b', '#e9ae60'],
    c04: ['scarf', 'slingshot', '#83994d', '#f6ca75'],
    c05: ['crest', 'shield', '#5c778e', '#ffc978'],
    c06: ['mask', 'dart', '#438d81', '#e5cc89'],
    c08: ['cap', 'glass', '#586c97', '#e5c87f'],
    c09: ['antlers', 'bow', '#8a6454', '#e8b983'],
    e05: ['visor', 'crossbow', '#46766d', '#74e6b7'],
    l03: ['hood', 'clock', '#7362aa', '#f8d491'],
    l05: ['mask', 'rifle', '#505679', '#c0a9ef'],
    m05: ['halo', 'spear', '#a07d4c', '#fff1c8'],
    ms05: ['visor', 'axe', '#627487', '#f6d7a4'],
    lg03: ['laurel', 'bolt', '#667da5', '#fff0a2'],
    s04: ['skull', 'scythe', '#544575', '#dcdbef'],
    d02: ['halo', 'orb', '#a87856', '#ffefc6'],
    rei01: ['crown', 'scepter', '#a54c55', '#ffda86']
  };

  function material(ctx, bottom, top, light, dark) {
    const gradient = ctx.createLinearGradient(0, top, 0, bottom);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    return gradient;
  }

  function textureLine(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawCloud(ctx, light, dark, ink) {
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.bezierCurveTo(-19, -3, -12, -10, -6, -8);
    ctx.bezierCurveTo(-5, -17, 8, -17, 10, -8);
    ctx.bezierCurveTo(20, -7, 20, 4, 12, 6);
    ctx.quadraticCurveTo(0, 10, -13, 2);
    ctx.closePath();
    ctx.fillStyle = material(ctx, 7, -15, light, dark);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    textureLine(ctx, [[-12,-4],[-8,-6],[-4,-5],[-2,-10],[3,-11]], light, 1.1);
  }

  function drawFoundation(ctx, style, rarityColor) {
    const [light, shade, edge] = BASE_MATERIALS[style];
    const rim = [[-16,-7],[-10,-13],[10,-13],[16,-7],[16,7],[10,13],[-10,13],[-16,7]];
    ctx.beginPath();
    ctx.ellipse(0, 10, 18, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#080d18aa';
    ctx.fill();
    ctx.translate(0, 4);
    poly(ctx, rim, shade, '#121a2a', 1.5);
    ctx.translate(0, -4);
    poly(ctx, rim, material(ctx, 13, -13, light, shade), '#141c2b', 1.6);
    textureLine(ctx, [[-15,-6],[-9,-12],[9,-12],[15,-6]], edge, 1.1);
    textureLine(ctx, [[-14,7],[-9,12],[9,12],[14,7]], '#171d31', 1.2);

    if (style === 'wood') {
      for (const y of [-7, 0, 7]) {
        textureLine(ctx, [[-12,y],[-5,y+0.5],[2,y-0.6],[12,y]], shade, 1);
        textureLine(ctx, [[-10,y+1.4],[-6,y+1.1],[-2,y+1.4]], edge, 0.7);
      }
    } else {
      for (const side of [-1, 1]) {
        textureLine(ctx, [[side*12,-7],[side*9,-4],[side*11,0],[side*8,5]], edge, 0.8);
        circle(ctx, side*12, 6, 1.15, edge, shade, 0.6);
      }
    }
    poly(ctx, [[-4,12],[4,12],[3,15],[0,16],[-3,15]], shade, '#181f2f', 0.8);
    poly(ctx, [[0,12],[2,14],[0,16],[-2,14]], rarityColor, edge, 0.6);
  }

  function drawFigureGear(ctx, gear, trim, atk, angle) {
    const ink = '#182028';
    const steel = '#e7eef4';
    const aims = ['bow', 'crossbow', 'dart', 'glass', 'rifle'].includes(gear);
    ctx.save();
    if (aims) {
      ctx.translate(3, 1);
      ctx.rotate(angle);
      ctx.translate(9 + atk * 2, 0);
    } else {
      ctx.translate(11 + atk * 2, 0);
      ctx.rotate(Math.sin(angle) * 0.21);
    }
    switch (gear) {
      case 'bow':
        ctx.beginPath(); ctx.moveTo(-2, -10); ctx.quadraticCurveTo(12, 0, -2, 10);
        ctx.strokeStyle = ink; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = trim; ctx.lineWidth = 2.3; ctx.stroke();
        textureLine(ctx, [[-2,-10],[-4,0],[-2,10]], '#f5e7cf', 0.85);
        if (atk < 0.5) {
          textureLine(ctx, [[-4,0],[7,0]], steel, 1.1);
          poly(ctx, [[8,0],[5,-2],[5,2]], steel, ink, 0.65);
        }
        break;
      case 'crossbow':
        poly(ctx, [[-7,-2],[5,-2],[7,0],[5,2],[-7,2]], trim, ink, 1.2);
        textureLine(ctx, [[0,-8],[4,-5],[5,0],[4,5],[0,8]], steel, 2.2);
        textureLine(ctx, [[0,-8],[-2,0],[0,8]], trim, 0.8);
        break;
      case 'slingshot':
        textureLine(ctx, [[-1,8],[-1,1],[-5,-5]], ink, 3.8);
        textureLine(ctx, [[-1,8],[-1,1],[5,-4]], ink, 3.8);
        textureLine(ctx, [[-5,-5],[-1,1],[5,-4]], trim, 2.1);
        textureLine(ctx, [[-1,1],[-1,8]], trim, 2.1);
        textureLine(ctx, [[-5,-5],[0,-7],[5,-4]], '#f4a89a', 1.3);
        circle(ctx, 0, -7, 1.6, steel, ink, 0.8);
        break;
      case 'spear':
        textureLine(ctx, [[-5,11],[4,-8]], ink, 3.5);
        textureLine(ctx, [[-5,11],[4,-8]], trim, 1.8);
        poly(ctx, [[7,-13],[6,-5],[1,-7]], steel, ink, 1);
        poly(ctx, [[1,-5],[4,-4],[2,3],[-2,2]], '#c54e52', ink, 0.8);
        break;
      case 'shield':
        textureLine(ctx, [[-3,9],[7,-10]], ink, 4);
        textureLine(ctx, [[1,3],[7,-10]], steel, 2);
        poly(ctx, [[-6,-5],[0,-8],[6,-5],[6,3],[0,9],[-6,3]], trim, ink, 1.5);
        poly(ctx, [[-4,-3],[0,-5],[4,-3],[4,2],[0,6],[-4,2]], '#4e7191');
        textureLine(ctx, [[0,-4],[0,5]], steel, 1.4);
        textureLine(ctx, [[-3,0],[3,0]], steel, 1.4);
        break;
      case 'dart':
      case 'glass':
      case 'rifle': {
        const length = gear === 'dart' ? 13 : 16;
        const thickness = gear === 'dart' ? 2 : 3.5;
        poly(ctx, [[-8,-thickness/2],[length-8,-thickness],[length-7,thickness],[-8,thickness/2]], trim, ink, 1.3);
        textureLine(ctx, [[-5,-0.7],[length-9,-thickness/2]], steel, 0.85);
        circle(ctx, length-7, 0, thickness*0.78, gear === 'glass' ? '#8deaff' : ink, steel, 0.9);
        if (gear === 'rifle') circle(ctx, 0, -3, 2, '#e39bd7', ink, 1);
        break;
      }
      case 'clock':
        circle(ctx, 0, 0, 6.2, trim, ink, 1.3);
        circle(ctx, 0, 0, 4.7, '#473454', '#fff3cd', 0.85);
        textureLine(ctx, [[0,-3],[0,0],[2,1.4]], '#fff3cd', 1.1);
        break;
      case 'scythe':
      case 'axe':
        textureLine(ctx, [[-5,11],[3,-10]], ink, 4);
        textureLine(ctx, [[-5,11],[3,-10]], '#b58358', 2);
        if (gear === 'scythe') {
          ctx.beginPath(); ctx.moveTo(3,-12); ctx.quadraticCurveTo(-5,-15,-13,-7);
          ctx.quadraticCurveTo(-5,-10,2,-6); ctx.closePath();
          ctx.fillStyle = steel; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.stroke();
        } else {
          poly(ctx, [[-4,-10],[3,-9],[7,-12],[9,-6],[7,-2],[2,-5],[-4,-4]], steel, ink, 1.3);
        }
        break;
      case 'bolt':
        poly(ctx, [[1,-12],[7,-12],[3,-3],[8,-3],[-2,11],[0,2],[-5,2]], trim, '#885321', 1.2);
        textureLine(ctx, [[3,-10],[-1,-1],[3,-1]], '#fff9de', 1);
        break;
      case 'orb':
      case 'scepter':
        if (gear === 'scepter') {
          textureLine(ctx, [[-3,11],[2,-7]], ink, 4);
          textureLine(ctx, [[-3,11],[2,-7]], trim, 2);
        }
        circle(ctx, 2, -5, 4.6, trim, ink, 1.2);
        poly(ctx, [[2,-9],[5,-5],[2,-1],[-1,-5]], '#fff4cb', '#b46f58', 0.8);
        break;
    }
    ctx.restore();
  }

  function drawTowerFigure(ctx, figure, state) {
    const [head, gear, cloth, trim] = figure;
    const ink = '#161c2c';
    const skin = head === 'skull' ? '#e8e5db' : '#eab586';
    const metal = material(ctx, 8, -14, '#d8e7f2', '#64788e');
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.translate(-3, -2 + Math.sin(state.t * 3.5) * 0.5);

    if (head === 'halo') {
      for (const side of [-1, 1]) {
        poly(ctx, [[side*4,6],[side*12,-6],[side*16,-10],[side*14,1],[side*10,7],[side*4,9]], '#ead5b6', ink, 1.2);
        textureLine(ctx, [[side*7,5],[side*12,-2],[side*14,-6]], '#fff5d7', 1.2);
      }
      circle(ctx, 0, -9, 7, null, trim, 1.5);
    }

    poly(ctx, [[-5,-4],[5,-4],[9,2],[8,9],[3,12],[-5,11],[-9,7],[-8,1]], material(ctx, 12, -4, cloth, '#242b3d'), ink, 1.55);
    poly(ctx, [[-7,7],[-1,8],[-1,13],[-7,13],[-8,11]], '#333c4d', ink, 1.1);
    poly(ctx, [[2,8],[7,7],[8,11],[7,13],[1,13]], '#333c4d', ink, 1.1);
    textureLine(ctx, [[-6,3],[0,6],[6,3]], trim, 1.15);
    circle(ctx, 0, 6, 1.5, trim, ink, 0.7);
    circle(ctx, -6, 0, 2.4, cloth, ink, 0.85);
    circle(ctx, 6, 0, 2.4, cloth, ink, 0.85);

    if (['hood', 'mask', 'skull'].includes(head)) {
      poly(ctx, [[-8,-5],[-7,-12],[-2,-17],[4,-15],[8,-9],[7,-3],[3,0],[-4,0]], material(ctx, 0, -16, cloth, '#232739'), ink, 1.3);
    } else {
      circle(ctx, 0, -7.5, 6.2, metal, ink, 1.35);
      textureLine(ctx, [[-5,-9],[-2,-13],[2,-13],[5,-10]], '#fff6da', 1.05);
    }
    if (head === 'visor') {
      poly(ctx, [[-6,-8],[6,-8],[5,-3],[0,-2],[-5,-3]], '#172c3f', ink, 0.8);
      textureLine(ctx, [[-4,-6],[4,-6]], trim, 1.45);
    } else {
      poly(ctx, [[-4,-9],[4,-9],[4.5,-5],[2,-2],[-2,-2],[-4.5,-5]], skin, ink, 0.75);
      circle(ctx, -1.9, -6.5, 0.75, ink);
      circle(ctx, 1.9, -6.5, 0.75, ink);
    }

    switch (head) {
      case 'crown':
        poly(ctx, [[-6,-10],[-7,-16],[-3,-13],[0,-17],[3,-13],[7,-16],[6,-10]], trim, ink, 1);
        circle(ctx, 0, -13, 1.2, '#e56b73');
        break;
      case 'antlers':
        for (const side of [-1, 1]) {
          textureLine(ctx, [[side*3,-11],[side*7,-13],[side*9,-18]], trim, 1.6);
          textureLine(ctx, [[side*7,-13],[side*10,-14]], trim, 1.3);
        }
        break;
      case 'crest':
        poly(ctx, [[-5,-11],[-4,-16],[1,-17],[6,-13],[3,-11]], '#e3806d', ink, 0.9);
        break;
      case 'cap':
        poly(ctx, [[-6,-10],[-4,-15],[4,-14],[8,-9],[1,-9],[-5,-8]], cloth, ink, 1.15);
        break;
      case 'scarf':
      case 'mask':
        poly(ctx, [[-5,-5],[5,-5],[4,-2],[-2,-1],[-8,1],[-7,-3]], cloth, ink, 0.7);
        break;
      case 'laurel':
        poly(ctx, [[-5,-11],[-2,-13],[0,-11],[2,-13],[5,-11],[4,-9],[-4,-9]], trim, ink, 0.8);
        poly(ctx, [[-4,-5],[-1,-4],[1,-4],[4,-5],[3,-1],[0,2],[-3,-1]], '#eff4fb', ink, 0.75);
        break;
    }

    drawFigureGear(ctx, gear, trim, state.atk, state.angle);
    ctx.restore();
  }

  function drawTurret(ctx, def, s) {
    const id = def.id;
    const c = def.color;
    const t = s.t;
    const atk = s.atk; // 0..1 immediately after firing
    const rec = atk * 4.5;

    // Non-rotating / special orientation towers first
    if (id === 'r11') { // Fazenda de Ouro
      const ink = '#392a2c';
      poly(ctx, [[-13,-4],[-6,-10],[7,-9],[13,-3],[13,10],[-13,10]], material(ctx, 10, -10, '#c68965', '#793f3b'), ink, 1.4);
      poly(ctx, [[-15,-4],[-5,-14],[9,-12],[15,-4],[6,-6],[-5,-8]], '#c55853', ink, 1.3);
      textureLine(ctx, [[-12,-6],[-5,-12],[8,-10]], '#efad82', 1.15);
      poly(ctx, [[-9,1],[-4,1],[-4,9],[-9,9]], ink);
      textureLine(ctx, [[-9,8],[-4,2]], '#e3a779', 0.9);
      for (const x of [6, 10, 13]) circle(ctx, x, 10, 2.3, '#f6c254', '#814f35', 0.9);
      // Spinning golden windmill blades
      ctx.save();
      ctx.translate(1, -5);
      ctx.rotate(t * 1.8);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        poly(ctx, [[0,-1.5],[12,-4],[13,1],[0,1.8]], '#edc56f', ink, 1);
        textureLine(ctx, [[4,-1],[11,-2]], '#fff0ba', 0.8);
      }
      circle(ctx, 0, 0, 3.1, '#e7b150', ink, 1.1);
      ctx.restore();
      return;
    }

    if (id === 'r12') { // Bandeira de Guerra
      // Ground buff aura shimmer
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.5);
      circle(ctx, 0, 0, 18 + pulse * 3, null, rgba('#f472b6', 0.35), 1.4);
      // Pole & waving flag
      const wave = Math.sin(t * 6) * 2.5;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, 10); ctx.lineTo(-4, -12);
      ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.moveTo(-3, -12);
      ctx.quadraticCurveTo(5, -13 + wave, 14, -8 - wave * 0.5);
      ctx.lineTo(10, -4);
      ctx.lineTo(14, 0 + wave * 0.5);
      ctx.quadraticCurveTo(5, 0 + wave, -3, -1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fdf2f8';
      ctx.lineWidth = 1;
      ctx.stroke();
      circle(ctx, -4, -13, 2.6, '#fde047');
      return;
    }

    if (id === 'r13') { // Pantano
      // Rippling swamp water + lily pads + glowing totem
      const r1 = ((t * 12) % 14) + 5;
      circle(ctx, 0, 0, r1, null, rgba('#22d3ee', Math.max(0, 1 - (r1 - 5) / 14) * 0.65), 1.4);
      // Lily pads
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + 0.4;
        const lx = Math.cos(a) * 9.5;
        const ly = Math.sin(a) * 9.5;
        ctx.beginPath();
        ctx.arc(lx, ly, 4, 0.3, Math.PI * 2 - 0.3);
        ctx.lineTo(lx, ly);
        ctx.closePath();
        ctx.fillStyle = '#10b981';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(0, 2, 12, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#244c4bb3'; ctx.fill();
      textureLine(ctx, [[-9,2],[-5,3],[-1,3]], '#9bdbb6', 1.05);
      textureLine(ctx, [[0,8],[4,9],[9,7]], '#7cb5a0', 0.9);
      for (const x of [-8, 7, 10]) {
        textureLine(ctx, [[x,4],[x-1,-4],[x+1,-10]], '#376450', 1.5);
        circle(ctx, x+1, -9, 1.6, '#c19564', '#3e5143', 0.65);
      }
      poly(ctx, [[-5,-6],[-2,-10],[4,-9],[6,-4],[4,4],[-3,5],[-5,3]], material(ctx, 5, -10, '#98ac76', '#475e53'), '#243937', 1.1);
      poly(ctx, [[0,-7],[3,-3],[0,1],[-2,-3]], '#a5e4c1', '#456f65', 0.75);
      return;
    }

    // Rotating turrets
    ctx.rotate(s.angle);

    switch (id) {
      case 'c07': { // Pedreira
        const armX = 9 - atk * 8;
        const ink = '#2c2930';
        poly(ctx, [[-13,-8],[2,-8],[6,-4],[6,5],[2,9],[-13,9]], '#8e6550', ink, 1.4);
        textureLine(ctx, [[-11,-6],[-3,0],[-11,7],[3,4]], '#c09166', 1.8);
        poly(ctx, [[-14,-8],[-11,-12],[-5,-10],[-4,-5],[-10,-4]], '#b6a89b', ink, 1);
        poly(ctx, [[-15,4],[-9,1],[-6,7],[-9,12],[-15,11]], '#8c8d98', ink, 1);
        textureLine(ctx, [[-8,0],[armX,0]], ink, 4.8);
        textureLine(ctx, [[-8,0],[armX,0]], '#c18d61', 2.6);
        poly(ctx, [[armX-2,-5],[armX+4,-6],[armX+8,-1],[armX+5,5],[armX-1,5],[armX-4,1]], material(ctx, 5, -6, '#d5c6ae', '#746b72'), ink, 1.25);
        textureLine(ctx, [[armX,3],[armX+3,0],[armX+2,-4]], '#e2d2ba', 0.9);
        break;
      }
      case 'c10': { // Martelo
        const swing = atk > 0 ? Math.sin(atk * Math.PI) * 1.1 : 0;
        ctx.save();
        ctx.rotate(swing);
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(13, 0);
        ctx.stroke();
        rr(ctx, 9, -9, 9, 18, 2.5);
        ctx.fillStyle = '#94a3b8';
        ctx.fill();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        circle(ctx, -4, 0, 6, '#334155', '#cbd5e1', 1.3);
        break;
      }
      case 'r01': { // Canhão
        const ink = '#202639';
        for (const side of [-1, 1]) {
          circle(ctx, -5, side*7, 5.3, '#8d6249', ink, 1.5);
          textureLine(ctx, [[-8,side*7],[-2,side*7]], '#dbab76', 1.15);
          circle(ctx, -5, side*7, 1.8, '#edbd80', ink, 0.85);
        }
        poly(ctx, [[-10-rec,-3],[-6-rec,-6],[7-rec,-4],[14-rec,-5],[14-rec,5],[7-rec,4],[-6-rec,6],[-10-rec,3]], material(ctx, 6, -6, '#92a3ac', '#3e4b5d'), ink, 1.5);
        textureLine(ctx, [[8-rec,-4],[8-rec,4]], '#c99563', 2.5);
        circle(ctx, 14-rec, 0, 4.9, '#303949', '#cf9d68', 1.2);
        circle(ctx, 15-rec, 0, 2.5, '#182030');
        break;
      }
      case 'r02': { // Gelo
        ctx.save();
        ctx.rotate(-s.angle);
        const ice = material(ctx, 10, -17, '#d8f9fc', '#568fc0');
        const ink = '#26415d';
        poly(ctx, [[-15,9],[-13,-7],[-8,-10],[-5,-2],[-4,10]], ice, ink, 1.35);
        poly(ctx, [[4,10],[5,-3],[11,-12],[15,-4],[15,9]], ice, ink, 1.35);
        poly(ctx, [[-8,8],[-6,-7],[0,-19-atk*2],[5,-10],[8,7],[2,12]], ice, ink, 1.4);
        poly(ctx, [[0,-17],[0,-5],[4,7],[6,5],[3,-8]], '#b7eaf5', null);
        textureLine(ctx, [[-4,-3],[-3,3],[-1,7]], '#f4ffff', 1.3);
        ctx.restore();
        break;
      }
      case 'r03': { // Balestra Dupla
        ctx.strokeStyle = '#60a5fa';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(6, -13); ctx.quadraticCurveTo(14, 0, 6, 13);
        ctx.stroke();
        rr(ctx, -4 - rec * 0.5, -6.5, 19, 4.5, 1.5);
        ctx.fillStyle = '#1e3a8a'; ctx.fill();
        ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1; ctx.stroke();
        rr(ctx, -4 - rec * 0.5, 2, 19, 4.5, 1.5);
        ctx.fillStyle = '#1e3a8a'; ctx.fill(); ctx.stroke();
        circle(ctx, -4, 0, 6.5, '#172554', '#60a5fa', 1.5);
        break;
      }
      case 'r04': { // Fogo Rápido
        const spin = Math.sin(t * 24) * 1.5;
        rr(ctx, -2 - rec * 0.3, -6, 20, 12, 3);
        ctx.fillStyle = '#450a0a';
        ctx.fill();
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        // 3 minigun barrels
        for (const oy of [-3.5 + spin * 0.3, 0, 3.5 - spin * 0.3]) {
          ctx.fillStyle = '#fca5a5';
          ctx.fillRect(4, oy - 1, 16, 2);
        }
        circle(ctx, -4, 0, 7, '#7f1d1d', '#f87171', 1.5);
        break;
      }
      case 'r05': { // Morteiro
        circle(ctx, -rec * 0.7, 0, 11, '#422006', '#fbbf24', 1.8);
        rr(ctx, -2 - rec * 0.7, -7, 15, 14, 4);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        circle(ctx, 11 - rec * 0.7, 0, 5.5, '#090d16', '#f59e0b', 1.5);
        break;
      }
      case 'r06': { // Veneno
        ctx.save();
        ctx.rotate(-s.angle + 0.25);
        const ink = '#203b35';
        poly(ctx, [[-5,-14],[5,-14],[5,-6],[11,3],[11,9],[6,13],[-6,13],[-11,9],[-11,3],[-5,-6]], material(ctx, 13, -14, '#a5dbc1', '#4a9d76'), ink, 1.5);
        poly(ctx, [[-9,3],[-4,1],[0,3],[6,3],[9,1],[9,9],[4,11],[-6,11],[-9,8]], '#65c56c', ink, 0.75);
        poly(ctx, [[-6,-15],[-5,-19],[5,-19],[6,-15],[3,-13],[-3,-13]], '#c69973', ink, 1.15);
        textureLine(ctx, [[-6,0],[-8,5],[-6,8]], '#d7ffce', 1.15);
        circle(ctx, 2, 8 - (t*7)%8, 1.5, '#d7ff9b');
        circle(ctx, 0, 6, 3.3, '#ebf2be', ink, 0.9);
        circle(ctx, -1.1, 5.6, 0.7, ink);
        circle(ctx, 1.1, 5.6, 0.7, ink);
        ctx.restore();
        break;
      }
      case 'r07': { // Tesla
        // Dual copper rings + crackling sphere
        rr(ctx, -4, -9, 10, 18, 3);
        ctx.fillStyle = '#78350f';
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        circle(ctx, 3, 0, 6.5 + atk * 2, '#0891b2', '#67e8f9', 1.6);
        circle(ctx, 3, 0, 3, '#ecfeff');
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 1.4;
        bolt(ctx, 3, 0, 16, Math.sin(t * 20) * 5, 4, 3, t * 30);
        ctx.stroke();
        break;
      }
      case 'r08': { // Lâmina
        ctx.save();
        ctx.rotate(t * (6 + atk * 10));
        starPath(ctx, 0, 0, 6, 13.5, 6.5, 0);
        ctx.fillStyle = '#cbd5e1';
        ctx.fill();
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        circle(ctx, 0, 0, 4.5, '#0f172a', '#e2e8f0', 1.3);
        ctx.restore();
        break;
      }
      case 'r09': { // Cristal
        const bob = Math.sin(t * 3) * 1.5;
        poly(ctx, [[16 + atk * 3, 0], [3, -7], [-9, 0], [3, 7]], '#9333ea', '#e9d5ff', 1.5);
        poly(ctx, [[12 + atk * 3, 0], [3, -3.5], [-4, 0], [3, 3.5]], '#f3e8ff');
        for (let i = 0; i < 3; i++) {
          const a = t * 2.5 + i * 2.1;
          circle(ctx, Math.cos(a) * 12, Math.sin(a) * 12 + bob, 2, '#d8b4fe');
        }
        break;
      }
      case 'r10': { // Arpão
        rr(ctx, -6, -5, 16, 10, 3);
        ctx.fillStyle = '#134e4a';
        ctx.fill();
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        const ext = atk > 0 ? 4 : 0;
        ctx.strokeStyle = '#99f6e4';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(16 - ext, 0);
        ctx.stroke();
        poly(ctx, [[20 - ext, 0], [12 - ext, -5], [14 - ext, 0], [12 - ext, 5]], '#2dd4bf', '#fff', 1);
        break;
      }
      case 'e01': { // Tempestade
        ctx.save();
        ctx.rotate(-s.angle);
        ctx.translate(0, Math.sin(t*4) * 1.1);
        drawCloud(ctx, '#8c96c9', '#3c476c', '#252c49');
        poly(ctx, [[-4,1],[4,1],[0,7],[7,7],[-2,17+atk*3],[-1,10],[-7,10]], '#ffdf7f', '#554767', 1.1);
        textureLine(ctx, [[-11,7],[-13,12]], '#a9c9f1', 1.5);
        textureLine(ctx, [[12,8],[10,14]], '#a9c9f1', 1.4);
        ctx.restore();
        break;
      }
      case 'e02': { // Inferno
        rr(ctx, -4 - rec * 0.4, -5.5, 20, 11, 4);
        ctx.fillStyle = '#7c2d12';
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Flame maw
        poly(ctx, [[14, -5], [21 + atk * 4, 0], [14, 5]], '#f97316', '#fde047', 1.2);
        circle(ctx, -3, 0, 7, '#431407', '#f97316', 1.6);
        circle(ctx, -3, 0, 3.5, '#fde047');
        break;
      }
      case 'e03': { // Nevasca
        ctx.save();
        ctx.rotate(-s.angle);
        ctx.translate(0, -2);
        drawCloud(ctx, '#e0fbf8', '#709cc3', '#274865');
        for (const x of [-11,-5,2,11]) {
          const y = 8 + ((t * 8 + x + 14) % 8);
          circle(ctx, x, y, 1.4, '#e2f9fa', '#729fc6', 0.9);
        }
        textureLine(ctx, [[-10,8],[-6,7],[4,8],[9,6],[14,6]], '#badce8', 1.5);
        textureLine(ctx, [[-6,2],[-1,1],[7,2],[12,0]], '#eafcff', 1.4);
        ctx.restore();
        break;
      }
      case 'e04': { // Canhão Plasma
        rr(ctx, -5 - rec, -7, 22, 14, 5);
        ctx.fillStyle = '#4a044e';
        ctx.fill();
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        circle(ctx, 13 - rec, 0, 4.5 + atk * 2, '#f0abfc', '#fff', 1.2);
        circle(ctx, -3, 0, 6.5, '#701a75', '#d946ef', 1.5);
        break;
      }
      case 'l01': { // Dragão
        const flap = Math.sin(t * 6 + atk * 5) * 2.4;
        const ink = '#3f2635';
        const wing = material(ctx, 14, -14, '#f29176', '#a9495a');
        for (const side of [-1, 1]) {
          poly(ctx, [[0,0],[1,side*8],[-9,side*(16+flap)],[-7,side*9],[-15,side*12],[-12,side*5],[-7,side*2]], wing, ink, 1.3);
          textureLine(ctx, [[-3,side*3],[-4,side*8],[-9,side*(15+flap)]], '#ffd19b', 1.1);
          poly(ctx, [[0,side*3],[-6,side*8],[-2,side*3]], '#f6d99c', ink, 0.9);
        }
        textureLine(ctx, [[-3,0],[-12,1],[-15,-2],[-18,-2]], ink, 4.9);
        textureLine(ctx, [[-3,0],[-12,1],[-15,-2],[-18,-2]], '#bc665d', 2.8);
        poly(ctx, [[-9,-3],[-4,-6],[4,-6],[10,-4],[14,-4],[17,-1],[16,3],[9,4],[5,6],[-4,5],[-9,2]], material(ctx, 6, -6, '#f3a076', '#ae4f50'), ink, 1.4);
        poly(ctx, [[0,-4],[4,-6],[9,-4],[6,-1]], '#f1b07b', ink, 0.85);
        textureLine(ctx, [[9,2],[15,1]], '#733e48', 1.15);
        circle(ctx, 6, -2.8, 1.55, '#fff1a6', '#603542', 0.8);
        circle(ctx, 13, -1.5, 0.8, ink);
        break;
      }
      case 'l02': { // Trovão Rei
        ctx.save();
        ctx.rotate(-s.angle + t * 1.5);
        starPath(ctx, 0, 0, 8, 13, 8, 0);
        ctx.fillStyle = rgba('#fde047', 0.28);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
        poly(ctx, [[-6, 0], [4, -5], [2, -1], [17, 0], [2, 1], [4, 5]], '#fef08a', '#f59e0b', 1.2);
        circle(ctx, -3, 0, 6.5, '#78350f', '#fde047', 1.6);
        break;
      }
      case 'l04': { // Obliterator
        rr(ctx, -6 - rec, -8, 22, 6, 2);
        ctx.fillStyle = '#4c0519'; ctx.fill();
        ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.3; ctx.stroke();
        rr(ctx, -6 - rec, 2, 22, 6, 2);
        ctx.fillStyle = '#4c0519'; ctx.fill(); ctx.stroke();
        rr(ctx, -9, -7, 13, 14, 4);
        ctx.fillStyle = '#881337'; ctx.fill(); ctx.stroke();
        break;
      }
      case 'm01': { // Fênix
        const flap = Math.sin(t * 7 + atk * 4) * 2.2;
        const ink = '#572d43';
        const plumage = material(ctx, 15, -15, '#ffcf79', '#dc686c');
        for (const side of [-1, 1]) {
          poly(ctx, [[3,side*2],[1,side*7],[-9,side*(16+flap)],[-7,side*10],[-13,side*13],[-9,side*7],[-15,side*8],[-8,side*3],[-3,side*2]], plumage, ink, 1.25);
          textureLine(ctx, [[-3,side*3],[-6,side*8],[-9,side*(14+flap)]], '#ffe49d', 1.15);
          poly(ctx, [[-4,side],[-12,side*2],[-18,side*6],[-15,side*0.8],[-10,0]], '#ed7663', ink, 0.95);
        }
        poly(ctx, [[-11,0],[-3,-4],[3,-4],[7,-7],[12,-5],[13,-2],[10,3],[5,4],[-3,5]], plumage, ink, 1.25);
        poly(ctx, [[7,-6],[4,-11],[12,-8],[13,-4]], '#ee856b', ink, 0.9);
        poly(ctx, [[12,-4],[17,-2],[12,0]], '#ffd37b', ink, 1);
        circle(ctx, 10.2, -3.3, 1.2, '#fff3c3', ink, 0.7);
        break;
      }
      case 'm02': { // Leviatã
        const wave = Math.sin(t * 5) * 2.2;
        const ink = '#203b58';
        ctx.beginPath(); ctx.moveTo(9,1); ctx.bezierCurveTo(4,20,-20,15,-15,-1+wave);
        ctx.strokeStyle = ink; ctx.lineWidth = 9.8; ctx.stroke();
        ctx.strokeStyle = '#559ab3'; ctx.lineWidth = 6.6; ctx.stroke();
        ctx.strokeStyle = '#a2d6d0'; ctx.lineWidth = 2.1; ctx.stroke();
        poly(ctx, [[-15,-1+wave],[-18,-9+wave],[-14,-7+wave],[-9,-8+wave],[-10,-3+wave]], '#8dd0d5', ink, 1.15);
        poly(ctx, [[-3,-2],[0,-6],[4,-5],[5,-11],[10,-9],[12,-12],[13,-5],[17,-4],[18,1],[11,5],[4,6],[0,3]], material(ctx, 6, -11, '#a6ddd4', '#467d9d'), ink, 1.4);
        textureLine(ctx, [[6,2],[12,2],[16,-1]], '#d3eac7', 1.3);
        circle(ctx, 11, -3, 1.55, '#eaf3b8', ink, 0.85);
        break;
      }
      case 'm03': { // Vórtice
        ctx.save();
        ctx.rotate(-s.angle + t * 5);
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.strokeStyle = '#a78bfa';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(4, 0, 8, 0, Math.PI * 0.85);
          ctx.stroke();
        }
        circle(ctx, 0, 0, 5 + atk * 2, '#2e1065', '#ddd6fe', 1.5);
        ctx.restore();
        break;
      }
      case 'm04': { // Aniquilador
        rr(ctx, -6 - rec, -6.5, 25, 13, 3);
        ctx.fillStyle = '#450a0a';
        ctx.fill();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fca5a5';
        ctx.fillRect(2 - rec, -3, 14, 6);
        ngon(ctx, -4, 0, 6, 8, 0, '#7f1d1d', '#fca5a5', 1.4);
        break;
      }
      case 'ms01': { // Titan
        ctx.save();
        ctx.rotate(-s.angle);
        const stone = material(ctx, 13, -15, '#b7a795', '#686872');
        const ink = '#303143';
        poly(ctx, [[-11,-8],[-6,-13],[7,-12],[12,-6],[12,9],[6,14],[-7,14],[-12,8]], stone, ink, 1.5);
        for (const side of [-1, 1]) {
          const x = side * (13 + atk * 2);
          poly(ctx, [[x-4,1],[x+4,1],[x+6,7],[x+3,12],[x-3,12],[x-6,7]], stone, ink, 1.4);
          textureLine(ctx, [[x-4,6],[x+4,5],[x+4,8]], '#e1c1a1', 1.1);
        }
        poly(ctx, [[-7,-10],[-4,-17],[4,-17],[8,-11],[6,-4],[-6,-4]], stone, ink, 1.4);
        textureLine(ctx, [[-5,-10],[-2,-9],[0,-11],[2,-9],[5,-10]], '#aef1d5', 1.5);
        poly(ctx, [[0,-2],[4,3],[0,9],[-4,3]], '#77d6bf', ink, 1.05);
        textureLine(ctx, [[-7,2],[-7,6],[-5,10]], '#d8c3aa', 1.25);
        ctx.restore();
        break;
      }
      case 'ms02': { // Nexus Arcano
        ctx.save();
        ctx.rotate(-s.angle + t * 2.5);
        ngon(ctx, 0, 0, 4, 11, 0, rgba('#2dd4bf', 0.25), '#5eead4', 1.6);
        ngon(ctx, 0, 0, 4, 11, Math.PI / 4, rgba('#2dd4bf', 0.25), '#99f6e4', 1.4);
        circle(ctx, 0, 0, 4 + atk * 2, '#f0fdfa');
        ctx.restore();
        break;
      }
      case 'ms03': { // Glacialis
        ctx.save();
        ctx.rotate(-s.angle);
        ctx.translate(0, Math.sin(t*3)*1.2);
        const ice = material(ctx, 11, -15, '#e3f7ff', '#6189b4');
        const ink = '#273f62';
        poly(ctx, [[-16,-8],[-11,-11],[-7,-6],[-3,-13],[0,-17-atk*2],[4,-12],[7,-6],[12,-11],[16,-8],[13,7],[7,12],[-7,12],[-13,7]], ice, ink, 1.5);
        textureLine(ctx, [[-13,3],[-6,6],[6,6],[13,3]], '#e3f7ff', 2.25);
        textureLine(ctx, [[0,-15],[-1,-6],[-4,-2]], '#fbfbff', 1.15);
        poly(ctx, [[0,-4],[4,0],[0,5],[-4,0]], '#64b4df', ink, 1.1);
        ctx.restore();
        break;
      }
      case 'ms04': { // Solaris
        ctx.save();
        ctx.rotate(-s.angle + t * 1.8);
        starPath(ctx, 0, 0, 10, 14 + atk * 3, 8, 0);
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        circle(ctx, 0, 0, 6.5, '#fffbeb');
        ctx.restore();
        break;
      }
      case 'lg01': { // Apocalipse
        // Demonic horns + magma core
        poly(ctx, [[0, -6], [-10, -15], [5, -10]], '#dc2626', '#fb923c', 1.3);
        poly(ctx, [[0, 6], [-10, 15], [5, 10]], '#dc2626', '#fb923c', 1.3);
        poly(ctx, [[17, 0], [4, -7], [-7, 0], [4, 7]], '#ff4500', '#fde047', 1.5);
        circle(ctx, 2, 0, 4.5 + atk * 2, '#fef08a');
        break;
      }
      case 'lg02': { // Zero Absoluto
        ctx.save();
        ctx.rotate(-s.angle + Math.sin(t*2)*0.12);
        const ink = '#2f506f';
        const frost = material(ctx, 12, -12, '#def9fa', '#609dc0');
        poly(ctx, [[-9,-12],[9,-12],[8,-6],[3,0],[8,6],[9,12],[-9,12],[-8,6],[-3,0],[-8,-6]], frost, ink, 1.45);
        poly(ctx, [[-8,-9],[8,-9],[0,-1]], '#f2fcff', ink, 0.8);
        poly(ctx, [[-7,10],[0,5],[7,10]], '#b6eafa', ink, 0.85);
        textureLine(ctx, [[-12,-13],[12,-13]], '#a5d8ea', 2.5);
        textureLine(ctx, [[-12,13],[12,13]], '#a5d8ea', 2.5);
        circle(ctx, 0, ((t*8)%7)-1, 1.35, '#ffffff');
        textureLine(ctx, [[-14,-5],[-11,-2],[-14,0]], '#d5f3fa', 1.3);
        textureLine(ctx, [[14,2],[11,5],[14,8]], '#d5f3fa', 1.3);
        ctx.restore();
        break;
      }
      case 'lg04': { // Devorador
        const bite = Math.sin(t * 5 + atk * 6) * 0.25;
        ctx.save();
        ctx.rotate(-bite);
        poly(ctx, [[-4, -2], [15, -9], [8, -2]], '#7c3aed', '#e9d5ff', 1.3);
        ctx.restore();
        ctx.save();
        ctx.rotate(bite);
        poly(ctx, [[-4, 2], [15, 9], [8, 2]], '#7c3aed', '#e9d5ff', 1.3);
        ctx.restore();
        circle(ctx, -2, 0, 7, '#2e1065', '#c084fc', 1.5);
        circle(ctx, 2, 0, 3, '#f0abfc');
        break;
      }
      case 'lg05': { // Celestial
        ctx.save();
        ctx.rotate(-s.angle);
        const group = [[-11,5],[-6,0],[-3,9],[5,4],[5,-5],[10,-11]];
        circle(ctx, 0, 0, 13, material(ctx, 12, -13, '#746593', '#393357'), '#bd98d2', 1.5);
        textureLine(ctx, group, '#d9c2e5', 1);
        for (const [x,y] of group) circle(ctx, x, y, 1.85, '#fbecf6', '#805a96', 0.6);
        starPath(ctx, 10, -11, 4, 4.5+atk*2, 1.6, Math.sin(t)*0.2);
        ctx.fillStyle = '#ffe9cb'; ctx.fill();
        ctx.restore();
        break;
      }
      case 's01': { // Vazio
        ctx.save();
        ctx.rotate(-s.angle + t * 3);
        circle(ctx, 0, 0, 12.5, null, '#c026d3', 2.2);
        circle(ctx, 0, 0, 7.5 + atk * 2, '#020617', '#f0abfc', 1.4);
        for (let i = 0; i < 3; i++) {
          const a = i * 2.09;
          circle(ctx, Math.cos(a) * 12.5, Math.sin(a) * 12.5, 2, '#f5d0fe');
        }
        ctx.restore();
        break;
      }
      case 's02': { // Supernova
        ctx.save();
        ctx.rotate(-s.angle + t * 2.4);
        starPath(ctx, 0, 0, 12, 14 + atk * 4, 6, 0);
        ctx.fillStyle = '#ff6b6b';
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        circle(ctx, 0, 0, 6, '#fff');
        ctx.restore();
        break;
      }
      case 's03': { // Eternidade
        ctx.save();
        ctx.rotate(-s.angle);
        // Infinity symbol
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-5.5, 0, 5.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(5.5, 0, 5.5, 0, Math.PI * 2);
        ctx.stroke();
        const px = Math.cos(t * 5) * 11;
        const py = Math.sin(t * 10) * 5.5;
        circle(ctx, px, py, 2.5, '#fff');
        ctx.restore();
        break;
      }
      case 's05': { // Genesis
        ctx.save();
        ctx.rotate(-s.angle);
        circle(ctx, 0, 0, 11, material(ctx, 11, -11, '#70b8c8', '#435781'), '#213c57', 1.45);
        poly(ctx, [[-8,-5],[-3,-8],[0,-6],[-2,-3],[2,-1],[1,3],[-3,6],[-4,2],[-7,0]], '#a1bb72', '#4c7b67', 0.95);
        poly(ctx, [[5,-5],[8,-4],[9,2],[6,5],[4,2],[6,0],[3,-3]], '#85ac70', '#4c7b67', 0.85);
        ctx.beginPath(); ctx.ellipse(0, 0, 15, 5, -0.46, 0, Math.PI);
        ctx.strokeStyle = '#e7c68a'; ctx.lineWidth = 1.2; ctx.stroke();
        const orbit = t * 2.6;
        circle(ctx, Math.cos(orbit) * 14, Math.sin(orbit) * 14, 2.8, '#dbad7d', '#69536d', 0.8);
        ctx.restore();
        break;
      }
      case 'd01': { // Onipotente
        ctx.save();
        ctx.rotate(-s.angle);
        circle(ctx, 0, 0, 14, null, '#fde047', 1.6);
        starPath(ctx, 0, 0, 6, 13, 6, t * 1.6);
        ctx.fillStyle = rgba('#fde047', 0.45);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        // Eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        circle(ctx, 0, 0, 2.3, '#f59e0b');
        ctx.restore();
        break;
      }
      case 'd03': { // Juízo Final
        // Crossed flaming sword + scales
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -11); ctx.lineTo(0, 11);
        ctx.stroke();
        poly(ctx, [[-8, 0], [18 + atk * 4, 0], [13, -4], [13, 4]], '#fefce8', '#f59e0b', 1.3);
        circle(ctx, 0, -11, 2.5, '#fef08a');
        circle(ctx, 0, 11, 2.5, '#fef08a');
        break;
      }
      case 'd04': { // Infinito
        ctx.save();
        ctx.rotate(-s.angle);
        ngon(ctx, 0, 0, 4, 12, t * 2, rgba('#e0e7ff', 0.25), '#e0e7ff', 1.5);
        ngon(ctx, 0, 0, 4, 7.5, -t * 3, rgba('#818cf8', 0.45), '#fff', 1.3);
        circle(ctx, 0, 0, 3 + atk * 2, '#fff');
        ctx.restore();
        break;
      }
      case 'd05': { // Ômega
        ctx.save();
        ctx.rotate(-s.angle);
        const flap = Math.sin(t * 4) * 2;
        poly(ctx, [[-4, -3], [-16, -15 - flap], [2, -9]], '#fca5a5', '#fde047', 1.2);
        poly(ctx, [[-4, 3], [-16, 15 + flap], [2, 9]], '#fca5a5', '#fde047', 1.2);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 18px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Ω', 0, 1);
        ctx.restore();
        break;
      }
      case 'cel01': { // Aurora Celestial
        ctx.save();
        ctx.rotate(-s.angle);
        const sw = Math.sin(t * 3) * 2;
        ctx.strokeStyle = '#a5f3fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 12, -1 + sw * 0.1, 1.5 + sw * 0.1);
        ctx.stroke();
        ctx.strokeStyle = '#f0abfc';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 2.2 - sw * 0.1, 4.8 - sw * 0.1);
        ctx.stroke();
        starPath(ctx, 0, 0, 5, 8 + atk * 2, 3.5, t * 1.4);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.restore();
        break;
      }
      default: {
        rr(ctx, 0, -4, 18, 8, 4);
        ctx.fillStyle = c; ctx.fill();
        circle(ctx, 0, 0, 7, '#0b1020', c, 2);
      }
    }
  }

  function drawTowerBody(ctx, def, pose) {
    const figure = TOWER_FIGURES[def.id];
    if (figure) drawTowerFigure(ctx, figure, pose);
    else drawTurret(ctx, def, pose);
  }

  function drawEvolutionInlay(ctx, def, style, evolution) {
    const intensity = 1 - 1 / (1 + evolution * 0.34);
    const [light, shade, edge] = BASE_MATERIALS[style];
    const glow = ctx.createRadialGradient(0, 1, 4, 0, 1, 17 + 5 * intensity);
    glow.addColorStop(0, rgba(def.color, 0.25 + 0.55 * intensity));
    glow.addColorStop(1, rgba(def.color, 0));
    circle(ctx, 0, 1, 17 + 5 * intensity, glow);
    poly(ctx, [[-15,5],[-10,10],[10,10],[15,5],[13,9],[9,13],[-9,13],[-13,9]],
      material(ctx, 13, 5, light, shade), edge, 0.8);
    const marks = Number(def.id.slice(-2)) || 1;
    for (let i = 0; i < marks; i++) {
      const x = (i - (marks - 1) * 0.5) * 3.7;
      textureLine(ctx, [[x - 1,12],[x,10],[x + 1,11]], rgba(def.color, 0.55 + 0.45 * intensity), 0.9 + intensity);
    }
    return intensity;
  }

  function drawBattlefield(ctx, def, state) {
    if (def.workshop) {
      WorkshopArt.figure(ctx, def, state);
      return;
    }
    const s = state || {};
    const rarities = typeof RARITIES === 'undefined' ? global.RARITIES : RARITIES;
    const rar = (rarities && rarities[def.rarity]) || { color: '#9ca3af' };
    const t = s.t || 0;
    const atk = s.atk || 0;
    const angle = s.angle != null ? s.angle : -Math.PI / 2;

    ctx.save();
    if (s.alpha != null) ctx.globalAlpha = s.alpha;

    // Subtle rarity aura for higher rarities
    if (!s.isPreview && s.visuals !== false && rar.order >= 3) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      circle(ctx, 0, 0, 19 + pulse * 2, rgba(rar.color, 0.08 + rar.order * 0.015));
    }

    const base = def.parents ? def.parents[0] : def;
    const partner = def.parents?.[1];
    const style = BASE_STYLE[base.id] || 'stone';
    const pose = { t, atk, angle, rarColor: rar.color };
    drawFoundation(ctx, style, rar.color);
    ctx.save();
    if (s.evolution) {
      const intensity = drawEvolutionInlay(ctx, def, style, s.evolution);
      if (s.visuals !== false) {
        ctx.shadowColor = rgba(def.color, 0.37 + 0.60 * intensity);
        ctx.shadowBlur = 2 + 9 * intensity;
      }
    }
    if (partner) {
      ctx.translate(2, 0);
      if (s.attackStyle === 1) pose.atk = 0;
    }
    drawTowerBody(ctx, base, pose);
    ctx.restore();

    if (partner) {
      const [light, shade, edge] = BASE_MATERIALS[BASE_STYLE[partner.id] || 'stone'];
      const active = s.attackStyle === 1 ? atk : 0;
      poly(ctx, [[-17,2],[-11,0],[-6,4],[-6,9],[-11,13],[-17,9]], material(ctx, 13, 0, light, shade), '#111827', 1.2);
      textureLine(ctx, [[-17,5],[-11,9],[-7,7]], partner.color, 1 + active);
      circle(ctx, -13, 10, 1.4 + active * 0.6, partner.color, edge, 0.7);
      ctx.save();
      ctx.translate(-11, 4);
      ctx.scale(0.40, 0.40);
      drawTowerBody(ctx, partner, { t, atk: active, angle, rarColor: rar.color });
      ctx.restore();
    }
    ctx.restore();
  }

  /* ========================================================================
   *  Cute Deck Card Vignette Animations (all 60 towers)
   * ====================================================================== */

  const DECK_BG = {
    wood: ['#172a1c', '#0e1b13'],
    stone: ['#1c2538', '#111827'],
    iron: ['#1e2631', '#10161d'],
    frost: ['#0c253c', '#081728'],
    magma: ['#2b130f', '#170a09'],
    arcane: ['#1f163b', '#110d24'],
    void: ['#14091f', '#09040f'],
    divine: ['#2b220f', '#171208'],
    swamp: ['#0b2626', '#061617'],
    royal: ['#2c1c0b', '#160e06']
  };

  function drawDeckStageBg(ctx, def, w, h, t) {
    const style = BASE_STYLE[def.parents?.[0].id ?? def.id] || 'stone';
    const pal = DECK_BG[style] || DECK_BG.stone;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, pal[0]);
    g.addColorStop(1, pal[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle ground horizon & ambient motes
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    for (let i = 0; i < 5; i++) {
      const sx = ((i * 37 + t * 8) % w);
      const sy = 10 + ((i * 23) % (h * 0.55));
      circle(ctx, sx, sy, 1.2, rgba(def.color, 0.25));
    }
  }

  function drawHeart(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s * 1.1, -s * 0.45, -s * 0.55, -s * 1.2, 0, -s * 0.4);
    ctx.bezierCurveTo(s * 0.55, -s * 1.2, s * 1.1, -s * 0.45, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawCuteTower(ctx, def, tx, ty, bounce, t, atk, angle, skin) {
    ctx.save();
    ctx.translate(tx, ty + bounce);
    ctx.scale(1.15, 1.15);
    drawBattlefield(ctx, skin?.def ?? def, { t, atk, angle, evolution: skin?.evolution, attackStyle: skin?.attackStyle });
    ctx.restore();
  }

  function drawDeckDemo(ctx, def, w, h, t, hp, hov, skin) {
    const id = def.id;
    const tx = 40;
    const ty = h * 0.56;
    const rx = w - 32;
    const ry = h * 0.58;
    const demoA = hov ? hp : 0;
    const bounce = hov ? Math.sin(t * 7.5) * 1.6 : 0;
    let aimAngle = -0.06;
    let atkPulse = 0;

    if (!hov) {
      drawCuteTower(ctx, def, tx, ty, 0, 0.2, 0, -0.15);
      // Subtle static idle cue on right
      ctx.save();
      ctx.globalAlpha = 0.25;
      starPath(ctx, rx, ry - 4, 4, 6, 2.5, 0.4);
      ctx.fillStyle = def.color;
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.globalAlpha = demoA;

    switch (id) {
      case 'c01': { // Arqueiro: 3 rapid cute feathered arrows + tiny hearts
        const p = (t * 2.1) % 1;
        atkPulse = p < 0.3 ? 1 - p * 3.3 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.85);
        for (let i = 0; i < 2; i++) {
          const q = (t * 2.1 + i * 0.5) % 1;
          const ax = tx + 16 + q * (rx - tx - 20);
          const ay = ty + (i === 0 ? -4 : 3);
          ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(ax - 7, ay); ctx.lineTo(ax + 5, ay); ctx.stroke();
          poly(ctx, [[ax + 7, ay], [ax + 2, ay - 2.5], [ax + 2, ay + 2.5]], '#4ade80');
        }
        if (p > 0.8) drawHeart(ctx, rx, ry - 18 - (p - 0.8) * 30, 5, '#4ade80');
        break;
      }
      case 'c02': { // Lanceiro: hops forward & pokes slime with cute star sparks!
        const p = (t * 1.8) % 1;
        atkPulse = Math.sin(p * Math.PI);
        const hop = p < 0.5 ? Math.sin(p * 2 * Math.PI) * 7 : 0;
        drawCuteSlime(ctx, rx - 14, ry + 4, 10, '#86efac', p > 0.4 && p < 0.75 ? 'dizzy' : 'happy', t);
        if (p > 0.35 && p < 0.7) {
          starPath(ctx, rx - 24, ry, 5, 8, 3, t * 5);
          ctx.fillStyle = '#fef08a'; ctx.fill();
        }
        drawCuteTower(ctx, def, tx + hop, ty, bounce, t, atkPulse, 0);
        ctx.restore();
        return;
      }
      case 'c03': { // Besteiro: monocle glint + crisp long-range bullseye bolt!
        const p = (t * 1.1) % 1;
        atkPulse = p > 0.45 && p < 0.65 ? 1 - (p - 0.45) * 5 : 0;
        if (p < 0.45) {
          circle(ctx, tx + 6, ty - 14, 4, 'rgba(163,230,53,0.3)', '#fef08a', 1.4);
        }
        drawCuteTarget(ctx, rx, ry, 10.5, p > 0.82);
        if (p >= 0.45) {
          const u = (p - 0.45) / 0.55;
          const bx = tx + 16 + u * (rx - tx - 18);
          ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(bx - 10, ty); ctx.lineTo(bx + 6, ty); ctx.stroke();
        }
        break;
      }
      case 'c04': { // Estilingue: bouncy pebbles go boing-boing off slime!
        const p = (t * 2.4) % 1;
        atkPulse = p < 0.3 ? 1 - p * 3.3 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 9.5, '#bef264', p > 0.65 ? 'dizzy' : 'happy', t);
        const px = p < 0.7 ? tx + 14 + (p / 0.7) * (rx - tx - 18) : rx - (p - 0.7) * 50;
        const py = p < 0.7 ? ty - Math.sin((p / 0.7) * Math.PI) * 14 : ry - Math.sin(((p - 0.7) / 0.3) * Math.PI) * 18;
        circle(ctx, px, py, 3.5, '#d6d3d1', '#57534e', 1);
        break;
      }
      case 'c05': { // Guarda: proud shield bash & sword wave!
        const p = (t * 1.4) % 1;
        atkPulse = Math.sin(p * Math.PI);
        drawCuteSlime(ctx, rx - 8, ry + 4, 10, '#d9f99d', p > 0.5 ? 'dizzy' : 'happy', t);
        if (p > 0.35) {
          const wx = tx + 18 + ((p - 0.35) / 0.65) * 46;
          ctx.strokeStyle = '#fef9c3'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(wx - 10, ty, 12, -0.8, 0.8); ctx.stroke();
        }
        break;
      }
      case 'c06': { // Dardo: puffs cheeks & sprays colorful rapid darts!
        const p = (t * 2.8) % 1;
        atkPulse = p < 0.25 ? 1 : 0;
        drawCuteTarget(ctx, rx, ry, 9.5, p > 0.8);
        const colors = ['#6ee7b7', '#fde047', '#f472b6'];
        for (let i = 0; i < 3; i++) {
          const q = (t * 2.8 + i * 0.33) % 1;
          const dx = tx + 16 + q * (rx - tx - 20);
          ctx.fillStyle = colors[i];
          ctx.fillRect(dx - 4, ty + (i - 1) * 4 - 1, 8, 2);
        }
        break;
      }
      case 'c07': { // Pedreira: catapult lobs chunky boulder -> bonk + pebbles!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.25 ? 1 - p * 4 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#a8a29e', p > 0.78 ? 'dizzy' : 'happy', t);
        if (p < 0.78) {
          const u = p / 0.78;
          circle(ctx, tx + 12 + u * (rx - tx - 14), ty - Math.sin(u * Math.PI) * 28, 6, '#78716c', '#d6d3d1', 1.2);
        } else {
          const ex = (p - 0.78) / 0.22;
          for (let i = -1; i <= 1; i++) {
            circle(ctx, rx + i * ex * 16, ry - ex * 14, 2.6, '#a8a29e');
          }
          circle(ctx, rx, ry, 8 + ex * 16, null, '#d6d3d1', 2);
        }
        break;
      }
      case 'c08': { // Vigia: sweeps searchlight beam, spots sneaky slime (!), zaps!
        const sweep = Math.sin(t * 2.6) * 0.35;
        aimAngle = sweep;
        const spotted = Math.abs(sweep) < 0.14;
        atkPulse = spotted ? 1 : 0;
        ctx.fillStyle = rgba('#93c5fd', spotted ? 0.35 : 0.18);
        ctx.beginPath();
        ctx.moveTo(tx + 10, ty);
        ctx.lineTo(rx + 12, ty + Math.sin(sweep) * 50 - 14);
        ctx.lineTo(rx + 12, ty + Math.sin(sweep) * 50 + 14);
        ctx.closePath();
        ctx.fill();
        drawCuteSlime(ctx, rx, ry + 4, 9.5, '#93c5fd', spotted ? 'dizzy' : 'happy', t);
        if (spotted) {
          ctx.fillStyle = '#fde047'; ctx.font = 'bold 12px sans-serif';
          ctx.fillText('!', rx - 2, ry - 14);
        }
        break;
      }
      case 'c09': { // Caçador: paw-tracks glow, crisp ruby shot + leaf flutter!
        const p = (t * 1.5) % 1;
        atkPulse = p < 0.25 ? 1 - p * 4 : 0;
        for (let i = 0; i < 3; i++) {
          circle(ctx, tx + 32 + i * 18, ry + 11, 2, 'rgba(252,165,165,0.45)');
        }
        drawCuteTarget(ctx, rx, ry, 10, p > 0.8);
        const px = tx + 16 + p * (rx - tx - 20);
        circle(ctx, px, ty, 3.8, '#fca5a5', '#fff', 1);
        break;
      }
      case 'c10': { // Martelo: heavy BONK with shockwave & dizzy stars!
        const p = (t * 1.2) % 1;
        atkPulse = p > 0.45 && p < 0.7 ? 1 : 0;
        const slam = p > 0.5 && p < 0.85;
        drawCuteSlime(ctx, rx - 10, ry + 4, 11, '#cbd5e1', slam ? 'dizzy' : 'happy', t);
        if (slam) {
          const u = (p - 0.5) / 0.35;
          circle(ctx, rx - 10, ry + 6, 8 + u * 22, null, '#e2e8f0', 2.4);
          ctx.fillStyle = '#fde047'; ctx.font = 'bold 9px sans-serif';
          ctx.fillText('BONK!', rx - 26, ry - 15);
        }
        break;
      }
      case 'r01': { // Canhão: puffs cute O-smoke ring + fiery boom!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.28 ? 1 - p * 3.5 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#94a3b8', p > 0.78 ? 'dizzy' : 'happy', t);
        if (p < 0.35) {
          circle(ctx, tx + 20 + p * 30, ty - p * 12, 4 + p * 12, null, 'rgba(226,232,240,0.65)', 1.8);
        }
        if (p < 0.78) {
          circle(ctx, tx + 16 + (p / 0.78) * (rx - tx - 20), ty, 5.5, '#1e293b', '#fb923c', 1.4);
        } else {
          const ex = (p - 0.78) / 0.22;
          circle(ctx, rx, ry, 8 + ex * 20, rgba('#fb923c', 0.4 * (1 - ex)), '#fde047', 2.5);
        }
        break;
      }
      case 'r02': { // Gelo: blows frosty snowflakes turning slime into ice cube!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        const frozen = p > 0.5;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, frozen ? '#7dd3fc' : '#f472b6', frozen ? 'frozen' : 'happy', frozen ? 0 : t);
        if (frozen) {
          rr(ctx, rx - 13, ry - 10, 26, 22, 4);
          ctx.fillStyle = 'rgba(186,230,253,0.35)'; ctx.fill();
          ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.5; ctx.stroke();
        } else {
          const sx = tx + 16 + (p / 0.5) * (rx - tx - 20);
          starPath(ctx, sx, ty, 6, 5.5, 2, t * 4);
          ctx.fillStyle = '#bae6fd'; ctx.fill();
        }
        break;
      }
      case 'r03': { // Balestra Dupla: fires parallel twin blue bolts!
        const p = (t * 1.7) % 1;
        atkPulse = p < 0.25 ? 1 - p * 4 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.85);
        const bx = tx + 16 + p * (rx - tx - 20);
        for (const oy of [-4, 4]) {
          ctx.fillStyle = '#60a5fa';
          ctx.fillRect(bx - 6, ty + oy - 1.5, 11, 3);
        }
        break;
      }
      case 'r04': { // Fogo Rápido: spinning minigun goes BRRRT!
        const p = (t * 3.6) % 1;
        atkPulse = 0.6 + 0.4 * Math.sin(t * 28);
        drawCuteTarget(ctx, rx, ry, 9.5, p > 0.75);
        for (let i = 0; i < 4; i++) {
          const q = (t * 3.6 + i * 0.25) % 1;
          const bx = tx + 18 + q * (rx - tx - 22);
          ctx.fillStyle = '#fca5a5';
          ctx.fillRect(bx - 5, ty + Math.sin(i * 2) * 3 - 1, 9, 2);
        }
        break;
      }
      case 'r05': { // Morteiro: lobs whistling shell sky-high then KABOOM!
        const p = (t * 0.95) % 1;
        atkPulse = p < 0.25 ? 1 - p * 4 : 0;
        aimAngle = -0.5;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#fbbf24', p > 0.8 ? 'dizzy' : 'happy', t);
        if (p < 0.8) {
          const u = p / 0.8;
          const mx = tx + 12 + u * (rx - tx - 14);
          const my = ty - Math.sin(u * Math.PI) * 36;
          circle(ctx, mx, my, 5, '#78350f', '#fde047', 1.5);
        } else {
          const ex = (p - 0.8) / 0.2;
          circle(ctx, rx, ry, 10 + ex * 24, rgba('#fbbf24', 0.4 * (1 - ex)), '#f97316', 2.8);
        }
        break;
      }
      case 'r06': { // Veneno: cauldron burps green bubbles turning slime woozy!
        const p = (t * 1.2) % 1;
        atkPulse = p < 0.25 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#4ade80', p > 0.65 ? 'dizzy' : 'happy', t);
        if (p < 0.7) {
          const bx = tx + 14 + (p / 0.7) * (rx - tx - 18);
          circle(ctx, bx, ty - Math.sin((p / 0.7) * Math.PI) * 14, 5, '#22c55e', '#bbf7d0', 1.3);
        } else {
          for (let i = 0; i < 3; i++) {
            circle(ctx, rx + (i - 1) * 9, ry - 12 - ((p - 0.7) * 40), 3, '#86efac');
          }
        }
        break;
      }
      case 'r07': { // Tesla: cute cyan lightning hops across 3 slimes!
        const p = (t * 1.5) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 36, ry - 12], [rx - 14, ry + 9], [rx + 6, ry - 10]];
        for (let i = 0; i < 3; i++) drawCuteSlime(ctx, pts[i][0], pts[i][1], 7, '#22d3ee', p < 0.45 ? 'dizzy' : 'happy', t + i);
        if (p < 0.45) {
          ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.2;
          bolt(ctx, tx + 12, ty, pts[0][0], pts[0][1], 4, 4, t * 20); ctx.stroke();
          bolt(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 3, 4, t * 22); ctx.stroke();
          bolt(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], 3, 4, t * 24); ctx.stroke();
        }
        break;
      }
      case 'r08': { // Lâmina: ninja spins & flings gleaming shurikens!
        const p = (t * 1.7) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.8);
        const sx = tx + 14 + p * (rx - tx - 18);
        ctx.save();
        ctx.translate(sx, ty);
        ctx.rotate(t * 20);
        starPath(ctx, 0, 0, 4, 7, 2.2, 0);
        ctx.fillStyle = '#f8fafc'; ctx.fill();
        ctx.restore();
        break;
      }
      case 'r09': { // Cristal: floating prism charges & zaps purple beam!
        const p = (t * 1.4) % 1;
        atkPulse = p > 0.45 && p < 0.75 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#c084fc', p > 0.5 && p < 0.8 ? 'dizzy' : 'happy', t);
        if (p > 0.45 && p < 0.75) {
          ctx.strokeStyle = '#e9d5ff'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(tx + 14, ty); ctx.lineTo(rx, ry); ctx.stroke();
          ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2;
          ctx.stroke();
        }
        break;
      }
      case 'r10': { // Arpão: fires tethered harpoon & tugs slime playfully!
        const p = (t * 1.3) % 1;
        const ext = p < 0.45 ? p / 0.45 : (1 - (p - 0.45) / 0.55);
        const hx = tx + 16 + ext * (rx - tx - 26);
        const sx = p >= 0.45 ? hx + 7 : rx - 4;
        drawCuteSlime(ctx, sx, ry + 4, 10, '#2dd4bf', p >= 0.45 ? 'dizzy' : 'happy', t);
        ctx.strokeStyle = '#99f6e4'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx + 12, ty); ctx.lineTo(hx, ty); ctx.stroke();
        poly(ctx, [[hx + 5, ty], [hx - 3, ty - 4], [hx - 3, ty + 4]], '#2dd4bf');
        break;
      }
      case 'r11': { // Fazenda de Ouro: spinning windmill popping bouncy coins!
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.95 + i * 0.33) % 1;
          const cx = tx + 32 + i * 24;
          const cy = ty - Math.sin(p * Math.PI) * 28;
          circle(ctx, cx, cy, 7.5, '#facc15', '#92400e', 1.4);
          ctx.fillStyle = '#78350f'; ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('$', cx, cy + 0.5);
        }
        ctx.fillStyle = '#fde047'; ctx.font = 'bold 10px Segoe UI, sans-serif';
        ctx.fillText('+25 ouro!', rx - 8, 16);
        drawCuteTower(ctx, def, tx, ty, bounce, t, 0, 0);
        ctx.restore();
        return;
      }
      case 'r12': { // Bandeira de Guerra: waves & cheers 2 bouncing mini allies!
        const pulse = (t * 1.4) % 1;
        circle(ctx, tx, ty, 16 + pulse * 56, null, rgba('#f472b6', 1 - pulse), 2);
        for (let i = 0; i < 2; i++) {
          const ax = w - 58 + i * 32;
          const ay = ty + 6 - Math.abs(Math.sin(t * 7 + i)) * 6;
          circle(ctx, ax, ay, 8, '#334155', '#7fe3b5', 1.5);
          ctx.fillStyle = '#7fe3b5'; ctx.font = 'bold 8.5px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('▲ATK', ax, ay - 13);
        }
        drawCuteTower(ctx, def, tx, ty, bounce, t, 0, 0);
        ctx.restore();
        return;
      }
      case 'r13': { // Pantano: lily ripples lull slime into cozy zzz sleepwalk!
        const p = (t * 1.1) % 1;
        circle(ctx, tx, ty, 14 + p * 52, null, rgba('#22d3ee', (1 - p) * 0.7), 2);
        const sx = rx - 14 + Math.sin(t * 1.4) * 7;
        drawCuteSlime(ctx, sx, ry + 4, 10, '#38bdf8', 'sleepy', t * 0.35);
        ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 9px Segoe UI, sans-serif';
        ctx.fillText('zzz', sx + 10, ry - 10 - (t * 8 % 8));
        drawCuteTower(ctx, def, tx, ty, bounce, t, 0, 0);
        ctx.restore();
        return;
      }
      case 'e01': { // Tempestade: storm cloud zaps 3 slimes with indigo zigzags!
        const p = (t * 1.6) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 36, ry - 12], [rx - 14, ry + 10], [rx + 6, ry - 8]];
        for (let i = 0; i < 3; i++) drawCuteSlime(ctx, pts[i][0], pts[i][1], 7.5, '#818cf8', p < 0.5 ? 'dizzy' : 'happy', t + i);
        if (p < 0.5) {
          ctx.strokeStyle = '#a5b4fc'; ctx.lineWidth = 2.4;
          bolt(ctx, tx + 14, ty, pts[0][0], pts[0][1], 4, 5, t * 18); ctx.stroke();
          bolt(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 3, 4, t * 20); ctx.stroke();
          bolt(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], 3, 4, t * 22); ctx.stroke();
        }
        break;
      }
      case 'e02': { // Inferno: sneezes fiery flame jet roasting slime!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.45 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, p > 0.35 ? '#fb923c' : '#94a3b8', p > 0.35 ? 'dizzy' : 'happy', t);
        if (p < 0.55) {
          ctx.fillStyle = rgba('#f97316', 0.6);
          ctx.beginPath(); ctx.moveTo(tx + 14, ty); ctx.lineTo(rx, ry - 12); ctx.lineTo(rx, ry + 12); ctx.closePath(); ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
          circle(ctx, rx + (i - 1) * 8, ry - 10 - ((t * 18 + i * 5) % 14), 2.5, '#fde047');
        }
        break;
      }
      case 'e03': { // Nevasca: shakes snowstorm freezing 2 slimes into popsicles!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        const fz = p > 0.45;
        for (let i = 0; i < 2; i++) {
          const sx = rx - 24 + i * 24;
          drawCuteSlime(ctx, sx, ry + 4, 8.5, fz ? '#bae6fd' : '#f472b6', fz ? 'frozen' : 'happy', fz ? 0 : t + i);
          if (fz) {
            rr(ctx, sx - 10, ry - 7, 20, 19, 3);
            ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.3; ctx.stroke();
          }
        }
        for (let i = 0; i < 5; i++) {
          circle(ctx, ((t * 40 + i * 31) % w), ((t * 25 + i * 19) % h), 1.8, '#e0f2fe');
        }
        break;
      }
      case 'e04': { // Canhão Plasma: charges pink coils & blasts plasma nova!
        const p = (t * 1.1) % 1;
        atkPulse = p > 0.35 && p < 0.65 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#d946ef', p > 0.72 ? 'dizzy' : 'happy', t);
        if (p < 0.4) {
          circle(ctx, tx + 16, ty, p * 20, rgba('#f0abfc', 0.45), '#d946ef', 1.5);
        } else if (p < 0.75) {
          const u = (p - 0.4) / 0.35;
          circle(ctx, tx + 16 + u * (rx - tx - 18), ty, 7, '#f0abfc', '#fff', 1.5);
        } else {
          const u = (p - 0.75) / 0.25;
          circle(ctx, rx, ry, 8 + u * 22, null, '#e879f9', 3);
        }
        break;
      }
      case 'e05': { // Sentinela: holographic reticle lock-on + emerald rail beam!
        const p = (t * 1.4) % 1;
        atkPulse = p > 0.5 && p < 0.7 ? 1 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.55 && p < 0.75);
        if (p < 0.5) {
          ngon(ctx, rx, ry, 3, 16 - p * 12, t * 4, null, '#34d399', 1.4);
        } else if (p < 0.7) {
          ctx.strokeStyle = '#6ee7b7'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(tx + 16, ty); ctx.lineTo(rx, ry); ctx.stroke();
        }
        break;
      }
      case 'l01': { // Dragão: cute wings flap + heart-warming fire breath!
        const p = (t * 1.3) % 1;
        atkPulse = p < 0.5 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#ef4444', p > 0.45 ? 'dizzy' : 'happy', t);
        if (p < 0.55) {
          for (let i = 0; i < 4; i++) {
            const u = (p / 0.55) * (0.4 + i * 0.2);
            circle(ctx, tx + 18 + u * (rx - tx - 22), ty + Math.sin(t * 14 + i) * 4, 5 - i * 0.8, i % 2 ? '#fde047' : '#ef4444');
          }
        }
        break;
      }
      case 'l02': { // Trovão Rei: golden scepter calls 4-target royal thunder!
        const p = (t * 1.3) % 1;
        atkPulse = p < 0.45 ? 1 : 0;
        const pts = [[rx - 40, ry - 12], [rx - 22, ry + 10], [rx - 6, ry - 12], [rx + 10, ry + 8]];
        for (let i = 0; i < 4; i++) drawCuteSlime(ctx, pts[i][0], pts[i][1], 6.5, '#fde047', p < 0.5 ? 'dizzy' : 'happy', t + i);
        if (p < 0.5) {
          ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.2;
          bolt(ctx, tx + 12, ty, pts[0][0], pts[0][1], 3, 4, t * 18); ctx.stroke();
          for (let i = 0; i < 3; i++) {
            bolt(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3, 4, t * 20 + i); ctx.stroke();
          }
        }
        break;
      }
      case 'l03': { // Cronomante: spins clock hands & puts slime in slow-mo bubble!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        circle(ctx, rx, ry, 18, rgba('#a78bfa', 0.2), '#c4b5fd', 1.5);
        drawCuteSlime(ctx, rx, ry + 4, 10, '#a78bfa', 'sleepy', t * 0.25);
        ctx.fillStyle = '#ddd6fe'; ctx.font = 'bold 9px sans-serif';
        ctx.fillText('0.25x', rx - 12, ry - 20);
        break;
      }
      case 'l04': { // Obliterator: twin barrels fire mega rocket -> huge BOOM!
        const p = (t * 1.0) % 1;
        atkPulse = p < 0.25 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 11, '#f43f5e', p > 0.7 ? 'dizzy' : 'happy', t);
        if (p < 0.7) {
          const rxp = tx + 16 + (p / 0.7) * (rx - tx - 20);
          rr(ctx, rxp - 6, ty - 4, 12, 8, 3);
          ctx.fillStyle = '#f43f5e'; ctx.fill();
        } else {
          const ex = (p - 0.7) / 0.3;
          circle(ctx, rx, ry, 10 + ex * 26, rgba('#f43f5e', 0.45 * (1 - ex)), '#fde047', 3);
        }
        break;
      }
      case 'l05': { // Caçador Sombrio: glowing shadow eyes + silent piercing beam!
        const p = (t * 1.3) % 1;
        atkPulse = p > 0.4 && p < 0.65 ? 1 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.45 && p < 0.65);
        if (p > 0.4 && p < 0.65) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(tx + 18, ty); ctx.lineTo(rx, ry); ctx.stroke();
        }
        break;
      }
      case 'm01': { // Fênix: graceful rebirth flame loop + warm rose sparkles!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#fb7185', p > 0.65 ? 'dizzy' : 'happy', t);
        const fx = tx + 16 + p * (rx - tx - 18);
        const fy = ty - Math.sin(p * Math.PI * 2) * 14;
        starPath(ctx, fx, fy, 4, 7, 3, t * 6);
        ctx.fillStyle = '#fde047'; ctx.fill();
        break;
      }
      case 'm02': { // Leviatã: crashes a frosty tidal wave over slime!
        const p = (t * 1.2) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#0ea5e9', p > 0.55 ? 'frozen' : 'happy', t);
        const wx = tx + 16 + p * (rx - tx - 12);
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(wx - 10, ry, 14, -1.1, 0.9); ctx.stroke();
        break;
      }
      case 'm03': { // Vórtice: cosmic whirlpool pulls in tiny stars & slimes!
        const p = (t * 1.3) % 1;
        atkPulse = 0.5 + 0.5 * Math.sin(t * 8);
        const pull = (1 - p) * 26;
        drawCuteSlime(ctx, rx - 14 - (1 - pull / 26) * 10, ry + 4, 9.5, '#8b5cf6', 'dizzy', t);
        circle(ctx, rx - 18, ry, 6 + pull, null, '#a78bfa', 2);
        break;
      }
      case 'm04': { // Aniquilador: red dreadnought overcharges -> triple doom ring!
        const p = (t * 1.0) % 1;
        atkPulse = p > 0.5 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 11, '#dc2626', p > 0.6 ? 'dizzy' : 'happy', t);
        if (p > 0.55) {
          const u = (p - 0.55) / 0.45;
          circle(ctx, rx, ry, 6 + u * 24, null, '#dc2626', 3);
          circle(ctx, rx, ry, 4 + u * 16, null, '#fde047', 2);
        }
        break;
      }
      case 'm05': { // Arcanjo: flutters 4 wings & sends dazzling golden holy lance!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#fef08a', p > 0.7 ? 'dizzy' : 'happy', t);
        const lx = tx + 16 + p * (rx - tx - 18);
        poly(ctx, [[lx + 8, ty], [lx - 6, ty - 3], [lx - 6, ty + 3]], '#fff', '#facc15', 1.2);
        break;
      }
      case 'ms01': { // Titan: flexes stone fists & STOMPS bouncing pebbles!
        const p = (t * 1.1) % 1;
        atkPulse = p > 0.45 && p < 0.75 ? 1 : 0;
        const shake = (p > 0.5 && p < 0.75) ? Math.sin(t * 50) * 2 : 0;
        drawCuteSlime(ctx, rx, ry + 4 - (p > 0.5 && p < 0.75 ? Math.sin(((p - 0.5) / 0.25) * Math.PI) * 10 : 0), 10.5, '#78716c', p > 0.5 ? 'dizzy' : 'happy', t);
        if (p > 0.5) {
          circle(ctx, rx, ry + 6, 8 + ((p - 0.5) / 0.5) * 24, null, '#2dd4bf', 2.2);
        }
        drawCuteTower(ctx, def, tx, ty + shake, bounce, t, atkPulse, 0);
        ctx.restore();
        return;
      }
      case 'ms02': { // Nexus Arcano: bounces teal magic arc across 5 cute stars!
        const p = (t * 1.5) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 44, ry - 12], [rx - 30, ry + 10], [rx - 16, ry - 14], [rx - 2, ry + 8], [rx + 12, ry - 8]];
        for (let i = 0; i < 5; i++) {
          starPath(ctx, pts[i][0], pts[i][1], 4, 5, 2, t * 3 + i);
          ctx.fillStyle = '#5eead4'; ctx.fill();
        }
        if (p < 0.55) {
          ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 2;
          bolt(ctx, tx + 14, ty, pts[0][0], pts[0][1], 3, 3, t * 15); ctx.stroke();
          for (let i = 0; i < 4; i++) {
            bolt(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 3, t * 16 + i); ctx.stroke();
          }
        }
        break;
      }
      case 'ms03': { // Glacialis: ice crown builds cute little snowmen around slime!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#bae6fd', 'frozen', 0);
        circle(ctx, rx - 22, ry + 7, 5, '#fff', '#7dd3fc', 1);
        circle(ctx, rx - 22, ry, 3.5, '#fff', '#7dd3fc', 1);
        break;
      }
      case 'ms04': { // Solaris: happy mini-sun winks & pops warm star beams!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#facc15', p > 0.65 ? 'dizzy' : 'happy', t);
        const sx = tx + 16 + p * (rx - tx - 18);
        starPath(ctx, sx, ty, 8, 7, 3.5, t * 5);
        ctx.fillStyle = '#fef08a'; ctx.fill();
        break;
      }
      case 'ms05': { // Executor: blinks & slices target cleanly with comic *SLICE!*
        const p = (t * 1.4) % 1;
        atkPulse = p > 0.4 && p < 0.65 ? 1 : 0;
        drawCuteTarget(ctx, rx, ry, 10, p > 0.45 && p < 0.7);
        if (p > 0.45 && p < 0.75) {
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(rx - 14, ry - 14); ctx.lineTo(rx + 14, ry + 14); ctx.stroke();
          ctx.fillStyle = '#f1f5f9'; ctx.font = 'bold 8.5px sans-serif';
          ctx.fillText('SLICE!', rx - 14, ry - 16);
        }
        break;
      }
      case 'lg01': { // Apocalipse: sneezes cute meteors popping fiery puffs!
        const p = (t * 1.2) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#ff4500', p > 0.7 ? 'dizzy' : 'happy', t);
        for (let i = 0; i < 2; i++) {
          const q = (t * 1.2 + i * 0.45) % 1;
          const mx = tx + 14 + q * (rx - tx - 16);
          const my = ty - Math.sin(q * Math.PI) * 28;
          circle(ctx, mx, my, 5, '#ff4500', '#fde047', 1.4);
        }
        break;
      }
      case 'lg02': { // Zero Absoluto: freezes even a falling snowflake mid-air!
        const p = (t * 1.0) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        circle(ctx, rx - 8, ry, 20, rgba('#e0f2fe', 0.22), '#bae6fd', 1.6);
        drawCuteSlime(ctx, rx - 8, ry + 4, 10, '#e0f2fe', 'frozen', 0);
        starPath(ctx, rx - 22, ry - 12, 6, 4.5, 1.8, 0);
        ctx.fillStyle = '#fff'; ctx.fill();
        break;
      }
      case 'lg03': { // Zeus: calls down Olympian golden lightning bolt!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10.5, '#fef9c3', p < 0.45 ? 'dizzy' : 'happy', t);
        if (p < 0.45) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
          bolt(ctx, rx - 10, 4, rx, ry, 5, 6, t * 22); ctx.stroke();
        }
        break;
      }
      case 'lg04': { // Devorador: hungry purple monster NOM-NOMs mini dots!
        const p = (t * 1.5) % 1;
        atkPulse = Math.abs(Math.sin(t * 9));
        for (let i = 0; i < 3; i++) {
          const dx = rx - p * 48 + i * 16;
          if (dx > tx + 10) circle(ctx, dx, ry, 4, '#c084fc');
        }
        ctx.fillStyle = '#e9d5ff'; ctx.font = 'bold 9px sans-serif';
        ctx.fillText('NOM!', tx + 22, ty - 16);
        break;
      }
      case 'lg05': { // Celestial: pastel constellations rain twinkling shooting stars!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#f0abfc', p > 0.7 ? 'dizzy' : 'happy', t);
        for (let i = 0; i < 2; i++) {
          const q = (t * 1.4 + i * 0.45) % 1;
          const sx = tx + 16 + q * (rx - tx - 18);
          const sy = 14 + q * (ry - 14);
          starPath(ctx, sx, sy, 4, 6, 2.2, t * 5);
          ctx.fillStyle = '#fae8ff'; ctx.fill();
        }
        break;
      }
      case 's01': { // Vazio: cute magenta black hole pulls in stars!
        const p = (t * 1.3) % 1;
        atkPulse = 0.5 + 0.5 * Math.sin(t * 6);
        circle(ctx, rx - 12, ry, 18 * (1 - p * 0.4), rgba('#c026d3', 0.25), '#e879f9', 2);
        for (let i = 0; i < 4; i++) {
          const a = t * 4 + i * 1.57;
          const r = 22 * (1 - p);
          starPath(ctx, rx - 12 + Math.cos(a) * r, ry + Math.sin(a) * r, 4, 4, 1.5, a);
          ctx.fillStyle = '#f5d0fe'; ctx.fill();
        }
        break;
      }
      case 's02': { // Supernova: star puffs up chubby -> POP! whole-card star burst!
        const p = (t * 1.1) % 1;
        atkPulse = p > 0.5 ? 1 : 0;
        drawCuteSlime(ctx, rx - 26, ry - 10, 7.5, '#ff6b6b', p > 0.5 ? 'dizzy' : 'happy', t);
        drawCuteSlime(ctx, rx, ry + 6, 8, '#fca5a5', p > 0.5 ? 'dizzy' : 'happy', t + 1);
        if (p > 0.45) {
          const u = (p - 0.45) / 0.55;
          circle(ctx, tx, ty, u * w, null, rgba('#ff6b6b', 1 - u), 3.5);
          circle(ctx, tx, ty, u * w * 0.75, null, rgba('#fde047', 1 - u), 2);
        }
        break;
      }
      case 's03': { // Eternidade: cyan ∞ zips an endless spark zapping 4 stars!
        const p = (t * 1.8) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 38, ry - 12], [rx - 22, ry + 8], [rx - 6, ry - 12], [rx + 10, ry + 8]];
        for (let i = 0; i < 4; i++) {
          starPath(ctx, pts[i][0], pts[i][1], 4, 5, 2, t * 4);
          ctx.fillStyle = '#67e8f9'; ctx.fill();
        }
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2;
        bolt(ctx, tx + 12, ty, pts[0][0], pts[0][1], 3, 3, t * 20); ctx.stroke();
        for (let i = 0; i < 3; i++) {
          bolt(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, 3, t * 20 + i); ctx.stroke();
        }
        break;
      }
      case 's04': { // Ceifador: scythe swooshes, turns slime into cute tiny ghost!
        const p = (t * 1.2) % 1;
        atkPulse = p > 0.35 && p < 0.65 ? 1 : 0;
        if (p < 0.5) {
          drawCuteSlime(ctx, rx - 8, ry + 4, 10, '#64748b', 'happy', t);
        } else {
          const u = (p - 0.5) / 0.5;
          ctx.save();
          ctx.globalAlpha = demoA * (1 - u * 0.5);
          circle(ctx, rx - 8, ry - u * 16, 8, '#e2e8f0', '#38bdf8', 1.4);
          circle(ctx, rx - 10, ry - u * 16 - 1, 1.3, '#0f172a');
          circle(ctx, rx - 6, ry - u * 16 - 1, 1.3, '#0f172a');
          ctx.restore();
        }
        if (p > 0.35 && p < 0.6) {
          ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(rx - 14, ry, 16, -1.1, 1.1); ctx.stroke();
        }
        break;
      }
      case 's05': { // Genesis: green-gold planet blooms with orbiting mini moons!
        const p = (t * 1.3) % 1;
        atkPulse = p < 0.3 ? 1 : 0;
        circle(ctx, rx - 12, ry, 11, '#22c55e', '#fde047', 1.6);
        const a = t * 4;
        circle(ctx, rx - 12 + Math.cos(a) * 18, ry + Math.sin(a) * 10, 3.5, '#fb923c');
        circle(ctx, rx - 12 - Math.cos(a) * 18, ry - Math.sin(a) * 10, 3.5, '#86efac');
        break;
      }
      case 'd01': { // Onipotente: all-seeing eye radiates golden sacred lightning!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 32, ry - 12], [rx - 12, ry + 8], [rx + 8, ry - 10]];
        for (let i = 0; i < 3; i++) drawCuteSlime(ctx, pts[i][0], pts[i][1], 7, '#fde047', 'dizzy', t + i);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.4;
        bolt(ctx, tx + 14, ty, pts[0][0], pts[0][1], 3, 4, t * 20); ctx.stroke();
        bolt(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 3, 4, t * 22); ctx.stroke();
        bolt(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], 3, 4, t * 24); ctx.stroke();
        break;
      }
      case 'd02': { // Criador: sketches glowing golden △ ○ ☆ shapes in mid-air!
        const p = (t * 1.2) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        const bob = Math.sin(t * 4) * 4;
        ngon(ctx, rx - 32, ry - 8 + bob, 3, 7, t * 2, null, '#fde047', 1.6);
        circle(ctx, rx - 14, ry + 6 - bob, 6, null, '#fff7ed', 1.6);
        starPath(ctx, rx + 4, ry - 8 + bob, 5, 7, 3, -t * 2);
        ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 1.6; ctx.stroke();
        break;
      }
      case 'd03': { // Juízo Final: golden scales tip & call down sky pillars!
        const p = (t * 1.1) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        drawCuteSlime(ctx, rx - 28, ry + 4, 8, '#fefce8', p > 0.3 && p < 0.75 ? 'dizzy' : 'happy', t);
        drawCuteSlime(ctx, rx + 2, ry + 4, 8, '#fefce8', p > 0.3 && p < 0.75 ? 'dizzy' : 'happy', t + 1);
        if (p > 0.28 && p < 0.75) {
          ctx.fillStyle = rgba('#fde047', 0.5);
          ctx.fillRect(rx - 34, 0, 12, h);
          ctx.fillRect(rx - 4, 0, 12, h);
        }
        break;
      }
      case 'd04': { // Infinito: unfolding hypercube bounces iridescent prism rays!
        const p = (t * 1.6) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 34, ry - 12], [rx - 14, ry + 10], [rx + 6, ry - 10]];
        const cols = ['#a5b4fc', '#f0abfc', '#67e8f9'];
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = cols[i]; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(tx + 12, ty); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
          starPath(ctx, pts[i][0], pts[i][1], 4, 6, 2.5, t * 4 + i);
          ctx.fillStyle = cols[i]; ctx.fill();
        }
        break;
      }
      case 'd05': { // Ômega: supreme Ω wings pulse rose-gold shockwave!
        const p = (t * 1.0) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        drawCuteSlime(ctx, rx - 24, ry - 8, 8, '#fca5a5', p > 0.45 ? 'dizzy' : 'happy', t);
        drawCuteSlime(ctx, rx + 2, ry + 6, 8, '#fde047', p > 0.45 ? 'dizzy' : 'happy', t + 1);
        circle(ctx, tx, ty, p * w, null, rgba('#fca5a5', 1 - p), 3);
        circle(ctx, tx, ty, p * w * 0.8, null, rgba('#fde047', 1 - p), 2);
        break;
      }
      case 'rei01': { // Rei Soberano: adjusts crown & showers golden royal bursts!
        const p = (t * 1.3) % 1;
        atkPulse = p < 0.35 ? 1 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#ffd166', p > 0.65 ? 'dizzy' : 'happy', t);
        const gx = tx + 16 + p * (rx - tx - 18);
        circle(ctx, gx, ty, 6, '#ffd166', '#fff', 1.4);
        if (p > 0.75) {
          circle(ctx, rx, ry, 8 + (p - 0.75) * 60, null, '#ffd166', 2.5);
        }
        break;
      }
      case 'cel01': { // Aurora Celestial: pastel aurora ribbons dance & chain stars!
        const p = (t * 1.4) % 1;
        atkPulse = p < 0.4 ? 1 : 0;
        const pts = [[rx - 32, ry - 12], [rx - 14, ry + 10], [rx + 6, ry - 10]];
        ctx.strokeStyle = 'rgba(165,243,252,0.4)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(w * 0.5, 8 + Math.sin(t * 3) * 10, w, 24); ctx.stroke();
        for (let i = 0; i < 3; i++) {
          starPath(ctx, pts[i][0], pts[i][1], 5, 6, 2.5, t * 3 + i);
          ctx.fillStyle = i % 2 ? '#c7d2fe' : '#f0abfc'; ctx.fill();
        }
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
        bolt(ctx, tx + 12, ty, pts[0][0], pts[0][1], 3, 3, t * 18); ctx.stroke();
        bolt(ctx, pts[0][0], pts[0][1], pts[1][0], pts[1][1], 3, 3, t * 20); ctx.stroke();
        bolt(ctx, pts[1][0], pts[1][1], pts[2][0], pts[2][1], 3, 3, t * 22); ctx.stroke();
        break;
      }
      default: {
        const p = (t * 1.5) % 1;
        atkPulse = p < 0.3 ? 1 - p * 3.3 : 0;
        drawCuteSlime(ctx, rx, ry + 4, 10, '#94a3b8', p > 0.8 ? 'dizzy' : 'happy', t);
        circle(ctx, tx + 14 + p * (rx - tx - 18), ty, 5, def.color, '#fff', 1);
      }
    }

    ctx.restore();
    drawCuteTower(ctx, def, tx, ty, bounce, t, atkPulse, aimAngle, skin);
  }

  function spawnMuzzleFX(def, x, y, angle, target, fxList) {
    const id = def.id;
    const c = def.color;
    if (id === 'c05' || id === 'ms05' || id === 's04' || id === 'c02' || id === 'c10') {
      fxList.push({ kind: 'slash', x, y, angle, r: id === 's04' ? 22 : 16, color: c, life: 0.22, max: 0.22 });
    } else if (id === 'e02' || id === 'l01' || id === 'm01') {
      fxList.push({ kind: 'cone', x, y, angle, len: 34, color: c, life: 0.24, max: 0.24 });
    } else if (id === 'r07' || id === 'e01' || id === 'l02' || id === 'ms02' || id === 'lg03' || id === 's03' || id === 'd01' || id === 'd04' || id === 'cel01') {
      if (target) {
        fxList.push({ kind: 'bolt', x1: x, y1: y, x2: target.x, y2: target.y, color: c, lw: 2.4, seed: Math.random() * 100, life: 0.2, max: 0.2 });
      }
    } else if (id === 'r01' || id === 'r05' || id === 'l04' || id === 'm04' || id === 'e04') {
      fxList.push({ kind: 'ring', x, y, r0: 4, r1: 18, color: c, lw: 2.5, fill: true, life: 0.24, max: 0.24 });
    } else {
      fxList.push({ kind: 'starburst', x, y, spikes: 4, r1: 12, color: c, life: 0.18, max: 0.18 });
    }
  }

  function spawnImpactFX(def, x, y, enemiesList, fxList, chainLinks) {
    const id = def.id;
    const c = def.color;

    if (def.mapDamage) {
      if (id === 'd03') {
        for (const e of enemiesList) {
          if (e.dead || e.leaked) continue;
          fxList.push({ kind: 'pillar', x: e.x, y: e.y, w: 26, color: '#fde047', life: 0.42, max: 0.42 });
        }
      } else if (id === 'd05') {
        fxList.push({ kind: 'omega', x, y, color: c, life: 0.55, max: 0.55 });
      } else { // s02 Supernova
        fxList.push({ kind: 'ring', x, y, r0: 14, r1: 620, color: '#ff6b6b', lw: 5, fill: false, life: 0.5, max: 0.5 });
        fxList.push({ kind: 'starburst', x, y, spikes: 12, r1: 95, color: '#fde047', life: 0.45, max: 0.45 });
      }
      return;
    }

    if (chainLinks && chainLinks.length) {
      for (const link of chainLinks) {
        fxList.push({ kind: 'bolt', x1: link.x1, y1: link.y1, x2: link.x2, y2: link.y2, color: c, lw: 2.5, seed: Math.random() * 100, life: 0.25, max: 0.25 });
      }
    }

    if (def.splash > 0) {
      const r1 = def.splash;
      if (id === 'r02' || id === 'e03' || id === 'ms03' || id === 'lg02') {
        fxList.push({ kind: 'starburst', x, y, spikes: 6, r1, color: '#e0f2fe', life: 0.34, max: 0.34 });
      } else if (id === 'm03' || id === 'lg04' || id === 's01') {
        fxList.push({ kind: 'implode', x, y, r1, color: c, life: 0.35, max: 0.35 });
      } else if (id === 'm05' || id === 'd01' || id === 'd02') {
        fxList.push({ kind: 'cross', x, y, r1, color: c, life: 0.32, max: 0.32 });
      } else if (id === 'l03') {
        fxList.push({ kind: 'starburst', x, y, spikes: 12, r1, color: '#ddd6fe', life: 0.35, max: 0.35 });
      }
      fxList.push({ kind: 'ring', x, y, r0: 6, r1, color: c, lw: 3, fill: true, life: 0.3, max: 0.3 });
    } else if (id === 'r06') {
      fxList.push({ kind: 'bubbles', x, y, color: '#4ade80', life: 0.36, max: 0.36 });
    } else if (id === 'ms05' || id === 's04') {
      fxList.push({ kind: 'cross', x, y, r1: 22, color: c, life: 0.24, max: 0.24 });
    } else {
      fxList.push({ kind: 'starburst', x, y, spikes: 5, r1: 15, color: c, life: 0.2, max: 0.2 });
    }
  }

  function drawDeckCard(ctx, def, w, h, t, hoverP, isHovered, skin) {
    if (def.workshop) {
      if (isHovered) WorkshopArt.demo(ctx, def, w, h, t % 1.5, def.range);
      else WorkshopArt.portrait(ctx, def, w, h);
      return;
    }
    ctx.clearRect(0, 0, w, h);
    drawDeckStageBg(ctx, skin?.def ?? def, w, h, isHovered ? t : 0);
    drawDeckDemo(ctx, def, w, h, t, hoverP, isHovered, skin);
  }

  function drawMiniIcon(ctx, def, size) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(size / 2, size / 2);
    const sc = size / 40;
    ctx.scale(sc, sc);
    drawBattlefield(ctx, def, { t: 0.2, atk: 0, angle: -Math.PI / 4, isPreview: true });
    ctx.restore();
  }

  /* ========================================================================
   *  Per-Tower Projectiles & Attack Effects
   * ====================================================================== */

  function drawProjectile(ctx, p) {
    const def = p.def;
    if (def.workshop) {
      WorkshopArt.flight(ctx, def, p.x, p.y, p.angle, p.age);
      return;
    }
    const id = def.id;
    const c = def.color;
    const age = p.age || 0;
    const dx = (p.tx - p.x);
    const dy = (p.ty - p.y);
    const ang = p.angle != null ? p.angle : Math.atan2(dy, dx);

    // Harpoon rope tether back to tower
    if (id === 'r10' && p.tower) {
      ctx.save();
      ctx.strokeStyle = 'rgba(153,246,228,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.tower.x, p.tower.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.restore();
    }

    // Arc height for lobbed projectiles
    let zOff = 0;
    if (id === 'r05' || id === 'c07' || id === 'lg01' || id === 'ms01') {
      const total = p.totalDist || 1;
      const cur = Math.hypot(p.tx - p.x, p.ty - p.y);
      const prog = Math.max(0, Math.min(1, 1 - cur / total));
      const maxH = id === 'r05' ? 42 : 24;
      zOff = 4 * maxH * prog * (1 - prog);
      if (zOff > 2) {
        circle(ctx, p.x, p.y + 4, 4, 'rgba(0,0,0,0.35)');
      }
    }

    // Trail
    if (p.trail && p.trail.length > 1) {
      ctx.save();
      for (let i = 0; i < p.trail.length - 1; i++) {
        const u = (i + 1) / p.trail.length;
        ctx.strokeStyle = rgba(c, u * 0.45);
        ctx.lineWidth = Math.max(1, p.size * u * 0.9);
        ctx.beginPath();
        ctx.moveTo(p.trail[i].x, p.trail[i].y);
        ctx.lineTo(p.trail[i + 1].x, p.trail[i + 1].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(p.x, p.y - zOff);
    ctx.shadowColor = c;
    ctx.shadowBlur = 10;

    if (id === 'c01' || id === 'c03' || id === 'c06' || id === 'c09') {
      // Arrows, bolts, darts
      ctx.rotate(ang);
      ctx.strokeStyle = id === 'c06' ? '#6ee7b7' : '#d6d3d1';
      ctx.lineWidth = id === 'c03' ? 2.4 : 1.8;
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(6, 0); ctx.stroke();
      poly(ctx, [[9, 0], [3, -2.8], [3, 2.8]], c);
      poly(ctx, [[-9, 0], [-12, -3], [-7, 0], [-12, 3]], c);
    } else if (id === 'c02' || id === 'm05' || id === 'd03') {
      // Spears / Holy lances
      ctx.rotate(ang);
      poly(ctx, [[12, 0], [-6, -3], [-10, 0], [-6, 3]], '#fff', c, 1.4);
    } else if (id === 'c05' || id === 'ms05' || id === 's04') {
      // Crescent slashes & scythes
      ctx.rotate(id === 's04' ? age * 18 : ang);
      if (id === 's04') {
        poly(ctx, [[0, -9], [10, 0], [0, 9], [3, 0]], '#e2e8f0', '#38bdf8', 1.4);
      } else {
        ctx.strokeStyle = c;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 7, -1.1, 1.1);
        ctx.stroke();
      }
    } else if (id === 'c10' || id === 'r08') {
      // Spinning hammerhead / shuriken
      ctx.rotate(age * 20);
      if (id === 'c10') {
        rr(ctx, -4, -7, 8, 14, 2);
        ctx.fillStyle = '#cbd5e1'; ctx.fill();
      } else {
        starPath(ctx, 0, 0, 4, 8, 2.5, 0);
        ctx.fillStyle = '#f8fafc'; ctx.fill();
      }
    } else if (id === 'r03') {
      // Twin bolts
      ctx.rotate(ang);
      for (const oy of [-3, 3]) {
        ctx.fillStyle = '#93c5fd';
        ctx.fillRect(-6, oy - 1.2, 13, 2.4);
      }
    } else if (id === 'r02' || id === 'e03' || id === 'ms03' || id === 'lg02') {
      // Snowflakes / frost diamonds
      ctx.rotate(age * 8);
      starPath(ctx, 0, 0, 6, p.size + 3, p.size * 0.6, 0);
      ctx.fillStyle = '#e0f2fe'; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (id === 'r10') {
      // Harpoon head
      ctx.rotate(ang);
      poly(ctx, [[9, 0], [-4, -4.5], [-1, 0], [-4, 4.5]], '#2dd4bf', '#fff', 1);
    } else if (id === 'm03' || id === 's01' || id === 'lg04') {
      // Spinning void / vortex orb
      ctx.rotate(age * 14);
      circle(ctx, 0, 0, p.size + 1, '#090412', c, 2);
      ctx.strokeStyle = '#f5d0fe';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, p.size + 4, 0, 2.2); ctx.stroke();
    } else if (id === 'lg05' || id === 's02' || id === 'd02' || id === 'cel01') {
      // Radiant stars
      ctx.rotate(age * 6);
      starPath(ctx, 0, 0, 4, p.size + 4, p.size * 0.7, 0);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.stroke();
    } else if (id === 'd05') {
      // Omega blazing orb
      circle(ctx, 0, 0, p.size + 3, '#dc2626', '#fde047', 2);
      circle(ctx, 0, 0, p.size * 0.6, '#fff');
    } else {
      // Detailed glowing projectile core
      circle(ctx, 0, 0, p.size + 1.5, c, '#fff', 1);
      circle(ctx, 0, 0, p.size * 0.55, '#fff');
    }
    ctx.restore();
  }

  function drawEffect(ctx, fx) {
    const u = Math.max(0, Math.min(1, 1 - fx.life / fx.max));
    if (fx.kind === 'workshop') {
      WorkshopArt.shot(ctx, fx, u);
      return;
    }
    const alpha = 1 - u;
    ctx.save();

    if (fx.kind === 'ring') {
      const r = fx.r0 + (fx.r1 - fx.r0) * (1 - Math.pow(1 - u, 2));
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = Math.max(1, (fx.lw || 3) * (1 - u * 0.6));
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
      ctx.stroke();
      if (fx.fill) {
        ctx.fillStyle = rgba(fx.color, 0.16 * alpha);
        ctx.fill();
      }
    } else if (fx.kind === 'bolt') {
      ctx.globalAlpha = alpha;
      ctx.shadowColor = fx.color;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = fx.lw || 2.6;
      bolt(ctx, fx.x1, fx.y1, fx.x2, fx.y2, 6, 8, fx.seed + u * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      bolt(ctx, fx.x1, fx.y1, fx.x2, fx.y2, 6, 6, fx.seed + u * 2);
      ctx.stroke();
    } else if (fx.kind === 'slash') {
      ctx.globalAlpha = alpha;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(fx.angle || 0);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3.5 * (1 - u * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, fx.r || 20, -0.9, 0.9);
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, (fx.r || 20) * 0.85, -0.7, 0.7);
      ctx.stroke();
    } else if (fx.kind === 'pillar') {
      // Sky judgement pillar
      ctx.globalAlpha = alpha;
      const w = (fx.w || 24) * (1 - u * 0.4);
      const grad = ctx.createLinearGradient(fx.x - w / 2, 0, fx.x + w / 2, 0);
      grad.addColorStop(0, rgba(fx.color, 0));
      grad.addColorStop(0.5, rgba('#ffffff', 0.9));
      grad.addColorStop(1, rgba(fx.color, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(fx.x - w / 2, 0, w, fx.y + 12);
      circle(ctx, fx.x, fx.y, 10 + u * 24, null, fx.color, 2.5);
    } else if (fx.kind === 'cone') {
      ctx.globalAlpha = alpha * 0.75;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(fx.angle || 0);
      ctx.fillStyle = fx.color;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const len = (fx.len || 34) * (0.6 + u * 0.6);
      ctx.lineTo(len, -len * 0.4);
      ctx.lineTo(len, len * 0.4);
      ctx.closePath();
      ctx.fill();
    } else if (fx.kind === 'starburst') {
      ctx.globalAlpha = alpha;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(u * 2);
      starPath(ctx, 0, 0, fx.spikes || 6, 8 + u * (fx.r1 || 26), 4 + u * 8, 0);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    } else if (fx.kind === 'omega') {
      ctx.globalAlpha = alpha * 0.85;
      const r = 20 + u * 650;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6 * (1 - u * 0.6);
      ctx.beginPath(); ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3 * (1 - u * 0.6);
      ctx.beginPath(); ctx.arc(fx.x, fx.y, r * 0.88, 0, Math.PI * 2); ctx.stroke();
    } else if (fx.kind === 'implode') {
      ctx.globalAlpha = alpha;
      const r = (fx.r1 || 45) * (1 - u);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(fx.x, fx.y, Math.max(2, r), u * 4, u * 4 + Math.PI * 1.4); ctx.stroke();
      circle(ctx, fx.x, fx.y, Math.max(2, r * 0.45), rgba('#090412', 0.65));
    } else if (fx.kind === 'cross') {
      ctx.globalAlpha = alpha;
      ctx.translate(fx.x, fx.y);
      ctx.rotate(Math.PI / 4);
      const len = (fx.r1 || 22) * (0.4 + u * 0.8);
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 3 * (1 - u * 0.5);
      ctx.beginPath();
      ctx.moveTo(-len, 0); ctx.lineTo(len, 0);
      ctx.moveTo(0, -len); ctx.lineTo(0, len);
      ctx.stroke();
    } else if (fx.kind === 'bubbles') {
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.25;
        const bx = fx.x + Math.cos(a) * (6 + u * 14);
        const by = fx.y + Math.sin(a) * (6 + u * 10) - u * 12;
        circle(ctx, bx, by, 3.5 * (1 - u * 0.4), rgba(fx.color, 0.5), '#bbf7d0', 1);
      }
    } else if (fx.kind === 'floatText') {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fx.color || '#fde047';
      ctx.font = 'bold 12px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fx.text, fx.x, fx.y - u * 26);
    }

    ctx.restore();
  }

  /* ========================================================================
   *  Conquest / Unlock Showcase Renderer (for Summon & Raid Drop)
   * ====================================================================== */

  const RARITY_TIERS = {
    comum:     { rays: 6,  rings: 1, motes: 14, beam: false, runes: false, halo: false, aurora: false, crown: false },
    raro:      { rays: 8,  rings: 2, motes: 20, beam: false, runes: false, halo: false, aurora: false, crown: false },
    epico:     { rays: 10, rings: 2, motes: 26, beam: false, runes: true,  halo: false, aurora: false, crown: false },
    lendario:  { rays: 12, rings: 3, motes: 34, beam: true,  runes: true,  halo: false, aurora: false, crown: false },
    mitico:    { rays: 14, rings: 3, motes: 42, beam: true,  runes: true,  halo: true,  aurora: false, crown: false },
    mestre:    { rays: 16, rings: 3, motes: 48, beam: true,  runes: true,  halo: true,  aurora: false, crown: false },
    lenda:     { rays: 18, rings: 4, motes: 56, beam: true,  runes: true,  halo: true,  aurora: false, crown: false },
    secreto:   { rays: 20, rings: 4, motes: 64, beam: true,  runes: true,  halo: true,  aurora: true,  crown: false },
    divino:    { rays: 24, rings: 5, motes: 76, beam: true,  runes: true,  halo: true,  aurora: true,  crown: true  },
    rei:       { rays: 16, rings: 4, motes: 54, beam: true,  runes: true,  halo: true,  aurora: false, crown: true  },
    celestial: { rays: 24, rings: 5, motes: 80, beam: true,  runes: true,  halo: true,  aurora: true,  crown: true  }
  };

  function drawConquestFrame(ctx, def, w, h, elapsed, evolution) {
    const rar = (global.RARITIES && global.RARITIES[def.rarity]) || { color: '#9ca3af', name: 'Comum', order: 0 };
    const tier = RARITY_TIERS[def.rarity] || RARITY_TIERS.comum;
    const cx = w / 2;
    const cy = h * 0.52;

    ctx.clearRect(0, 0, w, h);

    // Rich radial backdrop
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.65);
    bg.addColorStop(0, rgba(rar.color, 0.28));
    bg.addColorStop(0.5, rgba(def.color, 0.10));
    bg.addColorStop(1, 'rgba(8, 13, 26, 0.96)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Timeline: 0..0.55s convergence, 0.55..0.95s burst, 0.95s+ showcase
    const revealStart = 0.52;

    // Aurora curtains for top rarities
    if (tier.aurora && elapsed > 0.2) {
      ctx.save();
      const aAlpha = Math.min(1, (elapsed - 0.2) / 0.8) * 0.35;
      for (let i = 0; i < 3; i++) {
        const yOff = Math.sin(elapsed * 1.4 + i) * 16;
        const grad = ctx.createLinearGradient(0, 20 + i * 30, w, 120 + i * 30);
        grad.addColorStop(0, rgba(rar.color, 0));
        grad.addColorStop(0.5, rgba(i % 2 ? def.color : '#a5f3fc', aAlpha));
        grad.addColorStop(1, rgba(rar.color, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 30 + i * 24 + yOff);
        ctx.quadraticCurveTo(w * 0.5, 90 - yOff, w, 40 + i * 24 + yOff);
        ctx.lineTo(w, 120 + i * 24);
        ctx.quadraticCurveTo(w * 0.5, 160 - yOff, 0, 110 + i * 24);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Converging portal phase
    if (elapsed < revealStart + 0.25) {
      const p = Math.min(1, elapsed / revealStart);
      const r = (1 - p) * 130 + 14;
      ctx.save();
      ctx.globalAlpha = elapsed < revealStart ? 1 : 1 - (elapsed - revealStart) / 0.25;
      circle(ctx, cx, cy, r, null, rar.color, 3);
      circle(ctx, cx, cy, r * 0.72, null, def.color, 2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + elapsed * 5;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        circle(ctx, px, py, 3.5, '#fff');
      }
      ctx.restore();
    }

    if (elapsed < revealStart) return;
    const after = elapsed - revealStart;
    const pop = Math.min(1, after / 0.38);
    // Elastic pop scale
    const scale = pop < 1
      ? 0.2 + 0.8 * (1 + Math.sin(pop * Math.PI * 1.4) * 0.28 * (1 - pop))
      : 1 + Math.sin(after * 2.5) * 0.03;

    // Expanding burst shockwaves
    for (let i = 0; i < tier.rings; i++) {
      const rp = after - i * 0.11;
      if (rp > 0 && rp < 0.9) {
        const u = rp / 0.9;
        circle(ctx, cx, cy, 20 + u * 190, null, rgba(i % 2 ? rar.color : def.color, (1 - u) * 0.85), 4 * (1 - u));
      }
    }

    // Heavenly vertical light beam
    if (tier.beam) {
      ctx.save();
      const bw = 64 + Math.sin(after * 3) * 8;
      const bGrad = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
      bGrad.addColorStop(0, rgba(rar.color, 0));
      bGrad.addColorStop(0.5, rgba(rar.color, 0.25));
      bGrad.addColorStop(1, rgba(rar.color, 0));
      ctx.fillStyle = bGrad;
      ctx.fillRect(cx - bw, 0, bw * 2, cy + 40);
      ctx.restore();
    }

    // Rotating starburst rays
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(after * 0.35);
    const rayAlpha = Math.min(0.42, after * 0.8);
    for (let i = 0; i < tier.rays; i++) {
      ctx.rotate((Math.PI * 2) / tier.rays);
      ctx.fillStyle = rgba(i % 2 === 0 ? rar.color : def.color, rayAlpha * 0.55);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(190, -13);
      ctx.lineTo(190, 13);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Sacred rune ring
    if (tier.runes) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-after * 0.6);
      circle(ctx, 0, 0, 96, null, rgba(rar.color, 0.5), 1.6);
      ngon(ctx, 0, 0, 6, 96, 0, null, rgba(def.color, 0.35), 1.4);
      ngon(ctx, 0, 0, 6, 96, Math.PI / 6, null, rgba(rar.color, 0.35), 1.4);
      ctx.restore();
    }

    // Glowing Pedestal
    ctx.save();
    ctx.translate(cx, cy + 58);
    ctx.fillStyle = rgba(rar.color, 0.24);
    ctx.beginPath();
    ctx.ellipse(0, 6, 80 * scale, 22 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(rar.color, 0.75);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Floating celebration motes / sparkles
    for (let i = 0; i < tier.motes; i++) {
      const seed = i * 1.618;
      const orbitA = seed * 4 + after * (0.7 + (i % 3) * 0.3);
      const dist = 48 + ((i * 29) % 120) + Math.sin(after * 2 + seed) * 10;
      const mx = cx + Math.cos(orbitA) * dist;
      const my = cy + Math.sin(orbitA) * dist * 0.72 - ((after * 18 + i * 9) % 40) + 15;
      const ms = 1.6 + (i % 3) * 1.1;
      ctx.fillStyle = i % 2 === 0 ? rar.color : '#ffffff';
      if (i % 4 === 0) {
        starPath(ctx, mx, my, 4, ms * 2.2, ms * 0.8, after * 3 + i);
        ctx.fill();
      } else {
        circle(ctx, mx, my, ms, ctx.fillStyle);
      }
    }

    // Halo above tower
    if (tier.halo) {
      ctx.save();
      ctx.translate(cx, cy - 66);
      ctx.strokeStyle = rgba('#fef08a', 0.85);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Crown for top/royal rarities
    if (tier.crown) {
      ctx.save();
      const bob = Math.sin(after * 3) * 3;
      ctx.translate(cx, cy - 82 + bob);
      poly(ctx, [[-14, 7], [-16, -6], [-7, 1], [0, -11], [7, 1], [16, -6], [14, 7]], rar.color, '#fff', 1.4);
      ctx.restore();
    }

    // Main Tower Showcase (large, detailed, periodically firing cute/epic pulse!)
    const fireCycle = (after * 0.85) % 1;
    const atk = fireCycle < 0.25 ? 1 - fireCycle * 4 : 0;
    const bob = Math.sin(after * 3.2) * 3.5;

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(2.85 * scale, 2.85 * scale);
    drawBattlefield(ctx, def, {
      t: after,
      atk,
      angle: -Math.PI / 6 + Math.sin(after * 1.8) * 0.35,
      evolution
    });
    ctx.restore();
  }

  function drawFusionReveal(ctx, base, material, result, w, h, elapsed) {
    drawConquestFrame(ctx, result.def, w, h, elapsed, result.evolution);
    if (elapsed >= 0.56) return;
    const progress = Math.min(1, elapsed / 0.56);
    const distance = w * 0.26 * (1 - progress ** 1.5);
    for (const [def, side, evolution] of [[base.def, -1, base.evolution], [material, 1, 0]]) {
      ctx.save();
      ctx.translate(w / 2 + side * distance, h * 0.52);
      ctx.scale(1.9, 1.9);
      drawBattlefield(ctx, def, {
        t: elapsed, angle: side === -1 ? 0 : Math.PI, evolution,
        alpha: 1 - Math.max(0, (progress - 0.76) / 0.24)
      });
      ctx.restore();
    }
  }

  function drawFusionDemo(ctx, result, attack, attackStyle, w, h, elapsed) {
    ctx.save();
    ctx.scale(2, 2);
    drawDeckCard(ctx, attack, w / 2, h / 2, elapsed, 1, true, {
      def: result.def, evolution: result.evolution, attackStyle
    });
    ctx.restore();
  }

  global.TowerArt = {
    rgba,
    drawBattlefield,
    drawDeckCard,
    drawMiniIcon,
    drawProjectile,
    drawEffect,
    spawnMuzzleFX,
    spawnImpactFX,
    drawConquestFrame,
    drawFusionReveal,
    drawFusionDemo
  };
})(window);
