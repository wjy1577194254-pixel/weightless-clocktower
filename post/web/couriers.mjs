import {T,vec,C,blend,shade,group,part,live,fixed,paint,seal,ball,dot,thread,rod,ring,rim,block,cyl,disk,lathe,emblem,clamp,abs,cos,sin,sqrt,PI,TAU,max,min,mix,smooth,ease,norm,round,floor,gold,trim,brass,copper,bronze,ink,coal,iron,teal,turq,red,oak,rope,brown,leather,maroon,cream,glint,jade,colors,pales,foils,sides,around,halo,shadeDisk} from './atelier.mjs';
import {PH,PR,pFoot,turn,arch,out,flat,dist,atan2,hypot,on,damp} from './math.mjs';
const shell=0xffecd0,furA=0xff7416,furB=0x14ceaf,pink=0xff8879,blush=0xff9a77,melon=0xff947a,dark=0x411f2b,black=0x211828;
const pats=[{main:furA,accent:0xd7471e,ear:0xff9569,mid:0xffbd4a,iris:0xb04412,pad:pink,scarf:0xe73321,shine:0xffaa27,vest:0x25496b,coat:0x19445a,boot:0x542930},
 {main:furB,accent:0x067e7e,ear:0xffbeb1,mid:0x9afbdd,iris:0x007572,pad:0xffa298,scarf:0x167ca9,shine:0x79fdeb,vest:0x105464,coat:0x185069,boot:0x203e4c}];
