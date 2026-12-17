# Skybound asset kernel: VRM reading, mesh ops, skinning helpers, GLB writing. glTF space, +Y up, characters face +Z.
import json,struct,io,math
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class M:
    """Triangle mesh with named-bone skinning. C alpha: 1 cloth, .75 leather, .5 metal, .25 gem, 0 glow"""
    def __init__(s,P,F,UV=None,C=None,W=None,N=None,morph=None):
        s.P=np.asarray(P,float).reshape(-1,3);s.F=np.asarray(F,int).reshape(-1,3);n=len(s.P)
        s.UV=np.zeros((n,2)) if UV is None else np.asarray(UV,float)
        s.C=np.ones((n,4)) if C is None else np.broadcast_to(np.asarray(C,float),(n,4)).copy()
        s.W=W if W is not None else [{} for _ in range(n)]
        s.N=N;s.morph=morph or {}
    def copy(s):return M(s.P.copy(),s.F.copy(),s.UV.copy(),s.C.copy(),[dict(w) for w in s.W],None if s.N is None else s.N.copy(),{k:v.copy() for k,v in s.morph.items()})
    def keep(s,fm):
        F=s.F[fm];u,inv=np.unique(F,return_inverse=True)
        return M(s.P[u],inv.reshape(-1,3),s.UV[u],s.C[u],[dict(s.W[i]) for i in u],None if s.N is None else s.N[u],{k:v[u] for k,v in s.morph.items()})
    def where(s,vm):return s.keep(vm[s.F].all(1))
    def color(s,c,a=1.):s.C=np.broadcast_to(np.array([*rgb(c),a]),(len(s.P),4)).copy();return s
    def bone(s,b):s.W=[{b:1.} for _ in s.P];return s
    def move(s,x=0,y=0,z=0):s.P=s.P+[x,y,z];return s
    def scale(s,x,y=None,z=None):
        y=x if y is None else y;z=x if z is None else z;s.P=s.P*[x,y,z]
        if x*y*z<0:s.F=s.F[:,::-1]
        return s
    def rot(s,ax,a):s.P=s.P@R(ax,a).T;return s
    def mat(s,Q,o=(0,0,0)):s.P=s.P@np.asarray(Q).T+np.asarray(o);return s
    def flip(s):s.F=s.F[:,::-1];return s
    def mirror(s):
        m=s.copy();m.scale(-1,1,1)
        m.W=[{swap(b):w for b,w in d.items()} for d in m.W];return m
    def normals(s,merge=True):
        a,b,c=s.P[s.F[:,0]],s.P[s.F[:,1]],s.P[s.F[:,2]];f=np.cross(b-a,c-a)
        if merge:_,idx=np.unique(np.round(s.P,5),axis=0,return_inverse=True);idx=idx.reshape(-1)
        else:idx=np.arange(len(s.P))
        n=np.zeros((idx.max()+1,3))
        for k in range(3):np.add.at(n,idx[s.F[:,k]],f)
        n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;return n[idx]
def swap(b):
    for x,y in(('_L_','_R_'),('_R_','_L_')):
        if x in b:return b.replace(x,y)
    if b.endswith('.L'):return b[:-1]+'R'
    if b.endswith('.R'):return b[:-1]+'L'
    return b
def srgb(c):c=np.asarray(c,float);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def rgb(h):
    if not isinstance(h,str):return h
    h=h.lstrip('#');return tuple(int(h[i:i+2],16)/255 for i in(0,2,4))
def mix(a,b,t):a,b=np.array(rgb(a)),np.array(rgb(b));return tuple(a+(b-a)*t)
def R(ax,a):
    c,s=math.cos(a),math.sin(a)
    if not isinstance(ax,str):pass
    elif ax=='x':return np.array([[1,0,0],[0,c,-s],[0,s,c]])
    elif ax=='y':return np.array([[c,0,s],[0,1,0],[-s,0,c]])
    elif ax=='z':return np.array([[c,-s,0],[s,c,0],[0,0,1]])
    x,y,z=np.array(ax)/np.linalg.norm(ax);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+s*K+(1-c)*K@K
def align(d,up=(0,1,0)):
    """rotation taking +Y to direction d"""
    d=np.array(d,float);d/=np.linalg.norm(d);u=np.array([0,1.,0]);v=np.cross(u,d);c=u@d
    if np.linalg.norm(v)<1e-8:return np.eye(3) if c>0 else R('x',math.pi)
    return R(v,math.acos(max(-1,min(1,c))))
