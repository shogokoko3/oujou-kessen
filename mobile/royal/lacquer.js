// Painted miniatures: bake the lighting, never the pose. Work on a separate
// surface per figure so the open edges of an atlas cannot light the next cell.
'use strict';
importScripts('contours.js?v=130','relief.js?v=129');
const satin = new Set('archer goblin wolves ranger spearimp nightwitch shadow ninjamaster necro beauty pigpal bride tigers mandrake wolftower mandratower'.split(' '));
const steel = new Set('knight ironwall rider interceptor sleeper trident valkyrie wargoddess shieldrider twinblade paladin flagmaiden chained moonhunter heavymech whitemech redmech whiteunit blackunit scoutunit cannon watch redtower hextower gunner commander demonblade crimsonblade'.split(' '));
const jewel = new Set('mermaid bomb selkie kraken siren spiritgirl beamdrake songmaid snowhealer mermtower ward thunder portal whirlwind arkprincess'.split(' '));
const stone = new Set('golem earthgiant skeltower speartower'.split(' '));
const emissive = new Set('fireball bigthunder hellfire flamepillar judgement bonerite impcall poison gust'.split(' '));
const clamp = t => Math.max(0, Math.min(1,t));
// Local light shaping in the sculpture's own UVs. Negative values protect
// the expression or translucent detail, positive ones trace broad ridges.
// Centre, half extents, slope, amount, curvature.
const shaping={
  knight:[[.417,.21,.147,.138,0,-.94],[.302,.31,.105,.036,-.13,.48,2.1],
    [.485,.397,.143,.019,-.11,.34,.5],[.756,.484,.14,.026,-.17,.31,-1.3]],
  archer:[[.55,.36,.067,.083,0,-.94],[.621,.298,.118,.055,.22,-.63,2.4],
    [.636,.275,.087,.014,.18,.89,2.7],[.31,.596,.085,.018,-.31,.35,3],
    [.321,.602,.093,.073,0,-.42],[.692,.31,.058,.034,.18,-.23],
    [.667,.485,.076,.016,.53,.6,2.5],[.645,.769,.104,.021,.28,.56,1.4],
    [.734,.744,.148,.023,.62,.41,-.85],[.155,.44,.081,.019,1.6,.29]],
  golem:[[.27,.215,.135,.032,-.74,.66,1.6],[.55,.085,.104,.023,-.65,.69,1.6],
    [.698,.441,.112,.025,-.23,.73,1.4],[.184,.585,.105,.026,.03,.49,3.1],
    [.235,.743,.124,.029,-.04,.47,1.7],[.817,.785,.096,.03,-.45,.59,2.8]],
  arkprincess:[[.605,.207,.106,.125,0,-.92],[.542,.411,.075,.03,-.53,.72,2.8],
    [.803,.437,.094,.023,.57,.35,3.8]],
  rider:[[.484,.27,.06,.018,-.46,.76,4],[.735,.357,.186,.086,.09,-.26],
    [.294,.367,.153,.082,-.29,-.83,.7],[.27,.359,.09,.013,-.29,.62,.9],
    [.313,.485,.134,.088,-.58,-.96,2.3],[.332,.451,.065,.016,-.44,.84,4.6],
    [.645,.556,.112,.072,.24,-.76],[.204,.61,.068,.014,-.37,.78,1.4],
    [.675,.551,.067,.014,.37,.44,2.3],[.32,.65,.092,.015,-.57,.4]],
  ironwall:[[.565,.203,.056,.015,.03,.82,1.4],[.427,.273,.102,.022,-.18,1.56,4.3],
    [.412,.329,.116,.021,-.15,-.78,3.8],
    [.231,.085,.102,.018,.18,.7,.6],[.573,.481,.08,.024,-.16,.55,2.1]],
  trident:[[.425,.174,.071,.019,-.14,.78,2.5],[.346,.344,.091,.021,-.23,.5,1.7]],
  valkyrie:[[.176,.315,.112,.023,-.85,.77,2.5],[.57,.202,.074,.016,-.69,.8,1.4]],
  shieldrider:[[.765,.236,.13,.024,-.22,.93,2.8],[.591,.121,.042,.02,.24,.84,5.4]],
};

