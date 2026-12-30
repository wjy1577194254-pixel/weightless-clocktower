import {Pilot,materialsReady,Pair,Use,blank} from './pilot.mjs';
await materialsReady();
for(let helper of [0,1]){
 const a=new Pilot({index:0});
 a.wait(.36).walk(2.16,-1.25).tap(1-helper,Pair,.42).tap(1-helper,Pair,.08);
 a.land('porch',helper,2.1).tap(helper,Use);
 a.check(a.g.canLift(a.p[helper]),'porch reach');a.tap(helper,Pair,.2).replay().wait(.87).land('porch');
 a.check(a.g.stats.rescues===1,'haul');a.go(1-helper,5.4,2.23,{at:.16,hold:0});
 const cs=blank();cs[helper].b=Pair;
 a.wait(1,cs);a.check(a.g.stats.rescues===2,'save');a.land('porch');a.exit();a.g.dispose();console.log('ok',helper)
}
