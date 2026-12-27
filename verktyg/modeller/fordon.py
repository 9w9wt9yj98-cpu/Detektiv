import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
def ny():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c,r=0.4,m=0,em=None,cc=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=1
    return x
def obj(me,n='o'): o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); return o
def box(sx,sy,sz,loc,m,bev=0.0,seg=3,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    o.data.materials.clear(); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def cyl(r,h,loc,m,axis='X',v=32,bev=0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,vertices=v,rotation=(0,math.pi/2,0) if axis=='X' else ((math.pi/2,0,0) if axis=='Y' else (0,0,0))); o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    o.data.materials.clear(); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def skar(o,k):
    b=o.modifiers.new('x','BOOLEAN'); b.operation='DIFFERENCE'; b.object=k; b.solver='EXACT'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='x'); bpy.data.objects.remove(k)
def hjul(x,y,r,w,M,sida):
    dk=cyl(r,w,(x,y,r),M['dack'],v=36,bev=0.035); fa=cyl(r*0.62,w*0.6,(x+sida*w*0.23,y,r),M['falg'],v=28,bev=0.01); na=cyl(r*0.16,w*0.5,(x+sida*w*0.36,y,r),M['krom'],v=16,bev=0.008)
    for i in range(8):
        a=i*math.pi/4; cyl(r*0.045,0.012,(x+sida*(w*0.535),y+math.cos(a)*r*0.4,r+math.sin(a)*r*0.4),M['dack'],v=10)
def klar(ut,bild,cam,siktar):
    for o in bpy.data.objects:
        if o.type=='MESH':
            bpy.context.view_layer.objects.active=o; m=o.modifiers.new('wn','WEIGHTED_NORMAL'); m.keep_sharp=True
            for p in o.data.polygons: p.use_smooth=True
            bpy.ops.object.modifier_apply(modifier='wn')
    bpy.ops.object.select_all(action='SELECT'); ms=[o for o in bpy.data.objects if o.type=='MESH']; bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=bpy.context.object
    print('polygoner',len(o.data.polygons),o.dimensions[:])
    bpy.ops.export_scene.gltf(filepath=ut,use_selection=True,export_animations=False,export_texcoords=False)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.render.resolution_x=960; sc.render.resolution_y=480
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); bpy.context.collection.objects.link(c); c.location=cam; c.rotation_euler=(Vector(siktar)-c.location).to_track_quat('-Z','Y').to_euler(); sc.camera=c
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); l.data.energy=3; l.rotation_euler=(0.8,0.3,0.6); bpy.context.collection.objects.link(l)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.6,.75,1)
    bpy.ops.mesh.primitive_plane_add(size=40)
    sc.render.filepath=bild; bpy.ops.render.render(write_still=True)
