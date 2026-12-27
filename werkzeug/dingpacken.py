"""Packt kul/dinge/<name>.blend als ding_<name>.kul und Bilder <name>_dif/_nor/_arm.webp nach spiel/kulissen. Aufruf: python dingpacken.py name ..."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, json, struct, io
from PIL import Image
from netzbau import schreibe
Z = os.environ.get('NS', '/home/user/werk/nachtsiegel') + '/spiel/kulissen/'; D = '/home/user/werk/kul/dinge/'
for n in sys.argv[1:]:
    b = open(D + n + '.glb', 'rb').read(); l = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + l]); o0 = 28 + l
    def akz(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; return np.frombuffer(b, t, a['count'] * k, o0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    P, N, U, I = [], [], [], []; o = 0; fl = []
    for p in g['meshes'][0]['primitives']:
        A = p['attributes']; m = g['materials'][p['material']]; q = akz(A['POSITION'])
        if 'flame' in m['name']:
            l_ = []
            for v in q:
                k = next((k for k in l_ if np.hypot(k[0] - v[0], k[2] - v[2]) < .035), None)
                if k is None: l_.append([*map(float, v)])
                else: k[1] = min(k[1], float(v[1]))
            fl += [[round(x, 3), round(y, 3), round(z, 3), .032] for x, y, z in l_]; continue
        P.append(q); N.append(akz(A['NORMAL'])); U.append(akz(A['TEXCOORD_0'])); I.append(akz(p['indices']).reshape(-1, 3).astype('i8') + o); o += len(q); haupt = m
    P, N, U, I = map(np.concatenate, (P, N, U, I)); r = schreibe(f'{Z}ding_{n}.kul', P.astype('f8'), N, U, np.zeros((len(P), 2)), np.zeros(len(P), 'i4'), I, {'flammen': fl}); print(n, r, 'Flammen', len(fl))
    def bild(t): i = g['images'][g['textures'][t['index']]['source']]; v = g['bufferViews'][i['bufferView']]; return Image.open(io.BytesIO(b[o0 + v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB').resize((512, 512), Image.LANCZOS)
    pb = haupt['pbrMetallicRoughness']; bild(pb['baseColorTexture']).save(f'{Z}{n}_dif.webp', quality=84); bild(haupt['normalTexture']).save(f'{Z}{n}_nor.webp', quality=88); bild(pb['metallicRoughnessTexture']).save(f'{Z}{n}_arm.webp', quality=80)
