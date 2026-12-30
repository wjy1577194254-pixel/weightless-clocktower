const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const $=id=>document.getElementById(id);
const tau=2*Math.PI;
export function controls(send,notice){
 const keys=Array.from(document.querySelectorAll('[data-key]'));
 const pad=$('movepad'),nub=$('nub'),base=$('base'),board=$('board'),ctx=board.getContext('2d');
 let moving=null,pressed=new Map(),ink=null,startAt=null,active=false,layout=null,accel=false,cal=null,seen=0;
 let x=0,z=0,b=0,tilt=0,n=0,down=0,last=0,lastPacket='',trail=[],draft=[],wheel=0;
 let mark=0,dragAt=0,observed='',inkAt=0,measured='',epoch=-1;
 const tick=()=>performance.now();
 function push(force=false){
  if(!active)return;
  let ms=tick(),a=Math.round(x*125)/125,d=Math.round(z*125)/125,t=Math.round(tilt*100)/100;
  if(!down&&!force&&ms-last<15)return;
  const id=[a,d,b,t].join('/');
  if(!down&&!force&&id===lastPacket&&ms-last<169)return;
  lastPacket=id;last=ms;
  send({t:'input',x:a,z:d,b,down,n,tilt:layout?.steer?t:0});down=0
 }
 function press(k){
  const old=b;
  b=0;for(let p of pressed.values())b|=p;
  down|=(b&~old);
  for(let el of keys)el.classList.toggle('down',!!(b&+el.dataset.key));
  if(down&&navigator.vibrate)navigator.vibrate(6);
  push(true)
 }
 const grab=(el,e)=>{try{el.setPointerCapture(e.pointerId)}catch{}};
 for(let el of keys){
  el.addEventListener('pointerdown',e=>{
   if(!active||el.hidden||pressed.has(e.pointerId)||e.button>0)return;
   e.preventDefault();grab(el,e);pressed.set(e.pointerId,+el.dataset.key);press()
  })
 }
 function turn(e){
  if(e.pointerId!==moving)return;
  let r=base.getBoundingClientRect(),cx=startAt?.x??r.x+r.width/2,cy=startAt?.y??r.y+r.height/2,l=r.height*.30;
  let dx=e.clientX-cx,dy=e.clientY-cy;
  if(layout?.steer)dy=0;
  let m=Math.hypot(dx,dy)||1;
  let a=clamp((m/l-.098)/.864),vel=a*(.65+.35*a);
  x=vel*dx/m;z=vel*dy/m;
  nub.style.transform='translate('+Math.round(dx/m*Math.min(m,l)*.902)+'px,'+Math.round(dy/m*Math.min(m,l)*.902)+'px)';
  push()
 }
 pad.addEventListener('pointerdown',e=>{
  if(!active||moving!=null||e.button>0)return;
  e.preventDefault();moving=e.pointerId;grab(pad,e);
  let r=base.getBoundingClientRect();
  const cx=r.x+r.width*.5,cy=r.y+r.height*.5;
  let d=Math.hypot(e.clientX-cx,e.clientY-cy);
  startAt=d>r.height*.62?{x:e.clientX,y:e.clientY}:null;
  if(startAt)base.style.translate=(startAt.x-cx)+'px '+(startAt.y-cy)+'px';
  turn(e);push(true)
 });
 // A stroke is mapped to the same coordinate space as the bridge planks, including the wide end caps.
 function effort(e,phase){
  if(!layout||e.pointerId!==ink)return;
  const r=board.getBoundingClientRect(),k=layout.type,a=k==='paint'?.092:0;
  let u=clamp(((e.clientX-r.left)/r.width-a)/(1-2*a)),v=clamp(((e.clientY-r.top)/r.height-a)/(1-2*a));
  let ms=tick();
  if(phase==='move'&&ms-mark<9)return;
  if(phase==='down')trail=[];
  if(k==='seal'){
   if(phase==='down')draft.push([-1,-1]);
   if(phase!=='up'&&draft.length<367)draft.push([500*u,500*v]);
   inkAt=ms
  }
  if(k==='rub'){
   trail.push([u,v,ms]);trail=trail.slice(-28);
   if(phase!=='up')dragAt=ms
  }
  mark=ms;
  send({t:'gesture',k,phase,n,x:+u.toFixed(4),y:+v.toFixed(4)});redraw(true)
 }
 board.addEventListener('pointerdown',e=>{
  if(!active||ink!=null||!['rub','seal','paint'].includes(layout?.type))return;
  e.preventDefault();ink=e.pointerId;grab(board,e);effort(e,'down')
 });
 function release(e){
  if(e&&e.type==='lostpointercapture'&&e.target===document)return;
  if(!e||moving===e.pointerId){
   moving=null;x=z=0;startAt=null;nub.style.transform='none';base.style.translate='none';push(true)
  }
  if(!e||ink===e.pointerId){
   if(ink!=null&&e)effort(e,'up');ink=null
  }
  if(!e){pressed.clear();press()}else if(pressed.delete(e.pointerId))press()
 }
 window.addEventListener('pointermove',e=>{turn(e);effort(e,'move')},{passive:true});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,release);
 for(let ev of ['contextmenu','dragstart','gesturestart','selectstart','dblclick'])window.addEventListener(ev,e=>{
  if(e.target.tagName!=='INPUT')e.preventDefault()
 });
 window.addEventListener('touchmove',e=>{if(e.target.tagName!=='INPUT')e.preventDefault()},{passive:false});
 function reset(){
  release();x=z=down=tilt=0;lastPacket='';push(true);trail=[];draft=[];inkAt=0;observed='';mark=0;cal=null
 }
 function connect(start,sequence,q){
  const changed=!!start!==active||sequence!==epoch||layout?.type!==q?.type;
  if(changed){reset();measured=''}
  epoch=n=sequence;active=!!start;layout=q;
  if(!active)return;
  if(!layout?.steer&&accel)disableTilt();
  if(changed)push(true);
  if(q?.type==='seal'&&(changed||ink===null&&tick()-inkAt>225))draft=Array.from(q.ink||[]);
  redraw(changed)
 }
 function resize(){reset();redraw(true)}
 window.addEventListener('resize',resize);
 if(window.ResizeObserver)new ResizeObserver(()=>redraw(true)).observe(board);
 function redraw(force=false){
  if(!active||!layout||!['rub','paint','seal','sent','watch'].includes(layout.type))return;
  const r=board.getBoundingClientRect();if(r.width<1||r.height<1)return;
  const w=r.width,h=r.height,ms=tick(),j=layout.j;
  let key=JSON.stringify([layout.route,layout.heat,layout.phase,layout.ink,layout.type,Math.floor(w),Math.floor(h)]);
  if(!force&&key===observed)return;
  observed=key;const d=Math.min(2,window.devicePixelRatio||1);let bounds=w+':'+h+':'+d;
  if(measured!==bounds){measured=bounds;board.width=Math.round(w*d);board.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
  let color=j?'#80fbe1':'#ffbb70',pale='#ffe3a4';
  const s=Math.min(w,h),ng=(a,b)=>a+Math.random()*(b-a);
  function circle(u,v,r,c){ctx.globalAlpha=1;ctx.fillStyle=c;ctx.beginPath();ctx.arc(u,v,r,0,tau);ctx.fill()}
  function line(x,y,u,v,w,c){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
  ctx.lineJoin=ctx.lineCap='round';
  const gradient=(a,b)=>{const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)};
  if(layout.type==='rub'){
   gradient('#623226','#311d21');let bx=w/2,by=h*.53;
   for(let a=-30;a<30;a++){
    let v=h/2+a*12;line(0,v-7,w,v+7,3,'#dab6710e');line(0,v-4,w,v+10,2,'#1e121833')
   }
   const g=ctx.createRadialGradient(bx,by,s*.055,bx,by,s*.688);g.addColorStop(0,'#ffc05bc0');g.addColorStop(.47,'#ff683376');g.addColorStop(1,'#be441e00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   for(let d of [-1,1]){
    let u=bx+w*.38*d;
    line(u,by,u-d*w*.163,by,3,pale);line(u,by,u-d*13,by-10,3,pale);line(u,by,u-d*13,by+10,3,pale)
   }
   circle(bx,by,Math.min(w*.171,h*.259),'#381e219e');
   ctx.font='800 '+Math.round(Math.min(h*.27,w*.17))+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=pale;ctx.fillText('火',bx,by);
   trail=trail.filter(q=>ms-q[2]<283);
   for(let u of trail){
    const age=(ms-u[2])/283;
    circle(u[0]*w,u[1]*h,10*(1-age),'#ffce647d');
    for(let a=0;a<3;a++)circle(u[0]*w+ng(-.15,.15)*s*age,u[1]*h+ng(-.38,.14)*s*age,ng(.7,2.6),a?'#ffdf6e':'#fd7a3b')
   }
  }else if(layout.type==='paint'){
   const a=layout.route,px=u=>w*(.092+.816*u),py=v=>h*(.092+.816*v);
   gradient('#182443','#362945');
   for(let u=1;u<16;u++)line(px(u/16),py(0),px(u/16),py(1),.6,'#e0dfff27');
   for(let v=1;v<10;v++)line(px(0),py(v/10),px(1),py(v/10),.6,'#d5eaff32');
   for(let [cx,cy,r]of a.voids){
    const t=r*(a.light?.68:.9)*.816;
    ctx.beginPath();ctx.ellipse(px(cx),py(cy),w*t,h*t,0,0,tau);ctx.fillStyle='#271527';ctx.fill();ctx.strokeStyle='#ff7491cc';ctx.lineWidth=2;ctx.stroke();
    for(let dir of [-1,1])line(px(cx)-5,py(cy)-5*dir,px(cx)+5,py(cy)+5*dir,2,'#ff7798')
   }
   const pts=a.points;
   function path(l,c){
    ctx.lineWidth=l;ctx.strokeStyle=c;ctx.beginPath();pts.forEach((v,j)=>ctx[j?'lineTo':'moveTo'](px(j/31),py(v)));ctx.stroke()
   }
   path(16,color+'35');path(4,color);
   for(let [i,[u,v]]of a.stars.entries()){
    const x=px(u),y=py(v);
    ctx.fillStyle=a.got[i]?color:pale;ctx.beginPath();
    for(let j=0;j<10;j++){
     let r=(j%2?.48:1)*clamp(s*.065,10,18),b=-tau*.25+j*tau/10;
     ctx.lineTo(x+r*Math.cos(b),y+r*Math.sin(b))
    }
    ctx.closePath();ctx.strokeStyle='#311e3b';ctx.lineWidth=2;ctx.stroke();ctx.fill();
    if(a.got[i])circle(x,y,4,'#215061')
   }
   let x=px(0),y=py(a.knots[0]);circle(x,y,7,pale);circle(x,y,4,'#293752');
   x=px(1);y=py(a.knots[1]);circle(x,y,9,a.done?color:pale);
   line(x,y,x,y-28,2,pale);ctx.fillStyle=pale;ctx.beginPath();ctx.moveTo(x,y-28);ctx.lineTo(x-16,y-21);ctx.lineTo(x,y-16);ctx.fill();
   x=px((pts.length-1)/31);y=py(pts[pts.length-1]);
   circle(x,y,17,a.bad?'#ff677676':color+'55');circle(x,y,9,a.bad?'#ff8088':color);circle(x,y,4,'#fffbe5')
  }else{
   const seq=layout.type==='seal'?draft:layout.ink||[];
   gradient('#fcdfb2','#f6d69f');
   for(let y=6;y<h;y+=24)line(0,y,w,y,.9,'#9c63342b');
   let last=null;for(let q of seq){
    if(q[0]<0){last=null;continue}
    let p=[w*q[0]/500,h*q[1]/500];
    line(...(last||p),...p,3,'#753c37');last=p
   }
   $('inklabel').textContent=seq.length||layout.type!=='seal'?'':'在这里写字或画画'
  }
 }
 function orient(e){
  if(!accel||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
  const a=(window.screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  const v=Math.cos(a)*e.gamma+Math.sin(a)*e.beta;
  if(cal===null)cal=v;
  seen=tick();
  const dx=v-cal;tilt=tilt*.54+.46*Math.sign(dx)*clamp((Math.abs(dx)-2.3)/19)
 }
 function disableTilt(){
  accel=false;cal=null;tilt=0;window.removeEventListener('deviceorientation',orient);$('tilt').classList.remove('active');$('tilt').textContent='体感';push(true)
 }
 async function toggleTilt(){
  if(accel){disableTilt();notice('已切回摇杆');return}
  try{
   const D=window.DeviceOrientationEvent;
   if(!D)throw Error('motion unavailable');
   if(typeof D.requestPermission==='function'&&await D.requestPermission()!=='granted')throw Error('motion blocked');
   cal=null;accel=true;seen=tick()-500;window.addEventListener('deviceorientation',orient);
   $('tilt').classList.add('active');$('tilt').textContent='摇杆';
   notice('稳住一秒校准，轻轻左右倾斜');
   setTimeout(()=>{if(accel&&cal===null){disableTilt();notice('没有收到体感数据，摇杆照常可用')}},1800)
  }catch{disableTilt();notice('当前浏览器未开放体感，请用摇杆掌舵')}
 }
 let pending=0;
 function raf(){
  if(active&&layout){
   if(accel&&tick()-seen>660)tilt=0;
   if(layout.type==='rub'&&trail.length)redraw(true);
   push()
  }
  requestAnimationFrame(raf)
 }
 requestAnimationFrame(raf);
 return {connect,reset,toggleTilt,alive:()=>push(true)}
}
