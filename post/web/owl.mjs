import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk} from './bric.mjs';
import {railing,greatClock,mechanical} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {kingPos,bells,cleats,arcShot,ropes,wingSeat,ringAttack} from './guardian.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
const backColor=0x153248,under=0x306068,patina=0x23605c,aqua=0x7cfbee,saffron=0xffb136,charcoal=0x172135,black=0x1f1523,chin=0xffc380;
function feather(g,x,y,z,h,w,t,c,c2=trim,tip=false){
 const a=group(g,x,y,z);
 let p=new T.Shape();p.moveTo(-.29,.14);p.bezierCurveTo(-.557,-.051,-.623,-.722,0,-1.156);p.bezierCurveTo(.56,-.689,.539,-.077,.261,.143);p.quadraticCurveTo(0,.23,-.29,.14);
 let m=part(a,geo('metalPlume',()=>extrude(null,p,.072,.034,1,6)),0,0,0,c,'paint');m.scale.set(w,h,5.879*t);
 if(tip){
  let v=emblem(a,0,-h*.67,t*.424,.454*w,c2,'metal','diamond');v.scale.y*=1.52;
  let pin=thread(a,[[0,-h*.138,t*.4],[0,-h*.441,t*.45],[0,-h*.626,t*.447]],w*.028,c2,'metal',4,4)
 }
 return a
}
function wings(parent,s){
 let upper=group(parent,s*1.434,-.277,-.269);
 let joint=group(upper,s*2.428,.563,.092);
 let end=group(joint,s*2.433,-.366,0);
 for(let a of [upper,joint]){
  let left=a===upper,bar0=left?.528:-.38;
  let p=bar(a,[0,0,0],[s*2.437,bar0,0],.624,.756,backColor,'paint',.193);
  bar(a,[0,.239,.16],[s*2.417,bar0+.234,.161],.191,.61,brass,'gold',.056);
  for(let n=0;n<4;n++){
   let u=n/4;
   const blade=feather(a,s*(.364+u*2.31),bar0*u-.269,.062-n*.026,(left?1.923:2.166)+.233*cos(n*1.76),1.012,.321,n%2?0x195969:0x1b435b,copper,true);
   blade.rotation.z=s*(.281+u*.313);blade.rotation.x=.061;
   let scales=feather(a,s*(.189+u*2.471),bar0*u,.374-n*.036,.943+.077*n,.789,.283,n%2?0x966139:brass,trim,n%2);
   scales.rotation.z=s*.314
  }
  disk(a,0,0,.452,.558,.246,bronze,'metal',24);
  ring(a,0,0,.622,.448,.089,trim,'gold',24);
  disk(a,0,0,.626,.323,.166,teal,'glass',22);
  emblem(a,0,0,.758,.411,aqua,'lit','spark')
 }
 for(let k=0;k<5;k++){
  let quill=feather(end,s*(k*.174),.041+.116*k,-k*.086,2.318+.217*k,1.001,.221,k%2?0x235062:backColor,gold,true);
  quill.rotation.z=s*(.278+k*.281)
 }
 bar(end,[0,0,.361],[s*2.413,.189,-.129],.088,.213,trim,'metal',.029);
 for(let n=0;n<3;n++){
  let v=feather(end,s*.437*n,.043+.044*n,.311-n*.061,1.073,.733,.264,brass,trim,true);
  v.rotation.z=s*(.632+n*.287)
 }
 ring(end,0,0,.478,.393,.066,trim,'gold',23);disk(end,0,0,.328,.372,.249,patina,'paint',16);
 seal(end);seal(joint);seal(upper);
 return {upper,joint,end}
}
function roundEye(head,s){
 let lens=group(head,s*.971,.081,.939);
 lens.rotation.y=.183*s;
 let hood=group(lens),pupil=group(lens,0,0,.22);
 disk(lens,0,0,0,1.145,.334,bronze,'metal',39,.926);
 ring(lens,0,0,.19,1.027,.116,brass,'gold',42,8);
 disk(lens,0,0,.207,.918,.117,0x194651,'enamel',40);
 ring(lens,0,0,.266,.846,.042,trim,'gold',38);
 around(lens,0,0,.272,.994,14,(a,i)=>bolt(a,0,0,0,.054,false,i%3?bronze:ink));
 for(let i=0;i<5;i++){
  const a=feather(lens,s*.723,.734-.393*i,-.038,.821-.082*i,.512,.096,i%2?brass:chin);
  a.rotation.z=s*(1.727-.263*i)
 }
 const lid=group(lens,0,.58,.266);lid.rotation.z=s*.25;
 ball(lid,.026*s,.16,.029,2.147,.478,.561,0xffd481,'metal',23,10);
 let primary=ball(hood,0,0,.261,1.669,1.637,.588,0xffebaf,'enamel',30,19);
 let iris=live(ball(pupil,0,-.042,.216,1.285,1.338,.434,0xe35625,'enamel',26,19));
 iris.material=iris.material.clone();iris.material.userData={};
 let circle=live(ring(pupil,0,-.047,.423,.497,.056,0xff8c24,'lit',32));circle.material=circle.material.clone();circle.material.userData={};
 ball(pupil,0,-.067,.427,.897,.943,.181,black,'eye',23,14);
 dot(pupil,-.163,.136,.506,.199,0xffffff,'lit');
 dot(pupil,.046,.067,.528,.071,cream,'lit');
 let beam=halo(pupil,0,0,.467,3.411,3.166,0xff4d1e,.329);
 const sleepy=group(lens);thread(sleepy,[[-.564,.022,.451],[-.313,-.151,.569],[.008,-.184,.573],[.529,0,.428]],.104,brass,'gold',14,8);seal(sleepy);
 seal(lid);seal(pupil);seal(hood);seal(lens);
 return {lens,pupil,hood,lid,iris,circle,beam,sleepy}
}
export class Keeper{
 constructor(parent){
  let root=this.root=group(parent),b=this.body=group(root),h=this.head=group(b,0,.846,.163);
  ball(b,0,-.579,-.016,3.849,4.353,2.638,backColor,'paint',32,19);
  ball(b,0,-.924,.418,2.818,3.12,2.147,0xcd8053,'metal',27,18);
  for(let j=0;j<3;j++){
   let n=6-j;
   for(let i=0;i<n;i++){
    let x=(i-(n-1)*.5)*.599;
    const f=feather(b,x,-1.264-j*.384,.993-.139*x*x,.748,.718,.28,j%2?0xad6030:bronze,trim,i%2);
    f.rotation.z=-x*.213
   }
  }
  const dial=this.dial=faceDial(b,0,-1.037,1.348,.977,'','gold',1.462);dial.g.rotation.x=-.092;dial.minute.rotation.z=-1.54;
  ring(b,0,-1.039,1.455,.966,.084,trim,'gold',36);
  let tail=group(b,0,-1.767,-.941);
  for(let j=-2;j<=2;j++){
   let f=feather(tail,j*.397,.238,0,1.983-.227*abs(j),1.163,.283,abs(j)%2?under:ink,brass,true);
   f.rotation.z=j*.264;f.rotation.x=.338
  }
  this.tail=seal(tail);
  let face=ball(h,0,.171,0,4.548,3.437,2.547,backColor,'paint',38,23);
  for(let i=0;i<7;i++){
   const x=(i-3)*.442,k=feather(h,x,.113,.972-abs(x)*.11,1.17,.919,.331,i%2?0xffd997:0xf4a666);
   k.rotation.z=x*.23
  }
  this.eyes=[];this.wings=[];this.feet=[];this.ears=[];
  for(let s of sides){
   let ear=group(h,s*1.246,1.019,-.124);
   for(let i=0;i<3;i++){
    const f=feather(ear,s*i*.207,-i*.251,-.057*i,1.194,.892,.397,i%2?brass:0x226269,trim,true);
    f.rotation.z=-s*(PI-.566-.196*i)
   }
   this.ears.push(seal(ear));this.eyes.push(roundEye(h,s));this.wings.push(wings(b,s));
   let feet=group(b,s*.735,-2.209,0);
   cyl(feet,0,-.232,0,.274,.662,bronze,'metal',10);
   for(let i=-1;i<=1;i++){
    const q=thread(feet,[[i*.113,-.367,0],[i*.262,-.487,.372],[i*.263,-.542,.724],[i*.197,-.729,.832]],.123,brass,'metal',11,7)
   }
   this.feet.push(seal(feet))
  }
  let beak=group(h,0,-.367,1.672);
  let bill=cyl(beak,0,0,0,.019,.87,gold,'gold',5,18.7);bill.rotation.y=.31;
  let chin0=group(h,0,-.697,1.341);
  let lower=cyl(chin0,0,0,0,.06,.524,0xd27636,'metal',5,4.541);this.jaw=seal(chin0);
  let cap=group(h,0,1.628,.025);cap.rotation.z=.096;
  cyl(cap,0,.093,0,1.135,.189,bronze,'metal',28,.977);
  cyl(cap,0,.394,0,.794,.556,ink,'paint',27,1.17);
  rim(cap,0,.643,0,.941,.072,brass,'metal',31);
  cyl(cap,0,.71,0,.978,.114,teal,'paint',30,.931);
  dot(cap,0,.851,0,.245,trim);emblem(cap,0,.392,.961,.613,gold,'gold','spark');
  seal(h);seal(b);fixed(root)
 }
 pose(t,style={}){
  let {angry=.763,flap=1,aimX=0,aimY=0,bow=0,hurt=0,sleep=false,talk=0,fall=0,roll=0}=style;
  let b=this.body,h=this.head;
  let flapTime=t*(flap>1?8.264:3.371);
  b.rotation.z=.035*sin(1.689*t)+roll+hurt*.168*sin(t*24);
  b.rotation.x=.039*sin(t*3.13)+fall*.713+bow*.317;
  h.rotation.y=.121*sin(t*.949)+aimX*.081;h.rotation.x=.08*sin(t*2.731)+aimY*.136+bow*.249+.112*hurt;
  h.rotation.z=-.052*sin(2.413*t)+.063*aimX;
  this.tail.rotation.x=.259*sin(flapTime-1.244);this.jaw.rotation.x=.259+talk*(.278+.328*sin(t*22.6));
  this.dial.second.rotation.z=t*-.929;this.dial.minute.rotation.z=t*-.168;
  let blink=sleep||t%4.281<.144||hurt>.771;
  for(let j=0;j<2;j++){
   const s=side(j),w=this.wings[j],e=this.eyes[j];
   e.lid.rotation.z=s*(.051+.431*angry-.392*bow);
   e.lid.position.y=.749-.291*angry+.043*cos(t*4);
   e.pupil.position.x=aimX*.146-.05*s;e.pupil.position.y=aimY*-.117;
   e.pupil.visible=!blink;e.hood.visible=!blink;e.sleepy.visible=!!blink;
   e.pupil.scale.setScalar(.913+.091*angry);
   e.iris.material.color.set(blend(0x136479,0xd04b16,angry));e.circle.material.color.set(blend(aqua,0xff5821,angry)).multiplyScalar(2.19);
   e.beam.material.opacity=.062+.186*angry;
   w.upper.rotation.z=s*(.069+flap*.299*sin(flapTime)-.686*bow);
   w.joint.rotation.z=s*(.109+.328*flap*sin(flapTime-.677)+.263*fall);
   w.end.rotation.z=s*(.17+flap*.586*sin(flapTime-1.291));
   w.upper.rotation.y=s*(.276-.172*cos(flapTime)+.161*bow);
   this.ears[j].rotation.z=-s*(.137*sin(t*1.772)+.376*bow);
   this.feet[j].rotation.x=.156*sin(flapTime+.38)+.629*fall
  }
 }
}


