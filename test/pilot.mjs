import {Game,materialsReady,count,titles} from '../post/web/game.mjs';
import {abs,sin,cos,PI,sign,round,step,dist,flat,clamp,hypot,unit,blank,Jump,Dash,Use,Power,Pair,Call,Recall,plus,V} from '../post/web/math.mjs';
export {Game,materialsReady,count,titles,abs,sin,cos,PI,step,dist,flat,clamp,hypot,unit,blank,Jump,Dash,Use,Power,Pair,Call,Recall,plus,V};
export const pp=q=>q?[q.x,q.y,q.z].map(v=>+v.toFixed(2)).join('/'):'.';
export function desc(g){
 return JSON.stringify({n:g.index,t:+g.t.toFixed(2),f:g.f,players:g.heroes.map(p=>pp(p)+' '+[p.ground,p.hang,p.hold,p.carried,p.pose].join('-')),guide:g.guide?.title,focus:pp(g.target()),special:g.special})
}
export class Pilot{
 constructor(opts={}){
  this.g=new Game({movies:false,...opts});this.frames=0;this.events=[];this.steps=[];this.capture=opts.capture||false;this.story=[];
  this.info=opts.info||false;this.onFrame=opts.onFrame;this.failures=0
 }
 get p(){return this.g.heroes}
 get f(){return this.g.f}
 say(t=''){if(this.info)console.log(t,desc(this.g))}
 check(y,msg='check'){if(!y)throw Error(msg+' failed '+desc(this.g))}
 replay(){
  const g=this.g,slot=g.save(),txt=desc(g);
  let other=new Game({movies:g.movies,save:slot});
  this.check(desc(other)===txt,'restore mismatch '+desc(other));this.g=other;g.dispose();return this
 }
 tick(cmd=blank()){
  const g=this.g;
  if(this.capture)this.steps.push(cmd.map(o=>({...o})));
  this.frames++;g.tick(cmd);this.onFrame?.(this,cmd);
  for(const e of g.drain()){
   if(e.type==='fall'||e.type==='burn')this.failures++;
   if(e.type==='voice')this.story.push(g.current?.line);
   this.events.push({...e,frame:this.frames})
  }
  for(const p of this.p)this.check(Number.isFinite(p.y)&&p.y>-40&&p.y<60,'nan or out of bounds');
  return this
 }
 wait(s=.18,cmd=null){for(let j=0;j<round(s*60);j++)this.tick(typeof cmd==='function'?cmd(j):cmd||blank());return this}
 until(test,cmd=null,max=5,msg='timeout'){
  for(let i=0;i<max*60;i++){
   if(test(i/60))return this;
   this.tick(typeof cmd==='function'?cmd(i/60):cmd||blank())
  }
  this.check(test(max),msg);return this
 }
 key(i,b=0,x=0,z=0,sec=0){const cmd=blank();cmd[i]={b,x,z};this.tick(cmd);return this.wait(sec)}
 tap(i,b=Use,sec=.2){this.key(i,b);return this.wait(sec)}
 both(b=Use,sec=.18){this.tick([{b},{b}]);return this.wait(sec)}
 steer(i,x,z,press=0,speed=1){
  let p=this.p[i],dx=x-p.x,dz=z-p.z,dd=hypot(dx,dz);
  const t=clamp(dd*1.54,.162,speed);
  return {b:press,x:dd<.071?0:t*dx/dd,z:dd<.071?0:t*dz/dd}
 }
 go(i,x,z,{b=0,jump=false,dash=false,at=.3,timeout=5,hold=.196,ground=false,both=false}={}){
  const a=t=>jump&&(t===0||b&Jump||t<(jump===true?.48:jump))?Jump:0;
  const goal=j=>(!ground||this.p[j].ground===ground)&&hypot(this.p[j].x-x,this.p[j].z-z)<at;
  const ii=both?[0,1]:[i];
  this.until(()=>ii.every(goal),t=>{
   const c=blank();
   for(let j of ii)c[j]=this.steer(j,x,z,a(t)|b|(dash&&t>=.14&&t<.2?Dash:0));
   return c
  },timeout,'go '+[i,x,z,ground].join(' '));
  return this.wait(hold)
 }
 walk(x,z,opt={}){return this.go(0,x,z,{...opt,both:true})}
 land(ground,i=null,timeout=5){return this.until(()=>this.p.every(p=>i!==null&&p.id!==i||(!ground?!!p.ground:p.ground===ground)),null,timeout,'land '+ground)}
 exit(x=this.g.room.exit.x,z=this.g.room.exit.z,timeout=6){
  let g=this.g,n=g.index;
  this.until(()=>g.index!==n||g.finished||g.transition,t=>this.p.map((p,i)=>this.steer(i,x+(.35*(i*2-1)),z)),timeout,'exit');
  this.until(()=>g.index!==n||g.finished,null,2.2,'depart');return this
 }
 current(){return this.g.index}
}
export function port(a){
 a.wait(.36);a.walk(2.16,-1.25);a.tap(0,Pair,.42).tap(0,Pair,.08);
 a.land('porch',1,2.1);a.tap(1);a.check(a.f.open,'porch lever');
 a.wait(1);
 // Walk along the stairs from the base.
 a.say('open');
 a.go(0,-.28,-1.54,{jump:true,ground:'s1'});a.go(0,2.17,-1.51,{jump:true,ground:'s2'});
 a.go(0,6.18,-1,{jump:true,ground:'porch'});a.exit();return a
}
export function lost(a,{miss=false,viaChest=true}={}){
 a.wait(.21).tap(0,Power).land('roof');a.go(0,-6,-1.32).tap(0);
 a.check(a.f.unclip,'unclip');
 a.until(()=>a.g.pinValid(a.g.by('chest')));
 if(miss){
  a.until(()=>a.g.by('chest').y>9.376,null,5).tap(1,Power,.63);a.check(!a.f.locked,'miss');
  a.tap(1,Power).tap(0,Power);
  a.until(()=>a.g.pinValid(a.g.by('chest')))
 }
 a.tap(1,Power);
 a.check(a.f.locked,'lock');a.say('locked');
 if(a.g.dir<0){a.tap(0,Power).wait(1.75)}
 if(viaChest){
  a.walk(0,0).tap(0,Power,.33).land('chest');
  a.walk(6.33,-1,{jump:true,ground:'shelf'}).tap(0)
 }else a.walk(6.32,-1).tap(0,Power).land('shelf').tap(1);
 a.check(a.f.open,'lost gate');a.exit();return a
}

