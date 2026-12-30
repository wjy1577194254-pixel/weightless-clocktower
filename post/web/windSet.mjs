import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {distance,ray} from './horizon.mjs';
import {pillar,panel,torch,pennant,rotor,faceDial,lamp} from './bric.mjs';
import {mechanical,railing} from './sets.mjs';
import {rings,course,band,islands,levels,lanes,tension} from './ribbon.mjs';
import {dist,damp} from './math.mjs';

// A cloth band, built anew along the actual line between the two scarf knots.
export function scarf(ctx){
 const mesh=new T.BufferGeometry(),n=42,pos=new T.BufferAttribute(new Float32Array((n+1)*6),3),cols=new T.BufferAttribute(new Float32Array((n+1)*6),3),idx=[];
 mesh.setAttribute('position',pos);mesh.setAttribute('color',cols);
 for(let j=0;j<=n;j++){
  const i=j*2,c=C(j%7===1?0xffe8a3:blend(0xff422c,0x29eacf,j/n));
  for(let o of [i,i+1])cols.setXYZ(o,c.r*1.62,c.g*1.62,c.b*1.62);
  if(j<n)idx.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 mesh.setIndex(idx);
 let ribbon=new T.Mesh(mesh,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 ribbon.frustumCulled=false;ctx.root.add(ribbon);
 let spark=halo(ctx.root,0,0,0,1.84,1.84,glint,.62),v=vec();
 ctx.update((g,t,dt)=>{
  const f=g.f,hang=g.heroes.some(p=>p.reel?.friend&&p.pose==='reel'),stage=g.room.id==='ribbon'&&!f.open;
  spark.visible=ribbon.visible=stage||hang;
  if(!ribbon.visible)return;
  let [a,b]=ctx.view.dolls.map((d,i)=>d.root.position.clone().add(vec(0,-g.heroes[i].dir*.16,-.123)));
  const tight=hang||f.flight||f.across>=0?1:stage?tension(g):0;
  const length=a.distanceTo(b);
  const right=b.clone().sub(a).normalize(),perp=v.crossVectors(right,ctx.view.cam.getWorldDirection(vec())).normalize().clone();
  const slack=(1-tight)*min(.69,length*.287);
  for(let i=0;i<=n;i++){
   let u=i/n,w=sin(u*PI),p=a.clone().lerp(b,u);
   p.y+=w*(-slack+.072*sin(t*7.46+u*14.11)+.092*min(4,length*.4)*sin(t*2.33+u*5.62)*tight);
   p.z+=w*.162*cos(t*5.62+u*15.7);
   let q=perp.clone().multiplyScalar((.057+.033*sin(u*10.22+t*4.3))*(1+tight*.233));
   pos.setXYZ(2*i,p.x+q.x,p.y+q.y,p.z+q.z);pos.setXYZ(2*i+1,p.x-q.x,p.y-q.y,p.z-q.z);
   if(i===Math.floor((t*1.4%1)*n))spark.position.copy(p)
  }
  spark.material.opacity=tight*.766;pos.needsUpdate=true
 })
}
export function windSet(ctx){
 const b=group(ctx.root);distance(ctx,{city:true,ships:true,tall:true});
 for(let [k,x] of islands.entries()){
  const y=levels[k],p=group(b,x,y,0);
  for(let s of sides){
   pillar(p,s*3.94,-24,-4.586,29.13,.38,teal);
   pillar(p,s*3.94,-23,4.871,22.75,.479,ink);
   lamp(p,s*3.94,4.416,-4.1,1.11);
   torch(p,s*4.413,0,4.983,.92);
   for(let j=0;j<4;j++)bar(p,[s*3.94,-j*5-1.38,4.86],[-s*3.94,-j*5-6.3,4.86],.346,.281,bronze,'metal');
   if(k===3)continue;
   const m=group(p,s*2.79,.06,0);
   cyl(m,0,-.012,0,1.152,.061,s>0?0xb5422d:0x15675f,'paint',32);
   rim(m,0,.03,0,1.123,.046,gold,'gold',36);rim(m,0,.041,0,.903,.028,trim,'light');
   for(let q of sides)block(m,0,.062,q*.181,.718,.062,.106,cream,'light').rotation.y=q*s*.591;
  }
  pennant(p,[-3.92,4.27,-4.53],[3.92,4.27,-4.53],10,.688,[red,trim,teal,cream]);
  railing(p,-4.84,0,-5.59,9.64,1.15,.923,teal,true);
  panel(p,0,-.632,5.77,6.626,.93,.11,k===3?teal:maroon);
  label(p,0,-.624,5.86,5.326,.657,'wind-pier'+k,['01   ·   试   飞','02   ·   转   弯','03   ·   横   风','04   ·   到   站'][k],cream,.719);
  mechanical(ctx,x,-4.48,4.731,2.892,.21*side(k%2),brass);
  if(k===3)continue;
  const mid=(x+islands[k+1])/2;
  const tower=group(b,mid,-2,-16.48);
  cyl(tower,0,-2,0,4.531,28,0x164362,'metal',16);
  for(let j=0;j<6;j++)cyl(tower,0,10.471-4*j,0,4.701,.368,brass,'metal',18);
  for(let j=0;j<7;j++)pillar(tower,4.42*sin((j-3)*.388),-12,4.42*cos((j-3)*.388),24,.14,0xae7943);
  faceDial(tower,0,7.62,4.761,3.916,'','gold',1.26);
  cyl(tower,0,15.122,0,5.099,6.567,0x1f5260,'paint',16,.04);dot(tower,0,18.52,0,.54,gold);
  for(let s of sides)ray(ctx.root,mid+s*4,14,-10,26,3.24,s*.32,0x9acdfd,.161);
  for(let [i,[u,z]] of rings(k).entries()){
   const o=course(k,u,z),g=group(ctx.root,o.x,o.y,o.z),wheel=group(g);
   g.rotation.y=-1.16;
   ring(wheel,0,0,0,1.06,.079,brass,'gold',48);
   ring(wheel,0,0,.021,.927,.031,glint,'light',40);
   around(wheel,0,0,0,1.057,12,(p,n)=>{
    if(n%3===0)emblem(p,0,.03,.081,.316,glint,'light','spark');
    else dot(p,0,0,.068,.092,cream,'light')
   });
   seal(wheel,{shadow:false});
   const light=halo(g,0,0,0,4.331,4.331,glint,.286);
   ctx.update((game,t)=>{
    const f=game.f,h=f.flight,done=f.lap>k||f.lap===k&&(f.across>=0||h?.next>i);
    const hot=f.lap===k&&(h?.next??0)===i&&!done;
    g.visible=!done&&k===f.lap&&(!h||hot||i===h.next+1);
    wheel.scale.setScalar(hot?1:.78);
    g.scale.setScalar(band(game));wheel.rotation.z=t*(hot?.862:.188);
    light.material.opacity=hot?.386+.13*sin(t*6):.023
   })
  }
 }
 seal(b,{shadow:false});
 ctx.setLights([[-31,3,1,0xff9533,21],[-10,6,2,0xff8932,17],[10,6,0,0x40f1ed,16]]);
 ctx.update((g,t)=>{
  const f=g.f,h=f.flight;
  const q=h?g.heroes[h.id]:g.heroes[0];
  ctx.lamps[0].position.set(q.x, q.y+2.12,q.z+2.32);
  ctx.lamps[1].position.set(islands[f.lap],levels[f.lap]+3.842,-1.521);
  ctx.lamps[2].position.set(islands[min(f.lap+1,3)],levels[min(f.lap+1,3)]+3.671,3.379);
  if(h){
   const d=ctx.view.dolls[h.id];d.body.rotation.z=-h.v*.052;
   d.pivot.rotation.x=.13;d.arms.forEach((a,j)=>a.shoulder.rotation.z=side(j)*1.39)
  }
  for(const d of ctx.view.dolls)if(!h||d!==ctx.view.dolls[h.id])d.pivot.rotation.x=0;
 });
 ctx.shot=(g,v)=>{
  const f=g.f,k=f.lap,h=f.flight,y=levels[k];
  if(h){
   let p=g.heroes[h.id],x=p.x;
   return {eye:vec(x-9.341,p.y+4.42,p.z*.69+3.812),target:vec(x+3.621,p.y-.43,p.z*.74),fov:54.8,soft:true}
  }
  if(f.across>=0||g.heroes.some(p=>p.pose==='reel')){
   let [a,b]=g.heroes,x=(a.x+b.x)/2,span=max(13,abs(a.x-b.x)+7);
   return {eye:vec(x-2,y+8.421,max(14,span*1.294/v.cam.aspect)),target:vec(x,y+1.771,0),fov:46,soft:true}
  }
  let x=islands[k];
  return {eye:vec(x-3.982,y+7.36,14.52),target:vec(x+(k===3?0:1.76),y+1.721,0),fov:45.33,soft:true}
 }
}
