"""Hilfen für Blender: aus den Teilen von mensch.py werden Objekte mit Haut, Formen und Skelett."""
import bpy, math, numpy as np
from mathutils import Vector
def um(p): p = np.asarray(p, 'f8') / 10; return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1)   # Dezimeter, y oben -> Meter, z oben
def leer(): bpy.ops.wm.read_factory_settings(use_empty=True)
def stoff(name, bild=None, farbe=(1, 1, 1), rau=.6, schnitt=False, metall=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = metall; b.inputs['Base Color'].default_value = (*farbe, 1)
    if bild:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(bild, check_existing=True); m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if schnitt: m.node_tree.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return m
def objekt(name, d, boden, namen, mat=None, formen=True):
    """d wie aus Mensch.koerper() oder Mensch.sache()"""
    ben, tri = np.unique(d['tri'], return_inverse=True); tri = tri.reshape(-1, 3); p = um(d['p'][ben]); p[:, 2] -= boden
    me = bpy.data.meshes.new(name); me.from_pydata(p.tolist(), [], tri.tolist()); uv = me.uv_layers.new(name='UV'); uv.data.foreach_set('uv', np.asarray(d['uv'], 'f4').reshape(-1)); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); W = d['W'][ben]
    for b in np.nonzero(W.max(0) > .002)[0]:
        g = o.vertex_groups.new(name=namen[b])
        for v in np.nonzero(W[:, b] > .002)[0]: g.add([int(v)], float(W[v, b]), 'REPLACE')
    if formen:
        o.shape_key_add(name='Basis')
        for k, f in d['form'].items():
            q = um(f[ben])
            if np.abs(q).max() < 1e-4: continue
            s = o.shape_key_add(name=k); s.value = 0; s.data.foreach_set('co', (p + q).astype('f4').reshape(-1))
    if mat: me.materials.append(mat)
    return o
def skelett(m, boden):
    a = bpy.data.armatures.new('Skelett'); o = bpy.data.objects.new('Skelett', a); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); eb = []
    for n, v, h, t in m.knochen():
        b = a.edit_bones.new(n); b.head = Vector(um(h)) - Vector((0, 0, boden)); b.tail = Vector(um(t)) - Vector((0, 0, boden))
        if (b.tail - b.head).length < .01: b.tail = b.head + Vector((0, -.03, 0))
        if v >= 0: b.parent = eb[v]
        eb.append(b)
    bpy.ops.object.mode_set(mode='OBJECT'); return o
def binde(o, sk): o.parent = sk; q = o.modifiers.new('Skelett', 'ARMATURE'); q.object = sk
def licht(p, e, g, f=(1, 1, 1)): l = bpy.data.lights.new('L', 'AREA'); l.energy = e; l.size = g; l.color = f; o = bpy.data.objects.new('L', l); bpy.context.scene.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector((0, 0, 1.3)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
def foto(datei, von, nach, b=500, h=620, brenn=60, proben=20):
    s = bpy.context.scene; c = bpy.data.cameras.new('K'); c.lens = brenn; o = bpy.data.objects.new('K', c); s.collection.objects.link(o); o.location = von; o.rotation_euler = (Vector(nach) - Vector(von)).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    s.render.engine = 'CYCLES'; s.cycles.samples = proben; s.cycles.use_denoising = True; s.render.resolution_x = b; s.render.resolution_y = h; s.render.image_settings.file_format = 'JPEG'; s.render.filepath = datei
    if not s.world: s.world = bpy.data.worlds.new('W'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.05, .06, .08, 1)
    bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
