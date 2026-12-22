const Duel=(()=>{
const roster=[
['Deeder','Anti-Magic','ff365b','Voidbreaker','Fearless rebel • Breaks spells at close range / short reach','958325','Greatsword Sweep|Null Field|Void Dash|Magic Breaker|Oblivion Cleave'],
['Aeris','Wind','5cffc5','Sky Dancer','Playful spirit envoy • Air control / fragile on landing','649884','Gale Blades|Cyclone Flight|Wind Blade|Air Burst|Hurricane Domain'],
['Neris','Water','44caff','Tidecaller','Disciplined noble • Layered protection / slow charge','785865','Water Lance|Tide Armor|Aqua Prison|Tidal Surge|Leviathan Wave'],
['Nox','Darkness','ac74ff','Abyss Walker','Silent veteran • Flanking burst / exposed after stepping','958566','Dark Rift|Eclipse|Shadow Step|Abyss Pull|Endless Night'],
['Chronis','Time','ffda71','Timekeeper','Precise scholar • Reverses injuries / timing dependent','655999','Returning Hand|Stasis|Acceleration|Temporal Echo|Frozen Eternity'],
['Ignis','Flame','ff672f','Inferno Fist','Competitive brawler • Relentless combos / needs pursuit','976434','Blazing Fists|Firefall|Fireball|Burning Dash|Volcanic Cataclysm'],
['Volt','Lightning','fff957','Storm Runner','Restless duelist • Rapid strikes / low guard','849746','Thunderbolt|Overdrive|Arc Claws|Lightning Step|Thunderstorm Barrage'],
['Lyra','Spatial','938cff','Dimension Weaver','Cunning strategist • Gate ambushes / setup time','656998','Spatial Rend|Gate Step|Spatial Slash|Gravity Rift|Dimensional Collapse'],
['Silka','Thread','ff78bf','Fate Weaver','Enigmatic puppeteer • Locks down paths / weak under pressure','545998','Needle Dance|Fate Puppet|Thread Trap|Razor Strings|Web of Destiny'],
['Lucent','Mirror','a6faff','Mirror Knight','Deceptive courtier • Turns shots back / vulnerable between counters','786777','Refraction|Looking Glass|Crystal Barrage|Mirror Counter|Palace of Reflections'],
['Orin','Gravity','b48cff','Weight Sovereign','Calm tyrant • Drags fliers down and pins foes / slow projectiles','768856','Gravity Orb|Crushing Well|||Event Horizon'],
['Rosalind','Thorn','ff4f7a','Briar Queen','Elegant duelist, 25 • Whip reach and rooting thorns / weak at long range','677785','Thorn Lash|Briar Snare|||Crimson Garden'],
['Mercia','Mercury','c9e4ee','Quicksilver Siren','Fluid trickster, 24 • Shell that splashes back / light bursts','578877','Quicksilver Needles|Liquid Shell|||Silver Deluge'],
['Garrick','Steel','8fb0ff','Iron Vanguard','Stubborn guardian • Piercing lances and armoured charges / slow to turn','887596','Steel Lance|Iron Charge|||Sword Forest'],
['Vespera','Poison','9be34c','Plague Witch','Sly alchemist, 27 • Poison over time and weakening / little burst','668877','Venom Dart|Miasma|||Plague Bloom'],
['Kasim','Sand','e0b86a','Dune Reaver','Wandering swordsman • Ground waves and quicksand / short burst','778767','Sand Wave|Quicksand|||Desert Tomb'],
['Celestine','Crystal','bff0ff','Prism Empress','Proud sorceress, 26 • Shard fans and crystal prisons / fragile','667886','Crystal Shards|Prism Prison|||Crystal Cathedral'],
['Morwen','Blood','ff2a4a','Crimson Countess','Reckless noble, 28 • Heals by wounding, trades life for power / risky','876776','Blood Lance|Crimson Pact|||Sanguine Moon'],
['Ossian','Bone','e8e0c8','Grave Warden','Grim sentinel • Bone armour that punishes melee / slow','787595','Bone Spear|Ossuary Cage|||Graveyard Rise'],
['Astrea','Starlight','ffe58a','Star Herald','Radiant idol, 24 • Homing stars and meteors / thin defence','668867','Star Bolt|Meteor Fall|||Supernova']
].map(([name,school,color,title,bio,stats,moves])=>({name,school,color:'#'+color,title,bio,stats,moves:moves.split('|')}))
const windups=[.19,.12,.11,.16,.13,.086,.055,.094,.09,.135,.15,.1,.08,.14,.07,.11,.1,.09,.14,.1]
// kit[school][button] = [damage, range, mana, cooldown]. Buttons: 0 left, 1 right, 2 Q, 3 E (Chronis only), 4 awakening
const kit=roster.map((r,i)=>{
r.moves=[r.moves[0],r.moves[1],i==4?'Haste':null,i==4?'Rewind':null,r.moves[4]]
if(i==6)r.moves[0]='Arc Bolt'
return [[[66,20,35,48,24,25,39,34,20,23,46,32,13,50,18,36,13,30,44,32][i],[5.8,19,52,52,14,3.6,52,18,30,35,22,8,30,30,32,24,20,30,30,30][i],0,[.51,.4,.14,.79,.7,.305,.34,.5,.34,.53,.62,.46,.5,.68,.45,.55,.5,.48,.62,.5][i]],
[[52,0,0,55,52,58,0,55,73,0,14,40,40,65,0,12,35,0,20,70][i],35,22,[12,11,14,8,14,9,14,8,15,15,12,11,12,12,13,12,12,14,13,11][i]],[0,0,0,9],i==4?[0,0,22,9]:null,[0,0,0,0]]})
const slots=i=>i===4?[0,1,3,2,4]:[0,1,4]
// Survival power cards. rank 0 common, 1 rare, 2 legendary; max is how often one can be taken. pk() reads a knight's stack.
const POWERS={
might:{name:'Might',text:'+18% damage',rank:0,max:5},vigor:{name:'Vigor',text:'+200 max health and heal 200',rank:0,max:5},swift:{name:'Swift Boots',text:'+12% movement speed',rank:0,max:3},
haste:{name:'Quick Hands',text:'All cooldowns 15% shorter',rank:0,max:4},clarity:{name:'Clear Mind',text:'Mana returns 60% faster',rank:0,max:2},sigil:{name:'Bright Sigil',text:'Awakening charges 40% faster',rank:0,max:3},
harvest:{name:'Soul Harvest',text:'Heal 70 for every foe you defeat',rank:0,max:3},ember:{name:'Burning Touch',text:'Hits set foes on fire for 3 s',rank:0,max:3},frost:{name:'Frostbite',text:'Hits slow foes for 1 s',rank:0,max:1},
leech:{name:'Vampire',text:'Heal for 8% of the damage you deal',rank:1,max:3},trail:{name:'Fire Trail',text:'Your dash leaves burning ground',rank:1,max:2},dash:{name:'Light Feet',text:'Dash comes back twice as fast',rank:1,max:1},
thorns:{name:'Revenge',text:'When you are hit, a shockwave strikes nearby foes',rank:1,max:3},fury:{name:'Critical Eye',text:'15% chance to deal double damage',rank:1,max:3},slayer:{name:'Giant Slayer',text:'+30% damage to bosses',rank:1,max:2},
twin:{name:'Twin Strike',text:'30% chance to attack twice',rank:2,max:2},storm:{name:'Storm Crown',text:'Lightning strikes a foe every 3 s',rank:2,max:3},phoenix:{name:'Phoenix',text:'Once per wave, survive a deadly blow with 300 HP',rank:2,max:1}}
const pk=(p,k)=>p.perk?p.perk[k]||0:0
const DRAGON={hp:2300,wave:180}
// Escaping a hold: clicks needed, and the longest a hold can last without one
const ESCAPE={clicks:8,hold:3,immune:2.5}
const maps=['The Sky Temple','Emerald Valley','The Obsidian Crater','Crystal Sanctuary'],dt=1/60,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),at=(a,r=0,t=a.yaw||0)=>({x:a.x+Math.sin(t)*r,z:a.z+Math.cos(t)*r}),angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),gap=(o,q)=>dist(o,q)-(q.big||0)
function bound(a,r=19.4){let l=Math.hypot(a.x,a.z);if(l>r){a.x*=r/l;a.z*=r/l}return a}
// Movement is shared with the client so prediction follows exactly the same path.
function stride(p,u){
let b=p.buff,l=Math.max(1,Math.hypot(u.x||0,u.z||0)),v=(b.dash?33:b.volt?21:b.fast?16:b.fly?12:u.sprint?11:u.walk?3:6.8)*(p.perk&&!b.dash?1+.12*pk(p,'swift'):1)/l
if(b.stagger&&!b.dash||b.web)v=0
if(b.slow&&!b.dash)v*=.5
let blend=1-Math.exp(-dt*(b.dash?43:18)),forward=b.dash&&!u.x&&!u.z
p.dx+=((forward?Math.sin(p.yaw):u.x||0)*v-p.dx)*blend;p.dz+=((forward?Math.cos(p.yaw):u.z||0)*v-p.dz)*blend
if(p.held>0){p.held-=dt;p.dx=p.dz=0}
p.x+=p.dx*dt;p.z+=p.dz*dt
if(p.kx||p.kz){p.x+=p.kx*dt;p.z+=p.kz*dt;let f=Math.exp(-6*dt);p.kx*=f;p.kz*=f;if(Math.hypot(p.kx,p.kz)<.05)p.kx=p.kz=0}
if(b.fly){p.vy=0;p.y=Math.max(Math.min(2.8,p.y+14*dt),Math.min(14,p.y+(u.up?6:u.down?-6:0)*dt))}
else if(!p.leap){if(u.up&&!p.y)p.vy=10;p.vy-=25*dt;p.y=Math.max(0,p.y+p.vy*dt);if(!p.y)p.vy=0}
}

