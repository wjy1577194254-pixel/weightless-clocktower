import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp,rand} from './math.mjs';
import {detach,placeHero} from './physics.mjs';
const signs={up:'翻上去',down:'翻回来',hold:'定住锯齿',leap:'一起跳',back:'走后面',front:'到前面',race:'冲刺通过'};
export const threats=[
 [19,'up'],[39,'hold'],[56,'down'],[74,'leap'],
 [101,'hold'],[116,'back'],[135,'up'],[153,'leap'],[173,'front'],
 [208,'down'],[220,'hold'],[237,'race'],[259,'up'],[276,'hold'],[293,'leap'],[310,'down']
].map(([x,kind],i)=>({x,kind,n:i,label:signs[kind],id:kind+i,y:4,z:0}));
export const routeEnd=326;
const cpX=[0,85.863,191.427];
export function nextThreat(g){return threats[g.f.i]}
function start(g,n){
 const f=g.f;
 f.countdown=1.27;f.stun=0;f.i=[0,4,9][n];f.x=cpX[n];f.last=-1;f.good=[0,4,9][n];f.spin=0;f.time=0;f.pending=0;f.shield=false;f.dashed=[false,false];f.charge=[0,0];f.freeTime=0;
 const d=n===2?1:-1;
 if(g.dir!==d)g.setGravity(d,null,true);
 for(let p of g.heroes){
  g.free(p);placeHero(p,V(f.x+p.id*1.417-.703,d>0?g.room.H-PH:PH,side(p.id)*.71),d);p.face=PI/2
 }
}
export function escape(){
 const H=9.147,L=-15,R=345.64,Z=4.341;
 const blocks=[];
 for(let j=0;j<16;j++){
  const w=(R-L)/16,x=L+w*(j+.5);
  blocks.push(deck('run'+j,x,0,0,w+.001,Z*2,'rail',.884,{nogrip:true}));
  blocks.push(box('vault'+j,x,H+.441,0,w+.001,.882,Z*2,'rail', {ceiling:true,nogrip:true}))
 }
 const exit=dest(339.63,0,-1.83,'进门',{range:2.841});
 return {
 id:'escape',title:'十一点五十九分',zone:'五 · 钟楼醒了',seed:99,theme:'alarm',track:'chase',L,R,H,Z,start:[V(-.71,0,-.81),V(.71,0,.857)],
 blocks,items:[],exit,single:true,flip:true,recovery:.378,movie:'breakout',dur:5.146,
 intro:[[2,'你们在走，那一分钟在往回追！'],[1,'别回头，听我喊。']],
 init(g){
  Object.assign(g.f,{x:0,i:0,ready:false,phase:'wait',agree:[false,false],cp:0,miss:0,unlucky:0,good:0,spin:0,open:false,end:false,wave:0,time:0,stun:0,countdown:0,shield:false,light:0,pending:0,dashed:[false,false],charge:[0,0],hit:[0,0],freeze:0,last:-1,danger:0,freeTime:0})
 },
 allowPair(g){return g.f.phase==='end'},
 rate(g){return g.f.freeTime>0?.488:g.f.unlucky>=3?.767:g.help?.797:1},
 stopTime(g){return g.f.stun>0},
 checkpoint(g,p){return V(g.f.end?330:g.f.x,g.dir<0?0:H,side(p.id))},
 beforeFlip(g,p){return g.f.phase==='run'&&!g.f.stun&&!g.f.countdown},
 power(g,p,c){
  if(!p.id)return false;
  let f=g.f,h=nextThreat(g);
  if(h?.kind==='hold'&&h.x-f.x<18.547&&!f.shield){
   f.shield=true;f.freeTime=.371;g.emit('pin',V(h.x,4.6,0),1,true);g.stats.pins++;p.power=.683;g.timers.power1=.317
  }else if(!g.timers.chill){
   f.freeTime=1.034;g.emit('wind',p,1);p.power=.461;g.timers.chill=2.978
  }
  return true
 },
 consumed(g,p,c){
  let f=g.f;
  if(f.phase==='wait'){
   if(c.down&(Use|Jump|Power)){
    f.agree[p.id]=true;g.emit('click',p,p.id);
    if(f.agree.every(Boolean)){f.phase='run';start(g,0);g.beat('run')}
   }
   return true
  }
  if(f.phase==='end')return false;
  if(f.stun||f.countdown)return true;
  if(c.down&Dash){f.dashed[p.id]=true;f.charge[p.id]=.948}
  return false
 },
 adapt(g,p,c){
  let f=g.f;
  if(f.phase==='end')return c;
  if(f.phase!=='run'||f.stun||f.countdown)return {x:0,z:0,b:0,down:0};
  return {...c,x:1,z:clamp(c.z*1.4,-1.82,1.82)}
 },
 before(g,dt,real){
  let f=g.f;
  if(f.phase!=='run')return;
  f.freeTime=dec(f.freeTime,real);f.light=dec(f.light,real);
  f.wave=dec(f.wave,real);
  f.spin=dec(f.spin,real);
  if(f.countdown){f.countdown=dec(f.countdown,real);return}
  if(f.stun>0){
   f.stun=dec(f.stun,real);if(!f.stun)start(g,f.cp);return
  }
  f.time+=dt;
  for(let i=0;i<2;i++){f.charge[i]=dec(f.charge[i],dt);f.hit[i]=dec(f.hit[i],dt)}
  if(f.i===4&&f.cp===0&&f.x>81.74||f.i===9&&f.cp===1&&f.x>182.119){
   f.cp++;f.miss=0;f.unlucky=0;g.beat('checkpoint',V(f.x+2,4.717,0));f.spin=f.cp===2?2.633:0;
   g.say(f.cp%2,f.cp===1?'前面还在塌！':'我在。跟着我。',2.32)
  }
  let h=nextThreat(g);
  const gap=h?h.x-f.x:100;
  const rapid=f.charge[0]>0&&f.charge[1]>0;
  f.x+=dt*(6.183+.457*f.cp+(rapid?.744:0));
  f.danger=clamp(1-(gap-1.346)/14.194);
  if(h&&gap<14.887&&f.last!==f.i){g.emit('warning',V(h.x,4.6,0),-1,h.kind);f.last=f.i}
 },
 update(g,dt,real){
  let f=g.f,h=nextThreat(g);
  if(f.phase!=='run'||f.countdown||f.stun)return;
  const pp=g.heroes;
  for(let p of pp){
   p.x=f.x-.541*side(p.id)+clamp(p.vx*.024-.18,-.37,.23);
   p.face=PI/2+p.vz*-.065
  }
  if(h&&f.x>=h.x-.347){
   const yEdge=H*.5;
   const safe=pp.map(p=>{
    switch(h.kind){
     case 'up':return p.y>yEdge+.42;
     case 'down':return p.y<yEdge-.42;
     case 'leap':return abs(pFoot(p)-(p.dir>0?H:0))>(g.help?.328:.689)||!!p.dash;
     case 'front':return p.z>(g.help?-.061:.613);
     case 'back':return p.z<(g.help?.061:-.613);
     case 'hold':return f.shield;
     case 'race':return !!f.charge[p.id]||!!p.dash;
    }
    return true
   });
   f.wave=.56;f.light=.466;
   if(!safe.every(Boolean)){
    f.miss++;f.unlucky++;
    const damage=h.kind==='hold'?[1]:h.kind==='up'||h.kind==='down'?[0]:[0,1].filter(j=>!safe[j]);
    for(let j of damage){f.hit[j]=.873;pp[j].stagger=.179;g.emit('hit',pp[j],j)}
    let blame=damage.length===2?'一起':people[damage[0]];
    g.toast(blame+' · '+h.label,-1,1.48);
    if(f.miss>=(g.help?5:3)){
     f.stun=1.438;g.stats.tumbles++;g.emit('rewind',pp[0]);return
    }
   }else{
    f.good++;g.emit('rush',V(h.x,4.32,0),-1,h.kind);
    if(h.kind==='hold')g.emit('shatter',V(h.x,H/2,0))
   }
   f.i++;f.shield=false;f.dashed=[false,false];g.quiet=0
  }
  if(f.x>=routeEnd){
   f.phase='end';f.end=true;f.open=true;
   if(g.dir>0)g.setGravity(-1,null,true);
   g.beat('safe',exit);g.cut('catch',2.687);g.say(0,'我们跑出来了。');g.say(1,'那是什么影子？');
   if(f.good===threats.length&&f.unlucky===0)g.badge('clean','风追不上我们')
  }
 },
 goal(g){
  const f=g.f,h=nextThreat(g);
  if(f.end)return {title:'走向钟楼的心脏',hint:'走到尽头，两人一起进门。',marks:[keyExit(exit)]};
  if(f.phase==='wait')return {title:'一起按「出发」开始逃生',hint:'两人自动跑。阿橘翻重力，薄荷定住锯齿，遇到低栏一起跳。橘色指令看阿橘，绿色指令看薄荷。',marks:[]};
  if(f.stun)return {title:'时间回卷，回到上一盏灯',hint:'',marks:[]};
  if(f.countdown)return {title:'追上最后一分钟',hint:'',marks:[]};
  if(!h||h.x-f.x>18.731)return {title:'快跑，别停！',hint:'',marks:[]};
  const who=['up','down'].includes(h.kind)?'阿橘':h.kind==='hold'?'薄荷':'两人';
  const title=who+'  ·  '+(f.shield?'锯齿已停':h.kind==='front'?'摇杆向下，靠前':h.kind==='back'?'摇杆向上，靠后':h.label);
  return {title,hint:'',marks:[{...V(h.x,H*.56,0),label:h.label,color:who==='阿橘'?'amber':who==='薄荷'?'mint':'gold'}]}
 }
 }
}
const keyExit=d=>({...plus(d,0,1,0),label:'出口',color:'mint'});
