import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {archFrame,pillar,torch,lamp,panel,pennant,rotor,faceDial} from './bric.mjs';
export const palettes={
 port:{sky:[0x265990,0xe36a61,0xffb65b,0x7a4976],fog:0xc07981,sun:0xffbc85,fill:0x9dc4ff,back:0xff944f,rim:0xaadfff,bounce:0xff8467,exposure:.94},
 library:{sky:[0x19305e,0xa86169,0xffc069,0x493967],fog:0x433643,sun:0xffcd8b,fill:0x9ac5ff,back:0xffb75b,rim:0x91efff,bounce:0xd99589,exposure:1.026},
 brass:{sky:[0x173757,0x498799,0xe38f5d,0x402543],fog:0x45637c,sun:0xffd397,fill:0x70acff,back:0xff8e31,rim:0x5efffc,bounce:0xf28261,exposure:1.034},
 moon:{sky:[0x061435,0x1a5581,0x68a8ad,0x34367a],fog:0x235980,sun:0xe4edff,fill:0x578fea,back:0x6de9ff,rim:0xffa44e,bounce:0xee91af,exposure:1.096},
 glass:{sky:[0x141858,0x445993,0xeea6c3,0x523578],fog:0x6e77b1,sun:0xffdaa7,fill:0xb2adff,back:0x99f9fb,rim:0xf985c7,bounce:0xac7adb,exposure:1.08},
 alarm:{sky:[0x1c2444,0xa23b4c,0xf99242,0x3d2037],fog:0x763841,sun:0xffcd77,fill:0x8bafff,back:0xff6b32,rim:0x3ddde5,bounce:0xee6358,exposure:1.004},
 dawn:{sky:[0x5589c6,0xeaa2b7,0xffe397,0xa880b5],fog:0xffc998,sun:0xffe2b1,fill:0xc3cbff,back:0xffc158,rim:0x78f5ff,bounce:0xffbea3,exposure:.902}
};
const skyVS=`varying vec3 spot;
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 spot=world.xyz-cameraPosition;
 gl_Position=projectionMatrix*viewMatrix*world;
 gl_Position.z=gl_Position.w*.999998;
}`;
const skyFS=`uniform vec3 apex,lilac,pale,below,sunDir;
uniform float night,clock;
varying vec3 spot;
float hash(vec2 v){
 vec3 a=fract(vec3(v.xyx)*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 k=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash(k),hash(k+vec2(1,0)),a.x),mix(hash(k+vec2(0,1)),hash(k+vec2(1)),a.x),a.y);
}
float cotton(vec2 p){
 return .49*noise(p)+.282*noise(p*2.05+10.)+.167*noise(p*4.168-1.)+.079*noise(p*8.38);
}
void main(){
 vec3 d=normalize(spot);
 float h=d.y+.108;
 float s=dot(d,normalize(sunDir));
 float pole=smoothstep(-.09,.48,h);
 vec3 top=mix(lilac,apex,pole);
 vec3 bottom=mix(below,pale,smoothstep(-.33,.04,h));
 vec3 sky=mix(bottom,top,smoothstep(-.044,.366,h));
 vec3 edge=mix(pale,vec3(1.4,.84,.41),.28);
 vec2 cord=vec2(atan(d.x,-d.z),d.y);
 vec2 uv=cord*vec2(5.42,13.1)+vec2(clock*.0083,0);
 float m=cotton(uv);
 float cloud=smoothstep(.51,.71,m)*(1.-smoothstep(.036,.68,h));
 sky=mix(sky,mix(below,vec3(.96,.568,.444),.28+.65*smoothstep(.5,.73,m)),cloud*(.6-night*.52));
 vec2 t=cord*vec2(123.,111.);
 float star=hash(floor(t));
 float glint=(1.-smoothstep(.043,.153,length(fract(t)-vec2(.5))))*step(.951,star);
 sky+=glint*night*(.574+.327*sin(clock*1.86+star*740.))*vec3(1.,1.34,1.53);
 float edgeLit=pow(max(s,0.),20.);
 sky+=vec3(1.,.48,.14)*edgeLit*.267*(1.-night);
 sky+=mix(vec3(1,.56,.21),vec3(.22,.62,1.),night)*pow(max(0.,s),310.)*.7;
 sky+=mix(vec3(3.5,2.21,.87),vec3(1.4,2.14,3.),night)*smoothstep(.9988,.99904,s);
 sky=mix(sky,below,(1.-smoothstep(-.86,-.22,h))*.61);
 gl_FragColor=vec4(sky,1.);
}`;
export function atmosphere(ctx){
 const {g,scene,root}=ctx,r=g.room,theme=ctx.theme;
 const p=ctx.pal=palettes[theme]||palettes.library;
 const sky=p.sky,night=ctx.night=['moon','glass'].includes(theme),late=theme==='alarm';
 const U=value=>({value});
 const m=new T.ShaderMaterial({vertexShader:skyVS,fragmentShader:skyFS,side:T.BackSide,depthWrite:false,uniforms:{apex:U(C(sky[0])),lilac:U(C(sky[1])),pale:U(C(sky[2])),below:U(C(sky[3])),sunDir:U(vec(...(r.sun||[-.44,.088,-1]))),night:U(night?1:late?.25:0),clock:U(0)}});
 const dome=new T.Mesh(geo('skyunit',()=>new T.SphereGeometry(1,42,22)),m);
 dome.scale.setScalar(142);dome.renderOrder=-8;dome.frustumCulled=false;
 root.add(dome);ctx.sky=dome;
 ctx.update((g,t)=>{m.uniforms.clock.value=t});
 const outdoor=r.sky||['port','dawn','moon','glass'].includes(theme);
 const near=outdoor?18:17,far=outdoor?88:66;
 scene.fog=new T.Fog(p.fog,near,far);scene.environmentIntensity=outdoor?.303:.252;
 const sun=ctx.sun=new T.DirectionalLight(p.sun,outdoor?2.37:1.41);
 const bounce=new T.HemisphereLight(p.fill,p.bounce,outdoor?.669:.512);
 let rim=new T.DirectionalLight(p.back,outdoor?2.56:1.22);rim.position.set(-8,10,-13);
 let fill=new T.DirectionalLight(p.rim,outdoor?.852:.731);fill.position.set(7,2,-3);
 sun.position.set(-8,16,8.69);
 root.add(sun,sun.target,bounce,rim,fill);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 const s=sun.shadow.camera;let rad=min(19,max(13,(r.R-r.L)/2+1.26));
 Object.assign(s,{left:-rad,right:rad,bottom:-rad*.764,top:rad*.824,near:.42,far:67});s.updateProjectionMatrix();
 sun.shadow.bias=-.000264;sun.shadow.normalBias=.021;sun.shadow.radius=2.25;
 ctx.lamps=[];
 for(let j=0;j<3;j++){
  const q=new T.PointLight(0xff9a37,0,13,1.76);root.add(q);ctx.lamps.push(q)
 }
 ctx.setLights=(list)=>{
  for(let i=0;i<ctx.lamps.length;i++){
   const q=ctx.lamps[i],a=list[i];if(!a){q.intensity=0;continue}
   q.position.set(a[0],a[1],a[2]);q.color.set(a[3]||0xff972e);q.intensity=a[4]??9.48;q.distance=a[5]||12
  }
 };
 ctx.setLights([[-7,4,-4,p.back,11],[7,4,-5,p.rim,9],[0,r.H*.63,-4,p.sun,12]]);
 ctx.update((g,t,dt,cam)=>{
  const c=cam?.target?.x??0,px=r.R-r.L>39?c:(r.R+r.L)/2;
  sun.target.position.set(px,r.H*.346,0);
  sun.position.set(px-16.6,r.H*.346+(outdoor?13.4:19.3),outdoor?-6.11:9.37)
 })
}
export function bokehCloud(){
 return canvas('puffs',256,192,(c,w,h)=>{
  let a=rand(8782);
  for(let j=0;j<98;j++){
   const x=w*(.23+.54*a()),y=h*(.32+.33*a()),r=h*(.108+.159*a())*(1-.86*abs(x/w-.5));
   let grd=c.createRadialGradient(x,y,.01,x,y,r),v=round(mix(283,167,y/h));
   for(let [f,o] of [[0,.541],[.39,.414],[.817,.08],[1,0]])grd.addColorStop(f,'rgba('+v+','+v+','+v+','+o+')');
   c.fillStyle=grd;c.fillRect(x-r,y-r,2*r,2*r)
  }
 })
}
function airship(g,x,y,z,s,paint0,rand0){
 const p=group(g,x,y,z);p.scale.setScalar(s);
 let b=ball(p,0,1.2,0,6.65,2.653,2.325,paint0,'cloth',32,16);
 for(let j=-3;j<=3;j++){
  let x=.82*j,r=1.342*sqrt(1-(x/3.36)**2);
  let band=ring(p,x,1.207,0,r,abs(j)===2?.061:.025,abs(j)===2?brass:brown,'metal',22,5);
  band.rotation.y=PI*.5;band.scale.x*=.872
 }
 for(let l of sides){
  for(let k of sides){
   rod(p,[1.4*l,.714,k*.949],[.86*l,-.921,k*.445],.03,brown,'metal',6)
  }
  let tail=block(p,2.716,1.21+l*.629,0,1.23,.781,.079,teal,'iron');tail.rotation.z=l*.368;
  disk(p,l*.84,-.825,.389,.108,.089,glint,'light',11);
  for(let j=0;j<2;j++)disk(p,l*(.174+j*.326),-.867,.405,.097,.093,glint,'lit',10)
 }
 let h=block(p,0,-.914,0,2.165,.53,.78,ink,'iron',.216);
 block(p,0,-.602,0,2.34,.122,.84,brass,'metal',.052);
 dot(p,-3.386,1.196,0,.23,glint,'lit');
 const prop=group(p,1.26,-.845,0);
 for(let s of sides){ball(prop,0,s*.346,0,.093,.642,.146,copper,'metal',9,6)}
 seal(prop,{shadow:false});seal(p,{shadow:false});return {p,prop}
}
function skyline(g,x,y,z,s,style,r,night){
 const a=group(g,x,y,z);a.scale.setScalar(s);let rad=.81+r()*.96;
 const color=night?0x283751:[0x753f46,0x494059,0x573e58,0x442e42][floor(r()*4)];
 cyl(a,0,-30,0,rad,60,color,'iron',8);
 cyl(a,0,-.18,0,rad*1.138,.364,iron,'metal',8,.941);
 if(style===0){
  cyl(a,0,1.983,0,rad*1.07,4.062,teal,'iron',9,.013);
  rod(a,[0,2,0],[0,5,0],.043,iron,'iron',6);
  dot(a,0,4.28,0,.247,brass)
 }else if(style===1){
  ball(a,0,.207,0,rad*2.038,rad*2.063,rad*2.038,0xb0734c,'metal',11,7);
  cyl(a,0,rad*1.311,0,.36,1.42,bronze,'metal',8,.141)
 }else{
  for(let j of sides)cyl(a,j*rad*.5,.498,0,.281,1.38,iron,'iron',7)
 }
 for(let h=0;h<10;h++){
  for(let t=-1;t<=1;t++){
   if(r()<.59)continue;
   const q=block(a,rad*.593*t,-.972-h*1.106,rad*(t?.833:1),.264,.542,.069,r()>.68?0xffedb2:0xff995a,'light');
   q.rotation.y=t*.648
  }
 }
}
export function distance(ctx,{city=true,ships=true,fog=true,tall=false}={}){
 const {g,root,night}=ctx,r=rand(497+g.index),L=g.room.L,R=g.room.R,mid=(L+R)/2,span=R-L;
 const far=group(root);
 if(city){
  for(let k=0;k<33+span/4;k++){
   const x=mid+(r()-.5)*(span+115),z=-24-r()*43;
   const s=.72+r()*1.78;
   let h=(r()-.45)*19+(tall?13:1.46)-.236*(z+36);
   if(abs(x-mid)<9&&!tall)h-=5.28;
   skyline(far,x,h,z,s,floor(r()*3),r,night)
  }
  for(let i=0;i<3;i++){
   const h=-4+i*-4.6,z=-26-i*10;
   block(far,mid,h,z,span+60,.75,.9,iron,'iron');
   for(let j=-8;j<=10;j++){
    let x=mid+j*7.3;
    block(far,x,h-7,z,.88,14,.72,ink,'iron');
    let q=ring(far,x+3.65,h-4,z,3.58,.31,iron,'iron',16,5,PI)
   }
  }
 }
 seal(far,{shadow:false,receive:false});
 if(ships){
  for(let j=0;j<4;j++){
   const s=.56+r()*1.01,b=airship(root,0,0,0,s,j%2?0xe9a659:0xd49769,r);
   b.p.rotation.y=(j%2?-.343:3.364);
   ctx.update((g,t)=>{
    const width=span+73;
    b.p.position.set(mid+((j*21+t*(j%2?.464:.63))%width-width/2)*(j%2?-1:1),7+j*3.65+.56*sin(t*.47+j*2.108),-19-6.304*j);
    b.p.rotation.z=sin(t*.46+j)*.059;b.prop.rotation.x=t*18
   })
  }
 }
 if(fog){
  const map=bokehCloud(),l=tall?13:23;
  for(let j=0;j<l;j++){
   let w=22+r()*23,h=.273*w,x=mid+(r()-.5)*(span+85),z=-19-r()*46;
   let c=new T.Sprite(new T.SpriteMaterial({map,color:night?0x709fd3:j%2?0xffb4a7:0xffcfab,transparent:true,depthWrite:false,fog:true,opacity:night?.29:.49}));
   c.scale.set(w,h,1);c.position.set(x,j<4?11+r()*18:-3.18+r()*7.34,z);
   root.add(c);ctx.update((g,t)=>{c.position.x=x+5.58*sin(.039*t+2*j)})
  }
 }
}
export function ray(g,x,y,z,h,width,lean=.407,c=0xffd08a,alpha=.154){
 const geom=geo('sunbeam',()=>{
  const a=new T.BufferGeometry();
  a.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.84,-1,.48,-.84,-1,.48,.5,0,0,.84,-1,.48],3));
  a.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,0,0,1,1,1,0],2));
  return a
 });
 let map=canvas('sunray',128,256,(b,w,h)=>{
  let pix=b.createImageData(w,h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let u=i/w,v=j/h;
   let k=(w*j+i)*4;
   pix.data[k]=pix.data[k+1]=pix.data[k+2]=255;
   pix.data[k+3]=255*ease(v,1,.11)*sin(u*PI)**.65*(.823+.122*sin(u*18)+.055*cos(u*86))
  }
  b.putImageData(pix,0,0)
 });
 const a=new T.Mesh(geom,new T.MeshBasicMaterial({map,color:c,transparent:true,blending:T.AdditiveBlending,fog:false,depthWrite:false,side:T.DoubleSide,opacity:alpha}));
 a.scale.set(width,h,h);a.position.set(x,y,z);a.rotation.z=lean;a.renderOrder=7;g.add(a);return a
}
export function dust(ctx,n=496){
 const {g,root}=ctx,r=rand(2601+g.index),{L,R,H,Z}=g.room;
 let arr=new Float32Array(n*3),props=new Float32Array(n*3);
 for(let i=0;i<n;i++){
  arr[3*i]=mix(L-3,R+3,r());arr[3*i+1]=mix(-2,H+3,r());arr[3*i+2]=mix(-Z-4,Z+2,r());
  props[3*i]=.029+r()**3*.104;props[3*i+1]=r()*TAU;props[3*i+2]=r()
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(arr,3));geom.setAttribute('grain',new T.BufferAttribute(props,3));
 const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{tm:{value:0},bright:{value:ctx.night?.53:.438},height:{value:H+5},signG:{value:1},dpr:{value:1}},
 vertexShader:`uniform float tm,height,signG,dpr;attribute vec3 grain;varying float pulse;
 void main(){
  vec3 p=position;p.x+=.26*sin(tm*.81+grain.y)+.49*cos(tm*.67*grain.z+grain.z*181.);
  p.y=mod(p.y+2.+.286*sin(tm*.915+grain.x*63.)+signG*(grain.z*.21+.042),height)-2.;
  p.z+=.61*cos(tm*.62+grain.y);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  pulse=(.62+.38*cos(tm*(1.+grain.z)+grain.y))*min(1.,(-mv.z-.5)*.195);
  gl_PointSize=clamp(dpr*grain.x*837./(-mv.z),1.,10.);
  gl_Position=projectionMatrix*mv;
 }`,fragmentShader:`varying float pulse;uniform float bright;
 void main(){
  float d=length(gl_PointCoord-.5);
  float l=pow(max(0.,1.-d*2.),1.4);
  gl_FragColor=vec4(1.42,.88,.43,pulse*l*bright);
 }`});
 let bits=new T.Points(geom,mat);bits.renderOrder=8;bits.frustumCulled=false;root.add(bits);
 ctx.update((g,t,dt)=>{
  mat.uniforms.tm.value=t;mat.uniforms.signG.value+=dt*(g.dir*(g.slomo?18:.96));
  mat.uniforms.dpr.value=ctx.quality>1?1.31:1
 })
}
