import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,copy,sin,cos,PI,TAU,abs,sqrt,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp} from './math.mjs';
import {detach,invert,placeHero} from './physics.mjs';
const mark=(n,label,color='gold',more={})=>({...n,label,color,...more});
const tag=(id,x,y,z,action,player,ground,more={})=>dest(x,y,z,action,{id,tag:'pull',range:2.43,ground,player,...more});
const signet=(x,y,z,title,line)=>dest(x,y,z,'收下',{title,line,range:1.62});
const gapHint='按住「跳」，用摇杆在空中调整，快到对面时按「冲刺」。掉下去会回上一块安全平台。';
const gate=(exit)=>({title:'一起登上右边的升降机',hint:'两人走到亮灯的门口。如果搭档掉下去，原地等一等。',marks:[mark(plus(exit,0,1,0),'出口','mint')]});
const slotTrip=(x,h)=>V(x,h+.5,0);
export function engine(){
 const L=-24,R=24,Z=7.95,H=13.2;
 const gears=[
  gear('drive',-13.37,.389,.094,3.356,.24,'gear',.943,{angle:-1.673,through:true}),
  gear('mesh',-6.599,1.05,-2.374,2.928,-.288,'blueGear',.893,{angle:2.708,through:true})
 ];
 const center=deck('pulpit',-.291,1.62,0,5.062,11.7,'gallery',.861);
 const far=deck('arrive',19.632,3.891,-.322,8.736,12.27,'gallery',.829);
 const start=deck('quay',-20.73,0,1.591,6.54,11.573,'deck',.772);
 const lever=tag('motor',18.572,4.673,-2.857,'放下过桥齿轮',1,'arrive',{range:2.614});
 const tram=box('tram',4.798,1.756,2.711,3.34,.726,3.414,'drawStep',{
  motion:(o,t,g)=>{const k=g.f.wind;return V(mix(4.798,12.661,k),mix(1.756,3.429,k)+1.164*sin(PI*k),mix(2.711,-1.981,k)+.941*sin(PI*k))}
 });
 const middles=[
  gear('return1',5.467,2.38,-2.34,2.479,.691,'blueGear',.744,{off:true,through:true}),
  gear('return2',11.303,3.061,1.079,2.677,-.811,'gear',.737,{off:true,through:true})
 ];
 const wall=box('cage',-3.107,4.61,0,.643,13.126,Z*2,'stripeGate',{nogrip:true,off:false});
 const ring=V(-.078,1.719,2.797);
 const exit=dest(21.308,3.891,-3.781,'进门',{range:2.438,ground:'arrive'});
 return {
 id:'engine',title:'咬合井',zone:'二 · 一齿之差',seed:32,theme:'brass',track:'work',L,R,H,Z,start:[V(-21.691,0,2.388),V(-20.012,0,2.351)],
 blocks:[start,...gears,wall,center,tram,far,...middles],items:[lever],exit,gears,tram,ring,
 secret:signet(-.967,3.21,-5.243,'齿轮上的刻字','「坏了就修，千万别扔。」下面有一行小字。也包括我们。'),
 intro:[[0,'整座楼的钟都卡在十一点五十九。'],[1,'但我们的脚底下，怎么还在转？']],
 init(g){Object.assign(g.f,{ready:false,active:false,sync:false,speed:.268,open:false,cp:[0,0],wind:0,rate:0,turn:false,angle:0,lift:0})},
 visible(g,n){return !g.f.open},
 before(g,dt){
  const {heroes:[p,q],i,f}=g;
  const drive=gears[0],driven=gears[1],mult=g.help?.716:1;
  f.active=!!(i[0].b&Power)&&(f.sync?flat(p,ring)<2.191&&p.ground==='pulpit':p.ground==='drive');
  let speed=f.active?1.042:.205;
  if(f.sync)speed=.199;
  f.speed=damp(f.speed,speed*mult,6.315,dt);
  drive.spin=f.speed;driven.spin=-f.speed*1.138;
  f.ready=!!(p.ground==='drive'&&q.ground==='mesh'&&f.active);
  if(f.active)p.power=.335;
  if(f.sync&&!f.open){
   f.rate=damp(f.rate,f.active?.223:-.168,4.67,dt);
   if(!tram.frozen)f.wind=clamp(f.wind+dt*f.rate);
   f.angle+=dt*(tram.frozen?0:f.rate*5.72)
  }
  f.turn=!!(q.ground==='tram');
  if(f.open)f.lift=min(1,f.lift+dt*1.49)
 },
 checkpoint(g,p){
  const k=g.f.cp[p.id];
  return k===2?V(17.38,3.891,-1.122+p.id*1.467):k===1?V(-.74,1.62,2.78*(p.id?-.362:1)):this.start[p.id]
 },
 power(g,p){
  if(!p.id){
   if(!g.f.active)g.toast(g.f.sync?'站在中间平台的铜盘上，按住「上弦」':'跳上第一只齿轮，按住「上弦」',0,2.469);
   else g.emit('wind',p,p.id);
   return true
  }
  if(!g.f.sync&&!g.f.ready){g.toast('阿橘在大齿轮按住上弦，薄荷站上蓝齿轮',1,2.86);return true}
 },
 freezable(g){return g.f.open?null:g.f.sync?tram:gears[1]},
 pinError(g,o){return o===gears[1]?turn(o.angle,1.501)/(g.help?.681:.528):0},
 tryPin(g,o,p,ok){
  if(o===gears[1]&&!ok){
   p.act=.352;g.emit('click',p,1);g.toast('等指针进了发光扇区再定住',1,1.951);return false
  }
 },
 frozen(g,o,ok){
  if(o===gears[1]&&ok){
   g.f.sync=true;g.phys.fix(o,true,1.501);o.lock=true;g.phys.fix(gears[0],true);
   g.phys.set(g.by('cage'),false);g.beat('mesh',o);g.say(0,'过去吧。等我把拖车送到另一边。');return
  }
  if(o===tram){g.emit('spark',o,1);g.quiet=0}
 },
 touch(g,p,n){
  if(n===lever&&g.f.sync){
   const f=g.f;f.open=true;g.beat('bridge',lever);
   g.phys.set(tram,false);for(let o of middles)g.phys.set(o,true);
   g.say(1,'这次换我给你铺路。别往下看。');return true
  }
 },
 update(g,dt){
  for(const p of g.heroes){
   let c=g.f.cp;
   if(p.ground==='pulpit'&&c[p.id]<1){
    c[p.id]=1;g.quiet=0;
    if(p.id===1)g.say(1,'我上车，你给它上弦。',2.633,'chatted')
   }
   if(p.ground==='arrive')c[p.id]=2;
   if(p.ground==='tram'&&!g.f.once){g.f.once=true;g.quiet=0}
  }
 },
 goal(g){
  const {heroes:[p,q],f}=g;
  if(f.open&&p.ground==='arrive')return gate(exit);
  if(f.open)return {title:'阿橘，踩过两枚新齿轮',hint:gapHint,marks:[mark(plus(middles[0],0,.86,0),'先往里','mint'),mark(plus(middles[1],0,.84,0),'再往外')]};
  if(!f.sync){
   let r0=p.ground==='drive',r1=q.ground==='mesh';
   let title=r0&&r1?(f.active?'指针进了金色扇区，薄荷定住！':'阿橘按住「上弦」'):'阿橘站大齿轮，薄荷跳到蓝齿轮';
   let hint=r0&&r1?'橘色手柄持续按住「上弦」，蓝齿轮中心的针进入金色区域时，薄荷点「定住」。':gapHint;
   return {title,hint,marks:[mark(plus(gears[0],0,.931,0),r0?'按住上弦':'阿橘','amber'),mark(plus(gears[1],0,.926,0),r1?'等指针':'薄荷','mint')]}
  }
  if(q.ground==='arrive')return {title:'薄荷，扳动闸杆接搭档过来',hint:'靠近后方的手柄按「互动」。',marks:[mark(lever,'接阿橘','mint')]};
  if(f.cp[0]<1||f.cp[1]<1)return {title:'穿过闸门，跳到中间平台',hint:gapHint,marks:[mark(plus(center,0,.913,0),'中转台')]};
  let blocked=tram.frozen&&f.wind<.591;
  const title=blocked?'薄荷，先把拖车松开':!f.turn&&f.wind>.536?'阿橘松开上弦，让拖车退回来':!f.turn?'薄荷跳上拖车，阿橘站上铜盘':f.wind<.694?'阿橘按住上弦，送薄荷过去':'薄荷跳上右岸，给搭档开桥';
  return {title,hint:'在铜盘上按住上弦前进，松手倒车。薄荷可以定住车再跳，哪里停就从哪里起跳。',marks:[mark(ring,'上弦','amber'),mark(plus(tram,0,.73,0),tram.frozen?'松开':'拖车','mint'),mark(lever,'开桥','mint')]}
 }
 }
}


