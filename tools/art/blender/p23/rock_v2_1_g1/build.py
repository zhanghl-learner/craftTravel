"""Original V2.1 G1 differentiated folded-card rock samples; Blender 5.3.1.

Run with Blender -b -t 4 --python tools/art/blender/p23/rock_v2_1_g1/build.py.
CT_ROCK_V21_OUT redirects all outputs for deterministic rebuild checks.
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
OUT = Path(os.environ.get('CT_ROCK_V21_OUT', ROOT / 'src/p23/assets/rock-v2-1-g1'))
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
atlas = OUT / 'paper_rock_v2_1_g1_512.png'
atlas.write_bytes((ROOT / 'src/p23/assets/rock-v2-g1/paper_rock_v2_g1_512.png').read_bytes())
image = bpy.data.images.load(str(atlas), check_existing=False)
# Preserve the original paper fibre while narrowing only the V2.1 cliff inks.
# The frozen source PNG is read, never written; this candidate saves separately.
pixels = list(image.pixels[:])
for band, before, after in [
    (9, '#6C655B', '#897D6F'),
    (10, '#9B8875', '#A99A87'),
    (11, '#B8AA94', '#C2B6A4'),
]:
    old = [int(before[i:i + 2], 16) for i in (1, 3, 5)]
    new = [int(after[i:i + 2], 16) for i in (1, 3, 5)]
    for row in range(math.ceil(band * image.size[1] / len(PALETTE)),
                     math.floor((band + 1) * image.size[1] / len(PALETTE))):
        for col in range(image.size[0]):
            start = (row * image.size[0] + col) * 4
            for channel in range(3):
                pixels[start + channel] = min(1, pixels[start + channel] * new[channel] / old[channel])
image.pixels[:] = pixels
image.filepath_raw = str(atlas)
image.file_format = 'PNG'
image.save()
image.pack()
material = bpy.data.materials.new('Paper Rock V2.1 G1 | matte shared atlas')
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


def folded_rock(parent):
    """Asymmetric card shell: large directional folds, quiet top, one cut overlap."""
    count = 10
    outline = [1.00, .94, 1.08, .96, 1.03, .91, 1.04, 1.08, .97, 1.02]
    rings = []
    sections = [
        (1.00, 0.000, 0, 0),
        (.985, .018, 0, 0),
        (.85, .142, -.035, .024),
        (.60, .344, .035, -.030),
        (.36, .465, .075, -.028),
    ]
    for level, (radius, z, dx, dy) in enumerate(sections):
        ring = []
        for i in range(count):
            a = 2 * math.pi * i / count + .12
            x = dx + .71 * radius * outline[i] * math.cos(a)
            y = dy + .52 * radius * (1 + .045 * math.sin(i * 1.9)) * math.sin(a)
            # Ridge lines move with the card, without radial fan shading on top.
            dz = 0 if level < 2 else (.024 if level == 2 else .014) * math.sin(i * .83 + level)
            ring.append((x, y, z + dz))
        rings.append(ring)
    vertices = [point for ring in rings for point in ring]
    bottom_center = len(vertices); vertices.append((0, 0, 0))
    faces = []; roles = []
    for level in range(len(rings) - 1):
        for i in range(count):
            a = level * count + i; b = level * count + (i + 1) % count
            c = (level + 1) * count + (i + 1) % count; d = (level + 1) * count + i
            faces.append((a, b, c, d))
            # Coherent paper panel values, never per-triangle camouflage.
            roles.append(11 if level == 0 else (2 if i in (1, 2, 6) else 1))
    faces.extend(cap_faces(0, count, bottom_center, reverse=True)); roles.extend([9] * count)
    faces.append(tuple(4 * count + i for i in range(count))); roles.append(1)
    mesh_object('rockA continuous folded paper shell', vertices, faces, roles, parent,
                'one irregular closed cardstock shell with large directional fold planes')

    # An overlapping die-cut shoulder is a real, closed 24 mm cardstock piece.
    # It follows only the near shoulder and has a visible local cut, not a global outline.
    source = [rings[2][7], rings[2][8], rings[2][9],
              rings[3][9], rings[3][8], rings[3][7]]
    outer = [(x, y - .025, z + .014) for x, y, z in source]
    inner = [(x, y - .004, z - .002) for x, y, z in source]
    verts = outer + inner
    patch_faces = [tuple(range(6)), tuple(range(11, 5, -1))]
    patch_roles = [2, 1]
    for i in range(6):
        j = (i + 1) % 6
        patch_faces.append((i, j, 6 + j, 6 + i)); patch_roles.append(11)
    mesh_object('rockA die-cut shoulder overlap', verts, patch_faces, patch_roles,
                parent, 'single closed locally overlapping cut paper shoulder; 24 mm thickness')


def cliff_core(parent):
    """One continuous, broad cliff wall with a steep broken front and back slope."""
    plan = [(-1.55, -.88), (-.90, -.94), (-.23, -.84), (.48, -.93),
            (1.55, -.79), (1.38, .24), (.78, .88), (-.18, 1.04),
            (-1.13, .77), (-1.56, .13)]
    n = len(plan); vertices = []
    for level, (scale, z, dx, dy) in enumerate([
        (1, 0, 0, 0), (.985, .025, 0, 0),
        (.87, .82, -.07, .07), (.73, 1.70, -.10, .16),
        (.57, 2.70, .04, .22),
    ]):
        for i, (px, py) in enumerate(plan):
            fold = 0 if level < 2 else (.15 if level == 4 else .045) * math.sin(i * .92 + level)
            vertices.append((dx + px * scale, dy + py * scale, z + fold))
    base_center = len(vertices); vertices.append((0, 0, 0))
    faces = []; roles = []
    for level in range(4):
        for i in range(n):
            faces.append((level*n+i, level*n+(i+1)%n,
                          (level+1)*n+(i+1)%n, (level+1)*n+i))
            roles.append(11 if level == 0 else 9)
    faces.extend(cap_faces(0, n, base_center, reverse=True)); roles.extend([9]*n)
    faces.append(tuple(4*n+i for i in range(n))); roles.append(10)
    mesh_object('cliffA continuous load-bearing folded wall', vertices, faces, roles,
                parent, 'one closed broad bent cliff volume, not separate columns')


def cliff_cut_panel(parent, index, outline, tone):
    """A substantial irregular die-cut fold, physically 42 mm thick."""
    front = []
    for x, z in outline:
        core_front = -.93 + .16*z + .055*abs(x)
        front.append((x, core_front - .052 + .018*math.sin(index + x*1.7), z))
    back = [(x, y + .042, z) for x, y, z in front]
    n = len(front); vertices = front + back
    # Triangular and broad quadrilateral paper facets form one joined front.
    faces = [(0, 1, 4), (1, 2, 3, 4), (0, 4, 5),
             tuple(range(2*n-1, n-1, -1))]
    roles = [tone, tone, tone, 9]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n+j, n+i)); roles.append(11)
    mesh_object(f'cliffA die-cut layer {index} closed fold', vertices, faces, roles,
                parent, 'physically closed irregular cut paper layer embedded into the broad wall')


def folded_cliff(parent):
    cliff_core(parent)
    cliff_cut_panel(parent, 1,
                    [(-1.44, .12), (-.65, .05), (.32, .15),
                     (.62, .74), (-.17, 1.36), (-1.03, 1.02)], 10)
    cliff_cut_panel(parent, 2,
                    [(-.25, .20), (.63, .13), (1.32, .36),
                     (1.05, .98), (.39, 1.57), (-.43, 1.07)], 9)
    cliff_cut_panel(parent, 3,
                    [(-1.01, .89), (-.36, 1.01), (.69, .94),
                     (.80, 1.78), (.23, 2.53), (-.80, 2.19)], 10)


def folded_ridge(parent):
    """One closed, broad longitudinal canopy with joined peaks and valley folds."""
    stations = [-3.76, -3.39, -2.96, -2.46, -1.94, -1.43, -.88, -.28,
                .31, .83, 1.34, 1.88, 2.38, 2.93, 3.69]
    crests = [.10, .65, 1.58, 2.81, 4.40, 4.84, 4.72, 4.20,
              2.55, 2.12, 2.49, 2.76, 2.61, 1.25, .08]
    breadth = [.44, .62, .79, .91, 1.03, 1.10, 1.06, 1.02,
               .99, 1.03, .98, .91, .78, .62, .43]
    ny = 7; nx = len(stations)
    vertices = []
    for j in range(ny):
        across = j / (ny - 1) * 2 - 1
        for i, x0 in enumerate(stations):
            # Every cross-section has its own die-cut footprint. The main peak
            # has a short longitudinal crest instead of a radial pyramid fan.
            x = x0 + .13 * math.sin(i * .91 + j * .55) * (1 - .52 * abs(across))
            width = (1.96 + .12 * math.sin(i * .72 + .3)) * breadth[i]
            y = across * width + .09 * math.sin(i * .77) * (1 - abs(across))
            shifted = across - .11 * math.sin(i * .48)
            slope = max(.03, 1 - abs(shifted) ** 1.28)
            z = max(0, crests[i] * slope + .04 * (1 - abs(across)))
            if i in (0, nx - 1): z *= .30
            vertices.append((x, y, z))
    faces = []; roles = []
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i; b = a + 1; d = (j + 1) * nx + i; c = d + 1
            # Adjacent folds follow the main ridge or its branch valley.
            if j < ny // 2:
                faces.extend(((a, b, d), (b, c, d)))
            else:
                faces.extend(((a, b, c), (a, c, d)))
            tone = 8 if 4 <= i <= 6 else 7
            roles.extend([tone, tone])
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
    mesh_object('ridgeA continuous directional folded canopy', vertices, faces, roles,
                parent, 'one longitudinally folded front/back/side canopy with irregular cut base')


folded_rock(roots['rockA'])
folded_cliff(roots['cliffA'])
folded_ridge(roots['ridgeA'])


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
blend = OUT / 'rock_v2_1_g1.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
glb = OUT / 'rock_v2_1_g1.glb'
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
    'task': 'CT-P23A2-2-R1-G1-R1-PAPER-CRAFT-REFINEMENT-001',
    'version': 'Paper Rock V2.1 G1 candidate only',
    'license': 'Original CraftTravel procedural work',
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': [kind + '_LOD0' for kind in KINDS], 'budgets': BUDGETS,
    'exportTriangles': triangles, 'materialCount': len(gltf['materials']),
    'embeddedAtlasCount': len(gltf['images']),
    'atlasOrigin': 'versioned tonal refinement of V2.0 G1 atlas; original fibre and other bands retained',
    'sourceComponentCount': len(source), 'sourceSemanticSha256': semantic_sha,
    'sourceBoundsBlenderMetres': source_bounds,
    'parameters': {'rockRingVertices': 10, 'rockShellRings': 5,
                   'cliffCoreRingVertices': 10, 'cliffCutPanels': 3, 'ridgeGrid': [15, 7],
                   'atlasSize': [512, 512], 'randomness': 'none; fixed analytic folds'},
    'construction': {
        'rockA': 'one closed directional folded shell with one local cut shoulder overlap',
        'cliffA': 'one continuous broad closed scarp plus three overlapping irregular die-cut closed folds',
        'ridgeA': 'one continuous longitudinally folded front/back/side canopy and closed bottom',
    },
    'generationCommand': 'Blender -b -t 4 --python tools/art/blender/p23/rock_v2_1_g1/build.py',
    'files': {p.name: {'bytes': p.stat().st_size, 'sha256': digest(p.read_bytes())}
              for p in (blend, glb, atlas)},
}
(OUT / 'rock_v2_1_g1_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'triangles': triangles, 'glbBytes': len(data),
                  'glbSha256': digest(data), 'atlasSha256': digest(atlas.read_bytes()),
                  'sourceObjects': len(source), 'semanticSha256': semantic_sha}))