def M(): return dict(kaross=mat('kaross',(.8,.76,.66),.22,0),rand=mat('rand',(.03,.07,.14),.25),ruta=mat('ruta',(.012,.017,.022),.04),dack=mat('dack',(.018,.018,.02),.85),falg=mat('falg',(.45,.46,.47),.35,.8),krom=mat('krom',(.75,.75,.73),.15,1),svart=mat('svart',(.02,.02,.022),.5),lykta=mat('lykta',(.9,.9,.82),.08,.1),bak=mat('bak',(.35,.01,.008),.15),blink=mat('blink',(.7,.25,.02),.15))
def buss():
    ny(); m=M(); L=11.0; W=2.5; z0=0.32; z1=3.2   # framåt = -y (glTF +z)
    k=box(W,L,z1-z0,(0,0,(z0+z1)/2),m['kaross'],0.16,5)
    # hjulhus
    for y in (-3.6,3.4):
        c=cyl(0.6,4,(0,y,0.5),m['svart'],v=40); skar(k,c)
    inre=box(W-0.12,L-0.4,0.5,(0,0,0.75),m['svart'])
    # rand längs sidorna
    for s in (-1,1):
        r=box(0.02,L-0.36,0.26,(s*(W/2+0.004),0,1.12),m['rand'],0.006,2)
        for y in (-3.6,3.4):
            c=cyl(0.6,4,(0,y,0.5),m['svart'],v=40); skar(r,c)
        box(0.016,L-0.36,0.03,(s*(W/2+0.004),0,1.30),m['krom'])
        # fönster med smala stolpar
        n=8; y0=-L/2+(1.55 if s<0 else 0.55); y1=L/2-0.45; p=(y1-y0)/n
        for i in range(n): box(0.024,p-0.055,0.98,(s*(W/2+0.003),y0+p*(i+.5),2.32),m['ruta'],0.05,3)
        # luckor för bagage
        for i,y in enumerate((-1.9,-0.6,0.7,2.0)): box(0.012,1.22,0.5,(s*(W/2+0.003),y,0.68),m['kaross'],0.02,2); box(0.02,0.14,0.03,(s*(W/2+0.012),y,0.86),m['krom'],0.006,2)
        # speglar
        box(0.035,0.03,0.5,(s*(W/2+0.02),-L/2-0.18,2.72),m['svart'],0.01,2,(0,s*0.35,0)); box(0.2,0.09,0.36,(s*(W/2+0.13),-L/2-0.2,2.36),m['svart'],0.035,3)
        hjul(s*(W/2-0.17),-3.6,0.5,0.28,m,s); hjul(s*(W/2-0.17),3.4,0.5,0.28,m,s)
    # dörr fram höger (x<0 är höger sett framåt -y)
    box(0.02,0.92,2.3,(-(W/2+0.004),-L/2+0.95,1.62),m['svart'],0.05,3)
    for q in (-0.225,0.225): box(0.02,0.4,2.12,(-(W/2+0.012),-L/2+0.95+q,1.62),m['ruta'],0.04,3)
    # vindruta, front, bakruta
    box(W-0.26,0.03,1.42,(0,-L/2-0.006,2.2),m['ruta'],0.1,4); box(0.03,0.035,1.38,(0,-L/2-0.012,2.2),m['svart'])
    box(W-0.5,0.03,0.24,(0,-L/2-0.008,3.02),m['svart'],0.04,3)
    box(W-0.06,0.12,0.34,(0,-L/2-0.03,0.52),m['svart'],0.05,3); box(1.2,0.03,0.16,(0,-L/2-0.01,1.12),m['svart'],0.02,2)
    for i in range(4): box(1.16,0.036,0.012,(0,-L/2-0.014,1.07+i*0.034),m['krom'])
    for s in (-1,1):
        for dx in (0,0.24): cyl(0.1,0.05,(s*(0.98-dx),-L/2-0.012,0.9),m['krom'],'Y',28,0.01); cyl(0.082,0.06,(s*(0.98-dx),-L/2-0.018,0.9),m['lykta'],'Y',28,0.012)
        box(0.16,0.04,0.09,(s*1.02,-L/2-0.012,1.08),m['blink'],0.015,2)
        box(0.14,0.04,0.36,(s*1.06,L/2+0.006,1.05),m['bak'],0.02,2)
        box(0.012,0.62,0.02,(s*0.35,-L/2-0.05,1.62),m['svart'],0,1,(0,0,0)).rotation_euler=(1.2,s*0.5,0)
    box(W-0.5,0.03,0.9,(0,L/2+0.004,2.4),m['ruta'],0.08,3); box(W-0.06,0.1,0.3,(0,L/2+0.02,0.5),m['svart'],0.05,3); box(1.7,0.02,0.8,(0,L/2+0.004,1.35),m['kaross'],0.03,2)
    box(1.5,3.2,0.16,(0,0.5,3.26),m['kaross'],0.06,3)
    klar('/home/claude/blender/buss.glb','/home/claude/blender/buss.png',(-7,-9.5,2.0),(0,-0.8,1.5))
