from tailor import *
from heroes2 import rigplus
import paint
# Knights 11-15. The women are adults with fuller figures and fitted outfits; nothing is revealing beyond the existing cast.
def neckline(f,h=.77,rise=.15,w=.1):
    front=f.b('C_Chest')[2]
    return lambda P,_:np.where(P[:,2]>front-.02,f.y(h+rise*np.clip(np.abs(P[:,0])/w,0,1)**1.4)-P[:,1],1.)
def bodice(f,c,h=.77,rise=.15,ref=None):
    """fitted bodice that follows each side of the bust instead of bridging across it"""
    def top_(u):a=abs(((u*360+180)%360)-180);return h+.01+rise*min(1,a/38)**1.4 if a<90 else .93
    return f.wrap('torso',lambda u:.4,top_,0,360,off=.005,nu=120,nv=26,c=c,a=1.,t=.003,ref=ref)
def choker(f,c,stone):
    n=f.b('C_Neck');return [torus(.058,.006,32,6,c,.75).rot('x',pi/2).scale(1,1,.9).move(n[0],n[1]-.012,n[2]+.004).bone('J_Bip_C_Neck'),gem(.009,.014,.008,stone).move(n[0],n[1]-.03,n[2]+.056).bone('J_Bip_C_Neck')]
GIRL=dict(bust=.82,figure=.075,hips=1.13,waist=.86,head=.97,torso=(.96,.98),legs=1.04)
def vine(f,z,t0,t1,c,thorn,r=.047,turns=3.2,bone=None):
    """a thorned vine spiralling round an arm"""
    pts=[];out=[]
    for k in range(48):
        u=k/47;t=t0+(t1-t0)*u;p=f.arm(z,t);a=u*turns*tau;pts.append(p+np.array([0,r*cos(a),r*sin(a)]))
        if k%6==3:d=np.array([0,cos(a),sin(a)]);out.append(horn([pts[-1],pts[-1]+d*.03],.006,thorn,.5,5,3))
    b=bone or f'J_Bip_{z}_LowerArm';return [m.bone(b) for m in [tube(pts,.0055,6,smooth=False,c=c,a=.75)]+out]
def rose(c,c2,size=.03):
    """a small rose: rolled petals round a bud"""
    m=[ball(size*.38,8,c2)]
    for k in range(7):a=k*2.4;r=size*(.35+.09*k);m.append(torus(r,size*.16,14,5,c,1.).rot('x',pi/2+.25*sin(a)).rot('y',a).move(0,-.004*k,0))
    return join(m)
