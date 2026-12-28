"""Validate editable source meshes in Blender -b <rock_v2_1_g1.blend> --python semantic.py."""
import bpy
import bmesh
import hashlib
import json
import math

records = []
for obj in sorted((item for item in bpy.data.objects if item.type == 'MESH'),
                  key=lambda item: item.name):
    assert obj.parent and obj.parent.name in {'rockA_LOD0', 'cliffA_LOD0', 'ridgeA_LOD0'}
    bm = bmesh.new(); bm.from_mesh(obj.data)
    assert all(edge.is_manifold and not edge.is_boundary for edge in bm.edges), obj.name
    bm.free()
    assert all(poly.area > 1e-8 for poly in obj.data.polygons), obj.name
    assert all(math.isfinite(axis) for vert in obj.data.vertices for axis in vert.co), obj.name
    assert all(0 <= value <= 1 for layer in obj.data.uv_layers
               for point in layer.data for value in point.uv), obj.name
    records.append({'name': obj.name, 'parent': obj.parent.name,
                    'verts': [[round(axis, 7) for axis in point.co] for point in obj.data.vertices],
                    'faces': [list(poly.vertices) for poly in obj.data.polygons]})
digest = hashlib.sha256(json.dumps(records, sort_keys=True,
                                   separators=(',', ':')).encode()).hexdigest()
print(json.dumps({'sourceObjects': len(records), 'semanticSha256': digest,
                  'closedEditableComponents': True}))
