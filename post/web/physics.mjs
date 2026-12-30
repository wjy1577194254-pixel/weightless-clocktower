import R from './vendor/rapier.mjs';
import {abs,cos,sin,PI,atan2,hypot,max,min,sqrt,exp,side,sign,on,turn,clamp,rand,copy,tween,smooth,dist,mix,damp,dec,step,flat,V,plus,pFoot,PH,PR,Jump,Dash,Use,Power,Pair} from './math.mjs';
export async function materialsReady(){await R.init()}
const ZERO=V(),Q={x:0,y:0,z:0,w:1};
const validPt=p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
function angular(t){return {x:0,y:sin(t/2),z:0,w:cos(t/2)}}
const assignVector=(a,b)=>{a.x=b.x;a.y=b.y;a.z=b.z};
export class Mechanism {
 constructor(g,state){
  this.g=g;let room=g.room;
  this.world=new R.World(V(0,g.dir*23.6,0));this.world.timestep=step;this.world.numSolverIterations=6;
  this.props=[];this.tracks=[];this.byId=new Map();this.bodies=new Map();this.edges=[];
  const bodies=this.bodies,rand0=rand(3875+room.seed);
  this.movers=[];
  for(const o of g.blocks){
   this.byId.set(o.id,o);o.angle=o.angle||0;
   o.ox=o.x;o.oy=o.y;o.oz=o.z;
   if(o.lift){
    o.frozen=!!o.park;o.lastStop=-1;
    this.tracks.push(o)
   }
   if(o.motion||o.spin||o.lift)this.movers.push(o);
   const desc=o.lift?R.RigidBodyDesc.dynamic().enabledTranslations(false,true,false).lockRotations().setGravityScale(o.gravity??.42).setLinearDamping(o.damping??1.36).setCcdEnabled(true):
    o.motion||o.spin?R.RigidBodyDesc.kinematicPositionBased():R.RigidBodyDesc.fixed();
   const body=this.world.createRigidBody(desc.setTranslation(o.x,o.y,o.z));
   if(o.lift){body.setDominanceGroup(10);if(o.frozen)body.setBodyType(R.RigidBodyType.KinematicPositionBased,true)}
   const c=o.rad?R.ColliderDesc.cylinder(o.h*.5,o.rad):R.ColliderDesc.cuboid(o.w*.5,o.h*.5,o.d*.5);
   this.world.createCollider(c.setFriction(.774).setRestitution(o.lift?.028:.07).setDensity(o.lift?100:1),body);
   if(o.off)body.setEnabled(false);
   bodies.set(o.id,body);
  }
  // Loose things can bounce off the stage edges. Hero movement uses independent precise foot contacts.
  const {L,R:right,H,Z}=room;
  const wall=(x,y,z,w,h,d)=>{
   const f=this.world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z));
   this.edges.push(f)
  };
  wall(L-.4,H*.5,0,.8,H+2,Z*2);wall(right+.4,H*.5,0,.8,H+2,Z*2);
  for(const j of [-1,1])wall((L+right)/2,H/2,j*(Z+.4),right-L+2,H+2,.8);
  for(const [idx,row]of (room.debris||[]).entries()){
   let [type,x,y,z,size=1]=row;
   const dims=({book:[.78,.18,.61],cup:[.4,.58,.42],box:[.95,.8,.9],chair:[.82,1.32,.86],ball:[.58,.58,.58],pin:[.55,.4,.5],bird:[.62,.68,.6],drum:[.91,1,.91],paper:[.63,.08,.44],clock:[.89,.98,.42],stool:[1,.93,1]})[type]||[.6,.5,.64];
   let [w,h,d]=dims.map(n=>n*size);
   const body=this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y+h/2+.027,z).setRotation(angular(rand0()*2.8)).setGravityScale(type==='paper'?.26:.85).setLinearDamping(type==='paper'?1.05:.21).setAngularDamping(.56).setCcdEnabled(true));
   const coll=type==='ball'?R.ColliderDesc.ball(w/2):R.ColliderDesc.roundCuboid(w*.469,h*.467,d*.469,min(w,h,d)*.03);
   this.world.createCollider(coll.setRestitution(type==='ball'?.73:.276).setDensity(type==='paper'?.16:1).setFriction(.68),body);
   this.props.push({type,x,y:y+h/2,z,w,h,d,body,size,idx,q:{...body.rotation()},base:V(x,y+h/2,z),dust:0})
  }
  this.hands=g.heroes.map(p=>{
   let body=this.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x,p.y,p.z).setDominanceGroup(11));
   this.world.createCollider(R.ColliderDesc.capsule(.39,.4).setFriction(.46).setRestitution(.32).setCollisionGroups(0x00020001),body);
   return body
  });
  // Collisions with rail carriages must not let the actors accidentally jam them.
  for(const o of this.tracks)bodies.get(o.id).collider(0).setCollisionGroups(0x00010001);
  if(state)this.load(state);
 }
 dispose(){this.world.free()}
 save(){
  let data={};
  for(const o of this.movers){
   const body=this.bodies.get(o.id);data[o.id]={pos:plus(o),v:body.linvel().y,angle:o.angle,frozen:o.frozen,off:o.off,clock:o.clock||0,lock:o.lock,custom:o.custom}
  }
  return {data,loose:this.props.map(o=>({p:plus(o),q:o.q,v:{...o.body.linvel()},s:{...o.body.angvel()}}))}
 }
 load({data,loose}){
  for(let [id,o]of Object.entries(data)){
   const q=this.byId.get(id),body=this.bodies.get(id);if(!body)continue;
   Object.assign(q,o.pos,{angle:o.angle,frozen:o.frozen,off:o.off,clock:o.clock,lock:o.lock,custom:o.custom});
   if(q.lift)body.setBodyType(o.frozen?R.RigidBodyType.KinematicPositionBased:R.RigidBodyType.Dynamic,true);
   body.setEnabled(!o.off);body.setTranslation(q,true);body.setLinvel(V(0,o.v,0),true)
  }
  for(const [i,o]of loose.entries()){
   let q=this.props[i];if(!q)continue;
   const b=q.body;b.setTranslation(o.p,true);b.setRotation(o.q,true);b.setLinvel(o.v,true);b.setAngvel(o.s,true);
   Object.assign(q,o.p,{q:o.q})
  }
 }
 force(dir){
  this.world.gravity=V(0,dir*23.6);
  let n=0;
  for(const p of this.props){
   n++;p.body.wakeUp();
   p.body.setAngvel(V(sin(n*51)*2.91,cos(n)*1.42,cos(n*3.7)*2.4),true);
   const v=p.body.linvel();p.body.setLinvel(V(v.x+.74*cos(n*5),v.y+dir*1.28,v.z+1.09*sin(n*5.26)),true)
  }
  for(const o of this.tracks)if(!o.frozen){
   const rb=this.bodies.get(o.id);rb.wakeUp();rb.setLinvel(V(0,dir*.33),true)
  }
 }
 set(o,enabled){
  if(!o||!o.off===enabled)return;
  o.off=!enabled;this.bodies.get(o.id).setEnabled(enabled)
 }
 fix(o,on=true,position=null){
  if(!o)return;
  o.frozen=on;
  if(o.lift){
   const b=this.bodies.get(o.id);
   b.setBodyType(on?R.RigidBodyType.KinematicPositionBased:R.RigidBodyType.Dynamic,true);
   if(position!=null){o.y=position;b.setTranslation(o,true)}
   b.setLinvel(ZERO,true);b.setAngvel(ZERO,true);
   if(on)b.setNextKinematicTranslation(o)
  }
  if(o.spin&&position!=null)o.angle=position;
  if(o.motion&&position!=null)o.clock=position;
 }
 jumpProp(p,id,strength=1){
  const o=this.props[id];
  if(!o)return;
  let dir=atan2(o.x-p.x,o.z-p.z);o.body.setLinvel(V(sin(dir)*7*strength,-p.dir*10*strength,cos(dir)*7*strength),true);
  o.body.setAngvel(V(4,1,3),true)
 }
 move(dt){
  const g=this.g;
  this.world.timestep=dt;
  for(const p of g.heroes)this.hands[p.id].setNextKinematicTranslation(p);
  for(const o of this.movers){
   o.px=o.x;o.py=o.y;o.pz=o.z;o.pa=o.angle;
   const body=this.bodies.get(o.id);
   if(o.off)continue;
   if(!o.frozen&&!o.lift){
    o.clock=(o.clock||0)+dt;
    if(o.spin)o.angle+=o.spin*dt;
    if(o.motion)Object.assign(o,o.motion(o,o.clock,g,dt))
   }
   if(!o.lift||o.frozen){
    body.setNextKinematicTranslation(o);
    if(o.spin)body.setNextKinematicRotation(angular(o.angle))
   }
  }
  this.world.step();
  for(const o of this.tracks){
   if(o.off)continue;
   const b=this.bodies.get(o.id),q=b.translation(),y=q.y;
   if(!Number.isFinite(y)||y>g.room.H+4||y< -4){
    o.y=g.dir<0?o.h/2:g.room.H-o.h/2;b.setTranslation(o,true);b.setLinvel(ZERO,true)
   }else o.y=y;
   const v=b.linvel().y;
   if(!o.frozen&&(abs(o.vel)>3&&abs(v)<.71))g.emit('thump',o,-1,abs(o.vel));
   o.vel=v;
  }
  for(const o of this.props){
   const q=o.body.translation();o.dust=dec(o.dust,dt);
   if(!validPt(q)||q.y< -13||q.y>g.room.H+14){
    o.body.setTranslation(o.base,true);o.body.setLinvel(ZERO,true);o.body.setRotation(Q,true);o.body.setAngvel(ZERO,true)
   }
   const v=o.body.linvel();
   if(!o.dust&&abs(o.vy)>5.4&&abs(v.y)<3&&o.size>=.82){g.emit('clatter',o,-1,abs(o.vy));o.dust=.4}
   o.vy=v.y;assignVector(o,o.body.translation());o.q={...o.body.rotation()}
  }
 }
}
export function actor(id,p,dir=-1){
 return {id,...p,dir,bodyTurn:dir===1?PI:0,spinFrom:0,twist:0,face:0,speed:0,walk:0,stride:id*1.91,land:0,impact:0,air:.01,coyote:.1,buffer:0,kick:0,lift:0,vy:0,vx:0,vz:0,ground:null,lastSolid:null,dash:0,cd:0,spent:false,launched:false,protect:0,hang:'',grab:null,safe:null,power:0,throwTime:0,linkTime:0,pose:'',hold:-1,carried:-1,stagger:0,casting:0,nudge:0,steps:0,act:0,cheer:0,caught:0,glide:false}
}
export function foot(id,x,y,z,dir=-1){return actor(id,V(x,y-dir*PH,z),dir)}
export function detach(p){p.ground=null;p.air=.01;p.coyote=0;p.hang='';p.grab=null}
export function placeHero(p,q,dir=p.dir){
 Object.assign(p,actor(p.id,q,dir));p.protect=.71;
}
export function invert(g,p,d=g.dir){
 if(p.dir===d)return;
 p.spinFrom=p.bodyTurn;p.dir=d;p.twist=.62;p.vy=d*min(2.6,.21*abs(p.vy)+1.65);
 p.y+=d*.035;p.lift=p.buffer=0;
 detach(p);p.spent=false;p.launched=false
}
function carryAlong(g,p){
 const o=g.by(p.ground);
 if(!o||o.off){p.ground=null;return}
 if(o.px==null)return;
 if(o.angle!==o.pa&&o.spin){
  let t=o.angle-o.pa,x=p.x-o.px,z=p.z-o.pz;
  p.x=o.x+x*cos(t)+z*sin(t);p.z=o.z+z*cos(t)-x*sin(t)
 }else{p.x+=o.x-o.px;p.z+=o.z-o.pz}
 p.y+=o.y-o.py;
}
function hOverlap(p,o){
 return abs(p.y-o.y)<o.h/2+PH-.036
}
function horizontal(g,p,k,dp){
 p[k]+=dp;
 for(let o of g.blocks){
  if(o.off||o.pass||!hOverlap(p,o)||o.rad&&o.through)continue;
  const floorY=o.y-p.dir*o.h/2;
  if(o.id===p.ground||p.ground&&abs(floorY-pFoot(p))<.146)continue;
  if(o.rad){
   let d=flat(p,o);if(d>=PR+o.rad||!d)continue;
   const ux=(p.x-o.x)/d,uz=(p.z-o.z)/d;
   p.x=o.x+ux*(o.rad+PR+.001);p.z=o.z+uz*(o.rad+PR+.001);
   const j=min(0,p.vx*ux+p.vz*uz);p.vx-=ux*j;p.vz-=uz*j
  }else{
   const f=k==='x'?'z':'x',half=(k==='x'?o.w:o.d)/2;
   const across=abs(p[f]-o[f])-(f==='x'?o.w:o.d)/2;
   if(across>=PR)continue;
   let support=half+sqrt(max(0,PR*PR-max(0,across)**2)),diff=p[k]-o[k],pen=support-abs(diff);
   if(pen<=0||pen>abs(dp)+.196)continue;
   const s=diff<0?-1:1;
   p[k]=o[k]+s*support;
   if(p['v'+k]*s<0)p['v'+k]=0
  }
 }
 p.x=clamp(p.x,g.room.L+PR,g.room.R-PR);p.z=clamp(p.z,PR-g.room.Z,g.room.Z-PR);
}
function vertical(g,p,dt,c){
 const d=p.dir,before=p.y,start=pFoot(p),last=p.ground;
 let y=p.y+p.vy*dt,landed=null,rear=null,stop=y;
 for(let o of g.blocks){
  if(o.off||!on(o,p,PR*.67))continue;
  const face=o.y-d*(o.h*.5+PH),back=o.y+d*(o.h*.5+PH);
  const dy=o.id===last?0:o.y-(o.py??o.y);
  const close=(before-face+dy)*d,far=(before-back+dy)*d;
  const into=(y-face)*d;
  let stepUp=last&&p.vy*d>=0&&(o.style==='stardust'||g.by(last)?.style==='stardust')?.316:.046;
  if(close<=stepUp&&into>=-.0001&&d*(y-before-dy)>=-.003&&(!landed||d*(face-stop)<0)){
   stop=face;landed=o
  }else if(!o.pass&&far>=-.051&&(y-back)*d<=0&&d*(y-before-dy)<0&&(!rear||d*(back-rear.back)>0)){
   rear={o,back}
  }
 }
 if(rear&&landed){
  // A lift closing against a ceiling pushes the character off its closest safe edge.
  const mover=rear.o.lift?rear.o:landed;
  if(mover.lift){
   const nearAxis=abs(p.z-mover.z)>mover.d*.25?'z':'x';
   let f=p[nearAxis]>mover[nearAxis]?1:-1;
   p[nearAxis]=mover[nearAxis]+f*((nearAxis==='z'?mover.d:mover.w)*.5+.67);
   g.emit('poof',p,p.id);p.protect=.53;
   if(landed.lift){landed=null;stop=rear.back}
  }
 }
 p.ground=null;
 if(landed){
  p.y=stop;p.ground=landed.id;
  if(p.air>.096&&p.vy*d>3.7){
   p.land=.249;p.impact=clamp(abs(p.vy)/14,.16,1);g.emit('land',p,p.id,p.impact)
  }
  p.vy=0;p.air=0;p.coyote=.139;p.spent=false;p.launched=false;p.safe=landed.safe!==false&&!landed.lift&&!landed.motion&&!landed.spin?{...plus(p),ground:landed.id,dir:d}:p.safe;
  p.glide=false;p.lastSolid=landed.id
 }else{
  p.y=rear?rear.back:stop;
  if(rear)p.vy=0;
  p.air+=dt;p.coyote=dec(p.coyote,dt)
 }
}
function latch(g,p,c,dt){
 const h=p.grab;if(!h)return false;
 h.left=dec(h.left,dt);const u=1-h.left/h.dur,t=smooth(u);
 p.x=mix(h.x,h.tx,t);p.z=mix(h.z,h.tz,t);
 p.y=mix(h.y,h.ty,t)-p.dir*.164*sin(PI*u);
 p.vx=p.vy=p.vz=0;p.walk=0;
 if(h.left===0){p.grab=null;p.ground=h.id;p.air=0;p.coyote=.119;p.caught=.38;g.emit('catch',p,p.id)}
 return true
}
function autoGrab(g,p,c,tx,tz){
 if(p.ground||p.caught||p.grab||p.dash||p.vy*p.dir<-.34||p.air<.15||p.twist>.12)return;
 for(const o of g.blocks){
  if(o.off||o.lift||o.nogrip||o.motion||o.rad||o.pass)continue;
  const y=o.y-p.dir*(o.h/2+PH);
  if((p.y-y)*p.dir<.12||(p.y-y)*p.dir>(g.help?1.68:1.04))continue;
  const x=clamp(p.x,o.x-o.w/2+.52,o.x+o.w/2-.52),z=clamp(p.z,o.z-o.d/2+.52,o.z+o.d/2-.52);
  const d=hypot(x-p.x,z-p.z);
  if(d>1.175||d<.37||(x-p.x)*tx+(z-p.z)*tz<.163)continue;
  const dur=.28;p.grab={id:o.id,...plus(p),tx:x,ty:y,tz:z,left:dur,dur};g.emit('grip',p,p.id);return
 }
}
export function motion(g,p,c,dt){
 const d=p.dir;
 for(let k of ['land','cd','dash','buffer','twist','stagger','cheer','throwTime','linkTime','lift','power','protect','casting','caught','act','nudge'])p[k]=dec(p[k],dt);
 if(p.twist>0){
  const final=d<0?0:PI;let u=smooth(1-p.twist/.62);p.bodyTurn=mix(p.spinFrom,final,u)+sin(u*PI)*.18*d
 }else p.bodyTurn=d<0?0:PI;
 p.stride+=dt*(p.walk*13.63+1.8);p.steps+=dt*abs(p.walk);
 if(p.carried!==-1||p.hang||p.pose==='sit'||p.pose==='kite'||p.pose==='draw'||p.pose==='reel')return;
 if(latch(g,p,c,dt))return;
 if(p.ground)carryAlong(g,p);
 let u=c.x,v=c.z,m=hypot(u,v);
 if(m<.107){u=v=0;m=0}
 if(m>1){u/=m;v/=m}
 const sprint=p.hold>=0?4.96:g.room.speed??6.86;
 if(c.down&Jump)p.buffer=.154;
 if(p.buffer>0&&(p.ground||p.coyote>0)&&!p.stagger){
  p.buffer=0;p.vy=-d*(p.hold>=0?8.25:g.help?11.56:10.64);p.lift=.26;p.coyote=0;p.air=.021;p.ground=null;
  g.emit('jump',p,p.id)
 }
 if((c.down&Dash)&&!p.cd&&!p.spent&&!p.stagger){
  p.kick=m>.131?atan2(u,v):p.face;
  p.cd=.751;p.dash=.172;p.spent=!!p.air;
  if(p.air&&p.vy*d>0)p.vy*=.23;
  g.emit('dash',p,p.id)
 }
 let vx=u*sprint,vz=v*sprint;
 if(p.dash){vx=sin(p.kick)*14.72;vz=cos(p.kick)*14.72}
 const k=p.dash?55:p.stagger?3.7:p.air?(p.launched?4.5:13.9):21.26;
 p.vx=damp(p.vx,vx,k,dt);p.vz=damp(p.vz,vz,k,dt);
 if(p.air&&p.lift>.081&&!(c.b&Jump))p.lift=.044;
 const speed=hypot(p.vx,p.vz);
 if(speed>.28)p.face+=turn(p.face,atan2(p.vx,p.vz))*min(1,dt*23);
 p.speed=speed;p.walk=damp(p.walk,clamp(speed/sprint),17.26,dt);
 p.glide=p.vy*d>=3.67&&!p.ground&&(c.b&Jump)!==0&&!p.twist;
 let gravity=p.dash?.29:p.glide?.59:p.lift>.084?.79:1;
 p.vy+=d*dt*24*gravity;
 if(p.glide&&p.vy*d>6.9)p.vy=d*damp(abs(p.vy),6.9,18,dt);
 if(p.vy*d>17.7)p.vy=d*17.7;
 let wind=g.wind(p);
 horizontal(g,p,'x',(p.vx+wind.x)*dt);
 horizontal(g,p,'z',(p.vz+wind.z)*dt);
 vertical(g,p,dt,c);
 autoGrab(g,p,c,u,v);
 if(p.y< -4.6||p.y>g.room.H+4.6||!validPt(p))g.fall(p)
}
