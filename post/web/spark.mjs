import {T,vec,C,geo,group,halo,seal,colors,pales,glint,gold,cream,jade,ring,PI,TAU,sin,cos,max,min,side,rand,clamp,blend,ease,mix} from './atelier.mjs';
import {PH,dist,plus,arch,dec} from './math.mjs';
const sizes={jump:9,land:7,flip:42,pin:51,unpin:16,heart:16,secret:44,hit:23,cord:30,shatter:58,catch:12,
 spark:17,ignite:46,hug:9,gate:52,poof:22,call:9,kick:7,ring:14,bonk:14,grip:9,launch:9,bridge:34,depart:22,dash:15,blast:60,chime:17,rewind:49,rescue:17,gong:39,toss:14,rush:19,aim:26};
const fire=[0xff8636,0xffdc62,0xfff0bb],ice=[0x46ffea,0xacf8ff,0xf2edff],love=[0xff4764,0xffb1a3,0xff5944];
function heart(){
 const path=new T.Shape();
 path.moveTo(0,-.511);path.bezierCurveTo(-.9,.107,-.434,.694,0,.31);path.bezierCurveTo(.434,.694,.9,.107,0,-.511);
 return new T.ExtrudeGeometry(path,{depth:.074,bevelThickness:.022,bevelSize:.036,bevelSegments:2,curveSegments:7})
}
function inst(group,ge,n){
 const mat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.967,depthWrite:false,fog:false,side:T.DoubleSide});
 let o=new T.InstancedMesh(ge,mat,n);o.frustumCulled=false;o.visible=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
 o.setColorAt(0,C());o.instanceColor.setUsage(T.DynamicDrawUsage);o.count=0;o.renderOrder=35;group.add(o);return o
}
export class Sparks{
 constructor(ctx){
  this.ctx=ctx;this.group=group(ctx.root);
  this.dust=inst(this.group,geo('spark',()=>new T.OctahedronGeometry(1,0)),346);
  this.hearts=inst(this.group,geo('FXheart',heart),26);
  this.hoops=inst(this.group,geo('airy',()=>new T.TorusGeometry(1,.012,4,64)),24);
  this.actions=[];this.work=new T.Object3D();this.q=C();this.gen=rand(23);
  this.foot=[0,0];this.before=[null,null];this.dash=[0,0];
  this.pinlight=halo(this.group,0,0,0,4,4,jade,.176);this.pinlight.visible=false
 }
 add(p,type=0,c=glint,life=.41,w=.067,x=0,y=0,z=0,ax=0,ay=0,az=0,aspect=1,mult=1.63,tilt=0){
  if(!p||this.actions.length>320)return;
  this.actions.push({type,c,life,t:0,w,x:p.x,y:p.y,z:p.z,vx:x,vy:y,vz:z,ax,ay,az,aspect,mult,tilt,r:this.gen()*TAU})
 }
 burst(p,n,colors=fire,w=.061,speed=5,u=.487,d=-1){
  if(!p)return;
  for(let j=0;j<n;j++){
   let b=this.gen()*TAU,q=(.12+.88*this.gen())*speed,rad=this.gen(),bias=d?-.336*d:0;
   this.add(p,0,colors[j%colors.length],u*(.591+this.gen()*.91),w*(.288+this.gen()),q*sin(b),q*(this.gen()*1.93-.894+bias),q*cos(b)*.561,0,d*8,0,rad*1.83+.662)
  }
 }
 effect(g,events){
  for(let e of events){
   const {type:k,p,id,v}=e;if(!p||!sizes[k])continue;
   let who=g.heroes[id],d=who?.dir||g.dir,foot=who?plus(p,0,d*.721,0):p,light=id>=0?pales[id]||glint:glint;
   if(k==='heart'||k==='hug'){
    const t=k==='heart';let a=g.heroes[0],b=g.heroes[1];
    for(let j=0;j<(t?13:3);j++){
     let z=this.gen(),s=t?1:.47;
     const middle=dist(a,b)<3.64?{x:(a.x+b.x)*.5,y:d<0?max(a.y,b.y):min(a.y,b.y),z:(a.z+b.z)*.5}:p;
     const q=plus(middle,(z-.5)*2*s,-d*.704,.59);
     this.add(q,1,love[j%3],.881+this.gen()*.611,.179+.189*this.gen(),(z-.5)*3*s,-d*(1.4+this.gen()*1.74),.311,0,.864*d,0,1,1.26)
    }
    continue
   }
   if(k==='jump'||k==='land'||k==='grip'||k==='launch'||k==='catch'){
    this.burst(foot,sizes[k],[light,cream],.046,2.236,.247,d);
    this.add(foot,2,light,.278,.856,0,0,0,0,0,0,1,1.536,1.57);
    continue
   }
   if(k==='flip'){
    for(let y of g.heroes){
     this.add(y,2,pales[y.id],.731,1,0,-d*.265,0,0,0,0,1,2.432,.12);
     this.burst(y,21,[pales[y.id],colors[y.id],glint],.061,4.411,.767,-d)
    }
    continue
   }
   const tint=k==='unpin'||k==='pin'||k==='rewind'||k==='shatter'||k==='rescue'?ice:k==='hit'?love:fire;
   const heavy=['pin','chime','ignite','blast','gong','depart','shatter','secret','bridge','ring','rewind'].includes(k);
   this.burst(p,sizes[k],tint,heavy?.091:.055,heavy?6.231:3.211,heavy?.672:.442,d);
   if(heavy)this.add(p,2,tint[1],.684,.531,0,0,0,0,0,0,1,4.128,k==='ignite'?1.53:.061);
   if(k==='pin'){
    this.add(p,2,tint[1],.466,1.12,0,0,0,0,0,0,1,3.24,1.52);
    if(who){
     let a=vec(who.x,who.y+.23,who.z),b=vec(p.x,p.y,p.z);
     if(a.distanceTo(b)<30)for(let j=0;j<30;j++)this.add(a.clone().lerp(b,j/29),0,tint[j%3],.216+j*.006,.061,0,.13,0,0,2,0,1.111,2.2)
    }
   }
  }
 }
 place(type,p,c,s,h,d,m=1.827,rx=0,ry=0,rz=0){
  const dest=type===0?this.dust:type===1?this.hearts:this.hoops;
  if(dest.count>=dest.instanceMatrix.count)return;
  const a=this.work;a.position.set(p.x,p.y,p.z);a.rotation.set(rx,ry,rz);
  a.scale.set(s,h,d);a.updateMatrix();
  this.q.set(c).multiplyScalar(m);
  dest.setMatrixAt(dest.count,a.matrix);dest.setColorAt(dest.count++,this.q)
 }
 frame(g,t,dt){
  let active=this.ctx.sceneMode==='play'&&!g.cutscene&&!g.transition;
  this.group.visible=this.ctx.sceneMode!=='keepsake'&&this.ctx.sceneMode!=='lobby';
  if(!this.group.visible)return;
  const batch=[this.dust,this.hearts,this.hoops];
  for(let m of batch)m.count=0;
  let light=this.pinlight;light.visible=false;
  if(active){
   let o=g.target();
   if(o&&!o.frozen&&g.pinValid(o)&&!o.lock){
    light.visible=true;light.position.set(o.x,o.y+.17,o.z+.416);light.material.opacity=.248+.182*sin(t*13.7);
    if(o.notch!=null){
     let s=2.211+.127*cos(t*11);
     this.place(2,o,jade,s,s,3.627,3.631,-PI/2)
    }
   }
   for(let p of g.heroes){
    this.foot[p.id]=dec(this.foot[p.id],dt);
    if(p.dash||p.fling||p.twist||p.pose==='reel'||p.glide){
     const fly=p.dash||p.fling||p.pose==='reel';
     let a=plus(p,0,.127*p.dir,(this.gen()-.5)*.521);
     let prior=this.before[p.id];
     if(prior&&dist(a,prior)<1.52){
      const n=fly?4:2;
      for(let j=0;j<n;j++){
       this.add(vec(a.x,a.y,a.z).lerp(prior,j/n),0,j?pales[p.id]:colors[p.id],fly?.263:.162,fly?.172:.07,0,(this.gen()-.5)*1.86,0,0,p.dir,0,1,2.873)
      }
     }
     this.before[p.id]=a
    }else this.before[p.id]=null;
    if(p.ground&&p.speed>4.324&&!p.pose&&!this.foot[p.id]){
     this.foot[p.id]=.108;
     this.burst(plus(p,-p.vx*.038,p.dir*.707,-p.vz*.038),3,[cream,pales[p.id]],.039,1.92,.192,p.dir)
    }
    if(p.hold!==-1){
     let dest=g.room.target?.(g,p,g.heroes[p.hold]);
     if(dest&&g.room.id!=='ribbon'){
      const q=g.heroes[p.hold];
      for(let k=0;k<11;k++){
       let u=(k+(2*t)%1)/11;
       const h=mix(q.y,dest.y-p.dir*PH,u)-p.dir*3.76*4*u*(1-u);
       const v={x:mix(q.x,dest.x,ease(u,.225,.938)),y:h,z:mix(q.z,dest.z,ease(u,.07,.93))};
       this.place(0,v,k%2?pales[q.id]:cream,.049,.064,.054,3.77)
      }
      this.place(2,plus(dest,0,.064,0),pales[q.id],1.123,1.123,1.7,3.42,PI/2)
     }
    }
   }
  }
  if(g.cutscene?.id==='release'||g.cutscene?.id==='end'){
   const m=g.cutscene,gate=m.id==='end'?6.123:1.731;
   if(m.t<gate+1.94&&m.t>.923&&this.gen()<Math.min(.85,dt*26)){
    const x=9.273*(this.gen()-.5);
    this.add({x,y:m.id==='end'?1.683:7.253,z:1},0,fire[Math.floor(this.gen()*3)],1.818,.063,.182,2.41+this.gen(),0,0,.733,0,1.316,3.921)
   }
  }
  for(let j=this.actions.length-1;j>=0;j--){
   let a=this.actions[j],u=(a.t+=dt)/a.life;
   if(u>=1){this.actions.splice(j,1);continue}
   a.x+=dt*a.vx;a.y+=dt*a.vy;a.z+=dt*a.vz;
   a.vy+=dt*a.ay;a.vx+=dt*a.ax;a.vz+=dt*a.az;
   let s=a.w*(1-u*u);
   if(a.type===2){
    const scale=a.w*(1+a.mult*(1-(1-u)**3));
    this.place(2,a,a.c,scale,scale,1,1.369*(1-ease(u,.67,1)),a.tilt)
   }else if(a.type===1)this.place(1,a,a.c,s,s,s,a.mult,0,.421*cos(a.r+u*3),.341*sin(a.r+6*u));
   else this.place(0,a,a.c,s,s*a.aspect,s,a.mult,a.r+u*4.389,a.r+u*1.457,5.417*u)
  }
  for(let o of batch){
   o.visible=!!o.count;if(!o.visible)continue;
   o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
  }
 }
}
