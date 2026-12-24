'use strict';
// The upper palette is a guide to volume, not a stencil. Work with the
// existing ridges, painted folds and cut-out alpha at each location.
function cutRelief(data,w,h,key){
  const size=w*h, depth=new Float32Array(size),focus=new Float32Array(size);
  const reflection=new Float32Array(size), temper=new Float32Array(size);
  for(const [type,cx,cy,aw,ah,angle=0] of contours[key]){
    const a=angle*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
    const rx=aw*w/100,ry=ah*h/100,X=cx*w/100,Y=cy*h/100;
    const width=Math.abs(rx*co)+Math.abs(ry*si),height=Math.abs(rx*si)+Math.abs(ry*co);
    const start=Math.max(0,Math.floor(X-width)),stop=Math.min(w,Math.ceil(X+width));
    const bottom=Math.min(h,Math.ceil(Y+height));
    for(let y=Math.max(0,Math.floor(Y-height));y<bottom;y++)for(let x=start;x<stop;x++){
      const p=y*w+x,i=4*p;
      if(!data[i+3])continue;
      const dx=x+.5-X,dy=y+.5-Y;
      const u=(co*dx+si*dy)/rx,v=(co*dy-si*dx)/ry,d=u*u+v*v;
      if(d>=1)continue;
      const z=Math.sqrt(1-d),fall=(1-d)*(1-d)*(1+2*d);
      const l=(data[i]*.235+data[i+1]*.65+data[i+2]*.115)/255;
      if(type==='D'){depth[p]-=.4*fall;temper[p]+=fall;continue}
      if(type==='C'){depth[p]-=.11*fall;temper[p]+=1.15*fall;focus[p]+=.7*fall;continue}
      if(type==='E'||type==='B'){
        depth[p]+=fall*(type==='E'?.32:.21);
        focus[p]+=fall;
        reflection[p]+=type==='E'?.34*fall*(.27+l):.06*fall;
        continue;
      }
      if(type==='J'){
        const face=Math.floor(8*(Math.atan2(v,u)+Math.PI)/(2*Math.PI))%8;
        const f=[.81,.93,.72,.56,.63,.31,.48,.59][face];
        const metal=d>.62, spec=Math.max(0,1-9*((u+.26)**2+(v+.33)**2));
        const gold=[245,182,75],gem=key==='seal'?[233,42,21]:[67,180,255];
        for(let j=0;j<3;j++)data[i+j]=(metal?gold[j]*(1.1-v*.44):gem[j]*f)+spec*205;
        temper[p]=1;continue;
      }
      const skin=type==='F', steel=type==='M', glass=type==='G';
      const side=(u*co-v*si)*.44+(u*si+v*co)*.89;
      // Bevel, terminator, and reflected studio strip on the convex cap.
      const r=Math.max(0,1-((v+.29+.16*u-.26*u*u)/(steel?.27:.42))**2);
      const spot=Math.max(0,1-4*(u+.24)**2-14*(v+.32)**2);
      const metal=steel||glass;
      const fresnel=Math.max(0,1-8*Math.abs(z-.35))*Math.max(0,side);
      const spec=r*(1-u*u)*(metal?.48:.37)+spot*.49+fresnel*(glass?.79:.31);
      focus[p]+=fall*(skin?1.45:.72);
      if(skin)temper[p]+=.75*fall;
      depth[p]+=fall*(skin?.13:.084)-side*z*z*(skin?.17:.35);
      reflection[p]+=skin?.042*spot:spec*clamp(z*1.4)*(.32+.68*clamp(l*2.7))*(1-.7*clamp((l-.69)*3));
    }
  }
  // Multi-scale relief: crisp recessed details at full scale and a second,
  // wider occlusion pass to keep the contact between forms legible at 80px.
  const stride=w+1;
  const sums=new Float32Array(stride*(h+1)), coverage=new Float32Array(sums.length);
  for(let y=0;y<h;y++){
    let l=0,n=0;
    for(let x=0;x<w;x++){
      const p=(y+1)*stride+x+1,i=(y*w+x)*4,a=data[i+3]/255;
      n+=a;l+=a*(data[i]*.235+data[i+1]*.65+data[i+2]*.115);
      sums[p]=sums[p-stride]+l;coverage[p]=coverage[p-stride]+n;
    }
  }
  function mean(x,y,r){
    const x1=Math.max(x-r,0),x2=Math.min(x+r+1,w),y1=Math.max(y-r,0)*stride,y2=Math.min(y+r+1,h)*stride;
    return (sums[y2+x2]-sums[y1+x2]-sums[y2+x1]+sums[y1+x1])/
      Math.max(.1,coverage[y2+x2]-coverage[y1+x2]-coverage[y2+x1]+coverage[y1+x1]);
  }
  const step=Math.max(2,Math.round(Math.min(w,h)/80));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=y*w+x,i=4*p;
    if(data[i+3]<4)continue;
    const l=data[i]*.235+data[i+1]*.65+data[i+2]*.115;
    const fine=mean(x,y,1),mid=mean(x,y,step),far=mean(x,y,step*3);
    const f=clamp(focus[p]),curve=depth[p];
    const detail=(l-fine)*(.21+.28*f)+(fine-mid)*(.19+.34*f)+(mid-far)*(.15+.24*f);
    const tone=clamp(l/255),lift=curve>0?(1-tone)*(.38+tone):tone*(1.16-.36*tone);
    const shade=255*lift*curve+Math.min(32,Math.max(-30,detail))*(1-Math.abs(tone-.5)*.9);
    for(let c=0;c<3;c++){
      const v=data[i+c];
      data[i+c]=v+shade*(.48+.52*(v+26)/(l+26))*(shade>0?clamp((267-v)/49):clamp(v/45));
    }
  }
  return {reflection,temper};
}