// Filtered relief from the silhouette and painted light. Fine normals shape
// the lacquer, larger normals make a continuous, slightly convex contour.
function light(px,w,h,key,relief){
  const gain=key==='blackunit'?.67:key==='nightqueen'?.78:key==='earthgiant'?.5:steel.has(key)?1.17:jewel.has(key)?.94:stone.has(key)?.75:
    satin.has(key)?.92:emissive.has(key)?.64:1;
  const accents=shaping[key]||[];
  const luminous=emissive.has(key)||key==='ward'||key==='mermaid'||key==='spiritgirl';
  // Model the painted volume at the scale of a shoulder or a fold.
  // Tiny engraved marks must not turn into isolated speckles at hand size.
  const r=Math.max(3,Math.round(Math.min(w,h)/48)), R=Math.round(r*2.5);
  const pad=R*2+2, pitch=w+2*pad;
  const sum=new Float32Array(pitch*(h+2*pad));
  for(let y=0;y<h;y++){
    let row=0;
    for(let x=0;x<w;x++){
      const i=4*(y*w+x),p=(y+pad)*pitch+x+pad;
      row+=px[i+3]/255*(.41+(.235*px[i]+.65*px[i+1]+.115*px[i+2])*.00232);
      sum[p]=sum[p-pitch]+row;
    }
    sum.fill(sum[(y+pad)*pitch+w+pad-1],(y+pad)*pitch+w+pad,(y+pad+1)*pitch);
  }
  for(let n=0;n<pad;n++)sum.copyWithin((h+pad+n)*pitch,(h+pad-1)*pitch,(h+pad)*pitch);
  function average(p,d){
    const u=p-(d+1)*pitch,v=p+d*pitch;
    return (sum[v+d]-sum[v-d-1]-sum[u+d]+sum[u-d-1])/((d*2+1)**2);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(px[i+3]<12){px[i+3]=0;continue}
    const p=(y+pad)*pitch+x+pad;
    const red=px[i],green=px[i+1],blue=px[i+2],l=(red*.235+green*.65+blue*.115)/255;
    const near=average(p,r), far=average(p,R);
    const nx=1.74*(average(p-r,r)-average(p+r,r))+1.27*(average(p-R,R)-average(p+R,R));
    const ny=1.74*(average(p-r*pitch,r)-average(p+r*pitch,r))+1.27*(average(p-R*pitch,R)-average(p+R*pitch,R));
    const inv=1/Math.sqrt(1+nx*nx+ny*ny);
    // Project two studio lights onto the curved varnish. Each one has a
    // soft skirt and a tighter white reflection in the middle.
    const u=nx*inv,v=ny*inv;
    const across=.43*u+.903*v+.385, along=.903*u-.43*v+.125;
    const main=clamp(1-across*across*6.3-along*along*1.35);
    const core=clamp(1-across*across*65-along*along*3.3);
    const side=u-.18*v-.79;
    const strip=clamp(1-14*side*side-1.68*(v+.08)*(v+.08));
    const facing=clamp(1.09-.52*y/h-.19*x/w);
    const warmSkin=red>green&&green>blue&&red-blue>19&&green>red*.57&&blue>red*.35;
    // Leave headroom on white cloth, pale faces and translucent foam.
    const headroom=1-.76*clamp((l-.56)*2.9);
    const smoke=key==='cannon'&&x<w*.52&&y<h*.37&&Math.abs(red-blue)<36;
    let preserve=1,accent=0;
    for(let a=0;a<accents.length;a++){
      const zone=accents[a], dx=x/w-zone[0], tx=dx/zone[2];
      if(Math.abs(tx)>=1)continue;
      const ty=(y/h-zone[1]-zone[4]*dx-(zone[6]||0)*dx*dx)/zone[3];
      const t=clamp(1-tx*tx-ty*ty);
      if(zone[5]<0)preserve*=1+zone[5]*t*(2-t);
      else accent+=zone[5]*t;
    }
    // Keep the front rank readable at deck size, without dimming the blades.
    const back=key==='skeletons'?clamp((.36-y/h)*6)*clamp((y/h-.05)*9)*.62:0;
    const skin=warmSkin?(key==='oneeye'||key==='sorcerer'||key==='nightqueen'?.19:.56):1;
    const polish=gain*skin*headroom*(smoke?.06:1)*preserve*(1-.73*back);
    const plane=clamp(.57+(near-far)*3.5);
    const crest=clamp((l-.26)*3);
    const detail=.25+.75*clamp((l-.055)*2.9);
    // A second, narrower softbox reflects from the raised edges even on
    // dark lacquer. Leave the creases, faces and particle trails alone.
    const edge=clamp(1-63*(v-.22*u+.748)**2-1.64*(u-.16)**2);
    const spec=(.425*main*main+1.17*core+.13*crest*crest)*polish*
      detail*(.56+.44*plane)*(.58+facing*.69);
    const glint=accent*(.71+.29*detail)*headroom;
    const highlight=spec+glint+edge*edge*.75*polish*(.58+.42*detail);
    // A thin grazing reflection carries the body colour. Broad light-blue
    // rims on ivory, skin and velvet make them look like cut paper.
    const rim=strip*strip*(.16+.55*strip*strip)*polish*(.35+.65*detail);
    // A dark reflection just beside the light describes a polished curve.
    // Retain the original artwork underneath, even at high magnification.
    const flag=clamp(1-35*(across-.36)**2-1.5*along*along);
    const shadow=(.135*flag+.13*clamp((far-near)*4))*preserve*(luminous?.2:1)+.41*back;
    const cool=rim>highlight;
    const keep=1-.89*clamp(relief.temper[i/4]);
    const intensity=(highlight+rim)*(luminous?1.05:1.17)*keep-shadow+
      relief.reflection[i/4]*(.48+.52*keep);
    const dark=intensity<0;
    const horse=key==='rider'&&x<w*.414&&y>h*.307&&y<h*.534;
    px[i]=dark?10:cool?147+red*.4:255;
    px[i+1]=dark?16:cool?156+green*.38:horse?226:251;
    px[i+2]=dark?31:cool?176+blue*.31:horse?193:242;
    // Roll the hottest values off gradually; keep the painted engraving.
    const lightAlpha=intensity<.56?intensity:.56+.43*(intensity-.56)/(intensity-.29);
    px[i+3]*=dark?-intensity:horse?lightAlpha*.75:lightAlpha;
  }
}

