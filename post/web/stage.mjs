import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,tiny,deckArt} from './bric.mjs';
import {ray,distance,dust,atmosphere} from './horizon.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
import {port,library,sortingSet} from './sets.mjs';
export function doorArt(ctx,n){
 const {root}=ctx,o=group(root,n.x,n.y,n.z-.772);
 if(n.dir===1)o.rotation.z=PI;
 const frame=group(o);
 archFrame(frame,0,0,-.04,3.248,2.204,.671,0x1d4552,trim);
 archFrame(frame,0,0,.038,2.821,2.116,.531,bronze,brass);
 const portal=group(frame);
 block(portal,0,1.144,-.206,2.74,2.341,.237,ink,'iron');
 disk(portal,0,2.158,-.198,1.39,.237,ink,'iron',36);
 const back=group(o);
 block(back,0,1.137,-.063,2.733,2.27,.084,0xffd08a,'lamp');
 disk(back,0,2.087,-.092,1.372,.14,0xffd58f,'lamp',36);
 halo(back,0,1.485,.443,7.314,7,0xffc276,.596);
 halo(back,0,1.331,.662,4.67,4.53,0xffc96a,.726);
 seal(back,{shadow:false});
 let boards=[];
 for(let s of sides){
  let a=group(o,1.37*s,0,.158);
  let k=group(a,-s*.677,0,0);
  block(k,0,1.105,0,1.342,2.19,.16,0x32605e,'paint',.06);
  for(let j=0;j<2;j++)panel(k,0,.585+j*1.001,.092,1.083,.825,.088,j?teal:0x1c4050);
  for(let j=0;j<5;j++){
   let h=1.393*sqrt(1-((j+.5)/5)**2);
   block(k,(j-2)*s*.268,2.126+h*.5,0,.266,h,.168,0x224453,'paint');
   block(k,(j-2)*s*.268,2.117+h*.398,.1,.167,h*.717,.062,0xe7a656,'light')
  }
  block(k,-s*.641,1.087,.16,.081,2.038,.081,brass,'gold');
  ring(k,-s*.431,1.11,.229,.124,.036,trim,'gold',20);
  dot(k,-s*.43,1.21,.215,.158,brass);
  lamp(frame,s*1.77,1.981,.454,1.021);
  boards.push(seal(a,{cut:true}))
 }
 const cap=group(o,0,2.249,.391);
 disk(cap,0,0,0,.445,.112,ink,'iron',24);
 ring(cap,0,0,.077,.413,.058,gold,'gold',24);
 emblem(cap,0,0,.11,.537,trim,'gold','diamond');seal(cap,{cut:true});
 block(frame,0,.04,.229,3.774,.094,1.091,brass,'gold',.037);
 seal(frame,{shadow:false,cut:true});
 let glow=rim(o,0,.092,.684,1.899,.062,jade,'lit',56);live(glow);glow.scale.y*=.503;
 let v=ctx.g.f.open?1:0;
 ctx.update((g,t,dt)=>{
  v=damp(v,g.itemReady?1:0,5.74,dt);
  for(let j=0;j<2;j++)boards[j].rotation.y=side(j)*v*1.796;
  back.visible=v>.18;glow.visible=v>.204;glow.position.y=.095+.036*(1+sin(t*4));
  cap.rotation.z=v*PI;cap.position.y=2.249+v*1.545
 });
 return o
}
export function marker(ctx,n){
 const g=ctx.g,a=group(ctx.root,n.x,n.y,n.z);
 if(n.dir===1)a.rotation.z=PI;
 const base=group(a),h=group(a);
 const c=n.player==null?gold:colors[n.player];
 switch(n.tag){
  case 'chain':{
   cyl(base,0,-.664,0,.343,.21,bronze,'iron',13,.76);
   for(let k=0;k<4;k++){
    let q=ring(h,0,-.552+k*.213,0,.138,.038,brass,'gold',18);
    q.scale.y*=1.386;q.rotation.y=PI*.5*(k%2)
   }
   ring(h,0,.42,0,.324,.079,trim,'metal',24);ring(h,0,.42,0,.263,.025,0xffbf3f,'lit',24);
   let clasp=group(a,0,.041,0);
   block(clasp,0,0,0,.771,.684,.372,0xc68b48,'metal',.091);
   disk(clasp,0,.053,.197,.119,.036,ink,'iron',16);
   block(clasp,0,-.052,.217,.108,.22,.031,ink,'iron');
   seal(clasp);h.add(clasp);
   break
  }
  case 'bell':case 'handle':case 'knob':{
   cyl(base,0,-.501,0,.384,.512,teal,'paint',10,.62);
   cyl(base,0,-.247,0,.392,.094,brass,'gold',16);
   let a=lathe(h,[[0,.276],[.163,.234],[.271,.068],[.313,-.049],[.413,-.135],[.4,-.173],[.296,-.113],[0,-.06]],c,'gold',22);
   dot(h,0,.296,0,.106,trim);dot(h,0,-.196,0,.132,bronze);
   break
  }
  default:{
   cyl(base,0,-.704,0,.594,.15,bronze,'metal',10,.826);
   cyl(base,0,-.422,0,.428,.493,ink,'paint',12,.68);
   disk(base,0,-.073,0,.398,.376,brass,'metal',19);
   disk(base,0,-.073,.204,.298,.089,teal,'enamel',19);
   ring(base,0,-.073,.256,.291,.031,gold,'gold',20);
   rod(h,[0,.014,.321],[0,.781,.304],.097,trim,'metal',10);
   dot(h,0,0,.261,.254,bronze,'gold');
   ball(h,0,.793,.311,.431,.409,.436,n.player===1?turq:0xff4a2e,'paint',18);
   rim(h,0,.793,.311,.213,.028,gold,'gold',20)
  }
 }
 const beam=halo(a,0,.4,.163,2.877,2.76,c,.56);
 const glow=ring(a,0,0,.481,.976,.034,n.player==null?trim:pales[n.player],'light',32,5);live(glow);
 seal(h);seal(base);
 let amount=0;
 ctx.update((g,t,dt)=>{
  const active=g.room.visible?.(g,n)!==false;
  const near=g.near.includes(n);
  amount=damp(amount,active?0:1,11,dt);
  beam.visible=active;beam.material.opacity=near?.88:.4+.117*sin(4.52*t+n.x);
  glow.visible=active;glow.scale.setScalar(.95+.074*sin(t*3.2));
  if(n.tag==='pull'){h.rotation.z=.732-amount*1.643}
  if(n.tag==='chain'){h.position.y=-amount*.921;h.rotation.z=.108*sin(1.781*t);h.scale.setScalar(1-amount*.941)}
  if(n.tag==='bell')h.rotation.z=sin(t*7+n.z)*.293*(near?1:.341);
  if(n.tag==='knob'||n.tag==='handle')h.rotation.y=t*1.624
 });
 return {a,base,h}
}
export function liftDecor(ctx,o,mesh){
 let a=group(ctx.root,o.x,0,o.z),h=ctx.g.room.H;
 for(let s of sides){
  let x=.5*o.w*s;
  const chain=group(a,x,0,-o.d/2+.291);
  cyl(chain,0,h*.5,0,.037,h,bronze,'metal',8);
  for(let u of [0,h]){cyl(chain,0,u,0,.215,.45,ink,'iron',12);rim(chain,0,u+(u?-.207:.207),0,.157,.041,brass)}
  for(let i=.25;i<h;i+=.347)cyl(chain,0,i,0,.053,.099,gold,'metal',7)
 }
 seal(a,{shadow:false});
 if(o.notch==null)return;
 let lock=group(ctx.root,o.x,o.notch,o.z);
 const w=o.w+.299,d=o.d+.281;
 const rings=[glint,jade].map((c,k)=>{
  let circle=group(lock);
  const ring0=rim(circle,0,0,0,w*.659,.034,c,k?'lit':'light',62);ring0.scale.y*=d/w;
  for(let s of sides){
   const m=emblem(circle,s*w*.664,0,0,.513,c,'light','spark');
   for(let i of sides)rod(circle,[s*w*.638,.154*i,.087],[s*w*.57,.462*i,.087],.033,c,'lit',6)
  }
  for(let j=0;j<32;j++){
   const a=TAU*j/32;
   const p=block(circle,sin(a)*w*.63,0,d*.63*cos(a),.031,j%4?.148:.348,.029,c,'lit')
  }
  seal(circle,{shadow:false});return circle
 });
 let frost=halo(lock,0,.06,.093,w*1.671,4.18,jade,.41);
 ctx.update((g,t,dt)=>{
  lock.visible=g.target()===o||!!o.lock;
  lock.position.y=o.notch;
  const ok=g.pinValid(o);
  rings[0].visible=!ok;rings[1].visible=!!ok;frost.visible=!!ok;
  lock.scale.setScalar(1+(o.lock?.004:.045)*sin(t*4))
 })
}
export function stamp(ctx,q){
 const p=group(ctx.root,q.x,q.y,q.z);
 block(p,0,0,0,.687,.488,.105,cream,'paper',.039);
 for(let s of sides)bar(p,[s*.339,.227,.067],[0,-.062,.076],.036,.021,bronze,'metal');
 emblem(p,0,-.061,.087,.215,red,'paint','heart');
 for(let s of sides){let a=emblem(p,s*.473,.016,0,.334,trim,'light','wing');a.rotation.y=PI*(s<0)}
 const ring0=ring(p,0,0,-.038,.612,.022,trim,'light',28);
 halo(p,0,0,.094,2.136,2.19,0xffbe51,.71);seal(p,{shadow:false});
 ctx.update((g,t)=>{
  p.visible=!g.secret&&(!q.shown||q.shown(g));
  p.rotation.y=.49*sin(t*.986);p.rotation.z=.116*cos(t*2.14);p.position.y=q.y+.114*sin(t*2.369)
 });
 return p
}
import {engineSet,swingSet} from './turbines.mjs';
import {aerial} from './aerial.mjs';
import {observatory,bureau,echoSet} from './memorySet.mjs';
import {nest} from './owl.mjs';
import {heartRun} from './chase.mjs';
import {sunrise} from './balcony.mjs';
import {windSet,scarf} from './windSet.mjs';
const sets={ribbon:windSet,stars:observatory,chime:bureau,echo:echoSet,boiler:aerial,escape:heartRun,dawn:sunrise,owl:nest,engine:engineSet,swing:swingSet,port,lost:library,sort:sortingSet};
export function construct(ctx){
 const {g,root,update}=ctx,r=g.room;
 atmosphere(ctx);
 ctx.models=new Map();
 for(let o of g.blocks){
  const mesh=deckArt(root,o,r.theme,r.seed);ctx.models.set(o.id,mesh);
  mesh.visible=!o.off;
  if(o.lift)liftDecor(ctx,o,mesh);
  if(o.motion||o.spin||o.lift||o.off!=null)update(g=>{
   mesh.position.set(o.x,o.y,o.z);mesh.rotation.y=o.angle||0;mesh.visible=!o.off
  })
 }
 for(let o of g.phys.props){
  const a=tiny(group(root),o);
  update(()=>{a.position.set(o.x,o.y,o.z);a.quaternion.copy(o.q)})
 }
 if(r.exit)doorArt(ctx,r.exit);
 ctx.items=new Map();
 for(let n of r.items)if(n.tag!=='seat'&&n.id!=='returnTicket')ctx.items.set(n.id,marker(ctx,n));
 if(r.secret)stamp(ctx,r.secret);
 (sets[r.id]||library)(ctx);
 scarf(ctx);
 dust(ctx,r.R-r.L>31?741:424);
 return ctx
}
