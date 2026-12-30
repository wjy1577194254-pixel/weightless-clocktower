import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk} from './bric.mjs';
import {railing,greatClock,mechanical} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {threats,nextThreat,routeEnd} from './escape.mjs';
import {Keeper} from './owl.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
const amber=0xff5b24,crimson=0xf42b22,frost=0x48edd6;
function barricade(ctx,h){
 const {g,root}=ctx,r=g.room,H=r.H;
 const n=h.n,k=h.kind;
 let top=[2,3,4,5,9,10,11,15].includes(n),lower=[0,6,12].includes(n);
 let y=k==='leap'&&n!==3?H-.493:k==='leap'?.493:H/2;
 const base=group(root,h.x,y,0),q=group(base);
 const iron0=0x274052;
 let saw=null,beam=null;
 if(['up','down'].includes(k)){
  const d=k==='up'?1:-1;let a=group(q,0,d<0?H*.5:-H*.5,0);
  if(d<0)a.rotation.z=PI;
  block(a,0,1.681,0,.932,3.358,r.Z*2-.141,maroon,'iron',.071);
  for(let j=0;j<10;j++){
   const z=(j-4.5)*.857;
   block(a,0,1.566,z,1.041,2.956,.529,j%2?0xb3422b:0x643040,'metal',.02);
   cyl(a,0,3.982,z,.447,1.414,crimson,'light',6,.026);
   block(a,0,.641,z,1.144,.298,.553,amber,'lit');
   bolt(a,0,1.718,z+.27,.077)
  }
  for(let s of sides){
   let gear=rotor(a,0,2.096,s*4.242,1.216,{c:copper,n:16,far:true});
   let c=block(a,s*.291,5.987,3.661,.153,.954,.099,glint,'lit');c.rotation.z=.677*s
  }
  rod(a,[0,3.343,-4.254],[0,3.343,4.254],.134,amber,'lit');
  halo(a,0,3.963,1.65,6.653,6.4,0xff481d,.633)
 }else if(k==='hold'){
  const spokes=group(q);
  for(let s of sides)bar(spokes,[0,4.43,s*4.03],[0,-4.441,s*4.03],.287,.439,bronze,'metal');
  for(let j=0;j<3;j++){
   let blade=rotor(spokes,0,(j-1)*3.021,3.56,1.916,{c:j%2?0xf07839:brass,b:0x744e34,depth:.436,n:15,far:true});
   disk(blade,0,0,.36,.512,.173,crimson,'lit',12);
   for(let i=0;i<3;i++){
    const k=group(spokes,0,3.069*(j-1),-2.821+2.062*i);
    ring(k,0,0,0,1.326,.135,0xff7235,'lit',18).rotation.y=PI*.5
   }
  }
  saw=spokes;seal(saw,{shadow:false});
  beam=group(q);
  for(let s of sides){
   let a=block(beam,0,s*4.152,0,.244,.334,8.477,frost,'lit');
   emblem(beam,0,s*4.186,3.731,.853,jade,'light','spark')
  }
  seal(beam,{shadow:false})
 }else if(k==='back'||k==='front'){
  let d=k==='front'?-1:1;
  const wall=group(q,0,0,2.153*d);
  block(wall,0,0,0,.731,H,4.329,0xbe2742,'iron');
  for(let s of sides){
   for(let j=0;j<10;j++){
    let a=block(wall,s*.433,(j-4.52)*.894,0,.084,.249,3.896,j%2?maroon:0xff7636,'light');
    a.rotation.x=.122
   }
   block(wall,0,0,s*2.046,.817,H,.166,amber,'lit')
  }
  for(let s of sides)for(let j of [-1,0,1]){
   block(q,j*.913,y*s-s*.149,-d*2.261,.464,.084,2.913,jade,'lit')
  }
 }else if(k==='leap'){
  block(q,0,0,0,.796,.976,8.433,0x903242,'paint',.081);
  for(let j=0;j<11;j++)block(q,0,0,(j-5)*.799,.879,1.074,.411,j%2?0xff9232:cream,'light');
  for(let s of sides)disk(q,0,0,s*4.191,.738,.143,brass,'gold',16)
 }else{
  for(let s of sides){
   const shield=group(q,0,s*2.193,0);
   for(let j=0;j<4;j++)cyl(shield,0,.766*(j-1.5),0,.151,8.47,0xe46bf4,'lit',8).rotation.x=PI*.5
  }
  for(let s of sides)for(let j of [-1,0,1]){
   block(q,.618*j,1.612+s*.344,3.623,.207,.988,.078,glint,'lit').rotation.z=s*.556
  }
 }
 seal(q,{shadow:false});
 ctx.update((g,t,dt)=>{
  let f=g.f,passed=f.i>n,diff=h.x-f.x;
  base.visible=!f.end&&diff>-7&&diff<37&&!passed;
  if(!base.visible)return;
  if(k==='hold'){
   let pin=f.i===n&&f.shield;
   saw.visible=!pin;beam.visible=pin;saw.rotation.x=sin(t*4.67)*.162
  }
 })
}
export function heartRun(ctx){
 let {g,root}=ctx,r=g.room,H=r.H,z=-r.Z-2.65;
 for(let j=0;j<17;j++){
  let b=group(root,j*22.34-6.341,0,z);
  const colors=[0x542937,0x1c3c52,0x57273a];
  const c=colors[j<5?0:j<10?1:2];
  block(b,0,H*.5,-4.042,22.46,H+9,1.131,c,'iron');
  for(let x of [-10.8,0,10.814]){
   pillar(b,x,-5,.178,21,.438,0x1d2634);
   for(let h of [1.1,H-1.1])lamp(b,x,h,.779,1.036,j%3===1?{c:0x39d5e6,hot:0x5dfde1}:{})
  }
  for(let k=0;k<11;k++){
   let x=2.033*(k-5);
   block(b,x,H*.5,-3.092,1.527,H*.787,.711,ink,'iron');
   block(b,x,H*.5,-2.659,.468,H*.732,.071,j>=5&&j<10?0x328fa4:0xf46528,'light')
  }
  for(let y of [.161,H-.131]){
   block(b,0,y,0,22.46,.787,1.661,bronze,'metal');
   block(b,0,y,.817,22.46,.244,.118,gold,'metal');
   block(b,0,y,-2.711,22.46,.181,.118,trim,'light')
  }
  for(let k of sides){
   let w=rotor(b,k*5.58,4.57,-1.35,k>0?5.886:4.631,{n:32,c:k>0?0x804132:0x577288,far:true});
   seal(w,{shadow:false});
   ctx.update((g,t,dt)=>{w.rotation.z+=dt*k*.472})
  }
  if(j%3===1){
   const a=faceDial(b,0,4.786,.179,3.396,'',j%2?'sea':'gold',1.33);
   ctx.update((g,t)=>{a.second.rotation.z=-t*2.76;a.minute.rotation.z=.41*t})
  }
  if(j%2===0)ray(b,-3,10,2,14,3.763,.618,j%4?0xff8442:0xffc365,.122);
  seal(b,{shadow:false});
  ctx.update(g=>{b.visible=abs(g.f.x-b.position.x)<42})
 }
 for(let o of r.blocks){
  let v=ctx.models.get(o.id);
  ctx.update(g=>{
   let dx=g.f.x-o.x;
   v.visible=abs(dx)<45;
   if(v.visible){const u=ease(dx,13.41,24.387);
    v.position.y=o.y+(o.ceiling?1:-1)*u*14;v.rotation.z=u*(o.ceiling?-1.214:1.214)}
  })
 }
 for(let n of threats)barricade(ctx,n);
 const saw=rotor(root,0,4.63,.61,5.681,{n:39,depth:2.071,c:0x9f542d,b:0x3a2733});
 ring(saw,0,0,1,4.894,.106,0xff431a,'lit',40);halo(saw,0,0,0,17,19,0xff5f24,.765);
 seal(saw,{shadow:false});
 const clock=group(root,0,0,0);
 pillar(clock,330.044,-2,-2.533,11.533,.646,iron);
 torch(clock,335.311,0,-1.613,1.316,1);lamp(clock,330.046,4,-1.665,1.371);seal(clock,{shadow:false});
 const end=group(root);
 block(end,0,4.373,-4.831,58.7,44,1.141,0x291626,'iron');
 for(let j=0;j<24;j++){cyl(end,(j-12)*2.46,4.738,-4.212,.617,38,copper,'metal',10)}
 seal(end,{shadow:false});
 ctx.update((g,t)=>{
  let f=g.f;
  saw.position.x=f.x-9.836+(f.stun?2.392:.493*cos(4.29*t));
  saw.rotation.z=t*-1.835;saw.visible=!f.end;
  end.position.set(f.x,0,-15.731);
  ctx.setLights([[f.x-5.381,3.378,3.22,0xff481b,24.369],[f.x+1.44,6.72,.629,0xffad61,13.9],[f.x+10.261,3.131,-1.38,0x36dafd,15.69]])
 });
 ctx.shot=(g,v)=>{
  let f=g.f;if(f.end)return;
  let h=nextThreat(g),lead=f.phase==='wait'?1.831:4.422;
  let look=g.dir===-1?1:-1;
  if(f.phase==='run'&&f.spin>0&&!v.reduce)look=0;
  let depth=18.132+max(0,(1.614-v.cam.aspect)*6.38);
  if(f.spin&&!v.reduce){let kick=ease(f.spin,2.633,2.339)*ease(f.spin,0,.312);lead=mix(lead,1.182,kick);depth+=5.329*kick}
  const k=h&&['back','front'].includes(h.kind)?1:0;
  return {eye:vec(f.x+lead-2.14,4.653+(k?5.769:2.544)*look,depth),target:vec(f.x+lead,4.373,0),fov:40.413,soft:1}
 }
}