export function sort(a){
 a.wait(.19).go(1,-13.5,-1.71).tap(1);
 a.land('roof',1).tap(0,Power).land('roof',0).land('floor',1);
 a.go(1,-13.42,3.358).go(1,-4.53,3.42);
 a.check(a.f.plate,'plate');
 a.go(0,-14.024,-3.7).go(0,1.542,-3.634).tap(0);
 a.check(a.f.low,'low');
 a.go(1,2.38,3.48).tap(0,Power).land('roof',1).land('floor',0);
 a.check(a.f.swap,'swap');
 a.tap(1,Power);
 a.go(0,9.692,-3.58).go(1,9.657,3.58);
 let z=a.g.by('rail').z;
 a.go(0,9.711,z).tap(0);a.check(a.f.fired,'fired');
 a.go(1,9.691,z).wait(1.632).tap(1);
 a.check(a.f.open,'caught');a.land('floor');
 let lane=z>0?-3.947:4.2;
 a.walk(9.68,lane).walk(14.76,lane).exit();return a
}

export function engine(a){
 const leap=(i,x,z,id,dash=true)=>a.go(i,x,z,{jump:true,dash,ground:id,at:.615,hold:.113});
 a.wait(.242).walk(-18.056,1.07);
 a.walk(-13.37,.094,{jump:true,dash:false,ground:'drive',at:.749,hold:.113});
 leap(1,-6.621,-2.368,'mesh');
 const wind=b=>[{b:Power},{b}];
 a.until(()=>a.f.ready&&a.g.pinValid(a.g.by('mesh')),wind(0),11);
 a.tick(wind(Power)).wait(.436);a.check(a.f.sync,'mesh frozen');
 leap(0,-6.64,-2.412,'mesh');a.walk(-1.071,-1.15,{jump:true,ground:'pulpit',at:.686});
 a.go(0,-.078,2.758).go(1,1.182,2.713);
 leap(1,4.826,2.665,'tram',false);
 a.until(()=>a.f.wind>.957,wind(0),7);a.tick(wind(Power)).wait(.483);
 leap(1,17.41,-2.344,'arrive',false);
 a.tap(1,Use,.287);a.check(a.f.open,'bridge');
 a.go(0,1.21,-1.39);leap(0,5.407,-2.326,'return1',false);
 leap(0,11.29,1.076,'return2');leap(0,16.881,-.073,'arrive');
 a.exit();return a
}

