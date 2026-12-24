// Studio coordinates: sheet, left, top, right, bottom. Each pose is a complete
// miniature, including companions. No mirroring of individual units in groups.
const sculptedPieces={
  knight:["A",38,0,311,315],
  archer:["A",312,0,625,308],
  goblin:["ZE",0,0,402,395],
  bomb:["A",942,0,1242,312],
  golem:["A",0,315,314,614],
  mermaid:["T",0,0,409,407],
  dragon:["ZH",8,0,629,622],
  skeletons:["T",839,0,1254,408],
  valkyrie:["A",0,624,322,933],
  phoenix:["A",318,620,620,932],
  rider:["A",626,634,937,912],
  kraken:["A",944,620,1254,931],
  spearimp:["J",837,20,1254,388],
  wolves:["T",0,412,410,825],
  skel3:["Z",0,0,412,408],
  harpy:["ZG",831,405,1254,788],
  harpies:["T",832,409,1254,814],
  ranger:["T",415,814,833,1254],
  mandrake:["T",0,829,413,1254],
  fairies:["ZE",841,0,1254,393],
  brute:["ZB",826,413,1254,809],
  trident:["B",314,315,626,627],
  nightwitch:["T",834,825,1254,1254],
  wargoddess:["ZD",842,784,1254,1254],
  centaur:["B",1,629,313,941],
  necro:["J",850,403,1254,798],
  siren:["Z",420,0,824,407],
  shadow:["B",940,629,1252,941],
  ninjamaster:["B",1,943,313,1254],
  ironwall:["J",17,797,391,1227],
  twinblade:["B",627,943,939,1254],
  selkie:["S",836,830,1254,1254],
  shieldrider:["C",4,1,288,302],
  firedrake:["C",287,26,633,300],
  crimsonqueen:["ZH",632,0,1254,619],
  deathmage:["S",0,413,408,826],
  interceptor:["Z",831,0,1254,409],
  sleeper:["X",419,0,831,417],
  spiritgirl:["Z",0,409,402,817],
  paladin:["Y",0,0,420,400],
  pigpal:["ZA",3,0,408,360],
  sorcerer:["ZA",410,0,827,360],
  moonhunter:["ZG",846,0,1254,405],
  beamdrake:["ZA",829,0,1254,359],
  dragonking:["ZG",0,789,412,1228],
  lovegoddess:["ZG",411,0,828,403],
  priestess:["ZA",0,361,416,775],
  skyvalk:["Z",413,816,837,1254],
  oneeye:["ZA",416,361,820,785],
  chained:["U",390,407,830,807],
  gunner:["U",830,410,1254,796],
  summoner:["ZA",822,361,1254,779],
  miasma:["ZA",0,776,395,1254],
  flagmaiden:["X",425,418,831,837],
  bride:["ZG",0,24,411,405],
  underking:["ZF",415,0,832,413],
  earthgiant:["ZA",397,786,825,1254],
  beauty:["U",414,808,833,1254],
  nightqueen:["U",833,798,1254,1254],
  tigers:["W",0,0,415,392],
  whiteunit:["ZG",0,407,440,788],
  scoutunit:["W",837,0,1254,362],
  blackunit:["W",0,393,419,794],
  dragonrider:["W",420,391,836,793],
  songmaid:["X",832,418,1254,836],
  snowhealer:["Z",858,813,1254,1254],
  soulchooser:["ZF",833,0,1254,414],
  harvestblade:["ZF",0,416,416,830],
  crimsonblade:["W",837,387,1254,796],
  commander:["ZB",816,0,1254,411],
  heavymech:["W",417,795,838,1254],
  whitemech:["ZG",409,399,839,804],
  redmech:["Y",418,0,833,394],
  demonblade:["ZG",833,787,1254,1247],
  arkprincess:["E",718,712,1086,1086],
  chargemage:["ZD",0,843,425,1254],
  cannon:["ZC",418,0,837,404],
  watch:["ZF",841,415,1254,833],
  skeltower:["ZF",0,833,416,1254],
  mandratower:["V",412,0,825,392],
  speartower:["R",836,826,1254,1253],
  wolftower:["V",826,0,1254,385],
  mermtower:["V",0,397,438,793],
  hextower:["ZE",79,797,349,1254],
  magtower:["V",871,385,1254,792],
  wartower:["V",0,795,413,1254],
  doomtower:["Y",37,400,389,800],
  blesstower:["ZC",414,401,819,794],
  redtower:["V",852,794,1254,1254],
  fireball:["H",19,27,302,309],
  thunder:["H",334,28,603,309],
  bigthunder:["Y",416,395,831,797],
  poison:["Y",832,397,1254,798],
  gust:["H",15,350,302,583],
  impcall:["ZH",0,623,632,1254],
  hellfire:["ZF",416,834,835,1254],
  whirlwind:["Y",0,804,415,1254],
  bonerite:["Q",0,622,615,1254],
  healarrow:["ZH",633,623,1254,1254],
  judgement:["ZG",413,784,834,1228],
  portal:["Y",833,798,1254,1254],
  ward:["ZD",0,415,391,793],
  flamepillar:["Q",630,0,1254,621],
  seal:["L",702,616,1152,1226]
};
const plateSize={"E":[1448,1086],"J":[1254,1254],"K":[1254,1254],"L":[1254,1254],"N":[1254,1254]};
const plateCache=new Map();
// One transparent reflection map per piece for the lineup, catalog, hand and drag copy.
// Keep the original atlas visible during preparation and on file:// builds.
const miniatureStudio=(()=>{
  const script=new URL('lacquer.js?v=130',document.currentScript.src);
  const styles=document.createElement('style');
  document.head.append(styles);
  const waiting=new Map();
  let worker=null,busy=false,page='',idle=0;
  let disabled=location.protocol==='file:'||!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap;
  function stop(){
    worker?.terminate();
    worker=null;page='';busy=false;
  }
  function next(){
    if(disabled||busy)return;
    clearTimeout(idle);
    if(!waiting.size){idle=setTimeout(stop,1200);return}
    if(!worker){
      try{worker=new Worker(script)}
      catch{disabled=true;waiting.clear();return}
      worker.onerror=()=>{disabled=true;waiting.clear();stop()};
      worker.onmessage=async ({data:{key,blob}})=>{
        busy=false;next();
        if(blob){
          const url=URL.createObjectURL(blob);
          const img=new Image();
          img.src=url;
          try{
            await img.decode();
            styles.sheet.insertRule('.miniature[data-piece="'+key+'"] .sculpture{--finish:url("'+url+'");--cast-render:var(--finish) left var(--row)/var(--size) no-repeat}');
          }catch{URL.revokeObjectURL(url)}
        }
      };
    }
    const entry=Array.from(waiting).find(([,r])=>r[0]===page)||waiting.entries().next().value;
    const [key,rect]=entry;
    page=rect[0];waiting.delete(key);busy=true;
    worker.postMessage({key,rect,dimensions:plateSize[page]||[1254,1254]});
  }
  return key=>{
    if(disabled)return;
    waiting.set(key,sculptedPieces[key]);
    next();
  };
})();
function castSculpture(key){
  if(plateCache.has(key))return plateCache.get(key);
  miniatureStudio(key);
  const [page,x,y,right,bottom,scale=1,offset=0]=sculptedPieces[key];
  const [width,height]=plateSize[page]||[1254,1254];
  const w=right-x,h=bottom-y;
  // Background position uses the distance available to move the image.
  const pct=(n,d)=>Number((n*100/d).toFixed(4))+'%';
  const style=[
    '--cast-ratio:'+Number((w/h).toFixed(5)), '--cast-k:'+scale,'--cast-x:'+offset+'%',
    '--cast-art:url(&quot;'+new URL('royal/cast-'+page+(page>='Q'?'.png':'.webp'),document.baseURI).href+'&quot;)',
    '--cast-size:'+pct(width,w)+' '+pct(height,h),
    '--cast-pos:'+pct(x,width-w)+' '+pct(y,height-h)
  ].join(';');
  const sculpture='<span class="sculpture" data-plate="'+page+'" style="'+style+'"></span>';
  plateCache.set(key,sculpture);
  return sculpture;
}
function figurine(card){
  const key=individualArt.get(card);
  return '<span class="miniature" data-piece="'+key+'" data-form="'+card.type+'" data-rank="'+card.rarity+'" aria-hidden="true">'+castSculpture(key)+'</span>';
}

