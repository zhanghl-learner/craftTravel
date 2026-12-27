"""Original folded-card Paper Rock V1.0 assets (Blender 5.3.1).

Run: Blender -b -t 4 --python tools/art/blender/p23/rock_v1/build.py
Set CT_ROCK_OUT to an isolated output directory for reproducibility checks.
--g1 builds only rockA, cliffA and ridgeA LOD0 craft samples.
"""
import bpy
import hashlib
import json
import math
import os
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[5]
OUT = Path(os.environ.get('CT_ROCK_OUT', str(ROOT / 'src/p23/assets/rock-v1')))
OUT.mkdir(parents=True, exist_ok=True)
G1_ONLY = '--g1' in sys.argv
SEED = 23022
SIZE = 512
KINDS = ('rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB')
CONFIG = {
    'rockA': ('roadside low wide', 1.42, .52, .78, (0, 1, 2)),
    'rockB': ('shoreline leaning', 1.13, 1.12, .75, (3, 4, 5)),
    'rockC': ('irregular broken block', 1.58, .79, 1.04, (6, 7, 8)),
    'cliffA': ('gentle stepped wall', 3.10, 2.70, 1.05, (0, 1, 2)),
    'cliffB': ('steep cut wall', 2.65, 4.02, .96, (3, 4, 5)),
    'ridgeA': ('continuous calm ridge', 7.50, 4.90, 1.48, (6, 7, 8)),
    'ridgeB': ('staggered multiple peaks', 6.80, 6.70, 1.65, (0, 1, 2)),
}
PALETTE = [
    ('#655F58', 'warm grey shadow'), ('#8F877D', 'warm grey middle'),
    ('#BAB0A0', 'warm grey light'), ('#806B56', 'sandstone shadow'),
    ('#AD9272', 'sandstone middle'), ('#D5B996', 'sandstone light'),
    ('#58695C', 'grey green shadow'), ('#82917B', 'grey green middle'),
    ('#AFBA9F', 'grey green light'), ('#6C655B', 'reverse grey'),
    ('#9B8875', 'reverse sandstone'), ('#B8AA94', 'cut cardstock core'),
]
CORE = 11
PROFILES = {
    'rockA': (.14, .39, .66, .73, .67, .48, .13),
    'rockB': (.14, .30, .45, .65, 1, .78, .08),
    'rockC': (.10, .56, .83, .66, .94, .51, .15),
    'cliffA': (.16, .27, .32, .46, .48, .56, .58, .66, .67, .69, .54, .38, .16),
    'cliffB': (.10, .19, .31, .35, .37, .55, .58, .77, .97, 1, .70, .36, .12),
    'ridgeA': (.08, .21, .34, .39, .42, .56, .70, .77, .80, .68, .54, .35, .13),
    'ridgeB': (.08, .28, .56, .57, .43, .66, .83, .90, .60, .65, .78, .49, .13),
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def linear(hexcode):
    def channel(k):
        value = int(hexcode[k:k + 2], 16) / 255
        return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4
    return (channel(1), channel(3), channel(5), 1)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.context.scene.unit_settings.system = 'METRIC'
rng = np.random.default_rng(SEED)
image = bpy.data.images.new('Paper Rock Material V1 | original', width=SIZE, height=SIZE, alpha=True)
pixels = np.ones((SIZE, SIZE, 4), dtype=np.float32)
xx = np.arange(SIZE, dtype=np.float32)[None, :]
yy = np.arange(SIZE, dtype=np.float32)[:, None]
pulp = .012 * np.sin(xx * .049 + yy * .017) + .006 * np.cos(xx * .012 - yy * .068)
grain = rng.normal(0, .0035, (SIZE, SIZE)).astype(np.float32)
for band, (hexcode, _) in enumerate(PALETTE):
    y0, y1 = band * SIZE // len(PALETTE), (band + 1) * SIZE // len(PALETTE)
    color = np.array([int(hexcode[k:k + 2], 16) / 255 for k in (1, 3, 5)], dtype=np.float32)
    pixels[y0:y1, :, :3] = np.clip(color * (1 + pulp[y0:y1] + grain[y0:y1])[:, :, None], 0, 1)
image.pixels.foreach_set(pixels.ravel())
image.update()
atlas = OUT / 'paper_rock_v1_512.png'
image.filepath_raw = str(atlas)
image.file_format = 'PNG'
image.save()
image.pack()

materials = []
for role, (hexcode, name) in enumerate(PALETTE):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    shader = material.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Metallic'].default_value = 0
    shader.inputs['Roughness'].default_value = 1
    texture = material.node_tree.nodes.new('ShaderNodeTexImage')
    texture.image = image
    material.node_tree.links.new(texture.outputs['Color'], shader.inputs['Base Color'])
    material.diffuse_color = linear(hexcode)
    material['atlasBand'] = role
    materials.append(material)

def root(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj

ROOTS = {(kind, lod): root(f'{kind}_LOD{lod}') for kind in KINDS
         for lod in ((0,) if G1_ONLY else (0, 1, 2))
         if not G1_ONLY or kind in ('rockA', 'cliffA', 'ridgeA')}

def closed_card(name, front, front_faces, front_roles, normal, parent, back_role):
    """A real closed cardstock sheet with front folds, back and cut edge."""
    assert len(front_faces) == len(front_roles)
    n = len(front)
    vertices = list(front) + [tuple(p[i] + normal[i] for i in range(3)) for p in front]
    faces = list(front_faces)
    roles = list(front_roles)
    faces.extend(tuple(n + i for i in reversed(face)) for face in front_faces)
    roles.extend([back_role] * len(front_faces))
    edges = {}
    for face in front_faces:
        for a, b in zip(face, face[1:] + face[:1]):
            edges.setdefault(tuple(sorted((a, b))), []).append((a, b))
    assert all(len(directions) in (1, 2) for directions in edges.values()), name
    for directions in edges.values():
        if len(directions) == 1:
            a, b = directions[0]
            faces.append((a, b, n + b, n + a))
            roles.append(CORE)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for material in materials:
        mesh.materials.append(material)
    for polygon, role in zip(mesh.polygons, roles):
        polygon.material_index = role
    uv = mesh.uv_layers.new(name='rockPaperUV')
    for polygon in mesh.polygons:
        role = polygon.material_index
        for index in polygon.loop_indices:
            x, y, z = mesh.vertices[mesh.loops[index].vertex_index].co
            u = max(.04, min(.96, .5 + .036 * x + .014 * y))
            v = max(.20, min(.80, .48 + .023 * z))
            uv.data[index].uv = (u, (role + v) / len(PALETTE))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj['cardThicknessMetres'] = round(math.sqrt(sum(value * value for value in normal)), 6)
    obj['frontRoles'] = ','.join(str(role) for role in sorted(set(front_roles)))
    obj['backRole'] = back_role
    obj['cutEdgeRole'] = CORE
    return obj

def profile_indices(kind, lod):
    length = len(PROFILES[kind])
    if lod == 0:
        return list(range(length))
    if lod == 1:
        return sorted(set([0, length - 1, *range(1, length - 1, 2),
                           max(range(length), key=lambda i: PROFILES[kind][i])]))
    return sorted(set([0, length - 1, *range(2, length - 2, 2),
                       max(range(length), key=lambda i: PROFILES[kind][i])]))

def section(kind, lod, layer, parent, width, height, yaw, offset, role_shift=0):
    profile = PROFILES[kind]
    choices = profile_indices(kind, lod)
    c, s = math.cos(yaw), math.sin(yaw)
    front = []
    for i in choices:
        x = width * (i / (len(profile) - 1) - .5)
        height_at_x = height * profile[i] * (1 + .018 * math.sin(i * 2.4 + layer * 1.7))
        ridge = .018 * height * math.sin(i * 2.3 + layer * .8)
        for z, depth in ((0, 0), (height_at_x, ridge)):
            front.append((offset[0] + x * c - depth * s,
                          offset[1] + x * s + depth * c, z))
    faces = []
    for slot in range(len(choices) - 1):
        a, b = slot * 2, (slot + 1) * 2
        faces.extend(((a, b, b + 1), (a, b + 1, a + 1)))
    roles = [CONFIG[kind][4][(slot // 6 + role_shift + 1) % 3]
             for slot in range(len(faces))]
    # The reverse is printed on the same muted middle-tone paper. A dark solid
    # reverse became a black wall when seen against the preview's key light.
    back = CONFIG[kind][4][1]
    thickness = .020 if kind.startswith('rock') else .032 if kind.startswith('cliff') else .044
    return closed_card(f'{kind} LOD{lod} folded relief layer {layer}', front, faces, roles,
                       (-s * thickness, c * thickness, 0), parent, back)

def cliff_stratum(kind, lod, index, parent, width, height, depth):
    # An independently cut/offset lamina attached to the first cliff face.
    # Distinct end heights and widths avoid an evenly striped texture illusion.
    center = [-.21, .18, -.04][index]
    span = [.67, .54, .38][index] * width
    low = [.19, .41, .61][index] * height
    high = low + [.095, .10, .085][index] * height
    y = -.24 * depth - .014 - .005 * index
    tilt = [1, -1, 1][index]
    front = [(center - span / 2, y, low - .014 * height * tilt),
             (center - .09 * width, y - .012, low + .006 * height),
             (center + span / 2, y, low + .018 * height * tilt),
             (center + span / 2 - .035 * width, y, high + .019 * height * tilt),
             (center + .02 * width, y - .015, high + .003 * height),
             (center - span / 2 + .035 * width, y, high - .017 * height * tilt),
             (center, y - .020, (low + high) / 2)]
    faces = [(6, i, (i + 1) % 6) for i in range(6)]
    roles = [CONFIG[kind][4][1 + ((i + index) % 3 == 0)] for i in range(6)]
    return closed_card(f'{kind} LOD{lod} stepped cut stratum {index}', front,
                       faces, roles, (0, -.020 - index * .003, 0), parent, CONFIG[kind][4][1])

for (kind, lod), parent in ROOTS.items():
    _, width, height, depth, _ = CONFIG[kind]
    if kind.startswith('rock'):
        sections = [(.00, 1.0, 1.0, (0, -.12 * depth), 0),
                    (.52, .84, .88, (-.08 * width, .15 * depth), 1),
                    (-.61, .72, .72, (.12 * width, .20 * depth), 2)]
        if lod == 0:
            sections += [(.30, .45, .57, (.19 * width, -.01 * depth), 0),
                         (-.30, .41, .52, (-.20 * width, .05 * depth), 1)]
        if lod == 2:
            sections = sections[:2]
    elif kind.startswith('cliff'):
        sections = [(.04, 1.0, 1.0, (0, -.24 * depth), 0),
                    (-.06, .88, .89, (-.07 * width, .01 * depth), 1),
                    (.10, .72, .78, (.11 * width, .19 * depth), 2),
                    (-.22, .51, .66, (-.17 * width, .31 * depth), 1)]
        if lod == 0:
            sections += [(.22, .40, .48, (.20 * width, .35 * depth), 0),
                         (-.10, .31, .38, (-.26 * width, -.08 * depth), 2)]
        if lod == 2:
            sections = sections[:3]
    else:
        sections = [(.035, 1.0, 1.0, (0, -.40 * depth), 0),
                    (-.04, .93, .90, (-.035 * width, -.11 * depth), 1),
                    (.08, .84, .79, (.065 * width, .17 * depth), 2),
                    (-.12, .72, .70, (-.12 * width, .38 * depth), 1)]
        if lod == 0:
            sections += [(.18, .55, .55, (.18 * width, .42 * depth), 0)]
    for index, (yaw, width_scale, height_scale, offset, shift) in enumerate(sections):
        section(kind, lod, index, parent, width * width_scale,
                height * height_scale, yaw, offset, shift)
    if kind.startswith('cliff'):
        for index in range(3 if lod == 0 else 2 if lod == 1 else 1):
            cliff_stratum(kind, lod, index, parent, width, height, depth)

source_counts = {}
source_bounds = {}
for (kind, lod), parent in ROOTS.items():
    children = [child for child in bpy.data.objects if child.type == 'MESH' and child.parent == parent]
    source_counts[parent.name] = len(children)
    points = [tuple(child.matrix_world @ vertex.co) for child in children for vertex in child.data.vertices]
    source_bounds[parent.name] = {'min': [min(p[i] for p in points) for i in range(3)],
                                  'max': [max(p[i] for p in points) for i in range(3)]}

stem = 'rock_v1'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f'{stem}.blend'))
for parent in ROOTS.values():
    children = [child for child in bpy.data.objects if child.type == 'MESH' and child.parent == parent]
    ids = [child.name for child in children]
    bpy.ops.object.select_all(action='DESELECT')
    for child in children:
        child.select_set(True)
    bpy.context.view_layer.objects.active = children[0]
    if len(children) > 1:
        bpy.ops.object.join()
    merged = [child for child in bpy.data.objects if child.type == 'MESH' and child.parent == parent][0]
    merged.name = parent.name + ' export folded cards'
    merged['sourceComponentCount'] = len(ids)
    merged['sourceComponentIds'] = json.dumps(ids)
    for polygon in merged.data.polygons:
        polygon.material_index = 0
    merged.data.materials.clear()
    merged.data.materials.append(materials[0])

bpy.ops.export_scene.gltf(filepath=str(OUT / f'{stem}.glb'), export_format='GLB',
                          export_apply=False, export_extras=True, export_yup=True)
data = (OUT / f'{stem}.glb').read_bytes()
assert data[:4] == b'glTF'
size, tag = struct.unpack_from('<I4s', data, 12)
assert tag == b'JSON'
gltf = json.loads(data[20:20 + size])
triangles = {}
for (kind, lod), parent in ROOTS.items():
    node = next(node for node in gltf['nodes'] if node.get('name') == parent.name)
    children = [gltf['nodes'][index]['mesh'] for index in node.get('children', [])
                if 'mesh' in gltf['nodes'][index]]
    assert len(children) == 1, parent.name
    triangles[parent.name] = sum(gltf['accessors'][primitive['indices']]['count'] // 3
                                 for mesh_index in children
                                 for primitive in gltf['meshes'][mesh_index]['primitives'])
assert len(gltf['materials']) == 1 and len(gltf['images']) == 1
manifest = {
    'task': 'CT-P23A2-2-PAPER-ROCK-001', 'stage': 'G1 sample' if G1_ONLY else 'V1.0 candidate',
    'license': 'Original CraftTravel procedural work', 'seed': SEED,
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': list(triangles), 'assetIds': list(KINDS if not G1_ONLY else ('rockA', 'cliffA', 'ridgeA')),
    'intendedUses': {kind: CONFIG[kind][0] for kind in KINDS},
    'designDimensionsMetres': {kind: {'width': CONFIG[kind][1], 'height': CONFIG[kind][2],
                                     'depth': CONFIG[kind][3]} for kind in KINDS},
    'palette': [{'hex': color, 'name': name} for color, name in PALETTE],
    'atlas': atlas.name, 'atlasSize': [SIZE, SIZE], 'atlasColorSpace': 'sRGB',
    'craft': 'independent grounded closed folded relief cards; overlaps between authored layers intentional',
    'sourceMeshCounts': source_counts, 'sourceBoundsBlenderMetres': source_bounds,
    'exportTriangles': triangles, 'exportMeshCount': len(gltf['meshes']),
    'exportMaterialCount': len(gltf['materials']), 'embeddedImageCount': len(gltf['images']),
    'generationCommand': 'Blender -b -t 4 --python tools/art/blender/p23/rock_v1/build.py',
    'files': {name: {'bytes': (OUT / name).stat().st_size,
                     'sha256': sha((OUT / name).read_bytes())}
              for name in (f'{stem}.blend', f'{stem}.glb', atlas.name)},
}
(OUT / f'{stem}_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'stage': manifest['stage'], 'triangles': triangles,
                  'glbBytes': len(data), 'glbSha256': sha(data),
                  'atlasSha256': sha(atlas.read_bytes())}))
