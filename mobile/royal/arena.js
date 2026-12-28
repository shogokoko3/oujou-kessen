// Arena model kit. All sockets are in an aspect-preserving 152-unit studio space.
// x, y, silhouette width, finish, walk pitch, preload, follow-through,
// weapon bias, recovery length. Distances are visual only.
(() => {
  'use strict';
  const load=path=>{const im=new Image();im.decoding='async';im.src='royal/'+path+'.webp';return im;};
  const sheets=[0,1,2,3,4,5,6].map(n=>load('fit-'+n));
  const blocks={F:load('cast-F'),L:load('cast-L'),H:load('cast-H')};
  // These mechanical parts have fixed pivots in the original arena sheets.
  // Inventory figures can be recast without moving the cannons or turrets.
  const towerParts={
    cannon:["F",4,28,309,302],
    watch:["L",18,0,576,590],
    skeltower:["F",627,2,937,308],
    mandratower:["F",945,0,1254,308],
    speartower:["F",0,312,309,612],
    wolftower:["F",313,318,625,612],
    mermtower:["F",626,312,938,617],
    hextower:["F",946,313,1254,617],
    magtower:["F",16,626,307,930],
    wartower:["L",632,0,1215,590],
    doomtower:["F",626,621,939,931],
    blesstower:["F",944,621,1254,930],
    redtower:["F",15,937,293,1254],
  };
  const ready=()=>Promise.all([...sheets,...Object.values(blocks)].map(im=>im.decode())).then(()=>true);
  const rad=Math.PI/180, clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const tiles={"knight":0,"archer":1,"goblin":2,"golem":3,"mermaid":4,"skeletons":5,"valkyrie":6,"rider":7,"spearimp":8,"wolves":9,"skel3":10,"harpy":11,"harpies":12,"ranger":13,"mandrake":14,"fairies":15,"brute":16,"trident":17,"nightwitch":18,"wargoddess":19,"centaur":20,"necro":21,"siren":22,"shadow":23,"ninjamaster":24,"ironwall":25,"twinblade":26,"shieldrider":27,"crimsonqueen":28,"deathmage":29,"interceptor":30,"sleeper":31,"spiritgirl":32,"paladin":33,"pigpal":34,"sorcerer":35,"moonhunter":36,"dragonking":37,"lovegoddess":38,"priestess":39,"skyvalk":40,"oneeye":41,"chained":42,"gunner":43,"summoner":44,"miasma":45,"flagmaiden":46,"bride":47,"underking":48,"earthgiant":49,"beauty":50,"nightqueen":51,"tigers":52,"whiteunit":53,"scoutunit":54,"blackunit":55,"dragonrider":56,"songmaid":57,"snowhealer":58,"soulchooser":59,"harvestblade":60,"crimsonblade":61,"commander":62,"chargemage":63,"bomb":64,"dragon":65,"phoenix":66,"kraken":67,"selkie":68,"firedrake":69,"beamdrake":70,"heavymech":71,"whitemech":72,"redmech":73,"demonblade":74,"arkprincess":75,"raven":76,"club":77,"saber":78,"greatsword":79,iceFault:80,stallion:81,flag:82,fist:83,rise:84,dive:85,orb:86,relic:87,upper:88,lower:89,shield:90,fork:91,talon:92,knife:93,blossom:94,bolt:95,lyre:96,song:97,libra:98,doll:99,cannonBarrel:100,rifle:101,lens:102,plume:103,star:104,chain:105,cure:106,roses:107,whiteTiger:108,redBlade:109,longBlade:110,crossed:111};
  const profiles={
    knight:[73,51,42,"blue",3,-9,8,6,0.4],
    archer:[69,51,43,"olive",-2,-8,-5,-6,0.5],
    goblin:[87,46,60,"red",11,-6,13,7,0.28],
    bomb:[74,56,126,"frost",6,-5,12,-1,0.46],
    golem:[80,46,55,"coal",8,-12,13,9,0.59],
    mermaid:[81,36,42,"aqua",7,-15,10,-5,0.51],
    dragon:[126,53,39,"leaf",0,-11,11,-2,0.36],
    skeletons:[85,72,33,"bone",12,-5,15,4,0.34],
    valkyrie:[105,39,56,"red",4,-12,12,9,0.39],
    phoenix:[103,43,31,"fire",1,-7,6,2,0.42],
    rider:[64,46,36,"red",8,-8,9,2,0.39],
    kraken:[113,28,55,"sea",-1,-17,15,-4,0.48],
    spearimp:[57,58,58,"earth",6,-14,11,5,0.36],
    wolves:[97,40,53,"grey",10,-8,13,7,0.34],
    skel3:[70,28,54,"bone",8,-7,12,6,0.29],
    harpy:[89,32,50,"fire",7,-10,10,8,0.32],
    harpies:[81,44,46,"ivory",2,-7,7,5,0.37],
    ranger:[72,58,42,"olive",6,-14,1,-8,0.44],
    mandrake:[93,82,59,"bark",4,-10,14,-6,0.39],
    fairies:[105,46,34,"honey",13,-12,14,4,0.31],
    brute:[83,39,61,"umber",9,-15,16,13,0.57],
    trident:[76,41,48,"brass",4,-14,12,4,0.47],
    nightwitch:[81,36,49,"violet",-4,-11,8,-4,0.51],
    wargoddess:[79,46,43,"sun",1,-10,9,-3,0.46],
    centaur:[87,31,44,"earth",7,-16,13,6,0.46],
    necro:[86,29,49,"wine",-1,-6,8,-7,0.56],
    siren:[88,34,52,"sea",-3,-16,-5,-7,0.53],
    shadow:[78,38,48,"ink",13,-11,13,5,0.25],
    ninjamaster:[81,30,50,"ruby",8,-13,9,10,0.3],
    ironwall:[71,44,59,"black",5,-16,16,15,0.68],
    twinblade:[70,38,48,"ruby",10,-15,14,6,0.34],
    selkie:[90,33,49,"aqua",4,-11,12,-5,0.41],
    shieldrider:[75,31,40,"red",4,-10,7,6,0.45],
    firedrake:[122,43,57,"ember",7,-10,15,2,0.48],
    crimsonqueen:[86,34,45,"red",-3,-8,5,-7,0.48],
    deathmage:[78,44,49,"dusk",-4,-14,4,-8,0.65],
    interceptor:[75,42,46,"brass",10,-13,15,6,0.38],
    sleeper:[81,21,43,"black",4,-11,14,8,0.51],
    spiritgirl:[90,36,50,"mint",-7,-12,-4,-7,0.62],
    paladin:[77,28,46,"ivory",2,-12,8,6,0.52],
    pigpal:[101,53,85,"red",5,-9,8,2,0.29],
    sorcerer:[51,52,59,"lava",7,-12,16,-3,0.56],
    moonhunter:[64,46,43,"moon",-4,-16,-6,-9,0.48],
    beamdrake:[106,35,50,"pearl",3,9,-8,-4,0.5],
    dragonking:[112,34,63,"ember",-4,-16,13,-6,0.59],
    lovegoddess:[89,30,43,"rose",-2,-11,-3,-8,0.63],
    priestess:[73,35,47,"mint",-3,-8,5,-7,0.55],
    skyvalk:[88,51,48,"ivory",10,-15,14,8,0.42],
    oneeye:[67,44,52,"red",4,-15,13,13,0.59],
    chained:[83,30,51,"pearl",7,-15,13,7,0.46],
    gunner:[69,38,49,"red",7,10,-14,-5,0.53],
    summoner:[70,47,49,"violet",-4,-8,8,-5,0.57],
    miasma:[65,43,53,"moss",8,-14,12,-2,0.64],
    flagmaiden:[59,62,34,"blue",7,-9,9,3,0.46],
    bride:[78,32,54,"pearl",9,-10,16,4,0.5],
    underking:[68,39,56,"dusk",-6,-11,7,-4,0.64],
    earthgiant:[74,44,54,"gold",7,-13,14,15,0.59],
    beauty:[79,39,50,"rose",2,-12,7,-5,0.6],
    nightqueen:[69,39,62,"dusk",6,-13,9,-6,0.55],
    tigers:[72,43,49,"rust",9,-11,14,7,0.39],
    whiteunit:[71,33,45,"pearl",8,-8,6,5,0.36],
    scoutunit:[99,66,78,"brass",3,4,-11,0,0.27],
    blackunit:[92,38,51,"black",11,-9,15,7,0.4],
    dragonrider:[78,39,38,"navy",4,-9,9,-3,0.44],
    songmaid:[91,43,48,"sea",-2,-15,-3,-5,0.61],
    snowhealer:[78,46,51,"red",-1,-7,7,-4,0.49],
    soulchooser:[78,57,41,"lilac",-4,-8,2,-8,0.63],
    harvestblade:[78,56,51,"sun",5,-14,17,10,0.56],
    crimsonblade:[69,47,45,"coal",9,-8,14,8,0.43],
    commander:[101,58,38,"red",-3,-7,11,-4,0.52],
    heavymech:[83,75,124,"black",1,5,-13,-1,0.63],
    whitemech:[71,34,39,"pearl",9,-5,7,2,0.38],
    redmech:[111,28,67,"rust",7,-12,14,11,0.51],
    demonblade:[76,43,52,"ruby",10,-15,13,8,0.47],
    arkprincess:[73,38,48,"blue",-2,-10,6,-5,0.59],
    chargemage:[65,36,56,"navy",-6,-16,12,-11,0.58]
  };
  const alias={skel1:'skel3',rideronfoot:'dragonrider'};
  const dyes={
    blue:[.33,.53,1.43],olive:[.77,.88,.34],red:[1.49,.24,.22],frost:[.51,1.18,1.59],
    coal:[.56,.42,.38],aqua:[.42,1.45,1.64],leaf:[.89,1.44,.27],bone:[1.15,.71,.46],
    fire:[1.69,.53,.14],sea:[.28,1.17,1.36],earth:[.91,.51,.27],grey:[.87,.76,.71],
    ivory:[1.4,1.31,1.22],bark:[.72,.67,.19],honey:[1.39,1.15,.34],umber:[1.1,.49,.27],
    brass:[1.37,.89,.37],violet:[.68,.39,.92],sun:[1.61,1.07,.34],wine:[.85,.34,.7],
    ink:[.46,.39,.44],ruby:[1.02,.19,.21],black:[.50,.42,.43],ember:[1.41,.31,.17],
    dusk:[.66,.33,.93],mint:[.58,1.27,1.05],lava:[1.49,.29,.11],moon:[1.23,1.15,1.27],
    pearl:[1.22,1.27,1.32],rose:[1.65,.63,.84],moss:[1,1.2,.35],gold:[1.4,1.02,.53],
    rust:[1.51,.57,.15],navy:[.45,.43,.92],lilac:[1.15,.87,1.49]
  };
  function finish(data,w,h,key,team){
    const p=profiles[alias[key]||key];
    if(!p)return;
    const fabric=dyes[p[3]],dark=['heavymech','redmech','demonblade','crimsonblade','ironwall','blackunit','golem','nightwitch'].includes(key);
    const metal=['valkyrie','trident','harvestblade','whiteunit','wargoddess','interceptor','brute','arkprincess','moonhunter'].includes(key);
    const plume=key==='flagmaiden'||key==='whitemech'||key==='dragonrider';
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(y*w+x)*4;
      if(data[i+3]===0)continue;
      const r=data[i],g=data[i+1],b=data[i+2],l=.28*r+.58*g+.14*b;
      const cold=b>r*1.14||g>r*1.18,scarlet=r>1.43*g&&b<g*1.3;
      const edge=x<2||y<2||x>w-3||data[i-5]<54||data[i+11]<54||data[i-w*4+3]<54;
      const cloth=cold||b>g*1.2||key==='lovegoddess'||key==='nightwitch'||key==='golem'||key==='beauty'||key==='mandrake'||key==='kraken'||key==='wolves'||key==='dragon';
      const accent=key==='snowhealer'&&x>w*.26&&x<w*.6&&y>h*.41;
      let tint=cloth||accent?fabric:null;
      let mix=accent?.70:cold?.74:cloth?.45:0;
      if(key==='goblin'||key==='spearimp')mix=g>r&&g>b?0:.5;
      if(key==='golem'&&r>1.26*b&&g>1.27*b&&l>105){tint=dyes.fire;mix=.81}
      if((key==='ironwall'||key==='crimsonblade')&&scarlet)mix=0;
      if(plume&&y<h*.42&&l>180)mix=.13;
      if(metal&&l>146&&r>g*1.07)mix*=.16;
      const strength=(dark&&!scarlet?.77:1)*(1.13-y/h*.19);
      // Small board figures need less gloss to keep team colours legible.
      // Tint only the lit facets during the existing one-time team bake.
      const sheen=clamp((l-81)/132);
      const coat=sheen*sheen*(metal?.29:dark?.26:cloth?.145:.205)*(1.14-.36*y/h);
      for(let j=0;j<3;j++){
        let v=(data[i+j]*(1-mix)+(tint?tint[j]*l*mix:0))*strength;
        if(key==='rider'&&y>h*.41&&!scarlet)v*=.39;
        if(key==='demonblade'&&x<w*.42&&y<h*.63&&!scarlet)v*=.48;
        if(edge)v+=team?[32,8,5][j]:[5,22,30][j];
        const paint=v>210?210+44*(1-Math.exp(-(v-210)/50)):v;
        data[i+j]=paint+(255-paint)*coat*(j===2?.92:1);
      }
    }
  }

  function part(ctx,key,x,y,w,h=w,angle=0){
    const n=tiles[key],im=sheets[n>>4];
    if(!im?.naturalWidth||n===undefined)return;
    ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);
    ctx.drawImage(im,(n%4)*192+2,((n>>2)%4)*192+2,188,188,-w/2,-h/2,w,h);
    ctx.restore();
  }
  function stage(g,im){
    const s=Math.max(im.naturalWidth,im.naturalHeight)/152;
    g.translate(im.naturalWidth*.5,im.naturalHeight*.5);
    g.scale(s,s);g.translate(-76,-76);
  }
  function pivot(g,p,a){
    g.translate(p.x,p.y);g.rotate(a);g.translate(-p.x,-p.y);
  }
  // The grounded pose and the weapon socket use this same transfer of weight.
  function direct(e,rig,pose,cue){
    const key=alias[e.key]||e.key,p=profiles[key];
    if(!p||e.asleep)return pose;
    const [,,,finish,lean,draw,follow,wrist,span]=p;
    const t=pose.attackAge,m=pose.pace,s=pose.stride;
    const part=e.formationIndex??0;
    const brace=cue?smooth(cue.progress/.68)*(1-smooth((cue.progress-.68)/.32)):0;
    const send=cue?smooth((cue.progress-.64)/.36):t<0?0:1-smooth((t-span*.10)/(span*.74));
    const settle=!cue&&t>0?Math.sin(Math.PI*clamp((t-span*.28)/(.72*span)))**2:0;
    const twist=(draw*brace+follow*send-follow*.29*settle)*rad;
    const stream=rig.role==='swim'||rig.role==='flight'||rig.role==='hover';
    const heavy=rig.role==='heavy'||key==='heavymech';
    const pressure=heavy?.74:rig.role==='mount'?.66:1;
    const gait=(lean*rad*.58+Math.sin(s-.47)*.019)*m;
    const wave=Math.sin(pose.beat-.55+part*.76);
    pose.tilt+=pressure*(twist*.64+gait)+(stream?.042*wave*(1-pose.stance):0);
    const drive=(follow*send*.0031+draw*brace*.0020-settle*.009);
    pose.bodyX+=rig.bounds.width*drive*pressure;
    pose.bodyY+=rig.bounds.height*((brace*(heavy?.044:.024)+settle*.019)*(stream?-1:1)
      + (stream?.022*Math.cos(pose.beat*1.2+part):.006*Math.sin(s*2-.53)*m));
    const walk=pose.walk;
    if(walk){
      const swing=Math.sin(s-.95)*walk.amount;
      walk.chest+=swing*(.021+Math.abs(lean)*.0014);
      walk.head-=gait*.52;
      walk.cloth+=Math.sin(s-1.2)*walk.amount*.083;
      walk.free-=swing*pressure*.082;
      walk.hip-=swing*.016;
    }
    if(!rig.archery&&!rig.mouth&&!rig.punch&&!rig.spear){
      pose.armAngle+=rad*wrist*(-1.26*brace+.38*settle)+m*.022*Math.sin(s-.2);
    }
    const side=Math.sin(s+part*2.217),lift=Math.sin(pose.beat+part*1.31);
    if(key==='skeletons'){
      pose.tilt*=.16;pose.armAngle+=.20*side*m+(.12-.13*(part%3))*send;
      if(walk){walk.chest*=.54;walk.head*=.42}
    }
    if(key==='mermaid')pose.armAngle+=.47*lift*(1-brace-send)+.48*brace-.17*send;
    if(key==='kraken')pose.armAngle+=.19*lift-.3*brace;
    if(key==='wolves'||key==='tigers'){
      pose.bodyY+=rig.bounds.height*.043*side*m;pose.tilt+=.08*side*m+.18*send;
      pose.armAngle+=.28*side*m-.35*brace+.45*send;
    }
    if(key==='harpies'||key==='harpy'||key==='fairies'){
      pose.armAngle+=(key==='fairies'?-.78:-.41)*brace+.42*send;
      pose.bodyY+=rig.bounds.height*(.05*lift-.085*brace+.04*send);
    }
    if(key==='mandrake'){pose.tilt-=.27*brace;pose.bodyY-=rig.bounds.height*.16*brace}
    if(key==='siren'||key==='lovegoddess')pose.armAngle+=.43*wave-.55*brace+.13*send;
    if(key==='skyvalk'){pose.tilt-=.12*brace-.13*send;pose.bodyX+=rig.bounds.width*send*.18}
    if(key==='oneeye')pose.armAngle+=.41*send-.45*brace;
    if(key==='mandrake'&&e.target?.alive){
      const intake=smooth(1-(Math.hypot(e.target.x-e.x,e.target.y-e.y)-e.range-e.target.r)/29);
      pose.bodyY+=rig.bounds.height*intake*.15;pose.tilt-=.39*intake;pose.armAngle+=intake*.55;
    }
    if(key==='miasma')pose.bodyY-=.095*Math.max(0,side)*m*rig.bounds.height;
    if(key==='sleeper'&&pose.time-e.wokeAt<.48){
      const crouch=1-smooth((pose.time-e.wokeAt)/.48);
      pose.bodyY+=rig.bounds.height*.23*crouch;pose.tilt+=.23*crouch;pose.armAngle+=.88*crouch;
    }
    if(key==='redmech')pose.armAngle+=.25*brace-.16*send;
    if(key==='flagmaiden'||key==='commander')pose.tilt+=.05*side*m;
    if(key==='chargemage'||key==='gunner')pose.bodyX-=.092*rig.bounds.width*send;
    if(key==='underking'||key==='chained')pose.armAngle+=.61*m+.2*side*m-.3*brace;
    if(key==='oneeye'||key==='ironwall')pose.armAngle-=.48*brace-.32*send;
    if(key==='priestess'||key==='beauty')pose.armAngle+=.50*wave+.32*send;
    if(key==='tigers')pose.armAngle+=(part%2?-.32:.34)*(1-send);
    if(key==='snowhealer')pose.armAngle+=.54*brace-.34*send;
    if(key==='arkprincess'){
      // Support the reliquary at rest; its weight transfers to the elbow
      // after the first step instead of lifting it in a single tick.
      const carry=.63*smooth(m*m)+.25*m;
      pose.armAngle+=carry+.27*brace-.28*send;
    }
    if(key==='sorcerer'){
      const grounding=smooth((pose.time-e.spawnUntil+.17)/.4)*(1-smooth((pose.time-e.spawnUntil-1.2)/.65));
      pose.tilt+=grounding*.39;pose.armAngle+=grounding*1.06;
      pose.bodyY+=rig.bounds.height*.11*grounding;
    }
    if(key==='pigpal'||key==='shieldrider'||key==='centaur'){
      pose.bodyX+=rig.bounds.width*.115*send;pose.bodyY+=rig.bounds.height*.04*send;
    }
    const turnAge=pose.time-(e.motionState?.turnedAt??-2);
    const pivot=e.motionState?.leading?smooth((pose.time-e.motionState.pivotAt)/.16):1-smooth(turnAge/.26);
    if(pivot&&['whitemech','flagmaiden','miasma','selkie','kraken'].includes(key)){
      pose.armAngle+=(-.98-pose.armAngle)*pivot*.73;
      pose.tilt-=pivot*.18;
      if(walk)walk.cloth+=.21*pivot;
    }
    if((key==='centaur'||key==='pigpal')&&(cue||pose.attackAge<.34)){
      const a=cue?.angle??e.attackPose.angle;
      const local=Math.atan2(Math.sin(a),Math.abs(Math.cos(a)));
      const amt=cue?smooth(cue.progress/.82):1-smooth((pose.attackAge-.09)/.25);
      const aim=(key==='centaur'?local+.22:local*.56+.17)-pose.tilt;
      pose.armAngle+=Math.atan2(Math.sin(aim-pose.armAngle),Math.cos(aim-pose.armAngle))*amt;
      pose.bodyY+=rig.bounds.height*amt*.11*Math.sin(local);
    }
    pose.breath={brace,send,settle,wave,twist};
    return pose;
  }
  const neckKeys=new Set(['dragon','firedrake','dragonking','beamdrake','kraken','pigpal','redmech','heavymech','scoutunit']);
  function crown(g,e,image,rig,motion={},cue){
    const k=alias[e.key]||e.key,p=profiles[k];
    if(!p||e.asleep)return;
    let [x,y,w]=p;
    if(rig?.infantry){x=51;y=47;w=37}
    if(e.key==='rideronfoot'){x=77;y=29;w=46}
    if(e.key==='skel1'){x=67;y=24;w=47}
    const {walk,armAngle=0,stance=0,pace=0,beat=0,stride=0,tilt=0}=motion;
    const {brace=0,send=0,settle=0,wave=0,twist=0}=motion.breath||{};
    const aim=cue?.angle??e.attackPose?.angle??0;
    const look=Math.sin(aim)*(.23*brace+.20*send);
    const neck=neckKeys.has(k);
    const leader=(e.formationIndex??0)%3;
    let turn=(walk?.head||0)+look-.39*twist+settle*.055+Math.sin(stride-.67)*pace*.035;
    if(k==='siren'||k==='songmaid')turn-=.21*brace+.12*send;
    if(k==='nightqueen'||k==='necro')turn+=.19*brace;
    if(k==='flagmaiden'||k==='commander')turn-=.12*send;
    if(k==='skeletons'||k==='skel3'||k==='goblin'||k==='wolves')turn+=.08*(leader-1);
    g.save();
    if(neck&&rig?.action){
      g.translate(motion.recoil||0,motion.recoilY||0);
      pivot(g,rig.action.start,armAngle);
      turn=0;
    }else if(walk&&rig?.walk?.head){
      pivot(g,rig.walk.head.start,walk.head);
      turn-=walk.head;
    }
    stage(g,image);
    if(k==='nightwitch'){
      part(g,Math.sin(beat-.3)>.3?'rise':Math.sin(beat-.3)<-.35?'dive':'raven',133+send*18,108+wave*7,106,93,-.13+wave*.08);
    }
    if(k==='rider'){
      part(g,'flag',38,36+wave*3,77,88,.11*wave-.16);
      part(g,'stallion',107,63+Math.sin(stride)*4*pace,55,52,.113*pace*Math.sin(stride-.6)+.23*send);
    }
    if(k==='golem')part(g,'fist',24,90+8*Math.cos(stride),59,67,-.28+.35*brace);
    if(k==='bomb'){
      part(g,'iceFault',76,65+3*Math.cos(stride),139,139,-.16+turn);g.restore();return;
    }
    if(k==='underking')part(g,'orb',82,74,44,48);
    if(k==='beauty'){
      for(let i=-1;i<2;i++)part(g,'blossom',x+20*i,y-17+10*i*i,33,33,.4*i+turn);
    }
    if(k==='bride')part(g,'roses',112,67+wave*5,69,63,.38*wave);
    if(k==='chained')part(g,'chain',83,78+wave*8,97,76,-.45*send+.22*wave);
    if(k==='tigers'&&leader%2){part(g,'whiteTiger',x,y,w*1.2,w*1.18,turn);g.restore();return}
    if(k==='blackunit')part(g,'plume',x-28,y-9+7*wave,70,70,-.3+.23*wave);
    if(k==='summoner'){if(leader%2){y+=9;w+=6;g.filter='sepia(.61) brightness(1.33)'}part(g,'summoner',x,y,w*1.43,w*1.45,turn);g.restore();return}
    
    if(k==='songmaid')part(g,'lyre',90+7*wave,76+send*7,74,76,.14*wave-.21*send);
    if(k==='soulchooser')part(g,'libra',88,66-13*brace,116,85,.17*wave-.24*send);
    if(k==='scoutunit'){
      part(g,'rifle',99-14*send,92,87,68,-.39);
      part(g,'lens',111,67,64,62);g.restore();return;
    }
    if(k==='heavymech'){
      for(let j=0;j<2;j++)part(g,'rifle',114+7*j-send*17,49+21*j,83,53,-.45);
    }
    if(k==='nightqueen'){
      part(g,'doll',107+8*wave,80+brace*9,69,68,.26*wave);
    }
    if(k==='chargemage')part(g,'orb',103+send*19,72-24*brace,24+57*brace,24+57*brace,2*wave);
    if(k==='arkprincess')part(g,'relic',104+12*send,77+10*pace-24*brace-26*send,56,54,turn);
    if(k==='crimsonqueen'){
      part(g,'bolt',113,70+4*wave,125,93,-1.29+.22*send);
      if(window.BattleMaterials?.ready())window.BattleMaterials.film(g,'flame',.49+.30*wave,130,12+8*send,45,59,1);
    }
    if(k==='gunner')part(g,'cannonBarrel',109-19*send,66+5*wave,113,105,-.18-.25*brace);
    if(k==='skeletons'){x=rig?.infantry?53:87;y=rig?.infantry?39:58;w=rig?.infantry?49:44;turn*=.21}
    if(k==='siren')part(g,'blossom',54,48+wave*3,43,47,-.23);
    if(k==='sleeper'&&motion.time-e.wokeAt<.46){y+=10*(1-smooth((motion.time-e.wokeAt)/.46));}
    if(k==='selkie'){
      part(g,k,66,48+wave*3,w,w,turn);
      g.restore();return;
    }
    
    
    if(k==='heavymech'){w=111;x=61;turn+=.02*wave;}
    if(k==='kraken')turn-=.25;
    if(k==='redmech'&&rig?.claw){g.restore();return;

    }
    if(rig?.mouth&&k!=='dragonrider'){
      // Leave the articulated lower jaw and the mouth's release socket uncovered.
      g.beginPath();g.rect(x-w*.56,y-w*.56,w*1.09,w*.67);g.clip();
    }
    g.translate(x,y+w*.32);g.rotate(turn);g.translate(-x,-y-w*.32);
    part(g,k,x,y,w,w);
    g.restore();
  }
  function equipment(g,e,rig,motion,arm,angle,rx,ry){
    const k=e.key;
    if(!arm||!['harvestblade','tigers','centaur','skyvalk','skeletons','whiteunit','fairies','wolves','harpy','harpies'].includes(k))return;
    const p=arm.start,q=arm.end,dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
    g.save();g.translate(rx,ry);pivot(g,p,angle);
    const grip=['wolves','harpy','harpies'].includes(k)?.83:k==='centaur'?.69:.36;
    g.translate(p.x+grip*dx,p.y+grip*dy);
    const axis=Math.atan2(dy,dx);
    const blade=({centaur:'bolt',goblin:'knife',skel3:'knife',fairies:'fork',wolves:'talon',harpy:'talon',harpies:'talon'})[k]||'saber';
    const reach=d*(k==='centaur'?1.71:k==='skeletons'?.67:blade==='saber'?.87:blade==='talon'?.65:1.08);
    g.rotate(axis+(k==='centaur'?.31:0));
    if(blade==='saber'){g.rotate(Math.PI/4);part(g,blade,reach*.31,-reach*.31,reach,reach)}
    else part(g,blade,reach*.36,0,reach,reach);
    g.restore();
  }
  // Motion is local to the joint. Never advance the simulation from a drawing call.
  function closeArm(g,e,p,turn,motion,offsetX,offsetY){
    const key=e.key;
    if(['gunner','chargemage'].includes(key))return true;
    if(!['brute','redmech','demonblade','crimsonblade','harvestblade','goblin','skel3'].includes(key))return false;
    const dx=p.end.x-p.start.x,dy=p.end.y-p.start.y,len=Math.hypot(dx,dy);
    const {brace,send,wave}=motion.breath||{brace:0,send:0,wave:0};
    g.save();g.translate(p.start.x+offsetX,p.start.y+offsetY);g.rotate(turn+Math.atan2(dy,dx));
    if(key==='brute'){
      g.translate(len*.74,0);g.rotate(-1.34-.71*brace+1.46*send+.08*wave+Math.PI/4);
      part(g,'club',38,-38,109,109);
    }else if(key==='redmech'){
      g.translate(len*.03,0);
      const pinch=smooth((motion.attackAge-.19)/.24),opening=brace*.81+(send?.02:.08)+pinch*.08;
      for(const sign of [-1,1]){
        g.save();g.rotate(sign*(opening*.57-.06));part(g,sign===1?'lower':'upper',len*.53,sign*len*.246,len*1.25,len*.80);g.restore();
      }
    }else{
      const short=key==='skel3'||key==='goblin',size=short?len*1.58:len*1.27;
      if(short)g.rotate((e.formationIndex%2?-.52:.42)*(1-send));
      part(g,short?'knife':key==='crimsonblade'?'redBlade':'longBlade',size*.37,0,size,size);
    }
    g.restore();return key!=='brute';
  }
  function trim(g,key,p,a,x,y){
    if(!['tigers','centaur','skyvalk','whiteunit'].includes(key))return;
    const u=p.start,v=p.end,angle=a+Math.atan2(v.y-u.y,v.x-u.x);
    g.translate(u.x+x,u.y+y);g.rotate(angle);g.beginPath();
    g.rect(-230,-260,230+Math.hypot(v.x-u.x,v.y-u.y)*(key==='centaur'?.76:.47),520);
    g.clip();g.rotate(-angle);g.translate(-u.x-x,-u.y-y);
  }
  function hem(g,e,image,rig,motion){
    const key=e.key;
    if(!['golem','kraken','skeletons','demonform','rider'].includes(key))return;
    const {stride:s,beat:b,pace:m}=motion;
    g.save();
    if(key==='kraken'){
      // Bridge the joint with the central coil from the source sprite.
      const w=image.naturalWidth,h=image.naturalHeight;
      g.drawImage(image,.06*w,.54*h,.54*w,.32*h,.06*w,.54*h,.54*w,.32*h);
    }else if(key==='demonform'){
      stage(g,image);g.filter='hue-rotate(295deg) saturate(1.5)';
      for(const sign of [1,-1]){
        g.save();g.translate(74,56);g.scale(sign,1);g.rotate(.37*Math.sin(b-.52*sign));
        const wing=battleSprite('dragon');
        if(wing?.naturalWidth)g.drawImage(wing,0,26,84,78,-88,-56,98,86);
        g.restore();
      }
    }else{
      stage(g,image);
      if(key==='golem')part(g,'fist',23,91+7*Math.cos(s),58,62,-.34);
      if(key==='rider'){
        const lift=m*Math.sin(s-.35);
        g.translate(93,83);g.rotate(.56*m*Math.cos(s-.35)-.1);
        g.drawImage(image,110,97,43,32,-11,-5,30,31);
        g.translate(6,19);g.rotate(-.51+lift*.68);
        g.drawImage(image,26,134,29,40,-10,-8,22,39);
      }
      if(key==='skeletons'){
        part(g,'skeletons',rig.infantry?52:85,rig.infantry?39:61,47,50,.04*m*Math.sin(s));
      }
    }
    g.restore();
  }

  // Anchor the foundation to the world. Only the mechanisms above the stone
  // sill move. The firing crossbow and cannon use the game's aiming sockets.
  const masonry={
    cannon:[.01,.78,.69,'dust'],watch:[.45,.99,.50,'light'],
    skeltower:[.02,.98,.69,'spirit'],mandratower:[.01,.99,.55,'leaves'],
    speartower:[.01,.99,.64,'dust'],wolftower:[.01,.99,.57,'claw'],
    mermtower:[.01,.99,.44,'water'],hextower:[.44,1,.53,'curse'],
    magtower:[.01,.99,.51,'thunder'],wartower:[.02,.98,.48,'light'],
    doomtower:[.03,.97,.41,'embers'],blesstower:[.01,.99,.57,'bubble'],
    redtower:[.19,.99,.45,'flameJet']
  };
  function tower(g,e,cue,time,reduced){
    const key=e.key,cut=masonry[key];
    if(!cut)return false;
    const [tag,l,t,r,b]=towerParts[key],atlas=blocks[tag];
    if(!atlas?.naturalWidth)return false;
    const [lo,hi,hinge,style]=cut;
    const ax=(l+(r-l)*lo)/1254*atlas.naturalWidth,ay=t/1254*atlas.naturalHeight;
    const aw=(r-l)*(hi-lo)/1254*atlas.naturalWidth,ah=(b-t)/1254*atlas.naturalHeight;
    const h=Math.min(65,Math.max(43,e.r*3.55)),w=Math.min(3.9*e.r,h*aw/ah),y=e.y+3;
    const age=time-(e.attackPose?.at??-100),sign=e.team?1:-1;
    const born=clamp(1+(time-e.spawnUntil)/.54);
    const wind=reduced?0:(cue?.progress??0);
    const shot=reduced?0:Math.sin(Math.PI*clamp(age/.32)**.6);
    const pulse=reduced?0:(e.summon?smooth(1-e.sumT/.59):e.manaGen?smooth(1-e.manaT/1.2):0);
    const beat=reduced?0:Math.sin(time*3+e.id);
    // The drum stays lifted through the release. The weight returns
    // more slowly for masonry, faster for a spring-loaded turret.
    const discharge=reduced?0:1-smooth(age/(e.summon?.52:e.manaGen?.61:.36));
    const signal=Math.max(pulse||0,discharge,shot*.68,wind);
    g.save();g.translate(e.x,y);
    if(!reduced&&born<1){g.beginPath();g.rect(-w,-h*smooth(born)-9,2*w,h+14);g.clip()}
    if(e.flash>.002)g.filter='brightness('+(1+smooth(e.flash/.12)*(e.summon?.13:.29))+')';
    else if(e.stunUntil>time)g.filter='saturate(.25) brightness(1.2)';
    function slice(a,b){
      g.drawImage(atlas,ax,ay+ah*a,aw,ah*(b-a),-w/2,(a-1)*h,w,h*(b-a));
    }
    const artillery=key==='doomtower'||key==='redtower';
    slice(artillery?hinge+.038:hinge-.118,1);
    g.save();
    const pivot=(hinge-1)*h;
    g.translate(0,pivot);
    if(key==='wartower'||key==='speartower')g.rotate(beat*.077);
    if(key==='mandratower'||key==='mermtower')g.rotate(beat*(.025+.14*signal));
    if(key==='wolftower'||key==='skeltower')g.translate(0,-signal*5);
    if(key==='magtower'||key==='hextower'||key==='blesstower')g.translate(0,-signal*4-.85*beat);
    if(key==='redtower'||key==='doomtower')g.rotate(sign*(wind*.11-shot*.18));
    if(key==='doomtower')g.translate(0,shot*8-wind*3);
    if(key==='wolftower'||key==='blesstower')g.translate(0,signal*2);
    g.translate(0,-pivot);if(!artillery)slice(0,hinge+.024);g.restore();
    if(key==='redtower'||key==='doomtower'){
      const a=cue?.angle??e.attackPose?.angle??(sign*1.57);
      part(g,key==='redtower'?'redmech':'fist',0,pivot+2,w*.78,h*.54);
      g.save();g.translate(0,pivot);g.rotate(a);g.translate(9-shot*10,0);
      part(g,key==='redtower'?'rifle':'cannonBarrel',0,0,w*1.02,w*.79);
      if(key==='doomtower'&&age<.8&&age>.33)part(g,'orb',-16+smooth((age-.33)/.45)*13,0,12,12,age*9);
      g.restore();
    }
    if(key==='hextower')part(g,'orb',0,-h*.78,12+9*wind-6*shot,12+9*wind-6*shot,time*2);
    if(key==='wartower'){
      const rise=smooth(wind),wave=Math.sin(beat*1.91+age*7)*discharge;
      part(g,'flag',-7+wave*3,-h*.77-5*signal,40,38,.17*beat-.30*rise+.24*wave);
    }
    if((e.summon||key==='wartower'||key==='blesstower')&&signal>0&&window.BattleMaterials?.ready()){
      const glow=Math.max(pulse||0,wind,discharge);
      const row=key==='mermtower'?'water':key==='wolftower'?'dust':key==='mandratower'?'leaves':
        key==='skeltower'?'bone':key==='speartower'?'embers':'light';
      for(const sign of [-1,1]){
        const phase=frac(time*.89+sign*.31);
        const bend=Math.sin(phase*Math.PI);
        window.BattleMaterials.film(g,row,phase,sign*w*(.45-.30*bend*glow),
          -h*(.18+phase*.65),w*.55,h*.51,.87*glow*bend,sign*.34);
      }
    }
    if(key==='magtower'&&signal>.02&&window.BattleMaterials?.ready()){
      for(const s of [-1,1])window.BattleMaterials.film(g,'thunder',.19+signal*.44,s*w*.17,pivot-7,18,35,signal,s*.45);
    }
    if(!reduced&&key!=='wartower'&&signal>.08&&window.BattleMaterials?.ready()){
      const phase=discharge>0?.55+.44*(1-discharge):.13+signal*.42;
      window.BattleMaterials.film(g,style,phase,0,pivot-(key==='blesstower'?pulse*14:1),w*.73,h*.77,signal*.78,0);
    }
    g.restore();return true;
  }
  function engine(g,e,time){
    const cannon=e.key==='cannon',k=cannon?'cannon':'watch';
    const [tag,l,t,r,b]=towerParts[k],im=blocks[tag];
    if(!im?.naturalWidth)return;
    const u=im.naturalWidth/1254,h=e.r;
    g.save();
    if(cannon){
      // Expose ammunition and the lower gun carriage, never a second barrel.
      g.drawImage(im,l*u,(t+(b-t)*.51)*u,(r-l)*u,(b-t)*.49*u,-h*1.53,-h*.29,h*3.06,h*1.59);
    }else{
      g.drawImage(im,(l+(r-l)*.52)*u,t*u,(r-l)*.48*u,(b-t)*u,-h*1.01,-h*1.49,2.02*h,3.41*h);
    }
    g.restore();
  }
  const frac=v=>v-Math.floor(v);
  // Each emission uses an independently advancing 18-exposure material sequence.
  // Nothing below consumes game RNG or contributes collision geometry.
  function aura(g,z,time){
    const k=z.style?.key,F=window.BattleMaterials;
    if(!F?.ready()||!['poison','whirlwind','hellfire'].includes(k)||time<z.from||time>=z.until)return;
    const a=time-z.from,fade=clamp(a*5)*clamp((z.until-time)*4);
    for(let i=0;i<7;i++){
      const p=frac(a*(k==='poison'?1.07:1.49)+i*.414);
      const theta=i*2.4+(k==='whirlwind'?p*5.9:a*.31);
      const d=z.r*(k==='whirlwind'?.97-.81*p:.58+.28*Math.cos(i*3.83));
      let x=z.x+Math.cos(theta)*d,y=z.y+Math.sin(theta)*d*.78;
      if(k==='poison'){
        if(i%2===0)part(g,'orb',x,y-8*p,16+5*p,15+4*p,p*2.5);
        F.film(g,'bubble',p,x+5*Math.sin(7*p),y-19*p*p,14,21,fade*.91);
        if(p>.72)F.film(g,'poison',(p-.72)/.28,x+3,y-15,21,11,fade*.81);
      }else if(k==='whirlwind'){
        F.film(g,i%3?'stone':'leaves',p*.75,x,y-28*p*p,21,18,fade*.96,theta);
      }else{
        F.film(g,'flame',p,x-4*p,y-9*p,18,26+17*Math.sin(p*3.14),fade*.92,.17);
        F.film(g,'embers',p,x+p*6,y-32*p*p,12,26,fade*.81);
      }
    }
  }
  function spell(g,f,t,film){
    const key=f.style?.key;
    if(!key||f.linked)return;
    const {x,y}=f,r=f.r||24,team=f.team===1?1:-1;
    function burst(row,count,speed,jump,width,a=0){
      for(let j=0;j<count;j++){
        const p=clamp(t*1.42-j*.038);
        if(!p||p===1)continue;
        const phi=2.4*j+a,d=speed*(.68+.3*Math.sin(j*5+1))*p;
        film(g,row,.03+p*.93,x+Math.cos(phi)*d,y+Math.sin(phi)*d*.55-4*jump*p*(1-p),
          width,width*.92,1-p*.44,phi+p*3.76);
      }
    }
    if(f.kind==='warning'){
      if(key==='fireball'){
        const tail=(1-t*t)*r;
        for(let j=0;j<3;j++)film(g,'meteor',frac(t*1.7+j*.24),x+tail*.9+5*j,y-tail*2.55-j*13,23-j*5,24-j*4,.8-j*.18,.6+j*.44);
      }else if(key==='judgement'){
        for(let i=0;i<6;i++){
          const q=frac(t*1.55+i/6),d=r*(1-q)*1.5;
          film(g,'thunder',q,x+Math.cos(i*2.4)*d,y-r*(1.75-.85*q),22,39,.28+.59*t,.82*Math.cos(i*2.4));
        }
      }else if(key==='bigthunder'){
        for(const sign of [-1,1])film(g,'thunder',frac(t*1.57),x+sign*r*(1-t),y-17-41*(1-t),31,52,.39+.45*t,-sign*.73);
      }else if(key==='flamepillar'){
        for(let j=0;j<5;j++)film(g,'embers',frac(t*1.38+j*.2),x+Math.sin(2.4*j)*r*(1-t),y-2-17*t*t,19,30,t,.3);
      }else if(key==='impcall'){
        for(let j=-1;j<=1;j++){
          const q=frac(t*2.8-j*.29);
          film(g,'rift',q,x+21*j,y-4+Math.abs(j)*7,12+14*q,34+12*q,.32+.64*t,.8*j);
        }
      }else if(key==='bonerite'){
        for(let i=0;i<4;i++){
          const q=frac(t*1.42+i/4),theta=i*1.57+t;
          film(g,'bone',q,x+Math.cos(theta)*r*.68,y+Math.sin(theta)*r*.61-11*q,19,22,.85,q*.25);
        }
      }
      return;
    }
    if(f.kind==='spellWarp'){
      for(let i=0;i<4;i++){
        const q=clamp(t*1.64-i*.147);
        if(q>0&&q<1)film(g,'spirit',q,x+12*Math.sin(6*q+1.57*i),f.fromY+(y-f.fromY)*smooth(q)-12,16,31,.87*smooth((1-q)*4.5),i%2?.26:-.26);
      }
      return;
    }
    if(f.kind==='spellHeal'){
      const body=f.receiver,tx=body?.x??x,ty=body?.y??y;
      const q=clamp(t*1.34);
      for(const wing of [-1,1]){
        film(g,'leaves',q,tx+wing*15*Math.sin(3.14*q),ty-8-32*q,17,25,.86,wing*(1.4-q*2.3));
        if(q>.17)film(g,'petals',q,tx+wing*11*q,ty-12-14*q*q,15,21,.72);
      }
      return;
    }
    if(f.kind!=='strike')return;
    switch(key){
      case 'fireball':burst('stone',6,r*1.19,20,23);burst('embers',4,r*1.35,31,22,.76);break;
      case 'thunder':film(g,'thunder',t,x,y-14,31,58,.93,.18);film(g,'water',t,x,y,41,16,.72);break;
      case 'bigthunder':
        for(const p of (f.impacts||[]).slice(0,8)){
          const a=Math.atan2(p.y-y,p.x-x),q=smooth(t*3.5);
          film(g,'thunder',t,x+(p.x-x)*q,y+(p.y-y)*q-12,28,46,.89,a-1.57);
        }
        burst('stone',5,r*.87,12,23);break;
      case 'judgement':burst('shrapnel',8,r*1.24,36,26);
        for(let i=0;i<3;i++)film(g,'dust',t,x+r*(i-1)*smooth(t),y,54,25,.81);break;
      case 'flamepillar':
        for(const side of [-1,1])film(g,'stone',t,x+side*r*1.2*t,y-51*4*t*(1-t),34,32,.95,t*side*4.5);
        burst('embers',7,r,42,32);break;
      case 'ward':case 'gust':
        for(const ally of (f.recipients||[]).filter(a=>a.alive).slice(0,7)){
          if(key==='ward'){
            for(const side of [-1,1])film(g,'light',t,ally.x+side*ally.r*(1.28-.76*t),ally.y-3-29*smooth(t),12,29,.8,-side*.4);
          }else{
            const vx=ally.walkX||0,vy=ally.walkY||team,a=Math.atan2(vy,vx);
            for(let j=0;j<2;j++){
              const q=clamp(t*1.35-.29*j);
              film(g,'leaves',q,ally.x-Math.cos(a)*32*q+Math.sin(a)*(j?5:-5),ally.y-Math.sin(a)*32*q-7,29,16,.92,a);
            }
          }
        }
        break;
      case 'portal':
        for(let i=0;i<5;i++){const a=1.26*i+4*t;film(g,'rift',t,x+Math.cos(a)*24,y-17+Math.sin(a)*34,15,23,.82,a)}
        break;
      case 'seal':{
        const q=smooth(t*2.3),p=blocks.L;
        if(p?.naturalWidth&&t<.84){
          g.save();g.translate(x,y-9-25*q);g.rotate(-.34*(1-q));
          g.globalAlpha*=clamp((.84-t)*3);g.drawImage(p,706,618,446,609,-16,-22,32,44);g.restore();
        }
        for(let j=0;j<4;j++){
          const a=j*1.57+3*q;
          film(g,'curse',t,x+Math.cos(a)*(1-q)*33,y-19-18*q+Math.sin(a)*(1-q)*28,19,27,.9,a);
        }
        break;
      }
      case 'bonerite':burst('bone',4,26,10,19);break;
      case 'impcall':burst('rift',3,31,8,17);break;
      case 'hellfire':burst('flame',7,r,6,31);break;
      case 'whirlwind':burst('leaves',5,r*.61,25,20);break;
      case 'poison':burst('poison',6,r,2,26);break;
    }
  }
  const flights={
    archer:['bolt',33,12],ranger:['bolt',30,20],moonhunter:['bolt',41,33],
    wargoddess:['fork',35,6],watch:['bolt',26,3],shadow:['star',23,9],
    hextower:['orb',16,6],magtower:['thunder',19,0],redtower:['flameJet',20,0],
    arkprincess:['thunder',17,0],nightwitch:['orb',15,12],chargemage:['orb',25,17],
    spiritgirl:['water',24,9],paladin:['light',23,5],siren:['song',17,9],
    crimsonqueen:['flame',24,23],deathmage:['skel3',16,7],lovegoddess:['petals',22,14],
    whiteunit:['light',10,0]
  };
  function fore(key){return Boolean(flights[key])}
  function travel(g,p,time){
    const key=p.style?.key,settings=flights[key],F=window.BattleMaterials;
    if(!settings||!F?.ready()||!p.launch)return false;
    const [stamp,w,arc]=settings,t=clamp(p.visualProgress||0),d=Math.hypot(p.tx-p.originX,p.ty-p.originY)||1;
    const a=Math.atan2(p.ty-p.originY,p.tx-p.originX),rise=Math.min(d*.23,arc);
    const side=key==='archer'?12:key==='ranger'?-10:key==='moonhunter'?-16:0;
    const dx=Math.sin(t*Math.PI)*side;
    const x=p.x-Math.sin(a)*dx,y=p.y+Math.cos(a)*dx-Math.sin(Math.PI*t)*rise;
    const b=Math.atan2(Math.sin(a)+(side*Math.cos(a)-rise)*Math.PI*Math.cos(Math.PI*t)/d,
      Math.cos(a)-Math.sin(a)*side*Math.PI*Math.cos(Math.PI*t)/d);
    const sx=Math.cos(b),sy=Math.sin(b),phase=frac(t*.79+.12);
    g.save();g.globalAlpha=Math.max(.96,g.globalAlpha);
    if(stamp==='bolt'||stamp==='fork'){
      const length=Math.min(w,Math.max(15,d*.54)),cx=x-sx*length*.31,cy=y-sy*length*.31;
      const tail=key==='moonhunter'?'ice':key==='ranger'?'leaves':key==='archer'?'embers':'light';
      F.film(g,tail,phase,cx-sx*10,cy-sy*10,26,15,.9,b);
      if(key==='ranger')g.filter='hue-rotate(103deg) saturate(1.8)';
      if(key==='moonhunter')g.filter='hue-rotate(259deg) brightness(1.7)';
      g.shadowColor='#140c07';g.shadowBlur=1.9;
      part(g,stamp,cx,cy,length,stamp==='fork'?15:length,b);
    }else if(stamp==='thunder'||key==='whiteunit'){
      const gap=Math.hypot(p.originX-x,p.originY-y),n=Math.min(8,Math.ceil(gap/21));
      for(let i=0;i<n;i++){
        const v=(i+.5)/n;
        F.film(g,'thunder',.12+frac(time*6+.26*i)*.57,p.originX+(x-p.originX)*v,p.originY+(y-p.originY)*v,
          key==='whiteunit'?9:30,gap/n*2.38,1,b-1.57);
      }
      F.film(g,'light',.34,x,y,w*1.27,w*1.29,1);
    }else{
      if(key==='redtower'||key==='crimsonqueen'){
        for(let i=1;i<=4;i++)F.film(g,'flameJet',phase,x-6*i*sx,y-6*i*sy,24-2*i,13-i,.97-i*.11,b);
      }else if(key==='paladin'){
        F.film(g,'steel',phase,x,y,32,17,1,b);
      }else if(key==='siren'||key==='nightwitch'){
        F.film(g,'curse',phase,x-10*sx,y-10*sy,29,23,1,b);
      }else if(key==='shadow')F.film(g,'steel',phase,x,y,26,22,.88,b);
      if(key==='shadow')g.filter='brightness(2) contrast(1.12)';
      if(key==='redtower')g.filter='hue-rotate(-29deg) saturate(2.4)';
      if(tiles[stamp]!=null)part(g,stamp,x,y,w,w,key==='star'||stamp==='star'?time*27:t*.7);
      else F.film(g,stamp,phase,x,y,w*1.23,w,1,b);
    }
    g.restore();return true;
  }
  const contacts={
    goblin:['steel',18],skeletons:['bone',16],skel3:['steel',21],golem:['stone',36],
    harpy:['claw',24],harpies:['claw',18],wolves:['claw',26],fairies:['light',16],brute:['stone',43],
    tigers:['steel',31],centaur:['light',21],ninjamaster:['steel',32],twinblade:['steel',29],
    ironwall:['dust',42],shieldrider:['shrapnel',38],pigpal:['dust',22],
    skyvalk:['light',35],interceptor:['steel',30],sleeper:['frostBlade',37],oneeye:['stone',41],
    harvestblade:['leaves',37],crimsonblade:['flame',35],demonblade:['steel',35],redmech:['embers',24]
  };
  const shots={watch:'light',redtower:'embers',hextower:'curse',magtower:'thunder',
    paladin:'light',moonhunter:'ice',archer:'shrapnel',ranger:'leaves',chargemage:'curse',
    crimsonqueen:'flame',arkprincess:'thunder',wargoddess:'steel',gunner:'stone'};
  function ritual(g,fx){
    for(const f of fx)if(f.kind==='ritualHold'&&f.style?.key==='bonerite'){
      g.save();
      g.globalAlpha=.85*clamp((f.max-f.t)*4);
      g.filter='hue-rotate(-68deg) saturate(1.68) brightness(.97)';
      part(g,'iceFault',f.x,f.y+2,83,22,-.14);
      g.restore();
    }
  }
  function scene(g,units,events,time){
    const F=window.BattleMaterials;
    if(!F?.ready())return;
    const film=(...args)=>F.film(g,...args);
    const linked=new Set();
    function spread(row,p,x,y,r,n=5,width=26,angle=0,sweep=6.283){
      for(let i=0;i<n;i++){
        const a=angle+sweep*((i+.5)/n-.5),v=r*(1-(1-p)**3);
        film(row,p,x+Math.cos(a)*v,y+Math.sin(a)*v*.74,width,width*.78,.95-p*.45,a);
      }
    }
    g.save();g.globalAlpha=1;
    for(const e of units){
      const key=e.key,x=battleX(e),y=e.y,pose=e.attackPose,age=time-(pose?.at??-9);
      if(e.isStruct||!e.alive)continue;
      if(key==='miasma'){
        for(let i=0;i<3;i++){
          const p=frac(time*1.16+i*.332),a=p*5+i*2.08;
          film('poison',p,x+Math.cos(a)*27,y-6*p+12*Math.sin(a),39,33,.72-.44*clamp(1-age/.27));
          film('leaves',p,x+Math.cos(a)*26,y+13*Math.sin(a),21,19,.94);
        }
      }
      if(key==='whitemech'&&(e.dashUntil>time||e.motionState?.pace>.4)){
        film('thunder',.13+frac(time*3.4)*.52,x-13*(e.motionState?.shownSide||1),y-4,14,29,.89,-.9);
      }
      if(key==='whiteunit'){
        const pod=window.CombatBallistics?.podPosition(e,time);
        if(pod){
          const tx=pod.x+x-e.x,ty=pod.y;
          part(g,'lens',tx,ty,11,11);
          if(e.podCd<.38)film('light',.5-e.podCd,tx,ty,22,24,.9);
        }
      }
      if(key==='sleeper'&&time-e.wokeAt<.45){
        const p=clamp((time-e.wokeAt)/.45);
        spread('ice',p,x,y-7,24,4,19);
        film('light',p,x,y-12-20*p,26,40,1);
      }
      if(key==='sorcerer'&&time-e.spawnUntil<1.6){
        const p=frac(time*1.78);
        for(const sign of [-1,1])film('flameJet',p,x+sign*(16+16*p),y+(e.team?1:-1)*36*p-3,23,28,1,sign*.35);
      }
      if(key==='demonform'&&time-e.spawnUntil<.58){
        const p=clamp((time-e.spawnUntil+.38)/.96);
        for(const sign of [-1,1])film('rift',p,x+sign*20*p,y-18-21*p,25,45,.92,sign*.46);
      }
      if(e.bannerVisualUntil>time){
        const p=frac(time*1.61+e.id*.061);
        film('light',p,x+13,y-14-11*p,20,23,.8);
        part(g,'crossed',x+13,y-28-8*p,21,21);
      }
      if(e.commanderVisual&&e.charge){
        const p=frac(time*1.65);
        film('embers',p,x,y-2+(e.team?1:-1)*17*p,21,25,.92);
        part(g,'bolt',x-11,y-37-6*p,15,18,e.team?1.57:-1.57);
      }
      if(e.beautyBlessingAt!==undefined){
        const p=(time-e.beautyBlessingAt)/1.36;
        if(p>=0&&p<1){
          film('petals',p,x,y-28+33*p,36,34,1);
          part(g,'blossom',x+13*(1-p),y-25+30*p,16,16,3*p);
          if(p>.51)part(g,'cure',x+12,y-4,12,12);
        }
      }
      for(const b of e.buffs||[]){
        if(b.until<=time)continue;
        if(b.from==='ward'||b.from==='priestess'){
          if(b.from==='ward'&&events.some(f=>f.style?.key==='ward'&&f.kind==='strike'&&f.t<f.max*.88&&f.recipients?.includes(e)))continue;
          const p=frac(time*1.22+e.id*.2),q=clamp((time-(e.wardFlashAt??-7))/.58);
          const side=x>200?-1:1;
          const size=q<1?25-10*q:15;
          film('light',.18+.46*p,x+side*11,y-14,25+26*(1-q),23+21*(1-q),.55);
          part(g,'shield',x+side*13,y-13+2*Math.sin(p*6.28),size,size);
        }else if(b.from==='gust'||b.from==='songmaid'||b.from==='siren'){
          const p=frac(time*1.93+e.id*.17),a=e.motionState?.facing??-1.57;
          if(b.from==='gust'){
            g.save();g.filter='hue-rotate(-57deg) saturate(2.4) brightness(1.1)';
            for(const side of [-1,1]){
              const h=11+26*p;film('cyclone',.14+p*.52,x-h*Math.cos(a)+side*11,y-1-h*Math.sin(a),42,17,.94-p*.29,a);
            }
            g.restore();
          }else part(g,b.from==='songmaid'?'song':'crossed',x+13,y-19-13*p,15,16,.2+p*.36);
        }
      }
      if(!pose||age<0||age>.39||!contacts[key])continue;
      const target=G.ents.find(t=>t.id===pose.targetId),theta=pose.angle;
      const tx=target?battleX(target):x+Math.cos(theta)*(e.r+10);
      const ty=target?target.y+hitOffset(target):y-6+Math.sin(theta)*(e.r+10);
      const p=clamp(age/.39),[row,size]=contacts[key];
      if(key==='redmech'){
        const v=1-smooth(p*3)+smooth((p-.7)/.30);
        film('steel',.14+p*.46,tx,ty,22,23,.97,theta);
      }
      if(key==='skyvalk'||key==='sleeper'||key==='oneeye'||key==='twinblade'){
        const ix=(x+tx)/2,iy=(y+ty)*.5-12;
        const slash=key==='skyvalk'?'saber':key==='oneeye'?'fist':'longBlade';
        if(p<.58)part(g,slash,ix,iy,34,34,theta+(key==='skyvalk'?.78:0)-1.2+p*3.1);
        if(key==='twinblade'&&p>.28&&p<.9)part(g,'redBlade',ix+10,iy+12,36,36,theta+1.37-p*2.94);
      }
      if(key==='pigpal'||key==='centaur'){
        const face=key==='pigpal',theta=Math.atan2(ty-y+9,tx-x);
        film(face?'dust':'steel',p,tx,ty+5,26,24,1,theta);
        if(!face&&p<.72)part(g,'bolt',(x+tx)/2,(ty+y-10)/2,46,36,theta);
        if(face)film('shrapnel',p,tx,ty+3,17,18,1,theta);
      }
      if(linked.has(key+pose.targetId))continue;
      linked.add(key+pose.targetId);
      const group=['goblin','wolves','harpy','harpies','skeletons','skel3','fairies'].includes(key);
      if(group){
        const flank=(e.formationIndex||0)%2?1:-1,z=smooth(p*2.9);
        const cx=x+(tx-x)*z+flank*(1-z)*11,cy=y-10+(ty-y+10)*z;
        if(p<.48&&row!=='claw')part(g,key==='fairies'?'fork':'knife',cx,cy,17,14,theta+flank*(1-z)*.91);
        film(row,p,tx,ty,size,size*.92,1,theta+flank*.65);
      }else if(['shieldrider','ironwall','golem','brute','oneeye'].includes(key)){
        spread(row,p,tx,ty,22,4,size*.76,theta,2.85);
        film('stone',p,tx,ty,size,size,.95);
      }else if(key==='twinblade'||key==='ninjamaster'||key==='tigers'){
        for(const s of [-1,1]){
          const v=clamp(p*1.6-(s>0?.38:0));
          if(v>0&&v<1)film('steel',v,tx+6*s,ty+(v-.5)*18,34,16,1,theta+s*.93);
        }
      }else{
        film(row,p,tx,ty,size*1.16,size,.98,theta);
        if(key==='crimsonblade'||key==='harvestblade')spread(row,p,tx,ty,21,4,20);
      }
    }
    for(const f of events){
      const k=f.style?.key,p=clamp(f.t/f.max);
      if(!k||p>=1)continue;
      const x=f.x,y=f.y;
      if(f.kind==='drainSpark'){
        for(let i=-1;i<=1;i++){
          part(g,'lens',x+i*(9+12*p),y-18-28*p,10,10,p*2);
          film('ice',p,x+i*12,y-10-27*p,20,31,1);
        }
      }
      if(f.kind==='spellHeal'){
        const tx=f.receiver?battleX(f.receiver):x,ty=f.receiver?.y??y,q=smooth(p*2.2);
        if(!events.some(a=>a.kind==='strike'&&a.style?.key==='healarrow'&&a.t<a.max*.92)){
          g.save();g.filter='hue-rotate(85deg) saturate(1.6)';part(g,'bolt',tx,ty-20-36*(1-q),27,27,1.57);g.restore();
        }
        if(p>.19){film('leaves',p,tx,ty-19,32,29,1);part(g,'cure',tx+10,ty-15-13*p,18,18)}
      }
      if((f.kind==='projectileContact'||f.kind==='strike'&&!f.linked)&&['arkprincess','magtower'].includes(k)&&(f.socket||f.socketAtHit)&&p<.83){
        const socket=f.socket||f.socketAtHit;
        const dx=x-socket.x,dy=y-socket.y,d=Math.hypot(dx,dy),n=Math.min(8,Math.ceil(d/21));
        for(let j=0;j<n;j++){
          const u=(j+.5)/n;
          film('thunder',.14+frac(p*3.72+.16*j)*.46,socket.x+u*dx,socket.y+u*dy,41,d/n*2.39,1-p*.63,Math.atan2(dy,dx)-1.57);
        }
      }
      if(f.kind==='projectileContact'&&shots[k]){
        const r=k==='chargemage'?34:k==='moonhunter'||k==='paladin'||k==='crimsonqueen'?25:12;
        if(r>20)spread(shots[k],p,x,y,r,6,28);
        film(shots[k],p,x,y,r*1.79,r*1.7,1);
      }
      if(f.kind==='lichContact'){
        for(let j=0;j<Math.min(3,f.count||1);j++)part(g,'skel3',x+(j-1)*11,y-22-12*p,15,16,.25*Math.sin(4*p));
      }
      if(f.kind!=='strike')continue;
      if(k==='mandrake'){
        g.save();g.globalAlpha*=1-smooth((p-.43)/.48);
        spread('leaves',p,x,y-8,38,6,33);g.restore();
      }
      if(k==='spiritgirl')spread('water',p,x,y-11,f.r*.83,9,37);
      if(k==='chained')spread('thunder',p,x,y-7,f.r*.72,7,38);
      if(k==='siren')spread('curse',p,x,y-17,44,5,26);
      if(k==='miasma')spread('poison',p,x,y-8,f.r*.7,4,26);
      if(k==='snowhealer'&&f.support){film('leaves',p,x,y-10,37,34,1);part(g,'cure',x,y-13-14*p,18,19)}
      if(k==='songmaid'||k==='priestess'||k==='ward'||k==='commander'||k==='wartower'||k==='beauty'){
        const stamp={songmaid:'song',priestess:'shield',ward:'shield',commander:'bolt',wartower:'crossed',beauty:'blossom'}[k];
        const q=smooth(p*1.38),src=f.socket||f;
        g.save();
        if(k==='wartower'||k==='ward')g.globalAlpha*=smooth(k==='ward'?(p-.82)*5.4:p*4.2)*smooth((1-p)*4);
        for(const e of f.recipients||[]){
          const x1=src.x+(e.x-src.x)*q,y1=src.y+(e.y-src.y)*q-10-26*Math.sin(q*3.14);
          part(g,stamp,x1,y1-(k==='commander'?22:0),k==='commander'?13:20,18,k==='commander'?-1.57:.28*Math.sin(p*5));
        }
        g.restore();
      }
    }
    g.restore();
  }
  window.RoyalArena=Object.freeze({ready,finish,direct,crown,equipment,closeArm,trim,hem,ritual,scene,fore,travel,engine,tower,spell,aura});
})();
