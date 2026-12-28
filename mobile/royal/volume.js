// Model coordinates: +Y up, +Z towards the camera. The board receives one
// depth-tested atlas for the whole formation, not a GL readback per bone.
function courtStage3D(){
  const sheet=document.createElement('canvas'),types={};
  const layouts=[
    ['pearl',10,[[.01,-1],[.59,-.81],[.95,-.31],[.95,.31],[.59,.81],[.01,1]]],
    ['oval',7,[[.01,-1],[.82,-.58],[1,0],[.82,.58],[.01,1]]],
    ['stone',5,[[.07,-1],[1,-.49],[.86,.52],[.32,1]]],
    ['band',10,[[.03,-1],[1,-.97],[1,.97],[.03,1]]],
    ['mail',9,[[.06,-1],[1,-.96],[.81,.81],[.68,1],[.01,1]]],
    ['horn',7,[[.01,-1],[1,-.96],[.57,.1],[.003,1]]],
    ['blade',4,[[.01,-1],[.78,-.97],[1,.68],[.002,1]]],
    ['block',4,[[.01,-1],[1,-.999],[1,.999],[.01,1]]]
  ];
  for(const [name,n,rows] of layouts){
    const points=[],smooth=name==='oval'||name==='pearl';
    const tri=(p,q,r)=>{
      const a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],d=r[0]-p[0],e=r[1]-p[1],f=r[2]-p[2];
      let X=b*f-c*e,Y=c*d-a*f,Z=a*e-b*d;
      if(p[0]*X+p[1]*Y+p[2]*Z<0){X=-X;Y=-Y;Z=-Z}
      for(const v of [p,q,r])points.push(...v,...(smooth?v:[X,Y,Z]));
    };
    function point(i,j){
      const t=(i+(name==='block'?.5:0)+(name==='stone'?j*.22:0))*Math.PI*2/n;
      const [rad,y]=rows[j],radius=rad*(name==='block'?Math.SQRT2:1);
      return [radius*Math.cos(t),y,radius*Math.sin(t)];
    }
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
      const a=point(i,j-1),b=point(i+1,j-1),c=point(i+1,j),d=point(i,j);
      tri(a,b,c);tri(c,d,a);
    }
    types[name]={verts:new Float32Array(points),data:new Float32Array(2048*17),length:0};
  }
  const gpu=document.createElement('canvas');
  const gl=gpu.getContext('webgl2',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
  let program,uniform,dimension,tile,count,cell,cs,sn,mag,drop,pixels,zbuf,soft,hardware=false;
  const vs=`#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 face;
    layout(location=2) in vec3 center;
    layout(location=3) in vec3 x;
    layout(location=4) in vec3 y;
    layout(location=5) in vec3 z;
    layout(location=6) in vec4 material;
    layout(location=7) in float index;
    uniform vec2 grid;
    out vec3 n;
    out vec3 local;
    out vec4 tint;
    out float altitude;
    void main(){
      vec3 p=center+mat3(x,y,z)*position;
      vec2 slot=vec2(mod(index,grid.x),floor(index/grid.x));
      local=vec3(p.x,p.y*.84-p.z*.5426-40.,p.y*.5426+p.z*.84);
      vec2 screen=(slot+.5+vec2(local.x,-local.y)/200.)/grid;
      gl_Position=vec4(screen.x*2.-1.,1.-2.*screen.y,-local.z/256.,1.);
      n=normalize(x*face.x/dot(x,x)+y*face.y/dot(y,y)+z*face.z/dot(z,z));
      tint=material;altitude=p.y;
    }`;
  const fs=`#version 300 es
    precision highp float;
    in vec3 n;
    in vec3 local;
    in vec4 tint;
    in float altitude;
    out vec4 pixel;
    void main(){
      if(max(abs(local.x),abs(local.y))>99.9)discard;
      vec3 N=normalize(n),V=vec3(0,.5426,.84),L=normalize(vec3(-.59,.81,.53));
      float facing=max(0.,dot(N,V)),m=tint.a;
      float diffuse=max(0.,dot(N,L));
      vec3 light=vec3(.32,.33,.43)+vec3(.84,.78,.68)*diffuse;
      float rim=pow(1.-facing,3.);
      float sun=pow(max(0.,dot(N,normalize(L+V))),mix(10.,52.,m));
      float sky=pow(max(0.,dot(N,normalize(vec3(.73,.38,-.52)))),4.);
      vec3 c=tint.rgb*light*(.77+.23*smoothstep(-2.,55.,altitude));
      c+=mix(vec3(1.),normalize(tint.rgb+.08),.5)*sun*(.11+1.2*m);
      c+=vec3(.57,.76,1.)*sky*(.14+.7*m)+rim*vec3(.29,.24,.20);
      c+=m*vec3(.43,.4,.34)*pow(max(0.,1.-abs(dot(N,vec3(.33,.8,.46))-.32)),32.);
      if(m>1.)c=tint.rgb*1.22+vec3(.24,.23,.2)*facing;
      pixel=vec4(c,1.);
    }`;
  function init(){
    if(!gl||gl.isContextLost())return;
    program=gl.createProgram();
    for(const [kind,code] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(kind);gl.shaderSource(shader,code);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(shader));return}
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    uniform=gl.getUniformLocation(program,'grid');
    for(const mesh of Object.values(types)){
      mesh.vao=gl.createVertexArray();gl.bindVertexArray(mesh.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,mesh.verts,gl.STATIC_DRAW);
      mesh.instances=gl.createBuffer();
      for(let i=0;i<8;i++){
        if(i===2)gl.bindBuffer(gl.ARRAY_BUFFER,mesh.instances);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i===6?4:i===7?1:3,gl.FLOAT,false,i<2?24:68,[0,12,0,12,24,36,48,64][i]);
        if(i>1)gl.vertexAttribDivisor(i,1);
      }
    }
    hardware=true;
  }
  gpu.addEventListener('webglcontextlost',e=>{e.preventDefault();hardware=false});
  gpu.addEventListener('webglcontextrestored',init);
  init();
  const sculptures=royalSculptures(gl);
  function begin(amount){
    sculptures.begin();
    count=Math.max(1,amount);
    dimension=count<=4?2:count<=16?4:count<=64?8:Math.ceil(Math.sqrt(count));
    tile=Math.min(Math.floor(2048/dimension),hardware?(count<=16?256:count<=36?172:128):(count<=12?140:100));
    for(const mesh of Object.values(types))mesh.length=0;
  }
  let tilt=0,vertical=1;
  function root(slot,yaw,scale,sink,fall){
    tilt=Math.sin(1.44*fall);vertical=Math.cos(1.44*fall);
    cell=slot;cs=Math.cos(yaw)*scale;sn=Math.sin(yaw)*scale;mag=scale;drop=sink;
  }
  function add(name,p,a,b,c,color,gloss=.1){
    const m=types[name];let i=m.length*17;
    if(i+17>m.data.length){const d=new Float32Array(m.data.length*2);d.set(m.data);m.data=d}
    const d=m.data;m.length++;
    for(const v of [p,a,b,c]){
      const z=v[2]*vertical-v[1]*tilt;
      d[i++]=cs*v[0]+sn*z;d[i++]=mag*(v[1]*vertical+v[2]*tilt)+(v===p?drop:0);d[i++]=cs*z-sn*v[0];
    }
    d[i++]=(color>>16&255)/255;d[i++]=(color>>8&255)/255;d[i++]=(color&255)/255;d[i++]=gloss;d[i]=cell;
  }
  // Software z-buffer keeps the same world transforms on devices without GL.
  function raster(mesh,width){
    const v=mesh.verts,d=mesh.data,k=tile/200,X=new Float32Array(3),Y=X.slice(),Z=X.slice();
    for(let i=0;i<mesh.length*17;i+=17){
      const l=d[i+16]%dimension*tile,t=Math.floor(d[i+16]/dimension)*tile;
      for(let j=0;j<v.length;j+=18){
        for(let a=0;a<3;a++){
          const m=j+a*6,x=v[m],y=v[m+1],z=v[m+2];
          const u=d[i]+d[i+3]*x+d[i+6]*y+d[i+9]*z;
          const h=d[i+1]+d[i+4]*x+d[i+7]*y+d[i+10]*z;
          const f=d[i+2]+d[i+5]*x+d[i+8]*y+d[i+11]*z;
          X[a]=l+tile*.5+u*k;Y[a]=t+tile*.7+(.5426*f-.84*h)*k;Z[a]=(.5426*h+.84*f)*k;
        }
        const a=X[1]-X[0],b=Y[1]-Y[0],c=X[2]-X[0],e=Y[2]-Y[0],det=a*e-b*c;
        if(Math.abs(det)<.001)continue;
        const h=Z[1]-Z[0],f=Z[2]-Z[0],nx=(b*f-h*e)/det,ny=(h*c-a*f)/det;
        const shade=d[i+15]>1?1.34:.45+.72*Math.max(0,(.66-.44*nx-.61*ny)/Math.sqrt(nx*nx+ny*ny));
        const r=Math.min(255,d[i+12]*shade*255),g=Math.min(255,d[i+13]*shade*255),blue=Math.min(255,d[i+14]*shade*255);
        const x0=Math.max(l,Math.ceil(Math.min(X[0],X[1],X[2]))),x1=Math.min(l+tile-1,Math.max(X[0],X[1],X[2]));
        const y0=Math.max(t,Math.ceil(Math.min(Y[0],Y[1],Y[2]))),y1=Math.min(t+tile-1,Math.max(Y[0],Y[1],Y[2]));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const u=((x-X[0])*e-(y-Y[0])*c)/det,v=((y-Y[0])*a-(x-X[0])*b)/det;
          if(u<0||v<0||u+v>1)continue;
          const idx=y*width+x,z=Z[0]+u*h+v*f;
          if(z<=zbuf[idx])continue;
          zbuf[idx]=z;const o=idx*4;
          pixels.data[o]=r;pixels.data[o+1]=g;pixels.data[o+2]=blue;pixels.data[o+3]=255;
        }
      }
    }
  }
  function render(){
    const rows=Math.ceil(count/dimension),w=tile*dimension,h=tile*rows,canvas=hardware?gpu:sheet;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    if(hardware){
      gl.useProgram(program);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.uniform2f(uniform,dimension,rows);
      for(const mesh of Object.values(types))if(mesh.length){
        gl.bindVertexArray(mesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.instances);
        gl.bufferData(gl.ARRAY_BUFFER,mesh.data,gl.DYNAMIC_DRAW,0,mesh.length*17);
        gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.verts.length/6,mesh.length);
      }
      sculptures.render(dimension,rows);
    }else{
      soft??=sheet.getContext('2d');
      if(!pixels||pixels.width!==w||pixels.height!==h){pixels=soft.createImageData(w,h);zbuf=new Float32Array(w*h)}
      pixels.data.fill(0);zbuf.fill(-Infinity);
      for(const mesh of Object.values(types))raster(mesh,w);
      soft.putImageData(pixels,0,0);
    }
  }
  function blit(ctx,slot,size){
    ctx.drawImage(hardware?gpu:sheet,slot%dimension*tile,Math.floor(slot/dimension)*tile,tile,tile,-size,-1.4*size,2*size,2*size);
  }
  return {begin,root,add,render,blit,sculptures,get gpu(){return hardware}};
}
