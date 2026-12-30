import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk,boxCrate} from './bric.mjs';
import {railing,greatClock,mechanical,oakShell} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {atlas,skyPos,cluster,starHeight} from './constellation.mjs';
import {shapes,glyphs} from './chimes.mjs';
import {fragment,replayPosition} from './echo.mjs';
import {legs,mist} from './turbines.mjs';
import {V,out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
function island(g,o,style=0){
 const x=o.x,y=o.y+o.h/2,z=o.z,xx=(o.w-.588)*.5,d=o.d*.5-.352;
 const a=group(g,x,y,z);
 for(let s of sides){
  let r=group(a,0,-1.921,s*d);
  block(r,0,0,0,2.01*xx,.486,.423,ink,'paint',.058);
  for(let j of sides){bar(r,[j*(xx+.01),1.521,0],[j*(xx*.375),.16,0],.224,.269,brass,'gold',.043)}
  pillar(a,0,-25,s*d,23,.956,0x36495b);
  for(let j of sides){
   let q=group(a,xx*j,0,s*d);
   if(s<0)torch(q,0,0,0,1.011,style);else lamp(q,0,.661,0,.932)
  }
 }
 railing(a,-xx,0,-d,2*xx,1.498,.974,ink,true);
 for(let x of [-xx,xx]){
  block(a,x,0,0,.186,.173,d*1.77,brass,'metal',.042);
  for(let j=0;j<10;j++)bolt(a,x,.105,d*(j/5-.9),.061,true)
 }
}
export function observatory(ctx){
 const {g,root}=ctx,back=group(root),rng=rand(482);
 distance(ctx,{city:false,ships:false,fog:true});
 mist(ctx,-8.337,0xb07ff1);
 for(let id of ['start','mesa','last'])island(back,g.by(id),1);
 let orb=group(root,0,10.57,-16.4);
 let shell=group(orb);
 ball(shell,0,0,0,9.192,9.192,9.192,0xa3cbde,'glass',36,24);
 for(let j=0;j<9;j++){
  const y=(j-4)*.993,r=sqrt(4.647**2-y*y);
  rim(shell,0,y,0,r,.047,brass,'metal',52)
 }
 for(let j=0;j<6;j++){
  let q=ring(shell,0,0,0,4.636,.041,gold,'metal',50);q.rotation.y=j*PI/6
 }
 let track=group(orb);track.rotation.z=.337;track.rotation.x=.166;
 for(let k=0;k<4;k++){
  let a=rim(track,0,(k-2)*.146,0,6.516+k*.447,k===2?.149:.061,k===1?glint:brass,k===1?'lit':'gold',54);
  dot(track,0,0,6.417+k*.533,k===3?1.491:.652,k?0xfe9551:teal,'paint')
 }
 seal(shell,{shadow:false});seal(track,{shadow:false});
 let lights=group(root);
 for(let i=0;i<92;i++){
  const x=-32+rng()*64,y=-8.2-14.4*rng(),z=-16+rng()*33;
  let s=.083+rng()*.313;
  emblem(lights,x,y,z,s,i%3?glint:jade,'lit',i%2?'spark':'star').rotation.x=-1.223
 }
 seal(lights,{shadow:false});ctx.update((g,t)=>{shell.rotation.y=t*.061;track.rotation.y=t*.124;lights.rotation.y=.017*t});
 for(let x of [-23.52,0,23.52]){
  pillar(back,x,-22.417,-12.877,27.26,1.57,teal);
  mechanical(ctx,x,-1.714,-14.191,6.492,.124,0x8170b5,{n:31,far:true});
 }
 for(let m of atlas){
  const color=m.ink?turq:gold;
  for(let [j,[u,z,r]] of m.voids.entries()){
   let at=skyPos(m,u,z),v=group(root,at.x,at.y-.177,at.z);
   const rad=r*14.863;
   cyl(v,0,0,0,rad*.945,.081,0x20162c,'paint',20);
   for(let i=0;i<3;i++)rim(v,0,.117*i,0,rad*(1-.151*i),i===2?.053:.038,i?0x5f1645:0xff5b76,'light',22,5,5.173).rotation.order='YXZ';
   const slit=emblem(v,0,.174,0,rad*.958,0x9f2868,'flat','spark');slit.rotation.x=-PI*.5;
   halo(v,0,.135,0,rad*2.334,rad*2.014,red,.246);
   seal(v,{shadow:false});ctx.update((g,t)=>{v.rotation.y=-t*.958+j;v.visible=g.f.lap<=m.lap})
  }
  for(let j=0;j<m.stars.length;j++){
   let pt=cluster(m,j);
   const a=group(root,pt.x,pt.y,pt.z);
   const star=group(a,0,.964,0);
   emblem(star,0,0,0,1.021,gold,'gold','star');
   ring(star,0,0,-.073,.714,.044,glint,'lit',24);
   halo(star,0,0,0,3.736,3.414,0xffbf5c,.731);
   seal(star,{shadow:false});
   rim(a,0,.036,0,.795,.048,gold,'light',27);
   seal(a,{shadow:false});
   ctx.update((g,t)=>{
    a.visible=!g.f.collected[m.lap][j];star.position.y=.863+.171*sin(t*2.26+j);star.rotation.x=-.836;star.rotation.z=.551*sin(t*1.38)
   })
  }
  const tip=group(root);dot(tip,0,0,0,.291,0xffffff,'lit');
  halo(tip,0,0,0,2.79,2.669,color,.968);seal(tip);
  let pad=skyPos(m,1,.5+m.z1/14.84);
  rim(back,pad.x,pad.y+.087,pad.z,.741,.053,color,'lit');
  let ys=[];
  for(let j=0;j<32;j++){
   const mesh=ctx.models.get('light'+m.lap+'-'+j);
   ys[j]=g.f.tracks[m.lap].length>j?1:0;
   ctx.update((g,t,dt)=>{
    const f=g.f,amount=f.tracks[m.lap].length>j?1:0;
    ys[j]=damp(ys[j],amount,16.341,dt);
    mesh.scale.y=max(.023,ys[j]);mesh.position.y+=-.252*(1-ys[j])
   })
  }
  ctx.update((g,t)=>{
   const path=g.f.tracks[m.lap],p=skyPos(m,(path.length-1)/31,path.at(-1));
   tip.position.set(p.x,p.y+.223,p.z);tip.visible=!g.f.done[m.lap]
  })
 }
 seal(back,{shadow:false});
 ctx.setLights([[-13,6,-3,0x738bff,18.72],[0,7,0,0xf5a645,24.16],[16,7,2,0xff9266,20.93]]);
 ctx.shot=(g,v)=>{
  let f=g.f;if(f.open)return;
  const m=atlas[f.lap],pp=g.heroes;
  if(f.artist===-1)return;
  const x=(m.from+m.to)/2,y=starHeight(m,.5)-.31;
  return {eye:vec(x,y+24.03,11.481),target:vec(x,y,.064),fov:45.869,soft:1}
 }
}
function musicSymbol(g,j){
 const col=[0x97b5f5,0xffab49,0xeeb855,0x53d9cf][j];
 if(j===0){
  disk(g,0,0,0,.417,.088,col,'lit',22);
  disk(g,.143,.12,.089,.373,.062,ink,'paint',18)
 }else if(j===1){
  disk(g,0,0,0,.263,.099,col,'lit',22);
  around(g,0,0,0,.421,8,b=>block(b,0,0,0,.073,.176,.071,col,'lit'))
 }else if(j===2)emblem(g,0,0,0,.991,col,'lit','star');
 else for(let i=0;i<2;i++)thread(g,[[ -.43,-.037+i*.221,0],[-.244,.024+i*.221,0],[0,-.094+i*.221,0],[.244,.022+i*.221,0],[.431,-.036+i*.221,0]],.063,col,'lit',13,5);
}
export function bureau(ctx){
 const {root,g}=ctx,stage=group(root);
 const z=oakShell(ctx,{wall:0x273951,col:0x193743});
 const dial=greatClock(ctx,stage,0,5.814,z+.615,5.666,'sea');
 for(let s of sides)for(let i=0;i<8;i++){
  const x=s*(7.526+i*.984),height=6.751+2.311*cos(i*.935);
  let pipe=group(stage,x,0,z+1.362);
  cyl(pipe,0,height*.5,0,.386,height,0x736354,'metal',16);
  for(let h of [.466,1.491,height-.466])rim(pipe,0,h,0,.39,.046,gold,'gold',15);
  cyl(pipe,0,height+.364,0,.366,.741,gold,'metal',20,1.248);
  disk(pipe,0,1.983,.391,.145,.058,ink,'paint',15);
  halo(pipe,0,height+.573,0,1.588,1.364,glint,.446)
 }
 for(let k=0;k<2;k++){
  let x=side(k)*8.32;
  rim(stage,x,.039,0,4.611,.077,bronze,'metal',48);
  rim(stage,x,.04,0,4.342,.041,colors[k],'light',48);
  let sig=emblem(stage,x,.036,0,3.689,brass,'metal',k?'spark':'star');sig.rotation.x=-PI*.5;
  for(let n of g.room.bells[k]){
   const a=group(root,n.x,0,n.z),c=colors[n.player];
   let l=group(a,0,1.842,-.261);
   disk(l,0,0,0,.717,.139,ink,'enamel',26);
   ring(l,0,0,.097,.717,.063,c,'gold',28);
   const b=group(l,0,0,.141);musicSymbol(b,n.k);
   cyl(a,0,.546,-.279,.156,1.064,brass,'metal',11);
   rim(a,0,.036,0,1.131,.053,c,'light',32);
   let aura=halo(a,0,1.783,-.219,4.011,4.072,c,.364);seal(l);seal(a);
   ctx.update((g,t)=>{
    let f=g.f,j=n.player,amp=f.ring[j]===n.k?f.wave[j]:0;
    a.visible=!f.game;let rec=!!f.seq[j].slice(0,f.count[j]).includes(n.k);
    l.position.y=1.907+.336*amp+.064*cos(t*2.14+n.x);
    l.rotation.z=sin(21.513*amp)*amp*.291;
    aura.material.opacity=(rec?.763:.138)+amp*.648
   })
  }
 }
 panel(stage,0,.575,-5.176,3.927,1.258,1.144,0x275560);
 for(let s of sides){
  let o=group(stage,s*.679,1.246,-5.04);o.rotation.y=s*.243;
  block(o,0,0,0,.836,.049,.524,cream,'paper',.021);dot(o,0,.04,0,.167,s>0?teal:red,'paint');
  torch(stage,s*2.614,0,-5.673,1.1,1)
 }
 let kit=group(root);
 panel(kit,.197,.338,5.74,2.976,.711,1.079,maroon);
 label(kit,.21,.405,6.315,2.578,.532,'duel-game','抢 铃 铛',trim,.74);
 seal(kit);
 let bell=group(root);
 lathe(bell,[[0,.416],[.184,.366],[.34,.264],[.416,-.124],[.55,-.266],[.488,-.323],[.38,-.224],[0,-.196]],gold,'gold',22);
 dot(bell,0,-.367,0,.218,bronze);halo(bell,0,0,0,3.71,3.691,glint,.673);seal(bell);
 ctx.update((g,t)=>{
  let a=g.f.game;kit.visible=!a;bell.visible=!!a?.phase;
  if(a){
   bell.position.set(a.spawn.x,a.spawn.y+.182*sin(t*7),a.spawn.z);
   bell.rotation.z=.28*sin(t*11);bell.scale.setScalar(a.base===2?1.486:1.061)
  }
 });
 for(let s of sides)ray(root,3.147*s,11.716,-7.782,16,3.836,-s*.419,0x51b9ff,.146);
 seal(stage,{shadow:false});
 ctx.setLights([[-8.01,4.68,-.21,0xf67321,19.44],[8.31,4.91,.515,0x31fedd,21.84],[0,3.781,-5.71,0xffc762,15.38]]);
 ctx.shot=(g,v)=>{
  if(g.f.game)return {eye:vec(0,16.392,13.534),target:vec(0,.41,0),fov:41.614,soft:1};
  if(!g.f.open&&!g.f.read)return {eye:vec(0,15.65,19.81),target:vec(0,1.02,0),fov:48.93,soft:1}
 }
}

import {Courier} from './couriers.mjs';
import {actor} from './physics.mjs';
function ghost(ctx,j){
 const root=group(ctx.root),hero=new Courier(root,j,false),p=actor(j,V());
 const mat=new T.MeshBasicMaterial({color:pales[j],transparent:true,opacity:.27,depthWrite:false,blending:T.AdditiveBlending});
 root.traverse(q=>{if(q.isMesh){q.material=mat;q.castShadow=false;q.receiveShadow=false}});
 const light=halo(root,0,0,0,2.713,2.811,colors[j],.356);
 let path=[];
 for(let k=0;k<24;k++)path.push(live(dot(root,0,0,0,.117,pales[j],'lit')));
 ctx.update((g,t,dt)=>{
  const f=g.f;root.visible=f.ghost;
  if(!f.ghost)return;
  const q=replayPosition(g,j);
  Object.assign(p,q,{air:0,walk:f.play===0||!f.rewind?.04:.829,stride:t*-11});
  light.position.set(q.x,q.y+.271,q.z);
  mat.opacity=.187+.05*cos(t*4.128);
  hero.locate(g,p,t,dt,{snap:true,lock:true});
  for(let k=0;k<24;k++){
   let u=replayPosition(g,j,(f.tape.length-1)*k/23);let b=path[k];
   b.position.set(u.x,u.y-.71,u.z);
   b.scale.setScalar(.131+.074*sin(k*.78+t*4))
  }
 });
}
export function echoSet(ctx){
 const {g,root}=ctx,r=g.room;
 distance(ctx,{tall:true,ships:false});
 const b=group(root),R=rand(7292);
 const c=greatClock(ctx,b,5.386,5.62,-17.55,8.774,'sea',{lum:1.123});
 mist(ctx,-6.983,0xa564bd);
 for(let x of [-18.648,-10.833,-3.04,14.241,22.838,30.219]){
  pillar(b,x,-16,-11.05,35,.961,iron);
  for(let k=0;k<2;k++){
   let y=4+k*10.658;
   mechanical(ctx,x,y,-11.729,4.761,cos(k+1)*.392,0x724474,{n:27,far:true});
   const dial=faceDial(b,x,y,-10.182,2.57,'','gold',1.212,false);dial.g.rotation.z=R()*TAU;
   for(let s of sides)lamp(b,x+s*1.336,y-2.647,-9.247,.847)
  }
 }
 let pieces=[];
 for(let i=0;i<71;i++){
  let h=group(root,R()*53-23,R()*20-6.991,-9-R()*6.821);
  let q=block(h,0,0,0,R()*.947+.464,.631,.073,i%3?cream:0xffb15d,'paper');
  for(let j=0;j<3;j++)block(h,0,.153-j*.113,.044,.354,.026,.021,ink,'paint');
  seal(h,{shadow:false});pieces.push({obj:h,origin:h.position.clone(),u:R()*TAU})
 }
 for(let id of ['old','future'])island(b,g.by(id));
 const frame=group(b,-1.582,-.101,0);
 for(let s of sides){
  pillar(frame,0,-14.221,6.875*s,30,.291,teal);
  lamp(frame,0,3.306,6.764*s,1.393)
 }
 const plate=[];
 for(let j=0;j<2;j++){
  let p=r.pads[j],a=group(b,p.x,p.y,p.z);
  cyl(a,0,0,0,1.779,.107,0x1e3352,'paint',34);
  rim(a,0,.038,0,1.738,.058,brass,'gold',32);rim(a,0,.062,0,1.38,.061,colors[j],'light',34);
  for(let k of sides)ball(a,k*.244,.069,0,.326,.057,.638,pales[j],'light');
  const on=live(rim(root,p.x,.194,p.z,1.583,.083,pales[j],'lit',42));plate.push(on);
  ghost(ctx,j)
 }
 seal(b,{shadow:false});const wall=ctx.models.get('glassGate');let k=0;
 ctx.update((g,t,dt)=>{
  k=damp(k,+g.f.pinned,5.141,dt);wall.position.y=g.by('glassGate').y+k*16.334;
  c.second.rotation.z=g.f.rewind?-.681+t*4.176:-t*.28;
  for(let p of pieces){
   let y=p.origin.y+sin(p.u+t*.69)*.629;
   p.obj.position.y=mix(y,5.816,g.f.bridge*.62);p.obj.rotation.set(p.u+g.f.bridge*4,.516*sin(p.u+t*.35),p.u+g.f.bridge*TAU+.38*sin(p.u+t*.23))
  }
  for(let j=0;j<2;j++)plate[j].visible=!!g.f.hot[j];
  for(let o of r.shards){
   const mesh=ctx.models.get(o.id),f=fragment(g,o.j);
   mesh.rotation.z=side(o.j%2)*(1-f)*.736;
   mesh.rotation.x=PI*(1-f);mesh.visible=f>.013
  }
 });
 ctx.setLights([[-14.881,3.611,-2.317,colors[0],13.712],[-10.754,4.241,3.408,colors[1],14.317],[12.651,5.827,-1.86,0xffab47,16]]);
 ctx.shot=(g,v)=>{
  if(g.f.phase<=3)return {eye:vec(-11.961,12.361,13.323),target:vec(-10.919,.881,.071),fov:45.444,soft:true}
 }
}
