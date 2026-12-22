from tailor import *
from heroes2 import rigplus
from heroes4 import GIRL,neckline,bodice,choker,rose
# Knights 16-20. The women are adults: curvier figures, sweetheart necklines, everything covered.
def plainhair(f,base,c0,dk,tip,sel=None):
    f.o['F00_000_Hair_00_HAIR_02']=None;f.o={k:v for k,v in f.o.items() if v is not None}
    return vroid_hair(f,base,c0,dk,tip,xf=lambda P:P*[1.03,1.0,1.03],sel=sel or (lambda P,q:not(P[:,1].max()>.235 and np.abs(P[:,0]).max()>.1 and P[:,1].min()>.09)))
def kasim():
    i=15;f=Figure('m',dict(torso=(1.08,1.06),arms=1.2,jaw=.98,head=.96,chin=.002));sd,br,tl,g='#d8b77a','#6a4426','#2c8c8c','#e0b04a'
    t=top(f,'#efe2c4',low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,sd,loose=.02),boots(f,br,1.2,g,sole='#2a1a10',c2=tl))
    # open sleeveless vest, wide sash and a long scarf of sand silk
    f.add(f.wrap('torso',.2,.95,40,320,off=lambda u,v:.016+.004*sin(v*pi),nu=40,nv=12,c=br,a=1.,t=.004,ref=t),belt(f,.16,tl,g,.09,stone='#ffd27a',ref=t))
    f.add(coat(f,tl,lambda u:.42+.3*exp(-((u-.5)/.1)**2),g,lining=sd,open_=70,flare=.12,h=.17,folds=6,cols=8,rows=4,ref=t))
    f.add(scarf(f,sd,1.0,tl,2,1.15,side_=1))
    for z in 'LR':f.add(f.wrap('arm'+z,1.3,1.55,off=.012,nu=28,nv=4,c=g,a=.5,t=.004),f.wrap('arm'+z,.3,.42,off=.012,nu=28,nv=3,c=g,a=.5,t=.004),glove(f,z,br,1.,1.7,fingerless=True))
    c0,dk='#1e1814','#0a0806';W=Wig(f,c0,dk,'#5a4a3a',tip='#3a2c20');W.cap('#141010',low=-14)
    b_=vroid_hair(f,'HairSample_Male',c0,dk,'#3a2c20');rng=np.random.default_rng(15);spikes(W,26,rng,az0=60,span=240,el0=10,el1=55,L=.07,lift=.4,back=-.5,up=.25,w=.024,droop=.03)
    f.hairmesh=join(b_,rigplus(W))
    hd=f.b('C_Head');f.add([torus(.11-.004*k,.012,40,8,[sd,tl,sd][k],1.).rot('x',pi/2-.12).move(*(hd+[0,.12+.02*k,-.01])).bone(H) for k in range(3)])
    f.add(ribbon(f,'tb',5,hd+[0,.13,-.1],(0,-.6,-.5),.5,.05,sd,H,g,rows=5,wave=.05,tip=tl))
    at=skin_atlas(f,'#b88358','#2c9c9c','#9effea','round','#1a1410',lash='#100a08')
    sw=[blade_([(0,.1,0),(.03,.5,0),(.12,.78,0)],.06,.01,'#f4ead0',.25,18,edge='#ffffff',prof=lambda t_:.5+.6*t_ if t_<.85 else (1-t_)*7),tube([(0,-.1,0),(0,.1,0)],.013,8,4,br,.75),torus(.03,.008,16,6,g).rot('x',pi/2).move(0,.1,0),gem(.016,.022,.014,'#2c9c9c').move(0,-.12,0)]
    sw=join(sw).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for k in range(12):a=k*tau/12;A.append(hard(plate([(-.04,0),(.04,0),(.03,.06),(-.03,.05)],.012,.5,[sd,'#c49a5a','#f0dca8'][k%3],.25)).move(*(ch+[.6*sin(a),.1+.2*cos(a*3),-.25+.2*cos(a)])).bone(U))
    f.bones['Halo']=(U,hd+[0,.02,-.3]);hl=join(torus(.44,.012,64,6,g,.5),*[plate([(0,-.03),(.03,0),(0,.05),(-.03,0)],.01,.5,[sd,tl][k%2],.25).move(.44*sin(k*tau/16),.44*cos(k*tau/16),0) for k in range(16)])
    props(f,i,sw,br,g,'#ffd27a',extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.25}))
