"""Compare frozen V2.1 semantic groups with V2.2 source and decoded GLBs."""
import bpy
import hashlib
import json
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
OLDER = ROOT / 'src/p23/assets/temple-v2-1'
NEW = ROOT / 'src/p23/assets/temple-v2-2'
GROUPS = ('base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial')
FROZEN = ('base', 'hall', 'finial')

def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

def source(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    result = {}
    for name in GROUPS:
        root = bpy.data.objects[name]
        objects = []
        for obj in sorted((o for o in bpy.data.objects if o.type == 'MESH' and o.parent == root), key=lambda o: o.name):
            mesh = obj.data
            geometry = {'name': obj.name,
                        'matrixWorld': [[round(float(c), 8) for c in row] for row in obj.matrix_world],
                        'vertices': [tuple(round(float(x), 8) for x in v.co) for v in mesh.vertices],
                        'faces': [tuple(p.vertices) for p in mesh.polygons]}
            finish = {'geometry': geometry,
                      'roles': [p.material_index for p in mesh.polygons],
                      'uv': [tuple(round(float(x), 8) for x in point.uv)
                             for point in mesh.uv_layers.active.data],
                      'properties': sorted((k, str(v)) for k, v in obj.items())}
            objects.append((geometry, finish))
        root_data = {'name': root.name, 'parent': root.parent.name if root.parent else None,
                     'matrixWorld': [[round(float(c), 8) for c in row] for row in root.matrix_world],
                     'properties': sorted((k, str(v)) for k, v in root.items())}
        result[name] = {'geometry': digest((root_data, [x[0] for x in objects])),
                        'complete': digest((root_data, [x[1] for x in objects])),
                        'sourceMeshes': len(objects)}
    return result

def glb(path):
    data = path.read_bytes()
    assert data[:4] == b'glTF'
    json_length, tag = struct.unpack_from('<I4s', data, 12)
    assert tag == b'JSON'
    document = json.loads(data[20:20 + json_length])
    bin_start = 20 + json_length
    bin_length, bin_tag = struct.unpack_from('<I4s', data, bin_start)
    assert bin_tag == b'BIN\x00'
    binary = memoryview(data)[bin_start + 8:bin_start + 8 + bin_length]
    components = {5121: ('B', 1), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
    dimensions = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def values(index):
        accessor = document['accessors'][index]
        view = document['bufferViews'][accessor['bufferView']]
        kind, byte_size = components[accessor['componentType']]
        width = dimensions[accessor['type']]
        offset = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
        stride = view.get('byteStride', width * byte_size)
        unpacker = struct.Struct('<' + kind * width)
        rows = [unpacker.unpack_from(binary, offset + i * stride) for i in range(accessor['count'])]
        return [tuple(round(float(x), 7) for x in row) for row in rows]
    nodes = document['nodes']
    assert {n.get('name') for n in nodes if n.get('name') in GROUPS} == set(GROUPS)
    result = {}
    for name in GROUPS:
        root = next(n for n in nodes if n.get('name') == name)
        children = [nodes[i] for i in root.get('children', []) if 'mesh' in nodes[i]]
        assert len(children) == 1, (name, len(children))
        child = children[0]
        root_transform = {key: root.get(key) for key in ('translation', 'rotation', 'scale', 'matrix')}
        child_transform = {key: child.get(key) for key in ('translation', 'rotation', 'scale', 'matrix')}
        full_triangles, bare_triangles = [], []
        material_data = []
        for primitive in document['meshes'][child['mesh']]['primitives']:
            attributes = {key: values(index) for key, index in primitive['attributes'].items()
                          if key in ('POSITION', 'NORMAL', 'TEXCOORD_0')}
            assert set(attributes) == {'POSITION', 'NORMAL', 'TEXCOORD_0'}
            indices = [int(row[0]) for row in values(primitive['indices'])]
            material_data.append(document['materials'][primitive['material']]['pbrMetallicRoughness'])
            for i in range(0, len(indices), 3):
                corners = [tuple((key, attributes[key][idx]) for key in sorted(attributes))
                           for idx in indices[i:i + 3]]
                bare = [tuple((key, attributes[key][idx]) for key in ('NORMAL', 'POSITION'))
                        for idx in indices[i:i + 3]]
                full_triangles.append(min(tuple(corners[j:] + corners[:j]) for j in range(3)))
                bare_triangles.append(min(tuple(bare[j:] + bare[:j]) for j in range(3)))
        result[name] = {'geometry': digest((root_transform, child_transform, sorted(bare_triangles))),
                        'complete': digest((root_transform, child_transform, sorted(full_triangles), material_data)),
                        'triangles': len(full_triangles)}
    images = document.get('images', [])
    assert len(images) == 1 and 'bufferView' in images[0]
    view = document['bufferViews'][images[0]['bufferView']]
    start = view.get('byteOffset', 0)
    result['embeddedAtlasSha256'] = hashlib.sha256(binary[start:start + view['byteLength']]).hexdigest()
    return result

old_source = source(OLDER / 'temple_v2_1.blend')
new_source = source(NEW / 'temple_v2_2.blend')
old_glb = glb(OLDER / 'temple_v2_1.glb')
new_glb = glb(NEW / 'temple_v2_2.glb')
assert old_glb['embeddedAtlasSha256'] == new_glb['embeddedAtlasSha256']
report = {'frozenGroups': {}, 'roofGeometry': {},
          'atlasBytesEqual': True, 'atlasEmbeddedSha256': old_glb['embeddedAtlasSha256']}
for name in GROUPS:
    assert old_source[name]['geometry'] == new_source[name]['geometry'], ('source geometry', name)
    assert old_glb[name]['geometry'] == new_glb[name]['geometry'], ('export geometry', name)
    if name in FROZEN:
        assert old_source[name]['complete'] == new_source[name]['complete'], ('source complete', name)
        assert old_glb[name]['complete'] == new_glb[name]['complete'], ('export complete', name)
        report['frozenGroups'][name] = {'sourceMeshes': new_source[name]['sourceMeshes'],
                                        'sourceSha256': new_source[name]['complete'],
                                        'decodedGlbSha256': new_glb[name]['complete'],
                                        'triangles': new_glb[name]['triangles']}
    else:
        assert old_source[name]['complete'] != new_source[name]['complete'], ('roof UV did not change', name)
        report['roofGeometry'][name] = {'sourceGeometrySha256': new_source[name]['geometry'],
                                        'decodedGlbGeometrySha256': new_glb[name]['geometry'],
                                        'triangles': new_glb[name]['triangles']}
print(json.dumps(report, indent=2))
