// Timing and board compositing for the volumetric cast. The preview, units,
// summoned actors and spell objects all use the same 3D pass.
window.FieldFigures=(()=>{
'use strict';
// Distance controls the stride. Each track describes how this particular
// sculpt carries its weight and the time it needs to follow through.
// [locomotion, stride or wing rate, release point, recovery seconds, reach]
const tracks={
 knight:['march',1,.71,.41,1],archer:['stalk',.91,.88,.31,.82],goblin:['scurry',1.14,.65,.22,1.14],
 bomb:['tumble',1,.67,.23,.83],golem:['knuckle',.84,.74,.56,1.12],mermaid:['surf',3.9,.78,.36,1],
 dragon:['soar',5.35,.71,.4,.92],skeletons:['shuffle',1.17,.63,.25,.88],valkyrie:['fence',.99,.67,.5,1.18],
 phoenix:['rise',4.65,.68,.47,1.03],rider:['gallop',.92,.69,.44,1.24],kraken:['coil',4.2,.59,.42,1.22],
 spearimp:['scurry',1.07,.82,.24,.86],wolves:['bound',1.01,.62,.32,1.04],skel3:['shuffle',1.06,.66,.28,1.03],
 harpy:['beat',8.6,.66,.28,1.1],harpies:['beat',7.7,.72,.3,1],ranger:['spring',1.03,.83,.24,1],
 mandrake:['hop',1.2,.56,.27,1.1],fairies:['flutter',13.8,.78,.21,.93],brute:['haul',.93,.57,.46,.92],
 trident:['fence',.89,.69,.39,1.23],nightwitch:['soar',6.2,.81,.38,.93],wargoddess:['robe',.85,.83,.43,1.09],
 centaur:['gallop',1.07,.65,.38,1.1],necro:['march',.91,.81,.31,.83],siren:['sway',3.2,.76,.44,1.03],
 shadow:['spring',1.22,.73,.25,1.11],ninjamaster:['fence',1.14,.58,.34,1.14],ironwall:['haul',.81,.64,.61,1],
 twinblade:['stalk',1.01,.53,.35,.97],selkie:['surf',4.95,.75,.37,.88],shieldrider:['gallop',.85,.68,.42,.94],
 firedrake:['prowl',.88,.78,.48,.92],crimsonqueen:['throne',2.4,.81,.46,.92],deathmage:['sway',2.76,.75,.45,1],
 interceptor:['spring',1.16,.66,.38,1.18],sleeper:['kneel',.69,.63,.57,1],spiritgirl:['rise',4.17,.74,.3,.86],
 paladin:['march',.86,.7,.41,1.06],pigpal:['bound',1.13,.57,.29,1.19],sorcerer:['knuckle',.94,.64,.56,.9],
 moonhunter:['sway',2.58,.92,.46,1.1],beamdrake:['soar',4.25,.84,.52,1.1],dragonking:['soar',3.62,.78,.62,1.2],
 lovegoddess:['sway',3.64,.72,.37,.92],priestess:['robe',.78,.81,.46,.93],skyvalk:['rise',5.8,.59,.44,1.16],
 oneeye:['haul',.75,.58,.68,1.14],chained:['robe',1.08,.69,.42,1],gunner:['stalk',.85,.86,.46,1.15],
 summoner:['march',.95,.8,.42,.9],miasma:['sway',3.12,.61,.39,1.16],flagmaiden:['spring',.96,.68,.32,1.12],
 bride:['sway',2.22,.57,.59,1.26],underking:['robe',.7,.65,.49,1.22],earthgiant:['knuckle',.69,.68,.7,1.23],
 beauty:['robe',.92,.77,.41,.89],nightqueen:['robe',1.01,.8,.38,1.02],tigers:['bound',.92,.65,.31,1.17],
 whiteunit:['spring',1.09,.7,.36,1.1],scoutunit:['sway',5.3,.86,.32,.91],blackunit:['knuckle',.82,.65,.54,1.2],
 dragonrider:['soar',5.03,.68,.4,1.08],songmaid:['surf',3.52,.83,.44,.84],snowhealer:['march',.76,.79,.37,.76],
 soulchooser:['robe',.74,.78,.57,.87],harvestblade:['kneel',.95,.69,.46,1.23],crimsonblade:['fence',1.06,.58,.4,1.16],
 commander:['march',.88,.84,.36,.95],heavymech:['engine',1,.9,.47,1.26],whitemech:['gallop',.99,.67,.47,1.18],
 redmech:['spring',.81,.57,.38,1.15],demonblade:['fence',.91,.64,.51,1.24],arkprincess:['robe',.81,.86,.44,.8],
 chargemage:['robe',1.02,.91,.48,1.18]
};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const surface=(w,h)=>{
  if(typeof OffscreenCanvas!=='undefined'&&OffscreenCanvas.prototype.transferToImageBitmap)return new OffscreenCanvas(w,h);
  const v=document.createElement('canvas');v.width=w;v.height=h;return v;
};

const freeze=surface=>surface.transferToImageBitmap?.()??surface;
// Shared ground trim. Do not stroke the same two curves for every member
// of a platoon on every frame. Round to 1/4 world pixel and raster at 4x.
const trimCache=new Map();
function trimFor(team,w,packed){
  const q=Math.round(w*4),key=(q<<2)|(team?2:0)|(packed?1:0);
  let tex=trimCache.get(key);
  if(!tex){
    const out=surface(q*2+24,Math.ceil(q*.32)+22),p=out.getContext('2d');
    p.scale(4,4);p.translate(q*.25+3,2);
    p.beginPath();p.ellipse(0,0,q*.25,q*.08,0,.04,Math.PI-.04);
    p.lineWidth=packed?3:4;p.strokeStyle='#10213dd9';p.stroke();
    p.lineWidth=packed?1.8:2.45;p.strokeStyle=team?'#ff7358':'#54eaff';p.stroke();
    tex=freeze(out);trimCache.set(key,tex);
  }
  return tex;
}
function fordWake(g,e,width,depth,time,stop){
  const t=stop?0:time,pace=stop?0:e.motionState?.pace||0;
  const swell=stop?0:e.motionState?.stride||0;
  const radius=Math.min(width*.55,e.r*1.45),w=radius*(1.16+.18*Math.cos(swell));
  const ripple=g.createRadialGradient(0,0,0,0,0,w*1.38);
  ripple.addColorStop(0,'#093a54d9');ripple.addColorStop(.52,'#1684a6d2');
  ripple.addColorStop(.68,'#c2fcffea');ripple.addColorStop(.76,'#60d8e9b5');ripple.addColorStop(1,'#36acca00');
  g.save();g.globalAlpha*=depth;
  g.save();g.scale(1,.34);g.fillStyle=ripple;g.fillRect(-w*1.4,-w*1.4,w*2.8,w*2.8);g.restore();
  // Two independent splashes follow the phases of the feet. Eject spray
  // outwards and return it to the surface, even when the unit is turning.
  for(let i=0;i<16;i++){
    const side=i%2?1:-1,u=(t*2.21+i*.384+e.id*.68)%1;
    const footForce=.5+.5*side*Math.sin(swell);
    const dx=side*w*(.56+u*.95+.08*Math.sin(i*1.85));
    const dy=w*(.15*Math.cos(i*2.1)-u*(1-u)*pace*(.7+2.3*footForce))+.6;
    g.fillStyle=i%3?'#ddfffa':'#78e6ff';
    g.beginPath();g.ellipse(dx,dy,1.52-u,Math.max(.34,(1.7-u)*pace*footForce),side*.54,0,Math.PI*2);g.fill();
  }
  g.restore();
}
const company=createBoardCompany(tracks);
function paint(g,e,cue,flip,width,height,time,reduced,layer,packed,fall){
  if(!company.has(e.key)||!company.slot(e.id))return false;
  if(layer!=='body')return true;
  const extent=Math.max(width,height)*(e.isStruct?1.08:1.04);
  const ford=fordDepth(e);
  if(!e.isStruct&&ford<.1&&!fall){
    const trim=trimFor(e.team,Math.min(e.r*1.04,extent*.33),packed);
    g.save();g.globalAlpha*=packed?.88:.96;
    g.drawImage(trim,-trim.width*.125,-1,trim.width*.25,trim.height*.25);
    g.restore();
  }
  g.save();
  if(ford){
    g.beginPath();g.rect(-extent,-extent*2,extent*2,extent*(2.14-.17*ford));g.clip();
    g.translate(0,extent*ford*.218);
  }
  const impact=e.contactPose,dt=time-(impact?.at??-1);
  if(!reduced&&!e.isStruct&&impact&&dt>=0&&dt<impact.duration){
    const force=3*Math.min(1.1,impact.weight)*smooth(dt/.045)*(1-smooth((dt-.045)/(impact.duration-.045)));
    g.translate(force*impact.x,force*(impact.y-.43));
  }
  if(e.flash>.025&&!reduced)g.globalAlpha*=.86;
  company.draw(g,e,extent);
  g.restore();
  if(ford)fordWake(g,e,extent,ford,time,reduced||e.asleep||time<e.stunUntil);
  return true;
}
function spell(g,f,reduce){
  if(!company.slot(f))return;
  const p=clamp(f.t/f.max),key=f.style.key;
  // Recurring zone artwork takes over after the short summoning phase.
  const zone=key==='whirlwind'||key==='hellfire'||key==='poison';
  const entrance=smooth((p+.03)/.18),fade=1-smooth(zone?(p-.11)/.29:(p-.55)/.45);
  const extent={seal:39,portal:59,ward:51,healarrow:53,thunder:49,judgement:84,impcall:53,
    gust:53,whirlwind:84,flamepillar:68,hellfire:56,poison:58,bonerite:56};
  const size=extent[key]||Math.min(76,Math.max(44,f.r*1.06));
  const altitude=key==='seal'?25+22*smooth(p/.54):key==='portal'?32:key==='judgement'?-size*.16:
    key==='healarrow'?28:key==='ward'?30:key==='thunder'?-4:key==='whirlwind'?size*.16:5;
  // The previous effect can be ending on this frame. Its alpha is not
  // the alpha of a newly cast spell.
  g.save();g.globalAlpha=(reduce?.56:.94)*fade*entrance;
  g.translate(f.x+(key==='judgement'?size*.255:0),f.y-altitude);
  if(key==='thunder'){
    // The victim already stands below the descending bolt.
    g.beginPath();
    g.moveTo(-size,-size*1.41);g.lineTo(size,-size*1.41);
    g.lineTo(size,-size*.51);
    for(let i=0;i<=16;i++)g.lineTo(size*(1-i/8),-size*(.51+.065*Math.cos(i*2.25)));
    g.closePath();g.clip();
  }
  if(key==='gust')g.rotate(.46*(f.angle??0)*smooth(p/.36));
  company.draw(g,{id:f},size);g.restore();
  return true;
}
function ghost(g,key,x,y,size){
  if(!company.has(key)||!company.slot(-1))return false;
  g.save();g.translate(x,y);company.draw(g,{id:-1},size);g.restore();
  return true;
}
return Object.freeze({warm:company.warm,paint,spell,ghost,begin:company.begin,
  get hardware(){return company.hardware},ready:company.ready,
  has:key=>company.has(key)||Object.hasOwn(sculptMeasures,key),
  keys:Object.keys(sculptMeasures)});
})();
