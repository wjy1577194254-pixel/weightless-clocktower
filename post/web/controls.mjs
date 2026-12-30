import {rings,tension} from './ribbon.mjs';
import {clamp,dist,abs,round,people,flat,Jump,Dash,Power,Use,Pair,Call,side} from './math.mjs';
import {nextThreat} from './escape.mjs';
import {routeState} from './constellation.mjs';
import {orderFor,glyphs,shapes} from './chimes.mjs';
import {wishes,tickets} from './last.mjs';
import {porthole,airGates} from './flight.mjs';
import {arcShot} from './guardian.mjs';
export const keyMap=[
 {x:['KeyA','KeyD'],z:['KeyW','KeyS'],1:'Space',2:'KeyF',4:'KeyE',8:'KeyR',16:'KeyQ',64:'KeyT'},
 {x:['ArrowLeft','ArrowRight'],z:['ArrowUp','ArrowDown'],1:'KeyJ',2:'KeyK',4:'KeyL',8:'KeyI',16:'KeyU',64:'KeyO'}
];
export const keyNames=[{1:'空格',2:'F',4:'E',8:'R',16:'Q',64:'T'},{1:'J',2:'K',4:'L',8:'I',16:'U',64:'O'}];
export const crew=['阿橘','薄荷','更更'];
export const num=k=>String(k+1).padStart(2,'0');
export const packInk=seq=>seq.map(([x,y])=>[round(500*x),round(500*y)]);
export function raceCue(g){
 const f=g.f,h=nextThreat(g);
 if(!h||f.phase!=='run'||f.stun||f.countdown||h.x-f.x>18.43)return null;
 const d=h.x-f.x,k=h.kind;
 const a=k==='leap'||k==='race',alt=k==='up'||k==='down',hold=k==='hold',lane=k==='back'||k==='front';
 const now=!a||d<(k==='leap'?4.68:5.416);
 const who=alt?0:hold?1:-1,press=alt||hold?4:k==='leap'?1:k==='race'?2:0;
 const ok=alt?g.dir===(k==='up'?1:-1):hold?f.shield:lane?g.heroes.every(p=>p.z*(k==='back'?-1:1)>.74):k==='race'?f.charge.every(Boolean):false;
 const label=lane?k==='front'?'摇杆向下 ↓':'摇杆向上 ↑':alt?'翻转':hold?'定住':k==='race'?'冲刺':'跳';
 return {d,k,now,who,press,ok,label,group:who===-1?'一起':people[who],text:ok?'保持住':(now?'':'准备 · ')+label}
}
export function padFor(g,j){
 const f=g.f,p=g.heroes[j],n=g.near[j],r=g.room.id,other=people[1-j],buddy=g.heroes[1-j];
 const k={1:'跳',2:'冲刺',4:'招手',8:n?.action||'互动',16:g.canPair?(p.hold!==-1?'抛':p.carried!==-1?'挣脱':'抱'):''};
 const q={j,type:'normal',title:g.room.title,task:g.guide.title,keys:k,light:n?8:0,tip:'',cool:round((g.timers['power'+j]||0)*10),dash:!!p.cd};
 function tip(s){q.tip=s}
 const prop=j===1?g.target():null;
 const guide=g.hint>0;
 if(!j&&g.canFlip){k[4]='翻转';q.flip=g.dir}
 if(prop&&!prop.lock){
  k[4]=prop.frozen?'松开':'定住';
  if(!prop.frozen&&g.pinValid(prop)&&!q.cool)q.light=4
 }
 if(!p.ground&&p.carried===-1&&!p.pose&&!p.hang)k[1]=p.glide?'滑翔':'跳';
 if(!n&&k[16]&&p.hold===-1&&p.carried===-1&&buddy.air>.23&&buddy.vy*g.dir>1&&p.ground&&flat(p,buddy)<7.6)k[16]='接住';
 if(r==='ribbon'&&!f.open){
   const h=f.flight;
   q.light=0;
   if(h){
    q.phase='fly';q.heat=round(100*(h.z+5.5)/11);
    const n=rings(f.lap)[h.next];if(n)q.goal=round(100*(n[1]+5.5)/11);
    q.stickHint=h.id===j?'左右调整方向':'上下推帮搭档纠偏';
    if(h.id===j){q.keys={2:'急转'};tip('左右推摇杆穿环，急转能加快变向')}
    else{q.keys={4:'收线'};q.light=4;tip('按住减速挡风，临近金环再按能对准')}
   }else if(f.across>=0){
    const ready=j===f.across&&!f.reeling;
    q.keys=ready?{16:'拉回',4:'拉回'}:{};q.light=ready?16:0;
    tip(f.reeling?'抓稳啦！':ready?'点拉回接住搭档':'等搭档拉你过去')
   }else if(p.hold>=0){tip('再点一次抛，让搭档飞出去');q.light=16}
   else if(p.carried>=0)tip('准备飞！左右推摇杆穿环')
   else{tip(p.x>buddy.x?'往右跑，线绷紧后跳':'往左跑，帮搭档拉紧围巾');q.light=p.x>buddy.x?1:0}
   if(!h&&f.across<0)q.heat=round(100*tension(g));
   return q
 }
 if(r==='port'){
  if(f.stolen&&!f.open&&p.ground!=='porch'){
   if(p.hold>=0){tip(g.room.target(g,p)?'点「抛」瞄准高台':'抱着搭档走到金色脚印');q.light=16}
   else if(p.carried>=0){tip('等搭档把你抛到高台')}
   else if(!n&&buddy.ground!=='porch'){tip('靠近搭档按抱，再按一次抛');if(dist(p,buddy)<2.29)q.light=16}
  }else if(f.open&&!g.atExit(p))tip('从低到高，按住跳跃上舷梯');
  else if(!f.stolen)tip('左手推摇杆，长按跳可以滑翔')
 }
 if(r==='lost'){
  if(!f.locked){
   k[4]=j?(prop?.frozen?'松开':'定住'):'翻转';
   tip(j?f.unclip?'箱子到金圈时点「定住」':'等天花板的锁解开':'轻点翻转，再点一次回来');
   if(!j&&!n&&!q.cool&&(!f.unclip&&g.dir<0||f.unclip&&prop?.frozen))q.light=4
  }
 }
 if(r==='sort'){
  if(j&&!f.open)k[4]=prop?.frozen?'松开':'定住';
  if(f.plug&&!f.open)tip(p.dir===1?'你站在天花板':'你站在地板')
 }
 if(r==='engine'&&!f.open){
  k[4]=j?prop?.frozen?'松开':'定住':'上弦';
  if(!j){tip(f.sync?'站在铜盘里按住上弦，松开倒车':'跳上金齿轮，按住上弦');if(f.active)q.light=4}
  else if(!f.sync){tip('站上蓝齿轮，等指针进金色扇区');if(!f.ready)q.light=n?8:0}
 }
 if(r==='swing'&&!f.open){
  k[4]=j?(f.pinned<0?'定摆':'松开'):'推摆';
  if(!n){k[8]=p.hang?'抓紧':'抓杆';q.light=p.hang?1:8}
  tip(p.hang?'摆向右边时，推右按跳':'按住互动抓吊杆，空中也能抓')
 }
 if(r==='boiler'){
  if(f.ready[j]&&f.phase==='dock'){q.keys={1:'下艇'};tip('等'+other+'上艇')}
  if(['light','fly','land'].includes(f.phase)){
   const gate=porthole(g,f.j);q.type=j?'pilot':'rub';q.keys=j?{4:'缓行'}:{1:'放气',4:'添火'};q.light=j||f.phase!=='light'?0:4;
   q.heat=round((f.phase==='light'?f.light:f.heat)*100);q.goal=round(100*clamp((gate.y-2.716)/11.795));q.phase=f.phase;q.steer=j?1:0;
   q.gap=round((gate.z-f.z)*10);q.gate=f.j;q.total=airGates.length;
   tip(j?'摇杆左右掌舵，按住缓行减速':f.phase==='light'?'手指左右来回擦动，点燃火绒':'左右摩擦上升，放气下降')
  }
 }
 if(r==='stars'&&f.artist===j&&!f.open){
  const w=routeState(g);
  q.type='paint';q.keys={2:'退笔',4:'重画',8:w.done?'':'放笔'};q.light=0;
  q.route={stars:w.map.stars,voids:w.map.voids,knots:w.knots,points:w.points.map(x=>round(x*1000)/1000),done:w.done,got:w.collected,bad:!!f.failed,lap:f.lap,light:g.help};
  tip(w.done?'让'+other+'沿着路摘星，走到对岸':f.failed?'从亮点继续，避开暗星':'从亮点画到旗子，连起所有星星')
 }
 if(r==='chime'){
  if(f.game){k[4]='推';tip('追上铃铛，靠近时能推开搭档')}
  else if(f.read&&!f.open){
   q.type='read';q.keys={4:f.agreed[j]?'等对方':'折好'};q.note=tickets[j];q.light=f.agreed[j]?0:4;
   tip('你写给守钟师的信')
  }else if(!f.read&&!f.count.every(v=>v===4)){
   q.order=orderFor(g,j);q.count=f.count[1-j];k[4]='线索';tip('请念给'+other+'听')
  }
 }
 if(r==='echo'&&f.phase<5){
  k[4]=j?'定住':'倒带';
  if(f.phase>=2){
   q.light=j?(f.phase===4?f.bridge>.95:f.lit)?4:0:4;
   q.rewind=round(100*(f.phase===4?f.bridge:f.ghost?1-f.play/Math.max(1,f.tape.length-1):0));
   tip(j?f.phase===4?'等最后一片桥面升起':'等两个影子踩住印记':'按住倒带，直到薄荷定住')
  }
 }
 if(r==='escape'&&f.phase!=='end'){
  if(f.phase==='wait'){
   q.keys={1:'出发',8:f.agree[j]?'就绪':'出发',4:'出发'};q.light=f.agree[j]?0:8;
   tip(f.agree[j]?'等'+other:'两个人都按出发')
  }else{
   const a=raceCue(g);q.keys={1:'跳',2:'冲刺',4:j?'定住':'翻转'};q.light=0;
   if(a){q.task=a.group+' · '+a.text;if(a.now&&!a.ok&&(a.who===-1||a.who===j))q.light=a.press}
   tip(j?'盯紧薄荷色提示':'盯紧橘色提示')
  }
 }
 if(r==='owl'&&!f.open){
  if(f.round<2){k[4]=j?'减速':'翻转';if(f.action==='dive'&&g.dir===side(f.round))q.light=4}
  if(f.action==='fire'){
   if(j){k[4]=f.pin?'已定住':'定住';if(!f.pin&&f.clock>1.09&&abs(arcShot(g).x)<(g.help?11.2:9.6))q.light=4}
   else if(f.pin)q.light=2
  }
  if(f.action==='nest')q.light=16;
  if(f.action==='ride'){
   if(f.rider===j){q.type='pilot';q.keys={};q.steer=1;q.light=0;tip('左右掌舵，照亮地面线扣')}
   else{k[8]='解扣';if(f.lined)q.light=8;tip('到线扣旁，等光照过来')}
  }
 }
 if(r==='dawn'&&f.sat[j]){
  if(f.state==='free'){q.keys={1:'起来'};q.light=0;tip('等'+other+'坐好')}
  if(f.state==='write'){
   q.type=f.sent[j]?'sent':'seal';q.note=wishes(j)[f.choice[j]];q.ink=packInk(f.pen[j]);
   q.keys=f.sent[j]?{}:{4:'换一句',2:'清空',8:'折好'};q.light=0;tip(f.sent[j]?'信已折好，等'+other:'挑一句话，还可以用手指画个记号')
  }
  if(f.state==='watch'||f.state==='sun'){
   q.type='watch';q.note=g.s.notes[1-j].line;q.ink=packInk(g.s.notes[1-j].ink);
   q.keys={4:'放手'};q.light=4;q.release=f.release.map(v=>round(v*100));tip(other+'留给你的纸条')
  }
 }
 if(g.canLift(p)||g.catchWindow(p)){
  k[16]=g.canLift(p)?'拉上来':'接住';q.light=16;tip('点爱心把'+other+'拉到身边')
 }
 if(!q.tip&&q.type==='normal')tip(n?'靠近后点互动 · '+n.action:'留意大屏，按住跳可滑翔');
 if(guide&&g.guide.hint)q.help=g.guide.hint;
 return q
}
