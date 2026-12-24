(() => {
  'use strict';

  const atlas = new Image();
  atlas.decoding = 'async';
  atlas.src = 'spell-art.webp?v=3';
  const regions = {
    ritualMark:[676,900,216,128],
    meteor:[4,4,181,216],
    needle:[228,4,204,216],
    bolt:[452,4,195,216],
    storm:[676,4,216,216],
    firefield:[900,4,216,157],
    pillar:[1124,4,213,216],
    poison:[1348,4,216,132],
    twister:[4,228,215,216],
    wind:[228,228,216,113],
    portal:[452,228,175,216],
    rift:[676,228,216,182],
    bones:[900,228,216,142],
    healArrow:[1124,228,216,96],
    healBloom:[1348,228,216,213],
    ward:[4,452,216,185],
    seal:[228,452,210,216],
    banner:[452,452,216,198],
    ice:[676,452,216,212],
    guard:[900,452,216,190],
    wave:[1124,452,216,193],
    azureVeil:[1348,452,216,202],
    cinders:[4,676,216,144],
    dust:[228,676,210,216],
    toxicMist:[452,676,216,137],
    ember:[676,676,216,200],
    glints:[900,676,214,216],
    violetDust:[1124,676,216,176],
    ritualFog:[1348,676,216,215],
    emberRock:[4,900,213,216],
    lava:[228,900,216,154],
    riftBurst:[452,900,216,137],
    stormCrown:[676,4,216,71],
  };

  const durations = {
    fireball:.88, thunder:.64, bigthunder:.83, judgement:1.08,
    poison:.74, gust:.83, impcall:.55, hellfire:.78, whirlwind:.74,
    bonerite:.63, healarrow:.52, portal:.82, ward:.83, flamepillar:.91, seal:.78,
  };
  const primary = {
    fireball:'cinders', thunder:'needle', bigthunder:'bolt', judgement:'storm',
    poison:'poison', gust:'wind', impcall:'rift', hellfire:'firefield', whirlwind:'twister',
    bonerite:'bones', healarrow:'healBloom', portal:'portal', ward:'ward',
    flamepillar:'pillar', seal:'seal', inspire:'banner', frost:'ice', guard:'guard', tide:'wave',
  };
  const zones = {poison:true, hellfire:true, whirlwind:true};
  const colors = {
    fireball:'#ffe0a7', thunder:'#b6e9ff', bigthunder:'#d6d1ff', judgement:'#ffe5a0',
    impcall:'#ff9e87', bonerite:'#b4ecd6', flamepillar:'#ffd0a3',
    poison:'#cce98a', hellfire:'#ffbd94', whirlwind:'#c8dcee',
  };
  const tau = Math.PI * 2;
  const limit = value => Math.max(0, Math.min(1, value));
  const ease = value => 1 - (1 - limit(value)) ** 2;
  const pulse = value => Math.sin(limit(value) * Math.PI);

  function ready() {
    return atlas.complete && atlas.naturalWidth > 0;
  }

  function paint(ctx, key, x, y, width, height, opacity, angle = 0, anchor = .5) {
    if (!ready() || opacity <= 0 || width <= 0 || height <= 0) return;
    const box = regions[key];
    ctx.save();
    ctx.globalAlpha *= limit(opacity);
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.drawImage(atlas, box[0], box[1], box[2], box[3], -width / 2, -height * anchor, width, height);
    ctx.restore();
  }

  function groundRange(ctx, x, y, radius, color, opacity, dashed = false) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.05;
    if (dashed) ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.stroke();
    ctx.restore();
  }

  function openingRifts(ctx, x, y, k, opacity) {
    for (let i = 0; i < 3; i++) {
      const phase = ease(k * 1.22 - .095 * i), side=i-1;
      const rx=x+side*20, ry=y-8-(i%2)*11;
      paint(ctx,'rift',rx,ry,11+phase*21,5+phase*15,
        opacity*(.36+phase*.64),side*.67-.19);
      if(k>.72)paint(ctx,'riftBurst',rx,ry+3,13+17*phase,9+7*phase,.30+.13*phase);
    }
  }

  function paintWarning(ctx, f, k, reduced) {
    const {x,y,r,style} = f;
    const key = style.key;
    ctx.save();
    ctx.globalAlpha = .44 + .46 * k;
    groundRange(ctx,x,y,r,colors[key] || '#e4e9fd',.65,true);
    if (!reduced) {
      if (key === 'fireball') {
        const fall = (1 - k ** 1.65) * Math.min(133, y+22);
        const headX=x+fall*.37, headY=y-fall-8;
        paint(ctx,'meteor',headX+11,headY-11,42+k*42,44+k*40,.56+.26*k);
        paint(ctx,'emberRock',headX,headY,28+k*22,29+k*24,.93);
        paint(ctx,'cinders',x,y,r*(.68+k*.48),r*.28,k*.55,0,.52);
      } else if (key === 'thunder') {
        paint(ctx,'glints',x,y-3,15+k*24,13+k*10,.38+k*.42);
      } else if (key === 'bigthunder') {
        paint(ctx,'violetDust',x,y-23,34+k*24,24+k*28,.34);
        paint(ctx,'glints',x,y-4,30+k*27,17+k*22,.49+k*.38);
      } else if (key === 'judgement') {
        paint(ctx,'stormCrown',x,y-45-k*83,66+k*65,25+k*16,.34+k*.39);
        paint(ctx,'glints',x,y,34+k*56,16+k*20,.32+k*.39);
      } else if (key === 'impcall') {
        openingRifts(ctx,x,y,k,.97);
      } else if (key === 'bonerite') {
        const charge=ease(k);
        paint(ctx,'ritualMark',x,y+6,r*(1.93+charge*.62),r*(1.08+charge*.58),.84+charge*.16,0,.58);
        paint(ctx,'ritualFog',x,y-12,r*(.96+charge*.54),r*(.86+k*.73),.64+k*.30,0,.78);
        if (k>.55) paint(ctx,'bones',x,y+8,45,12+18*ease((k-.55)/.45),.72,0,.92);
      } else if (key === 'flamepillar') {
        paint(ctx,'cinders',x,y,r*(.85+k*.36),r*.31,.47);
        paint(ctx,'ember',x,y+4,22+k*21,13+k*35,.28+k*.60,0,.92);
      }
    }
    ctx.restore();
    return true;
  }

  // Cast events already carry their actual impact position. These layers wind
  // down after that tick rather than changing hit, summon or status timing.
  function impact(ctx, key, f, k) {
    const {x,y} = f, r = f.r, p = ease(k);
    const falloff = 1 - k;
    switch(key) {
      case 'fireball': {
        const hit=1-ease(k*5);
        paint(ctx,'cinders',x,y+5,r*(.90+p*1.20),r*(.40+p*.50),.94,0,.64);
        paint(ctx,'firefield',x,y+4,r*(.73+p*.48),r*(.88+p*.12),.94*(1-k*.42),0,.82);
        paint(ctx,'emberRock',x,y-4,33+hit*16,34+hit*16,.92*hit);
        paint(ctx,'glints',x,y-2,r*(.70+p*1.43),r*(.52+p*.51),.97*(1-ease(k*2.6)));
        for (const direction of [-1,1]) {
          paint(ctx,'ember',x+direction*r*(.32+p*.48),y-r*p*.35,24+p*22,33+p*14,.69*falloff,direction*(.30+p*.55),.75);
        }
        break;
      }
      case 'thunder':
        paint(ctx,'needle',x,y+5,42+p*10,89+p*22,1-ease((k-.16)*2.2),0,.91);
        paint(ctx,'azureVeil',x,y-2,26+p*30,18+p*9,.83*(1-k*.87));
        paint(ctx,'glints',x,y-2,26+p*21,18+p*7,.62*(1-k*.62));
        break;
      case 'bigthunder':
        paint(ctx,'bolt',x,y+8,r*(1.34+p*.13),161-k*12,1-ease((k-.17)*1.9),0,.94);
        paint(ctx,'violetDust',x,y+3,r*(.94+p*.47),r*.39,.63);
        paint(ctx,'glints',x,y-6,r*(.75+p*.78),r*.43,.86*(1-k*.68));
        break;
      case 'judgement':
        paint(ctx,'storm',x,y+10,r*(1.22+p*.14),198,Math.max(.04,1-k*1.22),0,.95);
        paint(ctx,'stormCrown',x,y-142+p*15,r*(1.10+p*.64),47,.55);
        paint(ctx,'cinders',x,y+6,r*(.86+p*1.10),r*(.38+p*.41),.66,0,.67);
        paint(ctx,'glints',x,y-3,r*(.63+p*.90),37+p*12,.78*falloff);
        break;
      case 'poison':
        paint(ctx,'poison',x,y,r*(1.26+p*.64),r*(.90+p*.60),.54);
        paint(ctx,'toxicMist',x,y-5-p*17,r*(.62+1.05*p),r*(.26+.35*p),.68);
        break;
      case 'gust': {
        const angle = f.angle || 0;
        const d = r*(-.27 + p*.74);
        const slant = Math.sin(angle)*.49+(Math.cos(angle)<-.05?Math.PI:0);
        for (let i = -1; i <= 1; i++) {
          const lateral = i * r * .25;
          paint(ctx,'wind',x+Math.cos(angle)*d-Math.sin(angle)*lateral,
            y+6+Math.sin(angle)*d+Math.cos(angle)*lateral+i*r*.16,
            r*(.70+p*.58),r*(.29+p*.11),i===0?.98:.71,slant+i*.16);
        }
        paint(ctx,'glints',x,y+10+p*-25,r*(.61+p*.22),r*.27,.56);
        break;
      }
      case 'impcall':
        paint(ctx,'rift',x,y-9,24+p*9,16+p*6,.63*(1-p*.57),-.15);
        break;
      case 'hellfire':
        paint(ctx,'lava',x,y+1,r*(1.48+p*.25),r*(1.03+p*.27),.90,0,.52);
        for(const side of [-1,1])paint(ctx,'firefield',x+side*r*.28,y+5,r*.83,r*(.56+p*.50),.88,side*.12,.81);
        paint(ctx,'cinders',x,y+8,r*1.32,r*.46,.54,0,.61);
        break;
      case 'whirlwind':
        paint(ctx,'twister',x,y+3,r*(.49+p*.21),r*(.57+p*.38),.68,0,.86);
        paint(ctx,'dust',x,y+1,r*(1.05+p*.66),r*.41,.61);
        break;
      case 'bonerite':
        paint(ctx,'bones',x,y+9,r*(1.52+p*.42),36+p*27,.97,0,.91);
        paint(ctx,'ritualFog',x,y+4,r*(1.13+p*.88),r*(.80+p*.71),.88,0,.80);
        break;
      case 'healarrow':
        paint(ctx,'healBloom',x,y-4,32+p*28,18+p*17,.61);
        break;
      case 'portal':
        paint(ctx,'portal',x,y+9,30+p*37,48+p*55,.88,0,.83);
        paint(ctx,'violetDust',x,y+7,34+p*42,21+p*16,.54);
        break;
      case 'ward':
        const raise = ease(k*3.4);
        paint(ctx,'ward',x,y+r*.43,r*(1.19+p*.59),r*(.84+raise*.47),.89,0,.93);
        paint(ctx,'glints',x,y-r*(.45+raise*.36),r*(.51+p*.49),r*.29,.72*(1-k*.37));
        break;
      case 'flamepillar': {
        const blast = .65 + .35*ease(k*3.5);
        const travel = (k*.4+.60)*r;
        paint(ctx,'cinders',x,y+4,r*(1.10+p*.75),r*.69,.84);
        paint(ctx,'pillar',x,y+7,r*(1.04+p*.28),r*(.96+blast*1.91),.98,0,.94);
        paint(ctx,'glints',x,y-2,r*(.88+p*.90),r*.49,.77*(1-ease(k*2.6)));
        for(const sign of [-1,1])paint(ctx,'ember',x+sign*travel*.60,y-travel*.51,25,32+p*20,.57,sign*(p+.2),.80);
        break;
      }
      case 'seal':
        const settle = ease(k*2.05);
        paint(ctx,'glints',x,y-24,67+p*18,41+p*16,.85);
        paint(ctx,'seal',x,y-29+settle*11,49+p*14,49+p*14,.99,(1-settle)*-.25);
        paint(ctx,'glints',x,y-29+settle*11,34+p*11,29+p*11,.67*(1-k));
        break;
      case 'inspire': {
        const raised=ease(k*3);
        for(const side of [-1,1])paint(ctx,'banner',x+side*r*(.31+p*.14),y+r*.18,47+p*19,74+raised*22,.99,side*(.06+p*.15),.89);
        paint(ctx,'glints',x,y-9,r*(.77+p*.92),r*.68,.72);
        break;
      }
      case 'frost':
        paint(ctx,'dust',x,y+5,r*(.92+p*.70),r*.52,.65);
        paint(ctx,'ice',x,y+r*.23,r*(.79+p*.72),r*(.57+p*.55),.95,0,.81);
        for(const side of [-1,1])paint(ctx,'ice',x+side*r*(.31+p*.23),y+side*r*.16,32+p*16,22+p*27,.72,side*.12,.77);
        break;
      case 'guard':
        paint(ctx,'guard',x,y+r*.22,r*(1.03+p*.73),r*(.78+p*.55),.84,0,.84);
        paint(ctx,'azureVeil',x,y-9,r*(.69+p*.65),r*.58,.65);
        break;
      case 'tide':
        for(let i=0;i<3;i++){
          const angle = -.45+i*tau/3;
          const distance = r*(.12+p*.54);
          paint(ctx,'wave',x+Math.cos(angle)*distance,y+Math.sin(angle)*distance,
            r*(.68+p*.26),r*.43,.75,angle,.63);
        }
        paint(ctx,'dust',x,y,r*1.21,r*.43,.46);
        break;
    }
  }

  function paintFx(ctx, f, k, reduced) {
    const key = f.lord || f.style?.key;
    if (!Object.hasOwn(primary,key)) return false;
    if(!reduced&&window.CombatSpellMotion?.paintFx(ctx,key,f,k,paint))return true;
    if(!ready())return false;
    if (f.kind === 'warning') return paintWarning(ctx,f,k,reduced);
    const {x,y,r} = f;
    if(f.kind==='ritualHold'){
      const brightness = reduced?.72:.78+.14*Math.sin(f.t*6+.5);
      ctx.save();
      ctx.globalAlpha=limit((1-k)*6);
      paint(ctx,'ritualMark',x,y+5,r*2.31,r*1.36,brightness,0,.62);
      ctx.restore();
      return true;
    }
    if (f.kind === 'arrival') {
      if (key !== 'impcall' && key !== 'bonerite') return false;
      const expand = ease(k*3);
      if(key==='impcall'){
        const side=Math.sign(f.tx-x), rx=f.tx+side*10, ry=f.ty-4+(side===0?-19:side*5);
        paint(ctx,'rift',rx,ry,23+expand*14,15+expand*10,.98,side*.67-.17,.65);
        if(!reduced)paint(ctx,'riftBurst',rx,ry+1,21+expand*10,14+expand*9,(1-ease(k*.95))*.76,side*.26);
      }else{
        paint(ctx,'bones',f.tx,f.ty+8,13+expand*7,13+expand*6,.72,0,.90);
        if(!reduced)paint(ctx,'ritualFog',f.tx,f.ty+4,17+expand*8,14+expand*8,.61,0,.85);
      }
      return true;
    }
    if (f.kind === 'spellHeal') {
      if (!reduced) {
        const run = ease(k*2.7), angle = 1.18;
        paint(ctx,'healArrow',x-(25-run*16),y-54+run*32,62,19,1-ease((k-.22)*1.65),angle);
        paint(ctx,'glints',x,y-12,33+ease(k)*17,24,.69*(1-k*.48));
      }
      paint(ctx,'healBloom',x,y-3,33+(reduced?0:ease(k)*22),34,.96,0,.57);
      return true;
    }
    if (f.kind === 'spellWarp') {
      const p=ease(k);
      if (!reduced && f.fromY!==y) {
        paint(ctx,'portal',x,f.fromY+4,37-18*p,62-22*p,.59*(1-p),0,.82);
        for(let i=0;i<3;i++){
          const step=limit(k*1.9-i*.11);
          paint(ctx,'violetDust',x,f.fromY+(y-f.fromY)*step,17+i*4,18,.59*pulse(step));
        }
      }
      paint(ctx,'portal',x,y+6,44+p*13,68+p*14,.94,0,.83);
      if (!reduced) paint(ctx,'violetDust',x,y+2,30+p*20,21,.77);
      return true;
    }
    if (f.kind==='tideTrail') {
      if(!reduced){
        const dx=x-f.fromX,dy=y-f.fromY,angle=Math.atan2(dy,dx);
        const reach=Math.hypot(dx,dy),travel=ease(k*2.9);
        paint(ctx,'dust',f.fromX+dx*(.34+travel*.38),f.fromY+dy*(.34+travel*.38),
          Math.min(83,25+reach*.52),21,.72,angle);
        paint(ctx,'wave',f.fromX+dx*travel,f.fromY+dy*travel,
          37+reach*.23,28,.83,angle,.63);
      }
      return true;
    }
    if (f.kind !== 'strike' && f.kind !== 'lord') return false;
    if (reduced) {
      const size = Math.max(32,Math.min(r*1.16,93));
      paint(ctx,primary[key],x,y-5,size,size*.72,.61,0,.64);
    } else {
      ctx.save();
      ctx.globalAlpha /= 1-.68*k;
      impact(ctx,key,f,k);
      ctx.restore();
    }
    return true;
  }

  function paintZone(ctx,z,time,reduced) {
    const key = z.style?.key;
    if(!Object.hasOwn(zones,key))return false;
    if(!reduced&&window.CombatSpellMotion?.paintZone(ctx,key,z,time,paint))return true;
    if(!ready())return false;
    const {x,y,r,until} = z;
    const age = Math.max(0,time-z.from);
    const fade = limit(Math.min(.43+age*4, (until-time)*7));
    groundRange(ctx,x,y,r,colors[key],(key==='poison'?.56:.41)*fade);
    ctx.save();
    ctx.globalAlpha *= fade;
    if (key === 'poison') {
      paint(ctx,'poison',x,y,r*1.87,r*1.79,.84);
      if (!reduced) for(let i=0;i<4;i++){
        const phase = (age*.29+i*.23)%1, a = i*tau/4+.35;
        paint(ctx,'toxicMist',x+Math.cos(a)*r*(.32+phase*.28),y+Math.sin(a)*r*.50-phase*9,
          r*(.51+phase*.49),r*.41,pulse(phase)*.74,a*.20);
      }
    } else if (key === 'hellfire') {
      paint(ctx,'lava',x,y+3,r*1.82,r*1.63,.79,0,.54);
      paint(ctx,'firefield',x,y+3,r*1.53,r*1.03,.65,0,.67);
      if (!reduced) for(let i=0;i<5;i++){
        const a = i*tau/5, phase = (age*.92+i*.193)%1;
        paint(ctx,'ember',x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.52,
          18+11*pulse(phase),19+28*ease(phase),pulse(phase)*.78,Math.cos(i)*.22,.87);
      }
    } else {
      paint(ctx,'twister',x+(reduced?0:Math.sin(age*7)*r*.048),y+2,r*.66,r*.83,.81,0,.81);
      if (!reduced) for(let i=0;i<3;i++){
        const phase = (age*.50+i/3)%1;
        const a = age*4+i*tau/3, reach = r*(.89-phase*.72);
        const cx=x+Math.cos(a)*reach, cy=y+Math.sin(a)*reach;
        paint(ctx,'wind',cx,cy,21+47*(1-phase),9+13*phase,pulse(phase)*.72,a+Math.PI);
        paint(ctx,'dust',cx,cy,20+21*(1-phase),12+5*phase,pulse(phase)*.41,a*.59);
      }
    }
    ctx.restore();
    return true;
  }

  function paintAim(ctx,key,x,y,r,angle) {
    if (!Object.hasOwn(durations,key) || !ready()) return false;
    if (key==='impcall') openingRifts(ctx,x,y,.54,.46);
    else {
      const size=Math.min(47,r*.72);
      paint(ctx,primary[key],x,y-2,size,size*.65,.47,key==='gust'?angle:0);
    }
    return true;
  }

  function paintStatus(ctx,key,x,y,r,angle=0,elapsed=0,time=elapsed) {
    if(window.CombatSpellMotion?.status(ctx,key,x,y,r,angle,time))return true;
    if (!ready()) return false;
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const slant=dy*.52+(dx<-.05?Math.PI:0);
    if(key==='gust'){
      paint(ctx,'wind',x-dx*r*.72,y-dy*r*.48+r*.70,r*3.32,r*.70,.80,slant);
    }else if(key==='ward'){
      paint(ctx,'ward',x,y+r*.65,r*3.35,r*2.78,.68,0,.89);
    }else if(key==='guard'){
      const charge=1-ease(elapsed/.32);
      paint(ctx,'guard',x,y+r*.54,r*(2.52+charge*.62),r*(2+charge*.67),.64+charge*.25,0,.83);
      if(charge>.02)paint(ctx,'azureVeil',x,y-r*.12,r*2.29,r*1.81,charge*.72);
    }else if(key==='frost'){
      paint(ctx,'ice',x,y+r*.58,r*2.53,r*1.44,.77,0,.79);
    }else if(key==='inspire'){
      paint(ctx,'glints',x-dx*r*.52,y-dy*r*.42+r*.63,r*3.26,r*.97,.79,slant);
      paint(ctx,'glints',x-dx*r*1.02,y-dy*r*.61+r*.28,r*1.89,r*.53,.49,slant);
    }
    return true;
  }

  function behindUnits(f) {
    const key=f.style?.key;
    return (ready()||window.CombatSpellMotion) && (f.kind==='ritualHold' ||
      ['gust','impcall','bonerite','whirlwind','flamepillar','hellfire','poison'].includes(key)&&f.kind==='strike' ||
      ['impcall','bonerite'].includes(key)&&f.kind==='arrival');
  }

  function paintGroundStatus(ctx,e,time,x,angle) {
    if(e.buffs?.some(buff=>buff.from==='gust'&&buff.until>time)){
      paintStatus(ctx,'gust',x,e.y,e.r,angle,0,time);
    }
  }

  function paintInspireMark(ctx,bar,time,boardWidth) {
    const side=bar.x+bar.w*.5+11<boardWidth?1:-1;
    const x=bar.x+side*(bar.w*.5+6),y=bar.y;
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle='#35240e';
    ctx.beginPath();
    ctx.roundRect(-4.5,-6.5,9,13,2);
    ctx.fill();
    ctx.fillStyle=Math.sin(time*7)>.2?'#ffefbc':'#f7c86f';
    for(const offset of [-2,2]){
      ctx.beginPath();
      ctx.moveTo(-3,offset+2);
      ctx.lineTo(0,offset-1.5);
      ctx.lineTo(3,offset+2);
      ctx.lineTo(0,offset+.6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  window.CombatSpellArt = {
    ready, duration:key=>durations[key], paintFx, paintZone, paintAim, paintStatus,
    behindUnits, paintGroundStatus, paintInspireMark,
  };
})();

