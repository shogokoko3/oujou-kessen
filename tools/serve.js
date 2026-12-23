// 検証用の最小の静的サーバー。リポジトリの直下をそのまま配信する。
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp',
  '.jpg':'image/jpeg','.png':'image/png','.json':'application/json'};
exports.serve=()=>new Promise(resolve=>{
  const server=http.createServer((request,response)=>{
    const name=decodeURIComponent(request.url.split('?')[0]);
    const file=path.join(ROOT,name==='/'?'index.html':name);
    if(!file.startsWith(ROOT)){response.writeHead(403).end();return;}
    fs.readFile(file,(error,data)=>{
      if(error){response.writeHead(404).end();return;}
      response.writeHead(200,{'Content-Type':TYPES[path.extname(file)]||'application/octet-stream'}).end(data);
    });
  });
  server.listen(0,'127.0.0.1',()=>resolve({server,url:`http://127.0.0.1:${server.address().port}/index.html`}));
});
