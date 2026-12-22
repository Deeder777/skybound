// One shooting sound per knight, made from code (no audio files), shared by the Arena and Classic Survival.
// ShotSound.make(i, length, sampleRate, variant) returns the samples of knight i's cast.
const ShotSound=(()=>{
const tau=Math.PI*2,{sin,exp,abs,min,max,random}=Math
const LEN=[.42,.5,.5,.6,.55,.5,.38,.55,.32,.5,.7,.32,.5,.5,.55,.6,.6,.55,.4,.6]
function make(i,len,rate,variant=0){
let x=new Float32Array(len),d=len/rate,ph=0,ph2=0,ph3=0,brown=0,lp=0,hp=0,last=0,peak=1e-4,k=1+variant*.045,hold=0,grain=0
const step=f=>{ph+=tau*f*k/rate;return ph},step2=f=>{ph2+=tau*f*k/rate;return ph2},step3=f=>{ph3+=tau*f*k/rate;return ph3}
for(let j=0;j<len;j++){
let t=j/rate,u=t/d,n=random()*2-1,v=0
brown=brown*.96+n*.2;lp+=(n-lp)*.25;let hi=n-lp
switch(i){
case 0:{ // Deeder: heavy blade whoosh with a metal ring
let w=sin(Math.PI*min(1,u*1.6))**2;v=brown*2.2*w+.5*sin(step(180-90*u))*exp(-7*u)+.25*(sin(step2(1240))+sin(step3(1873)))*exp(-5*u);break}
case 1:{ // Aeris: rising whistle of wind
let f=600+1400*u;v=lp*1.4*sin(Math.PI*u)+.45*sin(step(f+60*sin(t*40)))*sin(Math.PI*u)**2;break}
case 2:{ // Neris: water bloop and splash
v=.9*sin(step(900*exp(-9*u)+140))*exp(-6*u)+hi*.7*exp(-14*u)+.3*n*exp(-4*u)*abs(sin(t*80));break}
case 3:{ // Nox: low dark growl sinking
v=.8*sin(step(110-60*u+8*sin(t*30)))*sin(Math.PI*u)+.6*brown*sin(Math.PI*u)+.25*sin(step2(55))*exp(-2*u);break}
case 4:{ // Chronis: clock ticks into a bell
let tick=(t*24)%1<.06?n:0;v=tick*.9*(1-u)+.5*sin(step(1320))*exp(-6*u)+.3*sin(step2(1980))*exp(-8*u)+.2*sin(step3(660))*exp(-4*u);break}
case 5:{ // Ignis: fiery roar with crackles
let crack=random()<.012?n*3:0;v=brown*2.4*sin(Math.PI*min(1,u*1.3))+crack*(1-u)+.35*sin(step(70+40*u))*exp(-3*u);break}
case 6:{ // Volt: electric zap
let f=1800*exp(-5*u)+200,saw=((step(f)/tau)%1)*2-1;v=.7*saw*exp(-5*u)+.5*hi*(random()<.25?1:0)*exp(-6*u)+.2*sin(step2(60))*exp(-8*u);break}
case 7:{ // Lyra: warping space, phase sweep
let f=300+500*sin(Math.PI*u);v=.7*sin(step(f)+2*sin(step2(7)))*sin(Math.PI*u)+.35*sin(step3(f*1.5))*sin(Math.PI*u)**3;break}
case 8:{ // Silka: plucked string
v=(sin(step(880))+.5*sin(step2(1760))+.25*sin(step3(2640)))*exp(-9*u)+.6*hi*exp(-60*u);break}
case 9:{ // Lucent: glass chime
v=.5*sin(step(2093))*exp(-4*u)+.4*sin(step2(3136))*exp(-6*u)+.35*sin(step3(4699))*exp(-9*u)+.3*hi*exp(-40*u);break}
case 10:{ // Orin: deep gravity woom
let f=90*exp(-1.4*u)+28;v=1.1*sin(step(f))*sin(Math.PI*min(1,u*3))*(1-u*.6)+.35*sin(step2(f*2.01))*sin(Math.PI*u)+.15*brown;break}
case 11:{ // Rosalind: whip crack
let snap=u>.18&&u<.24?n*2.4:0;v=brown*1.6*sin(Math.PI*min(1,u/.2))*(u<.25?1:0)+snap+.4*hi*exp(-12*max(0,u-.2))*(u>.2?1:0);break}
case 12:{ // Mercia: liquid metal glide
v=.8*sin(step(400+500*u+60*sin(t*45)))*sin(Math.PI*u)+.3*sin(step2(1600+700*u))*sin(Math.PI*u)**3+.2*hi*exp(-20*u);break}
case 13:{ // Garrick: steel shing
v=.45*(sin(step(2480))+sin(step2(3720))+.6*sin(step3(5210)))*exp(-5*u)+.7*hi*sin(Math.PI*min(1,u*4))*exp(-5*u);break}
case 14:{ // Vespera: hiss with bubbles
let bub=sin(step(300+200*abs(sin(t*30))))*(abs(sin(t*25))**8);v=.7*hi*sin(Math.PI*u)+.5*bub*(1-u)+.2*brown;break}
case 15:{ // Kasim: grainy sand sweep
if(random()<.08)grain=n;grain*=.9;v=grain*1.6*sin(Math.PI*u)+.9*brown*sin(Math.PI*u);break}
case 16:{ // Celestine: crystal arpeggio
let note=[1568,1976,2349,3136][min(3,Math.floor(u*6))];v=.6*sin(step(note))*exp(-8*((u*6)%1))*(1-u*.5)+.25*sin(step2(note*2))*exp(-10*u)+.2*hi*exp(-30*u);break}
case 17:{ // Morwen: thick wet pulse
let beat=exp(-18*u)+.7*exp(-18*abs(u-.28))*(u>.2?1:0);v=1*sin(step(70+50*beat))*beat+.5*lp*beat+.3*sin(step2(140))*exp(-6*u);break}
case 18:{ // Ossian: hollow bone clack
let knock=t=>exp(-60*max(0,t))*(t>=0?1:0);v=.9*sin(step(520))*knock(u-0)+.8*sin(step2(400))*knock(u-.12)+.5*hi*(knock(u)+knock(u-.12));break}
case 19:{ // Astrea: sparkling rising pew
let f=500+1600*u**.7;v=.7*sin(step(f))*exp(-3*u)+.3*sin(step2(f*2.5))*exp(-5*u)+.35*hi*(random()<.05?1:0)*(1-u);break}
default:v=brown*sin(Math.PI*u)}
x[j]=v*min(1,j/40)*min(1,(len-j)/120);peak=max(peak,abs(x[j]))}
// even out loudness between knights: scale to the same average level, soft-limit the peaks
let e=0;for(let j=0;j<len;j++){x[j]/=peak;e+=x[j]*x[j]}
let g=.2/Math.sqrt(e/len+1e-9);for(let j=0;j<len;j++)x[j]=Math.tanh(x[j]*g*1.2)/1.2
return x}
return {make,LEN}
})()

