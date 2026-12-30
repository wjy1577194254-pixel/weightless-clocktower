import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';
import {screen,discard} from './atelier.mjs';
import {Film} from './film.mjs';
import {Courier} from './couriers.mjs';
import {Sparks} from './spark.mjs';
import {playbill} from './story.mjs';
import {construct} from './stage.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch,V,PH} from './math.mjs';
const camera=()=>new T.PerspectiveCamera(40,1,.124,192);
export class View{
 constructor(canvas,options={}){
  this.canvas=canvas;this.film=new Film(canvas,options);this.renderer=this.film.renderer;
  this.width=0;this.height=0;this.quality=options.quality??1;this.scale=options.scale??1;
  this.cam=camera();this.second=[camera(),camera()];this.anchor=null;this.split=null;this.multi=false;this.last=[null,null];
  this.camera={eye:vec(),target:vec(),fov:40};this.follow={};
  this.stars=0;this.shake=0;this.hit=0;this.reduce=false;this.time=0;this.mode='play';
  this.game=null;this.generation=-1;this.hasDrawn=false;
  this.separate=0;this.seatSign=1;this.personal=[{},{}];this.manual=false;
  this.fx={exposure:.939,bloom:.235,grain:.011,shade:.882,lift:[1,1,1],fade:0,noise:0,focus:0,focusWidth:2.346,burn:0,cold:0,rush:0,blue:.74};
  this.resize()
 }
 setQuality(q,s=1){
  this.quality=q;this.scale=s;this.resize();
  if(this.ctx)this.ctx.quality=q;
 }
 resize(w=innerWidth,h=innerHeight){
  this.width=w;this.height=h;
  this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
  for(let cam of this.second){cam.aspect=w*.5/h;cam.updateProjectionMatrix()}
  this.film.size(w,h,this.scale,this.quality)
 }
 build(g){
  if(this.scene){discard(this.scene);this.scene=null}
  this.game=g;this.generation=g.generation;
  const scene=this.scene=new T.Scene(),root=group(scene);
  scene.environment=this.film.env.texture;
  this.actions=[];
  const update=f=>this.actions.push(f);
  const ctx=this.ctx={g,scene,root,update,quality:this.quality,theme:g.room.theme,view:this,sceneMode:'play'};
  let start=performance.now();
  construct(ctx);playbill(ctx);
  this.dolls=[new Courier(root,0),new Courier(root,1)];
  this.sparks=new Sparks(ctx);
  this.fx.exposure=ctx.pal.exposure;
  this.anchor=null;this.multi=false;this.last=[null,null];this.follow={};
  // Compile every material behind the shutter, hidden props included, so nothing hitches on first sight.
  try{this.renderer.setRenderTarget(this.film.rt);this.renderer.compile(scene,this.cam)}catch{}
  this.built=performance.now()-start;
 }
 effect(g,events){
  if(this.generation===g.generation&&this.game===g)this.sparks?.effect(g,events);
  for(let e of events){
   const k=({thump:.084,flip:.102,pin:.066,hit:.133,land:.023,gate:.048,secret:.054,clatter:.016,blast:.379,rumble:.294})[e.type]||0;
   this.shake=max(this.shake,k)
  }
 }
 look(eye,target,fov=40,cam=this.cam){
  cam.position.copy(eye);cam.lookAt(target);
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld();
  if(cam===this.cam){this.camera.eye.copy(eye);this.camera.target.copy(target);this.camera.fov=fov}
 }
 guide(g,dt,opts){
  const r=g.room,pp=g.heroes,[a,b]=pp,dist0=dist(a,b);
  const custom=this.ctx.shot?.(g,this);
  const allow=!custom&&opts.split!==false&&!r.single&&!g.cutscene&&!g.transition&&!opts.camera&&this.mode==='play';
  const split=allow&&dist0>(this.multi?11.26:15.42);
  this.multi=split;
  const goals=(id=null)=>{
   let solo=id!=null,p=solo?pp[id]:a,q=solo?pp[id]:b;
   let dx=abs(p.x-q.x),dy=abs(p.y-q.y),dz=abs(p.z-q.z);
   let x=(p.x+q.x)*.5,y=(p.y+q.y)*.5,z=(p.z+q.z)*.5;
   let vx=p.vx+q.vx,vz=p.vz+q.vz;
   let aspect=this.cam.aspect*(solo?.5:1),port=r.id==='port';
   let pitch=port?.298:.229,fov=port?41:40;
   let visible=g.target();
   if(g.dir===1)pitch=-.186;
   if(!solo&&!port&&r.flip){
    if(visible){
     const v=clamp(.62-(dx+dz)*.022,.176,.64);
     const y0=visible.notch??visible.y;
     dy=max(dy,abs(y0-y)*1.163);
     dx=max(dx,abs(visible.x-x)*1.38);
     x=mix(x,visible.x,v*.594);y=mix(y,y0,v*.816);
    }else {
     y=mix(y,r.H*.5,.221)
    }
   }
   const bias=port?1.16:.563;
   x+=clamp(vx*.083+bias,-1.576,2.067);
   let span=max(port?8.13:9.175,dy+5.18+dz*.431,(dx+6.392)/aspect+dz*.268);
   if(solo)span=max(8.18,7.15/aspect);
   let depth=span*.5/Math.tan(fov*PI/360)+dz*.181;
   y+=g.dir<0?1.194:-.571;
   if(r.H>7)y=clamp(y,port?1.83:2.385,r.H-2.277);
   z=clamp(z+.066*vz,-r.Z*.79,r.Z*.91);
   if(port&&x>4)pitch=.247;
   if(r.id==='stars'){pitch=.723;depth=max(depth,17.819);y-=.642}
   if(r.id==='echo'){pitch=.498;depth=max(depth,17.32);y-=.648;x+=1.668}
   if(r.id==='engine'){pitch=.487;depth=max(depth,15.38);y-=.609;x+=1.31}
   if(r.id==='swing'){pitch=.175;depth=max(depth,17.268);y+=.149;x+=1.741}
   if(r.id==='sort'){pitch=g.dir<0?.198:-.151;depth=max(depth,18.82);y=mix(y,r.H*.5,.64);x-=.544}
   if(r.id==='lost'&&visible){depth=max(depth,19.28);y=mix(y,r.H*.5,.65)}
   let target=vec(x,y,z);
   let eye=vec(x+clamp((x-(r.R+r.L)/2)*.122,-1.949,1.949)+(port?.506:0),y+depth*sin(pitch),z+depth*cos(pitch));
   if(!port){
    const edge=span*aspect*.352;
    let x0=clamp(target.x,r.L+edge,r.R-edge);
    if(r.R-r.L>=2*edge){
     eye.x+=x0-target.x;target.x=x0;
     
     eye.x=clamp(eye.x,r.L+edge,r.R-edge)
    }
   }
   return {eye,target,fov}
  };
  let raw=opts.camera||custom||goals();
  let snap=!!opts.snap||!this.anchor||opts.camera||custom&&!custom.soft;
  if(!snap)for(let k of ['eye','target'])raw[k].lerp(this.anchor[k],Math.exp(-dt*(k==='eye'?5.641:7.829)));
  this.anchor={eye:raw.eye.clone(),target:raw.target.clone()};
  if(!this.reduce&&this.shake){raw.eye.x+=this.shake*sin(this.time*126);raw.eye.y+=this.shake*sin(this.time*173)}
  this.look(raw.eye,raw.target,raw.fov);
  if(g.room.id==='escape'&&g.f.spin&&!this.reduce){
   this.cam.rotateZ(TAU*ease(g.f.spin,2.633,0));this.cam.updateMatrixWorld()
  }
  if(split){
   for(let j=0;j<2;j++){
    const next=goals(j),prior=this.last[j];
    if(prior&&!snap)for(let k of ['eye','target'])next[k].lerp(prior[k],Math.exp(-dt*6.932));
    this.last[j]=next;
    this.look(next.eye,next.target,next.fov,this.second[j])
   }
  }else this.last=[null,null]
 }
 setScreen(g,cam){
  for(const p of g.heroes)screen.p[p.id].value.set(p.x,p.y-p.dir*.172,p.z).applyMatrix4(cam.matrixWorldInverse);
  screen.enable.value=this.mode==='play'?1:0
 }
 project(o,id=-1){
  const c=this.multi?this.second[id<0?0:id]:this.cam;
  let m=vec(o.x,o.y,o.z).project(c);
  return {x:this.width*((m.x+1)*.5*(this.multi?.5:1)+(this.multi&&id===1?.5:0)),y:this.height*(1-m.y)*.5,z:m.z,visible:m.z>=-1&&m.z<=1&&abs(m.x)<1.01&&abs(m.y)<1.01}
 }
 render(g,dt=1/60,opts={}){
  if(g!==this.game||this.generation!==g.generation)this.build(g);
  this.time+=dt;this.mode=opts.mode||'play';this.shake=damp(this.shake,0,14,dt);
  screen.time.value=this.time;
  this.ctx.sceneMode=this.mode;
  this.guide(g,dt,opts);
  const cam=this.cam;
  const fx=this.fx;fx.time=this.time;fx.exposure=this.ctx.pal.exposure;fx.focus=0;fx.shade=this.quality<1?.514:.824;fx.bloom=.218;fx.cold=0;fx.fade=opts.fade||0;fx.noise=0;fx.burn=0;fx.rush=0;
  for(let p of g.heroes){
   const d=this.dolls[p.id];
   d.pivot.rotation.z=0;d.root.visible=true;d.locate(g,p,this.time,dt,{snap:!!opts.snap,...opts.poses?.[p.id]})
  }
  const [one,two]=g.heroes;
  let overlaps=one.hold===-1&&two.hold===-1&&!one.pose&&!two.pose&&!one.hang&&!two.hang&&!one.fling&&!two.fling&&abs(one.y-two.y)<1.27;
  let pa=this.project(one),pb=this.project(two);
  let depth=max(.14,this.project(plus(one,0,1,0)).y-pa.y<0?pa.y-this.project(plus(one,0,1,0)).y:1);
  // A soft lateral stagger keeps both faces visible at a shared landing.
  let gap=(pb.x-pa.x)/depth,sep=overlaps&&!this.multi&&abs(gap)<1.06?.581*(1-ease(abs(gap),.012,1.149))*(1-ease(abs(pb.y-pa.y)/depth,.31,1.55)):0;
  if(abs(gap)>.627||!this.separate||opts.snap||!overlaps)this.seatSign=gap>=0?1:-1;
  this.separate=opts.snap?sep*this.seatSign:damp(this.separate,sep*this.seatSign,16,dt);
  if(this.mode==='play'&&!g.cutscene)for(let j=0;j<2;j++){
   let doll=this.dolls[j],dx=side(j)*this.separate;
   if(g.heroes[j].pose)continue;
   doll.root.position.x+=dx;doll.shadow.position.x+=dx
  }
  for(let f of this.actions)f(g,this.time,dt,this.camera);
  this.sparks.frame(g,this.time,dt);
  this.setScreen(g,cam);
  this.film.frame(this.scene,cam,{...fx,...opts.fx},this.multi?{cameras:this.second,before:j=>this.setScreen(g,this.second[j])}:null);
  this.hasDrawn=true
 }
}
