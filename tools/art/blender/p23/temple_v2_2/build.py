"""Derive Temple V2.2 from frozen V2.1; recolor roof tile back faces only.

The source art is opened read-only and never saved in its historical path.
Blender 5.3.1, metres, Z-up/front -Y; glTF Y-up/front +Z.
"""
import bpy
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
SOURCE_DIR = ROOT / 'src/p23/assets/temple-v2-1'
OUTPUT = ROOT / 'src/p23/assets/temple-v2-2'
OUTPUT.mkdir(parents=True, exist_ok=True)
SOURCE_MANIFEST = json.loads((SOURCE_DIR / 'temple_v2_1_manifest.json').read_text())
source_blend = SOURCE_DIR / 'temple_v2_1.blend'
assert hashlib.sha256(source_blend.read_bytes()).hexdigest() == SOURCE_MANIFEST['files']['temple_v2_1.blend']
assert hashlib.sha256((ROOT / SOURCE_MANIFEST['atlasSource']).read_bytes()).hexdigest() == SOURCE_MANIFEST['atlasSha256']
bpy.ops.wm.open_mainfile(filepath=str(source_blend))

roots = {name: bpy.data.objects[name] for name in SOURCE_MANIFEST['roots']}
roof_names = {'roofLower', 'roofMiddle', 'roofUpper'}
tile_count = 0
back_faces = 0
for obj in bpy.data.objects:
    if obj.type != 'MESH' or obj.parent is None or obj.parent.name not in roof_names:
        continue
    if 'layered folded roof tile' not in obj.name:
        continue
    tile_count += 1
    changed = 0
    for polygon in obj.data.polygons:
        if polygon.material_index != 0:
            continue
        assert polygon.normal.z < -.65, (obj.name, polygon.index, polygon.normal[:])
        for loop in polygon.loop_indices:
            uv = obj.data.uv_layers.active.data[loop].uv
            assert .019 <= uv.y <= .147, (obj.name, polygon.index, uv.y)
            uv.y += 1 / 6  # Existing frozen atlas: ivory band -> mineral-blue band.
        polygon.material_index = 1
        changed += 1
        back_faces += 1
    assert changed == 2, (obj.name, changed)
assert tile_count == 3 * 36 * 3 and back_faces == tile_count * 2

stem = 'temple_v2_2'
bpy.context.scene.unit_settings.system = 'METRIC'
bpy.ops.wm.save_as_mainfile(filepath=str(OUTPUT / (stem + '.blend')))

# The saved .blend retains 705 independent editable source cards. Export joins
# only inside each stable semantic group and carries the source component IDs.
source_counts = {name: len([o for o in bpy.data.objects if o.type == 'MESH' and o.parent == root])
                 for name, root in roots.items()}
assert source_counts == SOURCE_MANIFEST['sourceMeshCounts']
for name, root in roots.items():
    objects = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == root]
    if len(objects) > 1:
        ids = [o.name for o in objects]
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        objects[0].name = name + ' export paper batch'
        objects[0]['sourceComponentCount'] = len(ids)
        objects[0]['sourceComponentIds'] = json.dumps(ids)
    for obj in bpy.data.objects:
        if obj.type == 'MESH' and obj.parent == root:
            for polygon in obj.data.polygons:
                polygon.material_index = 0
bpy.ops.export_scene.gltf(filepath=str(OUTPUT / (stem + '.glb')),
                          export_format='GLB', export_apply=False,
                          export_extras=True, export_yup=True)
files = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in
         (OUTPUT / (stem + '.blend'), OUTPUT / (stem + '.glb'))}
manifest = dict(SOURCE_MANIFEST)
manifest.update({'version': 'P23 A2 R2 Paper Temple V2.2 roof visual fix',
                 'derivedFromGlbSha256': SOURCE_MANIFEST['files']['temple_v2_1.glb'],
                 'roofTileBackFaceAtlasBand': 'mineral blue',
                 'roofTileCoreAtlasBand': 'warm grey core',
                 'recoloredRoofTileObjects': tile_count,
                 'recoloredRoofTileBackPolygons': back_faces,
                 'files': files})
(OUTPUT / (stem + '_manifest.json')).write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps({'files': files, 'sourceMeshCounts': source_counts,
                  'tileObjects': tile_count, 'recoloredBackFaces': back_faces}))
