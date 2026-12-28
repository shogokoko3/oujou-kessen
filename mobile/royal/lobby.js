// Commands shared by the lobby, formation editor and sortie screen.
function deckSetPicker(){
  return `<div class="presetBar" role="group" aria-label="使用するデッキ">
    <b>デッキ</b>${P.decks.map((d,i)=>`<button type="button" data-preset="${i}" aria-pressed="${P.activeDeck===i}" aria-label="デッキ${i+1}・${LORDS[d.lord].name}">${i+1}</button>`).join('')}
  </div>`;
}
function bindDeckSetPicker(tab){
  for(const b of $('tabBody').querySelectorAll('[data-preset]')){
    b.onclick=()=>{
      const index=Number(b.dataset.preset);
      if(!P.decks[index]||P.activeDeck===index)return;
      P.activeDeck=index;
      save();
      showMenu(tab);
      $('tabBody').querySelector(`[data-preset="${index}"]`).focus({preventScroll:true});
    };
  }
}
function refreshGrowBadge(){
  const count=DECK_KEYS.filter(upgradeReady).length;
  const badge=$('menuNav').querySelector('[data-tab="grow"] .growBadge');
  if(badge){
    badge.hidden=!count;
    badge.textContent=count;
    badge.setAttribute('aria-label','強化可能 '+count+'種');
  }
}

// Comparing a lord is reversible. Only the explicit action commits to this preset.
function chooseCommander(onApply,slots=selectedDeck().cards){
  const deck=selectedDeck(),dialog=document.createElement('dialog');
  dialog.className='courtSheet';
  dialog.id='deckSettingsDialog';
  dialog.setAttribute('aria-labelledby','commanderHeading');
  dialog.innerHTML=`<header><h2 id="commanderHeading">ロードを選ぶ</h2><form method="dialog"><button class="softKey">閉じる</button></form></header>
    <div class="sheetScroll"><div class="commanders">
      ${Object.entries(LORDS).map(([id,l])=>`<button type="button" data-deck-lord="${id}" aria-pressed="false">${lordPortrait(id)}<b>${l.name}</b>${deck.lord===id?'<small>使用中</small>':''}</button>`).join('')}
    </div>
    <div id="commanderInfo" aria-live="polite"></div></div>
    <footer><button type="button" class="goldKey" id="useLord"></button></footer>`;
  $('tabBody').append(dialog);
  let preview=deck.lord;
  const choices=dialog.querySelectorAll('[data-deck-lord]');
  function inspect(key){
    preview=key;
    const lord=LORDS[key],card=CARDS[lord.card];
    const removed=[...deck.cards,...slots].find(k=>k&&!canField(k,key));
    dialog.dataset.lord=key;
    for(const choice of choices)choice.setAttribute('aria-pressed',String(choice.dataset.deckLord===key));
    $('commanderInfo').innerHTML=`<section class="commanderView" style="--portrait-art:url('${new URL(`royal/hero-${key}.webp?v=2`,document.baseURI).href}')"><h3>${lord.name}</h3><span>${removed?'変更すると「'+CARDS[removed].name+'」が外れます':'専用駒を入れずに編成できます'}</span></section>
      <div class="spellRead"><h3>${lord.spell} <small>マナ ${lord.cost}</small></h3><p>${key==='frost'?'敵・砦・本陣を4秒間凍結':lord.desc.split('。')[0]}。</p></div>
      <button class="uniqueCard" id="viewUnique" type="button">${figurine(card)}<span>専用駒（任意）${slots.includes(lord.card)?' ・ 編成中':''}<b>${card.name}　マナ ${card.cost}</b></span><span>詳細を見る</span></button>
      <p class="planText">${({inspire:'前衛で攻め、対空で支援',frost:'凍結に範囲攻撃を重ねる',guard:'盾役を守り、後衛で迎撃',tide:'水流で距離を取り遠隔攻撃'})[key]}</p>`;
    $('viewUnique').onclick=()=>showCardDetails(lord.card);
    $('useLord').disabled=key===deck.lord;
    $('useLord').textContent=key===deck.lord?'使用中　ほかのロードを選んで比較':removed?'変更して空き枠を選ぶ':lord.name+'に変更';
  }
  for(const choice of choices)choice.onclick=()=>inspect(choice.dataset.deckLord);
  $('useLord').onclick=()=>{
    const change=deck.lord!==preview;
    if(change){
      deck.lord=preview;
      deck.cards=legalSlots(deck.cards,preview);
      if(deck.draft){
        deck.draft=legalSlots(deck.draft,preview);
        if(!deck.draft.some(Boolean))delete deck.draft;
      }
      save();
    }
    dialog.close();
    dialog.remove();
    if(change){
      if(!readyForBattle(deck)||deck.draft?.includes(null))showMenu('deck');
      else onApply();
    }
  };
  dialog.onclose=()=>dialog.remove();
  inspect(deck.lord);
  dialog.showModal();
}

