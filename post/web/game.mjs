import {abs,cos,sin,PI,TAU,sqrt,floor,round,atan2,hypot,max,min,sign,on,turn,clamp,rand,copy,tween,smooth,dist,mix,ease,norm,arch,out,damp,dec,step,flat,V,plus,vlerp,pFoot,PH,PR,Jump,Dash,Use,Power,Pair,Call,Recall,Cat,Rabbit,people,neutral,blank,unit,side} from './math.mjs';
import {Mechanism,actor,foot,detach,invert,placeHero,motion} from './physics.mjs';
import {roomAt,count,titles} from './rooms.mjs';
export {materialsReady} from './physics.mjs';
export {titles,count};
const released=()=>({x:0,z:0,b:0,down:0,tilt:0});
const metrics=()=>({flips:0,catches:0,throws:0,rescues:0,tumbles:0,jumps:0,hugs:0,pins:0,duels:0,saved:0,high:0,dings:[0,0],wins:[0,0]});
const adventure=()=>({time:0,farthest:0,seen:[],secrets:[],stats:metrics(),badges:[],done:false,pins:[],stamp:0,photos:[],notes:[],lastChoice:-1,visits:[],best:{},day:new Date().toLocaleDateString('zh-CN')});
export function valid(s){return s?.version===1&&s.heroes?.length===2&&s.index>=0&&s.index<count&&Number.isFinite(s.s?.time)&&s.f&&s.world?.loose}
export class Game{
 constructor(options={}){
  const saved=options.save;
  this.s=adventure();this.help=!!options.help;this.movies=options.movies!==false;this.events=[];this.count=0;this.changed=0;this.generation=0;
  this.debug=!!options.debug;this.transition=null;this.finished=false;
  this.moveTo(valid(saved)?saved.index:options.index||0,valid(saved)?saved:null);
 }
 moveTo(index,save=null,again=false){
  if(this.phys){this.phys.dispose();this.phys=null}
  this.generation++;this.index=index;
  let r=this.room=roomAt(index);
  this.blocks=r.blocks;
  this.f={};this.dir=-1;this.t=0;this.real=0;this.quiet=0;this.idle=0;this.doortime=0;this.au=0;
  this.cutscene=null;this.transition=null;this.slomo=0;this.freeze=0;this.hover=0;this.hint=0;this.signal=0;this.sayGap=0;
  this.speech=[];this.flash=[];this.trails=[];this.trace=[];
  this.i=[released(),released()];this.last=[0,0];this.near=[null,null];this.guide=[];this.held=0;this.calls=[0,0];this.rubs=[0,0];
  this.heroes=r.start.map((v,i)=>foot(i,v.x,v.y,v.z));
  this.timers={};this.prior=null;this.frozen=null;this.finished=false;
  this.s.farthest=max(index,this.s.farthest);this.opened=false;
  if(save){
   const q=copy(save);
   for(const key of ['s','f','dir','t','real','quiet','heroes','timers','help'])this[key]=q[key];
   this.s.stats={...metrics(),...this.s.stats};this.s.secrets??=[];
   this.speech=q.speech||[];this.cutscene=q.cutscene;this.flash=q.flash||[];this.finished=!!q.finished;
  }
  this.phys=new Mechanism(this,save?.world);
  if(!save){
   r.init?.(this);
   this.s.visits[index]=(this.s.visits[index]||0)+1;
   if(!again){
    if(r.movie)this.cut(r.movie,r.dur||6.4);
    for(const line of r.intro||[])this.say(...line)
   }
   if(!this.s.seen.includes(index))this.s.seen.push(index)
  }else{
   for(const [id,on]of Object.entries(save.enabled||{}))this.phys.set(this.by(id),on);
   r.restore?.(this)
  }
  this.updateGuide();this.changed++;this.emit('room',this.heroes[0],-1,index);
 }
 dispose(){this.phys?.dispose();this.phys=null}
 by(id){return this.phys?.byId.get(id)}
 get stats(){return this.s.stats}
 get current(){return this.speech[0]}
 get paused(){return !!this.cutscene||!!this.transition||this.finished}
 get secret(){return this.s.secrets.find(v=>v.index===this.index)}
 get elapsed(){return this.s.time}
 get canFlip(){const f=this.room.flip;return typeof f==='function'?!!f(this):!!f}
 get canPair(){return this.room.allowPair?.(this)!==false}
 get heroTime(){return this.room.time?.(this)}
 save(){
  const enabled=Object.fromEntries(this.blocks.map(o=>[o.id,!o.off]));
  return copy({version:1,heroes:this.heroes,index:this.index,s:this.s,f:this.f,timers:this.timers,dir:this.dir,t:this.t,real:this.real,quiet:this.quiet,help:this.help,speech:this.speech,flash:this.flash,world:this.phys.save(),enabled,cutscene:this.cutscene,finished:this.finished})
 }
 emit(type,q=null,id=-1,v=null){
  if(type==='jump')this.stats.jumps++;
  if(this.events.length>120)this.events.shift();
  this.events.push({type,p:q?plus(q):null,id,v});
 }
 drain(){let e=this.events;this.events=[];return e}
 beat(which,q=null,who=-1){
  this.changed++;this.quiet=0;this.hint=0;
  this.emit('chime',q,who,which)
 }
 toast(text,id=-1,t=2.5,kind='help'){
  const a=this.flash;if(a.some(n=>n.text===text&&n.tt>.3))return;
  if(a.length>=3)a.shift();
  a.push({id,text,t,tt:t,kind})
 }
 say(id,line,sec=null,key=null){
  if(key!=null){if(this.f[key])return;this.f[key]=true}
  sec??=clamp(1.4+.125*line.length,2.38,5.4);
  if(this.speech.length>8)return;
  this.speech.push({id,line,sec,t:0});
 }
 skip(){
  if(this.cutscene){this.cutscene.t=this.cutscene.dur;this.doneMovie()}
  else if(this.speech.length){this.speech.shift();this.sayGap=.08}
 }
 doneMovie(){
  const m=this.cutscene;this.cutscene=null;
  if(m)this.room.afterMovie?.(this,m.id)
 }
 cut(id,dur){
  this.cutscene={id,dur,t:0};
  this.emit('movie',this.heroes[0],-1,id);
  if(!this.movies)this.doneMovie()
 }
 badge(id,title){
  if(this.s.badges.some(a=>a.id===id))return;
  this.s.badges.push({id,title});this.emit('badge',null,-1,title);this.toast('纪念章 · '+title,-1,3.2,'secret');
 }
 get itemReady(){return !!this.f.open}
 atExit(p){
  const o=this.room.exit;
  return o&&this.itemReady&&p.carried===-1&&flat(o,p)<=o.range&&abs(pFoot(p)-o.y)<(o.dy||1.26)&&p.dir===(o.dir||-1)&&(!o.ground||p.ground===o.ground||p.lastSolid===o.ground)
 }
 next(index=this.index+1){
  if(this.transition)return;
  this.s.best[this.index]=min(this.real,this.s.best[this.index]||1e9);
  const end=index>=count;
  this.transition={from:this.index,index,end,t:0,dur:1.15};
  this.emit('depart',this.room.exit||this.heroes[0]);
 }
 end(){
  this.s.done=true;this.finished=true;this.changed++;this.emit('finish')
 }
 restart(){this.moveTo(this.index,null,true)}
 check(t,dt){
  if(!this.timers[t]){this.timers[t]=dt;return true}return false
 }
 wind(p){return this.room.wind?.(this,p)||V()}
 checkpoint(p){
  const cp=this.room.checkpoint?.(this,p);
  let v=(Array.isArray(cp)?cp[p.id]:cp)||this.room.start[p.id];
  if(this.dir>0&&v.dir!==1&&this.room.backroof)v=V(v.x,this.room.H,v.z);
  return plus(v,0,-(v.dir||this.dir)*PH,0)
 }
 free(p){
  let who=this.heroes;
  if(p.hold>=0){who[p.hold].carried=-1;p.hold=-1}
  if(p.carried>=0){who[p.carried].hold=-1;p.carried=-1}
  if(p.hang)this.room.unhook?.(this,p);
  detach(p);p.pose='';p.fling=null
 }
 fall(p,why='fall'){
  if(p.pose==='reel'&&p.reel)return;
  if(this.room.fall?.(this,p,why))return;
  this.free(p);this.stats.tumbles++;
  this.emit(why,p,p.id);this.emit('poof',p,p.id);
  p.pose='reel';p.reel={from:plus(p),to:this.checkpoint(p),left:.68,dur:.68};p.vy=p.vx=p.vz=0;
  if(this.check('fallhelp',9)&&this.quiet>10)this.hint=max(this.hint,4)
 }
 canLift(p,q=this.heroes[1-p.id]){
  return this.room.id==='port'&&this.f.open&&p.ground==='porch'&&q.ground&&q.ground!=='porch'&&q.y<p.y-1&&!p.pose&&!q.pose&&p.hold<0&&q.hold<0&&flat(p,q)<9.3
 }
 catchWindow(p,q=this.heroes[1-p.id]){
  if(!this.canPair||!['port','engine','swing','stars','echo','lost'].includes(this.room.id))return false;
  const depth=(q.y-p.y)*p.dir;
  return !!p.ground&&!q.ground&&p.dir===q.dir&&!p.pose&&!q.pose&&!p.hang&&!q.hang&&!q.grab&&!q.fling&&p.hold<0&&q.hold<0&&q.carried<0&&q.air>.17&&q.vy*q.dir>2&&depth>.68&&depth<6.45&&flat(p,q)<8.7
 }
 savePartner(p,target){
  if(target.carried>=0||target.hold>=0||target.hang||target.pose==='reel'||p.pose||!p.ground)return false;
  this.free(target);target.pose='reel';
  const to=plus(p),dur=abs(target.y-p.y)>3?.8:.59;
  p.face=atan2(target.x-p.x,target.z-p.z);p.act=.62;
  target.reel={from:plus(target),to,left:dur,dur,friend:true,owner:p.id};
  this.slomo=0;this.emit('heart',p,p.id);
  this.emit('rescue',target,p.id);this.stats.rescues++;return true
 }
 reel(p,dt){
  let h=p.reel;if(!h){p.pose='';return}
  const anchor=this.heroes[h.owner];if(anchor?.ground&&anchor.dir===p.dir)h.to=plus(anchor);
  h.left=dec(h.left,dt);let u=1-h.left/h.dur;
  Object.assign(p,vlerp(h.from,h.to,smooth(u)));p.y-=p.dir*2.12*sin(u*PI);
  if(!h.left){placeHero(p,h.to,this.room.personalGravity?.(this,p,this.dir)??this.dir);p.reel=null;p.cheer=.41;this.emit('catch',p,p.id)}
 }
 canReach(p,n,extra=0){
  if(!n||n.player!=null&&n.player!==p.id||n.ground&&p.ground!==n.ground||n.dir&&p.dir!==n.dir)return false;
  if(n.valid&&!n.valid(this,p))return false;
  return flat(n,p)<(n.range||2.12)+extra&&abs(n.y-p.y)<(n.dy||1.66)+extra*.65
 }
 items(p){
  const r=this.room;
  const list=(r.items||[]).filter(n=>r.visible?.(this,n,p)!==false);
  if(r.secret&&!this.secret)list.push(r.secret);
  let q=r.dynamic?.(this,p);if(q)list.push(...q);
  return list
 }
 nearest(p){
  let winner=null,score=1e6;
  for(let n of this.items(p)){
   if(!this.canReach(p,n))continue;
   const d=dist(p,n)+(n===this.room.secret?1:0)-(n.priority||0);
   if(d<score){score=d;winner=n}
  }
  return winner
 }
 target(p=this.heroes[1]){return this.room.freezable?.(this,p)}
 grabSecret(p,n){
  if(!n||this.secret)return;
  this.s.secrets.push({index:this.index,title:n.title,line:n.line});this.changed++;
  this.toast(n.title+'  ·  '+this.s.secrets.length+' / '+titles.filter(t=>t.hasSecret).length,p.id,3.9,'secret');
  this.say(p.id,n.line);this.emit('secret',n,p.id);p.cheer=.81
 }
 use(p,c){
  if(p.carried>=0)return;
  const n=this.nearest(p);
  if(n){
   p.act=.46;p.face=atan2(n.x-p.x,n.z-p.z);
   if(n===this.room.secret){this.grabSecret(p,n);return}
   if(this.room.touch?.(this,p,n,c)){this.emit('handle',n,p.id,n.tag);return}
  }
  if(this.room.use?.(this,p,c))return;
  let prop=null,dd=1.68;
  for(let o of this.phys.props){let d=dist(p,o);if(d<dd){prop=o;dd=d}}
  if(prop){this.phys.jumpProp(p,prop.idx,1.08);p.act=.36;this.emit('kick',prop,p.id);return}
  this.call(p)
 }
 call(p){
  this.calls[p.id]=1.67;p.cheer=.59;this.signal=1.79;
  this.emit('call',p,p.id);
  if(this.calls[1-p.id]>.58&&dist(p,this.heroes[1-p.id])<3.4&&this.check('hello',2.3)){
   this.emit('heart',p,p.id);this.badge('echo','两声晚安')
  }
 }
 pair(p,c){
  let buddy=this.heroes[1-p.id];
  if(!this.canPair||p.pose||p.hang||p.fling)return;
  if(p.carried!==-1){this.throw(buddy,p,true);return}
  if(p.hold>=0){this.throw(p,buddy);return}
  if(this.canLift(p,buddy)&&this.savePartner(p,buddy))return;
  if(this.room.pair?.(this,p,c,buddy))return;
  if(buddy.pose||buddy.hang||buddy.fling){this.call(p);return}
  const d=flat(p,buddy);
  if(d<2.27&&abs(p.y-buddy.y)<1.92&&p.dir===buddy.dir){
   this.free(buddy);
   p.hold=buddy.id;buddy.carried=p.id;buddy.stagger=0;buddy.vy=buddy.vx=buddy.vz=0;buddy.dash=0;
   p.linkTime=.255;buddy.linkTime=.255;p.face=atan2(buddy.x-p.x,buddy.z-p.z);
   buddy.above=plus(buddy);this.emit('hug',p,p.id);this.stats.hugs++;
   if(this.stats.hugs===7)this.badge('hugs','随身行李');
   return
  }
  if(p.ground&&d<7.7&&abs(p.y-buddy.y)<6.27&&buddy.air>.23&&buddy.vy*this.dir>1&&this.savePartner(p,buddy))return;
  this.call(p);this.toast('靠近'+people[buddy.id]+'再按「抱」',p.id,1.74)
 }
 carry(p){
  if(p.hold<0)return;
  const q=this.heroes[p.hold],h=out(.255-p.linkTime,0,.255),y=clamp(p.y-p.dir*1.64,PH,this.room.H-PH);
  let goal=V(p.x+sin(p.face)*.107,y,p.z+cos(p.face)*.107);
  Object.assign(q,vlerp(q.above||goal,goal,h));q.ground=null;q.speed=q.walk=0;q.face=p.face+.27*sin(p.stride*.5);q.vy=q.vx=q.vz=0;q.air=0
 }
 throw(p,buddy,escape=false){
  if(p.hold<0)return;
  let c=this.i[p.id]||released(),m=hypot(c.x,c.z),a=m>.2?atan2(c.x,c.z):p.face;
  const where=!escape&&this.room.target?.(this,p,buddy);
  p.hold=-1;buddy.carried=-1;p.throwTime=.5;buddy.linkTime=0;buddy.grab=null;
  buddy.vx=sin(a)*(escape?2.63:8.74);buddy.vz=cos(a)*(escape?2.63:8.74);
  buddy.vy=-p.dir*(escape?12.5:14.73);buddy.air=.023;buddy.launched=true;buddy.spent=false;buddy.buffer=0;buddy.dash=0;
  if(where){
   const y=where.y-p.dir*PH;buddy.fling={from:plus(buddy),to:V(where.x,y,where.z),t:0,dur:1.07,ax:0,az:0};
   p.face=atan2(where.x-p.x,where.z-p.z)
  }
  this.stats.throws++;this.emit('toss',buddy,buddy.id);
  this.room.toss?.(this,p,buddy)
 }
 flying(p,dt){
  let h=p.fling,c=this.i[p.id];h.t+=dt;
  const u=clamp(h.t/h.dur);
  h.ax=clamp(h.ax+c.x*dt*2.61,-1.12,1.12);h.az=clamp(h.az+c.z*dt*2.61,-1.2,1.2);
  p.x=mix(h.from.x,h.to.x,ease(u,.225,.938))+h.ax;p.z=mix(h.from.z,h.to.z,ease(u,.07,.93))+h.az;
  p.y=mix(h.from.y,h.to.y,u)-p.dir*3.76*4*u*(1-u);
  p.face+=turn(p.face,atan2(h.to.x-h.from.x,h.to.z-h.from.z))*min(1,dt*13);
  p.vy=(h.to.y-h.from.y-15.04*p.dir*(1-2*u))/h.dur;p.vx=p.vz=0;
  if(u>=1){p.fling=null;p.vy=p.dir*8.92;p.y=h.to.y-p.dir*.018;p.coyote=0}
 }