def celestine():
    i=16;f=Figure('f',dict(GIRL));wh,ic,dp,cr,g='#eaf6ff','#7fc8ff','#3a5a9a','#bff0ff','#dfe9ff'
    t=top(f,dp,sleeves=False,low=.1,cut=neckline(f,.76));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    pk,lv='#ffb3e0','#b79cff'
    f.add(bodice(f,dp,.76,ref=t),choker(f,wh,pk),corset(f,wh,g,.1,.45,t,point=.12,lace=pk,off=.012),belt(f,.1,dp,g,.04,stone=pk,ref=t,big=.9,off=.022))
    f.add(shorts(f,dp,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=dp,a=1.,t=.003))
    # navy train open in front with a rose lining, over a short faceted skirt cut into prisms
    f.add(coat(f,dp,lambda u:.8+.12*abs(((u*7)%1)*2-1),g,lining=pk,open_=66,flare=.42,h=.16,folds=7,amp=.018,cols=11,rows=5,ref=t,off=.05,first=12))
    f.add(coat(f,wh,lambda u:.24+.1*abs(((u*9)%1)*2-1),pk,lining=lv,open_=0,flare=.32,h=.15,folds=9,amp=.018,cols=10,rows=3,ref=t,off=.036))
    f.add(stockings(f,'#24345f',.46,pk),boots(f,'#24345f',1.35,g,sole='#16244a',heel=.055,c2=wh))
    for z in 'LR':
        s=1 if z=='L' else -1;f.add(glove(f,z,dp,1.,1.5),bellsleeve(f,z,wh,g,1.04,.3,.08,lining=pk))
        # crystal growths on the shoulders
        for k in range(5):
            L=.15-.022*abs(k-1.5);p0=f.b(z+'_UpperArm')+[s*(-.035+.022*k),.045-.007*k,-.012+.01*(k%2)]
            f.add(hard(plate([(-.016,0),(.016,0),(.021,L*.55),(0,L),(-.021,L*.55)],.014,.5,[cr,pk,'#ffffff',lv,cr][k],.25)).rot('x',-.25).rot('z',-s*(.1+.3*k)).move(*p0).bone(f'J_Bip_{z}_Shoulder'))
    # white hair fading to rose, falling in a long wave over a fan of crystals
    c0,dk='#f2f0ff','#8f86c0';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#ff9ad6');W.cap('#b8b0dc',low=-18,out=-.002)
    b_=vroid_hair(f,'Sendagaya_Shibu',c0,dk,'#ffc4e6',xf=lambda P:P*[1.03,1.0,1.03])
    backhair(W,.96,19,.1,.038,.045,5,3,100,-.13,-.1,16)
    for s in(1,-1):
        q=W.skull(s*74,12,.02);W.strand([W.skull(s*70,46,.008),q,q+[s*.03,-.14,.03],q+[s*.005,-.3,.075],q+[s*.045,-.46,.07],q+[s*.02,-.6,.08]],.03,.5,n=18).chain=9 if s>0 else 10
        for k in range(3):f.add(gem(.008,.02,.007,[pk,cr,lv][k]).move(*(q+[s*.02,-.06-.045*k,.03])).bone(H))
    f.hairmesh=join(b_,rigplus(W))
    for k in range(9):
        a_=(k-4)*.3;L=.2-.017*abs(k-4);p0=hd+[.085*sin(a_),.15+.075*cos(a_),-.055]
        f.add(hard(plate([(-.013,0),(.013,0),(.02,L*.6),(0,L),(-.02,L*.6)],.012,.55,[cr,pk,lv][k%3],.25)).rot('x',-.3).rot('z',-a_).move(*p0).bone(H))
    f.add(gem(.012,.024,.01,pk).move(*(W.skull(0,46,.022))).bone(H))
    at=skin_atlas(f,'#fbe0d4','#8a6cff','#ffc4ec','diamond','#8aa0c8',lash='#1c2a44')
    st=join(tube([(0,-.5,0),(0,.7,0)],.01,8,10,dp,.75),*[gem(.03-.008*abs(k-1),.13-.03*abs(k-1),.025,[cr,ic,cr][k]).rot('z',(k-1)*.35).move((k-1)*.03,.8,0) for k in range(3)],torus(.045,.006,24,6,g).rot('x',pi/2).move(0,.72,0)).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(6):
            a_=1.2-.3*k;L=1.0-.08*k;d_=np.array([s*cos(a_),sin(a_),-.38]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 6);r=wingbone(f,n_,ch+[s*.05,.06-.02*k,-.13],d_,L)
            q=hard(plate([(0,0),(.045,.2),(.05,.55),(.0,.85),(-.03,.5),(-.03,.18)],.012,.6,[cr,'#ffffff',ic][k%3],.25)).scale(L*.9).mat(align(d_),r+d_*L*.15);A.append(wingw(f,q,n_,r,L))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.42,.01,64,6,g,.5),*[gem(.03,.09,.024,[cr,ic][k%2]).rot('z',-k*tau/10).move(.44*sin(k*tau/10),.44*cos(k*tau/10),0) for k in range(10)])
    props(f,i,st,dp,g,cr,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.1,'MTH_Fun':.35}))
