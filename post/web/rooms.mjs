import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,copy,sin,cos,PI,TAU,abs,sqrt,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall} from './math.mjs';
import {detach,placeHero} from './physics.mjs';

// All landmark coordinates refer to a world-space position. Walkable decks use the height of the top surface.
export const tips={
 pair:'靠近同伴按「抱」举高，再按一次把对方抛出去。被举起的人可以按跳挣脱。',
 flip:'橘色手柄点「翻转」，屋里所有人和行李都会掉向天花板。再点一次就能落回来。',
 pin:'阿橘翻转房间。行李箱经过发光的金圈时，薄荷点「定住」。按早了再点一次就能松开。',
 exit:'两人都到敞开的门前，靠近门边的灯就能进去。',
 air:'在平台边缘按住跳，人在空中时再向前冲刺，快落地时会自动抓边。'
};
export const floorDeck=(L,R,Z,style='oak',id='floor')=>deck(id,(L+R)/2,0,0,R-L,2*Z,style,1.08);
export const roof=(L,R,H,Z,style='roof',id='roof')=>box(id,(L+R)/2,H+.53,0,R-L,1.06,2*Z,style);
export const hanger=(id,x,y,z,action,tag='handle',opt={})=>dest(x,y,z,action,{id,tag,range:2.22,...opt});
export const door=(x,y,z,ground,more={})=>dest(x,y,z,'进门',{ground,range:2.6,...more});
export const crumb=(x,y,z,title,line,opt={})=>dest(x,y,z,'收下',{title,line,range:1.55,...opt});
export const m=(x,y,z,label='',color='gold',extra={})=>({x,y,z,label,color,...extra});
export const here=(o,label='',color='gold',extra={})=>m(o.x,o.y,o.z,label,color,extra);
export function goal(title,hint,marks=[],extra={}){return {title,hint,marks,...extra}}
export function win(g,o,caption='',text=tips.exit){
 const a=g.heroes.map(p=>g.atExit(p)),who=a.every(Boolean)?-1:a.indexOf(false);
 let txt=(a.some(Boolean)&&who>=0)?'等'+people[who]+'一起'+(caption||'进门'):'一起'+(caption||'进门');
 return goal(txt,text,[here(plus(o,0,1.1,0),'出口','mint',{exit:true})])
}
const stepRise=(id,x,top,z,w,d,i,h=.55)=>deck(id,x,-.7,z,w,d,'drawStep',h,{motion:(o,t,g)=>({y:mix(-.7,top,ease(g.f.rise||0,i*.155,.89+i*.155))-.5*h})});
function terminal(){
 const L=-16,R=16,H=12,Z=7;
 const boxes=[
  floorDeck(L,R,Z,'jetty'),
  deck('porch',10.4,4.65,-2.65,11.2,7.65,'porch',.92,{nogrip:true}),
  deck('nook',-13.45,4.15,-2.8,5.1,6,'locker',.85,{nogrip:true}),
  deck('crate',-7.85,1.19,-4.46,2.5,2.42,'crate',1.19),
  deck('bag',-10.5,1.98,-4.71,2.6,2.74,'suitcase',1.98),
  stepRise('s1',-.34,1.31,-1.55,2.55,4.9,0),
  stepRise('s2',2.212,3.04,-1.55,2.55,4.9,1)
 ];
 const lever=hanger('lever',7.22,5.37,-.58,'放下舷梯','pull',{ground:'porch',range:2.58});
 const exit=door(13.23,4.65,-4.67,'porch');
 return {
 id:'port',title:'零号站台',zone:'序幕',seed:0,L,R,H,Z,theme:'port',track:'port',
 start:[V(-9.4,0,2.24),V(-7.6,0,2.03)],blocks:boxes,exit,items:[lever],
 secret:crumb(-14.35,5.12,-3.35,'没寄出的明信片','「海那边有一万只海鸥。数到一半，你就到了吧？」'),
 debris:[['ball',-4.1,0,-.5,1.31],['box',2,0,4.7,1.28],['pin',-11.7,0,2.18],['book',-6,0,-3.1],['cup',-5.5,0,-2.7],['paper',-4.19,.1,-4.65],['paper',-4,.21,-4.4],['drum',12.36,0,4.79],['bird',11.52,4.65,-1.79]],
 init(g){g.f.open=false;g.f.rise=0;g.f.stolen=false;g.f.walked=false;g.f.tossed=false},
 movie:'arrive',
 intro:[[0,'还有一分钟。说好不许哭的。'],[1,'才没哭。你把票拿稳啊。']],
 checkpoint(g){return g.f.open?[V(-2.8,0,.1),V(-1.98,0,1.2)]:null},
 target(g,p,q){
  if(p.ground==='porch'||p.ground==='nook')return;
  if(p.x>-.8&&p.x<6.7&&p.z<4.4)return V(6.66,4.65,clamp(p.z,-4.1,-.66));
  if(p.x<-8&&p.z<2.0)return V(-13,4.15,-2.79)
 },
 visible(g,n){return !g.f.open&&n.id==='lever'},
 touch(g,p,n){
  if(n.id==='lever'&&!g.f.open){
   g.f.open=true;g.beat('gangway',n);g.say(1-p.id,'下次我把你也装进行李里。');return true
  }
 },
 update(g,dt){
  const {f,heroes:pp}=g;
  if(!f.stolen&&pp.some(p=>p.x>-3.52)){f.stolen=true;g.cut('thief',3.57);g.say(1,'我的船票！那只猫头鹰……');g.say(0,'上面有开关。我把你抛上去！')}
  if(pp.some(p=>p.ground==='porch')&&!f.up){f.up=true;g.beat('arrived',lever)}
  if(f.open)f.rise=min(2,f.rise+dt)
 },
 goal(g){
  const {f,heroes:pp}=g;
  if(f.open)return win(g,exit,'进钟楼','高台上的人按「拉上来」，或沿舷梯跳上去。两人靠近亮灯的门。');
  if(pp.some(p=>p.ground==='porch'))return goal('扳下开关，放下舷梯','站在高台上的人，靠近手柄点「互动」。',[here(lever,'扳下')]);
  if(!f.stolen)return goal('赶上最后一班船','用左手摇杆跑动。往右，沿金色路灯去登船口。',[m(3.22,.44,-.1,'登船口')]);
  let c=pp.find(p=>p.hold>=0);
  if(c&&this.target(g,c))return goal('再按一次「抛」送搭档上去','站在脚印上，朝高台抛。搭档在空中也可以调整方向。',[here(lever,'抛上去')]);
  return goal(c?'举着搭档走到高台下':'在高台下举起搭档',tips.pair+' 靠近金色脚印会自动瞄准高台。',[m(2.36,.25,-1,'在这里抱起'),here(lever,'舷梯')])
 }
 }
}
function lost(){
 const L=-12,R=12,H=11,Z=6;
 const chest=lift('chest',-.18,0,4.32,1.58,3.92,'suitcase',5.32,{park:true});
 const chain=hanger('link',-5.97,10.27,-1.34,'解开箱扣','chain',{ground:'roof',range:2.58,dir:1});
 const light=hanger('pull',6.4,6.83,-1.08,'拉下闸杆','pull',{ground:'shelf',range:2.78,dir:-1});
 const exit=door(9.09,6.06,-3.14,'shelf',{range:2.72});
 return {
 id:'lost',theme:'library',title:'失物间',seed:1,zone:'一 · 倒过来的房间',L,R,H,Z,track:'work',flip:true,
 start:[V(-8.3,0,1.42),V(-6.6,0,1.7)],exit,items:[chain,light],
 blocks:[floorDeck(L,R,Z),roof(L,R,H,Z),deck('shelf',7.76,6.06,-1.29,8.48,7.4,'gallery',.83),chest,deck('box',-10.35,1.97,-4.06,3.04,2.66,'crate',1.97)],
 debris:[['chair',-6,0,-3.22,1.16],['book',-4.1,0,-2.62],['book',-4.2,.32,-2.62],['paper',-4.7,.44,-2.09],['clock',-3.1,0,3.02],['cup',-8.8,0,4.05],['drum',4.61,0,-2.38],['ball',-9.76,0,-.17,1.44],['box',8.8,0,-3.87,1.8],['paper',5.6,6.06,1.09],['stool',7.33,6.06,-4.43],['bird',-10.7,1.97,-4.06],['book',9.55,0,3.05]],
 secret:crumb(10.57,10,-4.62,'旧行李签','有一面写着「一人」，另一面偷偷改成了「两人」。'),
 movie:'attic',dur:4.621,
 init(g){g.f.unclip=false;g.f.open=false;g.f.locked=false},
 intro:[[1,'那是我丢的箱子。它怎么锁到天花板上了？'],[0,'我有个主意。你抓稳啊。']],
 visible(g,n){return n===chain?!g.f.unclip:!g.f.open},
 freezable(g){return g.f.unclip&&!g.f.locked?chest:null},
 touch(g,p,n){
  let f=g.f;
  if(n===chain&&!f.unclip){
    f.unclip=true;g.phys.fix(chest,false);g.beat('unclip',n);
    g.say(0,'薄荷，等箱子飞到金圈里，你来按住时间。');return true
  }
  if(n===light&&!f.open){
   if(f.locked){f.open=true;g.beat('gate',n);g.say(1,'阿橘，你不是说你不去码头送我吗？');g.say(0,'……我就是路过。');return true}
   g.toast(f.unclip?'先把箱子定在金色刻度':'天花板上还扣着锁链',p.id);
   return true
  }
 },
 frozen(g,o,ok){
  if(!ok)return;
  g.f.locked=true;o.lock=true;
  g.beat('lock',o);g.say(1,'踩在上面，跳到右边！')
 },
 goal(g){
  const f=g.f,at=g.heroes.some(p=>p.ground==='shelf'),up=g.dir>0;
  if(f.open)return win(g,exit,'进门','觉得太低？先翻上天花板，走到柜子正上方，再翻回来。');
  if(!f.unclip)return goal(up?'摘下天花板的铜锁':'阿橘，把房间翻过来',tips.flip+' 来到锁边按「互动」。',[here(chain,'箱扣','amber')]);
  if(!f.locked)return goal(chest.frozen?'薄荷，再按一次松开箱子':'让薄荷把箱子定在金圈里',tips.pin,[m(chest.x,chest.notch,chest.z,'定在这里','mint',{dial:'chest'})]);
  if(at)return goal('扳下闸杆','靠近右边的金色扳手按「互动」。',[here(light,'开门')]);
  return goal(up?'对准箱顶或右侧平台，翻回来':'跳上右边高台',tips.air+' 也可以翻上天花板，走到右边，再翻回来。',[here(light,'开门'),m(chest.x,6.41,0,'落脚点','mint')])
 }
 }
}
import {sorting} from './sorting.mjs';
import {engine,swing} from './movement.mjs';
import {boiler} from './flight.mjs';
import {gallery} from './constellation.mjs';
import {melody} from './chimes.mjs';
import {hourglass} from './echo.mjs';
import {escape} from './escape.mjs';
import {guardian} from './guardian.mjs';
import {closing} from './last.mjs';
import {ribbon} from './ribbon.mjs';
const factories=[terminal,lost,sorting,ribbon,engine,swing,boiler,gallery,melody,hourglass,escape,guardian,closing];
export const count=factories.length;
export function roomAt(i){const r=factories[i]();r.items??=[];r.blocks??=[];return r}
export const titles=factories.map((f,i)=>{const r=f();return {title:r.title,id:r.id,zone:r.zone,track:r.track,hasSecret:!!r.secret}});
