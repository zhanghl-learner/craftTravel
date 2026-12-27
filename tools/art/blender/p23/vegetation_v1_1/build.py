"""Original Paper Vegetation V1.1: four folded-card species, one shared atlas.

Blender 5.3.1: blender -b -t 4 --python tools/art/blender/p23/vegetation_v1_1/build.py
Pass -- --g1 for the four LOD0 craft samples before completing all LODs.
The source .blend keeps every card editable; export joins cards only per LOD root.
"""
import bpy
import hashlib
import json
import math
import random
import struct
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / 'src/p23/assets/vegetation-v1-1'
OUT.mkdir(parents=True, exist_ok=True)
G1_ONLY = '--g1' in sys.argv
SEED = 23021
SIZE = 512
PALETTE = [
    ('#355E4B', 'pine shadow'), ('#52785C', 'pine middle'),
    ('#7FA178', 'pine light'), ('#68845B', 'broadleaf shadow'),
    ('#9CAF80', 'broadleaf middle'), ('#C4D09F', 'broadleaf light'),
    ('#DA9FA6', 'blossom shadow'), ('#EABDC0', 'blossom middle'),
    ('#F5D9D1', 'blossom light'), ('#85664C', 'folded trunk'),
    ('#80996A', 'shrub green'), ('#938A75', 'paper core'),
]
CORE = 11
HEIGHTS = {'pine': 2.60, 'broadleaf': 2.26, 'blossom': 2.56, 'shrub': .78}
THICKNESS = {'foliage': .018, 'trunk': .028, 'shrub': .014}
LODS = (0,) if G1_ONLY else (0, 1, 2)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.context.scene.unit_settings.system = 'METRIC'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def srgb_linear(value):
    value /= 255
    return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4

# Twelve horizontal printed-card inks. Every pixel belongs to the same original
# generated texture; small seeded pulp variation stays subordinate to geometry.
rng = np.random.default_rng(SEED)
image = bpy.data.images.new('Paper Environment Material V1.1 | original',
                            width=SIZE, height=SIZE, alpha=True)
pixels = np.ones((SIZE, SIZE, 4), dtype=np.float32)
xx = np.arange(SIZE, dtype=np.float32)[None, :]
yy = np.arange(SIZE, dtype=np.float32)[:, None]
pulp = .012 * np.sin(xx * .047 + yy * .019) + .007 * np.cos(xx * .014 - yy * .071)
grain = rng.normal(0, .004, (SIZE, SIZE)).astype(np.float32)
for band, (hexcode, _) in enumerate(PALETTE):
    y0 = band * SIZE // len(PALETTE)
    y1 = (band + 1) * SIZE // len(PALETTE)
    color = np.array([int(hexcode[k:k + 2], 16) / 255 for k in (1, 3, 5)], dtype=np.float32)
    pixels[y0:y1, :, :3] = np.clip(color * (1 + pulp[y0:y1] + grain[y0:y1])[:, :, None], 0, 1)
image.pixels.foreach_set(pixels.ravel())
image.update()
atlas = OUT / 'paper_environment_v1_1_512.png'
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
    texture.interpolation = 'Linear'
    material.node_tree.links.new(texture.outputs['Color'], shader.inputs['Base Color'])
    material.diffuse_color = tuple(srgb_linear(int(hexcode[k:k + 2], 16)) for k in (1, 3, 5)) + (1,)
    material['atlasBand'] = role
    materials.append(material)