def morwen():
    i=17;f=Figure('f',dict(GIRL,figure=.08,waist=.85));bk,cm,rd,sv,g='#17121c','#7a0818','#ff2a4a','#d8d0d8','#c9a86a'
    t=top(f,bk,sleeves=False,low=.1,cut=neckline(f,.75));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.73))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,bk,.75,ref=t),choker(f,cm,rd),corset(f,cm,sv,.08,.45,t,point=.16,lace=sv,off=.012),belt(f,.08,bk,sv,.04,stone=rd,ref=t,big=.8,off=.022),shorts(f,bk,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=bk,a=1.,t=.003))
    # floor-length black gown opening in front, with a hem cut like a bat's wing
    f.add(coat(f,bk,lambda u:.9+.09*abs(sin(u*tau*3.5)),sv,lining=cm,open_=24,flare=.26,h=.1,folds=7,amp=.016,cols=11,rows=5,ref=t))
    f.add(stockings(f,bk,.44,rd),boots(f,bk,1.3,sv,sole='#0a0406',heel=.06,c2=cm))
    for z in 'LR':f.add(bellsleeve(f,z,bk,sv,1.05,.34,.09,lining=cm),glove(f,z,cm,1.,1.5))
    # vampire cape: high collar standing behind the neck only
    f.add(cape(f,bk,.72,1.05,cm,sv,i,cols=5,rows=4,em_size=.3,flare=.42,tatter=.12))
    for s in(1,-1):f.add(f.attach(hard(plate([(0,0),(s*.12,.03),(s*.2,.24),(s*.12,.17),(s*.07,.21),(s*.03,.15)],.008,.5,cm,.75)),'torso',.99,s*150,.03,bone=U,ref=t))
    # centre-parted, dead-straight black hair to the hips, dipped in red
    c0,dk='#2a2130','#08050a';hd=f.b('C_Head');W=Wig(f,c0,dk,'#6a5a78',tip='#a80f28');W.cap('#17101c',low=-18,out=-.002)
    b_=vroid_hair(f,'Sendagaya_Shibu',c0,dk,'#4a1a2c',xf=lambda P:P*[1.03,1.0,1.03])
    backhair(W,.92,19,.07,.036,.004,5,3,100,-.13,.05,17);locks(W,1,2,.5,70,.022,curl=.004,chain=9);locks(W,-1,2,.5,70,.022,curl=.004,chain=10);f.hairmesh=join(b_,rigplus(W))
    # a tiara of two small bat wings round a blood stone
    f.add(gem(.013,.022,.01,rd).move(*(W.skull(0,54,.03))).bone(H))
    for s in(1,-1):f.add(hard(plate([(0,-.01),(s*.03,.0),(s*.06,-.012),(s*.075,.05),(s*.1,.095),(s*.055,.07),(s*.035,.05),(s*.015,.035)],.006,.5,sv,.5)).rot('x',-.25).move(*(W.skull(s*6,54,.028))).bone(H))
    at=skin_atlas(f,'#f3e2e4','#e0102e','#ff8a9a','slit','#1c1420',lash='#0a0408',marks=lambda d,im:d.ellipse([1300,1262,1310,1272],fill=(60,16,30,255)))
    kn=join(blade_([(0,.08,0),(.04,.3,0),(.1,.48,0),(.06,.56,0)],.05,.008,sv,.25,16,edge=rd,prof=lambda t_:.4+.8*t_ if t_<.7 else (1-t_)*4),tube([(0,-.1,0),(0,.08,0)],.012,8,4,bk,.75),gem(.016,.026,.014,rd).move(0,-.12,0),torus(.024,.006,16,6,sv).rot('x',pi/2).move(0,.08,0)).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(5):
            a_=1.1-.32*k;L=1.05-.08*k;d_=np.array([s*cos(a_),sin(a_),-.4]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 5);r=wingbone(f,n_,ch+[s*.05,.05-.02*k,-.13],d_,L)
            q=plate([(0,0),(.08,.15),(.06,.5),(.0,.82),(-.06,.45),(-.04,.12)],.008,.6,[cm,bk,rd][k%3],.25).scale(L*.9).mat(align(d_),r+d_*L*.12);A.append(wingw(f,q,n_,r,L))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.44,.012,64,6,rd,0.),torus(.36,.006,64,6,sv,.5),*[ball(.03,10,rd,0.).move(.44*sin(k*tau/12),.44*cos(k*tau/12)-.04,0) for k in range(12)])
    props(f,i,kn,bk,sv,rd,left=kn.copy(),extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.4}))
