// Distances are in metres. Positive y is tower-up. -z is toward the clock face.
export const {abs,cos,sin,PI,sqrt,floor,atan2,hypot,min,max,round,ceil,exp,sign,pow}=Math;
export const TAU=2*PI,step=1/60,BOTH=[0,1],sides=[-1,1],side=i=>2*i-1;
export const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
export const norm=(x,a,b)=>clamp((x-a)/(b-a)),smooth=v=>v*v*(3-2*v),ease=(x,a=0,b=1)=>smooth(norm(x,a,b));
export const out=(x,a=0,b=1)=>1-(1-norm(x,a,b))**3,arch=(x,a,b)=>sin(PI*norm(x,a,b));
export const tween=(a,b,x)=>mix(a,b,ease(x)),damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt)),dec=(a,dt)=>max(0,a-dt);
export const turn=(a,b)=>atan2(sin(b-a),cos(b-a));
export const V=(x=0,y=0,z=0)=>({x,y,z}),plus=(a,x=0,y=0,z=0)=>V(a.x+x,a.y+y,a.z+z),vlerp=(a,b,t)=>V(mix(a.x,b.x,t),mix(a.y,b.y,t),mix(a.z,b.z,t));
export const flat=(a,b)=>hypot(a.x-b.x,a.z-b.z),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z),unit=(x,z)=>{let d=max(1e-6,hypot(x,z));return {x:x/d,z:z/d}};
export const rand=seed=>{let k=(seed+29384)>>>0;return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)};
export function indexRand(k){const x=sin(k*616.1821+17.189)*7813.226;return x-floor(x)}
export const copy=v=>JSON.parse(JSON.stringify(v));
export const Cat=0,Rabbit=1,people=['阿橘','薄荷'];
export const Jump=1,Dash=2,Power=4,Use=8,Pair=16,Recall=32,Call=64;
export const neutral=()=>({x:0,z:0,b:0,down:0});
export const blank=()=>[neutral(),neutral()];
export const timeFmt=t=>floor(t/60).toString().padStart(2,'0')+'′ '+floor(t%60).toString().padStart(2,'0')+'″';
export const PH=.816,PR=.395;
export function box(id,x,y,z,w,h,d,style='wood',opt={}){return {id,x,y,z,w,h,d,style,...opt}}
export function deck(id,x,top,z,w,d,style='deck',h=.66,opt={}){return box(id,x,top-h/2,z,w,h,d,style,opt)}
export function gear(id,x,top,z,r,spin,style='gear',h=.86,opt={}){return box(id,x,top-h/2,z,r*2,h,r*2,style,{rad:r,spin,...opt})}
export function lift(id,x,z,w,h,d,style,notch,opt={}){return box(id,x,h/2+.01,z,w,h,d,style,{lift:true,notch,...opt})}
export const pFoot=(p)=>p.y+p.dir*PH;
export function on(o,p,r=PR*.57){
 if(o.rad)return flat(p,o)<o.rad+r;
 return abs(o.x-p.x)<o.w*.5+r&&abs(o.z-p.z)<o.d*.5+r
}
export function describe(x,z){return ['右边','右前','前方','左前','左边','左后','后方','右后'][(8+round(atan2(-z,x)*4/PI))%8]}
export const dest=(x,y,z,action,more={})=>({x,y,z,action,...more});