def orin():
    i=10;f=Figure('m',dict(torso=(1.1,1.1),arms=1.24,jaw=1.0,head=.95,chin=.004));k_,v,gl,sv,g='#241a4a','#4a34a0','#b48cff','#cfd2e6','#e0b050'
    t=top(f,k_,sleeves=False,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.9))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.085))
    f.add(pants(f,'#1a1434'),boots(f,'#1a1434',.6,g,sole='#0b0810',c2=v))
    # sleeveless king's robe: broad gold collar, wide sash, long pleated skirts, a mantle over one shoulder
    f.add(coat(f,v,lambda u:1.0,g,lining=k_,open_=9,flare=.3,h=.16,folds=14,amp=.02,cols=11,rows=5,ref=t,band=(.93,.9)))
    f.add(f.wrap('torso',.06,.27,0,360,off=.026,nu=60,nv=5,c=g,a=.5,t=.006,ref=t),f.wrap('torso',.1,.23,0,360,off=.032,nu=60,nv=4,c=k_,a=1.,t=.005,ref=t),sigilclasp(f,i,g,gl,.17,ref=t,size=.085))
    f.add(f.wrap('torso',lambda u:.78-.1*max(0,cos(u*tau))**2,lambda u:.97,0,360,off=.018,nu=60,nv=6,c=g,a=.5,t=.006,ref=t),f.wrap('torso',lambda u:.82-.1*max(0,cos(u*tau))**2,lambda u:.94,0,360,off=.024,nu=60,nv=5,c='#3a2a7a',a=.75,t=.005,ref=t))
    f.add(f.attach(gem(.024,.036,.016,gl),'torso',.8,0,.036,ref=t),cape(f,v,1.0,.95,k_,g,i,cols=4,rows=5,side_=1.0,em_size=.3,flare=.3))
    for z in 'LR':
        f.add(vambrace(f,z,k_,g,1.12,1.9,.018,stone=gl),glove(f,z,'#1a1434',1.,1.95,fingerless=True),f.wrap('arm'+z,.42,.52,off=.006,nu=28,nv=2,c=g,a=.5,t=.006))
        # rings that orbit each arm without touching it
        for q,(tt,r) in enumerate(((.68,.088),(1.0,.1),(1.32,.092))):f.add(torus(r,.0055,36,6,[g,gl,g][q],[.5,0.,.5][q]).rot('y',pi/2).rot('z',.25*(-1)**q).move(*f.arm(z,tt)).bone(f'J_Bip_{z}_'+('UpperArm' if tt<1 else 'LowerArm')))
    # floating fragments held by his own gravity
    for s in(1,-1):
        for q in range(3):f.add(f.attach(hard(plate([(-.02,0),(.02,.01),(.015,.05),(-.015,.04)],.01,.5,['#3a2f55','#1e182c',sv][q],.25)),'torso',.86-.08*q,s*(118+18*q),.11+.03*q,roll=s*.4*q,bone=U,ref=t))
    # silver hair that falls upward
    c0,dk='#e9e6f6','#6a5aa0';W=Wig(f,c0,dk,'#fff',tip='#a47cff');W.cap('#9a8fbc',low=-14);rng=np.random.default_rng(10)
    for r_ in range(4):
        for k in range(20):
            a=k*18+9*r_;fr=abs((a+180)%360-180);e=[8,26,44,62][r_]
            if fr<62:e=max(e,46+4*r_-.1*fr)
            p=W.skull(a,e,.002);d=(p-W.c)/np.linalg.norm(p-W.c);l=[.2,.23,.25,.27][r_]*(.85+.35*rng.random());sw=.018*sin(k*2.1+r_)
            W.strand([p-d*.004,p+d*.03+[0,.03,0],p+d*.03*(1-r_*.2)+[sw,l*.5,-.01],np.array([W.c[0]+(p[0]-W.c[0])*.55+sw*1.5,p[1]+l,W.c[2]+(p[2]-W.c[2])*.55-.02])],.03,.5,n=12,peak=.4,dark=k%5==0)
    for s in(1,-1):W.strand([W.skull(s*24,52,.004),W.skull(s*30,42,.022),W.skull(s*34,20,.026),W.skull(s*30,2,.02)],.013,.5,n=10)
    beard(f,W,'#cfc8e8',.03,9,26,.012,2,1.7)
    f.hairmesh=rigplus(W)
    f.add(tube([W.skull(a,44-.003*a*a*.5,.012) for a in np.linspace(-90,90,25)],.006,6,smooth=False,c=g,a=.5).bone(H),gem(.013,.022,.01,gl).move(*W.skull(0,44,.018)).bone(H))
    at=skin_atlas(f,'#b98260','#8a5ad8','#d8c4ff','slit','#cfc8e8',lash='#1c1424')
    # scepter: a dark core held in two orbiting rings
    sc=[tube([(0,-.25,0),(0,.62,0)],.012,8,6,'#2b2440',.75),torus(.02,.006,16,6,sv).rot('x',pi/2).move(0,.58,0),ball(.06,16,'#1a0f2e',.25).move(0,.7,0)]+[torus(.1+.02*j,.006,40,6,[gl,sv][j],0. if j==0 else .5).rot('x',.6+j*1.1).rot('z',.4*j).move(0,.7,0) for j in range(2)]+[blade_([(0,.6,0),(s*.04,.66,0),(s*.07,.76,0)],.012,.004,sv,.5,8) for s in(1,-1)]
    sc=join(sc).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;hd=f.b('C_Head');ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(3):A.append(ball(.07-.015*k,12,['#1a0f2e','#3a2f55',gl][k],.25).move(*(ch+[s*(.42+.12*k),.25-.15*k,-.25])).bone(U))
    f.bones['Halo']=(U,hd+[0,.02,-.3]);hl=join(torus(.42,.01,64,6,gl,0.),torus(.5,.006,64,6,sv,.5).rot('x',.35),torus(.56,.005,64,6,v,0.).rot('x',-.4),*[ball(.035,10,['#1a0f2e',gl][k%2],.25).move(.48*sin(k*tau/6),.48*cos(k*tau/6),0) for k in range(6)])
    props(f,i,sc,'#1e182c',sv,gl,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.1,'MTH_Fun':.15}))