def root(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = (0, 0, 0)
    return obj

ROOTS = {(kind, lod): root(f'{kind}_LOD{lod}')
         for kind in ('pine', 'broadleaf', 'blossom', 'shrub') for lod in LODS}

def card(name, front, front_faces, front_roles, normal, parent, back_role):
    """Closed, finite cardstock from a folded front surface and real cut sides."""
    assert len(front_faces) == len(front_roles)
    count = len(front)
    vertices = list(front) + [tuple(point[i] + normal[i] for i in range(3)) for point in front]
    faces = list(front_faces)
    roles = list(front_roles)
    faces += [tuple(count + index for index in reversed(face)) for face in front_faces]
    roles += [back_role] * len(front_faces)
    edges = {}
    for face in front_faces:
        for a, b in zip(face, face[1:] + face[:1]):
            edges.setdefault(tuple(sorted((a, b))), []).append((a, b))
    for directed in edges.values():
        assert len(directed) in (1, 2), (name, directed)
        if len(directed) == 1:
            a, b = directed[0]
            faces.append((a, b, count + b, count + a))
            roles.append(CORE)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    for material in materials:
        mesh.materials.append(material)
    for polygon, role in zip(mesh.polygons, roles):
        polygon.material_index = role
    uv = mesh.uv_layers.new(name='paperUV')
    for polygon in mesh.polygons:
        role = polygon.material_index
        for loop_index in polygon.loop_indices:
            x, y, z = mesh.vertices[mesh.loops[loop_index].vertex_index].co
            u = max(.04, min(.96, .5 + x * .12 + y * .035))
            v = max(.22, min(.78, .5 + z * .055))
            uv.data[loop_index].uv = (u, (role + v) / len(PALETTE))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj['frontRole'] = ','.join(str(role) for role in sorted(set(front_roles)))
    obj['backRole'] = back_role
    obj['cutEdgeRole'] = CORE
    obj['cardThicknessMetres'] = math.sqrt(sum(value * value for value in normal))
    return obj

def folded_outline(name, outline, center, yaw, origin, scale, parent,
                   front_roles, back_role, thickness):
    """An actual diagonal mountain ridge shared by multiple folded front facets."""
    c, s = math.cos(yaw), math.sin(yaw)
    def point(local):
        x, z, depth = local
        return (origin[0] + scale[0] * x * c - depth * s,
                origin[1] + scale[0] * x * s + depth * c,
                origin[2] + scale[1] * z)
    front = [point(p) for p in outline] + [point(center)]
    index = len(outline)
    faces = [(index, i, (i + 1) % index) for i in range(index)]
    roles = [front_roles[i % len(front_roles)] for i in range(index)]
    return card(name, front, faces, roles, (-s * thickness, c * thickness, 0), parent, back_role)

def trunk_panel(name, height, width, yaw, parent, thickness=.028):
    outline = [(-.50, 0, 0), (.50, 0, 0), (.34, 1, 0), (-.34, 1, 0)]
    return folded_outline(name, outline, (0, .52, .018), yaw, (0, 0, 0),
                          (width, height), parent, (9,), 9, thickness)

def branch(name, start, end, width, parent):
    dx, dy = end[0] - start[0], end[1] - start[1]
    length = math.hypot(dx, dy)
    assert length > .05
    sideways = (-dy / length * width / 2, dx / length * width / 2, 0)
    front = [tuple(start[i] - sideways[i] for i in range(3)),
             tuple(start[i] + sideways[i] for i in range(3)),
             tuple(end[i] + sideways[i] for i in range(3)),
             tuple(end[i] - sideways[i] for i in range(3))]
    return card(name, front, [(0, 1, 2), (0, 2, 3)], [9, 9],
                (-dy / length * .022, dx / length * .022, 0), parent, 9)

PINE = [(-1, 0, 0), (-.72, .18, 0), (-.88, .22, 0), (-.52, .48, 0),
        (-.63, .52, 0), (-.28, .78, 0), (0, 1, 0), (.28, .78, 0),
        (.63, .52, 0), (.52, .48, 0), (.88, .22, 0), (.72, .18, 0),
        (1, 0, 0)]
LEAF8 = [(0, -.50, 0), (-.37, -.24, 0), (-.52, .08, 0),
         (-.28, .39, 0), (0, .54, 0), (.31, .36, 0),
         (.49, .05, 0), (.34, -.29, 0)]
LEAF6 = [(0, -.50, 0), (-.44, -.17, 0), (-.38, .26, 0),
         (0, .54, 0), (.44, .22, 0), (.40, -.22, 0)]
LEAF4 = [(-.45, -.45, 0), (-.50, .26, 0), (.10, .55, 0), (.48, -.28, 0)]

def pine(lod, parent):
    trunk_panel(f'pine {lod} trunk east-west', 1.03, .18, 0, parent)
    if lod < 2:
        trunk_panel(f'pine {lod} trunk north-south', 1.03, .18, math.pi / 2, parent)
    layers = ((.73, .79, 1.06), (1.25, .61, .92), (1.72, .42, .88))
    chosen = layers if lod == 0 else (layers[0], layers[2]) if lod == 1 else ((.73, .80, 1.12), (1.43, .52, 1.17))
    for layer, (base, width, height) in enumerate(chosen):
        for plane in range(2):
            outline = PINE if lod < 2 else [(-1, 0, 0), (-.70, .20, 0),
                                           (0, 1, 0), (.70, .20, 0), (1, 0, 0)]
            folded_outline(f'pine {lod} layered mountain valley {layer}-{plane}',
                           outline, (0, .43, .060 if lod < 2 else .035),
                           plane * math.pi / 2, (0, 0, base), (width, height),
                           parent, (0, 1, 2) if lod < 2 else (0, 1), 0,
                           THICKNESS['foliage'])
        if lod == 0:
            for plane in range(2):
                folded_outline(f'pine {lod} folded tip accent {layer}-{plane}',
                               LEAF4, (0, .02, .025), plane * math.pi / 2,
                               (0, 0, base + height * .49), (width * .46, height * .40),
                               parent, (2,), 1, .012)

# Four named crown lobes define the silhouette at every distance. Detail cards
# are nested inside the same volume so lower LODs do not become umbrellas.
BROAD_CROWN12 = [(-.69, -.34, 0), (-.91, -.08, 0), (-.83, .23, 0),
                 (-.58, .50, 0), (-.27, .61, 0), (0, .77, 0),
                 (.32, .69, 0), (.66, .49, 0), (.89, .20, 0),
                 (.78, -.09, 0), (.46, -.32, 0), (.02, -.40, 0)]
BROAD_CROWN8 = [BROAD_CROWN12[i] for i in (0, 2, 3, 5, 6, 8, 9, 11)]
BROAD_CROWN6 = [BROAD_CROWN12[i] for i in (0, 2, 4, 5, 8, 10)]
BROAD_CORES = [(-.40, -.04, 1.22, .58, .90, .24),
               (.40, .05, 1.24, .58, .90, 1.12),
               (-.24, .22, 1.47, .55, .88, 1.78),
               (.25, -.23, 1.47, .55, .88, 2.42),
               (-.07, -.10, 1.65, .54, .87, .65),
               (.10, .12, 1.62, .54, .86, 2.92)]

# A blossom is three open fork-end rosettes. Each retains its main folded card
# in LOD0/1/2; secondary smaller petal cards are removed with distance.
PETAL8 = [(-.53, -.15, 0), (-.58, .18, 0), (-.33, .48, 0),
          (-.04, .57, 0), (.32, .50, 0), (.57, .20, 0),
          (.55, -.16, 0), (.15, -.38, 0)]
PETAL5 = [PETAL8[i] for i in (0, 2, 3, 5, 7)]
BLOSSOM_TERMINALS = [(-.39, -.03, 1.65, .55, .59, .18),
                     (.40, .07, 1.66, .55, .59, 1.22),
                     (.00, -.20, 1.91, .54, .57, 2.21)]

SHRUB_CORE = [(-.31, .00, .325, -.48), (.31, .00, .325, .48)]
SHRUB_FAR_CORE = [(0, 0, .325, 0)]
SHRUB_FAR5 = [(-.56, -.43, 0), (-.52, .12, 0), (-.25, .43, 0),
              (.28, .42, 0), (.56, -.39, 0)]

def broadleaf(lod, parent):
    trunk_panel(f'broadleaf {lod} trunk east-west', 1.42, .24, 0, parent)
    if lod < 2:
        trunk_panel(f'broadleaf {lod} trunk north-south', 1.42, .24, math.pi / 2, parent)
        for index in range(4 if lod == 0 else 3):
            angle = index * math.tau / 4 + .16
            branch(f'broadleaf {lod} attached folded branch {index}',
                   (0, 0, 1.05), (.48 * math.cos(angle), .48 * math.sin(angle), 1.57),
                   .075, parent)
    for index in ((0, 1, 2, 3, 4) if lod == 2 else range(len(BROAD_CORES))):
        x, y, z, width, height, yaw = BROAD_CORES[index]
        folded_outline(f'broadleaf {lod} crown master {index}',
                       BROAD_CROWN12 if lod == 0 else BROAD_CROWN8 if lod == 1 else BROAD_CROWN6,
                       (0, .15, .075 if lod == 0 else .055), yaw,
                       (x, y, z), (width, height), parent,
                       (3, 4, 5), 3, THICKNESS['foliage'])
    if lod < 2:
        # The inner layered cards are hidden within the four persistent lobes.
        count = 12 if lod == 0 else 5
        for index in range(count):
            x, y, z, _, _, yaw = BROAD_CORES[index % len(BROAD_CORES)]
            angle = .25 * (index % 4) + (-.35 if index % 2 else .40)
            folded_outline(f'broadleaf {lod} inner folded leaf {index}',
                           LEAF8 if lod == 0 else LEAF6, (0, .03, .045),
                           angle, (x + .11 * math.cos(angle), y + .10 * math.sin(angle),
                                   z + .25 + .10 * math.sin(index * 2.2)),
                           (.38, .40), parent, (4, 5, 3), 3,
                           THICKNESS['foliage'])

def blossom(lod, parent):
    trunk_panel(f'blossom {lod} trunk east-west', 1.53, .20, 0, parent)
    if lod < 2:
        trunk_panel(f'blossom {lod} trunk north-south', 1.53, .20, math.pi / 2, parent)
    for index, (x, y, z, width, height, yaw) in enumerate(BLOSSOM_TERMINALS):
        branch(f'blossom {lod} fork to rosette {index}', (0, 0, 1.14),
               (x * .95, y * .95, z - .08), .064 if lod == 0 else .052, parent)
        # Two permanent crossed petals make each branch-end rosette readable in
        # every LOD, unlike a single large umbrella card.
        for side in range(2):
            theta = .16 * index + (-.28 if side == 0 else .55)
            folded_outline(f'blossom {lod} primary petal {index}-{side}',
                           PETAL8 if lod < 2 else PETAL5, (0, .07, .058), theta,
                           (x + (-.11 if side == 0 else .12),
                            y + (.045 if side == 0 else -.055),
                            z + (-.08 if side == 0 else .08)),
                           (width * .94, height * .98), parent,
                           (7, 8, 7), 6, THICKNESS['foliage'])
    if lod < 2:
        for index in range(9 if lod == 0 else 3):
            x, y, z, width, height, yaw = BLOSSOM_TERMINALS[index % 3]
            theta = .16 * (index % 3) + (-.34 if index % 2 else .44)
            folded_outline(f'blossom {lod} inner petal {index}',
                           LEAF6, (0, .03, .038), theta,
                           (x + .12 * math.cos(theta), y + .10 * math.sin(theta),
                            z + .10 * math.sin(index * 1.7)),
                           (width * .65, height * .68), parent,
                           (8, 7, 8), 6, THICKNESS['foliage'])
        for index in range(3 if lod == 0 else 2):
            angle = index * math.tau / 3 + .2
            folded_outline(f'blossom {lod} small supporting green leaf {index}',
                           LEAF6, (0, 0, .026), angle,
                           (.38 * math.cos(angle), .38 * math.sin(angle), 1.42),
                           (.23, .22), parent, (3, 4), 3, .014)

def shrub(lod, parent):
    if lod < 2:
        trunk_panel(f'shrub {lod} crossed support east-west', .27, .14, 0, parent, .020)
        trunk_panel(f'shrub {lod} crossed support north-south', .27, .14,
                    math.pi / 2, parent, .020)
    for index, (x, y, z, yaw) in enumerate(SHRUB_FAR_CORE if lod == 2 else SHRUB_CORE):
        folded_outline(f'shrub {lod} wide rooted leaf {index}',
                       LEAF8 if lod == 0 else LEAF6 if lod == 1 else SHRUB_FAR5,
                       (0, -.03, .038), yaw, (x, y, z if lod < 2 else .2795),
                       (1.14 if lod == 2 else .70, .65),
                       parent, (4, 10, 5), 10, THICKNESS['shrub'])
    if lod == 2:
        # One low five-sided folded crown overlaps the upright leaf. Unlike a
        # pair of vertical cards, this keeps a real horizontal ground footprint.
        outline = [(-.64, -.31, .22), (-.37, .36, .23), (.11, .47, .22),
                   (.61, .16, .21), (.42, -.36, .20)]
        front = outline + [(0, 0, .34)]
        card('shrub 2 low folded crown', front,
             [(5, i, (i + 1) % 5) for i in range(5)],
             [10, 4, 5, 10, 4], (0, 0, -.014), parent, 10)
    if lod < 2:
        for index in range(6 if lod == 0 else 3):
            angle = index * math.tau / 6 + .12
            folded_outline(f'shrub {lod} lower overlapping leaf {index}',
                           LEAF8 if lod == 0 else LEAF4, (0, -.02, .027),
                           angle, (.32 * math.cos(angle), .20 * math.sin(angle), .21),
                           (.55, .36), parent, (10, 4, 5), 10,
                           THICKNESS['shrub'])

for (kind, lod), parent in ROOTS.items():
    globals()[kind](lod, parent)

source_counts = {obj.name: len([child for child in bpy.data.objects
                                if child.type == 'MESH' and child.parent == obj])
                 for obj in ROOTS.values()}
source_bounds = {}
for (kind, lod), parent in ROOTS.items():
    points = [tuple(child.matrix_world @ vertex.co) for child in bpy.data.objects
              if child.type == 'MESH' and child.parent == parent for vertex in child.data.vertices]
    source_bounds[parent.name] = {'min': [min(point[i] for point in points) for i in range(3)],
                                  'max': [max(point[i] for point in points) for i in range(3)]}

stem = 'vegetation_v1_1'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT / f'{stem}.blend'))

