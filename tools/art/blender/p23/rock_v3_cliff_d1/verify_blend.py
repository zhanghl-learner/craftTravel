"""Read the saved .blend, rather than generator memory, for D1 source checks."""

import bmesh
import hashlib
import json
from collections import defaultdict
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parents[5]
ASSETS = ROOT / "src/p23/assets/rock-v3-cliff-d1"
DATA = json.loads((ASSETS / "cliffA-T0.1-D1-geometry.json").read_text())
WIDTH = 3.0799999237060547


def canonical(face):
    return min(tuple(face[i:] + face[:i]) for i in range(3))


def check(name, expected):
    obj = bpy.data.objects[name]
    mesh = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    attr = mesh.attributes.get("d1_global_vertex")
    assert attr and attr.domain == "POINT"
    mapping = [x.value for x in attr.data]
    points = DATA["coordinates"]["all_vertices_outer_then_inner"]
    assert len(set(mapping)) == len(mapping)
    assert all(max(abs(mesh.vertices[i].co[j] / WIDTH - points[k][j]) for j in range(3)) < 1e-6
               for i, k in enumerate(mapping))
    actual = [[mapping[i] for i in poly.vertices] for poly in mesh.polygons]
    assert sorted(canonical(x) for x in actual) == sorted(canonical(x) for x in expected), name + " faces"
    bm = bmesh.new()
    bm.from_mesh(mesh)
    try:
        assert all(e.is_manifold for e in bm.edges), name + " open edge"
        assert all(f.calc_area() > 1e-10 for f in bm.faces), name + " degenerate face"
        volume = bm.calc_volume(signed=True)
        assert volume > 0, name + " volume"
    finally:
        bm.free()
    return {"vertices": len(mapping), "faces": len(actual), "volumeM3": volume}


assert bpy.data.objects.get("cliffA_LOD0") is not None
assert len(bpy.data.collections["D1_SOURCE_EDITABLE_8"].objects) == 8
assert len(bpy.data.collections["D1_RUNTIME_EXPORT_ONLY"].objects) == 1
source = {key: check("D1_source_" + key, module["source_closed_triangles"])
          for key, module in DATA["source_modules"].items()}
runtime = check("D1_runtime_shell", DATA["runtime_assembly_triangles"])
assert runtime["faces"] == 580 and sum(x["faces"] for x in source.values()) == 876
assert abs(sum(x["volumeM3"] for x in source.values()) / WIDTH ** 3 - DATA["validation"]["runtime_shell_volume"]) < 1e-5
closures = defaultdict(list)
for name in DATA["source_modules"]:
    mesh = bpy.data.objects["D1_source_" + name].data
    mapping = [x.value for x in mesh.attributes["d1_global_vertex"].data]
    expected = {canonical(face) for face in DATA["source_modules"][name]["source_only_seam_closures"]}
    for polygon in mesh.polygons:
        face = [mapping[i] for i in polygon.vertices]
        if canonical(face) in expected:
            closures[tuple(sorted(face))].append((name, face))
assert len(closures) == 148 and all(len(pair) == 2 and pair[0][0] != pair[1][0]
    and canonical(list(reversed(pair[0][1]))) == canonical(pair[1][1]) for pair in closures.values())
digest = hashlib.sha256(json.dumps({"source": source, "runtime": runtime}, sort_keys=True).encode()).hexdigest()
print("D1_BLEND_VERIFY_OK", json.dumps({"source": source, "runtime": runtime,
    "opposingTemporarySeamPairs": len(closures), "semanticDigest": digest}))
