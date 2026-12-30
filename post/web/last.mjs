import {V,plus,mix,norm,ease,out,arch,smooth,dec,clamp,cos,sin,PI,TAU,abs,hypot,max,min,floor,round,sign,flat,dist,on,side,people,pFoot,PH,deck,box,gear,lift,dest,Use,Power,Jump,Dash,Pair,Recall,turn,damp} from './math.mjs';
import {detach,placeHero} from './physics.mjs';

const words=[['下次让我先说想你。','明天的第一分钟，分你一半。','我会把每个港口的日落寄给你。'],['替我留着靠窗的座位。','下一次我想和你一起出发。','你在的地方，就是目的地。']];
export function wishes(j){return words[j]}
export const tickets=['登船前再给我一分钟。我还没有说出口。','能不能再多一分钟？我想等一个人。'];
export function closing(){
 const L=-13.57,R=13.57,Z=7.87,H=16;
 const seats=[0,1].map(j=>dest(.974*side(j),.77,-1.816,'坐下来',{id:'sit'+j,tag:'seat',player:j,range:2.466}));
 const note=dest(10.742,.778,2.742,'翻开票根',{tag:'handle',id:'returnTicket',range:2.236});
 return {
 id:'dawn',title:'还给你，一分钟',theme:'dawn',sky:true,zone:'尾声 · 同一班船',seed:87,L,R,H,Z,track:'dawn',single:true,sun:[-.303,.161,-1],
 start:[V(-8.623,0,1.567),V(-6.961,0,2.431)],items:[...seats,note],seats,
 blocks:[deck('deck',0,0,0,2*R,Z*2,'jetty',1.38)],
 secret:dest(-10.486,.937,-4.747,'收下',{title:'两张回程票',line:'同一天，同一艘船。座位号也只差一个数字。',range:1.77}),
 debris:[['ball',6.38,0,3.153,1.526],['bird',7.482,0,3.82],['book',-7.591,0,-3.819],['paper',-7.417,.187,-3.927]],
 init(g){
  Object.assign(g.f,{read:false,sat:[false,false],state:'free',pen:[[],[]],choice:[1,1],sent:[false,false],release:[0,0],glow:0,look:0,time:0})
 },
 movie:'morning',dur:6.21,
 intro:[[0,'十一点五十九。还来得及。'],[1,'你看一眼自己的票。翻过来。']],
 visible(g,n){let f=g.f;return !f.read?n===note:n!==note&&f.state==='free'&&!f.sat[n.player]},
 allowPair(g){return !g.f.sat.some(Boolean)},
 touch(g,p,n){
  const f=g.f;
  if(n===note){
   f.read=true;g.beat('returnTicket',note);g.cut('tickets',4.537);
   g.say(0,'等等。你买了两张？');g.say(1,'我把靠窗的那张给你了。');g.say(0,'那巧了。我也买了两张。');
   return true
  }
  if(n.tag==='seat'&&p.hold<0){
   let j=p.id;f.sat[j]=true;detach(p);p.pose='sit';p.x=side(j)*.621;p.y=PH+.913;p.z=-1.61;p.face=side(j)*-.219;p.vx=p.vy=p.vz=p.walk=0;
   g.emit('chime',p,p.id,'sit');g.quiet=0;
   if(f.sat.every(Boolean)){
    f.state='write';g.cut('sit',3.74);
    g.say(1,'多出来的两张，就寄给下一对赶船的人吧。')
   }
   return true
  }
 },
 consumed(g,p,c){
  let f=g.f,j=p.id;
  if(!f.sat[j])return false;
  if(f.state==='free'&&c.down&Jump){
   placeHero(p,V(side(j)*1.376,PH+.2,-.41));f.sat[j]=false;return true
  }
  if(f.state==='write'&&!f.sent[j]){
   if(c.down&Power){f.choice[j]=(f.choice[j]+1)%3;g.emit('click',p,j)}
   if(c.down&Dash)f.pen[j]=[];
   if(c.down&(Use|Jump))this.sign(g,j)
  }
  return true
 },
 gesture(g,id,k,x,z,phase){
  const f=g.f;
  if(f.state!=='write'||f.sent[id]||k!=='seal')return;
  const n=f.pen[id];
  if(phase==='clear'){f.pen[id]=[];return}
  let dot=[round(x*500)/500,round(z*500)/500];
  if(n.length>365)return;
  if(phase==='down')n.push([-1,-1]);
  if(n.length&&hypot(dot[0]-n.at(-1)[0],dot[1]-n.at(-1)[1])<.009)return;
  n.push(dot)
 },
 sign(g,j){
  const f=g.f;
  if(f.state!=='write'||f.sent[j])return;
  f.sent[j]=true;g.emit('letter',g.heroes[j],j);
  if(f.sent.every(Boolean)){
   f.state='watch';f.time=0;f.release=[0,0];g.s.notes=words.map((v,j)=>({line:v[f.choice[j]],ink:f.pen[j]}));
   g.changed++;g.emit('heart',g.heroes[0]);
   g.speech=[];g.say(0,g.s.notes[0].line,3.02);g.say(1,g.s.notes[1].line,3.02)
  }
 },
 update(g,dt,real){
  let f=g.f;
  if(f.state!=='watch')return;
  f.time+=real;
  for(let p of g.heroes){
   let j=p.id;const pressed=!!(g.i[j].b&(Power|Use));
   f.release[j]=clamp(f.release[j]+real*(pressed?.768:-.441));
   p.cheer=pressed?.6:0
  }
  f.glow=min(...f.release);
  if(f.glow>.996){
   f.state='sun';g.speech=[];g.s.stamp=Date.now();g.emit('gong',V(0,4,0));
   g.cut('end',17.186)
  }
 },
 afterMovie(g,id){
  if(id==='end'){
   let f=g.f;f.state='sun';g.s.done=true;
   g.s.photos=[{notes:g.s.notes,day:g.s.day,stamp:g.s.stamp}];
   g.end()
  }
 },
 goal(g){
  let f=g.f;
  if(!f.read)return {title:'把登船票翻过来看看',hint:'去最右边的邮筒读读票背面的字。',marks:[{...note,label:'票根'}]};
  if(f.state==='free')return {title:'去长椅坐一会儿',hint:'走到中间的长椅前，两个人都按「坐下」。可以先在塔顶一起玩一会儿。',marks:this.seats.flatMap((q,j)=>f.sat[j]?[]:[{...q,label:people[j],color:j?'mint':'amber'}])};
  if(f.state==='write')return {title:'给对方留下一张小纸条',hint:'在各自的手机上挑一句话，或者再画个小记号。都折好后再一起拆开。',marks:[]};
  if(f.state==='watch')return {title:'准备好了，就一起按住「放手」',hint:'两个人同时按住一会儿，最后一分钟就会继续走。想多坐一会儿也可以。',marks:[]};
  return {title:'',hint:'',marks:[]}
 }
 }
}

