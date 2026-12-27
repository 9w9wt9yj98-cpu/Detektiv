import bpy, math, sys
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/detektiv/modeller/person_man.glb')
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
arm.animation_data_clear()
for pb in arm.pose.bones: pb.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
# armar längs sidan
def rot(n,ax,v):
    pb=arm.pose.bones[n]; m=pb.matrix.copy(); t=m.translation.copy()
    pb.matrix=Matrix.Translation(t)@Matrix.Rotation(v,4,ax)@Matrix.Translation(-t)@m; bpy.context.view_layer.update()
def rikta(n,till,mal):
    pb=arm.pose.bones[n]; d=(arm.pose.bones[till].head-pb.head).normalized(); q=d.rotation_difference(Vector(mal).normalized())
    m=pb.matrix.copy(); t=m.translation.copy(); pb.matrix=Matrix.Translation(t)@q.to_matrix().to_4x4()@Matrix.Translation(-t)@m; bpy.context.view_layer.update()
for s,sg in (('l',1),('r',-1)):
    rikta('upperarm_'+s,'lowerarm_'+s,(sg*0.16,0.10,-1)); rikta('lowerarm_'+s,'hand_'+s,(sg*0.0,0.02,-1)); rikta('hand_'+s,'middle_02_'+s,(-sg*0.05,-0.05,-1))
    rikta('thigh_'+s,'calf_'+s,(sg*0.03,0,-1)); rikta('calf_'+s,'foot_'+s,(sg*0.05,0,-1))
dg=bpy.context.evaluated_depsgraph_get()
import bmesh
bm=bmesh.new()
for o in bpy.data.objects:
    if o.type=='MESH' and 'eyebrow' not in o.name:
        e=o.evaluated_get(dg); me=e.to_mesh(); me.transform(o.matrix_world); bm.from_mesh(me); e.to_mesh_clear()
me=bpy.data.meshes.new('kropp'); bm.to_mesh(me); k=bpy.data.objects.new('kropp',me); bpy.context.collection.objects.link(k)
for o in list(bpy.data.objects):
    if o!=k: bpy.data.objects.remove(o)
# lägg på rygg: huvud mot +y
xs=[v.co.copy() for v in me.vertices]
h=max(v.z for v in xs); 
me.transform(Matrix.Rotation(-math.pi/2,4,'X'))   # z->y, framsida (-y) -> +z
zmin=min(v.co.z for v in me.vertices); ys=[v.co.y for v in me.vertices]
print('langd',min(ys),max(ys),'z',zmin,max(v.co.z for v in me.vertices),'x',min(v.co.x for v in me.vertices),max(v.co.x for v in me.vertices))
me.transform(Matrix.Translation((0,-(min(ys)+max(ys))/2,-zmin))); me.transform(Matrix.Scale(0.93,4))
bpy.context.view_layer.objects.active=k; k.select_set(True)
r=k.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=0.022; bpy.ops.object.modifier_apply(modifier='r')
k.modifiers.new('c','COLLISION'); k.collision.thickness_outer=0.006; k.collision.cloth_friction=12
bpy.ops.mesh.primitive_plane_add(size=6,location=(0,0,0)); g=bpy.context.object; g.modifiers.new('c','COLLISION'); g.collision.thickness_outer=0.004; g.collision.cloth_friction=30
# filten
NX,NY=72,140
bpy.ops.mesh.primitive_grid_add(x_subdivisions=NX,y_subdivisions=NY,size=1,location=(0,0,0.36)); t=bpy.context.object; t.scale=(1.12,2.16,1); t.rotation_euler=(0,0,0.05); bpy.ops.object.transform_apply(scale=True,rotation=True,location=True)
c=t.modifiers.new('cl','CLOTH'); s=c.settings; s.quality=8; s.mass=0.45; s.tension_stiffness=25; s.compression_stiffness=25; s.shear_stiffness=8; s.bending_stiffness=0.35; s.air_damping=2
c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=0.006; c.collision_settings.distance_min=0.006; c.collision_settings.collision_quality=3
sc=bpy.context.scene; sc.frame_end=90; c.point_cache.frame_end=90
# krympning ger veck
s.shrink_min=-0.06
for f in range(1,91): sc.frame_set(f)
bpy.context.view_layer.objects.active=t; bpy.ops.object.select_all(action='DESELECT'); t.select_set(True)
bpy.ops.object.modifier_apply(modifier='cl')
m=t.modifiers.new('sm','SMOOTH'); m.factor=0.4; m.iterations=2; bpy.ops.object.modifier_apply(modifier='sm')
so=t.modifiers.new('so','SOLIDIFY'); so.thickness=0.008; so.offset=1; so.use_rim_only=True; bpy.ops.object.modifier_apply(modifier='so')
de=t.modifiers.new('d','DECIMATE'); de.ratio=0.42; bpy.ops.object.modifier_apply(modifier='d')
for p in t.data.polygons: p.use_smooth=True
bpy.data.objects.remove(k); 
mat=bpy.data.materials.new('filt'); mat.use_nodes=True; mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.35,.32,.28,1); mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=0.95; t.data.materials.clear(); t.data.materials.append(mat); t.name='filt'
cs=[v.co for v in t.data.vertices]; print('filt x',min(v.x for v in cs),max(v.x for v in cs),'y',min(v.y for v in cs),max(v.y for v in cs),'z',min(v.z for v in cs),max(v.z for v in cs),len(t.data.polygons))
bpy.ops.export_scene.gltf(filepath='/home/claude/blender/tacke.glb',use_selection=True,export_animations=False)
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.render.resolution_x=720; sc.render.resolution_y=420
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); cam.location=(2.2,-1.2,1.5); cam.rotation_euler=(Vector((0,0,0.1))-cam.location).to_track_quat('-Z','Y').to_euler(); sc.camera=cam
l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA')); l.data.energy=80; l.data.size=0.6; l.location=(1.6,1.8,1.7); l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(l)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0.15
sc.render.filepath='/home/claude/blender/tacke.png'; bpy.ops.render.render(write_still=True)
