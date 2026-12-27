import bpy,json,numpy as np,glob,sys
from mathutils import Matrix,Vector
D='/home/claude/hamtat/mhd/package/public/data/proxies/hair/'
def las(n):
    j=json.load(open(f'{D}{n}/{n}.json')); V=np.array(j['vertices']).reshape(-1,3); uv=np.array(j['uvs'][0]).reshape(-1,2); F=j['faces']; fs=[];us=[]; i=0
    while i<len(F):
        t=F[i];i+=1; q=4 if t&1 else 3; f=F[i:i+q];i+=q
        if t&2:i+=1
        if t&4:i+=1
        u=None
        if t&8:u=F[i:i+q];i+=q
        if t&16:i+=1
        if t&32:i+=q
        if t&64:i+=1
        if t&128:i+=q
        fs.append(f);us.append(u)
    return V,uv,fs,us,j['materials'][0]
def ref(fil,harnamn):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=fil)
    a=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; a.animation_data_clear()
    for p in a.pose.bones:p.matrix_basis=Matrix.Identity(4)
    bpy.context.view_layer.update()
    h=[o for o in bpy.data.objects if harnamn in o.name][0]; dg=bpy.context.evaluated_depsgraph_get(); e=h.evaluated_get(dg); P=np.array([(e.matrix_world@v.co)[:] for v in e.data.vertices])
    hud=[o for o in bpy.data.objects if o.name=='Human'][0].evaluated_get(dg); S=np.array([(hud.matrix_world@v.co)[:] for v in hud.data.vertices])
    B=a.matrix_world@a.data.bones['head'].matrix_local
    return P,S,np.array(B)
def affin(A,B):
    X=np.hstack([A,np.ones((len(A),1))]); M,_,_,_=np.linalg.lstsq(X,B,rcond=None); return M
from scipy.spatial import cKDTree
def passa(V,P):
    # MH: y upp, z fram -> Blender z upp, -y fram; decimeter
    A=np.stack([V[:,0],-V[:,2],V[:,1]],1); s=(P.max(0)-P.min(0))/(A.max(0)-A.min(0)); s0=np.median(s); T=np.vstack([np.eye(3)*s0,[P.mean(0)-A.mean(0)*s0]])
    k=cKDTree(P)
    for it in range(80):
        Q=np.hstack([A,np.ones((len(A),1))])@T; d,i=k.query(Q); ok=d<np.quantile(d,0.9)+1e-6; T=affin(A[ok],P[i[ok]])
    Q=np.hstack([A,np.ones((len(A),1))])@T; d,_=k.query(Q); print('restfel mm',(np.median(d)*1000).round(2),(d.max()*1000).round(1),'skala',np.linalg.svd(T[:3])[1].round(4)); return T
if __name__=='__main__':
    for kon,fil,h in(('m','person_man','short01'),('k','person_kvinna','bob02')):
        P,S,B=ref(f'/home/claude/detektiv/modeller/{fil}.glb',h); V,uv,fs,us,mat=las(h); print(kon,len(P),len(V),len(fs)); T=passa(V,P); np.savez(f'/home/claude/blender/fit_{kon}.npz',T=T,B=B,S=S); print('ben',B.round(3).tolist())
    for n in('short02','short03','short04','ponytail01','Braid01','long01','bob01'):
        V,uv,fs,us,mat=las(n); print(n,len(V),len(fs),V.min(0).round(2),V.max(0).round(2),{k:v for k,v in mat.items() if 'map' in k.lower()})
