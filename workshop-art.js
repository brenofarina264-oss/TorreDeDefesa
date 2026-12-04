'use strict';

const WorkshopArt = (() => {
  const TAU = Math.PI * 2;
  const dark = '#091121';
  const metal = [
    ['#c7eee2', '#367f82', '#143646'], ['#f3d1a6', '#9a5f4c', '#382e49'],
    ['#def2af', '#687b55', '#233f3b'], ['#ead6be', '#817183', '#3c3b59']
  ];
  const back = ['#124e5c', '#47315a', '#43512e', '#504060'];
  const ink = ['#71ded3', '#ffc69e', '#d0df9e', '#ded3fc'];

  function poly(ctx, points, fill, stroke = dark, width = 0.8) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke = null, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function star(sides, high, low, angle = -Math.PI / 2) {
    return Array.from({ length: sides * 2 }, (_, i) => {
      const a = angle + i * Math.PI / sides;
      const r = i % 2 ? low : high;
      return [Math.cos(a) * r, Math.sin(a) * r];
    });
  }

  function glyph(ctx, kind, color, radius) {
    if (kind === 0) poly(ctx, star(4, radius, radius * 0.35), color);
    if (kind === 1) {
      oval(ctx, 0, 0, radius, radius * 0.69, null, color, Math.max(0.8, radius / 5));
      oval(ctx, 0, 0, radius * 0.42, radius * 0.42, color);
    }
    if (kind === 2) {
      for (let i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        poly(ctx, [[0,-radius], [radius * 0.22,-radius * 0.25], [0,0]], color);
      }
    }
    if (kind === 3) {
      for (const [x, y] of [[-0.48,0.25], [0.47,0.25], [0,-0.55]]) {
        oval(ctx, x * radius, y * radius, radius * 0.4, radius * 0.31, color, dark, 0.48);
      }
    }
  }

  function mark(ctx, signature, color, radius) {
    ctx.save();
    if (signature === 0) {
      for (let i = 0; i < 6; i++) {
        ctx.rotate(TAU / 6);
        poly(ctx, [[radius,0], [radius * 0.75,2], [radius * 0.73,-2]], color, null);
      }
    } else if (signature === 1) {
      oval(ctx, 0, 0, radius, radius * 0.85, null, color, 1.05);
      oval(ctx, 0, 0, radius * 0.7, radius * 0.58, null, color, 0.6);
    } else if (signature === 2) {
      for (let i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        oval(ctx, 0, 0, radius, radius * 0.32, null, color, 0.68);
      }
    } else {
      poly(ctx, [[0,-radius],[radius,0],[0,radius],[-radius,0],[0,-radius]], null, color, 1.1);
      poly(ctx, [[-radius,0],[radius,0]], null, color, 0.55);
      poly(ctx, [[0,-radius],[0,radius]], null, color, 0.55);
    }
    ctx.restore();
  }

  function shape(ctx, style, palette, pose) {
    const [light, mid, shade] = palette;
    if (style === 0) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.translate(-pose * 2.5, 0);
        poly(ctx, [[-12,9],[-11,-6],[-5,-16],[-1,-9],[-3,4],[-7,12]], mid);
        poly(ctx, [[-12,9],[-11,-6],[-5,-16],[-6,-4],[-9,8]], light, null);
        poly(ctx, [[-7,12],[-3,4],[-1,-9],[-2,6]], shade, null);
        ctx.restore();
      }
    } else if (style === 1) {
      for (const x of [-1, 1]) {
        for (const y of [-1, 1]) {
          ctx.save();
          ctx.scale(x, y);
          poly(ctx, [[3,4],[11,4+pose*2],[15,9+pose*3],[15,13],[10,13],[8,8]], shade);
          poly(ctx, [[9,5],[13,7],[11,11],[7,8]], light);
          ctx.restore();
        }
      }
      poly(ctx, [[-10,0],[-6,-9],[5,-10],[10,-4],[10,7],[1,11],[-8,6]], mid);
      poly(ctx, [[-8,0],[-5,-7],[4,-8],[0,-4]], light, null);
    } else if (style === 2) {
      oval(ctx, 0, 2, 13.8, 12.8, null, shade, 4.1);
      ctx.save();
      ctx.rotate(pose * 0.7);
      for (let i = 0; i < 3; i++) {
        ctx.rotate(TAU / 3);
        poly(ctx, [[8,-6],[15,-5],[16,2],[12,7],[8,4],[11,0]], mid);
        poly(ctx, [[8,-6],[15,-5],[16,2],[13,0],[13,-3]], light, null);
      }
      ctx.restore();
    } else {
      poly(ctx, [[-12,8],[-13,-4],[-7,-13],[3,-15],[11,-8],[13,3],[8,11],[-5,13]], shade);
      for (let i = -1; i <= 1; i++) {
        const y = i * 5;
        poly(ctx, [[-12,y+2],[-8,y-4],[1,y-5-pose*2],[9,y-3],[12,y+2],[3,y+4],[-6,y+4]], mid);
        poly(ctx, [[-11,y+1],[-8,y-4],[1,y-5-pose*2],[8,y-3],[-1,y-2],[-7,y]], light, null);
      }
    }
  }

  function ornaments(ctx, origin, detail, charge) {
    const color = ink[origin];
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      ctx.translate(-9, 7 + charge * side * 2);
      if (origin === 0) {
        poly(ctx, [[-5,3],[0,0],[0,-4],[2,0],[4,-3],[4,1],[1,4]], color);
      } else if (origin === 1) {
        poly(ctx, [[-4,-2],[4,-2],[4,2],[-4,2]], color);
        oval(ctx, -2, 0, 0.8, 0.8, dark);
        oval(ctx, 2, 0, 0.8, 0.8, dark);
      } else if (origin === 2) {
        poly(ctx, [[-3,4],[-4,-2],[-1,-6],[2,-2],[1,2],[4,-2],[6,0],[3,4]], color);
      } else {
        poly(ctx, [[-5,4],[-5,0],[-2,-3],[2,-3],[5,0],[5,4],[2,4],[2,0],[-2,0],[-2,4]], color);
      }
      if (detail) {
        for (let i = -4; i <= 4; i += 2) {
          poly(ctx, [[i,1],[i+0.4,2.4],[i+1,1.7]], null, dark, 0.28);
        }
      }
      ctx.restore();
    }
  }

  function weapon(ctx, def, charge, recoil, detail) {
    const { weapon: type, origin, pattern, temperament } = def.workshop;
    const [light, mid, shade] = metal[origin];
    const color = def.color;
    ctx.save();
    ctx.translate(5 - recoil * 3, 0);
    if (type === 0) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side);
        ctx.translate(charge * 2, charge);
        poly(ctx, [[-1,1],[10,1],[12,3],[7,4],[-1,4]], light);
        poly(ctx, [[3,2],[9,2]], null, color, 1.1);
        ctx.restore();
      }
    } else if (type === 1) {
      ctx.rotate(charge * 0.25);
      poly(ctx, [[1,-4],[8,-6],[12,0],[8,6],[1,4],[4,0]], mid);
      poly(ctx, [[4,0],[8,-4],[10,0],[8,4]], color, light);
    } else if (type === 2) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(1, side);
        ctx.rotate(charge * 0.36);
        poly(ctx, [[-1,1],[5,5],[10,4],[13,1],[9,2],[5,1],[2,-1]], mid);
        poly(ctx, [[6,4],[10,4],[13,1]], null, color, 1);
        ctx.restore();
      }
    } else {
      poly(ctx, [[0,-4],[9,-6+charge*2],[11,-3],[11,3],[9,6-charge*2],[0,4]], shade);
      for (let x = 2; x < 11; x += 2.6) poly(ctx, [[x,-4],[x,4]], null, light, 1.2);
      oval(ctx, 11, 0, 1.45, 3, color, dark);
    }
    if (detail) {
      poly(ctx, [[0,-3],[1,-2],[0,-1]], null, light, 0.35);
      oval(ctx, 3, 0, 0.64, 0.64, '#fff4d7');
    }
    ctx.translate(12, 0);
    if (pattern === 0) {
      oval(ctx, 0, 0, 2.5, 4, shade, light, 0.7);
      oval(ctx, 0.6, 0, 1.35, 2.2, color, dark, 0.45);
    } else if (pattern === 1) {
      poly(ctx, [[-2,-4],[1,-5],[3,-2],[3,2],[1,5],[-2,4]], color, dark, 0.7);
      poly(ctx, [[1,-3],[2,-1],[2,1],[1,3]], null, '#f8f7ff', 0.72);
    } else if (pattern === 2) {
      const spread = charge * 2;
      poly(ctx, [[-2,-2],[2,-6-spread],[3,-4-spread],[1,0],[3,4+spread],[2,6+spread],[-2,2]], light, dark, 0.7);
      oval(ctx, 0.8, 0, 1.1, 1.4, color);
    } else {
      poly(ctx, [[-3,3],[0,-2],[1,0],[4,-6],[3,0],[1,5],[0,2],[-3,6]], color, dark, 0.65);
      poly(ctx, [[-2,-5],[-1,-5],[1,-2]], null, light, 0.9);
    }
    const lugs = [[-2.8,0],[-1.2,-2.7],[-1.2,2.7],[1.9,0]];
    ctx.translate(-15, 0);
    ctx.rotate(temperament * Math.PI / 2 + charge * temperament * 0.4);
    const lugCount = temperament + 1;
    for (const [x, y] of lugs.slice(0, lugCount)) oval(ctx, x, y, 1, 1, color, dark, 0.4);
    ctx.restore();
  }

  function regulator(ctx, def, charge) {
    const { temperament, origin } = def.workshop;
    const [light, mid, shade] = metal[origin];
    ctx.save();
    ctx.translate(-10, -5);
    if (temperament === 0) {
      poly(ctx, [[-4,1],[-4,-3],[1,-5],[4,-2],[4,2],[0,4]], shade, light, 0.68);
      poly(ctx, [[-2,0],[2,0]], null, def.color, 1.25);
    } else if (temperament === 1) {
      for (const y of [-3, 0, 3]) {
        const offset = charge * (y ? 2 : 4);
        poly(ctx, [[-5-offset,y-1],[-1,y-1],[-1,y+1],[-4-offset,y+1]], y ? mid : def.color, light, 0.5);
      }
    } else if (temperament === 2) {
      ctx.rotate(-charge * 0.48);
      poly(ctx, [[-6,-4],[-3,-3],[-2,-1],[1,-4],[3,-2],[1,2],[-3,4],[-5,2],[-3,0]], mid, light, 0.7);
      poly(ctx, [[-3,0],[0,-2]], null, def.color, 1.2);
    } else {
      ctx.rotate(charge * 0.3);
      poly(ctx, [[-6,-4],[2,-4],[-1,0],[2,4],[-6,4],[-3,0]], shade, light, 0.7);
      poly(ctx, [[-4,3],[-1,3],[-2,-1-charge*2]], def.color, null);
    }
    ctx.restore();
  }

  function engrave(ctx, def) {
    const { body, origin } = def.workshop;
    const [light, , shade] = metal[origin];
    const panels = [
      [[-8,2,-0.2], [8,1,0.2], [-6,-6,0.34], [6,-5,-0.34]],
      [[-6,-4,0.6], [6,-4,-0.6], [-10,7,-0.65], [10,7,0.65]],
      [[0,-10,0], [-10,-1,-1.15], [11,2,1.2]],
      [[-5,4,-0.4], [-4,-3,-0.4], [4,-10,0.34], [6,7,0.5]]
    ];
    for (const [x,y,angle] of panels[body]) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      poly(ctx, [[-1.4,2],[-1.4,-1],[0,-2],[2,-2]], null, shade, 0.42);
      poly(ctx, [[-0.7,2],[-0.7,-0.8],[0.4,-1.3]], null, light, 0.25);
      oval(ctx, 1.4, 0.6, 0.55, 0.55, light, shade, 0.24);
      poly(ctx, [[1.13,0.8],[1.6,0.5]], null, shade, 0.19);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-5,4);
    ctx.quadraticCurveTo(-8,-1,-4,-6);
    ctx.moveTo(5,4);
    ctx.quadraticCurveTo(7,-1,3,-6);
    ctx.strokeStyle = shade;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 0.3;
    ctx.stroke();
  }

  function entranceParts(ctx, entrance, color, radius, open) {
    ctx.save();
    const r = radius + open * 7;
    if (entrance === 0) {
      poly(ctx, [[-r,5],[-r*0.7,0],[-3,5],[0,0],[4,5],[r*0.7,0],[r,5]], null, color, 1.3);
    } else if (entrance === 1) {
      for (let i = 0; i < 4; i++) {
        ctx.rotate(TAU / 4);
        poly(ctx, [[r,-2],[r+3,-2],[r+3,2],[r,2]], color, dark, 0.65);
      }
    } else if (entrance === 2) {
      ctx.rotate(-0.5);
      oval(ctx, 0, 0, r, r * 0.38, null, color, 1.45);
    } else {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        poly(ctx, [[r-7,-4],[r-1,-2],[r,5],[r-6,8],[r-3,3]], color, dark, 0.65);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function figure(ctx, def, state = {}) {
    if (def.workshop.version === 2) {
      ForgedTowerArt.figure(ctx, def.workshop.traits, state);
      return;
    }
    const { body, origin, core, movement, entrance, signature, temperament } = def.workshop;
    const { angle = -Math.PI / 4, charge = 0, atk = 0, detail = false, alpha = 1 } = state;
    const palette = metal[origin];
    const gesture = charge + atk * 0.45;
    const motion = movement;
    ctx.save();
    ctx.globalAlpha *= alpha;
    oval(ctx, 0, 8, 18, 10, '#09111eea', palette[2]);
    mark(ctx, signature, ink[origin], 17);
    entranceParts(ctx, entrance, palette[1], 14, gesture);
    ctx.translate(0, motion === 2 ? -3 - gesture * 5 : 0);
    if (motion === 1) ctx.rotate(0.19 + gesture * 0.52);
    if (motion === 3) ctx.scale(1 + gesture * 0.12, 0.89 - gesture * 0.22);
    if (motion === 2) {
      poly(ctx, [[-10,2],[-12,10],[-5,8],[-3,3]], palette[0]);
      poly(ctx, [[8,1],[13,9],[6,7],[3,3]], palette[0]);
    }
    if (motion === 0) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(gesture * 0.45);
        poly(ctx, [[-9,-8],[-15,-6],[-16,3],[-11,7],[-12,0]], palette[0]);
        ctx.restore();
      }
    }
    if (motion === 3) poly(ctx, [[-13,8],[-13,4],[-9,8],[-8,5],[-5,8],[1,8],[4,5],[7,8],[13,4],[13,8]], null, palette[0], 1.5);
    if (motion === 1) oval(ctx, 0, 3, 14, 6, null, palette[0], 1.35);
    shape(ctx, body, palette, gesture);
    if (detail) engrave(ctx, def);
    ornaments(ctx, origin, detail, charge);
    regulator(ctx, def, charge);
    const coreSize = 5.4 + gesture * (1.3 + temperament / 2);
    const glow = ctx.createRadialGradient(0, -2, 0, 0, -2, coreSize * 2);
    glow.addColorStop(0, `${def.color}9e`);
    glow.addColorStop(1, `${def.color}00`);
    oval(ctx, 0, -2, coreSize * 2, coreSize * 2, glow);
    ctx.save();
    ctx.translate(0, -2);
    ctx.rotate(charge * (core - 1) * 0.56);
    glyph(ctx, core, def.color, coreSize);
    ctx.restore();
    ctx.rotate(angle);
    weapon(ctx, def, charge, atk, detail);
    ctx.restore();
  }

  function backdrop(ctx, def, w, h) {
    const { origin, signature } = def.workshop;
    const blend = ctx.createLinearGradient(0, 0, 0, h);
    blend.addColorStop(0, '#0b1228');
    blend.addColorStop(0.59, back[origin]);
    blend.addColorStop(1, '#0a1423');
    ctx.fillStyle = blend;
    ctx.fillRect(0, 0, w, h);
    const scale = w / 640;
    ctx.save();
    ctx.scale(scale, h / 356);
    oval(ctx, 382, 153, 127, 123, '#0a192e54', '#c4e9ff46');
    oval(ctx, 382, 153, 118, 114, null, '#c4e9ff45');
    const color = `${ink[origin]}75`;
    for (let i = 0; i < 24; i++) {
      const x = 20 + (i * 67) % 595;
      const y = 27 + (i * 43) % 285;
      if (i % 3) oval(ctx, x, y, 1.3, 1.3, color);
      else poly(ctx, [[x-4,y],[x+4,y]], null, color, 1);
    }
    for (const [x, size] of [[68,1.03],[556,1.19],[110,0.63],[613,0.68]]) {
      ctx.save();
      ctx.translate(x, 307);
      ctx.scale(size, size);
      if (origin === 0) {
        for (const offset of [-13, 0, 14]) poly(ctx, [[offset,5],[offset+7,-24],[offset,-60],[offset+12,-51],[offset+16,-29],[offset+12,6]], '#143344', color);
      } else if (origin === 1) {
        poly(ctx, [[-19,10],[-19,-51],[-10,-61],[14,-61],[23,-51],[23,10]], '#302a49', color);
        for (let t = -41; t < 0; t += 12) poly(ctx, [[-10,t],[14,t]], null, color, 2);
      } else if (origin === 2) {
        poly(ctx, [[-18,10],[-20,-23],[-4,-62],[7,-25],[15,-37],[27,-5],[21,10]], '#283e35', color);
        poly(ctx, [[-4,-62],[-3,-10],[21,10]], null, color);
      } else {
        poly(ctx, [[-22,10],[-21,-24],[-14,-48],[0,-59],[15,-48],[23,-24],[23,10],[14,10],[14,-24],[0,-38],[-12,-24],[-12,10]], '#392d48', color);
      }
      ctx.restore();
    }
    ctx.translate(341, 281);
    ctx.scale(1, 0.34);
    oval(ctx, 0, 0, 194, 136, '#071120a6', '#b9cbec80');
    mark(ctx, signature, color, 133);
    ctx.restore();
  }

  function portrait(ctx, def, w, h) {
    if (def.workshop.version === 2) {
      ForgedTowerArt.portrait(ctx, def.workshop.traits, w, h);
      return;
    }
    const { origin, core } = def.workshop;
    backdrop(ctx, def, w, h);
    const scale = Math.min(w / 640, h / 356) * 6.15;
    ctx.save();
    ctx.translate(w * 0.51, h * 0.54);
    ctx.scale(scale, scale);
    ctx.save();
    ctx.translate(-1, 7);
    oval(ctx, 0, 9, 24, 8, '#070f20');
    poly(ctx, [[-23,1],[-19,9],[-7,15],[11,14],[22,8],[23,1],[11,7],[-7,8]], metal[origin][2], '#06101d');
    oval(ctx, 0, 1, 23, 11, metal[origin][2], metal[origin][0], 0.52);
    for (let i = -2; i <= 2; i++) {
      const x = i*6;
      poly(ctx, [[x,10],[x+1.1,11],[x,12.7],[x-1.1,11]], ink[origin], null);
    }
    ctx.restore();
    figure(ctx, def, { angle: -0.25, detail: true });
    ctx.save();
    ctx.translate(-23, -16);
    oval(ctx, 0, 0, 5, 5, dark, metal[origin][0], 0.35);
    glyph(ctx, core, def.color, 3.15);
    ctx.restore();
    ctx.restore();
  }

  function flight(ctx, def, x, y, angle, t) {
    const { signature, core, weapon: form } = def.workshop;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const color = def.color;
    const trail = 9 + form * 3;
    for (let i = 1; i <= 3; i++) {
      ctx.save();
      ctx.globalAlpha *= 0.32 - i * 0.06;
      ctx.translate(-i * trail / 3, Math.sin(t * 14 + i) * (signature + 1));
      mark(ctx, signature, color, 2 + i * 1.2);
      ctx.restore();
    }
    if (form === 2) ctx.rotate(t * 17);
    if (form === 1) ctx.scale(1.6, 0.75);
    if (form === 3) ctx.scale(0.82, 1.3);
    glyph(ctx, core, color, 4.7);
    ctx.restore();
  }

  function shot(ctx, fx, p) {
    const { def, from, angle, range, rays, impacts, projectile } = fx;
    const { signature, core, pattern, weapon: form } = def.workshop;
    const color = def.color;
    ctx.save();
    ctx.globalAlpha *= Math.max(0, 1 - p) ** 0.7;
    if (pattern === 2) {
      ctx.save();
      ctx.translate(from.x, from.y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.arc(0, 0, range * (p*0.4+0.6), -ForgedTowers.coneAngle, ForgedTowers.coneAngle);
      ctx.closePath();
      ctx.fillStyle = `${color}23`;
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      for (let i = 1; i <= 5; i++) {
        ctx.save();
        ctx.rotate((i-3)*0.205);
        ctx.translate(range*(0.49+p*0.4),0);
        mark(ctx, signature, color, 7+form);
        ctx.restore();
      }
      ctx.restore();
    }
    for (const [i, [a, b]] of rays.entries()) {
      if (pattern === 3 && p < 0.08 * i) continue;
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(Math.atan2(b.y-a.y, b.x-a.x));
      const span = Math.hypot(b.x-a.x, b.y-a.y);
      const amp = 2.2 + form;
      if (pattern === 3) poly(ctx, [[0,0],[span*0.22,-amp],[span*0.53,amp],[span*0.85,-amp],[span,0]], null, color, 2.8);
      else poly(ctx, [[0,0],[span*0.18,-amp],[span*0.88,-amp/2],[span,0],[span*0.88,amp/2],[span*0.18,amp]], `${color}9d`, color, 0.8);
      poly(ctx, [[0,0],[span,0]], null, '#f4fbef', 1.3);
      for (let t = 15 + p*18; t < span; t += 16) {
        ctx.save(); ctx.translate(t, 0); mark(ctx, signature, color, amp); ctx.restore();
      }
      ctx.restore();
    }
    if (!projectile) {
      ctx.save();
      ctx.translate(from.x + Math.cos(angle)*17, from.y + Math.sin(angle)*17);
      mark(ctx, signature, color, 4 + p * 14);
      ctx.restore();
    }
    for (const [i, impact] of impacts.entries()) {
      if (p < (pattern === 3 ? i*0.08 : 0)) continue;
      ctx.save();
      ctx.translate(impact.x, impact.y);
      ctx.rotate(form * 0.4 + p * (signature - 1));
      mark(ctx, signature, color, 7 + p * 17);
      glyph(ctx, core, color, 6 + p*5);
      ctx.restore();
    }
    ctx.restore();
  }

  function demo(ctx, def, w, h, t, range) {
    if (def.workshop.version === 2) {
      ForgedTowerArt.demo(ctx, def, w, h, t, range);
      return;
    }
    const scale = Math.min(w / 640, h / 356) * 2.23;
    const worldW = w / scale;
    const worldH = h / scale;
    backdrop(ctx, def, w, h);
    ctx.save();
    ctx.scale(scale, scale);
    const source = { x: worldW * 0.24, y: worldH * 0.5, range };
    const target = { x: source.x + range * 0.78, y: source.y - 4, radius: 7 };
    const enemies = [target];
    if (def.workshop.pattern >= 2) enemies.push(
      { x: target.x+8, y: target.y-19, radius: 7 }, { x: target.x+9, y: target.y+22, radius: 7 }
    );
    const aim = Math.atan2(target.y-source.y, target.x-source.x);
    const release = 0.52;
    const windup = def.workshop.windup;
    const travel = def.workshop.pattern === 0 ? Math.max(0, Math.hypot(target.x-source.x,target.y-source.y)-18)/def.projSpeed : 0;
    const hitAt = release + travel;
    const elapsed = t;
    const charge = elapsed < release ? Math.max(0, 1-(release-elapsed)/windup) : 0;
    const impact = ForgedTowers.hits(def, source, target, enemies);
    ctx.save();
    ctx.translate(source.x, source.y);
    figure(ctx, def, { angle: aim, charge, atk: elapsed >= release ? Math.max(0, 1-(elapsed-release)*3) : 0 });
    ctx.restore();
    for (const enemy of enemies) {
      oval(ctx, enemy.x, enemy.y+4, 9, 7, '#0c1020', '#d5ebff5e');
      const hit = elapsed >= hitAt && elapsed < hitAt + 0.25 && impact.some(entry => entry.target === enemy);
      oval(ctx, enemy.x, enemy.y, 7, 10, hit ? def.color : '#af7772', '#261e3d');
      oval(ctx, enemy.x, enemy.y, 3.4, 3.4, '#201e34', '#f3c8a6');
    }
    if (travel && elapsed >= release && elapsed < hitAt) {
      const dist = 18 + (elapsed-release)*def.projSpeed;
      flight(ctx, def, source.x+Math.cos(aim)*dist, source.y+Math.sin(aim)*dist, aim, elapsed);
    }
    if (travel && elapsed >= release && elapsed < release + 0.43) {
      shot(ctx, ForgedTowers.burst(def, source, target, []), (elapsed-release)/0.43);
    }
    if (elapsed >= hitAt && elapsed <= hitAt + 0.43) {
      shot(ctx, ForgedTowers.burst(def, source, target, impact, Boolean(travel)), (elapsed-hitAt)/0.43);
    }
    ctx.restore();
  }

  return { figure, portrait, flight, shot, demo };
})();
