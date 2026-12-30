import {T,vec,C,clamp,min,max,floor,round,PI,sin,cos,mix} from './atelier.mjs';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
const U=value=>({value});
const fullscreen=`varying vec2 uv0;
void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const bright=`uniform sampler2D photo;uniform vec2 px;uniform float threshold;
varying vec2 uv0;
vec3 fade(vec3 c){
 float y=max(c.b,max(c.r,c.g));
 return threshold>0.?c*max(0.,y-threshold)/(0.01+y):c;
}
void main(){
 vec3 s=2.*fade(texture2D(photo,uv0).rgb);
 s+=fade(texture2D(photo,uv0+px*vec2(.8,-.8)).rgb);
 s+=fade(texture2D(photo,uv0+px*vec2(-.8,.8)).rgb);
 s+=fade(texture2D(photo,uv0+px*.8).rgb);
 s+=fade(texture2D(photo,uv0-px*.8).rgb);
 gl_FragColor=vec4(min(s*.166667,vec3(6.)),1.);
}`;
const blur=`uniform sampler2D photo;uniform vec2 px;
varying vec2 uv0;
void main(){
 vec3 s=texture2D(photo,uv0).rgb*.227027;
 s+=texture2D(photo,uv0+px*1.3846154).rgb*.316216;
 s+=texture2D(photo,uv0-px*1.3846154).rgb*.316216;
 s+=texture2D(photo,uv0+px*3.2307692).rgb*.07027;
 s+=texture2D(photo,uv0-px*3.2307692).rgb*.07027;
 gl_FragColor=vec4(s,1.);
}`;
const occlusion=`uniform sampler2D depthMap;
uniform vec2 px,planeZ;uniform float focal;
varying vec2 uv0;
float depths(vec2 uv){
 float z=texture2D(depthMap,uv).x;
 return planeZ.x/(planeZ.y-z);
}
void main(){
 float z=depths(uv0);
 float occ=0.;
 if(z<66.){
  vec2 step0=px*clamp(focal*.52/z,2.,39.);
  float range=clamp(z*.066,.33,1.11);
  for(int i=0;i<6;i++){
   float a=2.39996*float(i)+.11;
   vec2 offset=vec2(cos(a),sin(a))*step0*(.21+.131*float(i));
   float d1=z-depths(uv0+offset),d2=z-depths(uv0-offset);
   vec2 dz=vec2(d1,d2);
   vec2 validity=1.-smoothstep(range*.46,range,abs(dz));
   vec2 nearZ=clamp(dz/(range*.14+.018),-1.,1.);
   float shadow=dot(nearZ,validity);
   occ+=max(0.,shadow-.125)*(.82-.073*float(i));
  }
 }
 gl_FragColor=vec4(1.-min(.56,occ*.132),z*.01,0.,1.);
}`;
// Half-resolution bokeh. A sample only lands on a blurred pixel when it is itself out of focus, so sharp heroes never smear outwards.
const bokeh=`uniform sampler2D photo,depthMap;
uniform vec2 px,planeZ;uniform float focus,focusWidth,radius;
varying vec2 uv0;
float depths(vec2 uv){return planeZ.x/(planeZ.y-texture2D(depthMap,uv).x);}
float spread(float z){return smoothstep(focusWidth*.72,focusWidth*3.1,abs(z-focus));}
void main(){
 float z=depths(uv0),k=spread(z);
 vec3 c=min(texture2D(photo,uv0).rgb,vec3(7.));
 float w=.35+k;vec3 sum=c*w;float wide=max(k,.12);
 for(int i=0;i<30;i++){
  float a=2.39996*float(i),r=sqrt((float(i)+.6)/30.);
  vec2 uv=uv0+px*radius*wide*r*vec2(cos(a),sin(a));
  float d=depths(uv),s=spread(d);
  vec3 q=min(texture2D(photo,uv).rgb,vec3(7.));
  float reach=smoothstep(r*wide-.16,r*wide+.1,s)*(d>z-.6?1.:s);
  float glow=1.+.55*max(0.,max(q.r,max(q.g,q.b))-1.);
  sum+=q*reach*glow;w+=reach*glow;
 }
 gl_FragColor=vec4(sum/w,1.);
}`;
const process=`uniform sampler2D photo,blur0,blur1,blur2,ao,soft,depthMap;
uniform vec2 px,planeZ;
uniform float exposure,bloom,grain,fade,shade,focus,time,noise,focusWidth,burn,cold,rush,low,blue;
uniform vec3 lift;
varying vec2 uv0;
float depths(vec2 uv){return planeZ.x/(planeZ.y-texture2D(depthMap,uv).x);}
float spread(float z){return smoothstep(focusWidth*.72,focusWidth*3.1,abs(z-focus));}
float hash(vec2 p){return fract(52.98273*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 curve(vec3 x){
 vec3 a=x*(2.27*x+.131);
 vec3 b=x*(2.34*x+.74)+.169;
 return clamp(a/b,0.,1.);
}
vec3 comp(vec3 x){return sqrt(max(vec3(0),x))*.76+.24*pow(max(vec3(0),x),vec3(.403));}
void main(){
 vec2 uv=uv0;vec2 q=uv-.5;
 float v=dot(q,q);
 float e=hash(gl_FragCoord.xy+fract(time*.5)*vec2(11.117,27.314))-.5;
 vec3 c=texture2D(photo,uv).rgb;
 vec3 mist=texture2D(blur0,uv).rgb*.39+texture2D(blur1,uv).rgb*.34+texture2D(blur2,uv).rgb*.41;
 vec2 contact=texture2D(ao,uv).rg;
 float oc=contact.r*2.;
 vec2 aa=px*1.81;
 oc+=texture2D(ao,uv+aa*vec2(1.,.11)).r;
 oc+=texture2D(ao,uv-aa*vec2(1.,.11)).r;
 oc+=texture2D(ao,uv+aa*vec2(-.11,1.)).r;
 oc+=texture2D(ao,uv-aa*vec2(-.11,1.)).r;
 oc=mix(1.,oc/6.,shade);
 if(focus>0.&&low<.5){
   float k=spread(depths(uv));
   vec2 e1=px*1.3;
   k=min(k,min(min(spread(depths(uv+vec2(e1.x,0.))),spread(depths(uv-vec2(e1.x,0.)))),min(spread(depths(uv+vec2(0.,e1.y))),spread(depths(uv-vec2(0.,e1.y))))));
   c=mix(c,texture2D(soft,uv).rgb,smoothstep(.02,.34,k));
 }
 if(rush>.01){
   vec3 sum=c;
   for(int i=0;i<10;i++)sum+=texture2D(photo,uv-q*rush*.012*(float(i)+e+.5)).rgb;
   c=mix(c,sum/11.,min(1.,rush*2.4));
 }
 c*=vec3(oc)*exposure*lift;
 c+=mist*bloom*vec3(1.04,1.,.978);
 c+=vec3(1.,.63,.22)*burn*.36;
 c*=1.-v*mix(.681,1.06,noise);
 vec3 f=curve(max(vec3(0.),c-.004));
 float y=dot(f,vec3(.24,.68,.08));
 f=mix(vec3(y),f,1.088);
 f+=vec3(.005,.009,.024)*pow(max(1.-y,0.),2.)*blue;
 f=mix(f,vec3(y)*vec3(.284,1.044,1.11)+vec3(.01,.052,.081),cold*.71);
 f=comp(f);
 f=f*vec3(1.009,.987,.969)+vec3(.006,.004,.008)+e*grain;
 f=mix(f,vec3(.025,.053,.093),fade);
 gl_FragColor=vec4(f,1.);
}`;
function makeMaterial(frag,props){
 const u={};for(const [k,v] of Object.entries(props))u[k]=U(v);
 return new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:frag,uniforms:u,depthWrite:false,depthTest:false,toneMapped:false})
}
export class Film{
 constructor(canvas,opts={}){
  const r=this.renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:!!opts.capture,stencil:false});
  r.setPixelRatio(1);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.info.autoReset=false;
  const pm=new T.PMREMGenerator(r),room=new RoomEnvironment();this.env=pm.fromScene(room,.032);room.dispose();pm.dispose();
  this.fp=!!r.extensions.has('EXT_color_buffer_float')||!!r.extensions.has('EXT_color_buffer_half_float');
  const type=this.fp?T.HalfFloatType:T.UnsignedByteType;
  const target=(depth=false,t=type)=>new T.WebGLRenderTarget(32,32,{type:t,magFilter:T.LinearFilter,minFilter:T.LinearFilter,depthBuffer:depth,stencilBuffer:false,generateMipmaps:false});
  this.rt=target(true);this.rt.depthTexture=new T.DepthTexture(32,32,T.UnsignedIntType);
  this.ao=target(false);
  this.half=target(false);
  this.layers=[0,1,2].map(()=>[target(),target()]);
  this.screen=new T.Mesh(new T.PlaneGeometry(2,2),null);this.screen.frustumCulled=false;this.cam=new T.Camera();
  this.pre=makeMaterial(bright,{photo:null,px:new T.Vector2(),threshold:1});
  this.blur=makeMaterial(blur,{photo:null,px:new T.Vector2()});
  this.ssao=makeMaterial(occlusion,{depthMap:this.rt.depthTexture,px:new T.Vector2(),planeZ:new T.Vector2(),focal:1});
  this.dof=makeMaterial(bokeh,{photo:this.rt.texture,depthMap:this.rt.depthTexture,px:new T.Vector2(),planeZ:new T.Vector2(),focus:0,focusWidth:2,radius:8});
  this.final=makeMaterial(process,{soft:this.half.texture,depthMap:this.rt.depthTexture,photo:this.rt.texture,blur0:this.layers[0][0].texture,blur1:this.layers[1][0].texture,blur2:this.layers[2][0].texture,ao:this.ao.texture,px:new T.Vector2(),planeZ:new T.Vector2(),exposure:1,bloom:.356,grain:.014,fade:0,shade:1,focus:0,time:0,noise:0,focusWidth:3,burn:0,cold:0,rush:0,low:0,blue:1,lift:vec(1,1,1)});
  this.width=0;this.height=0;this.density=1;this.quality=1;
  this.counters={};this.samples=0
 }
 size(width,height,density=1,quality=1){
  if(width===this.width&&height===this.height&&density===this.density&&quality===this.quality)return;
  this.width=width;this.height=height;this.density=density;this.quality=quality;
  const w=max(64,2*round(width*density*.5)),h=max(64,2*round(height*density*.5));
  this.renderer.setSize(w,h,false);
  const samples=quality>1?min(4,this.renderer.capabilities.maxSamples):0;
  if(this.samples!==samples){this.samples=samples;this.rt.dispose();this.rt.samples=samples}
  this.fit(w,h)
 }
 // Work buffers follow one view; in split screen each half gets its own full pass.
 fit(w,h){
  if(this.rt.width===w&&this.rt.height===h)return;
  this.rt.setSize(w,h);
  this.ao.setSize(w/2,h/2);this.half.setSize(w/2,h/2);this.dof.uniforms.px.value.set(1/w,1/h);this.dof.uniforms.radius.value=max(5,h*.0135);
  for(let j=0;j<3;j++)for(const layer of this.layers[j])layer.setSize(round(w/(4<<j)),round(h/(4<<j)));
  for(let sh of [this.final,this.ssao])sh.uniforms.px.value.set(1/w,1/h)
 }
 pass(target,material,tex){
  let r=this.renderer;
  if(tex)material.uniforms.photo.value=tex;
  r.setRenderTarget(target);this.screen.material=material;r.render(this.screen,this.cam)
 }
 frame(scene,camera,o={},split=null){
  const r=this.renderer,W=r.domElement.width,H=r.domElement.height;
  r.info.reset();
  if(!split){this.fit(W,H);r.setViewport(0,0,W,H);r.setScissorTest(false);this.develop(scene,camera,o)}
  else{
   const gap=max(1,round(W*.0009)),half=floor(W/2)-gap;this.fit(half,H);
   r.setRenderTarget(null);r.setScissorTest(false);r.setViewport(0,0,W,H);r.setClearColor(0xffedc4,1);r.clear();r.setClearColor(0x10202e,1);
   for(let j=0;j<2;j++){
    const x=j?W-half:0;split.before?.(j);
    r.setViewport(x,0,half,H);r.setScissor(x,0,half,H);r.setScissorTest(true);
    this.develop(scene,split.cameras[j],o)
   }
   r.setScissorTest(false);r.setViewport(0,0,W,H)
  }
 }
 develop(scene,cam,o){
  const r=this.renderer,rt=this.rt,h=rt.height;
  r.setRenderTarget(rt);r.render(scene,cam);this.counters={...r.info.render};
  let {near:n,far:f}=cam;
  this.ssao.uniforms.planeZ.value.set(n*f/(f-n),f/(f-n));
  this.ssao.uniforms.focal.value=h*.5/Math.tan(cam.fov*PI/360);
  this.pass(this.ao,this.ssao);
  const focus=o.focus||0;
  for(const m of [this.dof,this.final])m.uniforms.planeZ.value.set(n*f/(f-n),f/(f-n));
  if(focus>0&&this.quality>=1){this.dof.uniforms.focus.value=focus;this.dof.uniforms.focusWidth.value=o.focusWidth||2;this.pass(this.half,this.dof)}
  let source=rt;
  for(let j=0;j<this.layers.length;j++){
   const [a,b]=this.layers[j];this.pre.uniforms.threshold.value=j===0?(o.threshold??(this.fp?1.079:.81)):0;
   this.pre.uniforms.px.value.set(1.18/source.width,1.18/source.height);
   this.pass(a,this.pre,source.texture);
   this.blur.uniforms.px.value.set(1.16/a.width,0);
   this.pass(b,this.blur,a.texture);this.blur.uniforms.px.value.set(0,1.16/a.height);
   this.pass(a,this.blur,b.texture);
   source=a
  }
  const {uniforms:u}=this.final;
  for(const key of ['exposure','bloom','grain','fade','shade','focus','time','noise','focusWidth','burn','cold','rush','blue'])if(o[key]!=null)u[key].value=o[key];
  if(o.lift)u.lift.value.set(...o.lift);
  u.low.value=this.quality<1?1:0;
  this.pass(null,this.final)
 }
}