function inspectFigure(card){
  const dialog=document.getElementById('figureDialog');
  const stand=document.getElementById('figureStand');
  const slider=document.getElementById('figureLight');
  document.getElementById('figureName').textContent=card.name;
  stand.innerHTML=figurine(card);
  slider.oninput=()=>stand.style.setProperty('--glint-x',slider.value+'%');
  slider.value='33';slider.oninput();
  function follow(e){
    const box=stand.getBoundingClientRect();
    slider.value=String((e.clientX-box.left)*100/box.width);
    slider.oninput();
  }
  stand.onpointerdown=e=>{stand.setPointerCapture(e.pointerId);follow(e)};
  stand.onpointermove=e=>{if(stand.hasPointerCapture(e.pointerId))follow(e)};
  dialog.onclose=()=>stand.replaceChildren();
  dialog.showModal();
}

// A grabbed miniature moves in client coordinates. Aim remains in world
// coordinates, including the existing fingertip offset on short screens.
let carriedPiece=null;
function liftPiece(key,button){
  landPiece(false,true);
  const el=document.createElement('div');
  el.className='liftedPiece';
  el.innerHTML=figurine(CARDS[key]);
  const box=button.getBoundingClientRect();
  carriedPiece={el,button,x:box.left+box.width/2,y:box.bottom};
  document.body.append(el);
  button.classList.add('pieceHeld');
  movePiece(carriedPiece.x,carriedPiece.y);
}
function movePiece(x,y){
  if(!carriedPiece)return;
  carriedPiece.el.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-88%)`;
  carriedPiece.el.style.setProperty('--glint-x',Math.max(13,Math.min(87,100*x/innerWidth))+'%');
}
function landPiece(placed,immediate=false){
  if(!carriedPiece)return;
  const {el,button,x,y}=carriedPiece;
  carriedPiece=null;
  button.classList.remove('pieceHeld');
  if(immediate||!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){el.remove();return;}
  const finish=placed?el.style.transform+' scale(.48)':`translate3d(${x}px,${y}px,0) translate(-50%,-88%) scale(.76)`;
  const motion=el.animate([{transform:el.style.transform,opacity:1},{transform:finish,opacity:0}],{duration:placed?155:210,easing:'ease-out',fill:'forwards'});
  motion.onfinish=motion.oncancel=()=>el.remove();
}

// Mouse or the equip handle drags immediately. On the figure itself,
// a brief hold takes priority only after ordinary scrolling has had a chance.
function bindPieceExchange(root,canGrab,expand,swap){
  let drag=null,over=null,handled=null;
  function target(ev){
    const cell=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('#deckLineup [data-slot]:enabled');
    if(over!==cell){
      over?.classList.remove('dropHere');
      over=cell;
      over?.classList.add('dropHere');
    }
  }
  function pick(){
    if(!drag||!root.isConnected||!canGrab(drag.key))return;
    drag.held=true;
    liftPiece(drag.key,drag.button);
    expand();
    movePiece(drag.x,drag.y-8);
    root.classList.add('carrying');
  }
  root.addEventListener('touchmove',ev=>{
    if(drag?.held&&ev.cancelable)ev.preventDefault();
  },{passive:false});
  root.addEventListener('contextmenu',ev=>{if(drag?.held)ev.preventDefault();});
  root.addEventListener('pointerdown',ev=>{
    if(!ev.isPrimary)return;
    handled=null;
    const button=ev.target.closest('.catalogSelect,.catalogCard');
    const key=button?.closest('.deckEntry')?.querySelector('.catalogSelect')?.dataset.k;
    if(!key||!ev.isPrimary||ev.button!==0||!canGrab(key))return;
    try{button.setPointerCapture(ev.pointerId);}catch{return;}
    drag={button,id:ev.pointerId,x:ev.clientX,y:ev.clientY,key,held:false};
    if(ev.pointerType==='touch'&&button.classList.contains('catalogCard')){
      drag.timer=setTimeout(pick,310);
    }
  });
  root.addEventListener('pointermove',ev=>{
    if(drag?.id!==ev.pointerId)return;
    if(!drag.held){
      if(Math.hypot(ev.clientX-drag.x,ev.clientY-drag.y)<9)return;
      if(drag.timer){clearTimeout(drag.timer);drag=null;return;}
      pick();
      if(!drag.held)return;
    }
    movePiece(ev.clientX,ev.clientY-8);
    target(ev);
  });
  function end(ev){
    if(drag?.id!==ev.pointerId)return;
    const held=drag;
    clearTimeout(held.timer);
    drag=null;
    if(!held.held)return;
    root.classList.remove('carrying');
    handled=held.button;
    target(ev);
    const slot=ev.type==='pointerup'&&over;
    over?.classList.remove('dropHere');
    over=null;
    landPiece(!!slot);
    if(slot)swap(Number(slot.dataset.slot),held.key);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,end);
  root.addEventListener('click',ev=>{
    if(handled&&ev.detail&&handled.contains(ev.target)){ev.preventDefault();ev.stopPropagation();}
    handled=null;
  },true);
}
