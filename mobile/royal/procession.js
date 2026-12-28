// The three physical stands move together. Effects are short-lived and never advance draw RNG.
function gateProcession(stage,center,flanks,reduce){
  const sky=stage.querySelector('.gateSky').getContext('2d');
  const near=stage.querySelector('.gateSparks').getContext('2d');
  const atlas=new Image();
  if(!reduce)atlas.src='battle-materials.webp?v=2';
  const stands=[...flanks,center], animations=[];
  const sat=x=>Math.min(1,Math.max(0,x)), rnd=i=>Math.abs(Math.sin(i*73.81+9)*18571.38)%1;
  const light=document.createElement('canvas');
  light.width=light.height=100;
  const pen=light.getContext('2d');
  let frame;
  function stop(){
    cancelAnimationFrame(frame);
    for(const a of animations.splice(0))a.cancel();
    for(const c of [sky,near])if(c)c.clearRect(0,0,c.canvas.width,c.canvas.height);
  }
  function arrive(dir,key,neighbor){
    const animate=dir&&!reduce&&center.animate;
    const before=new Map();
    if(animate)for(const stand of stands){
      const node=stand.firstElementChild;
      if(node)before.set(node.dataset.piece,node.getBoundingClientRect());
    }
    stop();
    center.innerHTML=figurine(CARDS[key]);
    for(const side of flanks){
      const step=Number(side.dataset.gateStep),card=CARDS[neighbor(step)];
      side.innerHTML=figurine(card)+'<b>'+card.name+'</b>';
      side.setAttribute('aria-label',(step<0?'前':'次')+'の駒、'+card.name+'を中央に表示');
    }
    if(!animate)return;
    const bounds=stage.getBoundingClientRect(), boxes=stands.map(s=>s.firstElementChild.getBoundingClientRect());
    const kind=stage.dataset.sanctum;
    for(const [i,stand] of stands.entries()){
      const node=stand.firstElementChild,b=boxes[i],old=before.get(node.dataset.piece);
      const dx=old?old.x+old.width/2-b.x-b.width/2:dir*b.width*.85;
      const dy=old?old.y+old.height/2-b.y-b.height/2:0;
      const k=old?old.width/b.width:.64;
      const shift=(x,y,s)=>'translate('+x+'px,'+y+'px) scale('+s+')';
      const main=stand===center;
      animations.push(node.animate([
        {transform:shift(dx,dy,k),opacity:old?1:0},
        {transform:shift(dx*.42,dy*.42-(main?b.height*(kind==='frost'?.045:.095):0),.58+.42*k),opacity:main?1:.87,offset:.5},
        {transform:shift(0,0,1),opacity:1}
      ],{duration:main?610:530,easing:'cubic-bezier(.24,.58,.22,1)'}));
      const label=main?stage.querySelector('#summonTitle'):stand.lastElementChild;
      animations.push(label.animate([{opacity:0},{opacity:1}],{duration:235,delay:180,fill:'backwards'}));
    }
    if(!sky||!near)return;
    const w=stage.clientWidth,h=stage.clientHeight,dpr=Math.min(devicePixelRatio,1.65);
    const b=boxes.at(-1),s=b.width,x=w/2,y=b.bottom-bounds.top-s*.045;
    const tint={royal:'#ffbf50',frost:'#64e6ff',ember:'#ff5819'}[kind];
    const glow=pen.createRadialGradient(50,50,0,50,50,50);
    glow.addColorStop(0,'#ffffef');glow.addColorStop(.21,tint+'c0');glow.addColorStop(1,tint+'00');
    pen.clearRect(0,0,100,100);pen.fillStyle=glow;pen.fillRect(0,0,100,100);
    for(const c of [sky,near]){
      c.canvas.width=Math.ceil(w*dpr);c.canvas.height=Math.ceil(h*dpr);
      c.setTransform(dpr,0,0,dpr,0,0);
    }
    function shine(c,u,v,r,alpha,ratio=1){
      c.globalAlpha=sat(alpha);c.drawImage(light,u-r,v-r*ratio,2*r,2*r*ratio);
    }
    function film(c,row,t,u,v,width,height,a,angle=0){
      if(!atlas.naturalWidth||t<0||t>=1)return;
      c.save();c.translate(u,v);c.rotate(angle);c.globalAlpha=sat(a);
      c.drawImage(atlas,Math.floor(t*18)*112,row*112,112,112,-width/2,-height/2,width,height);c.restore();
    }
    function royal(t,a){
      // Fan of sunbeams through the arch, with turning laurel leaves.
      const ray=sky.createLinearGradient(0,0,0,y);
      ray.addColorStop(0,'#fff8cb');ray.addColorStop(.74,'#ffd062a8');ray.addColorStop(1,'#ffedb600');
      sky.fillStyle=ray;
      for(let i=-6;i<=6;i++){
        const top=x+i*s*.047+dir*s*(.42-t)*.2,foot=x+i*s*(.08+t*.052);
        sky.globalAlpha=a*(.12+rnd(i)*.37);sky.beginPath();sky.moveTo(top,0);
        sky.lineTo(top+s*(.009+.068*rnd(41+i)),0);sky.lineTo(foot+s*.12,y);sky.lineTo(foot,y);sky.fill();
      }
      for(let i=0;i<22;i++){
        const p=sat((t-rnd(i)*.21)*1.28),side=i%2?1:-1;
        const u=x+s*side*(.18+(.29+rnd(i)*.32)*Math.sin(p*2.36))+.08*s*Math.sin(p*8+i);
        const v=y-s*(.1+rnd(i+12)*.93)*(1-p)+s*.09*Math.sin(i+p*6);
        const c=i%3?sky:near;
        c.save();c.translate(u,v);c.rotate(i+5.3*p);c.scale(.32+.68*Math.abs(Math.cos(p*7+i)),1);
        const r=s*(.028+.042*rnd(i+52));c.globalAlpha=a;
        c.fillStyle='#ffcf52';c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.24,-r*.81,r,0);c.quadraticCurveTo(0,r*.64,-r,0);c.fill();
        c.fillStyle='#fffcd8';c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.24,-r*.81,r,0);c.fill();c.restore();
      }
    }
    function frost(t,a){
      // Crystals grow in sequence, then split into drifting ice grains.
      for(let i=-5;i<=5;i++){
        const p=sat((t-.08-Math.abs(i)*.038)*4.6),r=s*(.6+.38*rnd(i))*p;
        const u=x+i*s*.072;
        sky.save();sky.translate(u,y-s*.09);sky.rotate(i*.142);
        const b=s*.105*p;
        sky.globalAlpha=a*.91;
        const face=sky.createLinearGradient(0,0,0,-r);
        face.addColorStop(0,'#2464ac');face.addColorStop(.7,'#50dcec');face.addColorStop(1,'#ffffff');
        sky.fillStyle=face;
        sky.beginPath();sky.moveTo(-b,0);sky.lineTo(-b,-r*.71);sky.lineTo(0,-r);sky.lineTo(b,-r*.76);sky.lineTo(b,0);sky.fill();
        sky.fillStyle='#efffffab';sky.beginPath();sky.moveTo(0,-r);sky.lineTo(b,-r*.76);sky.lineTo(-b*.22,-r*.62);sky.fill();
        sky.fillStyle='#1447a77d';sky.lineTo(-b*.6,0);sky.lineTo(b,0);sky.fill();
        // Refraction along the ridge and reflected glints on transverse fractures.
        sky.clip();
        for(let j=0;j<8;j++){
          const z=r*(.24+.66*rnd(100+i*8+j));
          const glint=r?sat(1-Math.abs(z/r-t*1.37)*4):0;
          sky.fillStyle=j%3?'#ccfdff':'#102d72';
          sky.globalAlpha=a*(.08+.21*rnd(37+j)+.24*glint);
          sky.beginPath();sky.moveTo(-b,-z);sky.lineTo(b,-z+r*.15);
          sky.lineTo(b,-z+r*(.15+.11*rnd(j+8)));sky.fill();
        }
        sky.restore();
        film(sky,10,t-.04*i,u,y-r*.58,s*.41,s*.72,a*.9,i*.1);
        if(p>0)shine(near,u+Math.sin(i*.142)*r,y-s*.09-Math.cos(i*.142)*r,s*.11,a*p*.67);
      }
      for(let i=0;i<14;i++){
        const p=sat((t-.12-rnd(i)*.25)*1.7);
        const u=x+(i%2?1:-1)*s*(.26+.52*p*rnd(i+1)),v=y-s*(.12+.78*rnd(i))*Math.sin(p*2.1);
        const c=i%4?sky:near;c.save();c.translate(u,v);c.rotate(t*3+i);
        const r=s*(.026+rnd(i)*.049);
        c.globalAlpha=a*p;c.strokeStyle='#eeffff';c.lineWidth=1.2;c.beginPath();
        for(let j=0;j<6;j++){
          c.rotate(Math.PI/3);c.moveTo(0,0);c.lineTo(r,0);c.moveTo(r*.8,-r*.22);c.lineTo(r*.53,0);c.lineTo(r*.8,r*.22);
        }
        c.stroke();c.restore();
      }
    }
    function ember(t,a){
      // A bank of fire curls up from the rim. The near arc stays below the feet.
      for(let i=0;i<24;i++){
        const z=dir*(i*.262+t*3.7),depth=Math.sin(z);
        const u=x+Math.cos(z)*s*.52,v=y+s*(depth*.078-.064);
        const front=depth>0,r=s*(front?.14:.42+.51*rnd(i))*a;
        const c=front?near:sky;
        shine(c,u,v-r*.25,s*(front?.1:.3),a*.55,front?.46:1.6);
        film(c,0,(t*1.62+rnd(i))%1,u,v-r*.43,s*(front?.22:.46),r,a,Math.cos(z)*.32);
      }
      for(let i=0;i<8;i++)film(sky,16,(t+i*.2)%1,x+(rnd(i)-.5)*s*1.45,y-s*.48,s*.46,s*.85,a);
    }
    const start=performance.now();
    function draw(now){
      const t=sat((now-start)/1350),a=sat(t*4)*sat((1-t)*2);
      for(const c of [sky,near])c.clearRect(0,0,w,h);
      if(t>=1||document.hidden||!stage.isConnected)return;
      shine(sky,x+dir*s*.4*(1-sat(t*3)),y-s*.45,s*.88,a);
      if(kind==='royal')royal(t,a);
      if(kind==='frost')frost(t,a);
      if(kind==='ember')ember(t,a);
      const flash=sat(1-Math.abs(t-.355)*3.9);
      shine(near,x,y,s*.72,flash*.75,.13);
      for(let i=0;i<55;i++){
        const p=sat((t-rnd(92+i)*.28)*1.4),z=rnd(i+38)*Math.PI*2;
        const u=x+dir*s*(Math.cos(z)*(.29+.58*p)+.21*(1-p));
        const v=y-s*(.045+(.16+.9*rnd(i))*p);
        const c=i%5?sky:near,r=(1+rnd(i+17)*5)*a;
        shine(c,u,v,r,a,kind==='ember'?2:1);
        if(i%6===0){shine(c,u,v,r*2.9,a,.08);shine(c,u,v,r*.23,a,12)}
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  return {arrive,stop};
}