def loft(sek,n=28):
    """sek: [(y, halvbredd, zbotten, ztopp, exponent, intag_topp)] -> sluten kropp"""
    bm=bmesh.new(); rad=[]
    for (y,w,zb,zt,e,tk) in sek:
        r=[]
        for i in range(n):
            a=2*math.pi*(i+0.5)/n; c,s=math.cos(a),math.sin(a); x=math.copysign(abs(c)**(2/e),c); z=math.copysign(abs(s)**(2/e),s); t=(z+1)/2
            r.append(bm.verts.new((x*w*(1-tk*t*t),y,zb+(zt-zb)*t)))
        rad.append(r)
    for a,b in zip(rad,rad[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(rad[0][::-1]); bm.faces.new(rad[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new('l'); bm.to_mesh(me); return obj(me)
def bil():
    ny(); m=M(); m['kaross'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.2,.024,.016,1)
    # herrgårdsvagn från 80-talet: rak, kantig kaross. framåt = -y
    L=4.4
    k=loft([(-2.18,0.70,0.36,0.70,7,0.04),(-2.14,0.80,0.30,0.80,8,0.05),(-1.95,0.85,0.27,0.86,9,0.05),(-0.95,0.87,0.25,0.93,10,0.05),(0.2,0.875,0.25,0.95,10,0.05),(1.9,0.87,0.27,0.96,10,0.05),(2.14,0.83,0.32,0.95,9,0.05),(2.18,0.74,0.40,0.90,7,0.04)],36)
    k.data.materials.append(m['kaross'])
    for y in (-1.38,1.32):
        c=cyl(0.375,3,(0,y,0.33),m['svart'],v=40); skar(k,c)
    box(1.45,3.7,0.3,(0,0,0.5),m['svart'])
    # hytt: glas som en kropp, taket och stolparna utanpå
    g=loft([(-0.98,0.74,0.90,0.95,9,0.02),(-0.42,0.775,0.90,1.385,9,0.13),(0.3,0.785,0.90,1.415,9,0.13),(1.6,0.785,0.90,1.40,9,0.13),(2.02,0.76,0.90,1.02,9,0.05)],36); g.data.materials.append(m['ruta'])
    t=loft([(-0.50,0.64,1.36,1.395,6,0.05),(-0.36,0.675,1.375,1.425,7,0.05),(0.4,0.69,1.395,1.45,8,0.05),(1.5,0.685,1.385,1.435,8,0.05),(1.70,0.66,1.35,1.40,6,0.05)],36); t.data.materials.append(m['kaross'])
    def stolpe(a,b,br,dj=0.03):
        a,b=Vector(a),Vector(b); d=b-a; bpy.ops.mesh.primitive_cube_add(size=1,location=(a+b)/2); o=bpy.context.object; o.scale=(dj,br,d.length); o.rotation_euler=d.to_track_quat('Z','Y').to_euler(); o.data.materials.append(m['kaross'])
    for s in (-1,1):
        stolpe((s*0.775,-0.97,0.92),(s*0.655,-0.44,1.385),0.06); stolpe((s*0.79,0.18,0.92),(s*0.672,0.20,1.40),0.07); stolpe((s*0.79,1.02,0.92),(s*0.672,0.98,1.40),0.07); stolpe((s*0.775,2.0,0.93),(s*0.655,1.66,1.375),0.15)
        box(0.012,3.9,0.045,(s*0.878,0,0.62),m['svart'],0.005,2); 
        for y in (-0.72,0.2,1.0): box(0.004,0.008,0.62,(s*0.873,y,0.62),m['svart'])
        for y in (0.02,0.86): box(0.018,0.13,0.025,(s*0.872,y,0.82),m['krom'],0.006,2)
        box(0.09,0.06,0.11,(s*0.90,-0.72,1.0),m['svart'],0.02,3)
        hjul(s*0.76,-1.38,0.32,0.2,m,s); hjul(s*0.76,1.32,0.32,0.2,m,s)
        box(0.36,0.05,0.17,(s*0.58,-2.165,0.70),m['lykta'],0.02,3); box(0.11,0.05,0.17,(s*0.815,-2.14,0.70),m['blink'],0.015,2); box(0.16,0.05,0.42,(s*0.72,2.165,0.72),m['bak'],0.02,3)
        box(0.03,1.7,0.03,(s*0.60,0.65,1.462),m['krom'],0.01,2)
    box(0.76,0.05,0.17,(0,-2.165,0.70),m['svart'],0.015,2)
    for i in range(7): box(0.012,0.056,0.15,(-0.33+i*0.11,-2.168,0.70),m['krom'])
    box(1.74,0.2,0.16,(0,-2.19,0.44),m['svart'],0.05,4); box(1.72,0.2,0.16,(0,2.19,0.46),m['svart'],0.05,4); box(1.6,0.03,0.025,(0,-2.295,0.46),m['krom'],0.008,2); box(1.6,0.03,0.025,(0,2.295,0.48),m['krom'],0.008,2)
    klar('/home/claude/blender/bil.glb','/home/claude/blender/bil.png',(-4.2,-4.6,1.55),(0,0,0.7))
{'buss':buss,'bil':bil}[sys.argv[-1]]()
