"""Build the approved T0.1-D1 cliff shell, without modifying design geometry."""

import hashlib
import json
import math
import sys
from pathlib import Path

import bmesh
import bpy


ROOT = Path(__file__).resolve().parents[5]
ASSETS = ROOT / "src/p23/assets/rock-v3-cliff-d1"
INPUT = ASSETS / "cliffA-T0.1-D1-geometry.json"
EXPECTED_SHA = "323bf9fef5ed72a2c204b84ee3b67ab231a3eb5da03b465810ea8f5109c3515a"
WIDTH_M = 3.0799999237060547  # archived R2a attempt-2 cliffA X extent
NAMES = ("B0", "L1", "L2", "L3", "C", "R", "E-L", "E-R")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def mesh_object(name, faces, points, collection, material):
    used = sorted({index for face in faces for index in face})
    lookup = {index: local for local, index in enumerate(used)}
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(value * WIDTH_M for value in points[index]) for index in used], [],
                     [[lookup[index] for index in face] for face in faces])
    mesh.update(calc_edges=True)
    mesh.materials.append(material)
    attr = mesh.attributes.new("d1_global_vertex", "INT", "POINT")
    for local, global_index in enumerate(used):
        attr.data[local].value = global_index
    obj = bpy.data.objects.new(name, mesh)
    collection.objects.link(obj)
    return obj, used


def validate_closed(obj, expected_faces):
    require(len(obj.data.polygons) == expected_faces, f"{obj.name}: face count")
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    try:
        require(all(edge.is_manifold for edge in bm.edges), f"{obj.name}: non-manifold edge")
        require(all(face.calc_area() > 1e-10 for face in bm.faces), f"{obj.name}: degenerate face")
        volume = bm.calc_volume(signed=True)
        require(volume > 1e-10, f"{obj.name}: non-positive volume {volume}")
        return volume
    finally:
        bm.free()


def main():
    require(INPUT.is_file(), f"missing design JSON: {INPUT}")
    sha = hashlib.sha256(INPUT.read_bytes()).hexdigest()
    require(sha == EXPECTED_SHA, "approved design JSON SHA mismatch")
    data = json.loads(INPUT.read_text())
    points = data["coordinates"]["all_vertices_outer_then_inner"]
    faces = data["runtime_assembly_triangles"]
    require(len(points) == 294 and len(faces) == 580, "design counts changed")
    require(all(len(v) == 3 and all(math.isfinite(x) for x in v) for v in points), "invalid coordinate")
    require(all(len(t) == 3 and len(set(t)) == 3 and all(0 <= i < 294 for i in t) for t in faces), "invalid triangle")
    require(tuple(data["source_modules"]) == NAMES, "module set/order changed")
    require(faces[:290] == data["outer_triangles"], "outer face order changed")
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for coll in list(bpy.data.collections):
        if coll.name in bpy.context.scene.collection.children:
            bpy.context.scene.collection.children.unlink(coll)
    root = bpy.data.objects.new("cliffA_LOD0", None)
    bpy.context.scene.collection.objects.link(root)
    source_coll = bpy.data.collections.new("D1_SOURCE_EDITABLE_8")
    runtime_coll = bpy.data.collections.new("D1_RUNTIME_EXPORT_ONLY")
    bpy.context.scene.collection.children.link(source_coll)
    bpy.context.scene.collection.children.link(runtime_coll)
    white = bpy.data.materials.new("D1_neutral_matte_white")
    white.diffuse_color = (0.76, 0.76, 0.73, 1)
    white.use_nodes = True
    white.use_backface_culling = True
    bsdf = white.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.76, 0.76, 0.73, 1)
    bsdf.inputs["Roughness"].default_value = 1
    source_stats = {}
    for name in NAMES:
        module = data["source_modules"][name]
        obj, indices = mesh_object("D1_source_" + name, module["source_closed_triangles"], points, source_coll, white)
        obj.parent = root
        obj["d1_module"] = name
        obj["d1_original_global_indices"] = json.dumps(indices)
        obj["d1_exploded_translation_visual_only"] = json.dumps(module["exploded_translation_visual_only"])
        source_stats[name] = {"triangles": len(obj.data.polygons), "volume_m3": validate_closed(obj, len(module["source_closed_triangles"])), "vertices": len(indices)}
        obj.hide_render = True
        obj.hide_set(True)
    runtime, indices = mesh_object("D1_runtime_shell", faces, points, runtime_coll, white)
    runtime.parent = root
    runtime["d1_original_global_indices"] = json.dumps(indices)
    require(len(indices) == 294, "runtime has missing vertices")
    require(len(runtime.data.materials) == 1, "runtime material count")
    bpy.context.view_layer.objects.active = runtime
    bpy.ops.object.select_all(action="DESELECT")
    runtime.select_set(True)
    ASSETS.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(ASSETS / "cliffA_d1.blend"))
    # Export exactly one runtime mesh and its semantic root; source-only closures stay in .blend.
    root.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(ASSETS / "cliffA_d1.glb"), export_format="GLB",
                              use_selection=True, export_yup=True, export_apply=False,
                              export_materials="EXPORT", export_cameras=False, export_lights=False)
    manifest = {
        "task": "CT-P23A2-2-R1-G1-R2A-T0.1-D1-CLIFFA-001",
        "status": "independent-whitebox-pending-review",
        "designSha256": sha, "sourceReference": "R2a rejected attempt-2 width only",
        "widthMetres": WIDTH_M, "blenderAxes": "X transverse, Y rear, Z up",
        "gltfAxes": "X transverse, Y up, Z -rear",
        "transform": "Blender local = approved normalized XYZ * widthMetres; GLB export Y-up; ground Z=0",
        "inverseTransform": "approved X=GLB X/W, Y=-GLB Z/W, Z=GLB Y/W",
        "sourceModules": source_stats, "sourceTriangles": sum(x["triangles"] for x in source_stats.values()),
        "runtimeTriangles": len(faces), "runtimeUniqueVertices": len(indices),
        "netShellVolumeNormalized": data["validation"]["runtime_shell_volume"],
        "files": {},
    }
    for name in ("cliffA-T0.1-D1-geometry.json", "cliffA_d1.blend", "cliffA_d1.glb"):
        file = ASSETS / name
        manifest["files"][name] = {"bytes": file.stat().st_size, "sha256": hashlib.sha256(file.read_bytes()).hexdigest()}
    (ASSETS / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print("D1_BUILD_OK", json.dumps({"source": manifest["sourceTriangles"], "runtime": manifest["runtimeTriangles"], "glbBytes": manifest["files"]["cliffA_d1.glb"]["bytes"]}))


if __name__ == "__main__":
    main()
