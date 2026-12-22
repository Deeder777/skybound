from paint import *
from math import sin,cos,pi,tau,exp,sqrt
GOLD='#e8b24f';STEEL='#c9d2e4';DARKSTEEL='#4b5066'
def top(f,c,sleeves=True,cut=None,fit=1.0,low=.12,paint=None):
    """tunic from the draped CC0 garment, hood and skirt removed"""
    m=pick(f.o,'Tops').copy();m.N=None
    n,l=components(m);big=np.bincount(l).argmax();m=m.where(l==big);uv=m.UV
    if f.sex=='m':m=m.where(~((uv[:,1]<.40)&(uv[:,0]>.28)&(uv[:,0]<.72)))
    else:m=m.where(m.P[:,1]>f.y(.16))
    if f.sex=='m':
        nk=f.b('C_Neck');m=clip(m,lambda P,_:np.maximum(np.hypot(P[:,0],P[:,2]-nk[2]-.01)-.099,f.y(.9)-P[:,1]))
    if not sleeves:
        ax=abs(f.arm('L',-.02 if sleeves is False else sleeves)[0]);ay=f.b('L_UpperArm')[1];m=subdivide(m,1);m=clip(m,lambda P,_:ax-.012*np.clip((ay-P[:,1])/.06,-1,1.5)-np.abs(P[:,0]))
    if cut:m=clip(m,cut)
    m=clip(m,lambda P,_:P[:,1]-f.y(low))
    q='ft' if f.sex=='f' else 'mt';Q(m,q);m=subdivide(m,1) if sleeves else m;m.color(c)
    if fit!=1:
        N=m.normals();w=f.region(m,'Spine|Chest|Hips');m.P=m.P-N*(1-fit)*w[:,None]
    if paint:
        for i,p in enumerate(m.P):
            t=paint(p,m.W[i])
            if t:m.C[i]=[*rgb(t[0]),t[1] if len(t)>1 else 1]
    return m
def pants(f,c,paint=None,loose=0,cut=.0):
    if f.sex=='m':
        m=pick(f.o,'Bottoms').copy();m.N=None;n,l=components(m);m=m.where(l==np.bincount(l).argmax());Q(m,'mb');m=subdivide(m,1)
    else:
        m=f.body.copy();m.N=None;m=m.where((m.P[:,1]<f.y(.2))&(m.P[:,1]>.09)&(np.abs(m.P[:,0])<.2));N=m.normals();m.P=m.P+N*.0045;m.UV=np.stack([.02+.2*((np.arctan2(m.P[:,0],m.P[:,2])/tau)%1),.56+.42*(1-m.P[:,1]/1.0)],1);m=subdivide(m,1)
    m.color(c)
    if paint:
        for i,p in enumerate(m.P):
            t=paint(p)
            if t:m.C[i]=[*rgb(t[0]),t[1] if len(t)>1 else 1]
    f.cover(lambda P,b:(P[:,1]<f.y(.12))&(P[:,1]>.1)&(np.abs(P[:,0])<.24));return m
def boots(f,c,top_=1.35,trim=GOLD,sole='#17131c',heel=.0,cuff=True,c2=None,style='plain'):
    """tall boots: wrapped shaft, sculpted foot, sole, straps"""
    out=[];
    for z in 'LR':
        sg=1 if z=='L' else -1
        rf=f.ref('leg'+z);an=f.b(z+'_Foot');k=lambda b:b in(f'J_Bip_{z}_LowerLeg',f'J_Bip_{z}_Foot',f'J_Bip_{z}_UpperLeg')
        w=lambda u,v:.011+.004*sin(v*21+u*9)*(v>.45)+.016*(1-v)**2+.006*sin(pi*v)
        out.append(f.wrap('leg'+z,top_,1.93,off=w,nu=28,nv=16,c=c,a=.75,t=.004,bones=k))
        # foot shell
        P=[];nx,ny=14,18;toe=f.b(z+'_ToeBase');x0=an[0];zb=an[2]-.052;zt=toe[2]+.088;L=zt-zb
        def foot(u,v,ex=0):
            t=v;zc=zb+L*t;hw=(.034+.016*sin(min(1,t*1.25)*pi*.62))*(1-.55*max(0,(t-.78)/.22)**2.4)+ex;h=(.135-.082*smooth(t*1.5-.05))*(1-.45*max(0,(t-.8)/.2)**2)+ex*.6
            a=(u-.5)*tau*.5;x=hw*abs(sin(a))**.8*np.sign(sin(a));y=h*max(0,cos(a))**.72
            if t<.06:x*=.55+7.5*t;y*=.93
            return(x0+x*1.06,.012+heel*max(0,1-t*1.9)+y,zc)
        m=fixout(grid(nx,ny,foot));m.UV[:]=.515;m.color(c,.75);f.skin(m,only=lambda b:z in b.split('_')[2:3] and('Foot' in b or 'Toe' in b));out.append(m)
        if c2:
            m=fixout(grid(nx,8,lambda u,v:foot(u,.62+.38*v,.004)));m.UV[:]=.515;m.color(c2,.5);f.skin(m,only=lambda b:z in b.split('_')[2:3] and('Foot' in b or 'Toe' in b));out.append(m)
        # sole
        ol=[foot(0,t) for t in np.linspace(0,1,14)]+[foot(1,t) for t in np.linspace(1,0,14)];ol=[((p[0]-x0)*1.08+x0,p[2]) for p in ol]
        s=plate(ol,.012,.25,sole,.75);s.P=np.stack([s.P[:,0],s.P[:,2]+.006,s.P[:,1]],1);s=fixout(M(s.P,s.F,s.UV,s.C));s=hard(s);f.skin(s,only=lambda b:z in b.split('_')[2:3] and('Foot' in b or 'Toe' in b));out.append(s)
        hl=lathe([(0,.03,.034),(.012,.031,.035),(.03+heel,.034,.038)],16).color(sole,.75).move(x0,0,zb+.036);f.skin(hl,only=lambda b:b==f'J_Bip_{z}_Foot');out.append(fixout(hl))
        for h,r in((1.86,.005),(1.76,.005)):out.append(f.wrap('leg'+z,h-.018,h+.018,off=.019,nu=26,nv=2,c=sole,a=.75,t=.004,bones=k));out.append(f.attach(buckle(.02,trim),'leg'+z,h,sg*70,.018))
        if cuff:
            out.append(f.wrap('leg'+z,top_-.035,top_+.07,off=lambda u,v:.031-.01*v+.004*sin(u*tau*2),nu=32,nv=4,c=c2 or c,a=.75,t=.006,bones=k));out.append(f.wrap('leg'+z,top_+.06,top_+.085,off=.026,nu=32,nv=2,c=trim,a=.5,t=.004,bones=k))
            out.append(f.wrap('leg'+z,top_-.045,top_-.025,off=.034,nu=32,nv=2,c=trim,a=.5,t=.004,bones=k))
    f.cover(lambda P,b:(P[:,1]<f.leg('L',top_+.12)[1]));return out
