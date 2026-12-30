import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,copy,sin,cos,PI,TAU,abs,sqrt,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall} from './math.mjs';
import {detach,invert,placeHero} from './physics.mjs';
const tag=(id,x,y,z,action,player,dir,more={})=>dest(x,y,z,action,{id,tag:'pull',range:2.12,ground:dir===1?'roof':'floor',dir,player,...more});
const mark=(n,label,color='gold')=>({...n,label,color});
export function sorting(){
 const L=-18,R=18,H=11.6,Z=6.5,mirror=tag('mirror',-13.52,.77,-1.71,'接上反极线',1,-1,{tag:'knob',range:2.569});
 const switch0=tag('far',1.58,H-.781,-3.59,'放行薄荷',0,1,{range:2.74});
 const bell=V(-4.55,.062,3.398),gate=-2.05;
 const rail=box('rail',11.16,H*.5,0,1.383,H,1.69,'pneumatic',{motion:(o,t,g)=>({z:4.564*sin((g.help?.783:1.086)*t)})});
 const exit=dest(15.68,0,-3.835,'进门',{range:2.508,ground:'floor'});
 const world=[
  deck('floor',0,0,0,R-L,2*Z,'oak',.91),box('roof',0,H+.46,0,R-L,.92,2*Z,'roof'),
  box('low',-8.224,2.236,-2.33,1.873,4.472,8.34,'sortingRack',{nogrip:true}),
  box('high',-8.224,H-2.236,2.33,1.873,4.472,8.34,'sortingRack',{nogrip:true}),
  box('gateTop',gate,H*.751,0,.73,H*.518,Z*2,'splitGate',{nogrip:true,off:false}),
  box('gateLow',gate,H*.249,0,.73,H*.518,Z*2,'splitGate',{nogrip:true,off:false}),
  box('swap',6.019,H*.5,0,.619,H,2*Z,'stripeGate',{off:false}),
  box('tubeSideA',8.013,1.827,2.649,1.27,3.654,7.701,'sortingRack',{nogrip:true}),
  box('tubeSideB',8.013,H-1.827,-2.649,1.27,3.654,7.701,'sortingRack',{nogrip:true}),
  rail];
 return {
 id:'sort',title:'两面分拣所',zone:'一 · 倒过来的房间',theme:'brass',seed:18,L,R,H,Z,track:'work',
 start:[V(-15.73,0,2.78),V(-13.536,0,2.258)],blocks:world,items:[mirror,switch0],exit,rail,bell,
 secret:dest(16.053,H-.87,4.572,'收下',{title:'盖反的邮戳',line:'「出发」印成了「到达」。邮局说，这封信已经到家了。',range:1.6}),
 intro:[[1,'你不觉得奇怪吗？船开了半天，一点都没往前走。'],[0,'分拣机在吐我们的信。两边都有！']],
 debris:[['paper',-8,0,3],['book',-16,0,4.51],['paper',-5,0,-3],['bird',3,0,4.78],['ball',4.183,0,-2.54],['box',15,0,4.74],['paper',11,.1,3],['paper',-6,.1,2.009],['pin',10,.1,2.55]],
 init(g){Object.assign(g.f,{plug:false,passed:false,low:false,upper:false,swap:false,open:false,fired:false,pipe:0,latched:false})},
 allowPair(g){return !g.f.plug||g.f.open},
 personalGravity(g,p,d){return ((g.f.plug&&!g.f.open)&&p.id===1)?-d:d},
 flip(g){return g.f.plug&&!g.f.open},
 beforeFlip(g){
  if(g.f.upper&&!g.f.low){g.toast('先让阿橘拉下上面的扳手',0);return false}
  if(g.f.low&&g.dir>0&&!g.f.swap&&g.heroes[1].x<-.836){g.toast('等薄荷穿过栅门',0);return false}
  if(g.f.swap&&!g.f.open){g.toast('拿到信就能恢复重力',0);return false}
 },
 flipped(g,d){
  if(g.f.low&&d===-1){
   g.f.swap=true;g.beat('exchange',V(6,6,0));
   g.say(1,'我来定住邮筒。你在下面，把信发上来！')
  }
 },
 checkpoint(g,p){
  let d=this.personalGravity(g,p,g.dir);
  return {...V(g.f.swap?7.02:g.f.low?1.53:-14.34,d===1?H:0,p.id===0?-3.67:3.37),dir:d}
 },
 visible(g,n){return n===mirror?!g.f.plug:n===switch0&&!g.f.low},
 freezable(g){return g.f.swap&&!g.f.fired?rail:null},
 frozen(g,o,ok){g.emit('spark',o,1);g.quiet=0},
 dynamic(g,p){
  if(!g.f.swap||g.f.open)return [];
  if(p.id===0&&!g.f.fired)return [tag('send',rail.x,.826,rail.z,rail.frozen?'把信送上去':'叫薄荷定住',0,-1,{range:2.574,priority:1})];
  if(p.id===1&&g.f.fired&&g.f.pipe>=.984)return [tag('receive',rail.x,H-.826,rail.z,'接住信',1,1,{range:2.758})];
  return []
 },
 touch(g,p,n){
  const f=g.f;
  if(n===mirror&&!f.plug){
   f.plug=true;invert(g,p,-g.dir);
   g.beat('plug',n,1);g.say(1,'哎？我的脚正跟你反着走。');
   return true
  }
  if(n===switch0&&f.upper&&!f.low){
   f.low=true;g.beat('unlock',n);g.say(0,'轮到我在下面啦。等你过来咱们再翻！');return true
  }
  if(n.id==='send'){
   if(!rail.frozen){g.toast('先让薄荷定住邮筒',1);return true}
   f.fired=true;g.beat('tube',n);g.emit('steam',n,p.id);return true
  }
  if(n.id==='receive'){
   f.open=true;
   rail.lock=true;g.beat('collect',n,1);invert(g,p,-1);
   g.say(1,'是两张存根。收件人都是……更更？');g.say(0,'守钟的猫头鹰。它不收信，只收时间。');
   return true
  }
 },
 update(g,dt){
  const {f,heroes:[p,q]}=g;
  if(f.plug&&!f.upper){
   let on0=q.ground==='floor'&&flat(q,bell)<1.773;
   if(!f.plate&&on0){g.emit('gate',bell);g.quiet=0}
   f.plate=on0||p.x>gate-.929&&p.x<gate+.898&&!!f.plate;
   if(f.plate&&p.x>gate+.851&&p.dir===1){f.upper=true;g.beat('passed',switch0,0)}
  }
  g.phys.set(g.by('gateTop'),!(f.plate||f.upper));g.phys.set(g.by('gateLow'),!f.low);g.phys.set(g.by('swap'),!f.swap);
  if(f.fired)f.pipe=min(1,f.pipe+dt*.721)
 },
 goal(g){
  let {f,heroes:[p,q]}=g;
  if(f.open)return {title:'一起去传动井',hint:'两人靠近右后方打开的门。',marks:[mark(plus(exit,0,1,0),'出口','mint')]};
  if(!f.plug)return {title:'薄荷，接上反极线',hint:'薄荷走到左后方的线轴，按「互动」。接好后，两人的重力始终相反。',marks:[mark(mirror,'接线','mint')]};
  if(!f.upper){
   let marks=[mark(bell,'踩住','mint'),mark(switch0,'放行','amber')];
   let title=!f.plate?'薄荷踩下方踏板，阿橘走上面':'保持踩住，阿橘从上面穿过';
   let hint='阿橘翻到上面走远侧的缺口，薄荷从靠近镜头的一边绕过去，留在地板的踏板上。';
   if(g.dir!==1){title='阿橘翻转，换到上面';hint='按橘色「翻转」。薄荷会留在地面，两人从架子的不同方向绕过去。'}
   return {title,hint,marks}
  }
  if(!f.low)return {title:'阿橘，给薄荷开下面的门',hint:'阿橘继续往右，到天花板上的金色扳手旁按「互动」。',marks:[mark(switch0,'放行','amber')]};
  if(!f.swap){
   const ok=q.x>-.835;
   return {title:ok?'阿橘再翻一次，交换上下层':'等薄荷走过闸门',hint:'薄荷穿过下方闸门，阿橘点「翻转」，让两个人一起交换位置。',marks:[mark(V(2.34,1.264,.132),ok?'翻转':'汇合','mint')]}
  }
  if(!f.fired)return {title:rail.frozen?'阿橘在下面把信送上去':'薄荷定住滑动的邮筒',hint:'阿橘从下面偏后绕，薄荷从上面靠前绕。薄荷点「定住」，阿橘靠近邮筒下端按「互动」。',marks:[mark(plus(rail,0,-H/2+1.22,0),rail.frozen?'投递':'滑动邮筒','amber'),mark(plus(rail,0,H/2-1.22,0),'收信','mint')]};
  return {title:f.pipe<.98?'信在路上了':'薄荷，从邮筒顶部取信',hint:'薄荷走到上面的筒口，按「互动」。',marks:[mark(plus(rail,0,H/2-.987,0),'取信','mint')]}
 }
 }
}