def rosalind():
    i=11;f=Figure('f',dict(GIRL));cr,dp,lf,g,rs='#9c1030','#33081a','#2f5a2a','#e8c070','#ff4f7a'
    t=top(f,cr,sleeves=False,low=.1,cut=neckline(f));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,cr,ref=t),choker(f,dp,rs))
    f.add(corset(f,lf,g,.1,.45,t,point=.08,lace=g,off=.012),belt(f,.1,'#1d3a1c',g,.04,stone=rs,ref=t,big=.8,off=.022))
    # layered petal skirt: short in front, falling long behind like a rose turned over
    back=lambda u:(.5-.5*cos(u*tau))
    f.add(coat(f,cr,lambda u:.36+.5*back(u)**1.5+.05*abs(sin(u*tau*4)),g,lining=rs,open_=0,flare=.3,h=.11,folds=8,amp=.03,cols=11,rows=5,ref=t))
    f.add(coat(f,rs,lambda u:.25+.2*back(u)**1.5+.05*abs(sin(u*tau*3.5+.6)),'#ffd1dc',lining=cr,open_=0,flare=.36,h=.11,folds=7,amp=.03,cols=10,rows=3,ref=t,off=.024,first=12))
    f.add(shorts(f,dp,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=dp,a=1.,t=.003))
    f.add(stockings(f,'#1d3318',.44,rs),boots(f,'#24401f',1.4,g,sole='#0e1a0c',heel=.05,c2=lf))
    f.add(drop(f,g,rs,.018,.045))
    for z in 'LR':
        f.add(glove(f,z,lf,1.,1.08),f.wrap('arm'+z,1.06,1.1,off=.008,nu=28,nv=1,c=g,a=.5,t=.004),vine(f,z,1.15,1.85,lf,'#7aa04a'))
        s=1 if z=='L' else -1;f.add(rose(rs,'#ffd1dc',.024).move(*(f.arm(z,1.08)+[0,.03,.03])).bone(f'J_Bip_{z}_LowerArm'))
    # shoulder roses and a petal half-cape
    f.add(f.attach(rose(cr,rs,.04),'torso',.95,52,.03,ref=t,bone=U),cape(f,cr,.75,.7,dp,g,i,cols=4,rows=4,em_size=.22,flare=.25,side_=-1.))
    # warm red hair pinned up, one thick braid over the shoulder, a crown of roses
    c0,dk='#d8402c','#6a1410';hd=f.b('C_Head');W=Wig(f,c0,dk,'#ffd6c0',tip='#ff9a5a');W.cap('#96281a',low=-18,out=-.002)
    f.o['F00_000_Hair_00_HAIR_02']=None;f.o={k:v for k,v in f.o.items() if v is not None}
    def keep(P,q):a=np.abs(P[:,0]);return not(P[:,1].max()>.235 and a.max()>.1 and P[:,1].min()>.09) and not(a.min()>.05 and a.max()>.135)
    b_=vroid_hair(f,'HairSample_Female',c0,dk,'#ff9a6a',xf=lambda P:P*[1.03,1.0,1.03],sel=keep)
    for r_ in range(3):
        for k in range(13):a=70+220*k/12;p0=W.skull(a,-14+22*r_,.004);W.strand([p0,W.skull(a+(180-a)*.3,8+20*r_,.02),W.skull(180+(a-180)*.35,30+9*r_,.03)],.036,.4,n=9,dark=k%4==0)
    for k in range(16):a=k*tau/16;q=W.skull(180,36,.05);u_=np.array([.055*cos(a),.05*sin(a),0]);W.strand([q+u_*.4,q+u_*1.1+[0,0,-.02],q+u_*.7+[0,0,-.055],q+[0,0,-.06]],.026,.5,n=8,dark=k%5==0)
    bp=curve([W.skull(118,-4,.012),hd+[.125,-.03,-.03],hd+[.135,-.13,.05],hd+[.12,-.27,.115],hd+[.115,-.44,.125],hd+[.12,-.58,.115]],22)
    core=tube(list(bp),lambda v:.026*(1-.4*v),8,30,'#a82c1c',1.);W.m.append(core);core.chain=9;core.p=bp;core.tipaz=80.;core.tipy=bp[-1][1];core.len=np.clip((bp[0][1]-core.P[:,1])/(bp[0][1]-bp[-1][1]),0,1)
    bq=curve(bp,34)
    for k in range(32):
        a,b2=bq[k],bq[k+2];w_=.034*(1-.4*k/32);sd=1 if k%2 else -1;x_=np.array([1,0,-.35])*sd*w_
        W.strand([a+x_*.35+[0,.022,.012],a+x_*1.0+[0,.004,.014],(a+b2)/2+x_*.75+[0,-.012,.022],b2-x_*.15+[0,-.016,.026]],w_*.85,.8,n=7,dark=k%7==0,up=(.35,0,1)).chain=9
    e=bp[-1]
    for k in range(5):W.strand([e+[0,.02,0],e+[.012*(k-2),-.05,.004],e+[.016*(k-2),-.13,0]],.016,.6,n=7).chain=9
    f.hairmesh=join(b_,rigplus(W))
    for k in range(9):
        a=-78+156*k/8;p0=W.skull(a,50-10*abs(k-4)/4,.03);f.add(rose([rs,cr,'#ffb0bc'][k%3],'#ffe0e8',.03-.0022*abs(k-4)).rot('x',.7).rot('y',math.radians(a)).move(*p0).bone(H))
        f.add(hard(plate([(0,0),(.012,.02),(0,.045),(-.012,.02)],.004,.5,lf,.75)).rot('z',-.9 if k%2 else .9).rot('y',math.radians(a)).move(*(p0+[0,-.012,0])).bone(H))
    at=skin_atlas(f,'#f7cdb4','#3f9a3c','#c8f08a','round','#8a2c1c',lash='#3a120c')
    # whip of braided thorn, coiled at the hip of the grip
    wp=[tube([(0,-.08,0),(0,.12,0)],.013,8,4,dp,.75),torus(.017,.005,16,6,g).rot('x',pi/2).move(0,.12,0),rose(rs,'#ffd1dc',.022).move(0,-.1,0)]
    coil=[(.05*cos(a)+.0,.12+.03*a/tau*1.4-.0,.05*sin(a)) for a in np.linspace(0,tau*3.2,90)]
    coil=[(x+.06,y,z) for x,y,z in coil];wp.append(tube([(0,.12,0)]+coil+[(.2,.3,.05),(.3,.2,.08)],.0045,6,smooth=False,c=lf,a=.75))
    for k in range(0,90,7):p_=np.array(coil[k]);wp.append(horn([p_,p_+[0,.018,.012]],.004,'#7aa04a',.5,5,3))
    wp=join(wp).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(5):
            a_=1.15-.32*k;L=.95-.08*k;d_=np.array([s*cos(a_),sin(a_),-.35]);d_/=np.linalg.norm(d_);n_=k+(0 if s>0 else 5);r=wingbone(f,n_,ch+[s*.05,.05-.02*k,-.13],d_,L)
            q=plate([(0,0),(.07,.18),(.08,.45),(.0,.75),(-.05,.42),(-.04,.15)],.008,.6,[cr,rs,'#ff9ab0'][k%3],.25).scale(L*.9).mat(align(d_),r+d_*L*.15);A.append(wingw(f,q,n_,r,L))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.44,.012,64,6,lf,.75),*[rose([rs,cr][k%2],'#ffd1dc',.05).rot('x',pi/2).move(.44*sin(k*tau/8),.44*cos(k*tau/8),0) for k in range(8)],*[horn([np.array([.44*sin(a),.44*cos(a),0]),np.array([.52*sin(a),.52*cos(a),0])],.012,'#7aa04a',.5,5,3) for a in np.linspace(0,tau,16,False)+.2])
    props(f,i,wp,dp,g,rs,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.45}))
