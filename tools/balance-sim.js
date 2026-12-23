// AI同士の自動対戦でバランスを測る。
//   node tools/balance-sim.js [試合数=600] [相手の強さ=hard] [--cards]
// 自分側は常に「つよい」のAI。大会戦ルール（レベル固定）、両者ランダムデッキ。
// --cards を付けると、カード別・ロード別の勝率も出す（1,500試合以上を推奨）。
const {chromium}=require('playwright');
const {serve}=require('./serve');
(async()=>{
  const total=Number(process.argv[2])||600,level=process.argv[3]&&!process.argv[3].startsWith('-')?process.argv[3]:'hard';
  const perCard=process.argv.includes('--cards');
  const {server,url}=await serve();
  const browser=await chromium.launch();
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(url);
  await page.evaluate(level=>{
    window.requestAnimationFrame=()=>0;   // 描画を止めて計算だけ回す
    for(const key of DECK_KEYS)P.cards[key]??={lv:5,souls:0};
    P.mode='tourn';P.difficulty=level;
    window.save=()=>{};                   // 検証で保存データを書き換えない
  },level);
  const sum={n:0,low:0,high:0,draw:0,zero:0,core:0,full:0,time:0,bad:0,idle:0,cards:{},lords:{}};
  for(let done=0;done<total;){
    const batch=Math.min(50,total-done);
    const part=await page.evaluate(batch=>{
      const out={n:0,low:0,high:0,draw:0,zero:0,core:0,full:0,time:0,bad:0,idle:0,cards:{},lords:{}};
      const tally=(table,key,won)=>{const row=table[key]||(table[key]=[0,0]);row[0]++;if(won)row[1]++;};
      for(let match=0;match<batch;match++){
        selectedDeck().cards=opponentDeck();
        const lord=randomLord();
        newGame(lord);G.autoPlay=true;
        const decks=G.sides.map(side=>[...side.hand,...side.queue]);
        let steps=0;
        while(!G.over&&steps++<9000){step(1/20);if(G.sides[1].mana>=10)out.idle+=1/20;}
        const outcome=document.querySelector('.matchResult')?.dataset.outcome;
        const [low,high]=G.sides.map(side=>side.stars);
        out.n++;out[outcome==='win'?'low':outcome==='lose'?'high':'draw']++;
        if(low+high===0)out.zero++;
        if(low===3||high===3)out.core++;
        if(G.t>=239)out.full++;
        out.time+=G.t;
        if(!G.over||G.ents.some(entity=>!Number.isFinite(entity.x+entity.y+entity.hp)))out.bad++;
        decks.forEach((deck,team)=>{
          const won=outcome===(team===0?'win':'lose');
          for(const key of deck)tally(out.cards,key,won);
          tally(out.lords,G.sides[team].lord,won);
        });
      }
      return out;
    },batch);
    for(const key of ['n','low','high','draw','zero','core','full','time','bad','idle'])sum[key]+=part[key];
    for(const table of ['cards','lords'])for(const [key,[seen,won]] of Object.entries(part[table])){
      const row=sum[table][key]||(sum[table][key]=[0,0]);row[0]+=seen;row[1]+=won;
    }
    done+=batch;
  }
  const rate=value=>(100*value/sum.n).toFixed(1)+'%';
  console.log(`試合数 ${sum.n}（相手: ${level}）`);
  console.log(`下側（つよい）の勝ち ${rate(sum.low)} / 上側の勝ち ${rate(sum.high)} / 引き分け ${rate(sum.draw)}`);
  console.log(`0-0のまま ${rate(sum.zero)} / 本陣陥落 ${rate(sum.core)} / 240秒まで ${rate(sum.full)} / 平均 ${(sum.time/sum.n).toFixed(0)}秒`);
  console.log(`相手がマナ満タンで止まった時間 平均 ${(sum.idle/sum.n).toFixed(1)}秒 / 異常終了 ${sum.bad} / 例外 ${errors.length}`);
  if(perCard){
    const names=await page.evaluate(()=>Object.fromEntries([...Object.entries(CARDS).map(([key,card])=>[key,card.name]),
      ...Object.entries(LORDS).map(([key,lord])=>[key,lord.name])]));
    const list=table=>Object.entries(table).map(([key,[seen,won]])=>[key,seen,100*won/seen]).sort((a,b)=>b[2]-a[2]);
    console.log('\nロード別勝率');
    for(const [key,seen,win] of list(sum.lords))console.log(`  ${win.toFixed(1)}%  ${names[key]} (${key}, ${seen}回)`);
    console.log('\nカード別勝率（そのカードを含むデッキの勝率）');
    for(const [key,seen,win] of list(sum.cards))console.log(`  ${win.toFixed(1)}%  ${names[key]} (${key}, ${seen}回)`);
  }
  if(errors.length)console.log(errors.slice(0,5));
  await browser.close();server.close();
  process.exit(sum.bad||errors.length?1:0);
})();
