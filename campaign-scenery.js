'use strict';

// The campaign uses the same flat routes as before. All scenery is painted below units.
const CampaignScenery = (() => {
  const worlds = new Map();
  const tau = Math.PI * 2;
  const road = [
    { edge: '#809ca8', top: '#718a9c', detail: '#bed7db', grid: '#30485a0a' },
    { edge: '#594640', top: '#716668', detail: '#ae9990', grid: '#e5c1a508' },
    { edge: '#778058', top: '#a89064', detail: '#d3b981', grid: '#dbdfaa09' },
    { edge: '#ba9266', top: '#a88158', detail: '#dfbd87', grid: '#5b403b0a' },
    { edge: '#4e4863', top: '#575170', detail: '#8e89aa', grid: '#a9a4d309' }
  ];
  const water = {
    ice: { width: 28, bank: '#778c9c', edge: '#96b0bd', fill: '#577f99', vein: '#90acbb' },
    wood: { width: 25, bank: '#465644', edge: '#74836a', fill: '#465f59', vein: '#7e9790' },
    rope: { width: 31, bank: '#3f5048', edge: '#6d846c', fill: '#3c615d', vein: '#88a098' },
    lava: { width: 34, bank: '#241f22', edge: '#62413a', fill: '#aa4d2f', vein: '#da824d' }
  };
  const bridge = {
    ice: { top: '#8faebf', shade: '#5f839c', edge: '#485f78', light: '#c0d5da', seam: '#6e8d9c' },
    lava: { top: '#615252', shade: '#40373c', edge: '#31282d', light: '#947770', seam: '#464043' },
    wood: { top: '#9a8058', shade: '#70583e', edge: '#533e32', light: '#bfa57a', seam: '#6c5840' },
    rope: { top: '#8d7657', shade: '#634c3b', edge: '#4e4439', light: '#b9aa81', seam: '#5a513f' }
  };
  const slope = {
    ice: { top: '#7793a3', face: '#627c90', side: '#597181', lip: '#b3c4c9', edge: '#4f687b' },
    lava: { top: '#625251', face: '#514242', side: '#463b40', lip: '#91756f', edge: '#30292e' },
    wood: { top: '#84734f', face: '#62573e', side: '#505b40', lip: '#a2946a', edge: '#414e3b' },
    sand: { top: '#ad8c67', face: '#947357', side: '#8e7056', lip: '#c7a985', edge: '#7a604d' },
    cosmos: { top: '#57516e', face: '#46425c', side: '#3a3d53', lip: '#7e748e', edge: '#292b42' }
  };

  function register(index, definition) {
    worlds.set(index, definition);
  }

  function noise(n) {
    const hash = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return hash - Math.floor(hash);
  }

  function trace(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  }

  function line(ctx, points, stroke, width) {
    trace(ctx, points);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function poly(ctx, points, fill, stroke, width = 1) {
    trace(ctx, points);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  const draw = { poly, oval, noise, shadow: (ctx, rx, ry) => oval(ctx, 1, 2, rx, ry, '#101a2242') };

  function segments(points) {
    return points.slice(1).map(([x, y], index) => {
      const [ax, ay] = points[index];
      const length = Math.hypot(x - ax, y - ay);
      return { x: ax, y: ay, ux: (x - ax) / length, uy: (y - ay) / length, length, index };
    });
  }

  function point(link, along, across = 0) {
    return [link.x + along * link.ux - across * link.uy, link.y + along * link.uy + across * link.ux];
  }

  function distanceSquared(x, y, link) {
    const dx = x - link.x, dy = y - link.y;
    const t = Math.max(0, Math.min(link.length, dx * link.ux + dy * link.uy));
    return (dx - t * link.ux) ** 2 + (dy - t * link.uy) ** 2;
  }

  const mapPoint = ([x, y], w, h, padding = 0) => x >= padding && x <= w - padding && y >= padding && y <= h - padding;

  function intersections(route, stream, bankHalf, tile, w, h) {
    const crossings = [];
    for (const path of route) {
      for (const flow of stream) {
        const cross = path.ux * flow.uy - path.uy * flow.ux;
        if (Math.abs(cross) < 1e-6) continue;
        const dx = flow.x - path.x, dy = flow.y - path.y;
        const along = (dx * flow.uy - dy * flow.ux) / cross;
        const alongFlow = (dx * path.uy - dy * path.ux) / cross;
        if (along < 0 || along > path.length || alongFlow < -1e-6 || alongFlow > flow.length + 1e-6) continue;
        if (crossings.some(p => p.link === path.index && Math.abs(p.along - along) < 1e-5)) continue;
        const center = point(path, along);
        const dot = Math.abs(path.ux * flow.ux + path.uy * flow.uy);
        const half = Math.ceil((bankHalf + dot * tile * .52) / Math.abs(cross) + tile * .21);
        if (Math.abs(cross) < .75 || along < half + tile * .3 || path.length - along < half + tile * .3
            || !mapPoint(point(path, along - half), w, h, tile * .24)
            || !mapPoint(point(path, along + half), w, h, tile * .24)) return [];
        crossings.push({ x: center[0], y: center[1], angle: Math.atan2(path.uy, path.ux), link: path.index, along, half, width: tile * 1.02 });
      }
    }
    if (!crossings.length || crossings.length > 4) return [];

    // Check the road edges as well as its center, so a bend never appears to ford the channel.
    for (const path of route) {
      for (let along = 0; along <= path.length; along += tile * .135) {
        if (crossings.some(b => b.link === path.index && Math.abs(along - b.along) <= b.half - 1)) continue;
        for (const offset of [-.46, 0, .46]) {
          const p = point(path, along, tile * offset);
          if (mapPoint(p, w, h) && stream.some(link => distanceSquared(...p, link) <= bankHalf ** 2)) return [];
        }
      }
    }
    return crossings;
  }

  function planChannel(kind, phase, w, h, tile, route, anchor, crossingCount) {
    const width = water[kind].width * tile / 40;
    const bankHalf = width / 2 + tile * .16;
    let best = null;
    for (const vertical of [true, false]) {
      const major = vertical ? h : w, minor = vertical ? w : h;
      const desired = minor * anchor[vertical ? 0 : 1];
      for (let center = tile * 2; center <= minor - tile * 2; center += tile) {
        for (const amount of [.28, .52, 0]) {
          for (const bend of [0, 1]) {
            if (!amount && bend) continue;
            const points = [];
            for (let i = 0; i <= 12; i++) {
              const u = i / 12;
              const offset = tile * amount * (Math.sin(u * tau + phase * .67 + bend * 1.9) + .38 * Math.sin(u * tau * 1.85 + phase + bend));
              const v = -tile + u * (major + tile * 2);
              points.push(vertical ? [center + offset, v] : [v, center + offset]);
            }
            const links = segments(points);
            const crossings = intersections(route, links, bankHalf, tile, w, h);
            if (!crossings.length) continue;
            const score = Math.abs(crossings.length - crossingCount) * 1.7 + crossings.length * .08 + Math.abs(center - desired) / minor
              + (amount ? 0 : 1.2) + (vertical === (phase % 3 !== 1) ? 0 : .25) - amount * .3;
            if (!best || score < best.score) best = { kind, points, links, width, bankHalf, crossings, score };
          }
        }
      }
    }
    return best;
  }

  function planRise(kind, route, stream, anchor, w, h, tile) {
    let best = null;
    const half = tile * 1.32;
    for (const link of route) {
      for (let at = half + tile; at <= link.length - half - tile; at += tile * .5) {
        const [x, y] = point(link, at);
        if (!mapPoint([x, y], w, h, half + tile * .35)) continue;
        if (stream?.links.some(part => distanceSquared(x, y, part) < (half + stream.bankHalf + 9) ** 2)) continue;
        const score = Math.hypot(x / w - anchor[0], y / h - anchor[1]);
        if (!best || score < best.score) best = { kind, x, y, angle: Math.atan2(link.uy, link.ux), link: link.index, along: at, half, width: tile, score };
      }
    }
    return best;
  }

  function roadDistanceFromBox([left, top, right, bottom], link) {
    const [endX, endY] = point(link, link.length);
    const dx = Math.max(0, left - Math.max(link.x, endX), Math.min(link.x, endX) - right);
    const dy = Math.max(0, top - Math.max(link.y, endY), Math.min(link.y, endY) - bottom);
    return Math.hypot(dx, dy);
  }

  function sceneryPlaces(scene, regions, route, stream, rise, w, h, tile, phase) {
    const props = [];
    function find(kind, preferred, propScale, options = {}) {
      const scale = propScale * tile / 40;
      const [radius, height, base] = CampaignRegions.footprint(kind);
      const boxW = radius * scale, boxH = height * scale, boxBase = base * scale;
      let best = null;
      const spacing = tile * .4;
      const reach = options.reach ?? Math.max(w, h);
      const lowY = Math.max(tile * .45, preferred[1] - reach);
      const lowX = Math.max(tile * .36, preferred[0] - reach);
      for (let y = Math.ceil(lowY / spacing) * spacing; y <= Math.min(h - tile * .24, preferred[1] + reach); y += spacing) {
        for (let x = Math.ceil(lowX / spacing) * spacing; x <= Math.min(w - tile * .36, preferred[0] + reach); x += spacing) {
          const bounds = [x - boxW, y - boxH, x + boxW, y + boxBase];
          if (bounds[1] < (options.edge ? -tile * .32 : tile * .15)
              || route.some(link => roadDistanceFromBox(bounds, link) < tile * .62)) continue;
          const bank = stream ? Math.sqrt(Math.min(...stream.links.map(link => distanceSquared(x, y - boxH * .25, link)))) : Infinity;
          if (bank < (stream?.bankHalf ?? 0) + boxW * .7 + 3) continue;
          if (rise && Math.hypot(x - rise.x, y - rise.y) < tile * (options.low ? 1.36 : 1.95)) continue;
          if (props.some(p => {
            const packing = p.primary || options.primary ? .81 : options.canopy && p.canopy ? .47 : .66;
            return Math.hypot(x - p.x, y - p.y) < (p.radius + boxW) * packing + 5;
          })) continue;
          const fromAim = Math.hypot(x - preferred[0], y - preferred[1]);
          if (fromAim > reach) continue;
          const gap = Math.hypot((x % tile) - tile / 2, (y % tile) - tile / 2);
          const score = fromAim + (tile - gap) * .39 + (options.bank && stream ? Math.abs(bank - 43) * 1.5 : 0);
          if (!best || score < best.score) best = { kind, x, y, scale, radius: boxW, primary: !!options.primary, canopy: options.canopy, region: options.region, score };
        }
      }
      if (best) props.push(best);
      return best;
    }
    const anchor = [w * scene.anchor[0], h * scene.anchor[1]];
    const landmark = find(scene.landmark, anchor, scene.landmarkScale ?? 1.12, { primary: true, bank: scene.bankLandmark });
    (scene.accents || []).forEach((kind, i) => {
      const base = landmark ? [landmark.x, landmark.y] : anchor;
      const dir = phase % 2 ? -1 : 1;
      const nearby = [base[0] + tile * dir * (i ? -1 : 1.08), base[1] + tile * (i ? .42 : .18)];
      find(kind, nearby, i ? .72 : .83, { reach: tile * 3.6, low: true });
    });
    if (scene.memento && landmark) {
      const off = scene.memento === 'snowman' ? [-35, 13] : [42, 10];
      find(scene.memento, [landmark.x + off[0], landmark.y + off[1]], scene.memento === 'snowman' ? .93 : .86, { reach: tile * 2.2, low: true });
    }
    regions.forEach((region, index) => {
      for (let n = 0; n < region.count; n++) {
        const seed = region.seed + n * 13;
        const angle = n * 2.399963 + noise(region.seed) * tau;
        const spread = Math.sqrt((n + .28) / region.count) * (.78 + noise(seed) * .23);
        const aim = [region.x + Math.cos(angle) * region.rx * spread, region.y + Math.sin(angle) * region.ry * spread];
        const model = region.models[n % region.models.length];
        const scale = region.size * (.67 + noise(seed + 2) * .45);
        const canopy = ['oak', 'fir', 'sapling', 'tall-snow-pine', 'small-snow-pine'].includes(model);
        find(model, aim, scale, { edge: true, reach: tile * 1.7, region: index, low: scale < .7, canopy });
      }
    });
    return props.sort((a,b) => a.y - b.y);
  }

  function layout(world, phase, w, h, tile, path) {
    const artwork = worlds.get(world);
    if (!artwork) return null;
    const scene = artwork.phases[phase];
    if (!scene) return null;
    const points = path.map(p => [p.x, p.y]);
    const route = segments(points);
    const channel = scene.water ? planChannel(scene.water, phase, w, h, tile, route, scene.anchor, scene.crossingCount || 1) : null;
    const rise = scene.rise ? planRise(scene.rise, route, channel, scene.anchor, w, h, tile) : null;
    const regions = artwork.regions ? artwork.regions(phase, w, h) : CampaignRegions.get(world, phase, w, h);
    const props = sceneryPlaces(scene, regions, route, channel, rise, w, h, tile, phase);
    return { artwork, scene, points, route, channel, rise, props, regions };
  }

  function paintChannel(ctx, info, tile) {
    const color = water[info.kind];
    const { points, links, width, bankHalf, crossings } = info;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (info.kind === 'lava') line(ctx, points, '#2e22244b', width + tile * .49);
    line(ctx, points, color.bank, bankHalf * 2);
    line(ctx, points, color.edge, width + tile * .12);
    line(ctx, points, color.fill, width * .91);
    const lava = info.kind === 'lava';
    ctx.globalAlpha = lava ? .61 : .4;
    for (const link of links) {
      for (let i = 0; i < 3; i++) {
        const u = (i + .4 + noise(link.index * 9 + i)) * link.length / 4;
        const side = (noise(i * 8 + link.index) - .5) * width * .69;
        const p = point(link, u, side);
        if (crossings.some(b => Math.hypot(p[0] - b.x, p[1] - b.y) < b.half * .75)) continue;
        const end = Math.min(link.length, u + 7 + noise(link.index + i * 5) * 17);
        line(ctx, [p, point(link, (u + end) / 2, side + 1.3), point(link, end, side - .8)], color.vein, lava ? 1.85 : 1.2);
      }
    }
    ctx.restore();
  }

  function paintRegions(ctx, regions) {
    for (const region of regions) {
      const {x, y, rx, ry, tint, rim, seed, name} = region;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((noise(seed + 2) - .5) * .38);
      ctx.scale(rx, ry);
      const fill = ctx.createRadialGradient(-.1, .05, .08, 0, 0, 1.15);
      fill.addColorStop(0, tint + 'aa');
      fill.addColorStop(.45, tint + '62');
      fill.addColorStop(.86, tint + '00');
      fill.addColorStop(1, tint + '00');
      const outline = Array.from({length: 26}, (_, i) => {
        const a = i * tau / 26;
        const radius = .82 + noise(seed + i * 7) * .28;
        return [Math.cos(a) * radius, Math.sin(a) * radius];
      });
      poly(ctx, outline, fill);
      ctx.restore();

      const darks = name === 'oak' || name === 'fir' || name === 'pine' || name === 'porous';
      for (let i = 0; i < region.count * 3; i++) {
        const angle = i * 2.4 + seed;
        const radius = .28 + noise(seed + i * 17) * .67;
        const px = x + Math.cos(angle) * rx * radius;
        const py = y + Math.sin(angle) * ry * radius;
        const length = 1.5 + noise(seed + i * 19) * 10;
        ctx.globalAlpha = darks ? .25 : .19;
        if (i % 4 === 0) oval(ctx, px, py, length * .8, length * .24 + .8, tint);
        else line(ctx, [[px-length*.45,py+1],[px,py-1],[px+length*.6,py-1.25]], rim,.75);
      }
      ctx.globalAlpha = 1;
    }
  }

  function paintCrossing(ctx, b, kind, tile) {
    const c = bridge[kind];
    const a = b.half;
    const half = b.width / 2;
    const wood = kind === 'wood' || kind === 'rope';
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    poly(ctx, [[-a - 2, -half], [a + 2, -half], [a + 2, half + 5], [-a - 2, half + 5]], '#19212a53');
    poly(ctx, [[-a, -half], [a, -half], [a, half], [-a, half]], c.top, c.edge, 2);
    ctx.fillStyle = c.shade;
    ctx.fillRect(-a + 1, half - 5, a * 2 - 2, 4);
    if (wood) {
      for (let x = -a + 5; x < a - 3; x += tile * .18) {
        line(ctx, [[x, -half + 2], [x - .7, half - 2]], c.seam, 1);
        line(ctx, [[x + 1.6, -half + 5], [x + 1.3, half - 7]], '#dbc69e37', .9);
      }
    } else {
      const step = kind === 'ice' ? 13 : 12;
      line(ctx, [[-a, 0], [a, 0]], c.seam, 1);
      for (let x = -a + step; x < a - 1; x += step) {
        line(ctx, [[x, -half + 2], [x + 1, 0]], c.seam, 1.25);
        line(ctx, [[x - 5, 0], [x - 3, half - 3]], c.seam, 1.25);
      }
    }
    for (const side of [-1, 1]) {
      if (kind === 'rope') {
        ctx.beginPath();
        ctx.moveTo(-a, half * side);
        ctx.quadraticCurveTo(0, (half - 4) * side, a, half * side);
        ctx.strokeStyle = c.light;
        ctx.lineWidth = 1.45;
        ctx.stroke();
      } else line(ctx, [[-a + 1, (half - 2) * side], [a - 1, (half - 2) * side]], c.light, 1.5);
      const posts = kind === 'wood' ? [-a + 4, 0, a - 4] : [-a + 4, a - 4];
      for (const x of posts) {
        const y = (half - 4) * side;
        oval(ctx, x + 1, y + 1, wood ? 3.8 : 4.5, 3.1, c.edge);
        oval(ctx, x, y - 1, wood ? 2.8 : 3.7, 2.35, c.light);
      }
    }
    ctx.restore();
  }

  function paintRise(ctx, b, tile) {
    const c = slope[b.kind];
    const a = b.half;
    const half = b.width / 2;
    const flat = a - tile * .48;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    const dirt = b.kind === 'wood' ? '#a58e65' : c.top;
    poly(ctx, [[-a, -half + 2], [-flat, -half], [flat, -half+1], [a, -half + 3], [a, half - 4], [flat, half], [-flat, half - 1], [-a, half - 3]], dirt);
    for (const side of [-1, 1]) {
      for (let step = 0; step < 3; step++) {
        const x = (a - (step + 1) * tile * .15) * side;
        line(ctx, [[x, -half + 1], [x + side * .7,-2], [x - .9, half - 2]], c.face, 2.4);
        line(ctx, [[x - side * 1.6, -half + 2], [x - side * 1.2, half - 3]], c.lip, 1);
      }
    }
    line(ctx, [[-flat + 3, -half + 3], [1, -half + 3], [flat - 4, -half + 4]], c.lip, 1.4);
    line(ctx, [[-flat, half - 4], [flat, half - 4]], c.face, 1);
    ctx.restore();
  }

  function paintHill(ctx, b) {
    const c = slope[b.kind];
    const a = b.half;
    const spread = 51;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);
    if (b.kind === 'wood') {
      paintForestHill(ctx, a);
      ctx.restore();
      return;
    }
    poly(ctx, [[-a-5,-37],[-a+6,-spread+2],[-16,-spread-9],[13,-spread+3],[a+5,-52],[a+11,-21],[a+10,23],[a-2,51],[19,spread],[-18,spread+10],[-a+1,57],[-a-11,27]], '#17263129');
    poly(ctx, [[-a-6,-36],[-a+3,-spread+7],[-17,-spread],[18,-spread+7],[a,-47],[a+6,-16],[a+4,25],[a-8,48],[16,spread-3],[-19,spread+2],[-a,49],[-a-6,22]], c.side, c.edge, 1.3);
    poly(ctx, [[-a+2,-29],[-a+14,-spread+13],[-13,-spread+5],[15,-spread+13],[a-5,-42],[a+1,-16],[a-2,25],[a-15,47],[10,spread-13],[-15,spread-8],[-a+10,45],[-a+1,22]], c.top, c.edge, 1.05);
    poly(ctx, [[-a+10,24],[-a+18,47],[-15,spread-8],[10,spread-13],[a-15,47],[a-8,48],[16,spread-3],[-19,spread+2],[-a,49]], c.face);
    for (const side of [-1,1]) {
      for (let n = 0; n < 6; n++) {
        const x = (n-2.5) * 13 + (noise(n+22) - .5)*9;
        const y = side * (29 + noise(n+42)*(spread-34));
        const s = 4 + noise(n*5+9)*6;
        poly(ctx, [[x-s,y-1],[x-s*.57,y-s*.67],[x+s*.56,y-s*.91],[x+s,y-1],[x+s*.43,y+s*.38],[x-2,y+s*.45]], c.face, c.edge,.72);
        line(ctx, [[x-s*.59,y-s*.64],[x+s*.47,y-s*.83],[x+s*.67,y-s*.59]], c.lip, .8);
      }
    }
    ctx.restore();
  }

  function paintForestHill(ctx, a) {
    oval(ctx, 6, 4, a + 13, 116, '#253d3033');
    poly(ctx, [[-a-8,-27],[-a+4,-61],[-34,-79],[-24,-101],[2,-109],[22,-88],[35,-73],[a+7,-48],[a+9,-9],[a+4,29],[a+3,51],[29,79],[6,83],[-13,97],[-35,83],[-a+2,57],[-a-9,27]],
      '#656a50', '#49513d', 1.4);
    poly(ctx, [[-a+1,-24],[-a+12,-59],[-27,-72],[-16,-94],[3,-96],[22,-77],[31,-63],[a+1,-43],[a-4,-7],[a-2,26],[a-9,50],[23,67],[7,73],[-12,79],[-26,67],[-a+10,45],[-a+2,22]],
      '#808060', '#565d45', 1.1);
    poly(ctx, [[-a+10,45],[-26,67],[-12,79],[7,73],[23,67],[a-9,50],[a+3,51],[29,79],[6,83],[-13,97],[-35,83],[-a+2,57]], '#515a43');
    poly(ctx, [[-a+4,-61],[-27,-72],[-16,-94],[3,-96],[22,-77],[31,-63],[20,-77],[2,-109],[-24,-101],[-34,-79]], '#898468');
    for (const side of [-1, 1]) {
      for (let n = 0; n < 8; n++) {
        const x = (n - 3.5) * 12 + (noise(n + 31) - .5) * 12;
        const y = side * (28 + noise(n * 9 + 43) * (68 - Math.abs(x) * .8));
        const s = 4 + noise(n * 5 + 9) * 8;
        poly(ctx, [[x-s,y],[x-s*.67,y-s*.46],[x+s*.3,y-s*.72],[x+s,y],[x+s*.41,y+s*.47],[x-2,y+s*.54]], n % 3 ? '#71755b' : '#626b53', '#4b553f', .85);
        line(ctx, [[x-s*.60,y-s*.46],[x+s*.3,y-s*.72],[x+s*.54,y-s*.56]], '#a09974', .85);
        line(ctx, [[x-s-1,y+2],[x-1,y+s*.49],[x+s+2,y+s*.17]], n % 2 ? '#8a925b' : '#597248', 1.9);
        if (n % 3 === 0) line(ctx, [[x-4,y+s*.6],[x+3,y+s*.9],[x+5,y+s*1.27]], '#67563f', 1.15);
      }
    }
  }

  function paintRoad(ctx, geometry, color, world, tile) {
    const path = geometry.points;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    line(ctx, path, color.edge, tile * .98);
    line(ctx, path, color.top, tile * .83);
    for (const segment of geometry.route) {
      const seed = (world + 1) * 79 + segment.index * 13;
      const chunks = Math.ceil(segment.length / 11);
      for (const side of [-1, 1]) {
        const edge = Array.from({length: chunks+1}, (_, i) => point(segment, i * segment.length / chunks,
          side * tile * (.458 + (noise(seed + i * 5 + side) - .5) * .15)));
        ctx.beginPath();
        ctx.moveTo(...point(segment, 0, side * tile * .29));
        ctx.lineTo(...edge[0]);
        for (let i = 1; i < edge.length; i++) {
          const [x, y] = edge[i - 1];
          const [nextX, nextY] = edge[i];
          ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
        }
        ctx.lineTo(...edge[edge.length - 1]);
        ctx.lineTo(...point(segment, segment.length, side * tile * .29));
        ctx.closePath();
        ctx.fillStyle = color.top;
        ctx.fill();
      }
      for (let i = 1; i < chunks - 1; i++) {
        const at = i * segment.length / chunks;
        const dice = noise(seed + i * 17);
        const center = point(segment, at, (dice - .5) * tile * .54);
        ctx.save(); ctx.translate(...center); ctx.rotate(Math.atan2(segment.uy, segment.ux));
        ctx.globalAlpha = .09 + dice * .15;
        if ((world === 2 || world === 3) && dice > .32) oval(ctx, 0, 0, 2 + dice * 7, 1 + dice * 2, color.detail);
        else line(ctx, [[-4,-.4],[-.6,.2],[3,0]], color.detail, .8);
        ctx.restore();
        if (i % 4 === 0 && dice > .49) {
          const side = dice > .74 ? -1 : 1;
          const [x,y] = point(segment,at,tile*.52*side);
          if (geometry.channel?.links.some(link => distanceSquared(x,y,link)<(geometry.channel.bankHalf + 3)**2)) continue;
          ctx.globalAlpha = .61;
          if (world === 2) line(ctx, [[x-3,y+1],[x-2,y-2],[x,y],[x+2,y-3],[x+3,y]], '#6e8351',1.2);
          else oval(ctx,x,y,2.5+dice*4,.7+dice, world===0?'#bfd0d7':color.edge);
          ctx.globalAlpha = 1;
        }
      }
    }
    ctx.restore();
  }

  function paintFence(ctx, geometry, tile) {
    const path = geometry.route[0];
    const at = Math.min(path.length * .53, path.length - tile * 2);
    const rail = [-28,-8,15,35].map(x => point(path, at + x, tile * .71));
    line(ctx, rail.map(([x,y]) => [x,y-4]), '#55462e7d', 4.8);
    line(ctx, rail.map(([x,y],i) => [x,y-7 + i % 2]), '#ab9569', 2.5);
    for (const [x,y] of rail) {
      line(ctx, [[x,y],[x+.5,y-12]], '#624e37', 3.3);
      line(ctx, [[x-1,y-3],[x-.5,y-11]], '#af986a', 1.2);
    }
  }

  function newDetail(game) {
    return game.mode === 'campaign' && game.world === 0 && game.phase === 0 ? { elapsed: 0, wave: -1 } : null;
  }

  function advanceDetail(game, dt, calm) {
    const detail = game.sceneryDetail;
    if (!detail || game.paused || (game.state !== 'idle' && game.state !== 'wave') || detail.wave >= 1.35) return;
    if (detail.wave >= 0) detail.wave = Math.min(1.35, detail.wave + dt);
    else {
      detail.elapsed += dt;
      if (detail.elapsed >= 4.2 && calm) detail.wave = 0;
    }
  }

  function paintDetail(ctx, geometry, state) {
    const snowman = geometry?.snowman;
    if (!snowman) return;
    const wave = state?.wave ?? -1;
    const p = wave / 1.35;
    const envelope = p > 0 && p < 1 ? Math.sin(Math.PI * p) ** .83 : 0;
    const angle = -.38 + envelope * (-.94 + .38 * Math.sin(p * Math.PI * 8));
    ctx.save();
    ctx.translate(snowman.x, snowman.y);
    ctx.scale(snowman.scale, snowman.scale);
    ctx.translate(5.7, -7.8);
    ctx.rotate(angle);
    line(ctx, [[0,0],[4,-.4],[8,0]], '#81695a', 1.55);
    line(ctx, [[6,0],[8,-1.9]], '#81695a', .9);
    ctx.restore();
  }

  function paintPlacement(ctx, world, w, h, tile) {
    const grid = world === 0 || world === 3 ? '#233f4d34' : '#e1eee022';
    ctx.save();
    ctx.beginPath();
    for (let x = tile; x < w; x += tile) { ctx.moveTo(x+.5,0); ctx.lineTo(x+.5,h); }
    for (let y = tile; y < h; y += tile) { ctx.moveTo(0,y+.5); ctx.lineTo(w,y+.5); }
    ctx.strokeStyle = grid;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function paint(ctx, world, phase, w, h, tile, cols, rows, path) {
    const geometry = layout(world, phase, w, h, tile, path);
    if (!geometry) return false;
    const { artwork, scene, channel, rise, props, regions } = geometry;
    const color = artwork.road || road[world];
    artwork.ground(ctx, w, h, phase, draw);
    paintRegions(ctx, regions);
    if (rise) paintHill(ctx, rise);
    if (channel) paintChannel(ctx, channel, tile);
    for (let c = 0; c <= cols; c++) line(ctx, [[c * tile + .5, 0], [c * tile + .5, h]], color.grid, 1);
    for (let r = 0; r <= rows; r++) line(ctx, [[0, r * tile + .5], [w, r * tile + .5]], color.grid, 1);
    paintRoad(ctx, geometry, color, world, tile);
    if (rise) paintRise(ctx, rise, tile);
    if (channel) for (const b of channel.crossings) paintCrossing(ctx, b, channel.kind, tile);
    if (scene.fence) paintFence(ctx, geometry, tile);
    for (const p of props) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(p.scale, p.scale);
      if (CampaignRegions.isMemento(p.kind)) CampaignRegions.drawMemento(ctx, p.kind, draw);
      else artwork.prop(ctx, p.kind, draw, phase);
      ctx.restore();
    }
    const portals = [[geometry.points[0], '#b3d3d8'], [geometry.points[geometry.points.length - 1], '#d57969']];
    for (const [[x, y], rim] of portals) {
      oval(ctx, Math.max(11, Math.min(w - 11, x)), Math.max(11, Math.min(h - 11, y)), 8.5, 8.5, rim + '28', rim, 1.5);
    }
    return { snowman: props.find(p => p.kind === 'snowman') };
  }

  function paintGround(ctx, world, phase, width, height) {
    const artwork = worlds.get(world);
    if (!artwork) return false;
    artwork.ground(ctx, width, height, phase, draw);
    return true;
  }

  return { register, paint, paintGround, layout, newDetail, advanceDetail, paintDetail, paintPlacement };
})();
