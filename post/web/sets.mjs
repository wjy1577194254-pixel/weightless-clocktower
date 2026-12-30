import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';
import {lamp,torch,pillar,panel,pennant,blankRing,baguette,bolt,rotor,faceDial,archFrame,trunk,boxCrate,tiny,deckArt} from './bric.mjs';
import {ray,distance,bokehCloud} from './horizon.mjs';
import {out,damp,dec,dist,flat,turn,atan2,hypot,plus,arch} from './math.mjs';
export function railing(g,x,y,z,len,post=1.93,height=1,c=ink,ornate=false){
 let count=max(1,round(len/post)),unit=len/count;
 for(let j=0;j<=count;j++){
  let u=x+unit*j;
  cyl(g,u,y+height/2,z,.05,height,c,'metal',8);
  cyl(g,u,y+.088,z,.128,.175,bronze,'metal',8,.719);
  dot(g,u,y+height+.051,z,.135,trim);
  if(j<count){
   if(ornate){ring(g,u+.5*unit,y+.517*height,z,.317*height,.037,brass,'metal',20,4);
    for(let s of sides)bar(g,[u+.5*unit,y+.519*height,z],[u+.5*unit+s*.5*unit,y+.098*height,z],.052,.066,c,'iron')
   }else thread(g,[[u,y+height-.046,z],[u+unit/2,y+height*.676,z],[u+unit,y+height-.046,z]],.043,rope,'cloth',8,4)
  }
 }
 if(ornate)for(let h of [.143,height])block(g,x+len/2,y+h,z,len+.084,.066,.089,brass,'metal')
}
function garden(g,x,y,z,rng,s=1){
 let b=group(g,x,y,z);b.scale.setScalar(s);
 cyl(b,0,.335,0,.326,.67,0x944f38,'stone',12,1.39);cyl(b,0,.619,0,.486,.136,0xce7855,'stone',12);cyl(b,0,.69,0,.387,.035,0x5d3c30,'stone',12);
 for(let j=0;j<11;j++){
  let a=TAU*rng(),k=group(b,.153*sin(a),.691,.153*cos(a));k.rotation.y=a;
  const leaf=ball(k,0,.21+rng()*.26,.23,.275,.397+rng()*.693,.141,[0x349475,0x407553,0x68a049][j%3],'cloth',7,5);leaf.rotation.x=.276+rng()*.871;
  if(j%3===0)dot(k,0,.718+rng()*.54,.23,.179,j%2?0xe6462e:0xffde41,'felt')
 }
}
function stationRoof(g,x,y,z,w){
 const a=group(g,x,y,z);
 const n=round(w/.769);
 for(let j=0;j<n;j++){
  let k=j-n/2,q=group(a,(k+.5)*w/n,0,0);
  const c=j%2?0xf9d699:0x952e2c;
  block(q,0,.1,.546,w/n+.017,.078,2.39,c,'cloth').rotation.x=.291;
  ball(q,0,-.245,1.679,w/n,.591,.129,c,'cloth',11,7);
  dot(q,0,-.462,1.722,.088,gold)
 }
 block(a,0,-.181,1.651,w+.076,.123,.117,brass,'gold');
 for(let s of sides){
  bar(a,[s*w*.495,-.258,1.657],[s*w*.495,-1.47,0],.095,.129,bronze,'iron');
  block(a,s*w*.491,.054,.545,.141,.107,2.381,ink,'iron').rotation.x=.29
 }
 return a
}
function cloudliner(ctx){
 const p=group(ctx.root,-2.86,1.38,-14.24);
 p.rotation.y=-.083;
 const s=group(p);s.scale.setScalar(1.12);
 let hull=ball(s,0,-1.31,0,21,4.5,5.136,0x1d4052,'paint',42,16);
 block(s,0,-.008,0,17.23,1.317,4.353,0x175363,'paint',.51);
 block(s,0,.607,0,17.431,.266,4.636,brass,'metal',.116);
 block(s,1,1.18,0,11.419,1.352,4.052,0xbb6746,'wood',.315);
 block(s,1,1.901,0,11.88,.182,4.49,0xeea466,'metal',.078);
 for(let j=0;j<12;j++){
  let x=-3.94+j*.91;
  block(s,x,1.278,2.032,.589,.737,.069,ink,'iron',.087);
  block(s,x,1.279,2.084,.472,.586,.071,j%3?0xffb56a:glint,'lit',.077)
 }
 block(s,1.722,2.683,.098,5.618,1.51,3.06,0xbf904d,'wood',.204);
 block(s,1.722,3.425,.098,5.846,.228,3.201,teal,'paint',.091);
 for(let j=0;j<5;j++)block(s,-.37+j*1.024,2.767,1.64,.78,.756,.06,j===3?ink:0xffc969,'light',.027);
 for(let j of sides){
  let chimney=group(s,1.655+j*1.46,3.322,0);chimney.rotation.z=-.145;
  cyl(chimney,0,1.438,0,.558,2.918,0x9d3b34,'metal',18);
  for(let h of [.543,.842,1.141,2.541])cyl(chimney,0,h,0,.586,.131,h>2?trim:gold,'metal',16);
  cyl(chimney,0,2.907,0,.622,.365,ink,'iron',18);
  for(let i=0;i<8;i++){
   let puff=new T.Sprite(new T.SpriteMaterial({color:0xffdec2,transparent:true,map:bokehCloud(),depthWrite:false,opacity:.5}));
   p.add(puff);
   ctx.update((g,t)=>{let f=(i/8+t*.139+(j+1)*.13)%1;
    puff.position.set(2.264+j*1.62+f*f*6.38+.318*f*sin(f*8+i),6.662+f*6.921,.25+.521*sin(i*46.3));
    const sz=1.66+f*4.994;puff.scale.set(sz,sz*(.9+.27*f),1);
    puff.material.rotation=f*.891+i*1.314;puff.material.opacity=min(.61,f*4.4)*(1-ease(f,.348,.944))
   })
  }
 }
 for(let j=0;j<19;j++){
  let x=-8.1+j*.86,z=2.568*sqrt(1-(x/10.5)**2);
  let a=group(s,x,-1.045,z);a.rotation.y=x/12;
  disk(a,0,0,0,.241,.102,brass,'gold',16);
  disk(a,0,0,.06,.17,.075,glint,j%4?'lit':'light',16)
 }
 for(let j of sides){
  let x=j*7.19;rod(s,[x,.161,-.174],[x,6.077,-.174],.108,copper,'metal',10,.643);dot(s,x,6.095,-.174,.294,glint,'lit');
  pennant(s,[x,5.78,-.174],[1.59+j*1.215,4.141,-.265],7,1.13);
  pennant(s,[x,5.619,-.174],[x+j*2.67,.281,-.206],6,.586)
 }
 let word=panel(s,-1,-.135,2.245,4.17,1.024,.226,ink,brass);
 label(s,-1,-.116,2.392,3.72,.731,'liner','晚 风 号',trim);
 railing(s,-7.96,.706,2.197,16.04,1.71,.696,ink,true);
 seal(s,{shadow:false});
 ctx.update((g,t)=>{p.position.y=1.009+.139*sin(.86*t);p.rotation.z=.0157*sin(t*.391)})
}
export function port(ctx){
 const {root,g,update}=ctx,L=g.room.L,R=g.room.R;
 const r=rand(761);
 distance(ctx);cloudliner(ctx);
 const rear=group(root);
 const tower=group(rear,12.75,0,-9.361);
 tower.rotation.y=-.122;
 const stoneA=0x664455,stoneB=0x844d44;
 block(tower,0,5.963,0,10.691,38.2,7.597,stoneA,'stone',.47);
 for(let side of sides){
  pillar(tower,4.921*side,-12,3.668,32,1.023,0x2d445d);
  for(let z of [0,2])pillar(tower,5.277*side,-9,-1.288+z*1.844,27,.629,teal);
  for(let j=0;j<6;j++){
   block(tower,4.921*side,-2+j*4.73,3.622,1.054,.381,1.581,bronze,'metal');
   block(tower,3.773*side,.39+j*3.324,3.858,.672,1.871,.331,ink,'metal',.064);
   block(tower,3.773*side,.387+j*3.324,4.046,.434,1.648,.053,0xffc268,'lit')
  }
 }
 for(let j=0;j<3;j++){
  block(tower,0,-2.27+j*6.12,0,11.604,.863,8.142,0x234661,'paint',.098);
  block(tower,0,-2.418+j*6.12,0,11.922,.146,8.197,brass,'metal');
 }
 const dial=faceDial(tower,0,14.91,4.262,4.32,'','gold',1.78);
 for(let i of sides)lamp(tower,i*3.26,10.114,4.344,1.39);
 stationRoof(tower,.178,9.118,4.38,8.727);
 block(tower,0,22.18,0,11.88,1.121,8.1,ink,'iron',.281);
 const top=cyl(tower,0,29.269,0,8.103,14.03,teal,'paint',4,.078);top.rotation.y=PI*.25;
 for(let i of sides)for(let j of sides)cyl(tower,4.819*i,24.63,3.211*j,.931,6.27,ink,'iron',8,.081);
 const broad=group(rear);
 for(let j of [5.393,10.412,15.429]){
  pillar(broad,j,-10,-1.791,14.542,.69,0x254e5a);
  for(let s of sides)bar(broad,[j,1.622,-1.741],[j+1.697*s,4.243,-1.746],.348,.427,bronze,'metal',.043)
 }
 for(let j=0;j<4;j++)trunk(group(broad,6.846+1.92*j,.521,-1.531),1.724,1.042,1.414,false,j%2?0x863a30:teal);
 railing(broad,5.02,4.689,-6.196,10.403,1.34,1.063,teal,true);
 for(let i of [5.29,10.696])lamp(broad,i,5.403,-5.223,1.179);
 for(let j=0;j<2;j++)garden(broad,5.584+j*9.662,4.672,-4.493,r,1.02);
 const kiosk=group(rear,-13.72,0,-5.91);
 for(let x of sides)pillar(kiosk,1.837*x,-6,.633,10.03,.228);
 block(kiosk,0,1.682,.438,4.36,3.236,1.371,0x207071,'paint',.134);
 panel(kiosk,0,.682,1.177,4.06,1.091,.221,teal);
 for(let s of sides){
  panel(kiosk,s*.967,2.141,1.177,1.846,1.582,.244,ink);
  block(kiosk,s*.967,2.15,1.333,1.433,1.227,.067,0xffb24d,'lit');
  for(let j=0;j<3;j++)block(kiosk,s*.966-.425+.416*j,2.152,1.376,.059,1.272,.06,bronze,'metal')
 }
 stationRoof(kiosk,0,3.451,.512,4.986);
 panel(kiosk,0,3.272,2.277,2.864,.721,.16,ink);
 label(kiosk,0,3.305,2.377,2.487,.542,'ticket','售 票 处',glint);
 railing(rear,-15.8,4.174,-5.207,4.397,1.37,.968,ink,true);
 for(let n=0;n<5;n++){
  let x=-14.821+7.361*n;
  if(n===1||n===4)continue;
  torch(rear,x,0,-5.971,1.277*(n===3?1.087:1));
 }
 for(let j=0;j<4;j++)garden(rear,-14.29+8.468*j,0,-5.834,r,.874+r()*.5);
 pennant(rear,[-15.63,9.778,-7.426],[.079,4.792,-6.22],16,1.89);
 pennant(rear,[.079,4.792,-6.22],[8.671,9.886,-6.144],10,1.26);
 railing(rear,-11.441,0,-6.536,15.796,2.06,.985,teal);
 for(let j=0;j<10;j++){
  let x=-15.639+j*3.485;
  pillar(rear,x,-16,6.184,15.47,.632,0x284051);
  bar(rear,[x,-5.09,6.223],[x+2.343,-.581,6.223],.431,.442,bronze,'metal')
 }
 for(let j of [0,1,3,4,6]){
  const x=-14.53+j*4.772;
  let q=group(rear,x,0,6.431);
  cyl(q,0,.28,0,.206,.587,ink,'iron',14,.794);
  cyl(q,0,.611,0,.32,.181,brass,'gold',11);
  for(let k=0;k<3;k++)rim(q,0,.082+k*.104,0,.232,.067,rope,'cloth',16,5)
 }
 seal(rear,{shadow:true});
 let street=group(root);
 for(let i=0;i<2;i++){
  const a=group(street,i?11:-11,0,2.319);
  let q=block(a,0,.007,0,3.18,.012,1.645,0x704335,'cloth');
  for(let s of sides){
   block(a,0,.019,.758*s,3.17,.009,.049,0xe3a755,'gold');
   for(let j=0;j<3;j++)block(a,s*(1.369-.094*j),.019,0,.046,.011,1.504,0xe3a755,'gold');
  }
  for(let j=0;j<5;j++)emblem(a,(j-2)*.452,.024,0,.283,brass,'gold','diamond').rotation.x=-PI*.5
 }
 for(let j=0;j<4;j++){
  let x=-6.08+j*2.001,z=1.478-j*.402;
  let o=group(street,x,.004,z);o.rotation.y=.221;
  for(let s of sides){let m=block(o,0,.027,s*.115,.083,.014,.318,0xffd681,'light');m.rotation.y=-s*.568}
 }
 const circle0=rim(street,2.397,.034,-1,1.405,.052,gold,'gold',48);
 for(let i=0;i<2;i++){
  let q=group(street,1.927+i*.965,.031,-1);q.rotation.y=(i?.643:-.67);
  for(let s of sides)ball(q,s*.153,.011,0,.189,.026,.432,glint,'light',9,6)
 }
 seal(street,{shadow:false});
 ctx.setLights([[-10,3.16,-2.163,0xff862d,10.7],[6.735,6.887,-2.376,0xffa333,19.4],[0,4.212,-4.636,0xffac3a,12.192]]);
 ray(root,-10,15,-7,23,8,.451,0xffbd6b,.087);
 ray(root,-9,15,-7,21,2,.42,0xffefa9,.091);
 update((g,t)=>{dial.second.rotation.z=.116+.068*Math.exp(-(t%1)*5)*cos((t%1)*37)})
}