def mercia():
    i=12;f=Figure('f',dict(GIRL));dk,ch,sv,tl,gl='#1d2a36','#e9f1f7','#aeb9c4','#2bb7b0','#9ff6ff'
    t=top(f,dk,low=.12,paint=lambda p,q:(sv,) if abs(p[0])>f.arm('L',1.55)[0] else None);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,dk),boots(f,ch,.5,tl,sole='#0e1820',heel=.05,c2=sv))
    # liquid-metal panels flowing over the suit
    f.add(f.wrap('torso',lambda u:.22+.1*sin(u*pi),lambda u:.92-.08*sin(u*pi),-70,70,off=lambda u,v:.014+.006*sin(v*pi),nu=24,nv=12,c=ch,a=.25,t=.004,ref=t))
    f.add(f.wrap('torso',.05,.18,0,360,off=.016,nu=48,nv=3,c=sv,a=.25,t=.004,ref=t),belt(f,.1,tl,ch,.03,stone=gl,ref=t,big=.7,off=.026))
    for s in(1,-1):f.add(piping(f,[(.25,s*20),(.5,s*44),(.75,s*40),(.95,s*30)],.005,tl,.5,t,.03))
    f.add(collar(f,ch,tl,.07,18,.01,lining=dk),scarf(f,ch,.75,tl,2,.9,side_=-1))
    for z in 'LR':f.add(pauldron(f,z,ch,tl,2,.85,gl,0),vambrace(f,z,ch,tl,1.3,1.88,.012,stone=gl),glove(f,z,dk))
    f.add([f.wrap('leg'+z,.18+.08*k,.2+.08*k,off=.006,nu=30,nv=1,c=tl,t=.003) for z in 'LR' for k in range(2)])
    c0,dk2='#dfe8f0','#6f8796';hd=f.b('C_Head');W=Wig(f,c0,dk2,'#fff',tip='#8ff0ea');W.cap('#9fb2c2',low=-18,out=-.002)
    b_=vroid_hair(f,'Sendagaya_Shino',c0,dk2,'#bff7f4',xf=lambda P:P*[1.02,1.0,1.02],sel=lambda P,q:P[:,1].min()>-.06 or P[:,2].min()>.0)
    # high ponytail
    p0=W.skull(180,52,.01);W.strand([p0,p0+[0,.06,-.06],p0+[0,-.1,-.13],p0+[.01,-.4,-.12],p0+[0,-.62,-.08]],.05,.5,n=18).chain=9
    for k in range(4):p1=W.skull(170+7*k,48,.01);W.strand([p1,p1+[.01*(k-1.5),.05,-.06],p1+[.02*(k-1.5),-.15,-.12],p1+[.02*(k-1.5),-.5,-.1]],.02,.45,n=14).chain=9
    f.hairmesh=join(b_,rigplus(W));f.add(torus(.03,.008,20,6,ch,.25).rot('x',.6).move(*(W.skull(180,52,.03))).bone(H))
    at=skin_atlas(f,'#f8dccb','#25b4ac','#c8fff8','round','#5f7685',lash='#18242c')
    # twin chakrams of quicksilver
    def ring():
        r=[torus(.13,.011,48,6,ch,.25),torus(.105,.005,48,6,tl,0.),tube([(-.02,0,0),(.02,0,0)],.012,8,2,dk,.75)]+[blade_([(.12*sin(a),.12*cos(a),0),(.16*sin(a+.15),.16*cos(a+.15),0),(.19*sin(a+.32),.19*cos(a+.32),0)],.02,.004,ch,.25,8) for a in np.linspace(0,tau,6,False)]
        return join(r).rot('x',pi/2).mat(align((0,0,1)))
    A=f.aw;ch_=f.b('C_UpperChest')
    for k in range(10):a=k*tau/10;A.append(ball(.03+.012*(k%3),12,[ch,gl,sv][k%3],.25).move(*(ch_+[.55*sin(a),.25+.18*cos(a*2),-.2+.15*cos(a)])).bone(U))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.4,.014,64,8,ch,.25),torus(.47,.008,64,6,gl,0.),*[ball(.03,10,ch,.25).move(.4*sin(k*tau/12),.4*cos(k*tau/12)-.03*(k%2),.0) for k in range(12)])
    props(f,i,ring(),dk,ch,gl,left=ring(),extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.05,'MTH_Fun':.5}))