def join(*ms):
    ms=[m for m in flat(ms) if m is not None and len(m.F)]
    off=0;F=[];keys=sorted({k for m in ms for k in m.morph})
    for m in ms:F.append(m.F+off);off+=len(m.P)
    return M(np.vstack([m.P for m in ms]),np.vstack(F),np.vstack([m.UV for m in ms]),np.vstack([m.C for m in ms]),[w for m in ms for w in m.W],
      np.vstack([m.N if m.N is not None else m.normals() for m in ms]),{k:np.vstack([m.morph.get(k,np.zeros_like(m.P)) for m in ms]) for k in keys})
def flat(x):
    for e in x:
        if isinstance(e,(list,tuple)):yield from flat(e)
        else:yield e
def subdivide(m,n=1):
    for _ in range(n):
        E={};P=list(m.P);UV=list(m.UV);C=list(m.C);W=list(m.W);F=[]
        N=m.normals() ;NP=list(N)
        def mid(a,b):
            k=(a,b) if a<b else(b,a)
            if k in E:return E[k]
            p=(P[a]+P[b])/2
            # PN-style curvature so subdivision rounds the surface
            d=P[b]-P[a];p=p+(NP[a]*(d@NP[a])-NP[b]*(d@NP[b]))*.125
            E[k]=len(P);P.append(p);UV.append((UV[a]+UV[b])/2);C.append((C[a]+C[b])/2);nn=NP[a]+NP[b];NP.append(nn/(np.linalg.norm(nn)+1e-9))
            w={};[w.__setitem__(x,w.get(x,0)+y/2) for q in(W[a],W[b]) for x,y in q.items()];W.append(w);return E[k]
        for a,b,c in m.F:
            x,y,z=mid(a,b),mid(b,c),mid(c,a);F+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
        m=M(P,F,UV,C,W)
    return m
def grid(nu,nv,fn,closed=False,cap=None):
    """fn(u,v)->(x,y,z); u across, v down. Outside faces along du x dv"""
    P=[];UV=[]
    for j in range(nv+1):
        for i in range(nu+1):P.append(fn(i/nu,j/nv));UV.append((i/nu,j/nv))
    F=[]
    for j in range(nv):
        for i in range(nu):a=j*(nu+1)+i;b=a+1;c=a+nu+1;d=c+1;F+=[(a,c,b),(b,c,d)]
    return M(P,F,UV)
def thick(m,t,rim=None):
    """solid two-sided sheet; rim gives the edge colour"""
    N=m.normals();n=len(m.P);E={}
    for a,b,c in m.F:
        for e in((a,b),(b,c),(c,a)):E[e]=1
    F=[m.F,m.F[:,::-1]+n];side=[]
    for a,b in E:
        if (b,a) not in E and np.linalg.norm(m.P[a]-m.P[b])>1e-7:side+=[(a,a+n,b),(b,a+n,b+n)]
    o=M(np.vstack([m.P,m.P-N*t]),np.vstack(F+([np.array(side)] if side else [])),np.vstack([m.UV]*2),np.vstack([m.C]*2),[dict(w) for w in m.W]*2);o.N=np.vstack([N,-N]);return o
def lathe(rows,n=24,arc=None):
    """rows: (y,rx,rz[,x,z]) bottom to top"""
    f=lambda u,v:(0,0,0)
    Q=np.array([list(r)+[0]*(5-len(r)) for r in rows],float);a0,a1=arc or(0,2*math.pi)
    def fn(u,v):
        r=Q[int(round(v*(len(Q)-1)))];a=a0+(a1-a0)*u;return(r[3]+r[1]*math.sin(a),r[0],r[4]+r[2]*math.cos(a))
    return grid(n,len(Q)-1,fn).flip()
