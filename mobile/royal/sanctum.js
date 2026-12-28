// A draw is already committed before this view is mounted. All animation,
// including promotions, replays and early exits, only reads those entries.
function bindSummonReveal(dialog,showResults){
  const el=id=>dialog.querySelector('#'+id),one=selector=>dialog.querySelector(selector);
  const gate=one('.revealGate'),cascade=one('.riteCascade');
  const stage=el('riteHero'),focus=el('riteFocus'),legend=el('riteLegend');
  const tray=el('revealTray'),next=el('revealAdvance'),all=el('revealAll'),skip=el('revealResults');
  const hint=el('revealHint'),queue=el('revealQueue'),progress=el('revealProgress');
  const cinema=createSummonCinema(one('.revealInvocation'),reducedEffects,gate,one('.revealVaultMiasma'));
  const weather=ritualWeather(one('.riteWeather'));
  const crossingTime=Math.round(SUMMON_GATE_TIME*.32);
  const places={royal:'天空の王城',frost:'極光の氷殿',ember:'竜の火口'};
  const frame=(rank)=>'<i class="riteJewel" data-grade="'+rank+'"></i>';
  const before=e=>e.promotionFrom||CARDS[e.k].rarity;
  const box=node=>{
    const b=node.getBoundingClientRect();
    return {x:b.left+b.width/2,y:b.top+b.height/2,width:b.width,height:b.height};
  };
  let session,gesture=null;
  function live(s){return session===s&&dialog.open&&dialog.isConnected}
  // All waits, including flights that have not yet started, are cancellable.
  function delay(s,ms){
    if(!live(s)||ms<=0)return Promise.resolve();
    return new Promise(done=>{
      const timer=setTimeout(()=>{s.timers.delete(timer);done()},ms);
      s.timers.set(timer,done);
    });
  }
  function move(s,node,keys,ms,options={}){
    if(!live(s)||reducedEffects||!node.animate)return Promise.resolve();
    const a=node.animate(keys,{duration:ms,...options});
    s.animations.add(a);
    return a.finished.catch(()=>{}).finally(()=>s.animations.delete(a));
  }
  function portal(state){dialog.dataset.portal=state}
  function grade(rank){
    stage.dataset.grade=rank;
    dialog.dataset.grade=rank;
  }
  function update(s){
    const finished=s.opened===s.cards.length;
    const remaining=s.slots.filter(b=>b.dataset.state==='sealed').length;
    const canOpen=remaining>0&&!finished;
    all.hidden=remaining<2;
    next.parentElement.classList.toggle('hasBatch',!all.hidden);
    dialog.dataset.complete=String(finished);
    skip.hidden=finished;
    progress.value=s.opened;
    el('revealCount').textContent=s.opened+' / '+s.cards.length;
    hint.textContent=finished?'駒をタップして見返す':s.pending.length?'選んだ順に開封中':s.busy?'次の封印も選べます':'タップで開封　なぞって連続開封';
    queue.hidden=!s.pending.length;
    queue.textContent='残り '+s.pending.length;
    s.pending.forEach((i,n)=>s.slots[i].querySelector('b').textContent=n+1);
    next.hidden=finished;el('riteFinish').hidden=!finished;
    el('riteSelect').disabled=!canOpen;
    next.setAttribute('aria-disabled',String(!canOpen));
    const label=finished?'召喚結果へ':!remaining?'開封中':s.busy?'次も開封する':s.cards.length>1?'次の封印を解く':'封印を解く';
    next.firstElementChild.textContent=label;
    next.setAttribute('aria-label',label);
    el('riteSelect').setAttribute('aria-label',label);
    if(finished&&dialog.contains(document.activeElement)&&!tray.contains(document.activeElement))
      el('riteFinish').focus({preventScroll:true});
  }
  function highlight(s,i){
    if(s.mark!=null)delete s.slots[s.mark].dataset.focused;
    s.mark=i;
    s.slots[i].dataset.focused='true';
  }
  function describe(s,i){
    const e=s.cards[i],c=CARDS[e.k],tier=SUMMON_EFFECTS[c.rarity].label;
    const amount=e.isNew?'新規入手':'ソウル +'+e.souls;
    grade(c.rarity);
    const tag=e.promotionFrom?'<em>昇格</em>':'';
    legend.innerHTML='<div class="riteTitle">'+tag+tier+'</div><strong>'+c.name+
      '</strong><small>'+amount+'　·　マナ '+c.cost+'</small>';
    legend.dataset.length=c.name.length;
    legend.hidden=false;
  }
  function sculpture(s,i){
    const c=CARDS[s.cards[i].k];
    focus.innerHTML='<span class="riteModel">'+figurine(c)+'</span>';
    describe(s,i);s.shown=i;
  }
  // The first seal travels directly from the threshold to the dais. This
  // same node belongs to slot 0 until it opens or a different slot is chosen.
  function mountSeal(s,i){
    const rank=before(s.cards[i]);
    grade(rank);
    focus.innerHTML=frame(rank);
    s.onDais=i;
    return focus.firstElementChild;
  }
  function presentSeal(s){
    if(s.onDais!==0)mountSeal(s,0);
    const rank=before(s.cards[0]);
    highlight(s,0);
    s.slots[0].setAttribute('aria-label','台座の封印、'+SUMMON_EFFECTS[rank].label+'、タップで開封');
    legend.innerHTML='<div class="riteTitle">'+SUMMON_EFFECTS[rank].label+'</div><strong>'+
      (s.cards.length===1?'秘宝の封印':'最初の封印')+'</strong>';
    legend.hidden=false;
  }
  async function receiveFirst(s,source){
    const jewel=mountSeal(s,0),dst=box(jewel);
    const x=source.x-dst.x,y=source.y-dst.y;
    const single=s.cards.length===1;
    // The last, largest seal catches up from the horizon and lands alone.
    // Don't light the dais or enable it while the others are still falling.
    const lag=single?280:2810,flight=single?2370:2220;
    stage.dataset.arriving='yes';
    const poses=[],path=[],host=box(dialog);
    for(let n=0;n<=60;n++){
      const t=n/60;
      const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
      const reach=ease(t/.81),turn=360*ease((t-.055)/.745);
      const fall=Math.max(0,(t-.78)/.22);
      const bank=-13*Math.sin(2*Math.PI*reach);
      const dx=x*(1-reach)+Math.sin(reach*Math.PI)*host.width*.075;
      const dy=y*(1-reach)-26*Math.sin(Math.PI*reach)-14*(reach-fall*fall);
      const size=.045+.955*reach;
      path.push({x:dst.x+dx-host.x+host.width/2,y:dst.y+dy-host.y+host.height/2,bank,turn,size:size*dst.width});
      poses.push({transform:'perspective(750px) translate3d('+dx+'px,'+dy+'px,0) rotateZ('+bank+'deg) rotateY('+turn+'deg) scale('+size+')',
        opacity:ease(t/.16),offset:t});
    }
    weather.trail(path,before(s.cards[0]),flight,lag,true);
    await move(s,jewel,poses,flight,{delay:lag,fill:'backwards'});
    if(!live(s))return;
    s.slots[0].dataset.arrived='true';highlight(s,0);
    weather.settle(box(dialog),box(jewel),before(s.cards[0]));
    s.audio?.play('land');
  }
  // Model the ballistic path in panel space. A different bank, starting arc,
  // and descent for each position keep paths readable on narrow screens.
  async function fly(s,i,from,to,ms,launch,lag=0){
    const host=box(cascade),rank=before(s.cards[i]);
    const tile=document.createElement('span');
    tile.className='riteFlier';tile.dataset.grade=rank;
    tile.innerHTML=frame(rank);
    const w=Math.min(to.width,to.height),dx=to.x-from.x,dy=to.y-from.y;
    tile.style.cssText='width:'+w+'px;height:'+w+'px;left:'+(from.x-host.x+host.width/2-w/2)+'px;top:'+(from.y-host.y+host.height/2-w/2)+'px';
    cascade.append(tile);
    const sign=i%2?1:-1;
    const arc=Math.min(host.height*.18,host.width*.34);
    const lane=(i%5-2)/2;
    // Outer flights curve inward, leaving room for the outstretched wings.
    const bow=Math.abs(lane)===1?-lane*host.width*.16:lane*host.width*.18+sign*host.width*.056;
    const poses=[],path=[];
    for(let n=0;n<=36;n++){
      const t=n/36,b=t*t*(3-2*t),u=1-Math.pow(1-t,2.4);
      const h=Math.sin(t*Math.PI);
      const x=dx*(launch?u:b)+h*(launch?bow:-lane*24);
      const y=dy*b-h*(launch?arc*(.61+.37*(i%3)/2):28);
      const bank=h*(launch?-lane*28+sign*8:sign*10);
      const spin=launch?sign*360*b:sign*23*h;
      const size=launch?.08+.92*u+.52*h:(from.width/w)*(1-b)+b;
      if(launch)path.push({x:from.x-host.x+host.width/2+x,y:from.y-host.y+host.height/2+y,bank,turn:spin,size:size*w});
      poses.push({transform:'perspective(650px) translate3d('+x+'px,'+y+'px,0) rotateZ('+bank+'deg) rotateY('+spin+'deg) scale('+size+')',
        opacity:launch?Math.min(1,t*6):1,offset:t});
    }
    if(launch)weather.trail(path,rank,ms,lag,false);
    await move(s,tile,poses,ms,{delay:lag,fill:'both'});
    tile.remove();
  }
  async function deal(s,origin){
    const jobs=[receiveFirst(s,origin)];
    if(s.cards.length>1){
      // One spin per seal. Arc the two wings away from centre, with a
      // short breath between the front and back rows.
      const order=[2,1,3,4,7,6,8,5,9];
      const beat=[80,478,796,1070,1770,2100,2360,2610,2890];
      const destinations=s.slots.map(slot=>box(slot.querySelector('.riteJewel')));
      for(const [n,i] of order.entries()){
        const duration=1440+Math.abs(i%5-2)*94+(i>4?185:0);
        jobs.push(fly(s,i,origin,destinations[i],duration,true,beat[n]).then(()=>{
          if(!live(s))return;
          const slot=s.slots[i];
          slot.dataset.arrived='true';
          weather.settle(box(dialog),destinations[i],before(s.cards[i]));
          move(s,slot,[{filter:'brightness(1.9)'},{filter:'brightness(1)'}],330);
          s.audio?.play('land');
        }));
      }
    }
    await Promise.all(jobs);
  }
  function ready(s){
    delete stage.dataset.arriving;
    portal('ready');s.busy=false;
    tray.inert=false;
    for(const node of s.slots)node.dataset.arrived='true';
    presentSeal(s);update(s);
    if(document.activeElement===dialog||document.activeElement===skip)
      (s.cards.length===1?next:s.slots[0]).focus({preventScroll:true});
  }
  async function entrance(s,button,variant){
    if(reducedEffects||!focus.animate){ready(s);return}
    const door=gate.getBoundingClientRect(),contact=box(one('.revealGateLock'));
    const points={origin:{x:button.left+button.width/2,y:button.top+button.height/2},button,
      target:contact,geometry:{width:door.width,height:door.height,perspective:parseFloat(getComputedStyle(gate).perspective)||520},
      floor:{x:door.left+door.width/2,y:door.bottom+door.height*.038},
      altar:{x:door.left+door.width/2,y:door.top+door.height*.745},
      strikeTime:SUMMON_STRIKE_TIME,theme:variant.id,rank:before(s.cards[0])};
    gate.querySelector('.revealGateSeed').dataset.rarity=points.rank;
    s.audio?.play('charge');
    cinema.play('charge',SUMMON_CHARGE_TIME,points);
    await delay(s,SUMMON_CHARGE_TIME);if(!live(s))return;
    portal('travel');cinema.play('travel',SUMMON_TRAVEL_TIME,points);
    await delay(s,SUMMON_TRAVEL_TIME);if(!live(s))return;
    portal('impact');s.audio?.play('strike');
    weather.strike(box(dialog),contact);
    cinema.play('gate',SUMMON_STRIKE_TIME+SUMMON_GATE_TIME,points);
    await delay(s,SUMMON_STRIKE_TIME);if(!live(s))return;
    portal('opening');s.audio?.play('gate');
    // Begin releasing while there is still a visible opening. The first
    // wave passes through the doorway, not an empty sky after a cut.
    await delay(s,SUMMON_GATE_TIME-crossingTime);if(!live(s))return;
    dialog.dataset.crossing='yes';
    const origin={x:points.altar.x,y:door.top+door.height*(variant.id==='ember'?.68:.53)};
    weather.burst(box(dialog),origin,variant.id,true);
    const settling=deal(s,origin);
    await delay(s,crossingTime);if(!live(s))return;
    cinema.stop();portal('dealing');
    await settling;
    if(live(s))ready(s);
  }
  async function release(s,i){
    if(s.onDais===i&&focus.firstElementChild)return focus.firstElementChild;
    s.onDais=null;
    const old=focus.firstElementChild;
    if(old){
      await move(s,old,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-5%) scale(.94)'}],
        s.pending.length?180:255,{easing:'ease-in'});
      if(!live(s))return;
      old.remove();
    }
    const from=box(s.slots[i].querySelector('.riteJewel'));
    // End the transfer exactly at the size of the full-size jewel, not the
    // surrounding flex box. No return flight is needed for a parked seal.
    const seal=mountSeal(s,i);
    if(!reducedEffects){
      seal.style.visibility='hidden';
      await fly(s,i,from,box(seal),s.pending.length?430:620,false);
      if(!live(s))return;
      seal.style.visibility='';
    }
    return seal;
  }
  // A radial cut would wash over the entire piece. Trace the stone's
  // crown and girdle, then let the new material run out into the setting.
  const facets=[[0,-1],[.74,-.5],[.95,.08],[.61,.64],[0,1],[-.61,.64],[-.95,.08],[-.74,-.5]];
  function cutGem(u){
    const x=50,y=49,rx=13*u+80*u**3,ry=33*u+61*u**3;
    return 'polygon('+facets.map(([a,b])=>(x+a*rx)+'% '+(y+b*ry)+'%').join(',')+')';
  }
  function illuminate(s,spot,duration){
    const pulse=document.createElement('i');
    pulse.className='riteFlash';pulse.setAttribute('aria-hidden','true');
    const b=focus.getBoundingClientRect();
    pulse.style.cssText='left:'+(spot.x-b.left-spot.width/2)+'px;top:'+(spot.y-b.top-spot.height/2)+'px;width:'+spot.width+'px;height:'+spot.height+'px';
    focus.append(pulse);
    const keys=[];
    for(let n=0;n<=20;n++){
      const t=n/20;
      keys.push({offset:t,opacity:.78*Math.sin(t*Math.PI),clipPath:cutGem(Math.min(1,t+.072))});
    }
    move(s,pulse,keys,duration).then(()=>pulse.remove());
  }
  async function ascend(s,i,jewel,rank,fast){
    const from=before(s.cards[i]),host=box(dialog),spot=box(jewel);
    // A false lull precedes the second heartbeat. Keep the original colour
    // through the lull, even for a two-tier promotion.
    const gather=fast?915:1380,change=fast?635:910;
    weather.gather(host,spot,from,gather);
    move(s,one('.riteSky'),[{opacity:1},{opacity:.43,offset:.63},{opacity:.68,offset:.92},{opacity:1}],gather+change);
    await move(s,jewel,[
      {filter:'brightness(1)'},
      {filter:'brightness(1.55)',offset:.29},
      {filter:'brightness(.57) saturate(.7)',offset:.59},
      {filter:'brightness(.62)',offset:.73},
      {filter:'brightness(2.15) saturate(.52)'}
    ],gather);
    if(!live(s))return;
    grade(rank);s.audio?.play('ascend');
    // The new facets emerge outwards from the stone; the old frame is still
    // visible at the rim until the wave has reached the ornate tips.
    const brighter=jewel.cloneNode(false);
    brighter.dataset.grade=rank;
    brighter.classList.add('riteVeil');focus.append(brighter);
    weather.burst(host,spot,rank,true);
    legend.innerHTML='<div class="riteTitle">'+SUMMON_EFFECTS[from].label+' から昇格</div><strong>'+SUMMON_EFFECTS[rank].label+'</strong>';
    legend.hidden=false;
    move(s,jewel,[{opacity:1},{opacity:.92,offset:.28},{opacity:0,offset:.85},{opacity:0}],
      change);
    illuminate(s,spot,change);
    weather.awaken(host,spot,rank,change+390);
    const cuts=[];
    for(let n=0;n<=20;n++){
      const t=n/20;
      cuts.push({clipPath:cutGem(t),filter:'brightness('+(1+1.64*(1-t)**2)+')',offset:t});
    }
    await move(s,brighter,cuts,change);
    if(!live(s))return;
    jewel.dataset.grade=rank;brighter.remove();
    await delay(s,fast?510:880);
  }
  // A backlight, anchored to the physical centre of the jewel. It belongs
  // behind the model, not in the particle layer above the illustration.
  function corona(s,spot,rank,span){
    if(rank!=='GR'&&rank!=='LE')return;
    const node=document.createElement('span'),bounds=stage.getBoundingClientRect();
    const width=spot.width*2.36;
    const turn=rank==='LE'?27:11;
    node.className='riteCorona';node.setAttribute('aria-hidden','true');
    node.style.cssText='width:'+width+'px;height:'+width+'px;left:'+(spot.x-bounds.left-width/2)+'px;top:'+(spot.y-bounds.top-width/2)+'px';
    stage.prepend(node);
    move(s,node,[
      {opacity:0,transform:'scale(.29)'},
      {opacity:.95,transform:'rotate('+turn+'deg) scale(.93)',offset:.38},
      {opacity:.66,transform:'rotate('+turn*1.35+'deg) scale(1.03)',offset:.71},
      {opacity:0,transform:'rotate('+turn*1.5+'deg) scale(1.09)'}
    ],span).then(()=>node.remove());
  }
  // Each seal retains its own ornament. Transition the gilded feathers or
  // the folded dragon wings from their exact position on the reliquary
  // to the space behind the silhouette; keep the name and model uncovered.
  function spreadWings(s,spot,rank,span){
    if(rank!=='LE'&&rank!=='GR')return;
    const dragon=rank==='LE',area=stage.getBoundingClientRect();
    const frame=document.createElement('div');
    frame.className='riteMantle';frame.setAttribute('aria-hidden','true');
    frame.style.cssText='width:'+spot.width+'px;height:'+spot.height+'px;left:'+(spot.x-area.left-spot.width/2)+'px;top:'+(spot.y-area.top-spot.height/2)+'px';
    frame.innerHTML='<span><i></i></span><span><i></i></span>';
    stage.prepend(frame);
    const open=Math.min(dragon?1.67:1.84,(area.width/spot.width*.48-.16)/.27);
    const pose=(t,dx,dy,a,scale,opacity,light)=>({offset:t,opacity,
      transform:'translate('+dx+'%,'+dy+'%) rotate('+a+'deg) scale('+scale+')',
      filter:'brightness('+light+') drop-shadow(0 0 5px var(--rank))'});
    const keys=dragon?[
      pose(0,0,0,0,1,0,1),pose(.14,0,0,-6,1,.74,1.6),
      pose(.38,-1,-5,14,open*.9,1,1.16),pose(.54,-1,-8,23,open,.96,1.26),
      pose(.67,-2,-5,4,open*.99,.85,1.54),pose(.86,-5,-9,12,open*1.1,0,2.1)
    ]:[
      pose(0,0,0,0,1,0,1),pose(.15,0,0,0,1,.64,1.7),
      pose(.38,0,-2,-19,open,1,1.1),pose(.56,-3,-7,1,open,.95,1.27),
      pose(.76,-5,-13,7,open*1.05,0,1.94)
    ];
    keys.push({...keys.at(-1),offset:1});
    Promise.all(Array.from(frame.querySelectorAll('i'),wing=>move(s,wing,keys,span,{fill:'both'})))
      .then(()=>frame.remove());
  }
  async function breakSeal(s,i,jewel,rank,fast){
    const rhythm=SUMMON_EFFECTS[rank],host=box(dialog),spot=box(jewel);
    const strike=Math.round((725+rhythm.impact*.92)*(fast?.69:1));
    const split=Math.round((610+rhythm.impact*.41)*(fast?.8:1));
    const landing=Math.round((990+rhythm.turn*.66)*(fast?.71:1));
    const emergence=Math.round(split*.54);
    if(!reducedEffects){
      // Focus the light on the facets while the room falls into shadow.
      // The silhouette will be legible against the opening, even at noon.
      const span=strike+emergence+landing;
      move(s,one('.riteSky'),[
        {opacity:1,transform:'scale(1)'},
        {opacity:.53,transform:'scale(1.038)',offset:.72*strike/span},
        {opacity:.36,transform:'scale(1.082)',offset:(strike+emergence)/span,easing:'ease-out'},
        {opacity:1,transform:'scale(1)'}
      ],span);
      jewel.style.setProperty('--charge',strike+'ms');
      jewel.classList.add('riteKindled');
      weather.gather(host,spot,rank,strike);
      await move(s,jewel,[
        {filter:'brightness(1)'},
        {filter:'brightness(.91) contrast(1.16)',offset:.34},
        {filter:'brightness(1.28) saturate(1.2)',offset:.71},
        {filter:'brightness(1.33)',offset:.85},
        {filter:'brightness(2.18) saturate(.72)'}
      ],strike);
      if(!live(s))return;
      jewel.classList.remove('riteKindled');
      // The housing opens at a faceted seam. Its centre stays aligned with
      // the pedestal; the revealed piece has its own motion and lighting.
      const sides=[-1,1].map(side=>{
        const half=jewel.cloneNode(false);
        half.classList.add('riteVeil');
        const edge=side===1?100:0;
        half.style.clipPath='polygon('+edge+'% 0,50% 0,47% 27%,53% 44%,48% 63%,51% 77%,50% 100%,'+edge+'% 100%)';
        half.style.transformOrigin=edge+'% 80%';
        focus.append(half);
        return half;
      });
      jewel.remove();
      weather.burst(host,spot,rank,false);
      weather.awaken(host,spot,rank,emergence+landing*.89);
      corona(s,spot,rank,emergence+landing);
      spreadWings(s,spot,rank,emergence+landing);
      sides.forEach((piece,k)=>{
        const dir=k?1:-1;
        move(s,piece,[
          {transform:'rotateY(0deg)',opacity:1,filter:'brightness(2.4)'},
          {transform:'translateX('+dir*2+'%) rotateY('+dir*7+'deg)',opacity:1,filter:'brightness(1.42)',offset:.26},
          {transform:'translateX('+dir*13+'%) rotateY('+dir*39+'deg)',opacity:.94,filter:'brightness(1.68)',offset:.51},
          {transform:'translateX('+dir*34+'%) translateY(6%) rotateY('+dir*83+'deg) rotateZ('+dir*11+'deg)',filter:'brightness(.84)',opacity:0}
        ],split).then(()=>piece.remove());
      });
      await delay(s,emergence);
      if(!live(s))return;
    }else jewel.remove();
    s.onDais=null;
    const card=CARDS[s.cards[i].k];
    const actor=document.createElement('span');
    actor.className='riteModel';actor.innerHTML=figurine(card);focus.prepend(actor);
    s.shown=i;
    s.audio?.play(rank);
    // Backlight outlines the actual piece first. Reveal its materials,
    // then return its full weight to the plinth before the next seal.
    const turn=rank==='LE'?39:rank==='GR'?31:22;
    const revealFigure=move(s,actor,[
      {transform:'perspective(800px) translateY(7%) rotateY(-'+turn+'deg) scale(.57)',opacity:0,filter:'brightness(.13)'},
      {transform:'perspective(800px) translateY(-3%) rotateY(-15deg) scale(.84)',opacity:1,filter:'brightness(.19) drop-shadow(0 0 10px #fff8d3)',offset:.21},
      {transform:'perspective(800px) translateY(-6%) rotateY(-8deg) scale(.92)',opacity:1,filter:'brightness(.38) drop-shadow(0 0 12px #fff2bf)',offset:.36},
      {transform:'perspective(800px) translateY(-7%) rotateY(-2deg) scale(.99)',opacity:1,filter:'brightness(1.23) drop-shadow(0 0 4px #fff8d3)',offset:.54},
      {transform:'perspective(800px) translateY(-5%) rotateY(1deg) scale(1)',opacity:1,filter:'brightness(1.08) drop-shadow(0 3px 3px #130a1c80)',offset:.72,easing:'ease-in'},
      {transform:'perspective(800px) translateY(0) rotateY(0deg) scale(1)',opacity:1,filter:'brightness(1) drop-shadow(0 6px 5px #130a1cca)'}
    ],landing);
    await delay(s,reducedEffects?0:landing*.65);
    if(!live(s))return;
    describe(s,i);
    move(s,legend,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],landing*.33,{easing:'ease-out'});
    await revealFigure;
    if(live(s)){
      weather.settle(host,box(actor),rank,true);
      move(s,one('.riteFoot'),[{opacity:.6},{opacity:1,offset:.25},{opacity:.85}],410);
    }
  }
  async function unveil(s,i){
    const slot=s.slots[i],entry=s.cards[i],card=CARDS[entry.k],rank=card.rarity;
    const rhythm=SUMMON_EFFECTS[rank];
    slot.dataset.state='opening';s.busy=true;highlight(s,i);update(s);
    stage.dataset.acting='yes';legend.hidden=true;
    s.audio?.play('lift');
    const jewel=await release(s,i);
    if(!live(s))return;
    if(entry.promotionFrom&&!reducedEffects){
      await ascend(s,i,jewel,rank,s.pending.length>0);
      if(!live(s))return;
      legend.hidden=true;
    }
    await breakSeal(s,i,jewel,rank,s.pending.length>0);
    if(!live(s))return;
    slot.innerHTML=figurine(card)+'<small>'+rank+'</small>';
    slot.dataset.grade=rank;slot.dataset.state='open';
    slot.setAttribute('aria-label',card.name+'、'+(entry.promotionFrom?summonPromotion(entry):rhythm.label)+'、'+summonReward(entry));
    s.opened++;
    stage.dataset.acting='no';
    if(!s.pending.length){s.busy=false;update(s);return}
    update(s);
    await delay(s,reducedEffects?165:rank==='LE'?1140:rank==='GR'?875:640);
    if(!live(s))return;
    s.busy=false;openPending();
  }
  function queueCard(i,refresh=true){
    const s=session,slot=s?.slots[i];
    if(!s||dialog.dataset.portal!=='ready'||slot?.dataset.state!=='sealed')return false;
    slot.dataset.state='queued';slot.setAttribute('aria-label',(i+1)+'個目、開封待ち');
    s.pending.push(i);
    if(refresh)update(s);
    return true;
  }
  function openPending(){
    const s=session;
    if(!s||s.busy||!s.pending.length)return;
    unveil(s,s.pending.shift());
  }
  function choose(i){
    const s=session,slot=s?.slots[i];
    if(!s||dialog.dataset.portal!=='ready')return;
    if(slot?.dataset.state==='open'&&!s.busy){
      highlight(s,i);sculpture(s,i);return;
    }
    if(queueCard(i))openPending();
  }
  function tileAt(target){return target?.closest('[data-reveal-index]');}
  // Touch/mouse activation is committed on pointerup, never a second time
  // via the synthesized click. A keyboard click still works independently.
  tray.addEventListener('click',event=>{
    const tile=tileAt(event.target);
    if(tile&&event.detail===0)choose(Number(tile.dataset.revealIndex));
  });
  tray.addEventListener('pointerdown',event=>{
    const tile=tileAt(event.target);
    if(!tile||event.button!==0||!event.isPrimary||!session)return;
    gesture={id:event.pointerId,first:Number(tile.dataset.revealIndex),x:event.clientX,y:event.clientY,moved:false};
    tray.setPointerCapture(event.pointerId);
  });
  function collectSweep(event){
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    const distance=Math.hypot(dx,dy);
    if(!gesture.moved){
      if(distance<9)return;
      gesture.moved=true;
      queueCard(gesture.first);
    }
    // Sample each segment, including sparse or coalesced mobile events.
    const samples=Math.ceil(distance/12);
    for(let step=1;step<=samples;step++){
      const tile=tileAt(document.elementFromPoint(gesture.x+dx*step/samples,gesture.y+dy*step/samples));
      if(tile&&tray.contains(tile))queueCard(Number(tile.dataset.revealIndex));
    }
    gesture.x=event.clientX;gesture.y=event.clientY;
    openPending();
  }
  tray.addEventListener('pointermove',event=>{
    if(gesture?.id!==event.pointerId||!event.buttons)return;
    for(const point of event.getCoalescedEvents?.()??[])collectSweep(point);
    collectSweep(event);
  });
  tray.addEventListener('pointerup',event=>{
    if(gesture?.id!==event.pointerId)return;
    collectSweep(event);
    const {first,moved}=gesture;gesture=null;
    if(!moved)choose(first);
  });
  for(const type of ['pointercancel','lostpointercapture'])tray.addEventListener(type,event=>{
    if(gesture?.id===event.pointerId)gesture=null;
  });
  // Append to the same queue as swipes. Keep the current seal on its
  // pedestal and visit each remaining slot exactly once in deck order.
  function advance(batch){
    const s=session;
    if(!s||next.hidden||(batch&&all.hidden))return;
    const start=s.pending.at(-1)??(s.busy?s.mark:s.shown);
    for(let j=1;j<=s.slots.length;j++){
      if(queueCard((start+j)%s.slots.length,false)&&!batch)break;
    }
    if(s.busy)update(s);
    else openPending();
  }
  next.onclick=()=>advance(false);
  all.onclick=()=>advance(true);
  el('riteSelect').onclick=()=>next.click();
  // Cancel delayed releases immediately. Closing the dialog and opening
  // the already committed result in one task avoids a flash of the lobby.
  function finishDraw(){
    const s=session;
    if(!s)return;
    session=null;gesture=null;
    for(const [id,done] of s.timers){clearTimeout(id);done()}
    for(const anim of s.animations)anim.cancel();
    cinema.stop();weather.stop();s.audio?.stop();
    cascade.replaceChildren();focus.replaceChildren();
    tray.replaceChildren();
    if(dialog.open)dialog.close();
    if(dialog.isConnected)showResults();
  }
  for(const button of [skip,el('riteFinish')]){
    button.onclick=finishDraw;
    // Some mobile browsers suppress the click following a fast swipe.
    // Accept the release inside the original button and consume the ghost tap
    // before any of the result controls underneath it become interactive.
    button.addEventListener('touchend',event=>{
      const b=button.getBoundingClientRect();
      event.preventDefault();
      for(const t of event.changedTouches){
        if(t.clientX>=b.left&&t.clientX<=b.right&&t.clientY>=b.top&&t.clientY<=b.bottom){
          finishDraw();break;
        }
      }
    },{passive:false});
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)finishDraw()});
  return {
    busy:()=>!!session,
    start(cards,audio,button,variant){
      if(session)return;
      const s=session={cards,audio,opened:0,shown:-1,mark:null,onDais:null,busy:true,pending:[],timers:new Map(),animations:new Set()};
      dialog.dataset.gate=variant.id;
      dialog.dataset.single=String(cards.length===1);
      dialog.dataset.crossing='no';dialog.dataset.complete='false';
      dialog.style.setProperty('--hall-art',"url('"+variant.hall+"')");
      dialog.style.setProperty('--door-art',"url('"+variant.door+"')");
      dialog.style.setProperty('--charge-time',SUMMON_CHARGE_TIME+'ms');
      dialog.style.setProperty('--gate-time',SUMMON_GATE_TIME+'ms');
      dialog.style.setProperty('--impact-time',SUMMON_STRIKE_TIME+'ms');
      dialog.style.setProperty('--cross-time',crossingTime+'ms');
      portal('charging');gate.removeAttribute('style');
      cinema.prepareEngraving(variant.id,variant.door);
      hint.textContent='';queue.hidden=true;
      el('riteFinish').hidden=true;
      all.hidden=true;next.hidden=true;skip.hidden=false;stage.dataset.acting='no';legend.hidden=true;
      delete stage.dataset.arriving;grade(before(cards[0]));
      progress.max=cards.length;progress.value=0;
      el('ritePlace').textContent=variant.name+'　／　'+(cards.length===1?'1回召喚':'10連召喚');
      el('summonRevealTitle').textContent=places[variant.id];
      el('revealCount').textContent='';
      el('revealTrayWrap').hidden=cards.length===1;
      tray.inert=true;
      tray.innerHTML=cards.map((entry,i)=>{
        const rank=before(entry);
        return '<button type="button" data-state="sealed" data-arrived="false" data-reveal-index="'+i+'" data-grade="'+rank+
          '" aria-label="'+(i+1)+'個目、'+SUMMON_EFFECTS[rank].label+'の封印を解く">'+
          frame(rank)+'<small>'+rank+'</small><b aria-hidden="true"></b></button>';
      }).join('');
      s.slots=[...tray.children];
      for(const k of new Set(cards.map(e=>e.k)))new Image().src=figureTexture(k);
      dialog.showModal();
      weather.start(variant.id);
      entrance(s,button,variant);
    }
  };
}

