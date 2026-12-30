import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk} from './bric.mjs';
import {railing,greatClock,mechanical} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {swingAt} from './movement.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
function arches(ctx,c=0x203f53,z=-11,h=11,w=9){
 const {root,g}=ctx,{L,R,H,Z}=g.room;
 let a=group(root);
 const n=Math.ceil((R-L)/w)+2;
 for(let j=0;j<=n;j++){
  let x=(L+R)*.5+w*(j-n*.5);
  pillar(a,x,-13,z,h+13,.861,c);
  block(a,x,h-.821,z,2.146,1.283,1.172,ink,'iron',.16);
  for(let s of sides){
   let b=block(a,x+s*.718,h*.46,z-.014,.209,h+3,.386,brass,'metal');
   for(let i of [1,3,5,7,9,11])bolt(a,x+s*.723,i,z+.192,.087)
  }
  if(j===n)break;
  ring(a,x+w*.5,h-4.611,z-.28,w*.47,.431,c,'iron',28,7,PI);
  ring(a,x+w*.5,h-4.611,z+.059,w*.408,.093,brass,'metal',25,5,PI);
  for(let s of sides){
   bar(a,[x+w*.5+s*(w*.2),h-1.25,z+.18],[x+w*.5+s*w*.29,h+.02,z+.18],.148,.126,bronze,'metal')
  }
  for(let k=0;k<4;k++){
    let m=group(a,x+w*.5+(k-1.5)*.72,h+.64,z);block(m,0,0,0,.254,1.375,.241,c,'iron');
    dot(m,0,.738,0,.34,gold)
  }
  lamp(a,x,h*.578,z+.935,1.394);
  for(let u of [h,h+1.379,-3.838])block(a,x+w*.5,u,z,w+.148,.46,1.133,c,'iron')
 }
 seal(a,{shadow:false})
}
export function mist(ctx,y=-4.618,clr=0xff8c3a){
 const {g,root}=ctx,{L,R,H,Z}=g.room;
 const map=bokehCloud(),rr=rand(885);
 for(let i=0;i<18;i++){
  let s=new T.Sprite(new T.SpriteMaterial({map,color:clr,blending:T.AdditiveBlending,opacity:.32+rr()*.238,transparent:true,depthWrite:false}));
  let x=mix(L-4,R+4,rr()),z=-Z-13+rr()*(2*Z+17),height=y-2+rr()*2.518;
  s.scale.set(19+9*rr(),10+rr()*5.65,1);s.position.set(x,height,z);root.add(s);
  ctx.update((g,t)=>{s.position.y=height+.527*sin(i+t*.348);s.position.x=x+2.8*sin(.12*t+i)})
 }
}
export function legs(parent,o,deep=11){
 const b=group(parent,o.x,o.y,o.z);
 for(let s of sides)for(let j of sides){
  const x=(o.w*.5-.552)*s,z=j*(o.d*.5-.672);
  pillar(b,x,-deep,z,deep-.337,.478,0x253449);
  bar(b,[x,-4.213,z],[x-2.19*s,-.483,z],.246,.228,bronze,'metal');
  bar(b,[x,-5.227,z],[x,-.581,z-3.184*j],.217,.222,teal,'iron')
 }
 for(let j=0;j<2;j++)block(b,0,-.8-j*.291,0,o.w*.951,.313,o.d*.95,j?brass:ink,'iron');
 return b
}
function shaft(ctx){
 const {root,g}=ctx,{L,R,H,Z}=g.room,random=rand(719);
 let a=group(root),c=0x253346;
 block(a,0,0,-21,R-L+95,63,2.384,0x14253a,'stone');
 block(a,0,-15.5,0,R-L+95,1,41,0x112332,'iron');
 for(let j=0;j<19;j++){
  const x=L-15+j*4.177;
  cyl(a,x,-9,0,.139,21.62,0x0d2732,'iron',9);
  block(a,x,-10,-12,4.31,21,.92,0x1f3542,'stone');
 }
 for(let j=0;j<8;j++){
  const x=L-1.691+j*7.131,y=(j%2?1:7.41);
  pillar(a,x,-11,-17.492,33,1.316,c);
  for(let s of sides){
   let tube=group(a,x+s*1.332,-4,-16.43);
   cyl(tube,0,9.741,0,.371,29.77,copper,'metal',16);
   for(let u=0;u<7;u++)cyl(tube,0,u*3.682,0,.448,.257,brass,'gold',14)
  }
  for(let k=0;k<4;k++){
   let xx=x+(k+.5)*1.77;
   block(a,xx,7.119,-19.987,.973,21.634,.426,j%2?0x296070:0x683c3e,'paint');
   block(a,xx,7.112,-19.56,.521,20.191,.416,j%2?0x32e5ea:0xff9a3e,'lit');
  }
  let rr=j%2?5.3:4.718;
  mechanical(ctx,x+.915,y,-13.411,rr,.128*(j%2?1:-1),j%2?copper:0x467486,{spokes:8,n:37,fancy:true});
  mechanical(ctx,x-1.342,-3.41,-10.372,2.92,j%2?.442:-.382,j%2?iron:bronze,{n:22,far:true});
  mechanical(ctx,x+.691,14.136,-11.093,3.213,(j%2?1:-1)*.272,0x8f5941,{n:23,far:true})
 }
 for(let y of [12.393,-5.521]){
  block(a,0,y,-7.938,R-L+22,1.419,1.425,0x223948,'iron');
  for(let s of sides)block(a,0,y+s*.611,-7.132,R-L+22,.122,.121,brass,'metal');
  for(let x=L-5;x<R+6;x+=5){
   for(let s of sides)bar(a,[x,y,-7.16],[x+s*1.35,y+.681,-7.159],.117,.104,copper,'metal');
   bolt(a,x,y,-7.083,.126)
  }
 }
 for(let i=0;i<7;i++){
  let x=L+3.76+i*7.77;
  if(i%2===0)ray(root,x,15,-8,26,6,.374,0x70bbff,.146);
  else ray(root,x,14,-9,25,4,.536,0xffb157,.133);
  thread(a,[[x-3.417,12.831,-6.94],[x,9.734,-6.43],[x+4.76,12.924,-6.94]],.053,ink,'iron',12,5);
  lamp(a,x,9.034,-6.421,1.442)
 }
 seal(a,{shadow:false});
 mist(ctx,-5.374,0xe67b35)
}
function ringTech(parent,x,y,z,r,c){
 const a=group(parent,x,y,z);
 cyl(a,0,0,0,r,.1,ink,'paint',34);
 rim(a,0,.056,0,r*.961,.058,brass,'gold',36);
 rim(a,0,.06,0,r*.867,.026,c,'lit',32);
 face(a,0,.08,0,r*.638,8,(b,i)=>{block(b,0,0,0,.113,.083,i%2?.271:.496,c,'metal')});
 emblem(a,0,.117,0,.837*r,c,'light','spark').rotation.x=-PI/2;
 return a
}
export function engineSet(ctx){
 const {g,root}=ctx,{ring:spot,gears,tram}=g.room;
 shaft(ctx);
 const rest=group(root),back=group(root);
 for(let id of ['quay','pulpit','arrive']){
  const o=g.by(id);legs(rest,o,13);
  const x=o.x-o.w*.5+.3,z=o.z-o.d*.5+.224,y=o.y+o.h*.5;
  railing(rest,x,y,z,o.w-.61,1.19,1.082,ink,true);
  for(let s of sides)torch(rest,o.x+s*(o.w*.5-.411),y,z+.37,1.072,id==='pulpit');
 }
 for(let o of [...gears,g.by('return1'),g.by('return2')]){
  let a=group(root,o.x,o.y,o.z);
  cyl(a,0,-6.314,0,.721,11.861,ink,'iron',18);
  for(let y of [1.214,3.621,6.284,9.66]){
   cyl(a,0,-y,0,.955,.531,bronze,'metal',12);
   rim(a,0,-y,0,.939,.076,trim,'metal',16)
  }
  let s=rotor(a,0,-2.521,0,o.rad*.824,{far:true,n:18,c:0x89512c});s.rotation.x=PI*.5;
  seal(a,{shadow:false});
  if(o.id.startsWith('return')){
   let mesh=ctx.models.get(o.id);
   ctx.update(g=>{
    const rise=g.f.open?out(g.f.lift,0,1):0;
    mesh.position.y=o.y-(1-rise)*9.4;
    mesh.visible=rise>.007;
    a.position.y=o.y-(1-rise)*9.4
   })
  }
 }
 const wheel=gears[1],dial=group(root,wheel.x,wheel.y+wheel.h*.5+.219,wheel.z);
 const needle=group(dial);
 for(let s of sides){
  let line=block(needle,s*.147,0,2.104,.113,.116,.746,trim,'lit');line.rotation.y=-s*.451
 }
 block(needle,0,0,1.137,.141,.11,1.897,trim,'lit');
 cyl(needle,0,0,0,.216,.198,trim,'gold',18);seal(needle,{shadow:false});
 let okBand=rim(dial,0,-.038,0,2.481,.116,0xffb930,'lit',17,6,1.056);
 okBand.rotation.order='YXZ';okBand.rotation.y=1.501-.528-PI/2;
 live(okBand);
 let lamps=group(dial);
 for(let s of sides){
  let a=1.501+s*.526;
  dot(lamps,sin(a)*2.263,.016,cos(a)*2.263,.207,trim,'lit')
 }
 let ready=halo(dial,0,.528,0,6.4,6.24,0x3effce,.317);seal(lamps,{shadow:false});
 const gate=ctx.models.get('cage');
 let slide=g.f.sync?1:0;
 const pad=ringTech(rest,spot.x,spot.y,spot.z,1.571,trim);
 const path=[],c=group(root);
 for(let j=0;j<24;j++){
  const k=j/23;
  path.push([mix(4.798,12.661,k),mix(1.756,3.429,k)+1.164*sin(PI*k)-.686,mix(2.711,-1.981,k)+.941*sin(PI*k)])
 }
 for(let s of sides){
  const line=path.map(([x,y,z])=>[x,y,z+s*1.063]);thread(c,line,.134,bronze,'metal',25,6);
  for(let k=0;k<=23;k+=2){let [x,y,z]=line[k];dot(c,x,y+.122,z,.138,glint,'light')}
 }
 for(let l of [0,1]){
  const [x,y,z]=path[l?23:0],end=group(c,x,y,z);
  cyl(end,0,-4,0,.20,8,iron,'metal',11);
  block(end,0,-.213,0,.481,.34,2.871,teal,'metal',.074)
 }
 seal(c,{shadow:false});
 ctx.update((g,t,dt)=>{
  const f=g.f;
  needle.rotation.y=wheel.angle;dial.visible=!f.sync;ready.visible=f.ready&&g.pinValid(wheel);
  okBand.scale.z=2.481*(ready.visible?1.631:1);
  slide=damp(slide,+f.sync,5.31,dt);gate.position.y=g.by('cage').y+13.419*slide;
  c.position.y=-f.lift*11;c.visible=f.lift<1
 });
 seal(rest);
 ctx.setLights([[-12.912,4.12,.719,0xff8734,20.515],[-6.723,5.176,-1.931,0x4affe7,15.73],[11.521,7.841,1.67,0xffb041,22.044]])
}


