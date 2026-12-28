import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Run with node tools/check-lineups.mjs in the Site source, or node tests/mobile-lineups.mjs in the game repository.
const mobile=new URL('../mobile/index.html',import.meta.url);
const html=readFileSync(existsSync(mobile)?mobile:new URL('../index.html',import.meta.url),'utf8');
function section(begin,end){
 const from=html.indexOf(begin),to=html.indexOf(end,from);
 assert.ok(from>=0&&to>from,begin);
 return html.slice(from,to);
}
const source=section('const K_SCALE=','const cv=document')+
 section('function shuffle(a)','const BRIDGES=')+
 section('function mkSide(','function mkEnt(')+
 section('function avgLevel(','function randomLord(')+
 section('function grantRewards(','function resultScore(')+
 section('function rollSummonTier(','const browseFilters=')+
 section('const SUMMON_FOCUS_WEIGHT=','const SUMMON_EFFECTS=');
function open(profile,wave=0,random=Math.random){
 const localStorage={getItem:()=>JSON.stringify(profile)};
 return runInNewContext(source.replace(/const RELEASE_WAVE=\d+;/, 'const RELEASE_WAVE='+wave+';')+'\n({P,CARDS,DECK_KEYS,ALL_KEYS,RELEASE_GROUPS,DEFAULT_DECK,LORDS,loadDeckSets,canField,readyForBattle,mkSide,opponentDeck,SUMMON_GATES,pull,grantRewards,summonChance})',{localStorage,Math:Object.assign(Object.create(Math),{random})},{timeout:1000});
}
const fresh=open();
const initial=fresh.P;
const old=fresh.DEFAULT_DECK.slice(1).reverse();
const free=['spearimp',...old];
const exclusive={inspire:'rider',frost:'thunder',guard:'watch',tide:'kraken'};
const mixed=[...Object.values(exclusive),...old.slice(0,4)];
const deferred=fresh.RELEASE_GROUPS.flat();
assert.equal(fresh.ALL_KEYS.length,104);
assert.equal(fresh.DECK_KEYS.length,62);
assert.equal(deferred.length,42);
assert.equal(new Set(deferred).size,42);
assert.ok(free.every(k=>initial.cards[k]&&fresh.DECK_KEYS.includes(k)));
assert.equal(new Set(fresh.DECK_KEYS.map(k=>fresh.CARDS[k].cost)).size,9);
const oldSave={...initial,deckFormat:2,cards:{...initial.cards},decks:[]};
for(const k of fresh.ALL_KEYS)oldSave.cards[k]={lv:8,souls:73};
for(const [lord,pair] of Object.entries(exclusive)){
 const legacy={...initial,deckFormat:undefined,activeDeck:2,decks:[{lord,cards:old},{lord,cards:old,draft:old.slice(0,6)},{lord,cards:old}]};
 const save=open(legacy).P;
 assert.equal(save.activeDeck,2);
 assert.ok(save.decks.every(d=>d.cards.join()===[pair,...old].join()&&d.lord===lord));
 assert.equal(save.decks[1].draft.join(),[pair,...old.slice(0,6)].join());
 const restored=open({...oldSave,decks:[{lord,cards:free},{lord,cards:[pair,...old]},{lord,cards:mixed}]});
 const [regular,withOwn,wrong]=restored.P.decks;
 assert.equal(regular.cards.join(),free.join());
 assert.ok(restored.readyForBattle(regular)&&restored.readyForBattle(withOwn));
 assert.ok(!restored.readyForBattle(wrong));
 assert.equal(wrong.cards.join(),mixed.map(k=>!Object.values(exclusive).includes(k)||k===pair?k:null).join());
 assert.equal(JSON.stringify(open(restored.P).P.decks),JSON.stringify(restored.P.decks));
 for(const d of [regular,withOwn]){
   const side=restored.mkSide(lord,d.cards,{});
   assert.equal(side.hand.length,4);
   assert.equal(side.queue.length,4);
   assert.equal([...side.hand,...side.queue].sort().join(),[...d.cards].sort().join());
 }
}
const mono=open({...initial,deckFormat:undefined,decks:undefined,deck:old,_draft:old.slice(1)}).P;
assert.equal(mono.decks[0].draft.length,7);
assert.equal(mono.decks[0].cards.join(),['rider',...old].join());
for(const bad of ['skel1','knight','unknown','redtower']){
 const invalid=open({...initial,decks:[{cards:[bad,...old],lord:'guard'}]}).P;
 assert.ok(fresh.readyForBattle(invalid.decks[0])&&!invalid.decks[0].cards.includes('rider'));
}
const migrated=open({...oldSave,decks:[{lord:'tide',cards:deferred.slice(0,8)},{lord:'guard',cards:['rider','watch',...deferred.slice(0,6)]}]});
assert.ok(migrated.P.decks[0].cards.every(k=>k===null));
assert.equal(migrated.P.decks[1].cards.filter(Boolean).join(),'watch');
assert.equal(open(migrated.P).P.decks[0].cards.filter(Boolean).length,0);
for(let wave=0;wave<=6;wave++){
 const g=open(oldSave,wave);
 const keys=g.DECK_KEYS;
 assert.equal(keys.length,62+7*wave);
 assert.ok(keys.every(k=>!deferred.slice(wave*7).includes(k)));
 for(const [lord,pair] of Object.entries(exclusive)){
   assert.equal(keys.filter(k=>g.canField(k,lord)).length,keys.length-3);
   for(const key of g.ALL_KEYS){
     const cards=[key,...free.filter(k=>k!==key).slice(0,7)];
     const expected=keys.includes(key)&&(key===pair||!Object.values(exclusive).includes(key));
     assert.equal(g.readyForBattle({lord,cards}),expected);
     const profile={cards:g.P.cards,decks:[{cards,lord}],deckFormat:2};
     const result=g.loadDeckSets(profile).decks[0];
     assert.equal(result.cards[0],expected?key:null);
     assert.equal(result.cards.slice(1).join(),cards.slice(1).join());
   }
   for(let i=0;i<100;i++){
     const enemy=g.opponentDeck(lord);
     assert.equal(new Set(enemy).size,8);
     assert.ok(enemy.every(k=>g.canField(k,lord)));
   }
 }
 // Verify that the UI and real tickets agree, including future public releases.
 const spotlights=g.SUMMON_GATES.flatMap(gate=>[...gate.focus]).sort();
 assert.equal(spotlights.join(),[...keys].sort().join(),'Every piece has exactly one spotlight');
 for(const gate of g.SUMMON_GATES){
   assert.equal(Object.values(gate.rates).reduce((total,value)=>total+value,0),100);
   assert.equal(gate.rates.LE,16);
   assert.equal(gate.examples.length,4);
   assert.equal(new Set(gate.examples.map(k=>g.CARDS[k].rarity)).size,4);
   for(const guaranteed of [false,true]){
     let sum=0;
     for(const [tier,pool] of Object.entries(gate.pools)){
       const tierPercent=guaranteed?(tier==='LE'?100:0):gate.rates[tier];
       const candidates=keys.filter(k=>g.CARDS[k].rarity===tier);
       assert.ok(pool.tickets.every(k=>candidates.includes(k)));
       for(const k of candidates){
         const count=pool.tickets.filter(ticket=>ticket===k).length;
         assert.equal(count,!gate.focus.has(k)?1:g.CARDS[k].lord?2:3);
         const displayed=g.summonChance(gate,k,guaranteed);
         assert.ok(Math.abs(displayed-tierPercent*count/pool.tickets.length)<1e-10);
         sum+=displayed;
       }
     }
     assert.ok(Math.abs(sum-100)<1e-9);
     assert.ok(deferred.slice(wave*7).every(k=>g.summonChance(gate,k,guaranteed)===0));
   }
   g.P.pity=49;
   assert.equal(g.CARDS[g.pull(1,gate)[0].k].rarity,'LE');
   assert.equal(g.P.pity,0);
   assert.ok(gate.examples.every(k=>gate.focus.has(k)&&keys.includes(k)));
   const pools=Object.values(gate.pools);
   assert.ok(pools.every(p=>p.featured.length&&p.other.length));
   assert.equal(pools.flatMap(p=>[...p.featured,...p.other]).sort().join(),[...keys].sort().join());
   assert.ok(g.pull(1000,gate).every(x=>keys.includes(x.k)));
 }
 for(let i=0;i<100;i++)assert.ok(g.grantRewards('win').got.every(x=>keys.includes(x.key)));
 for(const k of deferred.slice(wave*7)){
   assert.equal(g.P.cards[k].lv,8);
   assert.equal(g.P.cards[k].souls,73);
 }
}
const returned=open(migrated.P,6);
for(const k of deferred){
 assert.equal(returned.P.cards[k].lv,8);
 assert.equal(returned.P.cards[k].souls,73);
}
assert.equal(fresh.mkSide(null,['rider'],{}).hand.length,1);
assert.equal(fresh.mkSide(null,[],{}).hand.length,0);

