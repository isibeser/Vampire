"""Überträgt die freien Bewegungen (Quaternius, CC0) auf das Skelett des Helden und schreibt die GLB-Datei.
Aufruf: python bewegung.py <held.blend> <aus.glb>"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import bpy, math; from mathutils import Matrix, Vector
WAHL = {'Idle_Loop': 'stehen', 'Walk_Formal_Loop': 'gehen', 'Jog_Fwd_Loop': 'laufen', 'Sprint_Loop': 'rennen', 'Sword_Attack': 'hieb', 'Interact': 'greifen', 'Idle_Torch_Loop': 'leuchten'}
bpy.ops.wm.open_mainfile(filepath=sys.argv[1]); sc = bpy.context.scene; Z = bpy.data.objects['Skelett']; eigen = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath='/home/user/j-ponzo/gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard.gltf'); neu = [o for o in bpy.data.objects if o not in eigen]; Q = next(o for o in neu if o.type == 'ARMATURE')
paare = {'pelvis': 'DEF-hips', 'spine_01': 'DEF-spine.001', 'spine_02': 'DEF-spine.002', 'spine_03': 'DEF-spine.003', 'neck_01': 'DEF-neck', 'head': 'DEF-head'}
for s in 'lr':
    S = s.upper(); paare |= {'clavicle_' + s: 'DEF-shoulder.' + S, 'upperarm_' + s: 'DEF-upper_arm.' + S, 'lowerarm_' + s: 'DEF-forearm.' + S, 'hand_' + s: 'DEF-hand.' + S, 'thigh_' + s: 'DEF-thigh.' + S, 'calf_' + s: 'DEF-shin.' + S, 'foot_' + s: 'DEF-foot.' + S, 'ball_' + s: 'DEF-toe.' + S}
    for f, g in (('index', 'f_index'), ('middle', 'f_middle'), ('ring', 'f_ring'), ('pinky', 'f_pinky'), ('thumb', 'thumb')):
        for k in '123': paare[f'{f}_0{k}_{s}'] = f'DEF-{g}.0{k}.{S}'
MQ = Q.matrix_world.copy(); rs = {}; rt = {}; nq = lambda M: M.to_quaternion().normalized()
def kind(bone): return bone.children[0].head_local if len(bone.children) == 1 else bone.tail_local
def richtung(arm, M, n, folge):   # Richtung zum nächsten Gelenk statt zur (oft beliebigen) Knochenspitze
    b = arm.data.bones[n]; e = arm.data.bones[folge].head_local if folge else b.tail_local; return ((M @ e) - (M @ b.head_local)).normalized()
FOLGE = {'pelvis': 'spine_01', 'spine_01': 'spine_02', 'spine_02': 'spine_03', 'spine_03': 'neck_01', 'neck_01': 'head'}
for s in 'lr':
    FOLGE |= {f'clavicle_{s}': f'upperarm_{s}', f'upperarm_{s}': f'lowerarm_{s}', f'lowerarm_{s}': f'hand_{s}', f'hand_{s}': f'middle_01_{s}', f'thigh_{s}': f'calf_{s}', f'calf_{s}': f'foot_{s}', f'foot_{s}': f'ball_{s}'}
    for f in ('index', 'middle', 'ring', 'pinky', 'thumb'): FOLGE |= {f'{f}_01_{s}': f'{f}_02_{s}', f'{f}_02_{s}': f'{f}_03_{s}'}
vor = {}
for b in Z.data.bones:   # Ruhehaltungen: unser Mensch steht mit schrägen Armen, die Vorlage im T
    q = paare.get(b.name); rt[b.name] = b.matrix_local.to_quaternion()
    if not q: continue
    f = FOLGE.get(b.name); a = richtung(Z, Matrix(), b.name, f); 
    if f: c = richtung(Q, MQ, q, paare[f]); C = a.rotation_difference(c)
    else: C = vor.get(b.parent.name, a.rotation_difference(a))
    if b.name in ('pelvis', 'spine_01', 'spine_02', 'spine_03', 'head'): C = a.rotation_difference(a)
    vor[b.name] = C; rs[b.name] = nq(MQ @ Q.data.bones[q].matrix_local).inverted() @ C @ rt[b.name]
bein = lambda arm, M, a, b: (M @ arm.data.bones[a].head_local - M @ arm.data.bones[b].head_local).length
mass = bein(Z, Matrix(), 'thigh_l', 'foot_l') / bein(Q, MQ, 'DEF-thigh.L', 'DEF-foot.L'); hq = MQ @ Q.data.bones['DEF-hips'].head_local; hz = Z.data.bones['pelvis'].head_local.copy(); ordnung = [b.name for b in Z.data.bones]
for pb in Z.pose.bones: pb.rotation_mode = 'QUATERNION'
Z.animation_data_create(); Q.animation_data_create(); fertig = []
for alt, name in WAHL.items():
    a = next(x for x in bpy.data.actions if x.name.split('_Rig')[0] == alt or x.name == alt); Q.animation_data.action = a
    if hasattr(Q.animation_data, 'action_slot') and a.slots: Q.animation_data.action_slot = a.slots[0]
    for tr in Q.animation_data.nla_tracks: tr.mute = True
    f0, f1 = map(int, a.frame_range); neu_a = bpy.data.actions.new(name); neu_a.use_fake_user = True; Z.animation_data.action = neu_a; letzt = {}
    for f in range(f0, f1 + 1):
        sc.frame_set(f); welt = {}
        for n in ordnung:
            pb = Z.pose.bones[n]; b = pb.bone; q = paare.get(n); pw = welt[b.parent.name] if b.parent else rt[n]; pr = rt[b.parent.name] if b.parent else rt[n]
            if q: welt[n] = nq(MQ @ Q.pose.bones[q].matrix) @ rs[n]
            elif b.parent: welt[n] = pw @ (pr.inverted() @ rt[n])
            else: welt[n] = rt[n]
            l = (rt[n].inverted() @ pr) @ (pw.inverted() @ welt[n]) if b.parent else rt[n].inverted() @ welt[n]
            if n in letzt and l.dot(letzt[n]) < 0: l.negate()
            letzt[n] = l.copy(); pb.rotation_quaternion = l
            if q: pb.keyframe_insert('rotation_quaternion', frame=f - f0)
            if n == 'pelvis': d = (MQ @ Q.pose.bones['DEF-hips'].matrix).translation - hq; pb.location = rt[n].inverted() @ (d * mass); pb.keyframe_insert('location', frame=f - f0)
    fertig.append(neu_a)
for o in neu: bpy.data.objects.remove(o)
for a in list(bpy.data.actions):
    if a not in fertig: bpy.data.actions.remove(a)
Z.animation_data.action = None
for a in fertig:
    t = Z.animation_data.nla_tracks.new(); t.name = a.name; s = t.strips.new(a.name, 0, a)
    if hasattr(s, 'action_slot') and a.slots: s.action_slot = a.slots[0]
    t.mute = True
for pb in Z.pose.bones: pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
# gleiche Stoffe zu einem Netz zusammenlegen
gruppen = {}
for o in bpy.data.objects:
    if o.type == 'MESH' and not o.data.shape_keys: gruppen.setdefault(o.data.materials[0].name, []).append(o)
for n, l in gruppen.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]
    if len(l) > 1: bpy.ops.object.join()
    l[0].name = n; l[0].data.name = n
for m in bpy.data.materials:   # Bilder kommen im Spiel dazu, nicht in die Datei
    for x in [x for x in m.node_tree.nodes if x.type == 'TEX_IMAGE']: m.node_tree.nodes.remove(x)
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[1].replace('.blend', '_fertig.blend'))
bpy.ops.export_scene.gltf(filepath=sys.argv[2], export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_morph_normal=False, export_yup=True, export_skins=True, export_def_bones=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_optimize_animation_size=True, export_force_sampling=False)
print('GLB', os.path.getsize(sys.argv[2]) // 1024, 'KB', [a.name for a in fertig])