def garrick():
    i=13;f=Figure('m',dict(torso=(1.12,1.12),arms=1.28,jaw=1.0,head=.95,chin=.002));st,dk,bl,g,lt='#8a96a8','#2a3140','#2c4a86','#c8a45a','#d9e2ee'
    t=top(f,dk,low=.1);f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.97))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<f.arm('L',1.8)[0]))
    f.add(pants(f,dk),boots(f,st,1.0,g,sole='#1a1e28',c2=lt),[greave(f,z,st,g,stone='#6fa0ff',spike=0) for z in 'LR'])
    f.add(f.wrap('torso',lambda u:.28-.08*sin(u*pi),lambda u:.9-.05*abs(sin((u-.5)*pi*2)),-100,100,off=lambda u,v:.024+.02*(1-abs(2*u-1))**1.2+.012*sin(v*pi),nu=24,nv=12,c=st,a=.5,t=.008,ref=t),f.wrap('torso',.3,.88,100,260,off=lambda u,v:.02+.006*sin(v*pi),nu=20,nv=8,c=st,a=.5,t=.007,ref=t))
    for s in(1,-1):f.add(piping(f,[(.3,s*6),(.55,s*34),(.82,s*60),(.9,s*86)],.006,g,.5,t,.046))
    f.add(sigilclasp(f,i,g,'#6fa0ff',.72,ref=t,size=.08),belt(f,.16,'#3a2a20',g,.08,stone='#6fa0ff',ref=t))
    # blue tabard front and back, then a full cape
    f.add(coat(f,bl,lambda u:.5+.25*exp(-((u-.5)/.12)**2),g,lining=dk,open_=70,flare=.1,h=.15,folds=5,cols=8,rows=4,ref=t,band=(.9,)))
    f.add(pauldron(f,'L',st,g,4,1.35,'#6fa0ff',3),pauldron(f,'R',st,g,4,1.35,'#6fa0ff',3),collar(f,st,g,.09,26,.02,lining=dk))
    for z in 'LR':f.add(vambrace(f,z,st,g,1.12,1.9,.022,stone='#6fa0ff',fins=1),glove(f,z,'#4a5262',bulk=.004))
    f.add(cape(f,bl,1.05,1.05,dk,g,i,cols=5,rows=5,em_size=.36,flare=.28))
    # open-faced steel helm with cheek guards and a blue plume, over a full copper beard
    c0,dk2='#a8562a','#4a1e0c';W=Wig(f,c0,dk2,'#e0a070',tip='#d08850');W.cap('#6a3018',low=-14)
    bangs(W,[(-40,.02,.08,-.01),(-22,.022,.09,-.008),(-4,.022,.08,.012),(14,.022,.09,.012),(34,.02,.08,.01)],el0=60,out=.012);beard(f,W,c0,.06,19,58,.018,3,1.5)
    low=lambda az:(lambda a:44 if a<40 else 44-(a-40)*2.6 if a<70 else -34 if a<112 else -34+(a-112)*.35 if a<150 else -20)(abs(az))
    hm,hf=dome(W,st,low,.026,.5,96,14,.007);f.add(hm)
    f.add(tube([hf(k/96,0) for k in range(97)],.007,6,smooth=False,c=g,a=.5).bone(H),tube([W.skull(0,e,.036) for e in np.linspace(40,90,10)]+[W.skull(180,e,.036) for e in np.linspace(84,-10,14)],.011,6,smooth=False,c=g,a=.5).bone(H))
    f.add(plate([(-.03,.0),(0,-.03),(.03,.0),(.018,.05),(0,.07),(-.018,.05)],.01,.5,lt,.25).rot('x',-.35).move(*W.skull(0,46,.038)).bone(H),gem(.01,.016,.008,'#6fa0ff').move(*(W.skull(0,50,.052))).bone(H))
    for s in(1,-1):f.add(ball(.017,10,g).move(*W.skull(s*88,8,.032)).bone(H),*[hard(plate([(0,-.01),(s*.03,.0),(s*(.12-.02*k),.05+.035*k),(s*.02,.02)],.007,.5,[lt,st,lt][k],.25)).rot('y',s*.5).move(*W.skull(s*96,16+12*k,.03)).bone(H) for k in range(3)])
    for k in range(17):
        u=k/16;e=78-0*u;p=W.skull(0,62+28*min(1,u*2),.04) if u<.5 else W.skull(180,90-70*(u-.5)*2,.04);h_=.11*(1-.55*abs(u-.35));q=p+np.array([0,h_,-.03-.03*u])
        for x in(-.008,.008):W.strand([p+[x,-.01,0],p+[x*1.5,h_*.6,-.01],q+[x*2,.0,-.03],q+[x*2.5,-.06-.12*u,-.09-.05*u]],.022,.6,c=bl,tipc='#6fa0ff',n=12,dark=k%4==0).chain=9
    f.hairmesh=rigplus(W)
    at=skin_atlas(f,'#d6a888','#3c6ad8','#a8c8ff','round','#7a3a1c',lash='#1a120c',marks=lambda d,im:d.line([(1262,1100),(1250,1180)],fill=(150,90,80,220),width=7))
    sp=[tube([(0,-.5,0),(0,1.0,0)],.014,8,10,'#4a3a2c',.75),torus(.02,.006,16,6,g).rot('x',pi/2).move(0,.98,0),blade_([(0,1.0,0),(0,1.16,0),(0,1.36,0)],.05,.012,lt,.25,16,edge='#ffffff',prof=lambda t_:(1-t_)**.6),gem(.018,.03,.016,'#6fa0ff').move(0,1.02,.012)]+[blade_([(0,.98,0),(s*.06,1.0,0),(s*.1,1.06,0)],.02,.006,st,.5,8) for s in(1,-1)]
    sp=join(sp).rot('y',pi/2).mat(align((0,0,1)))
    hd=f.b('C_Head');f.bones['Halo']=(U,hd+[0,.0,-.3]);hl=join(torus(.46,.01,64,6,g,.5),*[blade_([(0,.36,0),(0,.5,0),(0,.66,0)],.026,.006,lt,.25,10,edge='#ffffff',prof=lambda t_:(1-t_)**.5).rot('z',-k*tau/10) for k in range(10)])
    A=f.aw;ch=f.b('C_UpperChest')
    for s in(1,-1):
        for k in range(4):A.append(blade_([(0,0,0),(0,.3,0),(0,.62-.06*k,0)],.04,.008,[lt,st][k%2],.25,10,edge='#ffffff').rot('z',-s*(.5+.32*k)).move(*(ch+[s*.1,.1,-.2])).bone(U))
    props(f,i,sp,dk,g,'#6fa0ff',extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.1}))
