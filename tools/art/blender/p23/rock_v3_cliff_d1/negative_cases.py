"""Mutation controls for the delivered GLB/approved-coordinate verifier."""

import copy
import json
from pathlib import Path
import struct
import tempfile

from verify_glb import ASSETS, inspect


original = json.loads((ASSETS / "cliffA-T0.1-D1-geometry.json").read_text())
glb = (ASSETS / "cliffA_d1.glb").read_bytes()
jlen = struct.unpack_from("<I", glb, 12)[0]
doc = json.loads(glb[20:20 + jlen])
binary_chunk = glb[20 + jlen:]


def packed(document):
    raw = json.dumps(document, separators=(",", ":")).encode()
    raw += b" " * (-len(raw) % 4)
    rest = binary_chunk
    total = 12 + 8 + len(raw) + len(rest)
    return b"glTF" + struct.pack("<II", 2, total) + struct.pack("<I4s", len(raw), b"JSON") + raw + rest


cases = {}
d = copy.deepcopy(original); d["coordinates"]["all_vertices_outer_then_inner"][20][0] += .02
cases["changed-coordinate"] = (d, glb)
d = copy.deepcopy(original); d["runtime_assembly_triangles"][0].reverse()
cases["reversed-winding"] = (d, glb)
d = copy.deepcopy(original); d["runtime_assembly_triangles"].pop()
cases["missing-inner-face"] = (d, glb)
d = copy.deepcopy(original); d["runtime_assembly_triangles"][10] = d["runtime_assembly_triangles"][9][:]
cases["duplicate-face"] = (d, glb)
d = copy.deepcopy(original); d["runtime_assembly_triangles"][1][2] = d["runtime_assembly_triangles"][1][1]
cases["degenerate-face"] = (d, glb)
d = copy.deepcopy(original); d["coordinates"]["all_vertices_outer_then_inner"][147:] = copy.deepcopy(d["coordinates"]["all_vertices_outer_then_inner"][:147])
cases["zero-thickness"] = (d, glb)
d = copy.deepcopy(original); d["runtime_assembly_triangles"] = d["runtime_assembly_triangles"][:290]
cases["missing-inner-shell"] = (d, glb)
d = copy.deepcopy(original); d["source_modules"].pop("L2")
cases["missing-source-layer"] = (d, glb)
d = copy.deepcopy(original); d["coordinates"]["all_vertices_outer_then_inner"][0][2] = 1
cases["floating-pivot"] = (d, glb)
g = copy.deepcopy(doc); g["nodes"][1]["name"] = "cliffA_BAD0"
cases["wrong-root"] = (original, packed(g))
g = copy.deepcopy(doc); g["materials"][0]["doubleSided"] = True
cases["double-sided"] = (original, packed(g))
g = copy.deepcopy(doc); g["accessors"][2]["count"] = 1743
cases["extra-triangle-budget"] = (original, packed(g))

with tempfile.TemporaryDirectory(prefix="p23-d1-negative-") as tmp:
    file = Path(tmp) / "case.glb"
    for name, (design, content) in cases.items():
        file.write_bytes(content)
        try:
            inspect(file, design)
        except (ValueError, IndexError, KeyError, struct.error) as error:
            print("REJECTED", name, str(error)[:100])
        else:
            raise AssertionError("mutation accepted: " + name)
print("D1_NEGATIVE_OK", len(cases))