export function swing(a,{pin=true}={}){
 function grabs(n){
  a.until(()=>a.f.grabbed.every(v=>v===n),[{b:Use},{b:Use}],n===2?5:8,'grip '+n);
  a.until(()=>a.f.swings[n].a>.629&&a.f.swings[n].v>0&&a.p.every(p=>p.swing?.t>.21),null,9,'time '+n);
  if(pin){a.tap(1,Power,.246);a.check(a.f.pinned===n,'frozen')}
 }
 function letGo(x,z,to){
  a.tick(a.p.map((p,i)=>({b:Jump|Use,x:1,z:Math.sign(z-p.z)*.34})));
  if(to==='swing'){
   a.until(()=>a.f.grabbed.every(v=>v===2),()=>a.p.map((p,i)=>a.steer(i,15.08,z,Use|Jump)),2.81,'third hook');
  }else{
   a.until(()=>a.p.every(p=>p.ground===to),t=>a.p.map((p,i)=>a.steer(i,x,z,t<.892?Jump:0)),3,'reach '+to);
  }
 }
 a.wait(.22).walk(-23.42,1.63);
 grabs(0);letGo(-4.86,-1.274,'island');a.walk(-1.632,-2.212);grabs(1);letGo(15.626,1.54,'swing');
 grabs(2);letGo(28.594,1.742,'balcony');a.walk(29.029,2.57);a.tap(0,Use);
 a.check(a.f.open,'bell');a.exit();return a
}


import {porthole,airGates,ship,heatMeter} from '../post/web/flight.mjs';
export function boiler(a,{keys=false,miss=false}={}){
 a.wait(.233).walk(-3.2,.23).both();
 a.check(a.f.phase==='light','board');
 let n=0;
 function rub(){
  const p=a.g;
  p.gesture(0,'rub',.12,.5,'down');
  for(let j=0;j<5;j++){p.gesture(0,'rub',j%2?.12:.92,.5,'move');a.wait(.073)}
  p.gesture(0,'rub',.21,.5,'up')
 }
 if(keys)a.until(()=>a.f.phase==='fly',[{b:Power},{}],3);
 else rub();
 a.check(a.f.phase==='fly','takeoff');
 a.g.gesture(0,'rub',.1,.56,'down');
 let drag=false,pos=.1,course=[];
 a.until(t=>{
  if(a.f.j>course.length)course.push(a.f.perfect);return a.f.phase!=='fly'
 },t=>{
  const f=a.f,g=a.g,o=porthole(g,f.j,.26);
  let left=(o.y-2.716)/11.795-f.heat;
  let h=miss&&t<8.1?false:left>.008,firing=0;
  if(!keys&&h&&++n%5===0){
   let d=.241;
   if(pos<.24)drag=true;if(pos>.76)drag=false;pos=clamp(pos+(drag?1:-1)*d,.018,.982);g.gesture(0,'rub',pos,.56,'move')
  }
  return [{b:(keys&&h?Power:0)|(left<-.027?Jump:0)},{x:miss&&t<8.1?1:clamp((o.z-f.z)*.58-f.vz*.052,-1,1)}]
 },110,'flight');
 a.until(()=>a.f.open,null,5);a.land('tower');if(a.info)console.log('travel',a.f.perfect,'misses',a.events.filter(e=>e.type==='hit').length);
 a.exit();return a
}