// All illumination uses a wall clock, never the game's simulation or random
// source. The board keeps the exact same RNG and timing as before a draw.
function ritualWeather(canvas){
  const sky=canvas.getContext('2d'),root=canvas.parentNode;
  const shades={royal:'#ffde85',frost:'#77eafa',ember:'#ff6e28',BR:'#ff973e',SR:'#6fe0ff',GR:'#ffd957',LE:'#dc84ff'};
  const tau=Math.PI*2,rnd=n=>((n*137.8943)%1),clamp=n=>Math.max(0,Math.min(1,n));
  let frame,kind,w,h,stamp=0,t0=0,events=[],trails=[];
  const lights={};
  function glow(x,y,size,color,a=1,ratio=1){
    if(size<=0||a<=.002)return;
    if(!lights[color]){
      const l=document.createElement('canvas');l.width=l.height=112;
      const p=l.getContext('2d'),grad=p.createRadialGradient(56,56,0,56,56,56);
      grad.addColorStop(0,'white');grad.addColorStop(.08,color+'ee');grad.addColorStop(.28,color+'8d');
      grad.addColorStop(.64,color+'2a');grad.addColorStop(1,color+'00');p.fillStyle=grad;p.fillRect(0,0,112,112);
      lights[color]=l;
    }
    sky.globalAlpha=clamp(a);sky.drawImage(lights[color],x-size,y-size*ratio,2*size,2*size*ratio);
  }
  // Paper-thin gold leaves, ice facets and drifting coals in the three realms.
  function dust(t){
    const frost=kind==='frost',coals=kind==='ember',color=shades[kind];
    const n=frost?64:48;
    for(let i=0;i<n;i++){
      const f=rnd(i*4.11),r=1.5+f*3.6,speed=.041+f*.085;
      const y=(rnd(i*8.31)+t*speed)%1;
      const drift=(frost?22:36)*Math.sin(i*5+t*(coals?2:.77)+y*2);
      const x=rnd(i+3.01)*w+drift,py=(coals?1-y:y)*h;
      const a=(.38+.58*f)*clamp(y*7)*clamp((1-y)*4),b=t*(.8+f)+i*9;
      if(i%5===0||coals)glow(x,py,r*(coals?2.6:2),color,a*.8);
      sky.save();sky.translate(x,py);sky.rotate(coals?Math.sin(b)*.5:b);
      sky.globalAlpha=a;sky.fillStyle=i%3?color:'#fffada';
      if(frost){
        const len=r*(.54+.46*Math.cos(b));
        sky.beginPath();sky.moveTo(0,-r);sky.lineTo(len*.62,0);sky.lineTo(0,r);sky.lineTo(-.48*len,0);sky.closePath();sky.fill();
      }else if(coals){
        sky.beginPath();sky.ellipse(0,0,r*.21,r*.8,0,0,tau);sky.fill();
      }else{
        sky.scale(Math.cos(b*1.32),1);sky.beginPath();sky.moveTo(-r,0);
        sky.bezierCurveTo(-r*.6,-r*.81,r*.57,-r*.55,r,0);
        sky.bezierCurveTo(r*.31,r*.75,-r*.72,r*.39,-r,0);sky.fill();
      }
      sky.restore();
    }
  }
  function flare(e,t){
    const {x,y,size,rank,ascent}=e,grade=RARITIES.indexOf(rank)+1;
    const f=clamp(t/e.span),a=(1-f)**2,c=shades[rank],d=size;
    const ice=rank==='frost'||rank==='SR',fire=rank==='ember',stellar=rank==='LE';
    glow(x,y,d*(.57+f),c,a*1.2);
    glow(x,y,d*(.5+f)*1.85,c,a,.08);
    const count=grade*8+(ascent?65:27);
    for(let i=0;i<count;i++){
      const speed=.39+1.42*rnd(i+4),angle=i*2.39996,age=clamp((f-rnd(i*2.7)*.15)*1.24);
      const u=1-(1-age)**2.8;
      const reach=d*speed*u;
      const dir=angle+(stellar?.91*age:0);
      const px=x+Math.cos(dir)*reach,py=y+Math.sin(dir)*reach*.78+
        age*(age*(ice?76:96)-(ascent?175:fire?123:64));
      const tone=stellar&&i%3===1?'#8aeaff':i%5?c:'#fffad7';
      const width=(ice?2.9:1.6)*speed*(1-age);
      const alpha=clamp(age*18)*(1-age);
      if(alpha<.014)continue;
      glow(px,py,width*4.2,tone,alpha);
      sky.save();sky.globalAlpha=alpha;sky.translate(px,py);sky.rotate(dir+age*(fire?1:4));
      sky.fillStyle=tone;
      sky.beginPath();sky.moveTo(-width*2.5,0);sky.lineTo(0,-width*.75);sky.lineTo(2*width,0);sky.lineTo(0,width*.72);sky.fill();
      sky.restore();
      if(i%7===0){glow(px,py,width*12,tone,alpha,.071);glow(px,py,width*1.05,tone,alpha,9)}
    }
  }
  function embers(e,f){
    const {x,y,size:d,rank,floor}=e,c=shades[rank];
    if(floor){
      const u=1-(1-f)**2.6;
      const power=(1-f)**2;
      glow(x,y,d*(.19+u*.51),c,power*.93,.115);
      if(e.landing){
        const sweep=Math.sin(f*Math.PI)**.64;
        for(let j=0;j<48;j++){
          const angle=j*2.4,side=j%2?1:-1,reach=.35+.43*rnd(j*.92);
          const px=x+side*d*reach*u,py=y+Math.cos(angle)*d*.053*u;
          const twinkle=clamp(1.4-2.1*f+rnd(j)*.33);
          const tint=rank==='LE'&&j%3===1?'#77e9ff':j%5?c:'#fffce5';
          glow(px,py,7+6*rnd(j+2),tint,twinkle*.65,.13);
          glow(px,py-sweep*d*.18*rnd(j*2.94),3.8,tint,twinkle*sweep,1.8);
        }
      }
      for(let j=0;j<36;j++){
        const angle=j*2.4,v=d*u*(.16+rnd(j*2.92)*.46);
        const px=x+v*Math.cos(angle),py=y+v*.16*Math.sin(angle)-d*Math.sin(f*Math.PI)*rnd(j+8.21)*.066;
        glow(px,py,2.2+rnd(j)*4,c,power*.94);
      }
      return;
    }
    const pull=1-f;
    const surge=Math.sin(f*Math.PI*.57);
    glow(x,y,d*(.32-.12*f),c,surge*.72);
    const kindle=clamp((f-.42)/.58);
    glow(x,y,d*.035,'#fffad7',kindle,1+kindle*8);
    glow(x,y,d*.55,c,f**5,.058);
    for(let j=0;j<48;j++){
      const r=d*(.18+.51*rnd(j*.42+1))*(pull**.82);
      const a=j*2.4+f*(1.3+.84*rnd(j+7));
      const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.92;
      const radius=1+rnd(j+2)*3;
      glow(px,py,radius*2.8,c,surge*.81);
      if(j%3===0)glow(px,py,radius,'#fff7d4',surge);
    }
  }
  // The upward current bends away from the centre as the silhouette
  // resolves. The strongest light stays below the face and nameplate.
  function updraft(e,f){
    const {x,y,size:d,rank}=e,c=shades[rank];
    const power=clamp(f*5)*(1-f)**1.45;
    const rim=rank==='LE'?'#8ff4ff':'#fff1bb';
    glow(x,y,d*.21,c,power*1.35,2.1);
    glow(x,y,d*.045,rim,power*1.7,9);
    glow(x,y+d*.39,d*(.25+.57*f),c,power,.105);
    for(let j=0;j<46;j++){
      const age=clamp((f-rnd(j+4)*.29)*1.5);
      if(!age||age===1)continue;
      const lift=1-(1-age)**1.75;
      const side=j%2?1:-1,arc=Math.sin(Math.PI*age);
      const px=x+side*d*(.035+rnd(j*3.14)*.32+lift*.26+.045*Math.sin(j+6*age));
      const py=y+d*(.39-(.54+rnd(j*8.21)*.65)*lift);
      if(rank==='BR'){
        // Short-lived cinders thrown off hot bronze drift back down.
        const fall=d*.32*age*age,dx=Math.sin(age*6+j)*d*.045;
        glow(px+dx,py+fall,arc*7,c,arc*.74);
        glow(px+dx,py+fall,arc*1.8,'#fff3ae',arc,1+2*(1-age));
      }else if(rank==='SR'){
        // Individual frost splinters spin in the cold updraft.
        sky.save();sky.translate(px,py);sky.rotate(j+age*(j%2?4:-6));
        const r=(3+8*rnd(j*8.1))*arc;
        sky.globalAlpha=arc*.89;
        sky.beginPath();sky.moveTo(0,-r);sky.lineTo(.34*r,0);sky.lineTo(0,r*.7);
        sky.lineTo(-.18*r,.1*r);sky.closePath();sky.fillStyle=c;sky.fill();
        sky.restore();
        glow(px,py,arc*6,rim,arc**4);
      }else glow(px,py,(2+4*rnd(j))*arc,j%3?c:rim,arc*.84,1+2.8*(1-age));
    }
  }
  function wisps(rect,p,rank,span,floor=false,landing=false){
    if(reducedEffects)return;
    events.push({at:performance.now(),span,x:p.x-rect.x+rect.width/2,
      y:p.y-rect.y+rect.height/2+(floor?p.height*.45:0),size:Math.min(p.width,p.height),rank,floor,landing});
  }
  // The metalwork rotates over an eight-sided crystal. Project the two
  // girdles and both tips so there is a lit side even at 90 and 270 degrees.
  const reliquary=new Image();
  reliquary.src='royal/reliquaries.webp';
  const gemTones={
    BR:['#451010','#bc460e','#ffad38','#fff3a1'],
    SR:['#072d69','#067acf','#63e2ff','#edffff'],
    GR:['#722e04','#d2840c','#ffe650','#fffde5'],
    LE:['#36106d','#9732dc','#f88dff','#f0faff']
  };
  function prism(p,rank,angle){
    const edge=Math.abs(Math.sin(angle));
    if(edge<.58||p.size<12)return;
    const palette=gemTones[rank],r=p.size;
    const face=(a,b,c,v)=>{
      const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(det<=0)return;
      sky.beginPath();sky.moveTo(...a);sky.lineTo(...b);sky.lineTo(...c);sky.closePath();
      sky.fillStyle=palette[v];sky.fill();sky.strokeStyle=palette[Math.min(3,v+1)];sky.lineWidth=.46;sky.stroke();
    };
    const girdle=(i,side)=>{
      const a=angle+i*tau/8;
      const depth=Math.cos(a),project=1/(1-depth*.15);
      return [r*.105*Math.sin(a)*project,side*r*.09*project];
    };
    sky.save();sky.translate(p.x,p.y);sky.rotate(p.bank*tau/360);
    sky.globalCompositeOperation='source-over';
    const alpha=clamp((edge-.58)/.32);
    sky.globalAlpha=alpha;
    // The cast metal has depth as well. Use the actual metalwork and
    // inset crystal for the sides, keeping the cap and foot at full height.
    const textured=reliquary.complete&&reliquary.naturalWidth;
    if(textured){
      const sx=rank==='LE'||rank==='SR'?1:0,sy=rank==='LE'||rank==='GR'?1:0;
      const ww=reliquary.naturalWidth/2,hh=reliquary.naturalHeight/2;
      const breadth=(rank==='BR'?.52:.43)*r;
      sky.drawImage(reliquary,sx*ww,sy*hh,ww,hh,-breadth*.5,-r*.5,breadth,r);
      sky.globalAlpha=alpha*.92;
      const tx=rank==='BR'?.52:.5;
      sky.drawImage(reliquary,(sx+tx-.118)*ww,(sy+.299)*hh,.236*ww,.39*hh,-r*.105,-r*.232,r*.21,r*.454);
      sky.globalAlpha=alpha*.34;
    }
    const top=[0,-r*.224],base=[0,r*.227];
    for(let i=0;i<8;i++){
      const a=girdle(i,-1),b=girdle(i+1,-1),c=girdle(i+1,1),d=girdle(i,1);
      const light=clamp(.5+.5*Math.cos(angle+(i+.5)*tau/8+.78));
      const v=Math.min(2,Math.floor(light*2.8));
      face(top,b,a,v+1);face(a,b,d,v);face(b,c,d,i%2?Math.min(3,v+1):Math.max(0,v-1));face(d,c,base,v);
    }
    sky.restore();
    const glint=clamp((edge-.971)*34);
    glow(p.x,p.y,r*.36,shades[rank],.7*glint);
    glow(p.x,p.y,r*.51,palette[3],.84*glint,.053);
  }
  function sample(path,f){
    const n=clamp(f)*(path.length-1),i=Math.min(path.length-2,Math.floor(n)),u=n-i;
    const a=path[i],b=path[i+1];
    return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,bank:a.bank+(b.bank-a.bank)*u,
      turn:a.turn+(b.turn-a.turn)*u,size:a.size+(b.size-a.size)*u};
  }
  function comet(e,f){
    const crown=e.rank==='LE',color=shades[e.rank],p=sample(e.path,f),angle=p.turn*tau/360;
    const opacity=Math.sin(f*Math.PI)*clamp((1-f)*6);
    const depth=e.lead?1.4:1;
    // Use time along the same path as the DOM animation. Sparks peel off the
    // tail and coast under gravity instead of following the seal to its slot.
    for(let j=0;j<18;j++){
      const life=j/18,k=f-.29*life;if(k<0)break;
      const q=sample(e.path,k),fade=opacity*(1-life);
      const side=j%2?1:-1,a=life*8+angle+e.at*.002;
      const drift=side*life*depth*(16+Math.sin(a)*8);
      const x=q.x+drift,y=q.y+life*life*33+7*Math.sin(a)*life;
      const tint=crown&&j%3===1?'#73edff':color;
      glow(q.x,q.y,Math.min(q.size*.41,w*.091)*(1-life*.48),tint,fade*.36);
      glow(x,y,(j%4?4:8)*depth,tint,fade);
      if(j%4===0)glow(x,y,1.6*depth,'#fff8cf',fade);
    }
    prism(p,e.rank,angle);
  }
  function draw(time){
    if(!root.open||!root.isConnected)return;
    frame=requestAnimationFrame(draw);
    if(time-stamp<(trails.length?15:32))return;
    stamp=time;const t=(time-t0)/1000;
    sky.clearRect(0,0,w,h);
    sky.globalCompositeOperation='lighter';
    if(root.dataset.portal!=='charging'){
      dust(t);
      if(root.dataset.crossing==='yes'){
        const tone=shades[root.dataset.grade]||shades[kind];
        glow(.5*w,h*(root.dataset.single==='true'?.604:.43),w*.48,tone,.28+.12*Math.sin(t*2.6),.18);
      }
    }
    events=events.filter(e=>time-e.at<e.span);
    for(const e of events){
      const age=Math.max(0,time-e.at);
      if(e.rise)updraft(e,clamp(age/e.span));
      else if(e.floor==null)flare(e,age);
      else embers(e,clamp(age/e.span));
    }
    trails=trails.filter(e=>time-e.at<e.span);
    for(const e of trails)if(time>=e.at)comet(e,(time-e.at)/e.span);
    sky.globalAlpha=1;
  }
  function burst(rect,p,rank,ascent){
    if(reducedEffects)return;
    events.push({at:performance.now(),span:ascent?1350:rank==='LE'?1800:1100,x:p.x-rect.x+rect.width/2,
      y:p.y-rect.y+rect.height/2,size:rect.width*(ascent?.36:.39),rank,ascent});
  }
  function stop(){
    cancelAnimationFrame(frame);events=[];trails=[];
    sky.clearRect(0,0,w||0,h||0);
  }
  return {stop,burst,
    start(gate){
      stop();if(reducedEffects)return;
      const b=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.55);
      w=b.width;h=b.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      sky.setTransform(dpr,0,0,dpr,0,0);
      kind=gate;t0=performance.now();frame=requestAnimationFrame(draw);
    },
    awaken(rect,p,rank,span){
      events.push({at:performance.now(),span,x:p.x-rect.x+rect.width/2,y:p.y-rect.y+rect.height/2,
        size:Math.min(p.width,p.height),rank,rise:true});
    },
    gather(rect,p,rank,ms){wisps(rect,p,rank,ms)},
    settle(rect,p,rank,landing){wisps(rect,p,rank,landing?1030:740,true,landing)},
    strike(rect,p){burst(rect,p,kind,true)},
    trail(path,rank,span,lag,lead){
      if(!reducedEffects)trails.push({at:performance.now()+lag,span,rank,path,lead});
    }
  };
}
