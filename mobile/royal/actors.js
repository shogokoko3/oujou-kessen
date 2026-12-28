// Local +Z is the direction of travel; every rig is built in three axes.
// Profiles measured on the original albedo: aspect, five silhouette spans,
// opaque coverage, chromatic accent. Depth is authored by anatomy and gear.
const sculptMeasures={
  knight:[0.85,31,33,57,60,59,44,0xab755e],
  archer:[1.01,28,62,70,59,77,43,0xb28449],
  goblin:[0.96,36,34,74,79,77,49,0xb9923b],
  bomb:[0.95,54,74,77,66,66,56,0x39afd2],
  golem:[1.04,63,83,71,84,91,68,0xbe6c31],
  mermaid:[1,92,78,86,87,79,78,0x1481b0],
  dragon:[0.98,37,73,80,81,60,39,0xb7b806],
  skeletons:[1.02,72,84,86,84,82,73,0xb9512a],
  valkyrie:[1.04,45,59,84,80,30,46,0xc96c37],
  phoenix:[0.96,85,80,63,51,69,49,0xf77c0d],
  rider:[1.21,53,94,100,96,109,48,0xb84737],
  kraken:[0.99,54,68,80,85,84,65,0x1d809a],
  spearimp:[1.15,50,53,75,78,75,45,0xb07b49],
  wolves:[0.98,29,81,87,85,57,56,0xbd8338],
  skel3:[1.01,19,43,75,86,83,50,0x9b4933],
  harpy:[1.1,32,56,77,82,50,38,0xb93230],
  harpies:[1.06,94,95,93,74,37,52,0xc88912],
  ranger:[0.96,61,74,72,73,46,50,0xbd7c1a],
  mandrake:[0.99,57,80,85,79,39,53,0xbaa322],
  fairies:[1.04,57,65,84,54,44,37,0xbd9b29],
  brute:[1.09,96,65,53,60,76,54,0xbe7f5a],
  trident:[0.96,57,72,85,73,82,63,0xb27d46],
  nightwitch:[1.02,93,88,86,65,67,63,0x6f6786],
  wargoddess:[0.84,46,41,56,63,73,55,0xc68c45],
  centaur:[0.99,66,77,57,81,92,53,0xac6e44],
  necro:[1.03,73,78,59,59,48,53,0x81b460],
  siren:[0.93,69,78,76,72,75,58,0x5f58ae],
  shadow:[1,76,82,82,75,50,57,0x654e3b],
  ninjamaster:[1.01,70,83,83,85,88,77,0xa5534a],
  ironwall:[0.88,45,72,53,63,65,58,0xaa6a44],
  twinblade:[0.99,53,56,63,82,79,52,0xb86d58],
  selkie:[1.05,64,91,81,89,78,65,0x196fac],
  shieldrider:[0.93,72,68,70,73,46,60,0xbb5733],
  firedrake:[1.35,104,108,83,91,106,62,0xd55726],
  crimsonqueen:[1,86,89,60,58,68,58,0xcc571c],
  deathmage:[0.96,56,61,58,66,76,53,0x8f4ea7],
  interceptor:[1,72,72,83,62,60,49,0x2563a2],
  sleeper:[0.97,73,79,75,73,84,72,0xa16e5b],
  spiritgirl:[0.95,36,52,54,85,84,48,0x1579b6],
  paladin:[1.07,63,80,87,74,60,50,0xb77e24],
  pigpal:[1.07,84,84,86,74,72,66,0xb46733],
  sorcerer:[1.14,64,81,83,98,97,74,0xca3c19],
  moonhunter:[0.99,71,72,91,82,64,56,0x9a7158],
  beamdrake:[1.14,90,101,103,95,76,63,0xb57f31],
  dragonking:[0.96,52,73,76,89,81,53,0xec7407],
  lovegoddess:[0.99,84,81,71,69,46,53,0xb13a40],
  priestess:[1.04,14,60,65,87,94,60,0xcd922f],
  skyvalk:[0.95,84,74,74,74,41,59,0xad4a2a],
  oneeye:[0.96,59,63,83,75,59,57,0xbb5c2b],
  chained:[1.1,95,97,64,67,69,57,0xba742a],
  gunner:[1.1,85,87,84,87,94,70,0xbb6b29],
  summoner:[1.04,86,81,74,88,76,52,0xb67853],
  miasma:[0.82,62,61,64,66,61,62,0x9ea32d],
  flagmaiden:[0.9,70,74,65,71,45,58,0xbb814f],
  bride:[1.1,70,88,88,68,51,50,0x856e75],
  underking:[0.99,28,45,79,71,85,58,0xb27437],
  earthgiant:[0.93,65,77,67,74,74,69,0x83700c],
  beauty:[0.96,41,72,81,84,86,73,0xc17637],
  nightqueen:[0.94,62,71,81,83,75,71,0xc48756],
  tigers:[1.06,64,84,78,82,94,58,0xcc7230],
  whiteunit:[1.2,69,80,81,91,22,30,0xa47b3d],
  scoutunit:[1.24,71,80,97,69,66,52,0xaa8d4e],
  blackunit:[1.01,66,76,73,80,88,62,0x97151b],
  dragonrider:[1.05,88,86,87,71,52,54,0x4458a6],
  songmaid:[0.98,69,79,76,80,75,71,0x1f9096],
  snowhealer:[0.79,70,50,52,65,60,63,0x954c44],
  soulchooser:[1,56,74,82,90,79,51,0xaf8021],
  harvestblade:[1,46,86,88,89,82,69,0xd28115],
  crimsonblade:[1.02,31,85,76,78,92,57,0xb73b3d],
  commander:[1.03,54,66,72,81,86,57,0xb06031],
  heavymech:[1,75,84,82,73,22,51,0xcb892d],
  whitemech:[1.06,67,69,81,73,53,39,0x59838d],
  redmech:[1.06,59,74,89,65,88,46,0xa94326],
  demonblade:[0.92,71,76,54,70,65,51,0xb13231],
  arkprincess:[0.99,67,82,77,61,74,68,0x9c946a],
  chargemage:[1.18,65,94,96,96,95,71,0x732fd1],
  cannon:[1.04,48,73,88,91,86,74,0xbe8434],
  watch:[0.91,59,69,64,55,65,62,0xb9842d],
  skeltower:[0.99,75,85,87,88,88,85,0xa83eb1],
  mandratower:[1.03,67,90,75,77,75,62,0xbc8724],
  speartower:[0.99,77,72,76,85,84,70,0xba6c2f],
  wolftower:[1.12,42,70,92,99,102,69,0xb58443],
  mermtower:[1.07,83,93,91,86,91,73,0x599998],
  hextower:[0.56,37,36,29,34,46,57,0xac35d5],
  magtower:[0.87,65,53,60,59,72,65,0x988e67],
  wartower:[0.89,59,58,67,72,73,64,0xd17b2a],
  doomtower:[0.73,45,61,49,39,60,64,0xc43c06],
  blesstower:[0.96,71,66,64,81,78,63,0x26a1be],
  redtower:[0.88,46,55,61,60,69,57,0xda1822],
  fireball:[0.98,44,56,57,68,57,43,0xf68508],
  thunder:[0.94,34,53,34,77,82,43,0x228bd4],
  bigthunder:[1.01,37,55,80,88,80,58,0xe19c08],
  poison:[1.01,37,58,66,82,80,59,0x887171],
  gust:[1.28,104,111,94,103,108,62,0xc19329],
  impcall:[1,53,77,89,85,59,57,0xda3ca9],
  hellfire:[1.01,58,84,85,90,82,73,0xf43e07],
  whirlwind:[0.93,73,74,68,42,46,59,0x616892],
  bonerite:[0.97,59,77,83,78,83,59,0x2f9846],
  healarrow:[0.98,86,79,50,71,74,47,0xdc5f23],
  judgement:[0.94,60,66,39,43,35,38,0xe19a26],
  portal:[0.94,53,62,75,64,72,67,0xbe2e5c],
  ward:[1.05,62,58,83,77,78,60,0xe49a25],
  flamepillar:[0.92,14,48,80,62,55,38,0xf98c04],
  seal:[0.71,41,55,60,61,62,74,0xcb6a46]
};
function createBoardCompany(tracks){
  // Anatomy, instrument, distinguishing equipment, livery, hair or hide, metal.
  const costumes={
    knight:['man','sword','mantle',0x244dba,0xeaa44b,0xcedaf0],
    archer:['man','longbow','hood',0x507137,0xae733e,0xc49455],
    goblin:['imp','knife','leather',0x99321e,0x8ea332,0x97582e],
    bomb:['rock','ice','fuse',0x77eaff,0x293d63,0x6390b6],
    golem:['giant','fist','lava',0xf77713,0x504038,0x9b7361],
    mermaid:['fish','surf','fins',0x13b3c8,0x1a88ae,0x8bffeb],
    dragon:['wyrm','bite','bat',0x7bbf3b,0x206734,0xc9cd49],
    skeletons:['bone','short','rag',0x25438c,0xf4e5bd,0xb7c9d9],
    valkyrie:['woman','sweep','horns',0xa21e3b,0xb83225,0xf5b84d],
    phoenix:['bird','flare','flame',0xff4115,0xff9222,0xffed72],
    rider:['horse','pike','pennant',0xdb3425,0x482c24,0x9eabb9],
    kraken:['serpent','fang','spine',0x36d8f0,0x186681,0xcd80df],
    skel1:['bone','knife','rag',0x743428,0xe6d3a7,0x92785e],
    spirit:['pixie','star','halo',0x55ccff,0xffeff6,0xd1f5ff],
    demon:['imp','claw','horns',0x8c2144,0x742253,0xec9c43],
    demonform:['devil','inferno','horns',0xb31d36,0x4d1929,0xff8837],
    rideronfoot:['man','pike','visor',0x324481,0x492746,0xe7c174],
    spearimp:['imp','throw','bandana',0xd84520,0x829738,0xc59c6d],
    wolves:['wolf','claw','fur',0x585361,0x464655,0xa1a5b6],
    skel3:['bone','sword','buckler',0xab2639,0xf0e6bd,0xd3ad69],
    harpy:['bird','talon','swift',0xa8202d,0x661229,0xffc28d],
    harpies:['bird','talon','owl',0xffeed0,0xb57526,0xfcd873],
    ranger:['woman','recurve','quiver',0x328036,0xbc5927,0xf0ba47],
    mandrake:['root','cry','leaves',0xaac336,0x844b18,0xf0ad48],
    fairies:['pixie','needle','insect',0x7aba45,0xfbb53d,0xffed83],
    brute:['orc','bar','belt',0x7d3128,0xc7834b,0x989398],
    trident:['man','fork','visor',0x214672,0x473d41,0xe8ba68],
    nightwitch:['raven','wand','witch',0x633fbc,0x18216c,0x93a1f1],
    wargoddess:['robe','sunlance','diadem',0xfff0c1,0xe0a459,0xf6c44e],
    centaur:['centaur','axe','fur',0x903b23,0x6d351d,0xbfc0ca],
    necro:['robe','grimoire','wisps',0x5f297c,0x291836,0x67e599],
    siren:['robe','song','streamer',0x915ac5,0x33254a,0x76e2ef],
    shadow:['man','shuriken','hood',0x353047,0x201a35,0xb1acb0],
    ninjamaster:['man','dual','horns',0xd32540,0x120e21,0xb8b8c5],
    ironwall:['tank','hammer','visor',0x94293c,0x512b27,0x9797aa],
    twinblade:['woman','dual','scarf',0xba283e,0x391925,0xf6cea0],
    selkie:['seal','surge','wave',0x13a5a8,0xdaf0ff,0x56d7ff],
    shieldrider:['horse','sabre','aegis',0xa62126,0xf0dfd0,0xe6b65d],
    firedrake:['drake','breath','bat',0x9e2121,0x872421,0xff8429],
    crimsonqueen:['seat','pyre','diadem',0xcc1132,0x351126,0xffbc44],
    deathmage:['robe','trinity','veil',0x511378,0x27152f,0xd872ff],
    interceptor:['man','pike','plume',0x2743a0,0x243558,0xe4dbac],
    sleeper:['tank','great','ashes',0x20427f,0xefe5ce,0xffca76],
    spiritgirl:['woman','tide','wave',0x7fe9ec,0x254739,0xf5e7ba],
    paladin:['man','thrust','aegis',0xffecd4,0xdba344,0xe8c566],
    pigpal:['boar','snout','ears',0x2363b8,0xed9995,0xebc265],
    sorcerer:['woman','quake','mane',0x3c2433,0xc13e24,0xed6331],
    moonhunter:['moon','moonbow','crescent',0x273caa,0x33135a,0xeee9df],
    beamdrake:['wyrm','ray','feather',0xffefd5,0x1e55aa,0xffce6c],
    dragonking:['wyrm','breath','crown',0x9b1823,0x692020,0xff9d34],
    lovegoddess:['robe','dove','heart',0xf1417b,0xd55d8b,0xffe2bf],
    priestess:['robe','bless','acolytes',0x206346,0x283334,0xe8c576],
    skyvalk:['angel','great','feather',0xb22b48,0xc53d2a,0xffebc7],
    oneeye:['orc','axe','cyclops',0xa02a22,0x985538,0xeabd68],
    chained:['woman','chain','locks',0x314eb5,0xf7cb86,0xbabde6],
    gunner:['man','mortar','beard',0x874629,0xbb5726,0xd9a54e],
    summoner:['man','wand','ritual',0x531e68,0x281529,0xd496ff],
    miasma:['robe','poison','wisps',0x76218e,0x26123d,0x92e73a],
    flagmaiden:['woman','standard','royal',0x104cc7,0xffc661,0xffce6e],
    bride:['robe','skull','veil',0xeee6ff,0x382348,0x62b7e5],
    underking:['tank','curse','spikes',0x511475,0x211a38,0xd9a044],
    earthgiant:['giant','crush','moss',0xa3b43b,0x665146,0xe59c16],
    beauty:['robe','charm','roses',0xf59aab,0xd19967,0xffe1a4],
    nightqueen:['robe','doll','witch',0x683d81,0x412142,0xd8a455],
    tigers:['wolf','leap','stripes',0xe97d24,0xe18a42,0xf4ba72],
    whiteunit:['man','sabre','plume',0xeef6ff,0xb19667,0xb7c5da],
    scoutunit:['drone','gun','lens',0x1c61a5,0x132345,0x6ae7ff],
    blackunit:['giant','press','iron',0xc12d37,0x25283b,0x8e99b2],
    dragonrider:['riding','pike','bat',0x4532a0,0x382465,0xfcc865],
    songmaid:['fish','lyre','fins',0x22a89d,0x1b8069,0xe6be59],
    snowhealer:['robe','heal','bird',0xc32c45,0xe9e4d8,0x8cdfff],
    soulchooser:['robe','scales','veil',0x234638,0x252633,0xecb953],
    harvestblade:['woman','reap','wheat',0xcd771a,0xffdb71,0xffde86],
    crimsonblade:['man','ruby','scarf',0xc1173d,0xe6d8d6,0x83304a],
    commander:['man','horn','ermine',0xbd1831,0xf4cf86,0xf2b44e],
    heavymech:['engine','salvo','royal',0xc31b38,0x193062,0xd5ac45],
    whitemech:['horse','pike','ether',0x13399f,0xe1efff,0xd9eaf6],
    redmech:['machine','pincer','iron',0xd31e2b,0x78212e,0xe5ad59],
    demonblade:['man','inferno','spirit',0x972137,0x301e33,0xf33b3a],
    arkprincess:['robe','astrolabe','diadem',0xe6edff,0xedbc74,0x54d8ff],
    chargemage:['robe','void','cloak',0x283c8b,0xf5e0cf,0xb65bff]
  };
  const pi=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,cap=t=>Math.max(0,Math.min(1,t)),ease=t=>cap(t)**2*(3-2*cap(t));
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],gold=0xf1bb53,silver=0xcadcf7,ink=0x211826,hide=0x663521,skin=0xffc395,white=0xfff1ce;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],at=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const along=(a,b,t)=>at(a,(b[0]-a[0])*t,(b[1]-a[1])*t,(b[2]-a[2])*t);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>mul(a,1/Math.max(.001,Math.sqrt(dot(a,a))));
  const sides=[-1,1],facing=new WeakMap(),slots=new Map();
  const towers=['cannon','watch','skeltower','mandratower','speartower','wolftower','mermtower','hextower','magtower','wartower','doomtower','blesstower','redtower'];
  const keys=[...Object.keys(costumes),...towers];
  for(const k of towers)costumes[k]=['fort',k,'',0x23568f,0x635753,0xb38b52];
  let renderer,bulk=false;
  function ell(p,a,b,c,color,m=.1,type='oval'){
    renderer.add(type,p,[a,0,0],[0,b,0],[0,0,c],color,m);
  }
  const orb=(p,r,c,m=.15)=>ell(p,r,r,r,c,m,bulk?'oval':'pearl');
  function rod(p,q,r,c,m=.1,type='band',depth=r,ref=X){
    const dy=mul(sub(q,p),.5);
    if(dot(dy,dy)<.003)return;
    let normal=cross(ref,dy);
    if(dot(normal,normal)<.001)normal=cross(Y,dy);
    normal=norm(normal);
    renderer.add(type,along(p,q,.5),mul(norm(cross(dy,normal)),r),dy,mul(normal,depth),c,m);
  }
  const tip=(p,q,r,c,m=.62)=>rod(p,q,r,c,m,'horn');
  const box=(p,x,y,z,c,m=.34)=>ell(p,x,y,z,c,m,'block');
  function hoop(p,r,wire,c,axis=Z,n=12){
    const u=mul(norm(cross(axis,axis===Y?X:Y)),r),v=cross(axis,u);
    let a=add(p,u);
    for(let i=1;i<=n;i++){
      const b=add(p,add(mul(u,cos(i*2*pi/n)),mul(v,sin(i*2*pi/n))));
      rod(a,b,wire,c,.86);a=b;
    }
  }
  // Analytic two-link solution with a pole vector for each knee and elbow.
  function ik(a,b,pole,bone){
    const d=sub(b,a),axis=norm(d);
    const height=Math.sqrt(Math.max(.4,bone*bone-dot(d,d)/4));
    return add(along(a,b,.5),mul(norm(sub(pole,mul(axis,dot(axis,pole)))),height));
  }
  function limb(a,j,b,r,c,d,trim,leg){
    rod(a,j,r,c,.33,'mail',r*.95);
    orb(j,r*.89,trim,.66);
    rod(along(j,b,.03),b,r*.93,d,.54,'mail');
    if(!bulk)rod(along(j,b,.19),along(j,b,.31),r*.96,trim,.84);
    if(leg)ell(at(b,0,-.8,r*.5),r*.9,r*.66,r*1.38,d,.4);
    else orb(b,r*.85,d,.36);
  }
  function cloth(p,width,length,back,color,edge,phase,power){
    // Four panels, each hanging from the previous seam. Fabric lags at the hem.
    let a=p;
    for(let i=1;i<=4;i++){
      const b=at(a,sin(phase-i*.67)*power*i*.54,-length/4, -back*.25+cos(phase*.71-i*.84)*power*1.6);
      const r=width*(.62+i*.1);
      const before=width*(.52+i*.1);
      // Overlap pleats along the drape. The piping follows the same moving seams.
      const hem=at(b,0,.35,-2.3);
      rod(at(a,0,.5,-2.3),hem,r*.55,color,.24,'mail',2.8);
      for(const s of sides){
        const top=at(a,s*before*.67,.75,-.5),bottom=at(b,s*r*.67,0,-.5);
        rod(top,bottom,r*.46,color,.27,'mail',2.8);
        rod(at(a,s*before,0,-2),at(b,s*r,0,-2),1.05,edge,.55);
        if(!bulk)rod(at(a,s*before*.43,0,-3.1),at(b,s*r*.43,0,-3.1),.78,edge,.42);
        if(i<=2)rod(at(a,s*(i===1?0:4),0,-4.8),at(b,s*(i===1?4:0),0,-4.8),1.1,edge,.59);
      }
      if(i===4)rod(at(b,-r,0,0),at(b,r,0,0),1.12,edge,.7);
      a=b;
    }
  }
  function wing(root,s,len,phase,color,edge,bat,hit){
    const up=.29+.73*sin(phase)-.38*hit,fold=.23+.69*sin(phase-1.07);
    const elbow=at(root,s*.39*len*cos(up),.39*len*sin(up),.08*len);
    const wrist=at(elbow,s*.34*len*cos(fold),.34*len*sin(fold),-.145*len);
    const finger=at(wrist,s*.27*len*cos(fold-.26),.27*len*sin(fold-.26),-.27*len);
    rod(root,elbow,3.4,color,.51);rod(elbow,wrist,2.9,color,.58);tip(wrist,finger,2.8,edge);
    for(let i=0;i<9;i++){
      const u=i/8,a=u<.49?along(root,elbow,2*u):along(elbow,wrist,(u-.49)/.51);
      const p=phase-1.28-.48*u,L=len*(.39+.2*sin(u*2.9));
      const end=at(a,s*len*(.06+.26*u),(.27*sin(p)-.12)*L,-L*(1-.28*u));
      const bend=at(along(a,end,.56),0,cos(p)*4,0);
      const w=len*(bat?.097:.079);
      rod(a,bend,w,bat?(i%4?color:edge):i%2?color:edge,.29,'mail',1.7);
      rod(bend,end,w*.85,i%3?color:edge,.54,bat?'blade':'horn',1.05);
      if(!bulk&&i%2===0)rod(at(a,0,1,0),at(end,0,1,0),bat?1.3:.8,edge,.74);
      if(bat&&i%4===0)tip(at(end,0,0,6),at(end,2*s,1,-9),2.9,edge);
    }
  }
  function standard(p,dir,width,height,color,phase){
    let last=p;
    for(let i=1;i<=6;i++){
      const q=at(p,dir*width*i/6,2*sin(phase-i*.8),5*sin(phase-i*.88)-i*2.8);
      const end=i===6?height*.79:height;
      rod(at(last,0,-end/2,0),at(q,0,-end/2,0),end*.52,color,.19,'block',.97,Y);
      rod(last,q,.96,gold,.85);rod(at(last,0,-end,0),at(q,0,-end,0),1,gold,.85);
      if(i===3){ell(at(q,0,-height/2,0),4,7,1.4,gold,.98,'blade');}
      last=q;
    }
  }
  function face(p,kind,hat,hair,clothColor,armor,lean,turn){
    const skull=kind==='bone',monster=kind==='imp'||kind==='orc',femme=['woman','angel','robe','moon','pixie','seat','fish'].includes(kind);
    const helm=['visor','horns','spikes','plume'].includes(hat)||kind==='tank',r=monster?14:11.7;
    const color=helm?armor:skull?hair:monster?hair:skin;
    const pt=(x,y,z)=>at(p,x*cos(turn)+z*sin(turn),y-z*sin(lean),z*cos(turn)-x*sin(turn)+y*sin(lean));
    ell(p,r,r*1.09,r,color,helm?.84:.15,'pearl');
    ell(pt(0,-5,r*.55),r*.74,r*.61,r*.55,helm?ink:color,.19);
    if(!skull){
      ell(pt(0,4,-3),r*1.11,r*.99,r,hat==='hood'?clothColor:helm?armor:hair,helm?.74:.24,'pearl');
      if(hat==='hood'||hat==='veil')ell(pt(0,5,-7),r*1.24,r*1.18,r,clothColor,.19);
      if(hat==='hood'){
        tip(pt(0,8,-9),pt(0,1,-25),9,clothColor,.15);
        rod(pt(-7,9,-14),pt(-9,21,-19),1.25,gold,.64);
        tip(pt(-9,13,-16),pt(-11,25,-23),3.2,white);
      }else if(!helm&&!monster&&hat!=='veil'){
        for(let i=-2;i<=2;i++){
          const x=i*4.5,z=abs(i)*1.6;
          tip(pt(x,10,-7+z),pt(x*1.45-3,-8-z*1.4,-18+z),5.8,hair,.34);
          if(!bulk)tip(pt(x,10,3-z),pt(x*1.2+3,3+z,14-z),4.9,hair,.22);
        }
      }else if(monster){
        for(let j=-1;j<=1;j++)tip(pt(j*3,8,-6),pt(j*4,19-j*j*4,-12),3.5,hat==='bandana'?clothColor:hide);
      }
      if(hat==='witch'){ell(pt(0,6,0),22,2,20,clothColor,.23);tip(pt(0,6,0),pt(4,29,-11),11,clothColor,.19)}
      if(helm||hat==='diadem'||hat==='royal'||hat==='bandana'||hat==='aegis'){
        ell(pt(0,4,0),r*1.11,2,r*1.09,hat==='bandana'?clothColor:gold,.78,'band');
        if(helm)tip(pt(0,11,0),pt(1,19,-17),5,clothColor);
        orb(pt(0,4,r),2.25,clothColor,.92);
      }
    }
    for(const s of sides){
      if(helm||hat==='aegis')ell(pt(s*r*.82,-3,3),3,8.3,6,armor,.83,'mail');
      if(hat==='horns'||hat==='spikes'||kind==='devil')tip(pt(s*r*.71,6,0),pt(s*(r+7),22,-5),4,gold);
      if(monster)tip(pt(s*10,0,0),pt(s*25,7,-4),6,hair,.14);
      if(hat!=='cyclops'){
        ell(pt(s*r*.41,-1,r*.91),skull?3.9:3,skull?4:1.95,1.65,ink);
        orb(pt(s*r*.41,-1,r*1.015),skull?1.4:1.03,skull||monster?0xff6633:0x8cf7ff,1.2);
      }
      if(femme||hat==='mane'||hat==='scarf'||hat==='ermine'){
        const a=pt(8*s,6,-3),b=pt(13*s,-9,-12),c=pt(10*s+3*turn,-21,-18);
        rod(a,b,6,hair,.22,'oval');tip(b,c,5.8,hair,.26);
        tip(pt(s*4,12,4),pt(s*11,1,9),5,hair,.18);
      }
      if(monster||skull)tip(pt(s*5,-11,11),pt(s*6,-6,12),1.8,white);
    }
    if(hat==='cyclops'){orb(pt(0,0,r),5,ink);orb(pt(0,0,r+2),3,0xff5427,1.1)}
    if(hat==='beard')tip(pt(0,-7,8),pt(0,-23,10),9,hair,.18);
    if(hat==='diadem'||hat==='spikes'||hat==='roses')for(let i=-2;i<=2;i++){
      const a=pt(i*4,8,6-abs(i));
      if(hat==='roses')orb(a,3.6,clothColor,.3);else tip(a,at(a,i*1.1,10-abs(i)*2,1),2.9,gold);
    }
  }
  const archery=['longbow','recurve','moonbow'],polearms=['pike','needle','throw','fork','sunlance'];
  function weapon(p,u,tool,armor,color,side,f){
    const {wind,hit,beat,t,recover}=f;
    const end=d=>add(p,mul(u,d)),gem=tool==='void'?0xce6bff:tool==='star'?0x8cffff:armor;
    if(['fist','press','snout','quake','crush','claw','leap','talon'].includes(tool))return;
    if(tool==='bar'){
      rod(end(-35),end(35),3.3,hide);
      for(const s of sides){
        rod(end(14*s),end(33*s),7,armor,.8,'mail');
        for(let j=0;j<5;j++){
          const theta=j*2*pi/5+t*.93,a=end((19+7*(j%2))*s);
          tip(a,at(a,0,14*sin(theta),14*cos(theta)),4,silver);
        }
        tip(end(32*s),end(42*s),6,silver);
      }
    }else if(tool==='hammer'||tool==='axe'){
      rod(end(-19),end(44),2.8,hide);rod(end(33),end(41),3.8,gold,.83);
      const a=end(46);
      if(tool==='axe')for(const s of sides)rod(at(a,s*4,-5,-4),at(a,s*16,5,6),8,armor,.93,'blade',2,Y);
      else{
        box(a,15,11,10,armor,.82);
        for(const s of sides)box(at(a,s*10,0,0),2,12,11,gold,.92);
        for(const s of sides){orb(at(a,0,0,s*10),5,gold,.8);orb(at(a,0,0,s*13),2.5,color,.74)}
      }
    }else if(polearms.includes(tool)||tool==='standard'){
      const n=tool==='pike'?69:tool==='needle'?36:50;
      if(tool==='throw'&&hit>.57)return;
      rod(end(-29),end(n),1.73,tool==='standard'?gold:hide,.47);
      rod(end(n-10),end(n),2.28,gold,.7);
      rod(end(n-1),end(n+14),4.1,tool==='sunlance'?gold:silver,.95,'blade',1.9);
      if(tool==='standard')standard(end(n),-1,43,28,color,t*6);
      if(tool==='fork')for(const s of sides){rod(end(n-13),at(end(n-4),s*9,0,0),2.3,gold);tip(at(end(n-4),s*9,0,0),at(end(n+11),s*9,0,0),3,gold)}
    }else if(['sword','thrust','sweep','short','knife','great','sabre','dual','ruby','reap','inferno'].includes(tool)){
      const blade=tool==='ruby'||tool==='inferno'?0xf43051:tool==='reap'?gold:silver;
      const n=tool==='great'?57:tool==='knife'?20:tool==='short'?30:43;
      const lateral=norm(cross(u,abs(u[2])>.74?Y:Z));
      rod(end(-8),end(6),2.22,hide,.34);orb(end(-7),3.1,gold,.86);
      rod(add(end(6),mul(lateral,-9)),add(end(6),mul(lateral,9)),2,gold,.8);
      rod(end(7),end(n+7),n*.086,blade,.97,'blade',2,lateral);
      if(!bulk)rod(end(8),end(n*.8),1.2,white,.89);
    }else if(tool==='chain'){
      let last=p;
      for(let j=1;j<7;j++){
        const q=at(end(j*5.4),0,-(1-hit)*j*j*.48,0);rod(last,q,1.24,silver,.93);last=q;
      }
      box(last,6,7,6,armor,.8);orb(at(last,0,1,4),4,color,.8);
    }else if(tool==='mortar'||tool==='gun'||tool==='horn'){
      const n=30-9*hit;
      if(tool==='horn'){rod(end(-10),end(18),2.8,gold,.91);tip(end(n),end(11),10,gold,.82)}
      else {rod(end(n),end(-8),10,ink,.8,'mail');rod(end(9),end(6),9.3,gold,.82)}
      rod(end(n+1),end(n-3),10,gold,.86);rod(end(n+2),end(n+1),7,ink);
      if(hit>.71&&tool==='mortar')orb(end(n+3),6*hit,0xffac43,1.2);
    }else if(tool==='shuriken'){
      for(const s of sides)rod(at(p,0,-9,s*9),at(p,0,9,-s*9),2.5,silver,.9,'blade');
    }else if(tool==='scales'){
      rod(end(-18),end(30),1.5,gold,.7);const a=end(29);
      rod(at(a,-20,0,0),at(a,20,0,0),1.2,gold,.76);
      for(const s of sides){const b=at(a,s*19,-17+s*beat*5,0);rod(at(a,s*19,0,0),b,.83,gold);ell(b,9,3,9,gold,.86)}
    }else if(tool==='pincer'){
      orb(p,10,ink,.8);
      for(const s of sides){
        const joint=at(p,s*(14+7*wind-5*hit),3,14);
        rod(p,joint,7,color,.9,'mail');tip(joint,at(p,s*(9+12*wind-8*hit),1,32),7.6,color,.9);
        orb(joint,3.4,gold,.9);
      }
    }else if(tool==='lyre'){
      for(const s of sides){
        const a=at(p,12*s,16,0);
        rod(p,a,3.4,gold,.86);tip(a,at(a,-3*s,10,1),3.8,gold);
      }
      rod(at(p,-12,16,0),at(p,12,16,0),1.6,gold);
      for(let i=-2;i<=2;i++)rod(at(p,i*2,2,0),at(p,i*4,16,hit*3*sin(i+5*t)),.55,white);
    }else if(tool==='grimoire'){
      for(const s of sides){
        const a=at(p,12*s,4+wind*7,0);
        rod(p,a,8,0x5f2839,.37,'block',2,Z);rod(at(p,0,1.5,0),at(a,0,1.5,0),7,white,.27,'block',1.8,Z);
        orb(at(p,s*10,13+7*sin(t*4+s),2),3.6,0x92f887,1.12);
      }
    }else if(tool==='doll'){
      ell(p,6,9,6,hide);const a=at(p,0,10,0);orb(a,8,0xd79052);
      for(const s of sides){orb(at(a,s*6,6,0),3.5,hide);orb(at(a,s*3,0,7),1.6,ink);orb(at(p,s*7,1+wind*5,0),4,hide)}
    }else if(tool==='dove'){
      orb(p,6,white);tip(p,at(p,0,4,11),3,gold);
      for(const s of sides)wing(p,s,18,t*10,white,white,false,wind);
    }else{
      const n=tool==='astrolabe'||tool==='charm'||tool==='pyre'||tool==='trinity'||tool==='void'||tool==='skull'?11:26;
      if(n>12)rod(end(-26),end(26),1.74,gold,.7);
      const a=end(n);
      if(tool==='astrolabe'||tool==='heal'||tool==='bless'){
        hoop(a,10.8,1.16,gold,Z);hoop(a,10.8,1,gold,X);
        if(tool==='astrolabe')orb(at(a,11*cos(3*t),11*sin(3*t)),1.9,white,1.12);
      }
      if(tool==='trinity')for(const s of sides)orb(at(a,13*s,6*sin(t*3+s),s*6),5,gem,1.1);
      if(tool==='skull')face(a,'bone','',white,ink,silver,0,0);
      else orb(a,5.9+wind*2+hit-recover,tool==='pyre'?0xff4924:gem,1.06);
    }
  }
  function riderBase(kind,color,armor,f){
    const {phase,pace,hit,wind,beat}=f;
    const lift=pace*4*sin(phase-.85),root=[0,42+lift,0],seal=kind==='seal';
    ell(root,16,16,35,color,.32,'pearl');
    rod(at(root,0,1,16),at(root,0,17+wind*6,30),11,color,.4,'mail');
    const head=at(root,0,20+wind*6-hit*6,35);
    ell(head,9,12,16,color,.32,'pearl');ell(at(head,0,-5,13),8,7,9,seal?color:hide,.12);
    for(const s of sides){
      tip(at(head,s*5,9,-4),at(head,s*9,19,-7),3.7,armor);
      orb(at(head,7*s,2,7),1.9,ink);
      if(seal){rod(at(root,s*11,-4,3),at(root,24*s,-15,18+beat*6),6,armor,.32,'blade');continue}
      for(const j of sides){
        const p=phase+(s>0?pi:0)+j*.91;
        const hip=at(root,s*9,-3,j*21);
        const foot=[s*9,5+pace*12*Math.max(0,cos(p)),j*21+pace*13*sin(p)];
        const knee=ik(hip,foot,[0,0,j],21);
        limb(hip,knee,foot,4.7,color,hide,armor,true);
      }
    }
    if(seal)ell([0,15,0],23,11,38,0x2575b7,.64);
    else {ell(at(root,0,12,-3),16,5,19,hide);tip(at(root,0,6,-29),at(root,beat*6,-12,-52),8,ink,.17)}
    return at(root,0,16,0);
  }
  function human(name,spec,f,mass,mounted){
    const [kind,tool,hat,color,hair,armor]=spec;
    const {wind,hit,recover,phase,pace,t,beat,pose,turn,angle}=f;
    const big=kind==='tank'||kind==='orc',imp=kind==='imp',thin=kind==='bone';
    const robed=kind==='robe'||kind==='seat',flying=kind==='angel'||kind==='pixie'||kind==='devil';
    const riding=mounted||['horse','centaur','seal'].includes(kind);
    const archer=archery.includes(tool),spear=polearms.includes(tool),great=tool==='hammer'||tool==='great'||tool==='axe'||tool==='bar';
    const stride=sin(phase)*pace,step=cos(phase)*pace,braced=wind+hit;
    const flank=name==='shadow'||name==='twinblade',quake=tool==='quake';
    const chant=robed?sin(t*2.15+mass*14):0;
    const hipHeight=imp?28:big?33:39;
    const up=hipHeight+pace*(1-cos(phase*2))*(thin?1.05:flank?2.7:big?1.35:1.8)
      -wind*(great?7:4)-hit*(big?6:2)-pose*14+1.5*chant-(flank?6*pace:0)
      -(quake?6+hit*13:0)+(name==='oneeye'?15*wind:0);
    const hip=mounted||(riding?riderBase(kind,hair,armor,f):[step*2.3,up,hit*3]);
    const yaw=.15*stride+turn*.14+(archer?-1.12:great?.56:.41)*wind-(archer?.92:tool==='sweep'?1.35:.59)*hit+.15*recover;
    const lean=pace*(flank?.47:imp?.41:great?.21:robed?.045:.15)+.22*hit-.14*wind+.49*pose
      +(quake?.38+hit*.58:0)+(archer?.095:0)+(!riding?.026*beat:0);
    const chest=at(hip,step*1.5,(imp?16:big?21:22)*cos(lean),lean*22);
    const thick=(big?18:imp?12:thin?8:12)*mass;
    const metal=thin?hair:big||['visor','horns','aegis','royal','plume','spikes'].includes(hat)?armor:color;
    const shield=['buckler','aegis','horns'].includes(hat)&&name!=='ninjamaster'&&kind!=='devil'&&!imp;
    const dual=tool==='dual',fist=imp||kind==='orc'||kind==='machine';
    const part=(x,y,z)=>at(chest,x*cos(yaw)+sin(yaw)*z,y,z*cos(yaw)-x*sin(yaw));
    if(kind==='seat'){
      box([0,19,0],21,8,15,gold);box([0,43,-13],18,27,5,color);
      for(const s of sides)rod([s*18,1,-14],[s*20,82,-11],3,gold,.93);
    }
    if(kind==='moon')hoop([0,38,-7],42,3.4,gold,Z,20);
    if(['halo','heart','wheat'].includes(hat))hoop(at(chest,0,9,-9),27,1.7,gold);
    if(kind==='fish'){
      let a=hip;for(let i=1;i<7;i++){
        const b=at(a,4*sin(phase-i*.61),i<4?-8:0,-6);
        rod(a,b,13-i,color,.63,'mail');a=b;
      }
      for(const s of sides)tip(a,at(a,16*s,8+beat*6,-12),6,armor);
    }else if(robed){
      rod([0,3+pace,0],at(hip,0,6,1),24*mass,color,.22,'mail');
      for(let i=0;i<8;i++){
        const a=i*pi/4+chant*.08+wind*.26-hit*.18;
        const q=[sin(a)*22+2*step,3+pace*(2+sin(a+phase*2)*2)+3*wind,cos(a)*21-pace*4];
        rod(q,at(hip,11*sin(a),5,10*cos(a)),i%2?3.8:1.29,i%2?color:gold,.38,'mail');
      }
      ell([step,4,0],24*mass,1.56,23*mass,gold,.67,'band');
    }else if(!riding||kind!=='centaur'){
      for(const s of sides){
        const p=phase+(s>0?pi:0),swing=Math.max(0,cos(p)),front=s===1;
        const plant=cap(braced+.6*recover);
        const a=at(hip,s*(big?9:6),0,0);
        const strideLength=Math.min(big?10:thin?9:13,f.reach);
        const ankle=riding?at(hip,s*17,-24,8):[s*((big?10:6.5)+plant*4),4.5+pace*(imp?10:8)*swing*swing+pose*(front?1:9),s*plant*10+Math.asin(.94*sin(p))*.84*pace*strideLength];
        const knee=ik(a,ankle,[s*(riding?.36:.09),0,1],(hipHeight-2)*.51);
        limb(a,knee,ankle,thin?3.2:big?8:5.6,thin?hair:ink,thin?hair:big?metal:hide,thin?armor:gold,true);
      }
    }
    if(!imp&&!thin&&!['seat','fish','pixie','machine'].includes(kind)&&(!archer||hat==='hood')&&!quake){
      cloth(part(0,7,-9),thick+2,robed?39:hat==='scarf'?13:riding?18:21,11+pace*12,color,hat==='ermine'?white:gold,t*4+phase*.43,.54+pace*.68);
    }
    if(flying)for(const s of sides)wing(part(s*6,7,-8),s,kind==='pixie'?39:57,t*(kind==='pixie'?13:6),armor,white,kind==='devil',hit);
    rod(part(0,6,0),hip,thick,metal,big?.76:.39,'mail',thick*.76);
    ell(hip,thick,6,thick*.81,hide,.4,'band');
    ell(part(0,-15,1),thick*1.06,2.2,thick*.9,gold,.83,'band');
    ell(part(0,0,1),thick*1.16,12,thick*.95,metal,.52,'pearl');
    orb(part(0,2,thick*.95),3.8,gold,.8);orb(part(0,2,thick+2),2.4,color,.83);
    face(at(chest,0,17,lean*6),kind,hat,hair,color,armor,.22*hit-.15*wind+.11*step,-yaw*.44);
    if(imp){
      ell(part(0,23,0),15,3,14,hat==='bandana'?color:hide,.42,'band');
      for(const s of sides)tip(part(8*s,11,5),part(s*9,16,18),2.7,white);
    }
    if(thin&&hat==='rag'){
      cloth(part(0,6,-7),11,16,10+5*pace,color,gold,t*5+phase*.55,.69);
      ell(part(0,24,0),12,2,12,gold,.8,'band');
    }
    if(archer){
      rod(part(-10,-12,-12),part(8,13,-14),5,hide,.29,'mail');
      for(let j=0;j<3;j++)tip(part(6+j*2,10,-14),part(9+4*j,20+j*2,-17),2.45,white);
    }
    if(quake||hat==='streamer'||hat==='spirit'||hat==='wisps'||hat==='wave'||hat==='locks'){
      const trail=hat==='wave'?0x55ecff:hat==='spirit'?0xf03547:hat==='wisps'?0x9dfb8a:hair;
      for(const s of sides){
        let p=part(s*6,18,-6);
        for(let j=0;j<6;j++){
          const a=t*3.5-.76*j+s+hit;
          const q=at(p,s*(3+cos(a)*4),sin(a)*5-2.6,-4-2*pace);
          rod(p,q,(quake?6:4)-.44*j,trail,.45,'mail');p=q;
        }
        tip(p,at(p,s*6,7,-6),3,trail);
      }
    }
    if(hat==='bird'||hat==='acolytes'||hat==='roses'||name==='lovegoddess'){
      const c=hat==='roses'?0xf24d79:hat==='acolytes'?0xf8d259:white;
      for(const s of sides){
        const a=part(s*(21+wind*12),hat==='acolytes'?-25:13+beat*6+s*5,2+hit*21);
        if(hat==='acolytes'){tip(at(a,0,-16,0),a,8,0x225647);orb(a,6,gold,.81)}
        else if(hat==='roses'||name==='lovegoddess')for(let j=0;j<4;j++)orb(at(a,3*sin(1.57*j+t),3*cos(1.57*j+t),0),2.8,c);
        else {orb(a,4,white);for(const dir of sides)tip(a,at(a,dir*9,9*sin(t*12),0),4,c)}
      }
    }
    if(hat==='scarf'||hat==='plume')cloth(part(0,14,-9),3.6,6,31,color,color,phase+2,1.52);
    if(hat==='pennant')standard(part(4,39,-5),1,31,14,color,phase);
    if(hat==='pennant')rod(part(4,0,-5),part(4,40,-5),1.42,gold,.83);
    const palm=archer?at(chest,18-12*braced,1+braced*8,12+24*braced):null;
    const draw=archer?at(chest,-9+15*braced,-7+16*braced,6-11*wind-21*hit+stride*7):null;
    const load=great?part(-6*wind,5+21*wind-8*hit,18+10*hit):null;
    const pitch=angle*.42;
    for(const s of sides){
      const active=s<0||dual;
      const shoulder=part(s*thick,4,0);
      const swing=active?hit:dual?recover:0;
      let hand=part(s*(thick+4),-15+2*step,5-s*stride*11);
      let u=norm([s*.23,-.77,.62]);
      if(quake){
        hand=at(chest,s*(18+wind*9),-19+wind*32-hit*11,8+hit*15);
        for(let n=-1;n<=1;n++)tip(hand,at(hand,n*3,-4,10),2.1,skin);
      }else if(tool==='bar'){
        u=X;hand=part(s*12,9+wind*13-hit*17,15-21*wind+11*hit);
      }else if(tool==='lyre'){
        hand=part(s*6,-4+6*wind,s>0?16-5*hit:17);if(s>0)hand[0]-=12*hit;
      }else if(tool==='horn'&&active){
        hand=part(-5,2+9*braced,12+6*wind);u=norm([.08,.55-.47*braced,1]);
      }else if(tool==='mortar'){
        hand=part(-10+s*4,-2+6*wind,16+s*7-7*hit);u=norm([0,.65+.36*wind,1]);
      }else if(tool==='pincer'){
        hand=part(s*(thick+5+7*wind),-7+hit*11,15+hit*18-15*wind);
        if(!active)weapon(hand,u,tool,armor,color,s,f);
      }else if(archer)hand=s===1?palm:draw;
      else if(great){
        u=norm([-.19,.95+.18*wind-1.17*hit-pose*2,.24-1.2*wind+.89*hit]);
        hand=add(load,mul(u,s*4.2));
      }else if(active){
        if(spear){
          hand=part(s*(thick+2),-4+7*wind,9+18*hit-13*wind-s*stride*5);
          u=norm([s*.08,.06+.9*pace*(riding?.18:1)+wind*(tool==='throw'?1:.12)+pitch,.95-.73*wind*(tool==='throw'?1:0)]);
        }else if(['sword','thrust','sweep','short','knife','dual','sabre','ruby','inferno','reap'].includes(tool)){
          const arc=dual&&s>0?recover:swing;
          hand=part(s*(thick+4+wind*7-arc*14),-11+wind*22+arc*9,7+22*arc-stride*s*6);
          const sweep=tool==='sweep'||tool==='reap';
          u=norm([s*(.23+.59*wind-(sweep?1.11:.56)*arc),.36-1.26*pace+wind*.88-.45*arc+pitch*arc,.79-.56*wind+.29*arc]);
        }else if(tool==='standard'){
          hand=part(s*14,-6+hit*13,7+hit*21);u=norm([-.08,1,-pace*.52+hit*.65]);
        }else if(fist||tool==='chain'||tool==='shuriken'){
          hand=part(s*15,1+9*wind-6*hit,10+19*hit-10*wind-9*stride*s);
          u=norm([s*.47,wind*.63-.2,1]);
        }else{
          hand=part(s*15,-4+16*wind+9*hit,12+11*hit+stride*4);
          u=norm([s*.11,.83-.55*hit,.21+hit*.62]);
        }
      }else if(shield){
        hand=part(17,0,15+6*wind);
        for(const [dz,r,c] of [[0,19,armor],[2,16,color],[3,12,armor],[4,9,color],[5,4,gold]])ell(at(hand,0,0,dz),r*.82,r,2.5,c,.75);
      }else if(robed){
        const circle=hat==='wisps'||hat==='veil'||hat==='cloak',angle=t*2+wind*2;
        hand=part(s*(19+wind*9)+(circle?8*cos(angle):0),-4+13*hit+chant*4+(circle?8*sin(angle):0),11+hit*10);
      }
      const elbow=ik(shoulder,hand,[s*.43,-1,-.6],16.5);
      limb(shoulder,elbow,hand,thin?3:big?7:4.8,metal,thin?hair:big?armor:hide,gold,false);
      ell(shoulder,big?11:7,big?9:5,8,imp?hide:armor,.72,'mail');
      if(!thin&&!imp&&!robed){
        ell(at(shoulder,s*1.5,-2,0),big?12:8,big?3:2,9,gold,.79,'band');
        ell(at(shoulder,s*1.5,2,0),big?11:8,big?8:5.4,9,armor,.88,'pearl');
      }
      if(!archer&&active)weapon(tool==='bar'?at(hand,12,0,0):hand,u,tool,armor,color,s,f);
    }
    if(archer){
      const span=tool==='moonbow'?35:tool==='recurve'?24:29;
      const nock=along(at(palm,0,0,-9),draw,ease((wind-.1)/.54));
      for(const s of sides){
        const bend=at(palm,s*pace*9,s*span*.66,4);
        const end=at(palm,s*pace*12,s*span,-10-6*wind);
        rod(palm,bend,2.2,armor,.67);tip(bend,end,2.4,armor);rod(end,nock,.64,white,.6);
      }
      if(wind>.04){
        const point=at(palm,0,pitch*11,16);
        rod(nock,point,.94,white);tip(point,at(point,0,0,6),2.3,silver);
      }
    }
  }
  function monster(name,spec,f,mass){
    const [kind,tool,hat,color,hair,metal]=spec,{t,pace,wind,hit,phase,beat}=f;
    if(kind==='rock'){
      const a=[0,29,0];
      ell(a,26,26,26,hair,.67,'stone');
      for(let i=0;i<13;i++){
        const rad=phase*.7+2*pi*i/13,r=17+7*sin(i*3.7),v=[18*sin(i*3),r*cos(rad),r*sin(rad)];
        orb(add(a,v),10,metal,.43);tip(add(a,v),add(a,mul(v,1.5+wind)),5,color,1.1);
      }return;
    }
    if(kind==='root'){
      const p=[0,34+pace*9*abs(sin(phase))-7*wind,0];ell(p,21,26,19,hair,.24);
      for(let i=0;i<7;i++){
        const a=i*pi*2/7;tip(p,[cos(a)*26,4,22*sin(a)],7,metal);
        rod(at(p,0,15,0),at(p,31*cos(a),48+beat*9+wind*14,30*sin(a)),11,color,.35,'blade',3);
      }
      for(const s of sides){
        orb(at(p,10*s,9,15),3.2,ink);
        const a=at(p,s*23,6+wind*12,2),b=at(p,s*27,17+wind*19,6);
        rod(p,a,7,hair,.38,'mail');tip(a,b,5,hair);
      }
      ell(at(p,0,-3,17),9,6+wind*9,5,ink);return;
    }
    if(kind==='giant'||kind==='brute'||kind==='wolf'){
      const cat=kind==='wolf',stride=pace*sin(phase),spring=pace*abs(cos(phase));
      const hip=[2*stride,33+spring*4-wind*5,0],chest=at(hip,-hit*6,21-pace*6-hit*6,9+hit*12);
      const r=(cat?19:25)*mass;
      ell(hip,15,12,12,hair,.24);ell(chest,r,22,18,hair,.42,'stone');
      ell(at(chest,0,0,15),10,13,4,metal,.59,'stone');
      const head=at(chest,0,cat?13:16,14);
      orb(head,12,hair,.27);
      const glow=hat==='iron'?0xfe1925:hat==='moss'?0xace341:0xff7210;
      if(!cat){
        // The plated back is most visible when marching towards the enemy.
        for(let j=0;j<3;j++){
          const a=at(chest,0,12-j*9,-14);
          ell(a,16-j*2,6,7,j===1?metal:hair,.47,'stone');
          if(hat==='iron')tip(a,at(a,0,10,-16),5,metal);
          else rod(at(a,-10+3*j,-2,-5),at(a,11-2*j,4,-5),1.8,glow,1.17);
        }
        orb(at(chest,0,3,19),5,glow,1.2);
      }
      for(const s of sides){
        tip(at(head,s*7,6,0),at(head,s*12,cat?22:13,0),4,hair);
        orb(at(head,4.8*s,1,11),2.1,hat==='moss'?0xfeef59:0xff4515,1.2);
        const from=at(hip,9*s,0,0);
        const foot=[s*12,6+pace*9*Math.max(0,s*cos(phase)),s*stride*10+hit*6*s];
        limb(from,ik(from,foot,[s*.25,0,1],15),foot,cat?8:11,hair,hair,metal,true);
        const act=tool==='quake'?1:s===-1?1:.14;
        const shoulder=at(chest,s*r,-1,-s*12*(hit-wind));
        const fist=at(hip,s*(r+6-11*hit*act),-13+act*(wind*36+hit*20)+5*s*stride,19-s*stride*12+act*(34*hit-21*wind));
        limb(shoulder,ik(shoulder,fist,[s,-.28,-1],25),fist,cat?8:12,hair,hair,metal,false);
        ell(shoulder,15,16,16,hat==='moss'?color:hair,.44,'stone');
        ell(fist,cat?8:15,cat?9:14,15,hair,.51,'stone');
        if(cat){
          for(let j=0;j<3;j++){
            const a=at(chest,s*(r-4),11-j*7,-5);
            tip(a,at(a,7*s,5,-14),5,hat==='stripes'?ink:metal);
          }
          tip(at(head,4*s,-2,13),at(head,5*s,-12,14),2,white);
        }else if(hat==='moss'){
          for(let j=0;j<4;j++)orb(at(shoulder,s*(j-2)*4,9,5*(j-2)),6.2,j%2?0x617933:0x8b9b44,.11);
        }else{
          ell(at(fist,0,4,0),15,3.2,15,hat==='iron'?metal:glow,hat==='iron'?.85:1.04,'band');
        }
        for(let i=-1;i<=1;i++){
          ell(at(fist,i*6,0,9),4.8,9,7,hair,.46,'stone');
          if(cat)tip(at(fist,i*5,0,11),at(fist,i*6,-6,22),2.4,white);
          tip(at(shoulder,0,11,i*6),at(shoulder,s*9,21,i*7),4.4,metal);
        }
      }
      if(cat)ell(at(head,0,-5,10),6,6,9,ink);
      return;
    }
    if(kind==='boar'){
      const a=[0,31+5*pace*sin(phase),14*hit];
      ell(a,21,19,29,hair,.2,'pearl');const p=at(a,0,6-8*hit,19);
      orb(p,20,hair);ell(at(p,0,10,-2),22,14,20,color,.64);ell(at(p,0,-2,18),10,6,6,0xea6969);
      ell(at(a,0,15,-7),19,4,19,0x233994,.57,'band');
      for(const s of sides){
        orb(at(a,s*15,8,-6),5,gold,.76);
        orb(at(p,s*9,5,16),2.6,ink);tip(at(p,14*s,8,0),at(p,31*s,22+4*beat,0),7.5,hair);
        for(const i of sides){
          const b=at(a,s*11,-7,i*16),q=at(b,0,-17+6*pace*Math.max(0,cos(phase+s*i)),s*i*8*sin(phase)*pace);
          rod(b,q,5,hair);orb(q,4,hide);
        }
      }return;
    }
    // Distributed spine: waves travel from the shoulders into the tail.
    const bird=kind==='bird'||kind==='raven',serpent=kind==='serpent',land=kind==='drake';
    const stroke=t*({dragonking:3.72,phoenix:4.5,beamdrake:4.29,harpy:8.4,harpies:7.3}[name]||5.28)+phase*.045;
    const root=[0,(land?29:38)+(land?3*abs(sin(phase)):6*sin(stroke-1))+wind*8-hit*7,hit*12];
    const center=serpent?at(root,0,-23,0):root;
    ell(center,bird?12:18,bird?18:15,22,hair,.42,'pearl');
    let p=center;
    for(let i=1;i<=9;i++){
      const q=at(p,5*sin(stroke*.74-i*.54),i<4?-3:2+1.8*sin(stroke-i),-6);
      rod(p,q,12-i,i%2?hair:color,.59,'mail');p=q;
      if(bird&&i>4)tip(p,at(p,8*sin(i*2),-19,-15),4,i%2?metal:color);
    }
    p=center;
    const links=serpent?9:bird?3:5;
    for(let j=1;j<=links;j++){
      const a=j/links;
      const q=at(p,(serpent?6:1)*sin(t*3-a*4),serpent?6:(land?2:3)+wind-hit*3,4+hit*2);
      rod(p,q,12-4*a,hair,.4,'mail');
      if(!bird)tip(q,at(q,0,14,-10),4,metal);
      p=q;
    }
    ell(p,11,10,bird?11:16,hair,.52,'pearl');
    if(name==='dragonking')for(let i=-2;i<=2;i++)tip(at(p,4*i,6,0),at(p,6*i,22-3*abs(i),-9),3.7,gold);
    if(name==='phoenix'){
      for(let i=-2;i<=2;i++){
        let a=at(center,3*i,0,-18);
        for(let j=1;j<=4;j++){
          const b=at(a,2*i+3*sin(stroke*.74-j*.83+i*.56),4*cos(stroke-.69*j+i*.37),-11);
          rod(a,b,4.4-.5*j,j%2?color:metal,.67,'mail',1.8);a=b;
        }
        tip(a,at(a,4*i,5,-15),3,metal);
      }
    }
    tip(at(p,0,-3,5),at(p,0,-4,24),7,metal);
    if(!bird)rod(at(p,0,-4,4),at(p,0,-7-8*hit,18),4,color,.4,'mail');
    for(const s of sides){
      orb(at(p,8*s,3,8),2.3,0xffee61,1.1);
      tip(at(p,s*6,6,0),at(p,s*13,15,-12),4,metal);
      if(!serpent)wing(at(root,12*s,5,1),s,(bird?60:67)*mass,land?-.4+pace*.16*sin(phase)+.58*wind:stroke,color,metal,!bird&&hat!=='feather',hit);
      for(const j of land?sides:[1]){
        const a=at(root,s*11,-5,j*15);
        const b=land?[17*s,4+6*pace*Math.max(0,s*j*cos(phase)),j*15+s*j*9*pace*sin(phase)]:at(a,2*s,-14,12*hit);
        if(!serpent)limb(a,ik(a,b,[s*.4,0,-j],14),b,land?6:3.6,hair,metal,metal,true);
      }
    }
    if(kind==='riding'||kind==='raven')human(name,spec,f,.76,at(root,0,14,-5));
  }
  function fort(name,f){
    const {hit,wind,t,beat}=f,sky=name==='scoutunit',ship=name==='heavymech';
    const dark=0x252945,stone=0x86726b,arc=0xab58ff;
    if(sky||ship){
      const a=[0,41+4*beat,0];ell(a,24,20,34,dark,.75,'pearl');
      for(const s of sides){
        tip(at(a,10*s,0,-13),at(a,35*s,4,-32),8,gold);
        if(ship){
          const end=at(a,12*s,10,46-hit*8);
          rod(at(a,11*s,10,6-hit*8),end,6,gold,.9);
          rod(at(end,0,0,-8),end,7,silver,.91);rod(end,at(end,0,0,2),5,ink);
          cloth(at(a,12*s,0,-4),9,27,12,0xbd2337,gold,t*5,.52);
          for(const j of [-1,0,1])tip(at(a,s*9,10,12*j),at(a,s*11,j===0?36:29,13*j),5,gold);
        }else{
          const end=at(a,s*17,5,-15);
          for(const dir of sides)rod(end,at(end,s*15,dir*12*sin(t*11),dir*15*cos(t*11)),4,silver,.81,'blade',1.4);
        }
      }
      orb(at(a,0,0,25),13,gold,.8);orb(at(a,0,0,32),10,0x6deeff,1.18);return;
    }
    for(let j=0;j<3;j++)ell([0,5+j*7,0],36-j*3,4,36-j*3,j===1?gold:stone,.6,'band');
    for(const s of sides)for(const j of sides)rod([s*18,13,j*18],[s*16,43,j*16],5,stone,.46,'mail');
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      const x=29*sin(a),z=29*cos(a);
      ell([x,16,z],4.4,6,4.4,stone,.41,'block');orb([x,21,z],2.5,gold,.7);
    }
    if(name==='cannon'||name==='redtower'){
      orb([0,34,0],21,dark,.78);
      for(const s of sides){
        const coat=name==='cannon'?0x294f9e:0xb52334;
        ell([s*19,33,0],9,15,19,coat,.71,'mail');
        ell([s*19,42,0],9,2.7,19,gold,.86,'band');
        tip([s*19,44,0],[s*20,57,-3],5,gold);
      }
      for(const i of name==='cannon'?[0]:[-1,0,1]){
        const p=[0,36+i*14,0],q=at(p,0,13+wind*6,36-10*hit);
        const r=name==='cannon'?16:7;rod(p,q,r,dark,.85);rod(along(p,q,.8),q,r*1.11,gold,.92);
        rod(q,at(q,0,.62,2),r*.8,ink);
      }
    }else if(['skeltower','mandratower','speartower','wolftower','watch'].includes(name)){
      box([0,27,0],23,11,22,hide);box([0,39,0],27,3,26,gold);
      const open=cap(wind+hit);
      if(name==='skeltower'){
        face([0,48+12*open,1],'bone','',white,ink,silver,0,0);
        const angle=.42+open*.98;
        const hinge=[0,43,-21],end=at(hinge,0,43*sin(angle),43*cos(angle));
        rod(hinge,end,25,0x642f89,.63,'block',3);
        for(const s of sides){
          rod(at(hinge,s*18,0,0),at(end,s*18,0,0),2,gold,.74);
          rod([s*9,48,6],[s*13,43,26],3,white);orb([s*13,43,26],4,white);
        }
      }
      if(name==='mandratower')for(const i of [-1,0,1]){
        const a=[i*14,47+7*open+3*sin(t*4+i),-4*i*i];
        ell(a,8,12,8,0xa36236);orb(at(a,0,0,7),3,ink);
        for(const s of sides)tip(at(a,0,8,0),at(a,s*13,22+6*beat,6*i),5,0x65952a);
      }
      if(name==='speartower'||name==='watch'){
        if(name==='watch'){
          tip([0,56,0],[0,83,0],35,0x346958);
          for(const s of sides){
            for(const j of sides)rod([s*17,40,j*17],[s*17,60,j*17],2.4,hide);
            rod([s*8,48,-3],[s*8,48,30+wind*8-hit*6],1.3,silver,.8);
          }
        }else{
          face([0,48+open*11,0],'imp','bandana',0x819635,0x9e191e,hide,0,0);
          for(const s of sides){
            const a=[s*20,24,17],b=[s*21,75+6*beat,s*7+18*open];
            rod(a,b,2.1,hide);tip(b,at(b,0,11,0),4,silver);
            rod([s*20,43,-19],[s*21,76,-19],1.6,gold);
            standard([s*21,75,-19],s,17,11,0xc81823,t*5);
          }
        }
      }
      if(name==='wolftower')for(const s of sides)tip([s*24,18,14],[-s*11,69,14],10,white);
    }else if(name==='wartower'){
      for(const s of sides){rod([16*s,14,0],[16*s,46,0],8,dark,.8,'mail');tip([s*16,42,0],[s*16,59,0],6,gold)}
      rod([0,10,0],[0,82,0],2.7,gold,.83);standard([0,78,0],1,40,26,0xc51538,t*5);
    }else{
      const c={magtower:0x68beff,hextower:arc,mermtower:0x65ffff,doomtower:0xfa3965,blesstower:0xffe58a}[name];
      rod([0,15,0],[0,54,0],17,dark,.75,'mail');ell([0,53,0],20,3,20,gold,.89,'band');
      const crystal=[0,64+beat*3,0];
      orb(crystal,11+3*wind,c,1.2);
      if(name==='doomtower'){
        orb(crystal,14,0xa10013,.88);
        hoop(crystal,16,1.9,gold,norm([sin(t),.4,cos(t)]));
        for(const s of sides)tip([s*20,23,0],[s*12,74,0],6,0x562431);
      }else if(name==='mermtower'){
        for(let j=0;j<3;j++){
          const a=[0,21+j*14,0],r=32-j*6;
          ell(a,r,3,r,0x288fbb,.92,'band');hoop(a,r,1.4,white,Y);
          for(let m=0;m<4;m++){
            const theta=m*1.57+j*.6;
            rod(at(a,r*sin(theta),0,r*cos(theta)),at(a,(r+4)*sin(theta),-10-4*sin(4*t+j),(r+4)*cos(theta)),1.6,c,1.07);
          }
        }
      }else if(name==='hextower'){
        let q=[0,12,20];
        for(let i=0;i<=18;i++){
          const a=t*2+.63*i,b=[23*sin(a),18+2.7*i,23*cos(a)];
          if(i)rod(q,b,2.1,0xc563ff,.9);q=b;
        }
        hoop(crystal,17,1.53,gold,Z);
      }else if(name==='blesstower'){
        for(const s of sides)wing([s*6,43,0],s,35,t*2,white,gold,false,wind);
        ell([0,26,0],28,4,28,0x40dce2,.96,'band');
      }else if(name==='magtower'){
        for(const s of sides){
          for(let j=0;j<4;j++)ell([s*(14+3*j),56+7*j,0],7.7-j*.66,3.7,7.7-j*.66,gold,.86,'band');
          orb([s*24,81,0],3+3*wind,c,1.21);
        }
      }
      for(let j=0;j<5;j++){
        const a=j*1.257+t,root=[15*sin(a),50,15*cos(a)];
        if(name==='magtower')tip(root,at(root,5*sin(a),22,5*cos(a)),4,gold);
        else orb(at(root,0,7*sin(t*3+j),0),3,c,1.15);
      }
    }
  }
  // Motion data is distance-based. Limit cadence, not world speed, and
  // use the last grounded step as the bridge into the anticipation pose.
  // [stride scale, maximum Hz, anticipation fraction, recovery seconds,
  //  turn inertia in seconds]. Large weapons start their travel earlier.
  const timing={
    knight:[.75,1.49,.48,.62,.094],archer:[.62,1.45,.8,.46,.105],goblin:[.66,2.16,.57,.33,.066],
    bomb:[.86,2.3,.53,.32,.055],golem:[.89,1.08,.38,.78,.14],mermaid:[.84,1.24,.52,.47,.11],
    dragon:[1,1.24,.63,.53,.12],skeletons:[.71,1.98,.49,.42,.072],valkyrie:[.68,1.69,.46,.57,.089],
    phoenix:[1,1.15,.62,.54,.12],rider:[.72,1.67,.43,.55,.119],kraken:[.67,1.37,.5,.61,.142],
    spearimp:[.69,1.99,.57,.37,.063],wolves:[.79,1.78,.5,.48,.094],skel3:[.67,1.88,.44,.44,.079],
    harpy:[1,1.17,.49,.39,.071],harpies:[1,1.13,.54,.37,.077],ranger:[.63,1.64,.79,.42,.087],
    mandrake:[.68,1.62,.51,.38,.105],fairies:[1,1.48,.72,.31,.064],brute:[.72,1.2,.32,.72,.125],
    trident:[.65,1.27,.41,.62,.118],nightwitch:[.89,1.05,.59,.5,.107],wargoddess:[.66,1.32,.45,.53,.11],
    centaur:[1,1.41,.41,.62,.128],necro:[.6,1.26,.62,.48,.107],siren:[.67,1.18,.59,.53,.104],
    shadow:[.61,1.84,.54,.4,.075],ninjamaster:[.55,1.64,.42,.52,.081],ironwall:[.81,1.13,.31,.79,.146],
    twinblade:[.72,1.85,.37,.5,.082],selkie:[.59,1.28,.53,.47,.109],shieldrider:[.78,1.49,.42,.62,.123],
    firedrake:[.83,1.19,.55,.58,.105],crimsonqueen:[.61,1.03,.62,.57,.137],deathmage:[.78,1.07,.67,.64,.132],
    interceptor:[.61,1.72,.43,.53,.092],sleeper:[.93,1.18,.36,.74,.151],spiritgirl:[.73,1.26,.55,.45,.093],
    paladin:[.76,1.41,.46,.58,.116],pigpal:[.72,1.78,.52,.4,.08],sorcerer:[.72,1.21,.32,.68,.137],
    moonhunter:[.66,1.23,.83,.48,.116],beamdrake:[1,1.11,.61,.57,.123],dragonking:[1,.94,.58,.81,.152],
    lovegoddess:[1,.95,.52,.57,.107],priestess:[.63,1.15,.54,.6,.113],skyvalk:[.85,1.14,.4,.64,.12],
    oneeye:[.9,1.21,.28,.77,.147],chained:[.56,1.27,.5,.54,.117],gunner:[.76,1.26,.73,.62,.121],
    summoner:[.67,1.3,.55,.51,.11],miasma:[.73,1.26,.59,.67,.132],flagmaiden:[.68,1.48,.54,.54,.106],
    bride:[.72,1.2,.44,.69,.117],underking:[.64,1.05,.51,.71,.129],earthgiant:[.86,1.02,.3,.82,.157],
    beauty:[.57,1.04,.46,.63,.122],nightqueen:[.64,1.14,.6,.56,.115],tigers:[.82,1.78,.36,.46,.076],
    whiteunit:[.69,1.62,.47,.55,.087],scoutunit:[.91,1.35,.73,.47,.084],blackunit:[.78,1.26,.36,.7,.125],
    dragonrider:[.86,1.25,.43,.59,.136],songmaid:[.81,1.28,.6,.53,.117],snowhealer:[.65,1.15,.55,.57,.109],
    soulchooser:[.72,1.04,.53,.64,.136],harvestblade:[.69,1.31,.39,.62,.113],crimsonblade:[.73,1.51,.42,.66,.112],
    commander:[.66,1.17,.54,.52,.109],heavymech:[.86,1.06,.69,.64,.148],whitemech:[.75,1.65,.38,.59,.114],
    redmech:[.79,1.57,.41,.52,.103],demonblade:[.69,1.44,.42,.6,.108],arkprincess:[.62,1.12,.54,.57,.127],
    chargemage:[.73,1.18,.56,.67,.116],
    cannon:[1,1,.74,.54,.16],watch:[1,1,.78,.45,.09],skeltower:[1,1,.46,.68,.17],
    mandratower:[1,1,.54,.51,.1],speartower:[1,1,.58,.49,.12],wolftower:[1,1,.46,.57,.1],
    mermtower:[1,1,.51,.65,.12],hextower:[1,1,.62,.71,.16],magtower:[1,1,.79,.43,.11],
    wartower:[1,1,.48,.66,.132],doomtower:[1,1,.73,.69,.155],blesstower:[1,1,.53,.7,.16],redtower:[1,1,.72,.48,.122]
  };
  function build(slot,e,cue,time,still){
    const k=e.key,spec=costumes[k],kind=spec[0];
    const [gait,tempo,releaseOld,dur]=tracks[k]||[kind,1,.74,.39];
    const [frequency,limit,release,duration,inertia]=timing[k]||[.78,1.67,releaseOld,dur,.093];
    const m=e.motionState,stopped=still||e.asleep||time<e.stunUntil;
    const prior=facing.get(e),dt=prior?Math.min(.095,Math.max(0,time-prior.time)):0;
    const age=time-(e.attackPose?.at??-9),progress=stopped?0:cue?.progress||0;
    const attack=age>=0&&age<duration&&!stopped;
    const load=ease(progress/Math.max(.23,release*.76));
    const anticip=kind==='fort'?release*.83:Math.min(.59,release*.82);
    const ready=ease((progress-anticip)/(1-anticip));
    const after=cap(age/duration);
    const returning=attack?ease((after-.13)/.87):0;
    const hit=attack?1-returning:ready;
    const recover=attack?sin(pi*ease((after-.14)/.86))*(1-.26*after):0;
    const wind=load*(1-ready)*(1-hit);
    const target=cue?.angle??(attack?e.attackPose.angle:null);
    const active=prior&&time>=prior.time&&time-prior.time<.22&&!still;
    const smoothToward=(a,b,t)=>a+(b-a)*(-Math.expm1(-dt/t));
    const walk=(m?.pace||0)*(1-.96*Math.max(load,hit));
    const pace=active&&!stopped?smoothToward(prior.f.pace,walk,k==='snowhealer'?.17:walk<prior.f.pace?.072:.105):walk;
    const travel=m?.travelFacing??m?.facing??(e.team?pi/2:-pi/2);
    const direction=target??(pace>.06?travel:m?.facing??travel);
    const bias=(kind==='horse'||kind==='centaur'||kind==='giant'||kind==='wyrm'?.49:.36);
    const goal=pi/2-direction+(e.team?-bias:bias)*abs(sin(direction))*(1-.86*Math.max(wind,hit));
    const delta=prior?Math.atan2(sin(goal-prior.yaw),cos(goal-prior.yaw)):0;
    const yaw=prior?prior.yaw+delta*(1-Math.exp(-dt*(target!=null?1.43:1)/inertia)):goal;
    const rate=m?.strideRate||.27;
    const cycle=['sway','soar','beat','surf','rise','coil','throne','engine','flutter'].includes(gait)?1:tempo;
    const raw=m?.stride||0,change=active?raw-prior.raw:0;
    const phase=active?prior.f.phase+Math.max(0,Math.min(2*pi*limit*dt,change*cycle*frequency)):raw*cycle*frequency;
    // Preserve a continuous joint velocity when the target leaves reach
    // during wind-up. Keep the simulation's attack timestamp authoritative.
    const tau=.023+.26*inertia;
    const power=active?smoothToward(prior.f.hit,hit,hit>prior.f.hit?tau:.052):hit;
    const pull=active?smoothToward(prior.f.wind,wind,.044):wind;
    const upper=active?smoothToward(prior.f.upper,pull,.028):pull;
    const settle=active?smoothToward(prior.f.settle,power,.025):power;
    const follow=active?smoothToward(prior.f.recover,recover,.032):recover;
    const heading=target??prior?.f.heading??direction;
    const bearing=active?prior.f.heading+Math.atan2(sin(heading-prior.f.heading),cos(heading-prior.f.heading))*(-Math.expm1(-dt/.073)):heading;
    const f=stopped&&prior&&!still?prior.f:{
      t:stopped?0:time+e.id*.037,beat:stopped?0:sin(3.23*time+e.id*.37),
      releaseAge:age,wind:pull,hit:power,recover:follow,upper,settle,heading:bearing,after:attack?after:0,pace:stopped?0:pace,pose:e.asleep?1:e.wokeAt?1-ease((time-e.wokeAt)/.39):0,
      phase:stopped?0:phase,turn:sin(delta),angle:sin(bearing),
      reach:160/Math.max(8,rate*cycle*(e.r||13)*4)
    };
    const actual=stopped&&prior?prior.yaw:yaw;
    // Do not reverse direction when travelling almost parallel to a lane.
    const lateral=sin(actual),first=Math.abs(lateral)>.4?Math.sign(lateral):(e.x>180?-1:1);
    const lead=active?(Math.abs(lateral)>(target!=null?.77:.85)&&!attack?Math.sign(lateral):prior.lead):first;
    const aim=(1-lead)*.5;
    // One continuous turn. A sudden new target may reverse it mid-step.
    const turnStep=dt/(.205+inertia);
    const swivel=active?prior.swivel+Math.max(-turnStep,Math.min(turnStep,aim-prior.swivel)):aim;
    const hand=active?smoothToward(prior.hand,swivel,.037):swivel;
    facing.set(e,{time,yaw:actual,f,lead,raw,swivel,hand});
    if(renderer.gpu&&renderer.sculptures.push(slot,k,{yaw:actual,f,lead,swivel,hand,air:e.air,preview:e.inspectYaw,
      fall:e.alive===false?ease(e.fall||0):0},e.formationIndex||0))return;
    const shape=sculptMeasures[k]||sculptMeasures.skel3;
    const mass=Math.max(.83,Math.min(1.18,.68+shape[2]*.0029+shape[6]*.003));
    const size=({imp:1.27,rock:1.19,giant:.93,wyrm:.91,riding:.8,raven:.8,drake:.87,
      horse:.82,centaur:.86,seal:.87,bird:1.02,fort:1.08,boar:1.24,root:1.28}[kind]||1.06);
    renderer.root(slot,actual,size,e.air?11+3*sin(f.t*4):0,e.alive===false?ease(e.fall||0):0);
    if(['fort','engine','drone'].includes(kind))fort(k,f);
    else if(['bird','wyrm','drake','riding','raven','serpent','giant','wolf','brute','boar','root','rock'].includes(kind))monster(k,spec,f,mass);
    else human(k,spec,f,mass,null);
  }
  // Physical objects within the game's spell effects. Strike lifetime is
  // supplied by the simulation, including delayed and repeated strikes.
  function release(f,slot,reduce){
    const k=f.style.key,t=reduce?.22:cap(f.t/f.max),out=ease(t),spin=out*pi*2;
    if(renderer.gpu&&renderer.sculptures.push(slot,k,{spell:t,yaw:0,preview:f.inspectYaw,
      f:{t,phase:0,wind:0,hit:0,recover:0,pace:0,beat:0,turn:0,pose:0}}))return;
    const h=sin(pi*t),shape=sculptMeasures[k];
    renderer.root(slot,0,.89+.12*shape[0],0,0);
    const sky=0x73d9ff,fire=0xff5720,amethyst=0x9a4eff;
    if(k==='portal'||k==='ward'||k==='seal'){
      const pass=k==='portal',p=[0,pass?48:37,0];
      if(pass){
        for(const s of sides){
          const a=[s*29,40,0];
          const b=at(a,-s*28*cos(out*1.58),0,28*sin(out*1.58));
          rod(a,b,36,0x6d305b,.64,'block',3,Y);
          rod(at(b,0,-37,0),at(b,0,37,0),2.3,gold,.83);
          orb(b,4,amethyst,1.17);
        }
      }else{
        const axis=norm([sin(spin),.41,cos(spin)]);
        hoop(p,27,3,gold,axis);hoop(p,22,1.8,silver,norm(cross(axis,Y)));
        if(k==='ward')for(const s of sides)wing(p,s,56,spin,white,gold,false,0);
        else tip(at(p,0,12,0),at(p,0,-22,0),12,amethyst);
      }
    }else if(k==='poison'||k==='hellfire'||k==='bonerite'){
      const p=[0,15+31*h,0],c=k==='poison'?0x93dc39:k==='hellfire'?fire:0x38d987;
      face(p,'bone','',white,c,silver,.27*h,.63*sin(spin));
      for(let i=0;i<9;i++){
        const a=spin+i*2.4,r=16+24*t;
        const b=[r*sin(a),7+15*sin(a+2*t),r*cos(a)];
        if(k==='poison')orb(at(b,0,t*(i%4)*17,0),4+i%6,i%2?amethyst:c,.56);
        else if(k==='hellfire')tip(b,at(b,6,21+24*h,3),7,i%2?gold:fire,1.2);
        else rod(b,at(b,0,(12+i%3*9)*h,5),3,white,.52,'mail');
      }
    }else if(k==='impcall'||k==='healarrow'){
      for(let i=-1;i<=1;i++){
        const p=[i*32,13*Math.abs(i),i*15],v=cap(1.6*t-.22*(i+1));
        if(k==='healarrow'){
          const point=at(p,0,58*(1-v),0);
          rod(point,at(point,i*13,46,0),1.5,gold,.81);
          tip(at(point,0,6,0),at(point,0,-7,0),3.8,silver);
          for(let j=0;j<4;j++)tip(p,at(p,14*cos(j*1.57),21*v,14*sin(j*1.57)),6,0xff6592);
        }else{
          const a=at(p,0,16+18*sin(v*pi),0);
          for(const s of sides)rod(at(a,s*(11*h+1),22,-5),at(a,0,-19,1),3.1,amethyst,1.12,'blade');
          if(v>0&&v<1)face(a,'imp','leather',0x8ca741,0xb91b3e,hide,.2,i*.49);
        }
      }
    }else if(k==='gust'||k==='whirlwind'){
      if(k==='gust'){
        const a=[-17,42+11*h,0],b=[21,54+7*h,0];
        rod(b,a,15,gold,.87,'mail');rod(along(a,b,.82),b,17,hide,.83);
        for(const s of sides)tip(a,at(a,-21,s*5,2),5,gold);
      }else standard([0,44+37*h,0],1,35,20,0xb4112b,t*13);
      for(let j=0;j<10;j++){
        const a=j*2.4+spin*1.56,r=16+3*j;
        const p=[sin(a)*r,7*j,cos(a)*r];
        tip(p,at(p,cos(a)*21,11,-sin(a)*21),3.3,j%2?white:0x8ccedb,.85);
      }
    }else{
      const lightning=k==='thunder'||k==='bigthunder'||k==='judgement',meteor=k==='fireball';
      const c=lightning?(k==='thunder'?sky:gold):fire;
      if(meteor){
        const fall=ease(t/.36),core=[-33+33*fall,71-59*fall,0];
        orb(core,17,fire,1.09);
        for(let i=0;i<7;i++){
          const a=i*2.4+spin,q=at(core,12*sin(a),6*sin(a),12*cos(a));
          ell(q,7,9,7,hide,.77,'stone');tip(q,at(q,-21,36,-8),6,gold,1.14);
        }
      }
      const n=k==='judgement'?18:k==='thunder'?6:12;
      for(let i=0;i<n;i++){
        const a=i*2.4,r=8+t*(35+20*sin(i));
        const p=[r*cos(a),(2+i%4)*(lightning?10:6)*h,r*sin(a)];
        if(lightning||meteor)ell(p,5,4+i%3,6,0x76615c,.62,'stone');
        else tip(p,at(p,14*sin(spin+i),22+51*h,7*cos(i)),7,i%2?fire:gold,1.1);
        tip(at(p,0,-8,0),at(p,-7*sin(a),12+10*h,-7*cos(a)),4,c,1.14);
      }
    }
  }
  function begin(ents,time,reduce,cueOf,sel,fx=[]){
    slots.clear();
    const list=ents.filter(e=>costumes[e.key]);
    if(costumes[sel])list.push({id:-1,key:sel,team:0,r:13,alive:true,isStruct:towers.includes(sel)});
    const cues=fx.filter(f=>f.kind==='strike'&&!f.support&&f.t<f.max&&CARDS[f.style?.key]?.type==='spell');
    if(!list.length&&!cues.length)return;
    renderer??=courtStage3D();
    bulk=list.length>16;
    renderer.begin(list.length+cues.length);
    for(const [slot,e] of list.entries()){
      slots.set(e.id,slot);
      build(slot,e,reduce||!e.alive||e.id===-1?null:cueOf(e),time,reduce);
    }
    for(const [j,f] of cues.entries()){
      const slot=list.length+j;
      slots.set(f,slot);release(f,slot,reduce);
    }
    renderer.render();
  }
  function draw(ctx,e,size){
    const i=slots.get(e.id);
    if(i!==undefined)renderer.blit(ctx,i,size);
  }
  function warm(deck){
    if(deck.length)renderer??=courtStage3D();
    return renderer?.sculptures.warm(deck);
  }
  return {warm,begin,draw,has:k=>!!costumes[k],ready:k=>renderer?.sculptures.ready(k),keys,slot:id=>slots.has(id),get hardware(){return renderer?.gpu}};
}
