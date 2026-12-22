// Vharzul, the dragon boss. Everything is built and animated in code: a lofted spine, folding wings, stepping legs and a jaw.
// pose(t, p) reads the same state object as the knights, plus p.act {k: action, t: seconds} and p.look (head turn).
const Dragon=(()=>{
const T=THREE,V=(...a)=>new T.Vector3(...a),{sin,cos,PI,min,max,abs,atan2}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),sm=x=>(x=clamp(x))*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k
let ramp,scale,spark,puffT
function art(){if(ramp)return
ramp=new T.DataTexture(new Uint8Array([92,92,92,255,150,150,150,255,232,232,232,255,255,255,255,255]),4,1);ramp.minFilter=ramp.magFilter=T.NearestFilter;ramp.needsUpdate=true
let paint=(n,f)=>{let c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
scale=paint(256,g=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,256,256);for(let r=-1;r<9;r++)for(let k=-1;k<9;k++){let x=k*32+(r%2?16:0),y=r*32;g.fillStyle=['#ffffff','#ececec','#e0e0e0'][(k*7+r*3+30)%3];g.beginPath();g.moveTo(x-17,y);g.quadraticCurveTo(x-15,y+30,x,y+38);g.quadraticCurveTo(x+15,y+30,x+17,y);g.fill();g.strokeStyle='#8d8890';g.lineWidth=3;g.stroke()}})
scale.wrapS=scale.wrapT=T.RepeatWrapping;scale.anisotropy=4
spark=paint(64,g=>{let m=g.createRadialGradient(32,32,0,32,32,32);m.addColorStop(0,'#fff');m.addColorStop(.35,'#ffffffb0');m.addColorStop(1,'#fff0');g.fillStyle=m;g.fillRect(0,0,64,64)})
puffT=paint(64,g=>{let m=g.createRadialGradient(32,32,0,32,32,32);m.addColorStop(0,'#fff');m.addColorStop(.5,'#ffffffd0');m.addColorStop(.8,'#ffffff50');m.addColorStop(1,'#fff0');g.fillStyle=m;g.fillRect(0,0,64,64)})}
function build(){art()
const root=new T.Group,inner=new T.Group,mats=[],flashU={value:0},heat={value:0};root.add(inner)
const toon=(o={})=>{let m=new T.MeshToonMaterial({gradientMap:ramp,...o});m.onBeforeCompile=s=>{s.uniforms.fl=flashU;s.fragmentShader='uniform float fl;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,vec3(1.,.93,.86),fl);\n#include <opaque_fragment>')};mats.push(m);return m}
const inkM=new T.MeshBasicMaterial({color:'#1a0509',side:T.BackSide});inkM.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*INK;').replace('void main() {','attribute float inkw;\nvoid main() {').replace('INK','.028')};
const hide=toon({color:'#ffffff',vertexColors:true,map:scale}),horn=toon({color:'#e9c680'}),claw=toon({color:'#f6e8c6'}),red=toon({color:'#a3182b',map:scale}),dark=toon({color:'#5a0f20',map:scale}),skin=toon({color:'#ffffff',vertexColors:true,side:T.DoubleSide,emissive:'#4a1206'}),mouth=toon({color:'#c2374a',side:T.DoubleSide})
const eyeM=new T.MeshBasicMaterial({color:'#ffd84a'}),pupil=new T.MeshBasicMaterial({color:'#1a0509'})
function mesh(g,m,parent=inner,ink=true){let o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;parent.add(o);if(ink){let k=new T.Mesh(g,inkM);k.frustumCulled=false;o.add(k)}return o}
// ---- a tube through moving points
function loft(points,rows,cols,radius,paint){let n=(rows+1)*(cols+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2),col=new Float32Array(n*3),ix=[],g=new T.BufferGeometry,c=new T.Color
for(let r=0;r<=rows;r++)for(let k=0;k<=cols;k++){let i=r*(cols+1)+k,u=r/rows,a=k/cols*2*PI;uv[i*2]=k/cols*5;uv[i*2+1]=u*26;c.set(paint(u,a,r));c.toArray(col,i*3);if(r<rows&&k<cols){let b=i+cols+1;ix.push(i,b,i+1,i+1,b,b+1)}}
g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix)
let curve=new T.CatmullRomCurve3(points,false,'centripetal'),frames=[];for(let r=0;r<=rows;r++)frames.push({p:V(),t:V(),s:V(),u:V()})
let update=()=>{for(let r=0;r<=rows;r++){let u=r/rows,f=frames[r];curve.getPoint(u,f.p)}
for(let r=0;r<=rows;r++){let f=frames[r],a=frames[max(0,r-1)].p,b=frames[min(rows,r+1)].p;f.t.copy(b).sub(a).normalize();f.s.set(1,0,0).addScaledVector(f.t,-f.t.x).normalize();f.u.crossVectors(f.t,f.s)
let [w,h]=radius(r/rows);for(let k=0;k<=cols;k++){let i=(r*(cols+1)+k)*3,a=k/cols*2*PI,x=sin(a),y=cos(a),nx=f.s.x*x+f.u.x*y,ny=f.s.y*x+f.u.y*y,nz=f.s.z*x+f.u.z*y;pos[i]=f.p.x+f.s.x*x*w+f.u.x*y*h;pos[i+1]=f.p.y+f.s.y*x*w+f.u.y*y*h;pos[i+2]=f.p.z+f.s.z*x*w+f.u.z*y*h;nor[i]=nx;nor[i+1]=ny;nor[i+2]=nz}}
g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true}
return {g,update,frames}}
// ---- body, neck and tail in one skin
const S=[];for(let k=0;k<14;k++)S.push(V());                 // 0 tail tip … 5 hips, 7 chest, 8-13 neck to skull
const prof=[[0,.05,.05],[.1,.13,.14],[.24,.3,.32],[.36,.62,.66],[.44,.92,.98],[.53,.98,1.1],[.6,1.02,1.2],[.67,.72,.86],[.76,.48,.55],[.88,.38,.44],[1,.34,.38]]
const rad=u=>{let j=1;while(j<prof.length-1&&prof[j][0]<u)j++;let a=prof[j-1],b=prof[j],k=sm((u-a[0])/(b[0]-a[0]));return [mix(a[1],b[1],k),mix(a[2],b[2],k)]}
const spine=loft(S,84,18,rad,(u,a,r)=>{let under=-cos(a);return under>.62?(r%2?'#f0c98d':'#d79a5c'):under>.45?'#7c1322':under<-.75?'#4a0d1c':r%7==0?'#8c1426':'#b01c30'})
mesh(spine.g,hide)
// spikes down the back
const spikeG=new T.ConeGeometry(.5,1,5);spikeG.translate(0,.42,0);spikeG.rotateX(-.5);const spikes=[];for(let k=0;k<26;k++){let o=mesh(spikeG,horn,inner,k%2==0);spikes.push(o)}
const blade=mesh((()=>{let g=new T.OctahedronGeometry(1,0);g.scale(.42,.09,.8);return g})(),horn) // tail blade
// ---- limbs: tapered bones stretched between joints
const limbG=(a,b,mid=0)=>{let p=[];for(let j=0;j<=8;j++){let t=j/8;p.push(new T.Vector2(mix(a,b,t)+mid*sin(PI*t),t))}p.unshift(new T.Vector2(0,-a*.5));p.push(new T.Vector2(0,1+b*.3));let g=new T.LatheGeometry(p,10);return g}
const q0=new T.Quaternion,Y=V(0,1,0),d0=V()
function stretch(o,a,b,w=1){d0.copy(b).sub(a);let l=d0.length();o.position.copy(a);o.quaternion.setFromUnitVectors(Y,d0.divideScalar(l||1));o.scale.set(w,l,w)}
const legs=[];for(let s of [-1,1])for(let back of [0,1]){
let L={s,back,hip:V(),knee:V(),ank:V(),foot:V(),up:mesh(limbG(back?.62:.44,back?.27:.23,.08),red),lo:mesh(limbG(back?.29:.24,.15,.05),red),me:mesh(limbG(.16,.17),dark),paw:new T.Group};inner.add(L.paw)
let pad=new T.SphereGeometry(.27,10,7);pad.scale(1.05,.5,1.2);mesh(pad,dark,L.paw).position.set(0,.12,.05)
for(let j of [-1,0,1]){let toe=limbG(.13,.08);toe.rotateX(PI/2+.12);toe.scale(1,1,.42);let o=mesh(toe,red,L.paw);o.position.set(j*.17,.17,.16);o.rotation.y=j*.38;let c=new T.ConeGeometry(.075,.36,6);c.rotateX(PI/2+.45);let k=mesh(c,claw,o,false);k.position.set(0,-.07,.55)}
legs.push(L)}
// ---- wings
const OPEN=[[0,0,0],[1.9,.55,.75],[3.7,-.55,1.25],[7.3,.9,.55],[6.7,3.1,.1],[5,4.5,-.15],[2.9,4.7,-.3],[.05,3.5,-.5]],FOLD=[[0,0,0],[.75,1.45,1.15],[1.0,-.35,1.75],[1.35,4.9,.75],[1.15,4.5,.35],[.95,3.9,.05],[.65,3.4,-.15],[.1,2.7,-.55]]
const wings=[-1,1].map(s=>{let N=9,g=new T.BufferGeometry,rows=4*(N+1)*(N+1),pos=new Float32Array(rows*3),col=new Float32Array(rows*3),ix=[],c=new T.Color,i=0
for(let q=0;q<4;q++)for(let a=0;a<=N;a++)for(let b=0;b<=N;b++,i++){let t=b/N,e=abs(a/N-.5)*2;c.set('#e0572a').lerp(new T.Color('#7a1526'),clamp(.15+.75*(1-t)+.12*e));if(b==N)c.set('#4a0d1c');c.toArray(col,i*3);if(a<N&&b<N)ix.push(i,i+1,i+N+1,i+1,i+N+2,i+N+1)}
g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix)
let web=new T.Mesh(g,skin);web.castShadow=true;web.frustumCulled=false;inner.add(web)
let bones=[mesh(limbG(.27,.19,.03),red),mesh(limbG(.2,.13,.03),red),...[0,1,2,3].map(()=>mesh(limbG(.1,.035),dark))],hook=new T.ConeGeometry(.1,.6,6);hook.translate(0,.25,0)
return {s,g,pos,N,bones,hook:mesh(hook,claw),J:OPEN.map(()=>V())}})
function wing(w,base,open,flap,sag){
OPEN.forEach((o,j)=>{let f=FOLD[j],k=open,x=mix(f[0],o[0],k),b=mix(f[1],o[1],k),y=mix(f[2],o[2],k),a=flap*(1-.0*j)*(j==0||j==7?0:1)-(j>2&&j<7?sag*.22:0),X=x*cos(a)-y*sin(a)*.4,Yy=y+x*sin(a);w.J[j].set(base.x+w.s*X,base.y+Yy,base.z-b)})
let J=w.J;stretch(w.bones[0],J[0],J[1]);stretch(w.bones[1],J[1],J[2]);for(let j=0;j<4;j++)stretch(w.bones[2+j],J[2],J[3+j]);w.hook.position.copy(J[2]);w.hook.quaternion.setFromUnitVectors(Y,d0.set(w.s*.35,.8,.6).normalize())
let i=0,N=w.N,A=V(),B=V(),P=V();for(let q=0;q<4;q++)for(let a=0;a<=N;a++)for(let b=0;b<=N;b++){let t=b/N,k=a/N
if(q<3){A.lerpVectors(J[2],J[3+q],t);B.lerpVectors(J[2],J[4+q],t);P.lerpVectors(A,B,k);let e=sin(PI*k);d0.copy(J[2]).sub(P);P.addScaledVector(d0,e*.17*t);P.y-=e*t*(.12+.25*open)}
else{A.lerpVectors(J[2],J[6],t);let r=k*2;if(r<1)B.lerpVectors(J[2],J[1],r);else B.lerpVectors(J[1],J[0],r-1);let end=d0.lerpVectors(J[6],J[7],k);P.lerpVectors(B,end,t);let e=sin(PI*k);P.z+=e*.55*t*t;P.y-=e*t*(.1+.3*open)}
w.pos[i++]=P.x;w.pos[i++]=P.y;w.pos[i++]=P.z}
w.g.attributes.position.needsUpdate=true;w.g.computeVertexNormals()}
// ---- head
const head=new T.Group,jawG=new T.Group;inner.add(head);head.add(jawG)
function shell(rings,cols,mat,parent,tint){let pos=[],uv=[],col=[],ix=[],c=new T.Color;rings.forEach(([z,y,w,h,p=2.4],r)=>{for(let k=0;k<=cols;k++){let a=k/cols*2*PI,x=sin(a),q=cos(a),e=2/p;pos.push(w*Math.sign(x)*abs(x)**e,y+h*Math.sign(q)*abs(q)**e,z);uv.push(k/cols*3,z*1.6);c.set(tint(q,r));col.push(c.r,c.g,c.b);if(r<rings.length-1&&k<cols){let i=r*(cols+1)+k,b=i+cols+1;ix.push(i,b,i+1,i+1,b,b+1)}}})
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,mat,parent)}
shell([[-.35,.02,.02,.02],[-.32,.04,.34,.36],[0,.1,.47,.45],[.28,.14,.48,.42],[.5,.1,.38,.32],[.85,.03,.3,.23],[1.2,.0,.27,.2],[1.42,.02,.25,.2],[1.56,-.01,.18,.14],[1.62,-.03,.02,.02]],16,hide,head,(q,r)=>q>.7?'#5a0f20':q<-.6?'#7c1322':'#b01c30')
shell([[-.1,-.02,.02,.02],[-.05,-.03,.3,.12],[.3,-.05,.34,.13],[.7,-.05,.26,.1],[1.05,-.04,.22,.09],[1.3,-.01,.15,.08],[1.38,0,.02,.02]],14,hide,jawG,q=>q<-.1?'#e0a96a':'#8c1426');jawG.position.set(0,-.24,.06)
{let g=new T.SphereGeometry(1,10,8);g.scale(.22,.05,.55);let o=mesh(g,mouth,jawG,false);o.position.set(0,.1,.6)}
for(let s of [-1,1]){
let tube=(pts,r0,m,parent=head)=>{let c=new T.CatmullRomCurve3(pts.map(p=>V(p[0]*s,p[1],p[2]))),g=new T.TubeGeometry(c,14,1,8),a=g.attributes.position,q=V();for(let i=0;i<=14;i++){c.getPointAt(i/14,q);for(let k=0;k<=8;k++){let j=i*9+k,f=r0*(1-i/14*.93);a.setXYZ(j,q.x+(a.getX(j)-q.x)*f,q.y+(a.getY(j)-q.y)*f,q.z+(a.getZ(j)-q.z)*f)}}g.computeVertexNormals();return mesh(g,m,parent)}
tube([[.24,.4,-.02],[.42,.72,-.4],[.5,.92,-.95],[.42,1.3,-1.45]],.14,horn);tube([[.4,.16,-.12],[.68,.2,-.45],[.8,.34,-.85]],.09,horn);tube([[.38,-.1,-.05],[.6,-.18,-.35],[.66,-.12,-.65]],.07,horn)
tube([[.2,.44,.62],[.37,.47,.4],[.47,.42,.12]],.075,dark);tube([[.1,.2,1.42],[.14,.32,1.36],[.14,.4,1.24]],.05,horn)
let e=new T.SphereGeometry(.115,12,8);e.scale(.55,.8,1.15);let o=mesh(e,eyeM,head,false);o.position.set(s*.42,.28,.38);let q=new T.SphereGeometry(.07,8,6);q.scale(.4,1.05,.36);mesh(q,pupil,head,false).position.set(s*.465,.28,.41)
let n=new T.SphereGeometry(.05,8,6);mesh(n,pupil,head,false).position.set(s*.13,.1,1.53)
for(let j=0;j<7;j++){let c=new T.ConeGeometry(.036,j==5?.26:.16,5);c.rotateX(PI);mesh(c,claw,head,false).position.set(s*(.27-.012*j-(j>5?.05:0)),-.2-(j==5?.05:0),.55+j*.155);let l=new T.ConeGeometry(.032,.14,5);mesh(l,claw,jawG,false).position.set(s*(.26-.018*j),.12,.4+j*.135)}}
const glow=new T.Sprite(new T.SpriteMaterial({map:spark,color:'#ff7a1c',blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0}));glow.position.set(0,-.12,1.25);head.add(glow);const tipN=new T.Object3D;tipN.position.set(0,-.15,1.6);head.add(tipN)
// ---- fire breath: additive puffs, kept in world space
const FN=150,fire=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:puffT,transparent:true,depthWrite:false}),FN),puff=[],m4=new T.Matrix4,vS=V(),fc=new T.Color;fire.frustumCulled=false;fire.count=0;for(let k=0;k<FN;k++){puff.push({t:9,d:1,p:V(),v:V()});fire.setColorAt(k,fc)}let puffAt=0,puffN=0
const st={last:null,open:0,flap:0,phase:0,gait:0,neck:0,air:0,jaw:0,look:0,hp:1e9,down:0,H:2.2,pit:0,fl:0,sx:0,hz:0,hy:0,spin:0,tail:0,drop:0}
const tip=()=>tipN.getWorldPosition(V())
function pose(t,p={},intro=0){
let d=st.last===null?0:clamp(t-st.last,0,.05);st.last=t;let E=(k,v,s)=>st[k]+=(v-st[k])*(1-Math.exp(-s*d)),a=p.act||{k:'idle',t:0},k=a.k,at=a.t,hp=p.hp??1,dead=hp<=0,speed=Math.hypot(p.dx||0,p.dz||0)
if(hp<st.hp-4&&st.hp<1e8)st.fl=.55;st.hp=hp;st.fl=max(0,st.fl-d*5);flashU.value=st.fl
let air=dead?0:clamp((p.y||0)/1.6),open=.08,jaw=.04+.03*sin(t*1.7),hz=0,hy=0,H=2.2+.05*sin(t*1.7),pit=0,spin=0,flapA=0,rate=2,heatV=0,tail=0
if(intro){k='roar';at=.9+.4*sin(t*2)}
switch(dead?'dead':k){
case 'roar':{let w=sm(at/.35)*(1-sm((at-1.5)/.4));hy=1*w;hz=-.6*w;jaw=.9*w;open=.95*w;pit=-.16*w;flapA=.35*w;break}
case 'bite':{let w=sm(at/.45)*(1-sm((at-.45)/.12)),o=sm((at-.45)/.1)*(1-sm((at-.75)/.3));hz=-1.1*w+1.6*o;hy=.7*w-1.5*o;jaw=.8*w+(at<.62?.7*o:0);open=.4*w;break}
case 'tail':{let w=sm(at/.6)*(1-sm((at-.65)/.2));H-=.5*w;hy=-.5*w;spin=at>.65?sm((at-.65)/.5)*2*PI:-.45*w;open=.25+.4*sm((at-.6)/.2)*(1-sm((at-1.1)/.2));tail=1;break}
case 'breath':{let w=sm(at/.7)*(1-sm((at-.75)/.15)),o=sm((at-.75)/.15)*(1-sm((at-3)/.3));hz=-1*w+.7*o;hy=.8*w-1.3*o;jaw=.25*w+.85*o;heatV=w+o;open=.35*w+.55*o;pit=-.08*w+.05*o;break}
case 'balls':{let u=((at-.35)%.35)/.35,o=at>.35&&at<(a.n||3)*.35+.45?1-u:0;hz=.5*o-.4*sm(at/.35);hy=.4-.5*o;jaw=.25+.6*o;heatV=.7;open=.3;break}
case 'rise':open=1;pit=-.25*(1-sm((at-.6)/.4));rate=9;break
case 'fly':open=1;rate=6.4;pit=.05;hy=-1;hz=.7;jaw=.3;heatV=.5;break
case 'hover':open=1;rate=9;pit=-.3;hy=.2;jaw=.4;heatV=.6;break
case 'dive':open=.45;pit=.75;hy=-.9;hz=.7;jaw=.8;rate=1;break
case 'land':{let w=1-sm(at/.7);H-=.95*w;hy=-1.1*w;open=.9*w+.1;jaw=.4*w;break}
case 'rest':H-=.35;hy=-1.7;hz=.3;jaw=.35+.15*sin(t*7);open=.12;break
case 'dead':H=1.0;hy=-3.0;hz=.8;open=.3;jaw=.35;break}
E('open',open,k=='roar'?7:6);E('air',air,7);E('H',mix(H,2.3,air),7);E('hz',hz,k=='bite'?26:9);E('hy',hy,k=='bite'?26:9);E('jaw',jaw,k=='bite'?30:14);E('pit',pit,6);E('look',dead?0:clamp(p.look||0,-1,1),6);E('down',dead?1:0,3);E('tail',tail,8)
st.spin=spin;st.flap+=d*rate*(1+.0);st.gait+=d*speed*.62;st.drop=dead?min(p.y||0,st.drop+d*(6+st.drop*3)):0
inner.rotation.set(st.pit,st.spin,st.down*.32);inner.position.y=(st.air*.15*sin(st.flap+1.2)-st.drop)
let Hh=st.H,br=sin(t*1.7)*.03,sway=sin(t*1.1)*.18,wk=min(1,speed/4)*(1-st.air),lk=st.look
// spine
let hip=Hh+.02*sin(st.gait*2)*wk,ch=Hh+.2+br+.05*sin(st.gait*2+1)*wk
S[5].set(0,hip,-1.5);S[6].set(0,Hh+.05,-.35);S[7].set(0,ch,.85)
for(let j=0;j<5;j++){let u=5-j,l=1.28*u,cur=(sway*(1-st.tail)+.12*sin(st.gait-u*.7)*wk)*u*u*.17+st.tail*.05*u*u,y=mix(max(.34,hip-.15*u-.075*u*u),hip-.12*u+.22*sin(st.flap-u*.8)*u*.22,st.air);S[5-u].set(cur,mix(y,.3+.02*u,st.down),-1.5-l)}
let nx=sin(lk*.9),top=V(0,ch+1.75+st.hy+.06*sin(t*1.7+.6),3.05+st.hz);top.y=max(top.y,.75-st.pit);let base=V(0,ch+.3,1.75);top.x=nx*2.1;top.z=max(top.z-(1-cos(lk*.9))*1.5,base.z+.75)
for(let j=0;j<6;j++){let u=j/5,b=sin(PI*u);S[8+j].lerpVectors(base,top,u);S[8+j].y+=b*.42*(1+.3*st.hy)+.15*sin(2*PI*u);S[8+j].z+=-.12*sin(2*PI*u)}
spine.update()
let f=spine.frames;spikes.forEach((o,j)=>{let u=.06+j/25*.9,r=round(u*84),F=f[r],h=rad(u)[1],z=(u<.3?.16+u:u<.68?.5:.36)*(j%2?1:.78);o.position.copy(F.p).addScaledVector(F.u,h*.93);m4.makeBasis(F.s,F.u,F.t);o.quaternion.setFromRotationMatrix(m4);o.scale.set(z*.42,z*1.5,z)})
{let F=f[1];blade.position.copy(f[0].p).addScaledVector(F.t,-.5);m4.makeBasis(F.s,F.u,F.t);blade.quaternion.setFromRotationMatrix(m4)}
// head looks along the neck's end, levelled towards the target
let end=f[84];head.position.copy(end.p);head.rotation.set((k=='breath'||k=='fly'?.22:.1)-st.hy*.12-(k=='roar'?.45*sm(at/.35)*(1-sm((at-1.5)/.4)):0)-st.pit*.6+st.down*.1,lk*.75,sin(t*.9)*.05,'YXZ');jawG.rotation.x=.75*st.jaw
heat.value=heatV;eyeM.color.set(dead?'#5a4a30':p.rage?'#ff5a1c':'#ffd84a');glow.material.opacity=clamp(heatV*.8)*(.8+.2*sin(t*40));glow.scale.setScalar(.6+1.3*heatV+.15*sin(t*31))
// wings
let fa=mix(.12+.04*sin(t*1.7)+flapA+.0,.2+.62*sin(st.flap),st.air)*st.open-(1-st.open)*.0-st.down*.35*st.open,sag=st.air*cos(st.flap)*st.open
for(let w of wings)wing(w,V(w.s*.5,ch+.72,.75),st.open,fa,sag)
// legs: planted feet step in diagonal pairs, tucked in flight
for(let L of legs){let ph=st.gait*1.25+(L.s>0)*PI+L.back*PI*.5*2,sw=max(0,sin(ph)),bx=L.back?.85:.82,bz=L.back?-1.55:1.0
L.hip.set(L.s*(L.back?.62:.66),(L.back?hip:ch)-.18,bz);let fz=bz+(L.back?.15:.25)+cos(ph)*-.75*wk,fy=.05+sw*.45*wk
L.foot.set(L.s*bx*1.12,fy,fz);L.foot.x=mix(L.foot.x,L.s*.75,st.air);L.foot.y=mix(L.foot.y,Hh-1.25,st.air);L.foot.z=mix(L.foot.z,bz-(L.back?1.5:.5),st.air);if(st.down)L.foot.x+=L.s*.7*st.down
L.ank.set(L.foot.x,L.foot.y+.48,L.foot.z-(L.back?.42:.2));let A=L.back?1.22:1.0,B=L.back?1.12:.95,D=d0.copy(L.ank).sub(L.hip),l=clamp(D.length(),.25,(A+B)*.999),x=(A*A-B*B+l*l)/(2*l),h=Math.sqrt(max(0,A*A-x*x));D.normalize();let bend=V(L.s*.25,0,L.back?1:-1).addScaledVector(D,-(L.back?1:-1)*D.z-L.s*.25*D.x).normalize();L.knee.copy(L.hip).addScaledVector(D,x).addScaledVector(bend,h)
stretch(L.up,L.hip,L.knee);stretch(L.lo,L.knee,L.ank);stretch(L.me,L.ank,vS.set(L.foot.x,L.foot.y+.1,L.foot.z));L.paw.position.copy(L.foot);L.paw.rotation.set(.9*st.air+sw*.5*wk,L.s*.18,0)}
// flames
let on=!dead&&k=='breath'&&at>.78&&at<3;if(on&&root.parent){root.updateMatrixWorld(true);let o=tip(),yaw=p.breathYaw??root.rotation.y,F=V(sin(yaw),0,cos(yaw)),dir=V(root.position.x,0,root.position.z).addScaledVector(F,14).setY((p.aimY||0)+.7).sub(o).normalize();puffAt+=d*78;while(puffAt>1){puffAt--;let q=puff[puffN++%FN];q.t=0;q.d=.62+Math.random()*.22;q.p.copy(o).addScaledVector(dir,Math.random()*.6);q.v.copy(dir).multiplyScalar(17+Math.random()*5);q.v.x+=(Math.random()-.5)*5.4;q.v.y+=(Math.random()-.4)*3;q.v.z+=(Math.random()-.5)*5.4}}
return h}
const round=Math.round
function flames(d,cam){let n=0;for(let q of puff){if(q.t>=q.d)continue;q.t+=d;let u=q.t/q.d;q.p.addScaledVector(q.v,d);q.v.multiplyScalar(1-1.1*d);if(q.p.y<.35){q.p.y=.35;q.v.y=abs(q.v.y)*.3}let s=(.45+3.1*u)*(u>.7?(1-u)/.3*.8+.2:1);q.p.y=max(q.p.y,s*.44);m4.compose(q.p,cam.quaternion,vS.set(s,s,s));fire.setMatrixAt(n,m4);fc.setRGB(1.25-.45*u,u<.3?1.05-1.3*u:max(.06,.66-.8*(u-.3)),u<.25?.5-1.7*u:.03);fire.setColorAt(n++,fc)}
fire.count=n;fire.instanceMatrix.needsUpdate=true;if(fire.instanceColor)fire.instanceColor.needsUpdate=true;fire.visible=n>0}
const h={dragon:true,root,inner,fire,pose,flames,tip,hands:()=>[tip(),tip()],state:st,reset(){st.last=null;st.hp=1e9;st.down=st.drop=st.fl=0;for(let q of puff)q.t=9},dispose(){root.removeFromParent();fire.removeFromParent()}}
return h}
return {build}})()
