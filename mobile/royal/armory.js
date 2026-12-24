// Costume register. Coordinates on a 152-square fitting board with the
// actor centred at its original aspect. The combat sockets remain in source space.
(() => {
  'use strict';
  const atlas=new Image();
  atlas.src='royal/armory.webp';
  // tile, origin, dimensions, joint, optional trim angle (radians)
  const fit={
    knight:[0,32,12,58,52,'helm',.04],
    archer:[1,31,9,60,56,'hood',.05],
    golem:[2,2,-4,70,64,'plate',-.13],
    mermaid:[3,8,66,60,60,'fin',-.34],
    dragon:[4,-4,16,89,73,'wing'],
    phoenix:[5,-6,-7,97,83,'wing'],
    rider:[6,22,3,54,42,'helm',.04],
    kraken:[7,1,-3,87,61,'crest',.19],
    skel1:[8,32,-1,48,35,'cap',-.06],
    demonform:[9,9,26,61,60,'plate',-.06],
    spearimp:[10,-2,4,79,50,'cap',-.08],
    ranger:[11,-9,41,77,76,'mantle',-.08],
    brute:[12,7,20,64,67,'plate',.03],
    nightwitch:[13,-5,6,88,83,'wing'],
    wargoddess:[14,4,3,78,51,'cap',-.06],
    centaur:[15,19,66,75,54,'saddle',-.04],
    siren:[16,-4,-3,82,60,'fin',.07],
    ironwall:[17,4,25,65,63,'plate',.17],
    twinblade:[18,-10,21,92,61,'scarf',.12],
    selkie:[19,35,30,75,60,'fin',-.12],
    crimsonqueen:[20,2,9,79,69,'collar'],
    deathmage:[21,1,25,63,65,'plate'],
    interceptor:[22,34,6,59,43,'helm',-.10],
    sleeper:[23,-5,18,98,94,'mantle',.03],
    paladin:[24,-3,12,60,50,'plate',.15],
    pigpal:[25,33,2,87,57,'visor',-.17],
    sorcerer:[26,-8,49,44,54,'pack',.19],
    moonhunter:[27,-8,19,83,70,'scarf',-.13],
    priestess:[28,-6,3,71,79,'plume',-.04],
    oneeye:[29,2,37,65,76,'mantle',.12],
    gunner:[30,-3,29,61,72,'pack',.24],
    summoner:[31,-4,3,56,68,'plume',-.16],
    miasma:[32,-12,-2,87,99,'plume',-.11],
    flagmaiden:[33,90,5,67,58,'banner',.04],
    underking:[34,48,-9,47,35,'cap',-.01],
    nightqueen:[35,3,-9,106,60,'cap',-.22],
    tigers:[36,6,36,51,47,'plate',.19],
    dragonrider:[37,-8,2,89,95,'wing'],
    snowhealer:[38,25,-7,56,53,'hood',.22],
    crimsonblade:[39,-13,45,72,70,'mantle',.04],
    heavymech:[40,17,0,79,81,'pack'],
    demonblade:[41,-8,-8,80,95,'plume',-.17]
  };
  function dress(ctx,e,image,rig,motion={},joint='coat',part=null,turn=0){
    const item=fit[e.key];
    if(!item||!atlas.naturalWidth)return;
    const [i,left,top,w,h,type,bias=0]=item;
    const special=type==='wing'||type==='banner'||type==='visor';
    if(joint!=='rest'&&(special?joint!==type:joint!=='coat'))return;
    const W=image.naturalWidth,H=image.naturalHeight,scale=Math.max(W,H)/152;
    const {walk,pace=0,beat=0,stride=0,stance=0,armAngle=0}=motion;
    const fabric=type==='mantle'||type==='scarf';
    const anchorX=special||fabric||type==='fin'||type==='plume'?.88:.63;
    const anchorY=type==='scarf'?.4:fabric?.22:.76;
    const px=left+w*anchorX,py=top+h*anchorY;
    let rot=bias;
    ctx.save();
    if(part){
      ctx.translate(part.start.x,part.start.y);ctx.rotate(turn);ctx.translate(-part.start.x,-part.start.y);
    }
    if(walk&&rig?.walk.head&&['helm','cap','hood'].includes(type)){
      const hinge=rig.walk.head.start;
      ctx.translate(hinge.x,hinge.y);ctx.rotate(walk.head);ctx.translate(-hinge.x,-hinge.y);
    }
    if(fabric)rot+=(walk?.cloth??Math.sin(stride-.7)*pace*.13)*.84-.08*stance;
    if(type==='plate')rot+=Math.max(-.16,Math.min(.16,armAngle*.13));
    if(type==='fin'||type==='crest')rot+=Math.sin(beat-.62)*.145-.06*stance;
    if(type==='plume'){
      const delay=e.key==='summoner'?(e.id%3)*1.49:0;
      rot+=Math.sin(beat*.91+delay)*.11+.085*stance;
      if(e.key==='summoner')rot-=.21*stance;
    }
    if(e.key==='rider')ctx.filter='brightness(1.55) saturate(1.29)';
    ctx.translate(W/2,H/2);ctx.scale(scale,scale);ctx.translate(-76,-76);
    ctx.translate(px,py);ctx.rotate(rot);ctx.translate(-px,-py);
    ctx.translate(left,top);ctx.scale(w,h);
    if(type==='banner'){ctx.translate(1,0);ctx.scale(-1,1);}
    if(e.key==='tigers'){
      // Retain the chased metal and striped mane, omit the tiger muzzle.
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(.49,0);ctx.lineTo(.55,.54);
      ctx.lineTo(1,.68);ctx.lineTo(1,1);ctx.lineTo(0,1);ctx.closePath();ctx.clip();
    }
    if(type==='hood'){
      // Leave the face and the bowstring hand in the aperture.
      ctx.beginPath();ctx.rect(0,0,1,1);
      ctx.moveTo(1.1,.684);
      ctx.ellipse(.826,.684,.206,.229,-.53,0,Math.PI*2);
      ctx.clip('evenodd');
    }
    // Flexible trailing edges lag behind the clasp, including when braking.
    const flow=fabric||type==='banner'||type==='fin';
    const slices=flow?7:1;
    for(let n=0;n<slices;n++){
      const u=n/slices,edge=1-u;
      const lag=flow?edge*edge*((.046+.021*pace)*Math.sin(beat*1.27+stride*.32+3.2*u)+stance*.052):0;
      ctx.drawImage(atlas,i%7*104+u*104,Math.floor(i/7)*104,104/slices,104,
        u,lag,1/slices+(n+1<slices?.009:0),1);
    }
    ctx.restore();
  }
  window.RoyalKit=Object.freeze({dress,atlas});
})();
