/* 王城決戦の効果音。音声ファイルを持たず、Web Audio でその場で合成する。
   最初のタップまでブラウザーは音を出せないため、unlock() を入力イベントから呼ぶ。 */
(function(){
  const STORE_KEY='oujou-kessen-sound';
  const Ctor=window.AudioContext||window.webkitAudioContext;
  let ctx=null,master=null,noise=null;
  let muted=false;
  try{muted=localStorage.getItem(STORE_KEY)==='off';}catch(e){}
  const lastPlayed={};

  function ensure(){
    if(ctx||!Ctor)return ctx;
    try{
      ctx=new Ctor();
      master=ctx.createGain();
      master.gain.value=muted?0:.5;
      const limiter=ctx.createDynamicsCompressor();
      limiter.threshold.value=-14;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.18;
      master.connect(limiter);limiter.connect(ctx.destination);
      const length=ctx.sampleRate;
      noise=ctx.createBuffer(1,length,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<length;i++)data[i]=Math.random()*2-1;
    }catch(e){ctx=null;}
    return ctx;
  }
  function envelope(at,peak,attack,decay){
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),at+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,at+attack+decay);
    gain.connect(master);
    return gain;
  }
  // 音程のある音。to を渡すと from から to へ滑らせる
  function tone(at,{from,to=from,type='sine',peak=.2,attack=.005,decay=.15}){
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(from,at);
    if(to!==from)osc.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+attack+decay);
    osc.connect(envelope(at,peak,attack,decay));
    osc.start(at);osc.stop(at+attack+decay+.03);
  }
  // 雑音を帯域で絞った音（衝撃、風、崩落）
  function burst(at,{from,to=from,q=1,filter='bandpass',peak=.2,attack=.003,decay=.12}){
    const source=ctx.createBufferSource();
    source.buffer=noise;
    source.loop=true;
    const band=ctx.createBiquadFilter();
    band.type=filter;band.Q.value=q;
    band.frequency.setValueAtTime(from,at);
    if(to!==from)band.frequency.exponentialRampToValueAtTime(Math.max(30,to),at+attack+decay);
    source.connect(band);band.connect(envelope(at,peak,attack,decay));
    source.start(at,Math.random()*.8);source.stop(at+attack+decay+.03);
  }
  function chord(at,notes,spacing,voice){
    notes.forEach((freq,index)=>tone(at+index*spacing,{...voice,from:freq}));
  }

  // [最短の再生間隔(秒), 鳴らし方]
  const SOUNDS={
    tap:[.04,at=>tone(at,{from:880,to:660,type:'triangle',peak:.07,decay:.05})],
    select:[.04,at=>tone(at,{from:520,to:780,type:'triangle',peak:.09,decay:.07})],
    deny:[.18,at=>{tone(at,{from:196,to:147,type:'square',peak:.07,decay:.11});tone(at+.09,{from:147,to:110,type:'square',peak:.06,decay:.12});}],
    deploy:[.05,at=>{burst(at,{from:240,to:90,filter:'lowpass',peak:.3,decay:.2});tone(at,{from:150,to:62,peak:.28,decay:.2});tone(at+.02,{from:660,to:990,type:'triangle',peak:.06,decay:.14});}],
    building:[.08,at=>{burst(at,{from:180,to:70,filter:'lowpass',peak:.36,decay:.3});tone(at,{from:110,to:48,peak:.32,decay:.3});}],
    hit:[.07,at=>{burst(at,{from:1900,to:700,q:1.4,peak:.11,decay:.06});tone(at,{from:210,to:120,type:'triangle',peak:.07,decay:.06});}],
    shot:[.08,at=>burst(at,{from:2600,to:900,q:3,peak:.06,decay:.07})],
    defeat:[.07,at=>{burst(at,{from:900,to:220,q:.8,peak:.13,decay:.16});tone(at,{from:330,to:110,type:'triangle',peak:.08,decay:.16});}],
    spell:[.1,at=>{burst(at,{from:300,to:3200,q:2,peak:.12,attack:.12,decay:.16});tone(at,{from:330,to:990,type:'sawtooth',peak:.05,attack:.1,decay:.16});}],
    blast:[.1,at=>{burst(at,{from:900,to:60,filter:'lowpass',peak:.42,decay:.42});tone(at,{from:120,to:38,peak:.36,decay:.36});}],
    heal:[.15,at=>chord(at,[660,880,1320],.06,{type:'sine',peak:.07,decay:.26})],
    lord:[.3,at=>{chord(at,[262,392,523,784],.045,{type:'triangle',peak:.11,decay:.5});burst(at,{from:500,to:4200,q:1.5,peak:.08,attack:.2,decay:.3});}],
    towerFall:[.3,at=>{burst(at,{from:700,to:45,filter:'lowpass',peak:.5,decay:.95});tone(at,{from:98,to:30,peak:.42,decay:.8});
      for(let i=1;i<5;i++)burst(at+.1*i+Math.random()*.05,{from:1200-i*150,to:200,q:1.2,peak:.12,decay:.14});}],
    manaFull:[2,at=>chord(at,[784,1175],.07,{type:'sine',peak:.06,decay:.22})],
    rush:[1,at=>{chord(at,[392,494,587,784],.09,{type:'sawtooth',peak:.07,decay:.3});burst(at,{from:400,to:2400,q:2,peak:.06,attack:.3,decay:.2});}],
    tick:[.3,at=>tone(at,{from:1040,type:'square',peak:.05,decay:.04})],
    countdown:[.3,at=>tone(at,{from:440,type:'triangle',peak:.14,decay:.16})],
    matchStart:[.5,at=>{tone(at,{from:880,type:'triangle',peak:.16,decay:.4});chord(at,[220,330,440],.0,{type:'sawtooth',peak:.05,decay:.5});}],
    win:[1,at=>{chord(at,[523,659,784,1047],.13,{type:'triangle',peak:.14,decay:.5});chord(at+.52,[523,659,784,1047],.0,{type:'sawtooth',peak:.045,decay:1.1});}],
    lose:[1,at=>chord(at,[392,349,311,233],.2,{type:'triangle',peak:.12,decay:.55})],
    draw:[1,at=>chord(at,[392,440,392],.18,{type:'triangle',peak:.11,decay:.4})],
    reveal:[.08,at=>{tone(at,{from:520,to:1040,type:'triangle',peak:.1,decay:.2});burst(at,{from:3000,to:6000,q:4,peak:.04,decay:.2});}],
    rare:[.3,at=>{chord(at,[523,659,784,1047,1319],.07,{type:'triangle',peak:.12,decay:.55});burst(at,{from:2000,to:7000,q:3,peak:.06,attack:.2,decay:.5});}],
    levelUp:[.2,at=>chord(at,[440,554,659,880],.07,{type:'triangle',peak:.12,decay:.3})]
  };

  function play(name,volume=1){
    if(muted||!SOUNDS[name]||!ensure()||ctx.state!=='running')return false;
    const [gap,render]=SOUNDS[name];
    const now=ctx.currentTime;
    if(now-(lastPlayed[name]??-9)<gap)return false;
    lastPlayed[name]=now;
    const saved=master;
    if(volume!==1){
      // 個別の音量は、その音だけを通す中継ノードで調整する
      const trim=ctx.createGain();
      trim.gain.value=volume;trim.connect(saved);
      master=trim;
      try{render(now+.005);}finally{master=saved;}
    }else render(now+.005);
    return true;
  }
  function unlock(){
    if(!ensure())return;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function setMuted(value){
    muted=Boolean(value);
    try{localStorage.setItem(STORE_KEY,muted?'off':'on');}catch(e){}
    if(master)master.gain.value=muted?0:.5;
  }
  for(const name of ['pointerdown','keydown','touchend'])
    window.addEventListener(name,unlock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden)ctx.suspend().catch(()=>{});
    else if(!muted)ctx.resume().catch(()=>{});
  });

  window.GameAudio={play,unlock,setMuted,get muted(){return muted;},get supported(){return Boolean(Ctor);},names:Object.keys(SOUNDS)};
})();
