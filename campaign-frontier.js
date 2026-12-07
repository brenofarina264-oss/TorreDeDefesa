'use strict';

(() => {
  const scenery = [
    {
      world: 5,
      palette: ['#0b2932', '#123945', '#5cc9bf', '#276779'],
      road: { edge: '#254d57', top: '#416d75', detail: '#88d3ca', grid: '#9ad1ce10' },
      scenes: [
        ['coral fan', 0.22, 0.74], ['vent', 0.59, 0.75], ['shell', 0.47, 0.32],
        ['drowned arch', 0.82, 0.55], ['reef lantern', 0.44, 0.75], ['drowned arch', 0.82, 0.24]
      ],
      models: ['coral fan', 'shell', 'reef lantern'],
      prop(ctx, kind, d) {
        const { oval, poly, shadow } = d;
        shadow(ctx, 21, 7);
        if (kind === 'shell') {
          oval(ctx, 0, -8, 16, 10, '#5495a4', '#1b5762', 2);
          for (let i = -3; i <= 3; i++) oval(ctx, i * 3, -9, 2.4, 6 + (3 - Math.abs(i)) * 1.4, '#a3d7cd');
          return;
        }
        if (kind === 'drowned arch') {
          for (const side of [-1, 1]) {
            poly(ctx, [[side * 18, 2], [side * 19, -24], [side * 12, -39], [side * 3, -44], [side * 6, -33], [side * 12, -25], [side * 11, 1]], '#366c77', '#163b53', 2);
          }
          oval(ctx, 0, -36, 5, 8, '#72f1cb');
          return;
        }
        if (kind === 'vent' || kind === 'reef lantern') {
          poly(ctx, [[-11, 1], [-7, -26], [0, -34], [8, -25], [11, 1]], '#396477', '#193b52', 1.7);
          oval(ctx, 0, -25, 5, 9, '#81e6c8');
          oval(ctx, -3, -40, 3, 4, null, '#91d4d9', 1);
          oval(ctx, 4, -48, 2, 3, null, '#91d4d9', 1);
          return;
        }
        for (const side of [-1, 1]) {
          poly(ctx, [[0, 0], [side * 7, -14], [side * 16, -23], [side * 10, -24], [side * 16, -34], [side * 9, -34], [side * 5, -22], [side * 3, -32], [side * 1, -18]], '#83a7b9', '#4b7489', 1.2);
        }
        oval(ctx, 2, -25, 3, 5, '#ffd6ad');
      }
    },
    {
      world: 6,
      palette: ['#302723', '#483930', '#f0ab72', '#7d583d'],
      road: { edge: '#574d45', top: '#786b58', detail: '#d5b48b', grid: '#f3c89510' },
      scenes: [
        ['boiler', 0.24, 0.30], ['cog', 0.55, 0.44], ['crusher', 0.23, 0.74],
        ['furnace', 0.70, 0.62], ['hammer', 0.58, 0.26], ['furnace', 0.83, 0.63]
      ],
      models: ['cog', 'boiler', 'hammer'],
      prop(ctx, kind, d) {
        const { oval, poly, shadow } = d;
        shadow(ctx, 24, 7);
        if (kind === 'cog') {
          const teeth = Array.from({ length: 32 }, (_, i) => {
            const angle = i * Math.PI / 16;
            const radius = i % 4 < 2 ? 21 : 16;
            return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.68 - 15];
          });
          poly(ctx, teeth, '#a07658', '#44353a', 2);
          oval(ctx, 0, -15, 9, 7, '#524441', '#e4bb7d', 2);
          return;
        }
        if (kind === 'hammer' || kind === 'crusher') {
          poly(ctx, [[-9, 1], [-5, -34], [6, -35], [12, 1]], '#7e6756', '#41383a', 1.7);
          poly(ctx, [[-24, -24], [-24, -39], [17, -44], [23, -29], [18, -22]], '#b2865e', '#453738', 2);
          oval(ctx, 16, -31, 3, 3, '#f3b782');
          return;
        }
        poly(ctx, [[-21, 1], [-21, -26], [-11, -43], [12, -43], [22, -28], [22, 1]], '#805f4a', '#433835', 2);
        poly(ctx, [[-13, -3], [-13, -23], [0, -29], [14, -23], [14, -3]], '#463036', '#d8a367', 1.7);
        oval(ctx, 0, -11, 9, 5, kind === 'furnace' ? '#ffd092' : '#ec946f');
        for (const side of [-1, 1]) oval(ctx, side * 17, -24, 2.6, 2.6, '#e1b884');
      }
    },
    {
      world: 7,
      palette: ['#293850', '#455475', '#f5d5a4', '#826d98'],
      road: { edge: '#617290', top: '#7988a6', detail: '#efd8a7', grid: '#f3e9e519' },
      scenes: [
        ['sundial', 0.25, 0.56], ['spire', 0.51, 0.38], ['arch', 0.71, 0.68],
        ['obelisk', 0.39, 0.27], ['sundial', 0.64, 0.78], ['arch', 0.83, 0.62]
      ],
      models: ['spire', 'obelisk', 'sundial'],
      prop(ctx, kind, d) {
        const { oval, poly, shadow } = d;
        shadow(ctx, 22, 6);
        oval(ctx, 0, 0, 18, 6, '#9e9ab0', '#59617e', 1.5);
        if (kind === 'sundial') {
          oval(ctx, 0, -9, 19, 11, '#c5b5ce', '#786f92', 1.5);
          oval(ctx, 0, -9, 14, 8, null, '#f3d5a0', 2);
          poly(ctx, [[-1, -9], [0, -30], [10, -9]], '#fff1ce', '#a68a94', 1);
          return;
        }
        const pillars = kind === 'arch' ? [-13, 13] : [0];
        for (const x of pillars) {
          poly(ctx, [[x - 7, 0], [x - 8, -29], [x, -45], [x + 8, -29], [x + 7, 0]], '#c0bfda', '#777da3', 1.7);
          poly(ctx, [[x - 5, -28], [x, -41], [x + 5, -28], [x, -23]], '#fbdeb0', '#a99bc4', 1);
        }
        if (kind === 'arch') oval(ctx, 0, -33, 6, 8, '#fff4cf', '#b295a9', 1.5);
      }
    },
    {
      world: 8,
      palette: ['#1c152e', '#56344c', '#f4a5be', '#663c60'],
      road: { edge: '#55364f', top: '#785569', detail: '#e7a7b3', grid: '#edd3e21a' },
      scenes: [
        ['moon gate', 0.27, 0.68], ['eclipse shard', 0.55, 0.32], ['observatory', 0.79, 0.42],
        ['ash crown', 0.3, 0.27], ['moon gate', 0.58, 0.62], ['observatory', 0.73, 0.53]
      ],
      models: ['eclipse shard', 'ash crown', 'observatory'],
      prop(ctx, kind, { oval, poly, shadow }) {
        shadow(ctx, 22, 7);
        if (kind === 'eclipse shard') {
          for (const offset of [-11, 0, 11]) {
            const tip = -44 + Math.abs(offset) * 1.3;
            poly(ctx, [[offset - 7, 0], [offset - 8, -22], [offset, tip], [offset + 7, -19], [offset + 8, 0]], '#956184', '#552f58', 1.5);
            poly(ctx, [[offset, tip], [offset + 7, -19], [offset + 4, -6], [offset - 2, -15]], '#e8a5b1');
          }
          return;
        }
        oval(ctx, 0, 0, 20, 7, '#6f475e', '#39243d', 1.7);
        poly(ctx, [[-14, 0], [-12, -24], [0, -34], [12, -24], [14, 0]], '#81546e', '#482d4c', 1.8);
        if (kind === 'ash crown') {
          poly(ctx, [[-19, -21], [-21, -42], [-8, -33], [0, -47], [8, -33], [21, -42], [19, -21]], '#bf788a', '#f0b3a4', 1.7);
          return;
        }
        oval(ctx, 0, -37, 16, 17, '#f2a8aa', '#fbd0aa', 1.6);
        oval(ctx, 4, -39, 13, 14, '#42304d');
      }
    }
  ];

  for (const theme of scenery) {
    const [dark, light, accent, deposit] = theme.palette;
    CampaignScenery.register(theme.world, {
      road: theme.road,
      phases: theme.scenes.map(([landmark, x, y]) => ({ landmark, anchor: [x, y], landmarkScale: 1.24 })),
      regions(phase, width, height) {
        const [, x, y] = theme.scenes[phase];
        return [[x, y], [1 - x * 0.76, 1 - y], [0.45 + x * 0.24, 0.23 + y * 0.42]].map(([cx, cy], i) => ({
          name: theme.models[i], x: cx * width, y: cy * height, rx: width * 0.18, ry: height * 0.2,
          tint: deposit, rim: accent, count: i === 0 ? 8 : 6, seed: theme.world * 153 + phase * 89 + i * 97,
          size: i === 0 ? 0.76 : 0.62, models: theme.models
        }));
      },
      ground(ctx, width, height, phase, d) {
        const gradient = ctx.createLinearGradient(0, 0, width * 0.85, height);
        gradient.addColorStop(0, dark);
        gradient.addColorStop(0.5, light);
        gradient.addColorStop(1, dark);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        const seed = theme.world * 121 + phase * 83;
        for (let i = 0; i < 120; i++) {
          const x = d.noise(seed + i * 3) * width;
          const y = d.noise(seed + i * 3 + 1) * height;
          const spread = 1 + d.noise(seed + i * 3 + 2) * 12;
          d.oval(ctx, x, y, spread, spread * 0.38, accent + (i % 5 ? '19' : '36'));
        }
      },
      prop: theme.prop
    });
  }
})();
