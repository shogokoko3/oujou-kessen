// Node.js 24.4+, Chrome or Chromium. No changes to the player's browser profile.
import {existsSync, mkdtempDisposableSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

function checkGame(){
  const errors=[];
  function test(label,run){
    try{run();}
    catch(err){errors.push(label+' - '+err.message);}
  }
  function check(ok,reason){if(!ok)throw Error(reason);}
  const begin=()=>{
    if($('pauseDialog').open)$('pauseDialog').close();
    P=freshProfile();
    newGame('inspire','guard');
    enterField(DEFAULT_INFO);
  };
  const tower=team=>G.ents.find(e=>e.kind==='tower'&&e.team===team);
  const core=team=>G.ents.find(e=>e.kind==='core'&&e.team===team);
  const kill=e=>damage(e,e.maxHp*10);
  test('core protection',()=>{
    begin();
    kill(core(1));
    check(core(1).alive,'core can be destroyed before the first step');
    kill(tower(1));
    check(!core(1).locked,'destroying a tower must unlock the core immediately');
  });
  test('regulation score',()=>{
    begin();step(.01);kill(tower(1));step(.01);kill(core(1));
    kill(tower(1));kill(tower(0));
    check(G.sides[0].stars===3&&G.sides[1].stars===0,'score changed after decisive hit');
  });
  test('overtime and reward',()=>{
    begin();step(.01);timeUp();kill(tower(1));kill(tower(0));
    check(G.sides[0].stars===1&&G.sides[1].stars===0,'second hit changed sudden death score');
    const mana=G.sides[0].mana;
    for(let i=0;i<40;i++)step(.04);
    check(!G.over&&G.sides[0].mana===mana,'match still simulating or ending too early');
    for(let i=0;i<5;i++)step(.04);
    check(G.over&&$('resultTitle').textContent==='勝利','no victory');
    const gems=P.gems;endGame('win','');
    check(gems>1000&&P.gems===gems,'reward missing or duplicated');
  });
  test('input during finish',()=>{
    begin();timeUp();kill(tower(0));
    $('hand').firstElementChild.click();$('pauseMatch').click();
    check(!G.selected&&!$('pauseDialog').open,'card or pause active during defeat');
  });
  test('background during drag',()=>{
    begin();
    handDrag={id:5,game:G,active:true};G.selected=G.sides[0].hand[0];G.hover={x:100,y:410};
    Object.defineProperty(document,'hidden',{value:true,configurable:true});
    try{document.dispatchEvent(new Event('visibilitychange'));}
    finally{delete document.hidden;}
    check(G.paused&&!handDrag&&!G.selected&&!G.hover,'background game still active or stale drag');
  });
  test('practice isolation',()=>{
    begin();startPractice('knight');
    check(G.sides.every(s=>!s.lord&&!s.queue.length)&&!G.myLord,'normal deck or lord in training');
    check(!$('lordBtn').getClientRects().length&&!$('nextCard').children.length,'stale lord or next card');
    $('lordBtn').click();
    check(!G.selected&&!castLord(0,100,410),'lord can be cast');
    check(!G.callout,'normal match banner in training');
  });
  test('practice every card and return to a match',()=>{
    check(DECK_KEYS.length>0,'empty catalog');
    for(const key of DECK_KEYS){
      startPractice(key);
      check(G.sides[0].hand.join()===key,'wrong practice hand '+key);
      check(tryDeploy(0,key,100,415),'cannot deploy '+key);
      for(let i=0;i<60;i++)step(.04);
      updateUI();
      check(!G.over&&G.sides[0].hand[0]===key&&!G.sides[0].freeLord,'practice state leaked '+key);
    }
    begin();
    check($('lordBtn').getClientRects().length&&$('nextCard').children.length===1,'normal hand incomplete');
    G.sides[0].lordCd=0;
    check(castLord(0,200,450),'normal lord blocked');
  });
  test('profile repair',()=>{
    const profile=freshProfile();profile.cards.knight.lv=1;
    profile.decks[0].lord=['guard'];profile.difficulty=['easy'];
    const loaded=loadDeckSets(sanitizeProfile(profile));
    check(soulNeed('knight',loaded.cards.knight.lv)>0,'negative upgrade cost');
    check(typeof loaded.decks[0].lord==='string','invalid lord accepted');
    check(typeof loaded.difficulty==='string','invalid AI setting');
  });
  test('draft saved without overwriting the playable deck',()=>{
    P=freshProfile();selectedDeck().draft=DEFAULT_DECK.slice(0,3);
    showMenu('deck');
    document.querySelector('[data-k="golem"]').click();
    const profile=JSON.parse(localStorage.getItem(SAVE_KEY));
    const deck=profile.decks[profile.activeDeck];
    check(deck.cards.join()===DEFAULT_DECK.join()&&deck.draft?.join()===DEFAULT_DECK.slice(0,4).join(),'draft missing or changed saved deck');
  });
  test('AI difficulty and deck persistence',()=>{
    const profile=freshProfile();profile.activeDeck=2;profile.mode='tourn';
    profile.difficulty='hard';profile.decks[2].lord='tide';profile.seen.rules=true;
    const p=loadDeckSets(sanitizeProfile(JSON.parse(JSON.stringify(profile))));
    check(p.activeDeck===2&&p.decks[2].lord==='tide'&&p.difficulty==='hard'&&p.seen.rules&&p.mode==='tourn','valid settings lost');
  });
  return errors;
}

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.equal(html,readFileSync(new URL('../dist/index.html',import.meta.url),'utf8'),'dist is stale');
const chrome=process.env.CHROME_PATH||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(existsSync);
assert.ok(chrome,'Set CHROME_PATH to the Chrome executable');
const tmp=mkdtempDisposableSync(join(tmpdir(),'oujou-regression-'));
try{
  const page=join(tmp.path,'check.html');
  const base=new URL('../dist/',import.meta.url).href;
  const probe='<script>try{document.body.textContent="RESULT "+JSON.stringify(('+checkGame.toString()+')());}catch(e){document.body.textContent="ERROR "+e.stack;}</script>';
  writeFileSync(page,html.replace('<head>',()=>'<head><base href="'+base+'">').replace('</body>',()=>probe+'</body>'));
  const dom=execFileSync(chrome,['--headless','--mute-audio','--disable-background-networking','--no-first-run',
    '--user-data-dir='+join(tmp.path,'profile'),'--dump-dom',pathToFileURL(page).href],
    {encoding:'utf8',timeout:40000,windowsHide:true,stdio:['ignore','pipe','pipe'],maxBuffer:3000000});
  const result=dom.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1].trim();
  if(result!=='RESULT []')throw Error(result?.slice(0,1600)||'No test result');
  console.log('PASS battle, practice, input, deck, profile and dist parity');
}finally{tmp.remove();}
