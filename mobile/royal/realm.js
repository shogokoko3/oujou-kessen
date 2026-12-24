// Shared deck, status and inspection controls.
function isActive(key){
  const deck=selectedDeck();
  return deck.cards.includes(key)||key===LORDS[deck.lord].card;
}
function chiefArt(key){
  const lord=LORDS[key];
  return `<img data-commander="${key}" src="royal/hero-${key}.webp?v=2" alt=""><b>${lord.name}</b><span>${lord.spell}</span><small>マナ ${lord.cost}　変更</small>`;
}
function soulLine(key){
  const own=P.cards[key];
  if(!own)return '';
  const goal=own.lv>=MAX_LV?0:soulNeed(key,own.lv);
  const label=goal?`ソウル ${own.souls} / ${goal}`:'最大レベル';
  return `<span class="soulLine ${upgradeReady(key)?'ready':''}" aria-label="${label}" title="${label}"><i style="width:${goal?Math.min(100,100*own.souls/goal):100}%"></i><small>${goal?(own.souls>9999?'9999+':own.souls)+'/'+goal:'MAX'}</small></span>`;
}
function growthText(key,lv){
  if(lv>=MAX_LV)return '最大レベル';
  const card=CARDS[key],a=cardBattleStats(card,lv),b=cardBattleStats(card,lv+1);
  const names={'対ユニットダメージ':'威力','対ユニットDPS':'DPS','一撃のダメージ':'一撃','回復量 / 回':'回復','自爆ダメージ':'自爆'};
  const gain=a.flatMap(([name,value],i)=>{
    if(b[i][1]===value||name==='対建物ダメージ'||(name==='一撃のダメージ'&&a.some(x=>x[0]==='DPS')))return [];
    return [(names[name]||name)+' '+value+' → '+b[i][1]];
  });
  if(!gain.length&&card.summon?.key){
    const summon=CARDS[card.summon.key];if(summon?.stats)gain.push('召喚HP '+[lv,lv+1].map(l=>Math.round(summon.stats.hp*lvMult(l))).join(' → '));
  }
  return gain.slice(0,2).join('　')||'効果量は固定';
}

// Render a separate, short demonstration with the same attack timelines and rig
// as the match. Never advance a live match or the player's inventory here.
let sampleFrame=0;
function animateCardExample(key){
  cancelAnimationFrame(sampleFrame);
  const c=CARDS[key],dialog=$('cardDialog'),surface=$('sampleCanvas'),button=$('actionSample');
  const brush=surface.getContext('2d');
  const label=()=>setText('sampleHint',(paused?'再生　':'実演　')+(techniqueNames[key]||c.name));
  let scene=null,serial=1,prev=0,paused=reducedEffects,exposed=false;
  preloadBattleSprites([key,'knight','goblin','archer']);
  function begin(){
    resetBattle();
    const lv=$('cardStatMode').value==='tourn'?TOURN_LV[c.rarity]:(P.cards[key]?.lv??INIT_LV[c.rarity]);
    G.sample=true;
    G.practice=key;
    G.sides=[mkSide(null,[key],{[key]:lv}),mkSide(null,[],{})];
    const support=c.ward||c.healSpell||c.haste||c.portal||c.stats?.heal||c.stats?.buffAura||c.stats?.manaGen;
    const far=c.type==='spell'?36:Math.min(58,(c.stats?.range||20)*.5+28);
    const trainingTarget={stunUntil:200,trainingTarget:true,spawnUntil:0};
    if(c.stats?.buildingsOnly){
      addStruct(1,'tower',226,320,lv);
      G.ents[0].stunUntil=200;
    }else if(!support){
      const enemy=spawnUnit(1,'knight',230,350-far,lv,trainingTarget);
      if(c.stats?.sleep||c.stats?.summon||c.type==='building')enemy.stunUntil=1.9;
    }else{
      const ally=spawnUnit(0,'knight',185,385,lv,{spawnUntil:0});
      ally.hp*=.48;ally.trainingAlly=true;
      spawnUnit(1,'knight',220,285,lv,trainingTarget);
    }
    if(c.type!=='spell')deploy(0,key,171,350+far*.72);
    if(c.stats?.summon||c.stats?.manaGen){
      const building=G.ents.find(e=>e.key===key);
      if(building)building.sumT=building.manaT=1.85;
    }
    if(c.seal)G.sides[0].lord='guard';
    scene=G;
  }
  const tick=now=>{
    if(!dialog.open||dialog.dataset.key!==key||!$('app').classList.contains('menuOpen'))return;
    if(document.hidden||now-prev<33){sampleFrame=requestAnimationFrame(tick);return;}
    const live=G,liveId=nextId;
    try{
      if(!scene||scene.t>6.1||(c.type==='spell'&&scene.t>4.3))begin();
      else {G=scene;nextId=serial;}
      const end=G.t+(!prev?(c.type==='spell'?.38:.84):Math.min(.085,(now-prev)/1000));
      while(G.t<end-.00001){
        if(c.type==='spell'&&!G.sampleCast&&G.t>=.43){
          const target=G.ents.find(e=>e.team===(c.healSpell||c.haste||c.ward||c.portal?0:1));
          deploy(0,key,target?.x??196,target?.y??350);G.sampleCast=true;
        }
        step(Math.min(1/30,end-G.t));
      }
      draw();
      // Leave space above the defender for crests, wings and the life bar.
      brush.drawImage(cv,46*DPR,218*DPR,308*DPR,222*DPR,0,0,surface.width,surface.height);
      if(c.seal)setText('sampleHint',G.sampleCast?'次のロード技　0マナ':'ロード技の消費を解除');
      serial=nextId;prev=now;exposed=true;
    }finally{G=live;nextId=liveId;}
    if(!paused)sampleFrame=requestAnimationFrame(tick);
  };
  function play(){
    button.setAttribute('aria-pressed',String(!paused));label();
    cancelAnimationFrame(sampleFrame);
    if(!paused||!exposed)sampleFrame=requestAnimationFrame(tick);
  }
  button.onclick=()=>{paused=!paused;play();};
  dialog.onclose=()=>cancelAnimationFrame(sampleFrame);
  const render=$('cardStatMode').onchange;
  $('cardStatMode').onchange=()=>{render();scene=null;prev=0;exposed=false;play();};
  play();
}
