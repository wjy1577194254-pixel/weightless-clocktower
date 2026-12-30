import {rings,tension,band} from './ribbon.mjs';
import {abs,round,PI,TAU,max,min,floor,sin,cos,hypot,clamp,mix,ease,arch,out,side,flat,plus,dist,pFoot} from './math.mjs';
import {num,padFor,keyNames,crew,raceCue} from './controls.mjs';
import {porthole,airGates,heatMeter} from './flight.mjs';
import {orderFor,glyphs} from './chimes.mjs';
import {routeState} from './constellation.mjs';
import {nextThreat,threats} from './escape.mjs';
import {kingPos,ringAttack,arcShot,cleats} from './guardian.mjs';
import {wishes,tickets} from './last.mjs';
const ink='#101a2c',deep='#101724e6',light='#fff3d7',gold='#ffda88',red='#ff8377',paper='#f7e4c9',colors=['#ffb25b','#7bf9db','#ffdd91'];
const fonts='"PingFang SC",system-ui,sans-serif',serif='"Songti SC","STSong",serif';
const tint=v=>v==='mint'?colors[1]:v==='amber'?colors[0]:gold;
const titles={
 arrive:['零号站台','距「晚风号」离港，还剩一分钟。'],
 attic:['倒过来的房间',''],
 breakout:['十一点五十九分',''],
 guardian:['最后的守钟师',''],
 morning:['同一班船','']
};
export class HUD{
 constructor(canvas,v){
  this.canvas=canvas;this.c=canvas.getContext('2d');this.view=v;this.flash=0;this.images={};
  this.resize();
 }
 resize(){
  this.w=this.view.width;this.h=this.view.height;
  this.scale=clamp(min(this.w/1330,this.h/815),.799,1.816);
  this.ratio=min(1.65,devicePixelRatio||1,2550/this.w);
  this.canvas.width=round(this.w*this.ratio);this.canvas.height=round(this.h*this.ratio);
  this.x=this.w/this.scale;this.y=this.h/this.scale;this.half=this.x/2;
  this.c.setTransform(this.ratio*this.scale,0,0,this.ratio*this.scale,0,0);
  this.c.lineCap='round';this.c.lineJoin='round';this.c.textBaseline='middle'
 }
 clear(){this.c.clearRect(0,0,this.x,this.y)}
 font(s,role=0,bold=630){this.c.font=bold+' '+s+'px '+(role?serif:fonts)}
 width(msg,s=18,role=0,b=630){this.font(s,role,b);return this.c.measureText(msg||'').width}
 text(msg,x,y,s=17,color=light,align='center',role=0,b=630,w=0){
  if(!msg&&msg!==0)return;
  const c=this.c;this.font(s,role,b);c.fillStyle=color;c.textAlign=align;
  if(w)c.fillText(msg,x,y,w);else c.fillText(msg,x,y)
 }
 disk(x,y,r,c,stroke=null,thickness=1){
  let k=this.c;k.beginPath();k.arc(x,y,max(.1,r),0,TAU);
  if(c){k.fillStyle=c;k.fill()}if(stroke){k.strokeStyle=stroke;k.lineWidth=thickness;k.stroke()}
 }
 star(x,y,r,c=gold,n=4){
  let a=this.c;a.beginPath();
  for(let j=0;j<n*2;j++){
   let k=j*PI/n,b=j%2?.354*r:r;a.lineTo(x+b*sin(k),y-b*cos(k))
  }
  a.closePath();a.fillStyle=c;a.fill()
 }
 line(a,b,x,y,color=gold,r=1.5){
  let c=this.c;c.beginPath();c.strokeStyle=color;c.lineWidth=r;c.moveTo(a,b);c.lineTo(x,y);c.stroke()
 }
 box(x,y,w,h,r=8,fill=deep,stroke=null,t=1.2){
  const c=this.c;c.beginPath();
  if(c.roundRect)c.roundRect(x,y,w,h,r);
  else{
   r=min(w/2,h/2,r);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
  }
  if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=t;c.stroke()}
 }
 shadow(a=.5,s=6){const c=this.c;c.shadowBlur=s*this.scale;c.shadowOffsetY=2*this.scale;c.shadowColor='rgba(5,9,19,'+a+')'}
 save(a=1){this.c.save();this.c.globalAlpha*=clamp(a)}
 restore(){this.c.restore()}
 stripe(y,h,from,to){
  const c=this.c,z=c.createLinearGradient(0,y,0,y+h);
  z.addColorStop(0,from);z.addColorStop(1,to);c.fillStyle=z;c.fillRect(0,y,this.x,h)
 }
 tag(text,x,y,color=light,size=16,fill=deep,border=false,compact=false){
  const w=this.width(text,size)+size*(compact?.98:1.63),h=size*(compact?1.561:1.947);
  this.box(x-w/2,y-h/2,w,h,h/2,fill,border?color+'97':null);
  this.text(text,x,y+.15,size,color);return w
 }
 wrap(text,x,y,maxWidth,size,color,b=600){
  let lines=[],line='';this.font(size,0,b);
  for(let j of text){
   if(this.c.measureText(line+j).width>maxWidth&&!/[，。！？、」…]/.test(j)){lines.push(line);line=''}
   line+=j
  }
  lines.push(line);
  for(let [i,a]of lines.entries())this.text(a,x,y+(i-(lines.length-1)*.5)*size*1.49,size,color,'center',0,b);
  return lines.length
 }
 project(o,id=-1){
  const p=this.view.project(o,id);p.x/=this.scale;p.y/=this.scale;return p
 }
 meter(x,y,w,val,color=gold,height=6,goal=-1,span=0){
  this.box(x,y,w,height,height/2,'#020c18b9');
  if(goal>=0)this.box(x+clamp(goal-span)*w,y-2.6,(clamp(goal+span)-clamp(goal-span))*w,height+5.2,3,'#ffe5ac77');
  if(val>0)this.box(x,y,max(1,w*clamp(val)),height,height/2,color);
  if(goal>=0)this.line(x+w*clamp(goal),y-4,x+w*clamp(goal),y+height+4,light,2.5)
 }
 play(g,opt={}){
  let w=this.x,h=this.y,x=this.half,c=this.c,r=g.room.id,f=g.f,flight=r==='boiler'&&['fly','light','land'].includes(f.phase),rush=r==='escape'&&f.phase==='run';
  this.clear();this.g=g;this.prefs=opt;this.tick=this.view.time;
  if(g.transition){this.shutter(ease(g.transition.t,.107,1.06));return}
  if(g.cutscene){this.movie(g);return}
  if(g.au>.2){this.shutter(ease(g.au,.16,.931));if(g.au>.6)return}
  if(opt.hide)return;
  this.save(1-ease(g.au,.073,.636));
  this.stripe(0,133,'#090e1e9c','#0b0c1a00');
  if(this.view.multi){
   this.line(x,0,x,h,'#061220c4',6.7);this.line(x,0,x,h,'#e1c383',1.4);
   for(let j=0;j<2;j++){
    this.disk(x,h/2+side(j)*11,4.3,colors[j]);this.line(x+side(j)*20,h/2,x+side(j)*6,h/2,colors[j],2)
   }
  }
  this.occupied=[];
  const active=!flight&&!rush&&!(r==='dawn'&&f.state!=='free');
  if(active){
   this.players(g);
   this.waypoints(g)
  }
  const a=g.current&&!g.sayGap?g.current:null;
  const header=!rush&&!(flight&&f.phase==='fly');
  if(header)this.head(g);else this.corner(g);
  if(flight)this.flight(g);
  if(rush)this.rush(g);
  if(r==='owl'&&!f.open)this.keeper(g);
  if(r==='chime')this.read(g);
  if(r==='dawn')this.sit(g);
  if(r==='stars'&&opt.keys&&f.artist!==-1)this.paint(g);
  if(active)this.specific(g);
  const typing=r==='dawn'&&f.state==='write'||r==='chime'&&f.read&&!f.open;
  if(g.hint&&g.guide.hint&&!rush&&!flight&&!typing)this.help(g);
  const toast=g.flash.at(-1);
  if(toast&&!rush){
   const z=toast,scale=ease(z.tt,0,.191)*out(z.t-z.tt,0,.173);
   let h0=z.kind==='secret'?19:17;
   let baseline=h-(a?142:opt.keys?101:79);
   this.save(scale);
   this.tag(z.text,x,baseline+(1-scale)*9,z.kind==='secret'?gold:z.id>=0?colors[z.id]:light,h0,deep,true);
   this.restore()
  }
  if(!flight&&!rush&&!typing&&opt.keys)this.hands(g);
  if(a)this.lineOfSpeech(a,active&&opt.keys&&!typing?61:0);
  else if(!opt.keys&&!rush&&active&&!typing)this.prompt(g);
  this.restore()
 }
 corner(g){
  const zone=num(g.index),a=g.room.title,wide=this.width(a,17,1,680);
  this.save();this.shadow(.45,3);
  this.text(zone,37,36,16,gold,'center',1,750);
  this.line(57,28,57,45,gold,1);
  this.text(a,70,36,17,light,'left',1,680);
  if(g.room.secret)this.star(86+wide,36,g.secret?8:4,g.secret?gold:'#fff3dd99',4);
  this.restore()
 }
 head(g){
  this.corner(g);
  const t=g.guide.title;if(!t)return;
  const n=this.width(t,19),w=min(n+96,this.x-520),x=this.half;
  this.box(x-w*.5,17,w,42,21,'#111929d9','#efca893f',1.11);
  this.star(x-w/2+19,38,5.3,gold);this.star(x+w/2-19,38,5.3,gold);
  this.text(t,x,38,19,light,'center',0,670,w-59)
 }
 movie(g){
  const {t,dur,id}=g.cutscene,c=this.c,w=this.x,h=this.y,x=this.half;
  let end=id==='end',a=ease(t,0,.397)*ease(dur-t,0,.418);
  const black=clamp(h*.063,25,73)*a;
  c.fillStyle='#090f19';c.fillRect(0,0,w,black);c.fillRect(0,h-black,w,black);
  let words=titles[id];
  if(words){
   let fade=id==='arrive'?ease(t,1.998,2.467)*ease(t,4.49,4.106):ease(t,.288,.874)*ease(t,dur-.117,dur-.773);
   this.save(fade);this.stripe(h-249,249,'#0f172200','#08121cbd');this.shadow(.83,8);
   const text=words[0],w0=this.width(text,33,1);
   let y=h-black-66;
   this.text(text,67,y,33,light,'left',1,760);
   this.line(68,y-35,60+w0,y-35,gold,1.31);
   this.star(77+w0,y-35,6,gold);
   if(words[1])this.text(words[1],68,y+39,17,light,'left',0,560);
   this.restore()
  }
  if(end&&t>8.546){
   this.save(ease(t,8.816,10.537)*ease(t,16.624,15.319));this.stripe(h-299,299,'#110c1200','#1e192ac9');
   this.shadow(.77,7);
   this.text('零点整。',x,h-156,28,light,'center',1,710);
   this.text('晚风号，准时晚了一分钟。',x,h-113,22,light,'center',1,610);
   this.restore()
  }
  this.save(a*.78);
  this.text(this.prefs.pads?'手机点「跳过」'+(this.prefs.skip?'  1 / 2':''):'空格  跳过',w-36,h-black*.5,13,light,'right');this.restore()
 }
 shutter(a){
  const c=this.c;
  if(a<=0)return;
  c.save();const w=this.x,h=this.y,r=hypot(w,h)*.508*(1-a);
  c.beginPath();c.rect(0,0,w,h);c.arc(w*.5,h*.5,r,0,TAU,true);
  c.fillStyle='#091522';c.fill('evenodd');
  if(r>1){
   c.strokeStyle='#e7bd76';c.lineWidth=2.1;c.beginPath();c.arc(w*.5,h*.5,r,0,TAU);c.stroke();
   this.disk(w*.5,h*.5,r+5,null,'#947055',1)
  }
  if(a>.85){this.save(ease(a,.85,1));this.star(w*.5,h*.5,12,gold);this.restore()}
  c.restore()
 }
 lineOfSpeech(a,extra=0){
  const x=this.half,y=this.y-55-extra,k=a.id,msg=a.line,color=colors[k]||gold,w=min(this.x*.783,this.width(msg,21,0,580)+135);
  const alpha=out(a.t,0,.167)*ease(a.sec-a.t,0,.19),drift=(1-alpha)*6;
  this.save(alpha);this.stripe(this.y-172-extra,172+extra,'#10131e00','#09121c87');
  if(this.prefs.big||this.width(msg,21)>w-113){
   this.box(x-w*.5,y-36,w,72,18,deep,'#ffeed63e');
   this.text(crew[k],x-w*.5+43,y,19,color);
   this.wrap(msg,x+37,y,min(w-115,976),this.prefs.big?23:20,light)
  }else{
   this.box(x-w*.5,y-25+drift,w,50,24,'#0c1424de','#ffe8c73d');
   this.text(crew[k],x-w*.5+45,y+drift,18,color);
   this.line(x-w*.5+81,y-8+drift,x-w*.5+81,y+8+drift,color+'80',1);
   this.text(msg,x+39,y+drift,21,light,'center',0,580)
  }
  this.restore()
 }
 help(g){
  const hint=g.guide.hint,w=min(this.width(hint,17)+45,this.x*.697),x=this.half;
  let h=this.width(hint,17)>w-35?68:39;
  const dy=g.room.id==='owl'||g.room.id==='engine'&&g.f.ready?43:0;
  this.save(ease(g.hint,0,.429));this.box(x-w/2,68+dy,w,h,14,'#081321e8','#e9bf6a75');
  this.wrap(hint,x,68+h/2+dy,w-31,17,'#f9e5c5',550);this.restore()
 }
 prompt(g){
  const pp=g.heroes,n=g.near;
  let h=this.y;
  let any=false;
  for(let j=0;j<2;j++){
   let p=pp[j],text='';
   if(g.canLift(p))text='拉上来  ·  接搭档上高台';
   else if(g.catchWindow(p))text='接住  ·  按住爱心';
   else if(n[j])text='互动  ·  '+n[j].action;
   else if(p.carried>=0)text='跳  ·  自己跳下';
   else if(p.hold>=0)text='抛  ·  '+(g.room.target?.(g,p)?'已瞄准':'摇杆选方向');
   else if(p.hang)text='跳  ·  松手';
   else if(g.index===0&&!g.f.stolen&&g.real<28)text='推摇杆移动';
   else if(g.index===0&&!g.f.open&&g.f.stolen&&!g.heroes.some(p=>p.ground==='porch')&&dist(...pp)<2.36)text='抱  ·  举起搭档';
   else if(g.atExit(p))text='等着你呢';
   if(text){
    const value=crew[j]+'   '+text;
    let w=this.width(value,16)+41;let x=j?this.x-w/2-30:30+w/2;
    this.tag(value,x,h-41,colors[j],16,deep,true);any=true
   }
  }
 }
 hands(g){
  const c=this.c,h=this.y;
  const roles=[0,1].map(j=>padFor(g,j));
  for(let j=0;j<2;j++){
   let p=roles[j],l=keyNames[j],x=j?this.x-16:16;
   const texts=[1,2,4,8,16].filter(k=>p.keys[k]).map(k=>l[k]+' '+p.keys[k]);
   let s=(j?'↑↓←→':'WASD')+'  ·  '+texts.join('   '),size=15.6;
   let w=min(this.half-26,this.width(s,size)+34);
   this.box(j?x-w:x,h-52,w,36,12,'#0e1829df',colors[j]+'72');
   this.text(s,j?x-w/2:x+w/2,h-34,size,colors[j],'center',0,630,w-24)
  }
 }
 players(g){
  let h=this.y,w=this.x,x=w*.5;
  const v=this.view,m=v.multi,hero=[];
  for(let j=0;j<2;j++){
   let p=g.heroes[j],a=v.dolls[j].root.position,center=this.project(a,j);
   let top=this.project(plus(a,0,-p.dir*(j?1.694:1.356),0),j);
   let bottom=this.project(plus(a,0,p.dir*.815,0),j);
   if(g.room.id==='ribbon'&&g.f.flight&&g.f.flight.id!==j)continue;
   if(center.z>1||center.z< -1)continue;
   let r=clamp(hypot(top.x-bottom.x,top.y-bottom.y)*.231,8,51.1);
   this.occupied.push({x:center.x,y:center.y-p.dir*r*.291,w:r*2.72,h:r*4.4});
   let px=clamp(top.x,31+(m&&j?x:0),(m&&!j?x:w)-31),py=clamp(top.y-p.dir*15,95,h-56);
   if(p.hold!==-1)continue;
   let verbose=!!(g.signal||g.calls[j]||m||g.real<5.62||g.index<2&&g.real<19);
   let calling=g.calls[j]>.031;
   hero.push({p,px,py,r,verbose,j,calling})
  }
  if(hero.length===2&&abs(hero[0].px-hero[1].px)<84&&abs(hero[0].py-hero[1].py)<31){
   const sep=(86-abs(hero[0].px-hero[1].px))*.5,rev=hero[0].px>hero[1].px?-1:1;
   hero[0].px-=sep*rev;hero[1].px+=sep*rev
  }
  for(let {p,px,py,r,verbose,j,calling}of hero){
   if(calling)this.disk(px,py,18+11*(1.67-g.calls[j]),null,colors[j]+'99',2.5);
   if(verbose){
    let msg=crew[j]+(calling?'！':'');
    this.tag(msg,px,py,ink,14,colors[j],false,true);this.occupied.push({x:px,y:py,w:60,h:28})
   }
   const q=py-p.dir*(verbose?15:0);
   const c=this.c;c.beginPath();c.moveTo(px-6,q+p.dir*2);c.lineTo(px+6,q+p.dir*2);c.lineTo(px,q-p.dir*4);c.closePath();c.fillStyle=colors[j];c.strokeStyle='#222230b0';c.lineWidth=2;c.stroke();c.fill()
  }
 }
 waypoints(g){
  const v=this.view,h=this.y,w=this.x,help=!!(g.signal||g.hint);
  for(let m of g.guide.marks||[]){
   const id=m.color==='mint'?1:m.color==='amber'?0:-1;
   let prefer=id>=0?id:flat(g.heroes[0],m)<=flat(g.heroes[1],m)?0:1;
   if(v.multi&&g.f.open&&g.atExit(g.heroes[prefer]))prefer=1-prefer;
   const p=this.project(m,prefer),cam=v.multi?prefer:-1;
   if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.z>1)continue;
   const far=!p.visible;
   const label=m.label||'';
   if(!label||(!help&&g.room.id==='stars'&&label==='星光'))continue;
   let col=tint(m.color),s=help?17:15;
   let text=far?(p.x>(cam===0?this.half/2:cam===1?1.5*this.half:this.half)?label+'   ›':'‹   '+label):label;
   let width=this.width(text,s)+30,left=(cam===1?this.half:0)+width*.5+15,right=(cam===0?this.half:w)-width*.5-15;
   let x=clamp(p.x,left,right),y=clamp(p.y-51+3*sin(this.tick*2.888),102,h-114);
   let overlap=(a,b)=>this.occupied.some(r=>abs(r.x-a)<(r.w+width)*.5+4&&abs(r.y-b)<r.h*.5+17);
   if(overlap(x,y)){
    let ok=false;
    for(const [dx,dy]of [[0,-39],[width*.666,1],[-width*.761,1],[0,-74],[width,12],[-width,12],[0,99],[0,-104]]){
     let xx=clamp(x+dx,left,right),yy=clamp(y+dy,91,h-116);
     if(!overlap(xx,yy)){ok=true;x=xx;y=yy;break}
    }
    if(!ok&&!help)continue
   }
   if(p.visible&&hypot(p.x-x,p.y-y)<236){
    let r0=hypot(p.x-x,p.y-y),u=(r0-9)/max(.01,r0);
    if(r0>32)this.line(x,y,mix(x,p.x,u),mix(y,p.y,u),col+'bb',1.3);
    this.star(p.x,p.y,help?7:5,col);
   }
   this.tag(text,x,y,col,s,far?'#101a2be7':'#131925d9',true);
   this.occupied.push({x,y,w:width,h:32})
  }
 }
 specific(g){
  const f=g.f,v=this.view,t=this.tick,r=g.room.id,x=this.half,w=this.x,h=this.y;
  let o=g.target();
  if(r==='ribbon'&&!f.open&&f.across<0){
   const a=f.flight,n=a&&rings(f.lap)[a.next];
   const pct=a?(a.z+5.5)/11:tension(g);
   this.box(x-154,66,308,33,14,deep);
   this.text(a?'穿环 '+a.next+'/'+rings(f.lap).length:pct>=.999?'起跳！':'拉紧',x-107,83,15,gold);
   this.meter(x-60,79,196,pct,f.lit||!a&&pct>=.999?colors[1]:gold,8,n?(n[1]+5.5)/11:-1,band(g)/11);
  }
  if(r==='lost'&&o&&!o.lock){
   const ready=g.pinValid(o)&&!o.frozen;
   let u=clamp((o.y-.769)/9.452),q=clamp((o.notch-.769)/9.452);
   this.box(x-163,69,326,34,14,deep);
   this.text(o.frozen?'松开':ready?'定住！':'等金圈',x-116,86,15,ready?colors[1]:gold);
   this.meter(x-69,82,201,u,ready?colors[1]:'#eab673',8,q,.12);
   if(ready)this.disk(x-69+201*u,86,6,light)
  }else if(r==='engine'&&o&&!f.sync&&f.active){
   const ready=f.ready&&g.pinValid(o);
   this.box(x-156,69,312,33,15,deep);
   this.text(f.ready?ready?'薄荷定住！':'等金色区域':'上蓝齿轮',x-97,86,15,ready?colors[1]:gold);
   let a=((o.angle-1.501+PI)%TAU+TAU)%TAU;
   this.meter(x-33,82,166,0,colors[1],8,.5,g.help?.109:.084);
   this.disk(x-33+166*a/TAU,86,6,ready?colors[1]:light);
  }else if(r==='echo'&&(f.phase===2||f.phase===3||f.phase===4&&f.crossed)){
   let a=f.phase===4?f.bridge:f.ghost?1-f.play/max(1,f.tape.length-1):0;
   this.meter(x-94,65,188,a,f.lit||a>.955?colors[1]:gold,6)
  }else if(r==='swing'&&!f.open){
   for(let j of [0,1]){
    let k=f.grabbed[j];if(k<0)continue;
    let s=f.swings[k];
    if(s.a>.369&&s.v>-.437){
     const pos=this.project(g.heroes[j],j);let y=pos.y+68;
     if(pos.visible&&y<h-104)this.tag('跳  →',pos.x,y,ink,14,colors[j])
    }
   }
  }
 }
 read(g){
  const f=g.f;
  if(f.open||f.game)return;
  if(!this.prefs.keys)return;
  if(f.read){
   const y=this.y*.25;
   for(let j=0;j<2;j++)this.tag(tickets[j],this.half+side(j)*this.x*.227,y,colors[j],18,deep,true)
  }else if(!f.count.every(n=>n===4)){
   for(let j=0;j<2;j++){
    let s=crew[1-j]+'敲   '+orderFor(g,j).map((k,i)=>i<f.count[1-j]?'✓':glyphs[k]).join('  ');
    this.tag(s,this.half+side(j)*this.x*.239,g.hint?164:99,colors[j],16,deep,true)
   }
  }
 }
 paint(g){
  const st=routeState(g),j=st.artist;
  if(st.done)return;
  let text=crew[j]+'按住 '+keyNames[j][1]+' 往右画，用'+(j?' ↑ ↓ ':' W S ')+'调整方向，'+keyNames[j][2]+' 退笔';
  this.tag(text,this.half,this.y-(g.current?185:91),colors[j],16,deep,true)
 }
 sit(g){
  let f=g.f;
  if(f.state==='free')return;
  for(let j=0;j<2;j++){
   let x=this.half+side(j)*this.x*.283,y=this.y*.197;
   if(f.state==='write'){
    const title=f.sent[j]?crew[j]+'折好了':!this.prefs.keys?crew[j]+'在写信':wishes(j)[f.choice[j]];
    this.tag(title,x,y,colors[j],17,deep,true);
    if(this.prefs.keys&&!f.sent[j])this.tag(keyNames[j][4]+' 换一句   '+keyNames[j][8]+' 折好',x,y+43,light,16)
   }else if(f.state==='watch'){
    this.meter(this.half-166+174*j,68,158,f.release[j],colors[j],7);
    if(this.prefs.keys)this.tag('按住 '+keyNames[j][4],x,y,colors[j],17,deep,true)
   }
  }
 }
 health(n,m,x,y){
  for(let j=0;j<m;j++){
   const u=x+(j-(m-1)*.5)*24;
   const c=this.c;
   c.beginPath();c.moveTo(u,y+7);c.bezierCurveTo(u-19,y-6,u-6,y-14,u,y-6);c.bezierCurveTo(u+6,y-14,u+19,y-6,u,y+7);
   c.fillStyle=j<n?red:'#48323d';c.fill();c.strokeStyle=j<n?'#ffd68a':'#805251';c.lineWidth=1;c.stroke()
  }
 }
 flight(g){
  const f=g.f,w=this.x,h=this.y,x=this.half,j=f.j;
  const tips=this.prefs.keys;
  if(f.phase==='land')return;
  if(f.phase==='light'){
   this.tag(tips?'阿橘按住 E 点火':'阿橘用手指左右来回摩擦',x,h*.283,colors[0],18,deep,true);
   this.meter(x-97,h*.283+29,194,f.light,colors[0],8);
   return
  }
  const o=porthole(g,j),dist=o.x-f.x;
  let good=hypot(f.y-o.y,f.z-o.z)<o.r-.459+min(2.5,.473*f.miss)+(g.help?.713:0),alert=dist<12;
  let y=this.y*.209,z=104;
  const heatGoal=clamp((o.y-2.716)/11.795);
  this.box(x-177,15,354,49,22,deep,'#fff4e64b');
  this.text('云门   '+(j+1)+' / '+airGates.length,x-101,39,18,light);
  this.line(x-31,28,x-31,49,gold+'6a');
  this.text(good?'已对准':alert?'调整一下':'穿过云门',x+22,39,16,good?colors[1]:alert?red:gold);
  this.text(max(0,round(dist))+' m',x+118,39,17,light);
  const cross=o0=>this.project(o0);
  const q=cross({x:o.x,y:f.y,z:f.z}),b=cross(o);
  if(q.visible&&b.visible){
   let diff=hypot(q.x-b.x,q.y-b.y);
   if(diff>12&&alert)this.line(q.x,q.y,b.x,b.y,(good?colors[1]:gold)+'86',1);
   const col=good?colors[1]:light;
   this.disk(q.x,q.y,10,'#15243884','#102031',3);
   this.disk(q.x,q.y,10,null,col,2);
   this.disk(q.x,q.y,2.66,col);
   for(let s of [-1,1]){
    this.line(q.x+6*s,q.y,q.x+16*s,q.y,col,2);this.line(q.x,q.y+6*s,q.x,q.y+16*s,col,2)
   }
  }
  const y0=clamp(this.y*.189,118,280),r=73;
  this.box(19,y0,174,213,22,'#0b1a2bdb','#e6b77572');
  let cx=106,cy=y0+91;
  this.line(cx-r,cy,cx+r,cy,'#fbe2a361');
  this.line(cx,cy-r,cx,cy+r,'#fbe2a361');
  const radar=(d)=>clamp(d*6.149,-69,69);
  let xx=radar(o.z-f.z),yy=radar(f.y-o.y),col=good?colors[1]:gold;
  this.disk(cx+xx,cy+yy,(o.r-.34)*6.149,col+'2b',col,2.82);
  this.disk(cx,cy,4.89,light);this.line(cx-11,cy,cx+11,cy,light,2);
  this.line(cx,cy+6,cx,cy-7,light,2);
  this.meter(cx-65,y0+171,130,f.heat,colors[0],8,heatGoal,.12);
  this.text('火力',cx-45,y0+196,13,colors[0]);this.text(round(f.heat*100)+'%',cx+48,y0+196,13,light);
  if(f.stall)this.tag('稳住，再试一次',x,97,red,18,deep);
  if(!g.current||g.sayGap){
   const a=o.y-f.y,b=o.z-f.z;
   this.tag('阿橘  ·  '+(abs(a)<1.6?'保持高度':a<0?'放气 ↓':'添火 ↑')+(tips?'   E / 空格':''),201,h-62,colors[0],17,deep,true);
   this.tag('薄荷  ·  '+(abs(b)<1.72?'保持航向':b<0?'向左 ←':'向右 →')+(tips?'   L 缓行':''),w-201,h-62,colors[1],17,deep,true)
  }
 }
 rush(g){
  const f=g.f,h=this.y,x=this.half,heal=g.help?5:3;
  let cue=raceCue(g);
  let y=92;
  this.box(x-183,15,366,47,20,deep);this.health(max(0,heal-f.miss),heal,x-94,40);
  this.meter(x-10,36,169,f.i/threats.length,gold,6);
  for(let k of [4,9,16])this.disk(x-10+169*k/16,39,4.4,f.i>=k?gold:ink,light);
  if(f.stun){
   this.tag('时间回卷  ·  再试一次',x,this.y*.37,light,26,deep,true);return
  }
  if(f.countdown){
   this.tag(f.countdown>.82?'准备':'跑！',x,h*.31,light,36,deep,true);return
  }
  if(cue){
   const {d,k,now,group,text,who,ok,press}=cue,col=who===-1?gold:colors[who];
   const key=this.prefs.keys?press?'  '+(who===-1?keyNames[0][press]+' + '+keyNames[1][press]:keyNames[who][press]):'  W S / ↑ ↓':'';
   let t=group+'   '+text+(!ok?key:'');
   let w=max(264,this.width(t,28)+64);
   this.box(x-w/2,75,w,70,19,now&&!ok?col:deep,col);
   this.text(t,x,101,27,now&&!ok?ink:col);
   this.meter(x-w*.384,125,w*.768,1-clamp(d/18.43),now&&!ok?'#5c3426':col,5);
   if(!now){
    const k0=k==='race'?5.416:4.68;
    this.line(x+w*.768*(.5-k0/18.43),119,x+w*.768*(.5-k0/18.43),136,light,2)
   }
  }
  if(f.miss&&f.hit.some(n=>n>.145)){
   this.save(clamp(1.4*max(...f.hit)));
   this.stripe(0,124,'#fb3b2d82','#e92d2f00');
   this.stripe(h-127,127,'#e92d2f00','#fb3b2d83');
   if(g.flash.length)this.tag(g.flash.at(-1).text,x,h*.795,red,19,deep,true);
   this.restore()
  }
 }
 keeper(g){
  const f=g.f,h=this.y,w=this.x,x=this.half,t=this.tick;
  const hp=g.help?5:3;
  this.box(x-166,69,332,35,16,'#111725d9');
  this.health(f.hearts,hp,x-88,88);
  for(let k=0;k<7;k++){
   let base=f.round<4?f.round:4+f.cut;
   this.star(x-2+k*24,86,base>k?9:7,base>k?gold:'#65535b')
  }
  if(f.hurt){this.save(f.hurt);this.stripe(0,h*.24,'#fb3d30ac','#ff552100');this.stripe(h*.829,h*.171,'#ff552100','#fb3d30ac');this.restore()}
  if(f.action==='bait'&&f.charge>.017){
   this.meter(x-88,112,176,f.charge,f.charge>.72?red:gold,8)
  }
  if(f.action==='dive'&&g.dir===side(f.round)){
   this.tag('现在翻转！',x,h*.275,ink,23,colors[0]);return
  }
  if(f.action==='fire'){
   const q=arcShot(g),lock=!f.pin&&f.clock>1.09&&abs(q.x)<(g.help?11.2:9.6);
   if(f.pin)this.meter(x-81,113,162,f.freeze/(g.help||f.misses>2?13.211:8.163),colors[1],7);
   if(lock)this.tag('薄荷  ·  定住',x,h*.221,ink,18,colors[1])
  }
  if(f.action==='ride'){
   let pos=cleats[f.cut];
   this.meter(x-109,119,218,(f.bank+12)/24,f.lined?colors[1]:gold,8,(pos.x+12)/24,.092)
  }
  const wave=ringAttack(g);
  if(wave.active&&g.dir===wave.dir){
   for(let j=0;j<2;j++){
    let p=g.heroes[j],d=hypot(p.x-wave.from,p.z)-wave.r;
    if(d>-.64&&d<3.674&&p.ground&&f.wave>1.236&&!p.pose){
     let a=this.project(p,j);this.tag('跳',clamp(a.x,49,w-49),clamp(a.y+p.dir*96,146,h-114),ink,21,colors[j])
    }
   }
  }
 }
}