def smooth(x):x=max(0,min(1,x));return x*x*(3-2*x)
def buckle(s,c=GOLD,stone=None):
    o=[(x*s,y*s) for x,y in((-1,-.8),(1,-.8),(1,.8),(-1,.8))];m=[torus(s*.85,s*.16,4,6,c,.5).rot('z',pi/4),tube([(0,-.1*s,.1*s),(s*.75,0,.22*s)],s*.1,5,3,c,.5,smooth=False)]
    if stone:m.append(gem(s*.4,s*.55,s*.3,stone,.25))
    return join(m)
def greave(f,z,c=STEEL,trim=GOLD,v0=1.02,v1=1.72,stone=None,spike=0):
    k=lambda b:b in(f'J_Bip_{z}_LowerLeg',f'J_Bip_{z}_Foot');out=[]
    sh=lambda u,v:.026+.016*(1-abs(u-.5)*2)**1.6+.006*sin(v*pi)
    out.append(f.wrap('leg'+z,lambda u:v0+.12*abs(u-.5)*2*1.2,lambda u:v1-.11*(abs(u-.5)*2)**1.5,-78,78,off=sh,nu=18,nv=10,c=c,a=.5,t=.006,bones=k))
    out.append(f.wrap('leg'+z,v0-.0,v0+.03,-60,60,off=lambda u,v:.038+.014*(1-abs(u-.5)*2),nu=14,nv=2,c=trim,a=.5,t=.005,bones=k) if 0 else None)
    # knee cop
    kn=f.wrap('leg'+z,.86,1.1,-62,62,off=lambda u,v:.02+.036*(sin(pi*u)*sin(pi*v))**.6,nu=14,nv=10,c=c,a=.5,t=.006,bones=lambda b:b in(f'J_Bip_{z}_LowerLeg',f'J_Bip_{z}_UpperLeg'));out.append(kn)
    out.append(f.wrap('leg'+z,.845,.875,-64,64,off=.026,nu=14,nv=2,c=trim,a=.5,t=.005,bones=lambda b:b in(f'J_Bip_{z}_LowerLeg',f'J_Bip_{z}_UpperLeg')))
    out.append(f.wrap('leg'+z,1.085,1.115,-64,64,off=.028,nu=14,nv=2,c=trim,a=.5,t=.005,bones=k))
    if stone:out.append(f.attach(gem(.016,.03,.012,stone),'leg'+z,.98,0,.058))
    if spike:out.append(f.attach(horn([(0,0,0),(0,.03,.03),(0,.085,.04)],.016,c),'leg'+z,.95,0,.045))
    return out
def horn(pts,r,c,a=.5,n=8,seg=12,sharp=1.0,rib=0):
    return hard(tube(pts,lambda t:max(.0006,r*(1-t)**.75*(1+rib*sin(t*40))),n,seg,c,a),60)
def blade_(pts,w,th,c,a=.5,n=20,edge=None,prof=None):
    """curved flat blade along pts, width along local x"""
    p=curve(pts,n);T,X,Z=frames(p,(0,0,1));P=[];f_=prof or(lambda t:(1-t)**.6)
    for i in range(n+1):
        k=max(.02,f_(i/n))
        for u,v in((-1,0),(-.35,1),(.35,1),(1,0),(.35,-1),(-.35,-1)):P.append(p[i]+X[i]*u*w*k+Z[i]*v*th*min(1,k*1.4))
    F=[]
    for i in range(n):
        for k in range(6):a_=i*6+k;b=i*6+(k+1)%6;F+=[(a_,b,a_+6),(b,b+6,a_+6)]
    F+=[(0,k+1,k) for k in range(1,5)]
    m=M(P,F).color(c,a)
    if edge:
        for i in range(len(P)):
            if i%6 in(0,3):m.C[i]=[*rgb(edge),a]
    return hard(fixout(m),28)
def glove(f,z,c,a=.75,upto=1.55,fingerless=False,bulk=.0025):
    tips=f.b(z+'_Middle2')[0]*(1 if z=='L' else -1);x0=f.arm(z,upto)[0]
    def fm(P,m):
        s=P[:,0]*(1 if z=='L' else -1);k=s>abs(x0)
        if fingerless:k&=(s<tips-.012)&(f.region(m,'Thumb[23]')<.5)
        return k
    m=f.shell(fm,bulk,c,a)
    if not fingerless:f.cover(lambda P,b:P[:,0]*(1 if z=='L' else -1)>abs(f.arm(z,upto)[0])+.01)
    else:f.cover(lambda P,b:(P[:,0]*(1 if z=='L' else -1)>abs(f.arm(z,upto)[0])+.01)&(P[:,0]*(1 if z=='L' else -1)<tips-.03)&(f.region(b,'Thumb')<.3))
    return m
