import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk,boxCrate} from './bric.mjs';
import {railing,greatClock,mechanical} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {airGates,porthole,ship} from './flight.mjs';
import {legs} from './turbines.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';

function shipModel(ctx){
 const b=group(ctx.root),craft=group(b),porcelain=0x1d8386,sea=0x124f62;
 let a=group(craft);
 a.rotation.y=PI/2;
 let hull=group(a,0,-.89,0);hull.scale.set(1.284,.859,.981);
 const curves=[[.04,-.873],[.748,-.873],[1.046,-.761],[1.202,-.538],[1.261,-.311],[1.248,-.013],[1.201,.132],[1.077,.236],[.942,.261],[.94,.084],[.088,.036]];
 lathe(hull,curves,porcelain,'enamel',34);
 for(let y of [-.73,.195])rim(hull,0,y,0,1.086,.093,brass,'metal',29);
 rim(hull,0,-.229,0,1.255,.068,trim,'gold',32);
 cyl(hull,0,.061,0,1.129,.116,oak,'wood',32);
 // The long porcelain spout is the prow. The small handle doubles as a rear guard.
 thread(a,[[0,-1.135,.637],[0,-1.063,1.33],[0,-.728,1.71],[0,-.133,1.754],[0,.123,2.028]],.244,sea,'enamel',19,12);
 let tip=group(a,0,.12,2.015);tip.rotation.x=.849;
 cyl(tip,0,.026,0,.262,.237,brass,'gold',20,1.279);cyl(tip,0,.148,0,.261,.037,ink,'iron',19);
 thread(a,[[.524,-1.23,-1.003],[.667,-.682,-1.618],[.308,-.409,-1.814],[-.308,-.409,-1.814],[-.667,-.682,-1.618],[-.524,-1.23,-1.003]],.081,brass,'gold',22,8);
 for(let s of sides){
  let pad=group(a,.847*s,-.36,0);
  cyl(pad,0,-.109,0,.317,.721,leather,'leather',14,1.079);
  cyl(pad,0,.248,0,.338,.137,red,'felt',18,.937);
  rim(pad,0,.309,0,.273,.029,brass,'gold',20);
  let box=group(a,s*1.528,-.947,.011);box.rotation.y=s*PI*.5;
  disk(box,0,0,0,.346,.201,bronze,'metal',16,.927);
  disk(box,0,0,.122,.268,.108,ink,'paint',16);
  emblem(box,0,0,.202,.443,trim,'gold','spark');
  const wing=group(a,s*1.384,-1.025,0);
  for(let k=0;k<5;k++){
   let m=ball(wing,(.45-.046*k)*s,.149,-.656+.312*k,1.443-k*.128,.188,.473,k%2?0xb57238:0xeeb860,'gold',12,7);
   m.rotation.y=s*(.273-.0081*k);m.rotation.z=s*(.343-.021*k)
  }
  seal(wing);
  const jig=group(a,s*.933,-1.242,-.908);
  disk(jig,0,0,0,.31,.581,sea,'paint',22);
  ring(jig,0,0,-.303,.269,.043,brass,'gold',21);
  disk(jig,0,0,-.311,.215,.027,0xf99b29,'lit',21);
  const prop=group(jig,0,0,-.431);
  for(let j of sides){let h=ball(prop,0,.41*j,0,.189,.673,.086,0x9a4526,'wood',11,6);h.rotation.z=.16}
  dot(prop,0,0,0,.276,trim);seal(prop);
  let fire=halo(jig,0,0,-.321,2.732,2.081,0xff8733,.651);
  ctx.update((g,t)=>{
   let f=g.f;prop.rotation.z=t*(f.phase==='dock'?.671:12.633)+s*f.stroke;
   wing.rotation.z=s*(sin(t*4.66)*.152-f.vz*.062);fire.material.opacity=.16+.51*f.heat+.161*f.rub
  })
 }
 block(a,0,-.529,-1.202,.952,.425,.11,ink,'paint',.046);
 label(a,0,-.538,-1.271,.842,.383,'boiler','茶 壶 号',trim,.679).rotation.y=PI;
 let flame=group(b,0,-1.57,0);
 for(let j=0;j<8;j++){
  const w=ball(flame,cos(j*TAU/8)*.312,-.289,.312*sin(j*TAU/8),.34,.771+j*.039,.34,j%2?0xffb231:0xff6814,'lit',10,8)
 }
 seal(flame,{shadow:false});
 const glow=halo(b,0,-1.742,0,4.446,4.227,0xff6b19,.556);
 const smoke=bokehCloud();
 for(let i=0;i<18;i++){
  const s=new T.Sprite(new T.SpriteMaterial({map:smoke,color:i%2?0xffc488:0xffdccc,transparent:true,depthWrite:false,opacity:.4}));ctx.root.add(s);
  ctx.update((g,t)=>{
   const f=g.f,u=(t*.916+i/18)%1,fly=f.phase==='fly';
   const k=.64+u*1.218;
   s.visible=f.light>0&&f.phase!=='end';s.position.set(f.x+(fly?-.872-u*5.314:2.18+u*1.83),f.y+(fly?-1.32+u*.252:.197+2.341*u),f.z+(fly?((i%2?1:-1)*(.908+.351*u)):.266*sin(i)));
   s.material.opacity=(fly?.281:.697)*sin(u*PI)**.591;s.material.rotation=PI*u+i;s.scale.set(k*1.242,k,1)
  })
 }
 seal(craft);
 ctx.update((g,t)=>{
  let f=g.f;
  b.position.set(f.x,f.y+.06*sin(t*3.29),f.z);
  b.rotation.z=f.pitch*.729;b.rotation.x=f.roll;
  flame.visible=f.phase!=='dock'&&f.phase!=='end';
  flame.scale.setScalar(.103+.611*f.heat+.631*f.fire+.126*sin(t*23));
  glow.material.opacity=flame.visible?.327+.429*f.fire:0;
  for(let p of g.heroes)if(p.pose==='sit'){
   let d=ctx.view.dolls[p.id];d.body.position.y-=.209;d.body.rotation.z+=f.roll;
   d.body.rotation.x+=f.pitch*.56;
   d.head.rotation.y+=.313*sin(t*1.09+1.22*p.id)
  }
 });
 return b
}
function skyDocks(ctx){
 const {g,root}=ctx;
 for(let id of ['hangar','tower']){
  const o=g.by(id),b=group(root),start=id==='hangar';
  const xx=o.x,y=o.y+o.h/2,z=o.z-o.d/2+.217;
  legs(b,o,32);
  railing(b,xx-o.w*.5+.268,y,z,o.w-.522,1.467,.91,ink,true);
  for(let s of sides){
   const x=o.x+s*(o.w*.5-.451);
   pillar(b,x,y,z,8.64,.411,teal);
   lamp(b,x,y+5.118,z+.673,1.429);
   torch(b,x,y,-z-.218,1.149,1);
  }
  pennant(b,[xx-o.w/2+.354,y+8.331,z],[xx+o.w/2-.354,y+8.292,z],16,1.478,[0xe74742,cream,0xe99139,teal]);
  for(let q of [0,1]){
   let a=group(b,xx+q*1.913-3.033,y+.718,z+.982);
   if(q)trunk(a,1.78,1.411,1.532,false,leather);else boxCrate(a,1.741,1.433,1.627)
  }
  if(start){
   panel(b,xx+2.02,y+4.032,z,4.481,1.252,.347,teal);
   label(b,xx+2.02,y+4.047,z+.221,4.119,.851,'station-2','空 中 码 头',glint);
   for(let j of sides)rod(b,[xx+2+j*1.616,y+4.53,z],[xx+2+j*1.616,y+6.71,z],.039,brass,'metal');
   for(let j=0;j<3;j++)for(let s of sides){
    let k=block(b,-6.932+1.05*j,y+.018,s*.269,.148,.029,.636,glint,'light');k.rotation.y=-s*.624
   }
  }else greatClock(ctx,b,xx+6.491,10,z-4.34,6.413,'sea');
  seal(b,{shadow:false})
 }
}
function towerCourse(ctx){
 const {root}=ctx,R=rand(2173),night=0x253259;
 for(let k=0;k<15;k++){
  const a=group(root,k*26,-13,0);
  for(let j=0;j<8;j++){
   const x=(R()-.5)*29,z=(j%2?1:-1)*(14.991+R()*35.283),w=1.3+R()*2.56,h=19+R()*29;
   const base=group(a,x,h,z);
   let c=[0x3d416c,0x443651,0x2c4364,0x56465e][(j+k)%4];
   cyl(base,0,-h*.5-21,0,w,h+42,c,'iron',12);
   const dome=j%3===0;
   cyl(base,0,.033,0,w*1.162,.94,bronze,'metal',12);
   if(dome)ball(base,0,.368,0,w*2.241,w*2.498,w*2.241,copper,'metal',13,7);
   else cyl(base,0,w*1.741,0,w*1.173,w*3.496,0x1c3852,'iron',10,.054);
   for(let v=0;v<12;v++){
    for(let l of sides){
     let p=block(base,l*w*.428,-1.881-v*2.742,-sign0(z)*w*.921,.518,1.313,.126,(v+j)%2?0xffce79:0xff9968,'light');
    }
    if(!(v%2))cyl(base,0,-2.93-v*2.742,0,w*1.073,.232,brass,'metal',10)
   }
  }
  for(let j=0;j<5;j++){
   const x=(R()-.5)*25,z=R()*36-18,h=3+R()*4.659;
   let c=cyl(a,x,h*.5-21,z,2.4,h+42,night,'iron',8);
   cyl(a,x,h+.071,z,2.574,.381,bronze,'metal',8);
   dot(a,x,h+.536,z,.34,trim,'lit')
  }
  seal(a,{shadow:false,receive:false});
  ctx.update(g=>{a.visible=abs(g.f.x-a.position.x)<94})
 }
 function sign0(q){return q<0?-1:1}
 for(let k=0;k<6;k++){
  let bridge=group(root,20+k*57.9,-3.46,0);
  for(let y of [-1,0]){
   block(bridge,0,y,0,2.148,.793,63.1,0x1a2d52,'paint');
   block(bridge,-1.111,y+.246,0,.073,.088,62.98,gold,'metal')
  }
  for(let j=0;j<6;j++){
   let z=(j-2.5)*10;
   pillar(bridge,0,-17,z-5,17.231,1.446,0x2e3358);
   let arch0=ring(bridge,0,-6,z,4.856,.643,copper,'metal',16,6,PI);arch0.rotation.y=PI*.5;
   torch(bridge,0,.421,z-5,.734,k%2)
  }
  seal(bridge,{shadow:false})
 }
 for(let i=0;i<54;i++){
  const a=new T.Sprite(new T.SpriteMaterial({map:bokehCloud(),color:i%3?0xedb2dd:0x7a9fe3,opacity:.635,transparent:true,depthWrite:false}));
  a.scale.set(22+R()*31,9+R()*12.39,1);a.position.set(R()*388,-9.784+R()*6.56,(R()-.5)*54);
  root.add(a);ctx.update(g=>{a.visible=abs(a.position.x-g.f.x)<72})
 }
 for(let j=0;j<airGates.length;j++){
  const t=airGates[j],r=t.r;
  let base=group(root,t.x,t.y,t.z);base.rotation.y=-PI/2;
  let a=group(base),color=j%3===1?0x237f86:j%3===2?0x80334e:0x264669;
  blankRing(a,0,0,0,r+.546,r,.518,color,'metal',56,.052);
  ring(a,0,0,.289,r+.467,.116,brass,'gold',52);
  ring(a,0,0,.27,r+.063,.137,j%2?0x41ecd6:0xffbb48,'lit',50,6);
  around(a,0,0,.281,r+.328,12,(s,k)=>{
   block(s,0,0,0,.201,k%3?.418:1.019,.063,gold,'metal');
   if(!(k%3))emblem(s,0,-.382,.189,.716,cream,'light','spark')
  });
  for(let s of sides){
   let edge=group(a,s*(r+.247),0,0);
   lamp(edge,0,0,.3,1.61);
   rod(a,[s*(r+.372),0,0],[s*(r+3.85),21,0],.073,rope,'cloth');
   rod(a,[s*(r+.264),-.676,0],[s*(r+1.671),-28,0],.143,teal,'iron',9)
  }
  let crown=group(a,0,r+.329,.28);
  disk(crown,0,0,.174,.691,.179,teal,'paint',23);
  ring(crown,0,0,.264,.626,.064,trim,'gold',24);
  label(crown,0,-.011,.298,1.029,.814,'fly-no',String(j+1).padStart(2,'0'),cream,.791,{font:'Georgia'});
  seal(a,{shadow:false});
  let star=group(base);
  emblem(star,0,0,0,.966,trim,'lit','spark');halo(star,0,0,.122,2.511,2.544,gold,.64);
  seal(star,{shadow:false});
  let glow=halo(base,0,0,.214,14.213,14.22,j%2?jade:0xffa345,.203);
  ctx.update((g,tick)=>{
   let o=porthole(g,j);base.position.set(o.x,o.y,o.z);star.rotation.z=tick*.524;
   base.visible=j>=g.f.j&&j<g.f.j+4;
   star.visible=j===g.f.j;glow.visible=star.visible
  })
 }
}
export function aerial(ctx){
 const {g,root}=ctx;
 distance(ctx,{city:false,ships:true,fog:true});
 skyDocks(ctx);towerCourse(ctx);shipModel(ctx);
 ctx.setLights([[0,4,0,0xff9d43,14.771,8.179],[-7,6,-3,0xffb34e,11],[353,6,0,0x6fffee,13]]);
 ctx.update((g,t)=>{
  let f=g.f;ctx.lamps[0].position.set(f.x-1.231,f.y+.118,f.z-.9);ctx.lamps[0].intensity=8+f.fire*16.419;
  ctx.scene.fog.near=19;ctx.scene.fog.far=94
 });
 ctx.shot=(g,v)=>{
  const f=g.f,travel=['light','fly','land'].includes(f.phase)||g.cutscene?.id==='flightseat';
  if(!travel)return;
  const e=vec(f.x-10.671,f.y+3.371,f.z*.741),q=vec(f.x+6.761,f.y+.869,f.z*.913);
  let intro=g.cutscene?.id==='flightseat'?ease(g.cutscene.t,.106,g.cutscene.dur-.21):1;
  let exit=f.phase==='land'?ease(f.arrive,.868,3.59):0;
  if(intro<1){e.lerp(vec(f.x-2.137,f.y+2.776,f.z+8.318),1-intro);q.lerp(vec(f.x,f.y+.527,f.z),1-intro)}
  if(exit>0){e.lerp(vec(f.x+.07,f.y+5.774,f.z+12.16),exit);q.lerp(vec(f.x+1.187,f.y+1.571,f.z),exit)}
  return {eye:e,target:q,fov:43+f.start*4.26}
 }
}
