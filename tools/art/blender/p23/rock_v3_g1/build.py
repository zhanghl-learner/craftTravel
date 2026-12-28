"""Original V3.0 G1 art-first folded-card rock samples; Blender 5.3.1.

Run with Blender -b -t 4 --python tools/art/blender/p23/rock_v3_g1/build.py.
CT_ROCK_V3_OUT redirects all outputs for deterministic rebuild checks.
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
OUT = Path(os.environ.get('CT_ROCK_V3_OUT', ROOT / 'src/p23/assets/rock-v3-g1'))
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
atlas = OUT / 'paper_rock_v3_g1_512.png'
atlas.write_bytes((ROOT / 'src/p23/assets/rock-v2-1-g1/paper_rock_v2_1_g1_512.png').read_bytes())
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
material = bpy.data.materials.new('Paper Rock V3.0 G1 | matte shared atlas')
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
    """Off-centre closed shell, broad directional folds, two local cut shoulders."""
    angles = [-3.14, -2.58, -1.96, -1.34, -.65, .05, .68, 1.32, 1.96, 2.56]
    outline = [1.02, .98, 1.08, 1.00, .91, 1.06, .98, 1.11, .95, 1.03]
    profiles = [
        (1.00, .000, -.035, .000),
        (.99, .020, -.035, .000),
        (.87, .185, -.045, .015),
        (.61, .475, .065, .025),
        (.35, .555, .130, .075),
    ]
    n = len(angles); rings = []
    for level, (scale, height, dx, dy) in enumerate(profiles):
        ring = []
        for i, angle in enumerate(angles):
            z = height if level < 2 else height + [.015, -.020, -.006, .030, .035, -.015, -.034, .010, .025, -.022][i] * (level / 4)
            ring.append((dx + .72 * outline[i] * scale * math.cos(angle),
                         dy + .53 * outline[i] * scale * math.sin(angle), z))
        rings.append(ring)
    verts = [point for ring in rings for point in ring]
    center = len(verts); verts.append((0, 0, 0))
    faces = []; roles = []
    for level in range(4):
        for i in range(n):
            faces.append((level*n+i, level*n+(i+1)%n, (level+1)*n+(i+1)%n, (level+1)*n+i))
            roles.append(11 if level == 0 else (2 if i in (1,2,7) else 1))
    faces.extend(cap_faces(0, n, center, reverse=True)); roles.extend([9]*n)
    faces.append(tuple(4*n+i for i in range(n))); roles.append(2)
    mesh_object('rockA off-centre folded shell', verts, faces, roles, parent,
                'closed offset card shell with broad folded facets')

    # Die-cut shoulders follow individual broad shell facets, never an outline halo.
    for name, ids, lift, role in [
        ('rockA front folded shoulder', [21, 22, 23, 43, 42, 41], .019, 2),
        ('rockA rear small fold', [26, 27, 28, 48, 47, 46], .016, 1),
    ]:
        patch = [verts[i] for i in ids]
        dx, dy = (0, -.014) if 'front' in name else (0, .012)
        top = [(x + dx, y + dy, z + lift) for x,y,z in patch]
        low = [(x + dx, y + dy, z + lift - .024) for x,y,z in patch]
        m = len(top); pv = top + low
        pf = [tuple(range(m)), tuple(range(2*m-1,m-1,-1))]
        pr = [role, 9]
        for i in range(m):
            j=(i+1)%m; pf.append((i,j,m+j,m+i)); pr.append(11)
        mesh_object(name, pv, pf, pr, parent,
                    'local closed 24 mm die-cut cardstock fold over shell')


def folded_cliff(parent):
    """One load-bearing broken wall with three nonparallel wraparound strata."""
    plan = [(-1.55,-.88),(-1.10,-1.00),(-.38,-.94),(.34,-1.04),(1.53,-.84),
            (1.52,-.18),(1.38,.66),(.70,.91),(-.18,1.02),(-1.12,.76),(-1.55,.29)]
    n=len(plan); profiles=[(1,0,0,0),(.99,.022,0,0),(.89,.72,-.035,.025),
                           (.74,1.63,-.10,.13),(.55,2.79,.03,.20)]
    verts=[]
    for level,(scale,height,dx,dy) in enumerate(profiles):
        for i,(x,y) in enumerate(plan):
            z=height if level<2 else height+(.08 if level==4 else .032)*math.sin(i*.87+level)
            verts.append((dx+x*scale,dy+y*scale,z))
    base=len(verts); verts.append((0,0,0)); faces=[]; roles=[]
    for level in range(4):
        for i in range(n):
            faces.append((level*n+i,level*n+(i+1)%n,(level+1)*n+(i+1)%n,(level+1)*n+i))
            roles.append(11 if level==0 else 9 if i in (2,5,8) else 10)
    faces.extend(cap_faces(0,n,base,reverse=True)); roles.extend([9]*n)
    faces.append(tuple(4*n+i for i in range(n))); roles.append(10)
    mesh_object('cliffA continuous folded load-bearing wall',verts,faces,roles,parent,
                'one closed broad asymmetrical wall; no independent rock pillars')

    # Each closed layer has a full physical top and a turned return on both sides.
    # Varied sloping z and partial widths keep the wall from reading as cake tiers.
    layer_data = [
        ('low', -.1, 1.43, .45, .16, .05, .24, 10),
        ('middle', -.95, 1.30, 1.28, -.13, .11, .30, 9),
        ('upper', -.52, 1.10, 2.05, .18, -.09, .20, 10),
    ]
    for name,xmin,xmax,height,tilt,shift,depth,role in layer_data:
        xs=[xmin,(xmin*2+xmax)/3,(xmin+xmax*2)/3,xmax]
        top=[]
        for i,x in enumerate(xs):
            z=height+tilt*(x-xmin)/(xmax-xmin)+[0,.045,-.025,.025][i]
            # Outer cut edge, front-to-side transition, then a return onto the wall.
            top.append((x+shift, -.93+.13*z-.10+(.04 if i==2 else 0), z))
        right=top[-1]
        top.extend([(right[0]+.05, -.18, right[2]+.035),
                    (right[0]-.10, .43, right[2]+.050)])
        left=top[0]
        top.extend([(left[0]+.13, .49, left[2]+.040),
                    (left[0]-.045, -.18, left[2]+.025)])
        m=len(top)
        underside=[(x,y,z-depth) for x,y,z in top]
        lv=top+underside
        lf=[tuple(range(m)),tuple(range(2*m-1,m-1,-1))]; lr=[role,9]
        for i in range(m):
            j=(i+1)%m; lf.append((i,j,m+j,m+i)); lr.append(11)
        mesh_object(f'cliffA wraparound {name} physical stratum',lv,lf,lr,parent,
                    'closed thick cut-card rock layer turning from front onto both side slopes')


def folded_ridge(parent):
    """Continuous mountain and valley folds with one broad foreground overfold."""
    stations=[-3.78,-3.37,-2.89,-2.30,-1.76,-1.23,-.70,-.18,.34,.87,1.36,1.90,2.48,3.04,3.77]
    peaks=[.07,.48,.96,1.85,2.95,3.79,3.55,2.63,1.69,1.95,2.73,2.61,1.83,.81,.06]
    widths=[.42,.63,.78,.92,1.04,1.11,1.06,1.01,.98,1.04,1.00,.91,.80,.61,.42]
    nx=len(stations); ny=7; verts=[]
    for j in range(ny):
        cross=j/(ny-1)*2-1
        for i,x0 in enumerate(stations):
            x=x0+.09*math.sin(i*.73+j*.60)*(1-.35*abs(cross))
            y=cross*(1.95+.10*math.sin(i*.83))*widths[i]+.10*math.sin(i*.63)*(1-abs(cross))
            # Crest leans across the plan; the flanks make joined ridges/valleys.
            ridge_axis=.07*math.sin(i*.58)
            slope=max(.012,1-abs(cross-ridge_axis)**1.20)
            z=max(0,peaks[i]*slope+.045*(1-abs(cross)))
            if i in (0,nx-1): z*=.3
            verts.append((x,y,z))
    faces=[]; roles=[]
    for j in range(ny-1):
        for i in range(nx-1):
            a=j*nx+i;b=a+1;d=(j+1)*nx+i;c=d+1
            if j<3: faces.extend(((a,b,d),(b,c,d)))
            else: faces.extend(((a,b,c),(a,c,d)))
            roles.extend([8 if 3<=i<=6 else 7]*2)
    per=[i for i in range(nx)]+[j*nx+nx-1 for j in range(1,ny)]+[
        (ny-1)*nx+i for i in range(nx-2,-1,-1)]+[j*nx for j in range(ny-2,0,-1)]
    bottom=[]
    for index in per:
        x,y,_=verts[index];bottom.append(len(verts));verts.append((x,y,0))
    centre=len(verts);verts.append((0,0,0))
    for k,a in enumerate(per):
        nxt=(k+1)%len(per)
        faces.append((a,per[nxt],bottom[nxt],bottom[k]));roles.append(11)
        faces.append((centre,bottom[nxt],bottom[k]));roles.append(9)
    mesh_object('ridgeA continuous valley-fold mountain canopy',verts,faces,roles,parent,
                'closed mountain/valley folded card from front through peak to back')

    # Separate broad foreground fold follows canopy's front slope. A true closed
    # thin card with a short overlap, not another cone, inset only at the crest.
    ids=[]
    for j in (0,1,2):
        for i in (1,3,5,7,9,11,13): ids.append(j*nx+i)
    # Use a quad strip, one row at the ground edge and one up the front slope.
    columns=[1,3,5,7,9,11,13]
    upper=[]; lower=[]
    for i in columns:
        for j in (0,2):
            x,y,z=verts[j*nx+i]
            upper.append((x,y-.035,z+.035))
            lower.append((x,y-.025,z+.010))
    ov=upper+lower; of=[]; rr=[]; segment=len(columns)
    for k in range(segment-1):
        a=2*k;b=a+2;c=b+1;d=a+1
        of.append((a,b,c,d));rr.append(8)
        of.append((a+2*segment,d+2*segment,c+2*segment,b+2*segment));rr.append(9)
    for k in range(segment-1):
        for off in (0,1):
            a=2*k+off;b=a+2
            of.append((a,a+2*segment,b+2*segment,b));rr.append(11)
    for a,b in ((0,1),(2*segment-2,2*segment-1)):
        of.append((a,b,b+2*segment,a+2*segment));rr.append(11)
    mesh_object('ridgeA foreground folded paper shoulder',ov,of,rr,parent,
                'closed 25 mm folded card shoulder following mountain front slope')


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
blend = OUT / 'rock_v3_g1.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(blend))
glb = OUT / 'rock_v3_g1.glb'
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
    'task': 'CT-P23A2-2-R1-G1-R2-ART-FIRST-001',
    'version': 'Paper Rock V3.0 G1 candidate only',
    'license': 'Original CraftTravel procedural work',
    'units': 'metres', 'blenderAxes': 'Z-up/front -Y', 'gltfAxes': 'Y-up/front +Z',
    'roots': [kind + '_LOD0' for kind in KINDS], 'budgets': BUDGETS,
    'exportTriangles': triangles, 'materialCount': len(gltf['materials']),
    'embeddedAtlasCount': len(gltf['images']),
    'atlasOrigin': 'versioned tonal refinement of V2.0 G1 atlas; original fibre and other bands retained',
    'sourceComponentCount': len(source), 'sourceSemanticSha256': semantic_sha,
    'sourceBoundsBlenderMetres': source_bounds,
    'parameters': {'rockRingVertices': 10, 'rockShellRings': 5,
                   'cliffCoreRingVertices': 11, 'cliffWrapLayers': 3, 'ridgeGrid': [15, 7],
                   'atlasSize': [512, 512], 'randomness': 'none; fixed analytic folds'},
    'construction': {
        'rockA': 'one closed directional folded shell with one local cut shoulder overlap',
        'cliffA': 'one continuous broad closed scarp plus three overlapping irregular die-cut closed folds',
        'ridgeA': 'one continuous longitudinally folded front/back/side canopy and closed bottom',
    },
    'generationCommand': 'Blender -b -t 4 --python tools/art/blender/p23/rock_v3_g1/build.py',
    'files': {p.name: {'bytes': p.stat().st_size, 'sha256': digest(p.read_bytes())}
              for p in (blend, glb, atlas)},
}
(OUT / 'rock_v3_g1_manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'triangles': triangles, 'glbBytes': len(data),
                  'glbSha256': digest(data), 'atlasSha256': digest(atlas.read_bytes()),
                  'sourceObjects': len(source), 'semanticSha256': semantic_sha}))