def vambrace(f,z,c,trim=GOLD,v0=1.16,v1=1.88,flare=.02,stone=None,a=.5,fins=0,off=.012):
    k=lambda b:b in(f'J_Bip_{z}_LowerArm',f'J_Bip_{z}_Hand');o=[]
    o.append(f.wrap('arm'+z,v0,v1,off=lambda u,v:off+flare*(1-v)**2+.004*cos(u*tau*2),nu=30,nv=12,c=c,a=a,t=.005,bones=k))
    for h,e in((v0+.012,flare),(v1-.02,0),(v0+.2,flare*.45)):o.append(f.wrap('arm'+z,h-.014,h+.014,off=off+e+.003,nu=30,nv=2,c=trim,a=.5,t=.005,bones=k))
    o.append(f.wrap('arm'+z,v0+.03,v1-.12,-38,38,off=lambda u,v:off+flare*(1-v)**2+.007+.01*(1-abs(u-.5)*2),nu=10,nv=10,c=mix(c,'#ffffff',.12),a=a,t=.004,bones=k))
    if stone:o.append(f.attach(gem(.013,.028,.012,stone),'arm'+z,v0+.33,0,off+.022))
    for j in range(fins):
        o.append(f.attach(horn([(0,0,0),(-.012,.02,.03),(-.045,.03,.05)],.011,trim),'arm'+z,v0+.1+.16*j,-8,off+flare*(1-j*.3)))
    return o
def pauldron(f,z,c,trim=GOLD,layers=3,size=1.,stone=None,spikes=0,a=.5,tilt=0):
    """layered shoulder plates carried by the upper arm and shoulder"""
    sg=1 if z=='L' else -1;o=[];p0=f.b(z+'_UpperArm')
    W=[{f'J_Bip_{z}_UpperArm':.62,f'J_Bip_{z}_Shoulder':.38}]
    for j in range(layers):
        r=(.083-.006*j)*size;L=.072*size
        def fn(u,v,j=j,e=0):
            an=(u-.5)*pi*1.18;t=v;bul=sqrt(max(0,1-(1-min(1,t*1.5+.02))**2)) if j==0 else 1
            rr=(r+.012*t+e)*(.25+.75*bul);x=sg*(-.028*size+j*.042*size+L*t)
            return(p0[0]+x,p0[1]+.004+rr*cos(an)*1.02-.012*j,p0[2]+.004+rr*sin(an)*1.1)
        m=grid(20,9,fn)
        if sum(m.normals()[:,1])<0:m.flip()
        m.UV[:]=.515;m.color(c if j%2==0 else mix(c,'#000000',.14),a);m=thick(m,.006);m.W=[dict(W[0]) for _ in m.P];o.append(m)
        e=tube([fn(u,1,j,.003) for u in np.linspace(0,1,25)],.0048*size,6,smooth=False,c=trim,a=.5);e.W=[dict(W[0]) for _ in e.P];o.append(e)
    if stone:g=gem(.018*size,.03*size,.014*size,stone).rot('x',-pi/2+.35).move(p0[0]+sg*.03*size,p0[1]+.098*size,p0[2]+.0);g.W=[dict(W[0]) for _ in g.P];o.append(g)
    for j in range(spikes):
        h=horn([(0,0,0),(sg*.02,.055,-.01),(sg*.052+.01*j*sg,.125*size-.016*j,-.03)],.017*size,c if j%2 else trim,a).move(p0[0]+sg*(-.008+.04*j),p0[1]+.078*size-.014*j,p0[2]-.01);h.W=[dict(W[0]) for _ in h.P];o.append(h)
    return o
def belt(f,h=.16,c='#3b2430',trim=GOLD,w=.07,tilt=0,ang=0,stone=None,ref=None,off=.012,big=1.):
    o=[];k=None;fn=(lambda u:h+tilt*sin(u*tau+ang)) if tilt else(lambda u:h)
    o.append(f.wrap('torso',lambda u:fn(u)-w/2,lambda u:fn(u)+w/2,off=off,nu=56,nv=3,c=c,a=.75,t=.005,ref=ref))
    for s in(-1,1):o.append(f.wrap('torso',lambda u:fn(u)+s*w/2-.006,lambda u:fn(u)+s*w/2+.006,off=off+.002,nu=56,nv=1,c=trim,a=.5,t=.004,ref=ref))
    o.append(f.attach(buckle(.032*big,trim,stone),'torso',fn(0),0,off+.008,ref=ref));return o
def coat(f,c,length,trim=GOLD,lining=None,open_=34,flare=.16,h=.2,cols=9,rows=4,off=.016,folds=7,amp=.013,ref=None,first=0,back=None,hem=None,tw=.0065,band=None,pre='sk',tatter=0,a0=None,a1=None,vmin=0,k=1.6):
    """skirted coat tails hanging from the waist, pleated and spring driven. length(u)->metres or number"""
    a0=open_ if a0 is None else a0;a1=360-open_ if a1 is None else a1
    r=f.wrap('torso',h-.03,h,a0,a1,off=off,nu=72,nv=1,t=0,ref=ref);ring=r.P[73:146].copy();ctr=np.array([0,ring[:,1].mean(),f.cz(h)]);L=length if callable(length) else(lambda u:length)
    full=a1-a0>359
    def fn(u,v):
        q=u*72;i=min(71,int(q));p=ring[i]+(ring[i+1]-ring[i])*(q-i);th=math.radians(a0+(a1-a0)*u);d=p-ctr;d[1]=0;d=d/(np.linalg.norm(d)+1e-9)
        l=L(u);t=v;fl=flare*(t**.9)*(l/.6)+.014*sin(min(1,t*3.2)*pi/2)*min(1,l/.3);ed=1 if full else min(1,min(u,1-u)*14)
        w=amp*(t**.7)*cos(u*folds*tau+1.3*sin(u*9+t*1.5))*(.3+.7*ed)
        x=p+d*(fl+w);x[1]=p[1]-l*t+(tatter*l*.16*abs(((u*17)%1)-.5)*2 if tatter and t>.97 else 0);return x
    def tr(u,v):
        if hem and v>hem[0]:return hem[1],1.
    o=[f.sheet(pre,fn,72,26,cols,rows,'J_Bip_C_Hips',c,1.,.004,closed=full,first=first,trim=tr,uv=drape(1.0))]
    if lining is not None:
        n=len(o[0].P)//2;o[0].C[n:,:3]=rgb(lining)
    kw=dict(cols=cols,rows=rows,parent='J_Bip_C_Hips',closed=full,first=first)
    if trim:
        if not full:
            o+=[f.edge(pre,fn,lambda t:(0,t),tw,trim,.5,**kw),f.edge(pre,fn,lambda t:(1,t),tw,trim,.5,**kw)]
        if not tatter:o.append(f.edge(pre,fn,lambda t:(t,1),tw,trim,.5,seg=110,**kw))
        if band:
            for b in band:o.append(f.edge(pre,fn,lambda t:(t,b),tw*.55,trim,.5,seg=110,**kw))
    f.coatfn=fn;f.coatkw=kw;return o
