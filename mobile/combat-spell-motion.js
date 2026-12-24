(() => {
  'use strict';

  const frames = new Image();
  frames.decoding='async';
  frames.src='spell-motion.webp?v=1';
  const rows = {burst:0, flame:1, smoke:2, toxic:3, spectral:4, vortex:5, surge:6};
  const grid=112, count=16, tau=Math.PI*2;
  const clamp=(n,low=0,high=1)=>Math.max(low,Math.min(high,n));
  const ease=n=>1-(1-clamp(n))**2;
  const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
  const bell=n=>Math.sin(Math.PI*clamp(n));
  const noise=n=>{const h=Math.sin(n*91.735+73.1)*43758.5453;return h-Math.floor(h);};
  const warm=['#fff2c0','#ff9348','#de3e17','#58211a'];
  const cyan=['#e5faff','#8fd6ff','#4783e9','#242947'];
  const violet=['#f0e2ff','#cbabff','#7253cf','#2e235d'];
  const gold=['#fff6ba','#ffd471','#d88e34','#5b3828'];
  const green=['#e1ffaf','#86eda5','#39ae87','#205340'];
  const red=['#ffe2d4','#ff7974','#da3454','#542031'];

  function film(ctx,material,time,x,y,width,height,alpha=1,angle=0,loop=false){
    if(!frames.complete||!frames.naturalWidth||alpha<=0)return;
    const phase=loop?((time%1)+1)%1:clamp(time);
    const frame=loop?Math.floor(phase*count):Math.min(count-1,Math.round(phase*(count-1)));
    ctx.save();
    ctx.translate(x,y);if(angle)ctx.rotate(angle);
    ctx.globalAlpha*=clamp(alpha);
    ctx.drawImage(frames,frame*grid,rows[material]*grid,grid,grid,-width/2,-height/2,width,height);
    ctx.restore();
  }

  const lightSprites=new Map();
  function light(ctx,x,y,r,color,alpha=1){
    if(r<=0||alpha<=0)return;
    let sprite=lightSprites.get(color);
    if(!sprite){
      sprite=document.createElement('canvas');
      sprite.width=sprite.height=48;
      const g=sprite.getContext('2d'),lamp=g.createRadialGradient(24,24,0,24,24,24);
      lamp.addColorStop(0,'#fff8ed'); lamp.addColorStop(.18,color);
      lamp.addColorStop(.52,color+'59');lamp.addColorStop(1,color+'00');
      g.fillStyle=lamp;g.fillRect(0,0,48,48);lightSprites.set(color,sprite);
    }
    ctx.save();ctx.globalAlpha*=clamp(alpha);
    ctx.drawImage(sprite,x-r,y-r,r*2,r*2);ctx.restore();
  }

  function polygon(ctx,points,fill){
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }

  function edge(ctx,points,color,width){
    if(points.length<2||width<=0)return;
    ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }

  function sparks(ctx,x,y,size,k,colors,amount=14,seed=0,lift=.77){
    ctx.save();
    for(let i=0;i<amount;i++){
      const v=i+seed*17, p=(k-noise(v+3)*.15)/(1-noise(v+3)*.15);
      if(p<=0||p>=1)continue;
      const a=noise(v+7)*tau, speed=.28+.72*noise(v+19);
      const dx=Math.cos(a)*size*speed*p, dy=Math.sin(a)*size*speed*p*.72-size*lift*bell(p);
      const d=(1-p*.68)*(.9+size*.047*noise(v+11)),rot=a+p*3.4;
      const cx=x+dx,cy=y+dy;
      ctx.globalAlpha*=.96-p*.86;
      if(i%4===0){
        polygon(ctx,[[cx-d,cy+d*.4],[cx+d*.28,cy-d],[cx+d,cy+d*.52]],colors[3]);
        edge(ctx,[[cx-d,cy+d*.4],[cx+d*.28,cy-d]],colors[2],.66);
      }else{
        edge(ctx,[[cx-Math.cos(rot)*d,cy-Math.sin(rot)*d],[cx,cy]],colors[i%3],Math.max(.7,d*.65));
      }
      ctx.globalAlpha/=.96-p*.86;
    }
    ctx.restore();
  }

  function fork(ctx,x,y,height,width,k,colors,seed=0){
    const reach=smooth(k*7.5), keep=1-smooth((k-.18)/.58);
    if(keep<=0)return;
    const path=[],steps=8,shiver=Math.floor(k*20);
    for(let i=0;i<=steps;i++){
      const p=i/steps, offset=i===0||i===steps?0:(noise(i+seed*17+shiver*3)-.5)*width*Math.sin(p*Math.PI);
      path.push([x+offset,y-height*(1-p)]);
    }
    const visible=path.slice(0,Math.max(2,Math.ceil(reach*steps)+1));
    ctx.save();ctx.globalAlpha*=keep;
    const core=Math.max(1,width*.093);
    edge(ctx,visible,colors[2]+'46',core*4.3);
    edge(ctx,visible,colors[1],core*1.48);
    edge(ctx,visible,colors[0],core*.67);
    for(let j=1;j<visible.length-1;j+=2){
      const [bx,by]=visible[j],d=(j%4===1?1:-1)*width*(.26+noise(j+seed)*.65);
      const open=clamp((reach-j/steps)*3.8);
      edge(ctx,[[bx,by],[bx+d*.38*open,by+8*open],[bx+d*.76*open,by+3*open],[bx+d*open,by+17*open]],colors[1],.75+core*.19);
    }
    ctx.restore();
  }

  function fractures(ctx,x,y,r,k,color,branches,seed){
    const growth=ease(k*2.4);
    ctx.save();
    for(let i=0;i<branches;i++){
      const base=i*tau/branches+noise(i+seed)*.52;
      const nodes=[[x,y]];
      for(let j=1;j<=4;j++){
        if(j/4>growth+.24)break;
        const distance=r*Math.min(growth,j/4)*(.55+noise(i+seed+4)*.45);
        const angle=base+(noise(i*5+j+seed)-.5)*.50;
        nodes.push([x+Math.cos(angle)*distance,y+Math.sin(angle)*distance*.79]);
      }
      edge(ctx,nodes,'#241522cd',2.4);edge(ctx,nodes,color+'84',1.76);edge(ctx,nodes,color,.79);
      if(nodes.length>2){
        const tip=nodes[2],off=(i%2?1:-1)*.36;
        edge(ctx,[tip,[tip[0]+Math.cos(base+off)*r*.26,tip[1]+Math.sin(base+off)*r*.20]],color+'b0',1.2);
      }
    }
    ctx.restore();
  }

  function wind(ctx,x,y,r,p,angle,lanes=4,reverse=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    for(let i=0;i<lanes;i++){
      const phase=loopPhase(p+i*.211),a=bell(phase);
      if(a<.12)continue;
      const span=r*(.69+noise(i+9)*.51),y0=(i-(lanes-1)/2)*r*.27;
      const head=(phase-.37)*r*1.47*(reverse?-1:1),top=[],bottom=[];
      for(let j=0;j<=8;j++){
        const u=j/8,px=head-(1-u)*span;
        const py=y0+Math.sin(u*4.1+i*1.4-p*8)*(.10+.13*(1-u))*r;
        const thickness=(1-u)*a*r*.089;
        top.push([px,py-thickness]);bottom.unshift([px,py+thickness]);
      }
      polygon(ctx,top.concat(bottom),'#9fcfe370');
      edge(ctx,top.slice(3),'#d9f8efb5',1.15);
      if(i%2===0)light(ctx,head,y0,r*.09,'#f0d79a',a*.65);
    }
    ctx.restore();
  }

  const loopPhase=n=>n-Math.floor(n);

  function rock(ctx,x,y,r,turn,material){
    const points=Array.from({length:11},(_,i)=>{
      const angle=i*tau/11+turn,d=r*(.85+noise(i+11)*.15);
      return [x+Math.cos(angle)*d,y+Math.sin(angle)*d];
    });
    light(ctx,x,y,r*2.30,'#ff7833',.76);
    ctx.save();
    polygon(ctx,points,'#561d19');
    ctx.clip();
    material(ctx,'emberRock',x+r*.18,y-r*.11,r*3.05,r*3.05,.97,turn,.52);
    const glint=ctx.createRadialGradient(x-r*.49,y-r*.30,1,x,y,r*1.13);
    glint.addColorStop(0,'#fff3b377');
    glint.addColorStop(.48,'#ff9c4922');
    glint.addColorStop(1,'#31101a77');
    ctx.fillStyle=glint;ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();
  }

  function rift(ctx,x,y,size,k,tilt,gain=1,tone=red){
    const opening=Math.min(1,k*3.8)*(1-smooth((k-.62)/.38));
    const left=[],right=[],shift=k*10;
    if(opening<=0)return;
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.globalAlpha*=gain;
    for(let i=0;i<=7;i++){
      const p=i/7,core=Math.sin(p*Math.PI);
      const wiggle=(noise(i+31)-.5)*size*.29*core, spread=core*size*opening*(.09+.1*noise(i+41));
      const jitter=Math.sin(shift+i*.95)*.95*core;
      left.push([-spread+wiggle+jitter,(p-.5)*size]);
      right.push([spread+wiggle+jitter,(p-.5)*size]);
    }
    light(ctx,0,0,size*.79,tone[2],opening*.64);
    polygon(ctx,left.concat([...right].reverse()),tone[3]+'ec');
    for(const lip of [left,right]){
      edge(ctx,lip,tone[2]+'94',4.8);
      edge(ctx,lip,tone[1],1.7);
      edge(ctx,lip,tone[0],.78);
    }
    sparks(ctx,0,0,size*.62,k,tone,6,5);
    ctx.restore();
  }

  function ice(ctx,x,y,r,k,num=7){
    const growth=ease(k*2.35);
    for(let i=0;i<num;i++){
      const a=i*tau/num+.28,span=r*(.12+noise(i+2)*.53);
      const bx=x+Math.cos(a)*span,by=y+Math.sin(a)*span*.67;
      const h=r*(.25+noise(i+5)*.58)*growth,w=(3+r*.11)*growth;
      const tip=[bx+Math.cos(a)*h*.39,by-h],base=[bx,by];
      const facet=[bx+w*.24,by-h*.28];
      polygon(ctx,[[bx-w,by-3],tip,facet,base],'#92d3ecdc');
      polygon(ctx,[tip,[bx+w,by-3],base,facet],'#307dafbb');
      edge(ctx,[tip,facet],'#e0f7ffdb',1.05);
    }
  }

  function shell(ctx,x,y,r,k,colors,paired=false){
    const rise=ease(.18+k*2.5),rx=r*(.49+.37*rise),ry=rx*(paired?.68:.88),segments=paired?10:14;
    const open=Math.ceil(segments*ease(k*2.5+.10));
    for(let i=0;i<open;i++){
      const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments,peak=(a+b)*.5;
      const top=(angle,depth)=>[x+Math.cos(angle)*rx*depth,y-Math.sin(angle)*ry*depth];
      const pane=[top(a,1),top(peak,1.04),top(b,1),top(b,.55),top(peak,.49),top(a,.55)];
      polygon(ctx,pane,colors[2]+'40');
      edge(ctx,pane.slice(0,3),colors[1]+'db',1.58);
      edge(ctx,[pane[1],pane[4]],colors[0]+'a8',.76);
      if(i%3===0) light(ctx,pane[1][0],pane[1][1],r*.106,colors[1],.55);
    }
  }

  function petals(ctx,x,y,r,k){
    const unfurl=ease(k*3.4);
    light(ctx,x,y,r*(.41+unfurl*.67),'#a9f68b',.80*(1-k*.7));
    for(let i=0;i<7;i++){
      const a=i*tau/7+k*.28,d=r*(.22+unfurl*.59),span=r*(.08+bell(k)*.12);
      const dx=Math.cos(a),dy=Math.sin(a)*.68;
      const cx=x+d*dx,cy=y+d*dy-r*unfurl*.36;
      const tip=[cx+span*dx,cy+span*dy],left=[cx-span*dy,cy+span*dx],right=[cx+span*dy,cy-span*dx];
      polygon(ctx,[[cx-dx*span*1.44,cy-dy*span*1.44],left,tip,right],green[i%2]+'b9');
      edge(ctx,[left,tip],green[0]+'91',.65);
    }
  }

  function banner(ctx,x,y,r,k,side){
    const rise=ease(k*3), h=r*(.48+.26*rise), points=[],edgePoints=[];
    const bx=x+side*r*.37,by=y+r*.17,base=by-h;
    edge(ctx,[[bx,by-1],[bx,base-3]],'#583926',3.8);
    edge(ctx,[[bx,by-1],[bx,base-3]],'#d6a655',1.6);
    for(let i=0;i<=9;i++){
      const d=i/9,w=side*d*r*.53*rise;
      const ripple=Math.sin(d*10-k*17)*r*.10*d;
      points.push([bx+w,base+r*.10+ripple]);
      edgePoints.unshift([bx+w,base+r*(.33-.095*d)+ripple*.7]);
    }
    polygon(ctx,points.concat(edgePoints),'#aa703bdd');
    edge(ctx,points,'#ffdb80',1.7);
    edge(ctx,edgePoints,'#e8ac57',1.08);
    for(let i=2;i<9;i+=2)light(ctx,points[i][0],points[i][1]+r*.10,r*.065,'#e9b457',.60);
  }

  function cue(ctx,key,f,k,material){
    const {x,y,r}=f;
    ctx.save();ctx.globalAlpha=.65+.30*k;
    ctx.strokeStyle='#f3dfbd91';ctx.lineWidth=1.15;ctx.setLineDash([3,6]);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();ctx.setLineDash([]);
    if(key==='fireball'){
      const fall=(1-k**1.7)*Math.min(133,y+17),rx=x+fall*.43,ry=y-fall-8;
      for(let i=0;i<6;i++)film(ctx,'flame',k*2+i*.17,rx+i*5,ry-i*5,14+i*4,33+i*4,.89-i*.115,.76,true);
      rock(ctx,rx,ry,10+k*7,k*2.7,material);
      sparks(ctx,rx+17,ry-12,34,loopPhase(k*.74+.20),warm,12,4,.42);
    }else if(key==='impcall'){
      for(let i=0;i<3;i++){
        const side=i-1;
        rift(ctx,x+side*20,y-7-(i%2)*12,19+k*12,.13+k*.52-i*.038,side*.57+.84,.55+.43*k);
      }
    }else if(key==='bonerite'){
      material(ctx,'ritualMark',x,y+4,r*2.23,r*1.36,.62,0,.57);
      fractures(ctx,x,y,r,k,'#89ffca',5,8);
      film(ctx,'spectral',k*2,x,y-9,r*1.82,r*1.8,.57+k*.32,0,true);
    }else if(key==='flamepillar'){
      fractures(ctx,x,y,r*.82,k,'#ff8735',7,2);
      film(ctx,'flame',k*2.2,x,y-7,r*.6,17+k*26,k*.78,0,true);
    }else if(key==='judgement'||key==='bigthunder'||key==='thunder'){
      const divine=key==='judgement',v=divine?gold:violet,alt=divine?102:27;
      film(ctx,'smoke',k*1.4,x,y-alt*k-19,r*(1.2+k*.67),r*.56,.77,0,true);
      light(ctx,x,y-alt*k-13,r*(.29+k*.30),v[1],.31+k*.64);
      sparks(ctx,x,y-alt*k-11,r*.51,loopPhase(k*2.1),v,9,3,.35);
    }else{
      ctx.restore();return false;
    }
    ctx.restore();return true;
  }

  function bloom(ctx,x,y,r,k,material='burst',amount=18){
    film(ctx,material,k,x,y-3,r*2.15,r*1.50,.97);
    film(ctx,'smoke',k*1.25,x,y-r*.10,r*(1.56+k*.68),r*(.54+k*.69),smooth(k*3)*.63);
    sparks(ctx,x,y,r*1.23,k,warm,amount,13);
  }

  function impact(ctx,key,f,k,material){
    const {x,y,r}=f,stage=ease(k);
    switch(key){
      case 'fireball':
        if(k<.14){ctx.save();ctx.globalAlpha*=1-k/.14;rock(ctx,x,y-4,15-k*37,k*5,material);ctx.restore();}
        material(ctx,'cinders',x,y+3,r*1.31,r*.48,.64);
        bloom(ctx,x,y,r,k);
        const recoil=1-smooth(k*2);
        for(const side of [-1,1])film(ctx,'flame',k*1.7+side*.2,x+side*r*(.14+k*.38),y-r*k*.24,r*.58,r*.77,recoil*.83,side*.84,true);
        fractures(ctx,x,y,r*.66,k,'#f57a3e',5,3);break;
      case 'thunder':
      case 'bigthunder': {
        const major=key==='bigthunder',tone=major?violet:cyan;
        fork(ctx,x,y,major?143:82,major?37:24,k,tone,major?19:3);
        sparks(ctx,x,y,r*(major?1.05:1.47),k,tone,major?22:12,2,.32);
        light(ctx,x,y,r*(.43+stage*.38),tone[1],1-k);
        if(major)fractures(ctx,x,y,r*.88,k,'#b4a5ff',8,20);
        break;
      }
      case 'judgement':
        for(let j=0;j<3;j++){
          const at=[0,.18,.11][j],p=clamp((k-at)/.79);
          if(k<at)continue;
          const dx=j===0?0:j===1?-38:32,dy=j===0?0:j===1?-9:14,h=j===0?176:125,w=j===0?13:6;
          const start=1-smooth(p*9),cone=smooth(p*7)*(1-smooth((p-.36)/.49));
          const grad=ctx.createLinearGradient(x+dx-w,0,x+dx+w,0);
          grad.addColorStop(0,'#e8ab3000');grad.addColorStop(.5,'#ffe884');grad.addColorStop(1,'#e8ab3000');
          polygon(ctx,[[x+dx-w,y+dy-h],[x+dx+w,y+dy-h],[x+dx+w*cone,y+dy-h*start],[x+dx-w*cone,y+dy-h*start]],grad);
          fork(ctx,x+dx,y+dy,h,w*1.3,p,gold,j+9);
          sparks(ctx,x+dx,y+dy,r*.66,p,gold,11,j,.48);
        }
        film(ctx,'smoke',k,x,y-158,144,48,.76,0,true);light(ctx,x,y-156,r*.72,'#f8b842',.58);
        fractures(ctx,x,y,r,k,'#ffcf75',8,13);break;
      case 'poison':
        material(ctx,'poison',x,y,r*1.78,r*1.44,.73);
        film(ctx,'toxic',stage*.82,x,y-r*.18,r*1.85,r*1.08,.84,0,true);
        sparks(ctx,x,y,r*.69,k,green,12,18,.34);break;
      case 'gust':
        wind(ctx,x,y,r,k*.94+.04,f.angle||0,6);
        sparks(ctx,x,y,r*.78,k,gold,10,12,.49);break;
      case 'impcall':
        sparks(ctx,x,y,r*.88,k,red,12,14,.30);break;
      case 'hellfire':
        fractures(ctx,x,y,r*.97,k,'#ff8345',9,5);
        bloom(ctx,x,y,r,k,'burst',10);break;
      case 'whirlwind':
        film(ctx,'vortex',k*1.8,x,y-r*.35,r*.93,r*1.15,.81,0,true);
        sparks(ctx,x,y,r*.76,k,cyan,15,2,.64);break;
      case 'bonerite':
        fractures(ctx,x,y,r,k,'#8afaac',6,7);
        film(ctx,'spectral',k*.93,x,y-12,r*2.24,r*1.80,.96,0,true);
        sparks(ctx,x,y,r*.95,k,green,15,4,.65);break;
      case 'healarrow':
        petals(ctx,x,y,Math.min(22,r*.4),k);break;
      case 'portal':
        rift(ctx,x,y-11,Math.min(75,r*1.10),k,.22,.90,violet);
        sparks(ctx,x,y,r*.82,k,violet,12,8);break;
      case 'ward':
        shell(ctx,x,y+r*.27,r,k,gold);
        sparks(ctx,x,y,r*.84,k,gold,12,10,.48);break;
      case 'flamepillar':
        for(let i=0;i<3;i++){
          const lift=i*14, p=loopPhase(k*1.81+i*.29);
          film(ctx,'flame',p,x+(i-1)*r*.17,y-r*(.89+i*.025)-lift*.15,r*(.79+i*.12),r*(1.60+i*.29),.85,Math.sin(p*tau)*.16,true);
        }
        fractures(ctx,x,y,r*.98,k,'#ffa84f',9,12);
        bloom(ctx,x,y,r*.72,k,'burst',16);break;
      case 'seal': {
        const reveal=ease(k*3.1), size=57;
        ctx.save();ctx.beginPath();ctx.arc(x,y-25,size*.53*reveal,0,tau);ctx.clip();
        material(ctx,'seal',x,y-25,size,size,.96);ctx.restore();
        light(ctx,x,y-25,23,'#ffd687',.83*bell(k));sparks(ctx,x,y-25,30,k,gold,12,14,.33);
        break;
      }
      case 'inspire':
        banner(ctx,x,y,r,k,-1);banner(ctx,x,y,r,k,1);
        sparks(ctx,x,y,r*.86,k,gold,18,3,.48);break;
      case 'frost':
        ice(ctx,x,y+6,r,k);film(ctx,'smoke',k,x,y,r*1.94,r*.68,.69,0,true);
        sparks(ctx,x,y,r*.96,k,cyan,19,3,.42);break;
      case 'guard':
        shell(ctx,x,y+r*.24,r,k,green,true);
        light(ctx,x,y-6,r*.63,'#97e8df',.54*(1-k));
        sparks(ctx,x,y,r*.84,k,green,12,22,.40);break;
      case 'tide':
        for(let i=0;i<3;i++){
          const a=i*tau/3-.52,d=r*(.13+stage*.45);
          film(ctx,'surge',k,x+Math.cos(a)*d,y+Math.sin(a)*d,r*1.25,r*.57,.92,a);
        }
        sparks(ctx,x,y,r*.90,k,cyan,15,9,.33);break;
      default:return false;
    }
    return true;
  }

  function paintFx(ctx,key,f,k,material){
    if(f.kind==='warning')return cue(ctx,key,f,k,material);
    ctx.save();
    ctx.globalAlpha/=1-.67*k;
    const {x,y,r}=f;
    let handled=true;
    if(f.kind==='spellHeal'){
      const flight=clamp(k*4.5), fade=1-smooth((k-.16)/.39),a=1.12;
      const tip=[x-18*(1-flight),y-11-38*(1-flight)],dx=Math.cos(a),dy=Math.sin(a);
      ctx.save();ctx.globalAlpha*=fade;
      const back=[tip[0]-dx*48,tip[1]-dy*48],mid=[tip[0]-dx*12,tip[1]-dy*12];
      edge(ctx,[back,tip],'#49e84f99',5.8);edge(ctx,[back,tip],'#d9ffac',2.2);
      polygon(ctx,[tip,[mid[0]-dy*5,mid[1]+dx*5],[mid[0]+dy*5,mid[1]-dx*5]],'#f4ffc5');
      sparks(ctx,back[0],back[1],r*.60,k,green,8,2,.31);ctx.restore();
      petals(ctx,x,y-6,r,k);
    }else if(f.kind==='spellWarp'){
      const p=ease(k*2);
      if(f.fromY!==y){
        rift(ctx,x,f.fromY-12,45,.39+k*.9,.12,.82,violet);
        for(let j=0;j<7;j++){
          const q=clamp(p-j*.065),yy=f.fromY+(y-f.fromY)*q,row=x+Math.sin(q*14+j)*6;
          light(ctx,row,yy-18,5+j*.70,'#bf90ff',bell(q)*.80);
        }
      }
      rift(ctx,x,y-13,57,k,.29,.98,violet);sparks(ctx,x,y,28,k,violet,13,7,.55);
    }else if(f.kind==='tideTrail'){
      const dx=x-f.fromX,dy=y-f.fromY,p=ease(k*2.3),a=Math.atan2(dy,dx);
      film(ctx,'surge',k,f.fromX+dx*p,f.fromY+dy*p,Math.min(83,31+Math.hypot(dx,dy)*.69),35,.96,a);
      sparks(ctx,x,y,24,k,cyan,7,2,.32);
    }else if(f.kind==='arrival'){
      if(key==='impcall'){
        const side=Math.sign(f.tx-x),rx=f.tx+side*10,ry=f.ty-4+(side===0?-19:side*5);
        rift(ctx,rx,ry,31,k,side*.50+.8,.99);sparks(ctx,rx,ry,24,k,red,11,side+4,.59);
      }else if(key==='bonerite'){
        fractures(ctx,f.tx,f.ty,14,k,'#6be4b3',3,4);
        film(ctx,'spectral',k,f.tx,f.ty-4,19+k*10,23,.74);
      }else handled=false;
    }else if(f.kind==='ritualHold'){
      ctx.globalAlpha=clamp((1-k)*7);
      material(ctx,'ritualMark',x,y+5,r*2.28,r*1.35,.84,0,.61);
      film(ctx,'spectral',f.t*.74,x,y-8,r*1.74,r*1.27,.61,0,true);
    }else if(f.kind==='strike'||f.kind==='lord')handled=impact(ctx,key,f,k,material);
    else handled=false;
    ctx.restore();return handled;
  }

  function paintZone(ctx,key,z,time,material){
    const {x,y,r}=z,age=Math.max(0,time-z.from);
    const fade=clamp(Math.min(.36+age*3,(z.until-time)*7));
    if(!['poison','hellfire','whirlwind'].includes(key))return false;
    ctx.save();ctx.globalAlpha*=fade;
    ctx.strokeStyle=key==='poison'?'#bbd88170':key==='hellfire'?'#efa77a78':'#bddae989';
    ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();
    if(key==='whirlwind'){
      film(ctx,'vortex',age*1.82,x+Math.sin(age*7)*5,y-r*.39,r*.88,r*1.22,.96,0,true);
      for(let i=0;i<12;i++){
        const phase=loopPhase(age*.55+i/12),a=i*tau/12+age*4.7,reach=r*(.93-phase*.79);
        const px=x+Math.cos(a)*reach,py=y+Math.sin(a)*reach-r*.26*phase;
        edge(ctx,[[px,py],[px-Math.sin(a)*9,py+Math.cos(a)*9]],'#d4eef3bd',.98+noise(i));
        if(i%3===0)light(ctx,px,py,4.5,'#bbdced',bell(phase)*.76);
      }
    }else{
      const fire=key==='hellfire';
      material(ctx,fire?'lava':'poison',x,y,r*1.78,r*(fire?1.58:1.75),.83);
      for(let i=0;i<5;i++){
        const phase=loopPhase(age*(fire?1.20:.65)+i*.193),a=i*tau/5+.21;
        const px=x+Math.cos(a)*r*.53,py=y+Math.sin(a)*r*.55;
        film(ctx,fire?'flame':'toxic',phase,px,py-8-(fire?0:phase*12),r*(fire?.56:.60),r*(fire?.82:.63),.53+.31*bell(phase),0,true);
        if(!fire){
          const seed=(1+phase*4);
          if(phase<.83){
            ctx.strokeStyle='#dbfb8fb2';ctx.lineWidth=1.05;
            ctx.beginPath();ctx.ellipse(px,py-(phase**2)*17,seed,seed*.81,.24,0,tau);ctx.stroke();
            light(ctx,px-1,py-(phase**2)*17-1,seed*.83,'#d3f598',.72);
          }else sparks(ctx,px,py-13,13,(phase-.83)/.17,green,5,i,.24);
        }
      }
    }
    ctx.restore();return true;
  }

  function status(ctx,key,x,y,r,angle,time){
    ctx.save();ctx.globalAlpha*=.62;
    if(key==='gust')wind(ctx,x-Math.cos(angle)*r*.61,y-Math.sin(angle)*r*.43+r*.55,r*1.03,time*.81,angle,3);
    else if(key==='ward')shell(ctx,x,y+r*.60,r*1.96,.40+.08*Math.sin(time*5),gold);
    else if(key==='guard')shell(ctx,x,y+r*.62,r*1.72,.49+.07*Math.sin(time*6),green,true);
    else if(key==='frost')ice(ctx,x,y+r*.46,r*.96,.75,4);
    else if(key==='inspire'){
      for(let i=0;i<3;i++){
        const phase=loopPhase(time*1.4+i/3),d=r*(.42+phase*.84);
        light(ctx,x-Math.cos(angle)*d,y-Math.sin(angle)*d+r*.49,4+i*.4,'#ebc577',bell(phase)*.81);
      }
    }else{ctx.restore();return false;}
    ctx.restore();return true;
  }

  window.CombatSpellMotion=Object.freeze({paintFx,paintZone,status});
})();