def vespera():
    i=14;f=Figure('f',dict(GIRL,figure=.08,waist=.85));pu,vi,gr,bk,g='#2a1438','#6a2a8a','#9be34c','#140a18','#cfae5a'
    t=top(f,vi,sleeves=False,low=.1,cut=neckline(f,.76));f.add(t);f.cover(lambda P,q:(P[:,1]<f.y(.74))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.08))
    f.add(bodice(f,vi,.76,ref=t),choker(f,bk,gr))
    f.add(corset(f,bk,g,.08,.45,t,point=.08,lace=gr,off=.012),belt(f,.08,bk,g,.04,stone=gr,ref=t,big=.8,off=.022))
    f.add(coat(f,pu,lambda u:.36+.05*abs(sin(u*tau*5)),g,lining=gr,open_=0,flare=.24,h=.1,folds=8,amp=.02,cols=10,rows=3,ref=t))
    f.add(coat(f,vi,lambda u:.8+.1*abs(sin(u*tau*2.5)),g,lining=gr,open_=74,flare=.4,h=.13,folds=7,amp=.022,cols=10,rows=5,ref=t,off=.026,first=12))
    f.add(shorts(f,bk,.26),f.wrap('torso',-.02,.24,0,360,off=.007,nu=48,nv=4,c=bk,a=1.,t=.003),stockings(f,bk,.46,gr),boots(f,pu,1.3,g,sole='#0c0610',heel=.055,c2=vi))
    # vials on the belt
    for k in range(5):a=-60+30*k;f.add(f.attach(join(tube([(0,-.03,0),(0,.025,0)],.011,8,3,'#c8ffd0',0.),ball(.012,8,gr,0.).move(0,-.01,0),tube([(0,.025,0),(0,.035,0)],.006,6,2,g,.5)),'torso',.06,a,.035,ref=t))
    for z in 'LR':f.add(bellsleeve(f,z,vi,g,1.02,.34,.1,lining=gr),glove(f,z,bk,1.,1.5))
    # a cloak shaped like folded moth wings, each with an eyespot
    ch=f.b('C_UpperChest')
    def moth(s,L,c1,c2,eye,low=False):
        o=[(0,0),(s*.12,.07),(s*.34,.05),(s*.5,-.1),(s*.47,-.3),(s*.36,-.36),(s*.3,-.45),(s*.18,-.42),(s*.06,-.24)] if not low else [(0,0),(s*.16,.02),(s*.28,-.14),(s*.3,-.38),(s*.2,-.5),(s*.17,-.66),(s*.09,-.5),(s*.01,-.3)]
        rim=o;o=[tuple(q[:2]) for q in curve([(0,0,0)]+[(x,y,0) for x,y in o[1:]]+[(0,0,0)],30)][:-1]
        k=lambda q,z:[(x*q+s*(.24 if not low else .15)*(1-q),y*q+(-.16 if not low else -.24)*(1-q)) for x,y in o]
        e=(s*.33,-.13) if not low else (s*.18,-.3)
        def disc(r,c,z,a=.25):return plate([(e[0]+r*cos(a_),e[1]+r*1.15*sin(a_)) for a_ in np.linspace(0,tau,18,False)],.004,.5,c,a).move(0,0,-z)
        v=[tube([(0,0,z),(rim[n][0]*.5,rim[n][1]*.5+.012,z),(rim[n][0]*.93,rim[n][1]*.93,z)],lambda t_:.0042*(1-.6*t_),5,8,g,.5) for n in (2,3,5) for z in(-.012,.012)]
        v+=[plate(k(.94,0),.008,.5,'#4f7a2c',.75).move(0,0,.005),plate(k(.72,0),.008,.5,'#7fbf46',.75).move(0,0,.009),disc(.05,bk,-.016),disc(.032,'#d8ff8a',-.02,0.)]
        return join(plate(o,.008,.5,g,.5),plate(k(.95,0),.008,.5,c1,.75).move(0,0,-.005),plate(k(.74,0),.008,.5,c2,.75).move(0,0,-.009),disc(.062,bk,.016),disc(.046,eye,.02,0.),disc(.024,bk,.024),*v).scale(L)
    for s in(1,-1):
        f.add(moth(s,.76,pu,'#7a3aa0',gr,True).rot('x',.1).rot('y',s*.2).move(*(ch+[s*.03,-.02,-.17])).bone(U))
        f.add(moth(s,.7,vi,'#8f4fb8','#d8ff8a').rot('x',.14).rot('y',s*.32).move(*(ch+[s*.03,.1,-.15])).bone(U))
    f.add(gem(.022,.034,.014,gr).move(*(ch+[0,.08,-.2])).bone(U))
    c0,dk='#1f3a2a','#0a140e';hd=f.b('C_Head');W=Wig(f,c0,dk,'#7fd06a',tip=gr);W.cap('#14261a',low=-18,out=-.002)
    # short, blunt bob that kicks out at the jaw, with one long glowing lock
    b_=vroid_hair(f,'Sendagaya_Shibu',c0,dk,'#7fd05a',xf=lambda P:P*[1.04,1.0,1.04]);rng=np.random.default_rng(14)
    for r_ in range(2):
        for k in range(17):
            a=68+224*k/16;p0=W.skull(a,50-12*r_,.004);q=W.skull(a,10,.02+.008*r_);d=np.array([math.sin(math.radians(a)),0,math.cos(math.radians(a))]);l=.17+.03*rng.random()-.03*r_
            W.strand([p0,W.skull(a,34,.014+.008*r_),q,q+d*.012+[0,-l*.55,0],q+d*(.045+.02*rng.random())+[0,-l,0]],.034,.45,n=12,peak=.5,dark=k%4==0)
    p0=W.skull(-72,40,.01);q=W.skull(-76,8,.022);W.strand([p0,q,q+[-.012,-.16,.03],q+[-.0,-.34,.06],q+[-.02,-.52,.05]],.022,.5,n=16,tipc='#d8ff8a').chain=10
    f.hairmesh=join(b_,rigplus(W))
    # wide witch hat with a bent tip
    hy=np.array([0.,0,0]);wb=lambda a:.03*cos(2*a)+.012*sin(3*a)
    brim=thick(grid(56,6,lambda u,v:(cos(u*tau)*(.13+.198*v),wb(u*tau)*v**1.4-.02*v*v,sin(u*tau)*(.13+.198*v)),closed=True).color(pu),.013)
    cone=tube([hy,hy+[0,.1,-.01],hy+[.01,.19,-.04],hy+[.035,.25,-.1],hy+[.08,.24,-.17],hy+[.12,.19,-.2]],lambda t_:.135*(1-t_)**1.05+.008,20,20,pu,.75)
    hat=[brim,cone,tube([(cos(a)*.332,wb(a)-.02,sin(a)*.332) for a in np.linspace(0,tau,65)],.0125,6,smooth=False,c=g,a=.5),
        tube([(.137*cos(a),.02,.137*sin(a)) for a in np.linspace(0,tau,41)],.017,6,smooth=False,c=vi,a=.75),ball(.016,10,gr,0.).move(.12,.185,-.2)]
    # feathered moth antennae and a nightshade flower on the band
    for s in(1,-1):
        an=curve([(s*.05,.03,.125),(s*.09,.14,.17),(s*.17,.25,.15),(s*.27,.29,.09)],16);hat.append(tube(list(an),.0045,6,16,g,.5))
        for k in range(3,16):
            for e in(1,-1):hat.append(horn([an[k],an[k]+[s*.012,.034*e*sin(pi*(k-2)/15)+.006*e,.02]],.0042,gr,.25,5,3))
    hat+=[plate([(.026*sin(a+w)*r,.026*cos(a+w)*r) for a in [n*tau/5 for n in range(5)] for w,r in((0,1.5),(tau/10,.6))],.006,.6,'#b06ae0',.75).move(0,.03,.158),gem(.01,.02,.012,gr).move(0,.03,.168)]
    f.add(join(*hat).rot('x',-.1).rot('z',.09).move(*(hd+[0,.195,-.012])).bone(H))
    at=skin_atlas(f,'#f2d6c8','#76c83a','#d8ffb8','slit','#2a4a2e',lash='#100a14')
    st=[tube([(0,-.55,0),(0,.75,0)],.011,8,10,'#2a1a20',.75),tube([(0,.75,0),(.04,.86,0),(-.02,.95,.01)],.008,6,8,'#2a1a20',.75),ball(.05,14,'#c8ffd0',0.).move(0,.88,0),ball(.035,12,gr,0.).move(0,.87,0),torus(.054,.006,24,6,g).rot('x',pi/2).move(0,.88,0)]+[ball(.01,6,gr,0.).move(.03*sin(k),.95+.02*k,.03*cos(k)) for k in range(3)]
    st=join(st).rot('y',pi/2).mat(align((0,0,1)))
    A=f.aw
    for s in(1,-1):
        for n,(a_,L,low) in enumerate(((.55,1.25,False),(-.35,1.0,True))):
            d_=np.array([s*cos(a_),sin(a_),-.3]);d_/=np.linalg.norm(d_);k_=n+(0 if s>0 else 5);r=wingbone(f,k_,ch+[s*.05,.04-.06*n,-.2],d_,L)
            A.append(wingw(f,moth(s,1.9 if not low else 1.45,vi if not low else pu,'#a86ad0','#d8ff8a',low).rot('z',s*(.55 if not low else .75)).rot('y',s*.25).move(*r),k_,r,L))
    f.bones['Halo']=(U,hd+[0,.03,-.3]);hl=join(torus(.42,.012,64,6,gr,0.),*[join(ball(.04,10,'#c8ffd0',0.),ball(.025,8,gr,0.)).move(.42*sin(k*tau/8),.42*cos(k*tau/8),0) for k in range(8)],torus(.5,.006,64,6,vi,0.))
    props(f,i,st,pu,g,gr,extra={'AwakenSpin0':(hl,'Halo')});fixuv(f);finish(f,i,at,face_meshes(f,{'EYE_Sorrow':.0,'MTH_Fun':.55}))
