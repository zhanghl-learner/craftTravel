"""Build the isolated R2b-R2 Blender-authored natural landscape kit.

Outputs (all original geometry, no external textures):
  cozy-trees.glb       five complete trunk/canopy pairings with three real LOD nodes
  natural-cliffs.glb   four reusable irregular rock modules with grass caps
  natural-ridges.glb   three continuous asymmetric three-dimensional ridge layers

Run with Blender 5.3:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/build_natural_environment_assets.py
"""

from __future__ import annotations

import hashlib
import json
import math
import random
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[3]
OUTPUT = ROOT / "src" / "sandbox" / "assets" / "landscape" / "natural"
OUTPUT.mkdir(parents=True, exist_ok=True)
SEED = 20261216


def clear() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    random.seed(SEED)


def material(name: str, color: tuple[int, int, int], roughness: float = 0.94) -> bpy.types.Material:
    found = bpy.data.materials.get(name)
    if found:
        return found
    value = bpy.data.materials.new(name)
    def linear(component: int) -> float:
        channel = component / 255
        return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4

    value.diffuse_color = tuple(linear(component) for component in color) + (1,)
    value.use_nodes = True
    shader = value.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = value.diffuse_color
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0
    return value


def assign(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    obj.data.materials.append(mat)


def ellipsoid(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    mat: bpy.types.Material,
    rotation: tuple[float, float, float] = (0, 0, 0),
    subdivisions: int = 1,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=subdivisions, radius=1, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    assign(obj, mat)
    return obj


def branch(
    name: str,
    start: tuple[float, float, float],
    end: tuple[float, float, float],
    radius: float,
    mat: bpy.types.Material,
    vertices: int = 7,
) -> bpy.types.Object:
    a, b = Vector(start), Vector(end)
    direction = b - a
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=radius * 0.62, depth=direction.length, location=(a + b) / 2)
    obj = bpy.context.object
    obj.name = name
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.to_track_quat("Z", "Y")
    assign(obj, mat)
    return obj


def join_parts(parts: list[bpy.types.Object], name: str) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for part in parts:
        part.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    result = bpy.context.object
    result.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return result


def build_broadleaf(
    variant: str,
    lod: int,
    bark: bpy.types.Material,
    greens: tuple[bpy.types.Material, ...],
) -> bpy.types.Object:
    twists = {"broadleaf-1": 0.0, "broadleaf-2": 0.42, "broadleaf-3": 0.86}
    twist = twists[variant]
    vertices = 9 if lod == 0 else 7
    parts: list[bpy.types.Object] = []
    parts.append(branch("trunk", (0, 0, 0), (0.08 * math.sin(twist), 0.04, 2.05), 0.29, bark, vertices))
    if lod <= 1:
        parts.append(branch("limb-a", (0, 0, 1.25), (-0.68, 0.12, 2.38 + 0.12 * math.sin(twist)), 0.15, bark, vertices))
        parts.append(branch("limb-b", (0.02, 0, 1.35), (0.66, -0.12, 2.48 - 0.1 * math.sin(twist)), 0.14, bark, vertices))
    lobes = [
        ((0.05, -0.05, 2.92), (1.07, 0.96, 1.02)),
        ((-0.78, 0.14, 2.52), (0.86, 0.76, 0.78)),
        ((0.79, -0.1, 2.57), (0.89, 0.78, 0.82)),
        ((0.13, 0.46, 2.48), (0.88, 0.72, 0.76)),
    ]
    if lod == 0 and variant != "broadleaf-2":
        lobes.append(((-0.19, -0.35, 3.34), (0.75, 0.7, 0.72)))
        lobes.append(((-0.32, 0.2, 2.24), (0.7, 0.65, 0.62)))
    if lod == 2:
        lobes = [
            ((0.02, 0, 2.84), (1.18, 1.02, 1.08)),
            ((-0.66, 0.05, 2.42), (0.84, 0.74, 0.75)),
            ((0.68, -0.02, 2.45), (0.86, 0.75, 0.77)),
        ]
    subdivisions = 2 if lod == 0 else 1
    for index, (location, scale) in enumerate(lobes):
        angle = twist + index * 0.7
        parts.append(ellipsoid(
            f"canopy-{index}",
            location,
            scale,
            greens[index % len(greens)],
            (0.08 * math.sin(angle), 0.08 * math.cos(angle), angle),
            subdivisions,
        ))
    return join_parts(parts, f"{variant}__lod{lod}")


def build_flower_tree(lod: int, bark: bpy.types.Material, blossoms: tuple[bpy.types.Material, ...], green: bpy.types.Material) -> bpy.types.Object:
    vertices = 9 if lod == 0 else 7
    parts = [
        branch("trunk", (0, 0, 0), (-0.04, 0.04, 1.93), 0.27, bark, vertices),
        branch("limb-a", (0, 0, 1.15), (-0.64, 0.04, 2.3), 0.13, bark, vertices),
        branch("limb-b", (0.04, 0, 1.2), (0.62, -0.12, 2.34), 0.13, bark, vertices),
    ]
    if lod <= 1:
        parts.append(ellipsoid("flower-rest", (-0.64, 0.12, 2.38), (0.58, 0.5, 0.43), green, subdivisions=1))
        parts.append(ellipsoid("flower-rest-b", (0.55, -0.1, 2.42), (0.53, 0.47, 0.4), green, subdivisions=1))
    petals = [
        ((-0.02, 0, 2.92), (1.04, 0.9, 0.88)),
        ((-0.72, 0.1, 2.55), (0.74, 0.68, 0.65)),
        ((0.72, -0.1, 2.58), (0.77, 0.68, 0.67)),
        ((0.1, 0.38, 3.23), (0.72, 0.66, 0.65)),
        ((-0.24, -0.28, 3.31), (0.68, 0.61, 0.62)),
        ((0.35, -0.22, 2.34), (0.64, 0.58, 0.55)),
    ]
    if lod == 2:
        petals = [((-0.02, 0, 2.88), (1.05, 0.88, 0.88)), ((-0.7, 0.06, 2.48), (0.76, 0.66, 0.68)), ((0.7, -0.06, 2.5), (0.76, 0.66, 0.68))]
    subdivisions = 2 if lod == 0 else 1
    for index, (location, scale) in enumerate(petals):
        parts.append(ellipsoid(f"blossom-{index}", location, scale, blossoms[index % len(blossoms)], (index * 0.19, 0.11, index * 0.62), subdivisions))
    return join_parts(parts, f"flower-tree__lod{lod}")


def build_pine(lod: int, bark: bpy.types.Material, needles: tuple[bpy.types.Material, ...]) -> bpy.types.Object:
    vertices = 9 if lod == 0 else (7 if lod == 1 else 6)
    parts = [branch("trunk", (0, 0, 0), (0.03, 0.02, 3.35), 0.25, bark, vertices)]
    tiers = [
        (0.02, 0, 1.12, 1.5, 1.62, 0.05),
        (-0.08, 0.03, 1.95, 1.28, 1.62, 0.42),
        (0.07, -0.04, 2.72, 1.02, 1.52, 0.84),
        (-0.04, 0.02, 3.42, 0.77, 1.45, 1.28),
        (0.03, -0.03, 4.02, 0.57, 1.26, 1.7),
    ]
    if lod == 2:
        tiers = [tiers[0], (0, 0, 1.95, 1.22, 1.8, .4), (0.02, 0, 2.92, 1.02, 2.5, .9)]
    elif lod == 1:
        tiers = tiers[:4]
    for index, (x, y, height, radius, depth, shift) in enumerate(tiers):
        bpy.ops.mesh.primitive_cone_add(
            vertices=vertices,
            radius1=radius,
            radius2=radius * 0.08,
            depth=depth,
            location=(x + 0.11 * math.sin(shift * 2.1), y + 0.08 * math.cos(shift * 1.7), height),
            rotation=(0.08 * math.sin(shift), 0.11 * math.cos(shift * 1.4), shift),
        )
        cone = bpy.context.object
        cone.name = f"pine-tier-{index}"
        assign(cone, needles[index % len(needles)])
        parts.append(cone)
    return join_parts(parts, f"pine-1__lod{lod}")


def export_glb(name: str) -> None:
    bpy.ops.export_scene.gltf(
        filepath=str(OUTPUT / name),
        export_format="GLB",
        export_apply=True,
        export_extras=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
    )


def build_trees() -> None:
    clear()
    bark = material("Natural_Bark", (132, 86, 54))
    greens = (
        material("Natural_Leaf_Sun", (143, 180, 78)),
        material("Natural_Leaf_Deep", (99, 145, 66)),
        material("Natural_Leaf_Lime", (173, 199, 91)),
    )
    blossoms = (material("Natural_Blossom", (232, 153, 171)), material("Natural_Blossom_Light", (244, 183, 194)))
    needles = (material("Natural_Pine_Teal", (51, 112, 91)), material("Natural_Pine_Deep", (42, 98, 82)))
    for variant in ("broadleaf-1", "broadleaf-2", "broadleaf-3"):
        for lod in range(3):
            build_broadleaf(variant, lod, bark, greens)
    for lod in range(3):
        build_flower_tree(lod, bark, blossoms, greens[1])
    for lod in range(3):
        build_pine(lod, bark, needles)
    export_glb("cozy-trees.glb")


def rock_module(name: str, pieces: list[tuple[tuple[float, float, float], tuple[float, float, float], tuple[float, float, float], str]]) -> None:
    clear()
    stone = material("Natural_Rock_Warm", (174, 160, 136))
    stone_dark = material("Natural_Rock_Shade", (143, 132, 118))
    moss = material("Natural_Rock_Moss", (126, 157, 76))
    parts: list[bpy.types.Object] = []
    for index, (loc, scale, rotation, kind) in enumerate(pieces):
        mat = moss if kind == "moss" else (stone_dark if kind == "shade" else stone)
        parts.append(ellipsoid(f"{name}-{index}", loc, scale, mat, rotation, 1))
    module = join_parts(parts, name)
    module["natural_module"] = name
    export_glb_temp = OUTPUT / f".{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(export_glb_temp), export_format="GLB", export_apply=True, export_extras=True, export_yup=True)
    return module


def build_cliffs() -> None:
    clear()
    stone = material("Natural_Rock_Warm", (174, 160, 136))
    stone_dark = material("Natural_Rock_Shade", (143, 132, 118))
    moss = material("Natural_Rock_Moss", (126, 157, 76))
    modules = {
        "cliff-shelf": [
            ((-0.12, 0, 0.6), (1.62, 0.82, 1.12), (0.12, 0.08, 0.18), "stone"),
            ((0.4, -0.12, 0.72), (1.16, 0.7, 0.82), (0.08, 0.16, 0.5), "shade"),
            ((-0.28, 0.08, 1.48), (1.22, 0.62, 0.62), (0.04, 0.14, 0.28), "stone"),
            ((-0.25, 0.06, 1.98), (1.0, 0.5, 0.2), (0.04, 0.12, 0.3), "moss"),
        ],
        "cliff-shoulder": [
            ((0, 0, 0.85), (1.0, 1.42, 1.16), (0.1, 0.12, 0.12), "stone"),
            ((0.58, 0.06, 0.95), (0.78, 0.85, 0.88), (0.2, 0.08, 0.62), "shade"),
            ((-0.45, -0.16, 1.25), (0.65, 0.84, 0.6), (0.06, 0.18, 0.3), "stone"),
            ((0.02, 0, 1.92), (0.8, 1.05, 0.2), (0.12, 0.04, 0.18), "moss"),
        ],
        "cliff-corner": [
            ((-0.55, 0, 0.62), (1.0, 0.72, 0.92), (0.1, 0.14, 0.3), "stone"),
            ((0.52, 0.28, 0.68), (0.84, 0.9, 0.98), (0.1, 0.08, 0.9), "shade"),
            ((-0.2, 0.1, 1.42), (0.85, 0.68, 0.55), (0.04, 0.12, 0.55), "stone"),
            ((-0.18, 0.08, 1.88), (0.72, 0.57, 0.19), (0.05, 0.08, 0.55), "moss"),
        ],
        "cliff-mossblock": [
            ((0, 0, 0.58), (1.35, 0.95, 0.84), (0.14, 0.1, 0.08), "stone"),
            ((0.75, 0.08, 0.48), (0.72, 0.68, 0.66), (0.12, 0.1, 0.7), "shade"),
            ((0.02, 0.02, 1.21), (1.08, 0.76, 0.46), (0.04, 0.12, 0.12), "stone"),
            ((0.04, 0.02, 1.56), (0.96, 0.64, 0.18), (0.04, 0.1, 0.15), "moss"),
        ],
    }
    for name, pieces in modules.items():
        parts: list[bpy.types.Object] = []
        for index, (loc, scale, rotation, mat) in enumerate(pieces):
            available = {"stone": stone, "shade": stone_dark, "moss": moss}
            chosen = available.get(str(mat), mat)
            parts.append(ellipsoid(f"{name}-{index}", loc, scale, chosen, rotation, 1))
        joined = join_parts(parts, name)
        joined["natural_module"] = name
    export_glb("natural-cliffs.glb")


def ridge_mesh(name: str, x_values: list[float], heights: list[float], depth: float, mat: bpy.types.Material, z_center: float) -> None:
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, int, int, int]] = []
    for index, (x, height) in enumerate(zip(x_values, heights)):
        skew = 0.8 * math.sin(index * 1.73)
        vertices.extend([(x, z_center + depth * 0.5, -0.7), (x, z_center + skew, height), (x, z_center - depth * 0.55, -0.7)])
    for index in range(len(x_values) - 1):
        a = index * 3
        b = a + 3
        faces.extend([(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2)])
    faces.extend([(0, 1, 2), ((len(x_values) - 1) * 3, (len(x_values) - 1) * 3 + 2, (len(x_values) - 1) * 3 + 1)])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj["natural_module"] = name


