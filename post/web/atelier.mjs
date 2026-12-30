// The miniature workshop. The scene builders use metre-sized pieces, then bake
// all rigid parts together with their own normals, shading, paint and UVs.
import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {canvasTex} from './vendor/kit.js';
import {V,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,rand,round,floor,sides,side} from './math.mjs';
export {T,canvasTex,sides,side,rand,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor};
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),toV=p=>vec(p.x,p.y,p.z);
export const C=(v=0xffffff)=>new T.Color(v),blend=(c,d,u)=>C(c).lerp(C(d),u).getHex(),shade=(c,u)=>C(c).multiplyScalar(u).getHex();
export const gold=0xf3b65b,trim=0xffdd8c,brass=0xe1a253,copper=0xcd7347,bronze=0x8e4d32,
 ink=0x182236,coal=0x1b1d28,iron=0x33425b,teal=0x166466,turq=0x1ad9c0,red=0xc23931,oak=0xab6041,rope=0xe3b674,
 brown=0x713b2c,leather=0x80382c,maroon=0x591e27,cream=0xffedcc,glint=0xffeea7,jade=0x6fffdc;
export const colors=[0xff8a20,0x16dfc9],pales=[0xffe093,0xa6fff1],foils=[0xd4421e,0x007472];
export const fonts='"STSong","Songti SC","Kaiti SC",serif',sans='"PingFang SC",system-ui,sans-serif';
export const screen={p:[{value:vec(0,0,10)},{value:vec(0,0,10)}],time:{value:0},enable:{value:0}};
const Y=vec(0,1,0);
const geos=new Map(),paints=new Map(),tex=new Map(),mattes=new Map();
export function geo(name,gen){
 if(!geos.has(name)){let g=gen();g.userData.basics=true;geos.set(name,g)}
 return geos.get(name)
}
export function texture(name,create){
 if(!tex.has(name)){
  let t=create();t.userData.basic=true;tex.set(name,t)
 }
 return tex.get(name)
}
export function canvas(key,w,h,draw,opts={}){
 return texture(key,()=>canvasTex(w,h,draw,{srgb:true,aniso:4,...opts}))
}
export function fibre(name){
 const grain=name==='wood'||name==='bark',vel=name==='felt'||name==='cloth',stone=name==='stone',paper=name==='paper';
 return texture('atelier/'+name,()=>{
  const n=grain?512:256,h=256,a=document.createElement('canvas');a.width=n;a.height=h;
  let b=a.getContext('2d'),pix=b.createImageData(n,h),d=pix.data,r=rand(9471);
  const layers=Array.from({length:8},(_,i)=>{let w=2<<i,h=2<<i;return {w,h,seeds:Float32Array.from({length:w*h},()=>r()-.5)}});
  function noise(u,v,i){
   let {w,h,seeds:s}=layers[i],x=u*w+400*w,y=v*h+400*h,X=floor(x),Y=floor(y),xp=smooth(x-X),yp=smooth(y-Y),x1=X%w,x2=(X+1)%w,y1=(Y%h)*w,y2=((Y+1)%h)*w;
   return mix(mix(s[x1+y1],s[x2+y1],xp),mix(s[x1+y2],s[x2+y2],xp),yp)
  }
  for(let j=0;j<h;j++)for(let i=0;i<n;i++){
   let u=i/n,v=j/h,base=noise(u,v,1),mid=noise(u,v,3),hi=noise(u,v,6),dust=r()-.5,lum;
   if(grain){
    let g=v+.037*base+.019*noise(u,v,2)+.0015*mid;
    let t=sin(g*PI*32+noise(u,v,2)*2.2),val=sin(PI*172*g+2.4*noise(u,v,4));
    let grain=sin(TAU*g*32+2.2*mid+1.3*base);
    lum=226+37*base-19*max(t,0)**12+8*grain+5*val+22*noise(u*.125+.12,g*2,5)*sin(PI*u)+9*dust+8*hi-14*ease(t,.6,.96)*ease(val,.1,.82)
   }else if(vel){
    const t=((floor(i/3)+floor(j/3))&1)?cos(PI*i*.68):cos(PI*j*.68);
    lum=227+12*t+40*dust+18*hi+24*mid+13*base
   }else if(stone)lum=213+34*base+26*mid+35*hi+21*noise(u,v,4)+31*dust;
   else if(paper)lum=238+13*mid+17*hi+18*dust+12*base;
   else lum=235+17*base+9*mid+10*hi+12*dust+7*noise(u*.16,gWrap(v),7);
   const k=(j*n+i)*4;
   d[k]=lum;d[k+1]=lum-(grain?4:0);d[k+2]=lum-(grain?11:0);d[k+3]=255
  }
  function gWrap(x){return x}
  b.putImageData(pix,0,0);
  const t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  if(vel)t.repeat.set(2,1.5);if(stone)t.repeat.set(2,2);return t
 })
}
function cutaway(m){
 m.customProgramCacheKey=()=>'lookthrough';
 m.onBeforeCompile=sh=>{
  sh.uniforms.orange=screen.p[0];sh.uniforms.mint=screen.p[1];sh.uniforms.vision=screen.enable;
  sh.vertexShader='varying vec3 bellView;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nbellView=mvPosition.xyz;');
  sh.fragmentShader='varying vec3 bellView;\nuniform vec3 orange,mint;\nuniform float vision;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(vision>.02){
     float r=12.;
     if(bellView.z>orange.z+.28&&orange.z<0.)r=min(r,length(bellView.xy*orange.z/bellView.z-orange.xy));
     if(bellView.z>mint.z+.28&&mint.z<0.)r=min(r,length(bellView.xy*mint.z/bellView.z-mint.xy));
     if(r<1.9 && fract(dot(mod(floor(gl_FragCoord.xy),4.),vec2(.3125,.4375)))>smoothstep(.58,1.9,r))discard;
    }`)
 }
}
export function paint(name='clay',vertex=false){
 if(name?.isMaterial)return name;
 const k=name+(vertex?'+':'');if(paints.has(k))return paints.get(k);
 const raw=name.split(':')[0];
 let m;
 if(['light','lit','lamp','spark','flat','haze'].includes(raw)){
  m=new T.MeshBasicMaterial({fog:!['lamp','spark'].includes(raw),vertexColors:vertex});
  const lum=({light:1.49,lit:2.9,lamp:4.73,spark:8.76,flat:1,haze:.73})[raw];
  m.color.multiplyScalar(lum)
 }else{
  const [roughness=.6,metalness=.04]=({
   gold:[.26,.8],metal:[.374,.69],iron:[.48,.52],paint:[.34,.19],enamel:[.197,.18],rubber:[.84,.05],
   wood:[.586,.05],bark:[.79,.02],paper:[.82,0],felt:[.94,.008],cloth:[.727,.005],leather:[.478,.084],
   glass:[.172,.36],stone:[.86,.07],fur:[.94,0],eye:[.143,.11],skin:[.81,.01]
  })[raw]||[];
  let map=null,bump=null;
  if(['wood','bark','felt','cloth','stone','paper'].includes(raw))map=fibre(raw);
  if(['gold','metal','iron','leather'].includes(raw))map=fibre('metal');
  if(['felt','cloth','stone','wood'].includes(raw))bump=map;
  m=new T.MeshStandardMaterial({roughness,metalness,vertexColors:vertex,map,bumpMap:bump,bumpScale:bump?(raw==='felt'?.066:raw==='wood'?.077:.042):.02});
  if(['fur','skin','felt'].includes(raw)){
   m.customProgramCacheKey=()=>'fuzz';
   m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float fuzz=1.-abs(dot(normal,normalize(vViewPosition)));
     outgoingLight+=diffuseColor.rgb*.14+vec3(.69,.47,.25)*pow(fuzz,3.2);
     #include <opaque_fragment>`)
   }
  }
  if(raw==='glass'){m.envMapIntensity=1.4}
 }
 if(name.includes(':cut'))cutaway(m);
 m.name=k;m.userData.basic=true;paints.set(k,m);return m
}
export function group(parent,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent?.add(o);return o
}
export function part(g,shape,x,y,z,c,mat='clay'){
 let p=paint(mat);
 const m=new T.Mesh(shape,p);
 if(c!=null&&!mat?.isMaterial){m.userData.dye=c;m.userData.finish=mat}
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=!p.isMeshBasicMaterial;
 g?.add(m);return m
}
// Colourize a single mesh when it needs to stay independent.
export function live(m){
 if(m.userData.dye==null)return m;
 const n=m.userData.finish,k=n+'@'+m.userData.dye;
 if(!mattes.has(k)){
  const a=paint(n),q=a.clone();q.color.multiply(C(m.userData.dye));q.userData.basic=true;
  if(n.includes(':cut'))cutaway(q);mattes.set(k,q)
 }
 m.material=mattes.get(k);delete m.userData.dye;return m
}
export function block(g,x,y,z,w,h,d,c,mat='clay',edge=0,steps=1){
 const k='cube/'+w+'/'+h+'/'+d+'/'+edge+'/'+steps;
 if(edge&&min(w,h,d)>.001){
  let geo0=geo(k,()=>new RoundedBoxGeometry(w,h,d,steps,min(w*.495,h*.495,d*.495,edge)));
  return part(g,geo0,x,y,z,c,mat)
 }
 let m=part(g,geo('box',()=>new T.BoxGeometry()),x,y,z,c,mat);m.scale.set(w,h,d);return m
}
export function ball(g,x,y,z,w,h,d,c,mat='clay',s=14,t=10){
 const m=part(g,geo('uv/'+s+'/'+t,()=>new T.SphereGeometry(.5,s,t)),x,y,z,c,mat);
 m.scale.set(w,h,d);return m
}
export const dot=(g,x,y,z,s,c,mat='gold')=>ball(g,x,y,z,s,s,s,c,mat,8,5);
export function cyl(g,x,y,z,r,h,c,mat='metal',n=24,rt=1,open=false){
 let m=part(g,geo('cy/'+n+'/'+rt+'/'+open,()=>new T.CylinderGeometry(rt,1,1,n,1,open)),x,y,z,c,mat);
 m.scale.set(r,h,r);return m
}
export function disk(g,x,y,z,r,h,c,mat='metal',n=28,rt=1){
 let m=cyl(g,x,y,z,r,h,c,mat,n,rt);m.rotation.x=PI*.5;return m
}
export function ring(g,x,y,z,r,t,c,mat='gold',n=36,k=6,a=TAU){
 let ratio=round(t/r*10000)/10000;
 let m=part(g,geo('hoop/'+ratio+'/'+n+'/'+k+'/'+a,()=>new T.TorusGeometry(1,ratio,k,n,a)),x,y,z,c,mat);m.scale.setScalar(r);return m
}
export function rim(g,x,y,z,r,t,c,mat='gold',n=36,k=6,a=TAU){
 const m=ring(g,x,y,z,r,t,c,mat,n,k,a);m.rotation.x=-PI*.5;return m
}
export function rod(g,p,q,r,c,mat='metal',n=10,rt=1){
 let a=Array.isArray(p)?vec(...p):toV(p),b=Array.isArray(q)?vec(...q):toV(q);
 let v=b.clone().sub(a),h=v.length(),mid=a.lerp(b,.5);
 let u=cyl(g,mid.x,mid.y,mid.z,r,max(.00001,h),c,mat,n,rt);u.quaternion.setFromUnitVectors(Y,v.normalize());return u
}
export function bar(g,p,q,w,d,c,mat='metal',edge=0){
 let a=Array.isArray(p)?vec(...p):toV(p),b=Array.isArray(q)?vec(...q):toV(q);
 let v=b.clone().sub(a),h=v.length(),mid=a.lerp(b,.5);
 let u=block(g,mid.x,mid.y,mid.z,w,max(.00001,h),d,c,mat,edge);u.quaternion.setFromUnitVectors(Y,v.normalize());return u
}
export function thread(g,coords,r,c,mat='metal',seg=20,n=6,loop=false){
 let points=coords.map(a=>Array.isArray(a)?vec(...a):toV(a));
 let path=new T.CatmullRomCurve3(points,loop,'catmullrom',.46);
 return part(g,new T.TubeGeometry(path,seg,r,n,loop),0,0,0,c,mat)
}
export function extrude(g,p,h,bevel=.015,steps=1,curves=8){
 const a=new T.ExtrudeGeometry(p,{depth:h,steps:1,curveSegments:curves,bevelEnabled:!!bevel,bevelSize:bevel,bevelSegments:steps,bevelThickness:bevel});
 a.translate(0,0,-.5*h);return a
}
export function emblem(g,x,y,z,s,c,mat='metal',kind='star'){
 let m=part(g,geo('emblem/'+kind,()=>{
  let f=new T.Shape();
  if(kind==='heart'){f.moveTo(0,-.53);f.bezierCurveTo(-1,.225,-.35,.777,0,.264);f.bezierCurveTo(.35,.777,1,.225,0,-.53)}
  else if(kind==='wing'){f.moveTo(-.57,.195);f.quadraticCurveTo(.27,.34,.62,-.19);f.quadraticCurveTo(.18,-.09,-.38,-.04);f.closePath()}
  else{
   let n=kind==='star'?5:kind==='diamond'?2:kind==='cog'?9:4;
   for(let i=0;i<=n*2;i++){
    let a=i*PI/n,r=i%2?(n===2?.25:n===9?.41:n===4?.164:.255):.5;
    f[i?'lineTo':'moveTo'](sin(a)*r,cos(a)*r)
   }
  }
  return extrude(null,f,.084,.022,2)
 }),x,y,z,c,mat);m.scale.setScalar(s);return m
}
export function lathe(g,pts,c,mat='gold',n=28){
 let m=part(g,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n),0,0,0,c,mat);return m
}
export function pane(g,x,y,z,w,h,material){
 let m=part(g,geo('plane',()=>new T.PlaneGeometry(1,1)),x,y,z,null,material);
 m.scale.set(w,h,1);return m
}
export function repeat(n,fn){for(let i=0;i<n;i++)fn(i,i/n*TAU)}
export function around(g,x,y,z,r,n,fn,offset=0){
 for(let i=0;i<n;i++){let a=i*TAU/n+offset,o=group(g,x+r*sin(a),y+r*cos(a),z);o.rotation.z=-a;fn(o,i,a)}
}
export function face(g,x,y,z,r,n,fn,offset=0){
 for(let i=0;i<n;i++){let a=i*TAU/n+offset,o=group(g,x+r*sin(a),y,z+r*cos(a));o.rotation.y=a;fn(o,i,a)}
}

