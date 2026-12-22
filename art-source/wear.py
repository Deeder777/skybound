# Garment, hair and face builders on top of the CC0 anatomy
from kernel import *
import pickle,os
from PIL import ImageDraw,ImageFilter,ImageChops
BETA='/home/claude/tools/view/beta/'
_cache={}
def base(name):
    if name in _cache:return _cache[name]
    f=f'/tmp/{name}.pkl'
    if os.path.exists(f):d=pickle.load(open(f,'rb'))
    else:
        o,b,im=read(BETA+name+'.vrm');names=set()
        d=(o,b);pickle.dump(d,open(f,'wb'))
    d=(d[0],d[1],read_images(BETA+name+'.vrm'));_cache[name]=d;return d
def read_images(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
    def get(nm):
        for im in j['images']:
            if im.get('name')==nm:v=j['bufferViews'][im['bufferView']];s=o+v.get('byteOffset',0);return Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGBA')
        raise KeyError(nm)
    return get
def pick(o,s):return next(v for k,v in o.items() if s in k)
def rays(O,D,m):
    """farthest hit distance of each ray with the mesh"""
    a=m.P[m.F[:,0]];e1=m.P[m.F[:,1]]-a;e2=m.P[m.F[:,2]]-a;out=np.full(len(O),np.nan)
    for i,(o,d) in enumerate(zip(O,D)):
        h=np.cross(d,e2);det=np.einsum('ij,ij->i',e1,h);ok=np.abs(det)>1e-12;inv=np.where(ok,1/np.where(ok,det,1),0)
        s=o-a;u=np.einsum('ij,ij->i',s,h)*inv;q=np.cross(s,e1);v=(q@d)*inv;t=np.einsum('ij,ij->i',e2,q)*inv
        g=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6)&(t>1e-4)
        if g.any():out[i]=t[g].max()
    return out