// Waxed linen catches light along the drawn bow, behind the archer's
// fingers. Keep the grip and the arrow unobscured at hand size.
const bowThreads={
  // The upper strand passes behind the huntress's hair, ending at the nock.
  moonhunter:[[52.1,1.4,61.6,21.4],[22.4,50.6,68,34.1]],
  archer:[[39.2,5.6,50.2,32.7],[18.7,68.8,51.8,46.3]],
  ranger:[[55,6.5,38,28],[38.3,34,67.8,63]]
};
function drawThread(ctx,w,h,key){
  if(!bowThreads[key])return;
  ctx.save();ctx.lineCap='round';
  for(const [a,b,c,d] of bowThreads[key]){
    if(key==='moonhunter')ctx.globalCompositeOperation=b<10?'destination-over':'source-over';
    ctx.beginPath();ctx.moveTo(w*a/100,h*b/100);ctx.lineTo(w*c/100,h*d/100);
    ctx.lineWidth=w*.012;ctx.strokeStyle='#381909e6';ctx.stroke();
    ctx.lineWidth=w*.0065;ctx.strokeStyle='#ffe2a6';ctx.stroke();
  }
  ctx.restore();
}

// Blue enamel on the bridal slippers and on the rider's gauntlets echoes
// the bouquet and plume. Keep the gold piping and studio highlights.
const enamel={
  bride:[[94.4,56.5,6.4,2.9,29],[92.7,66,6.1,3,23]],
  whitemech:[[56.4,21.4,2.8,2.1,-27],[33.6,34,3.1,2.4,-21]]
};
function glazeDetails(px,w,h,key){
  for(const [cx,cy,rx,ry,degrees] of enamel[key]){
    const a=degrees*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
    const dx=Math.ceil(w*(rx+ry)/100),dy=Math.ceil(h*(rx+ry)/100);
    const X=Math.round(w*cx/100),Y=Math.round(h*cy/100);
    for(let y=Math.max(0,Y-dy);y<Math.min(h,Y+dy);y++)
      for(let x=Math.max(0,X-dx);x<Math.min(w,X+dx);x++){
        const i=4*(y*w+x);
        if(!px[i+3])continue;
        const u=(x-X)*100/w,v=(y-Y)*100/h;
        const d=((co*u+si*v)/rx)**2+((co*v-si*u)/ry)**2;
        const l=(px[i]+2*px[i+1]+px[i+2])/4;
        const strength=clamp((1-d)*4)*clamp((249-l)/41);
        px[i]*=1-strength*.80;
        px[i+1]*=1-strength*.62;
        px[i+2]+=strength*(l*.98-px[i+2]);
      }
  }
}