def ossian():
    i=18;f=Figure('m',dict(torso=(1.02,1.0),arms=1.06,jaw=.94,head=.96,chin=.005));gy,bn,gl,dk,g='#3a3a34','#e8e0c8','#6affd0','#1c1f1c','#9a8a6a'
    t=top(f,dk,sleeves=False,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.9))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.085))
    f.add(pants(f,'#2a2c26'),boots(f,'#3a3028',1.1,bn,sole='#0c0c10',c2=gy),[greave(f,z,bn,g,stone=gl,spike=1) for z in 'LR'])
    # rib cage breastplate of bone
    for k in range(5):
        for s in(1,-1):f.add(f.wrap('torso',.5+.075*k,.535+.075*k,s*6,s*80,off=.022,nu=20,nv=2,c=bn,a=.5,t=.008,ref=t))
    f.add(f.wrap('torso',.45,.9,-6,6,off=.026,nu=4,nv=12,c=bn,a=.5,t=.01,ref=t),belt(f,.14,'#3a3028',bn,.07,stone=gl,ref=t))
    # hide skirts torn to strips, a heavy fur mantle, bandaged arms and a string of teeth
    f.add(coat(f,'#4a4438',lambda u:.5+.12*abs(((u*6)%1)*2-1)+.05*sin(u*37),None,lining='#1e3a34',open_=30,flare=.2,h=.15,folds=8,cols=10,rows=4,ref=t,tatter=1.4))
    f.add(coat(f,'#1e3a34',lambda u:.3+.08*abs(((u*8)%1)*2-1),bn,lining=dk,open_=52,flare=.24,h=.15,folds=8,cols=9,rows=3,ref=t,off=.03,first=12))
    rng=np.random.default_rng(18)
    for r_ in range(4):
        for k in range(34):
            a=k*360/34+5*r_;L=.12+.05*rng.random();cc=['#5a5648','#46443a','#6e6a58','#35342c'][(k+r_)%4]
            f.add(f.attach(blade_([(0,.02,0),(0,-L*.4,.025),(0,-L,.012)],.026,.006,cc,1.,6,prof=lambda t_:(1-t_)**.6),'torso',1.02-.055*r_,a,.03+.012*(3-r_)*0+.012,ref=t,tilt=-.35,bone=U))
    for k in range(9):f.add(f.attach(horn([(0,0,0),(0,-.022,.004),(0,-.045+.003*abs(k-4),0)],.008,bn,.5,6,5),'torso',.7-.012*(16-(k-4)**2)*.5,(k-4)*11,.045,ref=t))
    for z in 'LR':
        f.add(f.wrap('arm'+z,.55,1.9,off=lambda u,v:.005+.0035*sin((v*11+u)*tau),nu=26,nv=50,c='#cfc6ae',t=.003),glove(f,z,'#3a3028',fingerless=True,upto=1.95),vambrace(f,z,bn,g,1.3,1.88,.02,stone=gl,fins=2))
        f.add([f.attach(horn([(0,0,0),(0,.03,.03),(0,.07,.03)],.014,bn,.5,6,6),'arm'+z,.12+.2*k,0,.0) for k in range(2)])
    # long grey-green locks under the skull of a stag
    c0,dk2='#7d8f84','#2a352e';W=Wig(f,c0,dk2,'#c8dccf',tip='#5affc8');W.cap('#4a574e',low=-14)
    backhair(W,.6,15,.1,.024,.03,5,3,106,-.07,.1,18);locks(W,1,4,.42,62,.018,curl=.025,chain=9);locks(W,-1,4,.42,62,.018,curl=.025,chain=10);bangs(W,[(-46,.02,.16,-.01),(-28,.02,.19,-.004),(22,.02,.17,.008),(44,.02,.16,.012)],out=.014)
    f.hairmesh=rigplus(W)
    for s in(1,-1):
        for k in range(3):f.add(tube([W.skull(s*(66+11*k),-6,.03)+[0,-.05*k-.08,.02],W.skull(s*(66+11*k),-6,.03)+[0,-.05*k-.105,.022]],.012,8,3,bn,.5).bone(H))
    low=lambda az:46-.0022*az*az if abs(az)<100 else 24;hm,hf=dome(W,bn,low,.03,.5,60,10,.008,-125,125);sk=[hm]
    a0=W.skull(0,62,.025);sk.append(tube([a0+[0,-.01,-.04],a0+[0,.004,.035],a0+[0,-.018,.105],a0+[0,-.062,.165]],lambda t_:.068-.034*t_,16,16,bn,.5,flat_=.75).bone(H))
    for s in(1,-1):
        sk+=[ball(.027,12,'#0c1412',1.).scale(1,.8,.7).move(*(a0+[s*.056,-.002,.04])).bone(H),ball(.011,8,gl,0.).move(*(a0+[s*.07,-.002,.053])).bone(H),ball(.008,8,'#0c1412',1.).move(*(a0+[s*.015,-.04,.16])).bone(H)]
        b0=W.skull(s*38,64,.03);main=[b0,b0+[s*.07,.07,-.03],b0+[s*.15,.16,-.05],b0+[s*.15,.29,-.02],b0+[s*.1,.37,.03]];sk.append(horn(main,.016,bn,.5,8,18).bone(H));mc=curve(main,20)
        for q,(d_,l) in {5:((s*.5,.2,.9),.1),9:((s*1.,.35,.2),.12),13:((s*.9,.7,.1),.1),16:((-s*.4,.8,.5),.08)}.items():
            d_=np.array(d_)/np.linalg.norm(d_);sk.append(horn([mc[q],mc[q]+d_*l*.5+[0,.012,0],mc[q]+d_*l+[0,.045,0]],.01,bn,.5,6,8).bone(H))
        sk.append(join(tube([(0,0,0),(0,-.05,0)],.002,4,2,g,.75),gem(.007,.014,.006,gl).move(0,-.06,0)).move(*mc[11]).bone(H))
    f.add(sk)
    at=skin_atlas(f,'#cfb8a4','#30e0b0','#c8fff0','slit','#5a6a60',lash='#0c0e14',marks=lambda d,im:[d.line([(1290+18*k,1000),(1284+18*k,1290)],fill=(40,150,120,210),width=8) for k in range(3)])
    sp=join(tube([(0,-.6,0),(0,1.0,0)],.016,8,12,bn,.75),*[torus(.02,.006,14,5,g).rot('x',pi/2).move(0,-.4+.35*k,0) for k in range(4)],blade_([(0,1.0,0),(.02,1.2,0),(0,1.42,0)],.07,.016,bn,.25,16,edge='#ffffff',prof=lambda t_:(1-t_)**.5),*[horn([np.array([0,1.0,0]),np.array([s*.12,1.06,0]),np.array([s*.16,.96,0])],.014,bn,.5,6,6) for s in(1,-1)],ball(.03,10,gl,0.).move(0,1.0,0)).rot('y',pi/2).mat(align((0,0,1)))
    hd=f.b('C_Head');A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(5):A.append(horn([ch+[s*.1,.1,-.2],ch+[s*(.3+.05*k),.3-.1*k,-.35],ch+[s*(.55+.08*k),.45-.22*k,-.4]],.02,bn,.5,8,10))
    for m in A[-10:]:m.bone(U)
    f.bones['Halo']=(U,hd+[0,.02,-.3]);hl=join(torus(.44,.012,64,6,gl,0.),*[horn([np.array([.44*sin(a),.44*cos(a),0]),np.array([.58*sin(a),.58*cos(a),0])],.016,bn,.5,6,4) for a in np.linspace(0,tau,12,False)])
    props(f,i,sp,gy,bn,gl,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.15,'MTH_Fun':.1}))
