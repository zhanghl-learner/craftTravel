"""Measure every roof seam from evaluated source and round-tripped GLB vertices.

Usage: blender --background --python seams.py -- --asset temple-v2-1|temple-v2-2
Negative tests perturb a seam endpoint and a tile layer in memory only.
"""
import bpy
import json
import math
import statistics
import sys
from pathlib import Path
from mathutils import Vector
from mathutils.kdtree import KDTree

ROOT = Path(__file__).resolve().parents[5]
asset = sys.argv[sys.argv.index('--asset') + 1] if '--asset' in sys.argv else 'temple-v2'
assert asset in ('temple-v2-1', 'temple-v2-2')
stem = 'temple_v2_1' if asset == 'temple-v2-1' else 'temple_v2_2'
folder = ROOT / 'src/p23/assets' / asset
MAX_GAP_M = .0025  # < 7% of the 36 mm structural sheet, held from V2 budget.
MAX_EDGE_ANGLE_DEG = .05  # radial edge orientation continuity.
MAX_EXPORT_RESIDUAL_M = .0001

bpy.ops.wm.open_mainfile(filepath=str(folder / (stem + '.blend')))
depsgraph = bpy.context.evaluated_depsgraph_get()
source = {}
source_tiles = {}
for tier in ('roofLower', 'roofMiddle', 'roofUpper'):
    sectors = sorted((o for o in bpy.data.objects if o.name.startswith(tier + ' folded sector ')), key=lambda o: o.name)
    assert len(sectors) == 36, (tier, len(sectors))
    pair = []
    for obj in sectors:
        evaluated = obj.evaluated_get(depsgraph)
        m = evaluated.to_mesh()
        assert len(m.vertices) == 30, (obj.name, len(m.vertices))
        world = obj.matrix_world
        pair.append({'left': [world @ m.vertices[k].co for k in (0, 3, 6, 9, 12, 15, 18, 21, 24, 27)],
                     'right': [world @ m.vertices[k].co for k in (2, 5, 8, 11, 14, 17, 20, 23, 26, 29)]})
        evaluated.to_mesh_clear()
    source[tier] = pair
    tiles = []
    for s in range(36):
        strips = []
        for j in range(3):
            obj = bpy.data.objects.get(f'{tier} layered folded roof tile {s:02d}-{j}') or bpy.data.objects.get(f'{tier} layered roof tile {s:02d}-{j}')
            assert obj is not None, (tier, s, j)
            evaluated = obj.evaluated_get(depsgraph)
            m = evaluated.to_mesh()
            top_n = len(m.vertices) // 2
            assert top_n in (4, 6), (obj.name, top_n)
            outer = 3 if top_n == 6 else 1
            strips.append({'inner': obj.matrix_world @ m.vertices[0].co,
                           'outer': obj.matrix_world @ m.vertices[outer].co,
                           'thicknessMetres': float(obj.get('paperThicknessMetres', .016))})
            evaluated.to_mesh_clear()
        tiles.append(strips)
    source_tiles[tier] = tiles

def measure(groups):
    report = {}
    all_gaps = []
    for tier, sectors in groups.items():
        gaps, angles, signed_angles, worst = [], [], [], None
        for i in range(36):
            a, b = sectors[i], sectors[(i + 1) % 36]
            for k in range(10):
                left, right = a['right'][k], b['left'][k]
                gap = (right - left).length
                gaps.append(gap)
                if worst is None or gap > worst['gapMetres']:
                    worst = {'sectorPair': [i, (i + 1) % 36], 'radialSample': k % 5,
                             'surface': 'top' if k < 5 else 'core',
                             'gapMetres': gap, 'xyzBlenderMetres': list((left + right) * .5)}
                signed_angles.append(math.degrees(math.atan2(
                    math.sin(math.atan2(right.y, right.x) - math.atan2(left.y, left.x)),
                    math.cos(math.atan2(right.y, right.x) - math.atan2(left.y, left.x)))))
            for k in range(4):
                p = a['right'][k + 1] - a['right'][k]
                q = b['left'][k + 1] - b['left'][k]
                angles.append(math.degrees(p.angle(q)))
        ordered = sorted(gaps)
        report[tier] = {'pairs': 36, 'pairedVertices': len(gaps), 'maxGapMetres': max(gaps),
                        'p95GapMetres': ordered[math.ceil(.95 * len(ordered)) - 1],
                        'maxEdgeAngleDeg': max(angles), 'minSignedAngularGapDeg': min(signed_angles),
                        'maxSignedAngularGapDeg': max(signed_angles), 'worst': worst}
        all_gaps.extend(gaps)
    return report, max(all_gaps)

source_report, source_max = measure(source)

