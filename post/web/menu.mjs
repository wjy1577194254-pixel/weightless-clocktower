import {face,icon} from './faces.js';
import {titles,valid} from './game.mjs';
import {crew,num,keyNames,padFor} from './controls.mjs';
import {timeFmt,max,min,clamp,round} from './math.mjs';
const $=s=>document.getElementById(s);
const esc=s=>String(s??'').replace(/[<>"'&]/g,v=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[v]));
const btn=(a,t,k='',v=0,title='')=>'<button data-do="'+a+'" data-v="'+v+'" class="'+k+'"'+(title?' title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+t+'</button>';
const pick=(a,t,v=0,on=false)=>btn(a,esc(t),'chip'+(on?' selected':''),v);
const tool=(a,k,title)=>btn(a,icon(k),'square',0,title);
const motion=(a,k,t,v=0)=>btn(a,icon(k)+t,'action',v);
const tip=t=>'<p class="tip">'+esc(t)+'</p>';
const name=(j,sub='')=>'<span class="who who'+j+'">'+face(j)+'<span>'+crew[j]+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></span>';
const row=(...e)=>'<div class="row">'+e.join('')+'</div>';
const family=['阿橘','薄荷'];
const label=t=>'<div class="eyebrow"><i></i>'+t+'<i></i></div>';
const divider='<div class="seam"><b>✦</b></div>';
const plate=(title,body,foot='',sub='最后一分钟',kind='')=>'<div class="modal"><article class="card '+kind+'">'+label(sub)+'<h2>'+esc(title)+'</h2><section class="copy">'+body+'</section>'+foot+'</article></div>';
const back=(label='返回')=>row(btn('back',icon('back')+label,'weak'));
function qr(data){
 if(!data)return '<div class="no">等待局域网</div>';
 let d='';data.forEach((row,y)=>Array.from(row).forEach((v,x)=>{if(+v)d+='M'+x+' '+y+'h1v1h-1z'}));
 return '<svg viewBox="-4 -4 '+(data.length+8)+' '+(data.length+8)+'" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><path fill="#0b1623" d="'+d+'"/></svg>'
}
function artwork(){
 return '<div class="title"><div class="brand"><i></i><span>牵 引   ·   双 人 合 作 篇</span><i></i></div><h1>失重钟楼</h1><div class="chapter"><em>—</em> 最 后 一 分 钟 <em>—</em></div></div>'
}
const shell=(label,name,inner)=>'<div class="entry"><b>'+label+'<small>'+esc(name)+'</small></b><div>'+inner+'</div></div>';
function elapsed(s){return (s.done?'已通关':timeFmt(s.time))+'  ·  '+s.secrets.length+' 件收藏'}
function compass(game,index){
 let c=game?.s,t=titles[index],on=c&&c.seen.includes(index);
 let n=c?.secrets.find(o=>o.index===index);
 const inside='<b>'+num(index)+'</b><span>'+(on?esc(t.title):'尚未抵达')+'<small>'+(on?t.zone:'· · ·')+'</small></span>'+(n?'<i>✦</i>':'');
 return on?btn('chapter',inside,game.index===index?'here':'',index):'<div class="locked">'+inside+'</div>'
}
export class Menu{
 constructor(a){this.app=a;this.last='';this.barKey='';this.photo='';this.top=$('top');this.ui=$('ui')}
 get state(){return this.app.slots[this.app.slot]?.state}
 get address(){let a=this.app;return a.room?.addresses?.[a.address]||a.room?.addresses?.[0]}
 toast(s,sec=2.961){
  $('toast').textContent=s;$('toast').hidden=false;clearTimeout(this.alarm);
  this.alarm=setTimeout(()=>$('toast').hidden=true,sec*1000)
 }
 passes(compact=false){
  let a=this.app,addr=this.address;
  const duo=[0,1].map(j=>{
   const id=a.device(j),ok=a.online[id],present=a.present[id],rdy=a.ready[id];
   const state=rdy?'准备好了':ok?'已连上':present?'手柄休息中':'手机 '+(j+1);
   const words=rdy?'等另一位':ok?(a.mode==='lobby'?'点手机上的「准备」':'连接正常'):a.room?.codes?.[id]||'正在连接';
   const scan='<div class="qr">'+(ok?'<div class="yes">'+face(j)+'<b>'+state+'</b></div>':qr(addr?.qr?.[id]))+'</div>';
   return '<div class="pass p'+j+(ok?' on':'')+(rdy?' done':'')+'">'+name(j,ok?'':state)+scan+'<div class="paircode">'+(ok?words:'<strong>'+words+'</strong>')+'</div>'+(compact&&present?btn('forget','换一台手机','link',id):'')+'</div>'
  });
  let url=addr?addr.url.replace(/^http:\/\//,''):'';
  const links=addr?'<div class="route">'+(compact?'用 Safari 打开　':'')+'<span class="address">'+esc(url)+'</span>'+(a.room.addresses.length>1?btn('address','换网络','link'):'')+'</div>':'';
  return '<div class="pair">'+duo.join('')+'</div>'+links
 }
 lobby(){
  const a=this.app,save=this.state,done=save?.finished;
  let title=done?'重温这趟旅行':save?'回到钟楼':'两张登船票';
  const line=!this.address?'连上同一个 Wi-Fi，二维码会自动出现':a.online.every(Boolean)?done?'在 Mac 上打开纪念册，或从章节重玩':'在手机上分别点准备，就能出发':'同一 Wi-Fi，分别用 iPhone 相机扫码';
  const name=save?titles[save.index].title:'新的旅程';
  const buttons=done?btn('start','打开纪念册','primary')+btn('map','选章节','weak'):a.online.every(Boolean)?btn('start',save?'继续冒险':'一起出发','primary'):btn('pair','连接帮助','weak')+btn('keyboard','键盘双人','weak');
  return '<div class="lobby">'+artwork()+'<div class="board"><article class="ticket">'+
   '<div class="ticketid"><span>云海港</span><span class="dash"></span><b>23:59</b><span class="dash"></span><span>晚风号</span></div>'+
   '<h2>'+title+'</h2>'+tip(line)+this.passes()+divider+
   '<div class="slotline">'+btn('book','<span>'+icon('book')+' 存档 '+num(a.slot)+'</span><b>'+esc(name)+'</b><em>›</em>','slotbtn')+'</div>'+
   row(buttons)+'</article></div>'+
   '<div class="titlefoot">'+motion('keys','help','怎么玩')+motion('prefs','gear','设置')+(save&&!done?motion('map','book','章节'):'')+'</div></div>'
 }
 paused(){
  const a=this.app,g=a.g,s=g.s;
  let ok=a.complete();
  const intro='<div class="pauseinfo">'+[0,1].map(j=>{
   const r=a.device(j),ready=a.online[r]||a.sensor(r);
   return name(j,ready?'连接正常':a.keysOn?'键盘控制':'等待连接')
  }).join('')+'</div>';
  const grid='<div class="list">'+motion('hint','help','给点提示')+motion('keys','book','按键说明')+motion('retry','flip','重试这段')+motion('map','pin','选择章节')+
    motion('journal','crown','旅行收藏')+motion('swap','pair','交换手柄')+motion('pair','gyro','连接手柄')+motion('prefs','gear','设置')+'</div>';
  let extra=a.steerId()!==-1?btn('sensors','使用体感掌舵','link'):'';
  return plate(g.room.title,intro+tip(g.guide.title)+grid+extra,row(btn('home','保存并回站台','weak'),ok?btn('continue','继续玩','primary'):btn('pair','接回手柄','primary')),'暂停  ·  '+timeFmt(s.time),'pause')
 }
 prefs(){
  const a=this.app,opt=a.prefs;
  let table=shell('画面','自动模式会根据帧率调节清晰度',['自动','流畅','精细','极致'].map((s,i)=>pick('quality',s,i,opt.quality===i)).join(''));
  table+=shell('游玩','轻松模式可以随时开关，存档不变',pick('assist','标准',0,!a.help)+pick('assist','轻松',1,a.help));
  table+=shell('镜头','减弱晃动，关闭追逐大回旋',pick('reduce','标准',0,!opt.reduce)+pick('reduce','平稳',1,opt.reduce));
  table+=shell('对白','用更大的字号显示字幕',pick('big','标准',0,!opt.big)+pick('big','大字',1,opt.big));
  for(let [key,s]of [['music','配乐'],['sfx','音效']]){
   table+=shell(s,'',btn(key,'−','step',0)+'<span class="number">'+opt[key]+'%</span>'+btn(key,'＋','step',1))
  }
  return plate('设置','<div class="prefs">'+table+'</div>',back('完成'),'钟楼放映间','wider')
 }
 keys(){
  let a=this.app,g=a.g;
  let active=g&&a.live;
  const book=j=>{
   let names=active?padFor(g,j).keys:{1:'跳',2:'冲刺',4:j?'定住':'翻转',8:'互动',16:'抱'};
   let keys=Object.keys(names).filter(n=>names[n]).concat([64]);
   return '<div>'+name(j)+'<ol><li><span>摇杆移动</span><kbd>'+(j?'方向键':'W A S D')+'</kbd></li>'+keys.map(n=>'<li><span>'+esc(n===64?'呼唤':names[n])+'</span><kbd>'+keyNames[j][n]+'</kbd></li>').join('')+'</ol></div>'
  };
  let intro=active?g.guide.hint:'手机横放更顺手。左拇指推摇杆，向上走向远处。右手按住跳能滑翔，空中也能冲刺。靠近同伴按「抱」举起，再按一次抛出。';
  return plate('操作手册',tip(intro)+'<div class="manual">'+book(0)+book(1)+'</div>'+tip('手机会随场景换键。Mac 可随时用键盘帮忙。Esc 暂停，H 提示，空格跳过演出。'),back('知道了'),'手柄  /  键盘','wider')
 }
 link(){
  const a=this.app;
  let t=a.lost?'手柄断开，已暂停':a.online.every(Boolean)?'两人都连上了':'连接两台 iPhone';
  const tip1=this.address?'手机和 Mac 连同一 Wi-Fi，扫自己的码。也可以在 Safari 输入下方地址，再填头像下方的六位码。':'Mac 还没有连到可用的 Wi-Fi，网络恢复后会自动刷新。';
  const tip2='如有提示，请允许局域网连接。不要用访客网络，切到后台后回到原来的 Safari 标签页。';
  let actions=[btn('back','返回','weak')];
  if(a.online.every(Boolean)&&a.live)actions.push(btn('rejoin','接回手柄','primary'));
  else if(a.live)actions.push(btn('keyboard','用键盘继续','weak'));
  else if(!a.online.every(Boolean))actions.push(btn('keyboard','用键盘开始','weak'));
  return plate(t,tip(tip1)+this.passes(true)+tip(tip2),row(...actions),'手柄连接','connect')
 }
 sensors(){
  let a=this.app,id=a.steerId(),idx=a.device(id),ok=a.sensor(idx);
  const inner=tip('保留手机上的 Safari 页面。用 '+crew[id]+' 的手机打开 phyphox 内置扫码，读入本局体感实验。')+
   '<div class="pair"><div class="qr">'+qr(this.address?.tilt?.[idx])+'</div></div>'+
   tip('屏幕朝上，手机顶部朝向 Mac。轻点播放，放平一秒，再缓慢左右倾斜。只向这台 Mac 发送当前重力和角速度。')+
   tip('结束时在 phyphox 暂停并回到原手柄页。也可直接用摇杆。');
  return plate(ok?'体感已接入':'可选的体感掌舵',inner,row(btn('tiltoff','用摇杆','weak'),ok?btn('continue','开始掌舵','primary'):''),'附近设备 · '+crew[id])
 }
 book(){
  let a=this.app,rows=a.slots.map((d,j)=>{
   let s=d?.state;
   let lead=s?esc(titles[s.index].title):'开始新旅程';
   let status=s?elapsed(s.s):'未使用';
   return btn('slot','<span class="stamp">'+num(j)+'</span><span><b>'+lead+'</b><small>'+status+'</small></span><i>'+(j===a.slot?'已选择':'选择')+'</i>','bookentry'+(j===a.slot?' active':''),j)
  }).join('');
  return plate('三本旅行手帐','<div class="saves">'+rows+'</div>'+tip('进度自动保存在这台 Mac。选一本空手帐就能重新出发。'),row(btn('back','返回','weak'),this.state?btn('new','重写当前手帐','link'):''),'出发前')
 }
 map(){
  const a=this.app,g=a.live?a.g:this.state;
  if(!g)return this.book();
  return plate('回到某一刻','<div class="map">'+titles.map((t,j)=>compass(g,j)).join('')+'</div>'+tip('从已到达的章节开头再玩。收藏和纪念照会保留。'),back(),'一起走过的路','atlas')
 }
 journal(){
  const a=this.app,s=a.g.s;
  const chips=s.badges.map(t=>'<span>✦ '+esc(t.title)+'</span>').join('');
  const collection=s.secrets.map(t=>'<li><b>'+num(t.index)+'　'+esc(t.title)+'</b><span>'+esc(t.line)+'</span></li>').join('');
  return plate('旅行收藏','<div class="badges">'+(chips||'还没得到纪念章')+'</div>'+(collection?'<ul class="souvenirs">'+collection+'</ul>':tip('房间里偶尔能找到落下的小信封。靠近按「收下」，就会夹进这本手帐。')),row(btn('back','返回','weak'),s.photos?.length?btn('photo','纪念照','primary'):''),s.secrets.length+'  /  '+titles.filter(t=>t.hasSecret).length+'  件收藏','wider')
 }
 end(){
  const g=this.app.g,s=g.s;
  return '<div class="finale">'+artwork()+'<div class="board"><article class="ticket outro">'+label('两 位 旅 客')+'<h2>晚风号已靠岸</h2>'+tip('谢谢你陪我，等完这一分钟。')+
   '<div class="metrics">'+[['一起旅行',timeFmt(s.time)],['翻转重力',s.stats.flips+' 次'],['拥抱',s.stats.hugs+' 次'],['收下回忆',s.secrets.length+' 件']].map(([k,v])=>'<span><small>'+k+'</small><strong>'+v+'</strong></span>').join('')+'</div>'+divider+
   row(btn('photo',icon('photo')+' 纪念合影','primary'))+row(btn('journal','旅行收藏','weak'),btn('map','重温章节','weak'),btn('home','回站台','weak'))+'</article></div></div>'
 }
 paint(force=false){
  const a=this.app,mode=a.mode;
  let page='',bar='';
  if(mode!=='play'&&mode!=='taken'&&mode!=='confirm'&&mode!=='photo'){
   const build=({lobby:'lobby',end:'end',pair:'link',book:'book',keys:'keys',pause:'paused',map:'map',prefs:'prefs',sensors:'sensors',journal:'journal'})[mode];
   if(build)page=this[build]()
  }
  if(mode==='confirm'){
   const q=a.ask;
   page=plate(q.title,tip(q.tip),row(btn('back','取消','weak'),btn('yes',q.yes||'确认','primary')),'请确认')
  }
  if(mode==='photo'){
   page='<div class="modal"><div class="souvenir"><div id="photozone"></div>'+row(btn('back','返回','weak'),btn('download',icon('photo')+' 保存到 Mac','primary'))+'</div></div>'
  }
  if(mode==='taken')page=plate('已切换到另一个窗口',tip('请在最新打开的失重钟楼窗口里继续玩。'),row(btn('take','在这里打开','primary')));
  if(['play','lobby','pause','end'].includes(mode)){
   bar=mode==='play'?tool('hint','help','提示  H')+tool('pause','pause','暂停  Esc'):tool('mute',a.prefs.mute?'mute':'sound','切换声音  M')+tool('full','fullscreen','切换全屏幕');
   if(a.sound?.locked&&!a.prefs.mute)bar=btn('sound','打开声音','weak sound')+bar;
  }
  if(page!==this.last||force){
   this.last=page;this.ui.innerHTML=page;
   if(mode==='photo'&&a.photo)$('photozone').appendChild(a.photo);
   document.body.dataset.mode=mode;
  }
  if(bar!==this.barKey||force){this.barKey=bar;this.top.innerHTML=bar}
 }
}