function stainGeo(geo,fn){
 let a=geo.attributes.position,uv=geo.attributes.uv,c=new Float32Array(a.count*3);
 for(let i=0;i<a.count;i++){
   let p=vec().fromBufferAttribute(a,i),cc=fn(p,uv.getX(i),uv.getY(i),i);
   p.toArray(a.array,i*3);C(cc??0xffffff).toArray(c,i*3)
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.BufferAttribute(c,3));return geo
}
function roundHead(g,i,p){
 // A pear-shaped muzzle, coloured chin and cream eyebrow scallops are painted
 // directly on the pelt so the markings stay attached during large rolls.
 let geo=stainGeo(new T.SphereGeometry(1,80,52),(v,u,t)=>{
  let {x,y,z}=v,r=x*(1-y*.055);
  let d=abs(r);
  let patch=mix(-.78,-.17,ease(z,.16,.95))+.119*cos(d*PI*1.42)+.089*cos(d*7.42+PI);
  if(i)patch+=.4*ease(z,.27,.958)+.183*sin(d*6.02);
  let face=1-ease(y,patch-.113,patch+.123);
  let fur=blend(p.main,p.mid,ease(y,.08,1)*.38);
  if(!i){
   let top=1-ease(abs(r),.055,.139);
   top*=ease(y,.365,.563);
   let stripes=1-ease(abs(abs(r)-.318-.069*(y-.366)),.035,.083);
   top=max(top,ease(y,.434,.653)*stripes);
   let side=(1-ease(abs(y-.145-.22*(d-.8)),.023,.077))+.96*(1-ease(abs(y+.084-.28*(d-.8)),.026,.078));
   top=max(top,side*ease(d,.663,.854));
   fur=blend(fur,p.accent,clamp(top)*.94)
  }
  let c=blend(fur,shell,face*.976);
  const cheek=1-ease(hypot((d-.633)/.23,(y+.204)/.125),.22,1.24);
  c=blend(c,i?0xff8e8e:0xf85c3a,.83*cheek*ease(z,.22,.8));
  const puff=1+.067*sin(PI*clamp((y+1)/1.36))**2;
  v.x=r*.552*puff;v.y*=.468*(.84+.16*ease(v.y,-.82,-.07));v.z*=.493*(1-y*.046);
  v.z+=.044*ease(z,.54,.92)*(1-ease(abs(y+.18),0,.396));
  return c
 });
 part(g,geo,0,0,0,0xffffff,'fur')
}
function ear(g,i,p,s){
 if(!i){
  let base=stainGeo(new T.SphereGeometry(1,28,22),(v,u,t)=>{
   let {x,y,z}=v,k=1-y*.649;
   let inside=(1-ease(abs(x),.43,.68))*ease(z,.64,.79)*(1-ease(y,.583,.8))*ease(y,-.76,-.52);
   const col=blend(blend(p.main,p.accent,ease(y,.47,.99)*.87),p.ear,inside);
   v.x=x*.182*k+s*.072*(y+.66);v.z=z*.112*k-(y+.8)*.025-.037*inside;v.y=y*.237+.157;return col
  });
  part(g,base,0,0,0,0xffffff,'fur');
  for(let n=0;n<2;n++){
   let q=ball(g,-s*(.076+n*.039),.134-n*.03,.079,.05,.124,.045,shell,'skin',10,7);q.rotation.z=s*(.54+n*.28)
  }
 }else{
  let base=stainGeo(new T.SphereGeometry(1,30,27),(v,u,t)=>{
   let {x,y,z}=v,k=.924+.234*y;
   const center=ease(z,.701,.864)*ease(y,-.815,-.629)*(1-ease(y,.68,.867));
   v.x=x*.15*k;v.y=.384+y*.466;v.z=z*.121*k-.067*(y+1)**2-.033*center;
   return blend(blend(p.main,p.mid,ease(y,-.15,.92)),p.ear,center)
  });
  part(g,base,0,0,0,0xffffff,'fur');
  if(s>0){
   const band=rim(g,0,.296,-.064,.119,.022,gold,'gold',22);band.scale.y*=.78;
   dot(g,.096,.304,.017,.049,trim,'metal');emblem(g,.109,.248,.048,.103,trim,'gold','spark')
  }
 }
 return seal(g)
}
function goggles(h,p){
 let b=group(h,0,.267,.217);
 b.rotation.x=-.455;
 const strap=ring(b,0,-.02,-.164,.448,.043,leather,'leather',40,8);strap.rotation.x=PI*.5;
 strap.scale.set(1.142,.895,1.048).multiplyScalar(.448);
 for(let s of sides){
  const glass=group(b,.201*s,.027,.115);glass.rotation.y=.304*s;
  disk(glass,0,0,0,.199,.126,leather,'leather',28);
  disk(glass,0,0,.075,.173,.058,bronze,'metal');
  ring(glass,0,0,.11,.153,.032,trim,'gold',28);
  ball(glass,0,0,.104,.283,.283,.102,0x124f65,'glass',22,14);
  ring(glass,0,0,.132,.124,.009,0x0a2939,'enamel',27);
  let line=ring(glass,0,0,.151,.093,.009,0x66daf7,'light',12,4,1.23);line.rotation.z=.62;
  ball(glass,.073,.044,.151,.033,.026,.014,cream,'light',8,6);
  for(let a=0;a<4;a++)dot(glass,.159*cos(a*PI/2),.159*sin(a*PI/2),.145,.024,bronze);
  let ph=group(b,s*.455,-.122,-.155);ph.rotation.y=s*PI*.49;
  disk(ph,0,0,0,.119,.081,brown,'leather');ring(ph,0,0,.049,.101,.018,brass);emblem(ph,0,0,.07,.133,trim,'gold','spark')
 }
 rod(b,[-.051,.041,.186],[.051,.041,.186],.024,brass,'metal');
}
function bunnyHat(h,p){
 let b=group(h,-.062,.359,.114);b.rotation.z=.12;b.rotation.y=-.106;
 ball(b,0,.016,0,.969,.232,.755,0x10354b,'felt',30,15);
 ball(b,0,.104,-.013,.974,.325,.717,p.vest,'felt',32,17);
 let band=ring(b,0,.046,0,.371,.015,gold,'metal',40);band.scale.x*=1.294;band.rotation.x=PI/2;
 let bill=ball(b,0,-.022,.288,.671,.072,.294,0x153747,'leather',22,10);bill.rotation.x=.118;
 let v=group(b,0,.078,.36);v.rotation.x=-.037;
 disk(v,0,0,0,.126,.028,brass,'metal',18);disk(v,0,0,.021,.103,.019,teal,'enamel',18);
 emblem(v,0,0,.046,.179,trim,'gold','spark');
 for(let s of sides){
  let a=emblem(v,s*.142,.003,-.015,.143,trim,'metal','wing');a.rotation.y=PI*(s<0);a.rotation.z=.09;
  dot(b,.331*s,.045,.244,.047,gold)
 }
 dot(b,0,.266,-.015,.074,trim)
}
function eye(parent,i,p,s){
 const outer=group(parent,s*.207,-.014,.469);
 outer.rotation.y=s*.338;outer.rotation.x=-.145;
 const h=group(outer);
 let pupil=group(h,0,0,.002);
 const lens=stainGeo(new T.SphereGeometry(1,30,24),(v,u,t)=>{
  let {x,y,z}=v,edge=hypot(x,y),q=hypot(x+.046*s,y-.108);
  let c=blend(p.iris,i?0x72ffd4:0xffb742,ease(-y,.24,.83));
  c=blend(black,c,ease(q,.644,.738));
  c=blend(c,shell,ease(edge,.87,.937));c=blend(c,dark,ease(edge,.938,.974));
  v.x*=.092;v.y*=.116;v.z*=.041;
  return c
 });
 part(pupil,lens,0,0,.004,0xffffff,'eye');
 ball(pupil,-.026,.04,.043,.048,.051,.016,0xfffbef,'light',10,8);
 dot(pupil,.031,.006,.047,.017,shell,'light');
 const closed=group(outer);
 thread(closed,[[-.085,0,.042],[-.041,.038,.053],[.016,.047,.056],[.086,.007,.042]],.019,dark,'skin',10);
 const brow=group(outer,0,.152,-.012);
 let hair=ball(brow,0,0,0,.117,.037,.042,i?0x1b5c5c:0x843923,'skin',13,7);
 hair.rotation.z=s*-.22;
 if(i){
  thread(h,[[.053*s,.084,.015],[.081*s,.101,.012],[.108*s,.12,.02]],.011,dark,'skin',6)
 }
 seal(brow);seal(closed);seal(pupil);seal(h);fixed(outer);
 return {outer,h,pupil,closed,brow}
}
function muzzle(h,i,p){
 for(let s of sides){
  let q=ball(h,s*.066,-.151,.488,.192,.144,.084,0xfff4d9,'fur',16,11);
  q.rotation.y=s*.28;
  if(!i){
   for(let j=0;j<2;j++){
    dot(h,.313*s+.041*s*j,-.089-j*.041,.454-.024*j,.023,0xffdfae,'skin');
    let f=thread(h,[[s*.354,-.146-j*.041,.416],[s*.515,-.128-j*.079,.385],[s*(.684-.029*j),-.108-j*.128,.34]],.0057,0xfae2ba,'fur',8,3)
   }
  }
 }
 const nose=ball(h,0,-.109,.54,.093,.064,.048,i?0xb75651:0x6e2731,'eye',16,11);
 nose.rotation.z=.012;
 dot(h,-.009,-.094,.56,.013,0xffc6ac,'light');
 const mouth=group(h,0,-.179,.531);
 for(let s of sides)thread(mouth,[[0,.023,.009],[s*.018,-.005,.008],[s*.045,-.012,.002],[s*.071,.01,-.003]],.009,dark,'skin',9,5);
 const lips=group(h,0,-.207,.496);
 ball(lips,0,0,0,.106,.092,.047,maroon,'skin');
 ball(lips,0,-.021,.021,.06,.03,.021,melon,'skin',11,6);seal(lips);seal(mouth);
 return {lips,mouth}
}
function satchel(g,i,p){
 const a=group(g,0,.035,-.242);
 const color=i?0x137269:0xab4224;
 block(a,0,0,0,.468,.458,.23,color,'leather',.064,2);
 block(a,0,.061,-.098,.494,.276,.098,i?teal:leather,'leather',.039);
 for(let s of sides){
  block(a,s*.145,-.006,-.13,.056,.325,.05,brown,'leather',.022);
  block(a,s*.145,.027,-.153,.076,.081,.025,trim,'metal',.009);
  dot(a,s*.181,-.163,-.117,.029,gold)
 }
 let pin=group(a,0,.012,-.168);pin.rotation.y=PI;
 disk(pin,0,0,0,.118,.053,gold,'metal',22);disk(pin,0,0,.03,.091,.032,ink,'enamel',22);
 emblem(pin,0,0,.055,.158,pales[i],'light',i?'spark':'star');
 let roll=group(a,0,.22,-.052);roll.rotation.z=PI*.5;
 cyl(roll,0,0,0,.073,.54,cream,'paper',17);for(let s of sides){
  cyl(roll,0,s*.168,0,.081,.051,brown,'leather',16);cyl(roll,0,s*.273,0,.034,.004,oak,'paper',14)
 }
}
function torso(a,i,p){
 ball(a,0,.017,0,.608,.646,.471,p.vest,'felt',24,16);
 ball(a,0,.082,.068,.524,.491,.379,i?0x276771:0x265771,'felt',21,15);
 const hem=rim(a,0,-.141,0,.26,.043,p.boot,'leather',27);hem.scale.y*=.805;
 const welt=rim(a,0,-.186,0,.238,.012,gold,'metal',28);welt.scale.y*=.773;
 for(let s of sides){
  let y=group(a,s*.208,.084,.178);y.rotation.z=-s*.248;
  block(y,0,0,0,.067,.346,.047,i?0x714838:leather,'leather',.019);
  block(y,0,.011,.023,.078,.069,.029,brass,'gold',.013);
  dot(y,0,-.086,.024,.022,trim)
 }
 for(let j=0;j<3;j++)dot(a,.004,.119-j*.093,.257,.037,trim,'gold');
 block(a,0,-.14,.216,.108,.086,.055,gold,'metal',.012);
 block(a,0,-.14,.247,.066,.047,.024,brown,'leather',.006);
 satchel(a,i,p);
 for(let j=0;j<2;j++){
  const scarf=rim(a,0,.223+.057*j,.027,.306-j*.012,.085-j*.012,p.scarf,'felt',32,8);
  scarf.scale.y*=.909;scarf.rotation.y=.043+.027*j;scarf.rotation.z=(j-.5)*.385
 }
 let pin=group(a,-.133,.195,.324);
 disk(pin,0,0,0,.075,.036,trim,'gold',20);
 disk(pin,0,0,.023,.056,.022,foils[i],'paint',20);
 emblem(pin,0,0,.047,.081,cream,'light',i?'spark':'star');
 for(let k=0;k<8;k++){
  let a0=(k-3.5)*.183;
  let m=block(a,sin(a0)*.368,.198+sin(a0)*.019,.028+cos(a0)*.341,.027,.009,.008,p.shine,'felt');m.rotation.y=a0
 }
}
function leg(parent,i,p,s){
 const hip=group(parent,s*.15,-.16,0);
 const shin=group(hip,0,-.179,0);
 const shoe=group(shin,0,-.186,0);
 ball(hip,0,-.078,0,.201,.321,.19,ink,'cloth');
 cyl(shin,0,-.092,0,.097,.212,p.boot,'leather',16,.849);
 rim(shin,0,-.04,0,.096,.022,i?foils[i]:leather,'leather',16);
 rim(shin,0,-.066,0,.095,.008,trim,'gold',16);
 ball(shoe,0,.019,.046,.238,.218,.327,p.boot,'leather',18,10);
 block(shoe,0,-.047,.064,.241,.084,.329,0x2b1b28,'rubber',.041);
 ball(shoe,0,-.001,.148,.234,.137,.183,i?0x284f5b:0x723427,'leather');
 block(shoe,0,.08,.127,.127,.044,.036,gold,'metal',.014);
 seal(shoe);seal(shin);seal(hip);return {hip,shin,shoe}
}
function arm(parent,i,p,s){
 let shoulder=group(parent,s*.278,.119,0),elbow=group(shoulder,0,-.215,0),paw=group(elbow,0,-.163,0);
 ball(shoulder,0,-.069,0,.203,.326,.217,p.vest,'felt');
 cyl(elbow,0,-.036,0,.103,.197,p.scarf,'felt',14,.86);
 rim(elbow,0,-.081,0,.099,.014,trim,'metal',15);
 ball(paw,0,-.05,.016,.207,.208,.193,shell,'fur');
 ball(paw,-s*.071,-.002,.081,.096,.122,.107,shell,'fur',12,8);
 ball(paw,0,-.116,.064,.102,.067,.08,p.pad,'skin',11,7);
 if((s===1)!==!!i){
  let cuff=group(elbow,s*.088,-.032,0);cuff.rotation.y=s*PI/2;
  disk(cuff,0,0,0,.088,.042,brass,'gold',18);disk(cuff,0,0,.026,.061,.032,ink,'paint',18);
  emblem(cuff,0,0,.05,.098,pales[i],'lit','spark')
 }
 seal(paw);seal(elbow);seal(shoulder);return {shoulder,elbow,paw}
}

