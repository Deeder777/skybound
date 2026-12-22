// 2v2 and free-for-all: whole matches between AI knights with every school, plus targeted checks
const D=require('../shared/rules.js'),assert=require('node:assert/strict')
const modes={'2v2':[0,0,1,1],'1v1v1':[0,1,2],'1v1v1v1':[0,1,2,3]}
let played=new Set(),matches=0,rounds=0
for(const [name,teams] of Object.entries(modes))for(let m=0;m<12;m++){
let g=D.game(teams.map((_,i)=>'K'+i),0,-1,{teams,ai:teams.map(()=>1+m%4)}),s=g.s,n=0,last=0
while(s.phase!='result'&&n++<60*60*20){
let before=s.p.map(p=>p.hp);g.tick()
for(const e of g.events.splice(0))if(e.type=='hit'){const from=s.p.find(p=>p.i==e.i&&p.team!=s.p[e.id].team);if(e.n)assert.ok(from||s.p.some(p=>p.i==e.i),'hit from unknown school')}
for(const p of s.p){assert.ok(Number.isFinite(p.x+p.z+p.hp+p.mp),'bad number');assert.ok(p.hp>=0&&p.hp<=1000)}
if(s.round!=last){last=s.round;rounds++;s.p.forEach(p=>played.add(p.i));assert.equal(new Set(s.p.map(p=>p.i)).size,s.p.length,'two knights share a school')}}
assert.equal(s.phase,'result',name+' match never ended');assert.ok(s.score.some(v=>v==3));matches++}
assert.equal(played.size,D.roster.length)
// no friendly fire: a teammate standing in every attack takes nothing
const R=D.roster.length
for(let i=0;i<R;i++){let g=D.game(['a','b','c','d'],0,[i,(i+1)%R,(i+2)%R,(i+3)%R],{teams:[0,0,1,1],ai:[0,0,0,0]}),s=g.s;while(s.phase!='fight')g.tick()
let [a,b,c]=s.p;Object.assign(b,{x:0,z:2.5});Object.assign(a,{x:0,z:0,yaw:0});Object.assign(c,{x:0,z:6});for(let k of [0,1,4]){a.mp=100;a.cd=a.cd.map(()=>0);a.u=100;g.input(0,{cast:k,yaw:0,range:6,hold2:true});for(let t=0;t<90;t++){g.input(0,{yaw:0,range:6,hold2:true});g.tick()}}
assert.equal(b.hp,1000,'teammate hurt by '+D.roster[i].name)}
// area attacks and the cyclone reach several enemies at once
{let g=D.game(['a','b','c'],0,[0,3,6],{ai:[0,0,0]}),s=g.s;while(s.phase!='fight')g.tick();let [a,b,c]=s.p;Object.assign(a,{x:0,z:0});Object.assign(b,{x:2,z:2});Object.assign(c,{x:-2,z:2});g.input(0,{cast:1,yaw:0,range:5});for(let t=0;t<30;t++)g.tick();assert.ok(b.hp<1000&&c.hp<1000,'null field hits both')}
{let g=D.game(['a','b','c'],0,[1,3,6],{ai:[0,0,0]}),s=g.s;while(s.phase!='fight')g.tick();let [a,b,c]=s.p;Object.assign(a,{x:0,z:-6});Object.assign(b,{x:1,z:3});Object.assign(c,{x:-1,z:3})
for(let t=0;t<100;t++){g.input(0,{cast:t?undefined:1,yaw:0,range:9,ax:0,az:3,hold2:true});g.tick()}assert.ok(b.held>0&&c.held>0&&b.by=='wind'&&c.by=='wind','cyclone holds both');assert.ok(b.hp<1000&&c.hp<1000)
for(let t=0;t<60;t++){g.input(1,{taps:t+1,yaw:0});g.input(0,{yaw:0,range:9,ax:0,az:3,hold2:true});g.tick()}assert.ok(b.buff.free,'one escape frees')}
// the round goes to the last team standing, and teammates share the score
{let g=D.game(['a','b','c','d'],0,-1,{teams:[0,1,0,1],ai:[0,0,0,0]}),s=g.s;while(s.phase!='fight')g.tick();s.p[1].hp=0;g.tick();assert.equal(s.phase,'fight');s.p[3].hp=0;g.tick();assert.equal(s.winner,0);assert.deepEqual(s.score,[1,0])}
{let g=D.game(['a','b','c'],0,-1,{ai:[0,0,0]}),s=g.s;while(s.phase!='fight')g.tick();s.p[0].hp=0;g.tick();assert.equal(s.phase,'fight');s.p[2].hp=0;g.tick();assert.equal(s.winner,1)}
console.log(matches+' team and free-for-all matches ('+rounds+' rounds), no friendly fire, shared area hits passed')
// a shot aimed into the sky reaches a flying knight; without the aim height it passes beneath
for(const ay of [9.3,undefined]){let g=D.game(['a','b'],0,[6,1],{ai:[0,0]}),s=g.s;while(s.phase!='fight')g.tick();let [a,b]=s.p;Object.assign(a,{x:0,z:-6,yaw:0});Object.assign(b,{x:0,z:6,y:8});b.buff.fly=9
for(let t=0;t<40;t++){g.input(0,{yaw:0,range:12,ax:0,az:6,ay,sel:false,hold:t<2});g.tick();b.y=8}
assert.equal(b.hp<1000,ay!=null,'sky shot '+ay)}
// every ultimate damages enemies in front and starts the awakening
for(let i=0;i<R;i++){let g=D.game(['a','b','c'],0,[i,(i+3)%R,(i+6)%R],{ai:[0,0,0]}),s=g.s;while(s.phase!='fight')g.tick();let [a,b,c]=s.p;Object.assign(a,{x:0,z:0,yaw:0,u:100});Object.assign(b,{x:1,z:6});Object.assign(c,{x:-2,z:5})
g.input(0,{cast:4,yaw:0,range:6,ax:0,az:5.5});for(let t=0;t<240;t++){g.input(0,{yaw:0,range:6,ax:0,az:5.5});g.tick()}assert.ok(b.hp<1000&&c.hp<1000&&a.buff.awake,D.roster[i].moves[4])}
console.log('Sky shots and all '+R+' ultimates passed')
// Survival on the shared rules: waves grow, a boss every fifth, the survivor is healed and the run ends when they fall
{let g=D.game(['Me'],0,3,{survival:true}),s=g.s
for(let w=1;w<=5;w++){while(s.phase!='fight'){g.tick();if(s.phase=='draft'){assert.equal(new Set(s.cards).size,3);assert.ok(g.reroll()||!s.rerolls);assert.ok(g.choose(0));assert.equal(Object.values(s.perk).reduce((a,b)=>a+b),w-1)}}assert.equal(s.wave,w);assert.equal(s.p[0].i,3);assert.ok(s.p.slice(1).every(o=>o.team==1&&o.i!=3));if(w==5)assert.ok(s.p[1].boss&&s.p[1].max>1500)
s.p[0].hp=500;s.p.forEach(o=>{if(o.team)o.hp=0});g.tick();assert.equal(s.phase,'win');while(s.phase=='win')g.tick()}
assert.equal(s.phase,'draft');s.cards=['might'];g.choose(0);assert.equal(s.p[0].hp,800);assert.equal(s.kills,2+2+3+3+1);while(s.phase!='fight')g.tick();s.p[0].hp=0;g.tick();assert.equal(s.phase,'result')
// The dragon: opens on request, can be beaten, cannot be dragged, and never leaves the arena
for(let i=0;i<20;i++){let g=D.game(['Me'],0,i,{survival:true,from:5}),s=g.s;while(s.phase!='fight')g.tick();let d=s.p[1];assert.ok(d.dragon&&d.max>2500);assert.equal(s.p.length,2);s.ai[0]=4;s.p[0].max=s.p[0].hp=9000
let n=0,seen=new Set;while(s.phase=='fight'&&n++<60*150){let x=d.x,z=d.z;g.tick();seen.add(d.act.k);assert.ok(Math.hypot(d.x,d.z)<20&&Number.isFinite(d.y+d.yaw));assert.ok(Math.hypot(d.x-x,d.z-z)<2)}
assert.equal(d.hp,0,D.roster[i].name+' cannot beat the dragon');assert.equal(s.phase,'win');assert.ok(s.stats[0].damage>2500)}
console.log('Survival waves, bosses, the dragon, healing and game over passed')}
