"""Entrauscht die Lichtkarte: Sie wird als leuchtende Tafel abfotografiert, der Entrauscher von Cycles arbeitet dabei mit.
Aufruf: python glaetten.py <licht.npy> <aus.npy>"""
import sys, bpy, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); a = np.load(sys.argv[1]).astype('f4')[::-1]; K = a.shape[0]
bild = bpy.data.images.new('L', K, K, float_buffer=True); b = np.ones((K, K, 4), 'f4'); b[..., :3] = np.minimum(a, 12); bild.pixels.foreach_set(b.ravel())
bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); t = n.new('ShaderNodeTexImage'); t.image = bild; t.interpolation = 'Closest'; e = n.new('ShaderNodeEmission'); z = n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(t.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], z.inputs[0]); o.data.materials.append(m)
c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1; k = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(k); k.location = (0, 0, 1); s = bpy.context.scene; s.camera = k; s.world = bpy.data.worlds.new('w')
s.render.engine = 'CYCLES'; s.cycles.samples = 1; s.cycles.pixel_filter_type = 'BOX'; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.denoising_input_passes = 'RGB'; s.render.resolution_x = s.render.resolution_y = K; s.view_settings.view_transform = 'Raw'
s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.filepath = '/tmp/w/licht.exr'; bpy.ops.render.render(write_still=True)
q = bpy.data.images.load('/tmp/w/licht.exr'); r = np.empty(K * K * 4, 'f4'); q.pixels.foreach_get(r); r = r.reshape(K, K, 4)[::-1, :, :3]; np.save(sys.argv[2], r.astype('f2')); print('glatt', a.mean(), r.mean())
