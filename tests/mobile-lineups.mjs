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
 section('function avgLevel(','function randomLord(');
function open(profile){
 const localStorage={getItem:()=>JSON.stringify(profile)};
 return runInNewContext(source+'\n({P,CARDS,DECK_KEYS,DEFAULT_DECK,LORDS,loadDeckSets,mkSide,opponentDeck})',{localStorage},{timeout:1000});
}
const fresh=open();
const initial=fresh.P;
const old=fresh.DEFAULT_DECK.slice(1).reverse();
const free=['spearimp',...old];
const former=['rider','watch','thunder','kraken'];
assert.equal(fresh.DECK_KEYS.length,104);
assert.ok(free.every(k=>initial.cards[k]));
const mixed=[...former,...old.slice(0,4)];
for(const lord of Object.keys(fresh.LORDS)){
 const pair=fresh.LORDS[lord].card;
 const legacy={...initial,deckFormat:undefined,activeDeck:2,decks:[{lord,cards:old},{lord,cards:old,draft:old.slice(0,6)},{lord,cards:old}]};
 legacy.cards.spearimp={lv:8,souls:33};
 const save=open(legacy).P;
 assert.equal(save.activeDeck,2);
 assert.ok(save.decks.every(d=>d.cards.join()===[pair,...old].join()&&d.lord===lord));
 assert.equal(save.decks[1].draft.join(),[pair,...old.slice(0,6)].join());
 assert.equal(save.cards.spearimp.lv,8);
 assert.equal(save.cards.spearimp.souls,33);
 save.decks[0].cards=free;
 save.decks[2].cards=mixed;
 const loaded=open(save);
 assert.equal(JSON.stringify(loaded.P.decks),JSON.stringify(save.decks));
 for(const d of loaded.P.decks){
   const side=loaded.mkSide(lord,d.cards,{});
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
 assert.equal(invalid.decks[0].cards.join(),fresh.DEFAULT_DECK.join());
}
for(const key of fresh.DECK_KEYS){
 const cards=[key,...free.filter(k=>k!==key).slice(0,7)];
 const profile={cards:{...initial.cards,[key]:{lv:5,souls:0}},decks:[{cards,lord:'guard'}],deckFormat:2};
 assert.equal(fresh.loadDeckSets(profile).decks[0].cards.join(),cards.join());
 const enemy=fresh.opponentDeck();
 assert.equal(new Set(enemy).size,8);
 assert.ok(enemy.every(k=>fresh.DECK_KEYS.includes(k)));
}
assert.equal(fresh.mkSide(null,['rider'],{}).hand.length,1);
assert.equal(fresh.mkSide(null,[],{}).hand.length,0);
console.log('PASS: 104 choices, four commanders, all presets, old drafts, upgrades, invalid entries, 8-piece AI, practice.');