// names: one per knight (2 to 4). pick: a school for knight 0, or one per knight; -1 is a new random school every round.
// opt.teams: team of each knight (default everyone alone). opt.ai: AI level of each knight, 0 for a person (default: knight 1 uses bot)
// opt.survival: one person against endless waves of AI knights; the roster of each wave is built by wave()
function game(names,bot=0,pick=-1,opt={}){
let N=names.length
pick=[].concat(pick);while(pick.length<N)pick.push(-1);pick=pick.slice(0,N)
let teams=opt.teams||names.map((_,i)=>i),ai=opt.ai||names.map((_,i)=>i&&bot?bot:0)
let s={names,bot,pick,teams,ai,survival:opt.survival?1:0,wave:0,kills:0,round:0,score:Array(Math.max(...teams)+1).fill(0),stats:names.map(()=>({damage:0,hits:0,ults:0,played:[]})),elapsed:0,seq:0,uid:0},inputs=names.map(()=>({})),hist=names.map(()=>[]),events=[],clock=names.map(()=>0)
if(opt.from>1)s.round=s.first=Math.floor(opt.from)-1 // Survival can open at a later wave, such as the dragon's
const foes=p=>s.p.filter(q=>q.team!=p.team),R=roster.length
// the enemy a knight is facing: nearest the crosshair, living ones first. With one rival this is always that rival
function foe(p){let best,low=1e9;for(let q of foes(p)){let v=(q.hp?0:100)+Math.acos(Math.max(-1,Math.min(1,Math.cos((p.yaw||0)-angle(p,q)))))+dist(p,q)*.01;if(v<low){low=v;best=q}}return best}
function phase(k,t){s.phase=k;s.left=t}
function round(){
if(s.survival)return wave()
let pair
if(N==2){let pairs=[]
for(let i=0;i<R;i++)for(let j=0;j<R;j++)if(i!=j&&[i,j].every((c,k)=>pick[k]>=0?c==pick[k]:c!=s.p?.[k].i))pairs.push([i,j])
pair=pairs[Math.floor(Math.random()*pairs.length)]}
else{pair=[];for(let k=0;k<N;k++){let all=[...Array(R).keys()].filter(c=>!pair.includes(c)&&(pick[k]>=0?c==pick[k]:!pick.includes(c))),ok=all.filter(c=>pick[k]>=0||c!=s.p?.[k].i);ok=ok.length?ok:all;pair.push(ok[Math.floor(Math.random()*ok.length)])}}
s.round++;s.map=Math.floor(Math.random()*4);s.radius=20;s.shots=[];s.zones=[];s.blocks=[-1,1].flatMap(x=>[-1,1].map(z=>({x:x*9,z:z*7,hp:125,lift:0})))
s.p=pair.map((i,id)=>{s.stats[id].played.push(i);return {id,i,team:teams[id],...spawn(id),y:0,hp:1000,max:1000,mp:100,u:0,cd:[0,0,0,0,0,0],buff:{},gates:[],shield:0,vy:0,n:0,charge:0,survival:true,dx:0,dz:0,kx:0,kz:0,held:0,grip:0,clicks:0,by:''}})
hist=names.map(()=>[]);inputs=names.map(()=>({}));phase('reveal',5)
}
// Survival: each wave brings more and stronger AI knights, a boss every fifth wave. The survivor is healed between waves.
function wave(){
s.rerolls??=3
let w=++s.round,took=Object.values(s.perk||{}).reduce((a,b)=>a+b,0),tough=1+.02*Math.max(0,took-3),top=1000+200*(s.perk?.vigor||0),drake=w%10==5,boss=w%5==0,count=drake?(w>10?3:1):boss?1+Math.floor(w/10):Math.min(1+Math.ceil(w/2),6),me=s.p?.[0]
if(me)s.kills+=s.p.filter(p=>p.team==1).length
if(!me)s.random=pick[0]<0
let mine=!s.random&&pick[0]>=0?pick[0]:!s.random&&me?me.i:Math.floor(Math.random()*R),pool=[...Array(R).keys()].filter(c=>c!=mine).sort(()=>Math.random()-.5).slice(0,count)
s.wave=w;N=1+count;s.crowd=count>1?(1.35/count)**.65:1 // shadows in a group each hit softer, so a crowd is a threat and not a wall
names=s.names=[names[0],...pool.map((i,k)=>drake&&!k?'Dragon Vharzul':(boss&&!drake?'Boss ':'Shadow ')+roster[i].name)];teams=s.teams=names.map((_,k)=>k?1:0)
ai=s.ai=names.map((_,k)=>k?drake&&k==1?0:Math.min(4,1+Math.floor((w-1)/4)):0);pick=s.pick=[s.random?-1:mine,...pool];s.score=[0,0];s.stats=[s.stats[0]||{damage:0,hits:0,ults:0,played:[]},...pool.map(()=>({damage:0,hits:0,ults:0,played:[]}))]
if(!s.map&&s.map!==0||drake)s.map=drake?2:Math.floor(Math.random()*4);s.radius=20;s.shots=[];s.zones=[];if(!s.blocks||!me)s.blocks=[-1,1].flatMap(x=>[-1,1].map(z=>({x:x*9,z:z*7,hp:125,lift:0})))
let fresh=(i,id,o)=>({id,i,team:id?1:0,y:0,mp:100,u:0,cd:[0,0,0,0,0,0],buff:{},gates:[],shield:0,vy:0,n:0,charge:0,survival:true,dx:0,dz:0,kx:0,kz:0,held:0,grip:0,clicks:0,by:'',...o})
let hp=Math.round((boss?1200+150*w:260+45*w)*tough),beast=Math.round((DRAGON.hp+DRAGON.wave*w)*tough)
s.p=[fresh(mine,0,{x:0,z:0,yaw:0,hp:me?Math.min(top,me.hp+300):top,max:top,u:me?me.u:0,perk:s.perk||{}}),...pool.map((i,k)=>{let a=k/count*2*Math.PI;return fresh(i,k+1,{x:Math.sin(a)*14,z:Math.cos(a)*14,yaw:a+Math.PI,hp,max:hp,boss:boss?1:0,...drake?k?{hp:Math.round((260+45*w)*tough),max:Math.round((260+45*w)*tough),boss:0}:{x:0,z:12,yaw:Math.PI,i:5,boss:1,dragon:1,big:2,hp:beast,max:beast,act:{k:'roar',t:0},last:'',flown:0}:{}})})]
s.stats[0].played.push(mine);hist=names.map(()=>[]);inputs=names.map(()=>({}));clock=names.map(()=>0);phase('reveal',drake?4:!me?3:2.5)}
// 1v1 as before; two teams face each other in lines; a free-for-all starts round a circle
// ---- power cards: three to choose from after every wave, rarer ones more often on later waves and after a boss
function deal(){let own=s.perk||{},bag=Object.keys(POWERS).filter(k=>(own[k]||0)<POWERS[k].max),luck=(s.wave%5?0:1)+Math.min(1,s.wave/20),out=[]
while(out.length<3&&bag.length){let w=bag.map(k=>[10,4+3*luck,1.2+2*luck][POWERS[k].rank]),r=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while((r-=w[j])>0&&j<bag.length-1)j++;out.push(bag.splice(j,1)[0])}
s.cards=out;return out.length}
function choose(j){let k=s.phase=='draft'&&s.cards[j];if(!k)return false;let me=s.p[0];s.perk={...s.perk,[k]:(s.perk?.[k]||0)+1};if(k=='vigor')me.hp+=200;s.cards=[];round();return true}
function reroll(){if(s.phase!='draft'||!(s.rerolls>0))return false;s.rerolls--;deal();return true}
function spawn(id){
if(N==2)return {x:0,z:id?9:-9,yaw:id?Math.PI:0}
let k=teams[id],mates=teams.filter(t=>t==k).length
if(mates>1){let j=teams.slice(0,id).filter(t=>t==k).length,side=k?1:-1;return {x:(j-(mates-1)/2)*4.5*side,z:9*side,yaw:k?Math.PI:0}}
let a=Math.PI+id/N*2*Math.PI;return {x:Math.sin(a)*9,z:Math.cos(a)*9,yaw:a+Math.PI}}
round()
function input(id,v){if(s.phase!='fight'||!v||typeof v!='object')return
let old=inputs[id],f=k=>Number.isFinite(v[k])?Math.max(-1,Math.min(1,v[k])):0
inputs[id]={x:f('x'),z:f('z'),yaw:Number.isFinite(v.yaw)?v.yaw%6.283185307:0,range:Math.max(2,Math.min(35,Number(v.range)||15)),up:!!v.up,down:!!v.down,sprint:!!v.sprint,walk:!!v.walk,hold:!!v.hold,hold2:!!v.hold2,taps:v.taps>>>0,cast:Number.isInteger(v.cast)&&v.cast>=0&&v.cast<=5?v.cast:old.cast,ax:Number.isFinite(v.ax)?Math.max(-40,Math.min(40,v.ax)):undefined,ay:Number.isFinite(v.ay)?Math.max(0,Math.min(30,v.ay)):undefined,az:Number.isFinite(v.az)?Math.max(-40,Math.min(40,v.az)):undefined,sel:v.sel==null?undefined:!!v.sel,lag:Math.min(8,Math.max(0,v.lag|0)),seq:v.seq>>>0}
let p=s.p[id],n=inputs[id].taps-(old.taps??inputs[id].taps);if(n>0)p.clicks=Math.min(4,(p.clicks||0)+n)}
function emit(type,p,q=p,more){events.push({type,id:p.id,i:p.i,...at(q),y:q.y||0,yaw:p.yaw,...more})}
// Survival constants, indexed by school.
const PUSH=[14,1,24,7,1,10,5,19,0,6,4,6,3,16,1,8,4,6,12,9],STAGGER=[.24,.04,.23,.28,.29,.17,.68,.24,.12,.16,.2,.18,.1,.3,.06,.2,.12,.14,.26,.16]
function hit(p,q,n,from=p,by=p.i){
let b=q.buff;if(!n||!q.hp||b.dash||b.veil||q.team==p.team)return false
let raw=n,strong=Math.min(1,Math.max(.3,raw/86)),t=dist(from,q)<.1?p.yaw:angle(from,q)
let crit=raw>=10&&!dot&&p.perk&&Math.random()<.15*pk(p,'fury'),pow=p.perk?(1+.18*pk(p,'might'))*(q.boss?1+.3*pk(p,'slayer'):1)*(crit?2:1):1
n=Math.round(n*pow*(p.buff.awake?1.14:1)*(p.buff.weak?.75:1)*(p.buff.pact?1.35:1)*(p.boss?1.2:1)*(s.crowd&&p.team&&!p.dragon?s.crowd:1)*(s.ai[p.id]?AI[s.ai[p.id]][6]:1)*(b.awake?.89:1)*(b.iron?.6:1))
let absorb=Math.min(q.shield,n);q.shield-=absorb;n=Math.min(q.hp,n-absorb);q.hp-=n;if(!q.shield)delete b.armor
if(p.perk||q.perk)powered(p,q,raw,n)
let a=s.stats[p.id];a.damage+=n;a.hits++
if(raw>=10&&!b.iron&&!(dot&&p.perk)){q.kx=Math.sin(t)*PUSH[by]*strong;q.kz=Math.cos(t)*PUSH[by]*strong
// Enemies in Survival stay staggered; against a player a short recovery window stops endless locks.
if(!b.steady){b.stagger=STAGGER[by];b.steady=STAGGER[by]+.5}}
if(!p.buff.awake)p.u=Math.min(100,p.u+(n/pow*.138+(raw>=10?3:.9))*(p.perk?1+.4*pk(p,'sigil'):1))
if(!b.awake)q.u=Math.min(100,q.u+n*.08)
emit('hit',q,q,{crit:crit?1:0,big:q.big,from:p.id,i:by,n,absorb,w:strong,t,dead:q.hp?0:1});return true}
// what the power cards do when a blow lands
let dot=false // burning and poison ticks set off no further powers
function powered(p,q,raw,n){
if(pk(p,'leech'))p.hp=Math.min(p.max,p.hp+Math.round(n*.08*pk(p,'leech')))
if(raw>=10&&!dot){if(pk(p,'frost'))q.buff.slow=Math.max(q.buff.slow||0,1);if(pk(p,'ember')&&q.hp){let dps=16*pk(p,'ember');if(!q.poison||q.poison.dps<=dps)q.poison={left:3,dps,id:p.id,t:q.poison?.t||0,fire:1}}}
if(!q.hp&&pk(p,'harvest'))p.hp=Math.min(p.max,p.hp+70*pk(p,'harvest'))
if(!q.hp&&pk(q,'phoenix')&&!q.reborn){q.reborn=1;q.hp=300;q.buff.veil=1.5;emit('phoenix',q);s.zones.push({u:++s.uid,...at(q),size:6,delay:.05,kind:'fire',count:1,n:80,id:q.id,i:5,w:.6})}
if(pk(q,'thorns')&&raw>=10&&!dot&&q.hp&&!(q.revenge>s.elapsed)){q.revenge=s.elapsed+1.2;s.zones.push({u:++s.uid,...at(q),size:5.5,delay:.05,kind:'bones',count:1,n:28*pk(q,'thorns'),id:q.id,i:18,w:.5})}}
function transit(o){if(o.lock>0)return;if(o.gated&&s.p.some(p=>p.gates.some(g=>dist(o,g)<1.6)))return;o.gated=0;for(let p of s.p)if(p.gates.length==2)for(let j=0;j<2;j++)if(dist(o,p.gates[j])<1.45&&Math.abs(1.54-o.y)<1.8){let g=p.gates[1-j];o.x=g.x;o.z=g.z;o.lock=.65;if(o.buff)o.gated=1;emit('transit',p,o);return true}}
function collide(p){bound(p);for(let b of s.blocks)if(b.hp&&dist(b,p)<1.55&&p.y<2.9)Object.assign(p,at(b,1.56,angle(b,p)))}
function solid(o,r=.32){return s.blocks.find(b=>b.hp&&dist(b,o)<1.13+r&&o.y<2.8)}
function crush(b,p,t=p.yaw){if(!b.hp)return;b.hp=0;b.lift=0;emit('break',p,b,{t})}
// Survival impacts above this power bring down scenery within 5.3 metres.
function smash(p,o,power,t){if(power>.74)for(let b of s.blocks)if(b.hp&&dist(b,o)<5.3)crush(b,p,t)}
function dispel(p,r,o=p,all=false){s.shots=s.shots.filter(e=>{if(s.p[e.id].team==p.team||e.kind=='rift'&&!all||dist(e,o)>r)return true;emit('dispel',p,e);return false})}
// Deeder's blade severs any hostile magic it reaches: shots, rifts, burning ground, cyclones, portals and puppet threads.
function sever(p,r){
dispel(p,r,p,true)
s.zones=s.zones.filter(z=>{if(s.p[z.id].team==p.team||dist(z,p)>r+z.size)return true;emit('dispel',p,{...z,y:.8});return false})
for(let q of foes(p)){
if(q.storm&&dist(q.storm,p)<r+2){emit('dispel',p,{...q.storm,y:1.4});emit('stormEnd',q,q.storm);delete q.storm;p.held=0;p.grip=0}
let v=q.puppet&&s.p[q.puppet.v];if(v&&(v==p||dist(v,p)<r)){emit('dispel',p,{...at(p),y:1.4});delete q.puppet;q.cd[0]=.42;v.held=0;v.grip=0}
if(q.gates.some(g=>dist(g,p)<r)){for(let g of q.gates)emit('dispel',p,{...g,y:1.5});q.gates=[];delete q.buff.gate}}}
// a cyclone holds whoever it has pulled (with one rival, that rival); threads hold their own victim
const windOf=(o,p)=>o.storm&&o.team!=p.team&&(N==2||p.windBy==o.id)
function letGo(p){for(let q of s.p){if(windOf(q,p)){emit('stormEnd',q,q.storm);delete q.storm}if(q.puppet?.v==p.id){delete q.puppet;q.cd[0]=.42}}p.held=0;p.grip=0}
function caught(p){return p.buff.stun?'time':p.buff.web?'thread':s.p.some(o=>o.puppet?.v==p.id)?'thread':p.held>0&&s.p.some(o=>windOf(o,p))?'wind':''}
// Rapid left clicks break a hold. Every click counts once, at no more than fifteen a second.
function struggle(p){
let by=p.hp?caught(p):'';p.by=by;p.wait=Math.max(0,(p.wait||0)-dt)
if(!by){p.clicks=0;p.grip=0;return}
if(p.clicks&&!p.wait){p.clicks--;p.wait=1/15;p.grip=(p.grip||0)+1/ESCAPE.clicks;emit('struggle',p)}
else p.grip=Math.max(0,(p.grip||0)-.25*dt)
if(p.grip>.999){letGo(p);delete p.buff.stun;delete p.buff.web;delete p.buff.stagger;p.by='';p.clicks=0;p.buff.free=ESCAPE.immune;p.buff.veil=Math.max(p.buff.veil||0,.35);p.kx=p.kz=0;emit('escape',p)}}
function reflect(p,r,o=p){for(let e of s.shots)if(s.p[e.id].team!=p.team&&e.kind!='rift'&&dist(e,o)<r){let t=angle(e,s.p[e.id]);Object.assign(e,{t,id:p.id,i:9,n:68,vx:Math.sin(t)*31,vy:0,vz:Math.cos(t)*31,width:1.5,ttl:7,kind:'glass',seen:0});emit('reflect',p,e)}}
function target(p,u){let o=bound(Number.isFinite(u.ax)&&Number.isFinite(u.az)?{x:u.ax,z:u.az}:at(p,u.range||15,p.yaw));if(Number.isFinite(u.ay))o.y=u.ay;return o}
// Aim assist is chosen by the crosshair, then checked here so a client cannot lock a foe behind it.
function locks(p,u){let q=foe(p),off=Math.acos(Math.max(-1,Math.min(1,Math.cos((p.yaw||0)-angle(p,q)))));return u.sel==null?off<.1266:u.sel&&(off<.32+Math.atan2(1.7,dist(p,q))||gap(p,q)<4)}
function area(p,o,r,n,{power=.54,t=p.yaw,by=p.i,show=true}={}){
for(let q of foes(p))if(gap(o,q)<r)hit(p,q,n,o,by)
if(show)emit('burst',p,o,{n:r,i:by,w:power,t,g:n>20?1:0});if(n>20)smash(p,o,power,t)}
// Advance in short steps and stop at scenery or the arena edge.
function sweep(o,t,l,r=.32){let y=o.y||0;for(let x=0;x<l;x+=.22){let n=at(o,Math.min(.22,l-x),t);n.y=y;bound(n);if(y<2.9&&s.blocks.some(b=>b.hp&&dist(b,n)<1.13+r))return s.blocks.find(b=>b.hp&&dist(b,n)<1.13+r);o.x=n.x;o.z=n.z}}
function cast(p,k,u){
let b=p.buff,i=p.i
let shatter=i===4&&k===1&&foes(p).some(q=>q.buff.stun>0&&q.stunBy==p.id)
if(k==null||b.stun||p.cd[k]>1e-6&&!shatter||k===0&&p.by&&i!==0||(k===3||k===2)&&i!==4)return
if(k===5){b.dash=.18;b.veil=Math.max(b.veil||0,.32);delete b.stagger;p.cd[5]=1.25;emit('cast',p,p,{k});if(pk(p,'trail')){s.zones.push({u:++s.uid,...at(p),size:2.3,delay:.1,kind:'fire',count:2+2*pk(p,'trail'),gap:.4,n:16,id:p.id,i:5,w:.3});p.trail=.17}return}
if(k===4){if(p.u<100||b.awake)return;b.awake=10;p.u=0;s.stats[p.id].ults++;emit('cast',p,p,{k});p.ult=.55;return} // the mega skill follows the transformation
if(k===2){b.fast=5;p.cd[2]=9;emit('cast',p,p,{k});return}
if(p.pending||p.leap||p.charge||p.storm||p.puppet)return
if(!shatter&&p.mp<kit[i][k][2])return
p.n=!k&&b.chain?(p.n+1)%3:0;b.chain=.89
let windup=shatter?.12:k?.21:windups[i]
p.pending={k,windup,left:windup};p.anim=k?1:0;p.wind=0
if(!k){p.cd[0]=kit[i][0][3];if(i===2)p.charge=.01}
emit('start',p,p,{k,n:p.n})
}
function animateCast(p,u){
let q=foe(p),b=p.buff,a=p.pending,i=p.i
if(!a)return
a.left-=dt;p.wind=Math.min(1,1-a.left/a.windup)
if(i===2&&!a.k&&!a.echo){p.charge=Math.min(1,p.charge+dt*.94);if(u.hold)return}
if(a.left>1e-7)return
if(a.echo&&i===2)p.charge=.45
let k=a.k,aim=target(p,u),locked=locks(p,u),t=locked&&i!==3?angle(p,q):p.yaw,power=k?1:i===2?.29+.71*p.charge:.54
delete p.pending;if(!k&&!a.echo&&Math.random()<.3*pk(p,'twin'))p.twin=.13
b.strike=k?.62:.4;p.strikeMax=b.strike;p.anim=k?1:0
let stopped=foes(p).filter(o=>o.buff.stun>0&&o.stunBy==p.id),shatter=i===4&&k===1&&stopped.length>0
if(locked&&i!==3&&!(k&&(i===7||i===8)))aim={...at(q),y:q.y}
p.casts=(p.casts||0)+1
emit('cast',p,p,{k,n:p.n,t,ax:aim.x,az:aim.z,ay:aim.y||0,l:locked?1:0,w:power,c:b.copies?1:0,f:shatter?1:0})
if(k){
if(!shatter){p.mp-=kit[i][k][2];p.cd[k]=kit[i][k][3]}
switch(i){
case 0:b.null=4;sever(p,9);area(p,p,6,52,{power});break
case 1:b.fly=6;p.vy=0;p.storm={x:aim.x,z:aim.z,left:ESCAPE.hold,min:.5};p.bank=p.ticks=0;break
case 2:b.armor=8;p.shield=70;break
case 3:for(let j=0;j<8;j++)rift(p.yaw+j*Math.PI/4);break
case 4:
if(k===3){let h=hist[p.id][0];if(h){letGo(p);p.hp=h.hp;p.x=h.x;p.z=h.z;p.y=h.y;p.vy=0;p.kx=p.kz=0;b.veil=1;hist[p.id]=[];collide(p)}}
else if(shatter){for(let o of stopped){delete o.buff.stun;if(dist(o,aim)<5)hit(p,o,52,aim)}dispel(p,5,aim)}
else if(q.buff.free)emit('resist',q);else{q.buff.stun=q.big?1.6:3.2;q.stunBy=p.id}
break
case 5:p.leap={start:at(p),y:p.y,aim,left:.48};b.veil=.74;break
case 6:b.volt=7;break
case 7:{ // step through space and leave both ends of the journey linked
let from={...at(p),yaw:p.yaw};letGo(p);Object.assign(p,{x:aim.x,z:aim.z,y:0,vy:0});collide(p);p.gates=dist(from,p)>3.2?[from,{...at(p),yaw:p.yaw}]:[];if(p.gates.length)b.gate=5;p.gated=1;for(let o of foes(p))o.gated=1;area(p,p,6,55,{power});b.veil=.45;break}
case 8:b.fate=8 // the weave guards Silka while its loose ends seize the rival
if(locked&&q.hp){if(q.buff.free)emit('resist',q);else if(q.big)hit(p,q,73);else if(!q.buff.veil&&!q.buff.dash){hit(p,q,12);if(u.hold2)p.puppet={left:ESCAPE.hold,v:q.id};else fling(p,q)}}
break
case 9:b.copies=8;break
case 10:{let o=dist(p,aim)>24?bound(at(p,24,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:4.5,delay:.25,kind:'well',count:7,gap:.5,n:14,id:p.id,i:10,w:.4});break} // a well that pins and crushes
case 11:{let o=locked?at(q):dist(p,aim)>20?bound(at(p,20,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:3,delay:.35,kind:'briar',count:1,n:40,id:p.id,i:11,w:.7,root:1.6});break}
case 12:b.shell=6;p.shield=90;b.armor=6;p.mshell=1;break // the shell bursts outward when broken or spent
case 13:b.iron=4;p.rush={left:.34,t,hit:[]};b.veil=Math.max(b.veil||0,.1);break
case 14:{let o=dist(p,aim)>24?bound(at(p,24,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:4.5,delay:.2,kind:'miasma',count:10,gap:.5,n:0,id:p.id,i:14,w:.3});break}
case 15:{let o=dist(p,aim)>24?bound(at(p,24,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:4.5,delay:.25,kind:'quicksand',count:8,gap:.5,n:12,id:p.id,i:15,w:.3});break} // drags foes to its centre
case 16:{let o=locked?at(q):dist(p,aim)>20?bound(at(p,20,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:2.4,delay:.15,kind:'prism',count:1,n:35,id:p.id,i:16,w:.6,root:1.5});break}
case 17:p.hp=Math.max(1,p.hp-80);b.pact=6;emit('pact',p);break // pay in blood for power and lifesteal
case 18:b.cage=5;b.armor=5;p.shield=100;p.cageT=0;break
case 19:{let o=dist(p,aim)>28?bound(at(p,28,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,sx:p.x,sz:p.z,size:3.8,delay:.7,kind:'meteor',count:1,n:70,id:p.id,i:19,w:1});break}
}return}
function rift(t){s.shots.push({u:++s.uid,...at(p),ox:p.x,oz:p.z,l:0,id:p.id,i,c:p.casts,t,y:p.y,kind:'rift',n:k?55:48,delay:0})}
function missile(n,speed,o={}){
// Duellists run two to three times faster than Survival foes, so a locked shot leads them by its flight time.
let y=p.y+1.35,turn=o.turn||0,lead=locked&&!q.buff.stun?dist(p,q)/speed:0,d={x:aim.x+q.dx*lead-p.x,y:(locked?q.y+1.35:Number.isFinite(aim.y)?aim.y:.3)-y,z:aim.z+q.dz*lead-p.z},c=Math.cos(turn),e=Math.sin(turn);[d.x,d.z]=[d.x*c+d.z*e,d.z*c-d.x*e]
let l=Math.hypot(d.x,d.y,d.z)||1
s.shots.push({u:++s.uid,...at(p),y,vx:d.x/l*speed,vy:d.y/l*speed,vz:d.z/l*speed,id:p.id,i,t:Math.atan2(d.x,d.z),width:o.width||1.19,kind:o.kind||(i===2?'water':'bolt'),n,w:power,ttl:o.ttl||2.5,...o.more,r:i===2?.105+.105*p.charge:.145,chain:b.volt?1:0})}
switch(i){
case 0:{
sweep(p,t,1.65)
// Judge the swing against where the rival stood on the attacker's screen as well.
let near=o=>gap(p,o)<5.8&&dist(p,o)*Math.cos(t-angle(p,o))>-1
for(let q of foes(p)){let old=hist[q.id].at(-1-(u.lag||0))||q
if(q.hp&&(near(q)||near(old))){let w=q.buff;if(w.armor||w.fate||w.copies){q.shield=0;delete w.armor;delete w.fate;delete w.copies;emit('dispel',p,{...at(q),y:q.y+1.2})}hit(p,q,66)}}
sever(p,6);b.cut=.22;smash(p,at(p,3,t),.83,t);break}
case 1:for(let j of [-1,0,1])missile(j?10:20,38,{turn:j*.15,kind:'gale',width:1.1,ttl:.5});break
case 2:missile((35+p.charge*82)*(b.armor?1.5:1),24+p.charge*9);p.charge=0;p.cd[0]=.42;break
case 3:rift(t);break
case 4:missile(24,34,{kind:'hand',width:1.3,ttl:3,more:{far:14}});break // flies out, then rewinds to its owner
case 5:{sweep(p,t,1.55);let end=p.n===2;area(p,p,end?6:3.6,end?59:25,{t})
if(end)s.zones.push({u:++s.uid,...bound(at(p,10,t)),sx:p.x,sz:p.z,size:3.4,delay:.52,kind:'ember',count:1,n:26,id:p.id,i:5,w:.54});break}
case 6:missile(39,47);break
case 7:{let o=dist(p,aim)>18?bound(at(p,18,angle(p,aim))):aim;s.zones.push({u:++s.uid,x:o.x,z:o.z,size:2.3,delay:.24,kind:'rend',count:1,n:34,id:p.id,i:7,w:.54,yaw:t});break}
case 8:for(let j of p.n===2?[-1,0,1]:[0])missile(p.n===2?16:20,44,{turn:j*.11,kind:'needle',width:1,ttl:.7});break
case 9:{let from=b.copies?[p,...[-1,1].map(j=>({...at(p,j*3,p.yaw+Math.PI/2)}))]:[p]
for(let o of from){reflect(p,9,o);if(locked)hit(p,q,23,o)}break}
case 10:missile(46,28,{kind:'orb',width:1.75,ttl:1.3,more:{grav:1,r:.3}});break
case 11:{ // an 8 m lash in a wide arc
let near=o=>gap(p,o)<8&&Math.abs(Math.atan2(Math.sin(angle(p,o)-t),Math.cos(angle(p,o)-t)))<.75
for(let q of foes(p)){let old=hist[q.id].at(-1-(u.lag||0))||q;if(q.hp&&(near(q)||near(old))&&hit(p,q,32,p))q.buff.slow=Math.max(q.buff.slow||0,.8)}break}
case 12:for(let j of [-1,0,1])missile(13,46,{turn:j*.05,kind:'drop',width:1.05,ttl:.75});break
case 13:missile(50,46,{kind:'lance',width:1.55,ttl:.7,more:{pierce:1}});break
case 14:missile(18,42,{kind:'dart',width:1.15,ttl:.85,more:{venom:12}});break
case 15:s.shots.push({u:++s.uid,...at(p),ox:p.x,oz:p.z,l:0,id:p.id,i,c:p.casts,t,y:p.y,kind:'dune',n:36,delay:0,spd:30,len:24,band:2.4});break // a sand wave along the ground
case 16:for(let j of [-2,-1,0,1,2])missile(13,46,{turn:j*.065,kind:'shard',width:1.1,ttl:.6});break
case 17:missile(30,44,{kind:'blood',width:1.15,ttl:.8,more:{leech:.35}});break
case 18:missile(44,36,{kind:'bone',width:1.3,ttl:.9});break
case 19:missile(32,36,{kind:'star',width:1.35,ttl:1.4,more:{home:q.hp&&gap(p,q)<34?q.id:null}});break
}}
// R at 100%: the awakening plus each knight's signature mega skill
function ultimate(p,u){
let b=p.buff,aim=target(p,u),them=foes(p).filter(q=>q.hp),near=r=>them.filter(q=>gap(p,q)<r)
switch(p.i){
case 0:sever(p,14);area(p,p,8.5,150,{power:1});break                                   // Oblivion Cleave: everything around Deeder
case 1:b.fly=6;p.vy=0;p.storm={x:aim.x,z:aim.z,left:3.5,min:3.5,big:1};p.bank=p.ticks=0;break // Hurricane Domain: a huge cyclone
case 2:for(let j=-2;j<=2;j++){let t=p.yaw+j*.16;s.shots.push({u:++s.uid,...at(p),y:p.y+1.2,vx:Math.sin(t)*26,vy:0,vz:Math.cos(t)*26,id:p.id,i:2,t,width:2.2,kind:'water',n:55,w:1,ttl:1.6,r:.5})}break // Leviathan Wave
case 3:p.casts=(p.casts||0)+1;for(let j=0;j<16;j++)s.shots.push({u:++s.uid,...at(p),ox:p.x,oz:p.z,l:0,id:p.id,i:3,c:p.casts,t:p.yaw+j*Math.PI/8,y:p.y,kind:'rift',n:70,delay:0});break // Endless Night
case 4:for(let q of near(22)){if(q.buff.free){emit('resist',q);continue}hit(p,q,45);q.buff.stun=q.big?1.8:2.6;q.stunBy=p.id}break // Frozen Eternity, shatter it with right click
case 5:for(let j=0;j<7;j++){let a=j*2.39,r=j?3.2:0,o=bound({x:aim.x+Math.sin(a)*r,z:aim.z+Math.cos(a)*r});s.zones.push({u:++s.uid,...o,sx:p.x,sz:p.z,size:3.6,delay:.4+j*.16,kind:'ember',count:1,n:27,id:p.id,i:5,w:.9})}
s.zones.push({u:++s.uid,...bound({x:aim.x,z:aim.z}),size:6,delay:1.6,kind:'fire',count:5,gap:.378,n:16,id:p.id,i:5,w:.54});break // Volcanic Cataclysm
case 6:{let list=them.filter(q=>gap(p,q)<30);for(let j=0;j<9;j++){let q=list[j%Math.max(1,list.length)],o=q?{x:q.x,z:q.z}:{x:aim.x,z:aim.z};if(!q||j>=list.length){o.x+=(Math.random()-.5)*6;o.z+=(Math.random()-.5)*6}
s.zones.push({u:++s.uid,...bound(o),size:2.6,delay:.3+j*.22,kind:'strike',count:1,n:38,id:p.id,i:6,w:.8})}break} // Thunderstorm Barrage
case 7:s.zones.push({u:++s.uid,x:aim.x,z:aim.z,size:7,delay:.9,kind:'rend',count:1,n:140,id:p.id,i:7,w:1,yaw:p.yaw});p.collapse={x:aim.x,z:aim.z,left:.9};break // Dimensional Collapse
case 8:for(let q of near(15)){if(q.buff.free){emit('resist',q);continue}hit(p,q,70);q.buff.web=2.5;emit('snare',p,q)}break // Web of Destiny
case 10:p.hole={x:aim.x,z:aim.z,left:2};break // Event Horizon: a black hole that drags everything in, then collapses
case 11:{s.zones.push({u:++s.uid,...at(p),size:9,delay:1.6,kind:'garden',count:1,n:0,id:p.id,i:11,w:1});p.hp=Math.min(p.max||1000,p.hp+120);let c=p.casts=(p.casts||0)+1
let spots=[...near(10).map(q=>at(q)),...[0,1,2,3,4].map(j=>({x:p.x+Math.sin(j*1.26)*5,z:p.z+Math.cos(j*1.26)*5}))]
for(let j=0;j<spots.length;j++){let o=bound(spots[j]);s.zones.push({u:++s.uid,...o,size:3,delay:.25+j*.17,kind:'briar',count:1,n:38,id:p.id,i:11,w:.8,root:.8,tag:'g'+p.id+':'+c})}break} // Crimson Garden
case 12:for(let j=0;j<22;j++){let a=j*2.4,r=Math.sqrt(j/22)*7,o=bound({x:aim.x+Math.sin(a)*r,z:aim.z+Math.cos(a)*r});s.zones.push({u:++s.uid,...o,size:1.7,delay:.3+j*.07,kind:'drop',count:1,n:17,id:p.id,i:12,w:.4})}break // Silver Deluge
case 13:{let c=p.casts=(p.casts||0)+1;for(let j=0;j<9;j++){let o=bound(at(p,2.5+j*2.2,p.yaw));s.zones.push({u:++s.uid,...o,size:2.3,delay:.2+j*.08,kind:'blade',count:1,n:140,id:p.id,i:13,w:1,tag:'f'+p.id+':'+c,yaw:p.yaw})}break} // Sword Forest: each foe is struck once
case 14:s.zones.push({u:++s.uid,...at(p),size:18,delay:.1,kind:'bloom',count:1,n:0,id:p.id,i:14,w:1});for(let q of near(18)){hit(p,q,30);q.poison={left:4,dps:40,id:p.id,t:0}}break // Plague Bloom
case 15:p.hole={x:aim.x,z:aim.z,left:1.6,sand:1};break // Desert Tomb: a sand vortex that buries its catch
case 16:{let c=p.casts=(p.casts||0)+1,spots=[...near(11).map(q=>at(q)),...[0,1,2,3,4,5,6,7].map(j=>({x:p.x+Math.sin(j*Math.PI/4)*5,z:p.z+Math.cos(j*Math.PI/4)*5}))]
for(let j=0;j<spots.length;j++)s.zones.push({u:++s.uid,...bound(spots[j]),size:2.6,delay:.3+j*.05,kind:'prism',count:1,n:120,id:p.id,i:16,w:.9,root:1,tag:'c'+p.id+':'+c});break} // Crystal Cathedral
case 17:{s.zones.push({u:++s.uid,...at(p),size:16,delay:.1,kind:'moon',count:1,n:0,id:p.id,i:17,w:1});let got=0;for(let q of near(16)){let h=q.hp;hit(p,q,110);got+=h-q.hp}p.hp=Math.min(p.max||1000,p.hp+Math.round(got*.5));break} // Sanguine Moon
case 18:{let c=p.casts=(p.casts||0)+1;for(let ring=1;ring<=3;ring++)for(let j=0;j<6*ring;j++){let a=j*2*Math.PI/(6*ring);s.zones.push({u:++s.uid,...bound({x:p.x+Math.sin(a)*4*ring,z:p.z+Math.cos(a)*4*ring}),size:2.6,delay:.15+ring*.22,kind:'bones',count:1,n:130,id:p.id,i:18,w:.8,tag:'b'+p.id+':'+c})}break} // Graveyard Rise
case 19:b.fly=3;p.vy=6;area(p,p,9,130,{power:1});for(let j=0;j<12;j++){let t=j*Math.PI/6;s.shots.push({u:++s.uid,...at(p),y:p.y+1.35,vx:Math.sin(t)*30,vy:0,vz:Math.cos(t)*30,id:p.id,i:19,t,width:1.4,ttl:1,kind:'star',n:24,w:.6})}break // Supernova
case 9:reflect(p,40);b.copies=8;for(let j=0;j<12;j++){let t=j*Math.PI/6;s.shots.push({u:++s.uid,...at(p),y:p.y+1.35,vx:Math.sin(t)*31,vy:0,vz:Math.cos(t)*31,id:p.id,i:9,t,width:1.5,ttl:1.2,kind:'glass',n:60,w:.6})}break // Palace of Reflections
}}
function fling(p,q){
delete p.puppet;p.cd[0]=.42;q.held=0;q.grip=0;if(!q.hp)return
let from=at(q),wall=sweep(q,p.yaw,12,.54);collide(q);emit('fling',p,q,{sx:from.x,sz:from.z});if(wall)crush(wall,p)
area(p,q,6,73,{power:.85})}
function channels(p,u){
let b=p.buff,aim=target(p,u)
if(p.leap){let l=p.leap;l.left-=dt;let v=Math.min(1,1-l.left/.48)
p.x=l.start.x+(l.aim.x-l.start.x)*v;p.z=l.start.z+(l.aim.z-l.start.z)*v;p.y=l.y*(1-v)+Math.sin(v*Math.PI)*5;p.vy=0
if(v>=1){delete p.leap;p.y=0;collide(p);area(p,p,6,58,{power:1});s.zones.push({u:++s.uid,...at(p),size:5,delay:.24,kind:'fire',count:7,gap:.378,n:14,id:p.id,i:5,w:.54})}}
if(p.storm){
let o=p.storm
o.left-=dt;o.min-=dt
if(o.left<=0||!u.hold2&&o.min<=0||!foes(p).some(q=>q.hp)){emit('stormEnd',p,o);delete p.storm;for(let q of foes(p))if(N==2||q.windBy==p.id)q.held=0}
else{let v=Math.min(1,dt*6);o.x+=(aim.x-o.x)*v;o.z+=(aim.z-o.z)*v
let pulled=foes(p).filter(q=>gap(o,q)<(o.big?13:8)&&!q.buff.veil&&!q.buff.free&&q.hp)
for(let q of pulled){if(q.big)continue;let g=1-Math.exp(-dt*4);q.x+=(o.x+Math.sin(s.elapsed*6)*1.36-q.x)*g;q.z+=(o.z+Math.cos(s.elapsed*6)*1.36-q.z)*g;q.y=2.3+Math.sin(s.elapsed*6);q.vy=0;q.held=.1;q.windBy=p.id;bound(q)}
if(pulled.length){p.bank=(p.bank||0)+(o.big?48:34)*dt;p.ticks=(p.ticks||0)+1;if(p.ticks%15===0){let n=Math.floor(p.bank+1e-6);p.bank-=n;for(let q of pulled)hit(p,q,n,o)}}
for(let h of s.blocks)if(h.hp&&dist(h,o)<4.8){h.lift=(h.lift||0)+dt;if(h.lift>1.15)crush(h,p)}}}
if(p.puppet){let q=s.p[p.puppet.v]
if(!q.hp)delete p.puppet
else if(u.hold2&&(p.puppet.left-=dt)>0){let v=Math.min(1,dt*8);q.x+=(aim.x-q.x)*v;q.z+=(aim.z-q.z)*v;q.y=1.5;q.vy=0;q.held=.1;bound(q)}
else fling(p,q)}
if(p.ult&&(p.ult-=dt)<=0){delete p.ult;ultimate(p,u)}
if(b.cage){p.cageT=(p.cageT||0)+dt;if(p.cageT>=.5){p.cageT-=.5;for(let q of foes(p))if(q.hp&&gap(p,q)<2.6)hit(p,q,20,p)}}
if(p.mshell&&(!p.shield||!b.shell)){delete p.mshell;delete b.shell;delete b.armor;p.shield=0;area(p,p,4.2,40,{power:.6})}
if(p.rush){let r=p.rush;r.left-=dt;sweep(p,r.t,30*dt,.32);for(let q of foes(p))if(q.hp&&!r.hit.includes(q.id)&&gap(p,q)<1.9&&Math.abs(q.y-p.y)<2.4){r.hit.push(q.id);hit(p,q,65)}if(r.left<=0)delete p.rush}
if(p.hole){let h=p.hole;h.left-=dt;for(let q of foes(p))if(q.hp&&!q.big&&!q.buff.free&&!q.buff.veil&&gap(h,q)<13){let g=1-Math.exp(-dt*2.2);q.x+=(h.x-q.x)*g;q.z+=(h.z-q.z)*g;q.buff.ground=.2;if(h.sand)q.buff.slow=.3;bound(q)}
if(h.left<=0){delete p.hole;area(p,h,5.5,h.sand?140:150,{power:1,show:false});emit('burst',p,h,{n:6,i:p.i,w:1,t:p.yaw,kind:h.sand?'tomb':'hole',g:1})}}
if(p.collapse){let c=p.collapse;if((c.left-=dt)<=0)delete p.collapse;else for(let q of foes(p))if(q.hp&&!q.big&&!q.buff.free&&!q.buff.veil&&gap(c,q)<11&&dist(q,c)>.8){let g=1-Math.exp(-dt*3);q.x+=(c.x-q.x)*g;q.z+=(c.z-q.z)*g;bound(q)}}
if(b.null)dispel(p,6)
if(b.cut)dispel(p,6,p,true)
if(b.copies)for(let j of [-1,1])reflect(p,3,at(p,j*3,p.yaw+Math.PI/2))
if(b.strike&&!p.pending){
let age=p.strikeMax-b.strike,ease=x=>(x=Math.max(0,Math.min(1,x)))*x*(3-2*x),impact=p.i===5&&p.anim===1?.46:.074
p.wind=1-ease(age/.123);p.out=ease(age/.078)*(1-ease((age-impact-.04)/(p.anim===1?.32:.2)))}
else if(!p.pending){p.wind=0;p.out=0}
if(p.puppet||p.storm)p.out=.85+.11*Math.sin(s.elapsed*7)
}
// Vharzul, the dragon of every tenth wave plus five. It walks, bites, sweeps its tail, breathes fire and spits fireballs; below 70% health it
// also takes off, rains fire and dives. Every attack has a wind-up to read. act.k is the action, act.t its age.
function dragon(p){
if(p.poison){let v=p.poison;v.left-=dt;v.t+=dt;if(v.t>=.5){v.t-=.5;dot=true;hit(s.p[v.id],p,Math.round(v.dps*.5),p,v.fire?5:14);dot=false}if(v.left<=0||!p.hp)delete p.poison}
let b=p.buff,q=s.p[0],a=p.act,d=dist(p,q),t=angle(p,q),err=Math.atan2(Math.sin(t-p.yaw),Math.cos(t-p.yaw)),was=a.t
p.kx=p.kz=p.dx=p.dz=0;p.held=0;p.u=0;p.mp=100;if(!b.armor)p.shield=0
p.rage=p.hp<p.max*.35?1:0;p.look=Math.max(-1,Math.min(1,err))
if(!p.hp||b.stun)return
a.t+=dt*(p.rage?1.22:1)*(b.slow?.75:1)
let at_=x=>was<x&&a.t>=x,go=(k,o)=>{p.last=a.k;p.act={k,t:0,...o}},turn=r=>{p.yaw+=Math.max(-r*dt,Math.min(r*dt,err))}
let move=(v,dir=p.yaw)=>{p.dx=Math.sin(dir)*v;p.dz=Math.cos(dir)*v;p.x+=p.dx*dt;p.z+=p.dz*dt;let r=Math.hypot(p.x,p.z);if(r>16){p.x*=16/r;p.z*=16/r}}
let front=(r,arc)=>gap(p,q)<r&&Math.abs(err)<arc,strike=(n,from=p)=>q.hp&&hit(p,q,n,from)
if(!p.y||a.k=='dive')for(let k of s.blocks)if(k.hp&&dist(k,p)<2.9)crush(k,p,angle(p,k))
if(b.ground&&p.y>3&&a.k=='fly')go('fall')                        // gravity magic brings it down
switch(a.k){
case 'roar':turn(1.5);if(at_(.35))emit('beast',p,p,{k:'roar'});if(a.t>1.9)go('walk');break
case 'walk':{turn(p.rage?2.7:2.1);if(d>5.2&&Math.abs(err)<1.1)move(Math.min(1,a.t*2)*(p.rage?6.2:4.6))
let wait=p.rage?.45:.75
if(a.t>wait&&(d<5.4||a.t>wait+.9)){
let air=p.hp<p.max*.7&&s.elapsed-p.flown>(p.rage?15:21),list=Math.abs(err)>1.7&&d<8?['tail']:d<5.6?['bite','bite','tail','breath']:d<13?['breath','balls','breath']:['balls','balls','breath']
if(air)go('rise');else if(Math.abs(err)<.8||list[0]=='tail'){let l=list.filter(k=>k!=p.last2);l=l.length?l:list;let k=l[Math.floor(Math.random()*l.length)];p.last2=k;go(k,k=='balls'?{n:p.rage?5:3}:{})}}break}
case 'bite':if(a.t<.45)turn(2.2);if(at_(.1))emit('beast',p,p,{k:'growl'});if(a.t>.45&&a.t<.6)move(9);if(at_(.55)&&front(4.4,.8)&&q.y<4)strike(82);if(a.t>1.15)go('walk');break
case 'tail':if(at_(.05))emit('beast',p,p,{k:'growl'});if(at_(.8)){emit('beast',p,p,{k:'swing'});if(gap(p,q)<5.2&&q.y<1.2)strike(66)}if(a.t>1.45)go('walk');break // jump over it
case 'breath':{if(a.t<.75)turn(2.4);else if(a.t<3)turn(p.rage?.95:.72);if(at_(.1))emit('beast',p,p,{k:'inhale'});if(at_(.78))emit('beast',p,p,{k:'fire'})
if(a.t>.85&&a.t<3.05){p.scorch=(p.scorch||0)+dt;if(p.scorch>.12){p.scorch=0;if(d<15.5&&Math.abs(err)<.2+1.2/Math.max(2,d)&&q.y<4.5&&!s.blocks.some(k=>k.hp&&dist(p,k)<d&&dist(p,k)>2&&Math.abs(Math.atan2(Math.sin(angle(p,k)-t),Math.cos(angle(p,k)-t)))<.9/dist(p,k)))strike(9)}
for(let x of [1.4,2.1,2.8])if(at_(x)){let o=bound(at(p,Math.min(12,Math.max(5,d))));s.zones.push({u:++s.uid,x:o.x,z:o.z,size:2.4,delay:.2,kind:'fire',count:5,gap:.5,n:11,id:p.id,i:5,w:.3})}}
if(a.t>3.4)go('walk');break}
case 'balls':turn(2.4);for(let j=0;j<a.n;j++)if(at_(.42+j*.35)){let o=at(p,4.6),y=3.4,lead=dist(o,q)/25,x=q.x+q.dx*lead*.55-o.x,z=q.z+q.dz*lead*.55-o.z,h=q.y+1.2-y,l=Math.hypot(x,h,z)||1;emit('beast',p,o,{k:'spit'})
for(let m of p.rage&&j==a.n-1?[-.28,0,.28]:[0]){let c=Math.cos(m),e=Math.sin(m),X=x*c+z*e,Z=z*c-x*e;s.shots.push({u:++s.uid,x:o.x,z:o.z,y,vx:X/l*25,vy:h/l*25,vz:Z/l*25,id:p.id,i:5,t:Math.atan2(X,Z),width:1.45,kind:'fireball',n:46,w:.7,ttl:2.6,r:.5,chain:0})}}
if(a.t>a.n*.35+.75)go('walk');break
case 'rise':turn(1.5);if(at_(.15))emit('beast',p,p,{k:'flap'});if(a.t>.4)p.y=Math.min(6.5,p.y+8*dt);if(a.t>1.3)go('fly',{turn:Math.random()<.5?1:-1,rain:.4});break
case 'fly':{let r=Math.hypot(p.x,p.z)||1,o=Math.atan2(p.x,p.z)+a.turn*.55,goal=angle(p,{x:Math.sin(o)*13,z:Math.cos(o)*13}),e=Math.atan2(Math.sin(goal-p.yaw),Math.cos(goal-p.yaw));p.yaw+=Math.max(-2.2*dt,Math.min(2.2*dt,e));move(9.5)
if((a.rain-=dt)<=0){a.rain=p.rage?.55:.8;emit('beast',p,p,{k:'spit'});let c=bound({x:q.x+q.dx*.45+(Math.random()-.5)*2.5,z:q.z+q.dz*.45+(Math.random()-.5)*2.5});s.zones.push({u:++s.uid,x:c.x,z:c.z,sx:p.x,sz:p.z,size:3,delay:.95,kind:'meteor',count:1,n:44,id:p.id,i:5,w:.6})}
if(Math.floor(a.t/.98)>Math.floor(was/.98))emit('beast',p,p,{k:'flap'})
if(a.t>(p.rage?5:6.5))go('hover');break}
case 'hover':turn(4);p.y=Math.min(7.5,p.y+2*dt);if(at_(.1))emit('beast',p,p,{k:'roar'})
if(at_(.55)){let c=bound({x:q.x+q.dx*.3,z:q.z+q.dz*.3});a.to={x:c.x*.94,z:c.z*.94};s.zones.push({u:++s.uid,...a.to,size:6,delay:1.05/(p.rage?1.22:1),kind:'dive',count:1,n:0,id:p.id,i:5,w:0})}
if(a.t>1.15)go('dive',{to:a.to,sx:p.x,sz:p.z,sy:p.y});break
case 'dive':{let v=Math.min(1,a.t/.45);p.yaw=dist(a.to,p)>.5?angle(p,a.to):p.yaw;p.dx=(a.to.x-a.sx)*2;p.dz=(a.to.z-a.sz)*2;p.x=a.sx+(a.to.x-a.sx)*v;p.z=a.sz+(a.to.z-a.sz)*v;p.y=a.sy*(1-v*v)
if(v>=1){p.y=0;p.dx=p.dz=0;p.flown=s.elapsed;go('land');emit('beast',p,p,{k:'slam'});emit('burst',p,p,{n:6,i:5,w:1,t:p.yaw,g:1});smash(p,p,1,p.yaw);if(dist(p,q)<6&&q.y<2)strike(95)}break}
case 'fall':p.y=Math.max(0,p.y-15*dt);if(!p.y){p.flown=s.elapsed;go('rest',{long:1});emit('beast',p,p,{k:'slam'});emit('burst',p,p,{n:5,i:5,w:1,t:p.yaw,g:1})}break
case 'land':if(a.t>.7)go('rest');break
case 'rest':if(a.t>(a.long?2.6:1.7))go('walk');break                 // the opening to hit it hard
}}
// id is a team
function end(id,final=false){s.winner=id;if(final)s.score[id]=3;else s.score[id]++;phase(s.score[id]>=3?'result':'win',3)}
// AI levels 1-4 (Easy, Normal, Hard, Expert): [think delay s, aim error rad, share of time attacking, special chance, dodge chance, awakening chance, damage]
const AI=[,[.85,1.15,.32,.2,0,.15,.5],[.55,.6,.6,.55,.1,.6,.78],[.38,.32,.75,.8,.3,.9,.82],[.166,.058,1,1,.8,1,1]]
function think(id){
let p=s.p[id],level=s.ai[id],live=foes(p).filter(o=>o.hp)
if(!p.hp||!live.length||(clock[id]-=dt)>0)return
let q=live.reduce((a,b)=>dist(p,b)<dist(p,a)?b:a),d=dist(p,q),t=angle(p,q)
let [wait,aim,busy,spec,dodge,awake]=AI[level];clock[id]=wait;let close=[0,5,11].includes(p.i),enemy=o=>s.p[o.id].team!=p.team,danger=s.shots.some(o=>enemy(o)&&dist(o,p)<6)||s.zones.some(o=>enemy(o)&&dist(o,p)<o.size)
let dir=t+(d>(close?3:12)?.17:d<(close?1:6)?3.14:Math.sin(s.elapsed*2)>0?1.6:-1.6)
let on=s.elapsed%3<3*busy,hold=on&&(p.i===2?s.elapsed%1.6<1.15:1),hold2=!!(p.storm||p.puppet)||s.elapsed%4<3.2
let special=Math.random()<spec&&!p.cd[1]&&p.mp>=kit[p.i][1][2]&&(p.i!==7||d<12)&&(p.i!==4||!q.buff.free)
if(p.i===4&&q.buff.stun&&q.buff.stun<1.6)special=true
let k=p.u===100&&Math.random()<awake?4:danger&&Math.random()<dodge&&!p.cd[5]?5:special?1:p.i===4&&p.hp<600&&!p.cd[3]?3:p.i===4&&!p.cd[2]?2:0
input(id,{yaw:t+(Math.random()-.5)*aim,range:d,x:Math.sin(dir),z:Math.cos(dir),cast:k,hold,hold2,up:!!p.buff.fly&&p.y<3})}
function tick(){
if(s.phase=='result'||s.pause)return
s.seq++;s.elapsed+=dt;s.left-=dt
if(s.phase=='draft')return
if(s.phase!='fight'){if(s.left<.00001){if(s.phase=='win'&&s.survival&&deal()){phase('draft',9999);return}if(s.phase=='win')round();else if(s.phase=='reveal')phase('count',3);else phase('fight',s.survival?9999:120)}return}
s.ai.forEach((v,id)=>v&&think(id))
for(let p of s.p){
let id=p.id,u=inputs[id],b=p.buff,h=hist[id];h.push({...at(p),hp:p.hp,y:p.y});if(h.length>241)h.shift()
for(let k in b)if((b[k]-=dt)<1e-7)delete b[k]
if(!b.armor)p.shield=0;if(!b.gate&&p.gates.length===2){p.gates=[];emit('closed',p)}
p.lock=Math.max(0,(p.lock||0)-dt);p.held=Math.max(0,p.held||0)
p.mp=Math.min(100,p.mp+dt*8*(p.perk?1+.6*pk(p,'clarity'):1));p.cd=p.cd.map((v,k)=>Math.max(0,v-dt*(k===0&&b.fast?2:1)*(!p.perk?1:k==5?1+pk(p,'dash'):1/.85**pk(p,'haste'))))
if(pk(p,'storm')&&p.hp&&(p.bolt=(p.bolt??1.5)-dt)<=0){let q=foes(p).filter(q=>q.hp&&dist(p,q)<26).sort((a,b)=>dist(p,a)-dist(p,b))[0];p.bolt=q?3:.4;if(q)for(let j=0;j<pk(p,'storm');j++)s.zones.push({u:++s.uid,...at(q),size:2.4,delay:.22+j*.16,kind:'strike',count:1,n:42,id:p.id,i:6,w:.5})}
if(p.trail>0&&(p.trail-=dt)<=0&&p.hp){delete p.trail;s.zones.push({u:++s.uid,...at(p),size:2.3,delay:.1,kind:'fire',count:2+2*pk(p,'trail'),gap:.4,n:16,id:p.id,i:5,w:.3})};if(!p.dragon)p.yaw=u.yaw||0;p.ack=u.seq
if(s.ai[id]&&p.by&&Math.random()<(1.5+s.ai[id]*1.6)*dt)p.clicks=Math.min(4,(p.clicks||0)+1) // the AI struggles too, faster on harder levels
if(p.dragon){dragon(p);continue}
struggle(p)
if(p.poison){let v=p.poison;v.left-=dt;v.t+=dt;if(v.t>=.5){v.t-=.5;dot=true;hit(s.p[v.id],p,Math.round(v.dps*.5),p,v.fire?5:14);dot=false}if(v.left<=0||!p.hp)delete p.poison}
if(b.ground){delete b.fly;if(p.y>0)p.vy=Math.min(p.vy||0,-16)}
if(b.stun){u.cast=null;continue}
if(!p.hp&&N>2)continue
stride(p,u);collide(p);transit(p);if(!p.hp)continue
let key=u.cast??(u.hold?0:null)
if(p.twin>0&&(p.twin-=dt)<=0){delete p.twin;if(!p.pending&&!p.leap&&!p.storm&&!p.puppet&&!p.charge&&!b.stun)p.pending={k:0,windup:.06,left:.06,echo:1}}
cast(p,key,u);u.cast=null;animateCast(p,u);channels(p,u)
}
s.shots=s.shots.filter(o=>{
let p=s.p[o.id],them=foes(p)
if(p.buff.stun)return true                          // stopped time also holds the rival's magic in the air
if(o.kind=='rift'||o.kind=='dune'){                 // a crescent crossing 52 m in .57 s; sand waves are slower and shorter
let vx=Math.sin(o.t),vz=Math.cos(o.t),r=o.l+(o.spd||52/.57)*dt,meet=(e,w)=>{let x=e.x-o.ox,z=e.z-o.oz,l=x*vx+z*vz;return l>=o.l&&l<=r+1&&Math.abs(x*vz-z*vx)<w+(e.big||0)}
for(let q of them)if(q.cut!=o.id+':'+o.c&&meet(q,o.band||3)&&hit(p,q,o.n,{x:o.ox,z:o.oz}))q.cut=o.id+':'+o.c
if(o.kind=='rift')for(let b of s.blocks)if(b.hp&&meet(b,4.1))crush(b,p,o.t)
o.l=r;o.x=o.ox+vx*r;o.z=o.oz+vz*r;return r<(o.len||52)&&Math.hypot(o.x,o.z)<34}
o.lock=(o.lock||0)-dt;if((o.ttl-=dt)<=0)return false
if(o.kind=='hand'){if(!o.back&&(o.far-=34*dt)<=0)o.back=1
if(o.back){let y=p.y+1.35,d=Math.hypot(p.x-o.x,y-o.y,p.z-o.z);if(d<1)return false;o.vx=(p.x-o.x)/d*40;o.vy=(y-o.y)/d*40;o.vz=(p.z-o.z)/d*40;o.t=Math.atan2(o.vx,o.vz)}}
if(o.home!=null){let q=s.p[o.home];if(q&&q.hp){let v=Math.hypot(o.vx,o.vy,o.vz),d={x:q.x-o.x,y:q.y+1.35-o.y,z:q.z-o.z},l=Math.hypot(d.x,d.y,d.z)||1,k=Math.min(1,dt*4.2);o.vx+=(d.x/l*v-o.vx)*k;o.vy+=(d.y/l*v-o.vy)*k;o.vz+=(d.z/l*v-o.vz)*k;let m=Math.hypot(o.vx,o.vy,o.vz)||1;o.vx*=v/m;o.vy*=v/m;o.vz*=v/m;o.t=Math.atan2(o.vx,o.vz)}}
let steps=Math.max(1,Math.ceil(Math.hypot(o.vx,o.vy,o.vz)*dt/.25))
step:for(let j=0;j<steps;j++){
o.x+=o.vx*dt/steps;o.y+=o.vy*dt/steps;o.z+=o.vz*dt/steps
if(transit(o)){let v=Math.hypot(o.vx,o.vy,o.vz),h=Math.hypot(o.vx,o.vz)||1;o.y=1.32;o.vy=0;o.vx*=v/h;o.vz*=v/h}
if(Math.hypot(o.x,o.z)>26){if(o.kind!='hand')return false;o.back=1}
let wall=solid(o,.075)
if(o.kind=='hand'&&(wall||o.y<=.04)){if(!o.back){o.back=1;emit('impact',p,o,{i:4,w:.4,kind:wall?'stone':'ground',t:o.t});break}}
else if(wall||o.y<=.04){emit('impact',p,o,{i:o.i,w:o.w||.54,kind:wall?'stone':'ground',t:o.t});
if(wall){if((o.w||0)>=.78)crush(wall,p,o.t);else if((wall.hp-=o.n)<=0){wall.hp=1;crush(wall,p,o.t)}}
else smash(p,o,o.w||0,o.t);return false}
for(let q of them){if(N>2&&!q.hp)continue
if(q.buff.fate&&gap(o,q)<3.4){emit('snare',q,o);return false}
if(q.buff.null&&gap(o,q)<6){emit('dispel',q,o);return false}
if(q.buff.copies&&[[0,0],[-3,1],[3,1]].some(([d,c])=>c&&dist(o,at(q,d,q.yaw+Math.PI/2))<3)){reflect(q,3.3,o);return true}
if(gap(o,q)<o.width&&(o.kind=='glass'||Math.abs(o.y-q.y-1.35)<1.1||q.big&&o.y>q.y-.4&&o.y<q.y+4.4)){
let t=o.t,leg=o.back?2:1;if(o.kind=='hand'){if(!((o.hits||[]).includes(q.id+':'+leg))){o.hits=[...(o.hits||[]),q.id+':'+leg];hit(p,q,o.n,{x:o.x-Math.sin(t)*2,z:o.z-Math.cos(t)*2},4)}continue step}
if(o.pierce){if(!(o.hits||[]).includes(q.id)){o.hits=[...(o.hits||[]),q.id];hit(p,q,o.n,{x:o.x-Math.sin(t)*2,z:o.z-Math.cos(t)*2},o.i)}continue step}
let landed=hit(p,q,o.n,{x:o.x-Math.sin(t)*2,z:o.z-Math.cos(t)*2},o.i)
if(landed&&o.grav){q.buff.ground=1.2;q.buff.slow=Math.max(q.buff.slow||0,1)}
if(landed&&o.venom)q.poison={left:4,dps:Math.min(24,(q.poison?.dps||0)+o.venom),id:p.id,t:q.poison?.t||0}
if(landed&&o.leech)p.hp=Math.min(p.max||1000,p.hp+Math.round(o.n*o.leech*(p.buff.pact?1.7:1)))
if(landed&&o.chain)for(let b of s.blocks)if(b.hp&&dist(b,q)<11){emit('arc',p,b,{sx:q.x,sz:q.z});if((b.hp-=28)<=0){b.hp=1;crush(b,p,t)}}
return false}}}
return true})
s.zones=s.zones.filter(o=>{
let p=s.p[o.id]
if(o.kind=='well'||o.kind=='miasma'||o.kind=='quicksand')for(let q of foes(p))if(q.hp&&gap(o,q)<o.size&&o.delay<.25+1e-6){if(o.kind=='quicksand'){q.buff.slow=.2;q.buff.ground=.2;if(!q.big&&!q.buff.free&&dist(o,q)>.6){let g=1-Math.exp(-dt*1.4);q.x+=(o.x-q.x)*g;q.z+=(o.z-q.z)*g}}else if(o.kind=='well'){q.buff.ground=.2;q.buff.slow=.2}else{q.buff.weak=.3;if(!q.poison||q.poison.dps<14)q.poison={left:1.5,dps:14,id:p.id,t:q.poison?.t||0};else q.poison.left=Math.max(q.poison.left,1.5)}}
if((o.delay-=dt)>0)return true
if(o.kind=='strike')emit('arc',p,o,{sx:o.x,sy:16,sz:o.z})
for(let q of foes(p))if(gap(o,q)<o.size&&(!o.tag||q.cut!=o.tag)&&hit(p,q,o.n,o,o.i)){if(o.tag)q.cut=o.tag;if(o.root&&!q.buff.free){q.buff.web=Math.max(q.buff.web||0,o.root);emit('snare',p,q)}}
emit('burst',p,o,{n:o.size,i:o.i,w:o.w,t:p.yaw,kind:o.kind,g:o.n>20?1:0});if(o.n>20)smash(p,o,o.w)
o.delay+=o.gap||0;return --o.count>0})
for(let a of s.p)for(let b of s.p)if(a.id<b.id&&(N==2||a.hp&&b.hp)&&!s.ghost&&dist(a,b)<1.46+(a.big||b.big||0)*.6&&Math.abs(a.y-b.y)<1.9){let dir=dist(a,b)<.001?a.yaw:angle(a,b),big=a.big||b.big||0,over=(1.46+big*.6-dist(a,b))*(big?1:.5);if(!a.big)Object.assign(a,at(a,-over,dir));if(!b.big)Object.assign(b,at(b,over,dir));if(!a.big)collide(a);if(!b.big)collide(b)}
if(s.survival){let me=s.p[0];s.foes=s.p.filter(p=>p.team==1&&p.hp).length // Survival ends when the survivor falls; a cleared wave rests two seconds
if(!me.hp){s.kills+=s.p.filter(p=>p.team==1&&!p.hp).length;s.winner=1;phase('result',0)}else if(!s.foes){s.winner=0;let d=s.p.find(p=>p.dragon);if(d)emit('beast',d,d,{k:'roar'});phase('win',d?5:3)}return}
let health=s.score.map((_,k)=>s.p.reduce((n,p)=>n+(p.team==k?p.hp:0),0)),alive=health.map((h,k)=>h>0?k:-1).filter(k=>k>=0)
if(s.left<=0){let top=Math.max(...health);if(s.radius==20&&health.filter(h=>h==top).length==1)return end(health.indexOf(top))
s.radius=Math.max(.1,s.radius-dt*.83)
for(let p of s.p)if(Math.hypot(p.x,p.z)>s.radius&&s.seq%15==0)p.hp=Math.max(0,p.hp-27)}
if(!alive.length){phase('win',2);s.winner=-1}
else if(alive.length==1)end(alive[0])
}
return {s,input,tick,events,end,choose,reroll}}
function predict(p,u,blocks,ticks){let m={...p,buff:{...p.buff}};if(m.buff.stun)return m;for(let j=0;j<ticks;j++){m.yaw=u.yaw;stride(m,u);bound(m);for(let b of blocks)if(b.hp&&dist(b,m)<1.55&&m.y<2.9)Object.assign(m,at(b,1.56,angle(b,m)))}return m}
return {POWERS,game,slots,kit,ESCAPE,predict,windups,roster,maps,angle,dist,at,bound}
})()
if(typeof module!='undefined')module.exports=Duel
