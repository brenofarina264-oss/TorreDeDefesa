'use strict';

// Each group names a footprint and a short set of models that belong together.
// Coordinates are fractions of the board; widths and heights are radii.
const CampaignRegions = (() => {
  const plans = [
    [ // Gelo: aldeia, pinheiral, enseada, abrigo, pedreira e travessia.
      [['pine', .10,.52,.135,.30,17], ['exposed', .81,.24,.14,.19,8], ['snow', .67,.78,.20,.13,5]],
      [['pine', .77,.29,.17,.23,17], ['pine', .24,.80,.21,.15,10], ['exposed', .49,.45,.14,.12,6]],
      [['exposed', .72,.52,.24,.25,12], ['pine', .20,.24,.19,.14,13], ['snow', .49,.85,.17,.14,5]],
      [['pine', .82,.76,.18,.21,18], ['snow', .35,.35,.20,.14,8], ['exposed', .14,.14,.15,.14,6]],
      [['exposed', .80,.57,.15,.25,12], ['pine', .15,.80,.15,.22,15], ['snow', .43,.29,.17,.14,5]],
      [['pine', .12,.76,.16,.21,15], ['exposed', .68,.20,.16,.16,9], ['pine', .84,.68,.15,.22,11]]
    ],
    [ // Vulcão: a escória se agrupa nas margens, com longas superfícies secas.
      [['basalt', .16,.30,.16,.27,11], ['cinder', .70,.74,.20,.15,10], ['basalt', .86,.21,.13,.14,5]],
      [['basalt', .45,.24,.16,.19,13], ['cinder', .75,.71,.16,.14,9], ['cinder', .20,.82,.13,.14,6]],
      [['cinder', .33,.30,.19,.15,9], ['basalt', .86,.79,.14,.19,11], ['basalt', .56,.60,.15,.12,6]],
      [['basalt', .68,.19,.18,.15,12], ['cinder', .26,.58,.18,.19,9], ['cinder', .82,.87,.11,.13,7]],
      [['basalt', .10,.68,.13,.22,11], ['cinder', .56,.31,.19,.13,8], ['basalt', .86,.54,.16,.17,6]],
      [['cinder', .17,.34,.15,.25,11], ['basalt', .72,.70,.18,.18,12], ['cinder', .76,.19,.18,.14,7]]
    ],
    [ // Floresta: copas irregulares, espaço aberto entre os grupos e margem baixa.
      [['oak', .18,.24,.19,.20,18], ['oak', .76,.80,.22,.18,14], ['underbrush', .48,.52,.16,.14,8]],
      [['oak', .17,.63,.17,.24,17], ['bank', .71,.49,.18,.13,11], ['fir', .86,.16,.13,.17,10]],
      [['fir', .78,.27,.20,.24,17], ['fir', .31,.76,.22,.19,16], ['underbrush', .47,.28,.14,.13,8]],
      [['oak', .11,.44,.15,.40,25], ['fir', .87,.84,.15,.20,16], ['underbrush', .61,.60,.13,.16,11], ['underbrush', .80,.33,.15,.24,8], ['oak', .25,.23,.10,.09,5]],
      [['oak', .77,.31,.19,.27,17], ['underbrush', .39,.48,.18,.15,9], ['oak', .23,.85,.16,.14,12]],
      [['fir', .18,.27,.17,.24,15], ['oak', .78,.68,.18,.28,17], ['bank', .50,.17,.17,.12,10]]
    ],
    [ // Deserto: laje exposta, duna e ruína têm ritmos diferentes em cada fase.
      [['ruin', .15,.31,.19,.16,7], ['sand', .76,.69,.17,.19,6], ['sand', .47,.19,.15,.13,4]],
      [['sand', .23,.54,.16,.22,6], ['ruin', .68,.39,.15,.21,7], ['sand', .85,.84,.15,.13,5]],
      [['ruin', .69,.68,.20,.24,8], ['sand', .23,.23,.17,.17,6], ['sand', .39,.83,.14,.13,3]],
      [['ruin', .24,.39,.17,.20,8], ['sand', .61,.56,.19,.15,6], ['ruin', .89,.21,.11,.14,4]],
      [['sand', .77,.13,.19,.13,6], ['ruin', .60,.76,.17,.14,7], ['sand', .17,.61,.15,.20,4]],
      [['ruin', .84,.49,.12,.20,7], ['sand', .34,.35,.20,.23,7], ['ruin', .20,.84,.15,.15,4]]
    ],
    [ // Cosmos: arquipélagos porosos, campos de impacto e a área pousada.
      [['porous', .23,.72,.20,.22,8], ['impact', .70,.25,.19,.17,7], ['porous', .89,.76,.10,.12,4]],
      [['impact', .15,.32,.15,.24,7], ['porous', .54,.25,.16,.16,4], ['porous', .82,.74,.16,.18,6]],
      [['impact', .65,.49,.19,.20,9], ['porous', .86,.18,.15,.15,6], ['impact', .24,.80,.16,.12,4]],
      [['porous', .13,.41,.15,.22,8], ['impact', .59,.69,.21,.16,7], ['porous', .86,.22,.13,.14,4]],
      [['impact', .81,.35,.16,.22,8], ['porous', .35,.53,.18,.18,7], ['porous', .13,.80,.14,.14,4]],
      [['porous', .12,.22,.15,.17,7], ['impact', .48,.69,.22,.18,8], ['porous', .87,.83,.12,.14,5]]
    ]
  ];

  // Radius × height × ground overlap at the sprite's nominal scale.
  const modelSize = {
    'oak':[33,49,8], 'willow':[29,45,9], 'fir':[20,45,7], 'sapling':[16,39,7], 'grove':[31,49,8],
    'bush':[23,18,6], 'wood-reeds':[15,17,6], 'moss-stones':[25,18,7], 'moss-ledge':[33,28,8],
    'fern':[13,14,4], 'branches':[23,13,6], 'stump':[30,30,8], 'fox':[20,17,4], 'sign':[21,34,6],
    'cabin':[30,40,8], 'snow-wood':[20,23,6], 'snow-pines':[34,49,8], 'tall-snow-pine':[21,46,8],
    'small-snow-pine':[14,29,6], 'snow-drift':[22,14,5], 'snow-stones':[25,17,5], 'frozen-pond':[37,22,9],
    'ice-crystals':[24,29,6], 'ice-bank':[27,26,6], 'igloo':[31,33,8], 'snowman':[13,22,5],
    'arch':[34,47,8], 'basalt':[33,42,8], 'scoria':[26,24,6], 'shards':[25,26,7], 'soot':[19,15,5],
    'slab':[24,16,5], 'chips':[20,14,5], 'brush':[17,18,5], 'carved-stone':[25,38,8], 'salamander':[17,10,4], 'lizard':[13,8,3],
    'basaltChips':[18,14,5], 'crater':[32,20,8], 'impactDebris':[19,17,5], 'ringStone':[13,22,6],
    'porousArch':[28,39,7], 'porousBoulder':[29,26,7], 'impactBasin':[39,18,13],
    'runicMonolith':[22,49,8], 'meteorite':[28,33,8], 'observatory':[24,45,8], 'landedSaucer':[32,29,9]
  };
  const recipes = {
    pine: { models:['tall-snow-pine','small-snow-pine','tall-snow-pine','snow-stones','small-snow-pine'], tint:'#547986', rim:'#cbdde4', size:1.06 },
    exposed: { models:['snow-stones','ice-bank','snow-drift','ice-crystals','small-snow-pine'], tint:'#69889d', rim:'#cedbe0', size:.98 },
    snow: { models:['snow-drift','snow-stones','small-snow-pine'], tint:'#d3dfe1', rim:'#755f731e', size:.85 },
    basalt: { models:['basalt','shards','scoria','basalt','shards'], tint:'#201e22', rim:'#79635e', size:1.04 },
    cinder: { models:['scoria','crater','shards','soot','soot'], tint:'#271f23', rim:'#684139', size:.9 },
    oak: { models:['oak','oak','sapling','fern','oak','bush'], tint:'#2d5235', rim:'#78935b', size:.98 },
    fir: { models:['fir','fir','sapling','bush','fir','fern'], tint:'#2a503d', rim:'#688861', size:1.02 },
    bank: { models:['wood-reeds','bush','fern','moss-stones','fern'], tint:'#476044', rim:'#859d68', size:.74 },
    underbrush: { models:['fern','moss-stones','bush','branches','fern'], tint:'#435b3d', rim:'#829563', size:.77 },
    ruin: { models:['slab','chips','slab','brush','chips'], tint:'#9c7857', rim:'#d6b789', size:.85 },
    sand: { models:['chips','brush','slab','chips'], tint:'#ceaa7a', rim:'#bb9269', size:.72 },
    porous: { models:['basaltChips','porousBoulder','basaltChips','crater','ringStone'], tint:'#252638', rim:'#575367', size:.77 },
    impact: { models:['impactBasin','impactDebris','basaltChips','crater','impactDebris'], tint:'#2c283d', rim:'#645367', size:1.02 }
  };

  function get(world, phase, width, height) {
    const seed = (world + 1) * 129 + (phase + 1) * 59;
    return plans[world][phase].map(([name, x, y, rx, ry, count], index) => ({
      ...recipes[name], name, x: x * width, y: y * height, rx: rx * width, ry: ry * height, count, seed: seed + index * 151
    }));
  }

  function footprint(kind) { return modelSize[kind] || [31, 44, 8]; }

  function drawMemento(ctx, kind, draw) {
    const { poly, oval, shadow } = draw;
    if (kind === 'snowman') {
      shadow(ctx, 10, 3.5);
      oval(ctx, 0, -6.5, 7, 7, '#d9e3e7', '#72909e', 1);
      oval(ctx, -1, -15, 5.2, 5.1, '#e8eceb', '#7794a3', .9);
      oval(ctx, -2, -15.8, .75, .8, '#536576');
      oval(ctx, 1.1, -16.1, .75, .8, '#536576');
      poly(ctx, [[.5,-14.9],[5,-14],[.8,-13.5]], '#b88b62');
      poly(ctx, [[-5,-11], [4,-11], [5,-8], [1,-8], [.5,-3],[-1.5,-3],[-2,-8],[-5.2,-8]], '#a07968');
      poly(ctx, [[-6,-8],[-11,-11],[-11,-9],[-6,-6]], '#866d5e');
    } else if (kind === 'fox') {
      shadow(ctx, 16, 4);
      poly(ctx, [[-9,-8],[-9,-16],[-3,-12],[2,-13],[5,-17],[7,-8]], '#b57a4f', '#58604b', .85);
      poly(ctx, [[5,-2],[11,-5],[16,-7],[19,-8],[18,-3],[14,0],[8,2]], '#b57a4f', '#58604b', .85);
      poly(ctx, [[16,-7],[19,-8],[18,-3],[16,-2]], '#cfad82');
      for (const [x,y,rx,ry] of [[-10,-4,6,4],[-5,-6,6,5],[1,-7,6,5],[6,-4,5,4],[-2,-2,9,4]]) {
        oval(ctx, x, y, rx, ry, y < -5 ? '#63784d' : '#4e6846', '#455d43', .7);
      }
    } else if (kind === 'salamander') {
      shadow(ctx, 16, 4);
      poly(ctx, [[-15,-1],[-12,-6],[-3,-9],[11,-7],[17,-2],[12,2],[-10,2]], '#645353', '#342b2d', 1);
      oval(ctx, 2, -7, 5, 1.9, '#a77851');
      oval(ctx, 7, -7.6, 2.5, 1.7, '#a77851');
      poly(ctx, [[-1,-7],[-8,-8],[-10,-6],[-5,-6],[-3,-5]], '#946648');
      oval(ctx, 7.7, -8.1, .6, .6, '#56423e');
    } else if (kind === 'lizard') {
      poly(ctx, [[-10,-2],[-8,-7],[7,-7],[11,-3],[8,1],[-8,1]], '#c6a37a', '#977957', .85);
      oval(ctx, 7, -1.7, 3.6, 2.2, '#9b9270', '#806e57', .75);
      oval(ctx, 8.6, -2.4, .5, .55, '#5a5948');
    }
  }

  const isMemento = kind => ['snowman','fox','salamander','lizard'].includes(kind);

  return { get, footprint, isMemento, drawMemento };
})();
