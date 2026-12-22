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
    t=top(f,wh,sleeves=False,low=.1,cut=neckline(f,.76));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,wh,.76,ref=t),choker(f,dp,cr),corset(f,dp,g,.1,.6,t,point=.1,lace=ic,off=.012),belt(f,.1,dp,g,.04,stone=cr,ref=t,big=.8,off=.022),shorts(f,dp,.26))
    f.add(coat(f,wh,lambda u:.95-.55*exp(-((u-.78)/.07)**2)+.02*sin(u*27),g,lining=ic,open_=0,flare=.24,h=.11,folds=10,amp=.02,cols=11,rows=5,ref=t,band=(.93,),hem=(.95,ic)))
    f.add(stockings(f,'#dfeefc',.44,ic),boots(f,dp,1.35,g,sole='#16244a',heel=.055,c2=wh))
    for z in 'LR':
        s=1 if z=='L' else -1;f.add(glove(f,z,wh,1.,1.1),f.wrap('arm'+z,1.08,1.12,off=.008,nu=28,nv=1,c=ic,a=.25,t=.004))
        f.add([f.attach(hard(plate([(-.02,0),(.02,0),(.012,.09-.015*k),(-.012,.08-.015*k)],.01,.5,[cr,ic,wh][k],.25)),'torso',.97,s*(70+12*k),.03,roll=s*(.3+.25*k),tilt=-.3,bone=U,ref=t) for k in range(3)])
    c0,dk='#e6f2ff','#7f9ac4';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#bfe6ff');W.cap('#a6b8dc',low=-18,out=-.002)
    b_=plainhair(f,'HairSample_Female',c0,dk,'#cfeaff');backhair(W,1.02,17,.08,.034,.015,5,3,96,-.06,-.05,16);locks(W,1,3,.5,68,.02,chain=9);locks(W,-1,3,.5,68,.02,chain=10);f.hairmesh=join(b_,rigplus(W))
    f.add([gem(.012+.006*(k%2),.04-.012*abs(k-2)+.02,.01,[cr,ic,cr,ic,cr][k]).move(*W.skull((k-2)*16,46,.035)).bone(H) for k in range(5)])
    at=skin_atlas(f,'#fbe0d4','#4aa8ff','#dff6ff','diamond','#8aa0c8',lash='#1c2a44')
    st=join(tube([(0,-.5,0),(0,.7,0)],.01,8,10,dp,.75),*[gem(.03-.008*abs(k-1),.13-.03*abs(k-1),.025,[cr,ic,cr][k]).rot('z',(k-1)*.35).move((k-1)*.03,.8,0) for k in range(3)],torus(.045,.006,24,6,g).rot('x',pi/2).move(0,.72,0)).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(6):
            a_=1.2-.3*k;L=1.0-.08*k;d_=np.array([s*cos(a_),sin(a_),-.38]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 6);r=wingbone(f,n_,ch+[s*.05,.06-.02*k,-.13],d_,L)
            q=hard(plate([(0,0),(.045,.2),(.05,.55),(.0,.85),(-.03,.5),(-.03,.18)],.012,.6,[cr,'#ffffff',ic][k%3],.25)).scale(L*.9).mat(align(d_),r+d_*L*.15);A.append(wingw(f,q,n_,r,L))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.42,.01,64,6,g,.5),*[gem(.03,.09,.024,[cr,ic][k%2]).rot('z',-k*tau/10).move(.44*sin(k*tau/10),.44*cos(k*tau/10),0) for k in range(10)])
    props(f,i,st,dp,g,cr,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.1,'MTH_Fun':.35}))
