'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const testing=process.argv.includes('--test')||!!process.env.POST_QA_PATH;
const root=testing?null:path.join(os.homedir(),'Library','Application Support','CloudBellTether');
const memory=new Map();
function valid(x){
 const g=x?.state;
  return Number.isSafeInteger(x?.date)&&g?.version===1&&Array.isArray(g.heroes)&&g.heroes.length===2&&g.heroes.every(p=>p&&[p.x,p.y,p.z].every(Number.isFinite))&&Number.isInteger(g.index)&&g.index>=0&&g.index<=36&&Number.isFinite(g.s?.time)&&g.f&&Array.isArray(g.world?.loose)&&g.s.secrets instanceof Array&&typeof g.help==='boolean'
}
function load(slot){
 if(testing)return memory.get(slot)||null;
 const file=path.join(root,'bell-'+slot+'.json');
 for(const n of [file,file+'.prev']){
  try{
   const content=JSON.parse(fs.readFileSync(n,'utf8'));if(valid(content))return content
  }catch{}
 }
 return null
}
function save(slot,p){
 if(!valid(p))return false;
 const old=load(slot);if(old&&old.date>p.date)return false;
 if(testing){memory.set(slot,p);return true}
 try{
  fs.mkdirSync(root,{recursive:true,mode:0o700});
  const file=path.join(root,'bell-'+slot+'.json');
  const tmp=file+'.'+process.pid+'.tmp';
  fs.writeFileSync(tmp,JSON.stringify(p),{mode:0o600});
  if(old)fs.writeFileSync(file+'.prev',JSON.stringify(old),{mode:0o600});
  fs.renameSync(tmp,file);return true
 }catch{return false}
}
function handle(req,res,local){
 if(!local||!req.url.startsWith('/book/'))return false;
 const m=/^\/book\/([012])$/.exec(req.url);
 const send=(s,d)=>{res.writeHead(s,{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});res.end(JSON.stringify(d))};
 if(!m||req.headers['x-bell-minute']!=='1'){send(404,{});return true}
 const n=+m[1];
 if(req.method==='GET'){send(200,load(n));return true}
 if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host){send(403,{});return true}
 let body='',overflow=false;
 req.setEncoding('utf8');req.on('data',s=>{if(body.length+s.length>150000)overflow=true;else if(!overflow)body+=s});
 req.on('end',()=>{
  if(overflow)return send(413,{});
  try{const p=JSON.parse(body),ok=save(n,p);send(ok?200:400,{ok})}catch{send(400,{})}
 });
 return true
}
module.exports={handle};