def astrea():
    i=19;f=Figure('f',dict(GIRL));nv,gd,wh,gl='#1a2050','#ffd86a','#fffbe8','#fff1a0'
    t=top(f,wh,sleeves=False,low=.1,cut=neckline(f,.76));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    def starm(r,c,th=.006):return plate([(r*sin(a*pi/4)*(1 if a%2==0 else .4),r*cos(a*pi/4)*(1 if a%2==0 else .4)) for a in range(8)],th,.5,c,.25)
    f.add(bodice(f,wh,.76,ref=t),choker(f,nv,gd),corset(f,nv,gd,.1,.45,t,point=.08,lace=gd,off=.012),belt(f,.1,gd,wh,.03,stone=gl,ref=t,big=.8,off=.022))
    f.add(shorts(f,nv,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=nv,a=1.,t=.003))
    # cropped navy stage jacket, open over the bodice, with gold braid and star epaulettes
    f.add(f.wrap('torso',.45,.955,42,318,off=.016,nu=100,nv=20,c=nv,a=1.,t=.005,ref=t),f.wrap('torso',.445,.475,42,318,off=.02,nu=60,nv=1,c=gd,a=.5,t=.004,ref=t))
    for s in(1,-1):
        f.add(piping(f,[(.45,s*42),(.6,s*42),(.72,s*42),(.84,s*42),(.95,s*42)],.0055,gd,.5,t,.024));z='L' if s>0 else 'R'
        for k in range(2):f.add(f.attach(ball(.011,10,gd),'torso',.68+.1*k,s*50,.026,ref=t))
        f.add(epaulette(f,z,nv,gd,gd,1.15),f.wrap('arm'+z,.0,.52,off=.014,nu=32,nv=6,c=nv,a=1.,t=.004),f.wrap('arm'+z,.47,.54,off=.018,nu=32,nv=1,c=gd,a=.5,t=.004))
        f.add(glove(f,z,wh,1.,1.15),f.wrap('arm'+z,1.1,1.2,off=.01,nu=28,nv=1,c=nv,a=1.,t=.004),f.wrap('arm'+z,1.13,1.17,off=.013,nu=28,nv=1,c=gd,a=.5,t=.004))
    f.add(starm(.034,gd,.008).move(*(f.b('C_UpperChest')+[.115,.015,.135])).bone(U))
    # pleated star skirt with a white underskirt peeking out below, and a big bow with streaming tails
    f.add(coat(f,nv,lambda u:.27+.035*abs(((u*8)%1)*2-1),gd,lining='#2a3478',open_=0,flare=.42,h=.16,folds=16,amp=.014,cols=10,rows=3,ref=t,off=.05,first=12))
    f.add(coat(f,wh,lambda u:.31+.035*abs(sin(u*tau*6)),gd,lining=wh,open_=0,flare=.36,h=.14,folds=12,amp=.014,cols=10,rows=3,ref=t,off=.034))
    for k in range(8):
        a_=k*45+22;f.add(f.attach(starm(.022,gd,.005),'torso',-.02,a_,.075,ref=t))
    for s in(1,-1):
        o=[(s*.01,-.02),(s*.1,-.085),(s*.17,-.07),(s*.18,.02),(s*.165,.09),(s*.09,.085),(s*.01,.025)]
        f.add(plate(o,.012,.5,gd,.5).rot('y',s*.25).move(0,f.y(.14),f.cz(.14)-.185).bone(HP),plate([(x*.92+s*.006,y*.86) for x,y in o],.022,.5,'#2a3478',1.).rot('y',s*.25).move(0,f.y(.14),f.cz(.14)-.187).bone(HP))
        for q,(L,dx) in enumerate(((.8,.22),(.6,.42))):f.add(ribbon(f,'rb',4+(0 if s>0 else 1)+2*q,[s*.02,f.y(.12),f.cz(.14)-.17],(s*dx,-.9,-.35),L,.05,'#2a3478' if q==0 else wh,HP,gd,rows=6,wave=.05))
    f.add(starm(.05,gd,.012).move(0,f.y(.14),f.cz(.14)-.225).bone(HP))
    f.add(stockings(f,nv,.46,gd),boots(f,nv,1.3,gd,sole='#0c1030',heel=.055,c2=wh))
    # golden hair in one big side ponytail that fades into a starry night blue
    c0,dk='#ffd76a','#b0742a';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#3a4ac0');W.cap('#d09a40',low=-18,out=-.002)
    f.o['F00_000_Hair_00_HAIR_02']=None;f.o={k:v for k,v in f.o.items() if v is not None}
    def keep(P,q):a=np.abs(P[:,0]);return not(P[:,1].max()>.235 and a.max()>.1 and P[:,1].min()>.09) and not(a.min()>.05 and a.max()>.135)
    b_=vroid_hair(f,'HairSample_Female',c0,dk,'#ffe9a0',xf=lambda P:P*[1.03,1.0,1.03],sel=keep)
    kn=W.skull(128,46,.035)
    for r_ in range(3):
        for k in range(15):a=62+236*k/14;p0=W.skull(a,-12+22*r_,.004);W.strand([p0,W.skull(a+(128-a)*.35,10+18*r_,.02),W.skull(128+(a-128)*.3,34+6*r_,.028),kn],.036,.4,n=11,dark=k%4==0,tipc=c0)
    rng=np.random.default_rng(19)
    for k in range(15):
        a=k*2.4;r=.02+.055*(k/15)**.5;o=np.array([r*cos(a),0,r*sin(a)]);l=.62+.14*rng.random();sw=np.array([.035*sin(k*1.7),0,.035*cos(k*1.7)])
        W.strand([kn,kn+o*.7+[.045,.045,-.03],kn+o*1.3+[.1,-.08,-.05],kn+o*1.25+sw+[.105,-l*.45,-.05],kn+o*.9-sw+[.09,-l*.75,-.02],kn+o*.4+sw*.6+[.12,-l,-.01]],.042,.5,n=18,dark=k%5==0).chain=9
    f.hairmesh=join(b_,rigplus(W))
    f.add(torus(.036,.011,20,6,nv,.75).rot('x',.9).rot('z',-.5).move(*(kn+[.012,.012,-.006])).bone(H),starm(.05,gd,.01).rot('y',.7).move(*(kn+[.045,.03,.03])).bone(H))
    f.add(starm(.026,gl).move(*W.skull(-34,44,.026)).bone(H),starm(.017,gd).move(*W.skull(-50,36,.026)).bone(H),drop(f,gd,gl,.018,.04))
    at=skin_atlas(f,'#fbe2d2','#3f6cff','#ffe58a','diamond','#a08850',lash='#2a2010')
    wd=join(tube([(0,-.12,0),(0,.32,0)],.009,8,6,wh,.5),starm(.07,gd,.01).move(0,.42,0),starm(.04,gl,.012).move(0,.42,.006),torus(.03,.005,16,6,gd).rot('x',pi/2).move(0,.3,0)).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for k in range(14):a=k*tau/14;A.append(starm(.03+.015*(k%3),[gd,gl,wh][k%3]).move(*(ch+[.6*sin(a),.25+.25*cos(a*2),-.25+.15*cos(a)])).bone(U))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.44,.01,64,6,gd,.5),torus(.5,.005,64,6,gl,0.),*[starm(.05,[gd,wh][k%2]).move(.47*sin(k*tau/8),.47*cos(k*tau/8),0) for k in range(8)])
    props(f,i,wd,nv,gd,gl,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.6}))
