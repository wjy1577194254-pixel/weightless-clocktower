import {Game,materialsReady,titles,count,valid} from './game.mjs';
import {View} from './view.mjs';
import {HUD} from './hud.mjs';
import {Menu} from './menu.mjs';
import {Sound} from './sound.mjs';
import {titleView,direction,keepsake} from './story.mjs';
import {vec} from './atelier.mjs';
import {portrait} from './album.mjs';
import {crew,keyMap,padFor} from './controls.mjs';
import {step,clamp,min,max,PH,side,Jump} from './math.mjs';
const $=id=>document.getElementById(id),now=()=>performance.now();
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const native=()=>window.webkit?.messageHandlers?.courier;
const levels=[null,[.5,.82],[2,1.12],[2,1.7]];
class App{
 constructor(){
  this.prefs={quality:0,reduce:false,big:false,music:70,sfx:80,mute:false,assist:false,...store.get('tether-prefs')};
  this.mode='boot';this.trail=[];this.slot=clamp(store.get('tether-slot')|0,0,2);this.slots=[null,null,null];
  this.room=null;this.address=0;this.online=[false,false];this.present=[false,false];this.ready=[false,false];this.seats=[0,1];
  this.live=false;this.keysOn=false;this.lost=false;this.ask=null;this.photo=null;this.epoch=1;
  this.ctrl=[this.rest(),this.rest()];this.down=new Set();this.pressed=[0,0];
  this.tilting=false;this.sample=[null,null];this.zero=[null,null];this.skips=[false,false];
  this.saved=-1;this.savedAt=0;this.packet='';this.sent=0;this.acc=0;this.before=now();
  this.level=2;this.scale=1.12;this.slow=0;this.fast=0;this.warm=0
 }
 rest(){return {x:0,z:0,b:0,down:0,tilt:0,at:0}}
 get help(){return !!this.prefs.assist}
 device(j){return this.seats[j]}
 hero(id){return this.seats.indexOf(id)}
 sensor(id){return this.tilting&&!!this.sample[id]&&now()-this.sample[id].at<1300}
 complete(){return this.keysOn||[0,1].every(i=>this.online[i]||this.sensor(i))}
 steerId(){
  if(!this.live||!this.g)return -1;
  return [0,1].findIndex(j=>padFor(this.g,j).steer)
 }
 /* ---- boot ---- */
 async boot(){
  $('loadmsg').textContent='正在给钟楼上弦';
  const [books]=await Promise.all([this.readBooks(),materialsReady()]);
  this.slots=books;
  this.view=new View($('scene'));this.applyQuality();
  this.hud=new HUD($('hud'),this.view);
  this.sound=new Sound();this.applySound();
  this.menu=new Menu(this);
  this.stage=new Game({index:0,movies:false});for(let i=0;i<30;i++)this.stage.tick();this.stage.drain();this.stage.speech=[];
  this.view.reduce=this.prefs.reduce;
  $('loadmsg').textContent='正在点亮站台的灯';
  await new Promise(r=>setTimeout(r,30));
  this.go('lobby');this.connect();
  this.view.render(this.stage,step,{snap:true,...titleView(this.view)});
  window.__app=this;$('loader').classList.add('gone');setTimeout(()=>$('loader').remove(),900);
  this.sound.unlock().then(()=>this.menu.paint());
  requestAnimationFrame(t=>this.frame(t))
 }
 async readBooks(){
  return Promise.all([0,1,2].map(async i=>{
   const a=store.get('tether-book-'+i);let b=null;
   try{b=await (await fetch('/book/'+i,{headers:{'x-bell-minute':'1'}})).json()}catch{}
   const list=[a,b].filter(o=>o&&valid(o.state)).sort((x,y)=>y.date-x.date);
   return list[0]||null
  }))
 }
 save(){
  const g=this.g;if(!this.live||!g||g.transition)return;
  const data={date:Date.now(),state:g.save()};this.slots[this.slot]=data;this.saved=g.changed;this.savedAt=now();
  store.set('tether-book-'+this.slot,data);store.set('tether-slot',this.slot);
  fetch('/book/'+this.slot,{method:'POST',headers:{'x-bell-minute':'1','Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}).catch(()=>{})
 }
 applySound(){const s=this.sound,p=this.prefs;s.set('music',p.music/100*.86);s.set('sfx',p.sfx/100);s.set('muted',p.mute)}
 applyQuality(){
  const p=this.prefs.quality;
  if(p){[this.level,this.scale]=levels[p];this.scale=min(this.scale,max(1,devicePixelRatio||1))}
  else{this.level=2;this.scale=min(1.2,devicePixelRatio||1)}
  this.slow=this.fast=0;this.warm=0;this.view.setQuality(this.level,this.scale);this.hud?.resize()
 }
 keep(){store.set('tether-prefs',this.prefs)}
 /* ---- link with the phones ---- */
 send(m){if(this.ws?.readyState===1)this.ws.send(JSON.stringify(m))}
 connect(){
  const ws=this.ws=new WebSocket('ws://'+location.host+'/link');
  ws.onopen=()=>{ws.send(JSON.stringify({t:'display'}));this.packet=''};
  ws.onmessage=e=>{if(this.ws===ws)this.receive(JSON.parse(e.data))};
  ws.onclose=e=>{
   if(this.ws!==ws)return;
   this.online=[false,false];this.present=[false,false];this.ready=[false,false];
   if(e.code===4003){this.save();this.go('taken');return}
   if(this.mode==='play'&&!this.keysOn)this.interrupt();else this.menu.paint();
   setTimeout(()=>{if(this.ws===ws)this.connect()},1100)
  }
 }
 receive(m){
  if(m.t==='hello'){this.room=m;this.address=min(this.address,max(0,m.addresses.length-1));this.menu.paint();return}
  if(m.t==='motion'){
   this.sample[m.id]={at:now(),v:m.v};this.zero[m.id]??=m.v[0];
   if(this.mode==='sensors')this.menu.paint();return
  }
  if(m.t==='peers'){
   const old=this.online;this.online=m.online;this.present=m.present;
   for(let i=0;i<2;i++){
    if(!m.online[i]){this.ready[i]=false;this.ctrl[i]=this.rest()}
    else if(!old[i])this.sound.play('ready',{id:this.hero(i)})
   }
   this.packet='';
   if(this.mode==='play'&&!this.complete())this.interrupt();
   else if(this.lost&&this.complete()){this.lost=false;this.trail=[];this.go('pause')}
   else this.menu.paint();
   return
  }
  const id=m.id;if(id!==0&&id!==1||!this.online[id])return;
  if(m.t==='button'){
   if(m.n!==this.epoch&&!(this.mode==='lobby'&&m.action==='ready'))return;
   this.tap(m.action,id);return
  }
  if(m.n!==this.epoch||this.mode!=='play')return;
  if(m.t==='input'){
   const c=this.ctrl[id];c.down|=m.down|(m.b&~c.b);c.x=m.x;c.z=m.z;c.b=m.b;c.tilt=m.tilt;c.at=now();
   if(this.g.cutscene&&m.down&Jump)this.voteSkip(id)
  }
  if(m.t==='gesture')this.g.gesture(this.hero(id),m.k,m.x,m.y,m.phase)
 }
 voteSkip(id){
  if(this.g.cutscene.t<.7)return;
  this.skips[id]=true;
  if(this.skips.every((v,i)=>v||!this.online[i])){this.skips=[false,false];this.g.skip()}
 }
 interrupt(){this.lost=true;this.save();this.trail=[];this.go('pair')}
 sync(){
  const g=this.g,mode=this.mode,m={t:'ui',n:this.epoch,mode};
  if(mode==='play'){
   const film=g.cutscene;
   m.pads=[0,1].map(i=>{
    const j=this.hero(i);
    if(film)return {j,type:'normal',title:g.room.title,task:'抬头看大屏',tip:film.t<.7?'':this.skips[i]?'等搭档也按跳过':'两个人都按「跳过」就跳过这段',keys:{1:this.skips[i]?'好了':'跳过'},light:0};
    return padFor(g,j)
   })
  }else{
   const s=this.slots[this.slot]?.state,resume=s&&!s.finished?titles[s.index].title:'';
   if(mode==='pair'&&this.live){m.mode='pause'}
   if(mode==='confirm')m.label=this.ask.title;
   if(this.live)m.zone=g.room.zone;
   m.pads=[0,1].map(i=>({j:this.hero(i),ready:this.ready[i],other:this.ready[1-i],resume,away:this.live&&!this.online[1-i]&&!this.keysOn&&!this.sensor(1-i),task:this.live?g.guide?.title:''}))
  }
  const p=JSON.stringify(m);
  if(p!==this.packet){this.packet=p;if(this.ws?.readyState===1)this.ws.send(p)}
 }
 /* ---- modes ---- */
 go(mode,back=false){
  const was=this.mode;
  if(mode===was){this.menu.paint();return}
  if(!back&&!['play','lobby','boot','taken','confirm'].includes(was)&&!['play','lobby','end'].includes(mode))this.trail.push(was);
  if(['play','lobby','end'].includes(mode)||mode==='pause'&&was==='play')this.trail=[];
  this.mode=mode;this.epoch=this.epoch%60000+1;this.packet='';this.skips=[false,false];
  this.ctrl=[this.rest(),this.rest()];this.down.clear();this.pressed=[0,0];this.acc=0;
  if(mode!=='play'){this.hud.clear();if(this.live&&was==='play')this.save()}
  if(mode==='lobby')this.ready=[false,false];
  document.body.classList.toggle('playing',mode==='play');
  this.sound.calm(this.live&&!['play','end'].includes(mode));
  this.menu.paint();this.sync()
 }
 get renderer(){return this.view.renderer}
 root(){return !this.live?'lobby':this.g.finished?'end':'pause'}
 back(){
  if(this.mode==='confirm'){const to=this.ask.from;this.ask=null;this.go(to,true);return}
  if(this.mode==='sensors'&&!this.sensor(this.device(max(0,this.steerId()))))this.tilt(false);
  if(this.lost&&this.mode!=='pair'){this.go('pair',true);return}
  if(this.lost){this.lost=false;this.go('pause',true);return}
  this.go(this.trail.pop()||this.root(),true)
 }
 question(title,tip,yes,act){this.ask={title,tip,yes,act,from:this.mode};this.go('confirm')}
 tilt(on){this.tilting=on;this.sample=[null,null];this.zero=[null,null];this.send({t:'sensors',on})}
 swap(){this.seats.reverse();this.packet='';this.epoch++;this.menu.toast('手柄已交换');this.menu.paint();this.sync()}
 begin(state,chapter=-1){
  this.g?.dispose();
  this.g=state?new Game({save:JSON.parse(JSON.stringify(state)),help:this.help}):new Game({index:0,help:this.help});
  this.g.help=this.help;
  if(chapter>=0)this.g.moveTo(chapter);
  this.live=true;this.lost=false;this.saved=-1;this.ready=[false,false];this.sound.unlock();
  this.go(this.g.finished?'end':'play')
 }
 start(){
  const s=this.slots[this.slot]?.state;
  if(s?.finished){this.begin(s);return}
  if(!this.complete()){this.go('pair');return}
  this.begin(s)
 }
 resume(){
  if(!this.live)return this.go('lobby');
  if(!this.complete()){this.lost=true;this.go('pair');return}
  this.lost=false;this.g.help=this.help;this.go(this.g.finished?'end':'play')
 }
 home(){this.save();this.live=false;this.lost=false;this.keysOn=false;this.tilt(false);this.g?.dispose();this.g=null;this.go('lobby')}
 // Buttons that arrive from a phone.
 tap(a,id){
  const mode=this.mode;
  if(mode==='lobby'){
   if(a==='ready'){
    this.ready[id]=!this.ready[id];if(this.ready[id])this.sound.play('ready',{id:this.hero(id)});
    this.menu.paint();this.packet='';
    if(this.ready.every(Boolean)){const e=this.epoch;setTimeout(()=>{if(this.epoch===e&&this.ready.every(Boolean))this.start()},620)}
   }
   if(a==='keys')this.go('keys');
   return
  }
  if(mode==='play'){
   if(a==='pause')this.act('pause');
   if(a==='hint')this.act('hint');
   return
  }
  if(a==='back')return this.act('back');
  if(mode==='confirm'&&a==='ready')return this.act('yes');
  if(['pause','pair'].includes(mode)&&this.live){
   if(a==='continue')return this.act('continue');
   if(a==='hint'&&this.complete()){this.resume();if(this.mode==='play')this.g.requestHint();return}
   if(a==='swap')return this.act('swap');
   if(a==='retry')return this.act('retry')
  }
  if(mode==='end'&&a==='photo')this.act('photo')
 }
 act(a,v=0){
  const p=this.prefs,g=this.g;
  this.sound.unlock();
  if(!['forget','music','sfx','sound','mute'].includes(a))this.sound.play(['back','home','take'].includes(a)?'back':'press');
  switch(a){
   case 'start':return this.start();
   case 'pair':case 'book':case 'prefs':case 'keys':case 'map':case 'journal':case 'pause':
    if(a==='pause'&&this.mode!=='play')return;
    if(this.live&&a==='book')return;
    return this.go(a);
   case 'keyboard':this.keysOn=true;this.lost=false;return this.live?this.resume():this.start();
   case 'continue':case 'rejoin':return this.resume();
   case 'back':return this.back();
   case 'home':return this.home();
   case 'hint':if(this.mode==='pause')this.resume();if(this.mode==='play')g.requestHint();return;
   case 'retry':return this.question('重来这一段？','会回到「'+g.room.title+'」的开头，收藏和总时间都保留。','重试',()=>{g.restart();this.resume()});
   case 'swap':return this.swap();
   case 'sensors':this.tilt(true);return this.go('sensors');
   case 'tiltoff':this.tilt(false);return this.back();
   case 'address':this.address=(this.address+1)%this.room.addresses.length;return this.menu.paint();
   case 'forget':return this.send({t:'forget',id:v});
   case 'slot':this.slot=v;store.set('tether-slot',v);return this.go('lobby');
   case 'new':return this.question('从头开始？','第 '+(this.slot+1)+' 本手帐里的进度、收藏和合影会被清空，不能恢复。','清空重来',()=>{
     store.set('tether-book-'+this.slot,null);this.slots[this.slot]=null;if(this.complete())this.begin(null);else this.go('lobby')});
   case 'chapter':{
    const s=this.live?g.save():this.slots[this.slot]?.state;if(!s)return;
    const run=()=>{if(!this.complete()){this.menu.toast('先连上手柄');return}this.begin(s,v)};
    if(this.live&&!g.finished)return this.question('去「'+titles[v].title+'」？','当前这一段会从头算，其他进度都保留。','出发',run);
    return run()}
   case 'yes':{const act=this.ask.act,from=this.ask.from;this.ask=null;this.mode=from;return act()}
   case 'photo':return this.takePhoto();
   case 'download':return this.download();
   case 'quality':p.quality=v;this.applyQuality();break;
   case 'assist':p.assist=!!v;if(g)g.help=!!v;break;
   case 'reduce':p.reduce=!!v;this.view.reduce=!!v;break;
   case 'big':p.big=!!v;break;
   case 'music':case 'sfx':p[a]=clamp(p[a]+(v?10:-10),0,100);this.applySound();if(a==='sfx')this.sound.play('ring',{v:true});break;
   case 'mute':p.mute=!p.mute;this.applySound();break;
   case 'sound':this.sound.unlock().then(()=>this.menu.paint(true));return;
   case 'full':if(native())native().postMessage('full');else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});return;
   case 'take':this.mode='boot';this.connect();this.go(this.live?'pause':'lobby');return;
   default:return
  }
  this.keep();this.menu.paint()
 }
 takePhoto(){
  if(!this.g)return;
  const s=this.g.s,t=new Game({index:count-1,movies:false});
  t.heroes.forEach((p,j)=>Object.assign(p,{pose:'sit',x:side(j)*.621,y:PH+.913,z:-1.61,face:side(j)*-.219,vx:0,vy:0,vz:0,walk:0,speed:0,ground:'deck',air:0}));
  t.f.read=true;t.f.sat=[true,true];t.f.state='sun';t.speech=[];t.flash=[];
  const v=this.view,w=v.width,h=v.height,q=[v.quality,v.scale],mode=v.reduce;v.reduce=true;
  v.quality=2;v.scale=1;v.resize(1440,900);
  for(let i=0;i<3;i++)v.render(t,step,{snap:true,...keepsake(v)});
  this.photo=portrait(v.canvas,s);
  v.reduce=mode;[v.quality,v.scale]=q;v.resize(w,h);t.dispose();
  this.sound.play('shutter');this.go('photo');this.menu.paint(true)
 }
 download(){
  if(!this.photo)return;
  const data=this.photo.toDataURL('image/png'),name='失重钟楼-合影-'+new Date().toISOString().slice(0,10)+'.png';
  if(native()){native().postMessage({photo:data.slice(data.indexOf(',')+1),name});return}
  const a=document.createElement('a');a.href=data;a.download=name;a.click();this.menu.toast('已保存到下载文件夹')
 }
 /* ---- keyboard ---- */
 key(e,on){
  const c=e.code;
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(on&&!e.repeat){
   const m=this.mode;
   if(c==='Escape'){e.preventDefault();if(m==='play')this.act('pause');else if(m!=='lobby'&&m!=='end'&&m!=='taken')this.act(m==='pause'?'continue':'back');return}
   if(c==='KeyM'){this.act('mute');return}
   if(c==='KeyH'&&m==='play'){this.act('hint');return}
   if(m==='play'&&this.g.cutscene&&c==='Space'){e.preventDefault();if(this.g.cutscene.t>.25)this.g.skip();return}
  }
  if(this.mode!=='play'){if(!on)this.down.delete(c);return}
  for(let j=0;j<2;j++)for(const [k,v]of Object.entries(keyMap[j])){
   if(Array.isArray(v)){if(v.includes(c))e.preventDefault()}
   else if(v===c){e.preventDefault();if(on&&!e.repeat)this.pressed[j]|=+k}
  }
  if(on)this.down.add(c);else this.down.delete(c)
 }
 input(j){
  const id=this.device(j),c=this.ctrl[id],m=keyMap[j],d=this.down,out={x:0,z:0,b:0,down:0,tilt:0};
  if(this.online[id]){
   if(now()-c.at>640){c.x=c.z=c.b=c.tilt=0}
   Object.assign(out,{x:c.x,z:c.z,b:c.b,down:c.down,tilt:c.tilt})
  }
  c.down=0;
  const kx=d.has(m.x[1])-d.has(m.x[0]),kz=d.has(m.z[1])-d.has(m.z[0]),kl=kx&&kz?.7071:1;
  if(kx||kz){out.x=kx*kl;out.z=kz*kl}
  for(const k of [1,2,4,8,16,64])if(d.has(m[k]))out.b|=k;
  out.down|=this.pressed[j];this.pressed[j]=0;
  if(this.sensor(id))out.tilt=clamp(-(this.sample[id].v[0]-this.zero[id])*.255,-1,1);
  return out
 }
 /* ---- loop ---- */
 adapt(ms){
  // Resolution moves in small steps and only after a sustained trend, so it never flickers.
  if(this.prefs.quality||this.mode!=='play'||this.g?.transition||document.hidden)return;
  if(++this.warm<150)return;
  const limit=min(1.5,devicePixelRatio||1);
  if(ms>21)this.slow+=2;else this.slow=max(0,this.slow-1);
  this.fast=ms<17.6?this.fast+1:max(0,this.fast-6);
  if(this.slow>80&&(this.scale>.72||this.level>1)){
   if(this.scale>.9)this.scale=max(.85,this.scale-.14);else if(this.level>1)this.level=.5;else this.scale=.7;
   this.slow=this.fast=0;this.warm=0;this.cap=this.scale;this.view.setQuality(this.level,this.scale);this.hud.resize()
  }else if(this.fast>900&&!this.cap&&this.scale<limit){
   this.scale=min(limit,this.scale+.1);this.fast=0;this.warm=60;this.view.setQuality(this.level,this.scale)
  }
 }
 frame(t){
  const raw=t-this.before,dt=clamp(raw/1000,0,.1);this.before=t;
  try{
   const g=this.g,v=this.view;
   if(this.mode==='play'){
    this.acc=min(this.acc+dt,step*5);
    while(this.acc>=step&&this.mode==='play'){
     this.acc-=step;const film=g.cutscene;
     g.tick([this.input(0),this.input(1)],step);
     if(g.cutscene!==film)this.skips=[false,false];
     if(g.finished){this.save();this.go('end')}
    }
    if(this.mode==='play'&&(g.changed!==this.saved&&t-this.savedAt>1500||t-this.savedAt>15000))this.save()
   }
   const scene=this.live?g:this.stage,list=this.live?g.drain():[];
   if(list.length){v.effect(g,list);this.sound.events(list,v)}
   let opts;
   if(!this.live)opts=titleView(v,[0,1].map(j=>this.ready[this.device(j)]),[0,1].map(j=>this.online[this.device(j)]));
   else if(this.mode==='end'||g.finished)opts=this.farewell(v);
   else opts=direction(g,v);
   // Changing resolution clears the canvas, so it happens before drawing, never after.
   this.adapt(raw);
   v.render(scene,min(dt,.05),opts);
   if(this.mode==='play')this.hud.play(g,{keys:this.keysOn,big:this.prefs.big,skip:this.skips.filter(Boolean).length,pads:!this.keysOn});
   this.sound.score(this.live?g.room.track:'port');this.sound.frame(scene,this.mode,dt);
   if(t-this.sent>45){this.sent=t;this.sync()}
  }catch(e){console.error(e);window.bellFail?.('画面遇到问题，进度已经保存。'+(e?.message||''));return}
  requestAnimationFrame(q=>this.frame(q))
 }
 farewell(v){
  const t=v.reduce?0:v.time*.09,a=Math.sin(t);
  return {camera:{eye:vec(3.4+a*1.5,5.1,17.6),target:vec(3.5,4.3,-1.2),fov:40},poses:[{look:.3,grin:true},{look:-.3,open:true}],fx:{bloom:.36,burn:.1}}
 }
}
const app=new App();
document.addEventListener('click',e=>{const el=e.target.closest('[data-do]');if(el){el.blur();app.act(el.dataset.do,+el.dataset.v||0)}});
window.addEventListener('keydown',e=>{if(window.__app)app.key(e,true)});
window.addEventListener('keyup',e=>{if(window.__app)app.key(e,false)});
window.addEventListener('blur',()=>app.down.clear());
window.addEventListener('resize',()=>{if(!window.__app)return;app.view.resize();app.hud.resize()});
window.addEventListener('pagehide',()=>{if(window.__app)app.save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&app.mode==='play')app.act('pause')});
await app.boot();
