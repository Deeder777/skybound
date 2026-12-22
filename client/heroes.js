// Skybound heroes: GLB loading, cel shading, spring bones and the pose library.
// Shared by the Arena, the gallery and Survival.
const Heroes=(()=>{
const T=THREE,{sin,cos,PI,min,max,abs,exp}=Math,tau=PI*2,V=(...a)=>new T.Vector3(...a)
const NAMES=['kael','aeris','neris','nox','chronis','ignis','volt','lyra','silka','lucent','orin','rosalind','mercia','garrick','vespera','kasim','celestine','morwen','ossian','astrea']
const GLOW=['#ff2f58','#5cffc5','#44caff','#a85cff','#ffd24a','#ff6a24','#ffee4a','#8f84ff','#ff62b4','#9ff4ff','#b48cff','#ff4f7a','#9ff6ff','#6fa0ff','#9be34c','#ffd27a','#bff0ff','#ff2a4a','#6affd0','#fff1a0']
const SIZE=[1.17,1.17,1.2,1.22,1.21,1.18,1.12,1.14,1.19,1.21,1.23,1.2,1.19,1.25,1.2,1.22,1.2,1.21,1.24,1.18]
// newer knights borrow the body language of an existing one: Orin Chronis, Rosalind Nox, Mercia Silka, Garrick Neris, Vespera Lyra,
// Kasim Nox, Celestine Lyra, Morwen Silka, Ossian Neris, Astrea Aeris
const LIKE=i=>i<10?i:[4,3,8,2,7,3,7,8,2,1][i-10]
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),smooth=x=>(x=clamp(x))*x*(3-2*x)
const here=document.currentScript?.src.replace(/[^/]*$/,'')??'client/',ASSET=here+'../assets/'
const gltf=[],pending=[],raw={};let clothTex,clothReady
const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
// ---------------------------------------------------------------- files
function script(src){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Missing '+src));document.head.append(s)})}
function bytes(b64){let s=atob(b64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
async function fetchAsset(name){
if(location.protocol==='file:'){await script(ASSET+'offline/'+name+'.js');let b=bytes(raw[name]);delete raw[name];return b}
let r=await fetch(ASSET+name);if(!r.ok)throw Error('Missing asset '+name);return r.arrayBuffer()}
function cloth(){return clothReady??=fetchAsset('cloth.webp').then(b=>createImageBitmap(new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'})).then(im=>{clothTex=new T.Texture(im);clothTex.flipY=false;clothTex.generateMipmaps=true;clothTex.minFilter=T.LinearMipmapLinearFilter;clothTex.anisotropy=4;clothTex.needsUpdate=true})}
function load(i){return pending[i]??=Promise.all([fetchAsset(NAMES[i]+'.glb').then(b=>loader.parseAsync(b,'')),cloth()]).then(([g])=>gltf[i]=g)}
const ready=i=>!!gltf[i]
// ---------------------------------------------------------------- shading
const vert=`
#include <common>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#ifdef TINTED
attribute vec4 color;
#endif
varying vec4 vC;varying vec2 vU;varying vec3 vN,vV,vW;uniform float line;uniform vec2 screen;
void main(){
#ifdef TINTED
vC=color;
#else
vC=vec4(1.);
#endif
vU=uv;
#include <beginnormal_vertex>
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
vN=normalize(transformedNormal);vV=-mvPosition.xyz;
#include <worldpos_vertex>
#ifndef USE_SHADOWMAP
vec4 worldPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
worldPosition=instanceMatrix*worldPosition;
#endif
worldPosition=modelMatrix*worldPosition;
#endif
vW=worldPosition.xyz;
#ifdef LINE
vec4 n=projectionMatrix*vec4(vN,0.);float w=line*clamp(2.6/gl_Position.w,.34,1.25);
gl_Position.xy+=normalize(n.xy+1e-6)*w*gl_Position.w*2./screen;gl_Position.z+=.00012*gl_Position.w;
#else
#include <shadowmap_vertex>
#endif
#include <fog_vertex>
}`
const frag=`
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform sampler2D map;uniform vec3 glow,rimC;uniform float awake,sweep,solid,flash,tm;uniform vec3 ghost;uniform float ghostA;
varying vec4 vC;varying vec2 vU;varying vec3 vN,vV,vW;
vec3 lin(vec3 c){return pow(clamp(c,0.,1.),vec3(2.2));}
float n3(vec3 p){return fract(sin(dot(floor(p),vec3(12.9898,78.233,37.719)))*43758.5453);}
void main(){
vec4 tx=texture2D(map,vU);float a=vC.a;vec3 base;float fold=1.,alpha=1.;
#ifdef CLOTH
if(tx.a<.45)discard;base=lin(vC.rgb);fold=tx.r;
#endif
#ifdef SKIN
base=tx.rgb;
#endif
#ifdef EYES
base=tx.rgb;alpha=tx.a;if(alpha<.02)discard;
#endif
#ifdef HAIR
base=lin(vC.rgb);
#endif
// awakened parts burn in from the ground up, base-only parts burn away
float edge=0.;
#ifdef AWAKEN
float h=vW.y-sweep+.16*n3(vW*19.);if(h>0.)discard;edge=smoothstep(-.22,0.,h);
#endif
#ifdef LINE
if(a<.12)discard;
vec3 col=base*base*.22*mix(vec3(1.),vec3(.75,.7,1.15),.6)+vec3(.006,.003,.012);
#ifdef SKIN
col=vec3(.16,.045,.04)*(.35+base);
#endif
#else
vec3 N=normalize(vN),E=normalize(vV);
#ifdef TWO
if(!gl_FrontFacing)N=-N;
#endif
vec3 L=vec3(.3,.8,.5),LC=vec3(2.);float sh=1.;
#if NUM_DIR_LIGHTS>0
L=directionalLights[0].direction;LC=directionalLights[0].color;sh=getShadowMask();
#endif
float lum=dot(LC,vec3(.333));vec3 tint=mix(vec3(1.),LC/max(lum,.001),.35);float power=clamp(.66+lum*.17,.75,1.12);
float nl=dot(N,L)*.5+.5,f=nl*mix(.62,1.,sh);
vec3 col;
#ifdef SKIN
f=nl*mix(.8,1.,sh);float s1=smoothstep(.455,.50,f),s2=smoothstep(.2,.3,f);
vec3 sc=base*vec3(.80,.57,.56);col=mix(mix(sc*.84,sc,s2),base,s1);
#endif
#ifdef EYES
col=base*mix(.83,1.,sh);
#endif
#ifdef CLOTH
f+= (fold-.93)*.55;
float s1=smoothstep(.47,.515,f),s2=smoothstep(.27,.31,f);
vec3 sc=base*vec3(.50,.45,.66)+vec3(.0,.0,.006),dk=base*vec3(.27,.23,.43);
col=mix(mix(dk,sc,s2),base,s1);
vec3 H=normalize(L+E);float nh=max(0.,dot(N,H));
if(a<.12){col=base*1.22;}
else if(a<.37){float q=.5+.5*dot(N,E);float g1=step(.82,q)+.6*step(.55,fract(dot(N,vec3(3.1,2.3,4.7))));col=mix(base*.55,base*1.25,clamp(g1,0.,1.))+vec3(.5)*smoothstep(.86,.95,nh);}
else if(a<.62){vec3 r=reflect(-E,N);float band=smoothstep(-.12,.02,r.y+.22*N.x)*.55+smoothstep(.42,.5,r.y)*.6;col=mix(base*vec3(.33,.3,.45),base*1.06,band*(.4+.6*s1))+base*.75*smoothstep(.9,.95,nh)*s1+.4*smoothstep(.975,.985,nh)*s1;}
else if(a<.87){col+=base*.45*smoothstep(.86,.93,nh)*s1;}
#endif
#ifdef HAIR
float s1=smoothstep(.43,.49,f),s2=smoothstep(.2,.26,f);vec3 sc=base*vec3(.56,.5,.74),dk=base*vec3(.33,.28,.5);
col=mix(mix(dk,sc,s2),base,s1);
float st=.5+.5*sin(vU.x*37.+sin(vU.x*91.)*1.7);vec3 hN=normalize(N+vec3(0.,.12+.1*st,0.));float ring=pow(max(0.,1.-abs(dot(hN,normalize(E+vec3(0.,.62,0.)))-.82)*6.5),1.);
col+=(base*.55+.16)*smoothstep(.45,.62,ring)*(.35+.65*s1);
col*=1.-.13*st*smoothstep(.15,.9,vU.y);
#endif
col*=tint*power;
vec3 amb=ambientLightColor;
#if NUM_HEMI_LIGHTS>0
amb+=getHemisphereLightIrradiance(hemisphereLights[0],N);
#endif
col*=mix(vec3(1.),amb/max(.001,dot(amb,vec3(.333))),.22);
#if NUM_POINT_LIGHTS>0
for(int i=0;i<NUM_POINT_LIGHTS;i++){vec3 d=pointLights[i].position+vV;float r=length(d),at=pow(clamp(1.-r/max(.01,pointLights[i].distance),0.,1.),2.);col+=base*pointLights[i].color*at*.11*smoothstep(.45,.6,dot(N,d/r)*.5+.5);}
#endif
#ifndef EYES
float fr=1.-max(0.,dot(N,E));float rim=smoothstep(.62,.72,fr)*smoothstep(.3,.75,dot(N,normalize(vec3(-L.x,.35,-abs(L.z))))*.5+.5);

#ifdef HAIR
col+=base*.16*rim;
#else
col+=(rimC*.1+base*.5)*rim;
#endif

col+=glow*awake*smoothstep(.5,1.,fr)*.62;
#endif
#endif
#ifdef EYES
col=mix(col,base*1.5+glow*.18,awake*.8);
#endif
col=mix(col,glow*1.9+.2,edge);col=mix(col,vec3(1.),flash*.75);
if(ghostA>0.){float g=.45+.55*pow(clamp(1.-abs(dot(normalize(vN),normalize(vV))),0.,1.),1.4);col=ghost*(g+.25*dot(col,vec3(.4)));alpha*=ghostA*(.35+g);}
gl_FragColor=vec4(max(col,0.),clamp(alpha*solid,0.,1.));
#include <colorspace_fragment>
#include <fog_fragment>
}`
const shared={screen:{value:new T.Vector2(1600,900)},tm:{value:0}}
function toon(kind,map,own,o={}){
let d={[kind]:1};if(kind!='SKIN'&&kind!='EYES')d.TINTED=1;if(o.two)d.TWO=1;if(o.line)d.LINE=1;if(o.awaken)d.AWAKEN=1
let m=new T.ShaderMaterial({defines:d,vertexShader:vert,fragmentShader:frag,lights:true,fog:true,side:o.line?T.BackSide:o.two?T.DoubleSide:T.FrontSide,transparent:kind=='EYES'||!!o.clear,depthWrite:kind!='EYES',
uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...T.UniformsUtils.clone(T.UniformsLib.fog),map:{value:map},line:{value:o.line||0},solid:{value:1},flash:own.flash,glow:own.glow,rimC:own.rim,awake:own.awake,sweep:own.sweep,ghost:own.ghost,ghostA:own.ghostA,...shared}})
if(kind=='EYES'){m.polygonOffset=true;m.polygonOffsetFactor=-1}
return m}
// ---------------------------------------------------------------- poses
// Rest is a T-pose facing +Z. Arms: z lowers, x swings (negative forward), y twists. Elbow y bends forward.
const side=s=>s?'R':'L',sg=s=>s?1:-1
const B={hips:'J_Bip_C_Hips',spine:'J_Bip_C_Spine',chest:'J_Bip_C_Chest',up:'J_Bip_C_UpperChest',neck:'J_Bip_C_Neck',head:'J_Bip_C_Head'}
for(let s of 'LR')Object.assign(B,{['sh'+s]:`J_Bip_${s}_Shoulder`,['arm'+s]:`J_Bip_${s}_UpperArm`,['el'+s]:`J_Bip_${s}_LowerArm`,['ha'+s]:`J_Bip_${s}_Hand`,['leg'+s]:`J_Bip_${s}_UpperLeg`,['kn'+s]:`J_Bip_${s}_LowerLeg`,['ft'+s]:`J_Bip_${s}_Foot`,['to'+s]:`J_Bip_${s}_ToeBase`})
// shorthand: A(side, forward, out, twist, elbow, wristx, wristz); values are for either side and mirrored here
const arm=(s,fwd,out,tw=0,el=.25,wx=0,wz=0)=>({['arm'+s]:[-fwd,(s=='L'?-1:1)*tw,(s=='L'?-1:1)*(1.35-out)],['el'+s]:[0,(s=='L'?-1:1)*el,0],['ha'+s]:[wx,0,(s=='L'?-1:1)*wz]})
const leg=(s,fwd,out,kn,ft=null)=>({['leg'+s]:[-fwd,0,(s=='L'?1:-1)*out],['kn'+s]:[kn,0,0],['ft'+s]:[ft??(fwd-kn)*.9,0,0]})
const body=(lean,turn=0,tilt=0,hy=0,head=0)=>({hips:[0,turn*.35,tilt*.4],spine:[lean*.4,turn*.25,tilt*.3],chest:[lean*.35,turn*.3,tilt*.3],up:[lean*.25,turn*.3,0],neck:[-lean*.3,-turn*.4,-tilt*.3],head:[-lean*.45+head,-turn*.55,-tilt*.3],_y:hy})
const P=(...a)=>Object.assign({},...a)
// grip: how closed each hand rests
const CFG=[
{// Deeder: greatsword over the shoulder, full-body cleaves
grip:[.5,1],idle:P(body(.05,-.22,.02,-.03),arm('L',.15,.34,.2,.7),arm('R',-.35,.5,0,.5,.9,.1),leg('L',.28,.1,.3),leg('R',-.16,.2,.22)),
wind:P(body(-.1,-.95,0,-.1),arm('L',1.5,.3,.7,1.35),arm('R',2.35,.55,.3,1.5,.4,0),leg('L',.6,.12,.5),leg('R',-.4,.24,.4)),
hit:P(body(.42,.95,0,-.17,-.1),arm('L',.9,.8,.2,.5),arm('R',1.05,-.35,-.2,.12,.5,0),leg('L',.9,.1,.95),leg('R',-.75,.2,.5)),
alt:P(body(.1,1.05,0,-.1),arm('L',.6,.4,0,1),arm('R',1.45,-.75,.5,1.2,.3,0),leg('L',-.35,.12,.5),leg('R',.5,.24,.5)),
althit:P(body(.35,-.9,0,-.15),arm('L',.4,1.1,0,.4),arm('R',1.25,.85,0,.15,.7,0),leg('L',-.7,.1,.5),leg('R',.85,.2,.9)),
swind:P(body(-.15,0,0,-.08),arm('L',2.2,.4,0,.9),arm('R',2.6,.3,0,.9),leg('L',.3,.2,.4),leg('R',-.2,.25,.3)),
shit:P(body(.55,0,0,-.32),arm('L',.9,.15,.4,.45),arm('R',1.0,.1,.4,.45,1.2,0),leg('L',.95,.25,1.4),leg('R',-.3,.3,1.1))},
{// Aeris: light, floating, fan sweeps
grip:[.25,.95],float:.1,idle:P(body(-.03,.12,-.04,0),arm('L',.2,.62,.2,.55,0,-.3),arm('R',.25,.55,.1,.95,0,-.2),leg('L',.12,.02,.15,-.5),leg('R',-.1,.04,.45,-.75)),
wind:P(body(-.12,-.6,.1),arm('L',.5,.9,0,.4),arm('R',1.2,-.35,0,1.7),leg('L',.35,.06,.5),leg('R',-.25,.08,.6)),
hit:P(body(.12,.55,-.1),arm('L',-.4,1.1,0,.3),arm('R',1.5,.75,0,.15),leg('L',.4,.05,.5),leg('R',-.5,.05,.4,-.7)),
hold:P(body(-.06,.2,0),arm('L',1.2,.7,0,.3,0,-.4),arm('R',1.75,.35,0,.35,0,-.3),leg('L',.2,.03,.4,-.6),leg('R',-.22,.05,.5,-.8)),
swind:P(body(.3,0,0,-.2),arm('L',-.5,.5,0,.3),arm('R',-.5,.5,0,.3),leg('L',.7,.1,1.2),leg('R',.5,.1,1.2)),
shit:P(body(-.25,0,0,.12),arm('L',.3,1.75,0,.1),arm('R',.3,1.75,0,.1),leg('L',.1,.03,.1,-.8),leg('R',-.2,.03,.35,-.9))},
{// Neris: upright spear discipline
grip:[.45,1],idle:P(body(-.02,-.1),arm('L',-.12,.22,-.3,.5),arm('R',.5,.36,0,1.15,1.0,0),leg('L',.1,.04,.08),leg('R',-.06,.06,.06)),
wind:P(body(-.05,-.8,0,-.1),arm('L',1.35,.2,.2,.45),arm('R',.1,.65,0,1.75,.1,0),leg('L',.65,.08,.7),leg('R',-.4,.16,.3)),
hit:P(body(.35,.65,0,-.16),arm('L',.2,.9,0,.5),arm('R',1.45,-.05,0,.08,.1,0),leg('L',.95,.06,1),leg('R',-.75,.12,.3)),
swind:P(body(-.1,0),arm('L',.6,.3,.5,1.5),arm('R',.6,.3,.5,1.5),leg('L',.2,.06,.3),leg('R',.05,.08,.3)),
shit:P(body(-.12,0),arm('L',.6,1.25,0,.3),arm('R',2.3,.45,0,.3,.6,0),leg('L',.2,.06,.2),leg('R',-.2,.08,.2))},
{// Nox: low, coiled iaido
grip:[.6,1],idle:P(body(.1,.28,0,-.04,.04),arm('L',.1,.12,.2,.6),arm('R',.05,.3,0,.35,.5,0),leg('L',-.12,.1,.2),leg('R',.22,.12,.28)),
wind:P(body(.3,1.15,0,-.18),arm('L',.5,.15,.4,1.1),arm('R',.95,-.75,.2,1.35,.6,0),leg('L',-.55,.12,.6),leg('R',.85,.15,1.05)),
hit:P(body(.18,-.9,0,-.14),arm('L',-.5,.7,0,.4),arm('R',1.5,1.15,0,.06,.4,0),leg('L',-.85,.1,.45),leg('R',.95,.12,.95)),
swind:P(body(.5,0,0,-.35),arm('L',.7,.1,.5,1.2),arm('R',1,-.3,.3,1.4),leg('L',.9,.2,1.6),leg('R',.4,.25,1.5)),
shit:P(body(-.25,0,0,-.03),arm('L',.2,1.5,0,.2),arm('R',.2,1.5,0,.2,.6,0),leg('L',.3,.25,.4),leg('R',-.3,.25,.3))},
{// Chronis: unhurried conductor
grip:[.2,1],idle:P(body(-.04,.1),arm('L',.25,.12,.5,1.75,0,.1),arm('R',.55,.38,0,1.1,1.0,0),leg('L',.06,.05,.05),leg('R',-.04,.05,.05)),
wind:P(body(-.06,-.35),arm('L',1.6,.35,0,1.2,0,-.4),arm('R',1.1,.5,0,1.3,.7,0),leg('L',.25,.06,.25),leg('R',-.2,.08,.15)),
hit:P(body(.1,.4),arm('L',1.62,.25,0,.05,0,-1.2),arm('R',.9,.8,0,.8,.6,0),leg('L',.45,.06,.4),leg('R',-.4,.08,.15)),
swind:P(body(.1,0),arm('L',1.2,.1,.5,1.6),arm('R',1.2,.1,.5,1.6,.6,0),leg('L',.15,.06,.2),leg('R',0,.08,.2)),
shit:P(body(-.2,0,0,.03),arm('L',1.2,1.3,0,.3,0,-.5),arm('R',2.5,.5,0,.25,.4,0),leg('L',.1,.06,.1),leg('R',-.15,.08,.1))},
{// Ignis: boxer's bounce
grip:[1,1],idle:P(body(.2,-.3,0,-.07),arm('L',1.0,.32,.15,1.75),arm('R',.75,.28,.15,2.0),leg('L',.45,.16,.6),leg('R',-.25,.2,.45)),
wind:P(body(.12,-.85,0,-.1),arm('L',1.15,.2,.1,1.7),arm('R',.2,.55,0,2.15),leg('L',.55,.14,.7),leg('R',-.4,.2,.5)),
hit:P(body(.4,.95,0,-.14),arm('L',.5,.35,.1,2.1),arm('R',1.55,-.12,0,.03),leg('L',.85,.12,.95),leg('R',-.75,.16,.4)),
alt:P(body(.12,.85,0,-.1),arm('R',1.15,.2,.1,1.7),arm('L',.2,.55,0,2.15),leg('L',.4,.16,.6),leg('R',.1,.2,.5)),
althit:P(body(.4,-.95,0,-.14),arm('R',.5,.35,.1,2.1),arm('L',1.55,-.12,0,.03),leg('L',.6,.12,.8),leg('R',-.3,.16,.5)),
end:P(body(-.05,-.5,0,.05),arm('L',.4,.6,0,1.4),arm('R',2.75,.05,0,.25),leg('L',.25,.12,.2),leg('R',-.25,.16,.3,-.4)),
swind:P(body(.55,0,0,-.34),arm('L',-.5,.35,0,1.2),arm('R',-.5,.35,0,1.2),leg('L',.95,.16,1.65),leg('R',.75,.2,1.6)),
shit:P(body(.6,0,0,-.36),arm('L',-.4,.9,0,.5),arm('R',1.3,0,0,.15),leg('L',1.1,.2,1.6),leg('R',-.2,.25,1.2))},
{// Volt: forward crouch, clawed
grip:[.55,.55],idle:P(body(.34,.15,0,-.12,.05),arm('L',.35,.5,0,1.15),arm('R',.3,.55,0,1.2),leg('L',.6,.14,.95),leg('R',-.15,.2,.65)),
wind:P(body(.1,-.7,0,-.1),arm('L',1.3,.4,0,.4),arm('R',.9,.8,0,2.0),leg('L',.65,.12,.9),leg('R',-.4,.2,.6)),
hit:P(body(.4,.6,0,-.14),arm('L',-.5,.7,0,.6),arm('R',1.55,.02,0,.04),leg('L',.95,.1,1.1),leg('R',-.75,.16,.4)),
swind:P(body(.6,0,0,-.3),arm('L',.5,.1,.6,1.8),arm('R',.5,.1,.6,1.8),leg('L',.95,.16,1.6),leg('R',.6,.2,1.5)),
shit:P(body(-.3,0,0,.04),arm('L',.1,1.35,0,.7),arm('R',.1,1.35,0,.7),leg('L',.35,.2,.4),leg('R',-.35,.22,.35))},
{// Lyra: theatrical astrologer
grip:[.2,.95],idle:P(body(-.02,-.14,.05),arm('L',.15,.5,.1,.5,0,-.3),arm('R',.75,.3,.1,1.45,.5,0),leg('L',.05,.03,.05),leg('R',-.1,.1,.3,-.3)),
wind:P(body(-.08,-.5,.06),arm('L',.9,.7,0,.7),arm('R',2.2,.55,0,1.1,.3,0),leg('L',.3,.05,.3),leg('R',-.25,.08,.3)),
hit:P(body(.14,.45,-.04),arm('L',-.2,.95,0,.3),arm('R',1.6,.1,0,.1,.2,0),leg('L',.55,.05,.5),leg('R',-.5,.08,.25)),
swind:P(body(.2,.3,0,-.12),arm('L',1.2,0,.3,1.6),arm('R',1.2,0,.3,1.6),leg('L',.4,.04,.7),leg('R',.2,.06,.7)),
shit:P(body(-.18,-.3,0,.08),arm('L',.8,1.45,0,.1),arm('R',1.9,.85,0,.1),leg('L',.1,.04,.1,-.7),leg('R',-.3,.05,.6,-.8))},
{// Silka: puppeteer hands held high
grip:[.15,.15],idle:P(body(-.04,.16,-.05),arm('L',.95,.42,.1,1.15,0,.35),arm('R',.6,.48,.1,1.35,0,.35),leg('L',.18,-.02,.12),leg('R',-.12,.03,.1)),
wind:P(body(-.1,-.45,0),arm('L',1.9,.6,0,1.3,0,-.5),arm('R',1.9,.6,0,1.4,0,-.5),leg('L',.3,.04,.3),leg('R',-.25,.06,.2)),
hit:P(body(.2,.35,0,-.05),arm('L',1.5,.3,0,.1,0,.5),arm('R',1.6,.2,0,.06,0,.5),leg('L',.6,.04,.55),leg('R',-.5,.06,.2)),
hold:P(body(-.08,.1,0),arm('L',1.75,.42,0,.55,0,.4),arm('R',1.95,.35,0,.45,0,.4),leg('L',.35,.04,.3),leg('R',-.3,.06,.15)),
swind:P(body(.1,0,0,-.06),arm('L',1.1,-.3,.3,1.3),arm('R',1.1,-.3,.3,1.3),leg('L',.3,.04,.4),leg('R',.1,.06,.4)),
shit:P(body(-.2,0,0,.03),arm('L',1.5,1.15,0,.2,0,-.4),arm('R',1.5,1.15,0,.2,0,-.4),leg('L',.15,.02,.1),leg('R',-.25,.04,.2))},
{// Lucent: fencing salute
grip:[1,1],idle:P(body(-.04,.35,0),arm('L',.5,.4,.4,1.5),arm('R',.45,.35,0,1.05,.25,0),leg('L',-.14,.06,.1),leg('R',.16,.08,.1)),
wind:P(body(-.06,.6,0,-.06),arm('L',.2,.9,0,1.2),arm('R',1.3,.2,0,1.9,-.1,0),leg('L',-.35,.08,.4),leg('R',.45,.1,.6)),
hit:P(body(.25,-.5,0,-.16),arm('L',-.6,1.15,0,.4),arm('R',1.55,.15,0,.04,.05,0),leg('L',-.85,.1,.2),leg('R',1.0,.08,1.1)),
swind:P(body(.05,0,0,-.03),arm('L',1.3,.05,.3,1.5),arm('R',1.4,.05,.3,1.7,-.4,0),leg('L',.1,.06,.15),leg('R',.05,.08,.15)),
shit:P(body(-.15,0),arm('L',.5,1.35,0,.2),arm('R',.5,1.35,0,.2,.2,0),leg('L',.15,.08,.15),leg('R',-.2,.1,.15))}]
const FLY=P(body(.3,0,0),arm('L',-.35,.75,0,.35),arm('R',-.35,.75,0,.35),leg('L',.15,.04,.3,-.75),leg('R',-.25,.05,.55,-.85))
const DASH=P(body(.75,0,0,-.22),arm('L',-1.1,.35,0,.35),arm('R',-1.1,.35,0,.35),leg('L',1.15,.05,1.0),leg('R',-.9,.06,.4))
const HURT=P(body(-.45,.25,.15,-.06,.2),arm('L',.2,.8,0,.9),arm('R',.1,.85,0,.9),leg('L',.45,.1,.5),leg('R',-.25,.16,.35))
const DOWN=P(body(1.1,.2,.12,-.46,.1),arm('L',.5,.25,0,.5),arm('R',.35,.3,0,.6),leg('L',1.15,.16,1.95),leg('R',-.05,.16,1.75,.9))
const STUN=P(body(-.15,.1,.05),arm('L',.6,.7,0,.8),arm('R',.5,.75,0,.9),leg('L',.2,.1,.3),leg('R',-.15,.1,.2))
const HANG=P(body(-.35,0,0,.0,.3),arm('L',.2,1.5,0,.3),arm('R',.2,1.5,0,.3),leg('L',.25,.06,.5,-.8),leg('R',-.1,.08,.7,-.8))
const GATHER=P(body(.5,0,0,-.28),arm('L',.9,.1,.4,1.7),arm('R',.9,.1,.4,1.7),leg('L',.85,.14,1.4),leg('R',.35,.18,1.25))
const BURST=P(body(-.4,0,0,.06,.1),arm('L',.15,1.4,0,.35,0,-.3),arm('R',.15,1.4,0,.35,0,-.3),leg('L',.2,.18,.2,-.5),leg('R',-.25,.2,.35,-.6))
const WIN=[0,1,2,3,4,5,6,7,8,9].map(i=>P(body(-.08,i%2?.2:-.2),i==5||i==6?P(arm('L',.5,.5,0,1.9),arm('R',2.9,.15,0,.2)):i==0?P(arm('L',.1,.3,0,.6),arm('R',2.5,.25,0,.35,.3,0)):P(arm('L',.2,.25,.3,1.5),arm('R',2.1,.45,0,.5)),leg('L',.12,.1,.08),leg('R',-.08,.12,.06)))
// Victory dance, three seconds: easy arm swings, "you" (point at the rival), "I'm taller" (flat hand overhead), then a call-me hand.
const DANCE=(()=>{
let sway=q=>P(body(.04,.3*q,.16*q,-.03,.05),arm('L',q>0?.95:.55,q>0?.6:.2,0,q>0?1.15:1.35),arm('R',q>0?.55:.95,q>0?.2:.6,0,q>0?1.35:1.15),leg('L',.1,.16,.22),leg('R',.1,.16,.22))
let you=P(body(.1,.35,-.08,-.03),arm('R',1.5,.12,0,.12),arm('L',-.25,.62,0,1.75),leg('L',.3,.16,.35),leg('R',-.15,.2,.12))
let tall=P(body(-.08,-.12,.1,.0,-.05),arm('R',2.35,.55,0,1.25,0,.6),arm('L',-.25,.62,0,1.75),leg('L',.02,.14,.05),leg('R',.06,.24,.3))
let call=P(body(-.06,.18,-.12,-.02,-.02),arm('R',.75,.55,0,2.25),arm('L',-.25,.62,0,1.75),leg('L',.06,.2,.12),leg('R',.12,.22,.3))
return [[0,sway(1)],[.36,sway(-1)],[.72,sway(1)],[1.08,sway(-1)],[1.42,you],[1.8,you],[2.02,tall],[2.4,tall],[2.62,call],[9e9,call]]})()
const FINGERS={you:{Index:0},call:{Thumb:0,Little:0},tall:{Thumb:0,Index:0,Middle:0,Ring:0,Little:0}}
// Weapon direction then edge direction, in body space (x left, y up, z forward)
const AIM=[
{idle:[-.35,-.62,.7, 0,-.7,-.6],wind:[-.35,.8,-.75, 0,.5,.8],hit:[.75,-.45,.6, .6,-.75,-.2],alt:[.85,.45,-.3, -.4,.2,.8],althit:[-.95,-.05,.45, -.5,-.1,-.8],swind:[0,.75,-.75, 0,.6,.7],shit:[0,-.75,.65, 0,-.6,-.7]},
{idle:[.1,.72,.55, 1,0,0],wind:[.7,.6,-.1, 1,0,0],hit:[-.7,.35,.75, -1,0,.2],hold:[-.15,.75,.75, 1,0,0],swind:[-.6,-.6,-.4, 1,0,0],shit:[-.9,.5,0, 0,.4,.8]},
{idle:[.04,1,.06, 0,0,1],wind:[.35,-.05,1, 0,1,0],hit:[.05,-.06,1, 0,1,0],swind:[0,1,.1, 0,0,1],shit:[-.1,1,.1, 0,0,1]},
{idle:[-.25,-.55,-.75, 0,-.8,.6],wind:[.75,-.2,-.65, .5,0,.8],hit:[-.85,.25,.55, -.6,0,-.7],swind:[.5,-.1,-.8, 0,-1,0],shit:[-.85,.55,.1, 0,.2,1]},
{idle:[-.03,1,.05, 1,0,0],wind:[-.1,1,-.2, 1,0,0],hit:[-.1,.95,.35, 1,0,0],swind:[0,1,.15, 1,0,0],shit:[-.1,1,.1, 1,0,0]},
null,null,
{idle:[-.1,.75,.5, 1,0,0],wind:[-.2,.9,-.45, 1,0,0],hit:[0,.12,1, 1,0,0],swind:[0,1,.2, 1,0,0],shit:[-.4,.9,.2, 1,0,0]},
{idle:[-.1,-.55,.75, 1,0,0],wind:[0,.3,1, 1,0,0],hit:[0,.1,1, 1,0,0],hold:[0,.2,1, 1,0,0],swind:[0,-.5,.8, 1,0,0],shit:[-.5,0,.8, 1,0,0]},
{idle:[-.08,.95,.3, 1,0,0],wind:[.15,.25,1, 0,1,0],hit:[.02,.02,1, 0,1,0],swind:[0,1,.05, 1,0,0],shit:[-.5,.85,.2, 1,0,0]}]
const ZERO=[0,0,0]
// ---------------------------------------------------------------- springs
// stiffness, damping, gravity, radius, wind response and the furthest each link may bend from rest
const KIND={sk:{k:66,d:8,g:.6,r:.045,w:.35,m:.24},cp:{k:26,d:4.4,g:.95,r:.06,w:1,m:.6},hr:{k:105,d:9,g:.32,r:.03,w:.8,m:.5},rb:{k:17,d:3.6,g:.8,r:.02,w:1,m:.75},wg:{k:60,d:7,g:0,r:0,w:.4,m:.35}}
const q1=new T.Quaternion(),q2=new T.Quaternion(),v1=V(),v2=V(),v3=V(),m1=new T.Matrix4(),e1=new T.Euler()
class Springs{
constructor(root,bones){this.root=root;this.list=[];this.col=[]
for(let n in bones){let m=/^(sk|cp|hr|rb|wg)(\d+)_(\d+)$/.exec(n);if(!m)continue
let b=bones[n],c=bones[m[1]+m[2]+'_'+(+m[3]+1)];if(!c)continue
this.list.push({b,c,kind:m[1],cfg:KIND[m[1]],col:+m[2],row:+m[3],axis:c.position.clone().normalize(),len:c.position.length(),p:V(),v:V(),q0:b.quaternion.clone(),live:false})}
this.list.sort((a,b)=>a.row-b.row)
let cap=(a,b,r)=>{if(bones[a]&&bones[b])this.col.push({a:bones[a],b:bones[b],r,p:V(),q:V()})}
for(let s of 'LR'){cap(`J_Bip_${s}_UpperLeg`,`J_Bip_${s}_LowerLeg`,.085);cap(`J_Bip_${s}_LowerLeg`,`J_Bip_${s}_Foot`,.062)}
cap('J_Bip_C_Hips','J_Bip_C_Chest',.125);cap('J_Bip_C_Chest','J_Bip_C_Neck',.12)}
reset(){for(let s of this.list)s.live=false}
step(dt,wind){
let S=this.root.scale.y
for(let c of this.col){c.p.setFromMatrixPosition(c.a.matrixWorld);c.q.setFromMatrixPosition(c.b.matrixWorld)}
let n=dt>.02?2:1,h=dt/n
for(let s of this.list){let {b,cfg}=s,par=b.parent;
par.getWorldQuaternion(q1);b.position.length();v1.copy(b.position).applyMatrix4(par.matrixWorld)           // joint in world
let L=s.len*S;v2.copy(s.axis).applyQuaternion(q2.copy(q1).multiply(s.q0))                                    // rest direction
if(!s.live||s.p.distanceTo(v1)>L*3){s.p.copy(v1).addScaledVector(v2,L);s.v.set(0,0,0);s.live=true}
for(let j=0;j<n;j++){
v3.copy(v1).addScaledVector(v2,L).sub(s.p).multiplyScalar(cfg.k);v3.y-=9.8*cfg.g;v3.addScaledVector(wind,cfg.w)
s.v.addScaledVector(v3,h).multiplyScalar(exp(-cfg.d*h));let sp=s.v.length();if(sp>14)s.v.multiplyScalar(14/sp)
s.p.addScaledVector(s.v,h)}
if(cfg.r)for(let c of this.col){ // keep cloth and hair outside the limbs
if(s.kind=='hr'&&c.r<.1)continue
v3.copy(c.q).sub(c.p);let t=clamp(v2.copy(s.p).sub(c.p).dot(v3)/max(1e-6,v3.lengthSq()));v3.multiplyScalar(t).add(c.p);v2.copy(s.p).sub(v3);let d=v2.length(),r=(c.r+cfg.r*.5)*S;if(d<r&&d>1e-5){s.p.addScaledVector(v2,(r-d)/d);s.v.multiplyScalar(.8)}}
v2.copy(s.p).sub(v1).normalize();v3.copy(s.axis).applyQuaternion(q2.copy(q1).multiply(s.q0));let bend=Math.acos(clamp(v2.dot(v3),-1,1));if(bend>cfg.m){v2.lerp(v3,1-cfg.m/bend).normalize();s.v.multiplyScalar(.7)}s.p.copy(v1).addScaledVector(v2,L)
// local rotation that takes the rest axis to the simulated direction
v3.copy(v2).applyQuaternion(q2.copy(q1).invert());b.quaternion.setFromUnitVectors(s.axis,v3);b.updateMatrix();b.matrixWorld.multiplyMatrices(par.matrixWorld,b.matrix)}}
}
// ---------------------------------------------------------------- instance
function build(I,opts={}){
let i=LIKE(I),src=gltf[I],scene=T.cloneSkinned(src.scene),root=new T.Group(),bones={},own={glow:{value:new T.Color(GLOW[I])},rim:{value:new T.Color('#cfe0ff')},awake:{value:0},sweep:{value:-9},flash:{value:0},ghost:{value:new T.Color(GLOW[i])},ghostA:{value:opts.ghost||0}}
root.add(scene);root.scale.setScalar(SIZE[I]);root.name='hero-'+NAMES[I]
let meshes=[],lines=[],faceMesh=[],awMesh=[],find={}
scene.traverse(o=>{if(o.isBone||/^(J_|sk|cp|hr|rb|wg|Root)/.test(o.name))bones[o.name]=o;if(o.isMesh)meshes.push(o);find[o.name]=o})
for(let o of meshes){
let name=o.material.name,tex=o.material.map,kind=name=='skin'?'SKIN':name=='eyes'?'EYES':name=='hair'?'HAIR':'CLOTH'
let aw=/Awaken/.test(o.name),o2={two:kind=='HAIR'?0:0,awaken:aw}
if(opts.ghost)o2.clear=true
o.material=toon(kind,kind=='CLOTH'?clothTex:tex??clothTex,own,o2);o.frustumCulled=false
if(tex)tex.anisotropy=4
o.castShadow=kind!='EYES'&&!opts.ghost;o.receiveShadow=!opts.ghost;if(kind=='EYES')o.renderOrder=2
if(o.morphTargetInfluences)faceMesh.push(o);if(aw)awMesh.push(o)
if(kind!='EYES'&&!opts.ghost){
let l=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,toon(kind,o.material.uniforms.map.value,own,{line:kind=='SKIN'?1.5:kind=='HAIR'?2:2.1,awaken:aw})):new T.Mesh(o.geometry,toon(kind,o.material.uniforms.map.value,own,{line:2.1,awaken:aw}))
if(o.isSkinnedMesh)l.bind(o.skeleton,o.bindMatrix);if(o.morphTargetInfluences){l.morphTargetInfluences=o.morphTargetInfluences;l.morphTargetDictionary=o.morphTargetDictionary}
l.frustumCulled=false;l.isLine2=true;l.castShadow=false;o.add(l);if(!o.isSkinnedMesh){}lines.push(l)}}
let springs=new Springs(root,bones),cfg=CFG[i],cur={},weights={},hipY=bones[B.hips].position.y,bookBits=['BookL','BookR','Page0','Page1','Page2'].map(n=>find[n]),book=find.Book
let h={root,i,bones,own,lines,meshes,springs,find,instance:opts}
// fingers
let fingers=[];for(let s=0;s<2;s++)for(let f of ['Thumb','Index','Middle','Ring','Little'])for(let k=1;k<=3;k++){let b=bones[`J_Bip_${side(s)}_${f}${k}`];if(b)fingers.push([b,s,f,k])}
let st={t:0,move:0,run:0,fwd:1,str:0,cycle:0,wind:0,out:0,hold:0,fly:0,dash:0,hurt:0,fall:0,win:0,stun:0,hang:0,aw:0,intro:0,blink:0,air:0,mouth:0,hp:1e9,lean:0,last:null}
let pos=V(),wind=V(),accum={}
function layer(p,w){if(w<=.0005||!p)return;for(let k in p){let a=p[k],o=accum[k];if(k=='_y'){accum._y=(accum._y||0)+a*w;continue}o??=accum[k]=[0,0,0];o[0]+=a[0]*w;o[1]+=a[1]*w;o[2]+=a[2]*w}}
function morph(n,v){for(let m of faceMesh){let k=m.morphTargetDictionary[n];if(k!=null)m.morphTargetInfluences[k]=v}}
const ease=(a,b,r,d)=>a+(b-a)*(1-exp(-r*d))
let danced=0
function pose(t,p={},intro=0,outcome=0){
let d=st.last===null?0:clamp(t-st.last,0,.05),snap=st.last===null;st.last=t;if(opts.still)d=0
let b=p.buff||{},yaw=root.rotation.y+(h.yawOffset||0),vx=p.dx||0,vz=p.dz||0,sp=Math.hypot(vx,vz),f=(vx*sin(yaw)+vz*cos(yaw))/max(sp,.001),r=(vx*cos(yaw)-vz*sin(yaw))/max(sp,.001)
let E=(k,v,rate)=>st[k]=snap?v:ease(st[k],v,rate,d)
let fly=b.fly?1:0,air=!fly&&(p.y||0)>.1?1:0,special=p.anim===1
E('move',clamp(sp/3.2),13);E('run',clamp((sp-4)/6),9);E('fwd',sp>.3?f:st.fwd,12);E('str',sp>.3?r:0,10)
E('fly',fly,8);E('air',air,14);E('dash',b.dash||p.dashing?1:0,b.dash?38:11);E('stun',b.stun?1:0,16);E('hang',p.held?1:0,12)
if(b.stun&&!outcome){own.flash.value*=.8;return}                           // frozen in time: hold the exact pose
E('fall',outcome<0?1:0,7);E('win',outcome>0?1:0,5);E('intro',intro?1:0,7)
danced=outcome>0?danced+d:0;let dancing=outcome>0&&danced<3.6
for(let k of ['Weapon','WeaponL','ShieldL'])if(find[k])find[k].visible=!(outcome>0)            // both hands free for the dance
E('wind',p.wind||0,45);E('out',p.out||0,45);E('hold',p.hold||p.charge?1:0,15)
st.n=p.n||0;if(p.hp!=null){if(p.hp<st.hp-9)st.hurt=1;st.hp=p.hp}if(p.flinch)st.hurt=max(st.hurt,p.flinch);st.hurt*=exp(-8*d)
let aw=b.awake||0,since=aw?(p.awMax||10)-aw:9,gather=aw&&since<.62?smooth(since/.18)*(1-smooth((since-.5)/.12)):0,burst=aw?smooth((since-.52)/.12)*(1-smooth((since-1.15)/.4)):0
if(p.survival2){gather=burst=0}
st.aw=ease(st.aw,aw?1:0,aw?9:5,d);own.awake.value=st.aw*(.75+.25*sin(t*5))
let floorY=root.parent?.parent?root.getWorldPosition(v1).y:root.position.y,top=floorY+2.9*SIZE[I],bottom=floorY-.6;own.sweep.value=aw?bottom+(top-bottom)*smooth((since-.42)/.75):(awMesh[0]?.visible?own.sweep.value-d*5.5:-9)
if(opts.forceAwake||h.forceAwake){own.sweep.value=99;own.awake.value=.85;st.aw=1}
for(let m of awMesh)m.visible=own.sweep.value>floorY-.55;for(let l of lines)l.visible=api.outlines&&(!awMesh.includes(l.parent)||l.parent.visible)
own.flash.value=burst*.25*smooth(1-(since-.52)*6)+(p.flash||0)+(st.hurt>.85?.45:0)
// layers
accum={_y:0};let act=clamp(st.wind+st.out),odd=(p.n||0)%2,third=(p.n||0)===2
let wPose=special?cfg.swind:odd&&cfg.alt?cfg.alt:cfg.wind,hPose=special?cfg.shit:third&&cfg.end?cfg.end:odd&&cfg.althit?cfg.althit:cfg.hit
let ch=st.hold*(1-st.wind*(p.charge?0:1)),hPoseHold=p.charge?cfg.wind:cfg.hold||cfg.hit
let top_=clamp(st.fall+st.win*(1-st.fall)+gather+burst+st.dash*.95+st.hang),free=1-top_,a1=st.wind*free*(1-ch),a2=st.out*(1-ch)*free*(1-st.wind*.5),a3=ch*free,rest=max(0,free-a1-a2-a3),hurt=st.hurt*.6*rest
layer(cfg.idle,(rest-hurt)*(1-st.fly*.75));layer(FLY,(rest-hurt)*st.fly*.75);layer(HURT,hurt);layer(wPose,a1);layer(hPose,a2);layer(hPoseHold,a3)
layer(DOWN,st.fall);if(outcome>0){let j=0;while(DANCE[j+1][0]<=danced)j++;let [t0,a0]=DANCE[j],[t1,b0]=DANCE[j+1],q=smooth((danced-t0)/min(.3,t1-t0)),w=st.win*(1-st.fall);layer(a0,w*(1-q));layer(b0,w*q)}else layer(WIN[i],st.win*(1-st.fall));layer(GATHER,gather);layer(BURST,burst);layer(DASH,st.dash*.95*(1-st.fall));layer(HANG,st.hang*(1-st.dash))
// locomotion on the legs, opposing arms and hips
let m=(outcome>0?1-st.win:1)*st.move*(1-st.fly)*(1-st.air)*(1-st.dash)*(1-st.fall),run=st.run;st.cycle+=d*(5.6+min(sp,13)*.78)*(st.fwd<-.3?-1:1)
let c=st.cycle,S=sin(c),C=cos(c),add=(k,x,y=0,z=0)=>{let o=accum[k]??=[0,0,0];o[0]+=x;o[1]+=y;o[2]+=z}
for(let s=0;s<2;s++){let n=side(s),q=s?-1:1,sw=q*S,up=max(0,q*C)
let L=accum['leg'+n]??=[0,0,0],K=accum['kn'+n]??=[0,0,0],F=accum['ft'+n]??=[0,0,0],w=m*.94
L[0]+=(-(sw*(.5+.42*run)+.14+.16*run)*max(.35,abs(st.fwd))-L[0])*w;L[2]+=((s?-1:1)*.04+st.str*sw*.42-L[2])*w
K[0]+=(.16+up*(.75+1.0*run)+.12*run-K[0])*w;F[0]+=(-.1+.42*max(0,-sw)-.2*up-F[0])*w
let arms=m*(1-act)*(1-a3)*(i==8?.35:1);add('arm'+n,sw*(.34+.5*run)*arms,0,0);add('el'+n,0,(s?1:-1)*(.25+.5*run)*arms)
if(i==5||i==6)add('arm'+n,0,0,(s?-1:1)*-.1*run*arms)
if(st.air){L[0]+=(s?-.75:-.1)*st.air*.8;K[0]+=(s?1.1:.55)*st.air*.8;F[0]+=.4*st.air}}
if(outcome>0){let w=st.win,u=danced*2*PI/.36,h2=.5-.5*cos(u);accum._y-=.045*h2*w;for(let n of 'LR'){add('leg'+n,-.16*h2*w);add('kn'+n,.32*h2*w);add('ft'+n,-.16*h2*w)}add('head',.09*h2*w);add('chest',.04*h2*w)}
let br=sin(t*(1.7+i*.05)+i),calm=(1-m)*(1-act)
add('up',.018*br);add('chest',.014*br+(.1+.16*run+(i==6?.16:0))*m*st.fwd,S*.1*m);add('hips',0,-S*.14*m,S*.04*m);add('head',-.02*br-.08*m*st.fwd,.07*sin(t*.63+i*2)*calm)
for(let s=0;s<2;s++){let n=side(s),q=s?1:-1;add('sh'+n,0,0,-q*.02*br);add('arm'+n,.02*sin(t*1.3+s*2),0,q*.025*br)}
if(st.hold){let w=st.hold;if(i==8)for(let s=0;s<2;s++){add('ha'+side(s),.3*sin(t*9+s*2)*w,0,.25*cos(t*7+s)*w)}if(i==1)add('armR',.25*sin(t*6)*w,0,.25*cos(t*6)*w);if(i==2)add('up',.02*sin(t*40)*w*(p.charge||0))}
if(burst)add('head',-.15*burst);if(gather){let z=.02*sin(t*70)*gather;add('chest',z,z)}
// twist of torso aims at the target even when the legs run sideways
add('hips',0,-st.str*.35*m);add('chest',0,st.str*.3*m)
for(let k in B){let o=accum[k],n=bones[B[k]];if(!n)continue;if(!o){n.rotation.set(0,0,0);continue}n.rotation.set(o[0],o[1],o[2])}
let pack=max(st.fall*.3,0)
let sign=outcome>0?danced>2.5?'call':danced>1.95?'tall':danced>1.3?'you':'':''
for(let [n,s,f_,k] of fingers){let g=cfg.grip[s];if(outcome>0)g=s&&sign?FINGERS[sign][f_]??1:sign?.8:.25;if(aw&&burst)g=min(g,.15+.85*(cfg.grip[s]>.9&&i!=5?1:0));let relax=.16+.07*({Index:0,Middle:1,Ring:2,Little:3}[f_]||0)+.03*sin(t*1.4+k+s),q=s?1:-1
if(f_=='Thumb'){n.rotation.set(0,q*(k==1?.25+.35*g:.2+.55*g),-q*-.15*g*(k==1));continue}
let claw=i==8?(k==1?.05+.25*sin(t*3.1+k+({Index:0,Middle:1.4,Ring:2.6,Little:3.9})[f_])*(.5+st.hold):.35):0
n.rotation.set(0,0,q*(g>.12?relax*(1-g)+g*(k==1?1.15:k==2?1.42:.85):relax)*(i==8?.6:1)+q*claw)}
bones[B.hips].position.y=hipY+accum._y+(cfg.float?(cfg.float*.6+.028*sin(t*1.8))*(1-st.fall)*(1-st.dash):0)+(abs(C)*.045*(.5+run)-.02)*m+.006*br-.02*run*m
bones[B.hips].position.z=.12*a2-.08*a1
// expression
let k=(t*.9+i*1.7)%4.1,blink=k<.14?sin(k/.14*PI):0,angry=clamp(act*1.1+a3*.8+st.run*.25+st.aw*.35+gather+burst),shout=clamp(st.out*.9*(special?1:.55)+burst+(p.charge>.95?.4:0)),pain=st.hurt
if(outcome<0)blink=max(blink,.55*st.fall)
morph('EYE_Close',clamp(blink+pain*.45));morph('BRW_Angry',angry*(1-st.win)*(1-pain*.5));morph('EYE_Angry',angry*.55*(1-st.win));morph('BRW_Sorrow',max(pain*.6,st.fall*.7));morph('MTH_A',clamp(shout*.75+pain*.25));morph('MTH_Angry',clamp(angry*.8-shout)*(1-st.win));morph('MTH_Sorrow',st.fall*.6)
morph('MTH_Fun',st.win*(i==3||i==4?.5:.9));morph('BRW_Joy',st.win*.6);morph('EYE_Joy',st.win*(i==1||i==5||i==7?.5:0));morph('MTH_Joy',st.win*(i==1||i==5||i==6||i==7?.65:0))
let A=AIM[i],G=find.Grip;if(A&&G){let D=[0,0,0,0,0,0],put=(a,w)=>{if(a)for(let k=0;k<6;k++)D[k]+=a[k]*w}
put(A.idle,rest+.001);put(special?A.swind:odd&&A.alt?A.alt:A.wind,a1);put(special?A.shit:odd&&A.althit?A.althit:A.hit,a2);put(p.charge?A.wind:A.hold||A.hit,a3);if(top_>.01)put(st.win>.5||burst>gather?A.shit:A.idle,top_)
root.updateMatrixWorld(true);G.parent.getWorldQuaternion(q1);root.getWorldQuaternion(q2)
let z=v1.set(D[0],D[1],D[2]).normalize(),yy=v2.set(D[3],D[4],D[5]);if(i==0||i==3||st.run>.3&&i!=9)z.z-=.25*st.run*(1-act);z.normalize();yy.addScaledVector(z,-yy.dot(z)).normalize();v3.crossVectors(yy,z);m1.makeBasis(v3,yy,z)
G.quaternion.setFromRotationMatrix(m1).premultiply(q2).premultiply(q1.invert())}
if(bones.J_Adj_L_FaceEye)for(let s of 'LR')bones[`J_Adj_${s}_FaceEye`].rotation.set(.03*sin(t*.8),.06*sin(t*.47+i)*calm,0)
// grimoire floats at the off-hand side, opens wide and flips while casting
if(book){let open=.42+.34*sin(t*.9)*.12+.5*clamp(act+a3+st.aw*.7);book.position.set(.66+.05*sin(t*.8),1.12+.05*sin(t*1.9)+.05*act,.2+.1*act);book.rotation.set(.62-.2*act,-.5+.12*sin(t*.7),.08*sin(t*1.3));
let [l,r2,...pages]=bookBits;if(l)l.rotation.z=-.16-(.85*(1-open));if(r2)r2.rotation.z=.16+(.85*(1-open));pages.forEach((o,j)=>{if(o)o.rotation.z=lerpPage((t*(st.aw>.5||a3?3.1:act>.1?2.2:.28)+j/3)%1)})}
for(let n in anim)anim[n](t,p,st)
// physics
root.updateMatrixWorld(true)
wind.set(.35*sin(t*1.1+i)+.15*sin(t*3.7),.12*sin(t*2.3),.45*cos(t*.9)).multiplyScalar(1.6);if(gather||burst||aw&&since<2)wind.y+=9*burst+5*gather+1.5;else if(aw)wind.y+=1.6+1.2*sin(t*4)
if(h.gust)wind.add(h.gust)
if(d||snap)springs.step(d||.016,wind)
}
const lerpPage=x=>1.35-2.7*smooth(x)
// per-hero moving parts authored in the GLB
let anim={}
for(let [n,sp] of [['Spin0',.9],['Spin1',-1.4],['Spin2',2.1],['Orbit',.8],['AwakenSpin0',.35],['AwakenSpin1',-.9],['AwakenSpin2',1.3],['AwakenHandM',-1.6],['AwakenHandH',-.4]])if(find[n])anim[n]=t=>find[n].rotation.z=t*sp*(st.aw>.5?1.8:1)
if(find.HandH){anim.hh=t=>find.HandH.rotation.x=t*.35;anim.hm=t=>{if(find.HandM)find.HandM.rotation.x=t*2.2}}
// where spells leave the body: weapon tip, fist or claw
const REACH=[1.35,.42,1.06,1.3,.76,0,0,.6,.92,1.15][i]
h.tip=()=>{let b=REACH?find.Grip:bones[(st.n||0)%2?'J_Bip_L_Hand':'J_Bip_R_Hand'];b.updateWorldMatrix(true,false);return new T.Vector3(0,0,REACH).applyMatrix4(b.matrixWorld)}
h.hands=()=>['L','R'].map(s=>{let b=bones[`J_Bip_${s}_Hand`];return new T.Vector3().setFromMatrixPosition(b.matrixWorld)})
h.pose=pose;h.state=st;h.reset=()=>{springs.reset();st.last=null;st.hp=1e9;st.hurt=0}
h.dispose=()=>{root.removeFromParent();for(let m of [...meshes,...lines])m.material.dispose()}
pose(0);return h}
// translucent double used for afterimages and mirror clones: copies the live pose
function ghost(h,c,a){let g=build(h.i,{ghost:a,still:true});g.own.ghost.value.set(c);g.copyPose=()=>{for(let n in h.find){let x=h.find[n],y=g.find[n];if(!y||x.isMesh||x.parent===h.root)continue;y.position.copy(x.position);y.quaternion.copy(x.quaternion)}g.root.scale.copy(h.root.scale);for(let m of g.meshes){if(/Awaken/.test(m.name))m.visible=h.find[m.name]?.visible??false;if(m.morphTargetInfluences)m.morphTargetInfluences=h.find[m.name].morphTargetInfluences}g.own.sweep.value=h.own.sweep.value;g.root.updateMatrixWorld(true)};g.copyPose();return g}
const api={outlines:true,load,ready,build,ghost,raw,NAMES,GLOW,shared,SIZE,loadAll(cb){let n=0;return Promise.all(NAMES.map((_,i)=>load(i).then(()=>cb?.(++n,i))))}}
return api
})()