// Use a fixed generator inside the isolated game. Keep the app's RNG untouched.
if(process.argv.includes('--sample')){
 let seed=581713;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const sample=open(undefined,0,random),N=100000;
 for(const gate of sample.SUMMON_GATES){
   const count={BR:0,SR:0,GR:0,LE:0},seen={},p=sample.P;
   p.pity=0;
   let forced=0;
   for(let i=0;i<N;i+=10){
     let missed=p.pity;
     for(const {k} of sample.pull(10,gate)){
       const r=sample.CARDS[k].rarity;
       if(missed===49){assert.equal(r,'LE');forced++;}
       else{count[r]++;seen[k]=(seen[k]||0)+1;}
       missed=r==='LE'?0:missed+1;
     }
     assert.equal(p.pity,missed);
   }
   const trials=N-forced;
   for(const [r,n] of Object.entries(count))assert.ok(Math.abs(100*n/trials-gate.rates[r])<.65,r);
   assert.equal(Object.keys(seen).length,62);
   for(const k of sample.DECK_KEYS){
     const rate=sample.summonChance(gate,k,false)/100;
     assert.ok(Math.abs(seen[k]-rate*trials)<6*Math.sqrt(rate*(1-rate)*trials),k);
   }
   console.log(gate.name,{count,forced,seen:Object.keys(seen).length});
 }
}
console.log('PASS: 7 release states, 104 pieces x 4 lords, old decks and saved levels, AI, rewards, gates, practice.');
