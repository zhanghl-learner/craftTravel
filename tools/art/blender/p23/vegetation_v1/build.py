"""Original Paper Vegetation V1: four folded-card species, one shared atlas.

Blender 5.3.1: blender -b -t 4 --python tools/art/blender/p23/vegetation_v1/build.py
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
OUT = ROOT / 'src/p23/assets/vegetation-v1'
OUT.mkdir(parents=True, exist_ok=True)
G1_ONLY = '--g1' in sys.argv
SEED = 23021
SIZE = 512
PALETTE = [
    ('#355E4B', 'pine shadow'), ('#52785C', 'pine middle'),
    ('#7FA178', 'pine light'), ('#587451', 'broadleaf shadow'),
    ('#87A273', 'broadleaf middle'), ('#ADC08B', 'broadleaf light'),
    ('#C58E99', 'blossom shadow'), ('#DDAAB2', 'blossom middle'),
    ('#ECC7C7', 'blossom light'), ('#85664C', 'folded trunk'),
    ('#6D8B61', 'shrub green'), ('#938A75', 'paper core'),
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
image = bpy.data.images.new('Paper Environment Material V1 | original',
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
atlas = OUT / 'paper_environment_v1_512.png'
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

def broadleaf(lod, parent):
    trunk_panel(f'broadleaf {lod} trunk east-west', 1.42, .24, 0, parent)
    if lod < 2:
        trunk_panel(f'broadleaf {lod} trunk north-south', 1.42, .24, math.pi / 2, parent)
    if lod < 2:
        for index in range(4 if lod == 0 else 3):
            angle = index * math.tau / 4 + .16
            branch(f'broadleaf {lod} folded branch {index}',
                   (0, 0, 1.05), (.52 * math.cos(angle), .52 * math.sin(angle), 1.70),
                   .083, parent)
    if lod == 2:
        for index in range(8):
            angle = math.tau * index / 8 + .2
            radius = .34 if index < 6 else .13
            z = 1.70 + .18 * math.sin(index * 2.13) + (.19 if index >= 6 else 0)
            folded_outline(f'broadleaf {lod} distant layered leaf {index}', LEAF4,
                           (0, .05, .050), angle + .47,
                           (radius * math.cos(angle), radius * math.sin(angle), z),
                           (.68, .70), parent, (3, 4, 5), 3, THICKNESS['foliage'])
        return
    count = (28, 12, 0)[lod]
    for index in range(count):
        angle = math.tau * index / count + .22
        ring = .40 + .13 * math.sin(index * 2.42)
        z = 1.65 + .24 * math.sin(index * 1.73) + (.12 if index % 3 == 0 else 0)
        if lod == 2:
            ring = .46
            z = 1.70 + .12 * math.sin(index * 1.73)
        folded_outline(f'broadleaf {lod} die-cut folded leaf {index:02d}',
                       LEAF8 if lod == 0 else LEAF6 if lod == 1 else LEAF4,
                       (.03, 0, .048 if lod < 2 else .025),
                       angle + .30, (ring * math.cos(angle), ring * math.sin(angle), z),
                       ((.52 if lod == 0 else .45 if lod == 1 else .63) * (1 + .10 * math.sin(index * 3.1)),
                        .52 if lod == 0 else .46 if lod == 1 else .62), parent,
                       (3, 4, 5), 3, THICKNESS['foliage'])

def blossom(lod, parent):
    trunk_panel(f'blossom {lod} trunk east-west', 1.53, .20, 0, parent)
    if lod < 2:
        trunk_panel(f'blossom {lod} trunk north-south', 1.53, .20, math.pi / 2, parent)
        for index in range(4 if lod == 0 else 3):
            angle = index * math.tau / 4 + .25
            branch(f'blossom {lod} folded branch {index}',
                   (0, 0, 1.14), (.56 * math.cos(angle), .56 * math.sin(angle), 1.88),
                   .066, parent)
    if lod == 2:
        for index in range(8):
            angle = math.tau * index / 8 + .14
            radius = .36 if index < 6 else .14
            z = 1.87 + .17 * math.sin(index * 1.91) + (.18 if index >= 6 else 0)
            folded_outline(f'blossom {lod} distant layered petal {index}', LEAF4,
                           (0, .05, .050), angle + .41,
                           (radius * math.cos(angle), radius * math.sin(angle), z),
                           (.67, .69), parent, (6, 7, 8), 6, THICKNESS['foliage'])
        return
    count = (26, 12, 0)[lod]
    for index in range(count):
        angle = math.tau * index / count + .15
        ring = .43 + .11 * math.sin(index * 2.15)
        z = 1.83 + .24 * math.sin(index * 1.61) + (.10 if index % 4 == 0 else 0)
        if lod == 2:
            ring = .46
            z = 1.86 + .11 * math.sin(index * 1.61)
        folded_outline(f'blossom {lod} folded petal cluster {index:02d}',
                       LEAF8 if lod == 0 else LEAF6 if lod == 1 else LEAF4,
                       (0, -.02, .045 if lod < 2 else .025),
                       angle + .48, (ring * math.cos(angle), ring * math.sin(angle), z),
                       (.51 if lod == 0 else .45 if lod == 1 else .61,
                        .48 if lod == 0 else .43 if lod == 1 else .61), parent,
                       (6, 7, 8), 6, THICKNESS['foliage'])
    if lod < 2:
        for index in range(5 if lod == 0 else 3):
            angle = math.tau * index / 5 + .10
            folded_outline(f'blossom {lod} sparse green support leaf {index}',
                           LEAF6, (0, 0, .026), angle, (.47 * math.cos(angle),
                           .47 * math.sin(angle), 1.59), (.24, .21), parent,
                           (3, 4), 3, .014)

def shrub(lod, parent):
    if lod < 2:
        trunk_panel(f'shrub {lod} inserted base east-west', .30, .15, 0, parent, .020)
        trunk_panel(f'shrub {lod} inserted base north-south', .30, .15, math.pi / 2, parent, .020)
    count = (8, 4, 2)[lod]
    for index in range(count):
        angle = math.tau * index / count + .15
        ring = .22 if lod < 2 else .08
        center = (ring * math.cos(angle), ring * math.sin(angle), .39 if lod < 2 else .37)
        folded_outline(f'shrub {lod} low folded leaf {index}',
                       LEAF8 if lod == 0 else LEAF6 if lod == 1 else LEAF4,
                       (0, -.03, .030), angle + .45, center,
                       (.34 if lod < 2 else .58, .52 if lod < 2 else .68),
                       parent, (4, 10, 5), 10, THICKNESS['shrub'])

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

stem = 'vegetation_v1'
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
    'task': 'CT-P23A2-1-PAPER-VEGETATION-001', 'stage': 'G1 LOD0' if G1_ONLY else 'V1 candidate',
    'license': 'Original CraftTravel procedural work', 'seed': SEED,
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': list(triangles), 'assetIds': ['pine', 'broadleaf', 'blossom', 'shrub'],
    'heightsMetres': {kind: round(source_bounds[f'{kind}_LOD0']['max'][2], 6)
                      for kind in HEIGHTS},
    'designHeightTargetsMetres': HEIGHTS, 'cardThicknessMetres': THICKNESS,
    'palette': [{'hex': hexcode, 'name': name} for hexcode, name in PALETTE],
    'atlas': 'paper_environment_v1_512.png', 'atlasSize': [SIZE, SIZE],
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
