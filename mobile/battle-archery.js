(() => {
  'use strict';

  // Landmarks are in the original artwork's pixel coordinates. The line
  // segments identify the painted string and shaft to remove from the rig.
  const bows={
    archer:{
      arm:[[89,74,111,69,143,59],[65,76,45,86,75,75]],
      upper:[[106,10],[108,2],[119,4],[153,25],[166,57],[156,64],[139,61],[132,39],[114,18]],
      lower:[[138,56],[151,55],[162,75],[161,97],[140,115],[128,123],[119,121],[132,112],[144,93],[148,77]],
      tips:[[111,8],[131,118]], arrow:[[74,75],[164,48]], rest:[1,-5],
      nock:[.17,.33], draw:[.34,.82], drawLength:79, shaft:87, carry:.61, follow:.25, tint:['#d8bd8a','#fff0c3','#d7d9d7'],
    },
    ranger:{
      arm:[[86,86,110,80,144,67],[66,85,44,97,78,94]],
      upper:[[76,1],[97,1],[115,11],[114,18],[154,40],[160,63],[149,70],[135,55],[130,44],[92,23],[72,17]],
      lower:[[134,60],[152,61],[159,81],[164,99],[152,114],[141,129],[114,144],[108,139],[125,121],[135,108],[147,92],[144,76]],
      tips:[[82,5],[116,140]], arrow:[[78,94],[161,55]], rest:[2,-4],
      nock:[.10,.25], draw:[.26,.69], drawLength:73, shaft:87, carry:.43, follow:.19, tint:['#b4bf83','#f8e9a4','#f2e7cb'],
    },
    moonhunter:{
      arm:[[94,62,119,49,153,36],[76,57,53,66,91,56]],
      upper:[[116,0],[145,0],[164,12],[172,30],[161,43],[145,46],[146,29],[139,18],[121,16]],
      lower:[[143,34],[165,31],[177,45],[172,69],[158,89],[148,103],[128,110],[126,104],[142,91],[153,73],[155,55],[147,44]],
      tips:[[126,7],[131,106]], arrow:[[88,56],[182,22]], rest:[-1,-4],
      nock:[.19,.34], draw:[.35,.86], drawLength:85, shaft:95, carry:.50, follow:.35, tint:['#b4bedc','#f0ddff','#fbecdc'],
    },
  };
  const clamp=(v,low=0,high=1)=>Math.max(low,Math.min(high,v));
  const smooth=v=>{const q=clamp(v);return q*q*(3-2*q);};
  const pt=(x,y)=>({x,y});
  const add=(a,b)=>pt(a.x+b.x,a.y+b.y);
  const sub=(a,b)=>pt(a.x-b.x,a.y-b.y);
  const scale=(a,f)=>pt(a.x*f,a.y*f);
  const size=a=>Math.hypot(a.x,a.y);
  const angle=a=>Math.atan2(a.y,a.x);
  const rot=(a,t)=>pt(a.x*Math.cos(t)-a.y*Math.sin(t),a.x*Math.sin(t)+a.y*Math.cos(t));
  const mix=(a,b,t)=>pt(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  const axis=t=>pt(Math.cos(t),Math.sin(t));

  const has=key=>Object.hasOwn(bows,key);

  function cleanArtwork(image,marks){
    const surface=document.createElement('canvas');
    const mask=document.createElement('canvas');
    surface.width=mask.width=image.naturalWidth;
    surface.height=mask.height=image.naturalHeight;
    const ctx=surface.getContext('2d',{willReadFrequently:true});
    const erase=mask.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(image,0,0);
    const stroke=(points,width)=>{
      erase.lineWidth=width;erase.lineCap='round';erase.beginPath();
      points.forEach(([x,y],index)=>index?erase.lineTo(x,y):erase.moveTo(x,y));
      erase.stroke();
    };
    for(const [points,width] of marks)stroke(points,width);
    const w=surface.width,h=surface.height;
    const bitmap=ctx.getImageData(0,0,w,h),old=bitmap.data.slice();
    const covered=erase.getImageData(0,0,w,h).data;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const i=(y*w+x)*4;
      if(!covered[i+3]||!old[i+3])continue;
      let best=Infinity,pair=null;
      for(const [dx,dy] of [[0,1],[1,0],[1,1],[1,-1]]){
        let a,b;
        for(let d=2;d<=7;d++){
          if(x-d*dx<0||x+d*dx>=w||y-d*dy<0||y-d*dy>=h||y+d*dy<0||y+d*dy>=h)break;
          const prev=((y-d*dy)*w+x-d*dx)*4,next=((y+d*dy)*w+x+d*dx)*4;
          if(a===undefined&&covered[prev+3]<16&&old[prev+3]>155)a=prev;
          if(b===undefined&&covered[next+3]<16&&old[next+3]>155)b=next;
          if(a!==undefined&&b!==undefined){
            const distance=Math.abs(old[a]-old[b])+Math.abs(old[a+1]-old[b+1])+Math.abs(old[a+2]-old[b+2])+d*12;
            if(distance<best){best=distance;pair=[a,b];}
            break;
          }
        }
      }
      if(!pair||best>155){bitmap.data[i+3]=0;continue;}
      for(let c=0;c<4;c++)bitmap.data[i+c]=(old[pair[0]+c]+old[pair[1]+c])*.5;
    }
    ctx.putImageData(bitmap,0,0);
    return surface;
  }

  function prepare(key,image,body,cut){
    const profile=bows[key],tip=profile.arrow[1],rear=profile.arrow[0];
    const headRear=mix(pt(...rear),pt(...tip),.875);
    const source=cleanArtwork(image,[
      [[profile.tips[0],rear,profile.tips[1]],3.3],
      [profile.arrow,4],
      [[[headRear.x,headRear.y],tip],8],
    ]);
    const width=image.naturalWidth,height=image.naturalHeight;
    body.clearRect(0,0,width,height);
    body.drawImage(source,0,0);
    const arms=profile.arm.map(([sx,sy,ex,ey,wx,wy],index)=>{
      const shoulder=pt(sx,sy),elbow=pt(ex,ey),hand=pt(wx,wy),reach=index?12:10;
      const strip=(start,end,span)=>{
        const unit=scale(sub(end,start),1/Math.max(1,size(sub(end,start))));
        const side=pt(-unit.y*span,unit.x*span), front=add(end,scale(unit,span*.44));
        return [add(start,scale(side,.82)),add(front,side),sub(front,side),sub(start,scale(side,.82))];
      };
      // End each arm inside its hand. The two rotations overlap at the elbow.
      const upper=cut(source,body,shoulder,elbow,reach,strip(shoulder,elbow,reach),.74);
      const lower=cut(source,body,elbow,hand,reach,strip(elbow,add(hand,pt(3,0)),reach*.91),.59);
      return {shoulder,elbow,hand,upper,lower};
    });
    const grip=arms[0].hand;
    const limbs=profile.tips.map((tip,index)=>cut(source,body,grip,pt(...tip),2.4,
      (index?profile.lower:profile.upper).map(coords=>pt(...coords)),.1));
    return {profile,arms,limbs,grip};
  }

  function duration(key){return bows[key]?.follow??.25;}

  function timing(profile,entity,cue,t){
    if(cue){
      const p=clamp(cue.progress);
      return {raise:smooth(p/.48),nock:smooth((p-profile.nock[0])/(profile.nock[1]-profile.nock[0])),
        draw:smooth((p-profile.draw[0])/(profile.draw[1]-profile.draw[0])),release:0,cue:true};
    }
    const age=t-(entity.attackPose?.at??-10);
    const follow=age>=0&&age<profile.follow?1-smooth((age-.042)/(profile.follow-.042)):0;
    const tension=age>=0&&age<.075?1-smooth(age/.075):0;
    return {raise:follow,nock:follow,draw:tension,release:follow*(1-tension),age,follow,cue:false};
  }

  function bodyPose(key,entity,cue,t){
    const p=timing(bows[key],entity,cue,t);
    return {rotation:0,reach:.045*p.raise-.054*p.draw,body:.018*p.raise+.012*p.draw,air:0,
      tilt:-.061*p.draw+.031*p.release,brace:p.raise*.93,rearBrace:p.raise*.87,
      stepLift:0,rearLift:0};
  }

  function pose(rig,entity,cue,time,flip,walk){
    const {profile,arms,limbs,grip}=rig;
    const phase=timing(profile,entity,cue,time);
    const aim=cue?.angle??entity.attackPose?.angle??-.29*flip;
    const heading=Math.atan2(Math.sin(aim),Math.abs(Math.cos(aim)));
    const drawAngle=clamp(heading,-1.09,.70);
    const shaftAngle=angle(sub(pt(...profile.arrow[1]),pt(...profile.arrow[0])));
    const rest=entity.key==='archer'?.34:entity.key==='ranger'?-.12:.07;
    const turn=(drawAngle-shaftAngle)*phase.raise+(profile.carry+rest)*(1-phase.raise);
    const pace=entity.motionState?.pace??0;
    const roll=(1-phase.raise)*Math.sin((entity.motionState?.stride??0)+.25)*pace*.073;
    // With the elbow bent, cradle the bow close to the ribs and keep the
    // string hand low. The active shot still uses the full forward extension.
    const walking=walk?.gather??0;
    const elbowSwing=(walk?.elbow??0)*.10;
    const underhand=entity.key==='ranger';
    const fore=add(arms[0].shoulder,rot(scale(sub(grip,arms[0].shoulder),.65+.56*phase.raise-.19*walking),
      turn+roll+elbowSwing+(underhand?.38:.18)*walking));
    const bowAngle=turn+roll+elbowSwing+(underhand?-.24:.23)*walking;
    const stretch=phase.draw;
    const limbTurn=stretch*(underhand?.297:.262);
    const tips=limbs.map((limb,i)=>add(fore,rot(sub(limb.end,grip),bowAngle+(i?limbTurn:-limbTurn))));
    const arrowAngle=shaftAngle+bowAngle;
    const direction=axis(arrowAngle);
    const seat=add(fore,rot(pt(...profile.rest),bowAngle));
    const center=mix(tips[0],tips[1],.5);
    const slack=add(center,scale(direction,phase.release*Math.sin(phase.age*96)*Math.exp(-phase.age*24)*6||0));
    const nockOffset=Math.max(10,(seat.x-center.x)*direction.x+(seat.y-center.y)*direction.y);
    const nock=add(seat,scale(direction,-(nockOffset+(profile.drawLength-nockOffset)*stretch)));
    const rearRest=add(arms[1].shoulder,rot(pt(4+24*walking,32+9*walking),roll-elbowSwing));
    const drawLead=Math.sin(Math.PI*phase.nock);
    const pickup=underhand?pt(-14*drawLead,7*drawLead):pt(-8*drawLead,-14*drawLead);
    let rear=add(mix(rearRest,nock,phase.nock),pickup);
    if(!phase.cue&&phase.follow){
      const cheek=add(seat,scale(direction,-profile.drawLength));
      const follow=add(cheek,pt(-13*smooth(phase.age/.086),Math.min(7,phase.age*28)));
      rear=mix(rearRest,follow,phase.follow);
    }
    return {phase,fore,rear,armTurn:bowAngle,limbTurn,tips,nock,slack,
      arrowAngle};
  }

  function armPose(arm,destination){
    const a=sub(arm.elbow,arm.shoulder),b=sub(arm.hand,arm.elbow);
    const goal=sub(destination,arm.shoulder);
    const A=size(a),B=size(b),D=clamp(size(goal),Math.abs(A-B)+.4,A+B-.4);
    const aim=angle(goal),bend=Math.sign(a.x*b.y-a.y*b.x)||1;
    const first=aim-bend*Math.acos(clamp((A*A+D*D-B*B)/(2*A*D),-1,1));
    const second=angle(sub(scale(axis(aim),D),scale(axis(first),A)));
    const elbow=add(arm.shoulder,scale(axis(first),A));
    const wrist=add(elbow,scale(axis(second),B));
    return {elbow,wrist,shoulderTurn:first-angle(a),elbowTurn:second-angle(b)};
  }

  function drawArm(ctx,arm,destination,drawPart){
    const p=armPose(arm,destination);
    drawPart(ctx,arm.upper,p.shoulderTurn);
    drawPart(ctx,arm.lower,p.elbowTurn,p.elbow.x-arm.elbow.x,p.elbow.y-arm.elbow.y);
    return p.wrist;
  }

  function arrow(ctx,x,y,heading,length,key,pixel=1,alpha=1){
    const colors=bows[key].tint;
    const leaf=key==='ranger',royal=key==='archer';
    const metal=Math.max(pixel*1.5,length*(leaf?.14:.125)),shaft=Math.max(pixel*1.05,length*.043);
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.translate(x,y);ctx.rotate(heading);
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.lineWidth=shaft*2.2;ctx.strokeStyle='#131421';
    ctx.beginPath();ctx.moveTo(-length,0);ctx.lineTo(-metal,0);ctx.stroke();
    ctx.lineWidth=shaft;ctx.strokeStyle=royal?'#f1faff':leaf?'#ffe597':colors[0];ctx.stroke();
    ctx.scale(metal,metal);
    const edge=ctx.createLinearGradient(0,-.64,0,.64);
    edge.addColorStop(0,leaf?'#fff9c0':'#d2f8ff');edge.addColorStop(.44,'#fff');
    edge.addColorStop(.49,leaf?'#a9762b':'#3b5881');edge.addColorStop(1,leaf?'#ffe270':'#a5e6ff');
    ctx.beginPath();ctx.moveTo(.18,0);
    if(leaf){
      ctx.bezierCurveTo(-.33,-.21,-.67,-.91,-1.76,0);
      ctx.bezierCurveTo(-.67,.91,-.33,.21,.18,0);
    }else{
      ctx.lineTo(-1.59,-.67);ctx.lineTo(-1.11,0);ctx.lineTo(-1.59,.67);
    }
    ctx.closePath();ctx.lineWidth=.31;ctx.stroke();ctx.fillStyle=edge;ctx.fill();
    ctx.translate(-length/metal,0);
    for(const d of [-1,1]){
      ctx.beginPath();ctx.moveTo(.08,0);ctx.lineTo(-.42,d*.66);
      ctx.quadraticCurveTo(leaf?1.52:.87,d*(leaf?.96:.64),leaf?2.16:1.57,0);
      ctx.closePath();ctx.stroke();ctx.fillStyle=leaf?'#a6f493':royal?'#7ddfff':colors[1];ctx.fill();
    }
    ctx.restore();
  }

  function paint(ctx,rig,entity,cue,time,flip,drawPart,walk){
    const p=pose(rig,entity,cue,time,flip,walk);
    const {grip,limbs,arms,profile}=rig;
    const wrist=drawArm(ctx,arms[0],p.fore,drawPart);
    const shift=sub(wrist,p.fore);
    limbs.forEach((limb,i)=>drawPart(ctx,limb,p.armTurn+(i?p.limbTurn:-p.limbTurn),wrist.x-grip.x,wrist.y-grip.y));
    const rear=drawArm(ctx,arms[1],p.rear,drawPart);
    const resting=add(p.slack,shift);
    const pull=p.phase.cue?smooth((p.phase.nock-.75)/.25):p.phase.draw;
    const stringPoint=mix(resting,rear,pull);
    ctx.save();
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle='#181924b6';ctx.lineWidth=5;
    const top=add(p.tips[0],shift), bottom=add(p.tips[1],shift);
    if(entity.key==='ranger'||entity.key==='moonhunter'){
      const turn=angle(sub(top,bottom)),dx=Math.sin(turn),dy=-Math.cos(turn);
      for(const tip of [top,bottom]){
        const x=(tip.x+wrist.x)*.5+dx*9,y=(tip.y+wrist.y)*.5+dy*9;
        ctx.beginPath();ctx.moveTo(wrist.x,wrist.y);ctx.quadraticCurveTo(x,y,tip.x,tip.y);
        ctx.lineWidth=9;ctx.strokeStyle='#24130c';ctx.stroke();
        ctx.lineWidth=6;ctx.strokeStyle=entity.key==='moonhunter'?'#d8cdff':'#cdb357';ctx.stroke();
        ctx.lineWidth=2;ctx.strokeStyle='#fff3cb';ctx.stroke();
      }
      ctx.lineWidth=4;ctx.strokeStyle='#21171c';
    }
    ctx.beginPath();ctx.moveTo(top.x,top.y);ctx.lineTo(stringPoint.x,stringPoint.y);
    ctx.lineTo(bottom.x,bottom.y);ctx.stroke();
    ctx.strokeStyle=profile.tint[2];ctx.lineWidth=p.phase.draw>.5?2.6:2;
    ctx.stroke();
    if(p.phase.cue&&p.phase.nock>.74){
      const tip=add(rear,scale(axis(p.arrowAngle),profile.shaft));
      const tension=smooth((p.phase.nock-.74)/.25);
      arrow(ctx,tip.x,tip.y,p.arrowAngle,profile.shaft,entity.key,4,tension);
      if(tension>.12){
        const gleam=ctx.createRadialGradient(tip.x,tip.y,0,tip.x,tip.y,13);
        gleam.addColorStop(0,'#ffffde');gleam.addColorStop(.3,profile.tint[2]);gleam.addColorStop(1,'#ffd78300');
        ctx.globalAlpha*=tension*.94;ctx.globalCompositeOperation='screen';
        ctx.fillStyle=gleam;ctx.fillRect(tip.x-14,tip.y-14,28,28);
      }
    }
    ctx.restore();
  }

  function launch(rig,entity,cue,time,flip){
    // Compute the release from the fully drawn pose. Rendering uses the same
    // nocking point and aim, so the physical arrow leaves the hand on the hit.
    const full={angle:cue?.angle??entity.attackPose?.angle,progress:1};
    const p=pose(rig,entity,full,time,flip);
    const direction=axis(p.arrowAngle);
    const wrist=armPose(rig.arms[1],p.rear).wrist;
    return {point:add(wrist,scale(direction,rig.profile.shaft)),axis:direction,shaft:rig.profile.shaft};
  }

  window.BattleArchery=Object.freeze({has,prepare,paint,launch,bodyPose,duration,arrow,cleanArtwork});
})();

