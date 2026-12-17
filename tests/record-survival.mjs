// Replays tests/scenarios.cjs inside the real Survival.html. Needs Chrome: node tests/record-survival.mjs [chrome path]
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url'
const require=createRequire(import.meta.url),dir=path.dirname(fileURLToPath(import.meta.url)),S=require('./scenarios.cjs')
const {chromium}=await import(process.env.PLAYWRIGHT||'playwright-core')
let b=await chromium.launch({executablePath:process.argv[2]||'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']}),p=await b.newPage()
p.on('pageerror',e=>{console.log('PAGE',e.message)})
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0})
await p.goto('file://'+path.join(dir,'..','Survival.html'))
await p.evaluate(`
quality=0;solids.length=0
window.run=(i,d,secs,script)=>{
practice=true;reset();mode='play';for(let h of props)teardown(h.o);props.length=0
while(enemies.length>1){let e=enemies.pop();teardown(e.o)}
choose(i);P.set(0,height(0,0),0);yaw=cameraYaw=0;enter=0
let e=enemies[0];e.o.position.set(0,height(0,-d),-d);e.hp=e.max=1e6;e.cd=1e9
let out={hits:[],buffs:{}},last=e.hp
window.target=()=>{forward.set(0,0,-1);aim.copy(e.o.position);selected=e;if(storm||puppet){selected=puppet?null:e;aim.set(0,height(0,-d),-d)}}
window.finish=()=>{}
let dt=1/60,n=Math.round(secs*60),q=[...script]
let state=()=>({fly:flight,armor:armor>0,null:nullify>0,volt:over>0,fate:fate>0,copies:mirror>0,fast:haste>0,gate:portalLeft>0})
for(let k=0;k<n;k++){
while(q.length&&q[0][0]<=k*dt+1e-9){let a=q.shift()[1];if(a=='L'){held=true;cast(false)}else if(a=='l')release();else if(a=='R'){heldR=true;cast(true)}else if(a=='r')releaseR();else if(a=='E')cast(true,true);else if(a=='Q')extra()}
travel(dt);follow(dt);target();if(held)cast(false);update(dt);mana=Math.min(100,mana+dt*8) // healthHUD regenerates mana
if(e.hp<last-1e-9){out.hits.push([+((k+1)*dt).toFixed(3),+(last-e.hp).toFixed(2)]);last=e.hp}
let s=state();for(let x in s)if(s[x])out.buffs[x]=+(((out.buffs[x]||0)+dt)).toFixed(3)}
out.total=1e6-e.hp;out.foe=-e.o.position.z;out.self=-P.z;out.cd=locks[i];out.mana=mana;return out}`)
let out=[];for(let s of S)out.push(await p.evaluate(a=>run(...a),s.slice(1)))
// environment: which attacks bring down a cottage
let env={}
for(let [k,i,a] of [['Greatsword Sweep',0,'L'],['Null Field',0,'R'],['Cyclone',1,'R'],['Gale Blades',1,'T'],['Spatial Rend',7,'T'],['Needles',8,'T'],['Clock Hand',4,'T'],['Dark Rift',3,'L'],['Eclipse',3,'R'],['Blazing Fists',5,'L'],['Firefall',5,'R'],['Arc Bolt',6,'L'],['Blink',7,'R'],['Lance full',2,'L'],['Lance tap',2,'T'],['Fling',8,'R']])
env[k]=await p.evaluate(([i,a])=>{practice=true;reset();mode='play';for(let h of props)teardown(h.o);props.length=0;while(enemies.length>1)teardown(enemies.pop().o);choose(i);P.set(0,height(0,0),0);yaw=cameraYaw=0;let h=cottage(0,-6,0);props.push(h);let e=enemies[0];e.hp=1e6;e.o.position.set(0,0,i==8&&a=='R'?3:-6);window.target=()=>{forward.set(0,0,-1);aim.set(0,height(0,-6),-6);selected=i==8&&a=='R'&&!puppet?e:null};if(a=='R'){heldR=true;cast(true)}else{held=true;cast(false)}
for(let k=0;k<200;k++){if(a=='T'&&k==2)release();if(k==100){release();releaseR()}travel(1/60);follow(1/60);target();if(held)cast(false);update(1/60)}return h.cut},[i,a])
fs.writeFileSync(path.join(dir,'survival-reference.json'),JSON.stringify({note:'Recorded from Survival.html by record-survival.mjs',results:out,env}))
console.log(out.length,'scenarios recorded',env);await b.close()