export function fixed(o){o.userData.rigid=true;return o}
export function still(g,shadow=false){g.traverse(m=>{if(m.isMesh)m.castShadow=shadow});return g}
export function seal(root,options={}){
 // Collapse rigid decorative geometry. Preserve the transforms of the clock hands,
 // hinges, puppet joints, textured labels and lights.
 root.updateWorldMatrix(true,true);
 const groups=new Map(),leaves=[],parents=[],keep=[];
 const inv=root.matrixWorld.clone().invert();
 const visit=p=>{
  if(p.userData.rigid){return}
  if(p.isMesh&&p.userData.dye!=null&&p.geometry?.attributes.position){
   const mat=options.cut&&!p.material.isMeshBasicMaterial?p.userData.finish+':cut':p.userData.finish;
   const cast=!!(options.shadow??p.castShadow)&&!p.material.isMeshBasicMaterial;
   const recv=!!(options.receive??p.receiveShadow)&&!p.material.isMeshBasicMaterial;
   const key=mat+cast+recv;
   let a=groups.get(key);if(!a){a={list:[],n:0,ix:0,cast,recv,mat};groups.set(key,a)}
   a.n+=p.geometry.attributes.position.count;a.ix+=p.geometry.index?.count||p.geometry.attributes.position.count;
   a.list.push(p);leaves.push(p)
  }else if(p.isGroup){parents.push(p)}
  for(const q of p.children)visit(q)
 };
 for(let p of root.children)visit(p);
 const mat4=new T.Matrix4(),nor=new T.Matrix3(),v=vec(),base=C();
 for(const {list,n,ix,cast,recv,mat} of groups.values()){
  let pos=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3),uv=new Float32Array(n*2),idx=n>65535?new Uint32Array(ix):new Uint16Array(ix),p=0,k=0;
  for(const o of list){
   const ge=o.geometry,attrs=ge.attributes;
   mat4.multiplyMatrices(inv,o.matrixWorld);nor.getNormalMatrix(mat4);
   base.set(o.userData.dye);
   const start=p,occl=o.userData.shade??1;
   for(let i=0;i<attrs.position.count;i++,p++){
    v.fromBufferAttribute(attrs.position,i).applyMatrix4(mat4).toArray(pos,3*p);
    v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(nor).toArray(normal,3*p);
    let shade=occl;
    if(options.gradient)shade*=options.gradient(pos[3*p],pos[3*p+1],pos[3*p+2],v);
    color[3*p]=base.r*shade*(attrs.color?.getX(i)??1);color[3*p+1]=base.g*shade*(attrs.color?.getY(i)??1);color[3*p+2]=base.b*shade*(attrs.color?.getZ(i)??1);
    if(attrs.uv){uv[p*2]=attrs.uv.getX(i);uv[p*2+1]=attrs.uv.getY(i)}
   }
   if(ge.index){let a=ge.index.array;for(let j=0;j<a.length;j++)idx[k++]=a[j]+start}
   else for(let j=start;j<p;j++)idx[k++]=j;
   if(mat4.determinant()<0)for(let o0=k-(ge.index?.count||attrs.position.count);o0<k;o0+=3){const tmp=idx[o0];idx[o0]=idx[o0+1];idx[o0+1]=tmp}
   if(!ge.userData.basics)ge.dispose()
  }
  const q=new T.BufferGeometry();
  for(let [a,b,s]of [['position',pos,3],['normal',normal,3],['color',color,3],['uv',uv,2]])q.setAttribute(a,new T.BufferAttribute(b,s));
  q.setIndex(new T.BufferAttribute(idx,1));
  q.computeBoundingSphere();let m=new T.Mesh(q,paint(mat,true));m.castShadow=cast;m.receiveShadow=recv;root.add(m)
 }
 for(const m of leaves)m.removeFromParent();
 for(let p of parents.reverse())if(!p.children.length)p.removeFromParent();
 return fixed(root)
}
export function discard(root){
 if(!root)return;
 let done=new Set();
 root.traverse(m=>{
  if(m.geometry&&!m.geometry.userData.basics&&!m.isSprite&&!done.has(m.geometry)){done.add(m.geometry);m.geometry.dispose()}
  if(m.material&&!m.material.userData.basic&&!done.has(m.material)){done.add(m.material);if(m.material.map&&!m.material.map.userData.basic)m.material.map.dispose();m.material.dispose()}
  if(m.isLight)m.dispose?.()
 });
 root.removeFromParent();root.clear()
}
export function haloTex(){
 return canvas('halo',128,128,(c,w,h)=>{
   const grd=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
   for(const [v,a]of [[0,1],[.069,.75],[.18,.46],[.38,.212],[.67,.057],[1,0]])grd.addColorStop(v,'rgba(255,255,255,'+a+')');
   c.fillStyle=grd;c.fillRect(0,0,w,h)
 })
}
export function halo(g,x,y,z,w,h=w,c=0xffa647,alpha=.45,front=false){
 const s=new T.Sprite(new T.SpriteMaterial({map:haloTex(),color:c,opacity:alpha,transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:!front,fog:false}));
 s.scale.set(w,h,1);s.position.set(x,y,z);s.renderOrder=front?58:10;g.add(s);return s
}
export function shadeDisk(g,x,y,z,w,d,opacity=.65,col=0x160b16){
 let t=canvas('ao',96,96,(c,w,h)=>{
  let grd=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
  for(let [t,a] of [[0,1],[.26,.88],[.61,.45],[.9,.065],[1,0]])grd.addColorStop(t,'rgba(255,255,255,'+a+')');
  c.fillStyle=grd;c.fillRect(0,0,w,h)
 });
 let m=pane(g,x,y,z,w,d,new T.MeshBasicMaterial({color:col,map:t,transparent:true,opacity,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1.2}));
 m.rotation.x=-PI*.5;m.renderOrder=2;return m
}
export function labelMaterial(key,w,h,draw,lum=1.28,opt={}){
 const tex=canvas(key,w,h,draw);
 const p=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,...opt});
 p.color.multiplyScalar(lum);
 return p
}
export function label(g,x,y,z,w,h,key,text,c=cream,size=.74,more={}){
 const tw=max(192,round(132*w/h)),th=132;
 let m=labelMaterial(key+'-'+text+'-'+c,tw,th,(ctx,W,H)=>{
  if(more.bg){ctx.fillStyle='#'+C(more.bg).getHexString();ctx.fillRect(0,0,W,H)}
  ctx.font=(more.weight||700)+' '+round(th*size)+'px '+(more.font||fonts);
  ctx.textBaseline='middle';ctx.fillStyle='#'+C(c).getHexString();ctx.textAlign='center';
  ctx.fillText(text,W/2,H*.535,W*.964)
 },more.lum||1.33);
 return pane(g,x,y,z,w,h,m)
}
export function scatter(g,list,mat,form,count,opts={}){
 const m=new T.InstancedMesh(form,typeof mat==='string'?paint(mat):mat,count);
 const o=new T.Object3D();
 for(let i=0;i<count;i++){
  const t=list(i);if(!t)continue;
  o.position.set(t.x,t.y,t.z);
  o.rotation.set(t.rx||0,t.ry||0,t.rz||0);o.scale.set(t.w||t.s||1,t.h||t.s||1,t.d||t.s||1);o.updateMatrix();
  m.setMatrixAt(i,o.matrix);if(t.c!=null)m.setColorAt(i,C(t.c))
 }
 m.castShadow=!!opts.shadow;m.receiveShadow=!!opts.receive;
 g.add(m);return fixed(m)
}

