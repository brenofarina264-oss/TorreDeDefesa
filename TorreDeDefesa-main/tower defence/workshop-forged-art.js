'use strict';

const ForgedTowerArt = (() => {
  const turn = Math.PI * 2;
  const outline = '#101624';
  const colors = ['#ff8b55', '#c4a1ff', '#8fe9ff', '#b8ed75', '#ffda6a', '#77f3c0', '#f3a0cf', '#ffe3aa'];
  const materials = [
    ['#aee2d8', '#4d9193', '#193d51', '#dfa885'], ['#f5d2a2', '#b78465', '#403448', '#ffe7aa'],
    ['#dcf0be', '#7f9b72', '#2d473c', '#beeccc'], ['#dfcbd5', '#907d9b', '#38314d', '#e9c78e']
  ];

  function plate(ctx, points, fill, stroke = outline, width = 0.85) {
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

  function oval(ctx, x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, turn);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function grad(ctx, y1, y2, light, dark) {
    const fill = ctx.createLinearGradient(0, y1, 0, y2);
    fill.addColorStop(0, light);
    fill.addColorStop(1, dark);
    return fill;
  }

  function facets(ctx, x, y, w, h, light, mid, dark, slant = 0) {
    ctx.save(); ctx.translate(x, y);
    plate(ctx, [[-w,2],[-w*.78,-h*.53],[slant,-h],[w*.86,-h*.58],[w,1],[0,4]], dark);
    plate(ctx, [[-w,2],[-w*.78,-h*.53],[slant,-h],[slant*.35,-h*.34],[0,4]], mid, null);
    plate(ctx, [[-w*.78,-h*.53],[slant,-h],[slant*.35,-h*.34]], light, null);
    plate(ctx, [[0,4],[slant*.35,-h*.34],[slant,-h]], null, light, 0.45);
    ctx.restore();
  }

  function bolt(ctx, x, y, light, dark, r = 1.05) {
    oval(ctx, x, y, r, r, light, dark, 0.35);
    plate(ctx, [[x-r*.6,y+r*.2],[x+r*.5,y-r*.28]], null, dark, 0.32);
  }

  function body(ctx, style, palette, core, charge, recoil, detail) {
    const [light, mid, dark, accent] = palette;
    const metal = grad(ctx, -9, 10, mid, dark);
    const hardLight = grad(ctx, -13, 4, light, mid);
    if (style === 0) {
      for (const side of [-1, 1]) {
        ctx.save(); ctx.scale(side, 1); ctx.translate(-charge*2, -charge);
        facets(ctx, -7, 8, 5.5, 24, light, mid, dark, 1);
        plate(ctx, [[-10,-3],[-12,0],[-8,2],[-11,5]], null, core, 0.75);
        ctx.restore();
      }
    } else if (style === 1) {
      for (const [x,y] of [[-10,-8],[10,-8],[-11,7],[11,7]]) {
        const sx = Math.sign(x), sy = Math.sign(y), tip = x + sx*(4+charge*2);
        plate(ctx, [[sx*4,sy*4],[x,y-2],[tip,y+sy*3],[tip,y+sy*7],[x-1,y+sy*6]], metal);
        bolt(ctx, x, y, accent, dark, 1.4);
      }
      plate(ctx, [[-11,1],[-8,-9],[2,-11],[10,-5],[12,4],[6,10],[-7,9]], hardLight);
      plate(ctx, [[-8,5],[-1,6],[7,4],[10,-2]], null, dark, 2.3);
    } else if (style === 2) {
      ctx.save(); ctx.translate(0,-4-charge*2); ctx.rotate(-0.36 + charge * 0.35);
      oval(ctx, 0, 0, 15, 10.5, null, dark, 5.6);
      oval(ctx, 0, -1.2, 15, 10.4, null, light, 2.7);
      ctx.rotate(charge*1.6 + recoil);
      for (let i=0; i<3; i++) {
        ctx.rotate(turn/3);
        plate(ctx, [[11,-3],[14,-6],[18,-3],[17,3],[12,5]], hardLight);
        bolt(ctx, 15,0,core,dark,1.55);
      }
      ctx.restore();
      plate(ctx, [[-5,11],[-4,8],[4,8],[5,11]], metal);
    } else if (style === 3) {
      for (let i=0; i<4; i++) {
        const y = i*4-7;
        ctx.beginPath(); ctx.moveTo(-13+i,y+3);
        ctx.bezierCurveTo(-12,y-8-charge*3,7,y-12-charge*2,14-i,y+1);
        ctx.quadraticCurveTo(6,y+8,-13+i,y+3);
        ctx.fillStyle = i%2 ? metal : hardLight; ctx.fill();
        ctx.strokeStyle = outline; ctx.lineWidth = 0.95; ctx.stroke();
        bolt(ctx, 6-i,y+2,accent,dark,0.8);
      }
    } else if (style === 4) {
      for (const y of [-7, 6]) {
        plate(ctx, [[-18,y+2],[-14,y-4],[14,y-4],[18,y+2],[15,y+6],[-15,y+6]], metal);
        plate(ctx, [[-15,y+1],[-9,y-2],[9,y-2],[14,y+1]], null, accent, 1.2);
      }
      for (const [w,y] of [[14,4],[12,0],[9,-4]]) {
        plate(ctx, [[-w,y+3],[-w+3,y-3],[w-3,y-3],[w,y+2],[w-4,y+5],[-w+4,y+5]], hardLight);
        plate(ctx, [[-w+4,y+3],[w-4,y+3]], null, dark, 1.3);
        bolt(ctx,-w+5,y,accent,dark); bolt(ctx,w-5,y,accent,dark);
      }
    } else if (style === 5) {
      plate(ctx, [[-8,10],[-5,4],[5,4],[9,10],[5,14],[-5,14]], metal);
      facets(ctx,-6,5,3.1,16+charge*3,light,mid,dark,-2);
      facets(ctx,5,8,3.6,14,light,mid,dark,2);
      facets(ctx,0,8,5.8,28+charge*2,light,mid,dark,1);
      plate(ctx, [[1,-17],[2,-8],[-1,-4],[1,4]], null, core, 1.2);
    } else if (style === 6) {
      for (const [x,y] of [[-16,-5],[-20,8],[-8,14],[13,11],[15,3]]) {
        const hand = x < 0 ? -1 : 1;
        plate(ctx, [[0,0],[x*.48,y*.54-3],[x,y],[x*.8+hand,y+4],[x*.45,y*.67+3],[-3,6]], metal);
        plate(ctx, [[x*.33,y*.4],[x*.64,y*.7-1],[x,y]], null, accent, 0.6);
      }
      for (const [x,y,w,h] of [[-8,-4,7,7],[1,-10,5,7],[6,4,6,4],[-3,4,8,6]]) {
        const t = charge*(1-Math.abs(x)/20);
        oval(ctx,x,y-t,w+t*2,h+t*2,grad(ctx,y-h,y+h,light,dark),outline,1);
        oval(ctx,x-w*.2,y-h*.36-t,w*.31,h*.2,accent);
        if (detail) plate(ctx, [[x-w*.66,y],[x-w*.35,y+2],[x+w*.25,y+3]], null, mid, 0.65);
      }
    } else {
      for (const side of [-1, 1]) {
        ctx.save(); ctx.scale(side,1);
        plate(ctx, [[-17,11],[-15,-3],[-9,-15],[-4,-12],[-8,-6],[-10,9],[-13,13]], metal);
        plate(ctx, [[-15,6],[-13,-3],[-9,-12]], null, accent, 1.4);
        bolt(ctx,-7,-11,core,dark,1.5);
        ctx.restore();
      }
      plate(ctx,[[-9,-12],[0,-17-charge*2],[9,-12],[6,-9],[-6,-9]],hardLight);
      plate(ctx,[[-7,-7],[0,-4+charge*3],[8,-8]],null,core,1.1);
    }
    if (detail) {
      for (let i=0; i<3; i++) {
        const x = -5+i*2, y = style === 5 ? 5+i : 7;
        plate(ctx, [[x,y],[x+0.5,y-1],[x+1,y],[x+0.5,y+1]], null, accent, 0.35);
      }
    }
  }

  function emblem(ctx, kind, color, r) {
    const white = '#ffffe4';
    if (kind === 0 || kind === 7) {
      const points = Array.from({length:12}, (_,i) => { const a = i*turn/12; return [Math.cos(a)*r*(i%2?.48:1),Math.sin(a)*r*(i%2?.48:1)]; });
      plate(ctx, points, color, white, .52);
      if (kind === 7) oval(ctx,0,0,r*.36,r*.36,white);
    } else if (kind === 1 || kind === 6) {
      oval(ctx,0,0,r,r,outline,color,1.3);
      oval(ctx,kind===6?2:0,0,r*.65,r*.44,null,white,.75);
    } else if (kind === 2 || kind === 5) {
      facets(ctx,0,r*.46,r*.63,r*1.52,white,color,'#424e77',kind===2?0:r*.24);
    } else if (kind === 3) {
      for (const [x,y] of [[-.44,.24],[.47,.22],[0,-.46]]) oval(ctx,x*r,y*r,r*.49,r*.37,color,white,.5);
    } else {
      plate(ctx,[[-r*.1,-r],[r*.59,-r*.92],[r*.17,-r*.21],[r*.7,-r*.3],[-r*.39,r],[-r*.17,r*.14],[-r*.65,r*.28]],color,white,.57);
    }
  }

  function weapon(ctx, arm, reach, palette, color, charge, recoil, pattern, detail) {
    const [light, mid, dark, accent] = palette;
    const shade = grad(ctx,-6,6,light,mid);
    const tube = grad(ctx,-4,5,'#ebd2ac',dark);
    oval(ctx,3,0,5.2,6,mid,outline);
    const tip = reach, ring = tip-3;
    if (arm === 0 || arm === 2) {
      for (const side of [-1,1]) {
        ctx.save(); ctx.scale(1,side);
        const spread = charge * (arm===2?3.0:1.1);
        if (arm === 0) plate(ctx,[[3,1],[tip-1,1],[tip,3+spread],[ring,5+spread],[3,4]],shade);
        else plate(ctx,[[2,1],[ring-2,6+spread],[tip,3+spread],[tip-1,1],[ring-2,2],[6,-1]],shade);
        plate(ctx,[[8,2],[ring,2+spread]],null,color,.8); ctx.restore();
      }
    } else if (arm === 1) {
      plate(ctx,[[3,-4],[ring-5,-6],[tip,-1],[tip,1],[ring-5,6],[3,4]],shade);
      plate(ctx,[[ring-6,0],[ring-1,-4-charge],[tip,0],[ring-1,4+charge]],color,light,.85);
    } else if (arm === 3 || arm === 4) {
      const width = arm === 4 ? 5.1 : 3.8+charge*1.2;
      plate(ctx,[[4,-width],[ring-2,-width*.72],[tip,-width*.68],[tip,width*.68],[ring-2,width*.72],[4,width]],tube);
      for (const x of arm===4 ? [7,12,ring] : [7,10,13,ring]) {
        oval(ctx,x,0,1.6,width+0.4,null,accent,arm===4?1.25:.88);
      }
      oval(ctx,tip,0,1.35,width*.72,outline,light,.65);
      if (recoil > .1 || charge > .6) oval(ctx,tip+.3,0,1.2,width*.51,color);
    } else if (arm === 5) {
      plate(ctx,[[3,-3],[9,-4],[tip-5,-3-charge*1.7],[tip,0],[tip-5,3+charge*1.7],[9,4],[3,3]],color,light,.75);
      plate(ctx,[[4,0],[tip-6,-2],[tip,0],[tip-6,1.5]],'#e9faff',null);
      for(const y of [-4,4]) plate(ctx,[[7,y],[11,y*1.35],[13,y]],shade);
    } else if (arm === 6) {
      for(const side of [-1,1]) {
        ctx.save(); ctx.scale(1,side);
        oval(ctx,9,4+charge*1.3,5.4+charge,3.1+charge,shade,outline,.95);
        plate(ctx,[[7,0],[12,3+charge*2],[tip,1+charge*2],[tip-2,-1],[12,1]],mid,light,.65);
        ctx.restore();
      }
      oval(ctx,tip-1,0,2.3+charge*.8,2+charge*.5,color,outline,.65);
    } else {
      for(const side of [-1,1]) {
        ctx.save(); ctx.scale(1,side);
        plate(ctx,[[3,1],[7,5],[ring,5],[tip,2],[ring-2,2],[8,1]],shade);
        for (let x=9; x<ring; x+=3) oval(ctx,x,4,1.4,2.2,null,accent,.8);
        ctx.restore();
      }
      plate(ctx,[[ring-4,-3],[ring-1,1],[ring-1,-1],[tip,0]],null,color,1.2);
    }
    if (pattern !== undefined) {
      ctx.save(); ctx.translate(8,0);
      const marks = [[-2,0],[0,-2],[2,0],[0,2]];
      for (let i=0; i<marks.length; i++) if ((pattern+1) & (1<<i)) bolt(ctx,...marks[i],color,outline,.64);
      ctx.restore();
    }
    if (detail) plate(ctx,[[4,-3],[5,-3.3],[6,-3],[7,-3.3]],null,accent,.45);
  }

  function foundation(ctx, style, palette) {
    const [light,mid,dark] = palette;
    oval(ctx,0,10,style===4?21:17,8,'#0b0e1a80');
    if (style===4 || style===1) {
      plate(ctx,[[-19,7],[-13,2],[13,2],[19,7],[17,12],[-17,12]],grad(ctx,2,11,mid,dark));
      plate(ctx,[[-14,11],[14,11]],null,light,.65);
    } else if(style!==6) {
      oval(ctx,0,10,style===5?10:15,4.8,dark,outline,.8);
      oval(ctx,0,8.7,style===5?9:14,3.6,mid,light,.55);
    }
  }

  function figure(ctx, traits, state = {}) {
    const [style, origin, core, arm, pattern, movement, entrance, signature, temperament, power] = traits;
    if (style === undefined) return;
    const palette = materials[origin];
    const color = colors[core] ?? '#627480';
    const { detail = false, charge = 0, atk = 0, angle = -.34, alpha = 1 } = state;
    ctx.save();
    ctx.globalAlpha *= alpha;
    foundation(ctx,style,palette);
    if (signature !== undefined) {
      ctx.save(); ctx.translate(0,10); ctx.scale(1,.36);
      seal(ctx,signature,color,15,0.55); ctx.restore();
    }
    if (entrance !== undefined) {
      ctx.save(); ctx.translate(-12,8);
      plate(ctx, [[-2,0],[0,-3-entrance],[2,0],[0,2]], palette[2],palette[3],.6); ctx.restore();
    }
    ctx.save();
    if (movement === 1) ctx.rotate(0.12*charge);
    if (movement === 2) ctx.translate(0,-charge*2);
    if (movement === 3) ctx.scale(1+charge*.05,.96-charge*.09);
    body(ctx,style,palette,color,charge,atk,detail);
    if (movement === 0) for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1); ctx.rotate(-charge*.33);
      plate(ctx,[[-10,-2],[-13,-5],[-15,0],[-12,4]],palette[1],palette[0],.65); ctx.restore();
    }
    if (movement === 1) oval(ctx,0,5,12,4.1,null,palette[3],.85);
    if (movement === 2) for (const side of [-1,1]) {
      ctx.save(); ctx.scale(side,1);
      plate(ctx,[[5,4],[9,7+charge*2],[12,10],[10,11],[6,8]],palette[1],palette[0],.6); ctx.restore();
    }
    if (movement === 3) plate(ctx,[[-8,7],[-5,4],[-2,7],[1,4],[4,7],[8,5]],null,palette[3],1.1);
    if (core !== undefined) {
      ctx.save(); ctx.translate(style===6?-5:-1,style===5?-6:-2);
      const glow = ctx.createRadialGradient(0,0,0,0,0,7+charge*4);
      glow.addColorStop(0,color+'a0'); glow.addColorStop(1,color+'00');
      oval(ctx,0,0,7+charge*4,7+charge*4,glow);
      emblem(ctx,core,color,3.8+charge*1.4);
      ctx.restore();
    }
    ctx.restore();
    if (arm !== undefined) {
      ctx.save(); ctx.rotate(angle);
      const weaponCharge = arm === 5 ? Math.max(charge, atk) : charge;
      const reach = WorkshopCombat.muzzleReach(arm,weaponCharge,atk);
      weapon(ctx,arm,reach,palette,color,weaponCharge,atk,pattern,detail);
      ctx.restore();
    }
    if (temperament !== undefined) bolt(ctx,-8,-1,palette[3],outline,1.2+temperament*.21);
    if (power !== undefined) {
      for(let i=0;i<Math.min(4,power+1);i++) bolt(ctx,-10+i*2.1,7,power===4?color:palette[3],outline,.62);
    }
    if (detail && atk) oval(ctx,0,0,4+atk,4+atk, color+'33');
    ctx.restore();
  }

  function stage(ctx,w,h,origin,color) {
    const hues = ['#234858','#523b43','#344c39','#463752'];
    ctx.fillStyle = grad(ctx,0,h,'#0e1527',hues[origin ?? 0]); ctx.fillRect(0,0,w,h);
    const light = ctx.createRadialGradient(w*.50,h*.48,0,w*.50,h*.48,w*.56);
    light.addColorStop(0,color+'4c'); light.addColorStop(1,color+'00');
    ctx.fillStyle=light; ctx.fillRect(0,0,w,h);
    ctx.save(); ctx.scale(w/640,h/358);
    const lines = '#dfdfcc35';
    oval(ctx,320,254,192,74,'#10172580',lines);
    oval(ctx,320,254,164,62,null,lines);
    oval(ctx,320,254,145,55,null,lines);
    for(const x of [82,119,523,565]) {
      plate(ctx,[[x-11,239],[x-7,155],[x,128],[x+8,153],[x+10,239]], '#17213672',lines,1.15);
      plate(ctx,[[x,147],[x,224]],null,lines,.8);
    }
    for(let i=0;i<22;i++) oval(ctx,28+(i*67)%584,25+(i*47)%244,1.5,1.5,color+'70');
    ctx.restore();
  }

  function portrait(ctx,traits,w,h) {
    const color = colors[traits[2]] || '#bccfdd';
    stage(ctx,w,h,traits[1],color);
    const size = Math.min(w/640,h/358)*6.45;
    ctx.save(); ctx.translate(w*.49,h*.56); ctx.scale(size,size);
    figure(ctx,traits,{detail:true,angle:-.27,charge:.30}); ctx.restore();
  }

  function seal(ctx,kind,color,r,alpha=1) {
    ctx.save(); ctx.globalAlpha *= alpha;
    if(kind===0) for(let i=0;i<6;i++) {
      ctx.rotate(turn/6); plate(ctx,[[r,-1],[r*1.12,0],[r*.75,2]],color,null);
    }
    if(kind===1) { oval(ctx,0,0,r,r,null,color,1.2); oval(ctx,0,0,r*.68,r*.68,null,color,.7); }
    if(kind===2) for(let i=0;i<3;i++) { ctx.rotate(turn/3); oval(ctx,0,0,r,r*.31,null,color,.85); }
    if(kind===3) plate(ctx,[[0,-r],[r,0],[0,r],[-r,0],[0,-r]],null,color,1.25);
    ctx.restore();
  }

  function combat(ctx,attack) {
    const color = attack.def.color;
    const {core, pattern, signature} = attack.def.workshop;
    for (const job of attack.jobs) {
      if (job.kind === 'burst') continue;
      const {at, radius} = job;
      oval(ctx,at.x,at.y,radius,radius,job.kind==='field'?color+'21':null,color+'83',1.2);
      if (job.kind === 'field') {
        ctx.save();ctx.translate(at.x,at.y);ctx.rotate(attack.age*.42);seal(ctx,signature,color,radius*.71,.62);ctx.restore();
      } else {
        const progress = Math.min(1, attack.age/job.when);
        const x = job.from.x+(at.x-job.from.x)*progress, y = job.from.y+(at.y-job.from.y)*progress;
        oval(ctx,x,y,3,2,'#070c185d');
        ctx.save();ctx.translate(x,y-Math.sin(progress*Math.PI)*26);emblem(ctx,core,color,4);ctx.restore();
      }
    }
    for(const bolt of attack.bolts) {
      ctx.save();ctx.translate(bolt.at.x,bolt.at.y);ctx.rotate(bolt.angle);
      plate(ctx,[[-13,0],[-3,-2],[1,0],[-3,2]],color+'7a',null);
      if(bolt.kind==='pierce') plate(ctx,[[-5,-2],[8,0],[-5,2],[-2,0]],color,'#fffeed',.62);
      else emblem(ctx,core,color,pattern===5?2.1:3.4);
      ctx.restore();
    }
    for(const event of attack.flashes) {
      const p=event.age/event.life;
      ctx.save();ctx.globalAlpha *= 1-p;
      if(event.kind==='beam' || event.kind==='arc' || event.kind==='cast') {
        const {from:a,to:b}=event;
        const points = event.kind==='arc' ? [[a.x,a.y],[a.x+(b.x-a.x)*.34+3,a.y+(b.y-a.y)*.34-4],[a.x+(b.x-a.x)*.63-2,a.y+(b.y-a.y)*.63+3],[b.x,b.y]] : [[a.x,a.y],[b.x,b.y]];
        if (event.kind === 'cast') ctx.setLineDash([3.5, 4]);
        plate(ctx,points,null,color,event.kind === 'cast' ? 2 : 5.1);
        if (event.kind !== 'cast') plate(ctx,points,null,'#ffffeb',1.7);
      } else if(event.kind==='cone') {
        ctx.translate(event.at.x,event.at.y);ctx.rotate(event.angle);
        ctx.beginPath();ctx.moveTo(event.offset,0);ctx.arc(0,0,event.range*(.72+.28*p),-event.halfAngle,event.halfAngle);ctx.closePath();
        ctx.fillStyle=color+'42';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=color;ctx.stroke();
      } else {
        ctx.translate(event.at.x,event.at.y);
        if(event.kind==='muzzle') {
          ctx.rotate(event.angle);oval(ctx,0,0,5+p*6,4+p*3,color+'6a');
          plate(ctx,[[-4,0],[0,-2.8],[3,-1.6],[11*(1-p),0],[3,2],[0,3]],'#fff4ce',color,.7);
        } else if(event.kind==='blast' || event.kind==='pulse') {
          oval(ctx,0,0,event.radius*(.35+.65*p),event.radius*(.35+.65*p),color+'42',color,1.8);
          seal(ctx,signature,color,event.radius*.72*(.3+.7*p));
        } else {
          seal(ctx,signature,color,5+p*10);
          if (core === 3) {
            for (let i=0; i<5; i++) {
              ctx.rotate(turn/5);
              oval(ctx,2+p*8,0,2.8,1.45,color,'#f0ffd4',.55);
              oval(ctx,5+p*10,1.2,.7,.7,'#f0ffd4');
            }
          } else emblem(ctx,core,color,3.3*(1+p));
        }
      }
      ctx.restore();
    }
  }

  function demo(ctx,def,w,h,t,range) {
    const scale=Math.min(w/640,h/358)*2.7;
    stage(ctx,w,h,def.workshop.origin,def.color);
    const source={x:(w/scale)*.20,y:(h/scale)*.53,range,angle:0};
    const unit=(r,dy)=>({x:source.x+range*r,y:source.y+dy,radius:5,hp:1000,maxHp:1000});
    const target=unit(.65,0), second=unit(.88,0), side=unit(.72,19);
    const enemies=[target,second,side];
    const release=.56;
    const end = t;
    const charge=end<release ? Math.max(0,1-(release-end)/def.workshop.windup) : 0;
    ctx.save();ctx.scale(scale,scale);
    let attack;
    if (end>=release) {
      attack=new WorkshopCombat.Volley(def,source,target,10,{enemies,random:()=>.5,hit(e){e.flare=.18;}});
      for(let now=release;now<end;) {
        const dt=Math.min(.02,end-now);
        for(const e of enemies) e.flare=Math.max(0,(e.flare||0)-dt);
        attack.update(dt); now+=dt;
      }
    }
    ctx.save();ctx.translate(source.x,source.y);
    const lastMuzzle=attack?.flashes.findLast(fx=>fx.kind==='muzzle');
    const atk=lastMuzzle ? (1-lastMuzzle.age/lastMuzzle.life) : Math.max(0,1-(end-release)*4);
    figure(ctx,def.workshop.traits,{charge,angle:0,atk:end>=release?atk:0});ctx.restore();
    for(const e of enemies) {
      oval(ctx,e.x,e.y+4,7,4.8,'#101827', '#ac9f92');
      plate(ctx,[[e.x-6,e.y-3],[e.x,e.y-9],[e.x+6,e.y-3],[e.x+5,e.y+3],[e.x-5,e.y+3]],e.flare?def.color:'#b68874',outline,.9);
      oval(ctx,e.x,e.y-2,2.1,2.6,'#232036','#fff1bc',.6);
    }
    if(attack) combat(ctx,attack);
    ctx.restore();
  }

  return { figure, portrait, combat, demo };
})();
