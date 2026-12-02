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

  function drawBase(ctx, style, rarColor, cColor, t) {
    // Drop shadow
    circle(ctx, 0, 2, 16.5, 'rgba(0,0,0,0.38)');
    switch (style) {
      case 'wood':
        rr(ctx, -15, -15, 30, 30, 7);
        ctx.fillStyle = '#4a3120';
        ctx.fill();
        ctx.strokeStyle = rarColor;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        rr(ctx, -11, -11, 22, 22, 5);
        ctx.fillStyle = '#6b472d';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-11, -3); ctx.lineTo(11, -3);
        ctx.moveTo(-11, 4); ctx.lineTo(11, 4);
        ctx.stroke();
        break;
      case 'stone':
        ngon(ctx, 0, 0, 8, 16.5, Math.PI / 8, '#283548', rarColor, 1.8);
        ngon(ctx, 0, 0, 8, 11.5, Math.PI / 8, '#3b4b63', 'rgba(255,255,255,0.12)', 1);
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2 + Math.PI / 4;
          circle(ctx, Math.cos(a) * 12.5, Math.sin(a) * 12.5, 1.8, '#94a3b8');
        }
        break;
      case 'iron':
        ngon(ctx, 0, 0, 8, 16.5, 0, '#1f2937', rarColor, 1.8);
        circle(ctx, 0, 0, 12.5, '#334155', '#64748b', 1.2);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          circle(ctx, Math.cos(a) * 10.5, Math.sin(a) * 10.5, 1.3, '#cbd5e1');
        }
        break;
      case 'frost':
        ngon(ctx, 0, 0, 6, 17, 0, '#0f2942', rarColor, 1.8);
        ngon(ctx, 0, 0, 6, 12, Math.PI / 6, '#1e4e79', '#bae6fd', 1);
        break;
      case 'magma':
        circle(ctx, 0, 0, 16.5, '#291512', rarColor, 1.8);
        circle(ctx, 0, 0, 12, '#451a12');
        for (let i = 0; i < 5; i++) {
          const a = i * 1.25 + 0.3;
          ctx.strokeStyle = rgba('#fb923c', 0.65);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
          ctx.lineTo(Math.cos(a + 0.2) * 13, Math.sin(a + 0.2) * 13);
          ctx.stroke();
        }
        break;
      case 'arcane':
        circle(ctx, 0, 0, 16.5, '#191433', rarColor, 1.8);
        circle(ctx, 0, 0, 13, null, rgba(cColor, 0.5), 1.2);
        ngon(ctx, 0, 0, 4, 11, t * 0.4, rgba(cColor, 0.14), rgba(cColor, 0.45), 1);
        break;
      case 'void':
        circle(ctx, 0, 0, 17, '#090612', rarColor, 1.8);
        circle(ctx, 0, 0, 13.5, null, rgba(cColor, 0.65), 1.5);
        circle(ctx, 0, 0, 8, rgba(cColor, 0.25));
        break;
      case 'divine':
        ngon(ctx, 0, 0, 12, 17.5, t * 0.25, '#2b2310', rarColor, 1.8);
        circle(ctx, 0, 0, 13.5, '#423315', '#fef08a', 1.3);
        starPath(ctx, 0, 0, 4, 11, 5, -t * 0.3);
        ctx.fillStyle = rgba('#fde047', 0.28);
        ctx.fill();
        break;
      case 'swamp':
        circle(ctx, 0, 0, 17, '#0c2b33', rarColor, 1.6);
        circle(ctx, 0, 0, 13.5, '#134e4a');
        break;
      case 'royal':
        ngon(ctx, 0, 0, 8, 17.5, 0, '#2c1f09', rarColor, 2);
        circle(ctx, 0, 0, 13, '#4c3510', '#ffd166', 1.3);
        break;
      default:
        rr(ctx, -15, -15, 30, 30, 8);
        ctx.fillStyle = '#182238';
        ctx.fill();
        ctx.strokeStyle = rarColor;
        ctx.lineWidth = 1.8;
        ctx.stroke();
    }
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

  function drawTurret(ctx, def, s) {
    const id = def.id;
    const c = def.color;
    const t = s.t;
    const atk = s.atk; // 0..1 immediately after firing
    const rec = atk * 4.5;

    // Non-rotating / special orientation towers first
    if (id === 'r11') { // Fazenda de Ouro
      // Barn roof
      rr(ctx, -10, -8, 20, 16, 4);
      ctx.fillStyle = '#92400e';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Spinning golden windmill blades
      ctx.save();
      ctx.rotate(t * 1.8);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        poly(ctx, [[0, -2], [14, -4.5], [14, 1.5], [0, 2]], '#fde047', '#92400e', 1);
      }
      circle(ctx, 0, 0, 4.5, '#facc15', '#fff', 1.2);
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
      ngon(ctx, 0, 0, 5, 7, t * 0.4, '#0f172a', '#22d3ee', 1.6);
      circle(ctx, 0, 0, 3, '#67e8f9');
      return;
    }

    // Rotating turrets
    ctx.rotate(s.angle);

    switch (id) {
      case 'c01': { // Arqueiro
        const pull = 3 - atk * 4;
        // Bow limbs
        ctx.strokeStyle = '#a16207';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(2, 0, 12, -1.15, 1.15);
        ctx.stroke();
        // Bowstring
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(2 + Math.cos(-1.15) * 12, Math.sin(-1.15) * 12);
        ctx.lineTo(pull, 0);
        ctx.lineTo(2 + Math.cos(1.15) * 12, Math.sin(1.15) * 12);
        ctx.stroke();
        // Arrow
        if (atk < 0.7) {
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(pull, 0); ctx.lineTo(16, 0);
          ctx.stroke();
          poly(ctx, [[18, 0], [13, -3], [13, 3]], '#e2e8f0');
        }
        // Hooded head
        circle(ctx, -2, 0, 6.5, '#15803d', '#4ade80', 1.4);
        break;
      }
      case 'c02': { // Lanceiro
        const thrust = atk * 8;
        // Buckler shield
        circle(ctx, -1, 7, 5.5, '#64748b', '#e2e8f0', 1.3);
        // Long spear
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-10 + thrust, 0); ctx.lineTo(14 + thrust, 0);
        ctx.stroke();
        poly(ctx, [[21 + thrust, 0], [12 + thrust, -3.5], [12 + thrust, 3.5]], '#e2e8f0', '#86efac', 1);
        // Pennant
        poly(ctx, [[8 + thrust, 1], [12 + thrust, 1], [10 + thrust, 6]], '#4ade80');
        circle(ctx, -3, 0, 6, '#334155', '#86efac', 1.4);
        break;
      }
      case 'c03': { // Besteiro
        // Crossbow prod
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(7, -12); ctx.quadraticCurveTo(13, 0, 7, 12);
        ctx.stroke();
        rr(ctx, -8 - rec * 0.4, -3, 22, 6, 2);
        ctx.fillStyle = '#475569';
        ctx.fill();
        ctx.strokeStyle = '#a3e635';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Scope
        rr(ctx, -2, -5, 8, 3, 1.5);
        ctx.fillStyle = '#bef264';
        ctx.fill();
        circle(ctx, -4, 0, 5.5, '#1e293b', '#a3e635', 1.4);
        break;
      }
      case 'c04': { // Estilingue
        const snap = Math.sin(atk * Math.PI * 2) * 3;
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-4, 0); ctx.lineTo(5, -8);
        ctx.moveTo(-4, 0); ctx.lineTo(5, 8);
        ctx.stroke();
        ctx.strokeStyle = '#bef264';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(5, -8); ctx.lineTo(-4 + snap, 0); ctx.lineTo(5, 8);
        ctx.stroke();
        circle(ctx, -2 + snap, 0, 3.2, '#a8a29e');
        break;
      }
      case 'c05': { // Guarda
        const swing = (atk > 0 ? Math.sin(atk * Math.PI) * 0.9 : 0);
        ctx.save();
        ctx.rotate(swing);
        poly(ctx, [[4, -2], [18, -3], [21, 0], [18, 3], [4, 2]], '#e2e8f0', '#94a3b8', 1);
        ctx.restore();
        poly(ctx, [[0, -10], [8, -7], [8, 7], [0, 10], [-4, 0]], '#475569', '#d9f99d', 1.5);
        circle(ctx, -2, 0, 6, '#64748b', '#d9f99d', 1.4);
        break;
      }
      case 'c06': { // Dardo
        rr(ctx, -4 - rec * 0.5, -2.2, 22, 4.4, 2);
        ctx.fillStyle = '#065f46';
        ctx.fill();
        ctx.strokeStyle = '#6ee7b7';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Tribal rings
        for (let x = 2; x <= 14; x += 5) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(x - rec * 0.5, -2.5, 1.8, 5);
        }
        circle(ctx, -5, 0, 5.5, '#047857', '#6ee7b7', 1.3);
        break;
      }
      case 'c07': { // Pedreira
        const armX = 4 - atk * 10;
        rr(ctx, -9, -7, 18, 14, 3);
        ctx.fillStyle = '#57534e';
        ctx.fill();
        ctx.strokeStyle = '#a8a29e';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(armX + 6, 0);
        ctx.stroke();
        circle(ctx, armX + 7, 0, 5, '#78716c', '#d6d3d1', 1.2);
        break;
      }
      case 'c08': { // Vigia
        // Rotating telescope + light beam cone
        ctx.fillStyle = rgba('#93c5fd', 0.16 + atk * 0.2);
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(26, -10); ctx.lineTo(26, 10);
        ctx.closePath();
        ctx.fill();
        rr(ctx, -3, -3.5, 19, 7, 2);
        ctx.fillStyle = '#1e3a8a';
        ctx.fill();
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        circle(ctx, 15, 0, 3.5, '#dbeafe');
        circle(ctx, -4, 0, 6.5, '#1d4ed8', '#93c5fd', 1.5);
        break;
      }
      case 'c09': { // Caçador
        rr(ctx, -4 - rec * 0.5, -2.5, 22, 5, 2);
        ctx.fillStyle = '#451a03';
        ctx.fill();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Antlers on hood
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -6); ctx.lineTo(-7, -12);
        ctx.moveTo(-2, 6); ctx.lineTo(-7, 12);
        ctx.stroke();
        circle(ctx, -3, 0, 6.5, '#7f1d1d', '#fca5a5', 1.4);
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
        rr(ctx, -5 - rec, -6, 22, 12, 4);
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Brass bands
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(2 - rec, -6, 3, 12);
        ctx.fillRect(12 - rec, -6.5, 3, 13);
        circle(ctx, -3, 0, 7.5, '#334155', '#fb923c', 1.5);
        break;
      }
      case 'r02': { // Gelo
        ctx.save();
        ctx.rotate(-s.angle + t * 1.4);
        starPath(ctx, 0, 0, 6, 13 + atk * 3, 5, 0);
        ctx.fillStyle = rgba('#38bdf8', 0.35);
        ctx.fill();
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
        poly(ctx, [[16, 0], [4, -5], [0, 0], [4, 5]], '#7dd3fc', '#e0f2fe', 1.2);
        circle(ctx, 0, 0, 5.5, '#0284c7', '#e0f2fe', 1.4);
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
        // Bubbling cauldron + nozzle
        rr(ctx, 4, -3, 13, 6, 2);
        ctx.fillStyle = '#14532d';
        ctx.fill();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        circle(ctx, -2, 0, 9.5, '#052e16', '#4ade80', 1.8);
        circle(ctx, -2, 0, 6.5, '#22c55e');
        const b = (t * 4) % 1;
        circle(ctx, -3 + Math.sin(t * 5) * 2, -b * 4, 2.2, '#bbf7d0');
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
        ctx.rotate(-s.angle + t * 2);
        circle(ctx, 0, 0, 12, null, rgba('#818cf8', 0.65), 2);
        ctx.restore();
        // Storm cloud + twin lightning prongs
        circle(ctx, -3, -3, 6, '#312e81', '#818cf8', 1.2);
        circle(ctx, 2, 3, 5.5, '#3730a3', '#a5b4fc', 1.2);
        ctx.strokeStyle = '#c7d2fe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(4, -5); ctx.lineTo(16, -3);
        ctx.moveTo(4, 5); ctx.lineTo(16, 3);
        ctx.stroke();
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
        ctx.rotate(t * 2.2);
        for (let i = 0; i < 3; i++) {
          ctx.rotate((Math.PI * 2) / 3);
          poly(ctx, [[2, 0], [14, -4], [14, 4]], '#38bdf8', '#e0f2fe', 1.1);
        }
        ctx.restore();
        circle(ctx, 0, 0, 6.5, '#0369a1', '#bae6fd', 1.6);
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
      case 'e05': { // Sentinela
        rr(ctx, -6 - rec * 0.4, -3, 25, 6, 2);
        ctx.fillStyle = '#064e3b';
        ctx.fill();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        circle(ctx, 18, 0, 2.5, '#a7f3d0');
        ngon(ctx, -2, 0, 6, 7.5, 0, '#022c22', '#34d399', 1.5);
        circle(ctx, -2, 0, 3, '#6ee7b7');
        break;
      }
      case 'l01': { // Dragão
        const flap = Math.sin(t * 6 + atk * 5) * 4;
        // Wings
        poly(ctx, [[-2, -4], [-12, -14 - flap], [4, -10]], '#991b1b', '#fca5a5', 1.2);
        poly(ctx, [[-2, 4], [-12, 14 + flap], [4, 10]], '#991b1b', '#fca5a5', 1.2);
        // Dragon head & horns
        poly(ctx, [[17, 0], [5, -6], [-6, -4], [-6, 4], [5, 6]], '#dc2626', '#fde047', 1.4);
        poly(ctx, [[-3, -4], [-10, -9], [-1, -2]], '#fde047');
        poly(ctx, [[-3, 4], [-10, 9], [-1, 2]], '#fde047');
        circle(ctx, 6, -2.2, 1.4, '#fef08a');
        circle(ctx, 6, 2.2, 1.4, '#fef08a');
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
      case 'l03': { // Cronomante
        ctx.save();
        ctx.rotate(-s.angle);
        circle(ctx, 0, 0, 11.5, '#1e1b4b', '#c4b5fd', 1.6);
        // Clock hands
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(t * 2) * 8, Math.sin(t * 2) * 8);
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(-t * 5) * 6, Math.sin(-t * 5) * 6);
        ctx.stroke();
        circle(ctx, 0, 0, 2.5, '#a78bfa');
        ctx.restore();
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
      case 'l05': { // Caçador Sombrio
        rr(ctx, -4 - rec * 0.5, -2, 26, 4, 1.5);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Cloaked hood
        poly(ctx, [[6, 0], [-6, -9], [-10, 0], [-6, 9]], '#1e293b', '#64748b', 1.4);
        circle(ctx, 1, -2, 1.4, '#38bdf8');
        circle(ctx, 1, 2, 1.4, '#38bdf8');
        break;
      }
      case 'm01': { // Fênix
        const flap = Math.sin(t * 7 + atk * 4) * 3;
        poly(ctx, [[-1, -2], [-10, -15 - flap], [6, -9]], '#fb7185', '#fef08a', 1.3);
        poly(ctx, [[-1, 2], [-10, 15 + flap], [6, 9]], '#fb7185', '#fef08a', 1.3);
        poly(ctx, [[16, 0], [2, -5], [-8, 0], [2, 5]], '#f43f5e', '#fde047', 1.3);
        circle(ctx, 0, 0, 4.5, '#fef08a');
        break;
      }
      case 'm02': { // Leviatã
        const wave = Math.sin(t * 5) * 2;
        poly(ctx, [[17, 0], [6, -7], [-7, -5 + wave], [-11, 0], [-7, 5 - wave], [6, 7]], '#0284c7', '#7dd3fc', 1.4);
        // Trident crest
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(6, -6); ctx.lineTo(14, -8);
        ctx.moveTo(6, 6); ctx.lineTo(14, 8);
        ctx.stroke();
        circle(ctx, 3, 0, 3.5, '#e0f2fe');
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
      case 'm05': { // Arcanjo
        const flap = Math.sin(t * 4.5) * 2;
        poly(ctx, [[-2, -3], [-12, -16 - flap], [3, -8]], '#fef9c3', '#facc15', 1.2);
        poly(ctx, [[-2, 3], [-12, 16 + flap], [3, 8]], '#fef9c3', '#facc15', 1.2);
        // Holy spear
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-8, 0); ctx.lineTo(18 + atk * 4, 0);
        ctx.stroke();
        poly(ctx, [[20 + atk * 4, 0], [13, -3.5], [13, 3.5]], '#fff');
        circle(ctx, -2, 0, 5.5, '#fef08a', '#f59e0b', 1.4);
        break;
      }
      case 'ms01': { // Titan
        const slam = atk * 5;
        rr(ctx, -8, -11, 16, 22, 4);
        ctx.fillStyle = '#57534e';
        ctx.fill();
        ctx.strokeStyle = '#d6d3d1';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Twin stone fists
        rr(ctx, 4 + slam, -12, 10, 8, 3);
        ctx.fillStyle = '#78716c'; ctx.fill(); ctx.stroke();
        rr(ctx, 4 + slam, 4, 10, 8, 3);
        ctx.fillStyle = '#78716c'; ctx.fill(); ctx.stroke();
        circle(ctx, 0, 0, 4.5, '#2dd4bf', '#fff', 1);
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
        ctx.rotate(t * 1.4);
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          poly(ctx, [[0, -2], [14, 0], [0, 2]], '#bae6fd', '#e0f2fe', 1);
        }
        ctx.restore();
        ngon(ctx, 0, 0, 6, 6.5, 0, '#0284c7', '#fff', 1.4);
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
      case 'ms05': { // Executor
        ctx.save();
        ctx.rotate(atk * 1.2);
        poly(ctx, [[18, 0], [4, -10], [8, -2], [-6, 0], [8, 2], [4, 10]], '#f1f5f9', '#64748b', 1.4);
        circle(ctx, 0, 0, 4.5, '#0f172a', '#ef4444', 1.4);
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
        ctx.rotate(-s.angle - t * 1.5);
        starPath(ctx, 0, 0, 8, 13.5, 5, 0);
        ctx.fillStyle = '#e0f2fe';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ngon(ctx, 0, 0, 4, 6, t * 2, '#fff');
        ctx.restore();
        break;
      }
      case 'lg03': { // Zeus
        poly(ctx, [[-4, -4], [-12, -14], [3, -9]], '#fef9c3', '#facc15', 1.2);
        poly(ctx, [[-4, 4], [-12, 14], [3, 9]], '#fef9c3', '#facc15', 1.2);
        poly(ctx, [[-5, -2], [5, -6], [2, -1], [19, 0], [2, 1], [5, 6], [-5, 2]], '#fef08a', '#fff', 1.3);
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
        ctx.rotate(-s.angle + t * 2);
        circle(ctx, 0, 0, 12, null, '#f0abfc', 1.5);
        starPath(ctx, 0, 0, 4, 12, 4, t);
        ctx.fillStyle = '#fae8ff';
        ctx.fill();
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
      case 's04': { // Ceifador
        const slash = atk * 1.4;
        ctx.save();
        ctx.rotate(-slash);
        // Curved scythe blade
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-10, 6); ctx.lineTo(10, -8);
        ctx.stroke();
        poly(ctx, [[10, -8], [18, 2], [9, 10], [11, 0]], '#e2e8f0', '#38bdf8', 1.3);
        ctx.restore();
        circle(ctx, -2, 0, 6.5, '#0f172a', '#64748b', 1.5);
        circle(ctx, 1, -1.5, 1.4, '#38bdf8');
        circle(ctx, 1, 1.5, 1.4, '#38bdf8');
        break;
      }
      case 's05': { // Genesis
        ctx.save();
        ctx.rotate(-s.angle);
        circle(ctx, 0, 0, 8.5, '#16a34a', '#bbf7d0', 1.5);
        // Orbiting fire + life moons
        const a1 = t * 3;
        circle(ctx, Math.cos(a1) * 13, Math.sin(a1) * 13, 3, '#fb923c');
        circle(ctx, Math.cos(a1 + Math.PI) * 13, Math.sin(a1 + Math.PI) * 13, 3, '#86efac');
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
      case 'd02': { // Criador
        ctx.save();
        ctx.rotate(-s.angle + t * 1.4);
        for (let i = 0; i < 8; i++) {
          ctx.rotate(Math.PI / 4);
          poly(ctx, [[4, 0], [13, -3], [13, 3]], '#fff7ed', '#fde047', 1);
        }
        circle(ctx, 0, 0, 5.5, '#fff', '#f59e0b', 1.4);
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
      case 'rei01': { // Rei Soberano
        // Royal scepter + jeweled crown
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(17 + atk * 3, 0);
        ctx.stroke();
        circle(ctx, 17 + atk * 3, 0, 4.5, '#fde047', '#dc2626', 1.4);
        ctx.save();
        ctx.rotate(-s.angle);
        poly(ctx, [[-8, 5], [-9, -5], [-4, 0], [0, -8], [4, 0], [9, -5], [8, 5]], '#ffd166', '#92400e', 1.2);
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

  function drawBattlefield(ctx, def, state) {
    const s = state || {};
    const rar = (global.RARITIES && global.RARITIES[def.rarity]) || { color: '#9ca3af' };
    const t = s.t || 0;
    const atk = s.atk || 0;
    const angle = s.angle != null ? s.angle : -Math.PI / 2;

    ctx.save();
    if (s.alpha != null) ctx.globalAlpha = s.alpha;

    // Subtle rarity aura for higher rarities
    if (!s.isPreview && rar.order >= 3) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      circle(ctx, 0, 0, 19 + pulse * 2, rgba(rar.color, 0.08 + rar.order * 0.015));
    }

    drawBase(ctx, BASE_STYLE[def.id] || 'stone', rar.color, def.color, t);
    drawTurret(ctx, def, { t, atk, angle, rarColor: rar.color });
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
    const style = BASE_STYLE[def.id] || 'stone';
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

  function drawCuteTower(ctx, def, tx, ty, bounce, t, atk, angle) {
    ctx.save();
    ctx.translate(tx, ty + bounce);
    ctx.scale(1.15, 1.15);
    drawBattlefield(ctx, def, { t, atk, angle });
    ctx.restore();
  }

  function drawDeckDemo(ctx, def, w, h, t, hp, hov) {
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
    drawCuteTower(ctx, def, tx, ty, bounce, t, atkPulse, aimAngle);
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

  function drawDeckCard(ctx, def, w, h, t, hoverP, isHovered) {
    ctx.clearRect(0, 0, w, h);
    drawDeckStageBg(ctx, def, w, h, isHovered ? t : 0);
    drawDeckDemo(ctx, def, w, h, t, hoverP, isHovered);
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

  function drawConquestFrame(ctx, def, w, h, elapsed) {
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
      angle: -Math.PI / 6 + Math.sin(after * 1.8) * 0.35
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
    drawConquestFrame
  };
})(window);