# One exported mesh per asset/LOD; all groups point at one atlas and one GPU material.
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
    mesh_nodes = [gltf['nodes'][index]['mesh'] for index in node.get('children', [])
                  if 'mesh' in gltf['nodes'][index]]
    assert len(mesh_nodes) == 1, parent.name
    triangles[parent.name] = sum(gltf['accessors'][primitive['indices']]['count'] // 3
                                 for mesh_index in mesh_nodes
                                 for primitive in gltf['meshes'][mesh_index]['primitives'])
assert len(gltf['materials']) == 1 and len(gltf['images']) == 1

manifest = {
    'task': 'CT-P23A2-1-R1-VEGETATION-ART-CLOSEOUT-001', 'stage': 'G1 LOD0' if G1_ONLY else 'V1.1 candidate',
    'license': 'Original CraftTravel procedural work', 'seed': SEED,
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': list(triangles), 'assetIds': ['pine', 'broadleaf', 'blossom', 'shrub'],
    'heightsMetres': {kind: round(source_bounds[f'{kind}_LOD0']['max'][2], 6)
                      for kind in HEIGHTS},
    'designHeightTargetsMetres': HEIGHTS, 'cardThicknessMetres': THICKNESS,
    'palette': [{'hex': hexcode, 'name': name} for hexcode, name in PALETTE],
    'atlas': 'paper_environment_v1_1_512.png', 'atlasSize': [SIZE, SIZE],
    'atlasColorSpace': 'sRGB', 'frontBackCoreRoles': 'species ink / darker species ink / warm paper core',
    'sourceMeshCounts': source_counts, 'sourceBoundsBlenderMetres': source_bounds,
    'exportTriangles': triangles, 'exportMeshCount': len(gltf['meshes']),
    'exportMaterialCount': len(gltf['materials']), 'embeddedImageCount': len(gltf['images']),
    'files': {name: {'bytes': (OUT / name).stat().st_size,
                     'sha256': sha((OUT / name).read_bytes())}
              for name in (f'{stem}.blend', f'{stem}.glb', atlas.name)},
}
(OUT / f'{stem}_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'stage': manifest['stage'], 'triangles': triangles,
                  'glbBytes': len(data), 'glbSha256': sha(data),
                  'atlasSha256': sha(atlas.read_bytes())}))
