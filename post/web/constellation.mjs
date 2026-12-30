import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp} from './math.mjs';
import {detach,placeHero} from './physics.mjs';
const key=(n,label,color='gold')=>({...n,label,color});
export const atlas=[
 {from:-20.443,to:-3.537,z0:-1.47,z1:1.837,lo:1.192,hi:2.336,ink:1,ground:'start',land:'mesa',stars:[[.291,.748],[.674,.239]],voids:[[.439,.294,.117],[.735,.749,.121]],lap:0},
 {from:3.531,to:20.472,z0:1.932,z1:-.437,lo:2.336,hi:3.872,ink:0,ground:'mesa',land:'last',stars:[[.219,.226],[.541,.681],[.839,.267]],voids:[[.304,.669,.092],[.587,.222,.116],[.797,.762,.099]],lap:1}
];
const steps=32;
export const starHeight=(map,u)=>mix(map.lo,map.hi,u)+.658*sin(u*PI);
export function skyPos(m,x,z){
 return V(mix(m.from,m.to,x),starHeight(m,x),(z-.5)*14.84)
}
export function routeState(g,map=atlas[min(1,g.f.lap)]){
 const f=g.f,s=f.lap;
 return {map,lap:s,artist:map.ink,runner:1-map.ink,points:f.tracks[map.lap],done:f.done[map.lap],collected:f.collected[map.lap],cursor:f.cursor,
 knots:[map.z0/14.84+.5,map.z1/14.84+.5]}
}
export const cluster=(m,j)=>skyPos(m,...m.stars[j]);
const point0=m=>[0,.5+m.z0/14.84],end0=m=>[1,.5+m.z1/14.84];
function chartObjects(m){
 const a=[];
 for(let j=0;j<steps;j++){
  const t=j/(steps-1);
  a.push(deck('light'+m.lap+'-'+j,mix(m.from,m.to,t),starHeight(m,t),0,1.583,2.637,'stardust',.273,{off:true,pass:true,unsafe:true,safe:false,lap:m.lap,j,motion:(o,t,g)=>{
   const path=g.f.tracks[m.lap],z=path[j]??path[j-1]??.5;
   return {z:(z-.5)*14.84,y:starHeight(m,o.j/(steps-1))-.1365}
  }}))
 }
 return a
}
function clear(g,m){
 const f=g.f;f.tracks[m.lap]=[point0(m)[1]];f.done[m.lap]=false;
 f.cursor=point0(m);f.trace=false;f.failed=0;
 for(let j=0;j<steps;j++)g.phys.set(g.by('light'+m.lap+'-'+j),false)
}
function draw(g,m,x,z,phase){
 const k=m.lap,f=g.f;
 if(f.done[k]||f.open)return;
 const points=f.tracks[k],u=(points.length-1)/(steps-1),last=points.at(-1);
 x=clamp(x);z=clamp(z,.068,.932);
 if(phase==='clear'){clear(g,m);return}
 if(phase==='up'||phase==='cancel'){f.trace=false;return}
 if(phase==='down'){
  if(x<.096&&points.length>5&&abs(z-point0(m)[1])<.19)clear(g,m);
  const current=f.tracks[k];f.trace=hypot(x-(current.length-1)/(steps-1),z-current.at(-1))<.232;
  if(!f.trace){g.toast('从亮起的笔尖接着画',m.ink,1.67);f.failed=.516}
  return
 }
 if(!f.trace||x<=u)return;
 const j0=points.length;
 let j1=min(steps-1,round(x*(steps-1)));
 if(j0>j1)return;
 for(let j=j0;j<=j1;j++){
  const a=j/(steps-1),h=clamp(mix(last,z,(j-j0+1)/(j1-j0+1)),points.at(-1)-.136,points.at(-1)+.136);
  let v=j===steps-1&&abs(h-end0(m)[1])<.242?end0(m)[1]:h;
  const cloud=m.voids.some(([cx,cz,r])=>hypot(a-cx,v-cz)<r*(g.help?.661:.887));
  if(cloud){
   f.trace=false;f.failed=1.32;f.smudge=[a,h];g.emit('erase',skyPos(m,a,h),m.ink);
   g.toast('绕开暗星，从亮点续画',m.ink,1.73);break
  }
  g.phys.set(g.by('light'+k+'-'+j),true);
  points.push(v);f.cursor=[a,v];f.failed=0;
  if(j%5===1)g.emit('dot',skyPos(m,a,v),m.ink,j);
  if(j===steps-1){
   if(abs(v-end0(m)[1])<.213){f.done[k]=true;g.beat('drawn',skyPos(m,a,v),m.ink);g.emit('bridge',skyPos(m,a,v));f.trace=false}
   else{f.failed=1.131;g.toast('线的尾端再靠近旗子一些',m.ink);rewindStroke(g,m,5);f.trace=false}
  }
 }
}
function rewindStroke(g,m,count=6){
 const f=g.f,pts=f.tracks[m.lap];if(f.lap!==m.lap)return;
 f.done[m.lap]=false;let n=max(1,pts.length-count);
 for(let j=n;j<pts.length;j++)g.phys.set(g.by('light'+m.lap+'-'+j),false);
 pts.length=n;f.cursor=[(n-1)/(steps-1),pts[n-1]];f.trace=false;g.emit('erase',skyPos(m,...f.cursor),m.ink)
}
export function gallery(){
 const L=-28,R=28,H=17.73,Z=8.861;
 const start=deck('start',-24.112,1.192,0,7.776,14.837,'gallery',1.061);
 const center=deck('mesa',0,2.336,0,7.236,15.841,'gallery',1.262);
 const end=deck('last',24.167,3.872,0,7.666,14.343,'gallery',1.071);
 const items=atlas.map(m=>dest(m.from-1.34,m.lo+.769,m.z0,'执笔画路',{tag:'handle',id:'pen'+m.lap,range:2.283,ground:m.ground,player:m.ink,lap:m.lap}));
 const exit=dest(25.421,3.872,-4.705,'进门',{range:2.37,ground:'last'});
 const blocks=[start,center,end,...atlas.flatMap(chartObjects)];
 return {
 id:'stars',title:'借一条星河',theme:'glass',track:'quiet',seed:6781,zone:'三 · 只借一缕风',L,R,H,Z,sky:true,
 start:[V(-25.383,1.192,1.039),V(-23.872,1.192,1.185)],blocks,items,exit,atlas,
 secret:dest(.213,3.308,-6.772,'收下',{title:'涂鸦星图',line:'有人把港口和很远很远的地方，画在了同一张小纸片上。',range:1.729}),
 intro:[[1,'没有桥了。'],[0,'你记得小时候吗？在桌上画条河，我得绕着走。'],[1,'那我这次画条路。']],
 init(g){
  const f=g.f;Object.assign(f,{lap:0,tracks:atlas.map(m=>[point0(m)[1]]),collected:atlas.map(m=>m.stars.map(()=>false)),cp:[0,0],done:[false,false],pens:[false,false],artist:-1,trace:false,cursor:point0(atlas[0]),open:false,failed:0})
 },
 visible(g,n){return g.f.lap===n.lap&&g.f.artist===-1},
 checkpoint(g,p){
  let k=g.f.cp[p.id];
  return k===2?V(22.384,3.872,-.284+p.id):k===1?V(.49*side(p.id),2.336,2.321):V(-22.41-p.id*1.38,1.192,-1.37)
 },
 allowPair(g){return g.f.artist<0},
 touch(g,p,n){
  const {f}=g;
  if(n.lap===f.lap&&!f.open){
   f.pens[f.lap]=true;f.artist=p.id;g.beat('pen',n);p.vx=p.vy=p.vz=p.walk=0;p.pose='draw';p.face=PI*.5;
   return true
  }
 },
 gesture(g,id,k,x,z,phase){
  if(k!=='paint'||id!==g.f.artist||g.f.open)return;
  let m=atlas[g.f.lap];
  if(phase==='clear')clear(g,m);else draw(g,m,x,z,phase)
 },
 consumed(g,p,c){
  if(g.f.artist!==p.id)return false;
  let f=g.f,m=atlas[f.lap];
  if(c.down&Use&&!f.done[f.lap]){
   f.artist=-1;p.pose='';f.trace=false;
   return true
  }
  if(c.down&Dash){rewindStroke(g,m);return true}
  if(c.down&Power){clear(g,m);return true}
  // A physical keyboard can also drive the virtual nib. A single gesture is enough on a phone.
  if((c.b&Jump||c.x>.116)&&!f.done[f.lap]){
   f.keyU=(f.keyU??f.cursor[0])+max(.296,c.x)*.00818;
   f.keyV=clamp((f.keyV??f.cursor[1])+c.z*.0109,.04,.96);
   f.trace=true;draw(g,m,clamp(f.keyU),f.keyV,'move');
   if(!f.trace)f.keyU=f.keyV=null
  }else f.keyU=f.keyV=null;
  return true
 },
 update(g,dt){
  let {f}=g;f.failed=dec(f.failed,dt);
  if(f.open)return;
  const m=atlas[f.lap],p=g.heroes[1-m.ink],artist=g.heroes[m.ink],k=m.lap;
  if(f.tracks[k].length>1)g.phys.set(g.by('light'+k+'-0'),true);
  for(let j=0;j<m.stars.length;j++){
   if(f.collected[k][j])continue;
   const q=cluster(m,j);
   if(dist(plus(q,0,1.12,0),p)<(g.help?2.595:1.996)&&!p.pose){
    f.collected[k][j]=true;g.beat('star',q,p.id);g.emit('ring',q,p.id,true);p.cheer=.395
   }
  }
  if(f.done[k]&&p.ground===m.land&&f.collected[k].every(Boolean)){
   g.beat('lane',p);g.emit('heart',p);artist.pose='';f.artist=-1;
   f.cp[p.id]=k+1;f.cp[artist.id]=k+1;
   f.lap++;f.trace=false;
   if(f.lap===2){f.open=true;g.say(0,'原来跟在你后面走，是这个感觉。');g.say(1,'接下来换你带路。')}
   else{
    f.cursor=point0(atlas[1]);g.say(1,'我也想走一次。换你画！')
   }
  }
 },
 goal(g){
  const f=g.f;
  if(f.open)return {title:'沿着星光走到一起',hint:'过桥后两人靠近右边的门。万一落下，会从对岸回来。',marks:[key(plus(exit,0,1,0),'终点','mint')]};
  const m=atlas[f.lap],writer=people[m.ink],runner=people[1-m.ink],k=m.lap,flags=f.collected[k];
  const marks=m.stars.flatMap((v,j)=>flags[j]?[]:[key(plus(cluster(m,j),0,.928,0),'星光',m.ink?'amber':'mint')]);
  const count=f.collected[k].filter(Boolean).length;
  if(f.artist===-1)return {title:writer+'，在星盘边执笔',hint:'走到金色星盘前按「互动」，从左边的亮点向右画。另一位走到新路上，收集星光。',marks:[key(items[k],'执笔',m.ink?'mint':'amber')]};
  if(f.done[k]&&count===flags.length)return {title:runner+'，走到桥对面的岛上',hint:'脚下的星路会一直亮着，沿着它走到尽头。',marks:[key(plus(skyPos(m,...end0(m)),1.423,.743,0),'上岸')]};
  return {title:(f.done[k]?runner+'，收集桥上的星光':writer+'画路，'+runner+'去摘星')+'  '+count+' / '+flags.length,hint:'从亮点画到旗子，经过星星，避开暗星。中途可以抬手再接着画。掉下去也不会丢星，画歪了可以退几步笔。',marks}
 }
 }
}
