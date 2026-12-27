"""Original G1 volumetric folded-paper rock samples; Blender 5.3.1.

Run with Blender -b -t 4 --python tools/art/blender/p23/rock_v2_g1/build.py.
CT_ROCK_V2_OUT redirects all outputs for deterministic rebuild checks.
"""
from pathlib import Path
import bpy
import bmesh
import hashlib
import json
import math
import os
import struct

ROOT = Path(__file__).resolve().parents[5]
OUT = Path(os.environ.get('CT_ROCK_V2_OUT', ROOT / 'src/p23/assets/rock-v2-g1'))
OUT.mkdir(parents=True, exist_ok=True)
PALETTE = [
    '#655F58', '#8F877D', '#BAB0A0', '#806B56', '#AD9272', '#D5B996',
    '#58695C', '#82917B', '#AFBA9F', '#6C655B', '#9B8875', '#B8AA94',
]
KINDS = ('rockA', 'cliffA', 'ridgeA')
BUDGETS = {'rockA': 600, 'cliffA': 1800, 'ridgeA': 3000}


def digest(data):
    return hashlib.sha256(data).hexdigest()


bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.context.scene.unit_settings.system = 'METRIC'
atlas = OUT / 'paper_rock_v2_g1_512.png'
atlas.write_bytes((ROOT / 'src/p23/assets/rock-v1/paper_rock_v1_512.png').read_bytes())
image = bpy.data.images.load(str(atlas), check_existing=False)
image.pack()
material = bpy.data.materials.new('Paper Rock V2 G1 | matte shared atlas')
material.use_nodes = True
shader = material.node_tree.nodes.get('Principled BSDF')
shader.inputs['Metallic'].default_value = 0
shader.inputs['Roughness'].default_value = 1
texture = material.node_tree.nodes.new('ShaderNodeTexImage')
texture.image = image
material.node_tree.links.new(texture.outputs['Color'], shader.inputs['Base Color'])


