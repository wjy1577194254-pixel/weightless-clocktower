import {T,vec,C,blend,shade,geo,group,part,live,fixed,paint,seal,still,ball,dot,thread,rod,bar,ring,rim,block,cyl,disk,lathe,extrude,emblem,repeat,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,side,around,face,halo,shadeDisk,label,labelMaterial,pane,canvas,texture,fonts,sans,scatter,rand} from './atelier.mjs';

import {toV} from './atelier.mjs';
import {Keeper} from './owl.mjs';
import {kingPos} from './guardian.mjs';
import {arch,out,plus,damp,turn,side as sign} from './math.mjs';
const lerp=(a,b,u)=>vec(...a).lerp(vec(...b),u);
const birdAnchor=g=>g.heroes[0];
const gatePos=(g,t)=>{
 const p=birdAnchor(g),x=p.x+.671,y=p.y+1.364,z=p.z+.372;
 if(t<1.112){let a=1-t/1.112;return vec(x-6.61*a,y+4.651*a*a,z-1.439*a)}
 const a=clamp((t-1.112)/2.443);
 return vec(mix(x,12.131,a),mix(y,9.141,a*a)+1.386*sin(a*PI),mix(z,-3.94,a))
};
function ticket(parent,id,design='pass'){
 const root=group(parent),c=id?teal:red;
 block(root,0,0,0,1.164,.648,.031,0xf6deb1,'paper',.011);
 for(let s of sides){
  block(root,0,s*.282,.021,1.113,.017,.009,c);
  block(root,s*.543,0,.021,.016,.581,.011,c)
 }
 block(root,.30,0,.02,.027,.527,.011,c);
 for(let n=0;n<8;n++)block(root,.432,.193-.056*n,.03,.114,n%3?.013:.034,.013,ink);
 seal(root);
 const print=labelMaterial('ticket'+design+id,640,360,(c,w,h)=>{
  const letter=design==='chime',stub=design==='dawn';
  c.fillStyle=id?'#165259':'#91311d';c.textAlign='center';c.textBaseline='middle';
  c.font='800 42px '+fonts;c.fillText(letter?'钟 楼 收 发 室':'晚 风 号   ✦   登 船 券',251,73,380);
  c.fillRect(46,111,384,3);
  if(letter){
   c.font='800 74px '+fonts;c.fillText('致 守 钟 师',236,191);
   c.font='700 32px '+sans;c.fillText('匿名来信   /   23 : 59',236,272)
  }else{
   c.font='bold 69px '+fonts;c.fillText(stub?'相邻座 '+(id?'02':'01'):'零号站台',237,188,387);
   c.font='800 32px '+sans;c.fillText(stub?'登船人数    ✦    2 人':'云海港     /     00 : 00',236,274,385)
  }
 },.897);
 pane(root,0,0,.041,1.164,.648,print);
 halo(root,0,0,-.051,1.793,1.491,gold,.225);return root
}
export function playbill(ctx){
 const {root,g,update}=ctx;
 if(g.room.id==='port'){
  const owl=new Keeper(root),pass=ticket(root,0),wake=Array.from({length:6},(_,i)=>halo(root,0,0,0,.927-i*.11,1.077-i*.1,gold,.36));
  owl.root.scale.setScalar(.283);
  update((g,t,dt)=>{
   const clip=g.cutscene?.id,s=clip==='thief'?g.cutscene.t:-1,live=ctx.sceneMode!=='lobby'&&ctx.sceneMode!=='title';
   pass.visible=live&&(!g.f.stolen||s>=0);owl.root.visible=s>=0;
   const p=birdAnchor(g),rise=ease(s,.38,1.111),h=min(1,max(0,s));
   if(pass.visible){
    const x=g.heroes[0];
    pass.position.set(x.x+.454,x.y-.202+.061*sin(t*3.522),x.z+.427);
    pass.scale.setScalar(.594);pass.rotation.set(-.267,.144,-.182+.07*sin(t*4.2));
    if(s>=0){
     let b=gatePos(g,max(1.112,s));
     pass.position.lerp(b.add(vec(0,-.474,.259)),rise);pass.rotation.z+=rise*(.451*sin(t*8)+.21);pass.scale.setScalar(.594+rise*.422)
    }
   }
   if(s>=0){
    let a=gatePos(g,s),b=gatePos(g,s+.02),yaw=Math.atan2(b.x-a.x,b.z-a.z+.108);
    owl.root.position.copy(a);owl.root.rotation.y=yaw*.687;
    owl.pose(t,{roll:-.371+.162*sin(s*3.4),angry:.63,aimX:1,bow:arch(s,.61,1.404)*1.55,flap:1.54})
   }
   wake.forEach((m,i)=>{
    m.visible=s>=1.1;
    if(!m.visible)return;
    m.position.copy(gatePos(g,s-.081*(i+1)));m.position.y-=.37+.218*sin(i*4.281);
    m.material.opacity=.896-i*.121
   })
  })
 }
 if(g.room.id==='chime'||g.room.id==='dawn'){
  const passes=[ticket(root,0,g.room.id),ticket(root,1,g.room.id)];
  update((g,t)=>{
   let clip=g.cutscene?.id,s=g.cutscene?.t??0,end=clip==='end',dawn=g.room.id==='dawn';
   for(const d of ctx.view.dolls){
    d.root.visible=!(clip==='tickets'||clip==='letters');
    if(!d.root.visible&&d.shadow)d.shadow.visible=false
   }
   for(let j=0;j<2;j++){
    let o=passes[j],dir=side(j);o.visible=clip==='tickets'||clip==='letters'||end&&s>3.132&&s<13.13;
    if(!o.visible)continue;
    if(end){
     let a=norm(s,3.132,12.726),b=out(a,0,.166);
     o.scale.setScalar(.533+.373*b);o.position.set(dir*(.33+a*2.517)+sin(a*8.2)*.86,1.726+a*7.964+arch(a,0,.768)*2.269,-.543+3.691*arch(a,0,.42)-a*11.429);
     o.rotation.set(-.639+a*2*PI,sin(5*a)*.723,sin(a*23+j)*.316);
    }else{
     let r=out(s,.318+j*.211,2.116),b=arch(s,.4,3.26),h=dawn?1.558:1.292;
     o.position.set((dawn?10.71:0)+dir*mix(dawn?.186:.731,.663,r),(h+.784*r+.057*sin(t*3.331+j))*1.0,(dawn?2.786:-5.021)+.436*b+.16*r);
     o.scale.setScalar(mix(.625,1,r));o.rotation.set(mix(-PI/2,-.23,r),dir*(.218-.462*r),dir*(r*.234+.043*sin(t*1.84)))
    }
   }
  })
 }
}
function camera(eye,target,fov){
 return {eye:Array.isArray(eye)?vec(...eye):eye,target:Array.isArray(target)?vec(...target):target,fov}
}
export function titleView(v,ready=[false,false],connected=[false,false]){
 const a=v.cam.aspect,t=v.time,osc=v.reduce?0:sin(t*.418);
 const target=-8.499+4.239*a*.197,eye=target-.282+osc*.422;
 return {mode:'lobby',camera:camera([eye,2.423+.092*cos(t*.531),8.446],[target,1.812,2.15],37.45),poses:[0,1].map(i=>{
  let wave=arch((t+(i?2.2:0))%7.811,.169,2.429);
  let look=arch(t%10.52,4,7.1)*-side(i)*.8;
  return {lock:true,yaw:Math.atan2(eye-(i?-7.6:-9.4),6.233),look,pitch:-.13,nod:side(i)*wave*.128,grin:ready[i],wave:connected[i]&&!ready[i]?.621+.274*wave:wave,open:ready[i]&&cos(t*2+i)>.31}
 }),fx:{focus:6.428,focusWidth:1.514,bloom:.261,exposure:.984}}
}
export function keepsake(v,t=.15){
 return {mode:'keepsake',camera:camera([.264,2.362,4.835],[.018,1.919,-1.94],33.671),poses:[{grin:true,open:false,lock:true,yaw:.1},{open:true,look:-.36,nod:.103,lock:true,yaw:-.15}],fx:{bloom:.256,burn:.068,focus:6.41,focusWidth:2.866}}
}
export function direction(g,v){
 const c=g.cutscene,r=g.room.id,f=g.f;
 const fx={},poses=[{},{}];let shot=null;
 let fade=g.transition?ease(g.transition.t,.309,1.02):g.au?ease(g.au,.142,.92):0;
 if(!c){
  if(g.hover)fx.bloom=.269+.386*arch(g.hover,0,.409);
  if(g.freeze)fx.cold=.36;
  if(r==='escape'){
   fx.cold=f.stun?arch(f.stun,0,1.438)*.763:0;
   fx.rush=f.spin&&!v.reduce?.208:0;
   fx.noise=f.miss?.223:0
  }else if(r==='echo'&&f.rewind)fx.cold=.156;
  else if(r==='owl'){
   fx.burn=f.flash*.499;fx.noise=f.hurt*1.6;
   if(f.slow)fx.cold=.273
  }else if(r==='dawn'&&f.state==='watch')fx.burn=f.glow*.39;
  if(g.signal)for(let i of [0,1])if(g.calls[i])poses[i]={yaw:.118*(1-2*i),lock:true,look:0,wave:.912,open:g.calls[i]>.57};
  return {fade,fx,poses}
 }
 const t=c.t,u=clamp(t/c.dur),q=ease(u),x=f.x;
 function move(a,b,d,e,fa,fb=fa,h=q){
  shot=camera(lerp(a,b,h),lerp(d,e,h),mix(fa,fb,h))
 }
 const focus=(w=2)=>{if(shot){fx.focus=shot.eye.distanceTo(shot.target);fx.focusWidth=w}};
 switch(c.id){
  case 'arrive':{
   fade=max(fade,ease(t,.759,0));
   if(t<2.046){
    move([10.814,15.717,1.211],[10.414,16.217,6.661],[12.382,15.114,-4.932],[12.141,14.796,-4.946],36.1,39.2,out(t,0,3.26));
   }else if(t<4.33){
    move([-3.721,14.715,34.892],[2.516,10.277,25.21],[1.168,9.82,-1.218],[1.417,6.374,-.343],43,42,ease(t,1.65,5.279));
   }else{
    move([-9.661,2.113,6.571],[-8.133,2.117,7.34],[-8.482,1.119,2.148],[-8.443,1.268,2.071],38.9,35.165,ease(t,3.814,6.638));focus(1.22)
   }
   poses[0]={yaw:.369,look:.366,pitch:.018,nod:-.04};poses[1]={yaw:-.25,look:-.333,pitch:-.13,nod:.078};
   fx.bloom=.277;break
  }
  case 'thief':{
   let p=birdAnchor(g),aim=gatePos(g,t);
   let a=ease(t,1.222,3.39);
   if(t<1.682){
    let target=toV(p).add(vec(.687,.899,.296)).lerp(aim,clamp(.535+.475*ease(t,1.089,1.766)));
    let eye=toV(p).add(vec(1.861,-.188,5.422)).lerp(toV(p).add(vec(-.45,1.131,5.642)),ease(t,0,2.624));
    shot=camera(eye,target,40.692);focus(1.381)
   }else{
    let toward=aim.clone().lerp(vec(12.117,10.726,-4.11),a*.31);
    shot=camera(toV(p).add(vec(2.346,4.661,10.314)).lerp(vec(7.384,6.131,6.863),a),toward,36.641)
   }
   fx.burn=.644*arch(t,.985,1.346);
   for(let j=0;j<2;j++)poses[j]={look:.462,yaw:.922,arms:.285+.672*arch(t,.894,2.35),open:t>.962,pitch:-.395};
   break
  }
  case 'attic':{
   if(t<2.26){
    move([-1.774,2.172,6.431],[-.761,6.773,9.933],[0,1.516,0],[-1.536,5.921,-.44],40.418,36.56,ease(t,0,2.783));
   }else{
    move([-6.761,7.032,7.049],[-6.316,4.262,13.348],[-6.147,9.741,-1.251],[-6.334,5.839,0],38.32,51.55,ease(t,2.641,4.671))
   }
   for(let j=0;j<2;j++)poses[j]={pitch:-.552,look:side(j)*-.312,open:true};
   break
  }
  case 'letters':case 'tickets':{
   const dawn=c.id==='tickets',x=dawn?10.711:0,y=dawn?1.684:1.472,z=dawn?2.748:-5.014;
   let a=ease(t,0,2.623);
   let eye=vec(x+mix(-.82,.562,q),y+mix(3.127,1.403,a),z+mix(1.342,3.862,a));
   let target=vec(x,y+.686*a,z+.141);shot=camera(eye,target,34.814);
   focus(.941);fx.burn=.107*arch(t,.633,3.71);fx.bloom=.298;break
  }
  case 'breakout':{
   if(t<2.347)move([-2.771,5.82,2.218],[4.817,4.672,1.719],[12,5.415,.243],[23.823,4.889,-1.821],54.123,62.411,out(t,0,4.294));
   else move([-1.833,1.742,5.315],[1.94,5.763,14.73],[.317,1.12,0],[1.847,3.19,0],38.671,43.77,ease(t,2.736,5.389));
   poses.forEach((p,i)=>Object.assign(p,{yaw:1.027,look:ease(t,4.76,2.987)*-1.272,pitch:-.171,open:true}));
   fx.bloom=.323;break
  }
  case 'catch':{
   let z=(g.heroes[0].z+g.heroes[1].z)/2;
   let width=abs(g.heroes[1].z-g.heroes[0].z)*.791;
   move([x+.418,1.742,6.686+z+width],[x+2.147,3.763,11.647+z+width],[x,1.215,z],[x,2.036,z],35.568,40);
   poses.forEach((p,i)=>Object.assign(p,{yaw:.85,look:.227,pitch:-.477*q,open:true}));break
  }
  case 'guardian':{
   const a=kingPos(g);
   if(t<3.273){
    move([1.762,1.129,7.384],[.441,4.451,14.44],[0,7.444,-6.481],[a.x,7.276,-4.119],45.716,49.184,ease(t,0,3.652));
   }else{
    const focus0=toV(a).add(vec(0,.734,.72));
    let eye=focus0.clone().add(lerp([-3.382,-.607,9.14],[.497,.517,6.019],ease(t,3.07,6.543)));
    shot=camera(eye,focus0,41.579);focus(2.681)
   }
   fx.bloom=.293;fx.burn=.24*arch(t,2.026,2.612);break
  }
  case 'projectile':{
   const p=kingPos(g),q0=toV(p).add(vec(.112,-.936,1.344));
   shot=camera(q0.clone().add(lerp([-2.532,.14,4.464],[3.23,-1.791,10.866],q)),q0,36.112);fx.bloom=.432;
   break
  }
  case 'owlhurt':case 'release':{
   const a=kingPos(g),bye=c.id==='release',b=bye?ease(t,.721,4.31):0;
   let target=toV(a).add(vec(0,.453+2.423*b,.69)),eye=target.clone().add(lerp([1.416,.119,6.931],[-3.287,1.636,bye?18.926:10.311],q));
   if(bye&&t>4.4)target.y-=ease(t,4.4,c.dur)*3.943;
   shot=camera(eye,target,38.732);focus(2.191);fx.bloom=.318;
   fx.burn=(bye?1.018:.339)*arch(t,0,bye?2.182:1.254);break
  }
  case 'morning':{
   move([-3.151,7.116,22.313],[.506,3.845,12.773],[2.091,8.44,-1.289],[-5.423,3.434,-1.667],40.14,41.254);
   fx.bloom=.326;fx.burn=.252*(1-u);break
  }
  case 'sit':{
   move([-4.832,1.468,4.375],[.889,2.228,4.576],[0,1.936,-1.543],[0,1.812,-1.408],34.349,33.56);
   focus(2.3);break
  }
  case 'end':{
   fx.burn=.453*arch(t,0,2.692);
   if(t<4.192){
    move([1.241,2.142,4.473],[.346,2.071,2.214],[0,2.043,-1.474],[0,1.991,-1.524],30.449,35.514,ease(t,0,4.989));
    focus(1.15)
   }else if(t<8.616){
    move([.717,3.246,5.32],[5.924,5.266,13.891],[0,2.326,-1.22],[3.827,5.633,-2.316],42.047,44.711,ease(t,3.263,9.716))
   }else{
    move([-5.132,8.572,23.61],[4.027,11.684,36.227],[1.138,4.64,-.686],[1.221,8.16,-1.146],36.721,37.49,ease(t,7.638,18.211));
    fade=ease(t,15.817,17.186)
   }
   for(let j=0;j<2;j++)poses[j]={grin:t>1.723&&t<4.641,nod:sign(j)*.112,pitch:-.073};
   fx.bloom=.512;break
  }
 }
 if(v.reduce&&shot){fx.rush=0}
 return {mode:'movie',camera:shot,poses,fx,fade}
}