def morwen():
    i=17;f=Figure('f',dict(GIRL,bust=1.42,waist=.85));bk,cm,rd,sv,g='#17121c','#7a0818','#ff2a4a','#d8d0d8','#c9a86a'
    t=top(f,bk,sleeves=False,low=.1,cut=neckline(f,.75));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.73))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,bk,.75,ref=t),choker(f,cm,rd),corset(f,cm,sv,.08,.62,t,point=.16,lace=sv,off=.012),belt(f,.08,bk,sv,.04,stone=rd,ref=t,big=.8,off=.022),shorts(f,bk,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=bk,a=1.,t=.003))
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
    i=18;f=Figure('m',dict(torso=(1.04,1.04),arms=1.12,jaw=.96,head=.96,chin=.003));gy,bn,gl,dk,g='#2a2a30','#e8e0c8','#6affd0','#16161c','#9a8a6a'
    t=top(f,gy,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,dk),boots(f,dk,1.1,bn,sole='#0c0c10',c2=gy),[greave(f,z,bn,g,stone=gl,spike=1) for z in 'LR'])
    # rib cage breastplate of bone
    for k in range(5):
        for s in(1,-1):f.add(f.wrap('torso',.5+.075*k,.535+.075*k,s*6,s*80,off=.022,nu=20,nv=2,c=bn,a=.5,t=.008,ref=t))
    f.add(f.wrap('torso',.45,.9,-6,6,off=.026,nu=4,nv=12,c=bn,a=.5,t=.01,ref=t),belt(f,.14,'#3a3028',bn,.07,stone=gl,ref=t))
    f.add(coat(f,gy,lambda u:.96+.03*sin(u*31),bn,lining='#1e3a34',open_=44,flare=.18,h=.15,folds=8,cols=10,rows=5,ref=t,band=(.92,),hem=(.94,dk)))
    f.add(pauldron(f,'L',bn,g,3,1.2,gl,3),pauldron(f,'R',bn,g,3,1.2,gl,3),collar(f,gy,bn,.1,30,.02,lining=dk))
    for z in 'LR':f.add(vambrace(f,z,bn,g,1.14,1.88,.02,stone=gl,fins=2),glove(f,z,dk))
    c0,dk2='#2a2e3a','#0c0e14';W=Wig(f,c0,dk2,'#6a7a8a',tip='#5affc8');W.cap('#1a1c24',low=-14)
    b_=vroid_hair(f,'HairSample_Male',c0,dk2,'#4a6a7a');p0=W.skull(180,10,.01);W.strand([p0,p0+[0,-.1,-.05],p0+[0,-.35,-.06],p0+[0,-.6,-.04]],.04,.5,n=16).chain=9
    f.hairmesh=join(b_,rigplus(W))
    at=skin_atlas(f,'#e2cbbc','#30e0b0','#c8fff0','slit','#2a2e3a',lash='#0c0e14',marks=lambda d,im:[d.line([(1300+12*k,1040),(1296+12*k,1090)],fill=(60,80,90,160),width=5) for k in range(3)])
    sp=join(tube([(0,-.6,0),(0,1.0,0)],.016,8,12,bn,.75),*[torus(.02,.006,14,5,g).rot('x',pi/2).move(0,-.4+.35*k,0) for k in range(4)],blade_([(0,1.0,0),(.02,1.2,0),(0,1.42,0)],.07,.016,bn,.25,16,edge='#ffffff',prof=lambda t_:(1-t_)**.5),*[horn([np.array([0,1.0,0]),np.array([s*.12,1.06,0]),np.array([s*.16,.96,0])],.014,bn,.5,6,6) for s in(1,-1)],ball(.03,10,gl,0.).move(0,1.0,0)).rot('y',pi/2).mat(align((0,0,1)))
    hd=f.b('C_Head');A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(5):A.append(horn([ch+[s*.1,.1,-.2],ch+[s*(.3+.05*k),.3-.1*k,-.35],ch+[s*(.55+.08*k),.45-.22*k,-.4]],.02,bn,.5,8,10))
    for m in A[-10:]:m.bone(U)
    f.bones['Halo']=(U,hd+[0,.02,-.3]);hl=join(torus(.44,.012,64,6,gl,0.),*[horn([np.array([.44*sin(a),.44*cos(a),0]),np.array([.58*sin(a),.58*cos(a),0])],.016,bn,.5,6,4) for a in np.linspace(0,tau,12,False)])
    props(f,i,sp,gy,bn,gl,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.15,'MTH_Fun':.1}))
def astrea():
    i=19;f=Figure('f',dict(GIRL,bust=1.34));nv,gd,wh,gl='#1a2050','#ffd86a','#fffbe8','#fff1a0'
    t=top(f,nv,sleeves=False,low=.1,cut=neckline(f,.76));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,nv,.76,ref=t),choker(f,gd,gl),corset(f,wh,gd,.1,.58,t,point=.06,lace=gd,off=.012),belt(f,.1,gd,wh,.03,stone=gl,ref=t,big=.8,off=.022),shorts(f,nv,.26))
    f.add(coat(f,nv,lambda u:.36+.04*abs(sin(u*tau*4)),gd,lining=wh,open_=0,flare=.26,h=.1,folds=9,amp=.02,cols=10,rows=3,ref=t))
    f.add(coat(f,wh,lambda u:.27+.03*abs(sin(u*tau*5)),gd,lining=nv,open_=0,flare=.3,h=.1,folds=9,amp=.018,cols=10,rows=3,ref=t,off=.024,first=12))
    f.add(stockings(f,wh,.42,gd),boots(f,nv,1.3,gd,sole='#0c1030',heel=.05,c2=wh))
    for z in 'LR':f.add(glove(f,z,wh,1.,1.15),f.wrap('arm'+z,1.13,1.17,off=.008,nu=28,nv=1,c=gd,a=.5,t=.004))
    f.add(cape(f,nv,1.0,.95,'#2a3478',gd,i,cols=5,rows=5,em_size=.32,flare=.32))
    c0,dk='#fff0c0','#c09a50';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#ffe8a0');W.cap('#d8b878',low=-18,out=-.002)
    b_=plainhair(f,'Sendagaya_Shino',c0,dk,'#fff6d0',sel=lambda P,q:P[:,1].min()>-.06 or P[:,2].min()>.0)
    backhair(W,1.05,17,.08,.034,.02,5,3,96,-.06,.05,19);locks(W,1,3,.5,68,.02,chain=9);locks(W,-1,3,.5,68,.02,chain=10);f.hairmesh=join(b_,rigplus(W))
    def starm(r,c,th=.006):return plate([(r*sin(a*pi/4)*(1 if a%2==0 else .4),r*cos(a*pi/4)*(1 if a%2==0 else .4)) for a in range(8)],th,.5,c,.25)
    f.add(starm(.04,gd).move(*W.skull(-30,40,.04)).bone(H),starm(.025,gl).move(*W.skull(-50,30,.04)).bone(H))
    at=skin_atlas(f,'#fbe2d2','#f0b830','#fff6c0','diamond','#a08850',lash='#2a2010')
    wd=join(tube([(0,-.12,0),(0,.32,0)],.009,8,6,wh,.5),starm(.07,gd,.01).move(0,.42,0),starm(.04,gl,.012).move(0,.42,.006),torus(.03,.005,16,6,gd).rot('x',pi/2).move(0,.3,0)).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for k in range(14):a=k*tau/14;A.append(starm(.03+.015*(k%3),[gd,gl,wh][k%3]).move(*(ch+[.6*sin(a),.25+.25*cos(a*2),-.25+.15*cos(a)])).bone(U))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.44,.01,64,6,gd,.5),torus(.5,.005,64,6,gl,0.),*[starm(.05,[gd,wh][k%2]).move(.47*sin(k*tau/8),.47*cos(k*tau/8),0) for k in range(8)])
    props(f,i,wd,nv,gd,gl,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.6}))