function tabHome(el){
  const deck=selectedDeck(),lord=LORDS[deck.lord],lineup=deck.cards.filter(Boolean);
  const average=(lineup.reduce((sum,key)=>sum+CARDS[key].cost,0)/Math.max(1,lineup.length)).toFixed(1);
  el.innerHTML=`<div class="sunCourt">
    <section class="balcony" aria-label="編成中の駒">
      <div class="blossoms" aria-hidden="true">${Array.from({length:8},(_,i)=>'<i style="--p:'+i+'"></i>').join('')}</div>
      <button class="turnStand prev" aria-label="前の駒"></button>
      <button class="turnStand next" aria-label="次の駒"></button>
      <button class="dais" aria-haspopup="dialog"></button>
      <div class="cabinetLights" aria-hidden="true"></div>
    </section>
    <section class="orders">
      <button type="button" class="sovereign" id="homeLord" aria-haspopup="dialog">
       <img src="royal/hero-${deck.lord}.webp?v=2" alt="">
       <span><b>${lord.name}</b><small>${cardMetrics(lord.cost)}${lord.spell}</small></span>
       <em>ロード変更</em>
      </button>
      <div class="homePlans">${deckSetPicker()}<button type="button" class="refit" data-tab="deck">編成 <small>${lineup.length<DECK_SIZE?'あと'+(DECK_SIZE-lineup.length)+'枠':'平均マナ '+average}</small></button></div>
      <button class="sortie" data-tab="battle" type="button"><strong>対戦準備</strong><small>${P.mode==='tourn'?'大会戦':'通常戦'}　AI・${AI_LEVELS[aiLevel()].label}</small></button>
    </section>
  </div>`;
  $('homeLord').onclick=()=>chooseCommander(()=>showMenu('home'));
  bindDeckSetPicker('home');
  const stand=el.querySelector('.dais'),lights=el.querySelector('.cabinetLights');
  if(!lineup.length){
    for(const b of el.querySelectorAll('.turnStand'))b.hidden=true;
    stand.removeAttribute('aria-haspopup');
    stand.innerHTML='<span class="standLabel">駒を選んで編成</span>';
    stand.onclick=()=>showMenu('deck');
    return;
  }
  let n=0;
  function exhibit(delta){
    n=(n+lineup.length+delta)%lineup.length;
    const key=lineup[n],card=CARDS[key];
    stand.innerHTML=`${figurine(card)}<span class="standLabel"><small>編成中</small>${card.name}<i>詳細</i></span>`;
    stand.onclick=()=>showCardDetails(key);
    lights.innerHTML=lineup.map((_,i)=>'<i class="'+(n===i?'on':'')+'"></i>').join('');
    stand.setAttribute('aria-label',card.name+'の詳細');
  }
  el.querySelector('.turnStand.prev').onclick=()=>exhibit(-1);
  el.querySelector('.turnStand.next').onclick=()=>exhibit(1);
  let origin;
  stand.onpointerdown=e=>{origin=e.clientX};
  stand.onpointerup=e=>{
    if(origin==null||Math.abs(e.clientX-origin)<35)return;
    exhibit(e.clientX<origin?1:-1);origin=null;
    const cancel=e=>{e.stopImmediatePropagation();e.preventDefault()};
    stand.addEventListener('click',cancel,{once:true,capture:true});
    setTimeout(()=>stand.removeEventListener('click',cancel,true),260);
  };
  exhibit(0);
}