export function swingAt(g,h){
 const s=g.f.swings[h.j],a=s.a;
 return V(h.x+h.r*sin(a),h.y-h.r*cos(a),h.z+.44*sin(2*a+h.j))
}
export function swing(){
 const L=-33,R=34,H=17.8,Z=8.24;
 const pends=[[-16.321,13.73,1.531,10.581,.919],[4.067,15.062,-2.42,11.064,.799],[19.819,15.237,1.01,11.39,.86]].map(([x,y,z,r,limit],j)=>({j,x,y,z,r,limit,id:'hook'+j}));
 const start=deck('mooring',-27.619,2.63,1.318,10.762,10.369,'deck',.938);
 const mid=deck('island',-3.983,3.619,-1.243,7.342,10.416,'gallery',.976);
 const far=deck('balcony',29.499,5.121,.083,9.002,11.914,'gallery',1.171);
 const bell=tag('last',29.019,5.95,2.631,'敲响摆钟',null,'balcony',{tag:'bell',range:2.74});
 const exit=dest(31.92,5.121,-3.46,'进门',{range:2.592,ground:'balcony'});
 return {
 id:'swing',title:'摆锤之间',theme:'moon',seed:67,zone:'二 · 一齿之差',track:'work',L,R,H,Z,sky:true,
 blocks:[start,mid,far],items:[bell],exit,pends,
 start:[V(-27.181,2.63,1.162),V(-25.28,2.63,2.293)],
 secret:signet(-3.841,5.584,-5.704,'第一声晚安','「那天我说钟声太吵。其实是想等你先说晚安。」'),
 intro:[[0,'每年第一场雪，下课我们就来这儿荡秋千。'],[1,'对。每次你都把鞋甩下去。']],
 init(g){
  const f=g.f;Object.assign(f,{cp:[0,0],open:false,know:false,both:false,pinned:-1,swings:pends.map((h,j)=>({a:j===2?h.limit:-h.limit,v:0,shut:false})),wait:[0,0],anti:[0,0],grabbed:[-1,-1]})
 },
 checkpoint(g,p){
  return g.f.cp[p.id]===2?V(27.913,5.121,-.653+p.id*1.62):g.f.cp[p.id]===1?V(-4.63+p.id*1.287,3.619,-2.73):V(-24.03+p.id*.92,2.63,1.61)
 },
 visible(g,n){return !g.f.open},
 touch(g,p,n){
  if(n===bell){g.f.open=true;g.beat('ringBell',n);g.emit('gong',n);
   g.say(2,'谁敲的？说好最后一分钟，不许吵醒它！');return true}
 },
 pair(g,p,c,b){if(g.f.cp[p.id]===g.f.cp[b.id]+1&&b.air>.17&&g.savePartner(p,b)){g.badge('lifeline','接到了！');return true}},
 before(g,dt){
  let f=g.f,wind=g.i.reduce((s,c,j)=>s+(g.heroes[j].hang?clamp(c.x+c.tilt,-1,1):0),0);
  for(let h of pends){
   let s=f.swings[h.j];if(s.shut)continue;
   const len=h.r,grav=g.help?15.73:21.53;
   let a=s.a,v=s.v,maxE=grav/len*(1-cos(h.limit)),energy=v*v*.5+grav/len*(1-cos(a));
   let force=-grav/len*sin(a)+(maxE-energy)*v*.819;
   if(f.grabbed.includes(h.j))force+=wind*.174;
   v+=dt*force;a+=dt*v;
   if(abs(a)>h.limit*1.073){a=sign(a)*h.limit*1.073;v=-v*.283}
   s.a=a;s.v=v
  }
  for(let j=0;j<2;j++){f.wait[j]=dec(f.wait[j],dt);f.anti[j]=dec(f.anti[j],dt)}
 },
 seek(g,p){
  let best=1e4,chosen=null;
  for(let h of pends){
   if(h.j===0&&g.f.cp[p.id]>0||h.j===1&&g.f.cp[p.id]!==1||h.j===2&&g.f.cp[p.id]!==1||h.j===2&&p.x<6.331)continue;
   if(p.prevSwing===h.j&&g.f.anti[p.id])continue;
   const tip=swingAt(g,h),r=hypot(p.x-tip.x,(p.z-tip.z)*.916,(p.y-tip.y)*.751);
   if(r<best){best=r;chosen={h,r,tip}}
  }
  return chosen
 },
 use(g,p,c){g.f.wait[p.id]=1.417;return true},
 unhook(g,p){g.f.grabbed[p.id]=-1;p.hang='';p.swing=null},
 adapt(g,p,c){
  if(g.f.grabbed[p.id]>=0)return {...c,b:0,down:0,x:0,z:0};
  return c
 },
 power(g,p,c){
  const f=g.f;
  if(p.id===0){
   const j=f.grabbed[0];
   if(j<0){
    if(!p.pose){f.wait[0]=2.419;g.emit('magnet',p,0)}
   }else{
    let s=f.swings[j];if(s.shut){g.toast('摆锤定住了。跳向右边，或让薄荷松开',0);return true}
    s.v=clamp((s.v<0?-.79*s.v:s.v)+.484,.447,2.542);g.emit('wind',swingAt(g,pends[j]),0);p.power=.39
   }
   g.timers.power0=.719;return true
  }
  let j=f.pinned;
  if(j>=0){f.swings[j].shut=false;g.emit('unpin',swingAt(g,pends[j]),1);f.pinned=-1}
  else{
   j=f.grabbed[1]!==-1?f.grabbed[1]:f.grabbed[0];
   if(j===-1)j=this.seek(g,p)?.h.j;
   if(j==null){g.call(p);return true}
   let h=pends[j];f.swings[j].shut=true;f.pinned=j;
   g.stats.pins++;g.emit('pin',swingAt(g,h),1,true);p.power=.571;
   if(f.swings[j].a<h.limit*.34)g.toast('再按一次就能让钟摆继续晃',1)
  }
  g.timers.power1=.251;return true
 },
 releaseSwing(g,p,c,h){
  const s=g.f.swings[h.j],v=s.shut?0:s.v*h.r;
  let dir=c.x<-.331?-1:1;
  p.vx=dir*clamp(7.414+v*cos(s.a)*dir*.578,5.831,13.362);
  p.vy=10.762+clamp(sin(s.a)*v*.438,-2.311,3.626);
  p.vz=c.z*5.364;p.coyote=0;p.launched=true;p.air=.13;p.spent=false;p.lift=.173;p.dash=0;p.buffer=0;
  p.face=dir*PI*.5;p.prevSwing=h.j;p.ground=null;g.f.anti[p.id]=1.696;g.f.wait[p.id]=h.j===1?.641:0;
  g.emit('launch',p,p.id,h.j);this.unhook(g,p);
  if(s.shut&&!g.f.grabbed.includes(h.j)){s.shut=false;g.f.pinned=-1}
 },
 update(g,dt){
  const {f,heroes:pp,i}=g;
  for(let p of pp){
   let k=p.id,c=i[k];
   if(p.pose||p.carried>=0||p.hold>=0)continue;
   const floor=p.ground;
   if(floor==='island'&&f.cp[k]<1){
    f.cp[k]=1;g.beat('checkpoint',p,k);g.say(k,'前面没有落脚的地方，半空要换一次手。',null,'switch')
   }
   if(floor==='balcony'&&f.cp[k]<2){
    f.cp[k]=2;g.beat('checkpoint',p,k);g.emit('heart',p,k)
   }
   if(floor)p.prevSwing=-1;
   if(!p.hang&&(f.wait[k]||c.b&Use||p.air&&p.prevSwing===1&&g.help)){
    let near=this.seek(g,p);
    if(near&&near.r<=(g.help?6.19:p.prevSwing===1?5.946:4.587)){
     let {h}=near;detach(p);p.hang=h.id;p.swing={from:plus(p),t:0};p.vx=p.vy=p.vz=0;
     p.air=0;p.spent=false;p.glide=false;p.dash=0;p.buffer=0;p.walk=0;p.act=0;f.grabbed[k]=h.j;f.wait[k]=0;
     g.stats.catches++;g.emit('hook',near.tip,k,h.j);g.quiet=0;
     if(h.j===2)g.badge('swing','空中接力');
    }
   }
   if(p.hang){
    let h=pends[f.grabbed[k]],tip=swingAt(g,h),a=p.swing;
    let t=ease(a.t+=dt,0,.174);
    p.x=mix(a.from.x,tip.x+side(k)*.577,t);p.y=mix(a.from.y,tip.y-1.065,t);
    p.z=mix(a.from.z,tip.z,t);
    p.face=.332+side(k)*-.273;
    if(c.down&Jump&&a.t>.158)this.releaseSwing(g,p,c,h)
   }
  }
  if(f.grabbed[0]!==-1&&f.grabbed[0]===f.grabbed[1]&&!f.both){
   f.both=true;g.emit('heart',pp[0]);g.badge('twins','同一架秋千');g.say(1,'这根绳子……扛得住我们俩吧？')
  }
 },
 goal(g){
  let f=g.f;
  if(f.open)return gate(exit);
  if(f.cp.includes(2))return {title:'敲响岸上的小钟',hint:'过河的人在右岸敲钟，留在对面的人可以继续摆荡。',marks:[mark(bell,'敲钟')]};
  let marks=[],title='',hint='';
  if(f.cp.includes(0)){
   title=f.grabbed.includes(0)?'向右摆到高处，朝右跳出去':'走到边缘，按住「互动」抓住吊杆';
   hint='两人能抓同一根杆。阿橘可推摆，薄荷可以定住。向右摆到金光处，推摇杆向右按跳，落到中间的月台。';
   marks=[mark(swingAt(g,pends[0]),f.grabbed.includes(0)?'跳出去':'抓吊杆','mint'),mark(plus(mid,0,1.2,0),'月台')]
  }else{
   title='两架摆锤，半空换手';
   hint='先抓第二根杆。摆到最右边后向右跳，继续按住「互动」抓第三根。薄荷能定住钟摆，阿橘可向右推一把。';
   marks=pends.slice(1).map((q,j)=>mark(swingAt(g,q),j?'接住':'起跳',j?'mint':'gold'))
  }
  if(f.pinned>=0)title='摆锤停住了，按跳离开或让薄荷松开';
  return {title,hint,marks}
 }
 }
}

