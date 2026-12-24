// Paint the terrain once at the HUD resolution. Only the open water is resampled in motion.
(() => {
  'use strict';
  const uniforms=[new WeakMap(),new WeakMap()];
  const materials={
    royal:  {metal:[.71,.92,1.25],dye:[.18,.57,1.7],trim:[1.38,1.09,.50]},
    guard:  {metal:[.58,.78,1.09],dye:[1.6,.28,.22],trim:[1.31,1.06,.52]},
    forest: {metal:[.81,1.02,1.05],dye:[.22,1.24,.77],trim:[1.32,1.01,.58]},
    imp:    {metal:[.83,.93,1.12],dye:[.83,1.3,.32],trim:[1.43,.81,.43]},
    bone:   {metal:[1.22,1.15,.96],dye:[.61,.46,1.32],trim:[1.20,1.03,.76]},
    ember:  {metal:[.78,.63,1.04],dye:[1.74,.40,.12],trim:[1.49,.97,.38]},
    ice:    {metal:[.74,1.04,1.27],dye:[.13,1.12,1.55],trim:[1.19,1.12,.77]},
    night:  {metal:[.87,.71,1.16],dye:[1.21,.45,1.53],trim:[1.26,.96,.52]},
    ivory:  {metal:[1.02,1.12,1.21],dye:[.3,.87,1.56],trim:[1.3,1.06,.55]},
    earth:  {metal:[.86,.84,1.03],dye:[1.33,.64,.13],trim:[1.52,1.04,.34]},
    jade:   {metal:[.63,1.04,.99],dye:[.37,1.2,.85],trim:[1.25,1.10,.51]}
  };
  const house={};
  for(const [family,keys] of Object.entries({
    royal:'knight shieldrider rider rideronfoot dragonrider blackunit commander wartower skyvalk',
    guard:'ironwall brute redmech crimsonblade crimsonqueen heavymech gunner wargoddess',
    forest:'archer centaur ranger healarrow harpy harpies fairies scoutunit',
    imp:'goblin spearimp speartower',
    bone:'skel1 skel3 skeletons skeltower necro deathmage underking',
    ember:'dragonking firedrake phoenix redtower demon demonform beamdrake',
    ice:'mermaid mermtower kraken selkie siren trident snowhealer spirit songmaid',
    night:'shadow demonblade nightwitch nightqueen hextower doomtower summoner soulchooser sorcerer ninjamaster',
    ivory:'arkprincess bride beauty valkyrie flagmaiden paladin priestess spiritgirl blesstower whitemech whiteunit lovegoddess',
    earth:'earthgiant golem cannon wolves wolftower tigers oneeye bomb pigpal',
    jade:'dragon mandrake mandratower harvestblade'
  }))for(const key of keys.split(' '))house[key]=family;

  // Shade before rig assembly, so the cloth, trim and armour follow their own bones.
  // One shared texture per actor. Keep every alpha edge and joint coordinate intact.
  // At board scale a readable fold is wider than the tiny highlights in the
  // portraits. Use a separate dye for each garment, leaving faces and steel alone.
  function wardrobe(key,x,y,r,g,b){
    const rust=r>g*1.24&&r>b*1.22;
    const leaf=g>b*1.21&&g>=r*.78;
    switch(key){
      case 'shadow':
        if(rust)return [.44,.84,1.94];
        break;
      case 'ninjamaster':
        if(rust)return [1.96,.24,.27];
        if(y<.27&&x>.61||y>.59&&x<.29)return [1.26,1.38,1.60];
        break;
      case 'rideronfoot':
        if(b>r*1.14)return [.41,1.25,1.05];
        break;
      case 'skyvalk':
        if(x>.66&&y<.38)return [.38,.73,1.10];
        if(y>.42&&x<.51&&b>r)return [1.84,.29,.27];
        break;
      case 'spiritgirl':
        if(b>r*1.04&&y<.60&&x<.62)return [.33,.55,1.07];
        if(y>.55&&x>.32)return [1.14,1.22,1.30];
        break;
      case 'soulchooser':
        if(y<.35&&x>.66)return [1.13,.65,1.35];
        break;
      case 'goblin':
        if(x>.20&&x<.72&&y<.44&&y<.215+.29*(.72-x)&&leaf)return [1.53,.41,.77];
        if(leaf)return [.88,1.32,.34];
        break;
      case 'spearimp':
        if(y<.4&&rust)return [1.22,.79,.36];
        if(leaf)return [1.03,1.25,.52];
        break;
      case 'archer':
        if(x>.59&&y<.68&&r>g*.94&&r>b*1.18)return [1.24,1.36,1.51];
        if(leaf)return [.39,.80,.91];
        break;
      case 'ranger':
        if(x>.49&&y<.6&&leaf)return [1.68,1.17,.34];
        if(leaf)return [.75,1.44,.36];
        break;
      case 'ironwall':
        if(!rust&&r<g*1.22&&y<.8)return [.60,.77,1.02];
        break;
      case 'dragon':
        if(leaf&&r>g*.96)return [1.50,1.17,.49];
        if(leaf)return [.21,1.13,1.30];
        break;
      case 'knight':
        if(x>.56&&y<.38&&Math.abs(r-b)<30)return [1.18,1.34,1.54];
        break;
      case 'brute':
        if(y>.42&&y<.79&&r>g*1.16)return [1.05,.56,.34];
        break;
      case 'skeletons':
      case 'skel3':
      case 'skel1':
        if(y<.43&&r<=g*1.16&&g<b*1.14)return [.54,.41,1.06];
        break;
      case 'paladin':
      case 'whiteunit':
        if(Math.abs(r-b)<26)return [.83,.92,1.11];
        break;
    }
    return null;
  }
  function actor(key,source,team=0){
    const cache=uniforms[team];
    if(!source?.naturalWidth)return source;
    const cached=cache.get(source);
    if(cached)return cached;
    const w=source.naturalWidth,h=source.naturalHeight;
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    Object.defineProperties(canvas,{naturalWidth:{value:w},naturalHeight:{value:h}});
    const g=canvas.getContext('2d');
    g.drawImage(source,0,0);
    let pixels;
    try{pixels=g.getImageData(0,0,w,h);}
    catch{cache.set(source,source);return source;}
    const family=house[key]||'royal',mat=materials[family],data=pixels.data;
    const stride=w*4;
    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        const i=y*stride+x*4;
        if(data[i+3]<12)continue;
        const r=data[i],v=data[i+1],b=data[i+2];
        const lum=(3*r+6*v+b)/10;
        const green=v>b*1.19&&v>=r*.84;
        const gold=r>b*1.28&&v>b*1.09&&r>=v;
        const red=r>v*1.4&&r>b*1.23;
        const blue=b>r*1.14;
        const fabric=green&&['imp','forest','jade'].includes(family)||
          red&&['ember','guard','earth'].includes(family)||
          blue&&['royal','night','bone','ice','ivory'].includes(family);
        const dye=wardrobe(key,x/w,y/h,r,v,b);
        const pennant=(family==='imp'||key==='skeletons'||key==='speargoblin'||key==='goblin')?
          (y<h*.34&&(red||blue||gold||dye)&&!(x>w*.39&&x<w*.74&&y>h*.22)&&x>w*.12&&x<w*.82):
          ((blue||red||dye)&&y>h*.31&&y<h*.59&&x<w*.66&&!['ember','forest','ice'].includes(family));
        const pigment=pennant?(team?[1.97,.49,.40]:[.34,1.23,1.96]):dye||(fabric?mat.dye:gold?mat.trim:mat.metal);
        const weight=pennant?.67:dye?.77:fabric?.50:gold?.34:lum<90?.39:.22;
        // A broad key on the upper planes, a narrow warm edge and cool shadow.
        const top=y<3||data[i-3*stride+3]<100,left=x<3||data[i-9]<100;
        const bottom=y>=h-3||data[i+3*stride+3]<100;
        const rim=top?54:left?25:0,shade=bottom?.69:1;
        const steel=key==='ironwall'||key==='paladin'||key==='whiteunit';
        const base=(1.13+.16*(1-y/h))*(steel?.87:1)*shade;
        const curve=lum<45?-.12*lum:lum<156?(lum-45)*.09:9-(lum-156)*.16;
        for(let c=0;c<3;c++){
          const diff=(data[i+c]-lum)*1.16;
          const tinted=(lum+(dye&&key==='archer'&&x>w*.59?34:0))*pigment[c];
          const reflected=rim*(team?(c===0?1.65:c===1?.62:.43):(c===0?.51:c===1?1.15:1.67));
          const tone=((lum+diff)*(1-weight)+tinted*weight)*base+curve+reflected;
          data[i+c]=tone>205?205+50*(1-Math.exp(-(tone-205)/65)):tone;
        }
      }
    }
    RoyalArena.finish(data,w,h,key,team);
    g.putImageData(pixels,0,0);
    cache.set(source,canvas);
    return canvas;
  }

  function landscape(g,field,bridge,w,h,mid,river,bridges){
    const sw=field.naturalWidth,sh=field.naturalHeight;
    const north=Math.round(sh*.473),south=Math.round(sh*.527);
    g.save();
    g.filter='saturate(.78) brightness(.83)';
    g.drawImage(field,0,0,sw,north,0,0,w,mid-river);
    g.drawImage(field,0,north,sw,south-north,0,mid-river,w,river*2);
    g.drawImage(field,0,south,sw,sh-south,0,mid+river,w,h-mid-river);
    g.filter='none';
    const shade=g.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#230e21a8');shade.addColorStop(.25,'#2d1f293e');
    shade.addColorStop(.50,'#11243722');shade.addColorStop(.78,'#0a21433e');shade.addColorStop(1,'#03102da8');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    const vignette=g.createLinearGradient(0,0,w,0);
    vignette.addColorStop(0,'#07102788');vignette.addColorStop(.21,'#17203800');
    vignette.addColorStop(.79,'#17203800');vignette.addColorStop(1,'#07102788');
    g.fillStyle=vignette;g.fillRect(0,0,w,h);
    g.filter='brightness(.68) saturate(.51)';
    g.shadowColor='#051321dd';g.shadowBlur=7;g.shadowOffsetY=4;
    for(const [a,b] of bridges){
      const span=b-a;
      g.drawImage(bridge,(a+b)*.5-span*.70,mid-river-13,span*1.40,river*2+26);
    }
    g.restore();
  }
  function current(ctx,layer,w,mid,river,bridges,dpr,time){
    // The abutments and the walkable strip stay stationary.
    const runs=[[0,bridges[0][0]-6],[bridges[0][1]+6,bridges[1][0]-6],[bridges[1][1]+6,w]];
    for(let dy=-river+4;dy<river-4;dy+=2){
      const shift=(Math.sin(dy*.91+time*2.5)*1.65+Math.sin(dy*.48-time*3.8))*(1-Math.abs(dy)/river);
      for(const [l,r] of runs){
        const x=Math.max(0,Math.min(l+shift,w-(r-l)));
        ctx.drawImage(layer,x*dpr,(mid+dy)*dpr,(r-l)*dpr,dpr*2,l,mid+dy,r-l,2);
      }
    }
  }
  window.CourtBattle=Object.freeze({actor,landscape,current});
})();