class Figure:
    """One hero's anatomy: deformed base body, landmarks and builders"""
    def __init__(s,sex,shape=None):
        s.sex=sex;src='HairSample_Female' if sex=='f' else 'HairSample_Male';s.o,s.bones,s.img=base(src)
        s.o={k:v.copy() for k,v in s.o.items()};s.bones={k:v for k,v in s.bones.items() if 'Hair' not in k and 'J_Sec' not in k and k.startswith('J_') or k=='Root'}
        s.bones={k:(p if p in s.bones else None,x) for k,(p,x) in s.bones.items()}
        s.fam=set(s.bones);s.b=lambda n:s.bones['J_Bip_'+n][1]
        for m in s.o.values():
            m.W=[s.clean(w) for w in m.W]
        s.body=pick(s.o,'Body_00');s.body.N=None
        for k,v in (shape or {}).items():getattr(s,'shape_'+k)(v)
        s.skin=Skin(s.body);s.parts=[];s.aw=[];s.glow=[];s.hair=[];s.awhair=[];s.covered=[]
        s.y0=s.b('L_UpperLeg')[1];s.y1=s.b('C_Neck')[1];s.sub={}
    def clean(s,w):
        q={}
        for b,v in w.items():
            c=b
            if c not in s.bones:
                c='J_Bip_C_Head' if 'Hair' in b else 'J_Bip_C_UpperChest' if 'Bust' in b else 'J_Bip_C_Hips' if 'Skirt' in b else ('J_Bip_L_LowerArm' if '_L_' in b else 'J_Bip_R_LowerArm') if 'Sleeve' in b else 'J_Bip_C_Hips'
            q[c]=q.get(c,0)+v
        return q
    def meshes(s):return list(s.o.values())
    def radial(s,A,B,f,sel):
        A,B=np.array(A,float),np.array(B,float);d=B-A;L=d@d
        for m in s.meshes():
            t=(m.P-A)@d/L;c=A+np.clip(t,0,1)[:,None]*d;w=np.array([sum(v for b,v in q.items() if sel(b)) for q in m.W]);k=(f(np.clip(t,0,1)) if callable(f) else f)
            m.P=c+(m.P-c)*(1+(k-1)*w)[:,None] if True else 0
            m.P+=0
    def shape_arms(s,k):
        for z in 'LR':
            s.radial(s.b(z+'_UpperArm'),s.b(z+'_LowerArm'),lambda t:1+(k-1)*np.sin(np.clip(t*.95+.1,0,1)*np.pi)**.7,lambda b:z+'_UpperArm' in b)
            s.radial(s.b(z+'_LowerArm'),s.b(z+'_Hand'),lambda t:1+(k-1)*.9*np.sin(np.clip(.2+t*.75,0,1)*np.pi)**.8,lambda b:z+'_LowerArm' in b)
    def shape_torso(s,k):
        kx,kz=k;c=s.b('C_Chest');y0=s.b('C_Hips')[1];y1=s.b('C_Neck')[1]
        for m in s.meshes():
            w=np.array([sum(v for b,v in q.items() if any(x in b for x in('Chest','Spine','Bust'))) for q in m.W]);t=np.clip((m.P[:,1]-y0)/(y1-y0),0,1);g=np.sin(np.clip(t*1.05,0,1)*np.pi*.8)**1.2*w
            m.P[:,0]*=1+(kx-1)*g;m.P[:,2]=(m.P[:,2]-c[2])*(1+(kz-1)*g)+c[2]
    def shape_bust(s,k):
        y=s.b('C_UpperChest')[1]-.02
        for m in s.meshes():
            g=np.exp(-((m.P[:,1]-y)/.075)**2)*(np.abs(m.P[:,0])<.16)*np.clip(m.P[:,2]/.05,0,1);m.P[:,2]=m.P[:,2]*(1-g*(1-k))
    def shape_figure(s,k):
        """adult bust built as two separate rounded volumes: long slope above, rounder underneath. k is the depth in metres"""
        c=s.b('C_UpperChest');y=c[1]-.032
        for m in s.meshes():
            w=np.array([sum(v for b,v in q.items() if any(x in b for x in('Chest','Bust','Spine'))) for q in m.W])
            dy=m.P[:,1]-y;ax=np.abs(m.P[:,0]);dx=ax-.058
            r2=(dx/np.where(dx>0,.066,.056))**2+(dy/np.where(dy>0,.098,.058))**2
            g=np.clip(1-r2,0,1)**.8*np.clip((m.P[:,2]-.0)/.04,0,1)*np.clip(w*1.3,0,1)
            m.P[:,2]+=k*g;m.P[:,0]+=np.sign(m.P[:,0])*k*.18*g*np.clip(dx/.05,-.3,1)
    def shape_hips(s,k):
        """wider hips and fuller upper thighs, kept off the waist"""
        y=s.b('C_Hips')[1]-.04;c=s.b('C_Hips')
        for m in s.meshes():
            w=np.array([sum(v for b,v in q.items() if any(x in b for x in('Hips','UpperLeg','Spine'))) for q in m.W]);g=np.exp(-((m.P[:,1]-y)/.11)**2)*np.clip(w,0,1)
            m.P[:,0]=c[0]+(m.P[:,0]-c[0])*(1+(k-1)*g);m.P[:,2]=c[2]+(m.P[:,2]-c[2])*(1+(k-1)*.55*g)
    def shape_waist(s,k):
        """narrower waist between ribs and hips"""
        y=(s.b('C_Spine')[1]+s.b('C_Hips')[1])/2+.03;c=s.b('C_Spine')
        for m in s.meshes():
            w=np.array([sum(v for b,v in q.items() if any(x in b for x in('Spine','Hips','Chest'))) for q in m.W]);g=np.exp(-((m.P[:,1]-y)/.06)**2)*np.clip(w,0,1)
            m.P[:,0]=c[0]+(m.P[:,0]-c[0])*(1+(k-1)*g);m.P[:,2]=c[2]+(m.P[:,2]-c[2])*(1+(k-1)*.6*g)
    def shape_legs(s,k):
        for z in 'LR':s.radial(s.b(z+'_UpperLeg'),s.b(z+'_Foot'),k,lambda b:z+'_UpperLeg' in b or z+'_LowerLeg' in b)
    def shape_head(s,k):
        c=s.b('C_Head')
        for m in s.meshes():
            w=np.array([q.get('J_Bip_C_Head',0)+q.get('J_Adj_L_FaceEye',0)+q.get('J_Adj_R_FaceEye',0) for q in m.W])[:,None];m.P=c+(m.P-c)*(1+(k-1)*w)
            for x in m.morph:m.morph[x]=m.morph[x]*k
        for z in 'LR':p,x=s.bones['J_Adj_%s_FaceEye'%z];s.bones['J_Adj_%s_FaceEye'%z]=(p,c+(x-c)*k)
    def shape_jaw(s,k):
        """narrow or widen the jaw, kept off the eyes"""
        c=s.b('C_Head')
        for n,m in s.o.items():
            if not any(x in n for x in('Face','Eye','Body')):continue
            w=np.array([q.get('J_Bip_C_Head',0) for q in m.W]);g=np.clip((c[1]+.055-m.P[:,1])/.05,0,1)*w;m.P[:,0]*=1+(k-1)*g
    def shape_chin(s,d):
        c=s.b('C_Head')
        for n,m in s.o.items():
            if not any(x in n for x in('Face','Body')):continue
            w=np.array([q.get('J_Bip_C_Head',0) for q in m.W]);g=np.clip((c[1]+.02-m.P[:,1])/.03,0,1)*np.clip(m.P[:,2]/.05,0,1)*w;m.P[:,1]-=d*g
    # landmarks ------------------------------------------------------
    def y(s,h):return s.y0+(s.y1-s.y0)*h
    def arm(s,z,t):
        a,b,c=s.b(z+'_UpperArm'),s.b(z+'_LowerArm'),s.b(z+'_Hand');return a+(b-a)*t if t<1 else b+(c-b)*(t-1)
    def leg(s,z,t):
        a,b,c=s.b(z+'_UpperLeg'),s.b(z+'_LowerLeg'),s.b(z+'_Foot');return a+(b-a)*t if t<1 else b+(c-b)*(t-1)
    def region(s,m,pat):
        import re;r=re.compile(pat);return np.array([sum(v for b,v in q.items() if r.search(b)) for q in m.W])
    def ref(s,kind):
        if kind in s.sub:return s.sub[kind]
        b=s.body
        if kind=='torso':m=b.where(s.region(b,'Hips|Spine|Chest|Neck|UpperLeg|Shoulder')>.5);m=m.where(np.abs(m.P[:,0])<(.17 if s.sex=='f' else .2))
        elif kind.startswith('arm'):m=b.where(s.region(b,kind[3]+'_(UpperArm|LowerArm|Hand|Shoulder)$')>.4)
        elif kind.startswith('leg'):m=b.where(s.region(b,kind[3]+'_(UpperLeg|LowerLeg|Foot|Toe)')>.35)
        elif kind=='head':m=b.where(b.P[:,1]>s.b('C_Head')[1]-.01)
        s.sub[kind]=m;return m
    # surface wrapping ----------------------------------------------
    def wrap(s,kind,v0,v1,a0=0,a1=360,off=.008,nu=40,nv=10,c='#ffffff',a=1.,t=.004,ref=None,fn=None,smooth=1,weld=True,w=None,bones=None):
        """sheet over a limb or the torso. v in landmark units, angles in degrees (0 front/up, 90 toward the character's left)"""
        m=ref or s.ref(kind)
        if ref is not None and kind=='torso':
            if not hasattr(ref,'trunk'):
                q_=s.region(ref,'UpperArm|LowerArm|Hand')<.5;ref.trunk=ref.where(q_&(np.abs(ref.P[:,0])<s.b('L_UpperArm')[0]+.035))
            m=ref.trunk
        z=kind[3] if kind[:3] in('arm','leg') else None;O=[];D=[];full=a1-a0>=359.9;UV=[]
        off_=off if callable(off) else(lambda u,v:off)
        for j in range(nv+1):
            v=j/nv;h=v0+(v1-v0)*v if not callable(v0) else None
            for i in range(nu+1):
                u=i/nu;hh=h if h is not None else v0(u)+(v1(u)-v0(u))*v
                th=math.radians(a0+(a1-a0)*u)
                if kind=='torso':o=np.array([0,s.y(hh),s.cz(hh)]);d=np.array([math.sin(th),0,math.cos(th)])
                elif kind[:3]=='arm':o=s.arm(z,hh);sg=1 if z=='L' else -1;d=np.array([0,math.cos(th),math.sin(th)])
                else:o=s.leg(z,hh);d=np.array([math.sin(th),0,math.cos(th)])
                O.append(o);D.append(d);UV.append((u,v))
        O,D=np.array(O),np.array(D);r=rays(O,D,m).reshape(nv+1,nu+1)
        for j in range(nv+1):
            q=r[j];bad=np.isnan(q)
            if bad.all():r[j]=r[j-1] if j else .08
            elif bad.any():q[bad]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),q[~bad])
        for _ in range(smooth):
            if full:e=np.concatenate([r[:,-2:-1],r,r[:,1:2]],1)
            else:e=np.pad(r,((0,0),(1,1)),'edge')
            r=.25*e[:,:-2]+.5*e[:,1:-1]+.25*e[:,2:]
            if nv>1:e=np.pad(r,((1,1),(0,0)),'edge');r=.25*e[:-2]+.5*e[1:-1]+.25*e[2:]
        if full:r[:,-1]=r[:,0]
        G=np.array([[off_(i/nu,j/nv) for i in range(nu+1)] for j in range(nv+1)]);P=O+D*(r+G).reshape(-1)[:,None]
        if fn:P=np.array([fn(p,u,v) for p,(u,v) in zip(P,UV)])
        F=[]
        for j in range(nv):
            for i in range(nu):x=j*(nu+1)+i;F+=[(x,x+nu+1,x+1),(x+1,x+nu+1,x+nu+2)]
        o=M(P,F,UV)
        # orientation
        Nn=o.normals();
        if (Nn*D).sum()<0:o.flip()
        o.UV=np.tile([[.515,.515]],(len(P),1))+np.array(UV)*0;o.uv=np.array(UV)
        if w:o.W=[w] *0 or [dict(w) for _ in P]
        else:s.skin(o,only=bones)
        o.color(c,a)
        if t:o=thick(o,t)
        return o
    def cz(s,h):
        ys=np.linspace(-.35,1.12,24)
        if not hasattr(s,'_cz'):
            m=s.ref('torso');s._cz=[]
            for q in ys:
                k=np.abs(m.P[:,1]-s.y(q))<.03;p=m.P[k];s._cz.append((p[:,2].min()+p[:,2].max())/2 if len(p) else (s._cz[-1] if s._cz else 0))
        return float(np.interp(h,ys,s._cz))
    def shell(s,fm,off=.004,c='#ffffff',a=1.,sub=0,src=None,fold=None):
        """offset copy of anatomy. fm(P,m)->vertex mask"""
        m=(src or s.body).copy();m.N=None;m=m.where(fm(m.P,m));N=m.normals();m.P=m.P+N*off;m.UV[:]=.515
        if sub:m=subdivide(m,sub)
        if fold:N=m.normals();m.P=m.P+N*np.array([fold(p) for p in m.P])[:,None]
        return m.color(c,a)
    def add(s,*m):
        m=[x for x in flat(m) if x is not None];s.parts+=m;return m[0] if m else None
    def cover(s,f):s.covered.append(f)
    # spring sheets ---------------------------------------------------
    def chain(s,pre,col,pts,parent):
        for r,p in enumerate(pts):s.bones[f'{pre}{col}_{r}']=(parent if r==0 else f'{pre}{col}_{r-1}',np.array(p,float))
    def sheet(s,pre,fn,nu,nv,cols,rows,parent,c,a=1.,t=.004,closed=False,first=0,anchor=.12,base_w=None,trim=None,uv=None):
        """cloth sheet fn(u,v) driven by a grid of spring chains"""
        for k in range(cols):
            u=k/cols if closed else (k/(cols-1) if cols>1 else .5)
            s.chain(pre,first+k,[fn(u,r/rows) for r in range(rows+1)],parent)
        m=grid(nu,nv,fn);uvs=m.UV.copy();W=[]
        for u,v in uvs:
            q={};x=u*cols if closed else u*(cols-1);k0=int(math.floor(x));fx=x-k0
            fx=fx*fx*(3-2*fx)
            for k,wk in((k0,1-fx),(k0+1,fx)):
                k=k%cols if closed else min(k,cols-1)
                if wk<=0:continue
                y=v*rows-.5;r0=int(math.floor(y));fy=y-r0
                for r,wr in((r0,1-fy),(r0+1,fy)):
                    r=max(0,min(rows-1,r));n=f'{pre}{first+k}_{r}';q[n]=q.get(n,0)+wk*wr
            g=max(0,1-v/anchor) if anchor else 0
            if g>0:q={b:w*(1-g) for b,w in q.items()};q[parent]=q.get(parent,0)+g
            W.append(q)
        m.W=W;m.UV=np.tile([[.515,.515]],(len(W),1)) if uv is None else uv(uvs);m.color(c,a)
        if callable(trim):
            for i,(u,v) in enumerate(uvs):
                t_=trim(u,v)
                if t_:m.C[i]=[*rgb(t_[0]),t_[1]]
        m.uv=uvs
        return (thick(m,t) if t else m)
    def edge(s,pre,fn,path,r,c,a,cols,rows,parent,closed=False,first=0,n=5,seg=40,anchor=.12):
        """piping along a path on a sheet, weighted like the sheet"""
        q=np.array([path(i/seg) for i in range(seg+1)]);p=np.array([fn(u,v) for u,v in q]);m=tube(p,r,n,smooth=False,c=c,a=a)
        g=s.sheetw(pre,q,cols,rows,parent,closed,first,anchor);k=len(q)*(n+1)
        m.W=[dict(g[min(i//(n+1),seg)]) if i<k else dict(g[0 if i==k else -1]) for i in range(len(m.P))];return m
    def sheetw(s,pre,uvs,cols,rows,parent,closed,first,anchor):
        W=[]
        for u,v in uvs:
            q={};x=u*cols if closed else u*(cols-1);k0=int(math.floor(x));fx=x-k0;fx=fx*fx*(3-2*fx)
            for k,wk in((k0,1-fx),(k0+1,fx)):
                k=k%cols if closed else max(0,min(k,cols-1))
                if wk<=0:continue
                y=v*rows-.5;r0=int(math.floor(y));fy=y-r0
                for r,wr in((r0,1-fy),(r0+1,fy)):r=max(0,min(rows-1,r));n=f'{pre}{first+k}_{r}';q[n]=q.get(n,0)+wk*wr
            g=max(0,1-v/anchor) if anchor else 0
            if g>0:q={b:w*(1-g) for b,w in q.items()};q[parent]=q.get(parent,0)+g
            W.append(q)
        return W
    def attach(s,m,kind,v,ang,out=0,roll=0,tilt=0,bone=None,ref=None,scale=1):
        """place a prop (modelled facing +Z, up +Y) on the body surface"""
        r=s.wrap(kind,v-.02,v+.02,ang-6,ang+6,off=0,nu=2,nv=2,t=0,ref=ref);p=r.P[4];n=r.normals()[4]
        up=np.array([0,1.,0]) if kind!='arm' else np.array([1.,0,0])
        if kind[:3]=='arm':up=np.array([1. if kind[3]=='L' else -1.,0,0])
        x=np.cross(up,n);x/=np.linalg.norm(x);y=np.cross(n,x);Q=np.stack([x,y,n],1)@R('z',roll)@R('x',tilt)
        q=m.copy();q.P=q.P*scale@Q.T+p+n*out
        if q.N is not None:q.N=q.N@Q.T
        if bone:q.bone(bone)
        else:q.W=[dict(r.W[4]) for _ in q.P]
        return q
# ---------------------------------------------------------------- hair
class Wig:
    """Clumped anime hair. Strands are creased ribbons with sharp tips, rigged to spring chains by azimuth"""
    def __init__(s,f,col,dark,light,tip=None):s.f=f;s.col=col;s.dark=dark;s.light=light;s.tip=tip;s.m=[];s.c=f.b('C_Head')+np.array([0,.107 if f.sex=='f' else .118,.0]);s.r=.108
    def skull(s,az,el,out=0):
        """point on the skull. az 0 front, 90 left; el 90 crown"""
        a,e=math.radians(az),math.radians(el);rx,ry,rz=.1,.112,.114
        return s.c+np.array([math.sin(a)*math.cos(e)*(rx+out),math.sin(e)*(ry+out),math.cos(a)*math.cos(e)*(rz+out)-.012])
    def strand(s,pts,w,d=.4,c=None,n=14,twist=0,crease=.55,tip=.0,root=.55,peak=.35,dark=False,up=None,awk=False,tipc=None):
        p=curve(pts,n);T,X,Z=frames(p);ctr=s.c
        P=[];UV=[];C=[];K=7
        base_c=np.array(rgb(c or s.col));tc=np.array(rgb(tipc or s.tip or c or s.col));dk=np.array(rgb(s.dark))
        prof=[(-1,0),(-.6,.55),(0,1),(.6,.55),(1,0),(.5,-.35),(-.5,-.35)]
        for i,q in enumerate(p):
            t=i/n;o=q-ctr;o=o-T[i]*(o@T[i]);l=np.linalg.norm(o);z=o/l if l>1e-4 else Z[i]
            if up is not None:z=np.array(up,float);z-=T[i]*(z@T[i]);z/=np.linalg.norm(z)+1e-9
            x=np.cross(T[i],z);tw=twist*t;x,z=x*math.cos(tw)+z*math.sin(tw),z*math.cos(tw)-x*math.sin(tw)
            k=(root+(1-root)*math.sin(min(1,t/peak)*math.pi/2)) if t<peak else (1-((t-peak)/(1-peak))**1.7)*(1-tip)+tip
            k=max(k,.012)
            for (a,b) in prof:
                P.append(q+x*a*w*k+z*b*w*d*k);UV.append((.5+a*.46,t));g=np.clip((t-.45)/.55,0,1);cc=base_c*(1-g)+tc*g
                if dark:cc=cc*.55+dk*.45
                if b<0:cc=cc*.45+dk*.55
                cc=cc*(1-.22*max(0,1-t*6)) ;C.append([*cc,1])
        F=[]
        for i in range(n):
            for k in range(K):a=i*K+k;b=i*K+(k+1)%K;F+=[(a,b,a+K),(b,b+K,a+K)]
        m=fixout(M(P,F,UV,C));m.len=np.repeat(np.linspace(0,1,n+1),K);m.tipaz=math.degrees(math.atan2(p[-1][0]-ctr[0],p[-1][2]-ctr[2]));m.tipy=p[-1][1];m.p=p
        # crease-aware normals: lift ridge, keep sides smooth
        s.m.append(m);return m
    def cap(s,c=None,low=-8,out=.004,front=34):
        """under-layer that closes the scalp"""
        n=40;r=14;P=[];C=[]
        for j in range(r+1):
            for i in range(n+1):
                az=i/n*360;a=(az+180)%360-180;lo=low if abs(a)>75 else low+(front-low)*(1-abs(a)/75)**.6;el=90+(lo-90)*j/r;P.append(s.skull(az,el,out));C.append([*(np.array(rgb(c or s.dark))),1])
        F=[]
        for j in range(r):
            for i in range(n):a=j*(n+1)+i;F+=[(a,a+n+1,a+1),(a+1,a+n+1,a+n+2)]
        m=fixout(M(P,F,np.tile([[.5,.1]],(len(P),1)),C));m.bone('J_Bip_C_Head');m.capm=True;s.m.append(m);return m
    def rig(s,pre='hr',groups=8,rows=4,stiff=.055):
        """spring chains: one per azimuth group, sized to the longest strand in it"""
        f=s.f;G={}
        for m in s.m:
            if hasattr(m,'capm'):continue
            L=np.linalg.norm(np.diff(m.p,axis=0),axis=1).sum();drop=s.c[1]-m.tipy
            m.L=L
            if L<.12:m.bone('J_Bip_C_Head');m.g=None;continue
            g=int(((m.tipaz+360+180/groups)%360)/(360/groups)) if not hasattr(m,'chain') else m.chain;m.g=g;G.setdefault(g,[]).append(m)
        for g,ms in G.items():
            lead=max(ms,key=lambda m:m.L);R_=max(1,min(rows,int(lead.L/.13)));p=lead.p
            ctr=np.mean([curve(m.p,12)[...] for m in ms],0) if len(ms)>1 and False else curve(p,12)
            # start the chain after the strand leaves the skull
            pts=[ctr[int(round((.22+.78*r/R_)*12))] for r in range(R_+1)];f.chain(pre,g,pts,'J_Bip_C_Head')
            for m in ms:
                W=[]
                for t in m.len:
                    tt=t*m.L/lead.L;y=(tt-.22)/.78*R_-.5
                    if y<-.5:W.append({'J_Bip_C_Head':1.});continue
                    r0=math.floor(y);fr=y-r0;q={}
                    for r,w in((r0,1-fr),(r0+1,fr)):
                        n='J_Bip_C_Head' if r<0 else f'{pre}{g}_{min(r,R_-1)}';q[n]=q.get(n,0)+w
                    W.append(q)
                m.W=W
        return join(s.m)
def vroid_hair(f,name,tint,dark,tip=None,sel=None,xf=None,groups=8,rows=3,pre='hr',rig=True):
    """restyle CC0 strand topology: recoloured, reshaped and re-rigged"""
    o,b,_=base(name);head=b['J_Bip_C_Head'][1];ms=[v for k,v in o.items() if '_HAIR' in k and 'HairBack' not in k and not(name=='HairSample_Female' and k.endswith('02'))];W=Wig(f,tint,dark,tint,tip);t_=f.b('C_Head');out=[]
    sc={'f':1,'m':1.04}[f.sex]/{True:1.04,False:1}[name in('HairSample_Male','Sakurada_Fumiriya')]
    for m in ms:
        m=m.copy();m.N=None;m.P=(m.P-head)*sc;n,l=components(m)
        for i in range(n):
            q=m.where(l==i)
            if sel and not sel(q.P,q):continue
            if xf:q.P=xf(q.P)
            q.P=q.P+t_;out.append(q)
    for q in out:
        ytop=q.P[:,1].max();ybot=q.P[:,1].min();d=(ytop-q.P[:,1]);t=np.clip(d/.5,0,1);base_c=np.array(rgb(tint));tc=np.array(rgb(tip or tint));dk=np.array(rgb(dark))
        s=np.clip((ytop-q.P[:,1])/(ytop-ybot+1e-5),0,1);g=np.clip((s-.4)/.6,0,1)[:,None]*(1 if ytop-ybot>.1 else .4);q.C=np.hstack([base_c*(1-g)+tc*g,np.ones((len(q.P),1))])
        ctr=q.P.mean(0)-W.c;q.tip=q.P[q.P[:,1].argmin()];az=math.degrees(math.atan2(q.tip[0]-W.c[0],q.tip[2]-W.c[2]));q.L=ytop-ybot;q.g=int(((az+360+180/groups)%360)/(360/groups));q.top=ytop;q.low=ybot
    if not rig:
        return out
    G={}
    for q in out:
        if q.L>.17 or q.low<t_[1]-.02:G.setdefault(q.g,[]).append(q)
        else:q.bone('J_Bip_C_Head')
    for g,qs in G.items():
        lead=min(qs,key=lambda q:q.low);y0=t_[1]+.1;y1=lead.low;R_=max(1,min(rows,int((y0-y1)/.11)));pts=[]
        for r in range(R_+1):
            y=y0+(y1-y0)*r/R_;near=lead.P[np.argsort(abs(lead.P[:,1]-y))[:8]].mean(0);pts.append(near)
        f.chain(pre,g,pts,'J_Bip_C_Head')
        for q in qs:
            W=[]
            for p in q.P:
                y=(y0-p[1])/(y0-y1)*R_-.5
                if y<-.5:W.append({'J_Bip_C_Head':1.});continue
                r0=math.floor(y);fr=y-r0;w={}
                for r,k in((r0,1-fr),(r0+1,fr)):n='J_Bip_C_Head' if r<0 else f'{pre}{g}_{min(r,R_-1)}';w[n]=w.get(n,0)+k
                W.append(w)
            q.W=W
    return join(out)
