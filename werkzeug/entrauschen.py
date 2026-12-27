import bpy, os, numpy as np
def glatt(a, name):
    """a: (K, K, 3) mit Zeile 0 unten. OpenImageDenoise über Cycles."""
    bpy.ops.wm.read_factory_settings(use_empty=True); K = a.shape[0]; bild = bpy.data.images.new('L', K, K, float_buffer=True); b = np.ones((K, K, 4), 'f4'); b[..., :3] = np.minimum(a, 12); bild.pixels.foreach_set(b.ravel())
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; m = bpy.data.materials.new('m'); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); t = n.new('ShaderNodeTexImage'); t.image = bild; t.interpolation = 'Closest'; e = n.new('ShaderNodeEmission'); z = n.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(t.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], z.inputs[0]); o.data.materials.append(m)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1; k = bpy.data.objects.new('c', c); s = bpy.context.scene; s.collection.objects.link(k); k.location = (0, 0, 1); s.camera = k; s.world = bpy.data.worlds.new('w')
    s.render.engine = 'CYCLES'; s.cycles.samples = 1; s.cycles.pixel_filter_type = 'BOX'; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.denoising_input_passes = 'RGB'; s.render.resolution_x = s.render.resolution_y = K; s.view_settings.view_transform = 'Raw'; s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('KERNE', '4'))
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.filepath = name + '.exr'; bpy.ops.render.render(write_still=True)
    q = bpy.data.images.load(name + '.exr'); r = np.empty(K * K * 4, 'f4'); q.pixels.foreach_get(r); os.remove(name + '.exr'); return r.reshape(K, K, 4)[..., :3]