// Victory dance music: three seconds of an original funk-style loop, 174 BPM. Stabs land on the moments the hands swap. Everything is synthesised.
function VictoryBeat(audio,out){
let t0=audio.currentTime+.02,b=.345,bus=audio.createGain(),shape=audio.createWaveShaper(),curve=new Float32Array(1025);for(let j=0;j<1025;j++)curve[j]=Math.tanh((j/512-1)*1.7)
shape.curve=curve;bus.gain.value=.9;bus.connect(shape);let end=audio.createGain();end.gain.setValueAtTime(1.5,t0);end.gain.setValueAtTime(1.5,t0+8.6*b);end.gain.linearRampToValueAtTime(0,t0+10*b);shape.connect(end).connect(out)
let tone=(type,f,at,len,v,{to,cut,slide=.6}={})=>{let o=audio.createOscillator(),g=audio.createGain(),t=t0+at*b;o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len*slide);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);let n=o;if(cut){let q=audio.createBiquadFilter();q.type='lowpass';q.Q.value=5;q.frequency.setValueAtTime(cut,t);q.frequency.exponentialRampToValueAtTime(cut*.25,t+len);n=o.connect(q)}n.connect(g).connect(bus);o.start(t);o.stop(t+len+.02)}
let noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.16),audio.sampleRate),x=noise.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=(Math.random()*2-1)*(1-j/x.length)**2.6
let hit=(at,f,v,q=.8)=>{let s=audio.createBufferSource(),k=audio.createBiquadFilter(),g=audio.createGain();s.buffer=noise;k.type='bandpass';k.frequency.value=f;k.Q.value=q;g.gain.value=v;s.connect(k).connect(g).connect(bus);s.start(t0+at*b)}
// syncopated kick, claps, shaker
for(let at of [0,1.5,2,3.5,4,5.5,6,7,8])tone('sine',165,at,.24,.95,{to:43,slide:.4})
for(let at of [1,3,5,6.5,7.5]){hit(at,1500,1.3);hit(at+.04,2300,.9)}
for(let k=0;k<18;k++)hit(k/2,8200,k%2?.42:.2,1.1)
// sliding bass, one bell riff that answers itself, and a stab on every swap
for(let [at,f,l] of [[0,55,.5],[1.5,55,.15],[2,65.41,.5],[3.5,65.41,.15],[4,73.42,.5],[5.5,65.41,.15],[6,82.41,.28],[7,73.42,.28],[8,55,.45]]){tone('sawtooth',f*2,at,l,.3,{cut:900});tone('sine',f,at,l,.5)}
for(let [at,f] of [[0,880],[.5,880],[1,1046.5],[1.75,783.99],[2.5,1318.5],[3,1174.7],[3.5,1046.5],[4,880],[4.5,1046.5],[5,1318.5],[5.5,1568],[6,1760],[6.5,1568],[7,1318.5],[7.5,1174.7],[8,880]]){tone('square',f/2,at,.13,.13);tone('triangle',f*.7405,at,.09,.12);tone('triangle',f,at,.2,.16)}
for(let at of [0,2,4,6,7,8])for(let f of [220,261.63,329.63])tone('sawtooth',f,at,at==8?.5:.16,.1,{cut:3200})
setTimeout(()=>end.disconnect(),4200)}

