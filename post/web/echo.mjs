import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp,rand} from './math.mjs';
import {detach,placeHero} from './physics.mjs';
const key=(n,label,color='gold')=>({...n,label,color});
const frame=g=>g.heroes.map(p=>[p.x,p.y,p.z,p.face].map(k=>round(k*100)/100));
export function replayPosition(g,j,u=g.f.play){
 const a=g.f.tape,t=clamp(u,0,a.length-1),low=floor(t),high=min(low+1,a.length-1),f=t-low;
 if(!a.length)return V();
 let prev=a[low][j],next=a[high][j];
 return {x:mix(prev[0],next[0],f),y:mix(prev[1],next[1],f),z:mix(prev[2],next[2],f),face:prev[3]+turn(prev[3],next[3])*f}
}
const atPlate=(p,n,r=1.871)=>flat(p,n)<r&&abs(p.y-n.y-PH)<.528;
export function hourglass(){
 const L=-22,R=28,H=13.67,Z=7.153;
 const left=deck('old',-10.487,0,0,23.026,Z*2,'oak',.867);
 const wall=box('glassGate',-1.574,5.729,0,.731,15.681,2*Z,'stripeGate',{off:false});
 const pads=[V(-14.853,.062,-3.421),V(-10.773,.062,3.127)];
 const padZ=V(-4.178,0,.364);
 const info=[
  [3.94,.741,-2.822,4.967,4.128],
  [9.497,2.181,1.086,4.538,4.013],
  [14.309,3.321,-1.951,4.719,3.742],
  [18.727,4.437,1.174,4.419,4.386]
 ];
 const shards=info.map(([x,y,z,w,d],j)=>deck('memory'+j,x,-9-j,z,w,d,'glass',.609,{
  j,base:y-.3045,yy:y,pass:true,
  motion:(o,t,g)=>{
   let k=fragment(g,o.j);
   return V(o.ox+1.338*sin(PI*k+.083*j)*(1-k),mix(-9-j,o.base,k),o.oz+(1-k)*(j%2?1:-1)*3.441)
  }
 }));
 const tower=deck('future',24.708,5.879,0,6.594,12.617,'gallery',1.164);
 const turn0=dest(23.157,6.521,2.024,'合上回忆',{id:'leave',tag:'pull',ground:'future',range:2.386});
 const exit=dest(25.814,5.879,-3.873,'出发',{range:2.643,ground:'future'});
 return {
 id:'echo',title:'昨天的你和我',theme:'glass',zone:'四 · 借来的这一分钟',track:'quiet',seed:76,L,R,H,Z,sky:true,
 start:[V(-19.741,0,-1.678),V(-18.267,0,1.71)],exit,blocks:[left,wall,...shards,tower],items:[turn0],pads,padZ,shards,
 secret:dest(-20.738,.974,5.847,'收下',{title:'错了一格的底片',line:'照片里两个人都闭着眼睛笑，可谁都舍不得扔掉。',range:1.616}),
 intro:[[1,'我们没法既踩住这里，又穿过那扇门。'],[0,'两个人不够，那就找昨天的我们。']],
 init(g){
  Object.assign(g.f,{phase:0,tape:[],play:0,hot:[false,false],seen:[false,false],fuse:0,film:0,rewind:false,ghost:false,
   pinned:false,open:false,lit:false,which:0,bridge:0,timer:0,cp:[0,0],brake:0,linger:0,freezing:false})
 },
 allowPair(g){return ![1,2,3].includes(g.f.phase)},
 visible(g,n){return !g.itemReady},
 checkpoint(g,p){
  return g.f.cp[p.id]===2?V(23.771,5.879,1.321*side(p.id)):g.f.pinned?V(-.32,0,-2.734+p.id*1.324):this.start[p.id]
 },
 touch(g,p,n){
  let f=g.f;
  if(n===turn0&&f.pinned){f.open=true;f.phase=6;f.bridge=1;f.freezing=true;g.beat('seal',n);g.say(2,'时间只记得来时的路。往后走，得靠你们自己了。');return true}
 },
 power(g,p){
  let f=g.f;
  if(p.id===0){
   if(f.phase<2)g.toast('先留下你们一起走过的路',0);
   else g.emit('wind',p,0);
   return true
  }
  if(f.phase===2||f.phase===3){
   if(!f.lit){g.toast('等两个影子都踩住印记，再按定住',1);g.emit('click',p,1);return true}
   f.pinned=true;f.phase=4;f.play=0;f.ghost=true;f.rewind=false;
   g.phys.set(wall,false);g.beat('held',pads[1],1);g.emit('pin',pads[1],1,true);g.say(1,'我们走啦。谢谢你们两个。');
   return true
  }
  if(f.phase>=4&&f.phase<6){
   if(f.bridge<.957){g.toast('等所有碎片飞回原位再定住',1);return true}
   f.freezing=true;f.bridge=1;f.phase=5;g.beat('timeBridge',shards[2],1);g.emit('pin',shards[2],1,true);return true
  }
  if(!f.pinned)g.toast('先和阿橘站在两枚印记上',1);
  return true
 },
 before(g,dt){
  const {f,heroes:pp}=g;
  let winding=!!(g.i[0].b&(Power|Recall));
  if(f.phase===0){
   f.hot=pads.map((n,j)=>atPlate(pp[j],n));
   if(f.hot.every(Boolean)){
    f.fuse+=dt;
    if(f.fuse>.32){
     f.phase=1;f.tape=[frame(g)];f.film=0;f.seen=[false,false];g.beat('record',pads[0]);g.say(1,'两盏灯都在录。先去门边！')
    }
   }else f.fuse=0
  }else if(f.phase===1){
   f.film+=dt;
   if(f.film>.087){
    f.film=0;f.tape.push(frame(g));
    if(f.tape.length>94)f.tape=f.tape.filter((v,j)=>!(j%2)||j===f.tape.length-1)
   }
   f.seen=pp.map(p=>p.x>-6.726);
   if(f.seen.every(Boolean)){
    f.phase=2;f.tape.push(frame(g));f.play=f.tape.length-1;g.beat('ready',padZ)
   }
  }else if(f.phase===2||f.phase===3){
   const n=f.tape.length-1;
   if(winding&&!f.ghost){f.ghost=true;f.phase=3;g.emit('rewind',pp[0]);g.quiet=0}
   if(f.ghost){
    f.play=clamp(f.play+(winding?-1:1)*dt*max(3.211,n*.419),0,n);
    const ok=pp.map((p,j)=>atPlate(replayPosition(g,j),pads[j],1.994));
    f.hot=ok;f.lit=ok.every(Boolean);
    if(f.lit&&!f.brake){g.emit('ring',pads[1],1,true);f.brake=.576}
    if(!f.lit)f.brake=0
   }
   f.rewind=winding
  }else if(f.phase===4){
   f.rewind=winding;
   let near=pp.some(p=>p.x>-1.023);
   if(near&&!f.crossed){f.crossed=true;g.say(0,'那座桥碎了。把这一段也倒回来试试。')}
   if(f.crossed){
    f.bridge=clamp(f.bridge+dt*(winding?.317:f.linger?0:-.226));
    if(f.bridge>=.998&&winding)f.linger=1.89;
    f.linger=dec(f.linger,dt);
    if(f.bridge>.943&&!f.notice){f.notice=true;g.emit('ring',shards[1],1,true)}
   }
  }else f.rewind=false;
  if(f.rewind)pp[0].power=.284
 },
 update(g,dt){
  let {f,heroes:pp}=g;
  if(f.pinned)for(let p of pp)if(p.ground==='future')f.cp[p.id]=2;
  if(pp.every(p=>p.ground==='future')&&!g.stats.echo)g.stats.echo=1
 },
 goal(g){
  const {f}=g;
  if(f.open)return {title:'和昨天的自己道别',hint:'两人走到门口。',marks:[key(plus(exit,0,1,0),'出口','mint')]};
  if(f.phase===0)return {title:'一起站进两枚印记里',hint:'阿橘找橘色印记，薄荷找绿色。两个人都站稳后，再一起朝右边的门走。',marks:[key(pads[0],'阿橘','amber'),key(pads[1],'薄荷','mint')]};
  if(f.phase===1)return {title:'正在记录，沿地板走到门边',hint:'两个人一起离开印记，往右走到栅门前，刚才走过的路线会被留下来。',marks:[key(padZ,'一起走到这里')]};
  if(f.phase<4)return {title:f.lit?'薄荷，把昨天的我们定住！':'阿橘，按住「倒带」',hint:'阿橘持续按住倒带，等两个影子重新踩住印记，薄荷点「定住」。现在的你们能自由移动。',marks:pads.map((p,j)=>key(f.ghost?replayPosition(g,j):p,f.hot[j]?'已就位':'回到印记',j?'mint':'amber'))};
  if(f.phase===4&&!f.crossed)return {title:'穿过被影子打开的门',hint:'原路已经打开，大胆往前走。',marks:[key(V(-.331,.883,-1.473),'过去')]};
  if(f.phase===4)return {title:f.bridge>.946?'薄荷，定住整座桥':'阿橘按住倒带，找回碎掉的桥',hint:'持续倒带，远处最后一片桥面浮起来后，薄荷定住。',marks:[key(V(shards[0].x,1.49,shards[0].z),'记忆碎片','mint')]};
  return {title:'跃过回忆，把底片收好',hint:'看清每片台阶的前后位置，跳跃加冲刺。有人到达右边后可以拉下闸杆。',marks:[key(turn0,'合上回忆'),...shards.filter(q=>q.x>min(...g.heroes.map(p=>p.x))).slice(0,1).map(q=>key(plus(q,0,.873,0),'下一跳','mint'))]}
 }
 }
}
export function fragment(g,i){return out(g.f.bridge,.028+.198*i,.396+.192*i)}

