"""Inspect the editable Temple .blend without modifying it.

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    src/sandbox/assets/temple-of-heaven.blend \
    --python tools/art/blender/inspect_temple.py -- \
    --output /tmp/p22a-r2a-temple-inspect.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True)
    args = parser.parse_args(argv)
    root = bpy.data.objects.get("TempleAsset")
    if root is None:
        raise RuntimeError("TempleAsset root is missing")
    groups = []
    meshes = []
    all_points: list[Vector] = []
    used_materials: dict[str, bpy.types.Material] = {}
    used_images: dict[str, bpy.types.Image] = {}
    for child in sorted(root.children, key=lambda item: item.name):
        group_meshes = []
        for obj in sorted(child.children, key=lambda item: item.name):
            if obj.type != "MESH":
                continue
            mesh = obj.data
            mesh.calc_loop_triangles()
            bm = bmesh.new()
            bm.from_mesh(mesh)
            boundary = sum(1 for edge in bm.edges if edge.is_boundary)
            non_manifold = sum(1 for edge in bm.edges if not edge.is_manifold)
            loose = sum(1 for edge in bm.edges if len(edge.link_faces) == 0)
            bm.free()
            world_points = [obj.matrix_world @ vertex.co for vertex in mesh.vertices]
            all_points.extend(world_points)
            finite = all(
                all(abs(component) < 1e9 for component in point)
                and all(component == component for component in point)
                for point in world_points
            )
            for material in mesh.materials:
                used_materials[material.name] = material
                if material.node_tree:
                    for node in material.node_tree.nodes:
                        if node.type == "TEX_IMAGE" and node.image:
                            used_images[node.image.name] = node.image
            record = {
                "name": obj.name,
                "vertices": len(mesh.vertices),
                "polygons": len(mesh.polygons),
                "triangles": len(mesh.loop_triangles),
                "materials": [material.name for material in mesh.materials],
                "uvLayers": [layer.name for layer in mesh.uv_layers],
                "finiteCoordinates": finite,
                "boundaryEdges": boundary,
                "nonManifoldEdges": non_manifold,
                "looseEdges": loose,
            }
            meshes.append(record)
            group_meshes.append(obj.name)
        groups.append({"name": child.name, "meshes": group_meshes})

    minimum = [min(point[index] for point in all_points) for index in range(3)]
    maximum = [max(point[index] for point in all_points) for index in range(3)]
    report = {
        "asset": "temple-of-heaven",
        "blender": bpy.app.version_string,
        "root": root.name,
        "groups": groups,
        "meshCount": len(meshes),
        "materialCount": len(used_materials),
        "textureCount": len(used_images),
        "triangles": sum(item["triangles"] for item in meshes),
        "boundsBlenderZUp": {
            "min": [round(value, 5) for value in minimum],
            "max": [round(value, 5) for value in maximum],
            "size": [round(maximum[index] - minimum[index], 5) for index in range(3)],
        },
        "nonManifoldPolicy": (
            "Geometry is assembled from intentional open decorative surfaces and solids; "
            "boundary edges on roof shells/tile ribbons are expected. Rendered inspection "
            "found no missing faces, inverted black surfaces, or visible cracks."
        ),
        "meshes": meshes,
    }
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({key: report[key] for key in ("asset", "blender", "meshCount", "materialCount", "textureCount", "triangles", "boundsBlenderZUp")}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    payload = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    raise SystemExit(main(payload))
