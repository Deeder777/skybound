from tailor import *
from heroes2 import rigplus
def kael():
    i=0;f=Figure('m',dict(arms=1.24,torso=(1.07,1.1),jaw=.97));cl,tr,red='#3b3046','#b4163c','#d8234c'
    t=top(f,cl,sleeves=False,low=.1);f.add(t);R_=t
    f.cover(lambda P,b:(P[:,1]<f.y(.9))&(P[:,1]>f.y(0))&(np.abs(P[:,0])<.085))
    f.add(pants(f,'#2d2838'),boots(f,'#38262e',1.3,DARKSTEEL,c2='#5a5f77'),[greave(f,z,'#5c617b','#b99257',spike=1) for z in 'LR'])
    # crossed chest harness, broken-seal clasp
    f.add(belt(f,.14,'#4a2a2c','#b99257',.085,stone=red,ref=R_),belt(f,.05,'#33202a','#b99257',.05,tilt=.055,ang=.7,ref=R_,big=.8))
    for s in(1,-1):f.add(f.wrap('torso',lambda u:.3+.62*u,lambda u:.345+.62*u,(-52 if s>0 else 52),(38 if s>0 else -38),off=.02,nu=30,nv=2,c='#5a2c30',a=.75,t=.005,ref=R_))
    f.add(f.attach(join(torus(.036,.007,24,6,'#b99257'),gem(.02,.03,.014,red)),'torso',.63,0,.026,ref=R_))
    f.add(lapel(f,tr,'#b99257',R_,w=.1,h0=.66,h1=.98,off=.014))
    f.add(coat(f,cl,lambda u:.5+.14*sin(u*pi)+.05*sin(u*29),None,lining=tr,open_=48,flare=.1,h=.12,tatter=1.,ref=R_,hem=(.9,'#57142b')))
    f.add(scarf(f,red,.95,'#7c0f2c',2,1.12,side_=1))
    # armoured left arm, bandaged right arm
    f.add(pauldron(f,'L','#4b4f68','#b99257',3,1.18,red,3),vambrace(f,'L','#4b4f68','#b99257',fins=2,stone=red),glove(f,'L','#2b2430'))
    f.add(f.wrap('armL',.3,.98,off=lambda u,v:.008+.003*sin(v*40+u*6),nu=26,nv=20,c=cl,t=.003))
    f.add(f.wrap('armR',1.1,1.95,off=lambda u,v:.005+.0035*sin((v*9+u)*tau),nu=26,nv=46,c='#e8ddd0',t=.003),glove(f,'R','#3a2730',fingerless=True,upto=1.95))
    f.add(f.wrap('armR',.5,.57,off=.006,nu=26,nv=2,c=red,t=.004),f.wrap('armR',.6,.625,off=.005,nu=26,nv=1,c=red,t=.004))
    # torn half cape off the armoured shoulder
    f.add(cape(f,tr,.82,.8,'#4d0d22','#b99257',i,cols=4,rows=4,tatter=1.2,side_=1.0,emc='#f0c27a',em_size=.26))
    # hair: natural layered base pushed up and back, live spikes and a long tied tail
    c0='#dfe3f0';dk='#5a6080';W=Wig(f,c0,dk,'#ffffff',tip='#b9c2e0');W.cap('#6b7192',low=-18,out=.0)
    def xf(P):
        P=P.copy();up=np.clip((P[:,1]-.1)/.12,0,1);back=np.clip(-P[:,2]/.1,0,1);P[:,1]+=.035*up**2;P*=[1.03,1,1.05];return P
    baseh=vroid_hair(f,'HairSample_Male',c0,dk,'#b9c2e0',xf=xf)
    rng=np.random.default_rng(5);spikes(W,34,rng,az0=78,span=204,el0=0,el1=58,L=.085,lift=.55,back=-.55,up=.2,w=.022,droop=.05)
    for j in range(5):p=W.skull(180+(j-2)*9,2,.004);W.strand([p,p+[0,-.08,-.03],p+[.012*(j-2),-.22,-.04],p+[.01*sin(j),-.4-.03*(j%3),-.02]],.02,.6,n=16).chain=9
    f.hairmesh=join(baseh,rigplus(W))
    f.add(tube([W.skull(172,-16,.02),W.skull(188,-16,.02)],.021,8,4,'#b99257').bone('J_Bip_C_Head'))
    for s in(1,-1):f.add(torus(.011,.0025,14,5,'#e8c060').rot('y',pi/2).move(s*.093,f.b('C_Head')[1]+.028,.0).bone('J_Bip_C_Head'))
    def marks(d,im):
        d.line([(1290,900),(1268,1180),(1282,1330)],fill=(150,40,50,235),width=13);d.line([(1240,1020),(1310,1010)],fill=(150,40,50,200),width=8)
    at=skin_atlas(f,'#dc9a72','#a8102e','#ff6d5e','slit','#767b96',marks=marks)
    # greatsword: cracked black slab with a live edge
    g=[plate([(-.075,0),(.075,0),(.1,.1),(.098,1.02),(.05,1.2),(-.0,1.33),(-.098,1.1),(-.1,.1)],.017,.5,'#1b1722',.5)]
    g.append(plate([(.098,.12),(.114,.14),(.112,1.02),(.06,1.21),(.0,1.35),(-.002,1.32),(.05,1.19),(.097,1.0)],.008,.3,'#dfe3f2',.5))
    cr=[[(-.06,.16,0),(-.01,.3,0),(-.045,.42,0),(.02,.6,0),(-.02,.74,0),(.03,.95,0),(.0,1.17,0)],[(-.01,.3,0),(.06,.39,0)],[(.02,.6,0),(-.07,.68,0)],[(-.02,.74,0),(.07,.86,0)]]
    for z in(-1,1):g+=[tube([(x,y,z*.0165) for x,y,_ in c],lambda t:.0075*(1-.7*t),5,smooth=False,c='#ff2c50',a=0.,flat_=.5) for c in cr]
    g+=[tube([(0,-.3,0),(0,.02,0)],.0185,10,14,'#4a1a24',.75)]+[torus(.0195,.004,14,5,'#b99257').rot('x',pi/2).move(0,-.02-.05*k,0) for k in range(5)]
    g+=[horn([(0,0,0),(s*.1,-.012,0),(s*.19,.05,0)],.032,'#4b4f68') for s in(1,-1)]+[gem(.032,.045,.026,red).move(0,.02,0),ball(.028,10,'#b99257').move(0,-.32,0),horn([(0,-.33,0),(0,-.38,0),(.02,-.42,0)],.018,'#4b4f68')]
    g=join(g).move(0,.1,0);w=g.mat(align((0,0,1))@R('y',pi/2)) # blade forward, edge down
    # awakened: single horn, broken wing, molten fissures, spiked arm
    A=f.aw;hd=f.b('C_Head');H='J_Bip_C_Head';U='J_Bip_C_UpperChest'
    A.append(horn([(.055,.165,.06),(.09,.245,.085),(.1,.34,.045),(.07,.42,-.02)],.026,'#17121d',rib=.05).move(*hd).bone(H));A.append(tube([(.062,.175,.078),(.094,.25,.105),(.103,.33,.066)],lambda t:.006*(1-t),5,10,'#ff2c50',0.).move(*hd).bone(H));A.append(horn([(-.055,.165,.06),(-.08,.21,.075),(-.088,.245,.06)],.02,'#17121d').move(*hd).bone(H))
    ch=f.b('C_UpperChest')
    for k in range(5):
        a0=.35+k*.36;L=.98-.1*k;root=ch+[.06,.06,-.12];d=np.array([cos(a0-.1)*1.0,sin(1.35-a0*1.0)*1.0,-.28])
        f.chain('wg',k,[root,root+d*.4,root+d*.9],U);b=blade_([(0,0,0),tuple(d*L*.35+[0,.14-.02*k,0]),tuple(d*L*.72+[0,.1,0]),tuple(d*L)],.1-.008*k,.008,'#1c1524',.75,18,prof=lambda t:(1-t)**.5*(1+.2*sin(t*31))).move(*root);tt=np.linalg.norm(b.P-root,axis=1)/L;b.W=[{U:max(0,1-q*3),f'wg{k}_0':min(1,q*3)*(1-smooth(q*2-.8)),f'wg{k}_1':min(1,q*3)*smooth(q*2-.8)} for q in tt];A.append(b)
        e=tube([(0,0,.012),tuple(d*L*.35+[0,.14-.02*k,.012]),tuple(d*L*.72+[0,.1,.01]),tuple(d*L*.96)],lambda t:.009*(1-t)+.001,5,18,'#ff2c50',0.).move(*root);tt=np.linalg.norm(e.P-root,axis=1)/L;e.W=[{U:max(0,1-q*3),f'wg{k}_0':min(1,q*3)*(1-smooth(q*2-.8)),f'wg{k}_1':min(1,q*3)*smooth(q*2-.8)} for q in tt];A.append(e)
    for pts in([(.9,-14),(.78,-4),(.66,-16),(.5,-6),(.36,-12)],[(.78,-4),(.8,18),(.72,30)],[(.5,-6),(.46,16)]):A.append(piping(f,pts,.005,'#ff2c50',0.,R_,.018))
    for j in range(5):A.append(f.attach(horn([(0,0,0),(0,.01,.05),(-.05,.01,.1-.01*j)],.018,'#17121d'),'armR',.2+.32*j,-20+8*j,.0))
    for pts in([(.15,30),(.5,5),(.8,40),(1.2,10),(1.6,35),(1.9,15)],):A.append(piping(f,pts,.005,'#ff2c50',0.,None,.009,'armR'))
    props(f,i,w,'#2b1a24','#b99257','#ff4a66');fixuv(f);finish(f,i,at,face_meshes(f,{'BRW_Angry':.35,'EYE_Angry':.25}))
