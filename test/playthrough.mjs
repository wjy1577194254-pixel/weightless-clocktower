import * as P from './pilot.mjs';
import fs from 'node:fs';
await P.materialsReady();
const all=['port','lost','sort','ribbon','engine','swing','boiler','stars','chime','echo','escape','owl','dawn'];
for(let help of [false,true]){
 const a=new P.Pilot({help,index:0,info:false});let sum=0,at=0,dt=performance.now();
 for(let [index,name]of all.entries()){
   a.check(index===a.g.index,'change '+name);
   a.replay();let n=a.frames;
   P[name](a,{rider:+help,miss:help,pin:!help,restore:true,viaChest:!help,keys:help,duel:true,delay:help,mess:help});
   let d=a.frames-n;
   console.log(name,Math.round(d/6)/10+'s',a.failures,'characters',JSON.stringify(a.g.save()).length);
   sum+=d;at++
 }
 a.check(a.g.s.done&&a.g.finished,'finish');console.log('Verified',at,'help',help,'frames',sum,'seconds',Math.round(sum/60),'ms',Math.round(performance.now()-dt),'stats',a.g.stats);
 fs.writeFileSync('test/clear'+(+help)+'.json',JSON.stringify(a.g.save()));a.g.dispose()
}
