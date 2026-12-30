import {V,deck,dest,plus,flat,mix,clamp,sin,PI,cos,ease,abs,max,min,side,people,PH,Jump,Pair,Power,Dash,dec,damp} from './math.mjs';
import {placeHero,detach} from './physics.mjs';
export const islands=[-31,-11,10,32];
export const levels=[0,1.3,2.8,3.4];
export const lanes=[0,0,-2,1.5];
export const home=(k,j)=>V(islands[k]+.94*side(j),levels[k],lanes[k]);
export function rings(k){
 return [[ [.54,0] ],[[.38,2.55],[.81,-2]],[[.26,-2.64],[.57,2.62],[.88,-1.79]]][k]||[]
}
export function course(k,u,z){
 const b=mix(levels[k],levels[k+1],u);
 return V(mix(islands[k]+3.4,islands[k+1]-1.4,u),b+PH+1.388*(1-u)+4.71*sin(PI*u),z)
}
export function band(g){
 const f=g.f;
 return (g.help?1.97:1.43)+min(1.57,.35*f.tries)
}
export function tension(g){
 const [a,b]=g.heroes,f=g.f;
 if(f.flight||f.open||f.across>=0||a.hold>=0||b.hold>=0||!a.ground||a.ground!==b.ground)return 0;
 return clamp(abs(a.x-b.x)/(g.help?3.3:4.42))
}
const marker=(p,label,color='gold')=>({...p,label,color});
function launch(g,j,toss){
 let f=g.f,k=f.lap,p=g.heroes[j],other=g.heroes[1-j];
 if(f.open||f.flight||f.across>=0)return;
 g.free(p);p.pose='kite';p.walk=p.vx=p.vy=p.vz=0;p.face=PI/2;p.air=.1;
 f.flight={id:j,from:plus(p),u:0,z:lanes[k],v:0,slow:0,clock:0,next:0,toss,brake:0,wing:0};
 f.flight.waitStick=Math.abs(g.i[j].x)>.22;
 other.vx=other.vz=0;
 other.face=PI/2;other.throwTime=.5;f.methods|=toss?1:2;
 g.emit('launch',p,j);g.beat('launch',p,j);
 if(!toss)g.badge('tension','人形弹弓')
}
function reset(g,miss){
 const f=g.f;
 if(miss){f.tries++;f.misses++;g.toast('绳子还在！沿金环的方向推摇杆',-1,2.18)}
 for(let p of g.heroes){
  const to=plus(home(f.lap,p.id),0,PH,0);
  g.free(p);p.pose='reel';p.vy=p.vx=p.vz=0;p.reel={from:plus(p),to,left:.84,dur:.84};
 }
 f.flight=null;f.across=-1;f.reeling=0;g.emit('rewind',g.heroes[0]);g.quiet=0;
}
function pull(g){
 const f=g.f,j=f.across,lead=g.heroes[j],q=g.heroes[1-j];
 if(!lead.ground||f.reeling)return;
 g.free(q);q.pose='reel';
 const to=plus(home(f.lap+1,q.id),0,PH,0);
 q.reel={from:plus(q),to,left:1.19,dur:1.19,friend:true};q.vy=q.vx=q.vz=0;
 lead.act=.48;lead.face=-PI/2;f.reeling=1;g.emit('rescue',q,j);g.stats.rescues++;g.beat('haul',lead,j)
}
export function ribbon(){
 const exit=dest(34.21,3.4,-2.57,'进门',{range:2.671,ground:'pier3'});
 return {
  id:'ribbon',title:'你先飞，我接着',zone:'二 · 风里的线',track:'sky',theme:'moon',sky:true,seed:34,L:-36,R:37,Z:7,H:20,single:true,exit,
  start:[home(0,0),home(0,1)],items:[],
  blocks:islands.map((x,i)=>deck('pier'+i,x,levels[i],0,9.74,11.531,'jetty',1.12,{nogrip:true})),
  secret:dest(28.79,4.31,4.83,'收下',{title:'风筝线',line:'两头都打了死结，还是舍不得剪。',range:1.77}),
  intro:[[1,'你的围巾怎么缠到我身上了？'],[0,'先别解。你试试往另一边跑。']],
  init(g){Object.assign(g.f,{lap:0,open:false,flight:null,across:-1,reeling:0,tries:0,misses:0,methods:0,lit:0,boost:0,slack:0})},
  checkpoint(g,p){return home(g.f.lap,p.id)},
  allowPair(g){return !g.f.flight&&!g.f.reeling},
  target(g,p){const f=g.f;if(!f.open&&f.across<0&&p.ground==='pier'+f.lap)return V(islands[f.lap+1]-1.4,levels[f.lap+1],lanes[f.lap+1])},
  toss(g,p,q){if(q.fling)launch(g,q.id,true)},
  fall(g,p){if(g.f.open)return false;
   if(g.f.across>=0||g.f.flight)reset(g,false);
   else{g.free(p);placeHero(p,plus(home(g.f.lap,p.id),0,PH,0));g.emit('catch',p,p.id)}
   return true
  },
  before(g,dt){
   const f=g.f;if(f.open)return;
   f.lit=dec(f.lit,dt);
   if(f.flight||f.across>=0)return;
   const [a,b]=g.heroes;
   if(tension(g)>=.999){
    const j=a.x>b.x?0:1;
    if(g.i[j].down&Jump){launch(g,j,false);return}
    if(!f.primed){g.emit('aim',g.heroes[j]);f.primed=true}
   }else f.primed=false
  },
  consumed(g,p,c){
   const f=g.f;
   if(f.flight||f.across>=0){
    if(f.across===p.id&&c.down&(Pair|Power))pull(g);
    return true
   }
   return false
  },
  adapt(g,p,c){
   if(g.f.flight||g.f.across>=0)return {x:0,z:0,b:0,down:0};return c
  },
  update(g,dt){
   const f=g.f,k=f.lap;if(f.open)return;
   const h=f.flight;
   if(f.across>=0){
    if(f.reeling&&g.heroes[1-f.across].pose!=='reel'){
     const j=f.across;
     f.lap++;f.across=-1;f.reeling=0;f.tries=0;f.primed=false;
     g.beat('arrived',g.heroes[j]);g.emit('heart',g.heroes[j]);
     if(f.lap===1)g.say(j,'下一段你来飞。你快撞上了我就收线。');
     if(f.lap===2)g.say(1-j,'最后这阵横风，咱们一人管一边。');
     if(f.lap===3){
      f.open=true;g.say(j,'哎，我明明已经站稳了。');g.say(1-j,'嗯。我知道。');
      if(f.methods===3)g.badge('ways','花式过桥');if(!f.misses)g.badge('flawless','线不断')
     }
    }
    return
   }
   if(!h){
    for(const p of g.heroes)if(!p.pose&&p.carried<0){
     const x=clamp(p.x,islands[k]-4.46,islands[k]+4.46),z=clamp(p.z,-5.26,5.26);
     if(x!==p.x){p.vx=0;p.x=x}
     if(z!==p.z){p.vz=0;p.z=z}
    }
    return
   }
   const j=h.id,p=g.heroes[j],anchor=g.heroes[1-j],hand=g.i[1-j],fly=g.i[j];
   const hoops=rings(k),next=hoops[h.next];
   const brake=!!(hand.b&Power);
   if(brake&&!h.brake)g.emit('wind',anchor,1-j);
   h.brake=+brake;h.wing=dec(h.wing,dt);h.clock+=dt;
   if((fly.down&Dash)&&!h.wing){h.wing=.57;g.emit('dash',p,j)}
   if(abs(fly.x)<.18||h.clock>.58)h.waitStick=false;
   const steer=abs(fly.z)>.1?fly.z:h.waitStick?0:fly.x;
   const wind=k===2?3.63*cos(8*h.u):0;
   const aim=next?next[1]:lanes[k+1];
   if(next&&brake&&!h.wasBraking&&next[0]-h.u<.173&&abs(next[1]-h.z)<band(g)*1.66&&h.synced!==h.next){
    h.synced=h.next;g.emit('heart',p,j);g.badge('onBeat','心有灵犀')
   }
   h.wasBraking=brake;
   const air=clamp(steer,-1,1)*(h.wing?11:6.37)+wind*(brake?.1:1)+hand.z*2.48;
   h.v=damp(h.v,h.synced===h.next&&brake?clamp((aim-h.z)*6,-8,8):air,10,dt);
   h.z=clamp(h.z+h.v*dt,-5.48,5.48);
   let speed=(brake?.479:1)*(g.help?.79:1);
   if(next&&abs(aim-h.z)>band(g)&&next[0]-h.u<.097)speed*=.57;
   h.u=clamp(h.u+dt*speed/[2.13,3.86,5.39][k]);
   const q=course(k,h.u,h.z),u=ease(h.u,0,.183);
   for(const axis of ['x','y','z'])p[axis]=mix(h.from[axis],q[axis],u);
   p.vy=4.81*cos(PI*h.u);p.vx=5;p.vz=h.v;p.face=PI/2-h.v*.052;p.glide=true;
   if(next&&h.u>=next[0]){
    if(abs(next[1]-h.z)>band(g)){g.emit('hit',p,j);reset(g,true);return}
    f.lit=.442;h.next++;g.emit('ring',p,j,true);g.beat('ring',p,j)
   }
   if(h.u>=1){
    placeHero(p,V(q.x,q.y,clamp(h.z,-4.51,4.51)));p.ground='pier'+(k+1);p.face=-PI/2;p.cheer=.552;
    f.flight=null;f.across=j;g.emit('catch',p,j);g.beat('land',p,j);
    if(g.i[j].b&Pair)pull(g)
   }
  },
  goal(g){
   const f=g.f,k=f.lap,h=f.flight;
   if(f.open)return {title:'一起走进传动井',hint:'到右侧亮灯的门前。',marks:[marker(plus(exit,0,1,0),'出口')]};
   if(f.across>=0)return {title:f.reeling?'抓住了！':people[f.across]+'，按「拉回」接住搭档',hint:'先落地的人点爱心，把还在对面的伙伴拉过来。',marks:[]};
   if(h){
    let n=rings(k)[h.next],delta=n?n[1]-h.z:0,need=abs(delta)>band(g)*.66;
    return {title:!n?'准备落地':people[h.id]+(need?delta>0?'，摇杆向右 →':'，摇杆向左 ←':'，稳住方向')+'   ·   '+people[1-h.id]+'按住收线',hint:'飞的人左右推摇杆穿过金环。搭档按住收线减速挡风。快到金环再按，能帮忙对准。',marks:[]}
   }
   const [a,b]=g.heroes,carrier=g.heroes.find(p=>p.hold>=0);
   const x=islands[k],y=levels[k];
   const taut=tension(g)>.999;
   return {title:carrier?people[carrier.id]+'，点「抛」送搭档过桥':taut?people[a.x>b.x?0:1]+'，现在跳！':'左右跑开，拉紧围巾   ·   '+(k+1)+' / 3',
    hint:'留一个人在左边，右边的人往右走到线绷紧再按跳。也可以靠近按抱，再按一次抛。落地以后按拉回。',
    marks:taut||carrier?[]:[marker(V(x-2.74,y+.3,0),'拉住'),marker(V(x+2.74,y+.3,0),'起跳')]}
  }
 }
}