// The dragon's beam is cast in transparent amber. A narrow hot core,
// two edge facets and a spray of crystal splinters meet at the same point.
function castRay(ctx,w,h){
  ctx.save();
  ctx.scale(w/425,h/359);
  const hitX=359,hitY=337;
  function facet(a,b,c,color){
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  ctx.translate(hitX,hitY);
  for(const [x,y,r] of [[-43,-24,6],[-19,-22,4],[3,-49,7],[18,-23,5],[43,-44,6],[40,-12,5],[-47,-5,4],[-18,15,3],[20,12,3]]){
    const tip=[x,y],ridge=[x*.39,y*.34];
    facet([0,1],tip,[ridge[0]-r,ridge[1]+r*.6],'#ef7609');
    facet([0,1],tip,[ridge[0]+r,ridge[1]-r*.6],'#ffbc19');
    facet([0,0],tip,ridge,'#fffad0');
    facet([-3,-2],[3,1],[x*.65,y*.65],'#fffce2');
  }
  ctx.rotate(-Math.atan2(86,204));
  const beam=ctx.createLinearGradient(-8,0,8,0);
  for(const [k,c] of [[0,'#c04c00'],[.13,'#ff9908'],[.34,'#fff599'],[.46,'white'],[.63,'white'],[.82,'#ffe735'],[1,'#fa8205']])beam.addColorStop(k,c);
  ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-6,-220);ctx.lineTo(5,-220);ctx.lineTo(8,0);
  ctx.closePath();ctx.fillStyle=beam;ctx.fill();
  ctx.fillStyle='#fffef3';ctx.fillRect(-1.9,-222,4.5,222);
  const spark=ctx.createRadialGradient(0,0,3,0,0,26);
  spark.addColorStop(0,'white');spark.addColorStop(.37,'#fff6aedb');spark.addColorStop(1,'#ffa11000');
  ctx.fillStyle=spark;ctx.fillRect(-26,-26,52,52);
  ctx.restore();
}

// A bounded, short-lived worker. Complete a sheet before decoding another.
let source=null, sheet='',surface=null,ctx=null;
self.onmessage=async ({data})=>{
  const {key,rect,dimensions}=data;
  const [page,x,y,right,bottom]=rect;
  try{
    if(sheet!==page){
      const response=await fetch('cast-'+page+(page>='Q'?'.png':'.webp'));
      if(!response.ok)throw Error('sheet');
      const next=await createImageBitmap(await response.blob());
      source?.close();source=next;sheet=page;
    }
    const width=right-x,height=bottom-y,scale=Math.min(1,340/Math.max(width,height));
    const w=2*Math.round(width*scale/2),h=2*Math.round(height*scale/2);
    const sx=source.width/dimensions[0],sy=source.height/dimensions[1];
    if(!surface){
      surface=new OffscreenCanvas(w,h);
      ctx=surface.getContext('2d',{willReadFrequently:true});
    }
    // Isolating each figure lets Chrome sample the colour and reflection
    // together instead of minifying an entire multi-character atlas.
    surface.width=w*2;surface.height=h*1.5;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,x*sx,y*sy,width*sx,height*sy,0,0,w,h);
    drawThread(ctx,w,h,key);
    if(key==='beamdrake')castRay(ctx,w,h);
    const image=ctx.getImageData(0,0,w,h);
    if(['W','X','ZA','ZD','ZE','ZF','ZG','ZH'].includes(page)){
      const pixels=image.data;
      const low=page==='W'?169:page==='ZA'?154:page==='ZD'?130:81;
      for(let i=3;i<pixels.length;i+=4)pixels[i]=255*clamp((pixels[i]-low)/(251-low));
    }
    if(enamel[key])glazeDetails(image.data,w,h,key);
    const relief=cutRelief(image.data,w,h,key);
    ctx.putImageData(image,0,0);
    light(image.data,w,h,key,relief);
    ctx.putImageData(image,w,0);
    ctx.drawImage(surface,0,0,w*2,h,0,h,w,h/2);
    const blob=await surface.convertToBlob({type:'image/png'});
    self.postMessage({key,blob});
  }catch{self.postMessage({key,blob:null})}
};
