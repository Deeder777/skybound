from tailor import *
from heroes2 import rigplus
def ignis():
    i=5;f=Figure('m',dict(arms=1.34,torso=(1.1,1.14),jaw=1.0,chin=.002));c,r,o,g='#3a2a30','#d8321f','#ff8a2a','#efb04a'
    t=top(f,c,sleeves=False,low=.1,fit=.96);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.9))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.085))
    f.add(pants(f,'#2c2530'),boots(f,'#4a2c28',1.34,g,sole='#1c1214',c2='#8c3a26'))
    f.add(lapel(f,r,g,t,w=.13,h0=.18,h1=.97,off=.014),[piping(f,[(.3+.15*k,-11),(.3+.15*k,11)],.006,g,.5,t,.014,seg=4) for k in range(4)])
    f.add(belt(f,.13,'#5a2b22',g,.1,stone=o,ref=t,big=1.25),belt(f,.03,'#3a2226',g,.045,tilt=.05,ang=2,ref=t,big=.8))
    f.add(coat(f,r,lambda u:.36+.2*sin(u*pi)+.09*abs(sin(u*pi*9)),g,lining='#7a1a18',open_=40,flare=.12,h=.12,folds=6,cols=8,rows=4,ref=t,hem=(.86,o),tatter=0,band=(.8,)))
    # fur mantle
    rng=np.random.default_rng(2)
    for k in range(64):
        a=(14+346*(k/64))*1.0;a=14+332*(k/63);row=k%2;h_=.955-.022*row;b=blade_([(0,0,0),(rng.uniform(-.008,.008),-.035,.016),(rng.uniform(-.014,.014),-.085-.02*rng.random(),.008)],.019,.009,['#f6dcb4','#e8b878'][row],1.,7);f.add(f.attach(b,'torso',h_,a,.012+.008*(1-row),bone=U,tilt=-.25,ref=t))
    for z in 'LR':
        s=1 if z=='L' else -1;k_=lambda b:b in(f'J_Bip_{z}_LowerArm',f'J_Bip_{z}_Hand')
        f.add(f.wrap('arm'+z,1.2,1.94,off=lambda u,v:.034+.026*(1-v)-.012*v,nu=32,nv=12,c='#7c2b22',a=.5,t=.007,bones=k_));f.add([f.wrap('arm'+z,v-.022,v+.022,off=e,nu=32,nv=2,c=g,a=.5,t=.006,bones=k_) for v,e in((1.22,.062),(1.5,.046),(1.9,.03))])
        for j in range(4):f.add(f.attach(horn([(0,0,0),(-.02,.0,.045),(-.07,0,.07)],.018,g),'arm'+z,1.3+.16*j,0,.045-.006*j))
        for a_ in(-70,0,70):f.add(f.attach(gem(.013,.04,.01,o,0.).rot('z',pi/2),'arm'+z,1.36,a_,.058))
        gl=glove(f,z,'#6a2a20',.75,1.8,bulk=.009);f.add(gl)
        hd_=f.b(z+'_Middle1');kp=join(*[plate([(-.011,-.009),(.011,-.009),(.011,.009),(-.011,.009)],.008,.5,g,.5).rot('x',-pi/2).move(.0,.019,(q-1.5)*.021) for q in range(4)]);kp.P+=hd_+[s*.004,0,.002];f.add(kp.bone(f'J_Bip_{z}_Hand'))
        f.add(f.wrap('arm'+z,.42,.47,off=.006,nu=26,nv=2,c=r,t=.004),f.wrap('arm'+z,.5,.515,off=.006,nu=26,nv=1,c=g,a=.5,t=.004))
        f.add(pauldron(f,z,'#7c2b22',g,2,1.02,o,0))
    c0,dk='#f0421c','#7c1410';hd=f.b('C_Head');W=Wig(f,c0,dk,'#ffd060',tip='#ffb02e');b_=vroid_hair(f,'HairSample_Male',c0,dk,'#ff8a26',xf=lambda P:P*[1.03,1.02,1.03]);W.cap('#9c1f12',low=-20,out=-.003)
    spikes(W,46,rng,az0=74,span=212,el0=8,el1=78,L=.105,lift=.42,back=-.5,up=1.15,w=.0195,droop=.0)
    f.hairmesh=join(b_,rigplus(W));f.add(stud(f,g,.03,.013))
    f.add(join(*[f.wrap('head',0,0,0,1,off=0,nu=1,nv=1,t=0)] if 0 else [])if 0 else None)
    def marks(d,im):
        for s in(1,-1):
            x=1024+s*330;d.polygon([(x,1230),(x+s*70,1205),(x+s*30,1240)],fill=(255,120,40,230));d.polygon([(x-s*8,1262),(x+s*80,1255),(x+s*18,1285)],fill=(255,120,40,230))
    at=skin_atlas(f,'#d08c62','#e8541a','#ffd24a','round','#a02a14',lash='#2a100c',marks=marks)
    A=f.aw;ch=f.b('C_UpperChest')
    for k in range(26):
        az=180+(k/25-.5)*250;el=22+50*((k*.618)%1);p=W.skull(az,el,.01);a=math.radians(az);L=.34+.16*rng.random();dd=np.array([.5*sin(a),.9,-.5]);q=blade_([p,p+dd*L*.3+[0,.0,-.03],p+dd*L*.7+[.03*sin(k),.02,-.02],p+dd*L],.04,.014,['#ff7a1e','#ffc23a','#ff4a18'][k%3],0. if k%3 else 1.,12);n_=k%5;A.append(q.bone(H))
    for s in(1,-1):
        A.append(horn([(s*.05,.18,.06),(s*.1,.24,.07),(s*.13,.33,.02)],.021,'#3a1a16',.5,8,16,rib=.06).move(*hd).bone(H))
        for k in range(7):
            p=f.b(('L' if s>0 else 'R')+'_UpperArm')+[s*(-.02+.02*k),.06,(k%3-1)*.035];L=.24-.02*k;A.append(blade_([p,p+[s*.03,L*.35,-.02],p+[s*.0,L*.7,-.05],p+[s*.06,L,-.07]],.034,.012,['#ff7a1e','#ffd050'][k%2],0.,10).bone(f'J_Bip_{"L" if s>0 else "R"}_Shoulder'))
            q=f.arm('L' if s>0 else 'R',1.3+.1*k);A.append(blade_([q+[0,.05,0],q+[-s*.05,.1,(k%3-1)*.03],q+[-s*.15,.13+.02*(k%2),(k%3-1)*.04]],.028,.01,['#ff5a1a','#ffc23a'][k%2],0.,9).bone(f'J_Bip_{"L" if s>0 else "R"}_LowerArm'))
        for k in range(4):
            a_=1.2-.4*k;L=.8-.1*k;d_=np.array([s*cos(a_),sin(a_),-.45]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 4);r_=wingbone(f,n_,ch+[s*.04,.05-.03*k,-.13],d_,L);A.append(wingw(f,blade_([r_,r_+d_*L*.35+[0,.08,0],r_+d_*L*.7,r_+d_*L+[0,.1,0]],.085,.012,['#ff5a1a','#ffb52e'][k%2],0.,16),n_,r_,L))
    for pts in([(.25,-30),(.5,-18),(.72,-34)],[(.25,30),(.5,18),(.72,34)],[(.5,-18),(.6,0),(.5,18)]):A.append(piping(f,pts,.007,'#ffb52e',0.,t,.02))
    props(f,i,None,'#5a1d18',g,'#ff8a2a');fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Angry':.3,'MTH_Fun':.4}))
