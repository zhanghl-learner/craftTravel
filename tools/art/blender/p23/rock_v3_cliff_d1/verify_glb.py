"""Independently decode the delivered GLB and compare its exact surface to D1."""

import argparse
from collections import Counter, defaultdict, deque
import hashlib
import json
import math
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parents[5]
ASSETS = ROOT / "src/p23/assets/rock-v3-cliff-d1"
WIDTH = 3.0799999237060547


def demand(value, message):
    if not value:
        raise ValueError(message)


def accessor(document, buffer, number):
    item = document["accessors"][number]
    view = document["bufferViews"][item["bufferView"]]
    fmt = {5126: "f", 5123: "H", 5125: "I"}[item["componentType"]]
    count = {"SCALAR": 1, "VEC3": 3}[item["type"]]
    size = struct.calcsize("<" + fmt * count)
    start = view.get("byteOffset", 0) + item.get("byteOffset", 0)
    stride = view.get("byteStride", size)
    demand(start + stride * (item["count"] - 1) + size <= len(buffer), "accessor overflow")
    return [struct.unpack_from("<" + fmt * count, buffer, start + i * stride) for i in range(item["count"])]


def canonical(face):
    return min(tuple(face[i:] + face[:i]) for i in range(3))


def inspect(glb, design, check=True):
    demand(tuple(design["source_modules"]) == ("B0", "L1", "L2", "L3", "C", "R", "E-L", "E-R"), "missing source layer")
    demand(sum(len(x["source_closed_triangles"]) for x in design["source_modules"].values()) == 876, "source triangle count")
    data = glb.read_bytes()
    demand(data[:4] == b"glTF" and struct.unpack_from("<I", data, 8)[0] == len(data), "GLB header")
    jlen, jtype = struct.unpack_from("<I4s", data, 12)
    demand(jtype == b"JSON", "GLB JSON chunk")
    doc = json.loads(data[20:20 + jlen])
    start = 20 + jlen
    blen, btype = struct.unpack_from("<I4s", data, start)
    demand(btype == b"BIN\0", "GLB binary chunk")
    buffer = data[start + 8:start + 8 + blen]
    demand(len(buffer) == blen, "GLB binary length")
    demand(len(doc["nodes"]) == 2 and doc["nodes"][1]["name"] == "cliffA_LOD0", "GLB semantic root")
    demand(doc["nodes"][1]["children"] == [0] and doc["nodes"][0]["mesh"] == 0, "GLB hierarchy")
    demand(len(doc["meshes"]) == 1 and len(doc["meshes"][0]["primitives"]) == 1, "GLB mesh count")
    demand(len(doc["materials"]) == 1, "GLB material count")
    material = doc["materials"][0]
    pbr = material.get("pbrMetallicRoughness", {})
    demand(not material.get("doubleSided", False), "double-sided material")
    demand(pbr.get("metallicFactor", 1) == 0 and pbr.get("roughnessFactor", 1) >= .99, "not matte")
    primitive = doc["meshes"][0]["primitives"][0]
    positions = accessor(doc, buffer, primitive["attributes"]["POSITION"])
    normals = accessor(doc, buffer, primitive["attributes"]["NORMAL"])
    indices = [x[0] for x in accessor(doc, buffer, primitive["indices"])]
    demand(len(indices) == 1740 and max(indices) < len(positions), "GLB triangle count/index")
    demand(len(normals) == len(positions), "GLB normal count")
    min_normal_alignment = 1.0
    for i in range(0, len(indices), 3):
        a, b, c = (positions[index] for index in indices[i:i + 3])
        u = [b[k] - a[k] for k in range(3)]
        v = [c[k] - a[k] for k in range(3)]
        cross = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
        length = math.sqrt(sum(x * x for x in cross))
        demand(length > 1e-10, "GLB degenerate triangle")
        for index in indices[i:i + 3]:
            normal = normals[index]
            alignment = sum(cross[k] * normal[k] for k in range(3)) / length
            min_normal_alignment = min(min_normal_alignment, alignment)
    demand(min_normal_alignment > .99, f"GLB wrong normals {min_normal_alignment}")
    original = design["coordinates"]["all_vertices_outer_then_inner"]
    expected = design["runtime_assembly_triangles"]
    translated = [(p[0] / WIDTH, -p[2] / WIDTH, p[1] / WIDTH) for p in positions]
    mapping = []
    max_error = 0
    for p in translated:
        distances = [sum((p[k] - v[k]) ** 2 for k in range(3)) for v in original]
        index = min(range(len(original)), key=distances.__getitem__)
        error = math.sqrt(distances[index])
        max_error = max(max_error, error)
        mapping.append(index)
    actual_faces = [[mapping[index] for index in indices[i:i + 3]] for i in range(0, len(indices), 3)]
    demand(max_error <= 1e-6, f"GLB coordinate error {max_error}")
    demand(set(mapping) == set(range(294)), "GLB dropped a design coordinate")
    demand(Counter(canonical(x) for x in actual_faces) == Counter(canonical(x) for x in expected), "GLB face/winding mismatch")
    demand(len(data) <= 3 * 1024 * 1024, "GLB budget")
    points = list(original)
    extents = [max(x[k] for x in points) - min(x[k] for x in points) for k in range(3)]
    demand(abs(min(x[2] for x in points)) < 1e-9, "ungrounded pivot")
    demand(all(abs(extents[k] - v) < 1e-6 for k, v in enumerate((1, .773, .73))), "bbox changed")
    report = {"glbSha256": hashlib.sha256(data).hexdigest(), "glbBytes": len(data),
              "glbVerticesWithHardEdgeSplits": len(positions), "uniqueDesignVertices": len(set(mapping)),
              "runtimeTriangles": len(actual_faces), "maxNormalizedVertexError": max_error,
              "minFaceNormalAlignment": min_normal_alignment,
              "bboxMetresXYZ": [x * WIDTH for x in extents], "groundMetres": 0,
              "semanticFaceDigest": hashlib.sha256(json.dumps(sorted(canonical(x) for x in actual_faces)).encode()).hexdigest()}
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--glb", type=Path, default=ASSETS / "cliffA_d1.glb")
    parser.add_argument("--design", type=Path, default=ASSETS / "cliffA-T0.1-D1-geometry.json")
    args = parser.parse_args()
    print(json.dumps(inspect(args.glb, json.loads(args.design.read_text())), indent=2))
