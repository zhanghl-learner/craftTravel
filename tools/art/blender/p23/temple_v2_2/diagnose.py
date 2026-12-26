"""Reversible V2.1 roof-face diagnostics; outputs temporary GLBs only."""
import bpy
import bmesh
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
SOURCE = ROOT / 'src/p23/assets/temple-v2-1/temple_v2_1.blend'
OUT = Path('/private/tmp/p23a2r2-diagnostic')
OUT.mkdir(parents=True, exist_ok=True)
ROOFS = ('roofLower', 'roofMiddle', 'roofUpper')

for variant in ('normal', 'no-tiles', 'edge-blue', 'back-blue', 'all-blue',
                'back-blue-pair', 'pair-structure', 'pair-tiles', 'pair-core'):
    bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
    tile_count = 0
    role_areas = {0: 0.0, 1: 0.0, 5: 0.0}
    for obj in list(bpy.data.objects):
        if obj.type != 'MESH' or obj.parent is None or obj.parent.name not in ROOFS:
            continue
        is_tile = 'layered folded roof tile' in obj.name
        is_sector = 'folded sector' in obj.name
        is_pair = any(f' {s:02d}' in obj.name for s in (30, 31))
        if variant.startswith('pair-') and (obj.parent.name != 'roofLower' or
            not is_pair or (variant == 'pair-structure' and not is_sector) or
            (variant in ('pair-tiles', 'pair-core') and not is_tile)):
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        if not is_tile:
            continue
        tile_count += 1
        for polygon in obj.data.polygons:
            role = polygon.material_index
            role_areas[role] = role_areas.get(role, 0.0) + polygon.area
        if variant == 'no-tiles':
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        if variant == 'pair-core':
            mesh = bmesh.new(); mesh.from_mesh(obj.data)
            cut_faces = [face for face in mesh.faces if face.material_index != 5]
            bmesh.ops.delete(mesh, geom=cut_faces, context='FACES')
            mesh.to_mesh(obj.data); mesh.free()
            continue
        for polygon in obj.data.polygons:
            role = polygon.material_index
            recolor = (variant in ('edge-blue', 'all-blue') and role == 5) or (
                variant in ('back-blue', 'all-blue') and role == 0) or (
                variant == 'back-blue-pair' and is_pair and role == 0)
            if recolor:
                for loop in polygon.loop_indices:
                    uv = obj.data.uv_layers.active.data[loop].uv
                    uv.y += (1 - role) / 6
                polygon.material_index = 1
    roots = {name: bpy.data.objects[name] for name in ('base', 'hall', *ROOFS, 'finial')}
    for root in roots.values():
        objects = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent == root]
        if not objects:
            continue
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        for polygon in objects[0].data.polygons:
            polygon.material_index = 0
    target = OUT / f'{variant}.glb'
    bpy.ops.export_scene.gltf(filepath=str(target), export_format='GLB',
                              export_apply=False, export_extras=True, export_yup=True)
    print(json.dumps({'variant': variant, 'tileObjects': tile_count,
                      'tilePolygonAreaByRoleSquareMetres': role_areas,
                      'glb': str(target), 'bytes': target.stat().st_size}))
