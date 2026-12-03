'use strict';

(function () {
  const charcoal = {
    edge: '#312927', face: '#584942', light: '#72605a', shade: '#413735', hot: '#a86448'
  };
  const sandstone = {
    edge: '#896a53', face: '#b68e63', light: '#c9a579', shade: '#9d7658', seam: '#a48363', sand: '#c09a6e'
  };

  function line(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function glaze(ctx, x, y, rx, ry, angle, tones) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(rx, ry);
    const blend = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [offset, color] of tones) blend.addColorStop(offset, color);
    ctx.fillStyle = blend;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const volcanicPlanes = [
    [[.18,.24],[.47,.65],[.76,.17],[.81,.77]],
    [[.13,.57],[.36,.16],[.63,.80],[.84,.33]],
    [[.20,.22],[.48,.83],[.66,.46],[.85,.66]],
    [[.15,.77],[.39,.29],[.59,.58],[.86,.20]],
    [[.12,.31],[.32,.73],[.70,.17],[.86,.69]],
    [[.17,.65],[.42,.19],[.63,.80],[.85,.40]]
  ];

  function volcanoGround(ctx, width, height, phase, draw) {
    const late = phase / 5;
    const unit = Math.min(width / 960, height / 600);
    const base = ctx.createLinearGradient(.15 * width, 0, .8 * width, height);
    base.addColorStop(0, `rgb(${58 - phase * 2} ${48 - phase} ${44 - phase})`);
    base.addColorStop(.55, `rgb(${65 - phase * 2} ${54 - phase * 2} ${49 - phase * 2})`);
    base.addColorStop(1, `rgb(${42 - phase} ${36 - phase} ${36 - phase})`);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    volcanicPlanes[phase].forEach(([nx, ny], i) => {
      const x = nx * width;
      const y = ny * height;
      const spread = unit * (27 + draw.noise(80 + i) * 22);
      glaze(ctx, x, y, spread * 2.4, spread * 1.6, .34, [
        [0, `rgba(113,80,67,${.11 - late * .05})`], [1, 'rgba(113,80,67,0)']
      ]);
      const seams = [[-.96,.06],[-.68,-.16],[-.16,-.28],[.08,-.03],[.47,-.15],[.95,-.12]];
      line(ctx, seams.map(([dx, dy]) => [x + dx * spread, y + dy * spread]), '#251e2059', Math.max(.55, 1.1 * unit));
      for (let face = 0; face < 5; face++) {
        const seed = phase * 171 + i * 23 + face * 5;
        const px = x + (draw.noise(seed) - .5) * spread * 1.9;
        const py = y + (draw.noise(seed + 1) - .5) * spread * 1.4;
        const span = unit * (14 + draw.noise(seed + 2) * 34);
        const outline = [[px-span,py+2],[px-span*.77,py-span*.28],[px+span*.13,py-span*.38],[px+span*.76,py-span*.12],[px+span,py+4],[px+span*.42,py+span*.21],[px-span*.40,py+span*.20]];
        draw.poly(ctx, outline, face % 2 ? '#51444064' : '#30292b96', '#211e224b', .9);
        line(ctx, outline.slice(1, 4), '#77605744', .85);
      }
      if (phase >= 2) {
        const shade = .11 + late * .05;
        glaze(ctx, x - 15 * unit, y + 16 * unit, spread * 1.17, spread * .63, -.14, [
          [0, `rgba(25,20,23,${shade})`], [.5, `rgba(25,20,23,${shade / 2})`], [1, 'rgba(25,20,23,0)']
        ]);
      }
    });

    for (let i = 0; i < 80; i++) {
      const x = draw.noise(i * 5 + 307) * width;
      const y = draw.noise(i * 5 + 308) * height;
      const size = unit * (.65 + draw.noise(i * 5 + 309) * 1.7);
      draw.oval(ctx, x, y, size, size * .57, i % 4 ? '#82706930' : '#22202454');
    }

    // Char and dormant fissures build up slowly, away from the bright lava channels.
    if (phase < 3) return;
    for (let i = 0; i < phase - 1; i++) {
      const x = width * (.12 + draw.noise(814 + i * 3) * .76);
      const y = height * (.16 + draw.noise(815 + i * 3) * .68);
      const length = unit * (15 + 21 * draw.noise(816 + i * 3));
      glaze(ctx, x, y, length * 1.2, length * .7, .5, [
        [0, 'rgba(22,17,19,.20)'], [.6, 'rgba(22,17,19,.09)'], [1, 'rgba(22,17,19,0)']
      ]);
      const fissure = [[x-length,y+4*unit], [x-length*.46,y], [x,y+3*unit], [x+length*.43,y-5*unit], [x+length,y-7*unit]];
      line(ctx, fissure, '#1f1c205e', 1.15 * unit);
      line(ctx, fissure.slice(1, 4), '#98604b3b', .85 * unit);
    }
  }

  function ashStone(ctx, draw, x, y, rx, ry) {
    const { poly } = draw;
    poly(ctx, [[x-rx,y],[x-rx*.71,y-ry],[x+rx*.38,y-ry*1.2],[x+rx,y-ry*.4],[x+rx*.68,y+1],[x-rx*.42,y+2]], charcoal.face, charcoal.edge, .9);
    poly(ctx, [[x-rx*.71,y-ry],[x+rx*.38,y-ry*1.2],[x+rx*.57,y-ry*.7],[x-rx*.33,y-ry*.45]], charcoal.light);
    poly(ctx, [[x+rx*.38,y-ry*1.2],[x+rx,y-ry*.4],[x+rx*.68,y+1],[x+rx*.14,y-ry*.42]], charcoal.shade);
  }

  function basalt(ctx, draw, x, y, width, height, lean = 0) {
    const { poly } = draw;
    const crown = x + lean;
    poly(ctx, [[x-width*.5,y],[x-width*.47,y-height+3],[crown-width*.20,y-height-1],[crown+width*.25,y-height],[x+width*.5,y-height+4],[x+width*.52,y-1],[x+width*.12,y+2]], charcoal.face, charcoal.edge, 1.1);
    poly(ctx, [[x-width*.47,y-height+3],[crown-width*.20,y-height-1],[crown+width*.25,y-height],[x+width*.5,y-height+4],[x-width*.13,y-height+6]], charcoal.light);
    poly(ctx, [[x-width*.13,y-height+6],[x+width*.5,y-height+4],[x+width*.52,y-1],[x+width*.12,y+2]], charcoal.shade);
    if (height > 23) line(ctx, [[x-width*.32,y-height+8],[x-width*.34,y-height*.45],[x-width*.25,y-height*.32]], '#79615a9c', .8);
  }

  function crater(ctx, draw, active = false) {
    const { poly, oval } = draw;
    draw.shadow(ctx, 27, 7);
    poly(ctx, [[-26,0],[-23,-7],[-17,-10],[-13,-16],[-6,-17],[0,-14],[6,-17],[16,-15],[24,-9],[28,-2],[17,4],[0,5],[-15,3]], charcoal.face, charcoal.edge, 1.1);
    oval(ctx, 2, -10, 18, 6.7, '#403233', '#7e645a', 1.1);
    oval(ctx, 2, -9, 13.8, 3.9, active ? '#815043' : '#382e2e');
    if (active) line(ctx, [[-7,-8],[-1,-9],[3,-8],[9,-10]], '#b77957', 1);
    poly(ctx, [[-25,0],[-17,-7],[-8,-5],[-3,-2],[4,-6],[17,-4],[23,-7],[27,-2],[16,3],[0,5],[-15,3]], charcoal.shade, charcoal.edge, .8);
    line(ctx, [[-16,-6],[-10,-5],[-5,-4]], '#77605a', .9);
  }

  function volcanoProp(ctx, kind, draw) {
    const { poly, oval } = draw;
    switch (kind) {
      case 'crater': crater(ctx, draw); break;
      case 'vent':
        crater(ctx, draw, true);
        basalt(ctx, draw, 18, -6, 5, 15, -1);
        basalt(ctx, draw, 23, -5, 6, 12, 1);
        break;
      case 'basalt':
        draw.shadow(ctx, 26, 6);
        basalt(ctx, draw, -15, 0, 11, 25, -3);
        basalt(ctx, draw, -5, -2, 15, 39, -1);
        basalt(ctx, draw, 7, 0, 11, 31, 2);
        basalt(ctx, draw, 17, 3, 10, 17, 1);
        ashStone(ctx, draw, -19, 3, 5, 4);
        break;
      case 'arch':
        draw.shadow(ctx, 26, 6);
        poly(ctx, [[-26,1],[-21,-12],[-17,-24],[-8,-32],[5,-36],[17,-31],[25,-18],[23,-5],[26,1],[13,2],[12,-13],[7,-20],[-2,-22],[-9,-17],[-13,-7],[-14,2]], charcoal.face, charcoal.edge, 1.15);
        poly(ctx, [[-17,-24],[-8,-32],[5,-36],[17,-31],[21,-26],[9,-29],[1,-28],[-8,-24],[-13,-17]], charcoal.light);
        poly(ctx, [[23,-20],[25,-18],[23,-5],[26,1],[19,2],[18,-9],[20,-17]], charcoal.shade);
        line(ctx, [[-19,-16],[-13,-14]], '#8a6f617a');
        line(ctx, [[11,-25],[16,-21],[24,-20]], '#372d2e', 1.1);
        break;
      case 'obelisk':
        draw.shadow(ctx, 23, 7);
        ashStone(ctx, draw, 0, 1, 22, 7);
        poly(ctx, [[-10,-3],[-8,-34],[-3,-43],[5,-39],[10,-31],[11,-3],[3,1]], charcoal.face, charcoal.edge, 1.1);
        poly(ctx, [[-8,-34],[-3,-43],[5,-39],[3,-32],[-4,-29]], charcoal.light);
        poly(ctx, [[3,-32],[10,-31],[11,-3],[3,1]], charcoal.shade);
        line(ctx, [[-3,-32],[0,-25],[-2,-20],[1,-16],[-2,-9]], '#392a2c', 2);
        line(ctx, [[0,-25],[-2,-20],[1,-16],[-2,-9]], charcoal.hot, .9);
        break;
      case 'terrace':
        draw.shadow(ctx, 26, 6);
        poly(ctx, [[-25,1],[-24,-4],[-15,-9],[-13,-19],[-4,-26],[13,-24],[14,-16],[21,-11],[24,1],[11,4]], charcoal.shade, charcoal.edge, 1.1);
        for (let step = 0; step < 5; step++) {
          const y = -step * 4;
          const left = -20 + step * 3;
          const right = 18 - step * 1.3;
          poly(ctx, [[left,y],[left+4,y-4],[right-1,y-4],[right,y],[right-1,y+2],[left,y+2]], charcoal.face, charcoal.edge, .75);
          line(ctx, [[left+2,y-.6],[right-1,y-.8]], step % 2 ? '#6f5951' : '#876555', .8);
        }
        break;
      case 'scoria':
        draw.shadow(ctx, 11, 3);
        ashStone(ctx, draw, -4, 0, 7, 6);
        ashStone(ctx, draw, 6, 2, 5, 4);
        break;
      case 'shards':
        draw.shadow(ctx, 10, 3);
        basalt(ctx, draw, -4, 0, 6, 11, -2);
        basalt(ctx, draw, 3, 1, 6, 8, 1);
        break;
      case 'soot':
        oval(ctx, -1, 1, 13, 4.1, '#18171a45');
        ashStone(ctx, draw, -4, 1, 5, 3);
        ashStone(ctx, draw, 4, 0, 4, 2.5);
        break;
    }
  }

  // Sand banks and openings are composed by hand for each phase. Coordinates are relative to the board.
  const desertDeposits = [
    [[.14,.45,.23,.19,-.18],[.49,.73,.27,.13,.36],[.85,.25,.22,.17,-.36]],
    [[.20,.18,.23,.15,.10],[.57,.55,.29,.21,-.22],[.91,.91,.16,.22,-.42]],
    [[.10,.76,.18,.23,-.48],[.42,.31,.22,.17,.32],[.79,.58,.28,.17,-.24]],
    [[.13,.42,.22,.15,.32],[.45,.87,.30,.19,-.30],[.84,.09,.23,.18,.03]],
    [[.17,.81,.24,.23,-.32],[.58,.25,.32,.17,.14],[.90,.64,.19,.24,.30]],
    [[.12,.18,.23,.20,-.24],[.46,.62,.24,.18,.24],[.85,.91,.27,.14,-.18]]
  ];

  const desertOpenings = [
    [[.18,.17,.13,.105,-.1],[.45,.37,.12,.14,.5],[.81,.76,.15,.125,-.23]],
    [[.23,.80,.15,.13,.34],[.53,.25,.105,.16,-.12],[.87,.42,.15,.10,-.42]],
    [[.13,.27,.12,.15,.06],[.46,.63,.155,.11,-.3],[.78,.14,.13,.11,.36]],
    [[.14,.72,.13,.115,-.1],[.52,.23,.15,.13,.1],[.82,.65,.17,.12,.33]],
    [[.13,.27,.14,.14,-.23],[.43,.58,.145,.11,.37],[.75,.83,.124,.145,-.30]],
    [[.18,.58,.145,.13,.30],[.53,.17,.16,.10,-.17],[.86,.51,.11,.15,.2]]
  ];

  function laySandstone(ctx, width, height, unit, draw) {
    ctx.fillStyle = '#ad8a68';
    ctx.fillRect(0, 0, width, height);
    const fills = ['#c3a27c', '#c8a781', '#bfa17d', '#c3a783', '#c0a07b'];
    let row = 0;
    for (let y = -13 * unit; y < height + 10 * unit; row++) {
      const rowHeight = (22 + draw.noise(701 + row) * 11) * unit;
      let cell = 0;
      for (let x = -(row % 2 ? 21 : 40) * unit; x < width + 5 * unit; cell++) {
        const n = 1900 + row * 101 + cell * 6;
        const span = (33 + draw.noise(n) * 37) * unit;
        const cut = (2.6 + draw.noise(n + 1) * 4.5) * unit;
        const lean = (draw.noise(n + 2) - .5) * 3.5 * unit;
        const lower = y + rowHeight - 1.05 * unit;
        const fill = fills[Math.floor(draw.noise(n + 3) * fills.length)];
        draw.poly(ctx, [[x+.9*unit,y+cut], [x+cut,y+1.1*unit], [x+span*.54,y+1.1*unit+lean], [x+span-cut,y+1.4*unit], [x+span-1.1*unit,y+cut], [x+span-1.2*unit,lower-cut], [x+span-cut,lower], [x+span*.40,lower+lean*.45], [x+cut,lower], [x+1.5*unit,lower-cut]], fill);
        if (draw.noise(n + 4) > .56) {
          line(ctx, [[x+cut,y+2.1*unit], [x+span*.43,y+2.3*unit+lean], [x+span*.7,y+2.8*unit]], '#e6c9a363', .75 * unit);
        }
        if (draw.noise(n + 5) > .83) {
          line(ctx, [[x+span*.7,lower], [x+span*.55,lower-4*unit], [x+span*.57,lower-7*unit]], '#9979586a', .75 * unit);
        }
        x += span;
      }
      y += rowHeight;
    }
  }

  function desertGround(ctx, width, height, phase, draw) {
    const unit = Math.min(width / 960, height / 600);
    const base = ctx.createLinearGradient(0, 0, width * .8, height);
    base.addColorStop(0, '#c3a073');
    base.addColorStop(.55, '#bd986d');
    base.addColorStop(1, '#af8b63');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    const paving = document.createElement('canvas');
    const openings = document.createElement('canvas');
    paving.width = openings.width = width;
    paving.height = openings.height = height;
    const stone = paving.getContext('2d');
    const mask = openings.getContext('2d');
    laySandstone(stone, width, height, unit, draw);
    desertOpenings[phase].forEach(([nx, ny, rx, ry, angle]) => {
      const x = nx * width;
      const y = ny * height;
      glaze(mask, x, y, rx * width, ry * height, angle, [[0,'#fff'], [.47,'#fffffff1'], [.76,'#ffffff78'], [1,'#ffffff00']]);
      // Smaller irregular exposures leave just a corner of the same slab under a sand lip.
      glaze(mask, x - rx * width * .61, y + ry * height * .24, rx * width * .66, ry * height * .46, angle + .43, [[0,'#ffffffeb'], [.58,'#ffffff91'], [1,'#ffffff00']]);
      mask.save();
      mask.globalCompositeOperation = 'destination-out';
      glaze(mask, x + rx * width * .18, y - ry * height * .57, rx * width * .58, ry * height * .47, angle - .32, [[0,'#ffffffed'], [.58,'#ffffff88'], [1,'#ffffff00']]);
      mask.restore();
    });
    stone.globalCompositeOperation = 'destination-in';
    stone.drawImage(openings, 0, 0);
    ctx.drawImage(paving, 0, 0);

    desertDeposits[phase].forEach(([nx, ny, rx, ry, angle], i) => {
      const x = nx * width;
      const y = ny * height;
      glaze(ctx, x, y, rx * width, ry * height, angle, [[0,'#dfb88859'], [.43,'#d8ad7c37'], [1,'#d8ad7c00']]);
      glaze(ctx, x + rx * width * .3, y + ry * height * .15, rx * width * .56, ry * height * .57, angle + .19, [[0,'#e2bd8d3d'], [.48,'#dfb68325'], [1,'#dfb68300']]);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const ridge = rx * width * .77;
      const bank = ry * height * .26;
      const crest = ctx.createLinearGradient(0, -bank, 0, bank);
      crest.addColorStop(0, '#eac29300');
      crest.addColorStop(.55, '#eac29372');
      crest.addColorStop(.77, '#b6815d54');
      crest.addColorStop(1, '#b6815d00');
      ctx.beginPath();
      ctx.moveTo(-ridge, bank * .2);
      ctx.bezierCurveTo(-ridge * .4, -bank * 1.9, ridge * .55, -bank, ridge, bank * .48);
      ctx.bezierCurveTo(ridge * .2, bank * .45, -ridge * .24, bank * 1.7, -ridge, bank * .2);
      ctx.fillStyle = crest;
      ctx.fill();
      ctx.restore();
      for (let streak = 0; streak < 4; streak++) {
        const jitter = draw.noise(582 + i * 11 + streak);
        const px = x + (jitter - .5) * rx * width;
        const py = y + (streak - 1) * 6 * unit;
        const arc = (17 + 27 * jitter) * unit;
        ctx.beginPath();
        ctx.moveTo(px - arc * .58, py + 2 * unit);
        ctx.quadraticCurveTo(px, py - 3.6 * unit, px + arc * .55, py + 1.4 * unit);
        ctx.strokeStyle = streak % 2 ? '#e1b98b5b' : '#905e4331';
        ctx.lineWidth = .8 * unit;
        ctx.stroke();
      }
    });

    for (let i = 0; i < 90; i++) {
      const x = draw.noise(440 + i * 4) * width;
      const y = draw.noise(441 + i * 4) * height;
      const dust = (.36 + .55 * draw.noise(442 + i * 4)) * unit;
      draw.oval(ctx, x, y, dust, dust * .58, i % 3 ? '#e7c39881' : '#9b71495c');
    }
  }

  function dressedBlock(ctx, draw, x, y, width, height) {
    const { poly } = draw;
    poly(ctx, [[x,y+1],[x+1,y-height+2],[x+width*.22,y-height],[x+width-2,y-height+.4],[x+width,y-height+3.5],[x+width-1,y]], sandstone.face, sandstone.edge, .8);
    poly(ctx, [[x+1,y-height+2],[x+width*.22,y-height],[x+width-2,y-height+.4],[x+width-3,y-height+2.1],[x+width*.28,y-height+2.4]], sandstone.light);
    if (width > 18) line(ctx, [[x+width-4,y-height+3],[x+width-5,y-3]], '#a47f62bb', .7);
  }

  function sandShoulder(ctx, draw, x, y, width) {
    const { poly } = draw;
    poly(ctx, [[x-width*.5,y+1],[x-width*.32,y-1],[x-width*.1,y-4],[x+width*.13,y-3],[x+width*.3,y-1],[x+width*.5,y+1],[x+width*.19,y+3],[x-width*.25,y+3]], sandstone.sand);
    line(ctx, [[x-width*.37,y],[x-width*.18,y-1.2],[x-width*.06,y-2.8],[x+width*.14,y-2.3]], '#d2ab80', .85);
  }

  function desertProp(ctx, kind, draw) {
    const { poly, oval } = draw;
    switch (kind) {
      case 'buried-wall':
        draw.shadow(ctx, 26, 6);
        dressedBlock(ctx, draw, -23, -2, 26, 10);
        dressedBlock(ctx, draw, 2, -2, 19, 10);
        dressedBlock(ctx, draw, -20, -12, 18, 9);
        dressedBlock(ctx, draw, -3, -12, 20, 8);
        dressedBlock(ctx, draw, -19, -21, 14, 8);
        poly(ctx, [[-21,-1],[-19,-30],[-16,-34],[-10,-31],[-9,-9],[-13,2]], sandstone.face, sandstone.edge, .95);
        line(ctx, [[-15,-31],[-16,-11],[-14,-4]], sandstone.light, 1.1);
        sandShoulder(ctx, draw, 0, 0, 50);
        break;
      case 'mine':
        draw.shadow(ctx, 24, 6);
        poly(ctx, [[-24,1],[-18,-13],[-12,-29],[1,-35],[14,-26],[23,-9],[25,1]], sandstone.face, sandstone.edge, 1.1);
        poly(ctx, [[-20,-8],[-16,-23],[-12,-29],[1,-35],[6,-31],[-2,-29],[-11,-24],[-14,-8]], sandstone.light);
        poly(ctx, [[-11,0],[-10,-16],[-5,-22],[7,-21],[13,-14],[13,0]], '#765b4c', '#8e6c54', 1.2);
        poly(ctx, [[-7,0],[-7,-14],[-4,-18],[6,-18],[10,-13],[9,0]], '#6b564b');
        line(ctx, [[-11,0],[-11,-17],[13,-16],[13,0]], '#8c634b', 2.8);
        line(ctx, [[-11,-17],[13,-16]], '#be9568', 1.5);
        oval(ctx, -9, -15, .8, .8, '#d3ae7d');
        oval(ctx, 10, -14, .8, .8, '#d3ae7d');
        sandShoulder(ctx, draw, 9, 1, 30);
        break;
      case 'arch':
        draw.shadow(ctx, 26, 6);
        poly(ctx, [[-25,1],[-21,-14],[-17,-28],[-9,-35],[4,-36],[13,-32],[22,-21],[23,-8],[25,1],[14,1],[11,-15],[7,-22],[-1,-24],[-9,-21],[-13,-13],[-14,1]], sandstone.face, sandstone.edge, 1.1);
        poly(ctx, [[-20,-20],[-17,-28],[-9,-35],[4,-36],[13,-32],[17,-27],[8,-29],[-4,-30],[-12,-25],[-16,-16]], sandstone.light);
        poly(ctx, [[15,-25],[22,-21],[23,-8],[25,1],[20,1],[17,-11],[16,-18]], sandstone.shade);
        line(ctx, [[-17,-16],[-12,-16]], sandstone.seam, .9);
        line(ctx, [[-5,-29],[-2,-23]], sandstone.seam, 1.1);
        line(ctx, [[11,-27],[7,-23]], sandstone.seam, .9);
        sandShoulder(ctx, draw, -13, 0, 21);
        sandShoulder(ctx, draw, 17, 0, 18);
        break;
      case 'hoodoo':
        draw.shadow(ctx, 21, 6);
        poly(ctx, [[-12,2],[-10,-6],[-6,-16],[-7,-23],[-11,-29],[-8,-34],[8,-35],[13,-31],[10,-27],[4,-25],[3,-15],[9,-5],[12,1]], sandstone.face, sandstone.edge, 1.05);
        poly(ctx, [[-11,-29],[-8,-34],[8,-35],[13,-31],[5,-29],[-2,-29]], sandstone.light);
        poly(ctx, [[4,-25],[3,-15],[9,-5],[12,1],[5,1],[1,-9],[-1,-16]], sandstone.shade);
        line(ctx, [[-7,-18],[-4,-17],[0,-18]], '#d7b48a', 1);
        line(ctx, [[-9,-9],[-1,-8],[3,-9]], sandstone.seam, .9);
        dressedBlock(ctx, draw, 11, 2, 10, 6);
        sandShoulder(ctx, draw, -3, 1, 29);
        break;
      case 'carved-stone':
        draw.shadow(ctx, 23, 7);
        poly(ctx, [[-21,2],[-17,-9],[-10,-28],[-2,-40],[4,-43],[14,-35],[17,-19],[24,-1],[14,4],[-8,4]], sandstone.face, sandstone.edge, 1.15);
        poly(ctx, [[-17,-9],[-10,-28],[-2,-40],[4,-43],[3,-37],[-4,-29],[-10,-10]], sandstone.light);
        poly(ctx, [[7,-38],[14,-35],[17,-19],[24,-1],[14,4],[11,-12],[11,-25]], sandstone.shade);
        line(ctx, [[7,-23],[4,-31],[-1,-31],[-5,-24],[-2,-18],[4,-17],[6,-22],[2,-25],[0,-22]], '#90694e', 1.55);
        line(ctx, [[-8,-12],[-4,-9],[2,-11],[7,-9]], '#987052', 1.1);
        sandShoulder(ctx, draw, -2, 2, 41);
        break;
      case 'stelae':
        draw.shadow(ctx, 26, 6);
        dressedBlock(ctx, draw, -26, 1, 49, 7);
        dressedBlock(ctx, draw, -21, -6, 40, 6);
        poly(ctx, [[-15,-10],[-14,-31],[-9,-37],[-1,-31],[-1,-9]], sandstone.face, sandstone.edge, 1);
        poly(ctx, [[4,-10],[4,-24],[9,-28],[17,-23],[18,-10]], sandstone.face, sandstone.edge, 1);
        poly(ctx, [[-14,-31],[-9,-37],[-1,-31],[-4,-30],[-9,-33]], sandstone.light);
        poly(ctx, [[4,-24],[9,-28],[17,-23],[15,-22],[9,-25]], sandstone.light);
        line(ctx, [[-10,-27],[-11,-21],[-7,-18],[-9,-14]], '#936e54', 1.15);
        line(ctx, [[10,-20],[8,-17],[12,-15]], '#936e54', 1.05);
        sandShoulder(ctx, draw, 7, 2, 41);
        break;
      case 'slab':
        draw.shadow(ctx, 13, 3.5);
        dressedBlock(ctx, draw, -12, 0, 16, 6);
        dressedBlock(ctx, draw, 2, 1, 9, 4);
        sandShoulder(ctx, draw, -5, 0, 13);
        break;
      case 'chips':
        draw.shadow(ctx, 13, 3);
        poly(ctx, [[-12,1],[-10,-4],[-4,-6],[1,-2],[0,1]], sandstone.shade, sandstone.edge, .72);
        poly(ctx, [[2,1],[4,-4],[9,-4],[12,1],[8,2]], sandstone.face, sandstone.edge, .72);
        line(ctx, [[-9,-4],[-4,-6],[-1,-3]], sandstone.light, .8);
        break;
      case 'brush':
        draw.shadow(ctx, 9, 2.4);
        line(ctx, [[-7,-4],[-2,-1],[0,0],[-2,-8]], '#8b7454', 1.1);
        line(ctx, [[0,0],[2,-7],[5,-9]], '#a18a60', 1.1);
        line(ctx, [[1,0],[3,-3],[7,-4]], '#9b835b', 1);
        oval(ctx, 2, 0, 3.8, 1.1, '#a4885e');
        break;
    }
  }

  CampaignScenery.register(1, {
    ground: volcanoGround,
    prop: volcanoProp,
    phases: [
      { landmark: 'crater', accents: ['scoria'], anchor: [.55,.61], memento: 'salamander' },
      { landmark: 'basalt', accents: ['shards','scoria'], anchor: [.67,.47], water: 'lava' },
      { landmark: 'arch', accents: ['scoria','shards'], anchor: [.65,.67], water: 'lava' },
      { landmark: 'obelisk', accents: ['shards','soot'], anchor: [.34,.39], water: 'lava' },
      { landmark: 'terrace', accents: ['scoria','soot'], anchor: [.70,.55], rise: 'lava' },
      { landmark: 'vent', accents: ['soot','shards'], anchor: [.45,.43], water: 'lava' }
    ]
  });

  CampaignScenery.register(3, {
    ground: desertGround,
    prop: desertProp,
    phases: [
      { landmark: 'buried-wall', accents: ['slab','brush'], anchor: [.36,.65] },
      { landmark: 'mine', accents: ['chips','slab'], anchor: [.63,.39] },
      { landmark: 'arch', accents: ['brush','chips'], anchor: [.73,.62] },
      { landmark: 'hoodoo', accents: ['chips','brush'], anchor: [.23,.35], rise: 'sand' },
      { landmark: 'carved-stone', accents: ['slab','chips'], anchor: [.64,.75], memento: 'lizard' },
      { landmark: 'stelae', accents: ['brush','slab'], anchor: [.84,.53] }
    ]
  });
})();