 setGravity(d,source=null,force=false){
  if(d===this.dir)return false;
  this.dir=d;this.phys.force(d);
  this.slomo=.54;this.hover=.41;
  for(let p of this.heroes){
   if(p.pose==='reel'){p.reel.to=this.checkpoint(p);p.reel.land=null}
   if(this.room.personalGravity){const target=this.room.personalGravity(this,p,d);if(target!==d){invert(this,p,target);continue}}
   if(p.hang&&this.room.invertGrip?.(this,p)===true)continue;
   if(p.hang)this.room.unhook?.(this,p);
   p.fling=null;invert(this,p)
  }
  if(!force)this.stats.flips++;
  this.emit('flip',source||this.heroes[0],0,d);
  this.room.flipped?.(this,d);return true
 }
 pinValid(o){
  if(!o)return false;
  let e=this.room.pinError?.(this,o);
  return e!=null?abs(e)<=(this.help?1.54:1):o.notch!=null?abs(o.y-o.notch)<=(o.tolerance||1.24)*(this.help?1.45:1):true
 }
 power(p,c){
  if(p.pose&&!this.room.posePower||p.fling)return;
  const id=p.id,key='power'+id;
  if(this.timers[key])return;
  if(this.room.power?.(this,p,c))return;
  if(id===0){
   if(!this.canFlip){this.call(p);this.room.noflip?.(this,p);return}
   if(this.room.beforeFlip?.(this,p)===false)return;
   this.timers[key]=this.room.recovery||.684;
   p.power=.55;this.setGravity(-this.dir,p);return
  }
  let o=this.target(p);
  if(!o||o.lock){this.call(p);this.room.nopin?.(this,p);return}
  p.power=.52;this.timers[key]=.262;
  if(o.frozen){
   this.phys.fix(o,false);
   this.emit('unpin',o,p.id);this.room.release?.(this,o,p)
  }else{
   let ok=this.pinValid(o);
   if(this.room.tryPin?.(this,o,p,ok)===false)return;
   this.phys.fix(o,true,ok?o.notch??null:null);this.emit('pin',o,p.id,ok);
   if(ok){this.stats.pins++;this.freeze=.061}
   else if(this.check('early',4))this.toast('再按一次松开，等金圈亮起',1,2.4);
   this.room.frozen?.(this,o,ok,p)
  }
 }
 gesture(id,k,x,y,phase){
  if(this.paused)return;
  this.room.gesture?.(this,id,k,x,y,phase)
 }
 requestHint(){
  this.hint=12;this.signal=3.48;this.emit('hint');this.updateGuide()
 }
 updateGuide(){
  this.near=this.heroes.map(p=>this.nearest(p));
  this.guide=this.room.goal(this);
  if(!this.guide)this.guide={title:this.room.title,hint:'',marks:[]}
 }
 tick(inputs=blank(),dt=step){
  if(this.finished)return;
  this.count++;this.real+=dt;this.s.time+=dt;
  const r=this.room;
  for(let i=0;i<2;i++){
   const q=inputs[i]||{},b=q.b|0;
   this.i[i]={x:clamp(+q.x||0,-1,1),z:clamp(+q.z||0,-1,1),b,down:(q.down|0)|(b&~this.last[i]),tilt:clamp(+q.tilt||0,-1,1)};
   this.last[i]=b;this.calls[i]=dec(this.calls[i],dt)
  }
  if(this.transition){
   const tr=this.transition;tr.t+=dt;
   if(tr.t>=tr.dur){
    if(tr.end){this.transition=null;this.end()}
    else {
     const old=this.last;
     this.moveTo(tr.index);this.last=old;this.au=.96
    }
   }
   return
  }
  this.au=dec(this.au,dt);
  this.sayGap=dec(this.sayGap,dt);
  if(this.current&&!this.sayGap&&(!this.cutscene||r.dialogDuring)){
   if(!this.current.t)this.emit('voice',this.heroes[this.current.id],this.current.id,this.current.line.length);
   this.current.t+=dt;if(this.current.t>=this.current.sec){this.speech.shift();this.sayGap=.172}
  }
  this.flash=this.flash.filter(j=>(j.tt=dec(j.tt,dt))>0);
  if(this.cutscene){
   this.cutscene.t+=dt;
   r.during?.(this,this.cutscene,dt);
   if(this.cutscene.t>=this.cutscene.dur)this.doneMovie();
   return
  }
  this.slomo=dec(this.slomo,dt);this.hover=dec(this.hover,dt);
  this.hint=dec(this.hint,dt);this.signal=dec(this.signal,dt);
  this.quiet+=dt;this.idle+=dt;
  for(const key in this.timers)this.timers[key]=dec(this.timers[key],dt);
  if(this.i.some(c=>c.b||c.down||hypot(c.x,c.z)>.2))this.idle=0;
  if(this.freeze>0)this.freeze=dec(this.freeze,dt);
  let rate=this.slomo?.54:1;
  let o=this.target();
  if(o&&!o.frozen&&o.notch!=null&&abs(o.y-o.notch)<(o.tolerance||1.24)*1.45&&abs(o.vel)>.36)rate=min(rate,this.help?.316:.535);
  if(this.freeze)rate=.127;
  const delta=dt*rate*(r.rate?.(this)??1);
  this.t+=delta;
  const {heroes:pp,i:input}=this;
  r.before?.(this,delta,dt);
  let paired=false;
  for(const p of pp){
   const q=pp[1-p.id];
   if(!this.catchWindow(p,q))continue;
   if(!this.timers.reaction){
    this.timers.reaction=3;this.slomo=.68;
    this.toast(people[p.id]+'，按住「接住」！',p.id,.92)
   }
   if(input[p.id].b&Pair){paired=this.savePartner(p,q);if(paired)this.badge('caughtYou','有我在')}
  }
  for(let p of pp){
   const c=input[p.id];
   if(p.pose==='reel'||r.consumed?.(this,p,c))continue;
   if(c.down&Power)this.power(p,c);
   if(c.down&Recall)r.recall?.(this,p,c);
   if(c.down&Call)this.call(p);
   if(c.down&Use)this.use(p,c);
   if(c.down&Pair&&!paired){this.pair(p,c);paired=true}
   if((c.down&Jump)&&p.carried>=0){this.throw(pp[p.carried],p,true);c.down&=~Jump}
  }
  if(!r.stopTime?.(this))this.phys.move(delta);
  for(let p of pp){
   const c=input[p.id];
   if(p.pose==='reel'){this.reel(p,delta);continue}
   if(p.fling){this.flying(p,delta);continue}
   let controls=r.adapt?.(this,p,c)||c;
   motion(this,p,controls,delta);
   if(p.ground&&p.air===0)this.stats.high=max(this.stats.high,pFoot(p));
   if(p.hold>=0)this.carry(p);
  }
  r.update?.(this,delta,dt);
  if(r.exit&&this.itemReady&&pp.every(p=>this.atExit(p))){
   this.doortime+=dt;if(this.doortime>.26&&!this.cutscene)this.next()
  }else this.doortime=0;
  if(this.quiet>=(this.help?13:26)&&!this.hint&&!this.timers.nudge&&this.idle<9){
   this.timers.nudge=this.help?21:37;this.hint=6.66
  }
  this.updateGuide()
 }
}
