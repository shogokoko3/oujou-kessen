// Run from the source checkout with Node 22 and local Chrome installed.
// Only game textures are generated. The original atlases remain the source of truth.
import http from 'node:http';
import {mkdir,readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawn} from 'node:child_process';
const root=resolve(process.argv[2]||'.'), dest=join(root,'royal','models');
await mkdir(dest,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'oujou-forge-'));
const server=http.createServer(async(req,res)=>{
  try{
    const path=req.url.split('?')[0];
    if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end('<script src="/royal/pieces.js"></script>');return;}
    if(!/^\/royal\/[a-zA-Z0-9-]+\.(js|webp|png)$/.test(path))throw Error('path');
    res.setHeader('Content-Type',extname(path)==='.js'?'text/javascript':'image/'+extname(path).slice(1));
    res.end(await readFile(join(root,path)));
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=spawn(process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--disk-cache-size=1','--disable-gpu-shader-disk-cache','--mute-audio','--headless=new','--no-first-run','--disable-background-networking',
  '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank',
],{windowsHide:true,stdio:'ignore'});
const sleep=n=>new Promise(r=>setTimeout(r,n));
let ws;
try{
  let port;
  for(let i=0;i<100&&!port;i++){
    try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\s/)[0];}catch{}
    if(!port)await sleep(100);
  }
  if(!port)throw Error('Chrome failed to start.');
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  const exceptions=[],pending=new Map();
  let id=0;
  ws.onmessage=({data})=>{
    const item=JSON.parse(data);
    if(item.id&&pending.has(item.id)){
      const {resolve,reject}=pending.get(item.id);pending.delete(item.id);
      if(item.error)reject(Error(JSON.stringify(item.error)));else resolve(item.result);
    }
    if(item.method==='Runtime.exceptionThrown')exceptions.push(item.params.exceptionDetails.exception?.description||item.params.exceptionDetails.text);
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    pending.set(++id,{resolve,reject});
    ws.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    expression='(()=>{const game=document.querySelector("#portraitGame");return game ? game.contentWindow.eval('+JSON.stringify(expression)+') : window.eval('+JSON.stringify(expression)+')})()';
    const q=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(q.exceptionDetails)throw Error(q.exceptionDetails.exception?.description||q.exceptionDetails.text);
    return q.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');

  await send('Page.navigate',{url:base});
  for(let n=0;n<120;n++){if(await evaluate("typeof sculptedPieces==='object'"))break;await sleep(75)}
  const entries=await evaluate(`(()=>{
    window.forge=new Worker('royal/lacquer.js');
    return Object.entries(sculptedPieces).sort((a,b)=>a[1][0].localeCompare(b[1][0]))
  })()`);
  let total=0;
  for(const [key,[page,x,y,r,b]] of entries){
    const out=await evaluate(`new Promise((resolve,reject)=>{
      const key='${key}',rect=sculptedPieces[key];
      forge.onerror=reject;
      forge.onmessage=({data})=>{
        if(!data.blob)return reject('Failed: '+key);
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;
        reader.readAsDataURL(data.blob);
      };
      forge.postMessage({key,rect,dimensions:plateSize[rect[0]]||[1254,1254]});
    })`);
    const buf=Buffer.from(out,'base64');
    if(buf.readUInt32BE(16)!==2*(r-x)||buf.readUInt32BE(20)!==b-y)throw Error('Dimensions: '+key);
    await writeFile(join(dest,key+'.png'),buf);total+=buf.length;
  }
  console.log('Full resolution materials',entries.length,total,exceptions);
  await Promise.race([send('Browser.close'),sleep(1000)]);
}finally{ws?.close();browser.kill();server.closeAllConnections();server.close();
  await rm(profile,{force:true,recursive:true,maxRetries:3}).catch(()=>{});}
