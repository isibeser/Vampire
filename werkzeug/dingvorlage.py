"""Macht aus den fertigen CC0-Modellen kleine Netze: kul/dinge/<name>.blend (zum Lichtrechnen) und <name>.glb"""
import bpy, sys; from mathutils import Matrix
D, Z = '/home/user/werk/probe/dinge/', '/home/user/werk/kul/dinge/'
def mache(name, datei, wer, ziel, vor=None, flammen=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{D}{datei}/{datei}_1k.gltf'); l = [o for o in bpy.data.objects if o.type == 'MESH' and wer(o.name)]; [print(o.name, len(o.data.polygons), tuple(round(v, 2) for v in o.dimensions), tuple(round(v, 2) for v in o.matrix_world.translation), [m.name for m in o.data.materials]) for o in l]
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]
    if len(l) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; me = o.data; me.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); me.calc_loop_triangles(); t = len(me.loop_triangles)
    if vor: me.transform(vor(o))
    if t > ziel:
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0002); bm.to_mesh(me); bm.free()
        q = o.modifiers.new('d', 'DECIMATE'); q.ratio = ziel / t; bpy.context.view_layer.update(); neu = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = neu
    o.name = o.data.name = name; print(name, t, '->', len(o.data.polygons), tuple(round(v, 2) for v in o.dimensions))
    for q in list(bpy.data.objects):
        if q is not o: bpy.data.objects.remove(q)
    for m in list(bpy.data.meshes):
        if m is not o.data: bpy.data.meshes.remove(m)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=Z + name + '.glb', export_format='GLB', export_yup=True, export_image_format='JPEG', export_image_quality=85, export_animations=False, use_selection=True); bpy.ops.wm.save_as_mainfile(filepath=Z + name + '.blend')
def mitte(o):
    c = [sum(v.co[k] for v in o.data.vertices) / len(o.data.vertices) for k in (0, 1)]; return Matrix.Translation((-c[0], -c[1], -min(v.co.z for v in o.data.vertices)))
if __name__ == '__main__':
    mache('leuchter', 'brass_candleholders', lambda n: n.endswith('_03'), 5200, mitte); mache('statue', 'gothic_statue', lambda n: True, 6500, mitte); mache('brocken', 'boulder_01', lambda n: True, 420, mitte)
