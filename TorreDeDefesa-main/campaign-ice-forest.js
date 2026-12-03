'use strict';

// Snow and woodland landmarks are painted upright at the ground contact point.
(() => {
  const coldEdge = '#687f92';
  const mossEdge = '#39473a';

  function stroke(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function shape(ctx, outline, fill, outlineColor = null, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(...outline[0]);
    for (const curve of outline.slice(1)) {
      if (curve.length === 2) ctx.lineTo(...curve);
      else if (curve.length === 4) ctx.quadraticCurveTo(...curve);
      else ctx.bezierCurveTo(...curve);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (outlineColor) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = outlineColor;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  function linear(ctx, x0, y0, x1, y1, first, last) {
    const color = ctx.createLinearGradient(x0, y0, x1, y1);
    color.addColorStop(0, first);
    color.addColorStop(1, last);
    return color;
  }

  function floorWash(ctx, x, y, rx, ry, colors) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const fog = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fog.addColorStop(0, colors[0]);
    fog.addColorStop(0.55, colors[1]);
    fog.addColorStop(1, colors[2]);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fillStyle = fog;
    ctx.fill();
    ctx.restore();
  }

  const icePhases = [
    { landmark: 'cabin', accents: ['snow-wood'], anchor: [0.35, 0.43], memento: 'snowman' },
    { landmark: 'snow-pines', accents: ['snow-drift', 'small-snow-pine'], anchor: [0.31, 0.49] },
    { landmark: 'frozen-pond', accents: [], anchor: [0.64, 0.50] },
    { landmark: 'igloo', accents: ['snow-drift', 'snow-stones'], anchor: [0.43, 0.49] },
    { landmark: 'ice-crystals', accents: ['snow-stones', 'small-snow-pine'], anchor: [0.64, 0.47], rise: 'ice' },
    { landmark: 'ice-bank', accents: ['small-snow-pine', 'snow-drift'], anchor: [0.53, 0.65], water: 'ice' }
  ];

  function snowGround(ctx, width, height, phase, draw) {
    ctx.fillStyle = linear(ctx, 0, 0, width, height, '#bacbd0', '#91acbd');
    ctx.fillRect(0, 0, width, height);
    const [landX, landY] = icePhases[phase].anchor;
    floorWash(ctx, width * landX, height * landY, width * 0.37, height * 0.42,
      ['#dae4e57a', '#dce8ee33', '#dce8ee00']);
    floorWash(ctx, width * (0.76 - phase * 0.073), height * (0.28 + (phase % 3) * 0.14), width * 0.38, height * 0.26,
      ['#7898b047', '#8aadc426', '#8aadc400']);
    floorWash(ctx, width * 0.24, height * 0.86, width * 0.49, height * 0.22,
      ['#d8e1e49e', '#cfdee63a', '#cfdee600']);
    for (let i = 0; i < 25; i++) {
      const index = i * 7 + phase * 137;
      const x = draw.noise(index + 2) * width;
      const y = draw.noise(index + 3) * height;
      const size = 4 + draw.noise(index + 4) * 16;
      draw.oval(ctx, x, y, size, 1.1 + size / 6.6, '#deebec25');
      if (i % 3 === 0) stroke(ctx, [[x - size * 0.5, y + 1], [x + 1, y + 2], [x + size * 0.55, y]], '#7897ac39', 0.8);
    }
  }

  function cabin(ctx, draw) {
    draw.shadow(ctx, 24, 5);
    draw.oval(ctx, 8, 2, 22, 5, '#b8cfd4');
    draw.oval(ctx, -16, 1, 13, 4, '#d6e2e4');
    const wood = linear(ctx, -17, -20, 18, 2, '#a28a75', '#74676b');
    draw.poly(ctx, [[-19, 0], [-19, -20], [-7, -30], [18, -21], [21, -3], [12, 2]], wood, '#626a74', 1.15);
    draw.poly(ctx, [[12, 1], [11, -20], [20, -23], [21, -3]], '#786d71');
    for (const y of [-17, -12, -7, -2]) {
      stroke(ctx, [[-18, y], [12, y + 1], [20, y - 2]], '#675e62aa', 0.7);
    }
    draw.poly(ctx, [[8, -27], [8, -37], [14, -37], [15, -26]], '#8b7978', '#707581', 0.8);
    draw.oval(ctx, 11, -37.5, 4.1, 1.35, '#d5dfe2');
    shape(ctx, [[-25, -18], [-11, -36], [-5, -37, 22, -25], [24, -22], [28, -16], [19, -15], [13, -17], [-1, -16], [-11, -22], [-17, -17], [-24, -15]],
      linear(ctx, -13, -35, 3, -12, '#e2e9e9', '#a7bdc9'), coldEdge, 0.9);
    stroke(ctx, [[-22, -17], [-10, -33], [-4, -32], [19, -22], [23, -18]], '#d0dde1', 1.6);
    draw.poly(ctx, [[-12, -1], [-12, -12], [-9, -14], [-4, -12], [-4, 0]], '#665e64', '#6e6a72', 0.8);
    draw.oval(ctx, -6, -6.5, 0.7, 0.7, '#bc9b72');
    draw.poly(ctx, [[1, -13], [7, -13], [7, -7], [1, -7]], '#d4bb85', '#827774', 1);
    stroke(ctx, [[4, -13], [4, -7]], '#857573', 0.7);
    draw.oval(ctx, -14, 1.5, 10, 2.2, '#d8e4e5');
    draw.oval(ctx, 18, .9, 8.5, 2.6, '#c1d7dc');
  }

  function pine(ctx, draw, snowy, scale = 1) {
    ctx.save();
    ctx.scale(scale, scale);
    draw.shadow(ctx, 13, 3.2);
    draw.poly(ctx, [[-3, 1], [-3, -15], [3, -15], [2, 1]], snowy ? '#8b7b70' : '#786850', snowy ? '#736e6d' : '#564d3d', 0.8);
    const high = snowy ? '#77909a' : '#64795a';
    const low = snowy ? '#506d80' : '#415940';
    const edge = snowy ? '#5f7686' : mossEdge;
    for (const [peak, reach, bottom, gap] of [[-25, 18, -4, 6], [-35, 14, -13, 6], [-43, 10, -22, 5]]) {
      shape(ctx, [[0, peak], [reach * 0.52, bottom - 9, reach, bottom - 2], [reach - gap, bottom + 3, 2, bottom], [-5, bottom + 3, -reach, bottom - 1], [-reach * 0.56, bottom - 10, 0, peak]],
        linear(ctx, -3, peak, 3, bottom, high, low), edge, 0.85);
      if (snowy) {
        shape(ctx, [[0, peak], [reach * 0.42, bottom - 10, reach - 3, bottom - 5], [reach - 6, bottom - 3, 5, bottom - 8], [1, bottom - 11, -4, bottom - 6], [-8, bottom - 4, -reach + 3, bottom - 5], [-reach * 0.55, bottom - 10, 0, peak]],
          linear(ctx, -3, peak, 3, bottom, '#dae4e6', '#a7bdc9'));
      } else {
        stroke(ctx, [[-reach + 3, bottom - 4], [-8, bottom - 4], [-3, bottom - 8]], '#8b996642', 1.25);
      }
    }
    ctx.restore();
  }

  function pinePair(ctx, draw, snowy) {
    ctx.save();
    ctx.translate(10, -3);
    pine(ctx, draw, snowy, 0.70);
    ctx.translate(-17, 5);
    pine(ctx, draw, snowy, 1);
    ctx.restore();
  }

  function frozenPond(ctx, draw) {
    draw.shadow(ctx, 26, 7);
    const shore = [[-28, -4], [-24, -14, -8, -15], [3, -13, 12, -15], [28, -13, 28, -4], [27, 0, 22, 4], [14, 7, 3, 6], [-7, 8, -18, 4], [-28, 4, -28, -4]];
    shape(ctx, shore, '#b5cbd0', '#869fab', 0.9);
    shape(ctx, [[-23, -4], [-22, -11, -8, -12], [4, -9, 12, -12], [26, -11, 24, -3], [24, 0, 17, 3], [6, 3, 3, 4], [-12, 4, -19, 1], [-23, 1, -23, -4]],
      linear(ctx, -10, -12, 14, 4, '#b8d7de', '#7dabbc'), '#7296ab', 0.85);
    draw.oval(ctx, -13, -6, 8.1, 1.7, '#d7ebed7a');
    stroke(ctx, [[-5, -10], [1, -6], [-2, -5], [6, -1], [11, -2], [16, 1]], '#d0e6eb', 0.65);
    stroke(ctx, [[8, -11], [10, -8], [16, -8], [19, -6]], '#d5e8e9af', 0.65);
  }

  function igloo(ctx, draw) {
    draw.shadow(ctx, 24, 5);
    shape(ctx, [[-22, -1], [-22, -22, -12, -31, 0, -31], [14, -30, 21, -20, 22, -1], [9, 4, -8, 4], [-22, -1]],
      linear(ctx, -11, -28, 14, 2, '#e0e8e7', '#9ab8ca'), coldEdge, 1);
    stroke(ctx, [[-18, -18], [-9, -21], [1, -21], [14, -19], [18, -16]], '#8aabba', 0.8);
    stroke(ctx, [[-22, -9], [-14, -12], [2, -13], [14, -11], [21, -7]], '#879fad', 0.85);
    stroke(ctx, [[-3, -29], [-1, -22]], '#95afbb', 0.72);
    stroke(ctx, [[-9, -21], [-10, -13], [-12, -10]], '#95afbb', 0.72);
    stroke(ctx, [[7, -19], [8, -12]], '#8da7b6', 0.7);
    shape(ctx, [[-6, 1], [-5, -12, 1, -15, 8, -14], [13, -12, 17, -10, 18, 1], [8, 5, -6, 1]], '#a8c2ce', '#8299aa', 0.9);
    shape(ctx, [[4, 2], [4, -4, 7, -9, 11, -9], [15, -8, 17, -5, 17, 2], [9, 3, 4, 2]], '#617e91', '#788e9f', 0.75);
  }

  function snowStones(ctx, draw) {
    draw.shadow(ctx, 17, 3.6);
    draw.poly(ctx, [[-17, 0], [-15, -8], [-9, -11], [-4, -7], [-3, 0], [-9, 2]], '#91a6b1', '#778c9a', 0.8);
    draw.poly(ctx, [[-15, -8], [-10, -12], [-5, -9], [-4, -6], [-10, -6]], '#cad8db');
    draw.poly(ctx, [[-2, 2], [2, -5], [9, -7], [16, -1], [13, 2]], '#90a8b6', '#778e9c', 0.8);
    draw.oval(ctx, 8, -4, 5, 1.35, '#bdccd0');
  }

  function crystals(ctx, draw, bank = false) {
    draw.shadow(ctx, 24, 4.6);
    const cluster = bank
      ? [[-14, 9, 11, -3], [-3, 10, 24, 2], [12, 12, 19, -2], [19, 8, 11, 5]]
      : [[-16, 7, 12, -4], [-7, 8, 19, -1], [5, 8, 25, 4], [15, 7, 16, 2], [20, 5, 9, 3]];
    for (const [x, span, height, lean] of cluster) {
      draw.poly(ctx, [[x - span, 0], [x - span + 1, -height * 0.53], [x + lean, -height], [x + span - 2, -height * 0.53], [x + span, 0], [x + 1, 3]],
        '#84a7bd', '#6e8c9e', 0.85);
      draw.poly(ctx, [[x - span, 0], [x - span + 1, -height * 0.53], [x + lean, -height], [x + 1, -height * 0.48], [x + 1, 3]], '#abcbd4');
      stroke(ctx, [[x + 1, -height * 0.48], [x + lean, -height + 1]], '#d4e6e8b3', 0.82);
    }
    if (bank) {
      draw.oval(ctx, 2, 2.6, 24, 3.2, '#b4ced6');
      stroke(ctx, [[-16, 3], [-3, 4.5], [14, 3.7]], '#d0e1e6', 0.8);
    }
  }

  function snowProp(ctx, kind, draw) {
    switch (kind) {
      case 'cabin': cabin(ctx, draw); break;
      case 'snow-pines': pinePair(ctx, draw, true); break;
      case 'small-snow-pine': pine(ctx, draw, true, 0.66); break;
      case 'tall-snow-pine': pine(ctx, draw, true); break;
      case 'snow-wood':
        draw.shadow(ctx, 18, 4);
        draw.poly(ctx, [[-15,1],[-15,-13],[13,-13],[14,1],[10,3],[-13,3]], '#847363', '#68717c', 1.1);
        for (const [x,y] of [[-9,-3],[-3,-3],[4,-3],[-6,-8],[1,-8],[8,-7]]) draw.oval(ctx,x,y,3,2,'#b69a79','#756562',.7);
        draw.poly(ctx, [[-18,-13],[-7,-20],[12,-17],[17,-12],[10,-10],[-11,-11]], '#c6d9df', '#879fab', 1.1);
        break;
      case 'frozen-pond': frozenPond(ctx, draw); break;
      case 'igloo': igloo(ctx, draw); break;
      case 'snow-stones': snowStones(ctx, draw); break;
      case 'ice-crystals': crystals(ctx, draw); break;
      case 'ice-bank': crystals(ctx, draw, true); break;
      case 'snow-drift':
        shape(ctx, [[-16, 0], [-9, -2, -3, -7], [2, -10, 6, -6], [12, -3, 16, 0], [6, 3, -16, 0]], '#cbdadd', '#9fb9c6', 0.65);
        break;
    }
  }

  const forestPhases = [
    { landmark: 'oak', accents: ['bush', 'moss-stones'], anchor: [0.52, 0.44] },
    { landmark: 'willow', accents: ['wood-reeds', 'moss-stones'], anchor: [0.57, 0.43], water: 'wood', bankLandmark: true },
    { landmark: 'grove', accents: ['branches', 'bush'], anchor: [0.56, 0.57] },
    { landmark: 'moss-ledge', accents: ['fern', 'branches'], anchor: [0.63, 0.65], rise: 'wood', fence: true },
    { landmark: 'stump', accents: ['bush'], anchor: [0.43, 0.48], memento: 'fox' },
    { landmark: 'sign', accents: ['wood-reeds', 'oak'], anchor: [0.67, 0.48], water: 'rope', crossingCount: 3 }
  ];

  function forestGround(ctx, width, height, phase, draw) {
    const dry = phase === 2;
    ctx.fillStyle = linear(ctx, 0, 0, width, height, dry ? '#697650' : '#647751', dry ? '#515e43' : '#435d48');
    ctx.fillRect(0, 0, width, height);
    const [landX, landY] = forestPhases[phase].anchor;
    floorWash(ctx, width * landX, height * landY, width * 0.42, height * 0.37,
      ['#a2a46f75', '#9ba5702d', '#a2a46f00']);
    floorWash(ctx, width * (0.25 + phase * 0.045), height * 0.86, width * 0.56, height * 0.36,
      ['#354c3b69', '#3b54414a', '#3b544100']);
    floorWash(ctx, width * (0.71 - phase * 0.061), height * 0.1, width * 0.58, height * 0.27,
      ['#42574476', '#4d654932', '#42574400']);
    for (let i = 0; i < 75; i++) {
      const index = i * 6 + phase * 191;
      const x = draw.noise(index + 1) * width;
      const y = draw.noise(index + 2) * height;
      if (i % 5 === 0) {
        floorWash(ctx, x, y, 11 + draw.noise(index + 3) * 25, 6 + draw.noise(index + 4) * 9,
          ['#9b9a6d37', '#8b99662c', '#82906700']);
      } else {
        const lean = draw.noise(index + 5) < 0.5 ? -1 : 1;
        stroke(ctx, [[x - 2, y], [x + lean, y - 2], [x + 3 * lean, y - 2 - draw.noise(index + 3) * 3]], '#9b9f6c5c', 0.7);
        if (i % 3 === 0) stroke(ctx, [[x + 2, y + 1], [x + 5, y - 1.5]], '#31483863', 0.7);
      }
    }
  }

  function oak(ctx, draw) {
    draw.shadow(ctx, 21, 4);
    draw.poly(ctx, [[-10, 0], [-4, -6], [-5, -19], [-8, -24], [-4, -26], [1, -20], [5, -25], [10, -23], [4, -16], [4, -6], [11, 0], [4, 0], [1, 2], [-3, 0]],
      '#7a6850', '#514d41', 0.9);
    stroke(ctx, [[-1, -16], [-1, -7], [2, -3]], '#a28862', 0.95);
    shape(ctx, [[-25, -18], [-28, -25, -19, -30], [-20, -41, -9, -41], [-6, -48, 6, -44], [11, -46, 18, -39], [26, -38, 27, -31], [32, -25, 25, -19], [23, -13, 15, -15], [11, -12, 4, -17], [-2, -11, -10, -16], [-19, -12, -25, -18]],
      linear(ctx, -16, -43, 14, -14, '#90a367', '#426647'), mossEdge, 1.25);
    shape(ctx, [[-20, -25], [-16, -34, -11, -32], [-8, -41, 3, -39], [9, -41, 11, -36], [16, -38, 21, -32], [16, -28, 10, -30], [6, -24, 0, -29], [-7, -24, -11, -27], [-18, -22, -20, -25]], '#a2a8777d');
    stroke(ctx, [[-15, -23], [-10, -21], [-5, -24]], '#658052', 0.9);
    stroke(ctx, [[9, -19], [14, -23], [19, -22]], '#789159', 0.9);
    stroke(ctx, [[-21, -30], [-17, -33], [-13, -33]], '#afba7b99', 1.1);
  }

  function willow(ctx, draw) {
    draw.shadow(ctx, 22, 3.8);
    draw.poly(ctx, [[-12, 1], [-6, -5], [-4, -12], [-4, -24], [-7, -29], [-3, -31], [2, -26], [8, -32], [13, -31], [3, -18], [4, -6], [13, 1], [6, 1], [0, 4], [-3, 1]],
      '#78684e', '#514d3d', 0.9);
    shape(ctx, [[-25, -22], [-27, -30, -17, -34], [-12, -43, -3, -40], [4, -44, 14, -38], [23, -37, 26, -28], [28, -24, 26, -18], [19, -22, 18, -11], [12, -16, 11, -9], [7, -18, 4, -16], [3, -24, -4, -25], [-7, -14, -11, -13], [-15, -26, -17, -22], [-23, -19, -25, -22]],
      linear(ctx, -13, -40, 21, -12, '#8f9d68', '#557851'), mossEdge, 1);
    ctx.save();
    ctx.beginPath();
    for (const [x, top, bottom] of [[-21, -30, -14], [-16, -32, -9], [-11, -34, -5], [10, -34, -8], [16, -33, -5], [21, -30, -9], [25, -27, -12]]) {
      ctx.moveTo(x, top);
      ctx.quadraticCurveTo(x - 6, top + 10, x - 0.5, bottom);
    }
    ctx.strokeStyle = '#aec2869c';
    ctx.lineWidth = 1.05;
    ctx.stroke();
    ctx.restore();
    stroke(ctx, [[-7, -34], [0, -37], [7, -36], [12, -36]], '#bac78a87', 1.1);
  }

  function moss(ctx, draw, large = false) {
    draw.shadow(ctx, large ? 24 : 16, 4);
    const segments = large ? [[-10, 13, 16], [11, 14, 24]] : [[-8, 9, 11], [8, 9, 8]];
    for (const [x, size, height] of segments) {
      draw.poly(ctx, [[x - size, 0], [x - size + 1, -height * 0.52], [x - size * 0.35, -height + 2], [x + 4, -height], [x + size, -height * 0.43], [x + size - 2, 0], [x, 2]],
        linear(ctx, x - 5, -height, x + 6, 0, '#788273', '#565e55'), '#495751', 0.9);
      draw.poly(ctx, [[x + 4, -height], [x + size, -height * 0.43], [x + size - 2, 0], [x + 2, 1], [x + 1, -height * 0.40]], '#59665a');
      shape(ctx, [[x - size + 2, -height * 0.55], [x - size * 0.35, -height + 2], [x + 4, -height], [x + size - 3, -height * 0.54], [x + 8, -height * 0.6, x + 6, -height * 0.48], [x + 2, -height * 0.5, x, -height * 0.58], [x - 3, -height * 0.39, x - size + 2, -height * 0.55]], '#849760');
    }
  }

  function shrub(ctx, draw) {
    draw.shadow(ctx, 16, 3);
    shape(ctx, [[-17, 0], [-20, -9, -11, -10], [-10, -17, -3, -14], [4, -18, 8, -11], [15, -15, 18, -7], [20, -1, 15, 2], [-8, 3, -17, 0]],
      linear(ctx, -5, -13, 3, 0, '#849365', '#53714e'), mossEdge, 0.8);
    stroke(ctx, [[-9, -8], [-6, -6], [-2, -10]], '#a0ad79a0', 0.9);
    stroke(ctx, [[5, -6], [8, -5], [13, -8]], '#9cae7480', 0.9);
  }

  function branch(ctx, draw) {
    draw.shadow(ctx, 16, 2.8);
    draw.poly(ctx, [[-16, -3], [-9, -5], [-7, -9], [-4, -8], [-4, -5], [8, -6], [14, -3], [11, 1], [-11, 2]], '#8b7558', '#574f40', 0.75);
    draw.oval(ctx, 12, -2, 3.2, 2.8, '#b69772', '#655444', 0.65);
    stroke(ctx, [[-12, -2], [-5, -1], [3, -3], [8, -2]], '#aa9672', 0.83);
  }

  function mushrooms(ctx, draw, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    draw.poly(ctx, [[-1, 0], [-1, -5], [2, -5], [2, 1]], '#b2a180', '#71664d', 0.65);
    shape(ctx, [[-6, -5], [-6, -9, -1, -12], [4, -11, 6, -7], [6, -4, 0, -4], [-4, -4, -6, -5]], '#a77c60', '#74604b', 0.82);
    draw.oval(ctx, -1, -8.6, 1, 0.7, '#c5ac82');
    ctx.restore();
  }

  function stump(ctx, draw) {
    draw.shadow(ctx, 22, 4);
    shape(ctx, [[-20, 1], [-15, -4], [-13, -17], [-13, -22], [-8, -28], [-5, -23], [9, -25], [10, -18], [12, -28], [15, -26], [13, -12], [15, -4], [22, 0], [14, 1], [8, 4], [0, 1], [-6, 4], [-14, 1], [-20, 1]],
      linear(ctx, -11, -17, 12, 1, '#a48a65', '#665d49'), '#5b503f', 1);
    draw.oval(ctx, -0.5, -20.8, 12, 5.5, '#b19971', '#756146', 0.9);
    draw.oval(ctx, -0.5, -21, 7.4, 3.0, '#c2a782', '#977e57', 0.64);
    draw.oval(ctx, -1.1, -20.8, 3.9, 1.6, '#a98c68');
    stroke(ctx, [[-11, -13], [-9, -8], [-11, -3]], '#6b6047', 0.9);
    stroke(ctx, [[3, -14], [3, -7], [6, -4]], '#c3a57b', 0.9);
    draw.oval(ctx, -10, 0, 7.8, 2.2, '#708352');
    mushrooms(ctx, draw, 19, 2, 0.86);
    mushrooms(ctx, draw, -19, 0.3, 0.64);
  }

  function sign(ctx, draw) {
    draw.shadow(ctx, 13, 3.0);
    draw.poly(ctx, [[-2, 2], [-4, -29], [-2, -32], [2, -31], [3, 1]], '#91785b', '#584f42', 0.9);
    draw.poly(ctx, [[-18, -24], [-17, -29], [10, -29], [19, -23], [10, -18], [-17, -17]],
      linear(ctx, -9, -27, 11, -17, '#b39a70', '#8e7657'), '#655541', 0.95);
    stroke(ctx, [[-13, -23], [-2, -23], [4, -24]], '#665747', 0.9);
    stroke(ctx, [[5, -25], [10, -23], [5, -21]], '#675845', 0.9);
    draw.oval(ctx, -4, -25, 0.85, 0.85, '#756650');
    draw.oval(ctx, 2, -22, 0.75, 0.75, '#756650');
    draw.oval(ctx, -1, 1, 5, 1.5, '#7c905a');
  }

  function reeds(ctx, draw) {
    draw.shadow(ctx, 11, 2.2);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 3;
      stroke(ctx, [[x, 1], [x * 1.1 + 1, -7], [x * 1.6 + 1, -12 + Math.abs(i - 2) * 2]], i % 2 ? '#798a5d' : '#98a778', 1.1);
    }
    draw.oval(ctx, -6, -8, 1.35, 2.3, '#887653');
    draw.oval(ctx, 6, -10, 1.4, 2.7, '#887653');
  }

  function forestProp(ctx, kind, draw) {
    switch (kind) {
      case 'oak': oak(ctx, draw); break;
      case 'willow': willow(ctx, draw); break;
      case 'fir': pine(ctx, draw, false); break;
      case 'sapling':
        ctx.save(); ctx.scale(.59,.72); oak(ctx, draw); ctx.restore();
        break;
      case 'fern':
        draw.shadow(ctx, 9, 2);
        for (const [x,y] of [[-11,-7],[-8,-12],[-1,-14],[6,-11],[11,-6]]) {
          draw.poly(ctx, [[0,1],[x*.72,y*.72],[x,y],[x*.72-2,y*.52],[-1,0]], '#758753', '#516643', .65);
          stroke(ctx, [[0,0],[x*.7,y*.69]], '#98a367', .68);
        }
        break;
      case 'grove': pinePair(ctx, draw, false); break;
      case 'moss-stones': moss(ctx, draw); break;
      case 'moss-ledge': moss(ctx, draw, true); break;
      case 'bush': shrub(ctx, draw); break;
      case 'branches': branch(ctx, draw); break;
      case 'stump': stump(ctx, draw); break;
      case 'sign': sign(ctx, draw); break;
      case 'wood-reeds': reeds(ctx, draw); break;
    }
  }

  CampaignScenery.register(0, { ground: snowGround, phases: icePhases, prop: snowProp });
  CampaignScenery.register(2, { ground: forestGround, phases: forestPhases, prop: forestProp });
})();
