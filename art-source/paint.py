from wear import *
from PIL import ImageEnhance
import random
def tinted(im,tone,ref,strength=1):
    a=np.asarray(im).astype(float)/255;k=np.array(rgb(tone))/np.array(rgb(ref));rgb_=a[...,:3]*k
    # keep painted blush/shade saturated on dark tones
    return Image.fromarray((np.dstack([np.clip(rgb_,0,1),a[...,3:]])*255).astype(np.uint8),'RGBA')
def recolor(im,c,keep=.0):
    a=np.asarray(im).astype(float)/255;l=a[...,:3].mean(-1,keepdims=True);c=np.array(rgb(c));o=c*(.55+l*.9)*(1-keep)+a[...,:3]*keep
    return Image.fromarray((np.dstack([np.clip(o,0,1),a[...,3:]])*255).astype(np.uint8),'RGBA')
def iris(im,c,c2,pupil='round',dark='#140d1e',glow=False):
    """repaint each iris inside the original silhouette"""
    W,H=im.size;S=3;al=im.getchannel('A');o=Image.new('RGBA',(W*S,H*S));d=ImageDraw.Draw(o);A=np.asarray(al)>100
    for side in(0,1):
        sub=A.copy();sub[:,W//2:]&=bool(side);sub[:,:W//2]&=not side
        ys,xs=np.nonzero(sub);x0,x1,y0,y1=[v*S for v in(xs.min(),xs.max(),ys.min(),ys.max())];cx,cy=(x0+x1)/2,(y0+y1)/2;rx,ry=(x1-x0)/2,(y1-y0)/2
        a,b,k=np.array(rgb(c)),np.array(rgb(c2)),np.array(rgb(dark))
        yy,xx=np.mgrid[int(y0)-4:int(y1)+5,int(x0)-4:int(x1)+5];u=(xx-cx)/rx;v=(yy-cy)/ry;r=np.sqrt(u*u+v*v)
        t=np.clip((v+.75)/1.5,0,1)[...,None];col=a*(.34+.75*t)*(1-t*t)+b*t*t
        ang=np.arctan2(v,u);fib=(.5+.5*np.sin(ang*23+3*np.sin(ang*5)))[...,None];col=col*(1-.16*fib*(r[...,None]>.4))
        up=np.clip((-v-.05)*1.5,0,1)[...,None];col=col*(1-up*.62)+k*up*.62
        ring=np.clip((r-.8)/.12,0,1)[...,None];col=col*(1-ring)+k*ring
        if glow:col=np.clip(col*1.25+b*.25*(1-ring),0,1)
        # crescent of light in the lower iris
        cres=np.exp(-((r-.62)/.13)**2)*np.clip(v*1.5,0,1);col=col+(b*.5+.5-col)*cres[...,None]*.75
        al_=np.clip((1.0-r)*rx*.6,0,1)
        if pupil=='round':p=np.sqrt((u/.36)**2+(v/.42)**2)
        elif pupil=='slit':p=np.sqrt((u/.15)**2+(v/.66)**2)
        elif pupil=='star':p=r/(.3+.2*np.cos(4*ang)**4)
        elif pupil=='gear':p=r/(.36+.07*np.sign(np.cos(ang*8)))
        elif pupil=='diamond':p=(np.abs(u)/.34+np.abs(v)/.56)
        elif pupil=='cross':p=np.minimum(np.maximum(abs(u)/.13,abs(v)/.55),np.maximum(abs(u)/.42,abs(v)/.14))
        pm=np.clip((1.06-p)*9,0,1)[...,None];pk=k if not glow else np.array([1,1,1.]);col=col*(1-pm)+pk*pm
        arr=(np.dstack([np.clip(col,0,1),al_])*255).astype(np.uint8);o.paste(Image.fromarray(arr,'RGBA'),(int(x0)-4,int(y0)-4))
        # painted catch lights
        sx=1 if side else 1
        for (hx,hy,hr,op) in((-.34,-.42,.27,255),(.36,.4,.13,225),(.1,-.62,.1,190)):
            d=ImageDraw.Draw(o);d.ellipse([cx+hx*rx-hr*rx,cy+hy*ry-hr*ry*1.05,cx+hx*rx+hr*rx,cy+hy*ry+hr*ry*1.05],fill=(255,255,255,op))
    return o.resize((W,H),Image.LANCZOS)
REF={'f':'#f7d5bf','m':'#f8ddc4'}
def skin_atlas(f,tone,ic,ic2,pupil,brow,lash='#1c1420',marks=None,bodymarks=None):
    g=f.img;pre=('F00_000_00_' if f.sex=='f' else 'M00_000_00_')
    bodyn='F00_002_02_Body_00' if f.sex=='f' else 'M00_001_00_Body_00';r=REF[f.sex]
    A=Image.new('RGBA',(2048,2048),(*[int(x*255) for x in rgb(tone)],255))
    body=tinted(g(bodyn).resize((1024,1024),Image.LANCZOS),tone,r);A.paste(body.convert('RGB'),(0,0))
    face=tinted(g(pre+'Face_00'),tone,r).convert('RGBA')
    S=2;big=face.resize((2048,2048),Image.LANCZOS)
    if marks:marks(ImageDraw.Draw(big,'RGBA'),big)
    A.paste(big.resize((1024,1024),Image.LANCZOS).convert('RGB'),(1024,0))
    clear=lambda box:A.paste((0,0,0,0),box)
    def put(im,x,y,size=None):
        if size:im=im.resize(size,Image.LANCZOS)
        clear((x,y,x+im.width,y+im.height));A.paste(im,(x,y))
    put(iris(g(pre+'EyeIris_00'),ic,ic2,pupil),0,1024)
    put(recolor(g(pre+'FaceBrow_00'),brow),0,1536)
    put(recolor(g(pre+'FaceEyeline_00'),lash,.1),0,1792)
    put(recolor(g(pre+'FaceEyelash_00'),lash),1024,1024)
    hl=g(pre+'EyeHighlight_00');h=np.asarray(hl).copy();h[...,3]=0;put(Image.fromarray(h),1024,1280,(512,256))
    A.paste(g(pre+'FaceMouth_00').convert('RGB'),(1024,1536))
    A.paste(g(pre+'EyeWhite_00').convert('RGB').resize((512,256)),(1536,1536))
    A.paste(iris(g(pre+'EyeIris_00'),ic2,'#ffffff',pupil,glow=True).resize((512,256),Image.LANCZOS),(1536,1280))
    return A
RECT={'Body_00':(0,0,.5,.5),'_Face_00':(.5,0,.5,.5),'Iris':(0,.5,.5,.25),'Brow':(0,.75,.5,.125),'Eyeline':(0,.875,.5,.125),'Eyelash':(.5,.5,.5,.125),'Highlight':(.5,.625,.25,.125),'Mouth':(.5,.75,.25,.25),'White':(.75,.75,.25,.125)}
KEEP=['BRW_Angry','BRW_Joy','BRW_Sorrow','BRW_Surprised','EYE_Close','EYE_Angry','EYE_Joy','EYE_Surprised','EYE_Sorrow','MTH_A','MTH_O','MTH_I','MTH_Angry','MTH_Fun','MTH_Joy','MTH_Sorrow']
def face_meshes(f,bake=None):
    """returns opaque face, transparent eye layers. bake: expression mix baked into the neutral face"""
    op=[];tr=[]
    order=['_Face_00','Mouth','White'];order2=['Iris','Eyeline','Eyelash','Brow']
    for group,out in((order,op),(order2,tr)):
        for k in group:
            m=next(v for n,v in f.o.items() if k in n and (k!='_Face_00' or 'SKIN' in n)).copy()
            for e,w in (bake or {}).items():
                if e in m.morph:m.P=m.P+m.morph[e]*w
            x,y,w,h=RECT[k];m.UV=np.clip(m.UV,0,1)*[w,h]+[x,y];m.morph={q:m.morph.get(q,np.zeros_like(m.P)) for q in KEEP}
            m.C[:]=1
            if k=='_Face_00':
                # soft spherical normals give a clean anime face terminator
                c=f.b('C_Head')+[0,.085,-.01];s=(m.P-c)/[.1,.15,.1];s/=np.linalg.norm(s,axis=1,keepdims=True);n=m.N*.35+s*.65;m.N=n/np.linalg.norm(n,axis=1,keepdims=True)
            if k in('Mouth','White'):m.N=np.tile([[0,0,1.]],(len(m.P),1))
            out.append(m)
    return join(op),join(tr)
def cloth_atlas(path):
    S=2048;A=Image.new('LA',(S,S),(255,255))
    def fold(im,lo=.35,hi=1.0):
        a=np.asarray(im.convert('RGBA')).astype(float);l=a[...,:3].mean(-1)/255;m=a[...,3]>10;p=np.percentile(l[m],88);l=np.clip(l/p,0,1);return Image.fromarray((l*255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS)
    f=base('HairSample_Female')[2];m=base('HairSample_Male')[2]
    A.paste(Image.merge('LA',(fold(f('F00_002_01_Tops_01')),Image.new('L',(1024,1024),255))),(0,0))
    A.paste(Image.merge('LA',(fold(m('M00_006_01_Tops_01')),Image.new('L',(1024,1024),255))),(1024,0))
    b=np.asarray(m('M00_001_01_Bottoms_01').convert('RGB')).astype(float).mean(-1);l=np.clip((b-6)/(np.percentile(b,90)-6),0,1)**.55;l=.35+.65*l
    A.paste(Image.merge('LA',(Image.fromarray((l*255).astype(np.uint8)),Image.new('L',(1024,1024),255))),(0,1024))
    # drapery: long painted folds for coats, capes and skirts (tile u)
    rng=np.random.default_rng(4);n=512;u=np.linspace(0,1,n,False);v=np.linspace(0,1,n);I=np.ones((n,n))
    for k in range(26):
        c=rng.random();w=rng.uniform(.008,.03);s=rng.uniform(0,.45);ph=rng.uniform(0,6);am=rng.uniform(.004,.02);dep=rng.uniform(.25,.6);e=rng.uniform(.7,1.1)
        x=((u[None]-(c+am*np.sin(v*5+ph)[:,None])+.5)%1-.5)/(w*(.3+1.1*v[:,None]))
        I*=1-dep*np.exp(-np.abs(x)**2.4)*(1/(1+np.exp(-(v[:,None]-s)*18)))*(v[:,None]<e)
    A.paste(Image.merge('LA',(Image.fromarray((np.clip(I,0,1)*255).astype(np.uint8)),Image.new('L',(n,n),255))),(1536,1024))
    # knights 11-20 have their own sigils in the free block above the filigree, 128 px each, four to a row
    e2=Image.open('emblems2.png').getchannel('A')
    for k in range(10):A.paste(Image.merge('LA',(Image.new('L',(128,128),255),e2.crop(((k%5)*256,(k//5)*256,(k%5)*256+256,(k//5)*256+256)).resize((128,128),Image.LANCZOS))),(1024+(k%4)*128,1152+(k//4)*128))
    em=Image.open(EMB[0]).getchannel('A').resize((1020,408),Image.LANCZOS);A.paste(Image.merge('LA',(Image.new('L',em.size,255),em)),(1024,1640))
    # filigree band, 512x64, repeats
    d=Image.new('L',(2048,256),0);D=ImageDraw.Draw(d)
    for i in range(8):
        x=i*256+128;D.arc([x-110,30,x+10,150],20,330,255,16);D.arc([x-10,106,x+110,226],200,510,255,16);D.ellipse([x-16,112,x+16,144],fill=255);D.polygon([(x-128,96),(x-108,128),(x-128,160),(x-148,128)],fill=255)
    D.rectangle([0,0,2048,14],fill=255);D.rectangle([0,242,2048,256],fill=255);d=d.resize((512,64),Image.LANCZOS);A.paste(Image.merge('LA',(Image.new('L',d.size,255),d)),(1024,1552))
    A.save(path,'WEBP',quality=90,method=5)
def Q(m,q):x,y={'ft':(0,0),'mt':(.5,0),'mb':(0,.5)}[q];m.UV=np.clip(m.UV,0,1)*.5+[x,y];return m
drape=lambda k=1,o=0,v0=0,v1=1:(lambda uv:np.stack([.752+.246*((uv[:,0]*k+o)%1.0001),.502+.246*(v0+(v1-v0)*uv[:,1])],1))
EMB=['emblems.png'] # each block of ten heroes has its own sheet
def emblem_uv(i):
    if i>=10:k=i-10;return (1024+(k%4)*128)/2048,(1152+(k//4)*128)/2048,128/2048,128/2048
    return .5+(i%5)*102/1024*1.0,(1640+(i//5)*204)/2048,204/2048,204/2048
def emblem(i,size,c,a=.5):
    x,y,w,h=emblem_uv(i)
    m=grid(6,6,lambda u,v:((u-.5)*size,(.5-v)*size,0));m.UV=m.UV*[w,h]+[x,y];
    if m.normals()[0][2]<0:m.flip()
    return m.color(c,a)
HERO=['kael','aeris','neris','nox','chronis','ignis','volt','lyra','silka','lucent','orin','rosalind','mercia','garrick','vespera','kasim','celestine','morwen','ossian','astrea']
def finish(f,i,atlas,faceparts,out='/home/claude/art/out/'):
    os.makedirs(out,exist_ok=True)
    fo,ft=faceparts
    b=f.body.copy()
    vis=np.ones(len(b.P),bool)
    for c in f.covered:vis&=~c(b.P,b)
    # hide the skull the hair cap already covers and the area behind the face plate
    b=b.keep(vis[b.F].any(1)) if vis.any() else None
    x,y,w,h=RECT['Body_00'];b.UV=np.clip(b.UV,0,1)*[w,h]+[x,y];b.C[:]=1
    if b.N is None:b.N=b.normals()
    g=GLB(f.bones);tx=g.texture(atlas,90,'skin');ms=g.material('skin',tx);me=g.material('eyes',tx,alphaMode='BLEND');mc=g.material('cloth');mh=g.material('hair');ma=g.material('awcloth');mw=g.material('weapon')
    skin=join(b,fo);g.mesh('Skin',skin,ms);g.mesh('Eyes',ft,me)
    g.mesh('Cloth',join(f.parts),mc);g.mesh('Hair',f.hairmesh,mh)
    if f.aw:g.mesh('Awaken',join(f.aw),ma)
    if f.awhair:g.mesh('AwakenHair',join(f.awhair),mh)
    for n,(m,par) in f.props.items():g.mesh(n,m,mw,False,par)
    g.save(out+HERO[i]+'.glb')
    print(HERO[i],'tris',sum(len(x.F) for x in [skin,ft,join(f.parts),f.hairmesh]),'+aw',sum(len(x.F) for x in flat([f.aw,f.awhair])),'bones',len(f.bones),'KB',os.path.getsize(out+HERO[i]+'.glb')//1024,flush=True)
