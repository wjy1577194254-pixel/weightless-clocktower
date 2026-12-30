'use strict';
// Only the local display can manage the room. Phones exchange input and UI status.
const http=require('node:http'), path=require('node:path'), fs=require('node:fs'), os=require('node:os');
const crypto=require('node:crypto'), {execFile}=require('node:child_process');
const {WebSocketServer}=require('./lib/ws'), QR=require('./lib/qr'), EC=require('./lib/qr/QRErrorCorrectLevel');
const sensor=require('./sensor.cjs'),notebook=require('./saves.cjs');
const root=path.join(__dirname,'web');
const launch=process.argv.includes('--open'), test=process.argv.includes('--test');
let port=Number(process.env.CLOUD_PORT)||4765;
const links=()=>Object.entries(os.networkInterfaces()).flatMap(([name,addrs])=>addrs
  .filter(z=>z.family==='IPv4'&&!z.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(z.address)&&!/^(utun|tun|tap|vmnet|vbox|docker|awdl|llw)/i.test(name))
  .map(z=>({name,address:z.address}))).sort((a,b)=>score(b.name)-score(a.name));
function score(n){return n==='en0'?3:n.startsWith('en')?2:1}
const sockets=new WebSocketServer({noServer:true,perMessageDeflate:false,maxPayload:12288});
let sensing=false;
let host=null, clients=[null,null],codes=[],lastDisplay=Date.now(),hadDisplay=false,info={},ips=[],servers=[],suspend=false;
function token(){return String(crypto.randomInt(100000,1000000))}
function reset(i){sensor.reset(i);do{codes[i]=token()}while(codes[0]===codes[1]);}
reset(0);reset(1);
function matrix(str){
 const q=new QR(-1,EC.M);q.addData(str);q.make();
 return q.modules.map(line=>line.map(b=>+b).join(''))
}
function room(){
 info={t:'hello',addresses:ips.map(({address,name})=>{let url='http://'+address+':'+port;return {url,name,tilt:sensing?sensor.paths(url).map(matrix):undefined,qr:codes.map(code=>matrix(url+'/#'+code))}}),codes};
 send(host,info);
}
function send(s,v){if(s?.readyState===1&&s.bufferedAmount<256000)s.send(JSON.stringify(v))}
function state(){return clients.map(c=>!!c&&c.readyState===1&&c.awake)}
function status(){
 const value={t:'peers',online:state(),present:clients.map(c=>!!c),display:!!host};
 send(host,value); for(const c of clients)send(c,value)
}
function privateView(data,id){
 const {pads,letters,...base}=data;
 if(pads)base.pad=pads[id];
 if(letters)base.letter=letters[id];
 return base
}
let snapshot={t:'ui',mode:'lobby',n:1};
function origin(r,local){
 const h=(r.headers.host||'').toLowerCase();
 return (local?[('127.0.0.1:'+port),'localhost:'+port]:ips.map(a=>a.address+':'+port)).includes(h)
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png','.glb':'model/gltf-binary'};
const padFiles=new Set(['/pad.html','/pad.css','/pad.js','/sign.svg','/faces.js','/inputs.js']);
function respond(req,res,local){
 const reject=()=>{res.writeHead(404);res.end()};
 if(!origin(req,local))return reject();
 if(sensor.route(req,res,local,v=>send(host,v)))return;
 if(notebook.handle(req,res,local))return;
 if(!['GET','HEAD'].includes(req.method))return reject();
 let target=req.url.split('?')[0];
 if(local&&target==='/alive'){res.writeHead(200,{'Cache-Control':'no-store'});return res.end('BELL-TETHER-1')}
 if(target==='/')target=local?'/index.html':'/pad.html';
 if(target==='/pad')target='/pad.html';
 if((!local&&!padFiles.has(target))||!/^\/((vendor|models)\/)?[a-zA-Z0-9._-]+$/.test(target))return reject();
 const file=path.join(root,target),ext=path.extname(file),mime=types[ext];
 if(!mime||!fs.existsSync(file))return reject();
 const size=fs.statSync(file).size;
 const headers={'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-inline'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws://"+req.headers.host+"; object-src 'none'; frame-ancestors 'none'"};
 let start=0,end=size-1,code=200;
 if(ext==='.mp3'){
   headers['Accept-Ranges']='bytes';
   if(req.headers.range){
    const m=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
    if(!m||(start=+m[1])>=size||(m[2]&&(end=Math.min(+m[2],size-1))<start)){res.writeHead(416);return res.end()}
    code=206;headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
   }
 }
 headers['Content-Length']=end-start+1;res.writeHead(code,headers);
 if(req.method==='HEAD')return res.end();
 fs.createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res)
}
const failed=new Map();
function attach(ws,req,local){
 let id=-1,stamp=0,count=0;
 const ip=req.socket.remoteAddress;
 ws.last=Date.now();ws.awake=true;
 ws.on('error',()=>ws.terminate());ws.on('pong',()=>ws.last=Date.now());
 ws.on('message',(raw,binary)=>{
  if(binary)return ws.close(1003);
  let now=Date.now();ws.last=now;
  if(now-stamp>1000){count=0;stamp=now}if(++count>240)return ws.close(1008);
  let m;try{m=JSON.parse(raw.toString())}catch{return}
  if(!m||typeof m.t!=='string')return;
  if(id===-1){
   if(m.t==='display'&&local){
     id=2;let prev=host;host=ws;hadDisplay=true;prev?.close(4003,'replaced');
     room();status();clients.forEach(c=>send(c,{t:'resync'}));return
   }
   if(m.t!=='join')return ws.close(4001);
   let attempts=failed.get(ip)||[];
   attempts=attempts.filter(t=>now-t<30000);
   if(attempts.length>=10)return ws.close(4008);
   const slot=codes.indexOf(m.code);
   if(slot<0||typeof m.device!=='string'||!/^[-\w]{10,60}$/.test(m.device)){
     attempts.push(now);failed.set(ip,attempts);return ws.close(4001)
   }
   let old=clients[slot];
   if(old&&old.device!==m.device&&old.awake&&now-old.last<4000)return ws.close(4002);
   id=slot;ws.device=m.device;clients[id]=ws;old?.close(4003);
   send(ws,{t:'joined',id});status();send(ws,privateView(snapshot,id));return
  }
  if(m.t==='ping'){send(ws,{t:'pong',k:m.k});return}
  if(id===2&&ws===host){
    if(m.t==='ui'){snapshot=m;clients.forEach((c,i)=>send(c,privateView(m,i)))}
    if(m.t==='forget'&&[0,1].includes(m.id)){reset(m.id);clients[m.id]?.close(4004);clients[m.id]=null;room();status()}
    if(m.t==='sensors'){sensing=!!m.on;sensor.enable(sensing);room()}
    if(m.t==='exit')shutdown();
  }else if(clients[id]===ws){
    if(m.t==='awake'){ws.awake=!!m.on;status();return}
    if(!ws.awake)return;
    if(m.t==='input'){
      const norm=x=>typeof x==='number'&&Number.isFinite(x)?Math.min(Math.max(x,-1),1):0;
      send(host,{t:'input',id,x:norm(m.x),z:norm(m.z),b:(m.b|0)&127,down:(m.down|0)&127,tilt:norm(m.tilt),n:m.n|0})
    }else if(m.t==='gesture'&&['rub','paint','wind','seal','bird','ring'].includes(m.k)&&['down','move','up','clear'].includes(m.phase)){
      const u=x=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;
      send(host,{t:'gesture',id,k:m.k,x:u(m.x),y:u(m.y),phase:m.phase,n:m.n|0});
    }else if(m.t==='button'&&['start','ready','pause','continue','next','retry','hint','restore','sensor','story','skip','map','call','back','send','signed','reply','travel','warp','resume','connect','assist','quit','journal','pausehome','finish','revisit','again','station','duel','swap','photo','wakeup','roll','give','keys'].includes(m.action)){
      send(host,{t:'button',id,action:m.action,v:Math.min(99,Math.max(0,m.v|0)),n:m.n|0})
    }
  }
 });
 ws.on('close',()=>{if(ws===host){sensing=false;sensor.enable(false);host=null;lastDisplay=Date.now();status()}if(clients[id]===ws){clients[id]=null;status()}})
}
function listen(address,local){
 return new Promise((resolve,reject)=>{
  const s=http.createServer((req,res)=>respond(req,res,local));
  s.on('upgrade',(req,sock,head)=>{
    if(!origin(req,local)||req.url!=='/link'||req.headers.origin!=='http://'+req.headers.host||sockets.clients.size>24)return sock.destroy();
    sockets.handleUpgrade(req,sock,head,ws=>attach(ws,req,local))
  });
  s.on('error',reject);
  s.listen(port,address,()=>{servers.push(s);resolve(s)});
 })
}
function openWindow(){
 let url='http://127.0.0.1:'+port+'/';
 console.log('  Mac 画面    '+url);
 if(launch)execFile('/usr/bin/open',fs.existsSync('/Applications/Google Chrome.app')?['-a','Google Chrome',url]:[url],e=>{if(e)console.log('请在 Mac 浏览器里打开上面的地址。')})
}
function shutdown(){
 if(suspend)return;suspend=true;
 for(const ws of sockets.clients)ws.close(4010);
 servers.forEach(s=>s.close());setTimeout(()=>process.exit(),140)
}
async function discover(){
 let next=links();
 if(test&&process.env.CLOUD_LOOPBACK)next=[{name:'test',address:'127.0.0.2'}];
 if(JSON.stringify(next)===JSON.stringify(ips))return;
 const available=[];
 for(const a of next){
   try{if(!servers.some(s=>s.address()?.address===a.address))await listen(a.address,false);available.push(a)}catch{}
 }
 for(const s of servers.slice(1)){
  if(s.address()&&!available.some(x=>x.address===s.address().address)){s.close();servers.splice(servers.indexOf(s),1)}
 }
 ips=available;room()
}
async function init(){
 for(let i=0;i<12;i++,port++){
  try{await listen('127.0.0.1',true);break}catch(e){
    if(e.code!=='EADDRINUSE')throw e;
    try{if(launch&&await (await fetch('http://127.0.0.1:'+port+'/alive',{signal:AbortSignal.timeout(400)})).text()==='BELL-TETHER-1'){openWindow();return}}catch{}
  }
 }
 if(!servers.length)throw Error('没有可用端口');
 console.log('\n  失重钟楼  ·  最后一分钟\n');
 await discover();
 openWindow();
 console.log(ips.length?'  两台手机连上同一个 Wi-Fi，分别扫描画面中的二维码。':'  暂未找到局域网，连上 Wi-Fi 后会自动更新二维码。');
 console.log('  游戏期间请保持窗口开启。退出游戏可在这里按 Control + C。\n');
 setInterval(()=>{if(!suspend)discover().catch(()=>{})},5000);
 setInterval(()=>{
   let now=Date.now();
   for(const ws of sockets.clients){if(now-ws.last>5400)ws.terminate();else if(ws.readyState===1)ws.ping()}
   if(!test&&!host&&now-lastDisplay>(hadDisplay?90000:300000))shutdown()
 },1600);
}
process.on('SIGINT',shutdown);process.on('SIGTERM',shutdown);
init().catch(err=>{console.error('启动失败',err.message);process.exitCode=1})