// The dragon's voice: layered saw growls and filtered noise, all synthesised. k is the sound, loud its level by distance.
function DragonSound(audio,out,k,loud=1){
let t0=audio.currentTime+.01,bus=audio.createGain(),comp=audio.createWaveShaper(),c=new Float32Array(513);for(let j=0;j<513;j++)c[j]=Math.tanh((j/256-1)*2.4);comp.curve=c;bus.connect(comp);let g=audio.createGain();g.gain.value=loud*.62;comp.connect(g).connect(out)
let len={roar:1.7,growl:.6,inhale:.65,fire:2.4,spit:.45,flap:.4,swing:.5,slam:1}[k]||.5
let env=(v,a,b)=>{let e=audio.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(v,t0+a);e.gain.setValueAtTime(v,t0+a+b);e.gain.exponentialRampToValueAtTime(.0001,t0+len);e.connect(bus);return e}
let noise=(f0,f1,q,v,a,b,type='bandpass')=>{let n=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),x=n.getChannelData(0);for(let j=0;j<x.length;j++)x[j]=Math.random()*2-1;let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=n;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+len);s.connect(f).connect(env(v,a,b));s.start(t0)}
let voice=(f0,f1,f2,v,a,b,rough)=>{for(let d of [1,1.013,.502]){let o=audio.createOscillator(),l=audio.createOscillator(),m=audio.createGain(),f=audio.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f0*d,t0);o.frequency.exponentialRampToValueAtTime(f1*d,t0+len*.25);o.frequency.exponentialRampToValueAtTime(f2*d,t0+len);l.frequency.value=rough*d;m.gain.value=f1*.2;l.connect(m).connect(o.frequency);f.type='lowpass';f.frequency.setValueAtTime(500,t0);f.frequency.exponentialRampToValueAtTime(1900,t0+len*.3);f.frequency.exponentialRampToValueAtTime(320,t0+len);o.connect(f).connect(env(v,a,b));o.start(t0);l.start(t0);o.stop(t0+len+.05);l.stop(t0+len+.05)}}
let thud=(f,v)=>{let o=audio.createOscillator();o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(26,t0+len*.7);o.connect(env(v,.005,.05));o.start(t0);o.stop(t0+len)}
if(k=='roar'){voice(95,178,58,.34,.12,.75,31);noise(700,260,.8,.55,.15,.7)}
else if(k=='growl'){voice(62,74,48,.3,.08,.2,23)}
else if(k=='inhale')noise(300,1500,1.4,.5,.45,.05)
else if(k=='fire'){noise(420,300,.5,1,.12,1.6);noise(110,80,.7,1.1,.1,1.7,'lowpass')}
else if(k=='spit'){noise(1300,220,.8,.9,.02,.05);thud(150,.6)}
else if(k=='flap')noise(240,90,.7,1,.1,.04,'lowpass')
else if(k=='swing')noise(260,900,1,.8,.18,.03)
else if(k=='slam'){thud(120,1.2);noise(500,70,.6,1.1,.01,.12,'lowpass')}
setTimeout(()=>g.disconnect(),(len+.4)*1000)}