import {atlas,skyPos} from '../post/web/constellation.mjs';
export function stars(a,{partial=true}={}){
 const travel=(m,id)=>{
  let n=a.f.tracks[m.lap];let goals=[...n.map((s,j)=>skyPos(m,j/31,s)),V(m.to+.981,m.hi,m.z1)];
  let j=0;
  a.until(()=>j>=goals.length,()=>{let cur=goals[j],p=a.p[id];while(j<goals.length-1&&flat(cur,p)<.792)cur=goals[++j];
   if(j===goals.length-1&&flat(cur,p)<.231)j++;let v=blank();v[id]=a.steer(id,cur.x,cur.z);return v
  },16.3,'star path '+id);
  a.wait(.22)
 };
 a.wait(.273);
 for(let k=0;k<2;k++){
  let m=atlas[k],i=m.ink,artist=a.g.room.items[k];
  a.go(i,artist.x,artist.z).tap(i,Use);
  a.check(a.f.artist===i,'pick pen');
  const pt=(x,z,phase)=>a.g.gesture(i,'paint',x,z,phase);
  const path=[[0,m.z0/14.84+.5],...m.stars,[1,m.z1/14.84+.5]];
  pt(...path[0],'down');
  for(let j=1;j<path.length;j++){
   let [x,z]=path[j],[sx,sz]=path[j-1];
   if(partial&&j===2){pt(sx,sz,'up');a.wait(.33).replay();pt(sx,sz,'down')}
   for(let l=1;l<=12;l++){pt(sx+(x-sx)*l/12,sz+(z-sz)*l/12,'move');a.wait(.035)}
  }
  pt(1,.5,'up');
  a.check(a.f.done[k],'finished drawing '+k);
  travel(m,1-i);
  a.check(a.f.lap===k+1,'finish lap '+k);
  travel(m,i)
 }
 a.check(a.f.open,'stars open');a.exit();return a
}

export function chime(a,{duel=false}={}){
 a.wait(.21);
 if(duel){
  a.walk(.14,5.65).both(.0+Use,.21);
  a.check(a.f.game,'match');a.until(()=>!a.f.game,t=>a.p.map((p,j)=>{const v=a.f.game.spawn;return a.steer(j,v.x,v.z,j?t%1<.25?Dash:0:t%1.6<.11?Power:0)}),32);
 }
 for(let k=0;k<4;k++){
  const ns=a.f.seq.map((seq,id)=>a.g.room.bells[id][seq[k]]);
  a.until(()=>ns.every((v,j)=>flat(v,a.p[j])<.36),()=>ns.map((v,j)=>a.steer(j,v.x,v.z)),6);
  a.both(Use);a.check(a.f.count.every(c=>c===k+1),'bells')
 }
 a.walk(-.01,-4.71).tap(1);a.check(a.f.read,'letters open');a.both(Power);a.check(a.f.open,'agreed');a.exit();return a
}

export function echo(a,{restore=false}={}){
 a.wait(.11);let pads=a.g.room.pads;
 a.until(()=>a.f.phase===1,()=>a.p.map((p,i)=>a.steer(i,pads[i].x,pads[i].z)));
 a.walk(-3.526,-2.287);a.check(a.f.phase===2,'tape');
 a.until(()=>a.f.lit,[{b:Power},{}],6);if(restore)a.replay();a.tick([{b:Power},{b:Power}]).wait(.274);
 a.check(a.f.pinned,'record pinned');
 a.walk(.174,-2.311);
 a.until(()=>a.f.bridge>=.986,[{b:Power},{}],6);a.tick([{b:Power},{b:Power}]).wait(.39);
 a.check(a.f.freezing,'shards');
 for(let q of a.g.room.shards){
  a.walk(q.x,q.z,{jump:true,dash:q.j!==0,at:.693,ground:q.id,hold:.084})
 }
 a.walk(23.19,2.029,{jump:true,at:.571,ground:'future'}).tap(1,Use);
 a.check(a.f.open,'gate');a.exit();return a
}


import {nextThreat} from '../post/web/escape.mjs';
export function escape(a,{mess=false}={}){
 a.wait(.32).both(Use);
 a.until(()=>a.f.end,t=>{
  const f=a.f,h=nextThreat(a.g),i=blank();if(!h||f.countdown||f.stun)return i;
  let d=h.x-f.x;
  if(mess&&!a.g.stats.tumbles)return i;
  if(h.kind==='up'&&d<10.934&&a.g.dir<0||h.kind==='down'&&d<10.621&&a.g.dir>0)i[0].b|=Power;
  if(h.kind==='hold'&&d<11.074&&!f.shield)i[1].b|=Power;
  for(let p of i){
   if(h.kind==='back')p.z=-1;
   if(h.kind==='front')p.z=1;
   if(h.kind==='leap'&&d<3.421)p.b|=Jump;
   if(h.kind==='race'&&d<3.411)p.b|=Dash
  }
  return i
 },120,'escape');
 a.until(()=>a.p.every(p=>p.ground),null,3);
 if(a.info)console.log('stairs',a.f.good,a.g.stats.tumbles,a.events.filter(e=>e.type==='hit').length);
 a.exit();return a
}