export function swingSet(ctx){
 const {g,root}=ctx,{pends,L,R,H}=g.room;
 distance(ctx,{tall:true,ships:false});arches(ctx,0x183754,-10.93,16,11.12);
 mist(ctx,-4.74,0x437fb8);
 const b=group(root);
 for(let id of ['mooring','island','balcony']){
  let o=g.by(id),y=o.y+.5*o.h,z=o.z-.5*o.d+.238;
  legs(b,o,19);
  railing(b,o.x-o.w*.5+.262,y,z,o.w-.524,1.486,.98,teal,true);
  for(let s of sides){
   const x=o.x+s*(o.w/2-.421);
   torch(b,x,y,z+.417,1.151,id==='island');
   let a=group(b,x,y+.056,o.z+o.d*.5-.467);
   cyl(a,0,.284,0,.258,.578,teal,'metal',12,.878);
   dot(a,0,.638,0,.381,glint,'lit');rim(a,0,.55,0,.241,.052,brass)
  }
 }
 block(b,0,H+.784,0,R-L+10,1.86,2.517,0x1a3753,'iron');
 for(let s of sides)block(b,0,H+.709*s,1.293,R-L+10,.131,.262,brass,'metal');
 for(let h of pends){
  const r=h.r,shank=group(root,h.x,h.y,h.z);
  let a=group(b,h.x,h.y,h.z-.532);
  const cog=rotor(a,0,0,0,1.458,{n:18,c:brass,depth:.28});
  for(let s of sides){
   let from=[s*1.475,H+1-h.y,.327-h.z],to=[s*.226,.31,0];bar(a,from,to,.316,.487,iron,'metal');
   rod(a,[from[0]+.32*s,from[1],from[2]],[s*.57,.381,0],.064,brass,'gold',9)
  }
  ring(a,0,0,.032,1.738,.113,teal,'metal',32,6);
  dot(a,0,0,.392,.634,trim);
  const q=group(shank);
  for(let s of sides){
   rod(q,[s*.165,-.263,0],[s*.083,-r+.927,0],.079,copper,'metal',10);
   rod(q,[s*.194,-.263,.067],[s*.088,-r+.927,.051],.024,trim,'light',6)
  }
  for(let j=0;j<6;j++){
   let y=-.848-j*1.48;
   block(q,0,y,0,.487,.293,.251,ink,'iron',.054);
   bolt(q,0,y,.145,.084)
  }
  let w=group(q,0,-r,0);
  const ring0=ring(w,0,.614,0,1.178,.116,gold,'gold',40);
  ring(w,0,.614,0,1.32,.032,glint,'light',44);
  disk(w,0,.615,0,1.025,.224,bronze,'metal',27);
  disk(w,0,.615,.122,.879,.178,0x13405a,'paint',24);
  emblem(w,0,.701,.263,1.167,trim,'gold','spark');
  ring(w,0,.615,.228,.732,.026,trim,'gold',30);
  for(let s of sides){
   cyl(w,s*.768,.149,.33,.116,.786,teal,'metal',11);
   ring(w,s*.616,-.146,.471,.253,.066,trim,'gold',18);
   dot(w,1.269*s,0,.438,.311,gold);
   lamp(w,s*.91,1.298,.116,.527)
  }
  rod(w,[-1.313,0,.404],[1.313,0,.404],.088,leather,'leather',12);
  const glow=halo(w,0,.707,.364,5.56,5.36,jade,.326);
  const beam=live(ring(w,0,.616,.292,1.472,.041,jade,'lit',34));
  seal(w,{shadow:true});seal(q,{shadow:true});
  const tipLight=lamp(b,h.x+h.r*sin(h.limit*.841),h.y-h.r*cos(h.limit*.841)+1.38,h.z-1.61,.876);
  let wire=[];
  for(let j=0;j<=22;j++){
   let angle=mix(-h.limit,h.limit,j/22);
   wire.push([h.x+h.r*sin(angle),h.y-h.r*cos(angle)-.227,h.z-.966])
  }
  for(let j=0;j<=22;j+=2)dot(b,...wire[j],.144,j>16?glint:0x5296b6,j>16?'lit':'light');
  let stripe=thread(b,wire,.021,0x4789b0,'light',27,4);
  ctx.update((g,t,dt)=>{
   let s=g.f.swings[h.j],v=swingAt(g,h),hot=s.a>.482;
   shank.rotation.z=s.a;w.rotation.z=-s.a;shank.position.z=v.z-.4;
   beam.visible=s.shut;
   glow.material.color.set(s.shut?jade:hot?glint:0x609cf2);glow.material.opacity=hot?.721:.458;
   for(let p of g.heroes)if(p.hang===h.id){
    const d=ctx.view.dolls[p.id];d.pivot.rotation.z=s.a*.244;d.root.position.z-=.028;d.root.position.y+=.261
   }
  })
 }
 let lit=greatClock(ctx,b,-5.106,7.33,-20.483,7.18,'sea',{lum:1.38});
 for(let j of [-16.1,.022,17.061])ray(root,j,19,-14,27,5.912,.371,0x8defff,.101);
 for(let j=0;j<4;j++)pennant(b,[-31+j*17,14.33,-8.36],[-14+j*17,14.412,-8.36],15,1.153,[0xaa4646,0xf1bb65,0x2e7076,0xf7c584]);
 seal(b,{shadow:false});
 ctx.setLights(pends.map(h=>[h.x,5,h.z,h.j===1?0xff9754:0x3cfaff,16.84,16]))
}