let growthView='all';
function growthRows(key,level){
  return growthText(key,level).split('　').map(line=>{
    const pair=line.match(/^(.*?) ([^ ]+) → ([^ ]+)$/);
    return pair?`<span><b>${pair[1]}</b> ${pair[2]} <em>→ ${pair[3]}</em></span>`:`<span>${line}</span>`;
  }).join('');
}
function tabGrow(el){
  const keys=DECK_KEYS.filter(k=>P.cards[k]).sort((a,b)=>RARITIES.indexOf(CARDS[b].rarity)-RARITIES.indexOf(CARDS[a].rarity));
  const order=[...keys.filter(upgradeReady),...keys.filter(k=>!upgradeReady(k))];
  el.innerHTML=`<section class="trainingHead"><div><h2 id="growCount"></h2><p>ガチャで同じ駒を引くとソウルを獲得</p></div>
    <button type="button" class="softKey" id="earnSouls">ガチャへ</button></section>
    <div class="trainingTabs" role="group" aria-label="表示する駒">
      <button type="button" data-view="all" id="growAll">すべて</button>
      <button type="button" data-view="active" id="growActive">編成中</button>
      <button type="button" data-view="ready" id="growReady">強化可能</button>
    </div>
    <p id="growStatus" role="status" hidden></p>
    <div class="trainingScroll" tabindex="0" role="region" aria-label="駒強化">
      <div id="growList"></div>
      <details class="growReset"><summary>セーブデータの管理</summary><button type="button" class="btn sub" id="resetBtn">データを最初に戻す</button><p id="resetMsg" role="status"></p></details>
    </div>`;
  const training=el.querySelector('.trainingScroll');
  $('earnSouls').onclick=()=>showMenu('gacha');
  let nextUpgrade=0;
  function renderGrow(){
    const ready=keys.filter(upgradeReady);
    $('growCount').innerHTML=`強化可能 <b>${ready.length}種</b> <small>所持 ${keys.length}種</small>`;
    for(const b of el.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(growthView===b.dataset.view));
    const visible=growthView==='ready'?ready:growthView==='active'?order.filter(isActive):order;
    $('growList').innerHTML=visible.length?visible.map(k=>{
      const c=CARDS[k],o=P.cards[k],max=o.lv>=MAX_LV,need=max?0:soulNeed(k,o.lv),ok=upgradeReady(k);
      const numbers=growthRows(k,o.lv);
      return `<article data-tier="${c.rarity}" class="trainRow ${ok?'trainReady':''}">
        <button type="button" class="trainCard" data-grow-card="${k}" aria-label="${c.name}の詳細">
          <span class="trainArt">${figurine(c)}${cardMetrics(c.cost,null)}</span>
          <span class="trainData">
            <span class="trainName"><b>${c.name}</b>${isActive(k)?'<small>編成中</small>':''}</span>
            <span class="gains">${numbers}</span>
            <span class="trainSoul">${max?'強化完了':'ソウル　'+o.souls+' / '+need}</span>
            ${max?'':`<span class="trainMeter"><i style="width:${Math.min(100,o.souls/need*100)}%"></i></span>`}
          </span>
        </button>
        <div class="trainNext"><strong>Lv ${o.lv}</strong>${ok?`<small>次 Lv ${o.lv+1}</small>`:''}
          ${ok?`<button type="button" class="goldKey" data-up="${k}" aria-label="${c.name}をレベル${o.lv+1}に強化">強化<small>${need}消費</small></button>`:`<small>${max?'最大Lv':'次 Lv '+(o.lv+1)}</small>`}
        </div>
      </article>`;
    }).join(''):`<div class="trainEmpty"><i class="regalIcon grow" aria-hidden="true"></i><strong>強化できる駒はありません</strong><p>ガチャで同じ駒を引くと、強化に使えるソウルが貯まります。</p><button class="goldKey" id="trainSummon">無料ガチャへ</button></div>`;
    if($('trainSummon'))$('trainSummon').onclick=$('earnSouls').onclick;
    el.querySelector('.growReset').hidden=growthView!=='all';
    refreshGrowBadge();
  }
  for(const b of el.querySelectorAll('[data-view]'))b.onclick=()=>{
    growthView=b.dataset.view;
    $('growStatus').hidden=true;
    renderGrow();
    training.scrollTop=0;
  };
  $('growList').onclick=event=>{
    const detail=event.target.closest('[data-grow-card]');
    if(detail){showCardDetails(detail.dataset.growCard);return;}
    const button=event.target.closest('[data-up]');
    if(!button||performance.now()<nextUpgrade||!upgradeReady(button.dataset.up))return;
    nextUpgrade=performance.now()+460;
    const k=button.dataset.up,o=P.cards[k],offset=training.scrollTop;
    o.souls-=soulNeed(k,o.lv);
    o.lv++;
    save();
    $('growStatus').hidden=false;
    $('growStatus').innerHTML=`<b>${CARDS[k].name}　Lv ${o.lv} に強化</b><span class="gains">${growthRows(k,o.lv-1)}</span><button type="button" aria-label="強化結果を閉じる">閉じる</button>`;
    $('growStatus').querySelector('button').onclick=()=>$('growStatus').hidden=true;
    renderGrow();
    training.scrollTop=offset;
    const follow=$('growList').querySelector(`[data-up="${k}"]`)||$('growList').querySelector(`[data-grow-card="${k}"]`);
    if(event.detail===0)(follow||$('growReady')).focus({preventScroll:true});
    if(follow&&!reducedEffects)follow.closest('article').animate([{filter:'brightness(1.65)'},{filter:'brightness(1)'}],{duration:660});
  };
  let armed=false;
  $('resetBtn').onclick=()=>{
    if(!armed){armed=true;$('resetMsg').textContent='もう一度押すと、駒・デッキ・通貨が初期状態に戻ります';return;}
    P=freshProfile();save();lastPull=null;growthView='all';showMenu('home');
  };
  renderGrow();
}

function showTrainingCard(key){
  for(const modal of document.querySelectorAll('#app dialog[open]'))modal.close();
  growthView='all';
  showMenu('grow');
  const item=$('growList').querySelector(`[data-grow-card="${key}"]`);
  if(!item)return;
  item.closest('article').classList.add('targetTraining');
  item.scrollIntoView({block:'center',behavior:'instant'});
  item.focus({preventScroll:true});
}
function rewardCards(got){
  const earned=new Map();
  for(const {key,amount} of got)earned.set(key,(earned.get(key)||0)+amount);
  return [...earned].map(([key,amount])=>{
    const own=P.cards[key],name=CARDS[key].name;
    const state=own.lv>=MAX_LV?'最大Lv':upgradeReady(key)?'強化可能':own.souls+' / '+soulNeed(key,own.lv);
    return `<li><button type="button" data-earned="${key}" aria-label="${name}の育成を開く">${figurine(CARDS[key])}
        <span>${name}</span><strong>ソウル +${amount}</strong><small class="${upgradeReady(key)?'canTrain':''}">${state}</small></button></li>`;
  }).join('');
}