import {kingPos,arcShot,cleats,ropes,bells} from '../post/web/guardian.mjs';
export function owl(a,{rider=1,restore=false,delay=false}={}){
 a.wait(.291);
 for(let j=0;j<2;j++){
  a.go(j,bells[j].x,bells[j].z);a.until(()=>a.f.action==='dive');
  if(delay&&j===0){a.wait(1.86);a.until(()=>a.f.action==='dive',null,6)}
  if(restore)a.replay();
  a.tap(1,Power,.143).tap(0,Power,.381).until(()=>a.f.round>j,null,8);
 }
 for(let j=2;j<=3;j++){
  if(j===3)a.tap(0,Power).land('roof');
  a.until(()=>a.f.clock>2.773,null,6);
  a.tap(1,Power,.34);a.check(a.f.pin,'bullet lock');
  if(restore)a.replay();
  const q=arcShot(a.g);
  a.until(()=>a.f.action==='burst',()=>{
   const p=a.p[0],d=dist(p,q);
   return [a.steer(0,q.x,q.z,d<3.53?Dash:0),{}]
  },5.72,'bullet attack');
  a.until(()=>a.f.round>j,null,3.2)
 }
 a.land('arena');a.walk(ropes.x,ropes.z).tap(1-rider,Pair,.381).tap(1-rider,Pair,.11);
 a.until(()=>a.f.action==='ride',null,3);
 for(let j=0;j<3;j++){
  if(restore)a.replay();
  let end=cleats[j];
  a.until(()=>a.f.cut>j,t=>{
   let cmd=blank();cmd[rider].x=clamp((end.x-a.f.bank)*.521-a.f.steer*.076,-1,1);
   cmd[1-rider]=a.steer(1-rider,end.x,end.z,a.f.lined&&flat(a.p[1-rider],end)<.852?Use:0);
   if(j===1&&a.f.wave>1.32&&a.f.wave<1.8)cmd[1-rider].b|=Jump;
   return cmd
  },8,'rope '+j)
 }
 a.check(a.f.open,'owl freedom');if(a.info)console.log('owl',a.frames/60,a.f.errors,a.f.retries);
 a.wait(.31).exit();return a
}

export function dawn(a,{restore=false}={}){
 a.wait(.23).walk(10.43,2.63).tap(1);a.check(a.f.read,'read');
 a.until(()=>a.p.every((p,j)=>flat(p,a.g.room.seats[j])<.513),t=>a.p.map((p,j)=>a.steer(j,j?.87:-.87,-1.789)));
 a.both(Use);a.check(a.f.state==='write','seated');if(restore)a.replay();
 for(let j of [0,1]){
  a.g.gesture(j,'seal',.12,.36,'down');for(let k=0;k<31;k++)a.g.gesture(j,'seal',.12+.023*k,.439+.213*sin(k*.351+j),'move');
  a.g.gesture(j,'seal',.82,.511,'up')
 }
 a.tap(1,Power);a.both(Use,.311);a.check(a.f.state==='watch','signed');
 if(restore)a.replay();
 a.until(()=>a.g.finished,[{b:Power},{b:Power}],24);a.check(a.g.s.done,'ended');return a
}
import {rings,tension,lanes} from '../post/web/ribbon.mjs';
export function ribbon(a,{restore=false,miss=false}={}){
 a.wait(.5);
 for(let k=0;k<3;k++){
  a.land();
  if(k===1){
   a.go(1,a.p[0].x,a.p[0].z).tap(1,Pair,.38).tap(1,Pair,.03)
  }else{
   a.until(()=>tension(a.g)>=.999,[{x:-1},{x:1}],2);
   a.key(1,Jump)
  }
  a.check(a.f.flight,'launch');a.wait(.14);
  if(restore)a.replay();
  if(k===2&&miss){
   a.until(()=>!a.f.flight,[{},{x:1}],9).wait(1);
   a.check(a.f.misses===1,'retry');miss=false;k--;continue
  }
  a.until(()=>!a.f.flight,()=>{
   const h=a.f.flight,cs=blank(),goal=rings(k)[h.next]?.[1]??lanes[k+1];
   cs[h.id].x=clamp((goal-h.z)*1.45-h.v*.09,-1,1);
   cs[1-h.id].b=Power;return cs
  },21);
  a.check(a.f.across>=0,'touchdown');a.tap(a.f.across,Pair,.24).wait(1.44);
  a.check(a.f.lap===k+1,'pull')
 }
 a.check(a.f.methods===3,'methods');a.exit()
}
