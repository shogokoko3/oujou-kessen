// 公開用の dist/ を、リポジトリ直下のゲーム本体と同じ内容にそろえる。
//   node tools/sync-dist.js          コピーする
//   node tools/sync-dist.js --check  差分があれば終了コード1（コピーしない）
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),DIST=path.join(ROOT,'dist');
// mobile/ is the independently deployed Sites build. Keep it out of the desktop build.
const SKIP=new Set(['dist','mobile','docs','tools','windows','Unity-Battle-Prototype','README.md','node_modules']);
const checkOnly=process.argv.includes('--check');
const stale=[];
function sync(from,to){
  if(fs.statSync(from).isDirectory()){
    if(!checkOnly)fs.mkdirSync(to,{recursive:true});
    for(const name of fs.readdirSync(from))sync(path.join(from,name),path.join(to,name));
    return;
  }
  if(fs.existsSync(to)&&fs.readFileSync(from).equals(fs.readFileSync(to)))return;
  stale.push(path.relative(ROOT,from));
  if(!checkOnly)fs.copyFileSync(from,to);
}
for(const name of fs.readdirSync(ROOT)){
  if(SKIP.has(name)||name.startsWith('.'))continue;
  sync(path.join(ROOT,name),path.join(DIST,name));
}
console.log(stale.length?`${checkOnly?'dist と違うファイル':'コピーしたファイル'}: ${stale.join(', ')}`:'dist は最新です');
process.exit(checkOnly&&stale.length?1:0);
