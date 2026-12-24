// A draw is already committed before this view is mounted. All animation,
// including promotions, replays and early exits, only reads those entries.
function bindSummonReveal(dialog,showResults){
  const el=id=>dialog.querySelector('#'+id),one=selector=>dialog.querySelector(selector);
  const gate=one('.revealGate'),cascade=one('.riteCascade');
  const stage=el('riteHero'),focus=el('riteFocus'),legend=el('riteLegend');
  const tray=el('revealTray'),next=el('revealAdvance'),skip=el('revealResults');
  const hint=el('revealHint'),queue=el('revealQueue'),progress=el('revealProgress');
  const cinema=createSummonCinema(one('.revealInvocation'),reducedEffects,gate,one('.revealVaultMiasma'));
  const weather=ritualWeather(one('.riteWeather'));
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
    dialog.dataset.complete=String(finished);
    skip.hidden=finished;
    progress.value=s.opened;
    el('revealCount').textContent=s.opened+' / '+s.cards.length;
    hint.textContent=finished?'もう一度見る駒をタップ':'タップ・なぞって連続開封';
    queue.hidden=!s.pending.length;
    queue.textContent='開封待ち '+s.pending.length;
    s.pending.forEach((i,n)=>s.slots[i].querySelector('b').textContent=n+1);
    const disabled=s.busy||s.pending.length>0||finished;
    next.hidden=finished;el('riteFinish').hidden=!finished;
    el('riteSelect').disabled=disabled;
    next.setAttribute('aria-disabled',String(disabled));
    const label=s.pending.length?'連続開封中':s.busy?'開封中':s.opened?'次の封印を解く':'封印を解く';
    next.firstElementChild.textContent=label;
    next.setAttribute('aria-label',label);
    el('riteSelect').setAttribute('aria-label',label);
    if(finished&&dialog.contains(document.activeElement)&&!tray.contains(document.activeElement))
      el('riteFinish').focus({preventScroll:true});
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
  function presentSeal(s){
    const rank=before(s.cards[0]);
    grade(rank);
    focus.innerHTML=frame(rank);
    legend.innerHTML='<div class="riteTitle">'+SUMMON_EFFECTS[rank].label+'</div><strong>'+
      (s.cards.length===1?'秘宝の封印':'最初の封印')+'</strong>';
    legend.hidden=false;
  }
  // Model the ballistic path in panel space. A different bank, starting arc,
  // and descent for each position keep paths readable on narrow screens.
  async function fly(s,i,from,to,ms,launch,lag=0){
    const host=box(cascade),rank=before(s.cards[i]);
    const tile=document.createElement('span');
    tile.className='riteFlier';tile.dataset.grade=rank;
    tile.innerHTML=frame(rank);
    const w=Math.min(to.width,to.height,innerWidth*.72,innerHeight*.32),dx=to.x-from.x,dy=to.y-from.y;
    tile.style.cssText='width:'+w+'px;height:'+w+'px;left:'+(from.x-host.x+host.width/2-w/2)+'px;top:'+(from.y-host.y+host.height/2-w/2)+'px';
    cascade.append(tile);
    const single=s.cards.length===1,sign=i%2?1:-1;
    const arc=Math.min(host.height*.18,host.width*.34);
    const lane=(i%5-2)/2;
    // Outer flights curve inward, leaving room for the outstretched wings.
    const bow=single?0:Math.abs(lane)===1?-lane*host.width*.14:lane*host.width*.13+sign*host.width*.047;
    if(launch)weather.trail(host,from,to,rank,arc*(.61+.37*(i%3)/2),bow,ms,lag);
    const poses=[];
    for(let n=0;n<=36;n++){
      const t=n/36,b=t*t*(3-2*t),u=1-Math.pow(1-t,2.4);
      const h=Math.sin(t*Math.PI);
      const x=dx*(launch?u:b)+h*(launch?bow:sign*23);
      const y=dy*b-h*(launch?arc*(.61+.37*(i%3)/2):28);
      const bank=h*(launch?-lane*28+sign*8:sign*10);
      const spin=launch?sign*360*u:sign*19*h;
      const size=launch?.15+.85*u+(single?.12:.6)*h:(from.width/w)*(1-b)+b;
      poses.push({transform:'perspective(650px) translate3d('+x+'px,'+y+'px,0) rotateZ('+bank+'deg) rotateY('+spin+'deg) scale('+size+')',
        opacity:launch?Math.min(1,t*6):1,offset:t});
    }
    await move(s,tile,poses,ms,{delay:lag,fill:'both'});
    tile.remove();
  }
  async function deal(s,origin){
    const single=s.cards.length===1;
    portal('dealing');
    const beat=[0,211,433,671,915,1290,1530,1710,1940,2150];
    const destinations=single?[box(focus)]:s.slots.map(box);
    const order=single?[0]:[2,1,3,0,4,7,6,8,5,9];
    await Promise.all(order.map(async(i,n)=>{
      const duration=(single?1250:1070)+(i%3)*49+RARITIES.indexOf(before(s.cards[i]))*40;
      await fly(s,i,origin,destinations[i],duration,true,beat[n]);
      if(!live(s))return;
      s.slots[i].dataset.arrived='true';
      s.audio?.play('land');
    }));
  }
  function ready(s){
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
    await delay(s,SUMMON_GATE_TIME*.58);if(!live(s))return;
    // Continue through the physical doorway. The horizon and the illuminated
    // dais persist into the selection scene, independent of a particular drop.
    dialog.dataset.crossing='yes';
    await delay(s,SUMMON_GATE_TIME*.42);if(!live(s))return;
    cinema.stop();
    await deal(s,{...points.altar,y:contact.y});
    if(live(s))ready(s);
  }
  async function unveil(s,i){
    const slot=s.slots[i],entry=s.cards[i],card=CARDS[entry.k],rank=card.rarity,initial=before(entry);
    const quick=s.pending.length>0;
    const tilt=rank==='LE'?15:rank==='GR'?9:6;
    slot.dataset.state='opening';s.busy=true;update(s);
    stage.dataset.acting='yes';legend.hidden=true;
    focus.replaceChildren();
    grade(initial);s.audio?.play('lift');
    if(s.cards.length!==1&&!reducedEffects){
      await fly(s,i,box(slot),box(focus),quick?320:514,false);
      if(!live(s))return;
    }
    focus.innerHTML=frame(initial);
    const crystal=focus.firstElementChild;
    if(entry.promotionFrom&&!reducedEffects){
      // Never expose the final grade before this seal was actually selected.
      const om=quick?390:590;
      await move(s,crystal,[
        {transform:'scale(1)'},{transform:'scale(1.07) translateY(-3%)',offset:.57},
        {transform:'scale(.81) rotateY(32deg)',filter:'brightness(2.2) drop-shadow(0 0 18px white)'}
      ],om,{easing:'ease-in-out'});
      if(!live(s))return;
      grade(rank);s.audio?.play('ascend');
      weather.burst(box(dialog),box(focus),rank,true);
      crystal.dataset.grade=rank;
      legend.innerHTML='<div class="riteTitle">昇格</div><strong>'+SUMMON_EFFECTS[rank].label+'</strong>';
      legend.hidden=false;
      await move(s,crystal,[{transform:'scale(.81) rotateY(32deg)',filter:'brightness(3)'},
        {transform:'scale(1.17) rotateY(-12deg)',offset:.48,filter:'brightness(1.48)'},
        {transform:'scale(1) rotateY(0deg)',filter:'brightness(1)'}],quick?605:852,{easing:'ease-out'});
      if(!live(s))return;
      legend.hidden=true;
    }
    const rhythm=SUMMON_EFFECTS[rank];
    const time=quick?.76:1;
    await move(s,crystal,[{transform:'rotateY(0deg)'},{transform:'translateY(-5%) rotateY(-18deg)',offset:.4},
      {transform:'translateY(-8%) rotateY(90deg)',filter:'brightness(2.25)'}],rhythm.impact*time,{easing:'ease-in'});
    if(!live(s))return;
    sculpture(s,i);
    const actor=focus.firstElementChild;
    weather.burst(box(dialog),box(focus),rank,false);
    s.audio?.play(rank);
    const landing=Math.round((rhythm.turn-rhythm.impact+168)*time);
    move(s,legend,[{opacity:0,transform:'translateY(11px)'},{opacity:1,transform:'none'}],landing,{easing:'ease-out'});
    await move(s,actor,[
      {transform:'perspective(850px) translateY(-5%) rotateY(-88deg) scale(.8)',filter:'brightness(2.2)'},
      {transform:'perspective(850px) translateY(-7%) rotateY('+tilt+'deg) scale(1.065)',filter:'brightness(1.13)',offset:.49},
      {transform:'perspective(850px) translateY(1%) rotateY(-2deg)',filter:'brightness(1)',offset:.84},
      {transform:'perspective(850px) translateY(0) rotateY(0)'}
    ],landing,{easing:'cubic-bezier(.24,.69,.28,1)'});
    if(!live(s))return;
    slot.innerHTML=figurine(card)+'<small>'+rank+'</small>';
    slot.dataset.grade=rank;slot.dataset.state='open';
    slot.setAttribute('aria-label',card.name+'、'+(entry.promotionFrom?summonPromotion(entry):rhythm.label)+'、'+summonReward(entry));
    s.opened++;
    stage.dataset.acting='no';
    if(!s.pending.length){s.busy=false;update(s);return}
    update(s);
    await delay(s,reducedEffects?165:rank==='LE'?590:rank==='GR'?390:255);
    if(!live(s))return;
    s.busy=false;openPending();
  }
  function queueCard(i){
    const s=session,slot=s?.slots[i];
    if(!s||dialog.dataset.portal!=='ready'||slot?.dataset.state!=='sealed')return false;
    slot.dataset.state='queued';slot.setAttribute('aria-label',(i+1)+'個目、開封待ち');
    s.pending.push(i);update(s);return true;
  }
  function openPending(){
    const s=session;
    if(!s||s.busy||!s.pending.length||gesture?.id!=null&&gesture.moved)return;
    unveil(s,s.pending.shift());
  }
  function tileAt(target){return target?.closest('[data-reveal-index]');}
  tray.addEventListener('click',event=>{
    const tile=tileAt(event.target);
    if(!tile||(gesture?.moved&&event.detail>0))return;
    const index=Number(tile.dataset.revealIndex);
    if(tile.dataset.state==='open'&&session&&!session.busy)sculpture(session,index);
    else if(queueCard(index))openPending();
  });
  tray.addEventListener('pointerdown',event=>{
    const tile=tileAt(event.target);
    if(!tile||event.button!==0||!event.isPrimary)return;
    gesture={id:event.pointerId,first:Number(tile.dataset.revealIndex),x:event.clientX,y:event.clientY,moved:false};
  });
  function collectSweep(event){
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    const distance=Math.hypot(dx,dy);
    if(!gesture.moved){
      if(distance<9)return;
      gesture.moved=true;
      queueCard(gesture.first);
    }
    // 速くなぞったときも、ポインターイベント間で通過した札を拾う。
    const samples=Math.ceil(distance/16);
    for(let step=1;step<=samples;step++){
      const tile=tileAt(document.elementFromPoint(gesture.x+dx*step/samples,gesture.y+dy*step/samples));
      if(tile)queueCard(Number(tile.dataset.revealIndex));
    }
    gesture.x=event.clientX;
    gesture.y=event.clientY;
  }
  tray.addEventListener('pointermove',event=>{
    if(gesture?.id!==event.pointerId||!event.buttons)return;
    const wasMoving=gesture.moved;
    for(const point of event.getCoalescedEvents?.()??[])collectSweep(point);
    collectSweep(event);
    // タッチは押した札が暗黙にキャプチャするので、そのターゲットを維持する。
    if(!wasMoving&&gesture.moved&&event.pointerType!=='touch')tray.setPointerCapture(event.pointerId);
  });
  for(const type of ['pointerup','pointercancel'])tray.addEventListener(type,event=>{
    if(gesture?.id!==event.pointerId)return;
    if(event.type==='pointerup')collectSweep(event);
    gesture.id=null;
    if(gesture.moved)openPending();
  });
  next.onclick=()=>{
    const s=session;
    if(!s||s.busy||s.pending.length)return;
    for(let j=1;j<=s.slots.length;j++){
      if(queueCard((s.shown+j)%s.slots.length)){openPending();return}
    }
  };
  el('riteSelect').onclick=()=>next.click();
  el('riteFinish').onclick=()=>skip.click();
  skip.onclick=()=>{if(dialog.open)dialog.close()};
  dialog.addEventListener('close',()=>{
    const s=session;
    if(!s)return;
    session=null;gesture=null;
    for(const [id,done] of s.timers){clearTimeout(id);done()}
    for(const anim of s.animations)anim.cancel();
    cinema.stop();weather.stop();s.audio?.stop();
    cascade.replaceChildren();focus.replaceChildren();
    tray.replaceChildren();
    if(dialog.isConnected)showResults();
  });
  return {
    busy:()=>!!session,
    start(cards,audio,button,variant){
      if(session)return;
      const s=session={cards,audio,opened:0,shown:-1,busy:true,pending:[],timers:new Map(),animations:new Set()};
      dialog.dataset.gate=variant.id;
      dialog.dataset.single=String(cards.length===1);
      dialog.dataset.crossing='no';dialog.dataset.complete='false';
      dialog.style.setProperty('--hall-art',"url('"+variant.hall+"')");
      dialog.style.setProperty('--door-art',"url('"+variant.door+"')");
      dialog.style.setProperty('--charge-time',SUMMON_CHARGE_TIME+'ms');
      dialog.style.setProperty('--gate-time',SUMMON_GATE_TIME+'ms');
      portal('charging');gate.removeAttribute('style');
      cinema.prepareEngraving(variant.id,variant.door);
      hint.textContent='';queue.hidden=true;
      el('riteFinish').hidden=true;
      next.hidden=true;skip.hidden=false;stage.dataset.acting='no';legend.hidden=true;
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
  function draw(time){
    if(!root.open||!root.isConnected)return;
    frame=requestAnimationFrame(draw);
    if(time-stamp<32)return;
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
    for(const e of events)flare(e,time-e.at);
    trails=trails.filter(e=>time-e.at<e.span);
    for(const e of trails){
      const age=(time-e.at)/e.span;
      if(age<0)continue;
      const c=shades[e.rank];
      for(let j=0;j<9;j++){
        const v=clamp(age-j*.024),a=1-(1-v)**2.4,arc=Math.sin(v*Math.PI);
        const x=e.x+e.dx*a+e.sway*arc,y=e.y+e.dy*v*v*(3-2*v)-arc*e.arc;
        glow(x,y,(1-j/10)*w*.085,c,(1-j/10)*Math.sin(age*Math.PI)*.58);
      }
    }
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
    strike(rect,p){burst(rect,p,kind,true)},
    trail(host,from,to,rank,arc,sway,ms,lag){
      if(!reducedEffects)trails.push({at:performance.now()+lag,span:ms,rank,arc,sway,
        x:from.x-host.x+host.width/2,y:from.y-host.y+host.height/2,dx:to.x-from.x,dy:to.y-from.y});
    }
  };
}
