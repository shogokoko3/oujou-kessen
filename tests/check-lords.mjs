// Play the mobile engine without drawing the board. Only trusted local game sources.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {parseArgs} from 'node:util';
const mobile=new URL('../mobile/index.html',import.meta.url);
const path=existsSync(mobile)?mobile:new URL('../index.html',import.meta.url);
const options=Object.fromEntries(['source','blocks','seed','workers','out','mode','style','step'].map(k=>[k,{type:'string'}]));
const {values:opts}=parseArgs({options});
const blocks=Number(opts.blocks||12), seed=Number(opts.seed||43811), stepRate=Number(opts.step||30);
const workers=Math.min(blocks,Number(opts.workers||Math.min(6,Math.max(1,availableParallelism()-2))));
if(!Number.isSafeInteger(blocks)||blocks<1||!Number.isSafeInteger(workers)||workers<1||![15,30,60].includes(stepRate))throw Error('Invalid arguments');
if(!Number.isSafeInteger(seed)||!['tourn','normal'].includes(opts.mode||'tourn')||!['cost','fixed','role','shared'].includes(opts.style||'cost'))throw Error('Unknown mode, style or invalid seed');
const html=readFileSync(opts.source||path,'utf8').replaceAll('\r','');
function section(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i);
 if(i<0||j<i)throw Error('Missing section '+start);
 return html.slice(i,j);
}
const engine=[
 section('const MOVE_SPEED_SCALE=','const gameApp='),
 section('const K_SCALE=','const cv=document'),
 section('let G=null,nextId','function grantRewards('),
 section('const FINISH_SECONDS=','function endGame('),
 section('function timeUp()','function updateMotion('),
 section('function manaBoosted()','/* ---------- 描画'),
].join('\n');
function simulate(blocksHere,seed,mode,style,stepRate){
 let state=seed>>>0;
 Math.random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 P.mode=mode;
 P.difficulty='hard';
 for(const k of DECK_KEYS)P.cards[k]={lv:5,souls:0};
 const lords=Object.keys(LORDS),make=opponentDeck,deploy0=deploy,attack0=attack,cast0=castLord;
 const rows=[];
 let stats;
 // water counts deployments outside the bridge lanes. hit and fort count
 // attacks started, not confirmed damage. fortDmg and kills are estimates.
 function blank(){
   return {deploy:0,alone:0,front:0,dry:0,water:0,hit:0,fort:0,fortDmg:0,shots:0,casts:0,stops:0,hits:0,overlap:0,kills:0,first:0,covered:0,shield:0,air:0};
 }
 deploy=(t,k,x,y)=>{
   const s=stats[t];
   if(k===LORDS[G.sides[t].lord].card){
     s.deploy++;
     if(!s.first)s.first=G.t;
     const near=G.ents.filter(e=>e.alive&&!e.isStruct&&Math.hypot(e.x-x,e.y-y)<165);
     if(!near.some(e=>e.team===t))s.alone++;
     if(!near.some(e=>e.team!==t))s.dry++;
     if(fy(t,y)>=280)s.front++;
     if(!onBridge({x}))s.water++;
     if(k==='thunder'){
       const c=CARDS[k], m=lvMult(G.sides[t].levels[k]);
       for(const e of G.ents)if(e.alive&&e.team!==t&&!e.isStruct&&Math.hypot(e.x-x,e.y-y)<=c.radius+e.r*.5){
         s.hits++;if(e.stunUntil>G.t)s.overlap++;if(e.hp+e.shield<=c.dmg*m)s.kills++;
       }
     }
   }
   return deploy0(t,k,x,y);
 };
 const actors=new Set(),fortActors=new Set();
 attack=(e,t,p)=>{
   if(e.key===LORDS[G.sides[e.team].lord].card){
     const s=stats[e.team];s.shots++;
     if(!actors.has(e)){actors.add(e);s.hit++}
     if(t.kind==='tower'||t.kind==='core'){s.fortDmg+=Math.min(t.hp,dmgOut(e));if(!fortActors.has(e)){fortActors.add(e);s.fort++}}
     if(t.air)s.air++;
     if(e.shield>0||G.t<e.buffUntil)s.shield++;
   }
   return attack0(e,t,p);
 };
 castLord=(t,x,y)=>{
   const inRange=G.ents.filter(e=>e.alive&&Math.hypot(e.x-x,e.y-y)<=LORDS[G.sides[t].lord].radius);
   const ok=cast0(t,x,y);
   if(ok){
     const s=stats[t];s.casts++;
     if(inRange.some(e=>e.team===t&&e.key===LORDS[G.sides[t].lord].card))s.covered++;
     if(inRange.some(e=>e.team!==t&&e.kind==='tower'))s.stops++;
   }
   return ok;
 };
 const ord=k=>CARDS[k].type;
 function build(lord,common){
   const key=LORDS[lord].card;
   let plain=common;
   if(!plain)for(let i=0;i<100;i++){plain=make(lord);if(!plain.includes(key))break;}
   if(plain.includes(key)||plain.length!==8)throw Error('Could not generate a legal plain deck');
   const score=k=>{
     const a=CARDS[key],b=CARDS[k];
     const referenceCost=style==='fixed'?{rider:4,kraken:6,watch:5,thunder:2}[key]:a.cost;
     let n=(a.type===b.type?0:5)+Math.abs(referenceCost-b.cost);
     if(style==='role'){
       if(key==='rider'&&!b.stats?.buildingsOnly)n+=7;
       if(key==='thunder'&&!b.dmg)n+=6;
       if(key==='kraken'&&(b.stats?.air||b.stats?.range>60||b.stats?.buildingsOnly))n+=5;
       if(key==='watch'&&ord(k)!=='building'&&ord(k)!=='spell')n+=4;
       if(b.stats?.hitsAir&&!a.stats?.hitsAir)n+=3;
     }
     return n;
   };
   const replaced=plain.slice().sort((a,b)=>score(a)-score(b))[0];
   const withCard=plain.map(k=>k===replaced?key:k);
   return {lord,replaced,decks:[plain,withCard]};
 }
 // Keep the seven other slots and the RNG seed unchanged across substitutions.
 function play(a,b,first,second,rng){
   state=rng;
   const lhs=a.decks[first],rhs=b.decks[second];
   selectedDeck().lord=a.lord;selectedDeck().cards=lhs;
   opponentDeck=()=>rhs;
   stats=[blank(),blank()];actors.clear();fortActors.clear();
   if(!newGame(a.lord,b.lord))throw Error('Invalid lineup');
   for(const [t,deck] of [lhs,rhs].entries()){
     const actual=[...G.sides[t].hand,...G.sides[t].queue];
     if(actual.length!==8||new Set(actual).size!==8||!deck.every(k=>actual.includes(k)&&canField(k,G.sides[t].lord)))throw Error('Unexpected battle deck');
   }
   G.autoPlay=true;
   for(let frame=0;frame<245*stepRate&&!G.over&&!G.ending;frame++)step(1/stepRate);
   const res=G.ending?.res||G.result;
   if(!res)throw Error('No resolution');
   const score=res==='win'?1:res==='lose'?-1:0;
   const hp=t=>G.ents.filter(e=>e.team===t&&(e.kind==='core'||e.kind==='tower')).reduce((n,e)=>n+e.hp,0);
   const sums=[hp(0),hp(1)];
   for(let t=0;t<2;t++){
     const c=t?b:a,on=t?second:first;
     const card=CARDS[c.replaced], diff=sums[t]-sums[1-t];
     rows.push({lord:c.lord,on,score:t?-score:score,other:(t?a:b).lord,otherOn:t?first:second,side:t,swap:c.replaced,
       lostAir:!!(card.stats?.hitsAir&&!CARDS[LORDS[c.lord].card].stats?.hitsAir),change:CARDS[LORDS[c.lord].card].cost-card.cost,
       hp:Math.round(diff),seconds:Math.round(G.t),...stats[t]});
   }
 }
 // Each block contains 28 unordered pairings of eight configurations.
 // Mirror each pairing to cancel the AI's turn order and map orientation.
 for(const block of blocksHere){
   // In shared mode, give all four lords exactly the same eight common pieces.
   // Only the optional substitution varies. Resample the common deck each block.
   state=(seed+block*9973)>>>0;
   const common=style==='shared'?build(lords[0]).decks[0]:null;
   for(let i=0;i<4;i++)for(let j=i;j<4;j++){
     const fixture=(seed+block*9973+i*1153+j*109)>>>0;
     state=fixture;
     const a=build(lords[i],common),b=build(lords[j],common);
     for(const [x,y] of (i===j?[[0,1]]:[[0,0],[0,1],[1,0],[1,1]])){
       const rng=(fixture*16807)>>>0;
       play(a,b,x,y,rng);
       play(b,a,y,x,rng);
     }
   }
 }
 return rows;
}
if(!isMainThread){
 // Projectiles use the actor's world coordinates for physics. Skip drawing
 // their visual sockets and HUD and stop before the post-match reward screen.
 const ui='const window={},localStorage={getItem:()=>null},reducedEffects=true,DEFAULT_INFO="",cv={},elf={},$=()=>elf;let infoTimer=0;function empty(){};const setText=empty,setInfo=empty,renderHand=empty,cancelPlacement=empty,updateUI=empty;function projectileLaunchPoint(e){return {x:e.x,y:e.y}};function endGame(res){G.result=res;G.over=true}';
 const run=new Function('"use strict";'+ui+'\n'+engine+'\nreturn ('+simulate.toString()+');')();
 parentPort.postMessage(run(workerData,seed,opts.mode||'tourn',opts.style||'cost',stepRate));
}else{
 const start=Date.now();
 const sets=Array.from({length:workers},()=>[]);
 for(let i=0;i<blocks;i++)sets[i%workers].push(i);
 const data=(await Promise.all(sets.map(set=>new Promise((resolve,reject)=>{
   const worker=new Worker(new URL(import.meta.url),{workerData:set,argv:process.argv.slice(2)});
   worker.on('message',resolve);worker.on('error',reject);
 })))).flat();
 if(opts.out)writeFileSync(opts.out,JSON.stringify(data));
 if(data.length!==112*blocks)throw Error('Missing match');
 console.log('Win rate (off, on), draws included in denominator', {blocks,seed,mode:opts.mode||'tourn',style:opts.style||'cost',stepRate});
 console.log(data.length/2,'matches',((Date.now()-start)/1000).toFixed(1),'seconds');
 const groups={};
 for(const s of data){
   const g=groups[s.lord]??=[[],[]];g[s.on].push(s.score);
 }
 for(const [lord,g] of Object.entries(groups))console.log(lord,...g.map(items=>{
   const w=items.filter(x=>x===1).length,d=items.filter(x=>x===0).length;
   return (100*w/items.length).toFixed(1)+'% '+w+'W/'+d+'D/'+items.length;
 }));
}