def tile_measure(groups):
    result = {}
    for tier, sectors in groups.items():
        overlaps, clearances = [], []
        for strips in sectors:
            for before, after in zip(strips, strips[1:]):
                r0 = before['inner'].xy.length
                r1 = before['outer'].xy.length
                s0 = after['inner'].xy.length
                s1 = after['outer'].xy.length
                overlap = min(r1, s1) - max(r0, s0)
                mid = (max(r0, s0) + min(r1, s1)) * .5
                def height(strip, inner, outer):
                    return strip['inner'].z + (strip['outer'].z - strip['inner'].z) * (mid - inner) / (outer - inner)
                clearance = height(after, s0, s1) - after['thicknessMetres'] - height(before, r0, r1)
                overlaps.append(overlap); clearances.append(clearance)
        result[tier] = {'radialTileOverlaps': len(overlaps),
                        'minOverlapMetres': min(overlaps), 'maxOverlapMetres': max(overlaps),
                        'minLayerClearanceMetres': min(clearances),
                        'maxLayerClearanceMetres': max(clearances)}
    return result

source_tile_report = tile_measure(source_tiles)

# Import the *exported* GLB, so its decoded mesh vertices, node transforms,
# triangulation and Y-up conversion are actually exercised.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(folder / (stem + '.glb')))
exported = {}
exported_tiles = {}
max_residual = 0.0
for tier, sectors in source.items():
    root = bpy.data.objects.get(tier)
    assert root is not None, tier
    mesh_objects = [o for o in root.children_recursive if o.type == 'MESH']
    assert len(mesh_objects) == 1, (tier, len(mesh_objects))
    obj = mesh_objects[0]
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = evaluated.to_mesh()
    tree = KDTree(len(m.vertices))
    for index, vertex in enumerate(m.vertices):
        tree.insert(obj.matrix_world @ vertex.co, index)
    tree.balance()
    mapped = []
    for sector in sectors:
        entry = {}
        for side in ('left', 'right'):
            matches = []
            for point in sector[side]:
                found, _, residual = tree.find(point)
                max_residual = max(max_residual, residual)
                assert residual < MAX_EXPORT_RESIDUAL_M, (tier, side, residual)
                matches.append(found.copy())
            entry[side] = matches
        mapped.append(entry)
    evaluated.to_mesh_clear()
    exported[tier] = mapped
    mapped_tiles = []
    for strips in source_tiles[tier]:
        row = []
        for strip in strips:
            entry = {'thicknessMetres': strip['thicknessMetres']}
            for key in ('inner', 'outer'):
                found, _, residual = tree.find(strip[key])
                max_residual = max(max_residual, residual)
                assert residual < MAX_EXPORT_RESIDUAL_M, (tier, key, residual)
                entry[key] = found.copy()
            row.append(entry)
        mapped_tiles.append(row)
    exported_tiles[tier] = mapped_tiles
export_report, export_max = measure(exported)
export_tile_report = tile_measure(exported_tiles)

# A genuine missing/shifted seam endpoint must fail this same hard threshold.
damaged = {tier: [{'left': [v.copy() for v in s['left']], 'right': [v.copy() for v in s['right']]}
                 for s in sectors] for tier, sectors in exported.items()}
damaged['roofLower'][7]['right'][4] += Vector((.025, 0, 0))
negative_report, negative_max = measure(damaged)
assert negative_max > MAX_GAP_M and negative_max > export_max + .01
for tier in exported:
    assert source_report[tier]['maxGapMetres'] <= MAX_GAP_M, (tier, source_report[tier])
    assert export_report[tier]['maxGapMetres'] <= MAX_GAP_M, (tier, export_report[tier])
    assert export_report[tier]['maxEdgeAngleDeg'] <= MAX_EDGE_ANGLE_DEG, (tier, export_report[tier])
    assert export_report[tier]['minSignedAngularGapDeg'] >= 0, (tier, export_report[tier])
assert max_residual <= MAX_EXPORT_RESIDUAL_M
if asset == 'temple-v2-2':
    for tier, item in export_tile_report.items():
        assert .07 <= item['minOverlapMetres'] <= item['maxOverlapMetres'] <= .14, (tier, item)
        assert item['minLayerClearanceMetres'] >= .002, (tier, item)
    damaged_tiles = {tier: [[{'inner': strip['inner'].copy(), 'outer': strip['outer'].copy(),
                              'thicknessMetres': strip['thicknessMetres']}
                             for strip in strips] for strips in sectors]
                     for tier, sectors in exported_tiles.items()}
    for key in ('inner', 'outer'):
        damaged_tiles['roofLower'][30][1][key].z -= .03
    tile_negative = tile_measure(damaged_tiles)['roofLower']['minLayerClearanceMetres']
    assert tile_negative < .002
else:
    tile_negative = None
print(json.dumps({'asset': asset, 'thresholds': {'maxGapMetres': MAX_GAP_M,
      'maxEdgeAngleDeg': MAX_EDGE_ANGLE_DEG, 'maxExportVertexResidualMetres': MAX_EXPORT_RESIDUAL_M},
      'sourceEvaluated': source_report, 'exportedRoundTrip': export_report,
      'sourceTileOverlap': source_tile_report, 'exportedTileOverlap': export_tile_report,
      'maxExportVertexResidualMetres': max_residual,
      'negativeShiftMetres': .025, 'negativeMaxGapMetres': negative_max,
      'negativeDetected': negative_max > MAX_GAP_M,
      'tileLayerNegativeShiftMetres': .03 if tile_negative is not None else None,
      'tileLayerNegativeClearanceMetres': tile_negative,
      'tileLayerNegativeDetected': tile_negative is not None and tile_negative < .002}, indent=2))
