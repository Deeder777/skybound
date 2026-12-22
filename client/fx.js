// Arena effects and audio. The drawing and synthesis functions below are Survival's own, so every school
// looks and sounds the same in a duel; the second half drives them from network state and events.
const SFX=(()=>{
const T=THREE,C=c=>new T.Color(c),up=V(0,1,0),height=()=>0,path=()=>9,box=new T.BoxGeometry,gem=new T.OctahedronGeometry(1),disc=new T.CylinderGeometry(1,1,1,32),leaf=new T.IcosahedronGeometry(1,1),flat=new T.PlaneGeometry(1,1),sphere=new T.SphereGeometry(1,18,12),ring=new T.TorusGeometry(1,.035,5,40),mats={},mint=0x72ffe9,gold=0xe4ab50
const palette=['#ff244a','#9bffcb','#31cfff','#b174ff','#ffcf51','#ff6615','#8b9aff','#669aff','#ff77be','#b7ffff','#a77bff','#ff4f7a','#d8f6ff','#8fb0ff','#9be34c','#f0c070','#bff0ff','#ff2a4a','#e8e0c8','#ffe58a'],opts={motion:.58,flash:.72,blur:.4}
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),damp=(a,b,s,d)=>a+(b-a)*(1-Math.exp(-s*d)),rand=Math.random
let quality=2,time=0,sim=0,active=null,P=V(),yaw=0,mute=false,fx=[],particles=[],cursor=0,kindOfGround='stone',rewinding=0
const dummy=new T.Object3D()
function group(parent=scene,x=0,y=0,z=0){let g=new T.Group;parent.add(g);g.position.set(x,y,z);return g}
function obj(g,geo,c,x,y,z,a=1,b=a,d=a,lit=true){let k=c+':'+lit,m=mats[k]??=lit?new T.MeshLambertMaterial({color:c}):new T.MeshBasicMaterial({color:c});let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(a,b,d);g.add(o);return o}
function loop(g,c,x,y,z,r){let o=obj(g,ring,c,x,y,z,r,r,r,false);o.rotation.x=Math.PI/2;return o}
function tex(n,paint){let el=document.createElement('canvas');el.width=el.height=n;let ctx=el.getContext('2d');paint(ctx,n);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=1;return t}
function glow(parent,c,r,a=.6){let o=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:a}));parent.add(o);o.scale.set(r,r,1);return o}
function own(o){o.userData.fxMat=true;return o}
function teardown(o){o.parent?.remove(o);if(o.userData.echo){o.userData.echo.dispose();return}o.traverse(m=>{if(m.isSprite&&!m.userData.shared||m.userData.fxMat)m.material.dispose();if(m.userData.fxGeo)m.geometry.dispose()})}
function temp(o,d,fn){return effect(o,d,fn)}
function effect(o,d,fn){fx.push({o,d,t:0,fn});return o}
function stampGround(p,r,c,texture=halo,d=5,opacity=.68){
let geom=new T.PlaneGeometry(r*2,r*2,8,8),attr=geom.attributes.position
for(let j=0;j<attr.count;j++)attr.setZ(j,height(p.x+attr.getX(j),p.z-attr.getY(j))+.036)
let o=own(new T.Mesh(geom,new T.MeshBasicMaterial({map:texture,color:c,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));o.userData.fxGeo=true;o.rotation.x=-Math.PI/2;o.position.set(p.x,0,p.z);scene.add(o)
temp(o,d,t=>o.material.opacity=opacity*(1-smooth((t-.65)/.35)))}
function plume(p,c,r,life=.94){let o=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,opacity:.58,transparent:true,depthWrite:false}));scene.add(o);o.position.copy(p);let v=V(rand()-.5,1+rand()*2,rand()-.5);temp(o,life,t=>{o.position.copy(p).addScaledVector(v,t);o.scale.setScalar(r*(.52+t));o.material.opacity=.6*(1-t)})}
function trailMesh(parent,points,w,c,life=.24,normal=up,opacity=.94){
let geo=new T.BufferGeometry(),v=[],ix=[]
points.forEach((p,i)=>{let h=w*(.08+.92*sin(Math.PI*i/(points.length-1)));let n=i*2;for(let sign of [-1,1])v.push(...p.clone().addScaledVector(normal,h*sign).toArray());if(i)ix.push(n-2,n-1,n,n,n-1,n+1)})
geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix)
let o=own(new T.Mesh(geo,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,opacity,depthWrite:false})));o.userData.fxGeo=true;parent.add(o)
if(life)temp(o,life,t=>o.material.opacity=opacity*(1-smooth(t)));return o}
function beamFX(a,b,c,w=.06,life=.26){let points=[a,a.clone().lerp(b,.45),b],n=b.clone().sub(a).cross(cam.getWorldDirection(V())).normalize();if(n.length()<.1)n.copy(up);trailMesh(scene,points,w*2.5,c,life,n,.32);trailMesh(scene,points,w,0xffffff,life,n)}
function arc(p,c,r,flip=1){let a=active,src=a?.origin||p.clone().add(up),points=[src],dir=a?.dir||forward
for(let j=0;j<=28;j++){let x=(j/28-.5)*2.87*flip;points.push(p.clone().addScaledVector(dir.clone().applyAxisAngle(up,x),r).add(V(0,1.28+sin(x)*.89*flip,0)))}
let heavy=a?.i==0
trailMesh(scene,points,heavy?.54:.25,c,.34,up,.68);trailMesh(scene,points,heavy?.36:.107,heavy?0x130917:0xffedd6,.27);trailMesh(scene,points.map(q=>q.clone().addScaledVector(up,.23)),.04,0xffeaeb,.22)}
function bolt(p,q,c,branch=true){
let v=q.clone().sub(p),points=[p],n=clamp(Math.ceil(v.length()*3),5,24),r=Math.min(.83,.13+v.length()*.072)
for(let j=1;j<n;j++){let b=p.clone().lerp(q,j/n).add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(r));points.push(b);if(branch&&j%6==3)bolt(b,b.clone().addScaledVector(v,.17).add(V(rand()*2-1,.7,rand()*2-1)),c,false)}points.push(q)
let normal=v.clone().cross(cam.getWorldDirection(V())).normalize();if(normal.length()<.01)normal.copy(up)
trailMesh(scene,points,branch?.17:.068,0x6245ff,.25,normal,.49);trailMesh(scene,points,branch?.086:.032,0x80beff,.19,normal,.89);trailMesh(scene,points,branch?.037:.015,0xffffff,.135,normal)}
function flux(parent,kind,c,size){
let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tm:filmTime,tint:{value:C(c)},kind:{value:kind},fade:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
uniform float tm,kind,fade;uniform vec3 tint;varying vec2 v;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec2 p=v*2.-1.;float r=length(p),a=atan(p.y,p.x);float w=noise(p*5.-vec2(0.,tm*3.))*.65+noise(p*11.-vec2(tm,tm*6.))*.35;
float f=clamp(1.-r+.4*(w-.5),0.,1.);vec3 col=tint;
if(kind==5.){float h=v.y;float fire=1.-abs(p.x+(.5-w)*h*.74)-h*.87+(w-.5)*.79;f=smoothstep(.04,.29,fire)*smoothstep(0.,.12,h)*(1.-smoothstep(.7,1.,h));col=mix(vec3(.88,.075,.012),vec3(1.,.65,.02),smoothstep(.19,.65,fire));col=mix(col,vec3(1.,1.,.85),smoothstep(.58,.88,fire));}
else if(kind==7.){float spiral=sin(6.*a+r*19.-tm*5.+3.*w);col=mix(tint*.16,tint,.28+.26*spiral+.4*w)+smoothstep(.76,.9,r)*.58;f=(1.-smoothstep(.89,1.,r))*.86;}
else if(kind==3.){col=mix(vec3(.024,.003,.047),tint,smoothstep(.56,.8,r+w*.13));f=1.-smoothstep(.69,.93,r+w*.13);}
else{float s=sin(r*36.-tm*7.+w*5.);col=mix(tint,vec3(1.),smoothstep(.68,1.,s)*.83);f=(1.-smoothstep(.57,1.,r))*(.28+.27*s+.32*w);}
gl_FragColor=vec4(col,f*fade);}`})
let o=own(new T.Mesh(flat,mat));parent.add(o);o.scale.setScalar(size);return o}
function flareAt(p,i,r,life=.54){let o=flux(scene,i,palette[i],r);o.position.copy(p);return temp(o,life,t=>{o.quaternion.copy(cam.quaternion);o.scale.set(r*(.67+t*.6),r*(1+t*.5),1);o.material.uniforms.fade.value=1-smooth(t)})}
function pulse(p,c,r){let q=p.clone(),o=own(new T.Mesh(ring,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false})));scene.add(o);o.position.set(q.x,height(q.x,q.z)+.16,q.z);o.rotation.x=Math.PI/2
temp(o,.49,t=>{let radius=r*(1-(1-t)**3);o.scale.set(radius,radius,.4);o.material.opacity=(1-t)*.79;o.position.y+=0})
bend.value.set(q.x,q.z,Math.min(7,r),1)}
function spark(p,c,n=14,speed=4,size=.059,gateSpark=false){for(let j=0;j<n*[.3,.55,.8,1][quality];j++){let k=particles[cursor++%420];k.gateSpark=gateSpark;k.t=k.d=.25+rand()*.62;k.p.copy(p);k.v.set(rand()-.5,rand()*.98,rand()-.5).multiplyScalar(speed);k.c.set(c);k.size=size}}
function shine(p,c,r){let o=glow(scene,c,r,.79);o.position.copy(p);effect(o,.28,t=>o.material.opacity=opts.flash*.82*(1-t));light.color.set(c);light.position.copy(p).y+=.88;light.intensity=quality?opts.flash*r*6:0}
function energy(p,c,r){spark(p,c,26,5);shine(p,c,r*.88);let o=group();o.position.copy(p);o.position.y+=.105
for(let j=0;j<12;j++){let a=j*tau/12,m=obj(o,gem,c,sin(a)*r*.78,.02,cos(a)*r*.78,.075,.049,.26,false);m.rotation.y=a}
loop(o,c,0,0,0,r*.65);effect(o,.65,t=>{o.rotation.y=t*.82;o.scale.setScalar(1-.94*t*t)})}
function shatter(p){for(let j=0;j<13;j++){let a=tau*j/13,o=obj(scene,gem,j%2?0x93deff:0xd4fbff,p.x+sin(a)*2,p.y,p.z+cos(a)*2,.23,1,.23);o.rotation.z=.38*cos(a);o.rotation.x=.38*sin(a);effect(o,.86,t=>{o.scale.y=sin(t*3.14)*1.8;o.position.y=p.y+o.scale.y*.77})}energy(p,0x8edbff,4)}
function fragment(p,i,kind,dir,strength=1,big=false){
let mirror=kind=='glass',wooden=kind=='wood',stone=kind=='stone',w=kind=='water',type=rubbleTypes[mirror||w?2:wooden?1:0],k=type.items[type.next++%144]
let s=(big?.21:.04)+rand()*(big?.38:.082)
k.c.set(mirror?[0xffbafd,0x8aeaff,0xffefc2][Math.floor(rand()*3)]:w?0xc8faff:wooden?0x805031:stone?0x8a776a:kind=='grass'?0x638a33:0x9c7345)
k.p.copy(p);k.scale.set(s,wooden?s*.49:s*(mirror||w?1.9:.77),wooden?s*3:s*.59)
k.v.set(rand()*6-3,rand()*5+1+(i==1?4:0),rand()*6-3).addScaledVector(dir,2.8*strength)
k.armorSpray=false;k.t=k.life=big?5.6:w?.6:1.45;k.turn=0;k.bounces=0;k.kind=kind;k.i=i;k.big=big}
function scatterFrame(dt){
for(let {pool,items} of rubbleTypes){pool.count=0
for(let k of items){if(k.t<=0)continue;k.t-=dt;let {p,v,scale}=k
if(k.bounces<3){v.y-=18*dt;p.addScaledVector(v,dt);let h=height(p.x,p.z)+scale.x*.44
if(p.y<h&&v.y<0){p.y=h;v.y*=-.32;v.x*=.59;v.z*=.59;if(k.big&&!k.bounces)cue({i:k.i},k.kind,p,.34);k.bounces++}k.turn+=dt*(4+v.z)}
dummy.position.copy(p);dummy.rotation.set(k.turn,k.turn*.71,0);dummy.scale.copy(scale).multiplyScalar(smooth(k.t/k.life*3.33));dummy.updateMatrix();pool.setMatrixAt(pool.count,dummy.matrix);pool.setColorAt(pool.count++,k.c)}
if(pool.count){pool.instanceMatrix.needsUpdate=true;pool.instanceColor.needsUpdate=true}}}
function debris(p,i,kind,dir,n,big=false){for(let j=0;j<Math.ceil(n*[.25,.55,.78,1][quality]);j++)fragment(p,i,kind,dir,1,big)}
function tornado(q){let o=group();o.position.copy(q)
for(let j=0;j<9;j++){let pts=[];for(let k=0;k<88;k++){let y=k*.086,r=.58+y*.378+.18*sin(k*.15+j),a=j*2.4+y*1.85;pts.push(V(r*sin(a),y,r*cos(a)))}
trailMesh(o,pts,j%2?.17:.29,j%2?0xf1ffff:0x88ffcb,0,up,j%2?.68:.31)}
for(let j=0;j<45;j++){let y=rand()*7,r=.84+y*.41;obj(o,leaf,j%3?0x789743:0x776048,sin(j)*r,y,cos(j)*r,.176,.053,.11)}return o}
function soundBuffer(key,i,seconds,variant=0){
let name=[key,i,variant].join('/')
if(bank[name])return bank[name]
let rate=24000,len=Math.ceil(seconds*rate),b=audio.createBuffer(1,len,rate),x=b.getChannelData(0)
if(key=='shot'){x.set(ShotSound.make(i,len,rate,variant));return bank[name]=b}
let [f,g,h,dirt]=profiles[i],brown=0,last=0,r=1+variant*.037,metal=i==0||i==4||i==9||i==12||i==13||i==16||i==18,phase=0,peak=.001
for(let j=0;j<len;j++){
let t=j/rate,u=t/seconds,n=Math.random()*2-1;let dr=n-last;last=n;brown=brown*.958+n*.235
let a=t*tau*r,s=sin(a*f),m=sin(a*g)*.44+sin(a*h)*.21+sin(a*g*1.514)*.32
let v=0
switch(key){
case 'cloth':v=(n*.63+brown*.36)*sin(Math.PI*u)**2*(.62+.38*sin(a*59));break
case 'air':v=(brown*.8+n*(.13+.46*u))*sin(Math.PI*u)**1.8;break
case 'bass':v=sin(tau*(44*t+(1-Math.exp(-38*t))*(i===3?3:4.5)))*Math.exp(-6*u)+brown*.18*Math.exp(-11*u);break
case 'crack':v=(dr*.52+n*.32+m*.36)*Math.exp(-10*u)+brown*.7*Math.exp(-6*u);break
case 'fall':v=(n*.35+sin(a*(300+63*variant))*.37)*Math.pow(Math.max(0,sin(31*u+6*sin(14*u))),15)*Math.exp(-2*u);break
case 'loop':case 'swell':case 'ring':{
let env=key=='swell'?u*u:key=='ring'?Math.exp(-5*u):.67+.21*sin(a*2)
switch(i){
case 0:v=.47*m+.49*sin(a*f*1.49)+.69*brown;break
case 1:v=brown+.18*sin(a*537+3*sin(a*3))*(.5+.5*sin(a*4))+n*.087;break
case 2:v=.6*brown+.29*n+.45*sin(a*450+32*sin(a*4))*Math.pow(Math.max(0,sin(a*11)),5);break
case 3:v=.59*brown+.78*sin(a*49+2*sin(a*2))+.37*sin(a*78);break
case 4:v=.46*m+.29*s+dr*.74*Math.pow(Math.max(0,sin(a*5)),24);break
case 5:v=brown+.3*n+dr*(Math.random()<.024?2:0);break
case 6:v=.54*dr*Math.pow(Math.abs(sin(a*18)),4)+.29*sin(a*118+sin(a*120)*3)+n*.19;break
case 7:v=.35*brown+sin(a*91+2*sin(a*1.8))*.57+.45*sin(a*193)*sin(a*2);break
case 8:v=s+.42*m+.46*sin(a*f*2.013)*Math.exp(-3*u)+n*.26*Math.exp(-20*u);break
case 9:v=.58*m+.55*sin(a*786)+.32*sin(a*1761)+dr*.35*Math.exp(-11*u);break}
v*=env;break}
case 'contact':v=(brown*dirt*1.4+dr*.33+sin(a*f+2.2*sin(a*26))*.56)*Math.exp(-9*u)+m*(metal?.65:.21)*Math.exp(-4*u);break
case 'ambience':v=brown*(.45+.36*sin(a*.25))+.11*n;break}
x[j]=v*clamp(j/60)*clamp((len-j)/90);peak=Math.max(peak,Math.abs(x[j]))}
for(let j=0;j<len;j++)x[j]/=peak
return bank[name]=b}
function panVoice(o,p,rate=1,immediate=false){
let u=p.clone().sub(P),dist=u.length(),pan=clamp((u.x*cos(yaw)-u.z*sin(yaw))/Math.max(3,dist),-.94,.94),t=audio.currentTime
let speed=clamp((o.distance??dist)-dist,-2,2);o.distance=dist
let values=[[o.pan.pan,pan],[o.roll.gain,1/(1+.064*dist+.0013*dist*dist)],[o.lp.frequency,Math.max(780,o.cut/(1+dist*.052))],[o.src.playbackRate,o.rate*rate*(1+.061*speed)]]
for(let [param,v] of values)if(immediate)param.value=v;else param.setTargetAtTime(v,t,.047)}
function voice(i,key,p,vol,len,rate=1,delay=0,loop=false,cut=14500,reverse=false){
if(!master||mute||voices.size>=68)return
let src=audio.createBufferSource(),gain=audio.createGain(),lp=audio.createBiquadFilter(),pan=audio.createStereoPanner(),roll=audio.createGain(),t=audio.currentTime+delay
let variant=Math.floor(Math.random()*3),buffer=soundBuffer(key,i,len,variant)
if(reverse){let k='R'+key+i+variant;if(!bank[k]){let b=audio.createBuffer(1,buffer.length,buffer.sampleRate);b.copyToChannel(buffer.getChannelData(0).slice().reverse(),0);bank[k]=b}buffer=bank[k]}
src.buffer=buffer;src.loop=loop;gain.gain.value=vol
let o={src,gain,pan,lp,roll,cut,i,rate:rate*(.93+Math.random()*.14)};voices.add(o)
src.connect(lp).connect(gain).connect(pan).connect(roll);roll.connect(i==4?buses.effects:worldLP);roll.connect(echoSend)
panVoice(o,p,1,true);src.onended=()=>{for(let node of [src,gain,pan,lp,roll])node.disconnect();voices.delete(o)};src.start(t);return o}
function cue(a,k,p,loud=1){
if(!master||mute||!p)return
let i=a.i,t=audio.currentTime,key=i+k;if(t-(cues[key]??-10)<(k==='impact'?.035:.06))return;cues[key]=t
let rate=[.72,1.26,1.13,.61,.94,.8,1.61,.78,1.29,1.19,.58,1.1,1.5,.85,1,.7,1.4,.9,.66,1.3][i]
function play(key,v,d,r=1,delay=0,cut=14500,back=false){voice(i,key,p,v*loud,d,r,delay,false,cut,back)}
if(k==='start'){play('cloth',.20,.17,rate);play('ring',.102,.88,rate,0,4100,i===3);return}
if(k==='charge'){play('swell',.19,.24,rate,0,7200);return}
if(k==='release'){play('shot',.4,ShotSound.LEN[i],1,0,16000);play('air',.2,.31,rate,0,6800);play('ring',.21,.88,rate,0,8850,i===3||i===4&&a.right);if(i===6||i===8)play('crack',.17,.13,1.7);return}
if(k==='impact'||k==='full'){
play('contact',.46,.39,rate);play('bass',.42,.57,i==3?.78:1,i==3?.098:.012);play('ring',.28,.88,rate,.034)
play('fall',.14,.71,rate,.074);if([0,4,6,9].includes(i))play('crack',.29,.13,rate)
if(i===6){play('bass',.33,.57,.55,.31);play('air',.27,.31,.41,.35,1200)}
if(i===9||i===8)for(let j=1;j<=3;j++)play('ring',.13,.88,1+j*.19,j*.068)
if(i===2)play('fall',.22,.71,1.7,.23);return}
if(k==='tick'){play('crack',.4,.13,2.1);play('contact',.14,.39,1.7);return}
let wood=k==='wood',rock=k==='stone';play('fall',.32,.71,wood?.7:rock?.52:1.32);play('crack',.22,.13,wood?.73:rock?.52:1.21,0,wood?1400:5700)}
function clearVoices(){if(!master)return;for(let o of voices){o.gain.gain.cancelScheduledValues(audio.currentTime);o.gain.gain.setTargetAtTime(.0001,audio.currentTime,.009);o.src.stop(audio.currentTime+.045)}tails.clear();cues={}}
const halo=tex(128,(g,n)=>{let m=g.createRadialGradient(64,64,0,64,64,64);for(let [p,c] of [[0,'#fff'],[.2,'#ffffff99'],[.5,'#ffffff33'],[1,'#ffffff00']])m.addColorStop(p,c);g.fillStyle=m;g.fillRect(0,0,n,n)})
const bend={value:new T.Vector4()},filmTime={value:0},fractures=tex(256,g=>{g.translate(128,128);for(let i=0;i<13;i++){g.rotate(rand()*.94);g.strokeStyle='#fff';g.beginPath();g.moveTo(0,0);for(let j=1;j<9;j++)g.lineTo(j*13,rand()*23-11);g.lineWidth=rand()*3+.7;g.stroke()}})
const light=new T.PointLight(0xffffff,0,9,1.7);scene.add(light)
const pool=new T.InstancedMesh(gem,new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}),420);pool.count=0;pool.frustumCulled=false;scene.add(pool)
for(let i=0;i<420;i++)particles.push({p:V(),v:V(),c:C(0xffffff),t:-1})
const rubbleTypes=[leaf,box,gem].map((geometry,j)=>{
let pool=new T.InstancedMesh(geometry,j==2?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),144)
pool.frustumCulled=false;pool.count=0;pool.castShadow=j!=2;scene.add(pool)
return {pool,next:0,items:Array.from({length:144},()=>({p:V(),v:V(),scale:V(),c:C(0),t:0}))}})
let buses={},bank={},voices=new Set(),tails=new Map(),cues={},echoSend,worldLP,compress,worldGain,audio,master
const profiles=[
[104,490,1620,.76],[183,280,1060,.29],[245,715,1820,.42],[68,148,630,.81],[369,897,3420,.23],
[81,330,1900,.85],[146,970,4100,.57],[124,367,778,.47],[294,1175,2112,.22],[523,1367,5330,.26],
[55,110,420,.9],[220,660,1760,.4],[440,1320,3960,.2],[98,392,2200,.6],[180,540,1200,.5],
[90,270,900,.8],[520,1560,4680,.2],[130,390,1170,.5],[76,228,1600,.7],[392,784,2350,.25]]

function remove(list,e){let j=list.indexOf(e);if(j<0)return;teardown(e.o);list.splice(j,1)}
function line(a,b,c,w=.09){let o=obj(scene,box,c,0,0,0,w,w,a.distanceTo(b),false);o.position.lerpVectors(a,b,.5);o.lookAt(b);effect(o,.24,t=>o.scale.x=o.scale.y=w*(1-t))}
// ---- audio graph (same buses, reverb and voices as Survival)
let volume=.36
function music(){
if(!audio)audio=new AudioContext;audio.resume();if(master)return
master=audio.createGain();master.gain.value=volume*1.9;compress=audio.createDynamicsCompressor();compress.threshold.value=-17;compress.knee.value=12;compress.ratio.value=7;compress.attack.value=.004;compress.release.value=.18;compress.connect(master).connect(audio.destination)
for(let [n,v] of [['music',.42],['effects',.84],['ambience',.4]]){let g=buses[n]=audio.createGain();g.gain.value=v;g.connect(compress)}
worldLP=audio.createBiquadFilter();worldLP.frequency.value=18000;worldGain=audio.createGain();worldLP.connect(worldGain).connect(buses.effects)
let reverb=audio.createConvolver(),imp=audio.createBuffer(2,Math.floor(audio.sampleRate*1.2),audio.sampleRate)
for(let ch=0;ch<2;ch++){let x=imp.getChannelData(ch);for(let j=0;j<x.length;j++)x[j]=(Math.random()*2-1)*(1-j/x.length)**3.8*(j<780?0:1)}
reverb.buffer=imp;echoSend=audio.createGain();echoSend.gain.value=.19;echoSend.connect(reverb).connect(buses.effects)
let breeze=audio.createBufferSource(),gain=audio.createGain(),lp=audio.createBiquadFilter();lp.frequency.value=980;gain.gain.value=.18;breeze.buffer=soundBuffer('ambience',1,4);breeze.loop=true;breeze.connect(lp).connect(gain).connect(buses.ambience);breeze.start()}
function setVolume(v){volume=v;if(master)master.gain.setTargetAtTime(v*1.9,audio.currentTime,.03)}
// ---- impacts
let lens=0,rippleAt=V(),kick=V(),kickClock=0,stop=0,shake=0
function ground(p,i,strength,dir){p=p.clone();p.y=.07;impact({i,c:palette[i],dir,origin:p.clone().add(up)},p,'ground',strength)}
function impact(a,pos,kind,strength=.6){
let p=pos.clone(),i=a.i,c=palette[i],dir=a.dir||V(0,0,1)
if(kind==='ground'){p.y=.07;kind=i===2?'water':kindOfGround}
if(kind!=='enemy'){debris(p,i,kind,dir,9);if(kind!=='water')plume(p.clone(),0xb69d7f,2.4)
stampGround(p,1.4+strength*1.4,i===2?0x315f73:0x351f24,i===0||i===3||kind=='stone'?fractures:halo,6)
bend.value.set(p.x,p.z,4,1)}
if(i===2){pulse(p,c,3);plume(p.clone(),0xddf9ff,3);debris(p,i,'water',dir,16)}
if(i===5){flareAt(p,i,1.7+strength*2);plume(p.clone().add(up),0x322533,2.6)}
if(i===3){flareAt(p,i,2.5);debris(p,i,'stone',dir,6)}
if(i===6)bolt(p.clone().add(V(.44,2,0)),p,c)
if(i===9||i===4)debris(p,i,'glass',dir,12)
if(i===8&&a.origin)beamFX(a.origin,p,c,.02)
if(i===0||i===7)flareAt(p,i===0?3:7,1.65,.32)
if(i===1)plume(p.clone(),0xd1faff,3)
spark(p,c,18+strength*14,5);shine(p,c,1.7+strength*2);cue(a,'impact',p,strength);if(kind!='enemy')cue(a,kind,p,.48)
lens=.37;rippleAt.copy(p)}
function feedback(q,strength,finish){if(q.distanceTo(P)>32)return;stop=Math.max(stop,finish?.096:strength>.8?.065:strength>.54?.043:.025);kick.copy(q).sub(P);kick.y=0;kick.normalize().multiplyScalar(-.14*strength);kick.y=.075*strength;kickClock=.29}
function heave(p){debris(p.clone(),5,'stone',V(0,.6,0),17);plume(p.clone(),0x2a2433,4,1.7)}
// ---- casts
const at=(p,y=0)=>V(p.x,(p.y||0)+y,p.z),flat3=t=>V(Math.sin(t),0,Math.cos(t))
let trails=Array.from({length:8},()=>[]),hidden=Array(8).fill(0),swings=Array(8).fill(1)
function cast(e,tip){
let alt=e.k==3,a=active={i:e.i,right:e.k==1||alt,c:palette[e.i],power:e.w,combo:e.n,dir:flat3(e.t),origin:tip,goal:V(e.ax,(e.ay||0)+.02,e.az),p:at(e)}
let {i,c,dir}=a,p=a.p,o=a.origin.clone(),b=a.goal.clone(),high=b.clone();high.y=(e.ay||0)+(e.l?1.35:1);cue(a,'release',o)
if(!a.right&&i===9)cue(a,'impact',b,.48)
spark(o,c,19);shine(o,c,1.9);lens=.21;rippleAt.copy(o)
if(i===0)debris(o,i,'stone',dir,7)
if(i===9||a.right&&(i===1||i===7||i===8&&e.l))beamFX(o,high,c,.041)
if(i===2){flareAt(o,2,2);debris(o,i,'water',dir,16)}
if(i===3)flareAt(o,3,2.1)
if(i===4){if(alt)rewinding=.76;debris(o,i,'glass',dir,13)}
if(i===5)flareAt(o,i,1.64+e.n*.7)
if(i===6&&a.right)bolt(o,high,c)
if(i===9)debris(o,i,'glass',dir,14)
if(i===10)flareAt(o,3,1.6)
if(i===12)debris(o,12,'water',dir,8)
if(i===13)debris(o,9,'glass',dir,6)
if(i===14)plume(o.clone(),0x4f8a26,1.4,.6)
if(i===15)arc(p.clone().addScaledVector(dir,1.2),c,2.6,e.n%2?1:-1)
if(i===17)spark(o,0xff2a4a,10,3)
if(i===18)debris(o,0,'stone',dir,4)
if(i===19)flareAt(o,5,1.2,.3)
let flip=e.n%2?1:-1
if(a.right){energy(o,c,1.8);cue(a,'impact',o,.54)
switch(i){
case 1:pulse(p,c,3);break
case 2:pulse(p,c,4);break
case 3:shake=.2;break
case 4:if(!alt){if(e.f){shatter(b);pulse(b,c,5)}else pulse(p,c,25);break}
{let h=trails[e.id];for(let j=1;j<h.length;j+=5)line(h[j-1],h[Math.min(j+4,h.length-1)],c,.18);trails[e.id]=[];pulse(b,c,5);break}
case 6:bolt(o,p.clone().add(V(0,20,0)),c);break
case 7:pulse(p,c,2);spark(p.clone().add(up),c,80);spark(b,c,80);hidden[e.id]=.28;break
case 8:pulse(p,c,4);break
case 10:pulse(b,c,4.5);flareAt(b.clone().add(up),3,3,.5);break
case 11:pulse(b,c,3);break
case 12:energy(p.clone().add(up),'#e9f6ff',2.2);break
case 13:shake=.25;debris(p,0,'stone',dir,10);break
case 15:pulse(b,c,4.5);break
case 16:pulse(b,c,2.5);break
case 18:pulse(p,c,3);cue({i:18},'stone',p);break
case 19:pulse(b,c,3.8);break
case 14:pulse(b,c,4.5);for(let j=0;j<5;j++)plume(b.clone().add(V((rand()-.5)*4,.4,(rand()-.5)*4)),0x4f8a26,3,1.2);break
case 9:for(let s of [-1,1])debris(p.clone().addScaledVector(V(dir.z,0,-dir.x),3*s).add(up),9,'glass',dir,22);break}
}else switch(i){
case 0:arc(p.clone().addScaledVector(dir,1.65),0xff466a,4.6,flip);ground(p.clone().addScaledVector(dir,4.6),0,.83,dir);shake=.12;break
case 3:shake=.1;beamFX(o,o.clone().addScaledVector(dir,52),c,.043,.32);break
case 1:arc(p.clone().addScaledVector(dir,.4),c,1.7,flip);break
case 5:arc(p.clone().addScaledVector(dir,1.55),c,2.1,flip);if(e.n===2)shake=.28;break
case 11:arc(p.clone().addScaledVector(dir,1.2),c,4.2,flip);spark(p.clone().addScaledVector(dir,5).add(up),0x6fbf5a,10,3);break
case 9:{let side=V(dir.z,0,-dir.x);for(let s of e.c?[0,-1,1]:[0]){let h=p.clone().addScaledVector(side,3*s);arc(h,c,2);if(e.l)beamFX(s?h.clone().add(up):o,high,c,.085)}break}}
active=null}
function awaken(e,tip){let c=palette[e.i],p=at(e),a={i:e.i,c};cue(a,'charge',p);energy(p.clone(),c,2.2);for(let j=0;j<10;j++)later(j*.045,()=>spark(p.clone().add(V(rand()*3-1.5,.1,rand()*3-1.5)),c,4,3.4,.06))
later(.5,()=>{cue(a,'full',p,1.2);cue(a,'release',p);shake=.5;lens=.6;rippleAt.copy(p).add(up);pulse(p,c,9);pulse(p,'#ffffff',5);{let a=cam.getWorldDirection(V());a.y=0;a.normalize();for(let j=0;j<2;j++)flareAt(p.clone().addScaledVector(a,1.5).add(V(0,1.1+j*.8,0)),[0,3].includes(e.i)?3:e.i==5?5:e.i,4.2-j,.8)}for(let j=0;j<16;j++){let g=j*tau/16,d=V(sin(g),0,cos(g));trailMesh(scene,[p.clone().addScaledVector(d,1.1).add(V(0,.15,0)),p.clone().addScaledVector(d,2.6).add(V(0,.5,0)),p.clone().addScaledVector(d,4.4).add(V(0,.1,0))],.06,c,.5,up,.8)};debris(p,e.i,[2].includes(e.i)?'water':[4,7,9].includes(e.i)?'glass':'stone',V(0,1,0),22);stampGround(p,4.2,0x2a1c2c,fractures,7)
// pillar of light
let o=group(scene,p.x,0,p.z);for(let j=0;j<3;j++){let m=own(new T.Mesh(disc,new T.MeshBasicMaterial({color:j==2?'#ffffff':c,transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide})));m.scale.set(1.7-j*.45,26,1.7-j*.45);m.position.y=13;o.add(m)}
effect(o,1.15,t=>{let w=sin(Math.PI*Math.min(1,t*1.5+.08));o.scale.set(Math.max(.02,w*(1-t*.4)),1,Math.max(.02,w*(1-t*.4)));o.children.forEach(m=>m.material.opacity=.13*(1-t))})
if(e.i==6)for(let j=0;j<6;j++)bolt(p.clone().add(V(rand()*5-2.5,13,rand()*5-2.5)),p.clone().add(V(rand()*4-2,0,rand()*4-2)),palette[6])
if(e.i==5)heave(p)})}
let queue=[];const later=(d,f)=>queue.push({d,f})
function event(e,me,tip,other){
let c=palette[e.i],p=at(e)
switch(e.type){
case 'start':cue({i:e.i},'start',tip(e.id));break
case 'cast':if(e.k===5){pulse(p,mint,2);cue({i:1},'release',p,.5);ghostTrail(e.id,c);break}
if(e.k===4){awaken(e);break}
if(e.k===2){pulse(p,gold,3);cue({i:4},'full',p);break}
cast(e,tip(e.id));break
case 'burst':if(e.kind=='miasma'){if(rand()<.4)plume(p.clone().add(up),0x4f8a26,3,1);break}
pulse(p,c,e.n);if(e.kind=='well'){spark(p.clone().add(V(0,2,0)),c,12,4);debris(p,0,'stone',V(0,-1,0),3);break}
if(e.kind=='briar'){thorns(p,e.n,palette[11]);debris(p,1,'grass',V(0,1,0),10);cue({i:11},'impact',p,.6);break}
if(e.kind=='blade'){thorns(p,e.n,0xdfe8f6,true);impact({i:13,dir:flat3(e.t)},p,'ground',.9);break}
if(e.kind=='drop'){spark(p.clone().add(V(0,.2,0)),palette[12],8,3,.06);debris(p,12,'water',V(0,1,0),5);break}
if(e.kind=='garden'){stampGround(p,e.n,0xff4f7a,halo,3,.5);for(let j=0;j<24;j++)later(j*.03,()=>spark(p.clone().add(V((rand()-.5)*e.n*1.6,.3,(rand()-.5)*e.n*1.6)),j%2?0xff4f7a:0x6fbf5a,3,2.4,.07));break}
if(e.kind=='bloom'){shake=.3;stampGround(p,e.n,0x4f8a26,halo,4,.55);for(let j=0;j<18;j++){let a=j*tau/18;later(j*.02,()=>plume(p.clone().add(V(sin(a)*e.n*.55,.5,cos(a)*e.n*.55)),0x6fbf3a,4,1.6))}break}
if(e.kind=='prism'){thorns(p,e.n,0xcff6ff,true);debris(p.clone().add(up),9,'glass',V(0,1,0),12);cue({i:16},'glass',p);break}
if(e.kind=='bones'){thorns(p,e.n,0xe8e0c8,true);debris(p,0,'stone',V(0,1,0),5);break}
if(e.kind=='meteor'){shake=.4;impact({i:e.i,dir:flat3(e.t)},p,'ground',e.i==5?.5:1);flareAt(p.clone().add(up),5,4,.5);debris(p,5,'stone',V(0,1,0),e.i==5?6:16,e.i!=5);break}
if(e.kind=='quicksand'){plume(p.clone().add(V(0,.3,0)),0xc49a5a,3,.8);break}
if(e.kind=='moon'){shake=.4;lens=.4;rippleAt.copy(p).add(up);stampGround(p,e.n,0x8a0a1e,halo,4,.55);for(let j=0;j<16;j++)later(j*.03,()=>spark(p.clone().add(V((rand()-.5)*e.n*1.4,6,(rand()-.5)*e.n*1.4)),0xff2a4a,4,-5,.08));break}
if(e.kind=='tomb'){shake=.6;rippleAt.copy(p).add(up);for(let j=0;j<10;j++)plume(p.clone().add(V((rand()-.5)*6,.5+rand()*2,(rand()-.5)*6)),0xc49a5a,5,1.6);debris(p,0,'stone',V(0,1,0),20,true);break}
if(e.kind=='hole'){shake=.6;lens=.5;rippleAt.copy(p).add(up);flareAt(p.clone().add(up),3,6,.6);pulse(p,'#ffffff',6);debris(p,0,'stone',V(0,1,0),24,true);break}
if(e.kind=='ember'){plume(p.clone(),0x322533,3);impact({i:5,dir:flat3(e.t)},p,'ground',e.w)}else if(e.kind=='rend'){flareAt(p.clone().add(V(0,1.2,0)),7,3.2,.34);spark(p.clone().add(up),c,26,6);impact({i:7,dir:flat3(e.t)},p,'ground',.54)}else if(e.g)ground(p,e.i,e.w,flat3(e.t));else if(e.kind=='fire')flareAt(p.clone().add(up),5,3);if(e.i===5&&e.w>=1)heave(p);break
case 'hit':{let d=flat3(e.t),q=p.clone().add(V(0,e.big?1.9:1.36,0)).addScaledVector(d,e.big?-1.9:-.61);if(e.n+e.absorb>=9.5){impact({i:e.i,c,dir:d,origin:tip(e.from??1-e.id)},q,'enemy',e.w);feedback(q,e.w,e.dead)}else spark(q,c,5,3);break}
case 'impact':impact({i:e.i,dir:flat3(e.t)},p,e.kind,e.w);break
case 'struggle':spark(p.clone().add(up),'#ffffff',5,3,.05);break
case 'phoenix':{shake=.5;lens=.5;rippleAt.copy(p).add(up);pulse(p,0xffb04a,6);energy(p.clone().add(up),palette[5],3);for(let j=0;j<14;j++){let a=j*tau/14;later(j*.02,()=>flareAt(p.clone().add(V(sin(a)*1.6,.6+j*.12,cos(a)*1.6)),5,2.4,.6))}cue({i:5},'impact',p);cue({i:9},'full',p);break}
case 'escape':cue({i:9},'impact',p);cue({i:1},'release',p);pulse(p,'#ffffff',4);energy(p.clone().add(up),c,2.4);debris(p.clone().add(up),9,'glass',V(0,1,0),16);if(e.id==me)lens=.5;break
case 'resist':pulse(p,'#ffffff',2);flareAt(p.clone().add(up),9,2,.35);break
case 'dispel':for(let j of [-1,1])line(p.clone().add(V(.8*j,.8,0)),p.clone().add(V(-.8*j,-.8,0)),0xff2a4c,.05);debris(p,0,'stone',flat3(e.yaw),8);cue({i:0},'stone',p);spark(p,0xff4c56,28);pulse(p,0xff577b,1.4);break
case 'snare':line(at(other(e.id),1),p,0xff93da,.06);pulse(p,0xff87dc,1.4);spark(p,0xff93da,16);cue({i:8},'impact',p,.5);break
case 'pact':pulse(p,palette[17],3);flareAt(p.clone().add(up),3,2.6,.5);spark(p.clone().add(up),palette[17],30,4);cue({i:17},'impact',p);break
case 'reflect':cue({i:9},'glass',p);debris(p,9,'glass',flat3(e.yaw),9);pulse(p,0xcafaff,1.3);flareAt(p,9,1.6,.3);break
case 'transit':pulse(p,0x88cdff,2);cue({i:7},'release',p);break
case 'closed':break
case 'stormEnd':cue({i:1},'impact',p);pulse(p,palette[1],3);break
case 'fling':cue({i:8},'release',p);line(V(e.sx,1.5,e.sz),V(e.x,1,e.z),palette[8],.042);break
case 'arc':if(e.sy){flareAt(p.clone().add(V(0,.4,0)),6,3,.3);cue({i:6},'impact',p,.8)}bolt(V(e.sx,e.sy||1.2,e.sz),p.clone().add(V(0,1.4,0)),palette[6]);break
case 'break':{let d=flat3(e.t),m=p.clone();m.y=1.4;cue({i:e.i},'stone',m);cue({i:e.i},'impact',m,.8);debris(m,e.i,'stone',d,20,true);for(let j=0;j<5;j++){let q=m.clone().add(V(rand()*2-1,rand()*1.6-.6,rand()*2-1));plume(q,e.i===5?0x30272b:0xbba98b,3.4,1.5);if(e.i===5)flareAt(q,5,2.6,1.6);if(e.i===2)debris(q,2,'water',d,6);if(e.i===6)bolt(q,m,palette[6])}if(e.i===3)beamFX(m.clone().add(V(-d.z*3,0,d.x*3)),m.clone().add(V(d.z*3,0,-d.x*3)),palette[3],.17);stampGround(p,3.2,e.i==2?0x294968:0x261c18,halo,12);shake=Math.max(shake,.16)}
}}
// ---- persistent spell visuals keyed by the simulation's ids
let live=new Map()
function keep(key,make){let v=live.get(key);if(!v){v={o:make()};live.set(key,v)}v.used=true;return v}
function crescent(i=3){let o=group(),pts=[];for(let j=-9;j<=9;j++)pts.push(V(j*3*.16,j*.16*3*.16,1-j*j*.019));trailMesh(o,pts,.52,palette[i],0);trailMesh(o,pts.map(k=>k.clone().add(V(0,0,-.06))),.38,i==3?0x0b0116:0x6a4a20,0);let f=flux(o,3,palette[i],3.6);if(i!=3)f.visible=false;f.position.z=.2;f.material.uniforms.fade.value=.55;return o}
function dart(s){let o=group(),c=palette[s.i],w=s.r||.16;if(s.kind=='glass'){obj(o,gem,0xcafaff,0,0,0,.29,.29,.62,false);obj(o,ring,0x63ecff,0,0,0,.38,.38,.38,false);glow(o,0x63ecff,1.9);return o}
if(s.kind=='fireball'){obj(o,sphere,0xffe27a,0,0,0,.42,.42,.42,false);obj(o,leaf,0xff7a1c,0,0,-.12,.62,.62,.7,false);glow(o,0xff5a12,4.2,.85);return o}
if(s.kind=='gale'){let q=[];for(let j=-8;j<=8;j++)q.push(V(j*.13,j*.03,.55-j*j*.012));trailMesh(o,q,.2,c,0);trailMesh(o,q.map(k=>k.clone().add(V(0,.02,-.05))),.07,0xffffff,0);glow(o,c,1.5,.5);return o}
if(s.kind=='needle'){obj(o,gem,0xffffff,0,0,0,.035,.035,.62,false);obj(o,gem,c,0,0,-.5,.07,.07,.16,false);glow(o,c,.9,.6);return o}
if(s.kind=='orb'){obj(o,sphere,0x120822,0,0,0,.3,.3,.3,false);let k=obj(o,ring,c,0,0,0,.46,.46,.46,false);o.userData.spin=k;glow(o,c,2.2,.7);return o}
if(s.kind=='drop'){obj(o,sphere,0xeaf8ff,0,0,0,.11,.11,.19,false);glow(o,'#9ff6ff',.9,.6);return o}
if(s.kind=='lance'){obj(o,gem,0x6a778c,0,0,-.2,.05,.05,1.2,false);obj(o,gem,0xf2f6ff,0,0,.75,.1,.03,.42,false);glow(o,c,1.4,.6);return o}
if(s.kind=='dart'){obj(o,gem,0xd8ffc0,0,0,0,.045,.045,.4,false);obj(o,sphere,c,0,0,-.3,.07,.07,.07,false);glow(o,c,1,.65);return o}
if(s.kind=='shard'){obj(o,gem,0xe8fbff,0,0,0,.08,.08,.36,false);glow(o,c,.9,.55);return o}
if(s.kind=='blood'){obj(o,gem,0x8a0a1e,0,0,0,.09,.09,.7,false);obj(o,sphere,0xff2a4a,0,0,.3,.1,.1,.1,false);glow(o,c,1.4,.75);return o}
if(s.kind=='bone'){obj(o,box,0xe8e0c8,0,0,0,.06,.06,1.1,false);obj(o,gem,0xffffff,0,0,.6,.1,.04,.3,false);glow(o,'#6affd0',1,.4);return o}
if(s.kind=='star'){let k=group(o);for(let a of [0,Math.PI/2])obj(k,gem,0xfff4c0,0,0,0,.26,.08,.26,false).rotation.y=a;o.userData.spin=k;glow(o,c,1.8,.8);return o}
if(s.kind=='hand'){let h=group(o);obj(h,gem,0xffe9a0,0,0,.42,.13,.05,.62,false);obj(h,box,gold,0,0,-.22,.075,.05,.55,false);obj(h,ring,0xffe9a0,0,0,-.5,.17,.17,.5,false).rotation.x=Math.PI/2;glow(o,0xffd24a,1.5,.6);o.userData.spin=h;return o}
obj(o,gem,c,0,0,0,w,w,s.i===2?1.3:.76,false);obj(o,gem,0xf2ffff,0,0,.34,w*.75,w*.75,.62,false);glow(o,c,s.i===2?1.1+(s.w||.5):1.58,.85);return o}
function gate(g,j){let c=j?0xffad58:0x84c8ff,o=group(scene,g.x,1.54,g.z);o.rotation.y=g.yaw||0;let sp=group(o);for(let k=0;k<3;k++)obj(sp,ring,c,0,0,0,1.17+k*.08,1.54,.9,false);for(let k=0;k<10;k++)obj(sp,gem,c,sin(k*.628)*1.45,cos(k*.628)*1.78,0,.08,.13,.08,false);let m=flux(o,7,c,2.66);m.scale.y=3.2;o.userData.spin=sp;pulse(V(g.x,0,g.z),c,2);return o}
function thorns(p,r,c,steel=false){let o=group(scene,p.x,0,p.z);for(let j=0;j<(steel?7:11);j++){let a=j*2.4,d=j?rand()*r*.8:0,k=obj(o,gem,j%3||steel?c:0x4f8a2a,sin(a)*d,0,cos(a)*d,steel?.12:.09,steel?1.4:.9,steel?.12:.09,false);k.rotation.set((rand()-.5)*.6,rand()*3,(rand()-.5)*.6)}effect(o,.8,t=>{let h=t<.2?t/.2:1-smooth((t-.45)/.55);o.scale.set(1,Math.max(.01,h)*(steel?1.6:1.1),1)})}
function fire(z){let o=group(scene,z.x,0,z.z),small=z.size<3,n=small?[2,3,4,4][quality]:[6,9,12,14][quality],w=small?z.size*.62:4;for(let j=0;j<n;j++){let f=flux(o,5,palette[5],small?.85:1.87);f.position.set(sin(j*2.4)*rand()*w,small?.42:.9,cos(j*2.4)*rand()*w);f.rotation.y=j*2.4}return o}
const wardMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:C('#36bfff')}},vertexShader:'varying float rim;void main(){vec4 p=modelViewMatrix*vec4(position,1.);rim=pow(max(0.,1.-abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)))),2.);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 tint;varying float rim;void main(){gl_FragColor=vec4(tint,.6*rim+.028);}'})
const silverMat=wardMat.clone();silverMat.uniforms.tint.value=C('#e6f4ff') // Mercia's liquid shell
const dialTex=tex(512,g=>{g.translate(256,256);g.strokeStyle='#ffcc54';g.fillStyle='#ffe8a7';g.lineWidth=4;for(let r of [116,128,199,244]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}g.font='bold 29px Georgia';g.textAlign='center';for(let j=0;j<60;j++){g.fillRect(-1.5,-198,3,j%5?10:18);if(j%5==0)g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-206);g.rotate(tau/60)}for(let j=0;j<8;j++){g.strokeRect(-78,-78,156,156);g.rotate(Math.PI/16)}})
function clockface(){let o=group(),d=own(new T.Mesh(flat,new T.MeshBasicMaterial({map:dialTex,side:T.DoubleSide,transparent:true,depthWrite:false})));for(let j=0;j<12;j++){let a=j*tau/12;obj(o,box,0xffdb6d,sin(a)*2,.07,cos(a)*2,.09,.08,.37,false).rotation.y=a}loop(o,0xffdc71,0,.08,0,2.4);d.scale.setScalar(6.7);d.rotation.x=-Math.PI/2;d.position.y=.17;o.add(d);let n=group(o);obj(n,box,gold,0,.19,-1.04,.054,.039,2.14,false);o.userData.needle=n;return o}
let ghosts=new Map(),ghostN=0
function ghostTrail(id,c,life=.29,a=.5){let h=heroes[id];if(!h||h.dragon||quality<1)return;let list=ghosts.get(h)||[];ghosts.set(h,list);let g=list.find(k=>!k.busy);if(!g){if(list.length>=4)return;g=Heroes.ghost(h,c,a);list.push(g)}
g.busy=true;g.own.ghost.value.set(c);g.copyPose();g.root.position.copy(h.root.position);g.root.rotation.copy(h.root.rotation);scene.add(g.root);let o=new T.Group;scene.add(o);effect(o,life,t=>{g.own.ghostA.value=a*(1-t);if(t>=1){g.busy=false;g.root.removeFromParent()}})}
let heroes=[],timer=0,ghostAt=0,tickAt=0,gray=0,moving=0
function frame(dt,s,render,models_,me,now){
time+=dt;sim+=dt;filmTime.value+=dt;rewinding-=dt;lens-=dt;shake=Math.max(0,shake-dt);stop=Math.max(0,stop-dt);kickClock=Math.max(0,kickClock-dt);bend.value.w=Math.max(0,bend.value.w-dt*2);heroes=models_
P.copy(at(render[me]));hidden=hidden.map(v=>Math.max(0,v-dt))
for(let q of [...queue])if((q.d-=dt)<=0){queue.splice(queue.indexOf(q),1);q.f()}
for(let v of live.values())v.used=false
let pulseNow=sim>timer;if(pulseNow)timer=sim+.066
let frozen=render.some(p=>p.buff.stun)
for(let p of render){
let id=p.id,q=p.puppet?render[p.puppet.v]:render.find(o=>o.team!=p.team&&o.buff.stun&&o.stunBy==id)||render.find(o=>o.team!=p.team)||p,b=p.buff,pos=at(p),core=at(p,1),h=heroes[id],key=id+':',face=flat3(p.yaw)
trails[id].push(core.clone());if(trails[id].length>240)trails[id].shift()
if(p.pending||p.charge){let tipP=h.tip(),c=palette[p.i];light.position.copy(tipP);light.color.set(c);light.intensity=opts.flash*(2+(p.charge||0)*16)
if(pulseNow){for(let j=0;j<5;j++){let k=particles[cursor++%420],v=V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(p.charge>=1?3:1.6);k.gateSpark=false;k.p.copy(tipP).add(v);k.v.copy(v).multiplyScalar(-4.3);k.v.y+=.63;k.t=k.d=.234;k.size=p.charge>=1?.093:.048;k.c.set(c)}}
if(p.charge>=1&&!p.full){let v=keep(key+'full',()=>group());if(!v.done){v.done=1;cue({i:2},'full',tipP);energy(tipP,palette[2],1.4)}}}
if(p.storm){let v=keep(key+'storm',()=>{let o=tornado(V(p.storm.x,0,p.storm.z));return o});v.o.position.lerp(V(p.storm.x,0,p.storm.z),Math.min(1,dt*18));v.o.rotation.y+=dt*6;bend.value.set(v.o.position.x,v.o.position.z,6,-1)
spark(v.o.position.clone().add(V(sin(time*13),1,cos(time*13))),mint,3,5);if(pulseNow){let u=v.o.position.clone().add(V(sin(sim*8)*1.2,.34,cos(sim*8)*1.2));plume(u,0xc5dac6,2,.52)}}
if(p.puppet&&pulseNow){let end=at(q,1),hands=h.hands();for(let j=-1;j<=1;j++){let a=hands[j==1?1:0],pts=[];for(let k=0;k<=14;k++){let t=k/14,w=a.clone().lerp(end,t);w.y+=sin(t*3.14)*(.2+j*.48)+sin(time*30+t*21)*.043;w.x+=j*t*.32;pts.push(w)}trailMesh(scene,pts,.026,0xff9bdd,.117);spark(pts[Math.floor(time*26)%14],0xffb1ef,2,.17,.054)}}
if(b.armor){let v=keep(key+'ward'+(p.i===12?'m':''),()=>{let o=new T.Mesh(sphere,p.i===12?silverMat:wardMat);scene.add(o);return o});v.o.position.copy(core);v.o.scale.set(1.08,1.34,1.08);if(pulseNow)flareAt(core.clone(),p.i===12?9:2,2.5,.27)}
if((p.charge||b.armor&&p.i!==12)&&pulseNow)for(let j=0;j<2;j++){let pts=[];for(let k=0;k<=24;k++){let t=k/24,g=sim*5+j*Math.PI+t*5;pts.push(pos.clone().add(V(sin(g)*.84,.29+t*1.45,cos(g)*.84)))}trailMesh(scene,pts,.08,j?0x8fffff:0x328bff,.176,up,.61)}
if(p.poison?.fire&&pulseNow){flareAt(core.clone().add(V((rand()-.5)*.6,(rand()-.5)*.8,(rand()-.5)*.6)),5,p.big?2.6:1.1,.3);spark(core.clone(),palette[5],2,2,.05)}
else if(p.poison&&pulseNow){spark(core.clone().add(V((rand()-.5)*.8,.3,(rand()-.5)*.8)),palette[14],2,1.4,.06);if(rand()<.2)plume(core.clone(),0x3f7a1e,1.4,.6)}
if(b.ground||b.slow){let v=keep(key+'pin',()=>{let o=group(),l=loop(o,b.ground?palette[10]:palette[11],0,.06,0,1);l.scale.set(1.1,1.1,.5);return o});v.o.position.copy(pos);v.o.rotation.y+=dt*3}
if(b.web&&pulseNow)for(let j=0;j<2;j++){let pts=[];for(let k=0;k<=16;k++){let t=k/16,g=t*9+j*Math.PI+sim;pts.push(pos.clone().add(V(sin(g)*.5,t*1.1,cos(g)*.5)))}trailMesh(scene,pts,.04,j?0x6fbf5a:0xff4f7a,.12)}
if(b.iron&&pulseNow)flareAt(core.clone(),9,1.4,.2)
if(b.pact&&pulseNow){spark(core.clone(),palette[17],3,1.8,.06);if(rand()<.3)flareAt(core.clone(),3,1.2,.25)}
if(b.cage){let v=keep(key+'cage',()=>{let o=group();for(let j=0;j<8;j++){let k=obj(o,box,0xe8e0c8,sin(j*tau/8)*.9,1.1,cos(j*tau/8)*.9,.06,2.2,.06,false);k.rotation.set(cos(j*tau/8)*.25,0,-sin(j*tau/8)*.25)}return o});v.o.position.copy(pos);v.o.rotation.y+=dt*.8}
if(p.rush&&sim>ghostAt){ghostAt=sim+.04;ghostTrail(id,palette[13],.3,.42)}
if(p.hole){let sand=p.hole.sand,c=palette[p.i],v=keep(key+'hole',()=>{let o=group();if(!sand)obj(o,sphere,0x05010c,0,1.6,0,1.4,1.4,1.4,false);for(let j=0;j<3;j++){let l=loop(o,j==1?'#ffffff':c,0,sand?.4+j*.9:1.6,0,2+j*.6);l.rotation.x=sand?Math.PI/2:.4+j*.7}let f=flux(o,7,c,9);f.position.y=.1;f.rotation.x=-Math.PI/2;return o});v.o.position.set(p.hole.x,0,p.hole.z);v.o.rotation.y+=dt*4;bend.value.set(p.hole.x,p.hole.z,9,-1);if(pulseNow){spark(V(p.hole.x+(rand()-.5)*20,1.5,p.hole.z+(rand()-.5)*20),c,2,-6,.08);if(sand)plume(V(p.hole.x+(rand()-.5)*8,.5+rand()*2,p.hole.z+(rand()-.5)*8),0xc49a5a,3,.7)}}
if(b.null&&pulseNow)flareAt(pos.clone().add(V(1.4*sin(sim*6),1,1.4*cos(sim*6))),3,.97,.36)
if(b.null){let v=keep(key+'null',()=>{let o=group();let r=loop(o,0xff3756,0,.12,0,6);r.scale.set(6,6,.6);return o});v.o.position.copy(pos);v.o.rotation.y+=dt*.6}
if(b.fate&&pulseNow)for(let n=0;n<3;n++){let pts=[];for(let j=0;j<48;j++){let a=tau*j/47;pts.push(pos.clone().add(V(1.3*sin(a),1+.69*sin(3*a+sim*5+n*tau/3),1.3*cos(a))))}trailMesh(scene,pts,.024,0xff90da,.17)}
if(b.volt&&pulseNow){let hs=h.hands();if(rand()<.75)bolt(hs[1],pos.clone().add(V(rand()*3-1.5,.12,rand()*3-1.5)),palette[6]);bolt(hs[0],hs[1],palette[6])}
if(b.fly&&pulseNow)plume(pos.clone().add(V(sin(sim*8)*1.2,.1,cos(sim*8)*1.2)),0xc5dac6,2,.52)
if(p.i===5&&pulseNow&&(p.pending||b.strike||b.awake))for(let w of h.hands())flareAt(w,5,.56,.155)
if((b.fast||b.dash||b.volt&&Math.hypot(p.dx,p.dz)>3||rewinding>0&&p.i===4)&&sim>ghostAt){ghostAt=sim+(b.dash?.045:.12);ghostTrail(id,b.fast||rewinding>0&&p.i===4?'#ffcf51':palette[p.i],.3,.42)}
if(b.fast||p.i===4&&q.buff.stun){let v=keep(key+'clock',clockface);v.o.position.copy(pos);v.o.rotation.y+=dt*(q.buff.stun?-.5:6);v.o.userData.needle.rotation.y=q.buff.stun?-.3:sim*4;if(pulseNow)spark(core,gold,3,2);if(sim>tickAt){cue({i:4},'tick',pos,.46);tickAt=sim+.48}}
if(b.copies){for(let j of [-1,1]){let v=keep(key+'copy'+j,()=>{let g=Heroes.ghost(h,'#87faff',.5);scene.add(g.root);g.root.userData.ghost=g;return g.root}),g=v.o.userData.ghost;g.copyPose();v.o.position.copy(h.root.position).add(V(face.z*3*j,0,-face.x*3*j));v.o.rotation.copy(h.root.rotation);v.o.scale.multiplyScalar(clamp((8-b.copies)*3,.01,1))}if(pulseNow&&rand()>.45)debris(core.clone().add(V(rand()*2-1,0,rand()*2-1)),9,'glass',face,2)}
p.gates.forEach((g,j)=>{let v=keep(key+'gate'+g.x.toFixed(2)+g.z.toFixed(2)+j,()=>gate(g,j));v.o.userData.spin.rotation.z+=dt*1.8;if(pulseNow)spark(V(g.x,1.54,g.z).add(V(sin(time*8)*1.3,cos(time*8)*1.62,0)),0xffe7a7,3,1.3,.059,true)})
if(b.awake&&pulseNow){spark(pos.clone().add(V(rand()*1.4-.7,.2,rand()*1.4-.7)),palette[p.i],2,2.4,.05);if(p.i===6&&rand()<.25)bolt(core,pos.clone().add(V(rand()*2-1,0,rand()*2-1)),palette[6]);if(p.i===5&&rand()<.5)flareAt(pos.clone().add(V(rand()-.5,.3,rand()-.5)),5,.9,.3)}
}
let late=Math.min(.1,now)                                                          // seconds since the snapshot
for(let o of s.shots){
let still=s.p[o.id].buff.stun,v=keep('shot'+o.u+o.kind,()=>{let m=o.kind=='rift'?crescent():o.kind=='dune'?crescent(15):dart(o);m.position.set(o.x,o.y,o.z);return m}),t=still?0:late,tgt
if(o.kind=='rift'||o.kind=='dune'){let dune=o.kind=='dune',l=o.l+(o.spd||52/.57)*t;tgt=V(o.ox+Math.sin(o.t)*l,(o.y||0)+1.3,o.oz+Math.cos(o.t)*l);v.o.rotation.y=o.t;v.o.scale.setScalar(dune?.9:1.15);if(dune)tgt.y=.7;if(sim>(v.puff||0)){v.puff=sim+.06;plume(tgt.clone(),dune?0xc49a5a:0x320a47,dune?2.6:1.9,.49)}}
else{tgt=V(o.x+o.vx*t,o.y+o.vy*t,o.z+o.vz*t);v.o.lookAt(tgt.clone().add(V(o.vx,o.vy,o.vz)))
if(v.o.userData.spin)v.o.userData.spin.rotation.y+=dt*26
if(!v.last)v.last=tgt.clone();else if(sim>(v.next||0)){if(v.last.distanceTo(tgt)>.2&&v.last.distanceTo(tgt)<7){if(o.kind=='bolt')bolt(v.last,tgt,palette[6]);else if(o.kind=='orb')plume(tgt.clone(),0x2a1645,1.6,.45);else if(o.kind=='gale'||o.kind=='needle'||o.kind=='hand'||o.kind=='drop'||o.kind=='dart'||o.kind=='shard'||o.kind=='blood'||o.kind=='star')trailMesh(scene,[v.last.clone(),v.last.clone().lerp(tgt,.5),tgt.clone()],o.kind=='needle'?.02:.07,palette[o.i],.16,up,.6);else beamFX(v.last,tgt,palette[o.i],.104,.16)}v.last.copy(tgt);v.next=sim+.048}spark(tgt,palette[o.i],1,.7,.083)}
v.o.position.copy(tgt)}
for(let z of s.zones){
if(z.kind=='ember'){let v=keep('z'+z.u,()=>{let o=group();obj(o,sphere,0xffce64,0,0,0,.31,.31,.31,false);glow(o,0xff710e,2);return o}),t=clamp(1-(z.delay-late)/.52);v.o.position.set(z.sx+(z.x-z.sx)*t,1+sin(t*3.14)*1.7-.9*t,z.sz+(z.z-z.sz)*t);spark(v.o.position,0xff6d22,3,1.6,.095)}
else if(z.kind=='rend'){let v=keep('z'+z.u,()=>{let o=group(scene,z.x,0,z.z);o.rotation.y=z.yaw||0;let f=flux(o,7,palette[7],1);f.position.y=1.4;f.rotation.z=.5;let l=loop(o,palette[7],0,.12,0,z.size);l.scale.set(z.size,z.size,.5);o.userData.f=f;return o}),k=clamp(1-(z.delay-late)/.24);v.o.userData.f.scale.set(.25+k*1.5,.4+k*3.4,1)}
else if(z.kind=='well'){let v=keep('z'+z.u,()=>{let o=group(scene,z.x,0,z.z),d=own(new T.Mesh(disc,new T.MeshBasicMaterial({color:0x0c0418,transparent:true,opacity:.55,depthWrite:false})));d.scale.set(z.size,.04,z.size);d.position.y=.04;o.add(d);for(let j=0;j<3;j++){let l=loop(o,palette[10],0,.1+.3*j,0,z.size*(1-.22*j));l.scale.set(z.size*(1-.22*j),z.size*(1-.22*j),.7)}let f=flux(o,3,palette[10],z.size*1.6);f.rotation.x=-Math.PI/2;f.position.y=.08;return o});v.o.rotation.y-=dt*1.6;if(pulseNow&&rand()<.5)spark(V(z.x+(rand()-.5)*z.size,2.6,z.z+(rand()-.5)*z.size),palette[10],2,2,.07)}
else if(z.kind=='quicksand'){let v=keep('z'+z.u,()=>{let o=group(scene,z.x,0,z.z),d=own(new T.Mesh(disc,new T.MeshBasicMaterial({color:0x8a6a3a,transparent:true,opacity:.6,depthWrite:false})));d.scale.set(z.size,.04,z.size);d.position.y=.04;o.add(d);let f=flux(o,7,palette[15],z.size*1.8);f.rotation.x=-Math.PI/2;f.position.y=.08;return o});v.o.rotation.y+=dt*2.4;if(pulseNow&&rand()<.5)plume(V(z.x+(rand()-.5)*z.size,.3,z.z+(rand()-.5)*z.size),0xc49a5a,2,.8)}
else if(z.kind=='meteor'){let v=keep('z'+z.u,()=>{let o=group();obj(o,leaf,0x5a3a2a,0,0,0,.9,.9,.9);glow(o,palette[19],4,.8);let r=group(scene,z.x,0,z.z),l=loop(r,palette[19],0,.08,0,z.size);l.scale.set(z.size,z.size,.6);o.userData.ring=r;return o}),t=clamp(1-(z.delay-late)/.7);v.o.position.set(z.sx+(z.x-z.sx)*t,1+16*(1-t),z.sz+(z.z-z.sz)*t);v.o.rotation.x+=dt*4;if(pulseNow)plume(v.o.position.clone(),0xffb050,2.4,.5);v.o.userData.ring.userData.keep=1;keep('zr'+z.u,()=>v.o.userData.ring)}
else if(z.kind=='miasma'){let v=keep('z'+z.u,()=>{let o=group(scene,z.x,0,z.z),l=loop(o,palette[14],0,.1,0,z.size);l.scale.set(z.size,z.size,.6);return o});if(pulseNow)for(let j=0;j<2;j++)plume(V(z.x+(rand()-.5)*z.size*1.4,.3+rand(),z.z+(rand()-.5)*z.size*1.4),j?0x5aa02a:0x2e5a1a,2.8,1.1)}
else if(z.kind=='drop'){let v=keep('z'+z.u,()=>{let o=group();obj(o,sphere,0xeaf8ff,0,0,0,.16,.22,.16,false);glow(o,'#9ff6ff',1,.6);return o}),t=clamp(1-(z.delay-late)/.5);v.o.position.set(z.x,.2+11*(1-t),z.z)}
else if(['briar','blade','strike','garden','bloom','prism','bones','moon','dive'].includes(z.kind)){let v=keep('z'+z.u,()=>{let o=group(scene,z.x,0,z.z),l=loop(o,palette[z.i],0,.08,0,z.size);l.scale.set(z.size,z.size,.6);return o});v.o.scale.setScalar(.6+.4*sin(time*14)**2)}
else{let v=keep('z'+z.u,()=>fire(z));v.o.scale.y=.8+.4*sin(time*47)*.3;v.o.children.forEach(f=>f.quaternion.setFromAxisAngle(up,Math.atan2(cam.position.x-z.x,cam.position.z-z.z)));let r=keep('zr'+z.u,()=>{let o=group(scene,z.x,0,z.z);let l=loop(o,palette[5],0,.1,0,z.size);l.scale.set(z.size,z.size,.7);return o});r.o.rotation.y+=dt}}
for(let [k,v] of live)if(!v.used){if(/copy/.test(k)){let g=v.o.userData.ghost;debris(v.o.position.clone().add(up),9,'glass',V(0,0,1),21);cue({i:9},'impact',v.o.position);g.dispose()}else{if(/gate/.test(k))pulse(v.o.position,0x84c8ff,1.5);v.o.material===wardMat?v.o.removeFromParent():teardown(v.o)}live.delete(k)}
for(let e of [...fx]){e.t+=dt;e.fn(Math.min(1,e.t/e.d));if(e.t>=e.d)remove(fx,e)}
scatterFrame(dt);pool.count=0;light.intensity*=Math.exp(-9*dt)
for(let k of particles){if(k.t<=0)continue;k.t-=dt;k.p.addScaledVector(k.v,rewinding>0?-dt:dt);k.v.y-=dt*6;dummy.position.copy(k.p);dummy.rotation.set(time*2,time*3,0);let r=k.size*clamp(k.t/k.d);dummy.scale.set(r,r*2.2,r);dummy.updateMatrix();pool.setMatrixAt(pool.count,dummy.matrix);pool.setColorAt(pool.count++,k.c)}
pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true
gray=frozen?1:0;moving=Math.hypot(render[me].dx||0,render[me].dz||0);swirl=render.some(p=>p.storm||p.buff.null);prism=render.some(p=>[7,9].includes(p.i)&&(p.buff.strike||p.buff.copies))?1:0
sounds(s,render,frozen)}
let swirl=false,prism=0
function sounds(s,render,frozen){
if(!master)return;let now=audio.currentTime,on=new Set()
worldLP.frequency.setTargetAtTime(frozen?410:17300,now,.116);worldGain.gain.setTargetAtTime(frozen?.135:1,now,.09)
let sustain=(n,i,p,vol,speed=1)=>{on.add(n);let o=tails.get(n);if(!o){o=voice(i,'loop',p,.0001,1.26,speed,0,true,8000);if(!o)return;tails.set(n,o)}o.gain.gain.setTargetAtTime(vol,now,.073);panVoice(o,p,frozen&&i!=4?.52:1)}
if(s.phase=='fight')for(let p of render){let b=p.buff,k=p.id,q=at(p,1)
if(p.charge)sustain('charge'+k,2,q,.09+p.charge*.28,.86+p.charge*.58);if(p.storm)sustain('roar'+k,1,V(p.storm.x,1,p.storm.z),.44,.62);if(b.fly)sustain('fly'+k,1,q,.15,.96);if(b.armor)sustain('armor'+k,2,q,.046,.65);if(p.puppet)sustain('str'+k,8,at(render[p.puppet.v]),.119);if(b.volt)sustain('volt'+k,6,q,.109);if(b.fate)sustain('fate'+k,8,q,.048,.61);if(b.null)sustain('null'+k,0,q,.105,.58);p.gates.forEach((g,j)=>sustain('gate'+k+j,7,V(g.x,1,g.z),.092))}
for(let o of s.shots.slice(0,4))sustain('shot'+o.u,o.i,V(o.x,1,o.z),.14,1.53);for(let z of s.zones)if(z.kind=='fire')sustain('fire'+z.u,5,V(z.x,.5,z.z),.22)
for(let [n,o] of tails)if(!on.has(n)){o.gain.gain.setTargetAtTime(.0001,now,.034);o.src.stop(now+.16);tails.delete(n)}}
function clear(){for(let e of [...fx])remove(fx,e);for(let v of live.values()){let g=v.o.userData?.ghost;if(g)g.dispose();else if(v.o.material===wardMat)v.o.removeFromParent();else teardown(v.o)}live.clear();for(let l of ghosts.values())for(let g of l){g.busy=false;g.root.removeFromParent()}queue=[];trails=Array.from({length:8},()=>[]);hidden=Array(8).fill(0);particles.forEach(k=>k.t=-1);pool.count=0;for(let r of rubbleTypes){r.pool.count=0;r.items.forEach(k=>k.t=0)}light.intensity=0;gray=lens=stop=shake=kickClock=rewinding=0;U.gray.value=0;for(let o of tails.values())try{o.src.stop()}catch{}tails.clear()}
// ---- Survival's screen pass: stopped time drains colour, impacts ripple, speed streaks
let buffer,postCam=new T.OrthographicCamera(-1,1,1,-1,0,1),postScene=new T.Scene()
const U={src:{value:null},center:{value:new T.Vector2()},intensity:{value:0},tm:filmTime,blur:{value:0},gray:{value:0},prism:{value:0}}
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
uniform sampler2D src;uniform vec2 center;uniform float intensity,tm,blur,gray,prism;varying vec2 v;
void main(){vec2 delta=v-center;float r=length(delta);vec2 shift=normalize(delta+.0001)*sin(r*98.-tm*21.)*.006*intensity*(1.-smoothstep(.025,.25,r));vec2 u=v+shift;
vec3 c=texture2D(src,u).rgb;
vec2 b=(u-.5)*blur*.025;c=mix(c,(texture2D(src,u+b).rgb+texture2D(src,u-b).rgb)*.5,clamp(blur,0.,.7));
c.r=mix(c.r,texture2D(src,u+shift).r,prism);
c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.04,1.,.92),gray);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`})))
function display(dt,plain){
U.gray.value=damp(U.gray.value,gray?.69:0,8,dt);U.blur.value=(quality>1?opts.blur:0)*clamp((moving-12)/14+(kickClock>0?kickClock*1.55:0));U.intensity.value=quality>1?opts.motion*clamp(lens*3+(swirl?.26:0)):0;U.prism.value=prism
if(plain||U.gray.value<.012&&U.intensity.value<.02&&U.blur.value<.01){renderer.render(scene,cam);return}
let p=rippleAt.clone().project(cam);U.center.value.set(p.x*.5+.5,p.y*.5+.5)
let w=renderer.domElement.width,h=renderer.domElement.height;if(!buffer)buffer=new T.WebGLRenderTarget(w,h,{samples:quality>1?4:0,type:T.HalfFloatType});else if(buffer.width!=w||buffer.height!=h)buffer.setSize(w,h)
U.src.value=buffer.texture;renderer.setRenderTarget(buffer);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
// compile every effect shader while the reveal plays, and keep one hidden user of each so it is never rebuilt mid-fight
let warmed
function warm(pair){
if(!warmed){warmed=group(scene,0,-50,0);flux(warmed,7,'#ffffff',1);trailMesh(warmed,[V(),V(0,1,0),V(1,2,0)],.1,'#ffffff',0);glow(warmed,'#ffffff',1);obj(warmed,gem,'#fefefe',0,0,0,1,1,1,false);obj(warmed,gem,'#fefefe',0,0,0);
for(let m of [{map:halo,transparent:true,depthWrite:false,polygonOffset:true},{transparent:true,depthWrite:false},{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide},{map:dialTex,side:T.DoubleSide,transparent:true,depthWrite:false}])warmed.add(new T.Mesh(flat,new T.MeshBasicMaterial(m)));let w=new T.Mesh(sphere,wardMat);warmed.add(w);let s=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false}));warmed.add(s)}
for(let h of pair)if(!ghosts.has(h)){let g=Heroes.ghost(h,'#ffffff',.4);ghosts.set(h,[g])}
for(let h of pair)scene.add(ghosts.get(h)[0].root);renderer.compile(scene,cam);for(let h of pair)ghosts.get(h)[0].root.removeFromParent();warmed.visible=false}
// the dragon's voice and weight: sound plus camera shake
function beast(e){let p=at(e),d=p.distanceTo(P),near=clamp(1.15-d/34,.35,1);if(master&&!mute)DragonSound(audio,buses.effects,e.k,near)
if(e.k=='roar'){shake=.55;lens=.35;rippleAt.copy(p).add(V(0,3.4,0));pulse(p,0xff8a3c,7)}
else if(e.k=='slam'){shake=.7;for(let j=0;j<16;j++){let a=j*tau/16;plume(p.clone().add(V(sin(a)*3.4,.4,cos(a)*3.4)),0x8a6f66,4,1.3)}debris(p,0,'stone',V(0,1,0),10);stampGround(p,6,0x2a1410,halo,8)}
else if(e.k=='swing'){shake=.3;for(let j=0;j<12;j++){let a=j*tau/12;plume(p.clone().add(V(sin(a)*5,.3,cos(a)*5)),0x9a8078,2.4,.8)}}
else if(e.k=='flap')for(let j=0;j<10;j++){let a=j*tau/10;plume(V(p.x+sin(a)*3,.3,p.z+cos(a)*3),0xb9a79a,2.6,.9)}
else if(e.k=='fire')shake=.25}
function party(){if(master&&!mute)VictoryBeat(audio,buses.music)}
return {party,beast,warm,frame,event,clear,display,music,setVolume,cue,bend,palette,opts,flux,glow,pulse,energy,ghosts,
hidden:id=>hidden[id]>.13,camera:()=>({shake,kick,kickClock,stop}),setYaw(v){yaw=v},ground(k){kindOfGround=k},set quality(v){quality=v},get quality(){return quality},get audio(){return audio},get master(){return master}}
})()
