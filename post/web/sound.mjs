// Score playback plus synthesized foley. Every effect is generated here, nothing is sampled.
import {clamp,mix,max,min,sin,PI,TAU,abs,floor,round} from './math.mjs';
const scores={
 port:['minute',.9],dawn:['minute',1],work:['clockwork',.86],sky:['flight',1],
 quiet:['lantern',.94],chase:['chase',1],boss:['tower',.96]
};
const bellPartials=[[.5,.62,1.5],[1,1,1],[1.19,.52,.82],[1.506,.31,.66],[2,.52,.6],[2.514,.22,.42],[3.011,.17,.31],[4.166,.1,.2]];
const chimePartials=[[1,1,1],[2.76,.36,.5],[5.4,.16,.26],[8.93,.06,.13]];
const scale=[0,2,4,7,9,12,14,16,19,21,24],note=(n,root=523.25)=>root*2**(scale[((n%11)+11)%11]/12);
const stone=['library','moon','alarm'];
export class Sound{
 constructor(){
  this.ctx=null;this.locked=true;this.muted=false;this.music=.7;this.sfx=.8;
  this.wanted=null;this.active=null;this.players=[];this.duck=1;this.last={};this.tick=0;this.steps=[0,0];this.room='port';this.g=null;
  this.rand=Math.random
 }
 async unlock(){
  if(!this.ctx){
   const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;
   this.ctx=new A({latencyHint:'interactive'});this.graph();
   this.ctx.onstatechange=()=>this.locked=this.ctx.state!=='running'
  }
  if(this.ctx.state!=='running')await Promise.race([this.ctx.resume().catch(()=>{}),new Promise(r=>setTimeout(r,400))]);
  this.locked=this.ctx.state!=='running';
  if(!this.locked&&this.wanted)this.score(this.wanted,true);
  return !this.locked
 }
 graph(){
  const c=this.ctx,gain=(v,to)=>{const g=c.createGain();g.gain.value=v;g.connect(to);return g};
  const limit=c.createDynamicsCompressor();limit.threshold.value=-9;limit.ratio.value=9;limit.attack.value=.003;limit.release.value=.19;limit.knee.value=9;
  limit.connect(c.destination);
  this.master=gain(this.muted?0:1,limit);
  this.musicBus=gain(this.music,this.master);this.fxBus=gain(this.sfx,this.master);
  // Music steps back a little under a loud hit, and a lot behind menus.
  this.tone=c.createBiquadFilter();this.tone.type='lowpass';this.tone.frequency.value=19000;this.tone.Q.value=.3;this.tone.connect(this.musicBus);
  const len=c.sampleRate*2.6,ir=c.createBuffer(2,len,c.sampleRate);
  for(let ch=0;ch<2;ch++){
   const d=ir.getChannelData(ch);let y=0;
   for(let i=0;i<len;i++){
    const u=i/len,k=.62-.5*u;y+=k*((this.rand()*2-1)-y);
    d[i]=y*(1-u)**3.1*(i<c.sampleRate*.012?i/(c.sampleRate*.012):1)
   }
  }
  this.hall=c.createConvolver();this.hall.buffer=ir;this.hallGain=gain(.5,this.fxBus);this.hall.connect(this.hallGain);
  const nl=c.sampleRate*2;this.noiseBuffer=c.createBuffer(1,nl,c.sampleRate);
  const n=this.noiseBuffer.getChannelData(0);for(let i=0;i<nl;i++)n[i]=this.rand()*2-1;
  const loop=(type,f,q)=>{
   const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=gain(0,this.fxBus);
   s.buffer=this.noiseBuffer;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;s.connect(fl);fl.connect(g);s.start(0,this.rand());
   return {g:g.gain,f:fl.frequency}
  };
  this.wind=loop('bandpass',420,.8);this.fire=loop('lowpass',360,.4);this.sea=loop('lowpass',520,.2)
 }
 set(key,v){
  this[key]=v;if(!this.ctx)return;
  const t=this.ctx.currentTime;
  if(key==='muted')this.master.gain.setTargetAtTime(v?0:1,t,.03);
  if(key==='music')this.musicBus.gain.setTargetAtTime(v,t,.05);
  if(key==='sfx')this.fxBus.gain.setTargetAtTime(v,t,.05)
 }
 /* ---- score ---- */
 player(file,vol){
  const el=new Audio('./'+file+'.mp3');el.preload='auto';
  const src=this.ctx.createMediaElementSource(el),g=this.ctx.createGain();
  g.gain.value=0;src.connect(g);g.connect(this.tone);
  const p={el,g,file,vol,dead:false};this.players.push(p);return p
 }
 fade(p,v,sec){
  const t=this.ctx.currentTime,a=p.g.gain;
  a.cancelScheduledValues(t);a.setValueAtTime(a.value,t);a.linearRampToValueAtTime(v,t+sec);
  if(!v&&!p.dead){p.dead=true;setTimeout(()=>{p.el.pause();p.el.removeAttribute('src');p.el.load();p.g.disconnect();this.players=this.players.filter(q=>q!==p)},sec*1000+160)}
 }
 score(kind,force=false){
  if(!scores[kind])return;
  if(kind===this.wanted&&!force)return;
  this.wanted=kind;
  if(!this.ctx||this.ctx.state!=='running')return;
  const [file,vol]=scores[kind];
  if(this.active?.file===file&&!this.active.dead){this.fade(this.active,vol,1);this.active.vol=vol;return}
  const quick=kind==='chase'||kind==='boss';
  const old=this.active,p=this.active=this.player(file,vol);
  p.el.play().then(()=>{
   if(this.active!==p){this.fade(p,0,.2);return}
   if(old)this.fade(old,0,quick?.7:2.2);this.fade(p,vol,quick?.35:2.4)
  }).catch(()=>{if(this.active===p){this.active=old||null;this.players=this.players.filter(q=>q!==p)}})
 }
 looping(){
  // The pieces end on a tail, so a second copy enters underneath it.
  const p=this.active;if(!p||p.dead||p.next||!p.el.duration)return;
  if(p.el.duration-p.el.currentTime<3.4){
   p.next=true;const q=this.active=this.player(p.file,p.vol);
   q.el.play().then(()=>this.fade(q,p.vol,1.8)).catch(()=>{});this.fade(p,0,3)
  }
 }
 calm(on){
  if(!this.ctx||this.isCalm===on)return;this.isCalm=on;
  const t=this.ctx.currentTime;this.tone.frequency.setTargetAtTime(on?880:19000,t,.16)
 }
 /* ---- voices ---- */
 out(pan=0,wet=.2){
  const c=this.ctx,g=c.createGain();
  if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-.85,.85);g.connect(p);p.connect(this.fxBus)}else g.connect(this.fxBus);
  if(wet){const s=c.createGain();s.gain.value=wet;g.connect(s);s.connect(this.hall)}
  return g
 }
 osc(f,{to=f,dur=.2,vol=.1,type='sine',at=0,attack=.004,pan=0,wet=.2,bend='exp',detune=0}={}){
  const c=this.ctx,t=c.currentTime+at,o=c.createOscillator(),g=this.out(pan,wet);
  o.type=type;o.detune.value=detune;o.frequency.setValueAtTime(f,t);
  if(to!==f)o.frequency[bend==='exp'?'exponentialRampToValueAtTime':'linearRampToValueAtTime'](max(12,to),t+dur);
  g.gain.setValueAtTime(0,c.currentTime);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+max(dur,attack+.02));
  o.connect(g);o.start(t);o.stop(t+dur+.05);o.onended=()=>g.disconnect()
 }
 hiss(f,{to=f,dur=.2,vol=.1,type='bandpass',q=1,at=0,attack=.004,pan=0,wet=.15}={}){
  const c=this.ctx,t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=this.out(pan,wet);
  s.buffer=this.noiseBuffer;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to!==f)b.frequency.exponentialRampToValueAtTime(max(20,to),t+dur);
  g.gain.setValueAtTime(0,c.currentTime);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+max(dur,attack+.02));
  s.connect(b);b.connect(g);s.start(t,this.rand()*1.7);s.stop(t+dur+.05);s.onended=()=>g.disconnect()
 }
 bell(f,{dur=2,vol=.1,at=0,pan=0,wet=.5,big=false}={}){
  for(const [m,v,d]of big?bellPartials:chimePartials)if(f*m<13000)this.osc(f*m,{dur:dur*d,vol:vol*v,at,pan,wet,attack:big?.006:.002,detune:big?this.rand()*7-3:0})
 }
 wood(f=300,vol=.12,pan=0,at=0){this.osc(f,{to:f*.62,dur:.07,vol,type:'triangle',pan,at,wet:.12});this.hiss(f*5.4,{dur:.03,vol:vol*.7,q:1.6,pan,at,wet:.1})}
 cog(vol=.07,pan=0,at=0,f=1700){this.hiss(f,{dur:.024,vol,q:5,pan,at,wet:.16});this.osc(f*.42,{to:f*.3,dur:.035,vol:vol*.5,type:'square',pan,at,wet:.12})}
 /* ---- game events ---- */
 play(k,{pan=0,id=-1,v=null}={}){
  if(!this.ctx||this.ctx.state!=='running'||this.muted)return;
  const now=this.ctx.currentTime,gap={clatter:.07,thump:.09,cog:.03,dot:.03,scrape:.05,land:.03,wind:.07}[k]??.035;
  if(now-(this.last[k+id]||-9)<gap)return;this.last[k+id]=now;
  const cat=id===0,p={pan},r=()=>this.rand();
  switch(k){
   case 'jump':this.osc(cat?290:360,{to:cat?640:800,dur:.15,vol:.075,type:'triangle',...p});this.hiss(900,{to:2400,dur:.1,vol:.035,...p});break;
   case 'land':{const a=clamp(v??.4,.15,1);this.osc(150,{to:58,dur:.11,vol:.1+.13*a,...p});this.hiss(520,{to:210,dur:.09,vol:.05+.08*a,q:.7,...p});break}
   case 'step':if(this.stony){this.hiss(1500+r()*500,{dur:.032,vol:.036,q:1.4,...p,wet:.24});this.osc(190+r()*30,{to:110,dur:.045,vol:.035,...p})}else this.wood(cat?205+r()*36:240+r()*40,.045,pan);break;
   case 'dash':case 'rush':this.hiss(700,{to:3600,dur:.24,vol:.13,q:.8,attack:.02,...p});this.osc(210,{to:520,dur:.17,vol:.04,type:'sawtooth',...p});break;
   case 'glide':this.hiss(1200,{to:800,dur:.3,vol:.03,...p});break;
   case 'grip':case 'hook':this.wood(420,.1,pan);this.cog(.08,pan,.04,2300);break;
   case 'catch':this.wood(300,.12,pan);this.osc(620,{to:930,dur:.13,vol:.05,at:.03,...p});break;
   case 'launch':this.osc(250,{to:980,dur:.29,vol:.09,type:'triangle',...p});this.hiss(600,{to:2600,dur:.3,vol:.08,...p});break;
   case 'toss':this.osc(230,{to:1040,dur:.33,vol:.1,type:'triangle',...p});this.osc(345,{to:1560,dur:.3,vol:.035,at:.02,...p});this.hiss(500,{to:2400,dur:.28,vol:.07,...p});break;
   case 'hug':this.osc(420,{to:560,dur:.12,vol:.07,...p});this.osc(640,{to:820,dur:.15,vol:.06,at:.09,...p});break;
   case 'heart':this.bell(784,{dur:.9,vol:.05,pan});this.bell(988,{dur:1,vol:.045,pan,at:.1});this.bell(1318.5,{dur:1.3,vol:.04,pan,at:.2});break;
   case 'rescue':this.osc(880,{to:440,dur:.18,vol:.05,...p});this.bell(1047,{dur:.8,vol:.05,pan,at:.16});break;
   case 'flip':{
    const up=v>0;this.osc(up?92:190,{to:up?250:78,dur:.62,vol:.17,type:'sine',wet:.4});this.osc(up?184:380,{to:up?500:156,dur:.55,vol:.05,type:'triangle',wet:.4});
    this.hiss(up?300:2400,{to:up?2800:240,dur:.62,vol:.13,q:.7,attack:.09,wet:.45});for(let i=0;i<6;i++)this.cog(.045,(i%2?-.4:.4),.05+i*.052,1500+(up?1:-1)*i*130);break}
   case 'pin':this.osc(1800,{to:2600,dur:.05,vol:.05,...p});this.bell(1175,{dur:1.5,vol:v===false?.03:.065,pan,wet:.7});this.bell(1760,{dur:1.7,vol:v===false?0.02:.045,pan,at:.05,wet:.7});this.osc(130,{to:62,dur:.3,vol:.14,...p});break;
   case 'unpin':this.bell(1397,{dur:.5,vol:.035,pan});this.hiss(3200,{to:900,dur:.2,vol:.05,...p});break;
   case 'handle':case 'gate':this.cog(.12,pan,0,1200);this.cog(.12,pan,.07,1050);this.osc(120,{to:66,dur:.32,vol:.15,at:.13,...p});this.hiss(420,{to:180,dur:.42,vol:.09,at:.13,q:.8,...p});break;
   case 'chime':{const i=typeof v==='number'?v:3;for(let j=0;j<3;j++)this.bell(note(i+j*2),{dur:1.5,vol:.052,pan:pan*.6,at:j*.085,wet:.7});break}
   case 'ring':if(v===false){this.osc(290,{to:210,dur:.22,vol:.07,type:'triangle',...p})}else{this.streak=now-(this.ringAt||0)<2.4?(this.streak||0)+1:0;this.ringAt=now;this.bell(note(this.streak+2),{dur:1.3,vol:.085,pan,wet:.6})}break;
   case 'gong':this.bell(130.8,{dur:6.2,vol:.17,big:true,wet:.8});this.bell(196,{dur:4.4,vol:.05,big:true,at:.02,wet:.8});break;
   case 'secret':[0,2,4,7].forEach((n,i)=>this.bell(note(n,659),{dur:1.6,vol:.055,pan,at:i*.09,wet:.75}));break;
   case 'badge':[4,5,7].forEach((n,i)=>this.bell(note(n),{dur:1.7,vol:.05,at:.18+i*.12,wet:.7}));break;
   case 'hit':case 'burn':this.osc(240,{to:52,dur:.34,vol:.2,type:'triangle',...p});this.hiss(1400,{to:200,dur:.24,vol:.15,q:.6,...p});this.cog(.1,pan,.05,900);break;
   case 'fall':this.osc(780,{to:170,dur:.55,vol:.075,type:'triangle',...p});break;
   case 'poof':this.hiss(900,{to:280,dur:.32,vol:.09,q:.5,at:.05,...p});break;
   case 'bonk':this.osc(520,{to:180,dur:.14,vol:.13,type:'triangle',...p});this.osc(1040,{to:700,dur:.08,vol:.05,...p});break;
   case 'kick':this.wood(180,.16,pan);break;
   case 'call':{const f=cat?[587,784]:[784,1047];this.osc(f[0],{to:f[0]*1.06,dur:.13,vol:.085,type:'triangle',...p,wet:.45});this.osc(f[1],{to:f[1]*.97,dur:.24,vol:.09,type:'triangle',at:.12,...p,wet:.45});break}
   case 'thump':{const a=clamp((v||4)/12,.2,1);this.osc(96,{to:38,dur:.32,vol:.14+.14*a,wet:.4,...p});this.hiss(300,{to:120,dur:.2,vol:.1*a+.05,q:.6,...p});break}
   case 'clatter':this.wood(260+r()*420,.03+min(.07,(v||5)*.006),pan);break;
   case 'steam':this.hiss(3400,{to:1300,dur:1.1,vol:.13,q:.4,attack:.05,...p});break;
   case 'scrape':this.hiss(2100+r()*1100,{to:3800,dur:.085,vol:.08,q:1.3,...p});if(r()>.5)this.hiss(6200,{dur:.03,vol:.05,q:3,...p});break;
   case 'ignite':this.hiss(260,{to:1700,dur:.7,vol:.26,q:.4,attack:.05,wet:.3});this.osc(70,{to:128,dur:.6,vol:.17});break;
   case 'spark':this.hiss(5200,{dur:.06,vol:.09,q:2,...p});this.bell(1568,{dur:.7,vol:.04,pan});break;
   case 'magnet':this.osc(86,{to:128,dur:.4,vol:.09,type:'sawtooth',...p});break;
   case 'wind':this.cog(.07,pan,0,1500);this.cog(.06,pan,.06,1700);this.cog(.06,pan,.12,1900);break;
   case 'click':this.cog(.08,pan,0,v===false?700:1500);if(v===false)this.osc(180,{to:140,dur:.12,vol:.07,type:'triangle',...p});break;
   case 'dot':this.bell(note(typeof v==='number'?floor(v/5)+3:5,659),{dur:.5,vol:.03,pan,wet:.6});break;
   case 'erase':this.hiss(2800,{to:700,dur:.2,vol:.05,...p});break;
   case 'bridge':for(let i=0;i<7;i++)this.bell(note(i,392),{dur:1.1,vol:.034,at:i*.055,pan:-.6+i*.2,wet:.7});break;
   case 'rewind':this.osc(1100,{to:180,dur:.7,vol:.06,type:'sawtooth',wet:.5});for(let i=0;i<10;i++)this.cog(.05,sin(i)*.6,i*.06*(1+i*.05),2300-i*120);this.hiss(3000,{to:260,dur:.75,vol:.09,wet:.5});break;
   case 'shatter':for(let i=0;i<9;i++)this.bell(1500+r()*3600,{dur:.3+r()*.5,vol:.022,at:r()*.22,pan:r()*1.4-.7,wet:.5});this.hiss(5200,{to:1900,dur:.3,vol:.11,q:.5});break;
   case 'warning':this.osc(415,{to:392,dur:.16,vol:.085,type:'square',wet:.1});this.osc(415,{to:392,dur:.16,vol:.07,type:'square',at:.2,wet:.1});break;
   case 'blast':this.osc(84,{to:24,dur:1.2,vol:.34,wet:.5});this.hiss(900,{to:70,dur:.95,vol:.3,q:.4,type:'lowpass',wet:.5});break;
   case 'cord':this.osc(660,{to:120,dur:.3,vol:.1,type:'sawtooth',...p});this.hiss(2600,{to:600,dur:.16,vol:.13,...p});break;
   case 'aim':this.bell(1760,{dur:.5,vol:.045,pan});this.bell(2093,{dur:.6,vol:.04,pan,at:.08});break;
   case 'letter':this.hiss(4200,{to:2300,dur:.17,vol:.06,q:.5,...p});this.hiss(3000,{to:5200,dur:.12,vol:.05,q:.5,at:.16,...p});this.wood(160,.13,pan,.34);this.bell(1047,{dur:1,vol:.035,at:.37,pan});break;
   case 'dock':this.osc(74,{to:48,dur:.5,vol:.2});this.wood(150,.16,0,.05);this.hiss(500,{to:160,dur:.6,vol:.1});break;
   case 'depart':this.cog(.1,0,0,1000);this.hiss(420,{to:1100,dur:.9,vol:.08,attack:.25,wet:.5});[0,2,4].forEach((n,i)=>this.bell(note(n),{dur:1.4,vol:.04,at:.12+i*.1,wet:.7}));break;
   case 'finish':[0,2,4,5,7,8].forEach((n,i)=>this.bell(note(n),{dur:2.2,vol:.05,at:i*.13,wet:.8}));break;
   case 'hint':this.bell(1318,{dur:.7,vol:.045});this.bell(1760,{dur:.8,vol:.035,at:.09});break;
   case 'press':this.cog(.07,0,0,1900);this.osc(660,{to:740,dur:.06,vol:.03});break;
   case 'back':this.cog(.06,0,0,1200);this.osc(520,{to:430,dur:.07,vol:.03});break;
   case 'ready':this.bell(cat?784:988,{dur:1.1,vol:.07,pan:cat?-.3:.3});this.bell(cat?1175:1480,{dur:1.2,vol:.045,at:.1,pan:cat?-.3:.3});break;
   case 'shutter':this.cog(.16,0,0,2600);this.cog(.12,0,.07,1700);this.hiss(4600,{dur:.07,vol:.1,q:.6});break;
  }
 }
 // Short syllables with a mouth-like filter. Orange is quick and low, mint is light, the owl is slow and hollow.
 babble(id,length){
  if(!this.ctx||this.ctx.state!=='running'||this.muted)return;
  const [base,rate,vol,type]=id===0?[268,.079,.05,'sawtooth']:id===1?[372,.084,.043,'sawtooth']:[128,.135,.075,'triangle'];
  const c=this.ctx,n=clamp(round(length*.74),3,17),pan=id===0?-.16:id===1?.16:0;let t=c.currentTime+.02;
  for(let i=0;i<n;i++){
   const o=c.createOscillator(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g=this.out(pan,.12),d=rate*(.78+this.rand()*.4);
   const f=base*2**((scale[floor(this.rand()*4)]-3+(i===n-1?2.4:0))/12);
   o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(1+(this.rand()-.45)*.13),t+d);
   f1.type='bandpass';f1.Q.value=3.4;f1.frequency.setValueAtTime(420+this.rand()*560,t);f1.frequency.linearRampToValueAtTime(560+this.rand()*520,t+d*.7);
   f2.type='lowpass';f2.frequency.value=id===2?760:2300;
   g.gain.setValueAtTime(0,c.currentTime);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*2.1,t+d*.22);g.gain.linearRampToValueAtTime(0,t+d*.9);
   o.connect(f1);f1.connect(f2);f2.connect(g);o.start(t);o.stop(t+d);o.onended=()=>g.disconnect();
   t+=d*(this.rand()>.82?1.9:1.04)
  }
  this.duckTo(.62,n*rate+.5)
 }
 duckTo(v,sec){
  if(!this.ctx)return;const t=this.ctx.currentTime,a=this.musicBus.gain;
  a.cancelScheduledValues(t);a.setTargetAtTime(this.music*v,t,.07);a.setTargetAtTime(this.music,t+sec,.32)
 }
 /* ---- per frame ---- */
 events(list,view){
  for(const e of list){
   if(e.type==='voice'){this.babble(e.id,e.v);continue}
   let pan=0;
   if(e.p&&view.width){const q=view.project(e.p);if(Number.isFinite(q.x)&&q.z<1)pan=clamp(q.x/view.width*2-1,-1,1)*.7}
   this.play(e.type,{pan,id:e.id,v:e.v});
   if(['blast','gong','gate'].includes(e.type))this.duckTo(.55,.9)
  }
 }
 frame(g,mode,dt){
  if(!this.ctx||this.ctx.state!=='running')return;
  this.looping();
  const t=this.ctx.currentTime,r=g?.room,live=mode==='play',f=g?.f||{};
  this.stony=stone.includes(r?.theme);
  this.hallGain.gain.setTargetAtTime(r?.sky?.3:r?.id==='port'?.26:.6,t,.2);
  const sky=r?.sky&&live,fly=live&&r?.id==='boiler'&&['fly','light'].includes(f.phase);
  const speed=live?max(...g.heroes.map(p=>p.ground?0:abs(p.vy||0))):0;
  this.wind.g.setTargetAtTime(sky?.026+.012*sin(t*.41)+(fly?.022:0):min(.03,speed*.0016),t,.24);this.wind.f.setTargetAtTime(430+170*sin(t*.23)+speed*24,t,.3);
  this.fire.g.setTargetAtTime(fly?.035+.13*(f.phase==='light'?f.light||0:f.heat||0):0,t,.12);
  this.sea.g.setTargetAtTime(r?.id==='port'||r?.id==='dawn'?.02+.014*(1+sin(t*.52)):0,t,.4);
  if(!live||!g||g.transition||g.cutscene)return;
  // The tower is stuck on one second, so its escapement repeats the same tick until the last minute is given back.
  this.tick-=dt;
  if(this.tick<=0&&!['port','dawn'].includes(r.id)){
   const run=r.id==='escape'&&f.phase==='run';this.tick=run?.476:1;
   this.cog(run?.05:.02,0,0,run?2100:1850)
  }
  for(const p of g.heroes){
   const s=floor((p.stride||0)/PI);
   if(p.ground&&p.speed>1.1&&!p.pose&&p.hold<0&&s!==this.steps[p.id])this.play('step',{id:p.id,pan:(p.id?.12:-.12)});
   this.steps[p.id]=s
  }
 }
}
