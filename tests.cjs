const D=require('./shared/rules'),assert=require('node:assert/strict')
const steps=(g,n)=>{for(let i=0;i<n;i++)g.tick()}
function fresh(i,j=(i+1)%10){
let g=D.game(['North','South']);g.s.p[0].i=i;g.s.p[1].i=j;g.input(0,{cast:1});steps(g,480)
assert.equal(g.s.phase,'fight');assert.equal(g.s.p[0].mp,100);return g}
function use(g,k,ticks,more={}){g.input(0,{cast:k,range:3,...more});steps(g,ticks)}
const special=(g,ticks=14,more={})=>use(g,1,ticks,{hold2:true,...more})
for(let i=0;i<10;i++){
let g=fresh(i),[p,q]=g.s.p
q.z=-6
use(g,0,20,{hold:i==2})
if(i==2){assert.equal(q.hp,1000);assert(p.charge>0);use(g,null,18)}
steps(g,6);assert(q.hp<1000,'primary '+i)
if([1,2,4,6,7,8].includes(i))assert.equal(p.z,-9)
g=fresh(i);[p,q]=g.s.p
special(g,12);assert.equal(p.mp,100);special(g,1);assert.equal(p.mp,78)
let effects=[p.buff.null,p.buff.fly&&p.storm,p.shield,g.s.shots.length,q.buff.stun,p.leap,p.buff.volt,p.gates.length==2||p.buff.veil,p.buff.fate,p.buff.copies]
assert(effects[i],'special '+i)
if([1,2,6].includes(i)){let [key,n]=i===1?['fly',6]:i===2?['armor',8]:['volt',7];steps(g,n*60-1);assert(p.buff[key]);steps(g,1);assert(!p.buff[key])}
g=fresh(i);p=g.s.p[0];use(g,3,2);assert.equal(!!p.pending,i===4,'E is Rewind for Chronis only');steps(g,14);use(g,2,2);assert.equal(!!p.buff.fast,i===4)
p.u=100;use(g,4,1);assert.equal(p.buff.awake,10);steps(g,600);assert(!p.buff.awake)}
// stasis then shatter on the same button; the shatter ends the stop
let g=fresh(4),[p,q]=g.s.p;q.z=-4;special(g);assert(q.buff.stun);let hp=q.hp;special(g,10);assert(q.hp<hp,'shatter');assert(!q.buff.stun);special(g,20);assert(!q.buff.stun,'cooldown')
// the clock hand strikes going out and coming back
g=fresh(4);[p,q]=g.s.p;q.z=-4;g.s.blocks=[];use(g,0,90);assert.equal(q.hp,1000-48);assert.equal(g.s.shots.length,0)
// gate step links both ends of the journey for five seconds and does not bounce the traveller back
g=fresh(7,6);[p,q]=g.s.p;q.x=12;special(g,14,{range:12});assert.equal(p.gates.length,2);let z=p.z;assert(z>0);steps(g,60);assert.equal(p.z,z)
steps(g,238);assert.equal(p.gates.length,2);steps(g,2);assert(!p.gates.length)
// ---- escaping by rapid clicks
let clicks=(g,id,rate,n,done)=>{let c=100,u={taps:c};g.input(id,u);for(let k=0;k<n;k++){if(k%Math.round(60/rate)==0)g.input(id,{taps:++c});g.tick();if(done())return (k+1)/60}return 0}
for(let [i,held] of [[1,(p,q)=>q.by=='wind'],[4,(p,q)=>q.by=='time'],[8,(p,q)=>q.by=='thread']]){
let calm=fresh(i,0),[a,b]=calm.s.p;b.i=6;calm.s.blocks=[];b.z=-5;special(calm,16);let t0=0;while(held(a,b)&&t0++<400)calm.tick();assert(t0>150&&t0<=200,D.roster[i].school+' hold lasts '+t0/60)
let g=fresh(i,0),[p,q]=g.s.p;q.i=6;g.s.blocks=[];q.z=-5;special(g,16);assert(held(p,q),'held '+i)
let t=clicks(g,1,7,200,()=>q.buff.free);assert(t>1&&t<2.2,'escape time '+t);assert(!q.by&&!q.buff.stun&&!p.storm&&!p.puppet)
p.cd=[0,0,0,0,0,0];p.mp=100;special(g,25);assert(!q.by,'immune after escaping')}
g=fresh(1,0);[p,q]=g.s.p;q.i=6;q.z=-5;special(g,16);assert(!clicks(g,1,2,60,()=>q.buff.free),'slow clicks are not enough')
g=fresh(8,6);[p,q]=g.s.p;q.z=-5;special(g,16);g.input(1,{taps:5});for(let k=0;k<3;k++)g.input(1,{taps:1e6});steps(g,20);assert(!q.buff.free,'forged click counts are capped')
// ---- Deeder's blade cuts magic
for(let swing of [false,true]){g=fresh(0,3);[p,q]=g.s.p;q.z=4;p.z=-8;g.s.blocks=[];if(swing)use(g,0,3);else steps(g,3);g.input(1,{cast:0,yaw:Math.PI});steps(g,25);assert.equal(p.hp,swing?1000:952,'a rift meets the greatsword')}
for(let [i,z0] of [[1,-4],[8,-4]]){g=fresh(0,i);[p,q]=g.s.p;q.z=z0;g.s.blocks=[];g.input(1,{cast:1,hold2:true,yaw:Math.PI,range:5});steps(g,20);assert(p.by,'Deeder caught');g.input(0,{cast:0,range:5});steps(g,14);assert(!p.by&&!q.storm&&!q.puppet,'blade frees Deeder')}
g=fresh(0,2);[p,q]=g.s.p;q.z=-5;q.buff.armor=8;q.shield=70;use(g,0,14);assert(!q.buff.armor);assert.equal(q.hp,934)
// ---- unchanged schools
g=fresh(2);use(g,0,110,{hold:true});assert.equal(g.s.shots.length,0);assert.equal(g.s.p[0].charge,1);use(g,null,40);assert.equal(g.s.p[1].hp,883)
g=fresh(4);steps(g,250);g.s.p[0].hp=520;use(g,3,14);assert.equal(g.s.p[0].hp,1000)
g=fresh(9,6);g.input(1,{cast:0,yaw:Math.PI});steps(g,9);use(g,0,10);assert.equal(g.s.shots[0].id,0)
// a locked bolt leads a rival who keeps running
g=fresh(6,0);g.s.blocks=[];g.s.p[1].z=2;for(let n=0;n<60;n++){g.input(1,{x:1,yaw:Math.PI});let a=D.angle(g.s.p[0],g.s.p[1]);g.input(0,{hold:true,yaw:a,range:D.dist(g.s.p[0],g.s.p[1])});g.tick()}assert(g.s.p[1].hp<1000,'leading shot')
console.log('10 primaries, 10 specials, stasis and shatter, gate step, click escapes, magic cutting, timers, charge, rewind and reflection passed')
let dps=Array(10).fill(0)
for(let i=0;i<10;i++)for(let j=0;j<10;j++){if(i==j)continue
let g=fresh(i,j),t0=0,taps=0
for(let n=0;n<1000;n++){
for(let p of g.s.p){let q=g.s.p[1-p.id],a=D.angle(p,q),r=D.dist(p,q),near=[0,5].includes(p.i)?2:7
if(n%6==0)g.input(p.id,{x:r>near?Math.sin(a):0,z:r>near?Math.cos(a):0,yaw:a,range:r,hold:p.i==2?n%96<66:true,hold2:n%160<130,taps:p.by?++taps:taps,cast:p.u==100?4:n%144==0?1:p.i==4&&q.buff.stun&&n%12==0?1:0})
assert(Number.isFinite(p.x+p.z+p.hp+p.mp)&&p.mp>=0&&p.hp>=0&&p.hp<=1000)}
g.tick()}
dps[i]+=g.s.stats[0].damage/9}
console.log('90 pairing smoke tests passed')
if(process.argv.includes('-v'))dps.forEach((d,i)=>console.log(D.roster[i].name.padEnd(9),Math.round(d),'average damage in a scripted 16 s duel'))
