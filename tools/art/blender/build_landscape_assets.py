"""Derive R2b landscape runtime assets from the accepted R2a GLBs.

The historical R2a files stay untouched. Outputs live under
src/sandbox/assets/landscape/:
  - temple-of-heaven-landscape.glb: selectively taller hall/eaves, tighter roof radii
  - <asset-id>.glb: lod0/lod1/lod2 geometry sharing the original textures/material

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/build_landscape_assets.py
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[3]
ASSET_DIR = ROOT / "src" / "sandbox" / "assets"
OUTPUT_DIR = ASSET_DIR / "landscape"
GROUPS = ("base", "hall", "roofLower", "roofMiddle", "roofUpper", "finial")
ENVIRONMENT_IDS = (
    "broadleaf-1",
    "broadleaf-2",
    "broadleaf-3",
    "pine-1",
    "flower-tree",
    "shrub-common",
    "shrub-flowering",
    "flower-3-group",
    "flower-4-group",
    "grass-tall",
    "rock-medium-1",
    "rock-medium-3",
)

# Local-art correction: stretch the hall/drums 10%, lift the upper tiers to match,
# tighten roof radii 4%, and make each roof a little taller. Steps/base stay untouched.
HALL_BASE_Z = 1.56
HALL_STRETCH = 1.10
ROOF_XY_SCALE = 0.96
ROOF_RULES = {
    "roofLower": (4.30, 1.04),
    "roofMiddle": (5.40, 1.06),
    "roofUpper": (6.35, 1.07),
    "finial": (7.00, 1.04),
}


def clear() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0


def semantic_group(obj: bpy.types.Object) -> str | None:
    current = obj
    while current is not None:
        if current.name in GROUPS:
            return current.name
        current = current.parent
    return None


def transform_point(point: Vector, group: str | None) -> Vector:
    x, y, z = point
    if group == "hall":
        return Vector((x, y, HALL_BASE_Z + (z - HALL_BASE_Z) * HALL_STRETCH))
    if group in ROOF_RULES:
        anchor, z_scale = ROOF_RULES[group]
        lifted_anchor = HALL_BASE_Z + (anchor - HALL_BASE_Z) * HALL_STRETCH
        return Vector((x * ROOF_XY_SCALE, y * ROOF_XY_SCALE, lifted_anchor + (z - anchor) * z_scale))
    return point


def build_temple() -> dict[str, object]:
    clear()
    bpy.ops.import_scene.gltf(filepath=str(ASSET_DIR / "temple-of-heaven.glb"))
    meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    bpy.context.view_layer.update()
    unchanged = 0
    transformed = 0
    for obj in meshes:
        group = semantic_group(obj)
        if group in ("hall", *ROOF_RULES.keys()):
            inverse = obj.matrix_world.inverted()
            for vertex in obj.data.vertices:
                world = obj.matrix_world @ vertex.co
                vertex.co = inverse @ transform_point(world, group)
            obj.data.update()
            transformed += 1
        else:
            unchanged += 1
    bpy.context.view_layer.update()
    output = OUTPUT_DIR / "temple-of-heaven-landscape.glb"
    bpy.ops.object.select_all(action="DESELECT")
    for obj in bpy.context.scene.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = next(obj for obj in bpy.context.scene.objects if obj.name == "TempleAsset")
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_extras=True,
    )
    world_points = [obj.matrix_world @ vertex.co for obj in meshes for vertex in obj.data.vertices]
    minimum = [min(point[i] for point in world_points) for i in range(3)]
    maximum = [max(point[i] for point in world_points) for i in range(3)]
    return {
        "file": output.name,
        "bytes": output.stat().st_size,
        "transformedMeshes": transformed,
        "unchangedMeshes": unchanged,
        "boundsBlender": {
            "min": [round(value, 5) for value in minimum],
            "max": [round(value, 5) for value in maximum],
            "size": [round(maximum[i] - minimum[i], 5) for i in range(3)],
        },
        "params": {
            "hallBaseZ": HALL_BASE_Z,
            "hallStretch": HALL_STRETCH,
            "roofXYScale": ROOF_XY_SCALE,
            "roofRules": {key: {"anchorZ": value[0], "zScale": value[1]} for key, value in ROOF_RULES.items()},
        },
    }


def duplicate_mesh(source: bpy.types.Object, name: str, ratio: float | None) -> bpy.types.Object:
    obj = source.copy()
    obj.data = source.data.copy()
    obj.name = name
    obj.data.name = f"{name}_mesh"
    bpy.context.scene.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if ratio is not None:
        modifier = obj.modifiers.new("Landscape LOD", "DECIMATE")
        modifier.decimate_type = "COLLAPSE"
        modifier.ratio = ratio
        modifier.use_collapse_triangulate = True
        result = bpy.ops.object.modifier_apply(modifier=modifier.name)
        if "FINISHED" not in result:
            raise RuntimeError(f"Decimate failed for {name}: {result}")
    obj.data.calc_loop_triangles()
    return obj


def build_environment(asset_id: str) -> dict[str, object]:
    clear()
    source = ASSET_DIR / f"{asset_id}.glb"
    bpy.ops.import_scene.gltf(filepath=str(source))
    original_meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if len(original_meshes) != 1:
        raise RuntimeError(f"Expected one R2a mesh for {asset_id}, got {len(original_meshes)}")
    source_obj = original_meshes[0]
    for other in list(bpy.context.scene.objects):
        if other is not source_obj:
            bpy.data.objects.remove(other, do_unlink=True)
    source_obj.parent = None
    source_obj.matrix_world = source_obj.matrix_world.copy()
    for obj in (source_obj,):
        bpy.ops.object.select_all(action="DESELECT")
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    lod0 = source_obj
    lod0.name = "lod0"
    lod0.data.name = "lod0_mesh"
    lod0["lodLevel"] = 0
    lod0["assetId"] = asset_id
    lod0.data.calc_loop_triangles()
    lod1 = duplicate_mesh(lod0, "lod1", 0.34)
    lod1["lodLevel"] = 1
    lod1["assetId"] = asset_id
    lod2 = duplicate_mesh(lod0, "lod2", 0.10)
    lod2["lodLevel"] = 2
    lod2["assetId"] = asset_id
    objects = [lod0, lod1, lod2]
    output = OUTPUT_DIR / f"{asset_id}.glb"
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = lod0
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_extras=True,
    )
    return {
        "id": asset_id,
        "file": output.name,
        "bytes": output.stat().st_size,
        "triangles": {"lod0": len(lod0.data.loop_triangles), "lod1": len(lod1.data.loop_triangles), "lod2": len(lod2.data.loop_triangles)},
        "materials": [material.name for material in lod0.data.materials if material],
    }


def main() -> int:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    report = {"blender": bpy.app.version_string, "temple": build_temple(), "environment": []}
    for asset_id in ENVIRONMENT_IDS:
        item = build_environment(asset_id)
        report["environment"].append(item)
        print("P22A_R2B_ASSET " + json.dumps(item, ensure_ascii=False))
    report_path = OUTPUT_DIR / "build-report.json"
    report_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("P22A_R2B_TEMPLE " + json.dumps(report["temple"], ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
