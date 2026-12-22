// Renderer, arenas and character staging
const T=THREE,V=(...a)=>new T.Vector3(...a),tau=Math.PI*2,{sin,cos}=Math
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.06,420)
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xffeedb,2.4),hemi=new T.HemisphereLight(0xdfe6ff,0x8d7fa8,1.3)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});sun.shadow.normalBias=.035;sun.shadow.bias=-.0005;scene.add(sun,sun.target,hemi)
function paint(n,fn,srgb=true){let c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);let t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
let models=[],portraits=Heroes.NAMES.map(n=>'assets/portraits/'+n+'.jpg'),stages=new Map,stage,map=-1,arenaRing,grade=2
function model(i){if(models[i])return models[i];if(!Heroes.ready(i)){Heroes.load(i);return null}return models[i]=Heroes.build(i)}
function resize(){
let q=localStorage.skyQuality==null?2:+localStorage.skyQuality;grade=SFXquality(q)
renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.25,1.5][q])*(Number(localStorage.skyDpr)||1));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
Heroes.outlines=q>0;let size=[1024,1536,2048,3072][q];if(sun.shadow.mapSize.x!=size){sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null}
Heroes.shared.screen.value.set(renderer.domElement.width,renderer.domElement.height)}
function SFXquality(q){if(typeof SFX!='undefined')SFX.quality=q;return q}
onresize=resize
// ---------------------------------------------------------------- arenas
const LOOK=[
{zen:'#2f6fc4',hor:'#cfe4fa',cloud:'#fff3e2',fog:'#bcd6f2',dens:.0085,sun:'#fff0cf',pow:2.5,sky:'#e2ecff',low:'#a08a9c',dir:[16,26,12],stone:['#d8d2cb','#c9c1bb','#e6dfd6'],seam:'#8f8894',glow:'#ffd27a',ground:'stone'},
{zen:'#3a7cc9',hor:'#d6ecf2',cloud:'#fff8ea',fog:'#bfdcd9',dens:.011,sun:'#ffeeb8',pow:2.55,sky:'#dcefff',low:'#8c9a66',dir:[18,24,-10],stone:['#a9aa92','#98997f','#bcbca4'],seam:'#5d6650',glow:'#ffe88f',ground:'grass'},
{zen:'#1c1226',hor:'#b23a2a',cloud:'#5b2a34',fog:'#4a1d28',dens:.016,sun:'#ffb488',pow:2.2,sky:'#d8a5b4',low:'#7a2f2c',dir:[-14,20,14],stone:['#4c4350','#41394a','#5a4f5c'],seam:'#1c1620',glow:'#ff5a22',ground:'stone'},
{zen:'#0d1340',hor:'#4f6bd0',cloud:'#8fb8ff',fog:'#2c3a86',dens:.013,sun:'#cfe0ff',pow:2.15,sky:'#b9c8ff',low:'#4b4ca0',dir:[-10,24,-14],stone:['#6b78b8','#5f6bab','#7c8ac8'],seam:'#323a78',glow:'#74f3ff',ground:'stone'}]
const skyU={tm:SFX_time(),zen:{value:new T.Color},hor:{value:new T.Color},cloud:{value:new T.Color},dir:{value:V(0,1,0)},star:{value:0}}
function SFX_time(){return {value:0}}
const sky=new T.Mesh(new T.SphereGeometry(310,40,20),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;uniform float tm,star;uniform vec3 zen,hor,cloud,dir;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
float fbm(vec2 p){return noise(p)*.54+noise(2.3*p)*.26+noise(5.*p)*.13+noise(p*11.)*.07;}
void main(){vec3 n=normalize(v);float h=n.y,s=max(0.,dot(n,dir));
vec3 c=mix(hor,zen,pow(clamp(h*1.25+.02,0.,1.),.6));
if(h>0.){vec2 p=2.1*n.xz/(h+.14)+vec2(.014*tm,0.);float f=fbm(p),e=fbm(p+dir.xz*.16);
float body=smoothstep(.5,.62,f);c=mix(c,mix(cloud*.72+hor*.2,cloud,smoothstep(-.06,.1,f-e)),body*.86*smoothstep(0.,.12,h));}
else c=mix(hor,cloud,smoothstep(.45,.65,fbm(n.xz/(abs(h)+.12)*1.7+tm*.01))*.65*smoothstep(0.,-.16,h));
c+=vec3(1.,.86,.62)*(.16*pow(s,9.)+.4*pow(s,180.)+1.4*smoothstep(.9992,.9996,s))*(1.-star*.7);
if(star>0.){vec2 g=floor(n.xz/(abs(h)+.3)*120.);float k=hash(g);c+=star*step(.9965,k)*(.4+.6*sin(tm*2.+k*900.))*smoothstep(.02,.2,h);float w=sin(n.x*5.+fbm(n.xz*3.+tm*.02)*5.);c+=star*vec3(.08,.5,.52)*smoothstep(.55,1.,w)*smoothstep(.1,.35,h)*(1.-smoothstep(.45,.8,h))*.65;}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=-5;scene.add(sky)
const lam=(c,o={})=>new T.MeshLambertMaterial({color:c,...o}),lit=c=>new T.MeshBasicMaterial({color:c})
const G={box:new T.BoxGeometry,ico:new T.IcosahedronGeometry(1,1),dod:new T.DodecahedronGeometry(1),oct:new T.OctahedronGeometry(1),cyl:new T.CylinderGeometry(1,1,1,28),flat:new T.PlaneGeometry(1,1)}
// classical column: fluted shaft with entasis, torus base and stepped capital
G.column=(()=>{let p=[],ix=[],n=64,rows=[[0,1.28],[.03,1.28],[.035,1.2],[.06,1.16],[.065,1.02],[.08,1]];for(let j=0;j<=10;j++)rows.push([.08+.8*j/10,1-.16*(j/10)**1.6]);rows.push([.885,.86],[.89,.98],[.915,1],[.92,1.12],[.955,1.22],[.96,1.34],[1,1.34])
rows.forEach(([y,r],j)=>{let fl=y>.08&&y<.885;for(let i=0;i<=n;i++){let a=i/n*tau,q=r*(fl?1-.06*Math.abs(sin(a*10))**.6:1);p.push(q*sin(a),y,q*cos(a));if(j&&i){let b=j*(n+1)+i;ix.push(b-n-2,b-n-1,b,b-n-2,b,b-1)}}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g})()
G.crystal=(()=>{let g=new T.CylinderGeometry(.42,.6,1,6,1).toNonIndexed(),t=new T.ConeGeometry(.42,.5,6).toNonIndexed();t.translate(0,.75,0);let p=new Float32Array([...g.attributes.position.array,...t.attributes.position.array]),o=new T.BufferGeometry;o.setAttribute('position',new T.BufferAttribute(p,3));o.computeVertexNormals();o.translate(0,.5,0);return o})()
const SPECK=paint(32,g=>{let m=g.createRadialGradient(16,16,0,16,16,16);m.addColorStop(0,'#fff');m.addColorStop(.35,'#ffffffaa');m.addColorStop(1,'#fff0');g.fillStyle=m;g.fillRect(0,0,32,32)})
let rnd=1;const R01=()=>(rnd=rnd*16807%2147483647)/2147483647
function slabs(L,j){return paint(2048,(g,n)=>{
let half=n/2,px=n/41;g.fillStyle=L.seam;g.fillRect(0,0,n,n);g.translate(half,half)
for(let r=0;r<17;r++){let r0=r*px*1.22,r1=r0+px*1.22-3.5,k=r?Math.round(r*5.6)+2:1,off=r*.37
for(let i=0;i<k;i++){let a0=off+i*tau/k+.012/(r*.35+.4),a1=off+(i+1)*tau/k-.012/(r*.35+.4),c=new T.Color(L.stone[Math.floor(R01()*3)]).multiplyScalar(.9+R01()*.17);let shape=()=>{g.beginPath();g.arc(0,0,r1,a0,a1);g.arc(0,0,Math.max(0,r0),a1,a0,true);g.closePath()}
g.fillStyle='#'+c.getHexString();shape();g.fill();g.save();shape();g.clip();for(let q=0;q<9;q++){let a=a0+R01()*(a1-a0),rr=r0+R01()*(r1-r0);g.fillStyle=R01()<.5?'#ffffff0d':'#1a102014';g.beginPath();g.ellipse(cos(a)*rr,sin(a)*rr,R01()*26+6,R01()*12+3,a,0,tau);g.fill()}
g.lineWidth=5;g.strokeStyle='#ffffff38';g.beginPath();g.arc(0,0,r1-2,a0,a1);g.stroke();g.strokeStyle='#140c1c3a';g.beginPath();g.arc(0,0,r0+2,a0,a1);g.stroke()
if(R01()<.16){g.strokeStyle=j==2?L.glow:'#1a121c88';g.lineWidth=j==2?3.4:2;g.beginPath();let a=a0+R01()*(a1-a0),q=r0;g.moveTo(cos(a)*q,sin(a)*q);while(q<r1){q+=9;a+=(R01()-.5)*9/(q+40);g.lineTo(cos(a)*q,sin(a)*q)}g.stroke()}g.restore()}}
// inlaid sigil circle
g.strokeStyle=g.fillStyle=L.glow;for(let [r,w] of [[6.2,5],[6.6,2],[15.2,6],[15.7,2],[18.9,3]]){g.lineWidth=w;g.beginPath();g.arc(0,0,r*px,0,tau);g.stroke()}
g.lineWidth=3;for(let i=0;i<10;i++){g.save();g.rotate(i*tau/10);g.translate(0,-10.9*px);g.beginPath();g.arc(0,0,px*1.15,0,tau);g.stroke();g.scale(px/30,px/30);g.translate(-32,-32);g.lineWidth=2.6;g.stroke(new Path2D(SIGIL[i]));g.restore()}
g.lineWidth=2.5;for(let i=0;i<10;i++){let a=i*tau/10,b=(i+3)*tau/10;g.beginPath();g.moveTo(cos(a)*6.2*px,sin(a)*6.2*px);g.lineTo(cos(b)*6.2*px,sin(b)*6.2*px);g.stroke()}
for(let i=0;i<60;i++){g.save();g.rotate(i*tau/60);g.fillRect(-1.5,-15.6*px,3,(i%5?.35:.8)*px*-1);g.restore()}})}
const SIGIL=['M12 46L38 16L53 10L47 25L18 51M19 33L33 47','M11 38Q23 14 50 21Q60 31 39 36Q21 40 28 29M9 45Q36 53 53 35','M32 7Q-4 47 32 52Q68 47 32 7M24 32Q19 42 32 45','M43 10A22 22 0 1 0 54 40Q24 45 43 10','M32 11V32L45 39M12 32H19M32 46V53','M31 7Q59 27 44 47L33 53L38 37L28 27L23 48Q8 38 18 21L22 28Z','M36 6L13 35H29L24 58L52 24H36Z','M32 8L53 32L32 56L11 32ZM32 21L41 32L32 43L23 32Z','M12 18L52 44L39 11L25 53L12 18L52 21L12 45','M12 25L21 14H43L52 25L32 53ZM12 25H52M22 25L32 53L42 25']
function build(j){
if(map===j)return;map=j;if(stage)scene.remove(stage.root)
let L=LOOK[j];skyU.zen.value.set(L.zen);skyU.hor.value.set(L.hor);skyU.cloud.value.set(L.cloud);skyU.dir.value.set(...L.dir).normalize();skyU.star.value=j==3?1:j==2?.25:0
scene.fog=new T.FogExp2(L.fog,L.dens);sun.color.set(L.sun);sun.intensity=L.pow;sun.position.set(...L.dir).multiplyScalar(1.5);hemi.color.set(L.sky);hemi.groundColor.set(L.low);SFX.ground(L.ground)
if(stages.has(j)){stage=stages.get(j);scene.add(stage.root);arenaRing=stage.ring;return}
rnd=77+j*991;let root=new T.Group,S=stage={root,props:[],anim:[]},batches=new Map
function put(geo,mat,x,y,z,a=1,b=a,c=a,ry=0,rx=0,rz=0){let k=geo.uuid+mat.uuid;if(!batches.has(k))batches.set(k,{geo,mat,m:[]});let d=new T.Object3D;d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.set(a,b,c);d.updateMatrix();batches.get(k).m.push(d.matrix)}
let stone=lam(L.stone[0]),stone2=lam(L.stone[1]),dark=lam(L.seam),gold=lam(j==3?'#b8d4ff':j==2?'#8a5a3c':'#e2b45c'),glow=lit(L.glow)
let floor=new T.Mesh(new T.CircleGeometry(20.2,128),lam('#ffffff',{map:slabs(L,j)}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;root.add(floor)
let rim=new T.Mesh(new T.CylinderGeometry(20.6,18.2,2.6,96,1,true),stone2);rim.position.y=-1.32;root.add(rim);let lip=new T.Mesh(new T.TorusGeometry(20.4,.3,10,128),stone);lip.rotation.x=Math.PI/2;lip.position.y=-.06;lip.receiveShadow=lip.castShadow=true;root.add(lip)
S.ring=arenaRing=new T.Mesh(new T.TorusGeometry(1,.012,6,96),lit('#ff2344'));arenaRing.rotation.x=Math.PI/2;arenaRing.position.y=.12;root.add(arenaRing)
// colonnade with lintels, some of it ruined
for(let k=0;k<20;k++){let a=(k+.5)*tau/20,x=sin(a)*23,z=cos(a)*23,broken=k%5==2,h=broken?2.4+R01()*2.4:7.4;if(j==1&&k%2)continue
put(G.cyl,stone2,x,-.6,z,1.7,1.3,1.7);put(G.column,stone,x,0,z,.82,h,.82,R01());if(broken){put(G.dod,stone,x+1.5,.4,z+.8,.8,.6,.8,R01()*6);put(G.dod,stone2,x-1,.2,z-1.4,.5,.4,.6,R01()*6)}
else{put(G.oct,glow,x,h+.9,z,.2,.42,.2);if(k%5!=1&&!(j==1)){let b=(k+1.5)*tau/20,x2=sin(b)*23,z2=cos(b)*23,l=Math.hypot(x2-x,z2-z);put(G.box,stone,(x+x2)/2,h+.35,(z+z2)/2,1.5,.7,l+1.2,a+tau/40+Math.PI/2);put(G.box,gold,(x+x2)/2,h+.02,(z+z2)/2,1.6,.1,l+1.3,a+tau/40+Math.PI/2)}}}
if(j==0||j==3){ // floating isles
for(let k=0;k<26;k++){let a=k*2.39996,r=44+k%9*9+R01()*8,x=sin(a)*r,z=cos(a)*r,y=-14+R01()*26,w=4+R01()*7;put(G.dod,stone2,x,y-w*.55,z,w,w*.8,w,R01()*6);put(G.dod,dark,x,y-w*1.25,z,w*.55,w*.75,w*.55,R01()*6)
if(j==0){put(G.ico,S.moss??=lam('#7fae58'),x,y+w*.02,z,w*.98,w*.22,w*.98);for(let q=0;q<3;q++)put(G.ico,S.tree??=lam('#4f9160'),x+(R01()-.5)*w,y+w*.3+.8,z+(R01()-.5)*w,1.4,1.7,1.4);if(k%3==0)for(let q=0;q<3;q++)put(G.column,stone,x+(q-1)*1.8,y+w*.18,z,.42,3+q%2,.42)}
else for(let q=0;q<4;q++)put(G.crystal,S.cry??=lam('#6fd8ff',{emissive:'#1b4fae',transparent:true,opacity:.92}),x+(R01()-.5)*w,y,z+(R01()-.5)*w,.8+R01(),2+R01()*4,.8+R01(),R01()*6,(R01()-.5)*.5,(R01()-.5)*.5)}}
if(j==0)for(let k=0;k<15;k++){let c=new T.Sprite(new T.SpriteMaterial({map:S.puff??=paint(128,g=>{let m=g.createRadialGradient(64,64,4,64,64,64);m.addColorStop(0,'#ffffffcc');m.addColorStop(1,'#ffffff00');g.fillStyle=m;g.fillRect(0,0,128,128)}),depthWrite:false,fog:false,opacity:.55}));let a=k*tau/15;c.position.set(sin(a)*(34+k%4*12),-12-k%3*4,cos(a)*(34+k%4*12));c.scale.set(38,13,1);root.add(c)}
if(j==3){let cm=S.cry;for(let k=0;k<34;k++){let a=k*2.39996,r=26+R01()*9,x=sin(a)*r,z=cos(a)*r,s=1+R01()*1.6;for(let q=0;q<4;q++)put(G.crystal,cm,x+(R01()-.5)*2.4,-2,z+(R01()-.5)*2.4,s*(.5+R01()*.5),s*(2.6+R01()*4),s*(.5+R01()*.5),R01()*6,(R01()-.5)*.55,(R01()-.5)*.55)}
let sea=new T.Mesh(new T.RingGeometry(20,260,72),lam('#2d4aa8',{emissive:'#141f66'}));sea.rotation.x=-Math.PI/2;sea.position.y=-3;root.add(sea)}
if(j==2){let lava=new T.Mesh(new T.RingGeometry(19,280,96,24),new T.ShaderMaterial({uniforms:{tm:skyU.tm,fogC:{value:new T.Color(L.fog)}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:`varying vec3 w;uniform float tm;uniform vec3 fogC;float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec2 p=w.xz*.16;float n=noise(p+tm*.05)*.6+noise(p*2.7-tm*.07)*.4,c=abs(n-.5)*2.;vec3 k=mix(vec3(1.,.72,.2),vec3(.95,.2,.03),smoothstep(0.,.18,c));k=mix(k,vec3(.085,.04,.06),smoothstep(.14,.34,c));float d=length(w-cameraPosition);gl_FragColor=vec4(mix(fogC,k,exp(-d*d*.00012)),1.);
#include <colorspace_fragment>
}`}));lava.rotation.x=-Math.PI/2;lava.position.y=-2.6;root.add(lava);let spire=new T.ConeGeometry(1,1,7);spire.translate(0,.5,0)
for(let k=0;k<70;k++){let a=k*2.39996,r=28+R01()*80,h=5+R01()*(r*.36);put(spire,k%4?dark:stone2,sin(a)*r,-4,cos(a)*r,1.6+h*.16,h,1.6+h*.16,R01()*6,(R01()-.5)*.3,(R01()-.5)*.3)}for(let k=0;k<40;k++){let a=R01()*tau,r=24+R01()*20;put(G.dod,dark,sin(a)*r,-2.5,cos(a)*r,1.2+R01()*2,.9+R01(),1.2+R01()*2,R01()*6)}}
if(j==1)meadow(root,put,S,R01)
// breakable pillars at the four guard points
for(let x of [-9,9])for(let z of [-7,7]){let g=new T.Group;g.position.set(x,0,z);root.add(g)
let m=(geo,mat,y,a,b=a,c=a)=>{let o=new T.Mesh(geo,mat);o.position.y=y;o.scale.set(a,b,c);o.castShadow=o.receiveShadow=true;g.add(o);return o}
let whole=new T.Group;g.add(whole);let w=(...q)=>{let o=m(...q);whole.add(o);return o};w(G.column,stone,0,.84,2.75,.84);w(G.box,stone2,2.86,2.3,.24,2.3);w(G.cyl,gold,.72,.94,.07,.94);w(G.cyl,gold,2.3,.86,.07,.86);let c=w(G.oct,glow,3.5,.24,.46,.24);S.anim.push(t=>{c.position.y=3.5+.08*sin(t*1.7+x);c.rotation.y=t})
m(G.cyl,stone2,.08,1.28,.16,1.28);let stump=m(G.column,stone,0,.84,1.5,.84);stump.geometry=G.cyl;stump.position.y=.22;stump.scale.set(.86,.42,.86);for(let q=0;q<5;q++){let r=m(G.dod,q%2?stone:stone2,.16,.2+R01()*.16);r.position.x=(R01()-.5)*2.4;r.position.z=(R01()-.5)*2.4}
S.props.push({g,whole})}
for(let b of batches.values()){let m=new T.InstancedMesh(b.geo,b.mat,b.m.length);b.m.forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();root.add(m)}
let pts=Array.from({length:1500},(_,k)=>k%3==1?R01()*14:R01()*56-28),dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({map:SPECK,color:L.glow,size:.11,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));root.add(dust);S.anim.push(t=>{dust.rotation.y=t*.024;dust.position.y=(t*(j==2?.8:.3))%4-2})
stages.set(j,S);scene.add(root)}
// Emerald Valley: rolling hills, trees and wind-driven grass that bends to spells, as in Survival
function meadow(root,put,S,rand){
let sm=x=>(x=Math.min(1,Math.max(0,x)))*x*(3-2*x),H=(x,z)=>{let r=Math.hypot(x,z);return -.12+sm((r-21)/26)*(3.4+2.6*sin(x*.11+z*.08)+1.8*cos(z*.17)+1.5*sin(x*.27))}
let g=new T.PlaneGeometry(240,240,150,150);g.rotateX(-Math.PI/2);let p=g.attributes.position,c=[];for(let k=0;k<p.count;k++){let x=p.getX(k),z=p.getZ(k);p.setY(k,H(x,z)-.03);let q=new T.Color('#3d7a3e').lerp(new T.Color('#93b548'),.42+.21*sin(z*.41+x*.25)+.19*cos(x*.45)+rand()*.1);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
let land=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));land.receiveShadow=true;land.position.y=-.02;root.add(land)
let bark=lam('#6b4a38'),tr=new T.CylinderGeometry(.5,1,1,9);tr.translate(0,.5,0)
let crowns=[],tint=[['#3c7a3c','#b4cf4a'],['#1f6350','#86bb4a'],['#b5577c','#ffc2d8']]
for(let k=0;k<46;k++){let a=k*2.39996,r=27+rand()*46,x=sin(a)*r,z=cos(a)*r,s=.9+rand()*.9,y=H(x,z),t=tint[k%9==4?2:k%2];put(tr,bark,x,y-.2,z,.34*s,4.4*s,.34*s,0,(rand()-.5)*.14,(rand()-.5)*.14)
for(let q=0;q<9;q++){let b=q*2.4,l=(q<6?1.5:.4)*s,bx=x+sin(b)*l,bz=z+cos(b)*l,by=y+(q<6?4:5.4)*s+rand()*.5*s;for(let w=0;w<8;w++){let u=rand()*2-1,f=rand()*tau,e=Math.sqrt(1-u*u)*1.3*s;crowns.push([bx+cos(f)*e,by+u*1.15*s,bz+sin(f)*e,s*(1.2+rand()*.6),new T.Color(t[0]).lerp(new T.Color(t[1]),Math.min(1,Math.max(0,.5+u*.45))).multiplyScalar(.8+rand()*.35)])}}}
let leafTex=paint(256,g=>{for(let i=0;i<330;i++){let a=rand()*tau,r=Math.sqrt(rand())*108;g.save();g.translate(128+r*cos(a),128+.86*r*sin(a));g.rotate(a+rand());g.fillStyle='hsl(60,12%,'+(60+rand()*38)+'%)';g.beginPath();g.ellipse(0,0,6+rand()*11,3+rand()*5,0,0,tau);g.fill();g.restore()}})
let cm=lam('#ffffff',{map:leafTex,alphaTest:.49,side:T.DoubleSide});cm.onBeforeCompile=s=>{s.uniforms.tm=skyU.tm;s.vertexShader='uniform float tm;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(.3,1.,.25);').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.034*sin(tm*1.7+instanceMatrix[3].x+position.y*3.);');s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(viewMatrix[1].xyz);')}
let can=new T.InstancedMesh(G.flat,cm,crowns.length),d=new T.Object3D;crowns.forEach(([x,y,z,s,c],i)=>{d.position.set(x,y,z);d.rotation.set(rand()*1.5-.75,rand()*tau,rand()*.56-.28);d.scale.set(s,s,1);d.updateMatrix();can.setMatrixAt(i,d.matrix);can.setColorAt(i,c)});can.castShadow=can.receiveShadow=true;root.add(can)
// three-blade tufts
let v=[],ix=[];for(let i=0;i<3;i++){let a=2.4*i,x=.084*sin(a),z=.084*cos(a),b=v.length/3;for(let j=0;j<=3;j++){let t=j/3,w=.031*(1-t*.94),l=t*t*.16;for(let s of [-1,1])v.push(x+l*sin(a)+w*s*cos(a),t*(1-i*.13),z+l*cos(a)-w*s*sin(a));if(j){let n=b+j*2;ix.push(n-2,n,n+1,n-2,n+1,n-1)}}}
let bg=new T.BufferGeometry;bg.setAttribute('position',new T.Float32BufferAttribute(v,3));bg.setIndex(ix);let gm=lam('#ffffff',{side:T.DoubleSide})
gm.onBeforeCompile=s=>{s.uniforms.tm=skyU.tm;s.uniforms.bend=SFX.bend;s.vertexShader='uniform float tm;uniform vec4 bend;varying float level;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 root=instanceMatrix[3].xyz;level=position.y;float gust=sin(root.x*.53+root.z*.67+tm*2.)+.47*sin(root.z*1.2-tm*3.);vec2 lean=vec2(.19+.09*gust,.06*gust);
vec2 dr=root.xz-bend.xy;float force=abs(bend.w)*(1.-smoothstep(.05,max(.1,bend.z),length(dr)));lean+=force*(bend.w<0.?normalize(vec2(-dr.y,dr.x)-dr+.001):normalize(dr+.001))*.72;transformed.xz+=level*level*(lean*mat2(instanceMatrix));`);s.fragmentShader='varying float level;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(viewMatrix[1].xyz);').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.32,.45,.4),vec3(1.4,1.4,1.02),level);')}
let N=[5000,11000,18000,24000][grade],gr=new T.InstancedMesh(bg,gm,N);for(let i=0;i<N;i++){let a=rand()*tau,inner=i%7==0,r=inner?8+rand()*12:20.6+rand()**1.5*26,x=sin(a)*r,z=cos(a)*r;d.position.set(x,H(x,z)+(inner?-.1+.1:0),z);d.rotation.set(0,rand()*tau,0);let h=inner?.14+rand()*.12:.3+rand()*.4;d.scale.set(1,h,1);d.updateMatrix();gr.setMatrixAt(i,d.matrix);gr.setColorAt(i,new T.Color('#4c9146').lerp(new T.Color('#a6c94a'),rand()*.6+.2*sin(z*.5+x*.4)+.2))}gr.receiveShadow=true;root.add(gr)}
let shadowTick=0
function environment(t,dt=.016){renderer.shadowMap.autoUpdate=grade>1;if(grade<2&&shadowTick++%2==0)renderer.shadowMap.needsUpdate=true;skyU.tm.value=t;sky.position.copy(cam.position);for(let f of stage.anim)f(t)}
// ---------------------------------------------------------------- staging
let heroT=0
function drawGame(s,t,dt,intro=false,late=0,me=0){
build(s.map);environment(t);arenaRing.visible=s.radius<20;arenaRing.scale.set(s.radius,s.radius,14)
stage.props.forEach((o,j)=>{let b=s.blocks[j];o.whole.visible=!!b?.hp;if(b?.hp){let l=b.lift||0;o.whole.position.set(l?sin(t*41)*.05*l:0,l*.8,0);o.whole.rotation.z=l?sin(t*9)*.12*l:0}})
let staged=s.p.map(p=>body(p));heroT+=SFX.camera().stop>0&&!intro?dt*.06:dt                 // brief hit-stop on the animation only
for(let p of s.p){let m=staged[p.id];if(!m)continue
let o=m.root;if(!o.parent)scene.add(o);if(m.base==null)m.base=o.scale.x;o.scale.setScalar(m.base*(p.boss&&!p.dragon?1.4:1));o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;if(p.by&&p.grip){o.position.x+=sin(t*70)*.05*p.grip;o.position.z+=cos(t*61)*.05*p.grip}
let held=(s.p.some(o=>o.puppet?.v==p.id)||p.held>0)&&s.phase=='fight'
m.pose(heroT,{...p,held,flinch:p.buff.stagger?.4:0,hold:p.storm||p.puppet?1:0,awMax:10},intro?1:0,['win','result','draft'].includes(s.phase)&&s.winner>=0&&!(s.phase=='win'&&s.left>3)?p.team==s.winner?1:-1:0)
o.visible=!SFX.hidden(p.id);if(m.dragon){if(!m.fire.parent)scene.add(m.fire);m.flames(dt,cam)}}
if(staged.every(Boolean))SFX.frame(dt,s,s.p,staged,me,late)}
// the dragon has its own model; everyone else is a knight
let drake=null
function body(p){return p.dragon?drake??=Dragon.build():model(p.i)}
function hideDragon(){if(drake?.root.parent){drake.root.removeFromParent();drake.fire.removeFromParent();drake.reset()}}
const DRAKE={name:'Vharzul',school:'Dragon',color:'#ff6a2c'},info=p=>p.dragon?DRAKE:R[p.i],face=p=>p.dragon?'assets/portraits/dragon.jpg':portraits[p.i]
function hideHeroes(){for(let m of models)if(m)m.root.removeFromParent()}