def build_ridges() -> None:
    clear()
    far = material("Natural_Ridge_Far", (115, 157, 169))
    mid = material("Natural_Ridge_Mid", (105, 151, 154))
    near = material("Natural_Ridge_Near", (113, 153, 127))
    xs_far = [-54, -46, -39, -32, -24, -17, -9, -2, 6, 14, 22, 30, 38, 46, 54]
    ridge_mesh("ridge-far", xs_far, [1.2, 4.8, 10.6, 7.2, 5.4, 12.4, 8.1, 6.2, 11.6, 7.3, 5.5, 13.3, 9.1, 5.8, 2.0], 9, far, 39)
    xs_mid = [-56, -47, -39, -31, -23, -15, -7, 1, 9, 17, 25, 33, 41, 49, 56]
    ridge_mesh("ridge-mid", xs_mid, [1.0, 5.2, 8.5, 6.1, 10.8, 6.7, 8.2, 4.8, 9.6, 6.2, 11.2, 7.0, 8.8, 4.7, 1.2], 7, mid, 34.8)
    xs_near = [-54, -45, -36, -27, -18, -9, 0, 9, 18, 27, 36, 45, 54]
    ridge_mesh("ridge-near", xs_near, [0.8, 3.8, 6.7, 4.1, 6.2, 4.8, 7.3, 5.1, 6.5, 3.9, 6.8, 3.5, 0.9], 5.5, near, 30.8)
    export_glb("natural-ridges.glb")


def triangle_count(obj: bpy.types.Object) -> int:
    mesh = obj.data
    mesh.calc_loop_triangles()
    return len(mesh.loop_triangles)


def main() -> None:
    build_trees()
    build_cliffs()
    build_ridges()
    manifest = {
        "task": "CT-P22A-R2B-R2-NATURAL-ENVIRONMENT-POLISH-001",
        "blender": bpy.app.version_string,
        "seed": SEED,
        "axis": "glTF +Y up, +Z forward after export; Blender +Z up during build",
        "files": {},
    }
    for name in ("cozy-trees.glb", "natural-cliffs.glb", "natural-ridges.glb"):
        path = OUTPUT / name
        manifest["files"][name] = {
            "bytes": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        }
    (OUTPUT / "natural-assets.manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()