def cape(f,c,length=.9,width=1.,lining='#222',trim=GOLD,i=0,cols=5,rows=5,em=True,tatter=0,shoulder=1.,first=0,emc=None,side_=0,open_back=0,flare=.34,tw=.006,em_size=.3,h=.93):
    """shoulder-mounted cape with long folds, trim and the school sigil"""
    w0=.135*shoulder*width;ysh=f.y(h);zb=f.cz(.86)-.095
    def fn(u,v):
        a=(u-.5)*2;s=abs(a);xw=w0*a*(1+.0*v)+a*flare*width*(v**.75);top=ysh+.028*(1-s*s)-.03*s**2
        z=zb-.02-(.055+.15*length*v**1.2)*(1-.35*s*s)+.07*s**3*(1-v);fold=.02*(v**.6)*cos(a*8.5+1.1*sin(v*2+i))*(.4+.6*(1-s**6))
        y=top-length*v*(1-.05*s)
        if tatter and v>.96:y+=tatter*length*(.06+.1*abs(sin(u*23+2*sin(u*51))))
        return(side_*v*.12+xw,y,z+fold)
    o=[f.sheet('cp',fn,52,34,cols,rows,'J_Bip_C_UpperChest',c,1.,.004,first=first,uv=drape(1.,.1),anchor=.06)]
    n=len(o[0].P)//2
    if o[0].N[:n,2].mean()>0:o[0].flip();o[0].N=-o[0].N
    o[0].C[n:,:3]=rgb(lining)
    kw=dict(cols=cols,rows=rows,parent='J_Bip_C_UpperChest',first=first,anchor=.06)
    if trim:
        o+=[f.edge('cp',fn,lambda t:(0.004,t),tw,trim,.5,**kw),f.edge('cp',fn,lambda t:(.996,t),tw,trim,.5,**kw)]
        if not tatter:o+=[f.edge('cp',fn,lambda t:(t,.997),tw,trim,.5,seg=80,**kw),f.edge('cp',fn,lambda t:(t,.9),tw*.6,trim,.5,seg=80,**kw)]
    if em:
        g=emblem(i,1,emc or trim or GOLD);uv=g.P[:,:2].copy();K=em_size/length;hh=.42
        P=[];U=[]
        for x,y in uv:
            u=.5+x*em_size/(2*(w0+flare*width*hh**.75));v=hh-y*K;a_=np.array(fn(u,v));P.append(a_);U.append((u,v))
        g.P=np.array(P)+[0,0,-.007];g.W=f.sheetw('cp',U,cols,rows,'J_Bip_C_UpperChest',False,first,.06)
        if g.normals()[:,2].mean()>0:g.flip()
        o.append(g)
    f.capefn=fn;return o
