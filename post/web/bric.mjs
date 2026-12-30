import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

const darkGold=0x9e562a,cedar=0x9b583e,umber=0x633d32,rose=0xc7805b;
export function bolt(g,x,y,z,r,up=false,mat=trim){
 const b=(up?cyl:disk)(g,x,y,z,r,.51*r,mat,'metal',6,.782);
 return b
}
export function baguette(g,x,y,z,w,h,d,c=teal,t=trim){
 const a=group(g,x,y,z);
 block(a,0,0,0,w,h,d,c,'paint',.042);
 for(let s of sides)block(a,0,s*(h/2-.035),d*.45,w-.061,.056,.061,t,'gold',.016);
 return a
}
export function panel(g,x,y,z,w,h,d,c=teal,t=brass,raised=true){
 let a=group(g,x,y,z);
 block(a,0,0,0,w,h,d,c,'paint',.063);
 let gap=min(w,h)*.095,size=min(.055,.26*gap);
 for(let s of sides){
  block(a,0,s*(h*.5-gap),d*.504,w-gap*2,size,size,t,'gold');
  block(a,s*(w*.5-gap),0,d*.504,size,h-gap*2,size,t,'gold');
  for(let j of sides){dot(a,s*(w*.5-gap),j*(h*.5-gap),d*.5,size*1.95,trim)}
 }
 if(raised)block(a,0,0,d*.5,w-3*gap,h-3*gap,.042,shade(c,.769),'paint',.018);
 return a
}
export function blankRing(g,x,y,z,ro,ri,depth,col,mat='gold',segments=34,bevel=.012){
 const k=['washer',round(ro*1e3),round(ri*1e3),round(depth*1e3),segments,bevel].join('/');
 return part(g,geo(k,()=>{
  const sh=new T.Shape();sh.absarc(0,0,ro,0,TAU,false);
  const hole=new T.Path();hole.absarc(0,0,ri,0,TAU,true);sh.holes.push(hole);
  return extrude(null,sh,depth,bevel,1,segments>>1)
 }),x,y,z,col,mat)
}
export function rotor(g,x,y,z,r,opts={}){
 const n=opts.n||max(13,2*round(r*4.31)),depth=opts.depth||r*.131,spokes=opts.spokes||6,c=opts.c||brass,b=opts.b||darkGold;
 let o=group(g,x,y,z);
 const rimR=r*(1-.93*PI/n),tooth=PI*r/n,hole=rimR*(opts.hole||.757),d=depth;
 const q=geo(['cog',n,r,depth,hole,opts.far].join('/'),()=>{
  let a=new T.Shape();
  for(let j=0;j<n;j++){
   for(let [offset,rad] of [[-.392,rimR],[-.248,rimR+tooth*.052],[-.155,r*.993],[.155,r*.993],[.246,rimR+tooth*.052],[.392,rimR]]){
    const k=TAU*(j+offset)/n;
    a[!j&&offset===-.392?'moveTo':'lineTo'](sin(k)*rad,cos(k)*rad)
   }
  }
  a.closePath();let path=new T.Path();path.absarc(0,0,hole,0,TAU,false);a.holes.push(path);return extrude(null,a,depth,opts.far?0:min(.023,r*.019),1,max(12,round(r*8)))
 });
 part(o,q,0,0,0,c,opts.far?'iron':'metal');
 if(!opts.far){
  blankRing(o,0,0,d*.509,rimR*.951,hole*1.037,r*.034,b,'metal',32,.007);
  ring(o,0,0,d*.6,hole*1.056,r*.0117,trim,'gold',max(n+6,24),4);
  ring(o,0,0,-d*.522,hole*1.051,r*.023,b,'metal',max(n,22),5)
 }
 around(o,0,0,0,(hole+r*.134)*.5,spokes,(a,k)=>{
  let width=r*.112;
  block(a,0,0,0,width,hole-r*.064,d*.695,opts.mid||b,'metal');
  if(!opts.far){
   block(a,0,0,d*.376,width*.481,hole-r*.078,d*.176,c,'metal');
   bolt(a,0,hole*.5+r*.008,d*.645,r*.0298);
   if(opts.fancy){
    for(let s of sides){
     const f=block(a,s*r*.052,r*.125,0,width*.44,r*.37,d*.47,c,'metal');f.rotation.z=-s*.451;
    }
   }
  }
 });
 disk(o,0,0,0,r*.229,d*1.28,b,'metal',opts.far?13:24);
 disk(o,0,0,d*.19,r*.189,d*1.27,c,'metal',opts.far?14:24);
 disk(o,0,0,d*.34,r*.122,d*1.29,opts.center||ink,'iron',18);
 if(!opts.far){ring(o,0,0,d*.961,r*.121,.017*r,trim,'gold',20);bolt(o,0,0,d*1.05,r*.063,false,b)}
 return o
}
export function lamp(g,x,y,z,size=1,opt={}){
 let a=group(g,x,y,z),c=opt.c||0xffb658,hot=opt.hot||0xffdb81,m=opt.m||ink;
 a.scale.setScalar(size);
 cyl(a,0,0,0,.235,.581,hot,'lit',8,.848);
 for(let s of sides){
  cyl(a,0,s*.298,0,.268,.091,m,'metal',10);
  cyl(a,0,s*.375,0,.206,.114,brass,'gold',10,s>0?.62:1.19);
  cyl(a,0,s*.462,0,.071,.116,m,'metal',9);
  rim(a,0,s*.264,0,.229,.014,trim,'gold',13,4)
 }
 face(a,0,0,0,.234,4,b=>{block(b,0,0,0,.039,.587,.044,m,'iron')},PI*.25);
 if(opt.halo!==false)halo(a,0,.021,.062,2.39,2.64,c,opt.glow||.624);
 return a
}
export function torch(g,x,y,z,s=1,variant=0){
 let a=group(g,x,y,z);a.scale.setScalar(s);
 const q=lathe(a,[[0,0],[.416,0],[.416,.151],[.237,.206],[.191,.377],[.143,.417],[.106,1.084],[.073,1.229],[.073,2.55],[.23,2.64],[.22,2.78],[0,2.78]],ink,'metal',14);
 for(let h of [.192,.421,1.098,2.284,2.542])rim(a,0,h,0,h<.5?.197:.093,.034,brass,'gold',14,5);
 lamp(a,0,3.151,0,1.346,{c:variant?0x33f7ee:0xffb755,hot:variant?0x66eee3:0xffda86});
 cyl(a,0,3.821,0,.336,.276,ink,'iron',10,.116);
 dot(a,0,4,0,.107,trim);return a
}
export function pillar(g,x,y,z,h,w=.49,c=ink){
 let a=group(g,x,y,z);
 cyl(a,0,h*.5,0,w*.653,h,c,'iron',12,.746);
 for(let j of [0,1]){
  let q=group(a,0,j*h,0);q.rotation.x=j*PI;
  cyl(q,0,.12,0,w*1.22,.266,shade(c,.68),'iron',8);
  cyl(q,0,.351,0,w*.919,.234,bronze,'metal',12,.769);
  cyl(q,0,.598,0,w*.769,.276,c,'iron',12,.756);
  for(let yy of [.23,.683])rim(q,0,yy,0,w*(yy>.6?.787:1.091),.038,brass,'gold',14,4)
 }
 return a
}
export function faceDial(parent,x,y,z,r,number='XII',style='gold',bright=1.47,hand=true){
 const g=group(parent,x,y,z),cool=style==='sea',small=r<1.29;
 const gold0=cool?0xedbc75:brass,back=cool?0x254461:0x55312b;
 disk(g,0,0,0,r*1.008,r*.162,back,'metal',small?30:60);
 ring(g,0,0,r*.094,r*.947,r*.046,gold0,'gold',small?32:76);
 ring(g,0,0,r*.106,r*.886,r*.023,ink,'iron',small?36:64);
 const mat=labelMaterial('towerclock-'+style+'-'+(small?1:0),small?384:1024,small?384:1024,(b,w,h)=>{
  b.translate(w/2,h/2);b.scale(w/1000,h/1000);
  const gradient=b.createRadialGradient(0,0,4,0,0,494);
  gradient.addColorStop(0,cool?'#fff6c0':'#fff0aa');gradient.addColorStop(.32,cool?'#85eddd':'#ffcf76');
  gradient.addColorStop(.66,cool?'#1d738c':'#f69b4e');gradient.addColorStop(.72,cool?'#b1f6ed':'#ffdb9a');
  gradient.addColorStop(.97,cool?'#639cbd':'#ffad55');gradient.addColorStop(1,'#b47332');
  b.fillStyle=gradient;b.beginPath();b.arc(0,0,500,0,TAU);b.fill();
  b.strokeStyle=cool?'#13324b':'#633126';
  b.fillStyle=cool?'#0e243a':'#572719';
  for(let [r,t] of [[127,6],[217,3],[316,12],[332,3],[441,6],[486,5]]){
   b.lineWidth=t;b.beginPath();b.arc(0,0,r,0,TAU);b.stroke()
  }
  const rom=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  for(let k=0;k<60;k++){
   b.save();b.rotate(TAU*k/60);
   if(!(k%5)){
    b.font='bold 86px Georgia,serif';b.textAlign='center';b.textBaseline='middle';b.fillText(rom[k/5],0,-375,166);
    b.lineWidth=6;b.beginPath();b.moveTo(0,-127);b.lineTo(0,-316);b.stroke();
    b.save();b.translate(0,-262);b.rotate(PI/4);b.fillRect(-11,-11,22,22);b.restore()
   }
   let l=k%5?21:34,t=k%5?6:13;b.fillRect(-t/2,-448-l,t,l);
   b.restore()
  }
  if(!small)for(let j=0;j<24;j++){
   b.save();b.rotate(j*PI/12);
   b.lineWidth=3;b.beginPath();b.moveTo(0,-69);b.quadraticCurveTo(154,-214,0,-308);b.quadraticCurveTo(-96,-207,0,-69);b.stroke();
   b.restore()
  }
  let rr=rand(491);for(let i=0;i<7500;i++){
   let x=rr()*1000-500,y=rr()*1000-500;
   b.fillStyle='rgba(116,54,18,'+(rr()*.19)+')';if(x*x+y*y<238144)b.fillRect(x,y,rr()*2,rr()*2)
  }
 },bright,{transparent:false,alphaTest:.4,depthWrite:true,side:T.FrontSide});
 pane(g,0,0,r*.103,1.776*r,1.776*r,mat);
 if(!small){
  around(g,0,0,r*.146,.942*r,12,a=>{
   bolt(a,0,0,0,r*.019,false,ink)
  });
  around(g,0,0,.122*r,r*.556,12,a=>{
   block(a,0,-r*.18,0,r*.016,r*.33,r*.021,back,'metal');
   dot(a,0,0,.024*r,.031*r,trim)
  })
 }
 function needle(len,width,z,col,thick){
  let a=group(g,0,0,z*r),m=block(a,0,r*len*.4,0,r*width,r*len*1.12,r*thick,col,'metal');
  let b=block(a,0,r*len*.86,0,r*width*2,r*width*2,r*thick*1.2,col,'metal');b.rotation.z=PI*.25;
  ring(a,0,-.141*r,0,width*1.16*r,r*width*.34,col,'gold',16,4);
  return a
 }
 const hr=needle(.516,.056,.145,ink,.035),minute=needle(.754,.031,.185,ink,.022);
 hr.rotation.z=.05;minute.rotation.z=.135;
 let second=null;
 if(hand){second=needle(.826,.0113,.214,red,.011);second.rotation.z=.311}
 disk(g,0,0,r*.225,.087*r,.106*r,gold0,'gold',20);bolt(g,0,0,r*.292,r*.048);
 if(!small)halo(g,0,-r*.23,r*.21,r*2.7,r*2.72,cool?0x72def8:0xffbb56,.148);
 if(hand){seal(minute);seal(hr);seal(second)}
 return {g,hr,minute,second}
}
export function archFrame(parent,x,y,z,width,straight,depth,col=teal,edge=gold){
 const a=group(parent,x,y,z),r=width/2;
 for(let s of sides){
  block(a,s*r,straight*.5,0,.27,straight,depth,col,'paint',.042);
  block(a,s*r,straight*.5,depth*.52,.077,straight,.064,edge,'gold');
  for(let h of [.19,straight-.168])block(a,s*r,h,0,.47,.29,depth+.18,bronze,'metal',.031)
 }
 const q=ring(a,0,straight,0,r,.147,col,'paint',32,9,PI);q.scale.z*=depth/.24;
 ring(a,0,straight,depth*.512,r,.056,edge,'gold',29,7,PI);
 return a
}
export function pennant(g,from,to,n=9,drop=.83,colors=[0xe25746,cream,brass,teal]){
 const f=t=>from.map((s,k)=>mix(s,to[k],t)-(k===1?sin(t*PI)*drop:0));
 thread(g,[0,.25,.5,.75,1].map(f),.024,rope,'cloth',24,5);
 for(let j=0;j<n;j++){
  let p=f((j+.5)/n),q=f(j/n);let a=group(g,...p);
  a.rotation.z=Math.atan2(p[1]-q[1],p[0]-q[0]);
  let w=Math.hypot(p[0]-q[0],p[2]-q[2])*.834;
  let m=cyl(a,0,-.346,0,.01,.717,colors[j%colors.length],'cloth',4,w*90);m.scale.z*=.094;
  a.rotation.x=-.218+.186*sin(j*4.47)
 }
}

