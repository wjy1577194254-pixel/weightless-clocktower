// Optional local receiver for a phyphox experiment. No logging or persistence.
const crypto=require('node:crypto');
const random=()=>crypto.randomBytes(15).toString('base64url');
let keys=[random(),random()],last=[0,0],allowed=false;
const reset=i=>{keys[i]=random();last[i]=0};
function enable(value){if(allowed&&!value){reset(0);reset(1)}allowed=value}
function paths(url){return keys.map(k=>url+'/balance/'+k+'.phyphox')}
function exp(host,id,key){
 const addr='http://'+host;
 const who=id?'薄荷兔':'小橘猫';
 const xml='<?xml version="1.0" encoding="utf-8"?>\n'+
 '<phyphox version="1.16"><title>星盘 · '+who+'</title><category>云朵邮局</category><description>只向这局游戏的 Mac 发送倾斜和角速度。屏幕朝上、竖着平放，按开始按钮。结束请按暂停。</description>'+
 '<data-containers>'+['gx','gy','wx','wy'].map(s=>'<container size="3" static="false">'+s+'</container>').join('')+'</data-containers>'+
 '<input><sensor type="gravity" rate="30"><output component="x">gx</output><output component="y">gy</output></sensor>'+
 '<sensor type="gyroscope" rate="30"><output component="x">wx</output><output component="y">wy</output></sensor></input>'+
 '<views><view label="星盘"><info label="屏幕朝上，手机顶部朝 Mac。按右上角播放键，轻轻倾斜。关卡结束后请暂停并回到浏览器。"/>'+
 '<value label="左右倾斜" precision="1" unit="m/s²"><input>gx</input></value><value label="前后倾斜" precision="1" unit="m/s²"><input>gy</input></value></view></views>'+
 '<analysis sleep="0.025"/>'+
 '<network><connection service="http/post" address="'+addr+'/tilt/'+key+'" conversion="none" interval="0.05" privacy="'+addr+'/privacy">'+
 ['gx','gy','wx','wy'].map(s=>'<send id="'+s+'" datatype="number" keep="true">'+s+'</send>').join('')+
 '</connection></network></phyphox>';
 return xml;
}
function route(req,res,local,onSample){
 const loc=req.url.split('?')[0];
 if(loc==='/privacy'){
   res.writeHead(200,{'Content-Type':'text/plain;charset=utf-8'});res.end('云朵邮局 · 双轴星盘\n只处理重力与角速度的前两轴，用于控制本场游戏。数据直接传给局域网内的 Mac，不保存、不转发。在 phyphox 中点暂停可停止发送。');return true
 }
 if(local||!allowed)return false;
 const get=loc.match(/^\/balance\/([-\w]{20})\.phyphox$/),post=loc.match(/^\/tilt\/([-\w]{20})$/);
 if(!post&&!get)return false;
 const key=(get||post)[1],id=keys.indexOf(key);
 if(id<0)return false;
 if(get&&req.method==='GET'){
  res.writeHead(200,{'Content-Type':'application/octet-stream','Cache-Control':'no-store','Content-Disposition':'attachment; filename="sky.phyphox"'});
  res.end(exp(req.headers.host,id,key));return true
 }
 if(post&&req.method==='POST'){
  let chunks='',aborted=false;
  const stop=code=>{if(!aborted){res.writeHead(code);res.end();aborted=true}};
  if(Date.now()-last[id]<12||Number(req.headers['content-length']||0)>768){req.resume();stop(429);return true}
  req.on('data',c=>{if(!aborted){chunks+=c;if(chunks.length>768)stop(413)}});
  req.on('end',()=>{
    if(aborted)return;
    try{
      const obj=JSON.parse(chunks);
      const val=k=>Array.isArray(obj[k])?obj[k].at(-1):obj[k];
      const a=['gx','gy','wx','wy'].map(val);
      if(!allowed||keys[id]!==key||!a.every(x=>Number.isFinite(x)&&Math.abs(x)<=60))return stop(400);
      last[id]=Date.now();onSample({t:'motion',id,v:a});res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end('{}')
    }catch{stop(400)}
  });return true
 }
 return false
}
module.exports={paths,reset,enable,route,exp};