def root(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


roots = {kind: root(f'{kind}_LOD0') for kind in KINDS}


def mesh_object(name, vertices, faces, roles, parent, craft):
    assert len(faces) == len(roles), name
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    mesh.materials.append(material)
    for face in mesh.polygons:
        face.material_index = 0
    uv = mesh.uv_layers.new(name='paperPrint')
    for polygon, role in zip(mesh.polygons, roles):
        # One atlas band per fold plane. UV variation exposes genuine paper fibre.
        for loop_id in polygon.loop_indices:
            x, y, z = mesh.vertices[mesh.loops[loop_id].vertex_index].co
            u = max(.06, min(.94, .49 + .036 * x + .015 * y))
            v = max(.18, min(.82, .48 + .026 * z))
            uv.data[loop_id].uv = (u, (role + v) / len(PALETTE))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj['craft'] = craft
    return obj


def cap_faces(start, count, center, reverse=False):
    return [(center, start + ((i + 1) % count), start + i) if reverse
            else (center, start + i, start + ((i + 1) % count))
            for i in range(count)]


def ring_shell(kind, parent):
    """A folded closed volume: irregular base, shoulders and offset crown."""
    count = 12
    width, depth, high = 1.42, 1.04, .52
    rings = []
    for level, (radius, z, dx, dy) in enumerate([
        (1.0, 0.0, 0.0, 0.0), (.985, .022, 0.0, 0.0), (.86, .19, -.045, .025),
        (.50, .405, .085, -.045), (.22, .48, .10, -.052),
    ]):
        ring = []
        for i in range(count):
            angle = 2 * math.pi * i / count
            irregular = 1 + .090 * math.sin(i * 2.17 + .6) + .055 * math.cos(i * 3.10)
            x = dx + width * .5 * radius * irregular * math.cos(angle)
            y = dy + depth * .5 * radius * (1 + .08 * math.cos(i * 2.31)) * math.sin(angle)
            dz = 0 if level == 0 else .016 * math.sin(i * 2.13 + level)
            ring.append((x, y, z + dz))
        rings.append(ring)
    vertices = [point for ring in rings for point in ring]
    bottom_center = len(vertices); vertices.append((0, 0, 0))
    top_center = len(vertices); vertices.append((.10, -.05, high))
    faces = []; roles = []
    for level in range(4):
        for i in range(count):
            a = level * count + i
            b = level * count + (i + 1) % count
            c = (level + 1) * count + (i + 1) % count
            d = (level + 1) * count + i
            # Two actual noncoplanar folded facets rather than a texture normal.
            faces.extend(((a, b, d), (b, c, d)))
            tone = (0, 1, 2)[(i // 2 + level - 1) % 3]
            roles.extend((11, 11) if level == 0 else
                         (tone, (tone + (i % 3 == 0)) % 3))
    faces.extend(cap_faces(0, count, bottom_center, reverse=True))
    roles.extend([9] * count)
    faces.extend(cap_faces(4 * count, count, top_center))
    roles.extend([1 if i % 3 else 2 for i in range(count)])
    return mesh_object('rockA closed irregular folded shell', vertices, faces, roles,
                       parent, 'one closed four-ring folded cardstock volume; full top and base')


def cliff_mass(name, parent, width, depth, height, origin, skew, ink):
    """A grounded closed stratum body with creases wrapping front and sides."""
    count = 10
    vertices = []
    for level, (radius, altitude, dx, dy) in enumerate([
        (1.0, 0, 0, 0), (.986, .012, 0, 0), (.84, .30, -.07, .08),
        (.68, .62, .06, .16), (.48, .96, skew, .24),
    ]):
        for i in range(count):
            angle = 2 * math.pi * i / count
            irregular = 1 + .10 * math.sin(i * 2.1 + ink) + .055 * math.cos(i * 3.07)
            x = origin[0] + dx + width * .5 * radius * irregular * math.cos(angle)
            y = origin[1] + dy + depth * .5 * radius * (1 + .06 * math.sin(i * 2.4)) * math.sin(angle)
            z = height * altitude + (0 if level < 2 else .045 * math.sin(i * 1.79 + ink))
            vertices.append((x, y, z))
    base_center = len(vertices); vertices.append((origin[0], origin[1], 0))
    crest_center = len(vertices); vertices.append((origin[0] + skew, origin[1] + .24, height))
    faces = []; roles = []
    for level in range(4):
        for i in range(count):
            a = level * count + i; b = level * count + (i + 1) % count
            c = (level + 1) * count + (i + 1) % count; d = (level + 1) * count + i
            faces.extend(((a, b, d), (b, c, d)))
            # Each value change follows a physical perimeter crease and thus
            # continues naturally around the front, side and back.
            role = (0, 1, 2)[(level - 1 + ink + i // 4) % 3]
            roles.extend((11, 11) if level == 0 else (role, role))
    faces.extend(cap_faces(0, count, base_center, reverse=True)); roles.extend([11] * count)
    faces.extend(cap_faces(4 * count, count, crest_center)); roles.extend([1] * count)
    return mesh_object(name, vertices, faces, roles, parent,
                       'grounded closed folded stratum; colored fold bands wrap front and both sides')


def cliff(parent):
    # Adjacent closed masses overlap near their base, all supported by ground.
    # No mid-air rail or centered horizontal cake tier is authored.
    cliff_mass('cliffA central folded load-bearing stratum', parent,
               2.35, 1.64, 2.70, (0, .27), -.19, 0)
    cliff_mass('cliffA left offset folded stratum', parent,
               1.52, 1.27, 1.92, (-.81, -.42), .11, 1)
    cliff_mass('cliffA right offset folded stratum', parent,
               1.32, 1.08, 1.48, (.81, -.36), -.08, 2)


def ridge(parent):
    """One continuous folded 3D canopy with front/back slopes and ground skirt."""
    nx, ny = 9, 5
    width, depth = 7.50, 3.65
    crest = [.12, 1.35, 3.20, 4.90, 3.48, 4.40, 3.20, 1.42, .10]
    vertices = []
    for j in range(ny):
        y_normal = j / (ny - 1) * 2 - 1
        for i in range(nx):
            x = width * (i / (nx - 1) - .5) * (.90 + .10 * (1 - abs(y_normal))) + .08 * math.sin(i * .85 + j * .71)
            drift = .13 * math.sin(i * .93)
            y = depth * .5 * y_normal * (1 + .06 * math.sin(i * 1.30)) + drift * (1 - abs(y_normal))
            slope = .055 + .945 * max(0, 1 - abs(y_normal - .11 * math.sin(i * .75)) ** 1.3)
            z = crest[i] * slope + (.035 if 0 < j < ny - 1 else 0)
            if i in (0, nx - 1): z *= .35
            vertices.append((x, y, z))
    faces = []; roles = []
    for j in range(ny - 1):
        for i in range(nx - 1):
            a, b = j * nx + i, j * nx + i + 1
            c, d = (j + 1) * nx + i + 1, (j + 1) * nx + i
            if (i + j) % 2:
                faces.extend(((a, b, c), (a, c, d)))
            else:
                faces.extend(((a, b, d), (b, c, d)))
            role = (6, 7, 8)[(i // 3 + j // 2) % 3]
            roles.extend((role, (6, 7, 8)[(i // 3 + j // 2 + (i % 3 == 0)) % 3]))
    # Only the perimeter has a short cut edge; the broad front and back are
    # the actual sloping folded canopy above, not upright background cards.
    perimeter = [i for i in range(nx)] + [j * nx + nx - 1 for j in range(1, ny)] + [
        (ny - 1) * nx + i for i in range(nx - 2, -1, -1)] + [j * nx for j in range(ny - 2, 0, -1)]
    bottom = []
    for index in perimeter:
        x, y, _ = vertices[index]
        bottom.append(len(vertices)); vertices.append((x, y, 0))
    center = len(vertices); vertices.append((0, 0, 0))
    for k, a in enumerate(perimeter):
        next_k = (k + 1) % len(perimeter)
        faces.append((a, perimeter[next_k], bottom[next_k], bottom[k])); roles.append(11)
        faces.append((center, bottom[next_k], bottom[k])); roles.append(9)
    return mesh_object('ridgeA continuous folded front back and side slopes',
                       vertices, faces, roles, parent,
                       'one continuous nonvertical folded canopy with short cut edge and closed base')


ring_shell('rockA', roots['rockA'])
cliff(roots['cliffA'])
ridge(roots['ridgeA'])

source = []
for obj in sorted((item for item in bpy.data.objects if item.type == 'MESH'), key=lambda item: item.name):
    bm = bmesh.new(); bm.from_mesh(obj.data)
    assert not any(edge.is_boundary or not edge.is_manifold for edge in bm.edges), obj.name
    bm.free()
    assert all(face.area > 1e-8 for face in obj.data.polygons), obj.name
    source.append({'name': obj.name, 'parent': obj.parent.name,
                   'verts': [[round(axis, 7) for axis in point.co] for point in obj.data.vertices],
                   'faces': [list(poly.vertices) for poly in obj.data.polygons]})
semantic_sha = digest(json.dumps(source, sort_keys=True, separators=(',', ':')).encode())
source_bounds = {}
for kind in KINDS:
    points = [tuple(vertex.co) for obj in bpy.data.objects
              if obj.type == 'MESH' and obj.parent == roots[kind]
              for vertex in obj.data.vertices]
    source_bounds[kind + '_LOD0'] = {
        'min': [min(point[axis] for point in points) for axis in range(3)],
        'max': [max(point[axis] for point in points) for axis in range(3)],
    }
blend = OUT / 'rock_v2_g1.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
glb = OUT / 'rock_v2_g1.glb'
bpy.ops.export_scene.gltf(filepath=str(glb), export_format='GLB',
                          export_apply=False, export_extras=True, export_yup=True)
data = glb.read_bytes()
assert data[:4] == b'glTF'
length, tag = struct.unpack_from('<I4s', data, 12)
assert tag == b'JSON'
gltf = json.loads(data[20:20 + length])
triangles = {}
for kind in KINDS:
    node = next(node for node in gltf['nodes'] if node.get('name') == kind + '_LOD0')
    meshes = [gltf['nodes'][i]['mesh'] for i in node.get('children', []) if 'mesh' in gltf['nodes'][i]]
    triangles[kind] = sum(gltf['accessors'][primitive['indices']]['count'] // 3
                          for mesh_id in meshes for primitive in gltf['meshes'][mesh_id]['primitives'])
    assert triangles[kind] <= BUDGETS[kind], (kind, triangles[kind])
assert len(gltf['materials']) == 1 and len(gltf['images']) == 1
assert len(data) <= 3 * 1024 * 1024
manifest = {
    'task': 'CT-P23A2-2-R1-G1-VOLUMETRIC-CRAFT-001',
    'version': 'Paper Rock V2.0 G1 candidate only',
    'license': 'Original CraftTravel procedural work',
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': [kind + '_LOD0' for kind in KINDS], 'budgets': BUDGETS,
    'exportTriangles': triangles, 'materialCount': len(gltf['materials']),
    'embeddedAtlasCount': len(gltf['images']), 'atlasOrigin': 'byte-identical copy of Paper Rock V1.0 atlas',
    'sourceComponentCount': len(source), 'sourceSemanticSha256': semantic_sha,
    'sourceBoundsBlenderMetres': source_bounds,
    'parameters': {'rockRingVertices': 12, 'rockShellRings': 5,
                   'cliffRingVerticesPerMass': 10, 'cliffMassRings': 5,
                   'cliffGroundedMasses': 3, 'ridgeGrid': [9, 5],
                   'atlasSize': [512, 512], 'randomness': 'none; fixed analytic folds'},
    'construction': {
        'rockA': 'one closed four-ring folded shell with irregular top and ground base',
        'cliffA': 'three grounded, offset, closed folded stratum masses with perimeter creases',
        'ridgeA': 'one continuous front/back/side folded canopy and closed bottom',
    },
    'generationCommand': 'Blender -b -t 4 --python tools/art/blender/p23/rock_v2_g1/build.py',
    'files': {p.name: {'bytes': p.stat().st_size, 'sha256': digest(p.read_bytes())}
              for p in (blend, glb, atlas)},
}
(OUT / 'rock_v2_g1_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'triangles': triangles, 'glbBytes': len(data),
                  'glbSha256': digest(data), 'atlasSha256': digest(atlas.read_bytes()),
                  'sourceObjects': len(source), 'semanticSha256': semantic_sha}))