def curve(pts,n):
    p=np.array(pts,float);p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for k in range(n+1):
        t=k/n*(len(p)-3);i=min(int(t),len(p)-4);t-=i;a,b,c,d=p[i:i+4];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def frames(p,up=None):
    T=np.gradient(p,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9
    x=np.cross(T[0],up if up is not None else(0,0,1));x=x if np.linalg.norm(x)>.05 else np.cross(T[0],(1,0,0));X=[]
    for t in T:x=x-t*(x@t);x=x/(np.linalg.norm(x)+1e-9);X.append(x)
    X=np.array(X);return T,X,np.cross(T,X)
def tube(pts,r,n=6,seg=12,c='#ffffff',a=1.,flat_=1.,smooth=True,up=None):
    p=curve(pts,seg) if smooth else np.array(pts,float);T,X,Z=frames(p,up);k=len(p)-1
    rr=r if callable(r) else(lambda t:r)
    def fn(u,v):
        i=int(round(v*k));q=u*2*math.pi;s=rr(v);return p[i]+X[i]*math.cos(q)*s+Z[i]*math.sin(q)*s*flat_
    m=grid(n,k,fn);e0=len(m.P);P=np.vstack([m.P,p[0],p[-1]]);F=list(m.F)
    for i in range(n):F+=[(i+1,i,e0)][:1];F+=[(k*(n+1)+i,k*(n+1)+i+1,e0+1)]
    return M(P,F,np.vstack([m.UV,[[0,0],[0,1]]])).flip().color(c,a) if False else fixout(M(P,F,np.vstack([m.UV,[[0,0],[0,1]]]))).color(c,a)
def fixout(m):
    """orient faces outward by signed volume about the centroid"""
    q=m.P-m.P.mean(0);v=np.einsum('ij,ij->i',q[m.F[:,0]],np.cross(q[m.F[:,1]],q[m.F[:,2]])).sum()
    return m if v>0 else m.flip()
def plate(outline,d,bevel=.3,c='#ffffff',a=.5,bulge=0,hole=None):
    """bevelled plate from a closed outline in XY, thickness d along Z"""
    o=np.array(outline,float);n=len(o);ctr=o.mean(0);tang=np.roll(o,-1,0)-np.roll(o,1,0);nor=np.stack([tang[:,1],-tang[:,0]],1);nor/=np.linalg.norm(nor,axis=1,keepdims=True)+1e-9
    area=.5*np.sum(o[:,0]*np.roll(o[:,1],-1)-np.roll(o[:,0],-1)*o[:,1])
    if area<0:o=o[::-1];return plate(o,d,bevel,c,a,bulge)
    b=d*bevel*1.6;inn=o-nor*b
    rings=[(inn,-d),(o,-d*.35),(o,d*.35),(inn,d)];P=[];F=[]
    for q,z in rings:P+=[(x,y,z) for x,y in q]
    for k in range(3):
        for i in range(n):a_,b_=k*n+i,k*n+(i+1)%n;F+=[(a_,b_,a_+n),(b_,b_+n,a_+n)]
    from mapbox_earcut import triangulate_float64 as tri
    t=tri(inn,np.array([n])).reshape(-1,3)
    F+=[tuple(x+3*n) for x in t]+[tuple(x[::-1]) for x in t]
    m=fixout(M(P,F));
    if bulge:
        rr=np.linalg.norm(m.P[:,:2]-ctr,axis=1);m.P[:,2]+=bulge*(1-(rr/rr.max())**2)
    return hard(m).color(c,a)
def hard(m,ang=38):
    """split vertices on creases"""
    a,b,c=m.P[m.F[:,0]],m.P[m.F[:,1]],m.P[m.F[:,2]];fn=np.cross(b-a,c-a);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12
    _,idx=np.unique(np.round(m.P,5),axis=0,return_inverse=True);idx=idx.reshape(-1);adj={}
    for f,t in enumerate(m.F):
        for v in t:adj.setdefault(idx[v],[]).append(f)
    lim=math.cos(math.radians(ang));n=len(m.F);v=m.F.reshape(-1);N=np.zeros((n*3,3))
    area=np.linalg.norm(np.cross(b-a,c-a),axis=1)
    for f in range(n):
        for k in range(3):
            q=adj[idx[m.F[f,k]]];s=sum((fn[g]*area[g] for g in q if fn[g]@fn[f]>lim),np.zeros(3));N[f*3+k]=s/(np.linalg.norm(s)+1e-12)
    key=np.column_stack([v,np.round(N*200).astype(int)]);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True)
    o=M(m.P[v[first]],inv.reshape(-1,3),m.UV[v[first]],m.C[v[first]],[dict(m.W[i]) for i in v[first]]);o.N=N[first];return o