export function trunk(g,w,h,d,main=false,shade0=0x995044){
 const rr=min(h/8,.187),c=main?0xb44e2f:shade0,finish=main?0xf2b252:0xdca055;
 block(g,0,0,0,w,h,d,c,'leather',rr,2);
 const a=h*.157;
 for(let s of sides){
  block(g,0,a,s*(d*.5-.008),w-.11,.051,.035,0x481d24,'leather');
  block(g,s*(w*.5-.016),a,0,.045,.051,d-.138,brown,'leather');
  const strap=group(g,s*w*.321,0,0);
  const size=.084*w;
  block(strap,0,0,0,size,h+.05,d+.031,0x64312b,'leather',rr*.73);
  for(let l of sides){
   block(strap,size*.37*l,0,.008,.019,h+.064,d+.051,finish,'metal',.008);
   for(let n=0;n<7;n++)block(strap,size*.278*l,h*(n-3)*.106,d*.5+.027,.012,.064,.018,rope,'cloth')
  }
  block(strap,0,.095*h,d*.5+.051,size*1.13,h*.229,.108,finish,'gold',.038);
  block(strap,0,.095*h,d*.5+.111,size*.76,h*.139,.045,leather,'leather',.016);
  block(strap,0,.088*h,d*.5+.145,.039,h*.098,.023,finish,'metal');
  for(let r of sides)for(let l of sides){
   const piece=block(g,s*(w*.5-rr*.629),r*(h*.5-rr*.519),l*(d*.5-rr*.684),rr*1.777,rr*1.609,rr*1.83,finish,'metal',rr*.57);
   if(l===1)bolt(g,piece.position.x,piece.position.y,d*.5+rr*.28,.041)
  }
 }
 thread(g,[[-.17*w,.052*h,d*.506],[-.169*w,.09*h,d*.6],[-.119*w,.151*h,d*.61],[.114*w,.151*h,d*.61],[.17*w,.093*h,d*.6],[.17*w,.052*h,d*.506]],.061,ink,'leather',12,7);
 if(main){
  const a=group(g,0,h*.5+.043,0);
  rim(a,0,0,0,.836,.063,gold,'gold',44);
  rim(a,0,.023,0,.68,.026,glint,'light',32);
  let j=emblem(a,0,.049,0,1.07,trim,'gold','spark');j.rotation.x=-PI*.5;
  for(let s of sides)for(let k=0;k<3;k++){
   let q=block(a,s*(1.66+k*.076),0,.28*(k-1),.107,.043,.278,glint,'light');q.rotation.y=.36*s
  }
  let u=group(g,-.84,-.182,d*.5+.099);u.rotation.z=-.25;
  block(u,0,0,0,.429,.445,.041,cream,'paper',.023);emblem(u,0,0,.036,.31,red,'paint','heart')
 }
}
export function boxCrate(g,w,h,d,c=cedar){
 block(g,0,0,0,w*.967,h*.979,d*.973,c,'wood',.052);
 for(let s of sides){
  for(let j of sides){
   block(g,s*(w*.5-.084),0,j*(d*.5-.061),.192,h,.147,rose,'wood');
   block(g,0,s*(h*.5-.079),j*(d*.5-.051),w,.162,.147,rose,'wood');
   bolt(g,s*(w*.5-.094),j*(h*.5-.094),d*.5+.036,.064,false,iron)
  }
  bar(g,[-w*.434,s*h*.436,d*.488],[w*.434,-s*h*.436,d*.488],min(.133,w/7),.069,rose,'wood')
 }
}
export function tiny(g,o){
 const {type,w,h,d,idx}=o;
 const n=idx??1,c=[maroon,teal,red,0x39457f,oak,iron][n%6];
 switch(type){
  case 'ball':{
   ball(g,0,0,0,w,h,d,red,'rubber',20,16);
   rim(g,0,0,0,w*.467,w*.052,cream,'paint',22);
   for(let s of sides)ring(g,0,0,w*.176*s,w*.45,w*.04,brass,'paint',24);
   break
  }
  case 'clock':{
   const a=faceDial(g,0,0,0,w*.492,'','gold',1,false);
   for(let s of sides){ball(g,s*w*.366,.38*h,0,w*.4,h*.255,d*.714,red,'metal');rod(g,[s*w*.246,-.246*h,0],[s*w*.374,-.5*h,0],.042,brass)}
   break
  }
  case 'book':{
   block(g,0,0,0,w*.974,h*.736,d*.921,cream,'paper');
   block(g,-.469*w,0,0,.088*w,h,d,c,'leather',.031);
   for(let s of sides){block(g,0,.424*s*h,0,w,.152*h,d,c,'leather');block(g,0,.511*s*h,0,.54*w,.009,.074*d,gold,'gold')}
   break
  }
  case 'paper':{
   block(g,0,0,0,w,h,d,cream,'paper',.023);for(let j=0;j<3;j++)block(g,0,h*.55,-.26*d+j*.186*d,.696*w,.008,.035*d,brown,'wood');
   dot(g,w*.21,h*.5,d*.286,h,red,'paint');break
  }
  case 'bird':{
   ball(g,0,-.041,0,w*.902,h*.64,d*.923,0xffae24,'rubber');dot(g,0,.182,.068,w*.56,0xffca26,'rubber');
   ball(g,0,.139,.244,w*.471,h*.142,d*.314,red,'paint');
   for(let s of sides){dot(g,s*.112,.214,.19,.043,ink,'clay');ball(g,s*.26,-.036,-.025,.102,.163,.36,0xf47814,'rubber')}
   break
  }
  case 'cup':case 'drum':case 'pin':{
   const drink=type==='cup';
   cyl(g,0,0,0,w*.448,h,drink?cream:c,'paint',14,1.06);
   for(let s of sides)rim(g,0,s*h*.43,0,w*.456,w*.041,brass,'metal',16);
   if(drink){
    cyl(g,0,h*.504,0,w*.418,.013,brown,'paint',18);
    ring(g,w*.457,h*.05,0,w*.368,w*.07,cream,'paint',14)
   }else{let a=emblem(g,0,0,w*.477,h*.473,trim,'gold','star')}
   break
  }
  case 'stool':case 'chair':{
   let chair=type==='chair',level=chair?0:h*.34;
   const seat=chair?w*.984:w*.877;
   block(g,0,level,0,seat,h*.157,d*.922,cedar,'wood',.067);
   block(g,0,level+.082*h,0,.956*seat,.123*h,d*.794,c,'felt',.054);
   for(let s of sides)for(let j of sides){
    rod(g,[s*w*.404,-.5*h,j*d*.407],[s*w*.353,chair&&j<0?.445*h:level,j*d*.34],.053,umber,'wood',8,1.08)
   }
   if(chair)block(g,0,.343*h,-.344*d,w,.277*h,.103,rose,'wood',.04);
   break
  }
  default:boxCrate(g,w,h,d);
 }
 return seal(g)
}
export function deckArt(parent,o,theme,seed=0){
 const g=group(parent,o.x,o.y,o.z),{w,h,d,style}=o;
 if(['splitGate','sortingRack','stripeGate','pneumatic'].includes(style))return sorterPart(g,o);
 const cut=o.lift||o.style==='porch'||o.id==='shelf'||o.id==='nook';
 if(o.rad){
  const r=o.rad;
  let a=rotor(g,0,0,0,r,{n:2*round(max(8,r*4.43)),depth:h*.796,c:style==='blueGear'?0x428085:brass,b:0x704139,center:0x154057});
  a.rotation.x=-PI/2;
  cyl(g,0,.163*h,0,r*.879,h*.558,ink,'iron',40);
  cyl(g,0,.392*h,0,r*.783,h*.247,style==='blueGear'?0x205369:0x653529,'paint',36);
  face(g,0,.511*h,0,r*.614,12,(a,j)=>{
   block(a,0,0,0,r*.051,.043,r*(j%3?.172:.294),j%3?gold:trim,'gold');
   if(j%3===0)dot(a,0,0,-r*.216,.122,cream,'light')
  });
  rim(g,0,.514*h,0,r*.768,.042,trim,'gold',44);
  rim(g,0,.523*h,0,r*.361,.044,copper,'gold',24);
  cyl(g,0,h*.533,0,r*.229,.137,gold,'metal',12,.86);
  emblem(g,0,h*.685,0,r*.309,ink,'iron','spark').rotation.x=-PI*.5;
  return seal(g)
 }
 if(style==='suitcase'){trunk(g,w,h,d,!!o.lift);return seal(g,{cut:true})}
 if(style==='crate'){boxCrate(g,w,h,d);return seal(g)}
 if(style==='roof'||style==='oak'||style==='jetty'||style==='marble'||style==='catwalk'){
  const isRoof=style==='roof',isPort=style==='jetty',isCold=style==='marble'||style==='catwalk',rev=isRoof?-1:1;
  const base=isCold?0x274b63:isRoof?0x804731:isPort?0xc97f53:0xb87049,random=rand(734+seed);
  if(isRoof)g.rotation.x=PI;
  block(g,0,-.091,0,w,h-.163,d,0x371e24,'wood');
  const rows=round(d/(isCold?1.52:.875)),zspan=d/rows;
  for(let j=0;j<rows;j++){
   let z=-d/2+(j+.5)*zspan,sp=isCold?2.42:4.6+random()*1.97;
   for(let x=-w/2,k=0;x<w*.5-.012;k++){
    let l=min(sp*(k?1:1-.5*(j%2)),w/2-x);
    block(g,x+l*.5,h*.5-.099,z,max(.01,l-.019),.199,zspan-.021,shade(base,.694+random()*.424),isCold?'stone':'wood',.021);
    if(j%3===0&&!isCold&&l>.814)for(let s of sides)cyl(g,x+l*.5+s*(l*.5-.161),h*.5+.001,z,.036,.01,bronze,'metal',7);
    x+=l
   }
  }
  for(let j of sides){
   block(g,0,h*.5+.004,j*(d*.5-.281),w,.022,.161,gold,'metal');
   block(g,0,h*.5+.004,j*(d*.5-.487),w,.018,.042,trim,'metal');
   block(g,0,0,j*d*.5,w,.624,.114,ink,'iron');
   for(let k of sides)block(g,0,k*.268,j*(d*.5+.051),w,.072,.069,copper,'metal');
   for(let x=-w/2+1;x<w*.5;x+=1.971)bolt(g,x,0,j*(d*.5+.068),.096)
  }
  if(isRoof)for(let x=-w/2+1;x<w/2;x+=4.88)block(g,x,h*.5+.014,0,.164,.036,d-.953,brass,'metal');
  return seal(g,{shadow:!isRoof,gradient:(x,y,z)=>mix(.641,1,ease(abs(z),d*.5,d*.266))})
 }
 if(style==='rail'){
  if(o.ceiling)g.rotation.z=PI;
  block(g,0,-.073,0,w,h-.116,d,0x17253b,'iron');
  for(let j=0;j<9;j++){
   block(g,(j-4)*w/9,h*.5-.08,0,w/9-.048,.166,d-.16,j%2?0x465164:0x3b4255,'iron',.048);
   for(let s of sides)bolt(g,(j-4)*w/9,h*.5+.034,(d*.5-.623)*s,.093,true)
  }
  for(let s of sides){
   block(g,0,h*.5,s*(d*.5-.209),w,.061,.188,brass,'gold');
   block(g,0,h*.5+.003,s*(d*.5-1.02),w,.034,.114,0xffb449,'light');
   for(let j=0;j<4;j++){
    let u=block(g,(j-1.501)*w*.246,h*.5+.025,.178*s,.167,.051,.531,trim,'metal');u.rotation.y=-s*.604
   }
   block(g,0,0,s*(d*.5-.028),w,.481,.198,ink,'iron');
   block(g,0,0,s*(d*.5+.067),w,.113,.093,0xff9634,'light')
  }
  return seal(g,{shadow:false})
 }
 if(style==='stardust'){
  const c=o.lap?0xed995b:0x5beed7;
  block(g,0,0,0,w*.974,h,d*.98,o.lap?0xad5348:0x22658a,'enamel',.084);
  for(let s of sides)block(g,0,h*.47,s*(d*.5-.101),w*.96,.063,.098,c,'light');
  const star=emblem(g,0,h*.5+.024,0,.394,c,'light','spark');star.rotation.x=-PI*.5;
  return seal(g,{shadow:false})
 }
 if(style==='glass'){
  block(g,0,0,0,w,h,d,0x137981,'glass',.068);
  for(let i of sides){
   block(g,0,h/2,i*(d/2-.057),w,.054,.097,jade,'light');
   block(g,i*(w/2-.071),h/2,0,.1,.054,d,jade,'light')
  }
  return seal(g,{cut})
 }
 const ramp=style==='drawStep',mover=!!o.motion||o.lift;
 const mc=ramp?0x178476:style==='porch'?0x1e595c:style==='locker'?0x762a38:0x254156;
 block(g,0,0,0,w,h,d,mc,'paint',.086);
 for(let s of sides){
  block(g,0,0,s*(d*.5+.016),w*.962,h*.534,.061,shade(mc,.673),'enamel',.023);
  for(let j of sides){
   block(g,0,j*h*.388,s*(d*.5-.01),w,.071,.113,j>0?gold:copper,'metal',.023);
   block(g,s*(w*.5-.041),j*h*.365,0,.102,.089,d-.068,brass,'gold',.023)
  }
  let ns=max(2,round(w/1.14));
  for(let j=0;j<ns;j++)bolt(g,(w-.612)*(j/(ns-1)-.5),0,s*(d*.5+.057),.068)
 }
 let n=max(2,round(d/.65));
 for(let j=0;j<n;j++){
  block(g,0,h*.5-.014,(d-.151)*((j+.5)/n-.5),w-.136,.065,(d-.151)/n-.02,shade(ramp?0x238f79:0xb76744,.84+.183*(1+sin(j*7.83))),'wood',.019)
 }
 for(let s of sides){
  block(g,0,h*.5+.027,s*(d*.5-.148),w-.211,.029,.089,mover?glint:gold,mover?'light':'metal');
  block(g,s*(w*.5-.161),h*.5+.025,0,.09,.029,d-.34,trim,'metal')
 }
 if(mover){
  for(let s of sides){const a=block(g,0,h*.511+.025,s*.214,.121,.04,.54,cream,'light');a.rotation.y=-.58*s}
 }
 return seal(g,{cut})
}