function tail(g,i,p){
 const t=group(g,0,-.167,-.175);
 if(i){ball(t,0,.023,-.12,.255,.277,.238,shell,'fur');return seal(t)}
 const a=stainGeo(new T.TubeGeometry(new T.CatmullRomCurve3([vec(0,0,0),vec(-.083,.026,-.355),vec(-.379,.28,-.508),vec(-.466,.567,-.497),vec(-.414,.69,-.451)]),30,.073,10,false),(v,u,t)=>u>.843?shell:(u>.7&&u<.799||u>.458&&u<.568?p.accent:p.main));
 part(t,a,0,0,0,0xffffff,'fur');dot(t,-.414,.69,-.451,.147,shell,'fur');return seal(t)
}
function scarf(g,i,p){
 const root=group(g,.204,.233,-.155);
 ball(root,0,0,0,.179,.149,.182,p.scarf,'felt',13,9);
 const a=[];
 for(let j=0;j<2;j++){
  let o=group(root,0,0,0);
  const h=new T.CatmullRomCurve3([vec(0,0,0),vec(.066,.002,-.133),vec(.137,-.087,-.35),vec(.12,-.023,-.64),vec(.203,.002,-.887)]);
  let c=stainGeo(new T.TubeGeometry(h,21,.066,7,false),(v,u)=>{
   v.y*=.28;v.y+=sin(u*PI*2)*.073;return (u>.794&&u<.876)?p.shine:p.scarf
  });
  part(o,c,0,0,0,0xffffff,'felt');
  seal(o);a.push(o)
 }
 seal(root);return a
}
export class Courier{
 constructor(parent,id=0,shadow=true){
  this.id=id;this.pat=pats[id];let p=this.pat;
  const a=this.root=fixed(group(parent)),pivot=this.pivot=group(a),body=this.body=group(pivot,0,-.202,0);
  const face=this.head=group(body,0,.626,.032);
  roundHead(face,id,p);this.eyes=[];this.ears=[];this.legs=[];this.arms=[];
  for(let s of sides){
   this.eyes.push(eye(face,id,p,s));
   let o=group(face,s*(id?.228:.339),id?.329:.292,id?-.092:0);
   this.ears.push(ear(o,id,p,s));
   this.arms.push(arm(body,id,p,s));this.legs.push(leg(body,id,p,s))
  }
  this.mouth=muzzle(face,id,p);
  if(!id)goggles(face,p);else bunnyHat(face,p);
  this.tail=tail(body,id,p);this.scarves=scarf(body,id,p);
  torso(body,id,p);seal(face);seal(body);
  this.shadow=shadow?shadeDisk(parent,0,.015,0,1.5,1.14,.63):null;
  this.shine=halo(a,0,.073,-.16,1.96,1.96,colors[id],0);
  this.lean=0;this.wobble=0;this.swing=0;this.prev=0;this.prevD=0;this.tilt=0;this.jump=0;this.gaze=0;this.yaw=0
 }
 locate(g,p,t,dt,opts={}){
  const i=p.id,d=p.dir,w=clamp(p.walk),held=p.carried>=0,holding=p.hold>=0;
  const phased=p.pose==='reel',hang=!!p.hang;
  const float=!!p.air||!!p.fling,run=(float?.21:1)*w;
  const hover=p.twist>0?arch(.62-p.twist,0,.62):0,fast=p.dash>0||opts.dash;
  const cast=ease(p.power,0,.22),holdBeat=p.linkTime?arch(.255-p.linkTime,0,.255):0;
  const emote=opts.wink||ease(p.cheer,0,.285),wave=opts.wave||emote;
  const grin=!!emote||opts.grin,u=t+2.4921*i,airborne=held||float||hover;
  const beat=opts.time??p.stride,land=arch(p.land,0,.249)*p.impact;
  const breathing=.5+.5*sin(2.9*u),walkCycle=sin(beat),runLift=abs(walkCycle)*.063;
  let up=clamp(-p.vy*d/12,-1,1),toss=arch(p.throwTime,0,.5);
  const friend=g?.heroes[1-i],standing=friend&&!w&&dist(friend,p)<4.81;
  let yaw=opts.yaw??p.face;
  if(!opts.lock&&!w&&!held&&!p.act&&!holding&&!p.hang&&!p.fling&&this.prev>.71&&abs(turn(yaw,0))>.34)yaw=standing?clamp(atan2(friend.x-p.x,max(.86,friend.z-p.z)),-1.29,1.29):0;
  this.prev=w||p.act||airborne?0:this.prev+dt;
  if(opts.snap)this.yaw=yaw;
  this.yaw+=turn(this.yaw,yaw)*(1-Math.exp(-dt*(run>0?23:7)));
  const {body,root,pivot,head}=this;
  root.position.set(p.x,p.y,p.z);root.rotation.z=opts.spin??p.bodyTurn;
  pivot.rotation.y=d>0?-this.yaw:this.yaw;
  if(phased)pivot.rotation.y+=t*12;
  const takeoff=p.lift&&up>0?ease(p.lift,.16,.26):0;
  const settle=arch(p.land,0,.13)*p.impact;
  const bank=clamp((p.vx*cos(this.yaw)-p.vz*sin(this.yaw))*.062,-.31,.31);
  this.bank=damp(this.bank||0,opts.lock?0:bank,10,dt);
  this.brake=damp(this.brake||0,p.ground?clamp(((this.lastSpeed||0)-p.speed)/max(dt,.004)*.004,0,.31):0,13,dt);
  this.lastSpeed=p.speed;
  const reach=friend?.reel?.friend&&friend.pose==='reel'&&!phased;
  let b=1-.11*takeoff+.064*settle-.201*land+.077*up+.017*breathing-.096*holdBeat;
  let grow=1+(1-b)*.46;
  this.lean=damp(this.lean,run*.228-this.brake+(reach?.29:0)+(fast?.478:0)+land*.183-up*.074+.122*holdBeat+cast*.084+(p.glide?.436:0),17,dt);
  const bob=mix(.01*breathing,.011+runLift,run);
  body.scale.set(grow,b,grow);
  body.position.y=-PH+.615*b+bob+(held?.031:0)+(opts.seat?-.263:0);
  body.rotation.x=this.lean+(opts.lean||0);
  body.rotation.z=-this.bank+(opts.rock||0)+.065*walkCycle*run+.039*sin(u*2.5)*(1-w)+cast*(i?-.15:.13)+toss*.091;
  body.rotation.y=-.127*walkCycle*run+(opts.turn||0);
  let pose=opts.look??(standing?clamp(turn(this.yaw,atan2(friend.x-p.x,max(.38,friend.z-p.z))),-.58,.58):.194*sin(u*.83));
  this.gaze=damp(this.gaze,pose*(d>0?-1:1),7.26,dt);
  if(p.fling)body.rotation.x+=2*PI*ease(p.fling.t/p.fling.dur,.12,.88);
  head.rotation.y=this.gaze+.127*walkCycle*run;
  head.rotation.x=(opts.pitch??-.084)-.61*this.lean+.072*cos(beat*2)*run-.19*cast+.147*land-.166*up+.035*sin(u*2.53);
  head.rotation.z=(opts.nod||0)-.31*body.rotation.z+.046*sin(u*2.183)+.078*emote;
  const jig=13.1*(this.prevD-up);this.prevD=up;
  this.swing+=(-this.wobble*135-this.swing*11)*dt+jig;this.wobble=clamp(this.wobble+this.swing*dt,-.71,.71);
  this.tail.rotation.z=(i?.32:.56)*sin(u*2.57+1.85)+.234*run;this.tail.rotation.y=.634*sin(u*2.28)+.32*walkCycle*run;
  this.tail.rotation.x=-.33+.187*sin(u*2.28)-.6*run;
  for(let j=0;j<2;j++){
   let s=j*2-1,ear0=this.ears[j],eye=this.eyes[j],scarf0=this.scarves[j];
   let stride=walkCycle*s,swung=cos(beat)*s;
   ear0.rotation.z=-s*((i?.221:.126)+sin(u*3.24+s)*.059+land*.157-.13*up)+.23*this.wobble;
   ear0.rotation.x=(i?-.104:-.064)-(i?.76:.23)*w-.37*up+this.wobble*(i?.87:.42)+sin(beat+.147*s)*w*.194+sin(u*2.19+j)*.095;
   const twitch=(u+3.86*j)%6.86;
   if(twitch<.34)ear0.rotation.z+=s*.197*sin(twitch*24)*sin(PI*twitch/.34);
   if(i&&j===0)ear0.rotation.z+=.296*(1-w);
   let blink=min((u+.02*s)%3.793,(u+1.345)%6.36);
   let closed=opts.close===true||grin&&!opts.open&&(!opts.wink||j===0)||blink<.11||land>.842;
   eye.closed.visible=!!closed;eye.h.visible=!closed;
   eye.h.scale.y=clamp(1-.318*run-.41*land,.21,1.11);
   eye.brow.position.y=.143+.019*cast+.025*up+sin(u*2.29)*.01;
   eye.brow.rotation.z=-s*(.32*run+.22*(fast?1:0)+.31*cast)+.15*emote;
   eye.pupil.position.x=.005*sin(u*2.126)+this.gaze*.014;
   let {hip,shin,shoe}=this.legs[j],{shoulder,elbow,paw}=this.arms[j];
   let stepUp=max(0,-swung)*.76*run,forward=run*stride;
   hip.rotation.x=-forward*.86-stepUp*.61-land*.544;
   hip.rotation.z=s*(.064+.117*land);
   shin.rotation.x=stepUp+.119+.934*land;shoe.rotation.x=-shin.rotation.x-hip.rotation.x-forward*.163;shoe.rotation.y=s*.12;
   if(airborne||hang||opts.seat){
    hip.rotation.x=(opts.seat?-1.44:held?-1.114:-.451)+s*.371+.163*sin(u*6.75+s)-.46*up;
    hip.rotation.z=s*(held?.322:.232);
    shin.rotation.x=opts.seat?.442:held?.374:.58+s*.219-.11*up;
    shoe.rotation.x=opts.seat?.18:.207+up*.372
   }
   if(p.fling||p.pose==='kite'){
    hip.rotation.x=p.fling?-1.11:.42+s*.32;shin.rotation.x=p.fling?1.46:.52+.22*sin(t*9+s);
   }
   if(p.grab){hip.rotation.x=-.46-s*.64;shin.rotation.x=.843}
   let spread=(opts.arms??.235)+.124*sin(u*2.51+s)*.51+.131*w;
   shoulder.rotation.x=forward*.946-.127-.254*run;
   elbow.rotation.x=-.224-.41*run+.22*forward;
   if(airborne){spread=p.glide||held?1.37:1.0+.236*s+.345*up;shoulder.rotation.x=-.093-.231*up;elbow.rotation.x=-.264}
   if(fast){spread=.58;shoulder.rotation.x=.881}
   if(cast||p.act){spread+=.273;shoulder.rotation.x=mix(shoulder.rotation.x,-1.391-.374*s,max(cast,ease(p.act,.02,.4)));elbow.rotation.x=-.222}
   if(reach||p.reel?.friend&&phased){spread=.31;shoulder.rotation.x=-1.61;elbow.rotation.x=-.33}
   if(holding||hang||p.grab){
    spread=hang?.29:.334;
    shoulder.rotation.x=(hang||holding?-2.831:-2.263)+holdBeat*.618;elbow.rotation.x=-.299;
    if(hang)shoulder.rotation.x+=.264*sin(t*3.1)
   }
   if(wave&&s>0){
    shoulder.rotation.x=-.128;spread=mix(spread,2.49+.407*sin(u*12.8),wave);elbow.rotation.x=-.25
   }
   if(toss){shoulder.rotation.x=-2.084*toss;spread=.354}
   if(opts.arms!=null)spread=opts.arms;
   shoulder.rotation.z=spread*s;elbow.rotation.z=(.059+(opts.hands||0))*s;
   paw.rotation.x=.18;paw.rotation.y=-.33*s;
   scarf0.scale.set(.91,j?.8:1,j?.55:.765);scarf0.rotation.x=-.791+.8*w-.272*up+.269*this.wobble+.162*sin(u*6.27+j*2.84)+.116*j;
   scarf0.rotation.y=-.22-j*.512+.131*sin(u*4.76+j*1.4);scarf0.rotation.z=.166*j+.135*sin(u*3.4+j)
  }
  const voice=opts.talk||(g?.current?.id===i&&g.current.t>0&&g.current.t<g.current.sec-.28&&!g.sayGap);
  this.mouth.lips.visible=!!(voice||airborne||emote||cast||opts.open);
  this.mouth.lips.scale.y=voice?.633+.533*sin(t*22.36):emote?1.07:.902;
  this.shine.material.opacity=cast*.793+hover*.47+emote*.29+(.038+sin(u*2.56)*.017);
  if(this.shadow&&g)this.castFloor(g,p);
 }
 castFloor(g,p){
  let v=999,found=false,b=null;
  for(let o of g.blocks){
   if(o.off||!on(o,p,.113))continue;
   let d=(o.y-p.dir*o.h/2-pFoot(p))*p.dir;
   if(d<-.051||d>=v)continue;
   v=d;found=true;b=o
  }
  let a=this.shadow;a.visible=found&&p.carried<0&&!p.pose;
  if(found){
   a.position.set(p.x,b.y-p.dir*(b.h/2+.046),p.z);
   a.scale.set(1.37+v*.11,.984+v*.12,1);
   a.material.opacity=max(.165,.712-v*.136)
  }
 }
}
