import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp,rand} from './math.mjs';
import {detach,placeHero} from './physics.mjs';
const key=(n,label,color='gold')=>({...n,label,color});
export const glyphs=['月亮','太阳','星星','海浪'],shapes=['☾','☀','✦','≈'];
const codes=[[2,1,3,0],[0,3,1,2],[1,3,0,2],[0,1,3,2],[3,1,2,0],[1,0,2,3],[2,3,0,1],[3,2,1,0]];
const spread=[[-3.339,-3.56],[3.339,-3.56],[-3.339,3.56],[3.339,3.56]];
export function orderFor(g,id){return g.f.seq?.[1-id]||[]}
export function melody(){
 const L=-15.19,R=15.19,H=12.77,Z=8.031;
 let bells=[0,1].map(id=>spread.map(([x,z],j)=>dest(side(id)*8.378+x,.756,z,'敲'+glyphs[j],{id:'chime'+id+j,k:j,player:id,tag:'bell',range:2.411,dy:2.426})));
 const box0=dest(0,.811,-4.767,'拆看信封',{id:'letter',tag:'handle',range:2.663});
 const duel=dest(.24,1.04,5.677,'玩抢铃铛',{id:'match',tag:'knob',range:2.446});
 const exit=dest(13.17,0,-.145,'出发',{ground:'parlor',range:2.435});
 return {
 id:'chime',title:'两封迟到的信',zone:'四 · 借来的这一分钟',theme:'moon',track:'quiet',seed:60,L,R,H,Z,exit,
 start:[V(-2.11,0,1.833),V(1.711,0,1.75)],blocks:[deck('parlor',0,0,0,R-L,Z*2,'marble',1.431)],items:[...bells.flat(),box0,duel],bells,duel,
 secret:dest(-14.189,.927,.041,'收下',{title:'装在信封里的星星',line:'信里有一粒盐。大概是寄信的人说到「再见」的时候，海风吹进来的。',range:1.711}),
 intro:[[2,'两封匿名信，同一天，同一个请求。'],[0,'匿名信？那怎么看？'],[2,'问对方。你们拿着的，恰好是彼此的钥匙。']],
 init(g){
  let o=floor(Math.random()*8),o1=(o+3+floor(Math.random()*3))%8;
  Object.assign(g.f,{seq:[codes[o],codes[o1]],count:[0,0],ring:[-1,-1],wave:[0,0],tickets:[false,false],agreed:[false,false],reveal:0,
   read:false,open:false,game:null,winner:null,request:[0,0],duelPlayed:0,miss:[0,0],prompt:0})
 },
 visible(g,n){
  let f=g.f;
  if(f.game)return false;
  if(n.tag==='bell')return f.count[n.player]<4;
  if(n===box0)return f.count.every(v=>v===4)&&!f.open;
  if(n===duel)return !f.read||f.open
 },
 allowPair(g){return !g.f.game},
 touch(g,p,n){
  const {f}=g,j=p.id;
  if(n===duel){
   f.request[j]=11.2;g.emit('ring',duel,j,true);
   if(f.request[1-j])this.startMatch(g);else g.toast(people[1-j]+'也来按「互动」，就能开一局抢铃铛',j,4.36,'secret');
   return true
  }
  if(n===box0&&!f.open){
   if(!f.read){
    f.read=true;g.cut('letters',6.176);g.beat('letter',n);f.tickets=[true,true];
    g.say(0,'我那封写的是，开船之前，能不能再多给我一分钟。',4.45);
    g.say(1,'你也是？我也是这么写的。',3.51);g.say(2,'于是我停下了整座钟。',3.22);
   }
   return true
  }
  if(n.tag!=='bell')return;
  f.wave[j]=.681;f.ring[j]=n.k;const at=f.count[j],yes=n.k===f.seq[j][at];
  if(yes){
   f.count[j]++;g.stats.dings[j]++;g.emit('ring',n,j,true);g.beat('tone',n,j);
   if(f.count[j]===4)g.say(j,'这边好了。');
   if(f.count.every(k=>k===4)){g.emit('gong',box0);g.say(2,'都在这里。')}
  }else{
   f.miss[j]++;g.emit('click',n,j,false);g.toast('问问'+people[1-j]+'，第'+(at+1)+'个是什么？',j,1.935);
   if(f.miss[j]===3)g.requestHint()
  }
  return true
 },
 startMatch(g){
  const f=g.f;f.game={t:0,duration:28,score:[0,0],seed:0,scored:-1,cool:1.259,phase:0,base:1,spawn:V(),trail:0,streak:0};
  f.request=[0,0];g.stats.duels++;f.winner=null;f.duelPlayed++;
  for(const p of g.heroes){g.free(p);placeHero(p,V(side(p.id)*2.116,PH,3.115))}
  g.beat('duel',duel)
 },
 stopMatch(g,early=false){
  const f=g.f,d=f.game;if(!d)return;
  const [l,r]=d.score,w=l===r?-1:l>r?0:1;
  f.game=null;
  if(early){g.toast('已回到寄信室');return}
  f.winner={score:d.score,w};if(w>=0)g.stats.wins[w]++;
  g.badge('duel','偷偷加赛');g.emit('gong',duel,w);
  g.toast((w<0?'平手':people[w]+'赢啦')+'   '+l+'  ∶  '+r+'   ·   可以再来一局',w,4.28,'secret')
 },
 power(g,p){
  const f=g.f;
  if(f.game){
   const other=g.heroes[1-p.id];
   if(dist(p,other)<3.182&&g.check('bonk'+p.id,2.381)){
    const s=sign(other.x-p.x)||side(other.id);
    other.stagger=.317;other.vx=s*9.73;other.vy=5.31;detach(other);p.power=.281;g.emit('bonk',other,p.id)
   }
   return true
  }
  if(f.read&&!f.open){this.reply(g,p.id);return true}
  if(!f.open){g.toast('你拿着的是'+people[1-p.id]+'的敲钟顺序',p.id);g.requestHint();return true}
 },
 use(g,p,c){
  if(!g.f.read||g.f.open||g.f.game)return false;
  this.reply(g,p.id);return true
 },
 reply(g,id){
  const f=g.f;if(!f.read||f.open)return;
  f.agreed[id]=true;g.emit('letter',g.heroes[id],id);
  if(f.agreed.every(Boolean)){
   f.open=true;g.beat('heart',box0);g.emit('heart',box0);
   g.say(2,'有人来取回这一分钟了。你们还想要它吗？')
  }else g.toast('等另一位也把信折好',id)
 },
 update(g,dt){
  const {f}=g;
  for(let j=0;j<2;j++){f.wave[j]=dec(f.wave[j],dt);f.request[j]=dec(f.request[j],dt)}
  if(f.read&&!f.open)f.reveal+=dt;
  const a=f.game;if(!a)return;
  a.t+=dt;a.cool=dec(a.cool,dt);
  if(a.t>a.duration){this.stopMatch(g);return}
  if(a.cool===0){
   if(!a.phase){
    a.seed++;let gen=rand(13971+a.seed*641+f.duelPlayed*81);
    a.spawn=V((gen()-.5)*14.54,.791,(gen()-.5)*10.46);a.phase=1;a.start=a.t;a.base=a.seed%4===0?2:1;g.emit('dot',a.spawn)
   }
   for(let p of g.heroes){
    if(a.phase===1&&flat(a.spawn,p)<1.287&&abs(p.y-a.spawn.y)<2.224){
     let j=p.id;a.score[j]+=a.base;a.phase=0;a.cool=.536;a.scored=j;
     g.emit('ring',a.spawn,j,true);p.cheer=.379
    }
   }
  }
 },
 goal(g){
   const {f}=g;let d=f.game;
   if(d)return {title:'抢铃铛    '+d.score[0]+'   ∶   '+d.score[1]+'     '+Math.ceil(d.duration-d.t)+' 秒',hint:'谁先碰到铃铛就得分。彩色铃铛值两分。「推」能弹开对方。',marks:d.phase?[key(d.spawn,d.base===2?'双倍':'抢！')]:[]};
   if(f.open)return {title:'去找守钟师',hint:'到右侧门前。也可在画面下方的小桌边，两人各按一次互动，加赛抢铃铛。',marks:[key(plus(exit,0,1,0),'出口','mint')]};
   if(f.read)return {title:'两个人各自把信折好',hint:'看看手里的信，再各自按「折好」。',marks:[]};
   if(f.count.every(v=>v===4))return {title:'打开寄给更更的信',hint:'到中间靠后的信台按「互动」。',marks:[key(box0,'拆信')]};
   let marks=[];
   for(let j=0;j<2;j++)if(f.count[j]<4)marks.push(key(V(j?8.81:-8.81,1.369,.223),people[j]+'  '+f.count[j]+' / 4',j?'mint':'amber'));
   return {title:'把手机上的符号念给对方',hint:'你看到的是搭档的敲钟顺序。阿橘敲左边四只钟，薄荷敲右边四只。靠近按「互动」。',marks}
 }
 }
}

