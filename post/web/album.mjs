// The postcard kept after the last scene. Drawn at print size from the current render.
import {timeFmt} from './math.mjs';
import {crew} from './controls.mjs';
const serif='"Songti SC","STSong",serif',sans='"PingFang SC",system-ui,sans-serif',tones=['#b8522a','#1c7d76'];
export function portrait(source,s){
 const w=1600,h=1220,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),text=(m,a,b,font,color,align='left')=>{x.font=font;x.fillStyle=color;x.textAlign=align;x.fillText(m,a,b)};
 x.textBaseline='middle';
 const bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#fff3d9');bg.addColorStop(1,'#f4dbb2');x.fillStyle=bg;x.fillRect(0,0,w,h);
 x.globalAlpha=.05;x.fillStyle='#7a4a20';for(let i=0;i<5200;i++)x.fillRect(Math.random()*w,Math.random()*h,Math.random()*2.4,1);x.globalAlpha=1;
 const px=54,py=54,pw=w-108,ph=800;
 x.save();x.beginPath();x.rect(px,py,pw,ph);x.clip();
 const k=Math.max(pw/source.width,ph/source.height),iw=source.width*k,ih=source.height*k;
 x.drawImage(source,px+(pw-iw)/2,py+(ph-ih)/2,iw,ih);x.restore();
 x.strokeStyle='#c89552';x.lineWidth=3;x.strokeRect(px-9,py-9,pw+18,ph+18);
 const photo=s.photos?.[0],notes=photo?.notes?.length?photo.notes:s.notes||[];
 for(let j=0;j<2;j++){
  const n=notes[j]||{line:'',ink:[]},a=px+j*(pw*.5)+(j?18:0),b=892,bw=pw*.5-18;
  x.fillStyle='#fffaf0c9';x.beginPath();x.roundRect(a,b,bw,190,16);x.fill();x.strokeStyle=tones[j]+'55';x.lineWidth=2;x.stroke();
  text(crew[j],a+30,b+40,'700 25px '+sans,tones[j]);text(n.line,a+30,b+94,'600 34px '+serif,'#3c2a30');
  if(n.ink?.length){
   x.save();x.beginPath();x.rect(a+bw-250,b+12,236,166);x.clip();x.strokeStyle=tones[j];x.lineWidth=4;x.lineCap=x.lineJoin='round';x.beginPath();let up=true;
   for(const [u,v]of n.ink){if(u<0){up=true;continue}const p=[a+bw-250+u*236,b+12+v*166];up?x.moveTo(...p):x.lineTo(...p);up=false}
   x.stroke();x.restore()
  }
 }
 text('失重钟楼',px,1146,'800 42px '+serif,'#7a2f1e');text('最后一分钟',px+196,1149,'600 23px '+serif,'#94684a');
 text((photo?.day||s.day||'')+'   ·   同行 '+timeFmt(s.time)+'   ·   拥抱 '+s.stats.hugs+' 次',w/2+40,1148,'600 22px '+sans,'#7c604f','center');
 x.save();x.translate(w-150,1130);x.rotate(-.16);x.strokeStyle='#b5402c';x.lineWidth=4;x.globalAlpha=.84;
 for(const r of [62,51]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
 text('零号站台',0,-15,'700 20px '+serif,'#b5402c','center');text('00 : 00',0,14,'800 23px '+serif,'#b5402c','center');x.restore();
 return c
}