export function sorterPart(g,o){
 let {w,h,d,style}=o;
 if(style==='pneumatic'){
  cyl(g,0,0,0,w*.314,h,0x15596a,'enamel',18);
  for(let s of sides){
   let top=group(g,0,h*.5*s,0);top.rotation.z=s<0?0:PI;
   cyl(top,0,.63,0,w*.539,1.143,teal,'paint',18);
   ring(top,0,.71,w*.5,.462,.092,brass,'gold',20);
   disk(top,0,.71,w*.509,.393,.075,0x112333,'iron',20);
   block(top,0,.73,w*.566,.633,.147,.072,glint,'light',.027);
   for(let j of [.072,1.184,1.378])cyl(top,0,j,0,w*(j>1.3?.436:.568),.142,j>1.3?copper:brass,'metal',18)
  }
  for(let i=0;i<9;i++){
   let y=(i/8-.5)*(h-3.415);
   for(let s of sides){
    let q=block(g,s*.127,y,w*.328,.087,.381,.061,jade,'light');
    q.rotation.z=s*.733
   }
   if(i%3===0)rim(g,0,y+.199,0,w*.338,.047,copper,'metal',16)
  }
  return seal(g,{cut:true})
 }
 if(style==='sortingRack'){
  let upper=o.y>6;
  if(upper)g.rotation.z=PI;
  block(g,0,0,0,w*.976,h,d,ink,'iron',.041);
  for(let j=0;j<=3;j++)block(g,0,(j/3-.5)*(h-.17),0,w,.129,d+.054,bronze,'wood');
  for(let s of sides){
   block(g,0,0,s*(d*.5+.033),w-.074,h-.32,.042,0x204257,'paint');
   block(g,0,0,s*(d*.5+.068),.161,h-.43,.054,brass,'metal');
   for(let j=0;j<3;j++){
    let v=group(g,0,(j-1)*.674,s*d*.522);
    let f=emblem(v,0,0,0,.591,j===1?0x9dffed:trim,'metal','diamond')
   }
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    const a=group(g,w*.5*s,(k-1)*(h-.043)/3,(j-2)*(d-.243)/5);a.rotation.y=PI*.5*s;
    block(a,0,0,0,(d-.373)/5,(h-.708)/3,.041,(j+k)%2?0x834737:0x733329,'wood');
    block(a,0,.116,.036,.793,.257,.054,gold,'metal');
    block(a,0,.118,.068,.641,.157,.054,cream,'paper');
    block(a,0,-.221,.078,.263,.115,.111,brown,'leather')
   }
  }
  return seal(g,{cut:true})
 }
 // Pneumatic shutters slide up, they do not intersect a courier standing in the jamb.
 const ceil=o.y>8;
 const edge=style==='stripeGate'?0xd36d3c:ceil?0xdc9949:0x169684;
 for(let s of sides){
  block(g,0,s*(h*.5-.228),0,w,.456,d,edge,'paint',.073);
  block(g,0,s*(h*.5-.086),0,w+.027,.128,d+.024,brass,'metal',.027)
 }
 for(let j=0;j<=15;j++){
  let z=(j/15-.5)*(d-.179);
  cyl(g,0,0,z,.091,h,ink,'iron',8);
  for(let s of sides)cyl(g,0,s*(h*.5-.598),z,.121,.284,brass,'gold',8,1.129)
 }
 let b=group(g,0,0,d*.5);
 block(b,0,0,0,w*1.414,1.651,.129,ink,'enamel',.053);
 ring(b,0,0,.119,w*.624,.081,edge,'metal',18);
 emblem(b,0,0,.151,w*.867,trim,'gold','spark');
 return seal(g,{cut:true})
}
