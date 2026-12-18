// Classic Survival (Survival.html) knights 11-20.
// The names, colours, damage, cooldowns and cast times come from shared/rules.js (Duel),
// the same table the Arena, Practice vs AI and the new Survival use, so a change there reaches Classic too.
// The functions below only run inside Survival.html and use its world (enemies, hit, launch, pulse...).
const ClassicKits=(()=>{
const R=Duel.roster,K=Duel.kit,FIRST=10
// Sound and debris borrowed from the nearest original school (Classic synthesises its audio per school)
const LOOK=[7,8,2,0,3,1,9,5,0,6]
const look=i=>i<FIRST?i:LOOK[i-FIRST]
const glyph=['◉','❦','☿','⚔','☠','◬','✧','♥','☗','★']
const text=[
['slow orb that drags nearby monsters together','Crushing well · A gravity well pulls monsters in and pins them for 4s'],
['thorn whip that lashes everything in front of you','Briar snare · Thorns root monsters at your aim for 2.5s'],
['three quicksilver drops in a fan','Liquid shell · Swallows shots for 6s and splashes them back'],
['steel lance that pierces every monster in a line','Iron charge · Armoured rush that runs through monsters'],
['venom dart that poisons for 4s','Miasma · A toxic cloud that poisons and slows monsters for 5s'],
['sand wave that runs along the ground','Quicksand · Monsters sink, slow down and take damage for 4s'],
['five crystal shards in a fan','Prism prison · Crystals trap every monster near your aim'],
['blood lance that heals you for each hit','Crimson pact · Pay 8 HP for 35% more damage over 8s'],
['heavy bone spear','Ossuary cage · Bone armour that hurts monsters who come close for 8s'],
['star that homes in on the nearest monster','Meteor fall · Three meteors crash down at your aim']]
const spells=R.slice(FIRST).map((r,k)=>[r.school,glyph[k],r.color,r.moves[0]+' · '+text[k][0][0].toUpperCase()+text[k][0].slice(1),text[k][1].replace(/^[^·]*/,r.moves[1]+' ')])
const art=[
'M16 16m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M16 3A13 13 0 0 1 29 16 M29 16A13 13 0 0 1 16 29 M16 29A13 13 0 0 1 3 16 M3 16A13 13 0 0 1 16 3 M8 8L11 11 M24 24L21 21',
'M16 29C16 20 10 18 6 12 M16 29C16 20 22 18 26 12 M16 8A4 4 0 1 1 16.1 8 M6 12L3 10 M26 12L29 10 M11 18L8 19 M21 18L24 19',
'M16 4C21 11 25 16 25 20A9 9 0 0 1 7 20C7 16 11 11 16 4Z M12 21A4 4 0 0 0 16 25',
'M5 27L22 10 M8 24L4 20 M22 10L28 4 26 10 M10 5L27 22 M24 27L28 23 M10 5L4 4 5 10',
'M16 3Q22 9 22 15A6 6 0 0 1 10 15Q10 9 16 3Z M12 22H20L22 29H10Z M16 9V14',
'M3 24Q9 18 15 22T29 20 M3 18Q10 12 16 16T29 13 M7 29H25 M20 6L24 3 26 7',
'M16 3L24 12 16 29 8 12Z M8 12H24 M16 3L13 12 16 29 19 12 16 3',
'M16 28C8 21 4 16 4 11A6 6 0 0 1 16 8A6 6 0 0 1 28 11C28 16 24 21 16 28Z M16 13V21 M12 17H20',
'M9 5A3 3 0 1 0 12 9L20 23A3 3 0 1 0 23 27A3 3 0 1 0 27 24A3 3 0 1 0 23 20L12 6A3 3 0 1 0 9 5Z',
'M16 3L19 12 28 12 21 18 24 27 16 21 8 27 11 18 4 12 13 12Z']
const zones=[]
let shell=0,pact=0,cage=0,rush=null
const col=i=>new T.Color(R[i].color).getHex()
const aimAt=a=>(a.target?a.target.o.position:a.goal).clone()
function reach(q,max){let v=q.clone().sub(P);v.y=0;if(v.length()>max)v.setLength(max);q.copy(P).add(v);q.y=height(q.x,q.z);return limit(q)}
function zone(i,q,r,life,o){let z={i,q:q.clone(),r,life,t:0,tick:0,...o};z.o=group(scene,q.x,height(q.x,q.z)+.12,q.z);let c=col(i)
let disk=obj(z.o,ring,c,0,0,0,r,r,.4,false);disk.rotation.x=Math.PI/2;glow(z.o,c,r*1.6,.35)
if(o.spikes)for(let j=0;j<o.spikes;j++){let a=j*tau/o.spikes,d=r*(.35+.55*((j*7)%5)/5);obj(z.o,o.cube?gem:cone,o.tint??c,sin(a)*d,.5,cos(a)*d,.18,1+(j%3)*.4,.18)}
zones.push(z);return z}
function each(q,r,fn){for(let e of [...enemies])if(e.hp>0&&dist(q,e.o.position)<r*(e.boss?1.3:1))fn(e)}
function shardFan(a,n,count,spread,kind,extra={}){for(let j=0;j<count;j++){let t=(j-(count-1)/2)*spread;launch(a,n,32,{turn:t,kind,width:1,ttl:.8});Object.assign(shots[shots.length-1],extra)}}
function primary(a){let i=a.i,c=a.c,n=K[i][0][0],v=a.dir
switch(i){
case 10:launch(a,n,17,{kind:'orb',width:1.4,ttl:1.6});break
case 11:{for(let j of [...enemies]){let q=j.o.position,u=q.clone().sub(P);u.y=0;if(u.length()<8.5&&u.normalize().dot(v)>.35)hit(j,n)}
let pts=[];for(let k=-6;k<=6;k++){let d=v.clone().applyAxisAngle(up,k*.11);pts.push(P.clone().add(V(0,1.2+.05*k,0)).addScaledVector(d,7.5-Math.abs(k)*.18))}
for(let k=1;k<pts.length;k++)line(pts[k-1],pts[k],c,.08);break}
case 12:shardFan(a,n,3,.12,'drop');break
case 13:launch(a,n,46,{kind:'lance',width:1.2,ttl:.9});shots[shots.length-1].pierce=true;break
case 14:launch(a,n,38,{kind:'dart',width:1.1,ttl:.9});break
case 15:{let q=P.clone(),seen=new Set();for(let s=0;s<14;s+=1.2){let p=q.clone().addScaledVector(v,s+1);p.y=height(p.x,p.z);let k=s;effect(group(),.02+k*.018,t=>{if(t<1)return;spark(p.clone().add(V(0,.3,0)),c,6,3);debris(p,5,'dirt',v,3);each(p,1.8,e=>{if(!seen.has(e)){seen.add(e);hit(e,n,context(15),p)}})})}break}
case 16:shardFan(a,n,5,.1,'shard');break
case 17:launch(a,n,40,{kind:'lance',width:1.1,ttl:.8});break
case 18:launch(a,n,34,{kind:'bone',width:1.3,ttl:1});break
case 19:launch(a,n,24,{kind:'star',width:1.3,ttl:2.2});shots[shots.length-1].home=true;break}}
function special(a){let i=a.i,c=a.c,n=K[i][1][0],q=reach(aimAt(a),24)
switch(i){
case 10:zone(10,q,5.5,4,{pull:9,root:.3,once:n,dmg:4,spikes:0});pulse(q,c,5.5);say('Crushing well');break
case 11:zone(11,q,4.5,2.6,{root:2.5,once:n,spikes:14});pulse(q,c,4.5);break
case 12:shell=6;pulse(P.clone(),c,3);say('Liquid shell · Shots splash back');break
case 13:rush={t:.45,v:a.dir.clone(),hit:new Set(),n};armor=Math.max(armor,40);armorLeft=Math.max(armorLeft,.8);say('Iron charge');break
case 14:zone(14,q,5,5,{poison:4,slow:1,dmg:4,spikes:0});pulse(q,c,5);break
case 15:zone(15,q,5,4,{slow:1,dmg:n/2,spikes:0,sink:1});pulse(q,c,5);break
case 16:zone(16,q,4.2,2.2,{root:2.2,once:n,spikes:16,cube:1});pulse(q,c,4.2);break
case 17:hp=Math.max(1,hp-8);pact=8;spark(P.clone().add(up),c,40,5);say('Crimson pact · +35% damage');break
case 18:cage=8;armor=Math.max(armor,60);armorLeft=Math.max(armorLeft,8);pulse(P.clone(),c,3.5);say('Ossuary cage');break
case 19:for(let k=0;k<3;k++){let p=q.clone().add(V(sin(k*2.1)*2.2,0,cos(k*2.1)*2.2));p.y=height(p.x,p.z);let m=group(scene,p.x,p.y+22,p.z);obj(m,gem,0xffffff,0,0,0,.5);glow(m,c,3,.8)
effect(m,.55+k*.18,t=>{m.position.y=p.y+22*(1-t*t);if(t<1)return;burst(p,3.6,n/2,c,context(19,true));shake=.18;teardown(m)})}break}}
function dealt(e,n,a){if(!a)return n
if(pact>0)n*=1.35
if(a.i==17&&!a.right)hp=Math.min(100,hp+2)
if(a.i==14&&!a.right)e.poison=4
if(a.i==10&&!a.right)each(e.o.position,5,j=>{if(j!==e){let u=e.o.position.clone().sub(j.o.position);u.y=0;j.push=u.multiplyScalar(2.2)}})
return n}
function react(e,d){
if(e.poison>0){e.poison-=d;e.tickP=(e.tickP||0)+d;if(e.tickP>.5){e.tickP=0;hit(e,3,context(14,true));spark(e.o.position.clone().add(up),col(14),5,2)}}
if(e.root>0){e.root-=d;return true}
return false}
function speed(e){return e.slowT>0?.45:1}
function update(d){
shell=Math.max(0,shell-d);pact=Math.max(0,pact-d);cage=Math.max(0,cage-d)
if(shell>0&&Math.random()<.4)spark(P.clone().add(V(0,1.2,0)),col(12),2,2)
if(pact>0&&Math.random()<.3)spark(P.clone().add(V(0,1,0)),col(17),2,1.5)
if(cage>0){cageTick=(cageTick||0)+d;if(cageTick>.5){cageTick=0;each(P,3.2,e=>hit(e,10,context(18,true),P))}}
if(rush){rush.t-=d;let step=rush.v.clone().multiplyScalar(30*d),next=limit(P.clone().add(step));if(!resolve(next,.32))P.copy(next);P.y=Math.max(P.y,height(P.x,P.z))
spark(P.clone().add(up),col(13),4,3);each(P,2.4,e=>{if(!rush.hit.has(e)){rush.hit.add(e);hit(e,rush.n,context(13,true),P);let u=e.o.position.clone().sub(P);u.y=0;e.push=u.setLength(12)}});if(rush.t<=0)rush=null}
for(let e of enemies)if(e.slowT>0)e.slowT-=d
for(let z of [...zones]){z.t+=d;z.tick+=d;z.o.rotation.y+=d*(z.pull?2:.4);let fade=Math.min(1,(z.life-z.t)*3);z.o.scale.setScalar(Math.max(.01,Math.min(1,z.t*6)*fade))
each(z.q,z.r,e=>{let p=e.o.position
if(z.pull){let u=z.q.clone().sub(p);u.y=0;if(u.length()>.8)p.addScaledVector(u.normalize(),z.pull*d*(e.boss?.4:1))}
if(z.root&&!(z.once&&z.done))e.root=Math.max(e.root||0,z.root)
if(z.slow)e.slowT=.3
if(z.poison)e.poison=Math.max(e.poison||0,z.poison)})
if(z.once&&!z.done){each(z.q,z.r,e=>hit(e,z.once,context(z.i,true),z.q));z.done=true}
if(z.dmg&&z.tick>.5){z.tick=0;each(z.q,z.r,e=>hit(e,z.dmg,context(z.i,true),z.q))}
if(z.t>=z.life){teardown(z.o);zones.splice(zones.indexOf(z),1)}}}
let cageTick=0
// Called when a monster's bolt reaches the player; true means the bolt was absorbed.
function guard(s){
if(shell>0){let from=s.from;spark(P.clone().add(up),col(12),16,4);each(P,6,e=>hit(e,K[12][1][0],context(12,true),P));if(from&&from.hp>0&&dist(from.o.position,P)<30)hit(from,K[12][1][0]*.5,context(12,true),P);return true}
if(cage>0&&s.from&&s.from.hp>0)hit(s.from,12,context(18,true),P)
return false}
function steer(s,d){if(!s.home)return;let best=null,b=1e9;for(let e of enemies){let l=dist(e.o.position,s.o.position);if(l<b){b=l;best=e}}if(!best)return
let to=best.o.position.clone().add(V(0,best.boss?2.7:1.35,0)).sub(s.o.position),sp=s.v.length();s.v.lerp(to.setLength(sp),Math.min(1,d*5)).setLength(sp);s.o.lookAt(s.o.position.clone().add(s.v))}
function shape(o,kind,c){
if(kind=='orb'){obj(o,gem,0x140a26,0,0,0,.42,.42,.42,false);let r=obj(o,ring,c,0,0,0,.7,.7,.7,false);r.rotation.x=1.2;glow(o,c,2.2,.7);return true}
if(kind=='drop'){obj(o,gem,0xe8f6ff,0,0,0,.16,.16,.26,false);glow(o,c,1,.6);return true}
if(kind=='lance'){obj(o,gem,0xffffff,0,0,0,.06,.06,1.1,false);obj(o,gem,c,0,0,-.7,.12,.12,.35,false);glow(o,c,1.2,.6);return true}
if(kind=='dart'){obj(o,gem,c,0,0,0,.07,.07,.5,false);glow(o,c,.9,.7);return true}
if(kind=='shard'){obj(o,gem,c,0,0,0,.09,.16,.5,false);glow(o,c,.8,.5);return true}
if(kind=='bone'){obj(o,box,0xf1ead2,0,0,0,.09,.09,1.2,false);obj(o,cone,0xf1ead2,0,0,-.7,.16,.4,.16,false).rotation.x=-Math.PI/2;glow(o,c,.8,.35);return true}
if(kind=='star'){obj(o,gem,0xffffff,0,0,0,.26,.26,.26,false);obj(o,gem,c,0,0,0,.4,.12,.4,false);glow(o,c,2,.85);return true}
return false}
function active(i){return i==12?shell:i==17?pact:i==18?cage:i==13&&rush?1:zones.some(z=>z.i==i)?1:0}
function reset(){for(let z of zones)teardown(z.o);zones.length=0;shell=pact=cage=0;rush=null}
return {FIRST,look,spells,art,primary,special,dealt,react,speed,update,guard,steer,shape,active,reset}
})()
