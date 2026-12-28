// Build a depth-tested volume for each anatomical region in the source
// sculpt. Each part has a convex crown, tapered edges and a back shell.
// Keep the native colour map separate from the lower resolution mesh.
function royalSculptures(gl){
  const {poses,members,partner,collars,archery,outlines}=RoyalAnatomy;
  const {sin,cos,PI,abs,min,max,sqrt,hypot}=Math;
  const clip=x=>min(1,max(0,x)),ease=x=>clip(x)**2*(3-2*clip(x));
  const cache=new Map(),loading=new Map(),queue=[];
  const vs=`#version 300 es
  layout(location=0) in vec3 point;
  layout(location=1) in vec2 uv;
  layout(location=2) in vec3 weights;
  uniform mat4 skeleton[32];
  uniform mat4 root;
  uniform vec4 viewport;
  out vec2 st;
  out vec3 pos;
  void main(){
    mat4 skin=skeleton[int(weights.x)]*(1.-weights.z)+skeleton[int(weights.y)]*weights.z;
    pos=(root*skin*vec4(point,1.)).xyz;
    gl_Position=vec4(viewport.xy+pos.xy*viewport.zw,-pos.z/180.,1.);
    st=uv;
  }`;
  const fs=`#version 300 es
  precision highp float;
  uniform sampler2D enamel;
  uniform vec4 radiance;
  uniform vec4 origin;
  in vec2 st;
  in vec3 pos;
  out vec4 pixel;
  void main(){
    vec4 base=texture(enamel,max(st,vec2(0.)),-1.08);
    if(st.x<0.)base=st.x< -1.5?vec4(.91,.81,.55,1.):vec4(.71,.78,.87,1.);
    if(st.x< -2.5)base=st.x< -3.5?vec4(.046,.031,.03,1.):vec4(.19,.22,.31,1.);
    vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
    if(base.a<.16||max(abs(pos.x),abs(pos.y))>99.)discard;
    vec3 L=normalize(vec3(-.42,.66,.76));
    float face=abs(n.z),diff=dot(n,L);
    float glint=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),24.);
    vec3 lit=base.rgb*(.89+.13*diff+.08*face);
    lit+=vec3(.13,.12,.09)*glint*dot(base.rgb,vec3(.36,.52,.12));
    lit+=vec3(.05,.08,.12)*(1.-face)*(1.-face);
    if(st.x< -1.5)lit=base.rgb*(.64+.39*diff+.21*face)+vec3(.5,.46,.41)*glint;
    vec2 delta=(st-origin.xy)*origin.zw;
    lit+=radiance.rgb*(radiance.w/(1.+dot(delta,delta)))*(.32+base.rgb*.81);
    pixel=vec4(lit,1.);
  }`;
  let prog,u,epoch=0;
  function init(){
    if(!gl||gl.isContextLost())return;
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(shader));return}
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn(gl.getProgramInfoLog(p));return}
    prog=p;u=['skeleton[0]','root','viewport','radiance','origin'].map(k=>gl.getUniformLocation(p,k));
  }
  init();
  if(gl){
    gl.canvas.addEventListener('webglcontextlost',()=>{prog=null;epoch++;cache.clear();loading.clear()});
    gl.canvas.addEventListener('webglcontextrestored',init);
  }
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const path=(p,w,h)=>{
    const s=new Path2D();for(let j=0;j<p.length;j+=2)s.lineTo(p[j]*w*.01,p[j+1]*h*.01);s.closePath();return s;
  };
  const nums=s=>s.split(' ').map(Number);
  function construct(img,key,index,legs){
    const [side,style,feet,...cuts]=index&&partner[key]||poses[key];
    const member=members[key]?.[index],crop=member?nums(member):[0,0,100,100];
    const xs=crop.filter((_,i)=>!(i%2)),ys=crop.filter((_,i)=>i%2);
    const w=img.naturalWidth/2,h=img.naturalHeight;
    const x0=min(...xs)*w/100,y0=min(...ys)*h/100;
    const width=max(...xs)*w/100-x0,originalH=max(...ys)*h/100-y0;
    const height=legs?originalH*1.38:originalH;
    const sc=min(1,384/max(width,height));
    const skin=canvas(Math.ceil(width*sc),Math.ceil(height*sc)),g=skin.getContext('2d');
    g.scale(sc,sc);g.translate(-x0,-y0);
    g.save();
    if(member)g.clip(path(crop,w,h));
    if(outlines[key])g.clip(path(outlines[key],w,h));
    g.drawImage(img,0,0,w,h,0,0,w,h);
    // The second half of the atlas carries the highlights of the enamel.
    g.globalCompositeOperation='source-atop';g.globalAlpha=.38;
    g.drawImage(img,w,0,w,h,0,0,w,h);
    g.restore();
    if(legs){
      g.clearRect(x0,y0+originalH*.77,width*.263,originalH*.23);
      // The front rank occludes the shins in the army sculpt. Borrow only
      // the lower greaves of the standing infantry from the same set.
      g.globalCompositeOperation='destination-over';
      const u=legs.naturalWidth*.5,v=legs.naturalHeight;
      for(const side of [0,1]){
        g.save();g.translate(x0+width*(side?.72:.42),y0+originalH*.88);
        g.scale(side?-1:1,1);g.beginPath();g.moveTo(-.044*width,0);g.lineTo(.101*width,0);
        g.lineTo(.002*width,.32*height);g.lineTo(-.215*width,.32*height);g.closePath();g.clip();
        g.drawImage(legs,.19*u,.734*v,.246*u,.266*v,-.213*width,0,.32*width,.361*height);g.restore();
      }
    }
    if(key==='tigers'&&index){
      // Use the full three-quarter head and chest, with the charging
      // companion's arm occluding the neck rather than the face.
      g.save();g.filter='grayscale(1) brightness(1.23)';
      g.translate(.70*w,.291*h);g.scale(-1,1);
      g.beginPath();g.ellipse(0,0,.132*w,.139*h,0,0,2*PI);g.clip();
      g.drawImage(img,.184*w,.155*h,.3*w,.297*h,-.15*w,-.149*h,.30*w,.297*h);
      g.restore();
      // The front tiger hides the other fighter's face. Reuse the visible
      // muzzle and ruff in the white tiger's palette, behind the forearm.
      g.save();g.globalCompositeOperation='destination-over';g.filter='grayscale(100%) brightness(135%)';
      g.translate(.76*w,.45*h);g.scale(-1,1);
      g.drawImage(img,w*.218,h*.155,w*.263,h*.26,-w*.116,-h*.14,w*.267,h*.27);
      g.drawImage(img,w*.23,h*.31,w*.32,h*.264,-w*.13,h*.081,w*.276,h*.306);
      g.restore();
    }
    if(key==='watch'){
      // The free end of the watchman's arrow is thinner than a mesh cell.
      // A short overlap keeps the arrowhead joined to the bow at board scale.
      g.save();g.scale(width/100,height/100);g.strokeStyle='#e7c481';g.lineWidth=1.4;
      g.beginPath();g.moveTo(83,17.5);g.lineTo(94,13);g.stroke();g.restore();
    }
    if(archery[key]){
      // Separate the loose bowstring, nock and arrowhead from the limbs.
      g.save();g.scale(width/100,height/100);g.globalCompositeOperation='destination-out';
      g.lineCap='round';
      const erase=(a,b,c,e,n)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.lineWidth=n;g.stroke()};
      if(key==='archer'){erase(39.7,4.7,49.6,31,2.1);erase(.6,17.9,12,23.5,5.2);erase(19,68,30,61,1.6)}
      if(key==='ranger'){erase(88,27.6,101,25.5,10);erase(54,7,49,13,1.9)}
      if(key==='moonhunter'){erase(9,9,17,13,4);erase(54,5,61,21,1.5)}
      g.restore();
    }
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skin);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
    const d=style==='tower'?80:feet?84:80;
    const W=max(14,Math.round(d*width/max(width,height))),H=max(14,Math.round(d*height/max(width,height)));
    const s=canvas(W,H),ctx=s.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(skin,0,0,W,H);
    const albedo=ctx.getImageData(0,0,W,H).data;
    const parts=[{name:'core',x:0,y:46,z:0,poly:null}];
    const uv=(x,y)=>[(x-50)*W/d,(100-y)*H/d];
    function part(n,x,y,poly){
      const [a,b]=uv(x,y);
      const z=/cloth|wing|tail|pinion|banner/.test(n)?-4:n==='head'?4:n.startsWith('leg')?0:5;
      parts.push({name:n,x:a,y:b,z,poly:path(poly,W,H)});
    }
    for(let cut of cuts){
      if(legs)cut=cut.split(' ').map((v,i)=>i&&!(i%2)?+v/1.38:v).join(' ');
      const [name,...points]=cut.split(' '),[x,y,...rest]=points.map(Number);
      part(name,x,y,rest);
    }
    if(collars[key]&&!index){
      const [x,y,r]=collars[key];
      part('head',x,y,[x-r,y-3,x-r,y-r*2,x+r,y-r*2,x+r,y-4,x+r*.5,y+1,x-r*.58,y+1]);
    }
    if(feet){
      const [mid,top,a,b]=legs?[54,65,42,68]:feet;
      part('legL',a,top,[0,top+4,a,top-5,mid,top+4,mid,100,0,100]);
      part('legR',b,top,[mid,top+4,b,top-5,100,top+4,100,100,mid,100]);
    }
    const S=W+2,T=H+2,N=S*T,ids=new Uint8Array(N);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      if(albedo[(y*W+x)*4+3]<(key==='shadow'?104:21))continue;
      if(key==='shadow'&&(x/W>.75&&y/H>.48||x/W>.615&&y/H>.59||x/W>.56&&y/H>.74))continue;
      let i=1;while(i<parts.length&&!ctx.isPointInPath(parts[i].poly,x+.5,y+.5))i++;
      let bone=i<parts.length?i+1:1;
      const u=(x+.5)/W,v=(y+.5)/H;
      if(key==='dragonrider'&&u<.394&&v<.375){
        const c=(y*W+x)*4,blue=albedo[c+2]>albedo[c]+16;
        const lance=!blue&&abs(v-(.027+.57*u))<(u<.22?.049:.035);
        bone=lance?3:1;
      }
      if(key==='ironwall'&&u>.421&&u<.637&&v<.322)bone=1;
      if(key==='goblin'&&!index&&v<.48&&u>.27&&u<.73)bone=1;
      if(key==='centaur'&&u<.333&&v>.55)bone=u<.45-.43*v?3:4;
      if(key==='whitemech'&&u<.24&&v>.34&&v<.7)bone=3;
      if(key==='whitemech'&&u>.535&&v<.44)bone=abs(v-.49*(1-u))<(u>.78?.041:.027)?2:1;
      if(key==='demonblade'&&u<.235&&v>.61&&v<.86)bone=3;
      ids[(1+y)*S+x+1]=bone;
    }
    // A small disconnected sliver at a joint must move with the adjacent
    // limb rather than float in the air when the limb changes direction.
    const marked=new Uint8Array(N),islands=parts.map(()=>[]);
    for(let i=0;i<N;i++){
      if(!ids[i]||marked[i])continue;
      const group=[i];marked[i]=1;
      for(let j=0;j<group.length;j++){
        const p=group[j];
        for(const n of [p+1,p-1,p-S,p+S,p-S+1,p-S-1,p+S+1,p+S-1]){
          if(ids[n]===ids[i]&&!marked[n]){marked[n]=1;group.push(n)}
        }
      }
      islands[ids[i]-1].push(group);
    }
    for(const groups of islands){
      if(groups.length<2)continue;
      groups.sort((a,b)=>b.length-a.length);
      for(const group of groups.slice(1)){
        if(group.length>min(35,groups[0].length*.23))continue;
        const votes=new Uint16Array(parts.length+1);
        let choice=0;
        for(const i of group)for(const n of [i+1,i-1,i+S,i-S]){
          const v=ids[n];if(v&&v!==ids[i]&&++votes[v]>votes[choice])choice=v;
        }
        if(choice||group.length<4&&feet)for(const i of group)ids[i]=choice;
      }
    }
    // Inside the armour, complete the material hidden under a crossing
    // weapon. Sample the nearest uncovered chest or sleeve. Bridging a
    // moving blade and the chest with stretched triangles leaves streaks.
    const core=ids.slice(),behind=new Int32Array(N),vertex=[],faces=[];
    for(let y=1;y<=H;y++)for(let x=1;x<=W;x++){
      const i=y*S+x;if(ids[i]<2)continue;
      const piece=parts[ids[i]-1],anchor=hypot((x-W*.5)*100/d-piece.x,(H-y)*100/d-piece.y);
      let nearest=0,n=0,dist=100;
      for(const step of [-1,1,S,-S,S+1,S-1,-S-1,1-S]){
        for(let a=1;a<=9;a++){
          const j=i+a*step;
          if(!ids[j])break;
          if(ids[j]===1){
            if(a<dist){dist=a;nearest=j}n++;break;
          }
        }
      }
      if(key==='harvestblade'&&piece.name==='cut'&&x/W>.21&&x/W<.986){
        // Duplicate only the occluded knee and wheat, leaving the blade free.
        for(let dy=1;dy<13;dy++){
          const j=i-dy*S;
          if(ids[j]&&ids[j]!==ids[i]){core[i]=1;behind[i]=j-(dy-1)*S;break}
        }
      }
      const backing=style==='tower'||['hellfire','whirlwind','portal','bonerite','judgement','gust','poison','moonhunter','earthgiant','snowhealer','rider','spearimp'].includes(key);
      if(key==='centaur'&&piece.name==='hoof'&&x/W<.34&&y/H>.55)continue;
      if(key==='whitemech'&&piece.name==='cloth'&&x/W<.24)continue;
      if(key==='dragonrider'&&piece.name==='wing'&&y/H<.28)continue;
      if(key==='brute'&&piece.name==='club'&&(x/W<.345||x/W>.67))continue;
      if(key==='spearimp'&&piece.name==='lance')continue;
      if(key==='sleeper'&&piece.name==='heave'&&y/H>.39&&y/H<.92){
        const j=i-1-Math.round((x/W-.55)*W);
        if(ids[j]){core[i]=1;behind[i]=j-(x%3);continue}
      }
      if(key==='beauty'&&piece.name==='kneel')continue;
      if(key!=='shadow'&&key!=='sorcerer'&&key!=='judgement'&&(n>=4&&dist<=5||n>=1&&anchor<9&&dist<4||backing&&n>=2&&dist<=5&&key!=='redtower')){
        core[i]=1;behind[i]=nearest;
      }
    }
    // A scalloped, double-bevelled throwing blade with an actual bore.
    // The blade may tumble edge-on without drawing the painted smoke behind it.
    function forgeStar(p,bone,idx){
      const outer=[9.2,11.6,13.6,7.7][idx-1];
      const first=vertex.length/8;
      for(let i=0;i<16;i++){
        const a=i*PI/8+.4;
        const rim=i%4===0?outer:i%2?outer*.48:outer*.32;
        for(const [r,z,tint] of [[1.13,-.7,-1],[1.13,.7,-1],[2.85,1.51,-2],[rim,.01,-1],[2.85,-1,-2]]){
          vertex.push(p.x+r*cos(a),p.y+r*sin(a),p.z+z,tint,0,bone,bone,0);
        }
      }
      for(let i=0;i<16;i++)for(let j=0;j<5;j++){
        const a=first+i*5,b=first+(i+1)%16*5,c=(j+1)%5;
        faces.push(a+j,b+j,a+c,b+c,a+c,b+j);
      }
    }
    // Bored steel guns. The rings and bore remain visible head-on instead
    // of inheriting the broadside silhouette as the turret traverses.
    function castBarrel(p,bone,far){
      const contour=[[0,6.2,-3],[1.2,6.5,-2],[3.3,6.5,-2],[4.4,5.7,-3],
        [12,5.3,-3],[12.6,5.9,-2],[14,5.9,-2],[14.6,5.2,-3],
        [far-7.6,4.5,-3],[far-7.2,4.95,-2],[far-6.35,4.95,-2],[far-6,4.5,-3],
        [far-2.8,4.6,-3],[far-2.4,5.25,-2],[far-.5,5.25,-2],[far,4.94,-2],
        [far,3.96,-2],[far-.6,3.63,-4],[far-5,3.64,-4],[far-5.1,.01,-4]];
      const start=vertex.length/8,steps=24;
      for(const [i,[dist,radius,colour]] of contour.entries()){
        for(let j=0;j<steps;j++){
          const a=j*2*PI/steps;
          vertex.push(p.x-dist,p.y+radius*cos(a),p.z+radius*sin(a),colour,0,bone,bone,0);
          if(i===0)continue;
          const now=start+i*steps+j,next=start+i*steps+(j+1)%steps;
          faces.push(now,next,now-steps,now-steps,next,next-steps);
        }
      }
    }
    let extras=2*parts.length+(archery[key]?4:key==='wargoddess'||key==='dragonrider'?1:0);
    const coords=new Int32Array((W+1)*(H+1)),distance=new Float32Array(N);
    const radius=100/d;
    for(const [which,p] of parts.entries()){
      if(key==='shadow'&&p.name==='shard'){forgeStar(p,which*2,which);continue}
      if(key==='heavymech'&&p.name==='barrel'){castBarrel(p,which*2,which===1?46:35);continue}
      const layer=which+1;
      const cells=which?ids:core;
      coords.fill(-1);
      // A chamfer distance transform estimates the thickness of the local
      // cross-section. Sidewalls meet at the boundary shared by both shells.
      for(let i=0;i<N;i++)distance[i]=cells[i]===layer?80:0;
      for(let i=S+1;i<N-S;i++)if(distance[i])distance[i]=min(1+min(distance[i-1],distance[i-S]),1.414+min(distance[i-S-1],distance[i-S+1]));
      for(let i=N-S-1;i>S;i--)if(distance[i])distance[i]=min(distance[i],1+min(distance[i+1],distance[i+S]),1.414+min(distance[i+S-1],distance[i+S+1]));
      let far=0,dx=0,dy=0,heel=0,samples=0,bottom=0;
      for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(ids[(y+1)*S+x+1]===layer){
        const a=(x+.5-W/2)*radius-p.x,b=(H-y-.5)*radius-p.y;
        const r=hypot(a,b);if(r>far){far=r;dx=a;dy=b}
        if(p.name.startsWith('leg')){
          if(y>bottom+2){bottom=y;heel=0;samples=0}
          heel+=a;samples++;
        }
      }
      if(samples){dx=heel/samples;dy=(H-bottom-1)*radius-p.y;far=hypot(dx,dy)}
      p.dx=dx;p.dy=dy;p.length=far;p.poly=null;
      // Trace cross-sections along the anatomical axis, not the screen Y
      // axis. Use the thickness-weighted centre of the mask to locate
      // hidden joints, so the spur and hilt cannot pull the pivot around.
      const foot=p.name.startsWith('leg')||p.name==='hoof',profile=[];
      if(far>6&&which){
        const ux=dx/far,uy=dy/far;
        for(let t=0;t<13;t++)profile.push({mass:0,lateral:0,depth:0,total:0});
        for(let row=0;row<H;row++)for(let col=0;col<W;col++){
          const k=(row+1)*S+col+1;if(ids[k]!==layer)continue;
          const i=(col+.5-W/2)*radius-p.x,j=(H-row-.5)*radius-p.y;
          const station=Math.round((i*ux+j*uy)*12/far);
          if(station<0||station>12)continue;
          const r=profile[station],depth=distance[k]*radius;
          r.mass+=depth;r.lateral+=(j*ux-i*uy)*depth;r.depth=max(r.depth,depth);r.total++;
        }
        // A narrowing between wider masses gives the hinge, with an
        // anatomical prior to prevent a slit in the armour shifting it.
        let cost=1e4,hinge=6;
        for(let j=4;j<=8;j++){
          const v=profile[j];if(v.total<2)continue;
          const c=v.depth-.42*(profile[j-1].depth+profile[j+1].depth)+.83*abs(j-6);
          if(c<cost){cost=c;hinge=j}
        }
        const joint=(j,along)=>{
          const v=profile[j],off=max(-far*.135,min(far*.135,v.lateral/(v.mass||1)));
          return {x:p.x+dx*along-uy*off,y:p.y+dy*along+ux*off,z:p.z+min(2,v.depth*.19),radius:v.depth};
        };
        p.hinge=joint(hinge,.49+(hinge-6)*.038);
        p.ankle=joint(10,.83);
        p.hingeT=.49+(hinge-6)*.038;
        if(foot&&far>10)p.sole=extras++;
        p.profile=profile.map(v=>v.depth);
      }
      const vert=(x,y)=>{
        const offset=y*(W+1)+x;
        if(coords[offset]>=0)return coords[offset];
        const a=vertex.length/8;coords[offset]=a;
        const j=y*S+x;
        const q=(distance[j]+distance[j+1]+distance[j+S]+distance[j+S+1])*.25;
        const X=(x-W*.5)*radius,Y=(H-y)*radius;
        const border=min(distance[j],distance[j+1],distance[j+S],distance[j+S+1])===0;
        const thick=p.z<0?.63:p.name==='core'||p.name==='head'?1.53:1.05;
        const shell=key==='heavymech'?(p.name==='barrel'?1.12:2.05):key==='gunner'?1.37:1;
        const z=border?.36:min(16*shell,thick*sqrt(5.4*q*radius)*shell);
        const l=clip(hypot(X-p.x,Y-p.y)/(far||1));
        const axial=clip(((X-p.x)*dx+(Y-p.y)*dy)/(far*far||1));
        const weight=which?(foot?ease((axial-(p.hingeT??.49)+.15)/.3):ease((l-.37)/.48)):0;
        const under=!which&&(behind[j]||behind[j+1]||behind[j+S]||behind[j+S+1]);
        const U=under?((under%S)-.5)/W:x/W,V=under?(Math.floor(under/S)-.5)/H:y/H;
        // Bind the proximal vertices of each limb to the same torso joint.
        let weld=0;
        if(p.name.startsWith('leg'))weld=ease(1+(Y-p.y-2)/max(8,p.y*.43));
        if(key==='tigers'&&p.name.startsWith('leg'))weld=ease(1+(Y-p.y+14)/16);
        if(key==='tigers'&&p.name==='paw')weld=max(weld,ease(1.65-1.92*l));
        if(key==='ironwall'&&p.name==='club')weld=ease(1.46-4.23*l);
        if(key==='brute'&&p.name==='club')weld=ease(1.4-2.8*l);
        if(key==='dragonrider'&&p.name==='wing'||key==='whitemech'&&p.name==='cloth'||key==='demonblade'&&p.name==='spirit')weld=max(weld,ease(1.35-l*2));
        if(key==='beauty'&&p.name==='staff')weld=ease(1.13-l*2.2);
        if(p.name==='hoof')weld=ease(1+(Y-p.y-1)/11);
        if(p.name==='hem')weld=ease(1+(Y-p.y-3)/16);
        if(p.name==='wing'||p.name==='pinion'||p.name==='cloth')weld=ease(1-l*3.4);
        if(['punch','counter','paw','arm','stride','wolfleg','swing'].includes(p.name))weld=ease(1-l*2.4);
        if(key==='paladin'&&p.name==='cut')weld=ease(1.22-2.95*l);
        if(key==='goblin'&&(p.name==='counter'||p.name==='jab'||p.name==='head'))weld=max(weld,ease(1.36-l*1.59));
        if(key==='chargemage'&&p.name==='orb')weld=ease((l-.31)/.45);
        if(key==='firedrake'&&p.name==='bite')weld=ease(1.48-l*2.16);
        if(key==='kraken'&&p.name==='spray')weld=ease(1.6-l*1.64);
        if(key==='sorcerer'&&which)weld=ease(1+(Y-p.y-2)/15);
        if(key==='earthgiant'&&p.name==='punch')weld=max(weld,ease(1+(X-p.x-6)/15));
        const ankle=b => b!==undefined&&axial>.69;
        const a0=ankle(p.sole)?which*2+1:which*2,a1=ankle(p.sole)?p.sole:weld?0:which*2+1;
        const factor=ankle(p.sole)?ease((axial-.69)/.23):weld||weight;
        const section=p.profile?.[Math.round(axial*12)]||0;
        const curve=border?0:Math.min(2,section*.17)*Math.min(1,q*.66);
        for(const sign of [1,-1])vertex.push(X,Y,p.z+sign*(under?z*.53:z+curve),U,V,a0,a1,factor);
        return a;
      };
      const edge=(a,b)=>faces.push(a,b,a+1,a+1,b,b+1);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const i=(y+1)*S+x+1;
        if(cells[i]!==layer)continue;
        const a=vert(x,y),b=vert(x+1,y),c=vert(x+1,y+1),e=vert(x,y+1);
        faces.push(a,b,c,c,e,a,a+1,c+1,b+1,c+1,a+1,e+1);
        if(cells[i-1]!==layer)edge(e,a);
        if(cells[i+1]!==layer)edge(b,c);
        if(cells[i-S]!==layer)edge(a,b);
        if(cells[i+S]!==layer)edge(c,e);
      }
    }
    const shaftMesh=key==='wargoddess'||key==='dragonrider';
    if(archery[key]||shaftMesh){
      const tube=(bone,r1,r2,tint)=>{
        const first=vertex.length/8;
        for(let j=0;j<8;j++){
          const a=j*PI/4,k=first+2*j,m=first+2*((j+1)%8);
          for(const end of [0,1]){
            const r=end?r2:r1;vertex.push(end,r*sin(a),r*cos(a),tint,0,bone,bone,0);
          }
          faces.push(k,k+1,m,m,k+1,m+1);
        }
      };
      const start=parts.length*2;
      if(shaftMesh)tube(start,.55,.61,-2);
      else{
        tube(start,.39,.39,-2);tube(start+1,.39,.39,-2);
        tube(start+2,.75,.69,-2);tube(start+3,2.5,.06,-1);
      }
    }
    const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertex),gl.STATIC_DRAW);
    for(const [id,n,off] of [[0,3,0],[1,2,12],[2,3,20]]){
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,n,gl.FLOAT,false,32,off);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
    return {key,side,style,texture,vao,vbo,ibo,count:faces.length,parts,W,H,d,skin:new Float32Array(16*extras)};
  }
  // Affine frames use a pivot in bind coordinates. A distal frame extends
  // the same parent transform, so the elbow, ankle or pinion stays connected.
  function frame(x,y,z,rx=0,ry=0,rz=0,tx=0,ty=0,tz=0,scale=1){
    const a=sin(rx),b=cos(rx),c=sin(ry),d=cos(ry),e=sin(rz),f=cos(rz);
    const m=[d*f,d*e,-c,0,a*c*f-b*e,a*c*e+b*f,a*d,0,b*c*f+a*e,b*c*e-a*f,b*d,0,0,0,0,1];
    if(scale!==1)for(let j=0;j<12;j++)m[j]*=scale;
    m[12]=tx+x-x*m[0]-y*m[4]-z*m[8];m[13]=ty+y-x*m[1]-y*m[5]-z*m[9];m[14]=tz+z-x*m[2]-y*m[6]-z*m[10];
    return m;
  }
  function combine(a,b){
    const c=[];
    for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)c[i+j]=a[j]*b[i]+a[4+j]*b[i+1]+a[8+j]*b[i+2]+a[12+j]*b[i+3];
    return c;
  }
  // Planted width, hip excursion, forward drive, shoulder rotation and
  // follow-through. Values follow the stances in the individual sculpts.
  const carriage={
    knight:[.51,1.4,7,.21,.16],archer:[.46,1,2,.17,.09],goblin:[.47,2,6,.23,.12],
    golem:[.32,1.8,8,.25,.31],skeletons:[.29,1,4,.28,.09],valkyrie:[.17,1.3,6,.32,.23],
    rider:[.35,2.2,8,.09,.21],spearimp:[.43,1.6,4,.26,.14],wolves:[.28,3,7,.14,.21],
    skel3:[.44,.85,4,.23,.16],ranger:[.4,1.38,2,.18,.08],brute:[.39,1.92,6,.3,.23],
    trident:[.42,1.16,7,.24,.18],centaur:[.44,2.4,8,.16,.26],necro:[.12,.6,2,.18,.1],
    shadow:[.34,1.7,5,.3,.11],ninjamaster:[.37,1.08,6,.35,.25],ironwall:[.33,1.3,6,.36,.29],
    twinblade:[.47,1.86,7,.41,.25],shieldrider:[.17,2.1,7,.18,.24],firedrake:[.29,1.4,3,.16,.12],
    interceptor:[.48,1.5,9,.21,.16],paladin:[.37,1.34,7,.26,.21],pigpal:[.3,2.5,6,.17,.24],
    oneeye:[.27,1.63,6,.34,.32],gunner:[.08,.53,-3,.11,.26],summoner:[.22,.8,1,.15,.11],
    flagmaiden:[.32,1.1,2,.16,.19],earthgiant:[.36,2,9,.28,.31],tigers:[.3,2.4,8,.16,.22],
    whiteunit:[.55,1.5,7,.29,.28],blackunit:[.48,1.9,8,.19,.28],snowhealer:[.12,.5,2,.12,.1],
    crimsonblade:[.25,1.24,6,.31,.18],commander:[.25,1.2,2,.14,.18],whitemech:[.36,2.3,9,.12,.21],
    redmech:[.34,1.72,8,.32,.22],demonblade:[.3,1.35,5,.24,.23]
  };
  const flyRate={phoenix:4.45,harpy:9.25,harpies:7.58,fairies:13,dragon:5.2,dragonking:3.65,
    firedrake:3.35,skyvalk:4.52,nightwitch:5.63,beamdrake:4.13,dragonrider:4.73};
  // Solve the planted ankle, knee and hip as a two-link chain. Measure
  // both segment lengths from the sculpture, then preserve their lengths
  // during loading, toe-off, swing, and the last step before a strike.
  function gaitSolve(b,key,style,s,phase,p,hold,front,elevation,step,thrust,reach,prev){
    const left=b.name==='legL',k=b.hinge,a=b.ankle;
    const flag=left?1:-1,mount=style==='mount',heavy=style==='smash';
    const span=mount?11.7:heavy?12.6:key==='skeletons'?8.4:key==='goblin'?7.5:8;
    const gait=phase+(left?0:PI)+(mount?(left?.41:-.17):0);
    const u=((gait/(2*PI))%1+1)%1;
    const support=mount?.42:heavy?.62:.56;
    const planted=u<support;
    const q=planted?u/support:(u-support)/(1-support);
    const progress=planted?.5-q:ease(q)-.5;
    const v=planted?0:sin(PI*q)**2;
    const weight=p*(1-.48*hold);
    const reachX=min(1.1,max(.66,reach*.22));
    const len1=hypot(k.x-b.x,k.y-b.y),len2=hypot(a.x-k.x,a.y-k.y);
    const strideSize=min((len1+len2)*(key==='goblin'||key==='skeletons'?.48:.65),mount?22:heavy?14:17)*reachX;
    const anchorX=.54*b.x-.46*flag*span;
    const plantHeight=key==='commander'&&!left?14:key==='harvestblade'&&!left?6:key==='archer'&&!left?4:key==='oneeye'&&left?5:key==='earthgiant'&&left?4:0;
    const lift=(mount?.28:heavy?.136:.21)*(len1+len2);
    const toeX=anchorX+s*strideSize*progress*(.93-.29*abs(front));
    const toeY=a.y-plantHeight+(v*lift-.86*elevation)-s*progress*front*3.1;
    const goalX=a.x+(toeX-a.x)*weight,goalY=a.y+(toeY-a.y)*weight;
    const vx=goalX-b.x,vy=goalY-b.y;
    const dist=min(len1+len2-.00001,max(abs(len1-len2)+.00001,hypot(vx,vy)));
    const base=Math.atan2(vy,vx);
    const kneeAngle=Math.acos(min(1,max(-1,(len1*len1+dist*dist-len2*len2)/(2*len1*dist))));
    const joint=base+s*kneeAngle;
    const thighAngle=Math.atan2(k.y-b.y,k.x-b.x);
    const shinAngle=Math.atan2(a.y-k.y,a.x-k.x);
    const low=Math.atan2(dist*sin(base)-len1*sin(joint),dist*cos(base)-len1*cos(joint));
    const wrap=x=>Math.atan2(sin(x),cos(x));
    // Blend with the display stance as the last support foot settles.
    const constrain=(a,l)=>max(-l,min(l,a));
    const mix=ease(p);
    let thigh=prev.roll*(1-mix)+mix*constrain(wrap(joint-thighAngle),mount?.8:.68);
    let shin=prev.bend*(1-mix)+mix*constrain(wrap(low-joint-shinAngle+thighAngle),1.2);
    const sweep=sin(gait-.27)*mix;
    if(key==='goblin'||key==='tigers'||key==='spearimp'||key==='oneeye'||key==='commander'||key==='earthgiant'||key==='harvestblade'){
      // Neutralise the raised-knee display pose before stepping. Clamp
      // side swing independently for the boots and the foreshortened paws.
      const amount=key==='spearimp'?.28:key==='commander'?.44:key==='goblin'?.46:.39;
      const inwards=left?1:-1;
      thigh=thigh*.49+(.51*prev.roll)*(1-mix)+(inwards*.17+sweep*amount*s)*mix;
      shin=shin*.48+prev.bend*.52*(1-mix)-s*.39*v*mix;
    }
    if(mount){
      thigh=prev.roll*(1-mix)+s*.4*sweep+flag*.045*mix;
      shin=prev.bend*(1-mix)-s*.44*v*mix;
    }
    const lag=(planted?-.05*sin(q*PI):.32*sin(q*PI*2))*s*weight;
    const sole=constrain(-(thigh+shin)*.84+lag,.82);
    const liftDepth=weight*progress*front*(mount?11:7);
    const press=key==='commander'&&!left||key==='oneeye'&&!left?4:0;
    if(key==='commander'){thigh=.63*thigh+flag*.124*p;shin*=.67}
    const hip=frame(b.x,b.y,b.z,.13*step*flag,.055*step,thigh,
      (1-mix)*prev.X+s*thrust,-plantHeight*mix*.7-press*(1-v)*mix+3*mix*v-.43*elevation*mix+prev.Y*(1-mix),liftDepth+flag*weight*2.2);
    const knee=combine(hip,frame(k.x,k.y,k.z,.24*v*weight,0,shin));
    const ankle=combine(knee,frame(a.x,a.y,a.z,-.12*v*weight,0,sole));
    return [hip,knee,ankle];
  }
  function pose(model,state){
    const {key,style,side:s,skin,parts,W,H,d}=model;
    const {t,phase,wind:w,hit:h,recover:r,pace:p,beat,turn,pose:sleep}=state.f;
    const [tuck,lift,drive,torque,trailing]=carriage[key]||[.2,.8,3,.16,.15];
    const stride=p*sin(phase),step=p*cos(phase),attack=w+h,thrust=h-.55*w-.13*r;
    const structure=style==='tower',spell=style==='spell',soar=style==='flight',mount=style==='mount';
    const flight=t*(flyRate[key]||4.5)+phase*.065;
    const airborne=soar||style==='float'||style==='tide';
    const wave=sin(flight),heavy=style==='smash',draw=style==='bow';
    const rise=style==='root'?4*p*sin(phase)**2:mount?lift*p*sin(phase-.65):
      airborne?(soar?-2.8*sin(flight-.53):2.6*beat):lift*p*(1-cos(phase*2))*.57;
    const walk=mount?.62:1,hold=clip(attack+.36*r);
    const q=state.spell||0,arc=sin(q*PI);
    const a=state.yaw,front=cos(a),side=sin(a);
    // Preserve the sculpt's foreshortening as it banks into either lane.
    const toward=state.lead*s;
    const swivel=state.swivel==null?(toward<0?1:0):(s<0?1-state.swivel:state.swivel);
    const crossing=sin(PI*swivel);
    const angle=PI*swivel;
    const lag=(state.swivel-state.hand||0)*s;
    const view=state.preview??(spell?0:structure?-.08*s+.083*side:
      front*s*(.17+.045*p)-.075*turn);
    const rooted=['priestess','underking','beauty','wargoddess','crimsonqueen','gunner','commander'].includes(key);
    const lean=structure||spell?0:s*(-.037*stride+.09*w-(heavy?.185:.105)*h+.31*trailing*r)*(rooted?.28:1);
    const pitch=state.fall?state.fall*1.45:structure||spell?0:
      (.028*beat+.04*step+.07*h+(mount?.05*wave:0))*(key==='heavymech'?.25:1);
    const elevation=structure||spell?0:rise+(.68-.48*p)*beat-w*(heavy?3.7:1.9)-h*(heavy?4.2:1.3)+.86*r;
    const offset=state.air?7:key==='beauty'||key==='priestess'?p*(5+1.45*sin(t*3.6)):key==='sleeper'?3*p:0;
    const center=H/d*50;
    let root=frame(0,center,0,pitch,view,lean,s*drive*thrust,elevation+offset-center+5,0,1);
    if(key==='heavymech'&&state.preview==null)root=combine(root,frame(0,center,0,.03*wave,-.15*crossing,.034*step));
    if(state.preview==null&&!structure&&!spell&&key!=='heavymech'&&swivel>0){
      // Both shoulders rotate past the viewer. Depth at the outside of
      // the turn is measured from the local front of the coloured shell.
      const a=cos(angle),b=crossing;
      for(const i of [0,4,8,12]){
        const x=root[i],z=root[i+2];
        root[i]=a*x+b*z;
        root[i+2]=(a<0?b:-b)*x+abs(a)*z;
      }
    }
    if(key==='bomb')root=combine(root,frame(0,center,0,.25*sin(phase),0,-s*phase*.35));
    if(key==='sleeper')root=combine(root,frame(0,0,0,.24*sleep,0,-s*.18*sleep));
    if(key==='oneeye')root[13]+=4.6*w;
    if(key==='valkyrie')root=combine(root,frame(0,center,0,0,.24*w-.29*h-.08*r,.083*w-.04*h));
    if(key==='beauty')root[12]+=16*p;
    if(key==='earthgiant'||key==='golem'||key==='brute'||key==='ironwall'){
      root[13]-=(key==='brute'?3.5:4.6)*h;
      root=combine(root,frame(0,center*.67,0,.087*h,0,-s*.076*h));
    }
    if(spell)root=frame(0,center,0,.038*arc,.15*sin(q*4),0,0,-center,0,.9+.09*arc);
    const spine=structure||spell||rooted?frame(0,0,0):frame(0,center*.86,0,
      .03*step+.08*thrust,torque*(.46*stride+(state.f.upper??w)-.83*(state.f.settle??h)+.2*r)-.58*lag,-.032*stride+.026*beat,
      .65*step,0,0);
    for(const [idx,b] of parts.entries()){
      const {name:n,x,y,z,dx,dy}=b;
      let roll=0,yaw=0,tilt=0,X=0,Y=0,Z=0,bend=0,twist=0,curl=0;
      let parent=spine;
      const left=n==='legL',leg=left||n==='legR';
      const swing=sin(phase+.31)*p;
      if(leg){
        // Narrow the display lunge in transit. On the stance half of the
        // gait cycle the sole recedes, on the swing half it clears the floor.
        const v=left?-1:1,l=phase+(left?0:PI)+(mount?v*.62:0);
        const air=max(0,cos(l)),foot=p*sin(l),lift=air*air*p;
        parent=frame(0,center*.71,0,0,.085*step,-.02*stride);
        const leanIn=-v*tuck*p*(1-.4*lift);
        const strideWidth=(mount?.46:.47)*walk*s;
        roll=leanIn+strideWidth*foot-.074*v*hold;
        yaw=v*.12*step;tilt=v*.21*foot;
        Y=lift*(mount?5.5:4.1)-elevation*.55;
        X=-v*1.1*p+s*thrust*1.3;
        Z=v*2*foot;
        bend=-s*(mount?.47:.35)*lift+.057*v*stride;
        curl=.19*v*lift;
      }else if(n==='head'){
        yaw=-.09*stride-.15*w+.18*h;
        roll=-lean*.72+.018*beat;tilt=-.05*step-.09*h;Y=.48*beat;
      }else if(n==='wing'||n==='pinion'){
        const sign=dx>=0?1:-1;
        const flap=sin(flight-(n==='pinion'?.29:0));
        const amount=key==='firedrake'?.29:key==='fairies'?1.22:1;
        tilt=.61*amount*flap-.18*w;roll=sign*amount*(.22*flap-.105*h);
        yaw=sign*.37*amount*sin(flight-.89);
        bend=sign*amount*.21*sin(flight-1.17);curl=.43*amount*sin(flight-1.35);
      }else if(n==='cloth'||n==='banner'||n==='spirit'||n==='tail'||n==='spray'||n==='ear'){
        const trail=n==='tail',sign=dx>=0?1:-1;
        const u=t*(trail?3.85:n==='banner'?5.16:4.28)+phase*.27;
        const force=trail||n==='banner'?1:.49+.6*p+.28*attack;
        roll=sign*(.13*sin(u)+.13*h)*force;tilt=.19*force*sin(u-.65);
        yaw=sign*.15*cos(u)*force;
        bend=sign*.24*sin(u-1.05)*force;curl=.28*force*sin(u-1.49);
        if(n==='spray'){Y=3*beat+7*h;Z=2*wave}
      }else if(n==='cut'||n==='heave'||n==='club'){
        const great=n==='club',reach=key==='ironwall'?.85:key==='knight'?1.68:key==='brute'?.57:great?.77:.89;
        roll=s*(.32*w-reach*h+trailing*r-.32*p+.09*stride);
        yaw=s*(.41*w-.5*h-.13*step);tilt=.23*h-.21*w;
        X=s*(4*h-2.7*w);Y=(great?4:3)*w-3*h-.8*step;Z=3.2*h;
        if(key==='knight')roll+=s*(.93*p+.81*r);
      }else if(n==='punch'||n==='jab'||n==='lance'||n==='paw'||n==='counter'){
        const second=n==='counter',swingHand=second?-s:s;
        const jab=key==='sorcerer',kick=second&&style==='blade'?r:second?.28*h:h;
        const travel=n==='lance'?7:jab?3:6;
        X=s*(travel*kick-4*w)-swingHand*3*stride;Y=kick*(jab?-8:heavy?-5:1.5)+w*(heavy?8:3);
        yaw=-swingHand*(.36*kick-.34*w+.16*stride);
        roll=swingHand*(.14*swing+.21*w-.22*kick);
        if(n==='lance')roll=s*(.12*step+.18*w-.12*h);
        else bend=-s*(.16*kick-.22*w+.11*step);
        Z=kick*4-2.9*w;
      }else if(n==='guard'){
        yaw=.27*s*w-.31*s*h;roll=-.085*s*stride;X=s*(2*w-2*h);Y=3*w;Z=2*hold;
      }else if(n==='bow'||n==='draw'){
        const bow=n==='bow';
        X=s*(bow?3.4*w-1.9*h:-7.2*w+4.2*h);Y=bow?3*w:1.7*w;
        roll=s*((bow?.22:.14)*p+.046*step-.053*w+.091*h);
        yaw=s*(bow?-.23*w:.27*w-.33*h);Z=(bow?-1:3)*w;
        bend=bow?.055*w:s*(.26*w-.18*h);
      }else if(n==='bite'||n==='breath'){
        roll=s*(.13*wave+.22*w-.19*h);tilt=.18*w-.24*h;
        X=s*(6*h-2*w);Y=3*w-2*h;twist=.23*sin(flight-.83);
        if(n==='breath'){X+=s*(h*8-5);Y+=h*3}
      }else if(n==='barrel'||n==='horn'||n==='muzzle'){
        roll=s*(.18*w-.134*h+.05*r);tilt=-.24*w+.16*h;Z=-7*h;X=-s*5*h;
        if(n==='horn'){roll+=s*.33*attack;Y+=5*attack}
      }else if(n==='lid'){
        tilt=-.81*hold;Y=8*hold;roll=-.15*hold;
      }else if(n==='book'||n==='staff'||n==='bird'||n==='flail'||n==='doll'||n==='pendant'){
        const u=3*t+idx*.65;
        roll=s*(.09*sin(u)+.24*w-.39*h+.13*r);yaw=s*.19*cos(u);
        Y=1.64*sin(u)+4*w+2*h;X=s*(4.7*h-2*w);tilt=.24*w-.19*h;
        if(n==='bird'){X+=s*10*h;Y+=7*h;bend=.221*wave}
        if(n==='flail'||n==='pendant'){bend=.28*sin(u-.7)+s*.43*h;twist=.37*step}
      }else if(n==='petal'||n==='drop'||n==='lens'||n==='shard'||n==='orb'){
        Y=3.6*sin(t*3+idx)+6*w+2*h;X=s*(3*h+beat);yaw=.21*wave;
        roll=.11*beat+.24*h;tilt=.14*cos(t*4);
        if(n==='drop')Y=-11*((1+t*.87)%1);
      }
      if(structure&&idx){
        const recoil=clip(h)-.3*w;
        if(key==='watch'){yaw=.31*w-.21*h;roll=-.12*w;X=0;Y=0}
        if(key==='magtower'){tilt=.38*beat;Y=0;X=.76*sin(14*t);roll=0}
        if(key==='cannon'){Y=-3.2*recoil;Z=-12*recoil;roll=0;tilt=.26*w-.14*h;X=0}
        if(key==='doomtower'){Y=1.5*beat+2*w;X=0;yaw=.42*sin(t*2.15);roll=.22*beat}
        if(key==='skeltower'){tilt=-.96*hold;Y=2*hold}
        if(key==='hextower'){Y=1.2*beat;X=0;yaw=.64*sin(t*3.5)}
        if(key==='mermtower'){Y=-4*sin(t*4);X=0;roll=0;twist=.27*wave}
        if(key==='speartower'){roll=.31*w-.21*h;Y=1.7*w;X=4.3*h}
        if(key==='mandratower'){roll=(n==='petal'?1:-1)*(.125*wave-.26*w+.14*h);X=0;Y=2*h}
        if(key==='wolftower'){X=-3*h;Y=2*w;Z=7*h}
        if(key==='redtower'){X=5*h-2*w;Y=0;roll=.04*beat}
      }
      if(n==='breath'){
        const valve=clip(.16*w+1.12*h);
        const exhale=combine(spine,frame(x,y,z,.07*h,0,-s*.08*h,0,0,2,.003+.997*valve));
        skin.set(exhale,idx*32);skin.set(exhale,idx*32+16);continue;
      }
      if(key==='wargoddess'){
        if(n==='arm'){roll=.26*w-.28*h;X=2*w-3*h;Y=2*w-1.8*h;Z=6}
        if(n==='stride'){roll=-.19*stride-.11*w+.08*h;Y=3*max(0,step);bend=.21*step}
        if(n==='lance'||n==='shaft'){
          const grip=combine(spine,frame(x,y,z,0,0,-.27*w+.38*h,3*w-6*h,5*w-3*h,-11,1-.998*ease((state.f.releaseAge??2)/.05)*(1-ease(((state.f.releaseAge??2)-.32)/.29))));
          skin.set(grip,idx*32);skin.set(grip,idx*32+16);
          if(n==='lance'){
            const handle=frame(0,0,0,0,0,-.34,-26*W/d,92*H/d,5);
            handle[0]*=55*W/d;handle[1]*=55*W/d;
            skin.set(combine(grip,handle),parts.length*32);
          }
          continue;
        }
      }
      if(n==='club'){
        yaw=.15*s*thrust;tilt=-.13*w+.12*h;Z=7+7*h;
        if(key==='ironwall'){roll=.69*h-.22*w+.17*r;X=-7*h;Y=2*w-2*h+5*r}
        if(key==='oneeye'){roll=-.8*h+.18*w;X=11*h;Y=2*w-6*h}
        if(key==='brute'){roll=.44*thrust;X=6*thrust;Y=-6*h+3*w}
      }
      if(n==='cut'||n==='heave'){
        Z=6+6*h;tilt=.16*thrust;yaw=-s*.22*thrust;
        if(key==='valkyrie'||key==='harvestblade')roll=.26*w-.35*h;
        if(key==='crimsonblade'||key==='paladin')roll=-.42*w+.49*h;
        if(key==='demonblade')roll=.64*w-.31*h;
        if(key==='knight'){
          const lift=state.f.upper??w,cut=state.f.settle??h;
          // Keep the return path outside the chin; let the pommel lead.
          roll=2.13*p+.29*lift+1.74*cut+.59*r;
          X=-8*p-8*lift-8*cut-12*r;Y=-3*p+2*lift-4*cut-5*r;Z=12;
        }
      }
      if(n==='lance'&&key==='centaur'){X=s*(5*h-w);Y=3*w;roll=.18*w-.14*h;Z=10+4*h;yaw=.045*thrust}
      if(n==='bow'&&!structure){X*=.6;Y*=.55;roll*=.59}
      if(n==='draw'){X*=.77;Y*=.56}
      if(n==='punch'&&key==='earthgiant'){roll=.76*h-.26*w;X=-4*h;Y=3*w-6*h;Z=5+4*h}
      if(n==='staff'&&key==='mermaid'){X*=.49;Y*=.6;roll*=.6}
      if(n==='punch'&&key==='redmech'){roll=-.3*w+.34*h;X=5*w-8*h;Y=8*w-6*h;Z=6*hold}
      if(n==='paw'&&key==='wolves'){X=6*thrust+4*stride;Y=6*w-3*h+2*step}
      if(n==='flail'){roll=-.43*w+.52*h;X=8*thrust;Y=6*w-4*h;bend=0;twist=0}
      if(n==='petal'&&key==='mandrake'){Y=2*h;X=0;roll=.13*stride+.14*w;tilt=.33*w-.38*h}
      if(n==='banner'&&key==='flagmaiden'){roll=.14*w-.22*h;Y=2*w;twist=.2*beat}
      // Local secondary action. Separate the momentum of the implement from
      // its owner, including the time after the moment of contact.
      let zoom=1;
      if(n==='head'){Y+=.8*step;roll+=s*.08*thrust}
      if(leg){
        // Bend the knee into the swing, land under the hips, then roll
        // the ankle through the support phase. Account for asymmetry of
        // the original display stance before adding the opposing strides.
        const dir=left?1:-1;
        const contact=sin(phase+(mount?dir*.65:0))*dir;
        const lift=max(0,cos(phase+(mount?dir*.65:0))*dir);
        const broad=heavy||key==='redmech'||key==='earthgiant';
        const span=mount?13:broad?14:key==='skeletons'?8.8:key==='whiteunit'?15:9.3;
        const strideSize=mount?10:key==='whiteunit'?14:heavy?7.3:7.8;
        const footX=-dir*span+s*strideSize*contact;
        const footY=-y+lift*lift*(mount?11:broad?5:7.5);
        const boneTurn=Math.atan2(footX-x,-footY)-Math.atan2(dx,-dy);
        const balance=clip(p*(1-.35*hold));
        const turn=Math.atan2(sin(boneTurn),cos(boneTurn));
        const flex=(.09+(mount?.95:.56)*lift*lift)*s;
        if(!['gunner','commander'].includes(key)){
          roll=roll*(1-balance)+balance*(max(-.7,min(.7,turn))+.46*flex);
          bend=-balance*flex;
          const tip=(dx*sin(roll)+dy*cos(roll))*.46+(dx*sin(roll+bend)+dy*cos(roll+bend))*.54;
          Y=Y*(1-balance)+balance*(max(-4,min(5,footY-tip))-.7*elevation);
          X=p*(-dir*.43+1.8*s*contact);tilt=.17*balance*contact*front;
          Z=(left?1:-1)*(2.7*p+1.9*step);
          if(mount||key==='whiteunit'){
            roll=p*(s*(mount?.35:.5)*contact+dir*(mount?.14:.29)+.25*flex)+(1-p)*roll;
            bend=-flex*p;Y=4.8*lift*p-1.4*abs(stride);
            tilt=.24*contact*p;
          }
          if(broad){roll*=.71;Y+=lift*p*1.7;bend*=.72}
          if(key==='archer'||key==='spearimp'||key==='ranger'){X*=.47;Y*=.72}
        }
        if(key==='pigpal'){Y+=3.5*max(0,(left?1:-1)*step);X+=3.5*(left?-1:1)*stride}
        if(key==='goblin'){X+=dir*stride*2;Y+=lift*4*p;roll+=.21*contact*p}
        if(key==='whiteunit'||key==='spearimp')roll+=dir*.08*p;
        if(key==='flagmaiden'||key==='shieldrider')roll*=.64;
        if(key==='rider'||key==='whitemech')curl+=.3*sin(phase+(left?.1:PI))*p;
        if(key==='centaur'){roll*=.66;X+=(left?1:-1)*stride*4}
        if(key==='commander'||key==='gunner'){roll*=.25;tilt*=.25;Y*=.38}
        if(key==='paladin'){roll+=(left?-.19:.14)*h;Y+=2.3*max(0,step)}
      }
      if(n==='punch'&&key==='golem'){Y=5*w-4*h;roll=.33*h-.19*w;X=-4-4*h;tilt=-.21*w+.17*h;Z=6*h}
      if(n==='punch'&&key==='blackunit'){X=-4*w+10*h;Z=4+13*h;Y=6*w-5*h}
      if(n==='counter'&&key==='twinblade'){roll=-.56*w+.64*r;X=-1.3*w-4*r;Z=7+7*r;bend=0}
      if(key==='ninjamaster'&&(n==='cut'||n==='counter')){
        const arm=n==='cut'?1:-1;roll=arm*(-.41*w+.77*h);Z=10+arm*2;X=arm*(2*w-4*h);
        tilt=.07*swing;yaw=.15*arm*thrust;bend=0;
      }
      if(n==='cut'&&key==='twinblade'){roll=.69*h-.18*w;X=-8*h;Y=4+h}
      if(n==='cut'&&key==='skel3'){roll=.77*h-.34*w;X=-3*h;Y=3*w}
      if(n==='cut'&&key==='demonblade'){X+=8*h;roll=.34*w+.72*h}
      if(n==='heave'&&key==='sleeper'){roll=.81*w+1.21*h;X=10*h;Y=4*w+5*h;Z=12}
      if(n==='heave'&&key==='skyvalk'){roll=.78*w+.33*h;Y=8*w-5*h;Z=11}
      if(n==='guard'&&key==='shieldrider'){X=-5*w+3*h;Y=5*w;tilt=-.2*w+.07*h}
      if(n==='guard'&&key==='paladin'){X=-3*w+4*h;roll=.12*w-.17*h}
      if(n==='jab'&&key==='goblin'){X=9*h-4*w;Y=4*w+h;Z=8*hold}
      if(n==='jab'&&key==='skeletons'){X=2*w-5*h;Y=-2*h+3*w;Z=7;roll=.32*w-.2*h}
      if(n==='jab'&&key==='miasma'){X=-5*thrust;Y=5*w;roll*=.61}
      if(n==='lance'&&key==='spearimp'){X=12*h-5*w;Y=3*w;roll=.23*w-.09*h;Z=5}
      if(n==='lance'&&key==='trident'){X=-8*h+4*w;roll=.33*w-.23*h;Y=3*w;tilt=.06*h;Z=9}
      if(n==='lance'&&key==='interceptor'){X=-10*h+3*w;Y=2*w;roll=-.16*w+.17*h;Z=6}
      if(n==='lance'&&key==='fairies'){X=8*h-3*w;roll=.2*w-.12*h;Z=7}
      if(n==='lance'&&key==='dragonrider'){X=-8*h+3*w;Y=4*w;roll=-.125*w+.36*h;Z=7}
      if(n==='shard'&&key==='bomb'){X=-9*h+beat;Y=16*h;roll=-.27*thrust}
      if(n==='horn'&&key==='commander'){roll=-.31*p+.22*hold;Y=-4*p+2*w;X=3*h}
      if(n==='barrel'&&key==='scoutunit'){Y=4*h;X=-8*h;Z=-10*h;roll=.24*w-.2*h}
      if(n==='barrel'&&key==='heavymech'){X=idx===1?8*h:8*r;tilt=.13*w-.09*h;roll=-.11*w+.1*h}
      if(n==='barrel'&&key==='gunner'){X=7*h-2*w;Y=-6*h+4*w;roll=-.24*w+.14*h}
      if(key==='sorcerer'&&(n==='punch'||n==='counter')){
        const dir=n==='punch'?-1:1;
        Y=5*w-1*h+max(0,dir*step)*2;X=dir*(1.5*w-1.2*h);roll=dir*(.19*w-.12*h);tilt=-.22*w;Z=7;
      }
      if(n==='paw'&&key==='harpy'){Y=4*w-5*h;X=-5*h;roll=.16*thrust;bend=0}
      if(n==='paw'&&key==='tigers'){X=-2*thrust-2*stride;roll=.12*w-.16*h;Z=3;Y=2*w-2*h}
      if(n==='paw'&&key==='wolves'){X=3*thrust-4*stride;Y=4*max(0,step)+3*w;roll=.27*stride+.15*w-.26*h}
      if(n==='wing'||n==='pinion'){
        if(key==='dragon'||key==='skyvalk'){tilt*=.72;bend*=.72;curl*=.65}
        if(key==='phoenix'){curl+=.21*sin(flight-1.2);Y+=3*sin(flight-.79)}
        if(key==='harpies'||key==='harpy'){roll+=.12*h;tilt*=.81;Y+=4*h}
      }
      if(n==='bite'&&key==='kraken'){roll=.13*wave+.28*w-.41*h;X=9*h-3*w;Y=7*w-6*h;Z=3}
      if(n==='orb'&&(key==='arkprincess'||key==='chargemage')){
        X=4*w-6*h;Y=5*w-2*h+beat;roll=.15*wave;zoom=.79+.28*w-.12*h;Z=5;
      }
      if(n==='book'){roll=.18*beat+.34*w-.26*h;Y=5*w+beat;X=key==='necro'?2*w:4*thrust}
      if(n==='bird'&&(key==='lovegoddess'||key==='snowhealer')){X=s*(5*h+5*r);Y=8*h+4*r;tilt=.38*h;bend=.18*beat}
      if(n==='pendant'&&key==='soulchooser'){roll=.073*sin(3*t)+.105*thrust;bend=0;twist=0;Y=4*w-3*h;X=1.3*beat;tilt=.07*wave}
      if(n==='pendant'&&key==='siren'){roll=.14*beat-.38*h;X=-9*h;Y=4*w-7*h;twist=0;bend=0}
      if(n==='staff'){
        if(key==='spiritgirl'){tilt=.12*wave;roll=.21*w-.25*h;X=3*h;Y=3*w-3*h}
        if(key==='snowhealer'){roll=-.14*w+.2*h;X=-2*h;Y=3*w-2*h}
        if(key==='summoner'){roll=.48*w-.54*h;Y=5*w-6*h;X=2*h}
        if(key==='bride'){roll=.3*w-.39*h;tilt=.17*h;X=-6*h}
        if(key==='nightwitch'){X=2*h;Y=5*w;roll=.23*w-.33*h}
        if(key==='beauty'){roll=.19*w-.21*h;Y=3*w;X=3*h}
        if(key==='crimsonqueen'){roll=-.14*w+.24*h;X=3*w-6*h;Y=3*w+1.8*beat}
      }
      if(key==='demonblade'&&n==='spirit'){Y=7*w-2*h;X=9*h-3*w;tilt=-.3*w;roll=-.2*h}
      if(key==='nightqueen'&&n==='doll'){Y=7*w+2*beat;X=6*h;roll=.22*w-.37*h;zoom=.96+.15*w}
      if(key==='underking'||key==='priestess'){
        if(n==='counter'||n==='staff'){roll=(n==='staff'?1:-1)*(.39*w-.24*h);Y=5*w-2*h;X=(n==='staff'?1:-1)*4*h}
      }
      if(key==='deathmage'&&n==='staff'){Y=2.4*beat+4*w;roll=.24*w-.21*h}
      if(key==='selkie'&&n==='spray'){Y=-3*beat+4*h;X=-3*wave;tilt=-.15*wave}
      if(key==='flagmaiden'&&n==='staff'){X=6*h;Y=6*w-2*h}
      if(key==='songmaid'&&n==='staff'){X=-7*h;roll=-.26*w+.36*h;Y=4*w}
      if(n==='bow'&&key==='watch'){yaw=-.13*w;roll=.22*w-.16*h;X=2*h-1*w;Y=2*w;Z=3}
      if(n==='lid'){tilt=-.13*hold;roll=.107*hold;Y=0;Z=1}
      if(n==='orb'&&key==='doomtower'){yaw=.14*sin(t*2.6);tilt=.09*beat;roll=.49*w-.31*h;zoom=1+.075*w}
      if(n==='muzzle'){X=0;Y=-2.6*h+1.3*w;tilt=.065*w-.16*h;zoom=1+.095*w-.075*h;Z=9}
      if(n==='shard'&&key==='magtower'){zoom=.98+.04*w+.06*h;Y=.75*beat+.9*h;roll=.047*sin(19*t)}
      if(n==='spray'&&key==='mermtower'){tilt=.05*wave;twist=0;Y=-1.2*beat;X=0;bend=0;zoom=.94+.16*h}
      if(n==='drop'&&key==='blesstower'){zoom=.89+.15*hold;Y=-2.8*(.5+.5*sin(t*9));X=.66*wave;Z=3}
      if(n==='stream'){tilt=.026*wave;Y=1.6*sin(t*7+idx);roll=.024*cos(5*t);bend=.038*wave}
      if(n==='lens'){yaw=.24*wave+.58*w-.49*h;roll=.08*beat+.38*w-.37*h}
      if(n==='snout'){X=-1.8*h;Y=3*w-4*h;roll=.12*w-.11*h;Z=6}
      if(n==='paw'&&key==='wolftower'){X=1.6*w-2.8*h;roll=.14*w-.08*h;bend=0;Y=2.6*w;Z=4}
      if(n==='pike'){X=6*h-2*w;Y=1.6*w-2*h;roll=.11*w-.08*h;Z=5}
      if(n==='hem'){X=1.8*stride;roll=.045*stride;tilt=.12*step;bend=.18*stride-.12*h;curl=.18*beat}
      if(n==='pan'){roll=-.1*wave+.13*thrust;Y=4*h-3*w;Z=4}
      if(n==='staff'&&key==='beauty'){roll=.32*w-.49*h;Y=3*w-6*h;X=4*h;Z=6}
      if(n==='orb'&&key==='doomtower'){Y=.75*beat+1.6*w;yaw=.23*wave+.3*h;roll=.37*w-.24*h;Z=5}
      if(key==='wartower'&&n==='banner'){roll=.14*wave+.1*w-.13*h;bend=.24*sin(5*t-1);curl=.36*wave;tilt=.24*wave}
      if(n==='orb'&&key==='chargemage'){Y=3*w-1.4*h;X=2*w-3*h;zoom=.98+.06*w;roll=.17*wave}
      if(spell&&idx){
        const a=arc*PI,up=q-.42;
        if(n==='meteor'){X=-up*21;Y=-up*28;roll=-.56*q;tilt=.39*arc}
        if(n==='bolt'||n==='storm'){Y=key==='healarrow'?up*23:-up*18;X=1.85*sin(q*8);yaw=.21*sin(a)}
        if(n==='vapor'||n==='blaze'||n==='rise'||n==='flare'){Y=up*(n==='rise'?19:12);tilt=.24*arc;roll=.09*sin(q*5);bend=.17*cos(q*6)}
        if(n==='rift'){yaw=.09*arc;X=key==='portal'?-7*arc:4*arc;Y=key==='portal'?0:5*up;Z=8*arc;zoom=.86+.21*arc}
        if(n==='gale'){yaw=.14*sin(q*6);Y=8*up;twist=.16*sin(q*6-1);X=6*sin(q*7);roll=.15*sin(8*q)}
        if(n==='glint'){roll=-.18*q;tilt=.12*arc;Y=7*up;Z=3+5*arc}
        if(key==='gust'){roll=-.19*arc;X=8-23*q;Y=4*sin(q*10)}
        if(key==='fireball'){zoom=1.07-.98*ease((q-.405)/.21);Y=20-49*ease(q/.48);X=12-30*ease(q/.48);roll=-.59*q;Z=6}
        if(key==='healarrow'){
          const side=idx===1?0:idx===2?-1:1,fall=ease((q-.053*(idx-1))/.36);
          Y=29-31*fall;X=side*8*(1-fall);tilt=.07*arc;roll=side*.1*(1-fall);
          zoom=1-.91*ease((q-.36-.052*(idx-1))/.165);Z=7;
        }
        if(key==='judgement'){zoom=.99+.05*ease(q/.28);Y=4-7*ease(q/.31);Z=4;X=0;roll=-.13*arc}
        if(key==='thunder'){Y=12-17*ease(q/.38);X=2*sin(q*47);roll=.054*sin(q*53)}
        if(key==='poison'){zoom=.73+.39*arc;Y=23*up;roll=.22*sin(q*10)}
        if(key==='flamepillar'){zoom=.6+.5*ease(q/.35);tilt=.22*sin(q*13);Y=11*up}
        if(key==='hellfire'){roll=(idx===1?1:-1)*.063*sin(12*q);Y=2*sin(14*q+idx);X=idx===1?1:-1;bend=.071*wave;zoom=1+.08*arc}
        if(key==='seal'){roll=-.94*ease(q/.48)+.48*ease((q-.48)/.34);Y=0;zoom=.92+.24*arc;Z=5}
        if(key==='portal'){X=-3.5*arc;Y=1.8*arc;zoom=.99+.14*ease(q/.42);Z=9}
        if(key==='impcall'){
          const pop=ease((q-.086*(3-idx))/.29);
          Y=-11*(1-pop)+2*wave;X=idx===1?5*arc:idx===2?-3*arc:0;
          zoom=.07+.96*pop;roll=(idx===2?-1:1)*(.56*(1-pop)+.06*wave);Z=8;
        }
        if(key==='bonerite'){const rise=ease((q-(idx===2?.1:0))/.38);Y=8*(rise-1);X=0;roll=(idx===1?1:-1)*.13*(1-rise);zoom=.91+.1*rise}
        if(key==='whirlwind'){X=2.1*sin(q*13);Y=2*arc;roll=.047*sin(q*10);twist=.46*sin(8*q-1);bend=.06*cos(12*q)}
        if(key==='gust'){X=-4*ease(q/.51);Y=2*sin(8*q);roll=-.075*arc;twist=.21*sin(q*12)}
      }
      if(spell&&!idx&&key==='thunder'){tilt=-.37*ease((q-.3)/.16);roll=-.13*ease((q-.31)/.18);Y=-4*ease((q-.32)/.17)}
      if(spell&&!idx&&key==='flamepillar'){Y=7*sin(PI*ease((q-.2)/.41));roll=.12*sin(9*q)}

      if(n==='rubble'||n==='split'){
        const dir=n==='rubble'?-1:1;
        const shock=ease((q-.24)/.27);
        X=dir*(10*shock-4);Y=4*sin(PI*shock);roll=-dir*.23*shock;
      }
      if(n==='hoof'){
        // Front pair travels in a staggered canter; rear fetlocks fold
        // beneath the body before the next propulsive stroke.
        const cycle=phase+[0,2.6,5.28,.18,1.32][idx-1];
        const swing=p*sin(cycle),high=p*max(0,cos(cycle));
        roll=(idx===2?.34:.41)*swing+.14*w-.18*h;
        bend=-.46*high;tilt=.18*swing;Y=6*high+1.6*step;X=1.5*swing;Z=idx===2?-2:2;
      }
      if(n==='shard'&&key==='shadow'){
        const delay=idx*.085,drive=ease((h-delay)/(.97-delay)),launch=drive+.42*r;
        const angle=[0,.14,.35,-.41,.51][idx];
        X=launch*(14+idx)+beat;Y=launch*angle*23+3*w;
        roll=angle+launch*3.24;tilt=.54*wave;yaw=.49*step;Z=10;zoom=.9+.11*drive;
      }
      if(n==='spark'&&key==='judgement'){
        const arc=ease((q-.14)/.18);
        zoom=.01+.99*arc;roll=.05*sin(q*42);Y=0;X=0;Z=8;
      }
      if(n==='legR'&&key==='commander'){roll=-.38*p+.18*stride;Y=-6*p+2*step;X=-3*p}
      if(n==='orb'&&key==='arkprincess'){
        X=-2.8*h;Y=4.5*w+.5*beat;roll=.1*wave;zoom=.97+.13*w;Z=3;
      }
      if(n==='paw'&&key==='tigers'){X=-1.4*thrust;Y=1.3*step;roll=.12*stride-.13*h;bend=0}
      if(leg&&key==='tigers'){roll*=.52;Y*=.52;bend*=.52}
      if(leg&&key==='goblin'){curl*=.49;bend*=.46;roll+=.085*stride}
      if(n==='stride'&&key==='interceptor'){roll=.27*stride-.14*w;Y=3*step;tilt=.14*swing;bend=.25*step}
      if(n==='spray'&&key==='interceptor'){X=1.7*beat;Y=2*wave;roll=.063*wave;bend=.08*beat}
      if(n==='wolfleg'){roll=-.41*stride-.19*w;Y=4*max(0,-step);X=-3*stride}
      if(n==='swing'){X=4*stride;roll=.29*stride+.22*w-.18*h;Y=6*max(0,-step)}
      if(n==='kneel'){roll=-.086*step-.18*w+.16*h;Y=7*p+1.5*beat+2*w;Z=3*hold}
      if(n==='shackle'){
        parent=skin.subarray(32,48);
        roll=-.23*w+.18*h;Z=2;
      }
      if(n==='spirit'&&key==='summoner'){roll=.17*wave;X=4*beat;Y=3*wave+5*w;Z=4}
      if(n==='orb'&&key==='deathmage'){Y=4*sin(4*t+idx*2.1)+5*w;X=6*cos(4*t+idx*2.1)+7*h;Z=4*wave}
      if(n==='glint'&&key==='ward'){roll=.12-.29*ease(q/.37)+.18*ease((q-.37)/.22);X=-7+10*ease(q/.42);Z=8}
      if(n==='staff'&&key==='snowhealer'){roll=-.08*w+.11*h;Y=0;X=0;Z=4}
      if(n==='wing'&&key==='harpy'){roll=.54*wave;tilt=.53*wave;curl=.48*sin(flight-.98)}
      if(key==='mermaid'&&(n==='staff'||n==='tail')){roll*=.67;X*=.56;Y*=.66;bend*=.59}
      if(key==='dragon'&&n==='wing'){roll*=.73;tilt*=.82;Y=2*wave}
      if(key==='spearimp'&&n==='lance'){roll=.23*w-.11*h;X=s*(11*h-4*w);Y=4*w-2*h;Z=7}
      if(n==='bow'&&!structure){roll=-.12*s*w+.15*s*p;X=s*(3*w-2*h);Y=3*w;Z=5}
      if(n==='bow'&&key==='moonhunter'){X*=.47;roll*=.59;Y*=.63}
      if(n==='draw'){
        X=s*(9-12*w+1.2*h);Y=2*w-1;roll=s*.08*p;Z=5;
      }
      // Apply the final articulations at the contact point, after the shared gait.
      if(n==='vow'){
        const sign=x<0?-1:1,ankle=sin(phase+sign*1.57)*p;
        Y=1.65*ankle+1.2*w-1.6*h;
        X=-sign*(1.9*p+.9*w);Z=sign*step*3;
        roll=sign*(.085*step+.06*w-.09*h);tilt=.1*ankle;curl=-.25*ankle;bend=-.1*ankle;
      }
      if(n==='kneel'&&key==='beauty'){
        Y=1.6*p+step+1.5*w-1.4*h;X=-1.2*step;tilt=.08*stride;
        roll=.038*step-.09*w+.12*h;Z=.8*hold;curl=-.07*stride;
      }
      if(key==='beauty'&&n==='staff'){roll=.14*w-.21*h;X=1.8*h;Y=1.7*w-2.2*h+step}
      if(n==='hem'&&(key==='priestess'||key==='beauty')){
        const sway=sin(phase-.76)*p;
        roll=.074*sway;tilt=.11*step;Y=1.5*abs(sway);X=2*sway;
        bend=.13*sin(phase-1.3)*p+.044*beat;curl=.1*stride;
      }
      if(n==='lock'){tilt=-.08*step+.14*w;roll=.06*stride+.05*beat;curl=.21*step-.12*r;twist=.12*beat;Y=1.1*beat}
      if(n==='wheat'){roll=-.085*step-.17*w+.11*r;bend=.18*sin(phase-1.1)*p+.17*h;Y=2*abs(step);tilt=.1*beat}
      if(n==='cut'&&key==='harvestblade'){roll=.23*w-.41*h-.15*r;X=-4*w+7*h;Y=5*w-4*h-2*r;yaw=.24*w-.17*h}
      if(n==='cut'&&key==='whiteunit'){roll=.19*p+.33*w-.85*h-.32*r;X=-4*w+6*h;Y=2*w-4*h;Z=7+4*h}
      if(n==='club'&&key==='oneeye'){roll=.16*w-.57*h-.14*r;X=13*h+6*r;Y=2*w-4*h;Z=7+5*h}
      if(n==='heave'&&key==='sleeper'){roll=.38*p+.78*w+1.42*h+.36*r;Y=5*p+4*w+5*h;X=7*h-3*p}
      if(n==='jab'&&key==='goblin'){bend=.12*stride+.17*w-.12*h;tilt=-.17*w+.12*h}
      if(n==='punch'&&key==='golem'){roll=.24*h-.13*w;X=-2*w-5*h;Y=4*w-6*h;tilt=-.14*w+.18*h}
      if(n==='punch'&&key==='earthgiant'){X=-6*h;roll=.54*h-.24*w;Y=3*w-6*h;Z=3+4*h;bend=0}
      if(n==='lance'&&key==='fairies'){X=11*h-3.5*w;Y=5*w-3*h;roll=.24*w-.18*h;bend=-.12*w+.1*r}
      if(n==='paw'&&key==='tigers'){roll=.06*stride+.105*w-.13*h;X=-1.8*thrust;Y=1.32*step+1.7*w-1.2*h;Z=3*h}
      if(key==='sorcerer'&&(n==='punch'||n==='counter')){
        const reach=(n==='punch'?1:-1);
        X=reach*3.3*stride+1.3*w;Y=4*p+5.2*max(0,reach*step)+6*w-1.3*h;
        tilt=-.33*w-.19*p;roll=reach*(.14*w-.08*h+.13*stride);bend=.12*step;
      }
      if(key==='songmaid'&&n==='staff'){X=-3*w+3*h;Y=2*w-1.8*h;roll=-.23*w+.18*h+.083*r;twist=.1*beat}
      if(key==='songmaid'&&n==='book'){X=1.3*beat;roll=.055*beat+.086*w-.06*h;Y=.6*beat+.9*h}
      if(key==='commander'&&n==='horn'){X=.94*h;Y=-2.8*p+.61*w;roll=-.14*p+.084*hold}
      if(key==='heavymech'&&n==='barrel'){
        const kick=idx===1?h:state.f.settle??h;
        X=(idx===1?7:5.6)*kick-1.7*r;Y=-2*kick;Z=-6*kick;
        tilt=.08*w-.12*kick;roll=-.086*w+.05*kick+.03*r;
      }
      if(key==='gunner'&&n==='barrel'){roll=-.16*w+.10*h;X=6*h-1.6*w;Y=2.4*w-3*h;Z=-5*h}
      if(n==='wing'||n==='pinion'){
        const late=sin(flight-1.03),side=x<0?-1:1;
        curl+=.16*late-.09*h;twist+=side*.1*sin(flight-.52);
        bend+=side*.07*(late-wave);Z+=2.45*sin(flight-.24);
      }
      if(n==='bite'&&key==='kraken'){roll*=.68;X*=.61;Y*=.58;tilt=.16*w-.12*h}
      if(n==='tail'&&key==='mermaid'){tilt*=.64;X*=.55;bend=.12*sin(flight-1.2)}
      if(n==='spray'&&key==='mermtower'){zoom=1;Y=.7*beat+2.5*h;curl=.14*w-.19*h;tilt=.05*wave}
      if(n==='bow'&&key==='watch'){
        const aim=state.f.heading??-.4;
        const stretch=clip(w+h+.34*r);
        roll=(-Math.atan2(sin(aim),max(.01,abs(cos(aim))))-.42)*stretch*.68;
        yaw=-.19*stretch;X=-1.4*h+2.5*w;Y=2*w;Z=7+2*h;
      }
      if(n==='shaft'){
        const a=state.f.heading??PI,dir=cos(a),rise=-sin(a);
        const load=clip(1.19*w+1.15*h+.65*r),run=(13-idx)*h+3*r;
        X=run*dir+2*w;Y=run*rise+1.5*(2-idx)*h;Z=8;
        roll=-Math.atan2(rise,max(.025,abs(dir)))*load;
        yaw=(dir>0?PI:0)*load;
        zoom=1-.46*h-.19*r;
      }
      if(structure){
        const recoil=state.f.settle??h;
        if(n==='lid'){tilt=-.79*hold;roll=.16*w+.26*h;X=-1.4*w;Y=3.1*h;Z=1.8*hold}
        if(n==='pike'){roll=.17*w-.27*recoil;X=3.6*recoil-1.9*w;Y=1.1*w-1.9*recoil;Z=4}
        if(n==='lance'){roll=.29*w-.17*h;Y=2.3*w;X=5*h-1.8*r;Z=3.6*h}
        if(n==='snout'){tilt=.22*w-.16*h;X=1.3*w-4.7*h;Y=4*w-2*h+1.1*r;roll=.23*w-.15*h;Z=6}
        if(n==='paw'){X=1.1*w-3.3*recoil;Y=1.5*w+1.8*r;roll=.26*w-.22*recoil;bend=.09*r}
        if(n==='muzzle'){tilt=.14*w-.12*h;zoom=1+.042*w-.062*h;Z=7-6*recoil;Y=.65*w-1.9*recoil+.5*r}
        if(n==='petal'||n==='counter'){const sign=n==='petal'?1:-1;twist=sign*(.18*beat-.25*recoil);bend=sign*(.18*r+.17*w);Y+=sign*1.6*wave}
        if(n==='lens'){yaw=.19*wave+.36*w-.26*h;roll=.06*beat+.36*w-.23*recoil;Y=1.5*w+.7*r}
        if(n==='shard'){roll=.022*sin(t*13);Y=.61*beat+2.1*w-1.37*recoil;zoom=1+.03*h}
        if(n==='stream'){Y=1.85*sin(t*5+idx*1.83)+1.4*recoil;curl=.13*sin(t*5.5+idx-1)}
        if(n==='banner'){curl=.36*sin(4*t-.92)+.19*recoil;bend=.31*sin(t*4-1.2)-.12*r}
        if(n==='orb'){zoom=1;yaw=.19*wave+.16*w;tilt=.09*beat;roll=.24*w-.14*recoil+.046*r}
        if(n==='drop'){const fall=(t*1.28)%1;Y=4.4-9*fall*fall;X=.23*beat;zoom=.25+.75*sin(PI*fall);Z=2.2*fall}
      }
      if(spell){
        const fall=ease(q/.32),tail=ease((q-.4)/.55);
        if(key==='thunder'&&n==='bolt'){Y=4.2-6*fall;X=.72*sin(q*32);yaw=.06*sin(q*21);roll=.034*sin(25*q)}
        if(key==='bigthunder'&&n==='bolt'){Y=4-6*fall;X=.46*sin(34*q);roll=.052*sin(23*q);yaw=.04*tail}
        if(key==='healarrow'&&idx){
          // Each tip meets the heart. Stagger the shafts by mass and
          // leave them planted; don't shrink the arrow halfway to impact.
          const dir=idx===1?0:idx===2?-1:1;
          const height=1-ease((q-.034*(idx-1))/.26);
          X=dir*.91*height;Y=1.8*height-.34*sin(PI*fall);
          zoom=1;tilt=.024*arc;yaw=0;roll=dir*.04*height;Z=4;
        }
        if(key==='impcall'&&idx){const jump=ease((q-.053*(3-idx))/.32);zoom=.93+.07*jump;X*=.28;Y*=.38;roll*=.37;bend=.06*wave}
        if(key==='judgement'&&n==='spark'){zoom=.79+.21*ease(q/.102);roll=.024*sin(q*22);Y=-.77;Z=5}
        if(key==='judgement'&&n==='storm'){Y=1.4-1.6*fall;roll=-.045*arc;zoom=1;yaw=-.03*arc}
        if(key==='gust'&&n==='gale'){twist=.22*sin(q*8);Y=2.25*sin(9*q);bend=.08*sin(10*q);X=-3.5*fall}
        if(key==='hellfire'&&idx){zoom=1;Y=6.3*arc-2.1*tail;curl=.22*sin(9*q+idx);bend=.13*wave}
        if(key==='whirlwind'&&idx){yaw=.23*sin(10*q);tilt=-.09*arc;twist=.44*sin(q*10-1.2);bend=.12*sin(q*11-.6)}
        if(key==='portal'&&idx){zoom=1+.05*fall;Y=1.15*arc;X=-2.5*arc;Z=13*fall;twist=.11*arc}
        if(key==='ward'&&idx){roll=.035-.14*fall+.105*tail;X=-2.3+3*fall;Y=1.9*arc;Z=4.7*arc;tilt=.115*arc}
        if(key==='seal'&&idx){roll=-.4*fall+.4*tail;zoom=1+.033*arc;X=0;Y=0;Z=3}
        if(key==='flamepillar'&&idx){zoom=.88+.13*fall;Y=-13+19*fall;twist=.13*sin(q*9);tilt=.1*sin(q*11)}
        if(key==='bonerite'&&idx){roll*=.68;Y*=1.46;tilt=-.14*arc;roll+=.12*ease((q-idx*.11)/.25);Z=(idx===1?4:7)*arc}
        if(key==='poison'&&idx){roll=.12*sin(q*7);Y=19*(q-.42);curl=.15*sin(8*q-1.2);zoom=.84+.19*arc}
        if(key==='fireball'&&idx){Y=4-19*ease(q/.24);X=3-15*ease(q/.24);zoom=1-.83*ease((q-.41)/.31);tilt=.24*fall}
      }
      // During recovery the leading foot stays down until the hips
      // have crossed the supporting leg. Arms clear the torso on the way out.
      if(n==='cut'&&key==='knight'){
        roll+=.08*w-.19*h-.09*r;X-=3.2*h;Z+=4*h;tilt-=.14*r;
      }
      if(key==='goblin'&&n==='counter'){X=-.8*step;Y=1.4*step;roll=.083*stride+.05*h;tilt=.06*stride;yaw=0;bend=0}
      if(key==='goblin'&&n==='jab'){X=3.8*h-1.7*w;Y=.94*w-.59*h;roll=.08*w-.08*h-.04*r;Z=4;yaw=.12*stride;bend=.08*thrust}
      if(key==='skeletons'&&n==='jab'){X=4*w-11*h-2.5*r;Y=-3*h+2*w;roll=.22*w+.26*h;Z=9}
      if(key==='skel3'&&n==='cut'){roll=.94*h-.29*w+.15*r;X=-8*h+2*w;Y=5*w-3*h;Z=9}
      if(key==='valkyrie'&&n==='cut'){roll=.31*w+.16*h-.08*r;X=7.4*h-4*w;Y=6*w+4.1*h;Z=9+10*h;yaw=-.37*w+.53*h-.19*r}
      if(key==='valkyrie'&&n==='guard'){roll=.25*w-.12*h;Y=3*w-1.5*h;Z=4+6*w-2*h}
      if(key==='mermaid'&&n==='tail'){X=0;Y=.55*beat;Z=0;roll=.025*wave;bend=.04*wave;tilt=.05*wave;curl=.074*beat}
      if(key==='mermaid'&&n==='staff'){X=1.8*w-5.1*h;Y=4.3*w+1.1*h;Z=5;roll=-.1*w+.20*h}
      if(key==='kraken'&&n==='spray'){roll=0;Y=0;X=0;Z=0;tilt=0;twist=0;bend=.035*wave;curl=.06*wave}
      if(key==='kraken'&&n==='jaw'){roll=-.24*w+.54*h;X=3.8*h-2*w;Y=5*w-2*h;Z=4;tilt=.14*w-.22*h}
      if(key==='rider'&&n==='lance'){X=-7.5*h+2*w;Y=3.7*w+2.7*h;roll=.02*w+.047*h;Z=7}
      if(key==='spearimp'&&n==='lance'){
        const gone=ease((state.f.releaseAge??2)/.045)*(1-ease(((state.f.releaseAge??2)-.29)/.22));
        roll=.38*w-.12*h+.41*gone;X=s*(8*h-4*w);Y=6*w-1.75*h;
        // Grip retracts separately after the projectile leaves.
        Z=6;zoom=1-.98*gone;
      }
      if(key==='wolves'&&n==='paw'){X=6.8*thrust-6*stride;Y=5.3*max(0,step)+5*w-2*h;roll=.36*stride+.23*w-.36*h;bend=-.27*step}
      if(key==='wolves'&&n==='wolfleg'){X=5.6*stride;Y=4.5*max(0,-step);roll=-.37*stride+.09*thrust}
      if(key==='mandrake'&&n==='tail'){bend=-.26*stride;roll=.16*step;Y=2.1*abs(stride);curl=.18*step}
      if(key==='trident'&&n==='lance'){roll=.18*w-.12*h;X=-11*h+4*w;Y=3.7*w+1.3*h;tilt=.11*h;Z=8}
      if(key==='brute'&&n==='club'){roll=.49*h-.18*w+.19*r;X=4.8*h;Y=3.6*w-3*h;tilt=.09*w-.12*h}
      if(key==='ironwall'&&n==='club'){roll=.91*h-.17*w+.28*r;X=-8*h;Y=4*w-5*h+2*r;Z=15;tilt=.14*w-.17*h}
      if(key==='twinblade'&&n==='cut'){roll=.88*h-.04*w;X=-5*h;Y=2+3*w-12*h;Z=10}
      if(key==='twinblade'&&n==='counter'){roll=-.99*h-.49*r;Y=13*h+3*r;X=-4*h;Z=12}
      if(key==='chained'&&n==='flail'){twist=.24*w-.43*r;tilt=-.16*w+.31*h;bend=.18*(state.f.upper-w)+.16*r;Y=7*w-3*h}
      if(key==='gunner'&&n==='barrel'){X+=.68*abs(step);Y+=.44*step}
      if(key==='underking'&&(n==='staff'||n==='counter')){Z=6+3*h;tilt=.13*w-.22*h;Y+=1.48*step}
      if(key==='nightqueen'&&n==='doll'){yaw*=.35;tilt*=.48;roll=-.11*w+.23*h;Y=6*w+1.6*beat;X=5*h;zoom=1}
      if(key==='blackunit'&&n==='punch'){X=10.7*h-3*w;Y=6*w-4*h;Z=6+6*h;roll=.18*w-.28*h}
      if(key==='redmech'&&n==='punch'){roll=-.21*w+.49*h;X=5*w-7*h;Z=7;tilt=.13*thrust}
      if(key==='chargemage'&&n==='orb'){zoom=1+.047*w-.045*h;Z=5+7*h;X=.35*w-.56*h;Y=.58*w+.4*beat;tilt=.05*wave;roll=.03*wave}
      if(key==='snowhealer'&&n==='staff'){roll=-.13*w+.14*h;Y=3*w-1.7*h;Z=3.5}
      if(key==='beamdrake'&&(n==='pinion'||n==='wing')){roll=.19*wave;Y=2.65*wave;tilt=.48*wave;curl=.24*sin(flight-1.2)}
      if(n==='vow'||n==='kneel'){
        // The kneeling escorts materialize for the benediction, at rest.
        const rise=ease((1-p-.04)/.86);
        Y=Y*rise-y*(1-rise);Z-=4*(1-rise);
        zoom=.001+.999*rise;tilt+=.34*(1-rise);
        if(n==='kneel')roll+=.089*rise*h;
      }
      if(key==='beauty'&&n==='staff'){X=2.1*h-2.3*p;Y=1.8*w-1.6*p;roll=-.33*p+.14*w-.15*h;Z=6}
      if(n==='hem'&&(key==='beauty'||key==='priestess'||key==='underking')){
        X+=2.5*stride;Y=2.1*max(0,step);bend+=.16*stride;curl+=.23*step;
      }
      if(key==='commander'&&n==='horn'){tilt=.085*w-.056*r}
      if(key==='oneeye'&&n==='club'){roll=.09*w-.42*h-.09*r;X=14*h+6*r;Y=2.7*w+1.9*h;Z=10}
      if(key==='earthgiant'&&n==='punch'){roll=.58*h-.18*w;X=-7*h;Y=4*w-8.2*h;Z=4+7*h}
      if(key==='whiteunit'&&n==='cut'){roll=.18*p+.28*w-.73*h+.075*r;Y=5*w-1.7*h+2.4*r;X=7*h-3.1*r;Z=8+.8*r}
      if(n==='hoof'){const foot=phase+[0,2.1,4.16,.36,3.42][idx-1];X=3.6*p*sin(foot);Y=5*p*max(0,cos(foot));roll=.34*p*sin(foot)+.08*w-.11*h;bend=-.33*max(0,cos(foot))*p}
      if(leg&&key==='tigers'){X*=.33;Y*=.32;roll*=.56;tilt*=.48;bend*=.48}
      if(leg&&p<.98&&!mount&&key!=='tigers'){
        const fore=left?s<0:s>0;
        X+=s*(fore?2.8:-1.2)*(h-.3*w)*(1-p);Y+=fore?0:.92*w;
        roll+=s*(fore?.107:-.13)*thrust;
      }
      // A release and a follow-through share an anchor, not a time curve.
      const follow=state.f.settle??h;
      const flex=state.f.upper??w;
      if(n==='bow'&&key==='archer'){X+=s*1.45*flex;roll+=s*.071*follow;Z+=1.6*flex}
      if(n==='draw'&&key==='archer'){X-=s*3.2*flex;Y+=1.37*r;Z+=2.1*follow}
      if(n==='draw'&&key==='ranger'){X-=s*4.3*flex;Y+=1.1*r;roll+=s*.12*r}
      if(n==='draw'&&key==='moonhunter'){X-=s*2.7*flex;Y-=1.7*follow;Z+=2.6*r}
      if(n==='shard'&&key==='bomb'){X+=1.2*step;tilt=.14*step-.11*h;roll+=.12*stride}
      if(n==='bite'&&key==='dragon'){Y+=4.6*flex-2.8*h;tilt=.21*flex-.18*h;Z=6+3*follow}
      if(n==='paw'&&key==='harpy'){Y+=3.35*w-2.8*follow;tilt=.11*flex-.28*h;Z+=3*follow}
      if(n==='pinion'&&key==='harpies'){curl+=.26*sin(flight-1.4);twist-=.14*r;Y+=2.7*flex}
      if(n==='lance'&&key==='fairies'){tilt=.16*flex-.28*h;Z+=4.3*follow}
      if(n==='staff'&&key==='nightwitch'){Y+=2.35*flex-2.64*follow;roll+=.17*r;twist=.12*beat}
      if(n==='stride'&&key==='wargoddess'){X=-4.1*stride;Y=6.5*max(0,step);roll=-.32*stride-.16*w+.08*h;bend=.19*step}
      if(n==='staff'&&key==='necro'){Y+=2.83*flex-1.8*follow;Z+=4*h;roll+=.09*r}
      if(n==='pendant'&&key==='siren'){roll+=.25*sin(t*3.1-.8)+.17*r;Y+=2*flex;twist=.18*wave}
      if(n==='jab'&&key==='shadow'){X+=s*5.9*thrust;Y+=3.6*w-1.4*h;roll+=.11*flex-.19*follow}
      if(n==='counter'&&key==='ninjamaster'){roll+=.29*r+.19*(h-follow);X-=4.3*follow;Y-=3.8*r;Z+=3.9*follow}
      if(n==='spray'&&key==='selkie'){Y=.87*beat+1.38*follow;X=-.68*wave;roll=.04*wave;bend=.061*step}
      if(n==='lance'&&key==='shieldrider'){X-=4.3*thrust;Y+=2.3*flex;Z+=4.1*h}
      if(n==='bite'&&key==='firedrake'){X=.81*h-.34*w;Y=1.16*flex-1.13*follow;roll=.038*flex-.049*follow;tilt=.04*w-.045*h;Z=5}
      if(n==='staff'&&key==='crimsonqueen'){X+=1.7*flex-3.3*h;roll+=.11*r;Z=4.8+4*follow}
      if(n==='orb'&&key==='deathmage'){const a=t*3.45+(idx-1)*2.094;X=6*cos(a)+6.5*h;Y=6*sin(a)+3*flex;Z=4*cos(a)}
      if(n==='stride'&&key==='interceptor'){X=3.6*stride;Y=4.6*max(0,step);roll=.36*stride-.22*flex+.12*h}
      if(n==='staff'&&key==='spiritgirl'){X+=s*3.1*thrust;Y+=2.53*flex;tilt=.12*w-.24*follow}
      if(n==='cut'&&key==='paladin'){X=s*1.3*h;Y=.71*flex-.24*follow;roll=-.24*w+.51*h+.16*r;Z=6;tilt=.12*thrust;yaw=.09*thrust}
      if(n==='ear'&&key==='pigpal'){tilt=.32*stride-.34*flex+.15*r;bend=.2*sin(phase-.8)*p;Y+=1.2*step}
      if(n==='bite'&&key==='dragonking'){X+=s*3.3*follow;Y+=3.5*flex-2.5*h;tilt=.18*w-.2*h;Z+=3.8*follow}
      if(n==='bird'&&key==='lovegoddess'){X+=s*2.8*r;Y+=2.6*flex+1.4*sin(t*4.1);tilt=.31*follow-.12*r}
      if(n==='heave'&&key==='skyvalk'){X+=s*4.1*thrust;Y+=1.6*flex-3.3*follow;roll+=.12*w-.19*follow}
      if(n==='spirit'&&key==='summoner'){Y+=2.8*cos(t*4.5-.56)+3*follow;Z=5+3*flex;roll+=.14*r}
      if(n==='jab'&&key==='miasma'){X-=3.1*thrust;tilt=.16*flex-.21*follow;Y+=1.8*w-2.1*h}
      if(n==='banner'&&key==='flagmaiden'){curl=.23*sin(4.5*t-.89)+.2*r;bend=.13*step-.28*follow;Z=4}
      if(n==='staff'&&key==='bride'){Y+=3*flex-2.06*h;tilt=.27*follow-.11*r;Z+=3*h}
      if(n==='barrel'&&key==='scoutunit'){X=-4.6*h+2*r;Y=2.1*follow;tilt=.12*w-.13*h;roll=-.09*w+.07*h}
      if(n==='lance'&&key==='dragonrider'){
        // Rigid spear. The shank bridges the sub-pixel gap between head and grip.
        const grip=combine(spine,frame(x,y,z,.04*thrust,0,-.11*w+.17*h+.037*r,-1.5*h,1.5*w,4));
        const from=[-.32*W/d,.865*H/d,6],dx=.218*W/d,dy=-.128*H/d;
        const shaft=frame(...from,0,0,Math.atan2(dy,dx));
        shaft[0]=dx;shaft[1]=dy;shaft[12]=from[0];shaft[13]=from[1];shaft[14]=from[2];
        skin.set(grip,idx*32);skin.set(grip,idx*32+16);
        skin.set(combine(grip,shaft),parts.length*32);continue;
      }
      if(n==='tail'&&key==='songmaid'){bend=.21*sin(flight-.6)+.11*r;twist=.18*wave;X*=.64;Y*=.68}
      if(n==='pan'&&key==='soulchooser'){roll=.096*sin(t*3.8-.64)+.092*r;Y=3.3*follow-3*flex;tilt=.074*wave}
      if(n==='cut'&&key==='crimsonblade'){X+=s*4*thrust;Y+=2.23*flex-2.56*h;roll+=.11*r;Z=8.6}
      if(key==='whitemech'&&n==='cloth'){
        roll=.026*wave;tilt=.064*step;X=0;Y=0;Z=-1;
        bend=.06*sin(flight-.83);twist=.08*wave;curl=.12*stride;
      }
      if(n==='lance'&&key==='whitemech'){X=1.1*thrust;Y=1.2*w-.8*h;roll=.055*w-.11*h+.035*r;Z=6;tilt=.09*step;yaw=.08*thrust}
      if(n==='cut'&&key==='demonblade'){X+=s*2.8*thrust;Y+=2.86*w-2.37*h;roll+=.08*r;Z=8.2}
      if(n==='orb'&&key==='arkprincess'){X-=3.3*follow;Y+=1.8*flex-.88*r;Z+=3.4*h;zoom=1+.055*flex-.21*h}
      if(lag&&/cut|guard|staff|punch|lance|club|bow|draw|paw|banner|heave/.test(n))yaw-=lag*.74;
      if(leg&&key==='whiteunit'&&p<.99){
        const brace=ease(1-p);
        roll+=(left?.62:-.67)*brace;X+=(left?2.4:-2.1)*brace;
        Y+=brace*(left?1.1:-1.2);bend+=s*(left?.12:-.14)*brace;
      }
      if(leg&&key==='shieldrider'){
        X=(left?-1:1)*2.4*p;Y=5*max(0,(left?1:-1)*step);Z=4*stride;
        roll=(left?-.09:.09)*p+.08*stride;tilt=(left?1:-1)*.35*stride;bend=-.16*step;
      }
      if(leg&&key==='tigers'){
        // Keep the thigh attached to the turning hip during both claw strikes.
        parent=spine;X=(left?-1:1)*stride;Y=2.9*max(0,(left?1:-1)*step);
        roll=(left?.17:-.17)*stride;tilt=.20*step;bend=.17*max(0,step);
      }
      if(leg&&b.sole!==undefined&&b.ankle&&p>.002&&key!=='shieldrider'&&key!=='tigers'){
        const [hip,knee,ankle]=gaitSolve(b,key,style,s,phase,p,hold,front,elevation,step,thrust,state.f.reach||3,{roll,bend,X,Y});
        skin.set(hip,idx*32);skin.set(knee,idx*32+16);skin.set(ankle,b.sole*16);
        continue;
      }
      if(key==='heavymech'&&n==='barrel'){
        yaw=.24+.77*angle;
        Z=21+7*crossing;X=(idx===1?1:-1)*2+X*cos(angle);
        roll=cos(angle)*(idx===1?-.285:-.216)+roll*.62;
        tilt=-.19*crossing;
        Y+=idx===1?3:-1;
      }
      const main=combine(parent,frame(x,y,z,tilt,yaw,roll,X,Y,Z,zoom));
      const end=combine(main,frame(x+dx*.45,y+dy*.45,z,curl,twist,bend));
      skin.set(main,idx*32);skin.set(end,idx*32+16);
      if(b.sole!==undefined)skin.set(end,b.sole*16);
    }
    if(archery[key]){
      const [upper,lower,serve]=archery[key],offset=parts.length*2;
      function follow(n,[u,v]){
        const i=parts.findIndex(p=>p.name===n)*32,ax=(u-50)*W/d,ay=(100-v)*H/d;
        return [ax*skin[i]+ay*skin[i+4]+skin[i+12],ax*skin[i+1]+ay*skin[i+5]+skin[i+13],15];
      }
      function shaft(i,a,b){
        const dx=b[0]-a[0],dy=b[1]-a[1],l=max(.01,hypot(dx,dy));
        skin.set([dx,dy,0,0,-dy/l,dx/l,0,0,0,0,1,0,...a,1],i*16);
      }
      const top=follow('bow',upper),bottom=follow('bow',lower),hand=follow('draw',serve);
      const mid=top.map((v,i)=>(v+bottom[i])*.5);
      const pull=ease(w+.025);
      const nock=mid.map((v,i)=>v+(hand[i]-v)*pull);
      shaft(offset,top,nock);shaft(offset+1,nock,bottom);
      const tail=[nock[0],nock[1],w>.09?18:-240];
      const tip=[tail[0]+s*44,tail[1]+(key==='archer'?14:6),tail[2]];
      shaft(offset+2,tail,tip);shaft(offset+3,tip,[tip[0]+6*s,tip[1]+1,tip[2]]);
    }
    return root;
  }
  const aliases={rideronfoot:'interceptor',skel1:'skel3',spirit:'fairies',demon:'goblin',demonform:'demonblade'};
  const source=k=>aliases[k]||k;
  function load(key){
    key=source(key);
    if(!prog||!poses[key]||cache.has(key))return;
    if(loading.has(key))return loading.get(key);
    const img=new Image(),generation=epoch;
    img.decoding='async';img.src=figureTexture(key);
    const legs=key==='skeletons'?new Image():null;
    if(legs)legs.src=figureTexture('skel3');
    const ready=Promise.all([img.decode(),legs?.decode()]).then(()=>{
      if(!prog||generation!==epoch)return;
      const figures=(members[key]||[null]).map((_,i)=>construct(img,key,i,legs));
      cache.set(key,figures);
    }).catch(err=>console.warn('Sculpt unavailable',key,err)).finally(()=>{if(loading.get(key)===ready)loading.delete(key)});
    loading.set(key,ready);return ready;
  }
  function dispose(mesh){
    gl.deleteVertexArray(mesh.vao);gl.deleteBuffer(mesh.vbo);gl.deleteBuffer(mesh.ibo);gl.deleteTexture(mesh.texture);
  }
  async function warm(deck){
    const keep=new Set(deck.map(source));
    for(const key of keep){
      const c=CARDS[key],s=c?.stats;
      for(const child of [c?.summon?.key,s?.summon?.key,s?.deathSummon?.key,s?.transform]){
        if(child)keep.add(source(child));
      }
    }
    for(const [k,models] of cache)if(!keep.has(k)){models.forEach(dispose);cache.delete(k)}
    const order=[...keep];
    async function lane(){
      while(order.length){await load(order.shift());if(order.length)await new Promise(r=>setTimeout(r,0))}
    }
    await Promise.all([lane(),lane(),lane()]);
  }
  function push(slot,key,state,index=0){
    const k=source(key),variants=cache.get(k);
    if(!prog)return false;
    if(!variants){load(k);return false}
    queue.push({model:variants[index%variants.length]||variants[0],slot,state});
    return true;
  }
  // Position and falloff are authored in the original atlas. The highlights
  // therefore follow the actual weapon, magical focus or emitter as it moves.
  const light={
    cannon:[.5,.45,8,1,.47,.13],watch:[.82,.19,10,1,.74,.31],skeltower:[.52,.32,4,.74,.28,1],
    mandratower:[.44,.36,4,.93,.74,.17],speartower:[.7,.14,4,.96,.68,.25],wolftower:[.38,.6,8,1,.36,.09],
    mermtower:[.5,.52,3,.07,.85,.98],hextower:[.5,.21,5,.67,.12,1],magtower:[.5,.1,3,.13,.74,1],
    wartower:[.59,.2,5,1,.71,.22],doomtower:[.5,.26,4,1,.15,.03],blesstower:[.7,.66,4,.15,.88,1],
    redtower:[.44,.44,3,1,.09,.02],fireball:[.37,.65,3,1,.51,.17],thunder:[.48,.41,2,.29,.78,1],
    bigthunder:[.49,.7,2,1,.79,.3],poison:[.47,.67,3,.58,.12,.96],gust:[.37,.5,3,.29,1,.51],
    impcall:[.44,.84,3,1,.25,.91],hellfire:[.51,.69,2,1,.24,.01],whirlwind:[.52,.6,2,.31,.65,1],
    bonerite:[.49,.64,2,.12,1,.59],healarrow:[.5,.68,3,1,.49,.74],judgement:[.28,.84,2,1,.78,.41],
    portal:[.5,.54,3,.58,.17,1],ward:[.34,.42,3,1,.78,.24],flamepillar:[.51,.86,3,1,.21,.02],
    seal:[.51,.47,4,.79,.23,1],arkprincess:[.25,.24,5,.18,.69,1],chargemage:[.21,.67,4,.57,.22,1],
    deathmage:[.77,.15,4,.83,.24,1],mermaid:[.29,.28,6,.17,.69,.97],firedrake:[.88,.25,5,1,.38,.07],
    dragonking:[.68,.44,4,.95,.39,.1],phoenix:[.52,.33,3,.97,.37,.12],crimsonblade:[.27,.63,4,1,.08,.23],
    underking:[.58,.52,5,.61,.09,1],crimsonqueen:[.14,.28,4,1,.37,.09],shadow:[.81,.58,6,.47,.16,.95]
  };
  function render(cols,rows){
    if(!queue.length||!prog)return;
    gl.useProgram(prog);gl.activeTexture(gl.TEXTURE0);
    for(const {model,slot,state} of queue){
      const root=pose(model,state);
      const focus=light[model.key];
      if(focus){
        const [x,y,k,r,g,b]=focus,{wind,hit,beat}=state.f;
        const flash=state.spell!=null?(model.key==='judgement'?.35:.26)*sin(PI*ease((state.spell-.13)/.54)):.16*wind+.63*hit;
        gl.uniform4f(u[3],r,g,b,.055+.041*beat+flash);gl.uniform4f(u[4],x,y,k,k);
      }else gl.uniform4f(u[3],0,0,0,0);
      gl.uniformMatrix4fv(u[0],false,model.skin);gl.uniformMatrix4fv(u[1],false,root);
      gl.uniform4f(u[2],(2*(slot%cols)+1)/cols-1,1-(2*Math.floor(slot/cols)+1)/rows,1/(100*cols),1/(100*rows));
      gl.bindTexture(gl.TEXTURE_2D,model.texture);
      gl.bindVertexArray(model.vao);
      gl.drawElements(gl.TRIANGLES,model.count,gl.UNSIGNED_SHORT,0);
    }
    queue.length=0;
  }
  return {warm,render,push,begin(){queue.length=0},ready:key=>cache.has(source(key))};
}
