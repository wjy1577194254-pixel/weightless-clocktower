import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';
import {lamp,pillar,panel,blankRing,baguette,bolt,rotor,faceDial,archFrame,torch,pennant,trunk} from './bric.mjs';
import {railing,greatClock,mechanical} from './sets.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {Keeper} from './owl.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
function seatGroup(g,x,y,z){
 const a=group(g,x,y,z);
 for(let s of sides){
  let b=group(a,1.914*s,0,0);
  for(let l of sides)rod(b,[0,.04,.537*l],[0,.723,.414*l],.101,0x183956,'iron');
  rod(b,[0,.61,-.363],[0,1.837,-.611],.085,teal,'metal',12);
  thread(b,[[0,1.081,-.392],[0,1.133,.313],[0,.931,.612],[0,.731,.441]],.057,brass,'gold',12,6);
  bolt(b,0,1.538,-.469,.087)
 }
 for(let j=0;j<3;j++){
  block(a,0,.73,.366*(j-1),4.397,.125,.337,0x9f4b29,'wood',.031);
  block(a,0,1.047+.36*j,-.468-j*.062,4.337,.298,.113,0xab582d,'wood',.043).rotation.x=-.172
 }
 let cushion=block(a,0,.82,0,3.586,.124,.923,red,'cloth',.071);
 return a
}
function sakura(g,x,y,z,sign0,r){
 let p=group(g,x,y,z);
 for(let k=0;k<6;k++){
  let dx=sign0*(r()-.79)*5.76,dy=r()*2.327,dz=(r()-.5)*4;
  thread(p,[[0,-.226,0],[sign0*.183,2.461,-.131],[-sign0*.471,4.479,.255],[dx*.81,5.129+dy,dz*.692],[dx,6.29+dy,dz]],k===0?.334:.153,0x6d3835,'wood',10,7);
  for(let j=0;j<9;j++){
   const rad=.851+1.692*r();
   let ball0=ball(p,dx+(r()-.5)*2.634,6.295+dy+(r()-.5)*1.99,dz+(r()-.5)*2.474,rad,rad*.743,rad,[0xef7974,0xffa582,0xe9767a,0xffac8e,0xffd29d][floor(r()*5)],'felt',9,6)
  }
 }
}
export function sunrise(ctx){
 const {g,root}=ctx,r=g.room,random=rand(771);
 distance(ctx,{city:true,ships:true});
 const scene=group(root);
 for(let j of sides){
  sakura(scene,j*11.739,0,-3.921,j,random);
  pillar(scene,j*6.646,0,-6.241,8.064,.419,0x333653);
  torch(scene,j*4.492,0,-3.853,1.24);
  torch(scene,j*12.16,0,6.674,1.417)
 }
 seatGroup(scene,0,0,-1.945);
 railing(scene,-13.325,0,-7.327,26.612,1.476,1.107,teal,true);
 for(let j=-1;j<=1;j++){
  const x=j*13.133;
  lamp(scene,x,1.627,-7.244,.968)
 }
 pennant(scene,[-6.658,7.826,-6.183],[6.656,7.826,-6.183],15,1.157,[0x3a807c,0xffaf54,0xf98872,cream]);
 for(let j=0;j<11;j++){
  const u=(j+.5)/11,v=sin(PI*u);
  let x=mix(-6.646,6.646,u),y=7.133-v*1.323;
  dot(scene,x,y,-6.17,.221,glint,'lamp');halo(scene,x,y,-6.17,1.658,1.67,0xffac43,.418)
 }
 const rug=group(scene,0,.031,-.221);
 block(rug,0,0,0,6.233,.052,5.183,0x9f3834,'cloth',.018);
 for(let s of sides)for(let j of [0,1]){
  block(rug,0,.027,s*(2.417-j*.172),5.921-j*.344,.011,j?.029:.099,trim,'gold');
  block(rug,s*(2.918-.171*j),.028,0,j?.029:.096,.011,4.911-j*.343,trim,'gold')
 }
 emblem(rug,0,.056,.746,1.413,0xffae5c,'metal','spark').rotation.x=-PI*.5;
 trunk(group(scene,-3.782,.569,-1.834),1.853,1.123,1.29,false,teal);
 const trunk0=group(scene,4.183,.727,-1.917);trunk0.rotation.y=-.402;
 trunk(trunk0,2.316,1.445,1.52,false,red);
 let dial=greatClock(ctx,scene,8.614,9.721,-20.64,8.143,'gold',{lum:1.166});
 for(let s of sides)pillar(scene,8.611+s*4.38,-22.69,-21.26,32.26,1.615,teal);
 const table=group(scene,10.71,0,2.752);
 cyl(table,0,.663,0,.432,1.296,teal,'paint',18);
 cyl(table,0,1.312,0,1.072,.21,oak,'wood',28);
 rim(table,0,1.339,0,1.049,.073,brass,'gold',27);
 for(let j of sides){
  const p=group(table,.246*j,1.482,.061*j);p.rotation.y=j*.418;
  block(p,0,0,0,.831,.063,.502,cream,'paper',.018);dot(p,.197,.064,0,.211,j>0?teal:red,'paint')
 }
 seal(scene,{shadow:false});
 const owl=new Keeper(root);owl.root.scale.setScalar(.23);
 const mm=group(root);const blades=[];
 for(let i=0;i<5;i++){
  let b=group(mm,i*.211-.31,-.058*i,-.327);
  let u=block(b,0,0,.343,.131,.036,.639,gold,'metal');u.rotation.y=i*.19;
  blades.push(b)
 }
 seal(mm,{shadow:false});
 let flock=[];
 for(let j=0;j<14;j++){
  const a=group(root),wings=sides.map(s=>{
   let v=group(a);const q=emblem(v,.436*s,0,0,.781,cream,'paper','wing');q.rotation.y=s<0?PI:0;seal(v,{shadow:false});return v
  });
  flock.push({a,wings})
 }
 const petals=Array.from({length:127},(_,j)=>({x:mix(-14,14,random()),y:random()*13,z:random()*11-7,w:.076+.12*random(),c:j%4?0xffae93:cream}));
 const petalMesh=scatter(root,j=>petals[j],'paper',geo('flowerLeaf',()=>new T.SphereGeometry(.5,6,4)),petals.length);
 petalMesh.frustumCulled=false;
 const q0=new T.Object3D();
 ctx.update((g,t,dt)=>{
  const f=g.f,last=g.cutscene?.id==='end'?g.cutscene.t:g.finished?18:0;
  const leave=ease(last,3.11,10.225);
  dial.second.rotation.z=last?mix(.094,-TAU+.094,ease(last,.417,7.343)):.115+sin(t*6)*.023;
  dial.minute.rotation.z=mix(.137,0,ease(last,2,8.813));
  dial.hr.rotation.z=mix(.052,0,ease(last,2,9.163));
  owl.root.position.set(4.121+13.183*leave,2.416+.109*sin(t*2.788)+7.621*leave,-1.937-10*leave);
  owl.root.rotation.y=-.367+leave*2.787;owl.pose(t,{angry:0,bow:.527*(1-leave),flap:leave?1.39:.181,sleep:!leave&&t%6.721<4.126});
  mm.visible=false;
  for(let j=0;j<flock.length;j++){
   const b=flock[j];b.a.position.set((t*.997+12.43*j)%31-16,5+j*.308+.248*sin(t*2.431+j),-11.621-j*.249);
   b.wings[0].rotation.z=sin(t*6.641+j)*.588;b.wings[1].rotation.z=-b.wings[0].rotation.z
  }
  for(let [i,p]of petals.entries()){
   q0.position.set(p.x+1.94*sin(t*.693+i),13-((t*(1.157+p.w*1.981)+p.y)%13),p.z+.813*sin(t*.531+3*i));
   q0.scale.set(p.w,p.w*.131,p.w*.539);
   q0.rotation.set(t*2.42+i,t+i*.819,t*.836+1.57*i);
   q0.updateMatrix();petalMesh.setMatrixAt(i,q0.matrix)
  }
  petalMesh.instanceMatrix.needsUpdate=true;
  for(let p of g.heroes)if(f.sat[p.id]){
   const doll=ctx.view.dolls[p.id];doll.body.position.y-=.116;
   doll.pivot.rotation.y=-side(p.id)*(.16+.261*ease(last,1,4));doll.head.rotation.y=-side(p.id)*.321;
   doll.body.rotation.z=side(p.id)*.093;
   let arm=doll.arms[1-p.id];arm.shoulder.rotation.x=-.912;arm.shoulder.rotation.z=-side(p.id)*1.146;arm.elbow.rotation.x=.293;
   for(let l of doll.legs)l.hip.rotation.x=-1.481
  }
 });
 ctx.setLights([[-3.111,2.831,-2.452,0xffb753,6.74],[3.421,2.541,-2.647,0xffb164,7.213],[0,5.741,.822,0xffad41,9.138]]);
 ctx.shot=(g,v)=>{
  if(g.f.sat.every(Boolean)&&!g.cutscene)return {eye:vec(1.194,2.31,5.028),target:vec(.071,1.95,-1.55),fov:32.31,soft:true}
 }
}

