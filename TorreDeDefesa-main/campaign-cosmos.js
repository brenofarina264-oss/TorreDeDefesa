'use strict';

(() => {
  const phases = [
    { landmark: 'porousArch', accents: ['basaltChips', 'crater'], anchor: [0.20, 0.69] },
    { landmark: 'runicMonolith', accents: [], anchor: [0.53, 0.29] },
    { landmark: 'meteorite', accents: ['impactDebris', 'crater'], anchor: [0.64, 0.44], rise: 'cosmos' },
    { landmark: 'observatory', accents: ['ringStone', 'bolts'], anchor: [0.18, 0.38] },
    { landmark: 'astronautSuit', accents: ['oxygenCanister', 'footprints'], anchor: [0.78, 0.42] },
    { landmark: 'landedSaucer', accents: ['basaltChips', 'landingMarks'], anchor: [0.83, 0.77] }
  ];

  const paint = {
    edge: '#1c1b2d', dark: '#2d2b41', mid: '#403b56', light: '#514c66', rim: '#635d78',
    metal: '#494b63', paleMetal: '#636174', glass: '#313750', reflection: '#565f7b',
    tan: '#766849', side: '#584a4e', runeOuter: '#766847', runeCore: '#a2905b'
  };

  // Faint deposits give the dark ground a sense of depth. They leave the path
  // and the units as the strongest shapes on the board.
  const deposits = [
    [[0.18, 0.70, 0.20], [0.77, 0.19, 0.24]],
    [[0.52, 0.26, 0.22], [0.65, 0.80, 0.19]],
    [[0.67, 0.45, 0.27], [0.20, 0.20, 0.21]],
    [[0.18, 0.36, 0.21], [0.76, 0.69, 0.27]],
    [[0.79, 0.42, 0.22], [0.28, 0.73, 0.27]],
    [[0.82, 0.77, 0.22], [0.27, 0.28, 0.23]]
  ];

  function ground(ctx, width, height, phase, draw) {
    const gradient = ctx.createLinearGradient(0, 0, width * 0.86, height);
    gradient.addColorStop(0, '#161327');
    gradient.addColorStop(0.54, '#19152c');
    gradient.addColorStop(1, '#111022');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    for (const [x, y, size] of deposits[phase]) {
      const color = ctx.createRadialGradient(x * width, y * height, 0, x * width, y * height, size * width);
      color.addColorStop(0, 'rgba(87, 72, 113, .17)');
      color.addColorStop(1, 'rgba(87, 72, 113, 0)');
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, width, height);
    }

    for (let index = 0; index < 21; index++) {
      const n = phase * 98 + index * 3;
      const x = (0.03 + 0.94 * draw.noise(n + 1)) * width;
      const y = (0.04 + 0.92 * draw.noise(n + 2)) * height;
      const radius = 0.45 + draw.noise(n + 3) * 0.53;
      draw.oval(ctx, x, y, radius, radius, index % 6 === 0 ? '#665d80' : '#504962');
    }
    ctx.restore();
  }

  function line(ctx, points, stroke, width = 1) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], index) => index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.stroke();
    ctx.restore();
  }

  function pore(ctx, draw, x, y, radius) {
    draw.oval(ctx, x, y + 0.5, radius + 0.6, radius * 0.61 + 0.5, paint.light);
    draw.oval(ctx, x + 0.2, y, radius, radius * 0.64, paint.edge);
    draw.oval(ctx, x + 0.4, y - 0.3, radius * 0.62, radius * 0.36, paint.dark);
  }

  const props = {
    porousBoulder(ctx, draw) {
      draw.shadow(ctx, 27, 5);
      draw.poly(ctx, [[-25,-4],[-23,-13],[-14,-23],[0,-26],[10,-23],[21,-22],[26,-14],[25,-5],[16,0],[-15,1]], paint.mid, paint.edge, 1.4);
      draw.poly(ctx, [[-23,-13],[-14,-23],[0,-26],[10,-23],[21,-22],[14,-16],[4,-19],[-10,-16],[-17,-9],[-23,-8]], paint.light);
      draw.poly(ctx, [[14,-16],[21,-22],[26,-14],[25,-5],[16,0],[13,-7]], paint.dark);
      line(ctx, [[-11,-21],[-4,-23],[2,-23],[7,-21]], paint.rim, .85);
      pore(ctx, draw, -14, -11, 3.1);
      pore(ctx, draw, -6, -17, 2.2);
      pore(ctx, draw, 3, -12, 4);
      pore(ctx, draw, 12, -7, 2.4);
    },
    porousArch(ctx, draw) {
      draw.shadow(ctx, 24, 5);
      const rock = [[-23, -2], [-21, -14], [-17, -22], [-16, -29], [-8, -36], [2, -38], [13, -32], [18, -25], [22, -17], [22, -3], [16, -1], [11, -4], [11, -16], [8, -23], [3, -26], [-2, -25], [-7, -21], [-10, -14], [-11, -4], [-16, 0]];
      draw.poly(ctx, rock, paint.mid, paint.edge, 1.6);
      draw.poly(ctx, [[-20, -14], [-16, -28], [-8, -36], [2, -38], [13, -32], [16, -27], [6, -31], [-1, -29], [-11, -24], [-16, -11], [-21, -6]], paint.light);
      draw.poly(ctx, [[14, -29], [18, -25], [22, -17], [22, -3], [16, -1], [17, -11], [15, -20]], paint.dark);
      line(ctx, [[-12, -29], [-7, -32], [1, -35], [7, -33]], paint.rim, 0.85);
      pore(ctx, draw, -17, -14, 2.5);
      pore(ctx, draw, -12, -25, 1.8);
      pore(ctx, draw, 5, -31, 2.3);
      pore(ctx, draw, 15, -19, 2.7);
      pore(ctx, draw, 18, -8, 1.8);
    },
    runicMonolith(ctx, draw) {
      draw.shadow(ctx, 18, 5);
      draw.poly(ctx, [[-17, -2], [-15, -13], [-12, -32], [-5, -44], [7, -47], [15, -37], [15, -20], [19, -5], [12, 0], [-10, 0]], paint.dark, paint.edge, 1.6);
      draw.poly(ctx, [[-17, -2], [-11, -29], [-5, -44], [7, -47], [12, -34], [9, -17], [11, -3], [-10, 0]], paint.mid);
      draw.poly(ctx, [[-12, -31], [-5, -44], [7, -47], [10, -41], [3, -40], [-5, -34], [-9, -14], [-14, -10]], paint.light);
      line(ctx, [[-14, -5], [-10, -9], [-5, -10]], paint.rim, 0.9);
      line(ctx, [[11, -34], [12, -25], [10, -20], [13, -12]], paint.edge, 1);
      const rune = [[0, -12], [0, -18], [-5, -20], [-6, -28], [1, -34], [7, -31], [7, -25], [3, -22], [-1, -24], [-1, -28], [2, -29], [3, -26]];
      line(ctx, rune, '#37313e', 3.8);
      line(ctx, rune, paint.runeOuter, 2.2);
      line(ctx, rune, paint.runeCore, 1.1);
    },
    meteorite(ctx, draw) {
      draw.shadow(ctx, 25, 6);
      draw.oval(ctx, 2, -1, 24, 5, '#29253a', '#302941', 1);
      draw.poly(ctx, [[-22, -4], [-20, -10], [-16, -18], [-12, -20], [-9, -28], [0, -32], [8, -28], [13, -29], [18, -20], [22, -17], [22, -7], [16, -2], [0, 1], [-15, 0]], paint.dark, paint.edge, 1.5);
      draw.poly(ctx, [[-19, -9], [-16, -17], [-12, -19], [-9, -28], [0, -31], [8, -27], [13, -28], [16, -24], [9, -23], [6, -19], [0, -21], [-4, -15], [-9, -13], [-11, -6]], '#594858');
      draw.poly(ctx, [[-4, -15], [0, -21], [6, -19], [9, -23], [16, -24], [21, -17], [20, -8], [13, -5], [3, -6]], '#453b52');
      line(ctx, [[0, -30], [4, -26], [2, -21], [8, -17]], '#70545a', 1.2);
      line(ctx, [[11, -25], [10, -21], [14, -15], [17, -11]], '#66505a', 0.9);
      pore(ctx, draw, -13, -11, 2.9);
      pore(ctx, draw, -4, -23, 2.3);
      pore(ctx, draw, 3, -12, 2.6);
      pore(ctx, draw, 15, -8, 2.3);
    },
    observatory(ctx, draw) {
      draw.shadow(ctx, 21, 5);
      draw.poly(ctx, [[-15, -2], [-13, -6], [13, -6], [17, -2], [11, 0], [-10, 0]], paint.dark, paint.edge, 1.3);
      draw.poly(ctx, [[-8, -5], [-5, -22], [0, -25], [3, -22], [10, -5], [5, -4], [2, -11], [-4, -11], [-6, -4]], paint.metal, paint.edge, 1.4);
      draw.oval(ctx, -1, -19, 5, 5, paint.paleMetal, paint.edge, 1.25);
      draw.oval(ctx, -1, -19, 1.7, 1.7, paint.dark);
      draw.poly(ctx, [[-14, -33], [-10, -26], [-3, -23], [5, -23], [12, -26], [17, -30], [19, -34], [8, -41], [-2, -42]], paint.metal, paint.edge, 1.6);
      draw.poly(ctx, [[-14, -33], [-7, -32], [1, -32], [10, -33], [19, -34], [14, -29], [6, -26], [-1, -26], [-8, -29]], paint.light);
      line(ctx, [[-13, -33], [-5, -34], [2, -34], [10, -36], [18, -34]], paint.rim, 1.2);
      line(ctx, [[2, -34], [6, -42], [13, -45]], paint.rim, 1.5);
      draw.oval(ctx, 13, -45, 2.4, 2.4, paint.tan, paint.edge, 0.8);
    },
    astronautSuit(ctx, draw) {
      draw.shadow(ctx, 17, 5);
      draw.poly(ctx, [[-15, -13], [-16, -26], [-11, -34], [-5, -32], [-4, -18]], paint.dark, paint.edge, 1.4);
      draw.poly(ctx, [[-9, -12], [-9, -2], [-5, 0], [-2, -3], [0, -13], [4, -2], [9, 0], [12, -3], [9, -14], [10, -24], [5, -29], [-7, -29], [-11, -24]], paint.metal, paint.edge, 1.55);
      draw.poly(ctx, [[-10, -25], [-15, -24], [-19, -17], [-18, -10], [-14, -8], [-10, -12], [-12, -16], [-8, -20]], paint.paleMetal, paint.edge, 1.3);
      draw.poly(ctx, [[8, -25], [13, -24], [17, -19], [16, -13], [12, -10], [8, -13], [11, -17], [7, -20]], paint.dark, paint.edge, 1.35);
      draw.oval(ctx, 0, -30, 11, 11, paint.paleMetal, paint.edge, 1.55);
      draw.oval(ctx, 1, -31, 8.5, 6.3, paint.glass, paint.edge, 1.05);
      line(ctx, [[-4, -33], [-1, -35], [3, -35]], paint.reflection, 1.7);
      draw.poly(ctx, [[-6, -23], [6, -23], [5, -16], [-5, -16]], paint.paleMetal, paint.dark, 0.9);
      line(ctx, [[-5, -21], [-2, -21]], paint.tan, 1.3);
      line(ctx, [[-7, -13], [8, -13]], paint.light, 1.1);
      line(ctx, [[-9, -4], [-3, -4]], paint.dark, 1.7);
    },
    landedSaucer(ctx, draw) {
      draw.shadow(ctx, 25, 5);
      draw.poly(ctx, [[-14, -12], [-19, -5], [-20, -1], [-14, -1], [-11, -5], [-8, -11]], paint.metal, paint.edge, 1.2);
      draw.poly(ctx, [[10, -11], [13, -5], [16, -1], [21, -1], [20, -5], [15, -12]], paint.dark, paint.edge, 1.2);
      draw.poly(ctx, [[-2, -10], [-3, -3], [-1, 0], [4, 0], [5, -4], [3, -11]], paint.paleMetal, paint.edge, 1.2);
      draw.oval(ctx, 0, -12, 23, 8.5, paint.dark, paint.edge, 1.55);
      draw.oval(ctx, 0, -15, 24, 6.2, paint.metal, paint.edge, 1.35);
      line(ctx, [[-21, -14], [-12, -11], [0, -10], [12, -11], [21, -14]], paint.light, 1.1);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-13, -16);
      ctx.bezierCurveTo(-11, -33, 13, -33, 14, -16);
      ctx.quadraticCurveTo(0, -10, -13, -16);
      ctx.closePath();
      ctx.fillStyle = paint.glass;
      ctx.strokeStyle = paint.edge;
      ctx.lineWidth = 1.3;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      draw.oval(ctx, 2.5, -20.5, 4.1, 3.9, '#78897d', '#3b4855', .7);
      draw.oval(ctx, 1.5, -20.8, .95, .65, '#303e4a');
      draw.oval(ctx, 4.5, -20.8, 1, .65, '#303e4a');
      line(ctx, [[-10, -20], [-7, -24], [-2, -26], [4, -26]], paint.reflection, 1.65);
      line(ctx, [[-10, -16], [-2, -14], [7, -14], [12, -16]], paint.rim, 1.2);
      for (const [x, y] of [[-16,-10],[-8,-7],[1,-6],[10,-7],[18,-10]]) {
        draw.oval(ctx, x, y, 1.65, 1.2, x === 1 ? '#79694b' : '#657080');
      }
    },
    basaltChips(ctx, draw) {
      draw.shadow(ctx, 17, 4);
      for (const [x, y] of [[-12, -4], [0, 0], [11, -3]]) {
        draw.poly(ctx, [[x - 5, y - 1], [x - 4, y - 6], [x + 2, y - 9], [x + 6, y - 6], [x + 5, y - 1]], paint.mid, paint.edge, 1.1);
        line(ctx, [[x - 3, y - 6], [x + 2, y - 8], [x + 5, y - 6]], paint.light, 0.8);
      }
    },
    crater(ctx, draw) {
      draw.oval(ctx, 0, -1, 13, 5.7, '#252139', '#322b43', 1.1);
      draw.oval(ctx, 0, -0.7, 10, 3.3, '#1b182b');
      line(ctx, [[-11, -2], [-5, -4], [5, -4], [11, -2]], '#3b324b', 0.9);
    },
    impactBasin(ctx, draw) {
      draw.shadow(ctx, 34, 11);
      draw.poly(ctx, [[-37,1],[-29,-10],[-15,-16],[9,-16],[24,-12],[37,-2],[30,5],[12,10],[-13,9],[-29,6]], '#3e354e', '#231e33', 1.15);
      draw.poly(ctx, [[-30,-3],[-22,-10],[-10,-13],[11,-12],[25,-8],[30,-2],[17,5],[-12,6],[-23,3]], '#242034');
      draw.poly(ctx, [[-37,1],[-28,-3],[-19,2],[-9,6],[8,6],[26,2],[37,-2],[30,5],[12,10],[-13,9],[-29,6]], '#322d45');
      line(ctx, [[-27,-8],[-15,-13],[-7,-13],[7,-14],[16,-11]], '#5b4b66', .95);
      line(ctx, [[-23,3],[-13,6],[-4,7],[8,6]], '#544865', .75);
      draw.oval(ctx, 4, -2, 11, 2.8, '#2a243a');
    },
    impactDebris(ctx, draw) {
      draw.shadow(ctx, 17, 4);
      draw.poly(ctx, [[-13,-1],[-7,-7],[-1,-6],[2,-3],[-2,-1]], paint.dark, paint.edge, 0.9);
      draw.poly(ctx, [[1,-6],[9,-14],[14,-11],[13,-7],[9,-3]], paint.mid, paint.edge, 1.1);
      draw.poly(ctx, [[10,-12],[14,-11],[12,-9],[7,-8]], '#66515d');
      pore(ctx, draw, -5, -4, 1.5);
    },
    ringStone(ctx, draw) {
      draw.shadow(ctx, 12, 4);
      draw.poly(ctx, [[-9,-1],[-10,-5],[-7,-16],[-2,-21],[6,-20],[9,-14],[9,-3],[5,0]], paint.mid, paint.edge, 1.15);
      draw.oval(ctx, 0, -11, 4.7, 4.8, paint.side, paint.tan, 0.9);
      line(ctx, [[-7,-7],[-4,-8],[4,-12],[7,-15]], paint.tan, 1.2);
    },
    bolts(ctx, draw) {
      draw.shadow(ctx, 12, 3);
      for (const [x, y] of [[-7,-2],[2,-5],[7,0]]) {
        draw.oval(ctx, x, y, 2.6, 1.9, paint.metal, paint.edge, 0.9);
        line(ctx, [[x-0.8,y+0.3],[x+0.8,y-0.3]], paint.dark, 0.8);
      }
    },
    oxygenCanister(ctx, draw) {
      draw.shadow(ctx, 13, 4);
      draw.poly(ctx, [[-10,-2],[-11,-5],[-7,-10],[4,-13],[8,-11],[10,-7],[7,-3],[-5,0]], paint.metal, paint.edge, 1.1);
      line(ctx, [[-8,-4],[-5,-7],[5,-10],[7,-9]], paint.paleMetal, 1.15);
      line(ctx, [[0,-11],[0,-7],[3,-4]], paint.dark, 1.3);
      draw.poly(ctx, [[7,-10],[11,-11],[12,-9],[10,-6]], paint.dark, paint.edge, 0.8);
    },
    footprints(ctx, draw) {
      for (const [x, y] of [[-9,-6],[-2,-2],[5,-4],[11,0]]) {
        draw.oval(ctx, x, y, 3.2, 1.6, '#27243b', '#322c45', 0.65);
      }
    },
    landingMarks(ctx, draw) {
      draw.oval(ctx, -1, -2, 13, 5, null, '#332d47', 0.9);
      for (const [x, y] of [[-7,-1],[1,-5],[8,0]]) draw.oval(ctx, x, y, 2.8, 1.5, '#3c334e');
    }
  };

  CampaignScenery.register(4, {
    ground,
    phases,
    prop(ctx, kind, draw) {
      props[kind](ctx, draw);
    }
  });
})();