def volt():
    i=6;f=Figure('m',dict(torso=(.96,.95),arms=.95,jaw=.95,head=1.04));n,y,w,s_='#2b3676','#ffd83a','#f3f5ff','#cfd9ee'
    zig=lambda p:(sin(p[1]*70)*.018+abs(p[0]))
    t=top(f,n,low=.12,paint=lambda p,q:(w,) if abs(p[0])>f.arm('L',1.7)[0] else None);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.96))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,'#39427f',paint=lambda p:(y,) if abs(abs(p[0])-.135)<.02 and p[1]<f.y(-.05) else None),boots(f,w,1.22,y,sole='#20264d',c2=y))
    f.add(f.attach(plate([(-.012,.1),(.05,.1),(.018,.03),(.05,.03),(-.028,-.11),(-.004,-.012),(-.04,-.012)],.008,.3,y,.5),'torso',.6,0,.014,ref=t),piping(f,[(.86,-30),(.78,-12),(.78,12),(.86,30)],.005,y,.5,t,.013))
    for s in(1,-1):
        z='L' if s>0 else 'R';bt=plate([(0,0),(.05,.055),(.022,.06),(.075,.14),(-.012,.07),(.02,.062),(-.02,.0)],.006,.3,y,.5);f.add(f.attach(bt.copy().scale(.9),'leg'+z,1.5,s*75,.016,roll=pi),f.attach(bt.copy().scale(.85),'torso',.52,s*42,.016,ref=t))
        f.add(pauldron(f,z,n,y,2,.94,y,2),f.wrap('arm'+z,.5,.55,off=.014,nu=28,nv=2,c=y,t=.004))
        # claw gauntlets
        k_=lambda b:b in(f'J_Bip_{z}_LowerArm',f'J_Bip_{z}_Hand');f.add(vambrace(f,z,s_,y,1.3,1.96,.016,stone=y,fins=0,off=.016),glove(f,z,'#1e2554'));h0=f.b(z+'_Hand')
        f.add(plate([(-.03,-.034),(.045,-.04),(.052,0),(.045,.04),(-.03,.034)],.008,.4,s_,.5).rot('x',-pi/2).scale(s,1,1).move(h0[0]+s*.03,h0[1]+.024,h0[2]+.006).bone(f'J_Bip_{z}_Hand'))
        for j in(-1,0,1):f.add(blade_([h0+[s*.03,.03,.006+j*.025],h0+[s*.13,.05,.006+j*.03],h0+[s*.24,.035,.006+j*.034],h0+[s*.36,-.012,.006+j*.036]],.0135,.005,w,.5,14,edge=y,prof=lambda t:(1-t)**.7*1.2 if t>.3 else .94).bone(f'J_Bip_{z}_Hand'))
    f.add(belt(f,.13,'#1e2554',y,.07,stone=y,ref=t),coat(f,n,lambda u:.2+.13*abs(((u*5)%1)*2-1)+.12*sin(u*pi),y,lining=y,open_=38,flare=.12,h=.12,folds=5,cols=7,rows=3,ref=t))
    f.add(scarf(f,y,1.05,w,2,.95,side_=1))
    c0,dk='#ffd640','#a56a14';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#fff6b0');b_=vroid_hair(f,'Sakurada_Fumiriya',c0,dk,'#fff0a0',xf=lambda P:P*[1.05,1.02,1.04]);W.cap('#b8811f',low=-20,out=-.004);rng=np.random.default_rng(8)
    spikes(W,30,rng,az0=66,span=228,el0=0,el1=62,L=.08,lift=.95,back=-.4,up=.45,w=.021,droop=.03)
    z0=W.skull(10,82,.0);W.strand([z0,z0+[.02,.04,.01],z0+[-.004,.06,.015],z0+[.035,.1,.0]],.013,.5,n=14)
    f.hairmesh=join(b_,rigplus(W))
    f.add(drop(f,y,y,.02,.04))
    at=skin_atlas(f,'#ffd9b4','#d8a416','#fffbb8','diamond','#9c6a14',lash='#3a2610',marks=lambda d,im:d.polygon([(1340,1210),(1376,1168),(1364,1204),(1398,1202),(1346,1262),(1362,1218)],fill=(255,214,60,235)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(4):
            a_=1.15-.45*k;L=1.0-.1*k;d_=np.array([s*cos(a_),sin(a_),-.4]);d_/=np.linalg.norm(d_);u_=np.cross(d_,[0,0,1.])*s;n_=k+(0 if s>0 else 4);r=wingbone(f,n_,ch+[s*.05,.05-.035*k,-.12],d_,L)
            pt=[0,0],[.28,.09],[.25,-.02],[.6,.1],[.55,-.04],[1.,.07];up_=[r+d_*L*x+u_*yy for x,yy in pt];lo=[r+d_*L*x+u_*(yy-.07*(1-x)-.012) for x,yy in pt]
            P=np.array(up_+lo);m_=M(np.vstack([P,P+[0,0,.014]]),[(a,b,c) for q in range(5) for (a,b,c) in((q,q+1,q+6),(q+1,q+7,q+6))]+[(a+12,c+12,b+12) for q in range(5) for (a,b,c) in((q,q+1,q+6),(q+1,q+7,q+6))]).color(y if k%2 else '#fff7c0',0.);A.append(wingw(f,m_,n_,r,L))
        for k in range(5):p=W.skull(s*(95+17*k),38-8*k,.01);L=.42-.03*k;A.append(blade_([p,p+[s*L*.35,L*.12,-.05],p+[s*L*.32,-L*.1,-.12],p+[s*L*.75,-L*.05,-.17]],.026,.01,'#fff3a0',0. if k%2 else 1.,14).bone(H))
        A.append(horn([(s*.06,.17,.05),(s*.13,.2,.05),(s*.12,.27,.03),(s*.2,.34,-.01)],.014,y,0.,6,16).move(*hd).bone(H))
    for an in range(9):
        a_=(an/8-.5)*pi*1.3;p=hd+[.46*sin(a_),.06+.46*cos(a_),-.27];A.append(join(torus(.05,.009,18,6,y),plate([(.034*cos(q),.034*sin(q)) for q in np.linspace(0,tau,16,False)],.006,.3,n,.5),plate([(0,.026),(.016,.004),(.006,.002),(.012,-.026),(-.014,.0),(-.004,.002)],.009,.2,'#fff7c0',0.)).move(*p).bone(U))
    props(f,i,None,'#1e2554',y,'#ffe95a');fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Angry':.2,'MTH_Fun':.6}))
def lyra():
    i=7;f=Figure('f',dict(bust=.6,head=1.06,torso=(.95,.97)));c,v,l,g='#43309a','#8f74f0','#e7dcff','#f1c65a'
    t=top(f,c,low=.12);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.6)[0]))
    f.add(f.wrap('torso',.12,.93,-22,22,off=.006,nu=14,nv=18,c=l,t=.004,ref=t),[piping(f,[(.14,s*14),(.5,s*18),(.8,s*27),(.94,s*25)],.005,g,.5,t,.012) for s in(1,-1)],[f.attach(gem(.012,.017,.008,v),'torso',h_,0,.014,ref=t) for h_ in(.34,.5,.66)])
    f.add(corset(f,'#31226f',g,.12,.34,t,point=.05,off=.014),collar(f,l,g,.05,28,.02,lining=v))
    f.add(shorts(f,'#31226f',.34),coat(f,l,lambda u:.27+.02*sin(u*tau*8),v,lining='#b9a6ff',open_=0,flare=.2,h=.13,folds=14,amp=.016,cols=10,rows=3,ref=t),coat(f,c,lambda u:.3+.3*(.5-.5*cos(u*tau))+.05*abs(((u*8)%1)*2-1),g,lining=v,open_=26,flare=.24,h=.14,folds=7,amp=.016,cols=8,rows=4,ref=t,off=.022,first=12,hem=(.84,'#31226f')))
    f.add(stockings(f,'#2c2058',.42,v),boots(f,'#5a3fb8',1.46,g,sole='#1d1440',heel=.035,c2=l))
    for z in 'LR':f.add(bellsleeve(f,z,c,g,1.02,open_=.14,lining=v,hang=.17),glove(f,z,l,1.,1.85))
    # star-chart capelet
    def mant(u,v_):
        th=math.radians(14)+(tau-math.radians(28))*u;r=.095+.16*v_**.75;pt=.04*abs(((u*10)%1)*2-1)*v_**3;return(r*1.12*sin(th),f.y(1.0)+.012-.02*v_-(.2+pt)*v_**1.6,f.cz(.95)+.006+r*.9*cos(th))
    m=grid(90,14,mant)
    if (m.normals()*(m.P*[1,0,1])).sum()<0:m.flip()
    m.UV[:]=.515;m.color(v);mw=lambda P:[(lambda a:{U:1-a,('J_Bip_L_' if p[0]>0 else 'J_Bip_R_')+'Shoulder':a*.6,('J_Bip_L_' if p[0]>0 else 'J_Bip_R_')+'UpperArm':a*.4})(min(1,max(0,(abs(p[0])-.1)/.14))) for p in P];m.W=mw(m.P);f.add(thick(m,.005))
    e=tube([np.array(mant(u,1)) for u in np.linspace(0,1,181)],.0048,5,smooth=False,c=g,a=.5);e.W=mw(e.P);f.add(e)
    for k in range(10):
        p=np.array(mant((k+.5)/10,.74));n_=(p-[0,p[1]+.02,0]);n_/=np.linalg.norm(n_);q=plate([((.02 if j%2==0 else .008)*sin(j*pi/4),(.02 if j%2==0 else .008)*cos(j*pi/4)) for j in range(8)],.003,.2,g,.5).mat(np.stack([np.cross([0,1,0],n_),[0,1,0],n_],1)).move(*(p+n_*.012));q.W=mw(q.P);f.add(q)
    f.add(sigilclasp(f,i,g,'#2d1f70',.91,None,.062))
    c0,dk='#b79cff','#5d3fb0';hd=f.b('C_Head');b_=vroid_hair(f,'Sendagaya_Shibu',c0,dk,'#f0dcff',xf=lambda P:P*[1.03,1.0,1.03]);W=Wig(f,c0,dk,l);W.cap('#7c5ccc',low=-16,out=-.003)
    for s in(1,-1):
        p=W.skull(s*112,-6,.004);pts=[p,p+[s*.035,-.1,-.01],p+[s*.05,-.27,.015],p+[s*.06,-.46,.035]];cv=curve(pts,40)
        for q in range(3):
            path=[cv[k]+np.array([sin(k*.55+q*tau/3)*.017,0,cos(k*.55+q*tau/3)*.013])*(1-.4*k/40) for k in range(41)];m=tube(path,lambda t_:.0155*(1-.35*t_),7,smooth=False,c=[c0,'#a688f6','#c9b4ff'][q]);m.len=np.r_[np.repeat(np.linspace(0,1,41),8),0,1];m.p=np.array(path);m.tipy=path[-1][1];m.tipaz=0;m.chain=8 if s>0 else 9;m.UV=np.stack([m.UV[:,0],m.UV[:,1]*.4],1);W.m.append(m)
        e=cv[-1];f.chain  # tassel ends
        for q in range(5):x=W.strand([e,e+[.006*(q-2),-.03,.004*q],e+[.01*(q-2),-.075,0]],.012,.5,n=8);x.chain=8 if s>0 else 9;x.len=np.ones(len(x.P));x.p=np.array(pts)
    f.hairmesh=join(b_,rigplus(W))
    # wide-brimmed astrologer's hat, tilted
    hq=R('z',-.2)@R('x',-.16);hc=hd+[.012,.168,-.02]
    brim=grid(56,8,lambda u,v_:((.085+.175*v_)*sin(u*tau)*1.02,.02*sin(u*tau*2+.6)*v_**2-.03*v_**2+.0,(.095+.165*v_)*cos(u*tau)));brim.UV[:]=.515
    if brim.normals()[:,1].mean()<0:brim.flip()
    brim.color(c);brim=thick(brim,.007);brim.C[len(brim.P)//2:,:3]=rgb(v)
    cone=grid(40,18,lambda u,v_:((.104*(1-v_)**.85+.006)*sin(u*tau)*(1+.05*sin(v_*17))-.02*v_-.075*max(0,v_-.5)**1.5*3,.0+.27*v_-.1*max(0,v_-.62)**1.6*3,(.112*(1-v_)**.85+.006)*cos(u*tau)-.09*v_**2.2));cone.UV[:]=.515;cone=fixout(cone).color(c)
    band=fixout(grid(40,2,lambda u,v_:((.107)*sin(u*tau),.006+.034*v_,.115*cos(u*tau)))).color(g,.5);band.UV[:]=.515
    tip=np.array([-.02-.075*.354*3,.27-.1*.213*3,-.09]);hat=[brim,cone,band,tube([( .262*sin(q)*1.02,.02*sin(q*2+.6)-.03-.003,.262*cos(q)) for q in np.linspace(0,tau,70)],.005,6,smooth=False,c=g,a=.5),tube([tip,tip+[-.012,-.02,-.004],tip+[-.014,-.05,0]],.0015,4,4,g),gem(.013,.02,.013,'#ffe9a0').move(*(tip+[-.014,-.07,0])),torus(.03,.0045,24,6,g).move(0,.025,.12),gem(.016,.025,.012,'#b9f0ff').move(0,.025,.122)]
    hat=join(hat);hat=M(hat.P*1.04,hat.F,hat.UV,hat.C,hat.W,hat.N).mat(hq,hc);hat.N=hat.N@hq.T;f.add(hat.bone(H))
    f.add(drop(f,g,v,.018,.045))
    at=skin_atlas(f,'#ffe4d6','#6a3fe0','#f0b8ff','star','#7a5cc8',lash='#2a1a55')
    wd=[tube([(0,-.3,0),(0,.42,0)],.0105,10,8,'#33246e',.75),ball(.02,10,g).move(0,-.31,0),torus(.016,.004,16,5,g).rot('x',pi/2).move(0,-.1,0),torus(.016,.004,16,5,g).rot('x',pi/2).move(0,.1,0),tube([(0,.4,0),(0,.46,0)],.016,8,2,g,.5)]+[tube([(0,.45,0),(s*.07,.49,0),(s*.095,.585,0)],lambda t_:.008*(1-.6*t_),6,10,g,.5) for s in(1,-1)]+[ball(.042,14,'#c8b4ff',.25).move(0,.575,0)]
    rot=align((0,0,1));wd=join(wd).mat(rot);ctr=rot@np.array([0,.575,0]);grip=f.b('R_Hand')+np.array([-.072,-.028,.012]);f.bones['Orb']=('Grip',grip+ctr)
    o1=torus(.085,.0045,40,6,g);o2=join(torus(.105,.0035,44,6,v),ball(.011,8,'#ffe9a0').move(.105,0,0),ball(.008,8,'#b9f0ff').move(-.1,.02,0)).rot('y',1.1)
    A=f.aw;ch=f.b('C_UpperChest');f.bones['Halo']=(U,hd+[0,.02,-.34])
    def orbit(r_,n_,c_,w_=.007):return join(torus(r_,w_,72,6,c_,.5 if c_==g else 0.),*[gem(.03-.004*(k%3),.055,.014,['#b9f0ff',v,'#ffe9a0'][k%3],.25).rot('z',-k*tau/n_).move(r_*sin(k*tau/n_),r_*cos(k*tau/n_),0) for k in range(n_)])
    for s in(1,-1):
        for k in range(5):
            a_=1.0-.42*k;L=.95-.08*k;d_=np.array([s*cos(a_),sin(a_),-.42]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 5);r=wingbone(f,n_,ch+[s*.05,.05-.03*k,-.13],d_,L);q=plate([(0,0),(.055,.3),(.03,.62),(0,.8),(-.045,.5),(-.04,.2)],.012,.5,['#9f86ff','#6a4ee0'][k%2],.25).scale(L*.75).mat(align(d_),r+d_*L*.28);A.append(wingw(f,q,n_,r,L))
        A.append(blade_([(s*.05,.1,.1),(s*.075,.16,.085)],.001,.001,g,.5,3).move(*hd).bone(H))
    for s in(1,-1):A.append(piping(f,[(.2,s*36),(.45,s*46),(.75,s*36)],.004,'#c9b8ff',0.,t,.02))
    props(f,i,wd,'#2d1f70',g,'#c9b8ff',extra={'Spin1':(o1,'Orb'),'Spin2':(o2,'Orb'),'AwakenSpin0':(orbit(.62,12,g),'Halo'),'AwakenSpin1':(orbit(.45,8,'#b9a6ff'),'Halo'),'AwakenSpin2':(orbit(.8,5,'#e6dcff',.004),'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Joy':.2,'MTH_Fun':.7}))
def silka():
    i=8;f=Figure('f',dict(bust=.78,torso=(.97,.98)));c,p,b,g='#7e1c4e','#ff86c0','#3c1230','#f0c878'
    t=top(f,c,sleeves=False,low=.1);t=clip(t,lambda P,_:f.y(.9)-P[:,1]+.5*np.abs(P[:,0])*0+.02);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.82))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.07))
    f.add(corset(f,b,g,.12,.6,t,point=.08,lace=p,off=.01),belt(f,.12,b,g,.045,stone=p,ref=t,big=.85,off=.02))
    f.add(f.wrap('torso',.56,.97,0,360,off=.005,nu=50,nv=8,c=b,a=1.,t=.003),collar(f,c,g,.062,12,.01,lining=p),[piping(f,[(.6,s*8),(.75,s*22),(.94,s*16)],.004,g,.5,t,.012) for s in(1,-1)],f.attach(gem(.015,.024,.011,p),'torso',.86,0,.016,ref=t),f.attach(torus(.021,.004,20,6,g),'torso',.86,0,.016,ref=t))
    f.add(coat(f,c,lambda u:.9-.36*exp(-((u-.11)/.08)**2)-.1*exp(-((u-.9)/.05)**2),g,lining=p,open_=0,flare=.24,h=.13,folds=9,amp=.022,cols=11,rows=5,ref=t,a0=34,a1=346,band=(.9,.86),hem=(.94,b)))
    f.add(stockings(f,b,.46,p),shorts(f,b,.25),boots(f,b,1.5,g,sole='#1c0816',heel=.045,c2=c))
    f.add([f.wrap('legL',.2+.07*k,.215+.07*k,off=.006,nu=30,nv=1,c=p,t=.003) for k in range(3)])
    for z in 'LR':
        s=1 if z=='L' else -1;f.add(bellsleeve(f,z,c,g,.62,open_=.11,lining=p,hang=.22),f.wrap('arm'+z,.56,.64,off=.012,nu=30,nv=3,c=b,t=.004),f.wrap('arm'+z,.64,.655,off=.014,nu=30,nv=1,c=g,a=.5,t=.004),glove(f,z,b,1.,1.35,fingerless=True))
        for fn in('Index','Middle','Ring','Little'):
            q=f.b(f'{z}_{fn}2');f.add(torus(.0095,.0026,12,5,g).rot('y',pi/2).move(*(q-[s*.008,0,0])).bone(f'J_Bip_{z}_{fn}1'));f.add(tube([q+[0,.008,0],q+[s*.02,.03,0],q+[-s*.03,.1,.0],q+[-s*.12,.11,.01]],.0011,3,12,p,0.).bone(f'J_Bip_{z}_{fn}1'))
    # bow of thread loops at the back
    for s in(1,-1):
        f.add(thick(grid(14,6,lambda u,v:(s*(.02+.15*sin(u*pi)*(1 if u<.5 else .96)),f.y(.16)+.075*cos(u*pi)*(.5+.5*sin(u*pi)*1.2)+.0,f.cz(.16)-.135-.03*sin(u*pi)+(v-.5)*.075)).color(p),.004).bone(HP),ribbon(f,'rb',5 if s>0 else 6,[s*.02,f.y(.15),f.cz(.15)-.14],(s*.28,-.9,-.3),.85,.05,p,HP,g,rows=6,wave=.04,tip=c))
    f.add(ball(.028,12,g).move(0,f.y(.16),f.cz(.16)-.15).bone(HP))
    c0,dk='#ff8cc0','#9c2a68';hd=f.b('C_Head');b_=vroid_hair(f,'Sendagaya_Shino',c0,dk,'#ffe3f2',xf=lambda P:P*[1.02,1.01,1.02],sel=lambda P,q:P[:,1].min()>-.1 or P[:,2].min()>.0);W=Wig(f,c0,dk,'#fff',tip='#ffd8ee');W.cap('#c24e8c',low=-18,out=-.002)
    backhair(W,.95,13,.07,.032,.03,5,3,86,-.06,-.3,5);locks(W,1,3,.42,64,.016,curl=.02,chain=9);locks(W,-1,3,.42,64,.016,curl=.02,chain=10);f.hairmesh=join(b_,rigplus(W))
    for s in(1,-1):
        for r in range(3):f.add(torus(.034-.009*r,.0135,20,8,[c0,'#f277b0',c0][r],1.,1).rot('y',s*.9).move(*(hd+[s*(.082+.008*r),.21+.0*r,-.035])).bone(H))
        for k in range(3):
            a_=.5+.42*k;p0=hd+np.array([s*.085,.212,-.04]);d_=np.array([s*cos(a_),sin(a_),-.12]);f.add(tube([p0-d_*.07,p0+d_*.17],lambda t_:.0034*(1-.75*t_),6,3,g,.5,smooth=False).bone(H),ball(.0085,8,p,.25).move(*(p0-d_*.072)).bone(H))
            f.add(tube([p0-d_*.072,p0-d_*.07+[s*.01,-.05,.01],p0-d_*.07+[s*.004,-.12,.02]],.0012,4,6,p,1.).bone(H))
    f.add(drop(f,g,p,.018,.05))
    at=skin_atlas(f,'#fbd2b8','#d6217e','#ffd0f0','cross','#b04a82',lash='#3a0f28',marks=lambda d,im:d.ellipse([1296,1262,1308,1274],fill=(90,30,50,255)))
    nd=join(tube([(0,-.06,0),(0,.9,0)],lambda t_:.0115*(1-t_)**.5+.0008,8,20,'#f4ecff',.5),torus(.022,.0055,20,6,g).scale(.62,1.5,1).move(0,-.09,0),torus(.014,.005,14,5,g).rot('x',pi/2).move(0,.0,0),torus(.014,.005,14,5,g).rot('x',pi/2).move(0,.06,0),tube([(0,-.09,0),(.03,-.16,0),(-.02,-.25,.02),(.03,-.36,0)],.0025,4,16,p,0.)).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(4):
            a_=1.2-.55*k;L=1.15-.07*k;d_=np.array([s*cos(a_*.9),sin(a_*.9)+.1,-.3]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 4);r=ch+np.array([s*.045,.04-.04*k,-.13]);kn=r+d_*L*.5+[0,.12,0];tp=r+d_*L+np.array([s*.12,-.34-.04*k,.16]);f.chain('wg',n_,[r,kn,tp],U)
            a1=horn([r,(r+kn)/2+[0,.03,0],kn],.021,c,.5,8,10);a1=tube([r,(r+kn)/2+[0,.03,0],kn],lambda t_:.02-.006*t_,8,10,c,.5);a1.W=[{f'wg{n_}_0':1.} for _ in a1.P];a2=horn([kn,(kn+tp)/2+[s*.04,.02,0],tp],.019,g,.5,8,16);a2.W=[{f'wg{n_}_1':1.} for _ in a2.P];j_=ball(.026,10,p,.25).move(*kn);j_.W=[{f'wg{n_}_1':1.} for _ in j_.P];A+=[a1,a2,j_]
            for q in range(2):
                e=tube([r+(kn-r)*(.5+.4*q),r+(kn-r)*(.5+.4*q)+[0,-.14,0],r+d_*.12+[0,-.12*(q+1),0]],.0016,3,8,'#ffc6e6',0.);e.W=[{U:.5,f'wg{n_}_0':.5} for _ in e.P];A.append(e)
        for j in range(3):A.append(blade_([(0,0,0),(s*.04,.05,0),(s*.05,.12-.02*j,-.02)],.013,.004,[g,p,g][j],.5,10).rot('z',-s*.5*j).move(*(hd+[s*.05,.24,.02])).bone(H))
    web=[tube([(0,0,0),(.62*sin(k*tau/12),.62*cos(k*tau/12),0)],.0028,4,2,'#ffc6e6',0.,smooth=False) for k in range(12)]+[tube([((.16+.14*q)*(1-.06*(k%2))*sin(k*tau/24),(.16+.14*q)*(1-.09*(k%2))*cos(k*tau/24),0) for k in range(25)],.0024,4,smooth=False,c='#ffa6d6',a=0.) for q in range(4)]
    f.bones['Halo']=(U,hd+[0,.0,-.3]);props(f,i,nd,b,g,'#ff9ad0',left=nd.copy(),extra={'AwakenSpin0':(join(web),'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.2,'MTH_Fun':.6}))
def lucent():
    i=9;f=Figure('m',dict(torso=(1.0,1.0),jaw=.93,arms=1.0,chin=.003));w,b,s_,g='#eef4ff','#3d5f9e','#cfe0f6','#dfe9ff'
    t=top(f,b,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,w),boots(f,s_,1.1,g,sole='#27406f',c2=b),[greave(f,z,s_,'#86d8f5',stone='#86ecff') for z in 'LR'])
    # faceted breastplate
    f.add(f.wrap('torso',lambda u:.3-.08*sin(u*pi),lambda u:.9-.1*abs(sin((u-.5)*pi*2))*.5,-96,96,off=lambda u,v:.02+.018*(1-abs(2*u-1))**1.2+.01*sin(v*pi),nu=24,nv=12,c=s_,a=.5,t=.007,ref=t),f.wrap('torso',.34,.88,104,256,off=lambda u,v:.018+.006*sin(v*pi),nu=20,nv=8,c=s_,a=.5,t=.006,ref=t))
    for s in(1,-1):f.add([f.attach(hard(plate([(0,0),(s*.07,.02),(s*.085,.075),(s*.02,.05)],.006,.5,['#e9f6ff','#a9d8f5'][k%2],.25)),'torso',.56+.1*k,s*(18+10*k),.044,ref=t,roll=s*.15*k) for k in range(3)],piping(f,[(.32,s*4),(.55,s*30),(.8,s*56),(.88,s*80)],.005,'#86d8f5',.5,t,.04))
    f.add(f.attach(join(gem(.026,.04,.016,'#86ecff'),torus(.036,.006,6,6,g)),'torso',.7,0,.05,ref=t),collar(f,w,'#86d8f5',.08,22,.012,lining=b))
    f.add(belt(f,.14,b,g,.07,stone='#86ecff',ref=t),coat(f,w,lambda u:.56+.1*sin(u*pi)+.05*abs(((u*7)%1)*2-1),'#86d8f5',lining='#8fb4e8',open_=34,flare=.17,h=.13,folds=7,cols=9,rows=4,ref=t,band=(.92,)))
    for s in(1,-1):
        for k in range(2):f.add(f.attach(hard(plate([(-.045,.04),(.045,.04),(.05,-.07),(0,-.12),(-.05,-.07)],.008,.4,s_,.5)),'torso',.05-.04*k,s*(62+34*k),.04,tilt=-.2,ref=f.ref('torso'),bone=f'J_Bip_{"L" if s>0 else "R"}_UpperLeg'))
    f.add(pauldron(f,'L',s_,'#86d8f5',3,1.2,'#86ecff',2),pauldron(f,'R',s_,'#86d8f5',3,1.08,'#86ecff',0));[f.add(vambrace(f,z,s_,'#86d8f5',1.14,1.9,.016,stone='#86ecff'),glove(f,z,b)) for z in 'LR']
    f.add(cape(f,'#8fb4e8',1.0,.95,w,g,i,cols=5,rows=5,em_size=.36,flare=.3))
    # clear blue hair, centre parted to the jaw, with a crown of mirror shards
    c0,dk='#7cc4f0','#2a5a9a';hd=f.b('C_Head');W=Wig(f,c0,dk,'#fff',tip='#e6f8ff');W.cap('#4a86c0',low=-20,out=-.002)
    b_=vroid_hair(f,'Sendagaya_Shibu',c0,dk,'#e0f4ff',xf=lambda P:P*[1.02,1.0,1.03]);rng=np.random.default_rng(9)
    for k in range(13):
        a=100+160*k/12;q=W.skull(a,2,.012);d_=np.array([math.sin(math.radians(a)),0,math.cos(math.radians(a))]);W.strand([W.skull(a,30,.008),q,q+d_*.012+[0,-.06,0],q+d_*(.04+.02*rng.random())+[0,-.1-.02*rng.random(),0]],.026,.45,n=9,dark=k%4==0)
    f.hairmesh=join(b_,rigplus(W))
    f.add(tube([W.skull(a,46-.004*a*a*.5,.03) for a in np.linspace(-80,80,25)],.0055,6,smooth=False,c=g,a=.5).bone(H))
    for k in range(7):
        a_=(k-3)*20;L=.095-.017*abs(k-3);f.add(hard(plate([(-.011,-.012),(.011,-.012),(.014,L*.5),(0,L),(-.014,L*.5)],.007,.5,['#ffffff','#bfe9ff','#86ecff'][k%3],.25)).rot('z',-(k-3)*.17).rot('y',math.radians(a_)).move(*W.skull(a_,46-.004*a_*a_*.5,.032)).bone(H))
    at=skin_atlas(f,'#f6d6c2','#3fb4d8','#ffffff','diamond','#9aa4c6',lash='#2d3a5c')
    rp=[blade_([(0,.12,0),(0,.5,0),(0,1.12,0)],.017,.009,'#dff4ff',.5,14,edge='#86ecff',prof=lambda t_:(1-t_)**.35),tube([(0,-.09,0),(0,.1,0)],.0115,8,6,b,.75),gem(.018,.026,.018,'#86ecff').move(0,-.115,0),torus(.05,.0055,28,6,g).rot('x',pi/2).scale(1,1,1.25).move(0,.11,0)]+[tube([(0,.11,s*.0),(s*.05,.1,.0),(s*.07,.02,0),(s*.02,-.085,0)],.0048,6,14,g,.5) for s in(1,-1)]+[plate([(-.01,0),(0,.05),(.01,0),(0,-.03)],.006,.4,'#a9e8ff',.25).rot('z',k*tau/6).move(0,0,0).rot('x',pi/2).move(.045*sin(k*tau/6),.115,.055*cos(k*tau/6)) for k in range(6)]
    rp=join(rp).rot('y',pi/2).mat(align((0,0,1)))
    # mirror kite shield strapped to the left forearm
    ol=[(0,.27),(.1,.2),(.155,.08),(.12,-.12),(0,-.34),(-.12,-.12),(-.155,.08),(-.1,.2)];sh=[plate(ol,.012,.3,s_,.5,bulge=.03)]
    cen=np.array([0,.0]);fac=[]
    for k in range(8):a_,b__=np.array(ol[k])*.84,np.array(ol[(k+1)%8])*.84;fac.append(plate([tuple(cen+(a_-cen)*.12),tuple(a_*.97),tuple(b__*.97)],.004,.2,['#ffffff','#bfe9ff','#8fc7ee','#dff6ff'][k%4],.25).move(0,0,.042))
    sh+=fac+[tube([(x*.92,y*.92,.034) for x,y in ol+ol[:1]],.006,5,smooth=False,c=g,a=.5),gem(.03,.045,.02,'#86ecff').move(0,0,.055)];sh=join(sh)
    f.bones['Shield']=('J_Bip_L_LowerArm',f.arm('L',1.55)+np.array([0,.07,.0]));sh=sh.rot('x',-pi/2).rot('y',-pi/2)
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(7):
            a_=1.25-.3*k;L=1.05-.07*k;d_=np.array([s*cos(a_),sin(a_),-.38]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 7);r=wingbone(f,n_,ch+[s*.05,.06-.02*k,-.13],d_,L);q=plate([(0,0),(.05,.2),(.062,.52),(.0,.82),(-.034,.48),(-.03,.16)],.011,.6,['#ffffff','#bfe9ff','#8fd0f5'][k%3],.25).scale(L*.86).mat(align(d_),r+d_*L*.18);A.append(wingw(f,q,n_,r,L))
        for k in range(3):A.append(plate([(0,-.03),(.013,.01),(0,.085-.015*k),(-.013,.01)],.006,.5,['#bfe9ff','#ffffff'][k%2],.25).rot('z',-s*(.18+.3*k)).move(*(hd+[s*(.03+.035*k),.25-.02*k,.03-.03*k])).bone(H))
    A.append(plate([(0,-.035),(.017,.01),(0,.12),(-.017,.01)],.007,.5,'#86ecff',.25).move(*(hd+[0,.265,.045])).bone(H))
    f.bones['Halo']=(U,hd+[0,.04,-.3]);hl=join(torus(.4,.008,6,6,g),torus(.46,.005,48,6,'#bff4ff',0.),*[plate([(0,-.05),(.03,0),(0,.1),(-.03,0)],.008,.5,['#ffffff','#9fdcff'][k%2],.25).move(0,.5,0).rot('z',-k*tau/12) for k in range(12)])
    props(f,i,rp,'#2f4c86',g,'#86ecff',extra={'ShieldL':(sh,'Shield'),'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.15,'MTH_Fun':.3}))
