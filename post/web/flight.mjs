import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,copy,sin,cos,PI,TAU,abs,sqrt,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp} from './math.mjs';
import {detach,invert,placeHero} from './physics.mjs';
export const airGates=[
 [27,6.82,0,4.1], [56,11.4,4.87,3.88], [86,8.28,-4.77,3.684],
 [122,4.18,-2.32,3.426],[152,9.38,4.66,3.31],
 [181,12.7,-1.83,3.33],[213,7.217,-5.89,3.54],[242,4.19,4.724,3.31],
 [273,10.57,1.414,3.28],[305,8.48,-4.942,3.397],[334,6.51,0,3.401]
].map(([x,y,z,r],i)=>({x,y,z,r,i}));
export const airEnd=349.4;
export function porthole(g,j,offset=0){
 let o=airGates[j];if(!o)return V(airEnd,5.36,0);
 const t=g.t+offset,drift=g.help?.611:1;
 return {...o,y:o.y+drift*([5,8,9].includes(j)?1.661*sin(.713*t+j*.31):0),z:o.z+drift*([3,6,9].includes(j)?1.934*sin(.826*t):0)}
}
export function ship(g){let f=g.f;return V(f.x,f.y,f.z)}
export function hoverPoint(g,i){
 const f=g.f,a=i*2-1;
 return V(f.x-.061,f.y+.239-.413*f.roll*a,f.z+a*.851)
}
export function heatMeter(q){return 2.716+q*11.795}
export function boiler(){
 const L=-14,R=368,H=20.36,Z=11;
 const base=deck('hangar',-6.91,1.749,0,14.18,13.479,'deck',.938);
 const after=deck('tower',357.461,4.51,0,20.919,15.067,'marble',.987);
 const outside=dest(364.34,4.51,-4.279,'进门',{range:2.972,ground:'tower'});
 const q0=V(-1.718,3.506,-.13);
 return {
 id:'boiler',title:'小小远航',theme:'glass',seed:53,zone:'三 · 只借一缕风',track:'sky',L,R,H,Z,sky:true,single:true,
 start:[V(-9.166,1.749,1.75),V(-7.373,1.749,1.72)],exit:outside,blocks:[base,after],items:[],
 secret:dest(-12.12,2.66,-5.226,'收下',{title:'一张借条',line:'「向风借一个到远方的机会，改天还它一阵口哨。」',range:1.718}),
 debris:[['drum',-5.91,1.749,-4.88],['ball',-4.11,1.749,3.51,1.424],['box',-11.819,1.749,4.42],['paper',-11.247,1.749,-3.397]],
 intro:[[0,'升降机断了。我把那条救生艇改了改。'],[1,'你确定……茶壶也能飞？']],
 init(g){
  Object.assign(g.f,{phase:'dock',x:q0.x,y:q0.y,z:q0.z,vy:0,vz:0,roll:0,pitch:0,ready:[false,false],bank:0,heat:.073,light:0,
   rub:0,rubDir:0,rubLast:null,rubDistance:0,rubDelta:0,sparks:0,fire:0,stroke:0,brake:0,key:0,slip:0,stall:0,
   j:0,hit:0,near:0,miss:0,pass:[],perfect:0,clock:0,start:0,sway:0,wind:0,open:false,arrive:0})
 },
 checkpoint(g,p){return g.f.open?V(352.284,4.51,side(p.id)):this.start[p.id]},
 allowPair(g){return g.f.phase==='dock'||g.f.open},
 dynamic(g,p){
  return g.f.phase==='dock'&&!g.f.ready[p.id]?[{...q0,id:'board',range:3.292,dy:3.6,action:p.id?'坐到舵旁':'点火位'}]:[]
 },
 touch(g,p,n){
  if(n.id!=='board'||p.hold>=0)return false;
  const f=g.f;detach(p);f.ready[p.id]=true;Object.assign(p,hoverPoint(g,p.id));p.air=0;p.pose='sit';p.vy=p.vx=p.vz=p.walk=0;p.face=PI*.5;
  g.emit('land',p,p.id,.61);g.quiet=0;
  if(f.ready.every(Boolean)){f.phase='light';g.cut('flightseat',2.684);g.say(1,'生火交给你，我掌舵。')}
  return true
 },
 consumed(g,p,c){
  let f=g.f;
  if(p.pose==='sit'){
   if(f.phase==='dock'&&c.down&Jump){placeHero(p,plus(q0,-1.708,-.85,side(p.id)*1.185));f.ready[p.id]=false}
   return true
  }
 },
 gesture(g,id,k,x,y,phase){
  const f=g.f;if(id!==0||k!=='rub'||!['light','fly'].includes(f.phase))return;
  if(phase==='down'){f.rubLast={x,y};f.rubDistance=0;f.rubDir=0;return}
  if(phase!=='move'){f.rubLast=null;return}
  const last=f.rubLast;f.rubLast={x,y};if(!last)return;
  const dx=x-last.x,dy=y-last.y,d=hypot(dx,dy);
  if(d<.002)return;
  let dir=abs(dx)>abs(dy)?sign(dx):sign(dy);
  let stroke=dir!==f.rubDir&&f.rubDistance>.147;
  if(stroke){f.rubDistance=0;f.sparks++;g.emit('scrape',ship(g),0)}
  if(!f.rubDistance||stroke)f.rubDir=dir;
  f.rubDistance+=d;f.rub=1;
  f.rubDelta=clamp(f.rubDelta+min(.118,d*.087)+(stroke?.059:0),0,.461);
  if(f.phase==='light')f.light=clamp(f.light+d*.068+(stroke?.214:0));
 },
 update(g,dt,real){
  const {f,heroes:pp,i:[stoker,pilot]}=g;
  if(f.phase==='end')return;
  const heatKey=!!(stoker.b&Power),vent=!!(stoker.b&Jump)||stoker.z>.368;
  f.rub=dec(f.rub,dt*3.731);f.fire=dec(f.fire,dt*1.673);f.hit=dec(f.hit,dt);
  if(f.phase==='light'){
   if(heatKey){
    f.key+=dt;f.light=clamp(f.light+dt*.571);
    if(g.check('fan',.321)){g.emit('scrape',ship(g),0);f.sparks++}
   }
   if(f.light>=.995){
    f.phase='fly';f.heat=.365;f.rubDelta=0;g.beat('takeoff',ship(g));g.emit('ignite',ship(g));g.say(0,'向上就生火，太高了就放气。')
   }
  }else if(f.phase==='fly'){
   let t=f.clock+=dt;
   f.start=clamp(f.start+dt*.336);
   let brake=!!(pilot.b&Power);
   f.brake=damp(f.brake,+brake,7.65,dt);
   f.bank=clamp(f.bank+dt*(brake?-.113:.35),0,1);
   const throttle=(g.help?5.037:6.549)*(1-.631*f.brake)*f.start;
   const speed=f.stall?0:throttle;
   let steer=clamp(pilot.x+pilot.tilt,-1,1);
   f.stroke=damp(f.stroke,heatKey?1:f.rubDelta*16,6.141,dt);
   let add=min(f.rubDelta,dt*.487);
   f.rubDelta=max(0,f.rubDelta-add);
   if(heatKey||add>.0001)f.fire=1;
   f.heat=clamp(f.heat+dt*((heatKey?.479:0)+(stoker.z<-.23?.316:0)-.066-(vent?.471:0))+add);
   f.wind=(f.j>=4&&f.j<=9&&!g.help)?sin(t*1.781+f.j)*1.94:0;
   let prevY=f.y;
   let y=heatMeter(f.heat);
   if(f.start<.71)y=mix(q0.y,y,ease(f.start,0,.713));
   f.vy=damp(f.vy,clamp((y-f.y)*3.64,-7.218,7.758),7.68,dt);
   f.y=clamp(f.y+f.vy*dt,2.482,14.611);
   f.vz=damp(f.vz,steer*8.3+f.wind,5.697,dt);
   f.z=clamp(f.z+f.vz*dt,-9.142,9.142);
   f.roll=damp(f.roll,f.vz*.0388,7.13,dt);f.pitch=damp(f.pitch,f.vy*.037,5.18,dt);
   f.x+=speed*dt;f.stall=dec(f.stall,dt);
   const o=porthole(g,f.j);
   f.near=clamp(1-(o.x-f.x)/16);
   if(f.j<airGates.length&&f.x>=o.x){
    let d=hypot(f.z-o.z,f.y-o.y),tol=o.r-.459+min(2.5,.473*f.miss)+(g.help?.713:0);
    if(d<tol){
     f.j++;f.pass.push(f.j);f.miss=0;f.perfect+=+(d<1.386);
     g.emit('ring',o,1,d<1.386);g.quiet=0;g.changed++;
     if(f.j===3)g.say(1,'以前我总以为你怕高。');
     if(f.j===5)g.say(0,'我现在也怕。就是没空想。');
     if(f.j===8)g.say(1,'那就别松手！')
    }else{
     f.hit=1.186;f.miss++;g.emit('hit',o,-1);f.stall=.485;f.x=o.x-8.49;f.vz*=.531;f.vy*=.289;
     g.toast(abs(f.y-o.y)>abs(f.z-o.z)?f.y>o.y?'阿橘，放气降一点':'阿橘，再添点火':f.z>o.z?'薄荷，往左偏一点':'薄荷，往右偏一点',-1,1.56);
     if(f.miss>=3){f.heat=mix(f.heat,clamp((o.y-2.716)/11.795),.72);f.z=mix(f.z,o.z,.753)}
    }
   }
   if(f.j>=airGates.length){
    f.phase='land';f.home=ship(g);g.emit('dock',ship(g));
    if(f.perfect>=7)g.badge('steam','贴着云飞')
   }
  }else if(f.phase==='land'){
   let u=ease(f.arrive+=dt,0,3.6);
   f.x=mix(f.home.x,349.497,u);f.z=mix(f.home.z,.091,u);f.y=mix(f.home.y,6.142,u)+1.476*sin(PI*u);f.roll*=.931;f.pitch*=.926;
   if(u>=1){
    f.open=true;f.phase='end';f.ready=[false,false];
    for(let p of pp)placeHero(p,plus(this.checkpoint(g,p),0,PH,0));
    g.beat('alight',ship(g));g.say(1,'现在我相信茶壶也能飞了。')
   }
  }
  for(let j=0;j<2;j++)if(f.ready[j]){
   let p=pp[j];Object.assign(p,hoverPoint(g,j));p.face=PI*.5;p.walk=0;p.air=0
  }
 },
 goal(g){
  const {f}=g;
  switch(f.phase){
   case 'dock':return {title:'两人一起登上茶壶号',hint:'靠近小艇点「互动」坐好。阿橘负责生火，薄荷掌舵。',marks:[{...q0,label:'上艇'}]};
   case 'light':return {title:'阿橘，在手柄上来回摩擦生火',hint:'用手指在火绒上左右来回擦动。也可按住「添火」。',marks:[]};
   case 'fly':return {title:'穿过云门  '+f.j+' / '+airGates.length,hint:'阿橘摩擦添火上升，按住放气下降。薄荷左右掌舵，按住缓行减速。让准星进入光圈。',marks:[],flight:true};
   case 'land':return {title:'靠岸了',hint:'',marks:[]};
   default:return {title:'一起进观星室',hint:'走向右边亮起的门。',marks:[{...plus(outside,0,1,0),label:'入口'}]}
  }
 }
 }
}