def ball(r=1,n=12,c='#ffffff',a=.5):
    m=lathe([(-math.cos(t),max(1e-4,math.sin(t)),max(1e-4,math.sin(t))) for t in np.linspace(0,math.pi,max(5,n//2+1))],n);m.P*=r;return fixout(m).color(c,a)
def gem(w,h,d,c,a=.25):
    P=[];k=6
    for y,s in((.0,1.),):P+=[(math.sin(i*math.tau/k)*w*s,y,math.cos(i*math.tau/k)*d*s) for i in range(k)]
    P+=[(0,h,0),(0,-h,0)];F=[]
    for i in range(k):j=(i+1)%k;F+=[(i,j,k),(j,i,k+1)]
    return hard(fixout(M(P,F)),10).color(c,a)
def torus(r,w,n=32,k=8,c='#ffffff',a=.5,flat_=1):
    m=grid(n,k,lambda u,v:((r+w*math.cos(v*math.tau))*math.sin(u*math.tau),(r+w*math.cos(v*math.tau))*math.cos(u*math.tau),w*flat_*math.sin(v*math.tau)));
    N=m.normals();q=m.P.copy();q[:,2]=0;q=m.P-q/np.maximum(1e-9,np.linalg.norm(q,axis=1,keepdims=True))*r
    return (m if (N*q).sum()>0 else m.flip()).color(c,a)
def clip(m,f):
    """cut a mesh cleanly where f(P,m)<0"""
    v=f(m.P,m);v=np.where(np.abs(v)<1e-6,1e-6,v);P=list(m.P);UV=list(m.UV);C=list(m.C);W=list(m.W);E={};F=[]
    def cut(a,b):
        k=(a,b) if a<b else(b,a)
        if k not in E:
            a,b=k;t=v[a]/(v[a]-v[b]);E[k]=len(P);P.append(m.P[a]*(1-t)+m.P[b]*t);UV.append(m.UV[a]*(1-t)+m.UV[b]*t);C.append(m.C[a]*(1-t)+m.C[b]*t);w={}
            for q,g in((m.W[a],1-t),(m.W[b],t)):
                for x,y in q.items():w[x]=w.get(x,0)+y*g
            W.append(w)
        return E[k]
    for t in m.F:
        s=[v[i]>0 for i in t];n=sum(s)
        if n==3:F.append(tuple(t))
        elif n==1:
            k=s.index(True);a,b,c=t[k],t[(k+1)%3],t[(k+2)%3];F.append((a,cut(a,b),cut(a,c)))
        elif n==2:
            k=s.index(False);c,a,b=t[k],t[(k+1)%3],t[(k+2)%3];x,y=cut(b,c),cut(a,c);F+=[(a,b,x),(a,x,y)]
    o=M(P,F,UV,C,W);return o.keep(np.ones(len(F),bool))
class Skin:
    """weights from the nearest anatomy"""
    def __init__(s,body,drop=()):
        s.P=body.P;s.t=cKDTree(body.P);s.W=body.W;s.sub={}
    def __call__(s,m,k=6,only=None,pw=2):
        if only is not None:
            names=sorted({b for w in s.W for b in w if only(b)});key=tuple(names)
            if key not in s.sub:
                ix=np.array([i for i,w in enumerate(s.W) if sum(v for b,v in w.items() if b in key)>.25]);s.sub[key]=(cKDTree(s.P[ix]),ix)
            t,ix=s.sub[key];d,i=t.query(m.P,k=min(k,len(ix)));i=ix[i]
        else:d,i=s.t.query(m.P,k=k)
        w=1/(d+1e-4)**pw;out=[]
        for a,b in zip(i,w):
            q={}
            for x,y in zip(a,b):
                for bn,v in s.W[x].items():
                    if only is None or only(bn):q[bn]=q.get(bn,0)+v*y
            if not q:q={'J_Bip_C_Hips':1.}
            t=sum(q.values());out.append({b:v/t for b,v in q.items()})
        m.W=out;return m
def components(m):
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    _,idx=np.unique(np.round(m.P,6),axis=0,return_inverse=True);idx=idx.reshape(-1);f=idx[m.F]
    g=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(idx.max()+1,)*2)
    k,l=connected_components(g,False);return k,l[idx]
def read(path):
    """VRM0 -> {material: M}, bones {name:(parent,pos)}, images. Rotated to face +Z"""
    b=open(path,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
    def acc(i):
        a=j['accessors'][i];ty=CT[a['componentType']];c=NC[a['type']]
        if 'bufferView' not in a:x=np.zeros((a['count'],c))
        else:
            v=j['bufferViews'][a['bufferView']];s=o+v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);sz=np.dtype(ty).itemsize*c
            if st and st!=sz:x=np.stack([np.frombuffer(b,ty,c,s+k*st) for k in range(a['count'])])
            else:x=np.frombuffer(b,ty,a['count']*c,s).reshape(-1,c)
        x=x.astype(float)
        if 'sparse' in a:
            sp=a['sparse'];iv=j['bufferViews'][sp['indices']['bufferView']];vv=j['bufferViews'][sp['values']['bufferView']]
            ii=np.frombuffer(b,CT[sp['indices']['componentType']],sp['count'],o+iv.get('byteOffset',0)+sp['indices'].get('byteOffset',0))
            x=x.copy();x[ii]=np.frombuffer(b,ty,sp['count']*c,o+vv.get('byteOffset',0)+sp['values'].get('byteOffset',0)).reshape(-1,c)
        return x
    par={c:i for i,nd in enumerate(j['nodes']) for c in nd.get('children',[])}
    def world(i):
        p=np.zeros(3)
        while i is not None:p=p+j['nodes'][i].get('translation',[0,0,0]);i=par.get(i)
        return p*[-1,1,-1]
    names=[nd.get('name','n%d'%i) for i,nd in enumerate(j['nodes'])]
    out={}
    for ni,nd in enumerate(j['nodes']):
        if 'mesh' not in nd:continue
        me=j['meshes'][nd['mesh']];js=[names[x] for x in j['skins'][nd['skin']]['joints']] if 'skin' in nd else None
        for pr in me['primitives']:
            mat=j['materials'][pr['material']]['name'];A=pr['attributes'];P=acc(A['POSITION'])*[-1,1,-1];F=acc(pr['indices']).astype(int).reshape(-1,3)
            J=acc(A['JOINTS_0']).astype(int);W=acc(A['WEIGHTS_0']);ws=[]
            for a_,w_ in zip(J,W):
                q={}
                for x,y in zip(a_,w_):
                    if y>0:q[js[x]]=q.get(js[x],0)+y
                ws.append(q)
            mo={}
            tn=pr.get('extras',me.get('extras',{})).get('targetNames',[])
            for t,nm in zip(pr.get('targets',[]),tn):mo[nm.split('Fcl_')[-1]]=acc(t['POSITION'])*[-1,1,-1]
            m=M(P,F,acc(A['TEXCOORD_0']),None,ws,acc(A['NORMAL'])*[-1,1,-1],mo)
            m=m.keep(np.ones(len(m.F),bool));out.setdefault(mat,[]).append(m)
    out={k:join(v) if len(v)>1 else v[0] for k,v in out.items()}
    bones={}
    for i,nm in enumerate(names):bones[nm]=(names[par[i]] if i in par else None,world(i))
    def image(nm):
        for im in j['images']:
            if im.get('name')==nm:v=j['bufferViews'][im['bufferView']];s=o+v.get('byteOffset',0);return Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGBA')
    return out,bones,image
class GLB:
    def __init__(s,bones):
        s.j={'asset':{'version':'2.0','generator':'Skybound asset pipeline'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'skins':[],'accessors':[],'bufferViews':[],'materials':[],'textures':[],'images':[],'samplers':[{'magFilter':9729,'minFilter':9987}],'buffers':[],
          'extensionsUsed':['KHR_mesh_quantization','EXT_texture_webp'],'extensionsRequired':['KHR_mesh_quantization']}
        s.b=bytearray();s.ix={}
        todo=list(bones);order=[]
        while todo:
            b=todo.pop(0);p=bones[b][0]
            (order.append(b) if not p or p in order else todo.append(b))
        for b in order:
            p,pos=bones[b]
            s.ix[b]=len(s.j['nodes']);q=pos-(bones[p][1] if p else 0);s.j['nodes'].append({'name':b,'translation':[round(float(x),6) for x in q]})
            if p:s.j['nodes'][s.ix[p]].setdefault('children',[]).append(s.ix[b])
            else:s.j['scenes'][0]['nodes'].append(s.ix[b])
        s.bones=bones
    def view(s,data,target=None,stride=None):
        while len(s.b)%4:s.b.append(0)
        v={'buffer':0,'byteOffset':len(s.b),'byteLength':len(data)}
        if target:v['target']=target
        if stride:v['byteStride']=stride
        s.b+=data;s.j['bufferViews'].append(v);return len(s.j['bufferViews'])-1
    def acc(s,x,ty,kind,norm=False,target=34962,mm=False):
        x=np.asarray(x);c=NC[kind];sz=np.dtype(ty).itemsize*c;pad=(-sz)%4
        y=x.astype(ty).reshape(-1,c)
        if pad and target==34962:y=np.hstack([y,np.zeros((len(y),pad//np.dtype(ty).itemsize),ty)])
        a={'bufferView':s.view(y.tobytes(),target,sz+pad if pad and target==34962 else None),'componentType':{v:k for k,v in CT.items()}[ty],'count':len(y),'type':kind}
        if norm:a['normalized']=True
        if mm:a['min']=[float(v) for v in y[:,:c].min(0)];a['max']=[float(v) for v in y[:,:c].max(0)]
        s.j['accessors'].append(a);return len(s.j['accessors'])-1
    def texture(s,im,q=88,name='t'):
        f=io.BytesIO();im.save(f,'WEBP',quality=q,method=5,exact=False);s.j['images'].append({'bufferView':s.view(f.getvalue()),'mimeType':'image/webp','name':name});s.j['textures'].append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(s.j['images'])-1}}});return len(s.j['textures'])-1
    def material(s,name,tex=None,**k):
        m={'name':name,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1},**k}
        if tex is not None:m['pbrMetallicRoughness']['baseColorTexture']={'index':tex}
        s.j['materials'].append(m);return len(s.j['materials'])-1
    def mesh(s,name,m,mat,skinned=True,parent=None,color=True):
        S=1/8192.  # quantisation step, 0.12 mm
        N=m.N if m.N is not None else m.normals();A={'POSITION':s.acc(m.P,np.float32,'VEC3',mm=True),
          'NORMAL':s.acc(np.round(N*127),np.int8,'VEC3',True),'TEXCOORD_0':s.acc(np.round(np.clip(m.UV,0,1)*65535),np.uint16,'VEC2',True)}
        if color:
            c=m.C.copy();A['COLOR_0']=s.acc(np.round(np.clip(c,0,1)*255),np.uint8,'VEC4',True)
        nd={'name':name}
        if skinned:
            js=sorted({b for w in m.W for b in w});J=np.zeros((len(m.P),4),int);W=np.zeros((len(m.P),4));L={b:i for i,b in enumerate(js)}
            for i,w in enumerate(m.W):
                t=sorted(w.items(),key=lambda x:-x[1])[:4];z=sum(v for _,v in t) or 1
                for k,(b,v) in enumerate(t):J[i,k]=L[b];W[i,k]=v/z
            Q=np.round(W*255);Q[:,0]+=255-Q.sum(1);A['JOINTS_0']=s.acc(J,np.uint8 if len(js)<256 else np.uint16,'VEC4');A['WEIGHTS_0']=s.acc(Q,np.uint8,'VEC4',True)
            ib=np.tile(np.eye(4),(len(js),1,1))
            for i,b in enumerate(js):ib[i,3,:3]=-s.bones[b][1]
            s.j['skins'].append({'joints':[s.ix[b] for b in js],'inverseBindMatrices':s.acc(ib.reshape(-1,16),np.float32,'MAT4',target=None)});nd['skin']=len(s.j['skins'])-1
        p={'attributes':A,'indices':s.acc(m.F.reshape(-1),np.uint16 if len(m.P)<65535 else np.uint32,'SCALAR',target=34963),'material':mat};me={'name':name,'primitives':[p]}
        if m.morph:
            p['targets']=[{'POSITION':s.acc(np.round(v*32767),np.int16,'VEC3',True,mm=True)} for v in m.morph.values()];me['extras']={'targetNames':list(m.morph)};me['weights']=[0]*len(m.morph)
        s.j['meshes'].append(me);nd['mesh']=len(s.j['meshes'])-1;s.j['nodes'].append(nd);i=len(s.j['nodes'])-1
        if not skinned:nd['name']=name+'_m';s.j['nodes'].append({'name':name,'children':[i]});i+=1
        if parent:s.j['nodes'][s.ix[parent]].setdefault('children',[]).append(i)
        else:s.j['scenes'][0]['nodes'].append(i)
    def save(s,path):
        while len(s.b)%4:s.b.append(0)
        s.j['buffers']=[{'byteLength':len(s.b)}]
        if not s.j['textures']:[s.j.pop(k) for k in('textures','images','samplers')]
        h=json.dumps(s.j,separators=(',',':')).encode();h+=b' '*((-len(h))%4)
        open(path,'wb').write(struct.pack('<III',0x46546c67,2,28+len(h)+len(s.b))+struct.pack('<II',len(h),0x4e4f534a)+h+struct.pack('<II',len(s.b),0x4e4942)+bytes(s.b))
