"""Compare frozen and rebuilt editable Blender source by canonical scene data.

Usage: blender -b --python semantic_compare.py -- FROZEN.blend REBUILD1.blend REBUILD2.blend
"""
import bpy
import hashlib
import json
import sys
from pathlib import Path

paths = [Path(arg) for arg in sys.argv[sys.argv.index('--') + 1:]]
assert len(paths) == 3

def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

def scene(path):
    bpy.ops.wm.open_mainfile(filepath=str(path))
    result = {}
    for obj in sorted(bpy.data.objects, key=lambda item: item.name):
        if obj.type != 'MESH':
            continue
        mesh = obj.data
        result[obj.name] = digest({
            'parent': obj.parent.name if obj.parent else None,
            'matrixWorld': [[round(float(value), 8) for value in row] for row in obj.matrix_world],
            'vertices': [tuple(round(float(value), 8) for value in vertex.co) for vertex in mesh.vertices],
            'polygons': [(tuple(face.vertices), face.material_index) for face in mesh.polygons],
            'uv': [tuple(round(float(value), 8) for value in loop.uv)
                   for loop in mesh.uv_layers.active.data],
            'materialSlots': [slot.material.name if slot.material else None for slot in obj.material_slots],
            'properties': sorted((key, str(value)) for key, value in obj.items()),
            'modifiers': [(modifier.name, modifier.type) for modifier in obj.modifiers],
        })
    roots = {}
    for name in ('base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial'):
        obj = bpy.data.objects[name]
        roots[name] = digest({'parent': obj.parent.name if obj.parent else None,
                              'matrixWorld': [[round(float(value), 8) for value in row]
                                              for row in obj.matrix_world],
                              'properties': sorted((key, str(value)) for key, value in obj.items())})
    return {'meshes': result, 'roots': roots}

frozen, first, second = (scene(path) for path in paths)
assert frozen == first == second, 'Editable source semantic mismatch'
print(json.dumps({'meshCount': len(frozen['meshes']), 'rootCount': len(frozen['roots']),
                  'sourceSemanticSha256': digest(frozen), 'allEqual': True}, indent=2))
