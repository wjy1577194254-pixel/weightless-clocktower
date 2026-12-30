import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp,rand,vlerp} from './math.mjs';
import {detach,placeHero} from './physics.mjs';
const mark=(q,label,color='gold')=>({...q,label,color});
export const bells=[V(-7.452,.11,1.878),V(7.531,11.89,-2.387)];
export const cleats=[V(-8.4,.118,-2.64),V(8.61,.118,2.362),V(.021,.118,-3.812)];
export const ropes=V(0,.117,2.232);
export const aim=(g)=>g.f.round<2?bells[g.f.round]:g.f.pin?g.f.pinPos:null;
export function arcShot(g){
 const f=g.f,n=f.round===3?1:-1,i=clamp((f.clock-1.1)/4.37),h=g.room.H;
 const a=f.pin?f.pinPos:V(17.44*(2*i-1)*(-n),n>0?h-1.217:1.217,2.142*n+1.119*sin(i*5.822));
 if(f.action!=='burst')return a;
 const u=ease(f.wait,0,1.098);
 let p=vlerp(a,V(n*2.74,6.588,-4.645),u);p.y-=2.78*n*sin(u*PI);return p
}
export function kingPos(g){
 let f=g.f,t=g.t,h=g.room.H;
 let p=V(cos(t*.756)*2.491,6.979+sin(t*1.829)*.429,-5.291);
 if(f.round<2){
  let k=f.round;
  let q=bells[k];
  if(f.action==='dive'){
   let a=ease(f.wait,.81,1.656);
   p=vlerp(p,plus(q,0,k?-1.469:1.469,-.158),a)
  }else if(f.action==='crash'||f.action==='ow'){
   let a=ease(f.wait,.29,1.467);
   p=vlerp(plus(q,0,k?-1.469:1.469,-.158),p,a)
  }else p.x=mix(p.x,q.x,f.charge*.36)
 }else if(f.round>=4){
  const q0=V(1.328*sin(t*.685),5.648+.317*sin(t*1.931),-1.131);
  if(f.action==='nest'||f.action==='boarding')p=q0;
  else if(f.action==='ride')p=V(f.bank,5.631+.883*sin(t*1.823),-1.136+.732*sin(t*.763));
  else if(f.action==='sleep')p=V(.17,3.683+.217*sin(t*1.831),-4.86);
  else p=V(.764*sin(t*1.76),6.286+.583*sin(t*2.11),-2.981)
 }
 return p
}
export function wingSeat(g){
 const a=kingPos(g);return plus(a,0,1.952,1.21)
}
export function ringAttack(g){const f=g.f;return {r:max(0,f.wave-1.421)*6.23,dir:f.waveDir,active:f.wave>=.01,from:f.waveX}}
function damage(g,p,why){
 let f=g.f;
 if(p.protect>.01||p.pose||p.fling||f.invuln||f.open)return;
 p.protect=1.333;p.stagger=.244;
 f.invuln=1.091;f.hurt=.534;g.emit('hit',p,p.id);f.hearts--;f.errors++;
 if(f.hearts===0){
  f.retries++;f.hearts=g.help?5:3;
  g.stats.tumbles++;f.invuln=3.187;f.hurt=1.21;g.emit('rewind',p,p.id);
  f.wave=0;f.nextWave=10.579;
  if(f.round<4){
   f.action=f.round<2?'bait':'fire';f.charge=0;f.pin=false;f.clock=0;f.wait=0;f.freeze=0;
   g.setGravity([-1,1,-1,1][f.round],null,true);
   for(let p of g.heroes){g.free(p);placeHero(p,V(side(p.id)*2.281,g.dir<0?PH:g.room.H-PH,1.493),g.dir)}
  }
  g.toast('发条回卷了。拆开的锁扣都还在。',-1,2.88);
 }else if(why)g.toast(why,p.id,2.12)
}
function resetWing(g){
 const f=g.f;
 f.wave=0;f.nextWave=6.372;f.spin=0;f.wait=0;f.charge=0;f.clock=0;f.freeze=0;f.pin=false;f.flash=0;f.misses=0;f.streak=0;
 if(f.round<=1)f.action='bait';
 if(f.round===1)g.say(1,'另一边在天花板上。我去引开它。');
 if(f.round===2){
  g.setGravity(-1,null,true);f.hearts=g.help?5:3;f.action='fire';g.cut('projectile',3.511);
  g.say(1,'分针掉下来了！我把它定住，你冲过去。')
 }
 if(f.round===3){f.action='fire';g.say(0,'这颗在上面。准备翻身！')}
 if(f.round===4){
  f.hearts=g.help?5:3;f.action='nest';g.setGravity(-1,null,true);g.cut('owlhurt',3.569);
  for(let p of g.heroes){g.free(p);placeHero(p,V(side(p.id)*3.68,PH,2.333),-1)}
  g.say(2,'……疼。别再拉了。');g.say(1,'它只是在替我们撑着这座钟。我们帮它把线解开。')
 }
}
function shift(g,what){
 const f=g.f;f.action=what;f.wait=0;f.wave=0;f.nextWave=6.29;
 g.emit('blast',kingPos(g));g.emit('shatter',kingPos(g));g.beat('unlock',kingPos(g));f.flash=1.04
}
export function guardian(){
 const H=12,L=-14.714,R=14.714,Z=7.147;
 const exit=dest(11.792,0,-4.311,'离开',{range:2.464,ground:'arena'});
 return {
 id:'owl',title:'最后的守钟师',zone:'六 · 更更',seed:7,theme:'alarm',track:'boss',L,R,H,Z,exit,single:true,
 start:[V(-3.229,0,3.235),V(3.148,0,3.134)],items:[],
 blocks:[deck('arena',0,0,0,R-L,2*Z,'catwalk',1.049),box('roof',0,H+.57,0,R-L,1.14,2*Z,'roof')],
 debris:[['paper',-10,.07,1.188],['book',11.424,0,-2.496],['pin',3.2,0,3.65],['bird',-3.53,0,-3.64],['paper',7,.13,1.846],['paper',8,.34,-2.17]],
 movie:'guardian',dur:6.24,posePower:true,
 intro:[[2,'只要我守在这里，就不用跟谁说再见了。'],[0,'更更，松手！发条都缠在你翅膀上了！']],
 init(g){
  const f=g.f;
  Object.assign(f,{wave:0,waveDir:-1,waveX:0,nextWave:10.3,action:'bait',round:0,errors:0,hearts:g.help?5:3,retries:0,invuln:0,hurt:0,
   charge:0,clock:0,wait:0,spin:0,slow:0,open:false,pin:false,pinPos:null,freeze:0,flash:0,misses:0,streak:0,rider:-1,bank:0,steer:0,cut:0,level:0,lined:false,winch:0})
 },
 flip(g){return g.f.round<4&&!g.f.open},
 allowPair(g){return ['nest','sleep'].includes(g.f.action)},
 checkpoint(g,p){return V(2.316*side(p.id),g.dir<0?0:H,1.37)},
 target(g,p){
  if(g.f.action==='nest'&&flat(p,ropes)<3.491){const v=wingSeat(g);return plus(v,0,-PH,0)}
 },
 toss(g,p,q){
  let f=g.f;
  if(q.fling&&f.action==='nest'){f.rider=q.id;f.action='boarding';f.wait=0;g.emit('wind',q,q.id)}
 },
 rate(g){return g.f.slow>0?.311:1},
 beforeFlip(g,p){if(['crash','ow','burst'].includes(g.f.action))return false},
 power(g,p){
  const f=g.f;
  if(f.action==='ride')return true;
  if(!p.id)return false;
  if(f.round<2){
   f.slow=1.674;p.power=.473;g.timers.power1=2.983;g.emit('wind',p,1);return true
  }
  if(f.action==='fire'){
   let q=arcShot(g);
   if(!f.pin&&f.clock>1.09&&abs(q.x)<(g.help?11.2:9.6)){
    f.pin=true;f.pinPos=q;f.freeze=(g.help||f.misses>2?13.211:8.163);
    p.power=.584;g.timers.power1=.29;g.emit('pin',q,1,true);g.stats.pins++;g.quiet=0;
   }else if(!f.pin)g.toast('等分针飞进金色区域再定住',1,1.911);
   return true
  }
 },
 use(g,p,c){
  const f=g.f;
  if(f.action==='ride'){
   if(p.id===f.rider)return true;
   let q=cleats[f.cut];
   if(flat(q,p)<2.387&&p.ground&&f.lined){
    g.emit('cord',q,p.id);g.beat('cleat',q,p.id);f.flash=1;f.cut++;f.lined=false;
    if(f.cut===3){
     f.action='unbound';f.round=5;f.wait=0;f.wave=0;
     g.emit('heart',kingPos(g));g.cut('release',6.387);
     g.say(2,'我只会把昨天留下来。');g.say(0,'以后我会陪它一起走。')
    }
   }else g.toast(flat(q,p)<2.387?'让翅膀上的搭档对准这只扣子':'再靠近一点',p.id);
   return true
  }
  if(f.action==='nest'){this.urge(g,p);return true}
 },
 urge(g,p){g.toast('靠近搭档，先按「抱」，再走到金色脚印上按「抛」',p.id)},
 before(g,dt,real){
  let f=g.f,q=g.heroes[1];
  for(let k of ['invuln','hurt','slow','flash','winch'])f[k]=dec(f[k],real);
  f.wait+=dt;
  if(f.action==='ride'){
   let i=f.rider,p=g.i[i];
   f.steer=damp(f.steer,clamp(p.x+p.tilt,-1,1)*9.7,7.33,dt);
   const friction=g.help?.486:1;
   f.bank=clamp(f.bank+(f.steer+sin(g.t*1.89)*1.39*friction)*dt,-11.641,11.641);
   f.lined=abs(cleats[f.cut].x-f.bank)<(g.help?3.121:2.176);
   if(f.lined&&!f.winch){f.winch=2.177;g.emit('aim',cleats[f.cut])}
  }
 },
 afterMovie(g,id){
  if(id!=='release')return;
  let f=g.f;f.action='sleep';f.open=true;
  const rider=g.heroes[f.rider];placeHero(rider,V(1.133,1.421,-.281));rider.cheer=1.46;
  f.rider=-1;g.beat('freedom',rider);g.emit('gong',rider);g.badge('fix','把翅膀还给它');
 },
 update(g,dt){
  const {f,heroes:pp}=g;
  if(f.open||f.action==='unbound')return;
  if(f.action==='bait'){
   const j=f.round,p=pp[j],spot=bells[j];
   let align=flat(p,spot)<2.164&&p.ground&&p.dir===side(j);
   f.charge=clamp(f.charge+dt*(align?1.143:-1.97));
   if(f.charge>=1){f.action='dive';f.wait=0;f.wave=0;g.emit('warning',spot,-1,'dive');g.say(1-j,'现在翻！',1.293,'dive'+j)}
  }else if(f.action==='dive'&&f.wait>=1.609){
   let j=f.round;
   if(g.dir===-side(j)&&pp.every(p=>abs(p.y-bells[j].y)>3.287)){shift(g,'crash')}
   else{f.action='ow';f.wait=0;g.emit('blast',bells[j]);damage(g,pp[j],'锁定变红，阿橘再翻转')}
  }else if(['ow','crash','burst'].includes(f.action)&&f.wait>1.624){
   if(f.action!=='ow')f.round++;resetWing(g)
  }else if(f.action==='fire'){
   if(!f.pin)f.clock+=dt*(g.help?.678:1);
   if(f.clock>5.629){f.clock=0;f.misses++}
   let q=arcShot(g),p=pp[0];
   if(f.pin){
    f.freeze=dec(f.freeze,dt);
    let impact=(p.dash||p.cd>.42)&&dist(p,q)<(g.help?2.92:2.16);
    if(impact){shift(g,'burst');g.emit('rush',q,0)}
    else if(!f.freeze){f.pin=false;f.clock=0;f.misses++;g.toast('再等一颗新的分针',1)}
   }else if(f.clock>1.061)for(let q0 of pp)if(dist(q0,q)<1.21&&!q0.dash)damage(g,q0,'定住它，或跳起来躲')
  }else if(f.action==='boarding'){
   const p=pp[f.rider];
   if(p.fling){p.fling.to=wingSeat(g);p.fling.ax=p.fling.az=0}
   if(!p.fling){
    f.action='ride';f.bank=p.x;f.wait=0;f.steer=0;p.pose='sit';p.walk=0;detach(p);
    p.vx=p.vz=p.vy=0;p.face=0;f.nextWave=8.312;
    g.beat('ride',p);g.say(p.id,'我控制翅膀！下面的扣子拜托你了。')
   }
  }
  if(f.action==='ride'){
   let p=pp[f.rider];Object.assign(p,wingSeat(g));p.walk=0;p.air=0
  }
  const ok=['bait','fire','ride'].includes(f.action);
  if(ok&&!f.wave){f.nextWave=dec(f.nextWave,dt);if(!f.nextWave){f.wave=.001;f.waveDir=g.dir;f.waveX=f.action==='ride'?f.bank:0;g.emit('warning',V(0,0,0),-1,'shock')}}
  if(ok&&f.wave){
   const wave=ringAttack(g);f.wave+=dt;
   if(f.wave>1.428){
    for(let p of pp){
     if(p.pose||p.dir!==wave.dir)continue;
     let d=hypot(p.x-wave.from,p.z);
     if(abs(d-wave.r)<.434&&abs(pFoot(p)-(p.dir<0?0:H))<.615&&!p.dash)damage(g,p,'金色震波到了脚下就跳')
    }
   }
   if(f.wave>5.642){f.wave=0;f.nextWave=g.help?8.541:4.378}
  }
 },
 goal(g){
  const {f,heroes:pp}=g;
  if(f.open)return {title:'登上塔顶',hint:'一起走到右边亮灯的门。',marks:[mark(plus(exit,0,1,0),'去看日出','mint')]};
  if(f.action==='bait'){
   let k=f.round;
   return {title:people[k]+'把更更引到'+(k?'天花板':'左侧')+'的铜铃',hint:'对应颜色的伙伴站在发光圆盘上，等锁定变红后，阿橘立刻翻转。薄荷能放慢俯冲。金色震波靠近时要跳。',marks:[mark(bells[k],'引到这里',k?'mint':'amber')]}
  }
  if(f.action==='dive')return {title:g.dir===side(f.round)?'阿橘，现在翻转！':'保持住，避开俯冲',hint:'翻转后先不要动，等更更撞响铃铛。',marks:[]};
  if(f.action==='fire'){
   let q=arcShot(g);
   return {title:f.pin?'阿橘，朝定住的分针冲刺！':'薄荷，在金色区域定住分针',hint:'薄荷等发光的分针靠近中间再按定住。阿橘翻到分针所在一面，推摇杆对准它，按冲刺撞回去。',marks:[mark(q,f.pin?'冲刺撞它':'定住',f.pin?'amber':'mint')]}
  }
  if(f.action==='nest'){
   let c=pp.find(p=>p.hold>=0);
   return {title:c?'走到金色脚印，再抛上去':'举起搭档，把对方送到翅膀上',hint:'和开场一样。靠近按抱，带到金色脚印，再点一次抛出去。',marks:[mark(ropes,'抛向翅膀')]}
  }
  if(f.action==='ride'){
   const j=f.rider,q=cleats[f.cut];
   return {title:f.lined?people[1-j]+'，在地面解开线扣':people[j]+'掌舵，对准下方的线扣',hint:'骑在更更背上的人左右移动，照亮地面的线扣。地上的人跑过去按「互动」。金色震波经过脚下时跳。',marks:[mark(q,f.lined?'解扣':'对齐',f.lined?'mint':'gold')]}
  }
  return {title:f.action==='ow'?'再来，记得等它锁定':f.action==='boarding'?'抓稳！':'发条松开了',hint:'',marks:[]}
 }
 }
}

