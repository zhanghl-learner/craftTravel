"""Print a stable source-geometry digest for a .blend passed to blender -b."""
import bpy
import hashlib
import json
import sys


records = []
for obj in sorted(bpy.data.objects, key=lambda item: item.name):
    if obj.type not in {'MESH', 'EMPTY'}:
        continue
    item = {'name': obj.name, 'type': obj.type,
            'parent': obj.parent.name if obj.parent else None,
            'location': [round(v, 7) for v in obj.location],
            'props': {key: obj[key] for key in sorted(obj.keys())}}
    if obj.type == 'MESH':
        edges = {}
        for polygon in obj.data.polygons:
            vertices = list(polygon.vertices)
            anchor = obj.data.vertices[vertices[0]].co
            area = sum(((obj.data.vertices[vertices[i]].co - anchor).cross(
                obj.data.vertices[vertices[i + 1]].co - anchor)).length / 2
                       for i in range(1, len(vertices) - 1))
            assert area > 1e-8, f'Degenerate cardstock face: {obj.name}'
            for first, second in zip(vertices, vertices[1:] + vertices[:1]):
                edge = tuple(sorted((first, second)))
                edges[edge] = edges.get(edge, 0) + 1
        assert all(count == 2 for count in edges.values()), f'Open/nonmanifold cardstock: {obj.name}'
        assert all(0 <= value <= 1 for layer in obj.data.uv_layers for point in layer.data
                   for value in point.uv), f'UV out of range: {obj.name}'
        item['vertices'] = [[round(v, 7) for v in vertex.co] for vertex in obj.data.vertices]
        item['faces'] = [[list(polygon.vertices), polygon.material_index]
                         for polygon in obj.data.polygons]
        item['uv'] = [[round(v, 7) for v in point.uv] for point in obj.data.uv_layers[0].data]
    records.append(item)
digest = hashlib.sha256(json.dumps(records, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
print(json.dumps({'sourceObjects': len(records), 'semanticSha256': digest}))
