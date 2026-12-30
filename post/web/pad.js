import {face,icon,glyph} from './faces.js';
import {controls} from './inputs.js';
const $=id=>document.getElementById(id),who=['阿橘','薄荷'],all=sel=>Array.from(document.querySelectorAll(sel));
const cached=new Map();
function txt(k,t){if($(k).textContent!==String(t))$(k).textContent=t||''}
function html(k,v){if(cached.get(k)!==v){$(k).innerHTML=v;cached.set(k,v)}}
let socket,slot=-1,joined=false,host=false,online=[false,false],room=null,code='',device='',lag=0,beat=0,stamp=0;
let status='idle',later=null,busy=false,awake=null,wasActive=true,lastHidden=0,helper='',helpWhen=0,forcePing=0;
const chan=value=>{if(socket?.readyState===1&&socket.bufferedAmount<130000)socket.send(JSON.stringify(value))};
const ip=controls(chan,notify);
const action=(action,v=0)=>{if(joined&&room&&host)chan({t:'button',action,v,n:room.n})};
const menu=(action,label,alt=false)=>'<button data-tap="'+action+'" class="'+(alt?'fine':'solid')+'">'+label+'</button>';
const map={1:'jump',2:'dash',4:'flip',8:'act',16:'pair'};
const press=all('#actions [data-key]');
html('call',icon('wave'));html('pause',icon('pause'));html('hint',icon('help'));
for(let k of press)k.querySelector('i').innerHTML=icon(map[+k.dataset.key]);
function notify(msg,life=2800){
 helper=msg;helpWhen=performance.now()+life;drawHelp()
}
function drawHelp(){
 let msg=performance.now()<helpWhen?helper:room?.pad?.help||'';
 $('help').hidden=!msg;txt('help',msg)
}
function statusPage(title,detail='',kind=''){
 $('veil').hidden=!title;txt('status',title);txt('detail',detail);
 $('pairing').hidden=kind!=='code';$('retry').hidden=kind!=='retry';
 if(title){ip.connect(false,0,null);$('game').hidden=true;$('sheet').hidden=true}
}
function paint(q,m){
 const j=q.j;
 if(q.order){
  $('game').dataset.clue='';
  html('order',q.order.map((v,i)=>'<span class="'+(i<q.count?'ok':i===q.count?'now':'')+'">'+glyph(v)+['月亮','太阳','星星','海浪'][v]+'</span>').join(''))
 }else delete $('game').dataset.clue;
 $('order').hidden=!q.order;
 txt('task',q.task);txt('tip',q.tip);txt('note',q.note||'');txt('smalltip',q.order?'':q.type==='normal'?(q.stickHint||'向上推走向远处'):'');
 $('game').dataset.type=q.type;
 $('movepad').hidden=!['normal','pilot'].includes(q.type);
 $('tilt').hidden=!q.steer;
 $('call').hidden=q.type!=='normal';
 $('tent').hidden=q.type!=='normal';
 if(q.type==='rub'||q.type==='paint')txt('inklabel','');
 let value=q.heat??q.rewind??q.release?.[j];
 $('meter').hidden=value==null;
 if(value!=null){
  $('meter').querySelector('i').style.width=value+'%';
  const cursor=$('meter').querySelector('b');
  let target=q.phase==='fly'?q.goal:q.release?.[1-j];
  cursor.hidden=target==null;if(target!=null)cursor.style.left=target+'%'
 }
 for(const el of press){
  let k=+el.dataset.key,label=q.keys?.[k];
  el.hidden=!label;if(!label)continue;
  const text=el.querySelector('b');
  if(text.textContent!==label)text.textContent=label;
  el.classList.toggle('lit',q.light===k);el.classList.toggle('mid',label.length===3);
  el.classList.toggle('long',label.length>3);el.classList.toggle('cool',k===4&&q.cool>0||k===2&&q.dash);
  const ico=k===4?(label==='招手'?'wave':label==='拉回'||label==='收线'||label==='放手'||label==='折好'?'pair':j&&label!=='换一句'?'pin':'flip'):map[k];
  if(el.dataset.ico!==ico){el.dataset.ico=ico;el.querySelector('i').innerHTML=icon(ico)}
 }
 drawHelp()
}
function show(){
 if(!joined)return;
 txt('signal',!host?'等待大屏':lag>170?'网络较慢':'已连接'+(lag?' · '+lag+' ms':''));
 if(!host||!room?.pad){statusPage('等待大屏','手柄已接入，正在同步 Mac 画面…');return}
 statusPage('');
 const m=room,q=m.pad,j=q.j??slot,k=1-j,cur=m.mode,play=cur==='play';
 txt('name',who[j]);html('badge',face(j));document.body.classList.toggle('mint',!!j);
 txt('session',play?q.title||'':cur==='lobby'?'失重钟楼':cur==='end'?'寄出成功':'旅途中');
 $('game').hidden=!play;$('sheet').hidden=play;
 $('pause').hidden=!play;
 $('hint').hidden=!play;$('tilt').hidden=!play||!q.steer;
 if(play){
  paint(q,m);
 }else{
  let over='失重钟楼   ·   最后一分钟',title='',sub='',buttons='';
  if(cur==='lobby'){
   const ready=q.ready,other=q.other;
   title=ready?'我准备好了':'我是'+who[j];
   over=(j?'02   ·   薄荷兔':'01   ·   橘猫')+'     /     钟楼邮差';
   sub=ready?(other?'两张登船票都在了。':'等'+who[k]+'也准备好。'):q.resume?'从「'+q.resume+'」接着玩。':'把手机横过来，试试左右手一起操作。';
   if(!online[1-slot]&&ready)sub='另一台手机扫 Mac 上另一个码。';
   buttons=menu('ready',ready?'取消准备':q.resume?'准备继续':'准备出发',!!ready);
   if(!ready)buttons+=menu('keys','看看按键',true)
  }else if(cur==='keys'){
   title='看 Mac 上的按键';
   sub='左边控制方向，右边跳跃和互动。横竖屏都能玩。';buttons=menu('back','知道了')
  }else if(cur==='pause'){
   over=m.zone||'两人同行';title=q.away?'在等'+who[k]:'稍歇片刻';
   sub=q.away?'另一位回到手柄页面后就可以继续。':q.task||'这一刻先保存下来。';
   buttons=menu('continue','继续玩')+menu('hint','看看提示',true)+menu('swap','交换角色',true)+menu('retry','重试这段',true)
  }else if(cur==='end'){
   title='信寄到了';sub='你们的合影和纸条已留在 Mac。';buttons=menu('photo','在大屏看合影')+menu('back','回到站台',true)
  }else if(cur==='confirm'){
   title='看一眼大屏';sub=m.label||'请在 Mac 确认。';buttons=menu('ready','确认')+menu('back','取消',true)
  }else if(cur==='photo'){
   title='这张送给你';sub='在 Mac 上可以保存照片。';buttons=menu('back','返回')
  }else if(cur==='taken'){
   title='已换到另一个窗口';sub='请看 Mac。'
  }else{
   title='请看 Mac 大屏';sub=m.label||'操作完成后，从这里返回。';buttons=menu('back','返回')
  }
  html('waiting','<div class="portrait">'+face(j)+'</div><div class="description"><div class="overline">'+over+'</div><h1>'+title+'</h1><p>'+sub+'</p></div><div class="menu">'+buttons+'</div>')
 }
 ip.connect(play,m.n,q)
}
let gestureUnlocked=false;
async function keepAwake(){
 gestureUnlocked=true;
 if(!document.hidden&&!awake)try{const lock=await navigator.wakeLock?.request('screen');awake=lock;lock?.addEventListener('release',()=>{if(awake===lock)awake=null})}catch{}
}
document.addEventListener('pointerdown',()=>{if(!gestureUnlocked)keepAwake()},{capture:true});
let lastAction='';
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-tap]');if(!el)return;
 const name=el.dataset.tap;
 if(name==='tilt'){ip.toggleTilt();return}
 if(name===lastAction)return;
 lastAction=name;setTimeout(()=>{if(lastAction===name)lastAction=''},235);
 if(name==='ready'||name==='continue')keepAwake();
 if(name==='pause')ip.reset();
 action(name)
});
function reconnect(s=800){
 clearTimeout(later);
 if(busy||document.hidden)return;
 later=setTimeout(openLink,s)
}
function copyCode(v){
 code=v;
 try{sessionStorage.setItem('bell-code',v)}catch{}
 if(location.hash!=='#'+code)try{history.replaceState(null,'',location.pathname+'#'+code)}catch{}
}
function openLink(){
 if(!/^[0-9]{6}$/.test(code)){statusPage('连到失重钟楼','扫描大屏上的二维码，或输入头像下方的配对码。','code');return}
 clearTimeout(later);joined=false;host=false;room=null;busy=false;
 if(socket&&socket.readyState<2)socket.close();
 let s=socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/link');
 statusPage(status==='idle'?'正在接入钟楼':'正在重连','请让手机和 Mac 保持连接同一个 Wi-Fi。');
 status='open';stamp=performance.now();
 s.onopen=()=>{if(socket===s)chan({t:'join',code,device})};
 s.onmessage=e=>{
  if(s!==socket)return;
  stamp=performance.now();
  const m=JSON.parse(e.data);
  if(m.t==='joined'){joined=true;slot=m.id;chan({t:'awake',on:!document.hidden});show()}
  if(m.t==='resync'){room=null;ip.reset();show()}
  if(m.t==='peers'){online=m.online;host=m.display;show()}
  if(m.t==='ui'){room=m;show()}
  if(m.t==='pong'){
   lag=Math.round(Math.min(999,performance.now()-m.k));txt('signal',!host?'等待大屏':lag>170?'网络较慢':'已连接 · '+lag+' ms')
  }
 };
 s.onerror=()=>{};
 s.onclose=evt=>{
  if(s!==socket)return;
  joined=false;ip.connect(false,0,null);busy=true;
  if(evt.code===4001||evt.code===4004)statusPage('配对码已过期','请扫最新的二维码，或输入六位数字。','code');
  else if(evt.code===4002)statusPage('这张票已经有人了','请扫另一个码。若要更换手机，请在大屏上解除原手柄。','retry');
  else if(evt.code===4003)statusPage('手柄已换到别处','要用这台设备继续，请先关掉另一张手柄页面。','retry');
  else if(evt.code===4008)statusPage('先歇半分钟','配对次数较多，请稍后用大屏的新二维码。','retry');
  else if(evt.code===4010)statusPage('钟楼已关闭','再次出发时，请扫大屏上的新二维码。','retry');
  else{
   statusPage('连接中断','会自动重连，或再次扫描大屏上的二维码。','retry');
   busy=false;reconnect(860)
  }
 }
}
$('pairing').onsubmit=e=>{e.preventDefault();copyCode($('digits').value.trim());$('digits').blur();openLink()};
$('retry').onclick=()=>openLink();
function awakeNow(on){
 if(!on){
  ip.reset();chan({t:'awake',on:false});lastHidden=Date.now();return
 }
 if(gestureUnlocked)keepAwake();
 if(busy)return;
 if(socket?.readyState!==1||performance.now()-stamp>3200){openLink();return}
 chan({t:'awake',on:true});chan({t:'ping',k:performance.now()});ip.alive()
}
document.addEventListener('visibilitychange',()=>awakeNow(!document.hidden));
window.addEventListener('pagehide',()=>awakeNow(false));
window.addEventListener('pageshow',e=>{if(e.persisted)awakeNow(true)});
window.addEventListener('blur',ip.reset);
window.addEventListener('hashchange',()=>{let next=location.hash.slice(1);if(next!==code){copyCode(next);openLink()}});
setInterval(()=>{
 if(document.hidden||busy)return;
 const t=performance.now();if(socket?.readyState===1)chan({t:'ping',k:t});
 if(socket&&t-stamp>5000)openLink()
},1473);
let seed=new Uint8Array(14);crypto.getRandomValues(seed);
device=Array.from(seed,v=>v.toString(16).padStart(2,'0')).join('');
try{device=sessionStorage.getItem('bell-device')||device;sessionStorage.setItem('bell-device',device)}catch{}
copyCode(location.hash.slice(1));openLink()