def collar(f,c,trim=GOLD,height=.07,open_=26,flare=.02,h=.965,a=1.,off=.012,lining=None,point=.0):
    """standing collar wrapped on the neck base"""
    nk=f.b('C_Neck');hd=f.b('C_Head');rx,rz=.062+off,.066+off
    def fn(u,v):
        th=math.radians(open_+(360-2*open_)*u);e=(1-abs(u-.5)*2);k=1.22-.22*min(1,v*2.2)+flare*9*v*v
        return(nk[0]+sin(th)*rx*k,nk[1]+.0+height*v*(1+point*(1-e)**3)+.012*(1-cos(th))*.5-.008,nk[2]+.012+cos(th)*rz*k-.012*v)
    m=grid(36,6,fn)
    if (m.normals()*(m.P-[nk[0],0,nk[2]])*[1,0,1]).sum()<0:m.flip()
    m.UV[:]=.515;m.color(c,a);f.skin(m,only=lambda b:'Neck' in b or 'UpperChest' in b);w={'J_Bip_C_Neck':.45,'J_Bip_C_UpperChest':.55};m.W=[dict(w) for _ in m.P];m=thick(m,.005)
    if lining:m.C[len(m.P)//2:,:3]=rgb(lining)
    o=[m]
    if trim:
        q=[fn(u,1) for u in np.linspace(0,1,40)];e=tube(q,.004,6,smooth=False,c=trim,a=.5);e.W=[dict(w) for _ in e.P];o.append(e)
        for u in(0,1):e=tube([fn(u,v) for v in np.linspace(0,1,7)],.004,6,smooth=False,c=trim,a=.5);e.W=[dict(w) for _ in e.P];o.append(e)
    return o
def lapel(f,c,trim=GOLD,ref=None,w=.06,h0=.22,h1=.95,x0=.018,x1=.062,off=.012,a=1.):
    o=[]
    for s in(1,-1):
        A=lambda v:s*(4+ (x1*100*2.6)*smooth(v)*1.1)
        def edge_(u,v):h=h1+(h0-h1)*v;return h
        m=f.wrap('torso',h0,h1,0,1,off=off,nu=6,nv=18,t=0,ref=ref)
        O=[]
        for j in range(19):
            v=j/18;hh=h0+(h1-h0)*v;wd=w*100*(.35+.9*sin(min(1,v*1.15)*pi*.75));a_=6+26*v**1.6
            for i in range(7):O.append((hh,s*(a_+wd*i/6)))
        P=np.vstack([f.wrap('torso',hh-.01,hh,O[j*7][1],O[j*7+6][1],off=off+.004*sin(j*.2),nu=6,nv=1,t=0,ref=ref,smooth=0).P[7:14] for j,hh in enumerate(h0+(h1-h0)*np.arange(19)/18)])
        m=M(P,m.F,m.UV*0+.515);
        if m.normals()[:,2].mean()<0:m.flip()
        f.skin(m);m.color(c,a);m=thick(m,.006);o.append(m)
        if trim:
            for q in(range(0,19),):
                e=tube([P[j*7+6] for j in q],.0038,6,smooth=False,c=trim,a=.5);f.skin(e);o.append(e);e=tube([P[j*7] for j in q],.003,6,smooth=False,c=trim,a=.5);f.skin(e);o.append(e)
    return o
def piping(f,pts,r=.004,c=GOLD,a=.5,ref=None,off=.012,kind='torso',seg=24,flat_=1):
    """cord over the body: pts are (height, angle)"""
    p=curve([(x,y,0) for x,y in pts],seg);q=[]
    for h,an,_ in p:q.append(f.wrap(kind,h-.004,h+.004,an-2,an+2,off=off,nu=2,nv=2,t=0,ref=ref,smooth=0).P[4])
    q=np.array(q)
    for _ in range(2):q[1:-1]=.25*q[:-2]+.5*q[1:-1]+.25*q[2:]
    m=tube(q,r,6,smooth=False,c=c,a=a,flat_=flat_);return f.skin(m)
def buttons(f,n,h0,h1,ang,c=GOLD,ref=None,r=.009,off=.014):
    return [f.attach(join(ball(r,8,c,.5).scale(1,1,.55),torus(r*1.15,r*.22,12,5,c,.5)),'torso',h0+(h1-h0)*j/(max(1,n-1)),s*ang,off,ref=ref) for j in range(n) for s in(1,-1)]
def scarf(f,c,tail=.6,trim=None,n=2,bulk=1.,tails=True,side_=1):
    nk=f.b('C_Neck');o=[]
    for j in range(3):
        def fn(u,v,j=j):
            th=u*tau;q=v*tau;R_=.083+.011*j-.006*(j==2);r=.027*bulk*(1+.1*sin(th*2+j*2)+.05*sin(th*5+j));return(nk[0]+sin(th)*(R_+r*cos(q)),nk[1]+.052-.03*j+.012*sin(th+j)+r*.85*sin(q)-.012*cos(th),nk[2]+.02+cos(th)*(R_*1.02+r*cos(q)))
        m=fixout(grid(40,10,fn));m.UV[:]=.515;m.color(mix(c,'#000000',.06*j));m.W=[{'J_Bip_C_UpperChest':.6,'J_Bip_C_Neck':.4} for _ in m.P];o.append(m)
    if tails:
        for k in range(n):
            w=.05-.008*k;L=tail*(1-.22*k);x0=side_*(.045+.03*k)
            def fn(u,v,k=k):return(nk[0]+x0+side_*.1*v+(u-.5)*w*2*(.6+.7*v)*(1-.0*v),nk[1]+.03-.5*L*v-.02*k,nk[2]-.085-.03*k-L*.82*v**.85+.018*sin(v*9+u*2))
            q=f.sheet('rb',fn,8,26,1,6,'J_Bip_C_UpperChest',c,1.,.004,first=k,uv=drape(.5,.2*k),anchor=.05,trim=(lambda u,v:((trim,1.) if trim and(.88<v<.93 or v>.96) else None)));o.append(q)
    return o
def ribbon(f,pre,k,p0,d,L,w,c,parent,trim=None,a=1.,wave=.02,rows=5,taper=.4,up=(0,0,1),tip=None):
    d=np.array(d,float);d/=np.linalg.norm(d);x=np.cross(d,up);x/=np.linalg.norm(x);n=np.cross(x,d);p0=np.array(p0,float)
    fn=lambda u,v:p0+d*L*v+x*(u-.5)*2*w*(1-taper*v)*(1 if v<.86 else max(.02,1-((v-.86)/.14)))+n*wave*sin(v*7)*v
    return f.sheet(pre,fn,6,24,1,rows,parent,c,a,.004,first=k,uv=drape(.4,.13*k),anchor=.04,trim=(lambda u,v:(trim,.5) if trim and(u<.12 or u>.88) else((tip,1) if tip and v>.8 else None)))
def feather(L,w,c,c2=None,a=1.):
    m=blade_([(0,0,0),(w*.2,L*.4,.012),(0,L*.8,0),(-w*.2,L,-.01)],w,.004,c,a,14,edge=c2,prof=lambda t:(.3+.7*sin(min(1,t*1.6)*pi/2))*(1-max(0,t-.45)**1.5*2.35));return m
def book(i,c,trim,page='#fff2d6',glow='#ffffff'):
    """floating grimoire as separate rigid nodes"""
    hw,hh=.125,.165;parts={}
    for s,n in((1,'BookR'),(-1,'BookL')):
        ol=[(0,-hh),(hw,-hh),(hw+.006,-hh+.012),(hw+.006,hh-.012),(hw,hh),(0,hh)];cov=plate([(s*x,y) for x,y in ol],.007,.25,c,.75)
        bl=plate([(s*x*.94,y*.94) for x,y in ol],.011,.12,page,1.).move(0,0,.016)
        m=[cov,bl];
        m.append(tube([(s*.012,-hh*.9,-.008),(s*hw*.93,-hh*.9,-.008),(s*hw*.93,hh*.9,-.008),(s*.012,hh*.9,-.008)],.0035,5,smooth=False,c=trim,a=.5))
        for y in(-1,1):m.append(plate([(s*(hw+.009),y*(hh+.004)),(s*(hw-.032),y*(hh+.004)),(s*(hw+.009),y*(hh-.036))],.011,.2,trim,.5))
        e=emblem(i,.15,trim).rot('y',pi).move(s*hw*.52,0,-.0115);m.append(e);e=emblem(i,.12,glow,0.0).move(s*hw*.5,.045,.0285);m.append(e)
        for k in range(5):m.append(M([(s*(.02+0),-.035-k*.02,.0283),(s*(.105-.02*((k*3+i)%3)),-.035-k*.02,.0283),(s*(.105-.02*((k*3+i)%3)),-.030-k*.02,.0283),(s*.02,-.030-k*.02,.0283)],[(0,1,2),(0,2,3)] if s>0 else [(0,2,1),(0,3,2)],[[.515,.515]]*4).color(mix(c,'#000000',.2),1))
        for q in m:
            if not q.UV.any():q.UV[:]=.515
        # fold outward like an open book: rotate so covers lie in XZ facing up
        j=join(m);j.UV[(j.UV==0).all(1)]=.515;parts[n]=j
    for k in range(3):
        g=grid(8,1,lambda u,v:(u*hw*.92,(.5-v)*hh*1.86,.02+.012*sin(u*pi)));g.UV[:]=.515;g.color(page,1.);g=thick(g,.0012);parts[f'Page{k}']=g
    out=[]
    for n,m in parts.items():m.P=np.stack([m.P[:,0],m.P[:,2],-m.P[:,1]],1);m=M(m.P,m.F,m.UV,m.C);parts[n]=fixout(m) if n.startswith('Page') else m
    sp=tube([(0,-.004,-.165),(0,-.004,.165)],.012,8,2,trim,.5,smooth=False);parts['BookL']=join(parts['BookL'],sp);parts['BookL'].UV[(parts['BookL'].UV==0).all(1)]=.515
    return parts
def props(f,i,weapon,c,trim,glow,left=None,extra=None):
    for n in('Grip','GripL','Book'):pass
    f.bones['Grip']=('J_Bip_R_Hand',f.b('R_Hand')+np.array([-.072,-.028,.012]));f.bones['GripL']=('J_Bip_L_Hand',f.b('L_Hand')+np.array([.072,-.028,.012]));f.bones['Book']=(None,np.array([.66,1.12,.2]))
    f.props={}
    fix=lambda m:(m.UV.__setitem__((m.UV==0).all(1),.515),m)[1]
    if weapon is not None:f.props['Weapon']=(fix(weapon),'Grip')
    if left is not None:f.props['WeaponL']=(fix(left),'GripL')
    for n,m in book(i,c,trim,glow=glow).items():f.props[n]=(m,'Book')
    for n,(m,p) in (extra or {}).items():f.props[n]=(fix(m),p)
def fixuv(f):
    for L in(f.parts,f.aw):
        for m in L:m.UV[(m.UV==0).all(1)]=.515
U='J_Bip_C_UpperChest';H='J_Bip_C_Head';HP='J_Bip_C_Hips'
def wingw(f,m,k,root,L,par=U):
    t=np.linalg.norm(m.P-root,axis=1)/L;m.W=[{par:max(0,1-q*3.2),f'wg{k}_0':min(1,q*3.2)*(1-smooth(q*2-.8)),f'wg{k}_1':min(1,q*3.2)*smooth(q*2-.8)} for q in t];return m
def wingbone(f,k,root,d,L,par=U):
    root=np.array(root,float);d=np.array(d,float);f.chain('wg',k,[root,root+d*L*.42,root+d*L*.92],par);return root
def spikes(W,n,rng,az0=70,span=220,el0=4,el1=66,L=.11,lift=.35,back=-.55,w=.026,up=.35,dark=0,droop=.03):
    """layered back spikes that follow the skull before kicking out"""
    for k in range(n):
        az=az0+span*((k*.618+.1)%1);el=el0+(el1-el0)*((k*.379+.2)%1);p=W.skull(az,el,.006);d=(p-W.c)/np.linalg.norm(p-W.c);l=L*(.8+.5*rng.random());a=math.radians(az);fl=np.array([sin(a)*lift,up*(el/70)-.35*(1-el/70),back*(.4+.6*(1-cos(a))/2)]);fl/=np.linalg.norm(fl)
        W.strand([p-d*.01-fl*.02,p+d*.012+fl*l*.35,p+d*.018+fl*l*.7,p+d*(.014+.02*rng.random())+fl*l*1.08+[0,-droop*rng.random(),0]],w*(.85+.4*rng.random()),.42,n=10,peak=.3,dark=k<dark)
def bangs(W,spec,el0=68,out=.03,d=.46):
    """spec rows: azimuth, half width, length below the hairline, sideways drift"""
    for az,w,L,sx in spec:
        p=W.skull(az*.8,el0,.006);q=W.skull(az*.95,46,out);r=W.skull(az*.95,24,out+.004);W.strand([p,q,r,r+np.array([sx,-L*.5,-.004])],w,d,n=12,peak=.45)
def locks(W,s,n=3,L=.2,az=74,w=.022,out=.018,curl=.01,chain=None,fwd=.01):
    for j in range(n):
        p=W.skull(s*(az+j*11),48,.006);q=W.skull(s*(az+2+j*11),18,out);m=W.strand([p,q,q+[s*curl,-L*.45,fwd],q+[s*curl*.4,-L*(1-.12*j),fwd*1.4-.012*j]],w,.5,n=13)
        if chain is not None:m.chain=chain
def backhair(W,L=.6,n=17,spread=.055,w=.034,wave=.012,chains=5,first=3,az=100,z=-.05,taper=.4,seed=1,el=52,tipdrift=0,rows=2):
    rng=np.random.default_rng(seed)
    for r in range(rows):
        for j in range(n):
            u=(j+.5*r)/(n-1)*2-1;a=180+u*az;p=W.skull(a,el+12*r,.004+.006*r);q=W.skull(a,14,.016+.012*r);l=L*(1-.18*abs(u)**2)*(.9+.2*rng.random());x=u*spread
            m=W.strand([p,q,q+[x*.35,-l*.33,z*.5],q+[x*.75+wave*sin(j*2.1),-l*.68,z*.9-.012*r],q+[x*(1-taper)+wave*sin(j*1.3+1)+tipdrift,-l,z-.01*r]],w*(.85+.35*rng.random()),.4,n=16,peak=.5,dark=r==0 and j%3==0);m.chain=first+min(chains-1,int((u+1)/2*chains))
def stud(f,c=GOLD,y=.028,r=.011):
    return [torus(r,.0024,14,5,c).rot('y',pi/2).move(s*.093,f.b('C_Head')[1]+y,0).bone(H) for s in(1,-1)]
def drop(f,c,stone,y=.02,L=.03):
    o=[]
    for s in(1,-1):
        q=f.b('C_Head')+[s*.096,y,.002];o+=[ball(.0045,8,c).move(*q).bone(H),tube([q,q+[0,-L*.5,0]],.0014,4,2,c,.5,smooth=False).bone(H),gem(.006,.013,.005,stone).move(*(q+[0,-L*.9,0])).bone(H)]
    return o
def epaulette(f,z,c,trim,fringe=None,size=1.):
    sg=1 if z=='L' else -1;p=f.b(z+'_UpperArm')+[-sg*.012,.052,0];W_={f'J_Bip_{z}_Shoulder':.6,f'J_Bip_{z}_UpperArm':.4}
    ol=[(x*size,y*size) for x,y in((-.07,-.034),(.02,-.04),(.055,-.034),(.07,0),(.055,.034),(.02,.04),(-.07,.034))];m=plate(ol,.006,.3,c,1.).rot('x',-pi/2);e=tube([(x,.007,-y) for x,y in ol+ol[:1]],.004,5,smooth=False,c=trim,a=.5);o=[m,e,gem(.014*size,.012,.014*size,trim,.5).move(.03*size,.01,0)]
    if fringe:
        for k in range(13):
            a=(k/12-.5)*pi*.95;q=np.array([.03*size+cos(a)*.042*size,0,sin(a)*.042*size]);o.append(tube([q,q+[.012*cos(a),-.02,.004*sin(a)],q+[.014*cos(a),-.052,.008*sin(a)]],.0042,5,4,fringe,.5))
    j=join(o);j.P=j.P*[sg,1,1];
    if sg<0:j.flip();j.N=None
    j=j.rot('z',-sg*.16).move(*p);j.N=None;j=hard(j,50);j.W=[dict(W_) for _ in j.P];return j
def sleevecuff(f,z,c,trim=GOLD,v=1.72,len_=.22,flare=.035,lining=None,a=1.,nv=10,bell=0,off=.016):
    k=lambda b:b in(f'J_Bip_{z}_LowerArm',f'J_Bip_{z}_Hand')
    m=f.wrap('arm'+z,v,v+len_,off=lambda u,w:off+flare*w**1.3+bell*w*w*max(0,-cos(u*tau)),nu=36,nv=nv,c=c,a=a,t=.005,bones=k)
    if lining:m.C[len(m.P)//2:,:3]=rgb(lining)
    o=[m]
    if trim:
        q=f.wrap('arm'+z,v+len_-.004,v+len_,off=lambda u,w:off+flare+bell*max(0,-cos(u*tau)),nu=36,nv=1,t=0,bones=k);e=tube(q.P[37:74],.0038,6,smooth=False,c=trim,a=.5);f.skin(e,only=k);o.append(e)
        q=f.wrap('arm'+z,v,v+.01,off=off+.003,nu=36,nv=1,t=0,bones=k);e=tube(q.P[:37],.0032,6,smooth=False,c=trim,a=.5);f.skin(e,only=k);o.append(e)
    return o
def bellsleeve(f,z,c,trim,v0=1.0,L=.42,open_=.1,lining=None,cols=4,first=20,hang=.16):
    """wide hanging sleeve with its own springs"""
    sg=1 if z=='L' else -1;k=lambda b:b in(f'J_Bip_{z}_LowerArm',f'J_Bip_{z}_UpperArm')
    base_=f.wrap('arm'+z,v0,v0+.9,off=.012,nu=36,nv=14,t=0,bones=k);G=base_.P.reshape(15,37,3)
    P=[]
    for j in range(15):
        v=j/14;ax=f.arm(z,v0+.9*v)
        for i in range(37):
            d=G[j,i]-ax;th=i/36*tau;dn=max(0,-cos(th));P.append(ax+d*(1+v**1.3*open_*9)+np.array([0,-hang*(v**1.8)*dn,-.02*v*dn]))
    m=M(P,base_.F,base_.UV);m.normals();f.skin(m,only=k);m.color(c);m=thick(m,.004)
    if lining:m.C[len(m.P)//2:,:3]=rgb(lining)
    o=[m]
    if trim:
        e=tube(np.array(P[-37:]),.0048,6,smooth=False,c=trim,a=.5);f.skin(e,only=k);o.append(e);e=tube(np.array(P[-37*3:-37*2])*1.0,.0026,5,smooth=False,c=trim,a=.5);f.skin(e,only=k);o.append(e)
    return o
def stockings(f,c,upto=.42,trim=None,off=.0035,a=1.):
    m=f.shell(lambda P,m:(f.region(m,'UpperLeg|LowerLeg|Foot|Toe')>.5)&(P[:,1]<f.leg('L',upto-.05)[1]+.05),off,c,a);m=clip(m,lambda P,_:f.leg('L',upto)[1]-P[:,1]);o=[m]
    if trim:
        for z in 'LR':o.append(f.wrap('leg'+z,upto-.015,upto+.03,off=.008,nu=30,nv=2,c=trim,a=1.,t=.004,bones=lambda b:b==f'J_Bip_{z}_UpperLeg'))
    f.cover(lambda P,b:(P[:,1]<f.leg('L',upto)[1]-.03)&(P[:,1]>.0));return o
def shorts(f,c,to=.3):
    m=f.shell(lambda P,m:(P[:,1]<f.y(.24))&(P[:,1]>f.leg('L',to+.15)[1])&(np.abs(P[:,0])<.2),.006,c);m=clip(m,lambda P,_:np.minimum(P[:,1]-f.leg('L',to)[1],f.y(.2)-P[:,1]));f.cover(lambda P,b:(P[:,1]<f.y(.14))&(P[:,1]>f.leg('L',to)[1]+.03)&(np.abs(P[:,0])<.2));return m
def corset(f,c,trim,h0=.14,h1=.56,ref=None,point=.06,lace=None,a=.75,off=.012):
    o=[f.wrap('torso',lambda u:h0-point*max(0,cos(u*tau))**4,lambda u:h1+.035*max(0,cos(u*tau))**2*(0 if f.sex=='m' else 1)-.03*max(0,-cos(u*tau)),off=off,nu=60,nv=10,c=c,a=a,t=.004,ref=ref)]
    for fn in(lambda u:h0-point*max(0,cos(u*tau))**4,lambda u:h1+.035*max(0,cos(u*tau))**2*(0 if f.sex=='m' else 1)-.03*max(0,-cos(u*tau))):o.append(f.wrap('torso',lambda u:fn(u)-.009,lambda u:fn(u)+.009,off=off+.003,nu=60,nv=1,c=trim,a=.5,t=.004,ref=ref))
    for s in(1,-1):
        for an in(26,52):o.append(piping(f,[(h0+.02,s*an*.8),((h0+h1)/2,s*an*.86),(h1-.01,s*an)],.0024,mix(c,'#ffffff',.25),.75,ref,off+.004))
    if lace:
        for j in range(5):
            a_=h0+.05+(h1-h0-.1)*j/5;b_=h0+.05+(h1-h0-.1)*(j+1)/5;o+=[piping(f,[(a_,-9),(b_,9)],.003,lace,1.,ref,off+.004,seg=6),piping(f,[(a_,9),(b_,-9)],.003,lace,1.,ref,off+.004,seg=6)]
    return o
def sigilclasp(f,i,c,stone,h=.9,ref=None,size=.062):
    return [f.attach(join(torus(size*.5,size*.08,28,6,c,.5),emblem(i,size*.92,c),plate([(cos(t)*size*.47,sin(t)*size*.47) for t in np.linspace(0,tau,24,False)],.003,.2,stone,.75).move(0,0,-.004)),'torso',h,0,.022,ref=ref)]

# ---- headgear -------------------------------------------------------
def hood(f,W,c,lining,trim,tip=.09,size=1.):
    """pointed cowl, open at the face and falling to the shoulders"""
    c0=W.c+[0,-.004,-.006];ph0=math.radians(56)
    def fn(u,v):
        t=u*tau;ph=ph0+(pi-ph0)*v;x=sin(ph)*cos(t);y=sin(ph)*sin(t);z=cos(ph);dn=max(0,-sin(t));up=max(0,sin(t));bk=max(0,-z)
        return c0+np.array([x*.142*(1+.16*dn*v),y*(.158+.075*dn)+tip*.55*bk**3*(1-v)**.3-.02*dn*bk,z*.155-tip*bk**6+.02*up*(1-v)**2])*size
    m=grid(48,18,fn,closed=True)
    if (m.normals()*(m.P-c0)).sum()<0:m.flip()
    m.color(c);m.UV[:]=.515;o=thick(m,.007);o.C[len(o.P)//2:,:3]=rgb(lining)
    r=tube([fn(k/64,0) for k in range(65)],.0065,6,smooth=False,c=trim,a=.5);return [o.bone(H),r.bone(H)]
def dome(W,c,low,out=.024,a=.5,nu=48,nv=12,t=.006,az0=-180,az1=180):
    """shell over the skull; low(az) gives the lower edge in degrees of elevation"""
    def fn(u,v):az=az0+(az1-az0)*u;e=low(az);return W.skull(az,e+(89.5-e)*v,out)
    m=grid(nu,nv,fn)
    if (m.normals()*(m.P-W.c)).sum()<0:m.flip()
    m.color(c,a);m.UV[:]=.515;return thick(m,t).bone(H),fn
def beard(f,W,c,L=.05,n=19,span=78,w=.017,rows=2,chin=1.5):
    """strands rooted on the jaw line"""
    hd=f.b('C_Head');face=join(*[m.copy() for k,m in f.o.items() if 'Face' in k and 'Eye' not in k][:1]) if any('Face' in k for k in f.o) else f.body
    for r in range(rows):
        az=np.radians(np.linspace(-span,span,n)+(r%2)*span/n);o=hd+np.array([0,.012-.01*r,.012]);D=np.stack([np.sin(az),0*az-.42-.12*r,np.cos(az)],1);D/=np.linalg.norm(D,axis=1)[:,None]
        d=np.fmax(np.nan_to_num(rays(np.tile(o,(n,1)),D,face),nan=0),np.nan_to_num(rays(np.tile(o,(n,1)),D,f.body),nan=0));d=np.where(d<.02,.07,d);d=np.minimum(d,.13)
        for k in range(n):
            p=o+D[k]*(d[k]-.002);u=min(1,abs(az[k])/math.radians(span));l=L*(chin*(1-u)**1.5+.45);q=np.array([-p[0]*.25*(1-u),-l,.012*(1-u)])
            m=W.strand([p+[0,.006,-.004],p+D[k]*.007+q*.4,p+q],w,.55,n=7,peak=.3,c=c);m.capm=True;m.bone(H)
