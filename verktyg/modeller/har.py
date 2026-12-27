import sys; sys.path.insert(0,'/home/claude/blender')
import har_passning as har, numpy as np, json, bpy, cv2, os
from mathutils import Matrix
D=har.D; B0=np.array([l.split()[1:4] for l in open('/home/claude/hamtat/base.obj') if l.startswith('v ')],float)
def fit(n):
    j=json.load(open(f'{D}{n}/{n}.json')); r=np.array(j['ref_vIdxs']); w=np.array(j['weights']); o=np.array(j['offsets']); return (B0[r]*w[...,None]).sum(1)+o
def ax(V): return np.stack([V[:,0],-V[:,2],V[:,1]],1)
ut={}
for kon,fil,h,lista in(('m','person_man','short01',['short02','short03','short04']),('k','person_kvinna','bob02',['ponytail01','short03'])):
    P,S,B=har.ref(f'/home/claude/detektiv/modeller/{fil}.glb',h); T=har.passa(fit(h),P)
    for n in lista:
        V=fit(n); _,uv,fs,us,mat=har.las(n); Q=np.hstack([ax(V),np.ones((len(V),1))])@T
        # huvudbenets koordinater
        L=(np.linalg.inv(B)@np.hstack([Q,np.ones((len(Q),1))]).T).T[:,:3]
        ut[f'{kon}_{n}']=(L,uv,fs,us,mat); print(kon,n,L.min(0).round(3),L.max(0).round(3))
bpy.ops.wm.read_factory_settings(use_empty=True)
os.makedirs('/home/claude/blender/hartex',exist_ok=True)
def bild(n,mat):
    a=cv2.imread(f"{D}{n}/{mat['mapDiffuse']}",-1); print(n,a.shape); a=cv2.resize(a,(512,512),interpolation=cv2.INTER_AREA); g=cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32); m=a[...,3]>40 if a.shape[2]==4 else np.ones(g.shape,bool)
    med=g[m].mean(); g=np.clip(g/med*150*0.85+150*0.15,25,255)
    # fyll färg under alfa
    g[~m]=150; al=a[...,3] if a.shape[2]==4 else np.full(g.shape,255)
    f=f'/home/claude/blender/hartex/{n}.png'; cv2.imwrite(f,np.dstack([g,g,g,al]).astype(np.uint8)); return f
mats={}
def material(n,mat):
    if n in mats: return mats[n]
    m=bpy.data.materials.new('har_'+n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(bild(n,mat)); nt.links.new(t.outputs['Color'],b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=0.6; mats[n]=m; return m
import math
for namn,(L,uv,fs,us,mat) in ut.items():
    n=namn[2:]; F=list(zip(fs,us)); V=L
    if n=='ponytail01':
        # svansen bort: ytor långt bak/ned (ben: y upp, z fram)
        c=np.array([V[f].mean(0) for f,_ in F]); print('pony z',np.quantile(c[:,2],[0,.1,.5,1]).round(3),'y',np.quantile(c[:,1],[0,.05,.2,.5,1]).round(3))
        keep=~((c[:,1]<-0.108)&(c[:,2]<-0.055)) & ~(c[:,2]<-0.118) ; F=[x for x,k in zip(F,keep) if k]
    me=bpy.data.meshes.new(namn); anv=sorted({i for f,_ in F for i in f}); om={a:i for i,a in enumerate(anv)}
    # Blender z-upp: exporteras tillbaka till y-upp av glTF -> lägg in (x,-z,y)
    me.from_pydata([(V[a][0],-V[a][2],V[a][1]) for a in anv],[],[[om[i] for i in f] for f,_ in F]); ul=me.uv_layers.new(); k=0
    for p,(f,u) in zip(me.polygons,F):
        p.use_smooth=True
        for li,ui in zip(p.loop_indices,u): ul.data[li].uv=uv[ui]
    o=bpy.data.objects.new(namn,me); bpy.context.collection.objects.link(o); me.materials.append(material(n,mat)); me.validate()
    if n=='ponytail01':
        o.name='k_knut'
        # hårknut: tvinnad rulle i nacken, med hårets egen textur (ljus strimma mitt i bilden)
        import bmesh
        pts=[]; N=150; varv=2.6
        for i in range(N+1):
            t=i/N; a=t*varv*2*math.pi; r=0.030*(1-t)**0.8+0.003; pts.append((math.cos(a)*r,math.sin(a)*r*0.92,0.022*t))
        cu=bpy.data.curves.new('knut','CURVE'); cu.dimensions='3D'; cu.bevel_depth=0.0145; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(N); 
        for i,q in enumerate(pts): sp.points[i].co=(*q,1); sp.points[i].radius=0.75+0.3*math.sin(math.pi*min(1,i/N*1.2))
        ko=bpy.data.objects.new('knutc',cu); bpy.context.collection.objects.link(ko); bpy.context.view_layer.objects.active=ko; ko.select_set(True); bpy.ops.object.convert(target='MESH'); km=bpy.context.object
        # läge: baktill på huvudet; spiralens axel (z) pekar bakåt = Blender +y
        km.rotation_euler=(-math.pi/2,0,0); km.location=(0,0.108,-0.060)
        km.data.materials.clear(); km.data.materials.append(mats[n])
        im=cv2.imread('/home/claude/blender/hartex/ponytail01.png',-1); al=im[...,3]; best=None
        for y in range(0,480,16):
            for x in range(0,480,16):
                if al[y:y+90,x:x+48].min()>245 if al[y:y+90,x:x+48].shape==(90,48) else False: best=(x,y); break
            if best: break
        print('ogenomskinlig ruta',best); x,y=best or (200,200)
        uvl=km.data.uv_layers.active or km.data.uv_layers.new(); ring=8
        for p in km.data.polygons:
            p.use_smooth=True
            for li in p.loop_indices:
                q=km.data.vertices[km.data.loops[li].vertex_index].co; a=math.atan2(q.y,q.x)/(2*math.pi)%1; rr=math.hypot(q.x,q.y)/0.05
                uvl.data[li].uv=((x+4+40*min(1,rr))/512, 1-(y+4+80*abs(a*2-1))/512)
for ob in list(bpy.data.objects):
    if ob.type=='CURVE': bpy.data.objects.remove(ob)
bpy.ops.object.select_all(action='DESELECT'); kn=[x for x in bpy.data.objects if x.name.startswith('knutc')][0]; kk=bpy.data.objects['k_knut']; kn.select_set(True); kk.select_set(True); bpy.context.view_layer.objects.active=kk; bpy.ops.object.join()
print([(o.name,len(o.data.polygons)) for o in bpy.data.objects])
bpy.ops.export_scene.gltf(filepath='/home/claude/blender/har.glb',export_animations=False,export_image_format='AUTO')
