// Compares every attack in the Arena simulation with results recorded from Survival.html
const D=require('../shared/rules'),S=require('./scenarios.cjs'),ref=require('./survival-reference.json'),assert=require('node:assert/strict')
function arena(i,d,secs,script){
let g=D.game(['A','B']),[p,q]=g.s.p;for(let n=0;n<480;n++){p.hp=q.hp=1000;g.tick()}
p=g.s.p[0];q=g.s.p[1];p.i=i;q.i=(i+1)%10;Object.assign(p,{x:0,z:0,yaw:0});Object.assign(q,{x:0,z:d,hp:1e6});g.s.blocks=[];g.s.left=1e6;g.s.ghost=true // duellists normally have solid bodies, Survival foes do not
let hold=false,hold2=false,out={hits:[],buffs:{}},last=1e6,todo=[...script],names={fly:'fly',armor:'armor',null:'null',volt:'volt',fate:'fate',copies:'copies',fast:'fast',gate:'gate'}
for(let k=0;k<Math.round(secs*60);k++){
let cast=null;while(todo.length&&todo[0][0]<=k/60+1e-9){let a=todo.shift()[1];if(a=='L'){hold=true;cast=0}else if(a=='l')hold=false;else if(a=='R'){cast=1;hold2=true}else if(a=='r')hold2=false;else if(a=='E')cast=3;else if(a=='Q')cast=2}
let own=p.storm||p.puppet,t=own?d:q.z
g.input(0,{yaw:0,hold,hold2,cast,ax:0,az:t,sel:!p.puppet});g.s.seq;g.s.elapsed=k/60;g.tick()
if(q.hp<last){out.hits.push([+((k+1)/60).toFixed(3),last-q.hp]);last=q.hp}
for(let n in names)if(p.buff[names[n]])out.buffs[n]=+((out.buffs[n]||0)+1/60).toFixed(3)}
out.total=1e6-q.hp;out.foe=q.z;out.self=p.z;out.cd=p.cd[1];out.mana=p.mp;return out}
let bad=0,rows=[]
S.forEach((s,n)=>{let [name,i,d]=s,r=ref.results[n],a=arena(...s.slice(1)),notes=[]
let smooth=i==1 // Survival drains the cyclone every frame; the Arena sends quarter-second ticks
if(Math.abs(a.total-r.total)>(smooth?9:1.01))notes.push(`damage ${r.total.toFixed(1)} -> ${a.total}`)
if(!smooth&&a.hits.length!=r.hits.length)notes.push(`hits ${r.hits.length} -> ${a.hits.length}`)
else if(!smooth)r.hits.forEach((h,j)=>{if(Math.abs(h[0]-a.hits[j][0])>.06+j*.012)notes.push(`hit ${j+1} at ${h[0]} -> ${a.hits[j][0]}`)})
// Survival shoves foes away from the greatsword's tip, the Arena away from Deeder, so only his spacing differs.
// Where a foe leaves the spinning cyclone depends on its phase, so wind compares damage only.
let spacing=!(i==0&&name=='primary held')&&i!=1
if(spacing&&Math.abs(a.self-r.self)>.5)notes.push(`self moved ${r.self.toFixed(2)} -> ${a.self.toFixed(2)}`)
let far=Math.min(r.foe,19.4) // the Arena is 19.4 m across, the Survival valley 31
if(spacing&&Math.abs(a.foe-far)>.75)notes.push(`foe moved to ${r.foe.toFixed(2)} -> ${a.foe.toFixed(2)}`)
if(r.cd!=null&&Math.abs(a.cd-r.cd)>.05)notes.push(`cooldown ${r.cd.toFixed(2)} -> ${a.cd.toFixed(2)}`)
if(Math.abs(a.mana-r.mana)>1)notes.push(`mana ${r.mana.toFixed(1)} -> ${a.mana.toFixed(1)}`)
for(let b in r.buffs)if(Math.abs((a.buffs[b]||0)-r.buffs[b])>.05)notes.push(`${b} ${r.buffs[b]}s -> ${a.buffs[b]||0}s`)
rows.push([D.roster[i].school,name,d+'m',r.total.toFixed(0),a.total.toFixed(0),notes.join('; ')||'match']);if(notes.length)bad++})
// scenery
const E={'Greatsword Sweep':[0,0],'Null Field':[0,1],Cyclone:[1,1],'Gale Blades':[1,0],'Spatial Rend':[7,0],Needles:[8,0],'Clock Hand':[4,0],'Dark Rift':[3,0],Eclipse:[3,1],'Blazing Fists':[5,0],Firefall:[5,1],'Arc Bolt':[6,0],Blink:[7,1],'Lance full':[2,0],'Lance tap':[2,0],Fling:[8,1]}
for(let k in E){let [i,c]=E[k],g=D.game(['A','B']);for(let n=0;n<480;n++)g.tick();let [p,q]=g.s.p;p.i=i;p.x=p.z=0;q.x=0;q.z=k=='Fling'?-3:17;g.s.blocks=[{x:0,z:6,hp:125,lift:0}];let first=true,ok=false
for(let n=0;n<200;n++){let tap=!/Sweep|Rift|Fists|Bolt|full/.test(k),grab=k=='Fling'&&n<40;g.input(0,{yaw:grab?Math.PI:0,hold:!c&&(tap?n<2:n<100),hold2:!!c&&n<100,cast:first?c:null,ax:0,az:6,sel:grab});first=false;g.tick();if(!g.s.blocks[0].hp){ok=true;break}}
// Pillars also keep the Arena's original 125 HP, so sustained bolts wear them down.
let same=ok===ref.env[k]||k=='Arc Bolt'&&ok;rows.push([D.roster[i].school,k,'scenery',ref.env[k]?'breaks':'stands',ok?'breaks':'stands',same?'match':'DIFFERENT']);if(!same)bad++}
if(process.argv.includes('-v')||bad)for(let r of rows)if(process.argv.includes('-v')||r[5]!='match')console.log(r.map((x,j)=>String(x).padEnd([11,24,9,8,8,0][j])).join(''))
console.log(`${rows.length-bad}/${rows.length} Survival comparisons match`);if(process.argv.includes('--strict'))assert.equal(bad,0)