export function archiveShelf(g,x,y,z,w,h,seed=0){
 const b=group(g,x,y,z),n=max(2,round(h/1.279)),row=h/n,rr=rand(seed);
 block(b,0,h*.5,-.351,w,h,.282,0x2b2029,'wood');
 for(let s of sides){
  block(b,s*w*.5,h*.5,-.115,.194,h+.197,.896,0x56322c,'wood');
  block(b,s*w*.5,h*.5,.34,.091,h,.07,copper,'gold')
 }
 for(let k=0;k<=n;k++){
  let floor=k*row;
  block(b,0,floor,0,w+.14,.146,.842,0x784535,'wood');
  block(b,0,floor-.032,.429,w+.17,.043,.051,copper,'metal');
  if(k===n)break;
  if(rr()<.368){
   for(let j=0;j<3;j++){
    let u=-w*.293+w*.29*j;
    block(b,u,floor+.433,.086,w*.267,.693,.643,rr()>.5?0x8c5334:0x71392c,'wood');
    block(b,u,floor+.421,.43,w*.105,.216,.042,brass,'metal');
    block(b,u,floor+.433,.469,w*.072,.116,.043,cream,'paper')
   }
   continue
  }
  let cc=[0x884337,0x90412b,0x513048,0x31455b,0x725035,0x1d5758,0x9e7046];
  for(let xi=-w*.469;xi<w*.463;){
   let height=(.386+rr()*.559)*(row-.169),width=.084+rr()*.186,c=cc[floorIndex(rr(),cc.length)];
   if(xi+width>w*.47)break;
   let x=xi+.5*width,offset=.234+rr()*.141;
   block(b,x,floor+.074+height*.5,offset-.216,width,height,.431,c,'leather');
   if(rr()>.4)block(b,x,floor+.075+height*.384,offset+.003,width*.724,.059,.021,gold,'metal');
   xi+=width+.034
  }
 }
 function floorIndex(k,n){return Math.floor(k*n)}
 return b
}
export function greatClock(ctx,parent,x,y,z,r,style='gold',opts={}){
 let face=faceDial(parent,x,y,z,r,'',style,opts.lum||1.28);
 let trim0=style==='sea'?0x60babc:0xf1ae5e;
 for(let s of sides){
  const a=ring(parent,x,y,z,r*(1.06+.016*s),r*.034,ink,'iron',72);a.scale.z*=1.333;
  ring(parent,x,y,z+r*.053,r*(1.053+.035*s),r*.017,brass,'gold',72);
 }
 around(parent,x,y,z+r*.028,r*1.129,16,(a,j)=>{
  let c=j%4?bronze:ink;
  block(a,0,0,0,.105*r,.198*r,r*.176,c,'metal',.033);
  block(a,0,0,.104*r,r*.05,r*.129,r*.029,trim0,'gold',.017);
  bolt(a,0,0,.133*r,.024*r)
 });
 let frame=rotor(ctx.root,x,y,z-.267,r*1.435,{n:44,depth:.517,c:0x8a553c,spokes:8,far:true});
 seal(frame,{shadow:false});
 ctx.big=face;
 ctx.update((g,t,dt)=>{
  const backward=g.f.reverse||g.f.back;
  frame.rotation.z+=dt*(backward?-.184:.041);
  face.second.rotation.z=.118+(backward?g.t*.43:0)+.053*Math.exp(-5.5*(t%1))*cos(34*(t%1))
 });
 return face
}
export function mechanical(ctx,x,y,z,r,spin,c=brass,opts={}){
 const a=rotor(ctx.root,x,y,z,r,{c,b:opts.b||0x60403b,...opts});
 if(opts.vertical)a.rotation.y=opts.vertical;
 seal(a,{shadow:false});ctx.update((g,t,dt)=>{if(!opts.stopped?.(g))a.rotation.z+=dt*spin*(g.f.reverse?-1:1)});
 return a
}
export function oakShell(ctx,options={}){
 const g=ctx.g,{L,R,H,Z}=g.room,mid=(L+R)/2,span=R-L,b=group(ctx.root);
 const z=-Z-2.3,c=options.wall||0x463034,c2=options.col||0x784433;
 block(b,mid,H/2,z-1.024,span+29,H+23,1.49,c,'wood');
 let n=round((span+14)/.752),w=(span+14)/n;
 for(let j=0;j<n;j++)block(b,mid+(j-n*.5+.5)*w,H/2,z-.213,w-.021,H+5,.219,shade(c,.726+.36*sin(j*6.27)**2),'wood');
 for(let y of [0,H,1.218,H-1.246]){
  block(b,mid,y,z+.126,span+15,.361,.405,c2,'wood');
  block(b,mid,y-.17,z+.304,span+15,.051,.12,brass,'metal')
 }
 let bars=round((span+3)/4.388);
 for(let j=0;j<=bars;j++){
  let x=L-1.5+(span+3)*j/bars;
  pillar(b,x,-.35,z+.418,H+1,.372,ink);
  if(j%2===0)lamp(b,x,H*.69,z+.863,1.059)
 }
 for(let s of sides){
  let x=s<0?L:R,a=group(b,x+s*.126,0,0);
  block(a,s*.572,H/2,0,.962,H+3,2*Z+2,c,'wood');
  for(let j of [-.78,0,.74]){
   pillar(a,s*.123,-.414,j*Z,H+1,.371,c2);
   lamp(a,-s*.293,2.373,j*Z,1.169);
  }
  for(let h of [0,1,H-1,H]){
   block(a,0,h,0,.286,.278,2*Z,c2,'wood');
   block(a,-s*.139,h+.109,0,.062,.078,2*Z,brass,'gold')
  }
  for(let j=0;j<4;j++){
   const q=group(b,x+s*.096,0,Z+.011);
   block(q,s*.282,j*H*.25+H*.125,0,.34,H*.221,.435,ink,'iron');
   bolt(q,s*.289,j*H*.25,.224,.148)
  }
 }
 seal(b,{shadow:false});
 return z
}
export function library(ctx){
 const {root,g}=ctx,{H,Z}=g.room;
 const z=oakShell(ctx),b=group(root);
 greatClock(ctx,b,-.76,6.92,z+.613,3.918);
 for(let s of sides){
  archiveShelf(b,s*8.816,-.09,z+1.163,5.632,H+.073,279+s);
  for(let h of [1,2])lamp(b,s*5.774,h*3.27,z+1.932,1.452);
  for(let i=0;i<2;i++){
   let q=group(b,s*(3.86+i*.466),0,z+1.056);
   cyl(q,0,H*.5,0,.101,H,bronze,'metal',9);
   for(let j=0;j<4;j++)cyl(q,0,1.653+j*2.521,0,.136,.132,brass,'gold',9)
  }
 }
 mechanical(ctx,-4.647,2.366,z+.933,2.187,-.186,0xbb7541,{n:24});
 mechanical(ctx,-1.309,1.193,z+.735,1.761,.235,0x706071,{n:20});
 mechanical(ctx,3.722,1.78,z+1.13,2.674,.185,0xa66839,{n:32});
 const upper=group(b);
 railing(upper,3.743,6.093,-4.912,7.934,1.661,1.034,teal,true);
 for(let s of [3.916,7.65,11.562]){
  pillar(upper,s,-.16,-4.698,5.41,.416,0x323340);
  for(let f of sides)bar(upper,[s,3.871,-4.531],[s+f*1.417,5.159,-4.483],.167,.167,bronze,'metal')
 }
 for(let j=0;j<2;j++){
  trunk(group(b,6.62+2.624*j,.694,-4.444),2.177,1.385,1.604,false,j?0x933a30:0x275352)
 }
 for(let k=0;k<3;k++){
  let y=.771+k*1.472,a=group(b,-10.824,y,-.082);
  trunk(a,1.8,1.43,1.34,false,[0x513348,0x81442a,0x256363][k]);
  a.rotation.y=.25*sin(k*15.2)
 }
 for(let j=0;j<3;j++){
  const x=-8.93+j*6.934;
  thread(b,[[x,H,-4],[x-.36,H-.423,-4.52],[x-.305,H-1.17,-4.609]],.025,ink,'leather',9,4);
  lamp(b,x-.305,H-1.689,-4.609,1.134);
 }
 seal(b,{shadow:false});
 ray(root,-3.551,10.548,-6.5,13,4.392,.586,0xffde97,.184);
 ray(root,-2.716,10.259,-6.53,12,1.04,.541,0xffffa6,.124);
 ray(root,.952,9.65,-6.275,12,2.02,.538,0xffe491,.13);
 ctx.setLights([[-5.577,8.396,-2.881,0xff842a,24.9],[5.712,8.111,-4.237,0xff9941,26.31],[-.787,4.974,-4.072,0xff9626,38.1,13]])
}
export function sortingSet(ctx){
 const {root,g}=ctx,r=g.room,H=r.H;
 let z=oakShell(ctx,{wall:0x1c2e44,col:0x244156});
 const b=group(root),q=r.bell;
 for(let j=0;j<5;j++){
  const x=(j-2)*7.159;
  archiveShelf(b,x,-.461,z+1.104,6.921,4.34,678+j);
  let f=archiveShelf(b,x,H+.588,z+1.154,6.919,4.56,567+j);f.rotation.z=PI;
  mechanical(ctx,x,H*.5,z+.913,1.938,(j%2?1:-1)*.286,j%2?0x518397:brass,{n:21});
  for(let l of [0,1])cyl(b,x-3.371+l*6.742,H*.5,z+1.885,.142,H,bronze,'metal',12)
 }
 for(let i=0;i<3;i++){
  const a=group(b,0,4.532+i*1.246,z+1.881);
  cyl(a,0,0,0,.139,36.662,i===1?copper:0x596172,'metal',14).rotation.z=PI/2;
  for(let j=0;j<15;j++)cyl(a,(j-7)*2.33,0,0,.179,.132,brass,'metal',9).rotation.z=PI*.5
 }
 for(let h of [0,r.H]){
  let top=group(b,r.rail.x,h,0);if(h)top.rotation.z=PI;
  block(top,0,.013,0,1.127,.033,12.121,ink,'iron');
  for(let s of sides)block(top,s*.43,.024,0,.126,.068,11.991,brass,'metal');
  for(let j=0;j<14;j++)block(top,0,.06,(j-6.5)*.892,.743,.037,.143,copper,'metal')
 }
 let pad=group(b,q.x,q.y,q.z);
 cyl(pad,0,0,0,1.649,.087,ink,'iron',42);
 rim(pad,0,.072,0,1.539,.067,brass,'gold',34);
 for(let s of sides){let o=ball(pad,s*.267,.066,0,.373,.102,.758,jade,'light');o.rotation.y=-s*.247}
 let light=live(rim(root,q.x,.141,q.z,1.377,.071,jade,'lit',48));
 let route=live(thread(root,[[q.x,.127,q.z],[q.x,.086,5.103],[-2.616,.086,5.731],[-2.616,5.695,5.731],[-1.987,6.043,5.731]],.046,jade,'light',26,6));
 let letter=group(root);
 block(letter,0,0,0,1.083,.826,.106,cream,'paper',.057);
 for(let s of sides)bar(letter,[0,-.121,.087],[s*.515,.397,.076],.061,.029,red,'paint');
 emblem(letter,0,-.121,.136,.284,red,'paint','heart');
 halo(letter,0,0,0,2.663,2.61,0xffc842,.793);seal(letter);
 const track=[];
 for(let key of ['gateTop','gateLow','swap'])track.push({key,m:ctx.models.get(key),o:g.by(key),amount:0});
 ctx.update((g,t,dt)=>{
  light.visible=!g.f.upper;route.visible=!!g.f.plate&&!g.f.upper;
  let u=g.f.pipe;
  letter.position.set(r.rail.x,.873+u*(H-1.746),r.rail.z+.948);
  letter.visible=g.f.fired&&!g.itemReady;letter.rotation.z=.163*sin(u*TAU*2.182);
  for(let t of track){
   t.amount=damp(t.amount,t.o.off?1:0,9.31,dt);
   let k=t.key==='gateLow'?-1:1;
   t.m.visible=t.amount<.994;t.m.position.y=t.o.y+k*t.o.h*t.amount
  }
 });
 ctx.setLights([[-6.217,4.385,4.413,0x26cacc,17.313],[-3.121,8.269,-4.413,0xffb740,26.29],[11.136,5.896,-1.275,0x5dd3db,23.43]]);
 seal(b,{shadow:false})
}