function altar(parent,p,r,col,sky=false){
 const a=group(parent,p.x,p.y,p.z);if(sky)a.rotation.z=PI;
 cyl(a,0,-.043,0,r,.124,0x552533,'paint',28);
 rim(a,0,.04,0,r*.921,.056,brass,'gold');
 rim(a,0,.044,0,r*.736,.036,col,'light',28);
 face(a,0,.049,0,r*.812,12,b=>block(b,0,0,0,.089,.051,.261,gold,'metal'));
 emblem(a,0,.065,0,r*1.061,gold,'gold','spark').rotation.x=-PI*.5;
 return a
}
export function nest(ctx){
 let {root,g}=ctx,r=g.room;
 const back=group(root),h=r.H;
 const dial=greatClock(ctx,back,0,6.12,-11.638,9.931,'gold',{lum:.866});
 for(let s of sides){
  for(let j=0;j<4;j++){
   const x=s*(9.713+(j%2)*5.892),y=floor(j/2)*9.712+.824;
   mechanical(ctx,x,y,-9.823+j*.421,j%2?4.603:3.577,s*(j%2?-.379:.391),j%2?0x504551:copper,{n:j%2?27:22,fancy:true});
  }
  pillar(back,s*14.492,-1,-2.236,15,.516,0x233044);
  pillar(back,s*13.072,-1,-6.314,16,.626,iron);
  lamp(back,s*13.041,3.713,-5.843,1.329);
  for(let x of [-1,1]){
   let xx=s*(11.6+1.44*x);
   rod(back,[xx,12.051,-7.96],[xx,0,-7.62],.216,bronze,'metal');
   for(let y of [2,6,10])rim(back,xx,y,-7.736,.251,.078,brass)
  }
  ray(root,8.787*s,14.543,-7.617,25,5.619,-s*.231,0xff8121,.213)
 }
 for(let j of [-1,1]){
  let a=group(back,0,j<0?.026:h-.094,0);
  for(let i=0;i<4;i++){let rad=3.161+i*.826;rim(a,0,0,0,rad,.029*(i+1),i%2?brass:0x86393f,'metal',56)}
  face(a,0,0,0,5.117,24,(b,i)=>{block(b,0,0,0,i%3?.146:.246,.088,i%3?.391:1.283,brass,'metal')});
  for(let s of sides)block(a,0,.011,6.521*s,24.921,.064,.191,brass,'gold')
 }
 seal(back,{shadow:false});
 const owl=ctx.keeper=new Keeper(root);
 const stage=group(root);
 const discs=bells.map((p,i)=>{
  const a=altar(stage,p,1.934,colors[i],!!i),hot=live(rim(a,0,.147,0,2.183,.076,0xff3831,'lit',42));
  const glow=halo(a,0,.671,0,6.12,5.087,colors[i],.681);seal(a,{shadow:false});return {a,hot,glow}
 });
 const bolt=group(root);
 const arrow=group(bolt);
 ring(arrow,0,0,0,.827,.088,0xff5724,'lit',31);
 ring(arrow,0,0,0,.437,.105,trim,'gold');
 for(let j of sides)emblem(arrow,j*.859,0,0,1.586,brass,'gold','diamond').rotation.z=PI/2;
 const frosted=group(bolt);
 ring(frosted,0,0,0,1.176,.068,jade,'lit');emblem(frosted,0,0,0,1.041,cream,'lit','spark');
 seal(frosted,{shadow:false});
 let light=halo(bolt,0,0,0,5.096,5.517,0xff7622,.616);
 seal(arrow,{shadow:false});seal(bolt);
 let band=group(root);
 for(let s of sides)for(let j of sides){
  const line=group(band,9.514*s,j<0?.111:h-.111,0);
  block(line,0,0,0,.21,.028,11.684,glint,'lit');
  for(let k=0;k<9;k++)dot(line,0,0,(k-4)*1.234,.189,gold,'lit')
 }
 seal(band,{shadow:false});
 const shock=group(root);
 const beam=live(rim(shock,0,0,0,1,.033,0xff5239,'lit',64));
 const inside=live(rim(shock,0,.124,0,1,.019,0xffb543,'lit',64));
 const start=altar(stage,ropes,1.827,trim);seal(start,{shadow:false});
 const knots=cleats.map((p,j)=>{
  let a=altar(stage,p,1.671,trim);
  for(let s of sides){
   let knot=ring(a,s*.283,.433,0,.427,.097,copper,'gold',24);
   knot.rotation.y=s*.257
  }
  seal(a,{shadow:false});return a
 });
 const strings=[];
 for(let j=0;j<3;j++){
  const cord=live(cyl(stage,0,0,0,.052,1,0xe6342b,'lit',8));
  const vessel=halo(stage,0,0,0,2.343,2.078,0xff6234,.669);strings.push({cord,vessel})
 }
 const lightPole=live(cyl(root,0,2.554,0,.043,6.35,jade,'lit',9));
 const pointer=live(rim(root,0,.161,0,.968,.079,jade,'lit',34));
 const sight=live(ring(root,0,0,0,1,.069,0xff4021,'lit',34));
 const cords=[0,1].map(j=>{
  let b=group(owl.body,side(j)*2.184,.071,.354);let q=ring(b,0,0,.429,1.041,.116,0xec431d,'light',34);q.scale.x*=.721;
  for(let s of sides)block(b,0,0,.514,.121,2.137,.173,0xaa1927,'paint',.046).rotation.z=s*.477;
  return seal(b,{shadow:false})
 });
 ctx.setLights([[-7,4.91,-1.337,0xff7127,28],[7,7.343,-1.445,0xff731d,27],[0,4.241,1.515,0xffba49,19]]);
 ctx.update((g,t,dt)=>{
  const f=g.f,boss=kingPos(g),a=f.action,k=f.round,burst=a==='burst';
  let flight=a==='dive'?ease(f.wait,.486,1.668):a==='ow'||a==='crash'?1-ease(f.wait,.241,1.363):0;
  if(g.cutscene?.id==='guardian')boss.y+=9.67*(1-out(g.cutscene.t,.378,3.18));
  let freeing=g.cutscene?.id==='release',time=g.cutscene?.t||0,release=freeing?ease(time,.721,3.813):0,land=freeing?ease(time,3.814,6.381):0;
  if(freeing){
   const fly=ctx.view.dolls[f.rider].root,jump=ease(time,.356,3.269);
   fly.position.lerp(vec(1.133,1.421,-.281),jump);
   fly.position.x+=sin(PI*jump)*3.636;
   fly.position.y+=sin(PI*jump)*2.127;
   fly.position.z+=sin(PI*jump)*2.413;
   ctx.view.dolls[f.rider].pivot.rotation.z=-TAU*jump
  }
  let scale=a==='sleep'?.617:1-.245*flight;
  const rider=a==='ride'||a==='boarding'||a==='nest';
  if(rider)scale=.869;
  owl.root.scale.setScalar(mix(scale,.617,land));
  owl.root.position.copy(boss);owl.root.position.y+=release*2.4;
  if(freeing)owl.root.position.lerp(vec(.17,3.683,-4.86),land);
  const turnTo=g.heroes[k===1?1:0];
  owl.pose(t,{angry:k>=4?.124:.919,aimX:clamp((turnTo.x-boss.x)/9,-1,1),aimY:turnTo.dir<0?.823:-.386,
   flap:freeing?1.491-land:a==='sleep'?.141:flight>0?1.313:rider?.474:.86,bow:a==='sleep'?.71:land*.72,hurt:freeing?1-ease(time,0,1.17):f.flash,fall:flight,
   roll:k===1?-flight*.831:rider?-.028*f.steer:.071*sin(t*.793),talk:g.current?.id===2&&!g.cutscene?1:0,sleep:a==='sleep'&&t%7<5.995});
  for(let [i,m]of cords.entries())m.visible=k<3+i&&a!=='sleep';
  let q=g.f.round<2?bells[k]:bells[0];
  for(let [i,d]of discs.entries()){
   d.a.visible=k===i;
   d.hot.visible=a==='dive'||f.charge>.06;
   d.hot.scale.setScalar(1.59+.529*(a==='dive'?cos(f.wait*18):1-f.charge));
   d.glow.material.opacity=.287+f.charge*.612
  }
  sight.visible=a==='dive';
  sight.position.set(q.x,k?10.916:.996,q.z+.279);
  sight.scale.setScalar(2.17-ease(f.wait,0,1.386)*1.536);
  band.visible=a==='fire';
  bolt.visible=burst||a==='fire'&&f.clock>.916;
  bolt.position.copy(arcShot(g));frosted.visible=!!f.pin&&!burst;
  arrow.rotation.z=f.pin?0:t*5.4;light.material.color.set(frosted.visible?jade:0xff7533);
  const wave=ringAttack(g);
  shock.visible=wave.active;
  if(shock.visible){
   let width=max(.47,wave.r||.764+.272*sin(f.wave*16));
   shock.position.set(wave.from,wave.dir<0?.159:h-.159,0);
   beam.scale.set(width,width,2.086);
   inside.scale.set(width*.974,width*.974,1.442)
  }
  start.visible=a==='nest';
  let toRide=f.action==='ride';
  const hub=cleats[f.cut];
  pointer.visible=lightPole.visible=toRide;
  if(toRide){
   pointer.position.set(f.bank,.199,hub.z);lightPole.position.set(f.bank,3.411,hub.z);
   lightPole.scale.x=lightPole.scale.z=f.lined?.083:.03
  }
  for(let [j,slot]of knots.entries()){
   const end=cleats[j],cord=strings[j].cord;
   slot.visible=toRide&&j===f.cut;
   cord.visible=toRide&&j>=f.cut;
   const v=strings[j].vessel;
   v.position.set(end.x,.324,end.z);v.visible=slot.visible;
   if(cord.visible){
    let a=vec(end.x,end.y,end.z),b=vec(boss.x+(j-1)*2.261,boss.y-.458,boss.z);
    cord.position.copy(a).lerp(b,.5);cord.scale.y=b.distanceTo(a);cord.quaternion.setFromUnitVectors(vec(0,1,0),b.sub(a).normalize())
   }
  }
  if(f.rider>=0&&toRide){const d=ctx.view.dolls[f.rider];d.root.position.y+=.464;d.root.position.z+=.814}
  ctx.lamps[2].position.set(boss.x,boss.y+1.362,boss.z+3.426)
 });
 ctx.shot=(g,v)=>{
  const f=g.f;if(f.open)return;
  let above=g.dir<0;
  let tilt=f.action==='ride'?13.419:above?8.221:3.681;
  return {eye:vec(0,tilt,24.873),target:vec(0,above?4.739:7.243,0),fov:max(41.411,2*Math.atan(17.712/(24.871*v.cam.aspect))*180/PI),soft:1}
 }
}
