from tailor import *
def aeris():
    i=1;f=Figure('f',dict(bust=.72,head=1.02,torso=(.97,1)));w,m,d,g='#f7fbf4','#58e0b4','#147a68','#f0c860'
    t=top(f,w,sleeves=True,low=.12,paint=lambda p,q:(m,) if abs(p[0])>f.arm('L',1.62)[0] else None);R_=f.ref('torso');f.add(t)
    f.cover(lambda P,b:(P[:,1]<f.y(.96))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(shorts(f,d,.34),corset(f,d,g,.13,.5,t,lace=w),belt(f,.12,d,g,.05,stone=m,ref=t,big=.9,off=.018))
    # petal skirt in two leaf layers
    f.add(coat(f,w,lambda u:.3+.16*(.5-.5*cos(u*tau))+.035*abs(sin(u*tau*4)),g,lining='#bdf3df',open_=0,flare=.17,h=.13,folds=9,amp=.016,cols=10,rows=3,ref=t))
    f.add(coat(f,m,lambda u:.2+.34*(.5-.5*cos(u*tau))**1.4+.07*abs(sin(u*tau*3)),g,lining=d,open_=26,flare=.2,h=.14,folds=6,amp=.02,cols=8,rows=3,ref=t,off=.022,first=12))
    f.add(stockings(f,w,.5,m),boots(f,d,1.28,g,sole='#0e3a34',heel=.028,c2=w))
    for s in(1,-1):
        z='L' if s>0 else 'R';f.add([f.attach(feather(.1-.018*j,.016,w if j%2 else m,g),'leg'+z,1.34,s*(88-j*13),.03,roll=s*(-.5-.22*j),tilt=-.35) for j in range(3)])
    f.add(collar(f,w,g,.05,34,.012,lining=m),[f.attach(join(ball(.011,10,g),gem(.012,.02,.01,m).move(0,-.026,0)),'torso',.98,0,.012,ref=t)])
    # feathered wind capelet
    for s in(1,-1):
        for r in range(3):
            for k in range(7):
                a=(22+k*21)*s;h=.965-.028*r;q=f.attach(feather(.115+.03*r-.008*abs(k-3),.026,[w,m,d][r],None).rot('x',pi),'torso',h,a,.016+.005*(2-r),roll=s*.04*(k-3),tilt=-.32-.06*r,bone=U,ref=t);f.add(q)
        z='L' if s>0 else 'R';f.add(f.attach(join(torus(.017,.004,18,6,g),gem(.012,.016,.009,m)),'torso',.93,s*24,.034,ref=t))
        f.add(ribbon(f,'rb',4 if s>0 else 5,f.b('C_UpperChest')+[s*.085,.07,-.1],(s*.42,-.75,-.42),.78,.05,m,U,g,tip=w,rows=6,wave=.05))
    for z in 'LR':f.add(sleevecuff(f,z,w,g,1.64,.28,.045,lining=m,bell=.05),f.wrap('arm'+z,.98,1.03,off=.02,nu=28,nv=2,c=g,a=.5,t=.004))
    # twin tails carried on the wind
    c0,dk='#52dcb4','#12806f';hd=f.b('C_Head')
    def xf(P):
        P=P.copy();r=np.hypot(P[:,0],P[:,2]);k=np.clip((np.abs(P[:,0])-.1)/.05,0,1)*np.clip((.2-P[:,1])/.1,0,1);P[:,1]=np.where(k>0,.17+(P[:,1]-.17)*(1+1.15*k),P[:,1]);P[:,2]-=.11*k*np.clip((.17-P[:,1])/.4,0,1);P[:,0]*=1+.25*k;return P
    f.o['F00_000_Hair_00_HAIR_02']=None;f.o={k:v for k,v in f.o.items() if v is not None}
    b=vroid_hair(f,'HairSample_Female',c0,dk,'#c8ffe9',sel=lambda P,q:not(P[:,1].max()>.235 and np.abs(P[:,0]).max()>.125 and P[:,1].min()>.09),xf=xf,rows=5)
    W=Wig(f,c0,dk,w);W.cap('#239b85',low=-20,out=-.002);W.strand([W.skull(8,84,.0),W.skull(4,80,.05),W.skull(-20,60,.085),W.skull(-34,42,.075)],.012,.6,n=12);f.hairmesh=join(b,W.rig(pre='hr'))
    for s in(1,-1):
        q=hd+[s*.105,.165,-.03]
        for j in range(3):f.add(feather(.1-.017*j,.017,[m,w,d][j],g).rot('x',-.3).rot('z',s*(-.95-.42*j)).move(*q).bone(H))
        f.add(gem(.013,.016,.012,g,.5).move(*q).bone(H))
    f.add(drop(f,g,m,.018,.04))
    at=skin_atlas(f,'#ffe2cb','#12a884','#b6ffe0','round','#2d8f7b',lash='#143a36')
    # war fan of folded blades
    g_=[]
    for k in range(9):
        a=(k-4)*.2;b_=blade_([(0,.03,0),(0,.2,0),(0,.37,0)],.034,.0028,w if k%2 else m,1.,10,edge=g,prof=lambda t:.28+.95*t if t<.86 else (1-t)/.14*1.1+.02).rot('z',a).move(0,0,.0025*(k-4));g_.append(b_);g_.append(tube([(0,0,0),(0,.34,0)],.0035,5,2,g,.5,smooth=False).rot('z',a).move(0,0,.0025*(k-4)+.003))
    g_+=[ball(.016,10,g),tube([(0,0,0),(0,-.1,0)],.011,8,3,d,.75,smooth=False),gem(.012,.016,.01,m).move(0,-.115,0)]+[tube([(0,-.11,0),(s*.012,-.18,.01),(s*.02,-.26,0)],.0035,5,8,m,1.) for s in(1,-1)]
    fan=join(g_).rot('y',pi/2).mat(align((0,.25,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(8):
            a_=1.12-.27*k;L=1.02-.075*k+.08*(k==1);d_=np.array([s*cos(a_),sin(a_),-.34]);d_/=np.linalg.norm(d_);n=k+(0 if s>0 else 8);r=wingbone(f,n,ch+[s*.05,.06-.016*k,-.115],d_,L);b_=feather(L,.085,w if k%2==0 else m,'#e6fff5').mat(align(d_),r);A.append(wingw(f,b_,n,r,L))
            q=tube([r,r+d_*L*.5+[0,.01,.006],r+d_*L*.93],lambda t:.005*(1-t)+.0012,5,10,'#baffea',0.);A.append(wingw(f,q,n,r,L))
        for j in range(5):A.append(feather(.12-.012*j,.016,'#d8fff2',g,1.).rot('x',-.25).rot('z',s*(-.12-.3*j)).move(*(hd+[s*(.022+.02*j),.235-.018*j,.052-.028*j])).bone(H))
    A.append(tube([hd+[x,.232-.9*x*x*4,.062-x*x*5] for x in np.linspace(-.1,.1,13)],.005,6,smooth=False,c=g,a=.5).bone(H));A.append(gem(.012,.022,.01,m,0.).move(*(hd+[0,.25,.07])).bone(H))
    props(f,i,fan,d,g,m);fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Joy':.35,'MTH_Fun':.45}))
def neris():
    i=2;f=Figure('f',dict(bust=.75,torso=(.98,1)));n,s_,b,p='#1f3f8f','#e9f2ff','#63c3f2','#d7e2f2'
    t=top(f,n,low=.12);f.add(t);f.cover(lambda P,b_:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(f.wrap('torso',lambda u:.17,lambda u:.93,-25,25,off=.006,nu=16,nv=18,c=s_,t=.004,ref=t),[piping(f,[(.15,s*17),(.5,s*22),(.8,s*31),(.95,s*28)],.005,p,.5,t,.012) for s in(1,-1)],buttons(f,5,.26,.84,13,p,t,.0085,.012))
    f.add([piping(f,[(h,-13),(h-.028,0),(h,13)],.0028,p,.5,t,.014) for h in(.26,.405,.55,.695,.84)])
    f.add(belt(f,.14,'#16296b',p,.06,stone=b,ref=t),collar(f,n,p,.066,20,.012,lining=s_),sigilclasp(f,i,p,'#2a67c9',.93,t,.06))
    f.add(shorts(f,'#16296b',.4),coat(f,s_,lambda u:.5+.05*sin(u*tau*2),p,lining=b,open_=0,flare=.13,h=.13,folds=12,amp=.012,cols=10,rows=3,ref=t))
    f.add(coat(f,n,lambda u:.52+.3*sin(u*pi)**1.5,p,lining=b,open_=30,flare=.2,h=.15,folds=7,cols=9,rows=4,ref=t,off=.022,first=12,band=(.9,)))
    f.add(stockings(f,s_,.55),boots(f,'#1b2f6f',1.16,p,sole='#101c45',heel=.03,c2='#b9c9e6'))
    for z in 'LR':f.add(epaulette(f,z,n,p,p,1.05),sleevecuff(f,z,s_,p,1.62,.24,.02,lining=b),glove(f,z,s_,1.,1.8),f.wrap('arm'+z,.28,.34,off=.012,nu=30,nv=2,c=b,t=.004),f.wrap('arm'+z,.355,.365,off=.012,nu=30,nv=1,c=p,a=.5,t=.004))
    s=1
    for k in range(3):q=[f.attach(ball(.001),'torso',h,a,.03,ref=t).P.mean(0) for h,a in((.9,62),(.72-.06*k,40),(.74-.05*k,18),(.88,9))];e=tube(q,.0034,6,18,p,.5);f.skin(e);f.add(e)
    f.add(cape(f,b,.62,.86,n,p,i,cols=5,rows=4,em_size=.3,flare=.24))
    c0,dk='#2c57c4','#14235f';hd=f.b('C_Head')
    b_=vroid_hair(f,'Sendagaya_Shino',c0,dk,'#6fb8ff',xf=lambda P:P*np.array([1.0,1,1])+np.stack([0*P[:,0],-.28*np.clip((-.02-P[:,1])/.15,0,3)**1.1*.6,-.02*np.clip(-P[:,1]/.1,0,1)],1),rows=5,sel=lambda P,q:True)
    W=Wig(f,c0,dk,s_);W.cap('#1d3a8c',low=-18,out=-.002);locks(W,1,2,.34,66,.016,chain=7);locks(W,-1,2,.34,66,.016,chain=6);f.hairmesh=join(b_,W.rig(pre='hr',groups=16,rows=3)) if False else join(b_,rigplus(W))
    for s in(1,-1):
        for j in range(3):f.add(blade_([(0,0,0),(s*.02,.035,0),(s*.012,.085-.015*j,-.01)],.012,.004,[p,b,s_][j],.5,10).rot('z',s*(-.5-.5*j)).move(*(hd+[s*.104,.12,.018-.012*j])).bone(H))
        f.add(ball(.01,10,b,.25).move(*(hd+[s*.108,.12,.022])).bone(H))
    f.add(drop(f,p,b,.018,.036))
    at=skin_atlas(f,'#ffe0cf','#1a6fd0','#9fe8ff','round','#21386f',lash='#121c3c')
    sh=[tube([(0,-.95,0),(0,.62,0)],.0125,10,10,'#23408f',.5),tube([(0,.6,0),(0,.68,0)],.02,10,3,p,.5)]+[torus(.0155,.004,16,5,p).rot('x',pi/2).move(0,y,0) for y in(-.9,-.3,-.2,.2,.3,.56)]
    sh+=[blade_([(0,.66,0),(0,.85,0),(0,1.12,0)],.036,.011,s_,.5,16,edge=b,prof=lambda t:(.55+1.2*t)*(1-t)**.55*1.25),gem(.02,.035,.018,b).move(0,.7,.0)]
    for s in(1,-1):sh.append(blade_([(0,.68,0),(s*.085,.72,0),(s*.1,.86,0),(s*.075,.99,0)],.02,.008,s_,.5,16,edge=b));sh.append(tube([(0,.64,0),(s*.03,.6,0),(s*.07,.62,0),(s*.06,.66,0)],lambda t:.006*(1-t*.6),6,10,p,.5))
    sh+=[horn([(0,-.95,0),(0,-1.03,0)],.017,p),join(*[tube([(0,.58,0),(x,.45,z_),(x*1.6,.33+.02*k,z_*2)],.003,4,8,b,1.) for k,(x,z_) in enumerate([(.02,.01),(-.018,.016),(.008,-.02)])])]
    sp=join(sh).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        A.append(horn([(s*.05,.185,.03),(s*.1,.25,.0),(s*.105,.34,-.06),(s*.15,.43,-.12)],.016,b,.25,8,18).move(*hd).bone(H));A.append(horn([(s*.098,.27,-.018),(s*.15,.3,-.02),(s*.19,.36,-.06)],.01,b,.25).move(*hd).bone(H))
        for j in range(3):A.append(blade_([(0,0,0),(s*.07,.05,-.05),(s*.13,.13-.04*j,-.12)],.026,.003,'#8fe6ff',0. if j==1 else .25,12).move(*(hd+[s*.1,.07-.02*j,-.02])).bone(H))
        for k in range(4):
            a_=.95-.5*k;L=.92-.1*k;d_=np.array([s*cos(a_),sin(a_),-.42]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 4);r=wingbone(f,n_,ch+[s*.05,.05-.03*k,-.12],d_,L);side_=np.array([0,-.16,0])
            b__=blade_([r,r+d_*L*.35+[0,.1,0],r+d_*L*.7+[0,.0,.0],r+d_*L+[0,-.14,0]],.07-.008*k,.005,[b,'#2f7fe0'][k%2],.25,18,edge='#e8ffff',prof=lambda t:(1-t)**.5*(.5+.6*sin(min(1,t*2.2)*pi/2)));A.append(wingw(f,b__,n_,r,L))
    A.append(tube([hd+[x,.225-x*x*4,.066-x*x*5.5] for x in np.linspace(-.105,.105,15)],.0055,6,smooth=False,c=p,a=.5).bone(H));A+= [gem(.012-.002*abs(k),.03-.006*abs(k),.009,'#9ff2ff',0.).move(*(hd+[k*.034,.25-.006*k*k,.066-.007*k*k])).bone(H) for k in(-2,-1,0,1,2)]
    for s in(1,-1):A.append(piping(f,[(.2,s*40),(.45,s*55),(.7,s*38),(.9,s*52)],.005,'#9ff2ff',0.,t,.02))
    props(f,i,sp,'#18306f',p,b);fixuv(f);finish(f,i,at,face_meshes(f,{'MTH_Fun':.15,'EYE_Angry':.15}))
def rigplus(W,first=40):
    """rig extra locks onto chains that do not clash with the base hair"""
    for m in W.m:
        if not hasattr(m,'capm') and not hasattr(m,'chain'):m.chain=first+int(((m.tipaz+360+22.5)%360)/45)
        elif hasattr(m,'chain') and m.chain<first:m.chain+=first
    return W.rig(rows=5)
def nox():
    i=3;f=Figure('m',dict(torso=(1.02,1.02),arms=1.05,jaw=.93,chin=.004));c,v,l,g='#2c2440','#6f3fb8','#43317a','#c9b6e8'
    t=top(f,c,low=.1);f.add(t);f.cover(lambda P,b:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,'#241d33'),boots(f,'#2d2440',1.12,'#8d7fb5',sole='#120e1a',c2='#6a5c94'),[greave(f,z,'#3c3360','#a994d8') for z in 'LR'])
    # layered assassin leathers: crossed straps, short torn skirts, a long ragged cloak from the cowl
    f.add(belt(f,.14,'#3a2a52',g,.07,stone='#b070ff',ref=t),belt(f,.02,'#2a2038',g,.045,tilt=-.05,ang=.5,ref=t,big=.8))
    for s in(1,-1):f.add(f.wrap('torso',lambda u:.3+.6*u,lambda u:.35+.6*u,(-54 if s>0 else 54),(40 if s>0 else -40),off=.016,nu=30,nv=2,c='#4a3a6a',a=.75,t=.005,ref=t))
    for k in range(4):f.add(f.attach(join(blade_([(0,.0,0),(0,-.05,0),(0,-.1,0)],.012,.004,'#d9ccff',.25,8),tube([(0,0,0),(0,.035,0)],.006,6,3,'#2a2038',.75)),'torso',.42+.12*k,-36+17*k,.034,roll=.75,ref=t))
    f.add(coat(f,c,lambda u:.44+.1*sin(u*31)+.05*sin(u*17),None,lining=v,open_=40,flare=.2,h=.13,folds=8,cols=9,rows=4,ref=t,tatter=1.))
    f.add(cape(f,'#1d162c',1.2,1.05,v,None if 0 else g,i,cols=5,rows=6,tatter=.7,em_size=.4,emc='#b691f0',flare=.42))
    f.add(scarf(f,'#4a2f86',.9,'#2a1c50',2,1.18,side_=-1))
    f.add([f.wrap('leg'+z,.5+.1*k,.55+.1*k,off=.012,nu=28,nv=2,c='#4a3a6a',a=.75,t=.004) for z in 'LR' for k in range(3)])
    for z in 'LR':f.add(vambrace(f,z,'#3c3360',g,1.2,1.86,.012),glove(f,z,'#1f1830'),[f.wrap('arm'+z,q,q+.05,off=.016,nu=28,nv=2,c='#5a4a86',a=.75,t=.004) for q in(.55,.72)])
    c0,dk='#3a3358','#16121f';hd=f.b('C_Head')
    W=Wig(f,c0,dk,g,tip='#7a55c0');W.cap('#221c33',low=-20)
    # short ragged fringe falling over one eye, the rest hidden by the cowl
    bangs(W,[(-58,.024,.17,-.01),(-42,.026,.19,.004),(-27,.03,.24,.012),(-12,.032,.27,.02),(3,.028,.2,.03),(18,.024,.12,.03),(33,.024,.13,.02),(50,.024,.16,.008)],out=.018);locks(W,1,2,.13,70,.017);locks(W,-1,2,.13,70,.017)
    f.hairmesh=W.rig(rows=5);f.add(hood(f,W,'#1d162c','#3a2468',v,.11,1.04))
    f.add(gem(.013,.022,.009,'#b070ff').move(*(W.c+[0,.142,.092])).bone(H))
    at=skin_atlas(f,'#e2b394','#7a35d8','#e7b8ff','slit','#2a2340',marks=lambda d,im:d.polygon([(1262,1170),(1276,1170),(1270,1290)],fill=(120,60,200,230)))
    w=[blade_([(0,.12,0),(.0,.55,0),(.028,.98,0),(.09,1.36,0)],.024,.0065,'#211a30',.5,26,edge='#d9ccff',prof=lambda t:1 if t<.9 else (1-t)/.1*.95+.05),tube([(.012,.16,0),(.012,.55,0),(.04,.98,0),(.094,1.3,0)],lambda t:.0035,4,20,'#b070ff',0.,flat_=2.6)]
    w+=[tube([(0,-.26,0),(0,.1,0)],.0135,8,10,'#3a2a52',.75)]+[gem(.007,.016,.016,g,.5).move(0,-.22+.045*k,0) for k in range(7)]+[plate([(.052*cos(a)*(1 if k%2 else .76),.052*sin(a)*(1 if k%2 else .76)) for k,a in enumerate(np.linspace(0,tau,16,False))],.005,.3,g,.5).rot('x',pi/2).move(0,.11,0),ball(.017,8,g).move(0,-.27,0)]+[tube([(0,-.28,0),(.02,-.36,.01),(.0,-.46,.0)],.004,5,10,v,1.)]
    w=join(w).rot('y',-pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        A.append(horn([(s*.045,.18,.055),(s*.1,.24,.06),(s*.135,.33,.02),(s*.11,.43,-.03)],.02,'#1d1528',.5,8,18).move(*hd).bone(H))
        for k in range(4):
            a_=1.05-.42*k;L=1.2-.12*k;d_=np.array([s*cos(a_),sin(a_),-.4]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 4);r=wingbone(f,n_,ch+[s*.05,.06-.03*k,-.13],d_,L);pth=[r,r+d_*L*.3+[0,.13,0],r+d_*L*.65+[0,.09,0],r+d_*L+[s*.04,-.15,0]];m=blade_(pth,.12-.012*k,.006,'#1b1329' if k%2==0 else '#35205c',1.,20,edge='#8b4bf0',prof=lambda t:(1-t)**.45*(.75+.3*sin(t*26)));A.append(wingw(f,m,n_,r,L));e=tube([np.array(q)+[0,0,.012] for q in pth],lambda t:.008*(1-t)+.001,5,18,'#b36bff',0.);A.append(wingw(f,e,n_,r,L))
        for j in range(3):A.append(f.attach(horn([(0,0,0),(.0,.03,.05),(0,.08,.12-.02*j)],.016,'#35205c'),'arm'+('L' if s>0 else 'R'),1.25+.2*j,-10,.02))
    ec=M([],[]) if 0 else join(torus(.3,.02,48,8,'#150d20',.5),torus(.325,.006,48,6,'#c58bff',0.),*[gem(.018,.075+.05*(k%2==0),.01,'#b36bff',0.).rot('z',-k*tau/16).move(.38*sin(k*tau/16),.38*cos(k*tau/16),0) for k in range(16)])
    f.bones['Halo']=(U,hd+[0,.1,-.24]);props(f,i,w,'#241a3a',g,'#b070ff',extra={'AwakenSpin0':(ec,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.25,'BRW_Angry':.2}))
def chronis():
    i=4;f=Figure('m',dict(torso=(.97,.96),arms=.94,jaw=.94,chin=.003));c,b,g,d='#f6ecd8','#7c4a34','#edb945','#4e2e28'
    t=top(f,c,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,'#5b3a33'),boots(f,d,1.2,g,sole='#20120f',c2=b))
    f.add(f.wrap('torso',.1,.95,-30,30,off=.007,nu=18,nv=18,c=b,t=.004,ref=t),lapel(f,c,g,t,w=.09,h0=.16,h1=.97,off=.015),buttons(f,5,.24,.74,10,g,t,.009,.016),collar(f,c,g,.085,24,.012,lining=b))
    cv=join(*[grid(6,5,lambda u,v,k=k:((u-.5)*(.07-.012*k)*(1-.35*v),-.1*v-.016*k+.0,.004+.012*sin(u*pi)+.008*(2-k))).color('#fffaf0') for k in range(3)],gem(.013,.016,.011,g,.5),gem(.008,.011,.012,'#ffdf70',.25).move(0,0,.006));cv=f.attach(cv,'torso',.99,0,.016,ref=t);f.add(cv)
    f.add(belt(f,.13,d,g,.075,stone='#ffdf70',ref=t),coat(f,c,lambda u:.84+.03*sin(u*tau*3),g,lining=b,open_=16,flare=.17,h=.13,folds=10,amp=.016,cols=9,rows=5,ref=t,band=(.93,.9)))
    # scholar's mantle with numeral hem
    def mant(u,v):
        th=tau*u;r=.1+.135*v**.7;return(r*1.18*sin(th),f.y(1.0)+.01-.02*v-.155*v**1.7,f.cz(.95)+.004+r*.92*cos(th)+.006*sin(th*9)*v)
    m=grid(64,14,mant);
    if (m.normals()*(m.P*[1,0,1])).sum()<0:m.flip()
    m.UV[:]=.515;m.color(b);uv=np.array([(k%65/64,k//65/14) for k in range(len(m.P))]);m.C[(uv[:,1]>.74)&(uv[:,1]<.94),:3]=rgb(d)
    def mw(P):return [(lambda a:{U:1-a,('J_Bip_L_' if p[0]>0 else 'J_Bip_R_')+'Shoulder':a*.6,('J_Bip_L_' if p[0]>0 else 'J_Bip_R_')+'UpperArm':a*.4})(min(1,max(0,(abs(p[0])-.1)/.14))) for p in P]
    m.W=mw(m.P);f.add(thick(m,.006))
    for v,r in((1,.0055),(.72,.003)):
        e=tube([np.array(mant(u,v))+[0,.004,0] for u in np.linspace(0,1,80)],r,6,smooth=False,c=g,a=.5);e.W=mw(e.P);f.add(e)
    for k in range(24):
        u=k/24;p,q=np.array(mant(u,.8)),np.array(mant(u,.89));e=tube([p+(p-[0,p[1],0])*.02+[0,.004,0],q+(q-[0,q[1],0])*.02+[0,.004,0]],.0035 if k%6==0 else .002,4,2,g,.5,smooth=False);e.W=mw(e.P);f.add(e)
    f.add(sigilclasp(f,i,g,d,.9,None,.07))
    for z in 'LR':f.add(sleevecuff(f,z,b,g,1.5,.36,.03,lining=c,bell=.03),glove(f,z,'#fff8ea',1.,1.8))
    # pocket watch and chain
    q=[f.attach(ball(.001),'torso',h,a,.024,ref=t).P.mean(0) for h,a in((.4,12),(.26,26),(.2,44))];e=tube(q,.0028,5,14,g,.5);f.skin(e);f.add(e);f.add(f.attach(join(torus(.026,.005,24,6,g),plate([(cos(a)*.024,sin(a)*.024) for a in np.linspace(0,tau,20,False)],.003,.2,'#fffbe8',1.),plate([(-.0018,0),(.0018,0),(0,.019)],.0012,.1,d,1.).move(0,0,.005),plate([(0,-.0018),(0,.0018),(.014,0)],.0012,.1,d,1.).move(0,0,.005)),'torso',.15,50,.03,ref=t))
    # chestnut hair swept into a low tail under a clockwork top hat
    c0,dk='#7a4628','#2e160c';hd=f.b('C_Head');W=Wig(f,c0,dk,'#e0a870',tip='#b87a48');b_=vroid_hair(f,'Sakurada_Fumiriya',c0,dk,'#b87a48',xf=lambda P:P*[1.01,.97,1.02]);W.cap('#54301c',low=-20,out=-.004)
    for j in range(9):p=W.skull(180+(j-4)*7,0,.0);W.strand([p,p+[(4-j)*.004,-.07,-.03],p+[(j-4)*.007,-.26,-.045],p+[(j-4)*.01+.012*sin(j*2),-.42-.03*(j%3),-.03]],.02,.55,n=16).chain=9
    f.hairmesh=join(b_,rigplus(W));nk=W.skull(180,0,.0)+[0,-.07,-.032];f.add(torus(.02,.007,18,6,g).rot('x',pi/2).move(*nk).bone(H))
    ring=lambda r,y,w_,c_,a_=.5:tube([(r*cos(a),y,r*1.06*sin(a)) for a in np.linspace(0,tau,41)],w_,6,smooth=False,c=c_,a=a_)
    cyl=grid(40,8,lambda u,v:((.112+.016*v**2)*cos(u*tau),.2*v,(.112+.016*v**2)*1.06*sin(u*tau)),closed=True).color(d);top_=grid(40,3,lambda u,v:(.128*(1-v)*cos(u*tau),.2+.004*v,.128*(1-v)*1.06*sin(u*tau)),closed=True).color(d)
    brim=grid(48,5,lambda u,v:((.108+.082*v)*cos(u*tau),.03*v*v*abs(cos(u*tau))**2,(.108+.082*v)*1.06*sin(u*tau)),closed=True).color(d)
    hat=[thick(cyl,.004),thick(top_,.004),thick(brim,.008),tube([(.19*cos(a),.03*abs(cos(a))**2,.19*1.06*sin(a)) for a in np.linspace(0,tau,49)],.006,6,smooth=False,c=g,a=.5),ring(.118,.03,.016,b,.75),ring(.12,.052,.004,g),ring(.129,.2,.005,g)]
    gr=lambda R_,n:plate([(r*cos(x),r*sin(x)) for k in range(n) for r,x in((R_*.82,k*tau/n),(R_*.82,(k+.4)*tau/n),(R_,(k+.5)*tau/n),(R_,(k+.9)*tau/n))],.008,.3,g,.5)
    hat+=[join(gr(.05,12),plate([(cos(a)*.036,sin(a)*.036) for a in np.linspace(0,tau,24,False)],.004,.2,'#fffbe8',1.).move(0,0,.007),plate([(-.003,0),(.003,0),(0,.028)],.002,.1,d,1.).move(0,0,.012),plate([(0,-.003),(0,.003),(.02,0)],.002,.1,d,1.).move(0,0,.012)).move(-.035,.06,.135),gr(.032,9).move(.036,.045,.132),gr(.022,8).move(.02,.095,.134)]
    f.add(join(*hat).rot('x',-.14).rot('z',-.1).move(*(hd+[.004,.198,-.004])).bone(H))
    # monocle
    e=f.bones['J_Adj_L_FaceEye'][1];f.add(torus(.026,.0026,32,6,g).move(e[0]+.002,e[1]+.0,.118).bone(H),tube([(e[0]+.027,e[1]-.004,.114),(.094,e[1]-.07,.06),(.097,e[1]-.045,.01)],.0012,4,12,g,.5).bone(H))
    at=skin_atlas(f,'#f0c8a6','#c98a1c','#fff0a0','gear','#b5aa98',lash='#4a3524')
    st=[tube([(0,-.98,0),(0,.5,0)],.0125,10,12,d,.75),torus(.14,.012,48,8,g).move(0,.68,0),torus(.112,.004,40,6,g).move(0,.68,0),tube([(0,.48,0),(0,.55,0)],.02,10,3,g,.5),horn([(0,-.97,0),(0,-1.05,0)],.016,g)]
    st+=[plate([(-.003,0),(.003,0),(.002,.022 if k%3 else .034),(-.002,.022 if k%3 else .034)],.003,.2,g,.5).move(0,-.135,0).rot('z',k*tau/12).move(0,.68,0) for k in range(12)]+[torus(.016,.004,16,5,g).rot('x',pi/2).move(0,y,0) for y in(-.92,-.2,-.1,.3,.42)]+[gem(.016,.024,.016,'#ffdf70').move(0,.85,0),ball(.012,10,g).move(0,.68,.0)]
    rot=align((0,0,1))@R('y',pi/2);st=join(st).mat(rot)
    h1=join(plate([(-.007,-.015),(.007,-.015),(.004,.06),(0,.085),(-.004,.06)],.003,.2,d,.5),torus(.01,.003,12,5,g).move(0,.05,0));h2=plate([(-.005,-.02),(.005,-.02),(0,.11)],.003,.2,g,.5)
    ctr=rot@np.array([0,.68,0]);f.bones['Clock']=('Grip',f.b('R_Hand')+np.array([-.072,-.028,.012])+ctr)
    # hands turn about the staff ring's axis
    A=f.aw;gear=lambda R_,n,c_,a=.5:plate([(r*cos(x),r*sin(x)) for k in range(n) for r,x in((R_*.9,(k)*tau/n),(R_*.9,(k+.28)*tau/n),(R_,(k+.36)*tau/n),(R_,(k+.68)*tau/n),(R_*.9,(k+.76)*tau/n))],.008,.2,c_,a)
    dial=join(torus(.62,.016,72,8,g),torus(.5,.006,64,6,'#ffe890',0.),torus(.36,.008,56,6,g),*[plate([(-.008,0),(.008,0),(.004,.1 if k%3 else .13),(-.004,.1 if k%3 else .13)],.005,.25,g if k%3 else '#fff3b8',.5 if k%3 else 0.).move(0,.48,0).rot('z',-k*tau/12) for k in range(12)],*[gem(.016,.034,.01,'#ffe890',0.).rot('z',-k*tau/24).move(.66*sin(k*tau/24),.66*cos(k*tau/24),0) for k in range(24)])
    f.bones['Halo']=(U,hd+[0,.06,-.3]);big=join(blade_([(0,-.08,.02),(0,.2,.02),(0,.44,.02)],.022,.006,'#fff3b8',0.,12),);small=join(blade_([(0,-.06,.03),(0,.14,.03),(0,.28,.03)],.03,.006,g,.5,12))
    for s in(1,-1):
        for k in range(3):n_=k+(0 if s>0 else 3);L=.62-.1*k;d_=np.array([s*.8,-.15-.35*k,-.4]);d_/=np.linalg.norm(d_);r=wingbone(f,n_,f.b('C_UpperChest')+[s*.06,.02-.04*k,-.12],d_,L);A.append(wingw(f,blade_([r,r+d_*L*.5+[0,.06,0],r+d_*L],.05,.005,c if k%2 else g,1. if k%2 else .5,14,edge='#ffe890'),n_,r,L))
        A.append(blade_([(s*.06,.2,.03),(s*.1,.27,.0),(s*.09,.36,-.04)],.014,.005,g,.5,12).move(*hd).bone(H))
    A.append(tube([hd+[x,.225-x*x*4,.07-x*x*5.5] for x in np.linspace(-.105,.105,15)],.005,6,smooth=False,c=g,a=.5).bone(H))
    props(f,i,st,b,g,'#ffe890',extra={'HandH':(small.copy() if 0 else h1.copy().mat(rot),'Clock'),'HandM':(h2.mat(rot),'Clock'),'AwakenSpin0':(dial,'Halo'),'AwakenSpin1':(gear(.2,14,g),'Halo'),'AwakenHandM':(big,'Halo'),'AwakenHandH':(small,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Joy':.2,'MTH_Fun':.3}))
