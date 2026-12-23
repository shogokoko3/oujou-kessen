// 変更のたびに回す動作確認。失敗があれば終了コード1で終わる。
//   node tools/check.js
const {chromium}=require('playwright');
const {serve}=require('./serve');
const failures=[];
const expect=(ok,label)=>{console.log(`${ok?'ok  ':'FAIL'} ${label}`);if(!ok)failures.push(label);};
(async()=>{
  const {server,url}=await serve();
  const browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  await page.goto(url);

  // 1. 同じ種・同じ操作なら同じ結果になる
  const replay=await page.evaluate(()=>{
    window.requestAnimationFrame=()=>0;
    const real=save;window.save=()=>{};
    const run=seed=>{
      newGame('inspire','frost',seed);G.autoPlay=true;
      let steps=0;while(!G.over&&steps++<20000)step(1/60);
      return JSON.stringify([G.t.toFixed(3),G.sides.map(side=>side.stars),G.commands.length,
        G.ents.map(entity=>[entity.key||entity.kind,entity.x.toFixed(2),entity.y.toFixed(2),entity.hp.toFixed(1)])]);
    };
    const out={same:run(12345)===run(12345),differs:run(12345)!==run(999)};
    window.save=real;
    return out;
  });
  expect(replay.same,'同じ種の試合は同じ結果になる');
  expect(replay.differs,'種が違えば試合は変わる');

  // 2. 全カードを両陣営で出して、例外や不正な数値が出ない
  const cards=await page.evaluate(()=>{
    const real=save;window.save=()=>{};
    const bad=[];
    for(const key of Object.keys(CARDS))for(const team of [0,1]){
      newGame('inspire','frost',7);G.practice=key;
      spawnUnit(1-team,'knight',200,team===0?300:400,5);
      try{
        deploy(team,key,200,team===0?420:280);
        for(let i=0;i<900;i++)step(1/60);
      }catch(error){bad.push(`${key}: ${error.message}`);continue;}
      if(G.ents.some(entity=>!Number.isFinite(entity.x+entity.y+entity.hp)))bad.push(`${key}: 不正な数値`);
    }
    G=null;window.save=real;
    return {count:Object.keys(CARDS).length,bad};
  });
  expect(cards.bad.length===0,`全${cards.count}定義を両陣営で15秒ずつ動かす ${cards.bad.join(' / ')}`);

  // 3. 壊れた保存データでも起動できる
  for(const broken of ['{"cards":{"knight":{"lv":"x","souls":-5},"gone":{"lv":5}},"gems":"<b>","gold":-9,"pity":999}','{"cards":"abc"}','[1,2]','not json']){
    await page.evaluate(value=>localStorage.setItem('oujou-kessen-v1',value),broken);
    await page.reload();
    const state=await page.evaluate(()=>({gems:P.gems,gold:P.gold,pity:P.pity,lv:P.cards.knight?.lv,decks:P.decks?.length,home:Boolean(document.querySelector('.homeBattle'))}));
    expect(Number.isInteger(state.gems)&&state.gold>=0&&state.pity<30&&Number.isInteger(state.lv)&&state.decks===3&&state.home,`壊れた保存データで起動: ${broken.slice(0,24)}`);
  }
  await page.evaluate(()=>localStorage.clear());
  await page.reload();

  // 4. 召喚と強化は通貨を消費し、足りなければ実行しない
  const economy=await page.evaluate(()=>{
    showMenu('gacha');
    const before=P.gems;document.getElementById('pull1').click();
    const paid=before-P.gems;
    document.getElementById('summonReveal').close();
    P.gems=50;const owned=Object.keys(P.cards).length,pulls=P.pulls;
    document.getElementById('pull10').click();
    const blocked=P.pulls===pulls&&P.gems===50;
    P.cards.knight.souls=9999;P.gold=0;showMenu('grow');
    const noGold=!document.querySelector('[data-up="knight"]');
    P.gold=1000;showMenu('grow');
    const level=P.cards.knight.lv;document.querySelector('[data-up="knight"]').click();
    return {paid,blocked,noGold,spent:1000-P.gold,leveled:P.cards.knight.lv===level+1,owned};
  });
  expect(economy.paid===100,'1回召喚で宝石100を消費する');
  expect(economy.blocked,'宝石が足りないと召喚できない');
  expect(economy.noGold,'ゴールドが足りないと強化できない');
  expect(economy.leveled&&economy.spent>0,`強化でゴールドを消費する（${economy.spent}）`);
  await page.evaluate(()=>localStorage.clear());
  await page.reload();

  // 5. 実際のタッチ操作で1試合を通す
  await page.tap('.homeBattle');
  await page.tap('#startMatch');
  await page.tap('#matchGo');
  await page.waitForTimeout(400);
  await page.evaluate(()=>{G.sides[0].mana=10;});
  await (await page.$('#hand .card')).tap();
  const board=await (await page.$('#c')).boundingBox();
  await page.touchscreen.tap(board.x+board.width*.3,board.y+board.height*.75);
  await page.waitForTimeout(300);
  expect(await page.evaluate(()=>G.commands.some(command=>command[1]===0)),'手札をタップして盤面をタップすると出撃する');
  expect(await page.textContent('#info')==='手札を選んで自陣に配置','出撃後に案内文が初期表示へ戻る');
  await page.evaluate(()=>{const core=G.ents.find(entity=>entity.kind==='core'&&entity.team===1);
    G.ents.find(entity=>entity.kind==='tower'&&entity.team===1).alive=false;core.locked=false;damage(core,1e6);});
  expect(await page.evaluate(()=>Boolean(G.ending)&&!G.over),'本陣が落ちた直後は盤面を見せる');
  await page.waitForFunction(()=>G.over,null,{timeout:15000});
  expect(await page.textContent('#resultTitle')==='勝利','結果画面が出る');

  expect(errors.length===0,`コンソールエラーなし ${errors.slice(0,3).join(' / ')}`);
  await browser.close();server.close();
  console.log(failures.length?`\n${failures.length}件失敗`:'\nすべて通過');
  process.exit(failures.length?1:0);
})();
