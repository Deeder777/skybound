const $=id=>document.getElementById(id),panel=$('panel'),popup=$('popup'),hud=$('battle'),R=Duel.roster,buttons=['LMB','RMB / E','Q','E','R'],label=(i,k)=>i===4&&k===1?'RMB':buttons[k]
let view='home',chosen=-1,zoom=3.85,spin=0,drag=false,awake=false,example=null,noticeTimer,vol=Number(localStorage.arenaVolume??.36),audio,beat=0,notes=0
function note(s){$('notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',2700)}
function unlock(){SFX.music();SFX.setVolume(vol);audio=SFX.audio;audio.resume()}
// arena shown behind each knight in menus
const STAGE=[2,1,0,2,0,2,0,3,1,3,3,1,0,0,2,2,3,2,3,1]
function sound(i=0,k=0,pan=0,power=1){
if(!audio||!vol)return
let t=audio.currentTime,panner=audio.createStereoPanner();panner.pan.value=Math.min(1,Math.max(-1,pan));panner.connect(audio.destination)
let hz=[82,392,246,98,494,130,330,277,440,523,110,349,587,147,262,123,659,196,98,523][i]*(1+k*.13)
for(let j=0;j<3;j++){let a=audio.createOscillator(),g=audio.createGain(),start=t+j*.039,d=k==4?1.32:.34+j*.077
a.type=['triangle','sine','sawtooth'][(i+j)%3];a.frequency.setValueAtTime(hz*[1,1.5,2][j],start);a.frequency.exponentialRampToValueAtTime(hz*(k==4?3:.37+j*.27),start+d)
g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol*power*.092/(j+1),start+.023);g.gain.exponentialRampToValueAtTime(.0001,start+d)
a.connect(g).connect(panner);a.start(start);a.stop(start+d)}}
function music(t,live,low){
if(!audio||!vol||t<beat)return
beat=t+(low?.23:live?.36:.72)
let o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime
o.frequency.value=110*2**([0,7,12,15,10,7,3,7,-2,5,10,14,8,5,3,-2][notes++%16]/12)
o.type=live?'triangle':'sine';o.connect(g).connect(audio.destination);g.gain.setValueAtTime(.001,n);g.gain.linearRampToValueAtTime(vol*.07,n+.08);g.gain.exponentialRampToValueAtTime(.001,n+1.45);o.start();o.stop(n+1.5)}
const btn=(label,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+label+'</button>',back=()=>btn('Return','home()'),card=html=>'<div class=card>'+html+'</div>'
function icon(i,k){
let paths=['M12 46L38 16L53 10L47 25L18 51M19 33L33 47','M11 38Q23 14 50 21Q60 31 39 36Q21 40 28 29M9 45Q36 53 53 35','M32 7Q-4 47 32 52Q68 47 32 7M24 32Q19 42 32 45','M43 10A22 22 0 1 0 54 40Q24 45 43 10','M32 11V32L45 39M12 32H19M32 46V53','M31 7Q59 27 44 47L33 53L38 37L28 27L23 48Q8 38 18 21L22 28Z','M36 6L13 35H29L24 58L52 24H36Z','M32 8L53 32L32 56L11 32ZM32 21L41 32L32 43L23 32Z','M12 18L52 44L39 11L25 53L12 18L52 21L12 45','M12 25L21 14H43L52 25L32 53ZM12 25H52M22 25L32 53L42 25','M32 18A10 10 0 1 0 32.1 18M8 34Q32 20 56 30M32 42V56M26 50L32 56L38 50','M32 10Q44 16 38 26Q32 32 26 26Q20 16 32 10M32 30V56M32 40L22 34M32 48L42 42','M22 8Q32 20 42 8M32 16A10 10 0 1 0 32.1 16M32 36V56M24 47H40','M14 50L50 14M44 14H50V20M50 50L14 14M14 20V14H20M22 42L28 48M42 42L36 48','M27 8H37M29 8V22Q14 30 20 46Q32 58 44 46Q50 30 35 22V8M24 40Q32 36 40 40','M20 10H44L32 32L44 54H20L32 32Z','M32 6L40 22L36 54H28L24 22ZM16 20L22 30L20 54M48 20L42 30L44 54','M32 8Q20 30 20 40A12 12 0 0 0 44 40Q44 30 32 8M10 22Q6 44 22 56','M14 14L50 50M50 14L14 50M10 12A4 4 0 1 0 14 8M54 52A4 4 0 1 0 50 56M54 12A4 4 0 1 1 50 8M10 52A4 4 0 1 1 14 56','M32 6L38 26L58 32L38 38L32 58L26 38L6 32L26 26Z']
let marks=['','M7 12L32 5L57 12V33L32 59L7 33Z','M5 21L21 5M43 59L59 43M5 29L29 5M35 59L59 35','M5 32L32 5L59 32L32 59ZM14 14H50V50H14Z','M7 48L3 15L20 26L32 3L44 26L61 15L57 48L32 61Z']
return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path stroke-width="1.4" d="'+marks[k]+'"/><path transform="translate('+(k?10:4)+' '+(k?10:4)+') scale('+(k?.69:.875)+')" d="'+paths[i]+'"/>'+Array.from({length:k+3},(_,j)=>'<path transform="rotate('+360*j/(k+3)+' 32 32)" d="M20 6L32 2L44 6M32 2V8"/>').join('')+'</svg>'}
function home(){
quit();view='home';spin=-.3;zoom=3.1;awake=false;chosen=Math.floor(Math.random()*10);if(!Heroes.ready(chosen))chosen=Heroes.NAMES.findIndex((_,i)=>Heroes.ready(i));if(chosen<0)chosen=homeHero;stageMap=Math.floor(Math.random()*4)
let r=R[chosen]
panel.innerHTML='<nav><small>━━　 Order of the Twenty Sigils　 ━━</small><h1>Skybound</h1><p>Magic duels　 /　 First to three</p><div class=langbar>'+Lang.picker()+'</div><label>Knight name</label><input id=username maxlength=16 placeholder="Enter a name"><div class=grid>'+btn('Practice vs AI','setup()','gold full')+btn('Create Private Room','online(1)')+btn('Join Private Room','joinDialog()')+btn('Survival Mode','survivalSetup()','full')+btn('Character Gallery','gallery(chosen)')+btn('Spellbook','spellbook()')+btn('Settings','settings()','full')+'</div><div class=load><i id=loading style="width:'+loaded*10+'%"></i></div></nav><footer><small>'+r.school+'</small><h2 style="color:'+r.color+'">'+r.name+'</h2><small>The '+r.title+'</small></footer>'
$('username').value=localStorage.knightName||'Guest'+Math.floor(100+Math.random()*900)
$('username').oninput=e=>localStorage.knightName=e.target.value
}
let homeHero=Math.floor(Math.random()*10)
function username(){return ($('username')?.value||localStorage.knightName||'Knight').replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,16)||'Knight'}
function survival(){location.href='Survival.html'} // the original valley game; it loads shared/rules.js and client/classic.js, so it has every knight
// Survival on the shared rules: any of the knights against endless waves
function survivalSetup(pick=practicePick){
if(view!='survival'){if($('username'))localStorage.knightName=username();quit();view='survival';awake=false;zoom=2.9;spin=-.25}
practicePick=pick;if(pick>=0)showcase(pick)
panel.innerHTML='<nav class=lobby><small>Endless waves</small><h2>Survival</h2><small>Choose your character</small>'+grid(pick,-1,false,'survivalSetup').replace('Random every round','Random every wave')+about(pick).replace('each round','each wave')+'<p class=about>Waves of AI knights grow stronger, with a boss every fifth wave: first the dragon Vharzul. Clearing a wave heals you 300 and lets you choose a power.</p>'+btn('Start','survive(practicePick)','gold')+btn('Fight the Dragon','survive(practicePick,5)')+btn('Classic Survival','survival()')+back()+'</nav>'}
function spellbook(){panel.innerHTML='<nav><small>Field manual</small><h2>Spellbook</h2><p>Every school fights exactly as it does in Survival Mode. Move with WASD and aim with the mouse. Shift dashes and sprints, X walks, Space jumps or rises, C descends. Right click or E casts your special: hold it to steer the cyclone or drag a puppet. For Chronis, right click stops time and E rewinds. Q hastens Time. If a rival catches you, click left as fast as you can to break free. Press V to see your knight\'s face, or hold the middle mouse button to look around.</p><p>Damage fills your sigil. Press R at 100% for a ten-second awakening. Tab shows match info. Esc opens settings.</p>'+R.map((r,i)=>'<button style="width:100%;padding:5px;color:'+r.color+'" onclick="gallery('+i+')">'+r.school+'　 /　'+r.name+'</button>').join('')+back()+'</nav>'}
function settings(){
document.exitPointerLock?.()
popup.innerHTML=card('<small>Skybound</small><h2>Settings</h2><p>Language　'+Lang.picker()+'</p><p>Controller aim speed　<input type=range min=.4 max=2.5 step=.1 value="'+(localStorage.skyPadSpeed||1)+'" oninput="localStorage.skyPadSpeed=this.value"></p><p>Music & effects　<input type=range min=0 max=1 step=.01 value="'+vol+'" oninput="localStorage.arenaVolume=vol=+this.value;SFX.setVolume(vol)"></p><p>Graphics</p>'+['Low','Medium','High','Ultra'].map((v,i)=>btn(v,'localStorage.skyQuality='+i+';localStorage.removeItem(\'skyDpr\');resize();settings()',grade==i?'on':'')).join('')+'<p>Camera shake　<input type=range min=0 max=1 step=.01 value="'+SFX.opts.motion+'" oninput="SFX.opts.motion=+this.value"></p><p>WASD · Move　 Shift · Dash and sprint　 Space · Jump<br>Click · Attack　 RMB or E · Special　 R · Awaken<br>V · See your face　 Middle mouse · Look around<br>Caught? Click left fast to break free</p><p class=padhelp>Controller<br>Left stick · Move　 Right stick · Aim　 RT · Attack　 LT · Special<br>RB · Dash　 A · Jump　 B · Descend　 Y · Awaken　 Start · Pause</p>'+btn('Close','state&&view==\'battle\'&&state.phase!=\'result\'?pauseMenu():popup.innerHTML=\'\'')+(state?btn('Leave match','home()'):''))
}
function joinDialog(code=''){popup.innerHTML=card('<small>Private room</small><h2>Join duel</h2><input id=code maxlength=6 placeholder="Room code">'+btn('Join','online(2,document.getElementById(\'code\').value)','gold')+back());$('code').value=code}
// Practice vs AI: choose a character or random, then a difficulty
let aiLevel=+localStorage.aiLevel||1
function setup(pick=practicePick){
if(view!='practice'){if($('username'))localStorage.knightName=username();quit();view='practice';awake=false;zoom=2.9;spin=-.25}
practicePick=pick;if(pick>=0)showcase(pick)
panel.innerHTML='<nav class=lobby><small>Offline duel</small><h2>Practice vs AI</h2><small>Choose your character</small>'+grid(pick,-1,false,'setup')+about(pick)+'<small>Difficulty</small><div class=levels>'+['Easy','Normal','Hard','Expert'].map((n,i)=>btn(n,'aiLevel=localStorage.aiLevel='+(i+1)+';setup()',aiLevel==i+1?'on':'')).join('')+'</div>'+btn('Start duel','practice(aiLevel,practicePick)','gold')+back()+'</nav>'}
function gallery(i){events=[];Heroes.load(i);stageMap=STAGE[i];
chosen=i;view='gallery';spin=-.25;zoom=2.9;awake=false;example=null;SFX.clear();let r=R[i]
panel.innerHTML='<nav><small>Archive　 /　 '+r.school+'</small><h2 style="color:'+r.color+'">'+r.name+'</h2><h3>The '+r.title+'</h3><p>'+r.bio+'</p><div class=picks>'+R.map((o,j)=>btn('<img src='+portraits[j]+' alt='+o.name+'>','gallery('+j+')',i==j?'on':'')).join('')+'</div><div class=stats>'+['Attack','Defense','Speed','Range','Control','Difficulty'].map((v,j)=>'<div>'+v+'　'+r.stats[j]+'/9</div>').join('')+'</div><small>Preview a technique</small><div class=moves>'+Duel.slots(i).map(k=>btn(icon(i,k)+label(i,k)+' · '+r.moves[k],'demo('+k+')')).join('')+'</div><p id=detail>Drag to rotate　 /　 Scroll to zoom</p>'+btn('Practice','setup('+i+')','gold')+btn('Awaken','toggleAwake()')+back()+'</nav>'}
function toggleAwake(){example=null;SFX.clear();awake=!awake;if(awake)SFX.event({type:'cast',k:4,i:chosen,id:0,x:0,y:0,z:0,n:0},0,()=>V(0,1,0));}
function demo(k){
SFX.clear();let g=Duel.game(['Preview','Target'],0,chosen);g.s.phase='fight';g.s.blocks.forEach(b=>b.x*=1.2);let p=g.s.p[0];p.u=100;p.x=p.z=0;p.yaw=spin
let q=g.s.p[1];q.hp=1e4;Object.assign(q,Duel.at(p,[4.4,7,9,8,7,3.4,9,7,7,8,9,5.5,8,9,9,9,7,9,9,10][chosen]));if(!Heroes.ready(q.i))q.i=Heroes.NAMES.findIndex((_,i)=>i!=chosen&&Heroes.ready(i));demoHold=k?[.1,2.2,.1,.1,.1,.1,.1,.1,1.6,.1,.1,.1,.1,.1,.1,.1,.1,.1,.1,.1][chosen]:[.1,1,1.15,.1,.1,1.1,.1,.1,1,.1,1,.1,1,.1,1,.1,1,1,.1,1][chosen];demoEnd=k==4?3:k?4.4:[1.6,2.2,2.4,1.8,2.2,2.2,1.8,1.8,2.2,1.8,2.4,1.8,2.2,2.2,2.4,2.2,2.2,2.2,2.2,2.4][chosen]
g.input(0,{cast:k,yaw:spin,range:Duel.dist(p,q),hold:k==0&&[1,2,5,8].includes(chosen),hold2:k==1});example=g;debt=0;awake=k==4
let [n,r,c,cd]=Duel.kit[chosen][k];$('detail').textContent=R[chosen].moves[k]+' · '+(n?n+' damage · ':'')+c+' MP'+(cd?' · '+cd+'s cooldown':'')}
// Character choice for private rooms, in the lobby and again after a match. -1 is random every round
function choose(m){return grid(m.picks[me],m.picks.filter((_,i)=>i!=me),m.playing?m.again[me]:m.players[me][1],'pick')}
function grid(mine,other,fixed,fn){other=[].concat(other)
return '<div class="picks choose">'+R.map((o,j)=>'<button '+(fixed||other.includes(j)?'disabled ':'')+'class="'+(j==mine?'on':other.includes(j)?'taken':'')+'" title="'+o.name+' · '+o.school+'" onclick="'+fn+'('+j+')"><img src='+portraits[j]+' alt="'+o.name+'"><span>'+(other.includes(j)?'Taken':o.name)+'</span></button>').join('')+'</div><button '+(fixed?'disabled ':'')+'class="random '+(mine<0?'on':'')+'" onclick="'+fn+'(-1)">Random every round</button>'}
function about(i){return '<p class=about>'+(i<0?'You get a different character each round.':'<b>'+R[i].name+'</b> · '+R[i].school+'<br>'+Duel.slots(i).map(k=>R[i].moves[k]).join(' · '))+'</p>'}
function showcase(i){if(chosen!=i){chosen=i;spin=-.25;Heroes.load(i)}stageMap=STAGE[i]}
function chosenName(i){return i>=0?R[i].name:'Random'}
function pick(i){send({action:'pick',pick:i})}
function pickDialog(){popup.innerHTML='<div class=card id=repick></div>';refreshPick()}
function refreshPick(){
if(!room)return
if($('repick'))$('repick').innerHTML='<small>Next match</small><h2>Choose your character</h2>'+choose(room)+'<br>'+btn('Done','popup.innerHTML=\'\'','gold')
if($('next'))$('next').textContent='Next match: '+room.players.map(([name],i)=>name+' · '+chosenName(room.picks[i])).join('　/　')}
const MODE_NAMES={'1v1':'1v1','2v2':'2v2',ffa3:'1v1v1',ffa4:'1v1v1v1'},LEVELS=['','Easy','Normal','Hard','Expert']
function lobby(m){
if(m.playing)return
let mine=m.picks?.[me]??-1;if(mine>=0)showcase(mine);zoom=2.9
let host=me==0,mode=m.mode||'1v1',size=m.size||2,bots=size-m.players.length,ready=m.players[me][1]
let seat=i=>{let p=m.players[i];return '<p class='+(i==me?'me':'')+'>'+(p?'<b>'+p[0]+'</b>'+(m.open?' · '+chosenName(m.picks[i]):'')+'<em>'+(p[2]===false?'Reconnecting':p[1]?'Ready':'Preparing')+'</em>':'')+'</p>'},ai=n=>'<p class=bot>'+n+' AI · '+LEVELS[m.level]+'<em>Joins at start</em></p>'
let seats=mode=='2v2'?[0,1].map(k=>{let ids=m.players.map((_,i)=>i).filter(i=>m.teams[i]==k);return '<div class=team><small>'+['Gold','Blue'][k]+' team</small>'+ids.map(seat).join('')+(ids.length<2?ai(2-ids.length):'')+'</div>'}).join('')
:m.players.map((_,i)=>seat(i)).join('')+(mode=='1v1'?(m.players.length<2?'<p>Waiting for opponent…</p>':''):bots?ai(bots):'')
let modes=m.open?'<small>Mode'+(host?'':'　 (the host chooses)')+'</small><div class=levels>'+Object.keys(MODE_NAMES).map(k=>'<button '+(host&&!ready&&({'1v1':2,'2v2':4,ffa3:3,ffa4:4})[k]>=m.players.length?'':'disabled ')+'class="'+(k==mode?'on':'')+'" onclick="send({action:\'mode\',mode:\''+k+'\'})">'+MODE_NAMES[k]+'</button>').join('')+'</div>'+(mode!='1v1'&&bots?'<small>AI level</small><div class=levels>'+[1,2,3,4].map(l=>'<button '+(host?'':'disabled ')+'class="'+(l==m.level?'on':'')+'" onclick="send({action:\'level\',level:'+l+'})">'+LEVELS[l]+'</button>').join('')+'</div>':''):''
panel.innerHTML='<nav class=lobby><small>Private room　 /　 '+MODE_NAMES[mode]+'</small><h2>'+m.room+'</h2>'+btn('Copy invitation','invite()')+'<br>'+modes+'<div class=seats>'+seats+'</div>'+(mode!='1v1'?'<small class=hint>Starts when everyone in the room is Ready</small><br>':'')+(mode=='2v2'&&!ready?btn('Switch team','send({action:\'team\'})')+'<br>':'')+(m.open?'<small>Choose your character</small>'+choose(m)+about(mine):'')+btn(ready?'Unready':'Ready','send({action:\'ready\'})','gold')+back()+'</nav>'}
async function invite(){let link=home_url()+'/?room='+session.code;try{await navigator.clipboard.writeText(link);note('Invitation copied')}catch{prompt('Copy invitation',link)}}
function result(s){
if(s.survival){let a=s.stats[0];panel.innerHTML=card('<small>Survival　 /　 '+Math.floor(s.elapsed/60)+'m '+Math.floor(s.elapsed%60)+'s</small><h2>Fell on wave '+s.wave+'</h2><p class=standings><b>'+s.kills+'</b>　knights defeated<br><b>'+(s.wave-1-(s.first||0))+'</b>　waves cleared</p><p>'+a.damage+' damage　 /　 '+a.ults+' awakenings　 /　 '+R[s.p[0].i].name+'</p>'+(s.perk?'<div class=owned>'+ownedPowers(s.perk)+'</div>':'')+btn('Try again','rematch()','gold')+btn('Change character','survivalSetup()')+back());return}
let w=s.winner,a=s.stats[me],N=s.p.length,teams=[...new Set(s.p.map(o=>o.team))]
let line=N==2?'<h3>'+s.names[0]+'　 '+s.score.join(' – ')+'　 '+s.names[1]+'</h3>':'<p class=standings>'+teams.sort((x,y)=>s.score[y]-s.score[x]).map(k=>'<b>'+s.score[k]+'</b>　'+teamName(s,k)).join('<br>')+'</p>'
panel.innerHTML=card('<small>Match complete　 /　 '+Math.floor(s.elapsed/60)+'m '+Math.floor(s.elapsed%60)+'s</small><h2>'+(w<0?'Draw':wins(s,w))+'</h2>'+line+'<p>'+a.damage+' dealt'+(N==2?'　 /　 '+s.stats[1-me].damage+' received':'')+'<br>'+a.hits+' hits　 /　 '+a.ults+' awakenings</p><p>'+a.played.map(i=>R[i].name).join('　·　')+'</p>'+(room?.open?'<p id=next></p>':'')+btn('Rematch','rematch()','gold')+(local?btn('Change character','setup()'):room?.open?btn('Change character','pickDialog()'):'')+back());refreshPick()}
function reel(s,step){
if(s.survival)return (s.p[1].dragon?'':'<div class=backdrop style="background-color:#04051a88"></div>')+'<div class="wavebanner'+(s.p[1].dragon?' low':'')+'"><small>'+(s.wave%5?'Survival':'Boss wave')+'</small><h1>'+(s.p[1].dragon?'The Dragon':'Wave '+s.wave)+'</h1><p>'+(s.p.length-1)+(s.p.length>2?' enemies':' enemy')+' · '+s.p.slice(1).map(o=>info(o).name).join(', ')+'</p></div>'
let order=lineup(s),N=order.length,split=s.p.filter(o=>o.team==s.p[me].team).length
return '<div class=backdrop style="background-color:#04051a'+(step<0?'00':'cc')+'"></div>'+(s.score.length==2?'<div class=vs style="left:'+split/N*100+'%">VS</div>':'')+order.map((j,n)=>{let p=s.p[j],i=step<0||s.pick?.[j]>=0?p.i:(step+5*j)%R.length,r=R[i];return '<div class="reel'+(N>2?' many':'')+'" style="left:'+(n+.5)/N*100+'%;--c:'+r.color+'">'+(step<0?'':'<img src='+portraits[i]+'>')+'<br><small>'+s.names[j]+'　 /　 '+r.school+'</small><h2>'+r.name+'</h2>'+(step<0&&N==2?r.moves.filter(Boolean).join(' · '):'')+'</div>'}).join('')}
// Team helpers. In 1v1 and free-for-all every knight is its own team
function teamName(s,k){return s.p.filter(o=>o.team==k).map(o=>s.names[o.id]).join(' & ')}
function wins(s,k){return teamName(s,k)+(s.p.filter(o=>o.team==k).length>1?' win':' wins')}
// screen order: you, your teammates, then everyone else by team
function lineup(s){let t=s.p[me].team;return [me,...s.p.filter(o=>o.id!=me&&o.team==t).map(o=>o.id),...s.p.filter(o=>o.team!=t).sort((a,b)=>a.team-b.team||a.id-b.id).map(o=>o.id)]}
function bars(s){
let p=s.p[me],r=R[p.i]
let side=id=>{let q=s.p[id],c=info(q);return '<div class=fighter style="--c:'+c.color+'"><img src='+face(q)+'><div><b>'+s.names[id]+'</b> <small>'+c.name+' · '+c.school+'</small><div class=health><span id=h'+id+'></span></div><div class=mana><span id=m'+id+'></span></div><small id=b'+id+'></small></div></div>'}
let N=s.p.length,t=p.team,mini=id=>{let q=s.p[id],c=info(q);return '<div class="mini'+(q.team==t?' ally':'')+'" style="--c:'+c.color+'"><img src='+face(q)+'><div><b>'+s.names[id]+'</b> <small>'+c.name+'</small><div class=health><span id=h'+id+'></span></div><div class=mana><span id=m'+id+'></span></div><small id=b'+id+'></small></div></div>'}
let tally=s.survival?'Wave '+s.wave+'<span id=foes></span>':N==2?s.score[t]+' – '+s.score[1-t]:s.score.length==2?'Your team '+s.score[t]+' – '+s.score[1-t]:'You '+s.score[t]+'　 Best rival '+Math.max(...s.score.filter((_,k)=>k!=t))
hud.innerHTML='<div class=duo>'+side(me)+'<div class=time><small>'+(s.survival?'':'Round '+s.round+'　 ')+tally+'</small><div id=timer></div></div>'+(N==2?side(1-me):'<div class=roster>'+lineup(s).slice(1).map(mini).join('')+'</div>')+'</div><div class=cross></div><div class=combo hidden></div><div class=struggle hidden><b>Click fast!</b><span></span><i><u id=grip></u></i></div><div class=looking hidden>Face view · V to return · wheel to zoom</div><div class=alert hidden></div><div class=middle></div>'+s.p.filter(o=>o.id!=me).map(o=>'<div class=tag data-id='+o.id+'></div>').join('')+'<div class=tray style="--c:'+r.color+'"><div class=slots>'+Duel.slots(p.i).map(k=>'<div class=slot>'+icon(p.i,k)+'<i id=cd'+k+'></i><strong>'+label(p.i,k)+'</strong><em>'+ (k==4?'ULT':Duel.kit[p.i][k][2]+' MP')+'</em></div>').join('')+'</div><div class=power><span id=ult></span></div><small id=charge></small></div><small id=perf style="position:absolute;bottom:3%;right:3%"></small><div id=matchinfo hidden></div>'}

