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
 section('const SUMMON_FOCUS_RATE=','const SUMMON_EFFECTS=');
function open(profile,wave=0){
 const localStorage={getItem:()=>JSON.stringify(profile)};
 return runInNewContext(source.replace(/const RELEASE_WAVE=\d+;/, 'const RELEASE_WAVE='+wave+';')+'\n({P,CARDS,DECK_KEYS,ALL_KEYS,RELEASE_GROUPS,DEFAULT_DECK,LORDS,loadDeckSets,canField,readyForBattle,mkSide,opponentDeck,SUMMON_GATES,pull,grantRewards})',{localStorage},{timeout:1000});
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
 for(const gate of g.SUMMON_GATES){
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
console.log('PASS: 7 release states, 104 pieces x 4 lords, old decks and saved levels, AI, rewards, gates, practice.');
