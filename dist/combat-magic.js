(() => {
  'use strict';

  // Each card has an authored flight and impact. Depth, timing and silhouettes
  // follow its ability, while the simulation still owns range, hit and damage.
  const trajectories = {
    dragon:       { form:'embers', lift:19, drift:8, tail:32, hit:'embers', ink:'#eff5ab' },
    harpy:        { form:'quill', lift:18, drift:4, tail:22, hit:'quill', ink:'#e5d9a2' },
    harpies:      { form:'flock', lift:8, drift:9, tail:27, hit:'flock', ink:'#e9c7ff' },
    fairies:      { form:'orbits', lift:12, drift:6, tail:17, hit:'glint', ink:'#aaeadd' },
    nightwitch:   { form:'quill', lift:21, drift:-10, tail:25, hit:'hex', ink:'#e4b5fa' },
    necro:        { form:'spine', lift:15, drift:7, tail:33, hit:'bones', ink:'#d5ebbc' },
    siren:        { form:'notes', lift:6, drift:13, tail:29, hit:'chord', ink:'#fed3ed' },
    shadow:       { form:'disc', lift:3, drift:-9, tail:26, hit:'echo', ink:'#cfdefc' },
    selkie:       { form:'wave', lift:0, drift:7, tail:30, hit:'ripple', ink:'#a5ebff' },
    crimsonqueen: { form:'gem', lift:29, drift:0, tail:35, hit:'rose', ink:'#ffb3ba' },
    paladin:      { form:'crest', lift:4, drift:0, tail:34, hit:'aegis', ink:'#fff1b7' },
    sorcerer:     { form:'cinder', lift:9, drift:-5, tail:31, hit:'scorched', ink:'#ffc26d' },
    priestess:    { form:'lantern', lift:9, drift:-4, tail:23, hit:'veil', ink:'#fff1d8' },
    chained:      { form:'chain', lift:2, drift:7, tail:33, hit:'bind', ink:'#e9c8ff' },
    summoner:     { form:'horns', lift:23, drift:6, tail:26, hit:'gate', ink:'#ffd2b4' },
    beauty:       { form:'petals', lift:13, drift:-11, tail:24, hit:'blossom', ink:'#ffdaf5' },
    nightqueen:   { form:'eye', lift:4, drift:-10, tail:36, hit:'eye', ink:'#d0bfff' },
    arkprincess:  { form:'coil', lift:10, drift:8, tail:26, hit:'sparks', ink:'#e1e3ff' },
    songmaid:     { form:'ribbon', lift:7, drift:-12, tail:28, hit:'song', ink:'#b1ffed' },
    hextower:     { form:'hex', lift:9, drift:0, tail:21, hit:'prism', ink:'#cdb5ff' },
    magtower:     { form:'trident', lift:1, drift:0, tail:32, hit:'spout', ink:'#a9edff' },
  };

  const spells = {
    thunder:     { hit:'needlebolt', cue:'needlebolt', ink:'#fff0ad' },
    bigthunder:  { hit:'roots', cue:'roots', ink:'#fce88f' },
    poison:      { hit:'pool', zone:'pool', ink:'#c3e78e' },
    gust:        { hit:'stream', ink:'#b2f8ec' },
    impcall:     { hit:'burrow', cue:'burrow', ink:'#eddd9c' },
    hellfire:    { hit:'firefield', zone:'firefield', ink:'#ffac68' },
    bonerite:    { hit:'bones', cue:'bones', ink:'#e8d4fc' },
    healarrow:   { hit:'mend', ink:'#cef5c1' },
    ward:        { hit:'aegis', ink:'#ffdf9e' },
    flamepillar: { hit:'pillar', cue:'pillar', ink:'#ffd29b' },
    seal:        { hit:'clasp', ink:'#fff1bf' },
  };

  const ground = {
    bomb:        { hit:'fracture', ink:'#d1f8ff' },
    mandrake:    { hit:'shriek', ink:'#ffd6b7' },
    deathmage:   { hit:'eye', ink:'#cbb6ef' },
    lovegoddess: { hit:'twinhearts', ink:'#ffdbef' },
    miasma:      { hit:'miasma', ink:'#d6b4f8' },
    skeltower:   { hit:'ribdoor', cue:'ribdoor', ink:'#e4e4ca' },
    mandratower: { hit:'sprouts', cue:'sprouts', ink:'#e3ef9f' },
    speartower:  { hit:'spearline', cue:'spearline', ink:'#f4dea6' },
    wolftower:   { hit:'tracks', cue:'tracks', ink:'#d4e5fa' },
    wartower:    { hit:'standards', cue:'standards', ink:'#ffe6a5' },
    blesstower:  { hit:'chalice', cue:'chalice', ink:'#e4ceff' },
    redmech:     { hit:'vice', cue:'vice', ink:'#ffc4a6' },
  };

  const TAU=Math.PI*2;
  const cap=(n,hi=1)=>Math.max(0,Math.min(hi,n));

  function line(ctx,points,close=false){
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for(const p of points.slice(1))ctx.lineTo(...p);
    if(close)ctx.closePath();
    ctx.stroke();
  }

  function ell(ctx,x,y,rx,ry,rotation=0,fill=false,from=0,to=TAU){
    ctx.beginPath();
    ctx.ellipse(x,y,Math.max(.15,rx),Math.max(.15,ry),rotation,from,to);
    if(fill)ctx.fill();
    else ctx.stroke();
  }

  function poly(ctx,x,y,r,n,skew=1,angle=-Math.PI/2){
    line(ctx,Array.from({length:n},(_,i)=>{
      const a=angle+i*TAU/n;
      return [x+r*Math.cos(a),y+r*skew*Math.sin(a)];
    }),true);
  }

  function curve(ctx,x1,y1,x2,y2,x3,y3){
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.quadraticCurveTo(x2,y2,x3,y3);
    ctx.stroke();
  }

  function bolt(ctx,x1,y1,x2,y2,bend){
    const x=x2-x1,y=y2-y1;
    const d=Math.hypot(x,y)||1,px=-y/d*bend,py=x/d*bend;
    line(ctx,[[x1,y1],[x1+x*.24+px,y1+y*.24+py],[x1+x*.49-px,y1+y*.49-py],
      [x1+x*.76+px*.5,y1+y*.76+py*.5],[x2,y2]]);
  }

  function drawForm(ctx,form,length,t){
    const beat=Math.sin(t*14),shift=Math.cos(t*12);
    switch(form){
      case 'embers':
        ctx.beginPath();ctx.moveTo(-length*.82,8);
        ctx.quadraticCurveTo(-length*.54,-11,9,-3);ctx.quadraticCurveTo(17,0,7,6);
        ctx.quadraticCurveTo(-length*.30,2,-length*.82,8);
        ctx.fill();
        ctx.strokeStyle='#fff8da';ctx.lineWidth=2.9;
        curve(ctx,-length*.72,5,-length*.34,-7,10,1);
        ctx.fillStyle='#ffd482';
        for(let j=1;j<6;j++)ell(ctx,3-j*length/5,Math.sin(t*19+j)*j*1.48,5-j*.65,2.5,.26,true);
        break;
      case 'quill':
        curve(ctx,-length,beat*7,-length*.4,-6,8,0);
        for(let j=1;j<4;j++)line(ctx,[[6-j*5,0],[-j*6,-j*1.8],[-j*5,2]]);
        break;
      case 'flock':
        for(const sign of [-1,0,1])curve(ctx,-length*.86,sign*(8+beat*4),-length*.38,sign*2,sign?2:10,sign*3);
        break;
      case 'orbits':
        ell(ctx,0,0,4.5,4.5,0,true);
        for(const a of [t*14,t*14+Math.PI])ell(ctx,Math.cos(a)*8,Math.sin(a)*6,2,2,0,true);
        break;
      case 'spine':
        for(let i=0;i<5;i++)ell(ctx,5-i*length/5,Math.sin(t*15-i*.85)*4,2.5,1.8,.2,i===0);
        break;
      case 'notes':
        for(let i=0;i<3;i++){
          const x=6-i*length/3,y=Math.sin(t*14+i)*5;
          ell(ctx,x,y,3,2,-.25,true);line(ctx,[[x+2,y],[x+2,y-8],[x+6,y-7]]);
        }
        break;
      case 'disc':
        ctx.save();ctx.rotate(t*22);
        for(let i=0;i<3;i++){
          ctx.rotate(TAU/3);
          line(ctx,[[0,0],[3,-5],[10,-1],[5,2],[0,0]]);
        }
        ctx.restore();
        curve(ctx,-length,3,-length*.4,9,0,0);
        curve(ctx,-length*.64,-4,-length*.18,-9,0,0);
        break;
      case 'wave':
        for(const x of [-18,-8,2]){
          curve(ctx,x-9,4,x-1,-11+shift*2,x+7,3);
          curve(ctx,x-8,5,x+1,10,x+10,3);
        }
        ell(ctx,7,2,3.2,2.4,-.25,true);
        break;
      case 'gem':
        poly(ctx,0,0,7,4,.88,t*3);poly(ctx,-13,0,4,4,.65,-t*8);line(ctx,[[-length,0],[-17,0]]);
        break;
      case 'crest':
        for(const side of [-1,1])curve(ctx,-length*.85,side*8,-2,side*11,7,0);
        line(ctx,[[-length*.55,0],[7,0]]);
        break;
      case 'cinder':
        for(let i=0;i<3;i++)curve(ctx,-length+i*4,3+i*3,-13,-11+i*4,7,3-i*3);
        ell(ctx,4,0,3,3,0,true);
        break;
      case 'lantern':
        line(ctx,[[-length,0],[-5,0],[-3,-6],[4,-6],[7,0],[4,6],[-3,6],[-5,0]]);
        ell(ctx,1,0,2.8,2.8,0,true);
        break;
      case 'chain':
        for(let i=0;i<5;i++)ell(ctx,5-i*6,Math.sin(t*13-i)*2,4,2+(i%2),.3);
        break;
      case 'horns':
        for(const sign of [-1,1])curve(ctx,-length*.64,sign*8,-10,-sign*4,7,0);
        poly(ctx,4,0,4.5,3,.8,0);
        break;
      case 'petals':
        for(let i=0;i<4;i++)ell(ctx,4-i*6,Math.sin(t*20+i*2)*6,3.5,1.6,i+t*4,true);
        break;
      case 'eye':
        curve(ctx,-10,0,0,-9,10,0);curve(ctx,-10,0,0,8,10,0);
        ell(ctx,1,0,2,3,0,true);line(ctx,[[-length,0],[-12,0]]);
        break;
      case 'coil':
        bolt(ctx,-length,0,7,0,6+beat*3);ell(ctx,2,0,5,5,0,true);
        break;
      case 'hex':
        poly(ctx,0,0,8,6,.84,t*4);poly(ctx,-10,0,4,6,.84,-t*4);
        break;
      case 'trident':
        for(const side of [-1,0,1])line(ctx,[[-length,0],[-8,side*4],[8,side*5],[11,side*2]]);
        break;
      case 'ribbon':
        for(const side of [-1,1]){
          curve(ctx,-length*.81,side*6,-length*.54,side*beat*-12,7,side*3);
          poly(ctx,5,side*3,3.2,4,.82,t*5);
        }
        break;
    }
  }

  function paintAnticipation(ctx,actor,cue){
    const d=trajectories[actor.key]||ground[actor.key];
    if(!d || !d.form&&!d.cue)return false;
    const {angle,progress}=cue;
    ctx.save();
    ctx.translate(actor.x,actor.y);
    ctx.globalAlpha=.42+.4*progress;
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=1.6;
    if(d.form){
      ctx.rotate(angle);
      ctx.translate(actor.r+8,0);
      const scale=.32+.30*progress;
      ctx.scale(scale,scale);
      drawForm(ctx,d.form,d.tail*.53,progress*.8);
    }else{
      drawContact(ctx,d.cue,actor.r*1.15,progress*.5,angle);
    }
    ctx.restore();
    return true;
  }

  function paintRelease(ctx,f,k){
    const d=trajectories[f.style.key];
    if(!d)return false;
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.angle);ctx.translate(f.r+3+k*10,0);
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=2;
    drawForm(ctx,d.form,d.tail*.75,k*.25);
    ctx.restore();
    return true;
  }

  function paintProjectile(ctx,p,time){
    const d=trajectories[p.style?.key];
    if(!d)return false;
    const dx=p.tx-p.x,dy=p.ty-p.y,angle=Math.atan2(dy,dx);
    const length=Math.hypot(p.tx-(p.originX??p.x),p.ty-(p.originY??p.y))||1;
    const progress=1-cap(Math.hypot(dx,dy)/length);
    const span=Math.sin(progress*Math.PI);
    const drift=span*d.drift;
    ctx.save();
    ctx.translate(p.x-Math.sin(angle)*drift,p.y+Math.cos(angle)*drift-span*d.lift);
    ctx.rotate(angle);
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';
    drawForm(ctx,d.form,d.tail,time);
    ctx.restore();
    return true;
  }

  function drawContact(ctx,kind,r,p,angle){
    switch(kind){
      case 'needlebolt':
        if(p<.46){
          ctx.lineWidth=4.1;
          bolt(ctx,r*.32,-r*1.62,0,0,6);
          ell(ctx,0,0,r*.19,r*.14,0,true);
        }
        for(const side of [-1,1]){
          const x=side*r*(.27+p*.38);
          bolt(ctx,0,0,x,-r*.40,-4);
          bolt(ctx,x*.76,-r*.26,x+r*.12,-r*(.5+p*.38),3);
        }
        break;
      case 'fracture':
        ctx.lineWidth=2.6;
        for(let i=0;i<7;i++){
          const a=i*TAU/7,reach=r*(.4+p*.58);
          ctx.save();ctx.rotate(a);ctx.scale(1,.74);
          poly(ctx,reach,0,r*(.20-p*.07),3,.58,i%2*.46);
          bolt(ctx,reach*.27,0,reach,0,3+p*3);
          ctx.restore();
        }
        break;
      case 'roots':
        ctx.lineWidth=2.9;
        for(let i=0;i<6;i++){
          const a=i*TAU/6, x=Math.cos(a)*r,y=Math.sin(a)*r*.62;
          bolt(ctx,0,0,x,y,4);bolt(ctx,x*.53,y*.53,x*.9-7,y*.85+8,2);
        }
        if(p<.85)bolt(ctx,-r*.15,-r*1.5,0,0,8);
        break;
      case 'pool':
      case 'miasma':
        for(let i=0;i<7;i++){
          const a=i*TAU/7;
          ell(ctx,Math.cos(a)*r*.72,Math.sin(a)*r*.44-p*r*.24,r*(i%2?.09:.13),r*.075);
        }
        if(kind==='miasma'){
          curve(ctx,-r*.7,0,-r*.1,-r*.8,r*.58,-r*.36);
          curve(ctx,-r*.42,r*.4,r*.3,-r*.67,r*.74,r*.07);
        }else ell(ctx,0,0,r*.79,r*.51,0,false,.1,TAU-.49);
        break;
      case 'stream':
        ctx.rotate(angle);
        for(const off of [-.46,0,.46]){
          curve(ctx,-r*.77,off*r,-r*.3,(off-.18)*r,r*.78,(off+.05)*r);
          line(ctx,[[r*.53,(off-.08)*r],[r*.78,(off+.05)*r],[r*.53,(off+.17)*r]]);
        }
        break;
      case 'burrow':
        for(const x of [-.54,0,.54]){
          curve(ctx,(x-.24)*r,0,x*r,-r*.47,(x+.24)*r,0);
          line(ctx,[[(x-.16)*r,r*.18],[x*r,r*.31],[(x+.14)*r,r*.18]]);
        }
        break;
      case 'firefield':
      case 'pillar':
        for(const x of (kind==='pillar'?[-.32,0,.32]:[-.64,-.31,.06,.38,.65])){
          const h=r*(kind==='pillar'?1.56-.8*Math.abs(x):.61+.52*(1-Math.abs(x))*(1-p));
          curve(ctx,(x-.17)*r,r*.36,(x+.03)*r,-h*.26,x*r,-h);
          curve(ctx,x*r,-h,(x+.25)*r,-h*.39,(x+.17)*r,r*.32);
        }
        ell(ctx,0,r*.17,r*.9,r*.38,0,false,0,Math.PI);
        break;
      case 'bones':
      case 'ribdoor':
        for(const x of [-.6,-.3,0,.3,.6]){
          const y=r*(kind==='ribdoor'?-.96+Math.abs(x)*.72:-.53);
          curve(ctx,(x-.15)*r,r*.25,x*r,y,x*r+3,-r*.1);
          ell(ctx,x*r+3,-r*.1,2.2,2.2,0,true);
        }
        if(kind==='ribdoor')curve(ctx,-r*.65,r*.2,0,-r*1.48,r*.65,r*.2);
        break;
      case 'mend':
        if(p<.78){
          const tip=-r*1.65*(1-p/.78),x=tip*.31;
          ctx.lineWidth=3.4;
          line(ctx,[[x-r*.39,tip-r*.81],[x,tip], [x-r*.31,tip-r*.17]]);
          line(ctx,[[x,tip],[x+r*.15,tip-r*.32]]);
          ctx.lineWidth=1.5;
          curve(ctx,x-r*.6,tip-r*.98,x-r*.39,tip-r*.53,x-r*.18,tip-r*.27);
        }
        if(p>.21){
          ell(ctx,0,r*.22,r*.49,r*.25,0,false,0,Math.PI);
          line(ctx,[[-r*.26,r*.19],[r*.26,r*.19]]);line(ctx,[[0,-r*.07],[0,r*.43]]);
        }
        break;
      case 'aegis':
      case 'veil':
        for(const scale of [.64,.94]){
          const w=r*scale;
          line(ctx,[[-w*.74,-w*.62],[0,-w*.85],[w*.74,-w*.62],[w*.55,0],
            [0,w*.56],[-w*.55,0]],true);
        }
        if(kind==='veil')curve(ctx,-r*.72,r*.1,0,-r*.8,r*.72,r*.1);
        else {
          const alpha=ctx.globalAlpha;
          ctx.globalAlpha=alpha*.22;
          ctx.beginPath();
          ctx.moveTo(0,-r*.78);ctx.lineTo(r*.66,-r*.58);ctx.lineTo(r*.5,0);
          ctx.lineTo(0,r*.47);ctx.closePath();ctx.fill();
          ctx.globalAlpha=alpha;
          line(ctx,[[0,-r*.65],[0,r*.41]]);
        }
        break;
      case 'clasp':
        for(const side of [-1,1]){
          const x=side*r*(.7-.44*p);
          line(ctx,[[x,-r*.49],[x-side*r*.39,-r*.49],[x-side*r*.39,r*.49],[x,r*.49]]);
        }
        poly(ctx,0,0,r*.38,4,.85);
        ell(ctx,0,0,r*.8,r*.55,.12,false,p*TAU,(p+.68)*TAU);
        if(p>.25){
          const dx=r*(.55+p*.62),dy=r*(p*.79);
          curve(ctx,0,0,dx*.51,-r*.15,dx,dy);
          poly(ctx,dx,dy,r*.20,4,.86);
        }
        break;
      case 'sprouts':
        for(const x of [-.45,0,.45]){
          line(ctx,[[x*r,r*.43],[x*r,-r*.51]]);
          ell(ctx,(x-.15)*r,-r*.21,r*.22,r*.11,.48);
          ell(ctx,(x+.10)*r,-r*.34,r*.22,r*.11,-.64);
        }
        break;
      case 'spearline':
        for(const x of [-.47,0,.47])line(ctx,[[x*r,r*.37],[x*r,-r*.71],[(x-.12)*r,-r*.47],
          [x*r,-r*.55],[(x+.12)*r,-r*.47],[x*r,-r*.71]]);
        break;
      case 'tracks':
        for(const side of [-1,1]){
          ell(ctx,side*r*.42,side*r*.18,r*.23,r*.19,-.31,true);
          for(const off of [-.17,0,.17])ell(ctx,side*r*.42+off*r,side*r*.18-r*.28,r*.055,r*.095,.1,true);
        }
        break;
      case 'standards':
        for(const x of [-.54,0,.54])line(ctx,[[x*r,r*.47],[x*r,-r*.6],[(x+.36)*r,-r*.55],
          [(x+.23)*r,-r*.37],[(x+.36)*r,-r*.21],[x*r,-r*.23]]);
        break;
      case 'chalice':
        curve(ctx,-r*.62,-r*.32,0,r*.65,r*.62,-r*.32);
        line(ctx,[[0,r*.19],[0,r*.53],[-r*.31,r*.53],[r*.31,r*.53]]);
        poly(ctx,0,-r*(.42+p*.58),r*.26,4,1.35);
        break;
      case 'quill':
      case 'flock':
      case 'embers':
        for(let i=0;i<(kind==='quill'?3:5);i++){
          const x=i*.33-.65,y=-r*(.27+.42*(i%2));
          if(kind==='embers'){
            ell(ctx,x*r,y,r*.19,r*.10,.62,true);
            ctx.lineWidth=2.6;
            curve(ctx,0,r*.18,(x*.46-.1)*r,-r*.12,x*r,y);
          }
          else if(kind==='flock'){
            const step=(p+.13*i)%1;
            curve(ctx,x*r,r*(.37-step*.4),(x-.31)*r,-r*(.24+step*.35),x*r,y-r*.32);
            line(ctx,[[x*r,y-r*.32],[(x+.11)*r,y-r*.14],[(x+.22)*r,y-r*.33]]);
          }else curve(ctx,x*r,r*.25,(x-.28)*r,-r*.18,x*r,y);
        }
        break;
      case 'glint':
      case 'sparks':
        for(const [x,y] of [[-.57,-.22],[0,-.53],[.57,.03]]){
          const d=r*(kind==='sparks'?.25:.17);
          line(ctx,[[x*r-d,y*r],[x*r+d,y*r]]);line(ctx,[[x*r,y*r-d],[x*r,y*r+d]]);
          if(kind==='sparks')bolt(ctx,0,0,x*r,y*r,2.2);
        }
        break;
      case 'hex':
      case 'prism':
        poly(ctx,0,0,r*.84,6,.73,p*(kind==='hex'?-1:1));
        for(const x of [-1,0,1])poly(ctx,x*r*.57,-r*.19,r*.24,kind==='hex'?3:4,1,0.2*p);
        break;
      case 'chord':
        for(let i=0;i<3;i++){
          const x=r*(.17+.28*i),y=-r*(.25+p*.55+i*.12);
          curve(ctx,-r*.69,r*(.25-i*.31),0,r*(.62-i*.42),r*.76,r*(-.1-i*.36));
          ell(ctx,x,y,2.7,1.8,-.35,true);line(ctx,[[x+2,y],[x+2,y-8],[x+6,y-5]]);
        }
        break;
      case 'song':
        for(const side of [-1,1]){
          curve(ctx,-r*.48,side*r*.48,r*.45,-side*r*.82,r*.67,side*r*.38);
          const x=side*r*.64,y=-r*(.49+p*.63);
          ell(ctx,x,y,3.1,2,-.38,true);
          line(ctx,[[x+3,y],[x+3,y-8],[x+8,y-5]]);
        }
        break;
      case 'echo':
        ctx.rotate(angle);
        for(const side of [-1,1]){
          ctx.lineWidth=2.6;
          curve(ctx,-r*.48,side*r*.14,r*.12,side*r*(.74+p*.19),r*.82,side*r*.20);
          line(ctx,[[r*.52,side*r*.33],[r*.82,side*r*.20],[r*.54,side*r*.12]]);
        }
        poly(ctx,r*.14,0,r*.35,3,.74,p*TAU);
        break;
      case 'ripple':
      case 'spout':
        for(const x of [-.53,0,.53]){
          const height=kind==='spout'?.9:.27;
          curve(ctx,(x-.27)*r,r*.14,x*r,-r*height,(x+.24)*r,r*.08);
          if(kind==='spout')ell(ctx,x*r,-r*(.32+.24*p),1.8,3,.25,true);
        }
        if(kind==='ripple'){
          ctx.lineWidth=3.1;
          curve(ctx,-r*.95,0,-r*.12,-r*(.75-p*.37),r*.89,0);
          ell(ctx,0,r*.2,r*(.67+p*.25),r*.24,0,false,.16,Math.PI-.17);
        }
        break;
      case 'rose':
      case 'blossom':
      case 'twinhearts':
        if(kind==='twinhearts'){
          for(const side of [-1,1]){
            const x=side*r*.4;
            curve(ctx,x,r*.28,x-r*.77,-r*.47,x,-r*.25);
            curve(ctx,x,r*.28,x+r*.77,-r*.47,x,-r*.25);
          }
        }else{
          const n=kind==='rose'?5:7;
          for(let i=0;i<n;i++){
            const a=TAU*i/n+(kind==='rose'?p*.67:-p*.74);
            ell(ctx,Math.cos(a)*r*.45,Math.sin(a)*r*.36,r*.34,r*.12,a);
          }
        }
        break;
      case 'parting':
        for(let i=0;i<6;i++){
          const a=i*TAU/6, length=r*(.38+p*.49);
          const x=Math.cos(a)*length,y=Math.sin(a)*length*.61;
          curve(ctx,0,0,x*.59,y*.76-11,x,y);
          ell(ctx,x,y,4.8,3.1,a,true);
        }
        break;
      case 'scorched':
        ctx.rotate(angle);
        for(const y of [-.46,0,.46])bolt(ctx,-r*.65,y*r,r*.72,(y+.1)*r,3);
        break;
      case 'bind':
        for(const side of [-1,1])for(let i=0;i<4;i++)ell(ctx,side*r*(.69-i*.17),-i*i*.55,4.3,2.5,side*-.45);
        poly(ctx,0,-3,r*.25,4);
        break;
      case 'vice': {
        ctx.rotate(angle);
        const spread=r*(.71-.49*p);
        ctx.lineWidth=3;
        for(const side of [-1,1]){
          const y=side*spread;
          line(ctx,[[-r*.64,y],[-r*.18,y],[r*.16,y+side*r*.12],[r*.49,y+side*r*.12],[r*.61,y-side*r*.24]]);
          line(ctx,[[-r*.25,y-side*r*.15],[r*.28,y-side*r*.15],[r*.44,y-side*r*.27]]);
        }
        ctx.lineWidth=1.3;poly(ctx,0,0,r*.18,4,.62);
        break;
      }
      case 'gate':
        for(const side of [-1,1])curve(ctx,side*r*.63,r*.26,side*r*.72,-r*.72,0,-r*.68);
        poly(ctx,0,-r*.11,r*.38,3);
        break;
      case 'eye':
        curve(ctx,-r*.78,0,0,-r*.86,r*.78,0);curve(ctx,-r*.78,0,0,r*.66,r*.78,0);
        poly(ctx,0,0,r*.24,4,1.6);
        break;
      case 'shriek':
        for(let i=0;i<6;i++){
          ctx.rotate(TAU/6);
          const x=r*(.39+p*.44),w=r*(.12+p*.25);
          ctx.lineWidth=2.2;
          curve(ctx,x,-w,x+r*.25,0,x,w);
          if(p>.3)curve(ctx,x-r*.24,-w*.74,x+r*.03,0,x-r*.24,w*.74);
        }
        break;
    }
  }

  function render(ctx,f,k,kind,d){
    const small=['quill','flock','chord','glint','sparks','echo','hex','eye','ripple','song','clasp'].includes(kind);
    const minimum=kind==='embers'?24:small?18:8;
    const radius=Math.max(minimum,Math.min(f.r,100));
    const sweep=.53+.47*k;
    ctx.save();
    ctx.translate(f.x,f.y);
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=2;
    ctx.lineCap='round';ctx.lineJoin='round';
    const base=ctx.globalAlpha;
    ctx.globalAlpha=base*.13;
    ell(ctx,0,0,radius*sweep,radius*sweep*.54,0,true);
    ctx.globalAlpha=base;
    ctx.shadowColor='#090e19';
    ctx.shadowBlur=3;
    drawContact(ctx,kind,radius*sweep,k,f.angle||0);
    ctx.restore();
  }

  function paintContact(ctx,f,k){
    const key=f.style.key;
    const d=spells[key]||ground[key]||trajectories[key];
    if(!d)return false;
    if(key==='healarrow'&&f.r>25){
      ctx.save();ctx.strokeStyle=d.ink;ctx.lineWidth=2;
      for(const sign of [-1,1]){
        const x=f.x+sign*f.r*.77;
        line(ctx,[[x-sign*12,f.y-9],[x,f.y-9],[x,f.y+9],[x-sign*12,f.y+9]]);
      }
      ctx.restore();return true;
    }
    const kind=f.support&&key==='priestess'?'aegis':f.support&&key==='lovegoddess'?'parting':d.hit;
    render(ctx,f,k,kind,d);
    return true;
  }

  function paintSwing(ctx,f,k){
    const key=f.style.key;
    const d=trajectories[key]||ground[key];
    if(!['redmech','harpy','harpies','fairies','nightwitch','deathmage','miasma','lovegoddess','mandrake'].includes(key))return false;
    ctx.save();
    ctx.translate(f.x,f.y-6);
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=2.4;
    const r=Math.max(18,f.r),reach=r*(.52+k*.48);
    if(key==='redmech'){
      ctx.translate(Math.cos(f.angle)*r*.45,Math.sin(f.angle)*r*.45);
      drawContact(ctx,'vice',r*.65,k,f.angle);
    }else{
      ctx.rotate(f.angle);
      if(key==='harpy'){
        ctx.lineWidth=3.3;
        curve(ctx,-r*.16,-r*.33,reach*.62,-r*.66,reach,r*.22);
        for(let i=1;i<4;i++)line(ctx,[[i*reach*.22,-r*.31],[i*reach*.22-4,-r*.52]]);
      }else if(key==='harpies'){
        for(const side of [-1,0,1]){
          const rise=side*r*(.22+k*.28);
          curve(ctx,2,side*4,reach*.56,rise*.58+Math.sin(k*8)*3,reach,rise);
          ell(ctx,reach,rise,3,1.4,side*.35,true);
        }
      }else if(key==='fairies'){
        ell(ctx,reach*.62,0,reach*.51,r*.48,k, false,k*TAU,(k+.56)*TAU);
        for(const side of [-1,1])poly(ctx,reach*.78,side*r*.37,4+k*2,4,1.15,k*2);
      }else if(key==='nightwitch'){
        ctx.lineWidth=3.4;
        curve(ctx,0,-r*.37,reach*.66,-r*1.02,reach,r*.36);
        curve(ctx,reach*.31,-r*.14,reach*.71,-r*.46,reach*.86,r*.27);
      }else if(key==='deathmage'){
        const curl=r*(.15+k*.34);
        curve(ctx,0,2,reach*.36,-curl,reach,0);curve(ctx,0,2,reach*.34,curl,reach,0);
        poly(ctx,reach,0,4+k*2,4,1.28,k*2);
      }else if(key==='miasma'){
        for(let i=0;i<4;i++)ell(ctx,reach*(.40+i*.14),Math.sin(i+k*6)*r*.24,4+i*.6,2.8,-i*.4);
      }else if(key==='lovegoddess'){
        for(const side of [-1,1])curve(ctx,0,0,reach*.51,side*r*.57,reach,0);
        poly(ctx,reach,0,5.2,4,1.48,k);
      }else drawContact(ctx,'shriek',r*.88,k,0);
    }
    ctx.restore();
    return true;
  }

  function posePoint(key,u,v,phase,mode){
    const d=trajectories[key]||ground[key];
    if(!d)return null;
    const split=u-.5;
    const shoulder=Math.abs(split)*2*Math.sin(Math.PI*cap(v*1.35));
    const above=Math.sin(Math.PI*cap((v+.08)/.88));
    if(mode==='walk'){
      const skirt=cap((v-.52)/.48);
      const step=phase*TAU;
      return [Math.sin(step+split*5)*skirt*(d.lift??7)*.0025,Math.cos(step)*above*(d.drift??4)*.0035];
    }
    if(mode!=='prepare'&&mode!=='release')return null;
    const load=mode==='prepare'?phase**1.5:-((1-phase)**2);
    if(key==='redmech')return [split*above*load*.32,-load*shoulder*.19];
    if(d.form)return [
      load*(shoulder*(.05+Math.abs(d.drift)*.007)+split*.11*above),
      -load*above*(d.lift*.005+.03)
    ];
    return [split*load*above*.12,-load*(1-v)*.10];
  }

  function paintWarning(ctx,f,k){
    const d=spells[f.style?.key];
    if(!d?.cue)return false;
    ctx.save();
    ctx.globalAlpha=.34+k*.44;
    ctx.strokeStyle=d.ink;
    ctx.lineWidth=1.2;
    ctx.setLineDash([6,8]);
    ell(ctx,f.x,f.y,f.r,f.r,0,false,k*Math.PI,k*Math.PI+TAU);
    ctx.setLineDash([]);
    ctx.translate(f.x,f.y);
    ctx.lineWidth=2;
    ctx.fillStyle=d.ink;
    if(d.cue==='roots'){
      for(let i=0;i<4;i++){
        const a=Math.PI/4+i*TAU/4;
        const r=f.r*(.86-k*.57);
        const x=Math.cos(a)*r,y=Math.sin(a)*r*.66;
        poly(ctx,x,y,4.2,4,1.12,a);
        if(k>.42)bolt(ctx,x,y,x*(.64-k*.2),y*(.64-k*.2),2.7);
      }
    }else if(d.cue==='burrow'){
      for(const x of [-.52,0,.52]){
        const r=f.r*(.14+k*.08);
        ell(ctx,x*f.r,3,r,r*.42);
        for(let i=0;i<3;i++)ell(ctx,x*f.r+(i-1)*4,4-r*(k+.1*i),1.2,1.3,0,true);
      }
    }else if(d.cue==='bones'){
      ell(ctx,0,0,f.r*.75,f.r*.46,k*.45,false,k*TAU,(k+.62)*TAU);
      poly(ctx,0,0,f.r*.47,4,.64,Math.PI*.25+k*.6);
      ell(ctx,0,0,k*f.r*.21,k*f.r*.14,0,true);
    }else if(d.cue==='pillar'){
      for(const x of [-.32,0,.32]){
        ell(ctx,x*f.r,4,f.r*.18,f.r*.07);
        for(let i=0;i<3;i++){
          const y=-f.r*((k*.9+i*.2)%1)*.58;
          ell(ctx,x*f.r+(i-1)*2,y,1.4,2.2,0,true);
        }
      }
    }else render(ctx,{...f,x:0,y:0},k,d.cue,d);
    ctx.restore();
    return true;
  }

  function paintAim(ctx,key,x,y,r,angle){
    const d=spells[key];
    if(!d)return;
    ctx.save();
    ctx.globalAlpha=.36;
    if(key==='thunder'){
      ctx.translate(x,y);
      ctx.strokeStyle=d.ink;ctx.lineWidth=2.1;
      for(let i=0;i<4;i++){
        ctx.rotate(TAU/4);
        line(ctx,[[0,-13],[0,-7],[3,-5]]);
      }
      poly(ctx,0,0,4,4,1);
    }else render(ctx,{x,y,r:Math.min(r,55)*.6,angle},.17,d.cue||d.hit,d);
    ctx.restore();
  }

  function paintZone(ctx,z,k){
    const d=spells[z.style?.key];
    const kind=d?.zone||(z.style?.key==='sorcerer'?'bluefire':null);
    if(!kind)return false;
    ctx.save();ctx.translate(z.x,z.y);
    ctx.strokeStyle=d?.ink||'#ddbaff';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1.65;
    for(let i=0;i<6;i++){
      const a=i*TAU/6+k*.5, r=z.r*(.42+i%3*.17), x=Math.cos(a)*r,y=Math.sin(a)*r;
      const rise=(k+i*.17)%1;
      if(kind==='pool'){
        ell(ctx,x,y-rise*13,2+rise*6,1.7+rise*4,0);
        if(rise>.44)ell(ctx,x-6,y-4-rise*11,2,1.7,0);
      }else {
        const h=(kind==='bluefire'?14:10)+rise*22;
        curve(ctx,x-4,y,x-9,y-h*.45,x+2,y-h);
        curve(ctx,x+2,y-h,x+8,y-h*.51,x+5,y);
        ell(ctx,x,y,5,2.2,0,true);
      }
    }
    ctx.restore();
    return true;
  }

  function paintUnitEffect(ctx,e,time){
    const has=key=>e.buffs?.some(b=>b.from===key&&b.until>time);
    const ward=has('ward'),gust=has('gust'),song=has('songmaid');
    const zap=e.stunKind==='zap'&&e.stunUntil>time;
    const mist=e.key==='miasma'&&e.poison&&e.spawnUntil<=time;
    const poisoned=e.mistUntil>time,rooted=e.rootUntil>time,vulnerable=has('nightqueen');
    const curse=e.lichMark?.until>time?e.lichMark.count:0;
    const inspired=e.auraDmg>1,shadow=e.key==='shadow'&&e.cloneOf;
    if(!ward&&!gust&&!song&&!zap&&!mist&&!poisoned&&!rooted&&!vulnerable&&!curse&&!inspired&&!shadow)return;
    const r=Math.max(11,e.r);
    ctx.save();
    ctx.translate(e.x,e.y);
    ctx.lineWidth=1.8;
    const opacity=ctx.globalAlpha;
    if(ward){
      ctx.strokeStyle='#ffe9aa';ctx.globalAlpha=opacity*.8;
      for(const side of [-1,1])line(ctx,[[side*r*.65,-r*.74],[side*r*1.24,-r*.39],
        [side*r*1.14,r*.31],[side*r*.67,r*.66]]);
    }
    if(gust){
      ctx.strokeStyle='#bff5ee';ctx.globalAlpha=opacity*.7;
      ctx.save();ctx.rotate(e.motionState?.facing||0);
      const trail=7+Math.cos(time*22)*3;
      for(const side of [-1,1])curve(ctx,-r-trail,side*r*.81,-r*.4,side*r*.63,r*.37,side*r*.62);
      ctx.restore();
    }
    if(song){
      const y=-r*(.88+Math.sin(time*7)*.22);
      ctx.strokeStyle='#d8fbff';ctx.fillStyle=ctx.strokeStyle;ctx.globalAlpha=opacity*.85;
      ell(ctx,r*.94,y,2.8,2,-.33,true);
      line(ctx,[[r*.94+2,y],[r*.94+2,y-8],[r*.94+7,y-5]]);
    }
    if(zap){
      ctx.globalAlpha=opacity*(.52+.22*Math.sin(time*22));
      ctx.strokeStyle='#fff1b5';
      for(const side of [-1,1])bolt(ctx,side*r*.61,-r*1.25,side*r*.92,-r*.15,2.8);
    }
    if(mist){
      const radius=e.poison.r;
      ctx.globalAlpha=opacity*.30;
      ctx.strokeStyle=ground.miasma.ink;
      ctx.fillStyle='#884ca9';
      for(let i=0;i<5;i++){
        const a=time*.7+i*TAU/5;
        const x=Math.cos(a)*radius*.67,y=Math.sin(a)*radius*.67;
        ell(ctx,x,y,17+3*Math.sin(time*6+i),7,a+.8,true);
        ell(ctx,x,y,12,4,a+.8,false,.2,Math.PI*1.6);
      }
    }
    if(poisoned){
      ctx.globalAlpha=opacity*.65;
      ctx.strokeStyle='#e6b3ff';
      for(const side of [-1,1]){
        const shift=r*(.72+Math.sin(time*9+side)*.14);
        ell(ctx,side*shift,-7,4,2.8,.2+side*.5);
        ell(ctx,side*(shift+3),-16,3,2,.2);
      }
    }
    if(rooted){
      ctx.globalAlpha=opacity*.78;
      ctx.strokeStyle=ground.redmech.ink;
      for(const side of [-1,1])line(ctx,[[side*r,r*.36],[side*r*1.23,r*.17],
        [side*r*1.14,-r*.18],[side*r*.74,-r*.23]]);
    }
    if(vulnerable||curse){
      ctx.globalAlpha=opacity*.83;
      ctx.strokeStyle=vulnerable?'#e5bbff':'#d7b3ff';
      if(vulnerable)drawContact(ctx,'eye',r*.69,0,0);
      if(curse)for(let i=0;i<curse;i++)poly(ctx,(i-(curse-1)/2)*7,-r*1.22,2.4,4,1.3);
    }
    if(inspired){
      ctx.strokeStyle=ground.wartower.ink;
      ctx.globalAlpha=opacity*.76;
      for(const side of [-1,1])line(ctx,[[side*(r+.5),-5],[side*(r+4),-11],[side*(r+7),-5]]);
    }
    if(shadow){
      ctx.strokeStyle=trajectories.shadow.ink;ctx.globalAlpha=opacity*.8;
      const phase=time*4+e.id*.86;
      ell(ctx,0,1,r*1.12,r*.48,0,false,phase,phase+Math.PI*1.43);
    }
    ctx.restore();
  }

  function paintArrival(ctx,f,k){
    const d=ground[f.style.key]||spells[f.style.key]||trajectories[f.style.key];
    if(!d)return false;
    const p=Math.min(1,k*1.7);
    const x=f.x+(f.tx-f.x)*p,y=f.y+(f.ty-f.y)*p;
    ctx.save();
    ctx.strokeStyle=d.ink;ctx.fillStyle=d.ink;ctx.lineWidth=2;
    curve(ctx,f.x,f.y-4,(f.x+x)/2,Math.min(f.y,y)-14,x,y-3);
    if(f.style.key==='necro'){
      ctx.lineWidth=2.8;
      for(let i=0;i<3;i++){
        const a=p*(i+1)/3;
        const cx=f.x+(f.tx-f.x)*a,cy=f.y+(f.ty-f.y)*a-Math.sin(a*Math.PI)*9;
        line(ctx,[[cx-4,cy-3],[cx+4,cy+3]]);
        ell(ctx,cx-4,cy-3,2,2,0,true);ell(ctx,cx+4,cy+3,2,2,0,true);
      }
    }
    if(k>.34)render(ctx,{x:f.tx,y:f.ty,r:17},k,d.hit,d);
    else poly(ctx,x,y-3,4,4,.89,p*1.1);
    ctx.restore();
    return true;
  }

  function paintManaGain(ctx,f,k){
    const x=f.x+(f.x<200?-1:1)*k*13,y=f.y-28-k*22;
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle='#fff0cb';ctx.strokeStyle='#1a1529';ctx.lineWidth=3.5;
    ctx.textBaseline='middle';ctx.textAlign='center';
    ctx.font='700 13px system-ui,sans-serif';
    ctx.strokeText('マナ +1',0,0);
    ctx.fillText('マナ +1',0,0);
    ctx.restore();
    return {x,y,w:60,h:19};
  }

  window.CombatMagic={paintAnticipation,paintRelease,paintProjectile,paintSwing,paintContact,
    paintWarning,paintZone,paintAim,posePoint,paintUnitEffect,paintArrival,paintManaGain};
})();
