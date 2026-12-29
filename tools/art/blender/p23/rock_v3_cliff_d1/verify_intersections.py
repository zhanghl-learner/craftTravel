"""Check actual saved surfaces, including coplanar overlaps missed by Blender BVH."""

import json
import sys
from itertools import combinations
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from triangle_intersection import aabb_overlap, triangle_overlap

ROOT = Path(__file__).resolve().parents[5]
DATA = json.loads((ROOT / "src/p23/assets/rock-v3-cliff-d1/cliffA-T0.1-D1-geometry.json").read_text())


def triangles(mesh):
    vertices = [tuple(v.co) for v in mesh.vertices]
    mapping = [x.value for x in mesh.attributes["d1_global_vertex"].data]
    return [(tuple(vertices[i] for i in polygon.vertices),
             frozenset(mapping[i] for i in polygon.vertices)) for polygon in mesh.polygons]


def examine(left, right, same=False):
    candidates = hits = 0
    unexpected = []
    for i, (a, ai) in enumerate(left):
        for j, (b, bi) in enumerate(right):
            if same and j <= i:
                continue
            if not aabb_overlap(a, b):
                continue
            candidates += 1
            if triangle_overlap(a, b):
                hits += 1
                if not ai.intersection(bi):
                    unexpected.append((i, j))
    return {"broadphaseCandidates": candidates, "contacts": hits, "unexpected": unexpected}


runtime = triangles(bpy.data.objects["D1_runtime_shell"].data)
assert len(runtime) == 580
outer = runtime[:290]
inner = runtime[290:]
outer_inner = examine(outer, inner)
outer_self = examine(outer, outer, True)
inner_self = examine(inner, inner, True)
assert not outer_inner["unexpected"] and outer_inner["contacts"] == 0, "outer/inner intersection"
assert not outer_self["unexpected"] and not inner_self["unexpected"], "runtime self intersection"

source = {name: triangles(bpy.data.objects["D1_source_" + name].data) for name in DATA["source_modules"]}
cross_candidates = cross_contacts = 0
cross_unexpected = []
for left_name, right_name in combinations(source, 2):
    result = examine(source[left_name], source[right_name])
    cross_candidates += result["broadphaseCandidates"]
    cross_contacts += result["contacts"]
    cross_unexpected.extend((left_name, right_name, *pair) for pair in result["unexpected"])
assert not cross_unexpected, f"non-seam source intersection: {cross_unexpected[:8]}"

# Exact saved .blend coordinate/face equality is established by verify_blend.py;
# its inherited continuous-distance reference is not a new numerical measurement.
print("D1_INTERSECTION_OK", json.dumps({
    "runtimeOuterInnerCandidates": outer_inner["broadphaseCandidates"],
    "runtimeOuterInnerContacts": outer_inner["contacts"],
    "runtimeOuterSelfCandidates": outer_self["broadphaseCandidates"],
    "runtimeOuterUnexpected": len(outer_self["unexpected"]),
    "runtimeInnerSelfCandidates": inner_self["broadphaseCandidates"],
    "runtimeInnerUnexpected": len(inner_self["unexpected"]),
    "sourceCrossCandidates": cross_candidates,
    "sourceCrossContactsIncludingSeams": cross_contacts,
    "sourceCrossUnexpected": len(cross_unexpected),
    "approvedMinimumContinuousGapW": DATA["validation"]["minimum_continuous_outer_inner_surface_separation_W"],
}))
