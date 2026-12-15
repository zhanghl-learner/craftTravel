"""Build, export, and render the original stylized Temple of Heaven benchmark asset.

Run with Blender 5.3:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/build_temple.py -- \
    --render-dir /tmp/p22a-r2a-blender-renders

The script uses only Blender's native bpy API. No third-party script or asset is
loaded. It writes src/sandbox/assets/temple-of-heaven.{blend,glb} and render
evidence outside the production build entry.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import sys
from collections import defaultdict
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector


SCRIPT_PATH = Path(__file__).resolve()
REPO_ROOT = SCRIPT_PATH.parents[3]
ASSET_DIR = REPO_ROOT / "src" / "sandbox" / "assets"
TAU = math.tau
XYZ = defaultdict(list)
MATERIALS: dict[str, bpy.types.Material] = {}


def srgb_channel(value: float) -> float:
    if value <= 0.04045:
        return value / 12.92
    return ((value + 0.055) / 1.055) ** 2.4


def rgba(hex_color: str) -> tuple[float, float, float, float]:
    value = hex_color.lstrip("#")
    return (
        srgb_channel(int(value[0:2], 16) / 255),
        srgb_channel(int(value[2:4], 16) / 255),
        srgb_channel(int(value[4:6], 16) / 255),
        1.0,
    )


def material(
    key: str,
    label: str,
    color: str,
    roughness: float = 0.72,
    metallic: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(label)
    mat.use_nodes = True
    mat.use_backface_culling = False
    mat.diffuse_color = rgba(color)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba(color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Specular IOR Level"].default_value = 0.28
    MATERIALS[key] = mat
    return mat


def setup_materials() -> None:
    material("stone", "Stone Ivory", "#E7CFA6", 0.84)
    material("stoneLight", "Stone Rim", "#F2DDB8", 0.8)
    material("stoneShade", "Stone Shade", "#B99A73", 0.9)
    material("wall", "Temple Red", "#B9362D", 0.8)
    material("column", "Column Vermilion", "#D74732", 0.68)
    material("wood", "Warm Lacquer", "#732A22", 0.74)
    material("lattice", "Lattice Deep Brown", "#3D241F", 0.86)
    material("gold", "Warm Gold", "#DEA01B", 0.58, 0.08)
    material("goldLight", "Gold Highlight", "#F2BC35", 0.52, 0.1)
    material("goldShade", "Antique Gold", "#A66C12", 0.64, 0.05)
    material("teal", "Painted Teal", "#218493", 0.72)
    material("tealLight", "Painted Turquoise", "#38A7AC", 0.68)
    material("blue", "Glazed Roof Blue", "#2865B9", 0.62)
    material("blueLight", "Roof Rib Blue", "#245AA8", 0.82, 0.0)
    material("blueDark", "Roof Edge Blue", "#1A478D", 0.68)
    material("roofUnder", "Deep Eave", "#122E61", 0.82)


def mesh_object(
    name: str,
    vertices: list[tuple[float, float, float]],
    faces: list[tuple[int, ...]],
    mat_key: str,
    group: str,
    *,
    smooth: bool = True,
    uv_mode: str = "cylinder",
) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(f"{name}_mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    if uv_mode == "cylinder":
        uv = mesh.uv_layers.new(name="UVMap")
        for polygon in mesh.polygons:
            for loop_index in polygon.loop_indices:
                vertex_index = mesh.loops[loop_index].vertex_index
                x, y, z = mesh.vertices[vertex_index].co
                angle = math.atan2(y, x)
                uv.data[loop_index].uv = (
                    (angle + math.pi) / TAU,
                    (z - mesh.vertices[vertex_index].co.z) * 0.0 + vertex_index / max(1, len(vertices) - 1),
                )
    elif uv_mode == "box":
        uv = mesh.uv_layers.new(name="UVMap")
        for polygon in mesh.polygons:
            for loop_index in polygon.loop_indices:
                x, y, z = mesh.vertices[mesh.loops[loop_index].vertex_index].co
                if abs(polygon.normal.z) > 0.7:
                    uv.data[loop_index].uv = (x + 0.5, y + 0.5)
                elif abs(polygon.normal.x) > abs(polygon.normal.y):
                    uv.data[loop_index].uv = (y + 0.5, z + 0.5)
                else:
                    uv.data[loop_index].uv = (x + 0.5, z + 0.5)
    for polygon in mesh.polygons:
        polygon.use_smooth = smooth
    mesh.materials.append(MATERIALS[mat_key])
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    XYZ[(group, mat_key)].append(obj)
    return obj


def lathe(
    name: str,
    profile: list[tuple[float, float]],
    segments: int,
    mat_key: str,
    group: str,
    *,
    smooth: bool = True,
    reverse: bool = False,
) -> bpy.types.Object:
    vertices: list[tuple[float, float, float]] = []
    for radius, z in profile:
        for segment in range(segments):
            angle = TAU * segment / segments
            vertices.append((radius * math.cos(angle), radius * math.sin(angle), z))
    faces: list[tuple[int, ...]] = []
    for ring in range(len(profile) - 1):
        for segment in range(segments):
            nxt = (segment + 1) % segments
            a = ring * segments + segment
            b = ring * segments + nxt
            c = (ring + 1) * segments + nxt
            d = (ring + 1) * segments + segment
            faces.append((a, b, c, d) if not reverse else (d, c, b, a))
    # Close a centred profile so the solid remains legible from every angle.
    if profile[0][0] > 0.001 and profile[-1][0] > 0.001:
        faces.append(tuple(range(segments - 1, -1, -1)) if not reverse else tuple(range(segments)))
        base = (len(profile) - 1) * segments
        faces.append(tuple(base + i for i in range(segments)) if not reverse else tuple(base + i for i in range(segments - 1, -1, -1)))
    return mesh_object(name, vertices, faces, mat_key, group, smooth=smooth)


def primitive_cylinder(
    name: str,
    radius: float,
    depth: float,
    location: tuple[float, float, float],
    mat_key: str,
    group: str,
    *,
    vertices: int = 40,
    rotation: tuple[float, float, float] = (0, 0, 0),
    bevel: float = 0.0,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        end_fill_type="NGON",
        location=location,
        rotation=rotation,
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(MATERIALS[mat_key])
    for polygon in obj.data.polygons:
        polygon.use_smooth = vertices > 8
    if bevel > 0:
        modifier = obj.modifiers.new("Soft edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 1
        modifier.limit_method = "ANGLE"
        modifier.angle_limit = math.radians(24)
    XYZ[(group, mat_key)].append(obj)
    return obj


def primitive_uv_sphere(
    name: str,
    radius: float,
    location: tuple[float, float, float],
    mat_key: str,
    group: str,
    *,
    segments: int = 24,
    rings: int = 12,
    scale: tuple[float, float, float] = (1, 1, 1),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments,
        ring_count=rings,
        radius=radius,
        location=location,
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(MATERIALS[mat_key])
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    XYZ[(group, mat_key)].append(obj)
    return obj


def beveled_box(
    name: str,
    size: tuple[float, float, float],
    location: tuple[float, float, float],
    mat_key: str,
    group: str,
    *,
    rotation: tuple[float, float, float] = (0, 0, 0),
    bevel: float = 0.04,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1, location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.select_set(False)
    obj.data.materials.append(MATERIALS[mat_key])
    if bevel > 0:
        modifier = obj.modifiers.new("Rounded edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 1
        modifier.limit_method = "ANGLE"
    XYZ[(group, mat_key)].append(obj)
    return obj


def ring_arc(
    name: str,
    radius: float,
    z: float,
    radial_size: float,
    vertical_size: float,
    mat_key: str,
    group: str,
    *,
    start: float = 0.0,
    end: float = TAU,
    segments: int = 64,
    smooth: bool = False,
) -> bpy.types.Object:
    full = abs((end - start) - TAU) < 1e-6
    count = segments
    vertices: list[tuple[float, float, float]] = []
    for index in range(count):
        angle = start + (end - start) * index / (count if full else count - 1)
        cs, sn = math.cos(angle), math.sin(angle)
        for radial, dz in (
            (radius - radial_size / 2, -vertical_size / 2),
            (radius + radial_size / 2, -vertical_size / 2),
            (radius + radial_size / 2, vertical_size / 2),
            (radius - radial_size / 2, vertical_size / 2),
        ):
            vertices.append((radial * cs, radial * sn, z + dz))
    faces: list[tuple[int, ...]] = []
    edge_count = count if full else count - 1
    for index in range(edge_count):
        nxt = (index + 1) % count
        a = index * 4
        b = nxt * 4
        faces.extend(
            [
                (a, b, b + 1, a + 1),
                (a + 1, b + 1, b + 2, a + 2),
                (a + 2, b + 2, b + 3, a + 3),
                (a + 3, b + 3, b, a),
            ]
        )
    if not full:
        faces.append((0, 1, 2, 3))
        base = (count - 1) * 4
        faces.append((base + 3, base + 2, base + 1, base))
    return mesh_object(name, vertices, faces, mat_key, group, smooth=smooth, uv_mode="box")


def roof_surface(
    name: str,
    inner_radius: float,
    outer_radius: float,
    inner_z: float,
    outer_z: float,
    upturn: float,
    mat_key: str,
    group: str,
    *,
    segments: int = 56,
    steps: int = 12,
    thickness: float = 0.0,
    reverse: bool = False,
) -> tuple[list[tuple[float, float]], bpy.types.Object]:
    profile: list[tuple[float, float]] = []
    for index in range(steps + 1):
        t = index / steps
        radius = inner_radius + (outer_radius - inner_radius) * t
        z = inner_z - (inner_z - outer_z) * (1 - (1 - t) ** 1.75)
        if t > 0.78:
            z += upturn * ((t - 0.78) / 0.22) ** 2
        profile.append((radius, z - thickness))
    obj = lathe(name, profile, segments, mat_key, group, smooth=True, reverse=reverse)
    return profile, obj


def tile_ribs(
    name: str,
    profile: list[tuple[float, float]],
    mat_key: str,
    group: str,
    *,
    count: int = 36,
    phase: float = 0.0,
) -> None:
    unique: dict[str, list[tuple[float, float, float]]] = defaultdict(list)
    for rib in range(count):
        angle = phase + TAU * rib / count
        tangent = Vector((-math.sin(angle), math.cos(angle), 0))
        points: list[tuple[float, float, float]] = []
        for index, (radius, z) in enumerate(profile):
            t = index / max(1, len(profile) - 1)
            center = Vector((radius * math.cos(angle), radius * math.sin(angle), z + 0.036))
            width = 0.030 + 0.030 * t
            left = center - tangent * width / 2
            right = center + tangent * width / 2
            points.extend([tuple(left), tuple(right)])
        unique[name].append(points[0])
        # Store a temporary flattened run and create one mesh after collecting it.
        if rib == 0:
            unique[f"{name}__shape"] = points
        else:
            unique[f"{name}__rib_{rib}"] = points
    vertices: list[tuple[float, float, float]] = []
    faces: list[tuple[int, ...]] = []
    sample_count = len(profile)
    for rib in range(count):
        points = unique[f"{name}__shape" if rib == 0 else f"{name}__rib_{rib}"]
        base = len(vertices)
        vertices.extend(points)
        for index in range(sample_count - 1):
            a = base + index * 2
            faces.append((a, a + 1, a + 3, a + 2))
    mesh_object(name, vertices, faces, mat_key, group, smooth=False, uv_mode="box")


def panel_assembly(
    group: str,
    prefix: str,
    angle: float,
    radius: float,
    center_z: float,
    width: float,
    height: float,
    *,
    frame_key: str = "gold",
    backing_key: str = "lattice",
    frame_size: float = 0.075,
    columns: int = 3,
    rows: int = 2,
) -> None:
    cs, sn = math.sin(angle), math.cos(angle)
    center = Vector((radius * cs, -radius * sn, center_z))
    tangent = Vector((sn, cs, 0))
    rotation = (0, 0, angle)

    def place(name: str, size: tuple[float, float, float], offset: Vector, mat_key: str, bevel: float = 0.018) -> None:
        location = center + tangent * offset.x + Vector((0, 0, offset.z))
        beveled_box(f"{prefix}_{name}", size, tuple(location), mat_key, group, rotation=rotation, bevel=bevel)

    place("backing", (width, 0.055, height), Vector((0, 0, 0)), backing_key, 0.025)
    place("frameTop", (width + frame_size * 2, 0.105, frame_size), Vector((0, 0, height / 2 + frame_size / 2)), frame_key)
    place("frameBottom", (width + frame_size * 2, 0.105, frame_size), Vector((0, 0, -height / 2 - frame_size / 2)), frame_key)
    place("frameLeft", (frame_size, 0.105, height), Vector((-width / 2 - frame_size / 2, 0, 0)), frame_key)
    place("frameRight", (frame_size, 0.105, height), Vector((width / 2 + frame_size / 2, 0, 0)), frame_key)
    for i in range(1, columns + 1):
        x = -width / 2 + width * i / (columns + 1)
        place(f"barV{i}", (0.035, 0.082, height - 0.09), Vector((x, 0, 0)), frame_key, 0.008)
    for i in range(1, rows + 1):
        z = -height / 2 + height * i / (rows + 1)
        place(f"barH{i}", (width - 0.08, 0.084, 0.035), Vector((0, 0, z)), frame_key, 0.008)


def build_base(groups: dict[str, bpy.types.Object]) -> None:
    group = "base"
    # Three warm-stone terraces with rounded rims and readable shadow separating bands.
    tiers = [
        (6.95, 0.46, 0.23),
        (5.78, 0.45, 0.69),
        (4.61, 0.48, 1.18),
    ]
    for index, (radius, height, center_z) in enumerate(tiers):
        primitive_cylinder(
            f"tier_{index}_body",
            radius,
            height,
            (0, 0, center_z),
            "stone",
            group,
            vertices=56,
            bevel=0.075,
        )
        ring_arc(f"tier_{index}_top_lip", radius + 0.02, center_z + height / 2, 0.14, 0.085, "stoneLight", group, segments=64, smooth=True)
        ring_arc(f"tier_{index}_foot", radius + 0.035, center_z - height / 2 + 0.06, 0.11, 0.09, "stoneShade", group, segments=64, smooth=True)
        # One recessed vertical-stone line gives the white platform readable construction rhythm.
        ring_arc(f"tier_{index}_middle_line", radius + 0.026, center_z, 0.05, 0.055, "stoneShade", group, segments=64, smooth=True)

    # Railing rings sit inside each terrace rim and leave a front opening for the steps.
    gap = 0.34
    railings = [
        (6.56, 0.46),
        (5.39, 0.915),
        (4.22, 1.42),
    ]
    for index, (radius, floor_z) in enumerate(railings):
        ring_arc(f"rail_{index}_base", radius, floor_z + 0.09, 0.19, 0.14, "stoneLight", group, start=gap, end=TAU - gap, segments=60)
        ring_arc(f"rail_{index}_low", radius, floor_z + 0.34, 0.11, 0.09, "stone", group, start=gap, end=TAU - gap, segments=60, smooth=True)
        ring_arc(f"rail_{index}_top", radius, floor_z + 0.68, 0.16, 0.13, "stoneLight", group, start=gap, end=TAU - gap, segments=60, smooth=True)
        posts = 16
        for post in range(posts + 1):
            angle = gap + (TAU - gap * 2) * post / posts
            x, y = radius * math.cos(angle), radius * math.sin(angle)
            primitive_cylinder(
                f"rail_{index}_post_{post}",
                0.085,
                0.59,
                (x, y, floor_z + 0.385),
                "stoneLight",
                group,
                vertices=10,
                bevel=0.025,
            )
            beveled_box(
                f"rail_{index}_cap_{post}",
                (0.23, 0.23, 0.10),
                (x, y, floor_z + 0.72),
                "stone",
                group,
                rotation=(0, 0, angle),
                bevel=0.035,
            )

    # Broad curved-platform steps at the front (-Y): six treads with warm shaded risers.
    for step in range(6):
        top_z = 0.24 * (step + 1)
        center_y = -6.80 + step * 0.43
        beveled_box(
            f"front_step_{step}",
            (3.25 + step * 0.05, 0.52, 0.24),
            (0, center_y, top_z - 0.12),
            "stoneLight",
            group,
            bevel=0.045,
        )
        beveled_box(
            f"front_riser_{step}",
            (3.22 + step * 0.05, 0.05, 0.12),
            (0, center_y - 0.24, top_z - 0.11),
            "stoneShade",
            group,
            bevel=0.018,
        )
    for side in (-1, 1):
        for post in range(6):
            y = -6.62 + post * 0.43
            z = 0.42 + post * 0.24
            primitive_cylinder(
                f"stair_post_{side}_{post}",
                0.10,
                0.42,
                (side * 1.82, y, z),
                "stoneLight",
                group,
                vertices=10,
                bevel=0.025,
            )
            beveled_box(
                f"stair_cap_{side}_{post}",
                (0.25, 0.25, 0.11),
                (side * 1.82, y, z + 0.25),
                "stone",
                group,
                rotation=(0, 0, 0),
                bevel=0.035,
            )
        # Low stone cheek wall ties the repeated stair posts into one clear form.
        beveled_box(
            f"stair_cheek_{side}",
            (0.25, 2.58, 0.28),
            (side * 1.82, -5.57, 0.82),
            "stone",
            group,
            rotation=(math.radians(-28), 0, 0),
            bevel=0.05,
        )


def build_hall(groups: dict[str, bpy.types.Object]) -> None:
    group = "hall"
    primitive_cylinder("hall_red_wall", 3.42, 2.18, (0, 0, 2.62), "wall", group, vertices=48, bevel=0.05)
    primitive_cylinder("hall_gold_foot", 3.55, 0.22, (0, 0, 1.63), "gold", group, vertices=48, bevel=0.035)
    primitive_cylinder("hall_red_skirt", 3.58, 0.16, (0, 0, 1.82), "column", group, vertices=48, bevel=0.025)

    # Twelve evenly spaced lacquer windows on every side and twelve readable columns between them.
    for index in range(12):
        window_angle = TAU * index / 12
        panel_assembly(
            group,
            f"window_{index}",
            window_angle,
            3.505,
            2.61,
            1.22,
            1.12,
            frame_key="gold",
            backing_key="lattice",
            columns=3,
            rows=2,
        )
        column_angle = window_angle + TAU / 24
        cx, cy = 3.76 * math.cos(column_angle), 3.76 * math.sin(column_angle)
        primitive_cylinder(
            f"hall_column_{index}",
            0.19,
            2.35,
            (cx, cy, 2.68),
            "column",
            group,
            vertices=14,
            bevel=0.035,
        )
        primitive_cylinder(
            f"column_base_{index}",
            0.245,
            0.15,
            (cx, cy, 1.73),
            "gold",
            group,
            vertices=14,
            bevel=0.025,
        )
        primitive_cylinder(
            f"column_cap_{index}",
            0.255,
            0.17,
            (cx, cy, 3.66),
            "teal",
            group,
            vertices=14,
            bevel=0.03,
        )

    # Lower painted frieze under roof one: teal drum, gold rims, alternating warm medallions.
    primitive_cylinder("lower_frieze_drum", 3.48, 0.42, (0, 0, 3.84), "teal", group, vertices=48, bevel=0.035)
    for index, z in enumerate((3.65, 4.02)):
        ring_arc(f"lower_frieze_rim_{index}", 3.52, z, 0.12, 0.085, "gold", group, segments=64, smooth=True)
    for index in range(24):
        angle = TAU * index / 24
        radius = 3.57
        x, y = radius * math.cos(angle), radius * math.sin(angle)
        beveled_box(
            f"lower_frieze_panel_{index}",
            (0.43, 0.08, 0.26),
            (x, y, 3.84),
            "gold" if index % 2 == 0 else "tealLight",
            group,
            rotation=(0, 0, angle),
            bevel=0.045,
        )
        if index % 2 == 0:
            primitive_uv_sphere(
                f"lower_frieze_gem_{index}",
                0.075,
                (3.63 * math.cos(angle), 3.63 * math.sin(angle), 3.84),
                "wall",
                group,
                segments=10,
                rings=6,
                scale=(1, 1, 0.7),
            )

    # Bracket-like blocks under the first eave make the hall/roof join legible in close views.
    for index in range(24):
        angle = TAU * (index + 0.5) / 24
        x, y = 3.63 * math.cos(angle), 3.63 * math.sin(angle)
        beveled_box(
            f"lower_bracket_{index}",
            (0.20, 0.38, 0.22),
            (x, y, 4.11),
            "goldShade" if index % 2 else "teal",
            group,
            rotation=(0, 0, angle),
            bevel=0.035,
        )

    # Two reduced upper drums are visible between the separated roofs.
    for key, radius, z, height in (("middle", 4.02, 4.63, 0.66), ("upper", 3.12, 5.62, 0.72)):
        primitive_cylinder(f"{key}_drum", radius, height, (0, 0, z), "teal", group, vertices=40, bevel=0.035)
        ring_arc(f"{key}_rim_low", radius + 0.04, z - height / 2 + 0.01, 0.11, 0.085, "gold", group, segments=56, smooth=True)
        ring_arc(f"{key}_rim_high", radius + 0.04, z + height / 2 - 0.01, 0.11, 0.085, "gold", group, segments=56, smooth=True)
        count = 24 if key == "middle" else 20
        for index in range(count):
            angle = TAU * index / count
            px, py = (radius + 0.085) * math.cos(angle), (radius + 0.085) * math.sin(angle)
            beveled_box(
                f"{key}_panel_{index}",
                (0.36 if key == "middle" else 0.32, 0.075, 0.20),
                (px, py, z),
                "gold" if index % 2 == 0 else "tealLight",
                group,
                rotation=(0, 0, angle),
                bevel=0.035,
            )


def build_roofs(groups: dict[str, bpy.types.Object]) -> None:
    specs = [
        ("roofLower", 2.58, 5.65, 4.82, 3.86, 0.12, 56),
        ("roofMiddle", 2.26, 4.70, 6.04, 4.96, 0.105, 52),
        ("roofUpper", 1.42, 3.78, 7.24, 6.12, 0.10, 48),
    ]
    for group, inner_r, outer_r, inner_z, outer_z, upturn, segments in specs:
        top_profile, _ = roof_surface(
            f"{group}_shell",
            inner_r,
            outer_r,
            inner_z,
            outer_z,
            upturn,
            "blue",
            group,
            segments=segments,
            steps=12,
        )
        # Underside follows the same silhouette offset down; it is deliberately darker than the roof top.
        under_profile = [(r, z - 0.11) for r, z in top_profile]
        lathe(f"{group}_underside", under_profile, segments, "roofUnder", group, smooth=True, reverse=True)
        outer_z_final = top_profile[-1][1]
        ring_arc(
            f"{group}_eave_fascia",
            outer_r + 0.015,
            outer_z_final - 0.075,
            0.16,
            0.17,
            "blueDark",
            group,
            segments=64,
            smooth=True,
        )
        ring_arc(
            f"{group}_inner_collar",
            inner_r + 0.02,
            inner_z - 0.085,
            0.11,
            0.12,
            "blueDark",
            group,
            segments=56,
            smooth=True,
        )
        # Blue ridges, never white spokes: they carry the curved surface without overpowering it.
        tile_ribs(
            f"{group}_tile_ribs",
            top_profile,
            "blueLight",
            group,
            count=36 if group == "roofLower" else 32,
        )
        # A restrained warm piping line under the eave links roof and painted band.
        ring_arc(
            f"{group}_gold_piping",
            outer_r - 0.12,
            outer_z_final - 0.22,
            0.075,
            0.065,
            "gold",
            group,
            segments=64,
            smooth=True,
        )


def build_finial(groups: dict[str, bpy.types.Object]) -> None:
    group = "finial"
    lathe(
        "finial_lotus_neck",
        [
            (0.68, 6.88),
            (0.74, 7.00),
            (0.62, 7.12),
            (0.44, 7.20),
            (0.28, 7.24),
            (0.24, 7.48),
        ],
        28,
        "gold",
        group,
    )
    lathe(
        "finial_bulb",
        [
            (0.24, 7.38),
            (0.40, 7.48),
            (0.48, 7.66),
            (0.46, 7.86),
            (0.34, 8.03),
            (0.20, 8.12),
            (0.17, 8.23),
        ],
        28,
        "goldLight",
        group,
    )
    ring_arc("finial_neck_ring", 0.34, 8.16, 0.12, 0.10, "goldShade", group, segments=32, smooth=True)
    lathe(
        "finial_crown",
        [
            (0.21, 8.20),
            (0.40, 8.27),
            (0.35, 8.41),
            (0.20, 8.48),
            (0.15, 8.75),
        ],
        24,
        "gold",
        group,
    )
    primitive_uv_sphere("finial_top_bead", 0.19, (0, 0, 8.82), "goldLight", group, segments=20, rings=10, scale=(1, 1, 0.92))
    lathe(
        "finial_spire",
        [
            (0.105, 8.96),
            (0.085, 9.28),
            (0.045, 9.68),
            (0.008, 9.95),
        ],
        18,
        "gold",
        group,
    )


def apply_modifiers(obj: bpy.types.Object) -> None:
    if not obj.modifiers:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for modifier in list(obj.modifiers):
        result = bpy.ops.object.modifier_apply(modifier=modifier.name)
        if "FINISHED" not in result:
            raise RuntimeError(f"Could not apply modifier {modifier.name} on {obj.name}: {result}")
    obj.select_set(False)


def join_assets(groups: dict[str, bpy.types.Object]) -> list[bpy.types.Object]:
    finalized: list[bpy.types.Object] = []
    for (group, mat_key), objects in sorted(XYZ.items()):
        actual = [obj for obj in objects if obj and obj.name in bpy.data.objects]
        if not actual:
            continue
        for obj in actual:
            apply_modifiers(obj)
        bpy.ops.object.select_all(action="DESELECT")
        for obj in actual:
            obj.select_set(True)
        active = actual[0]
        bpy.context.view_layer.objects.active = active
        if len(actual) > 1:
            bpy.ops.object.join()
        active.name = f"{group}__{mat_key}"
        active.data.name = f"{group}__{mat_key}_mesh"
        active.parent = groups[group]
        active.select_set(False)
        finalized.append(active)
    return finalized


def setup_render_rig(render_dir: Path) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object, list[bpy.types.Object]]:
    render_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene.eevee, "use_fast_gi"):
        scene.eevee.use_fast_gi = False
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False
    scene.render.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = 0.25

    world = bpy.data.worlds.new("__render_world")
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = rgba("#DDEAF1")
    background.inputs["Strength"].default_value = 0.78
    scene.world = world

    rig: list[bpy.types.Object] = []
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.04))
    ground = bpy.context.object
    ground.name = "__render_ground"
    ground_mat = bpy.data.materials.new("__render_ground_mat")
    ground_mat.use_nodes = True
    ground_mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = rgba("#BADB8C")
    ground_mat.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.94
    ground.data.materials.append(ground_mat)
    rig.append(ground)

    sun_data = bpy.data.lights.new("__render_sun", type="SUN")
    sun_data.energy = 3.0
    sun_data.angle = math.radians(16)
    sun_data.color = (1.0, 0.76, 0.50)
    sun = bpy.data.objects.new("__render_sun", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(27), math.radians(-18), math.radians(-32))
    rig.append(sun)

    area_data = bpy.data.lights.new("__render_fill", type="AREA")
    area_data.energy = 1200
    area_data.shape = "DISK"
    area_data.size = 10
    area_data.color = (0.60, 0.78, 1.0)
    area = bpy.data.objects.new("__render_fill", area_data)
    scene.collection.objects.link(area)
    area.location = (10, 4, 13)
    area.rotation_euler = ((Vector((0, 0, 4)) - area.location).to_track_quat("-Z", "Y").to_euler())
    rig.append(area)

    camera_data = bpy.data.cameras.new("__render_camera")
    camera_data.type = "ORTHO"
    camera_data.lens = 50
    camera = bpy.data.objects.new("__render_camera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    rig.append(camera)
    return camera, ground, sun, rig


def aim_camera(camera: bpy.types.Object, position: tuple[float, float, float], target: tuple[float, float, float], scale: float) -> None:
    camera.location = position
    camera.rotation_euler = ((Vector(target) - camera.location).to_track_quat("-Z", "Y").to_euler())
    camera.data.ortho_scale = scale


def render_to(camera: bpy.types.Object, render_dir: Path, filename: str, position: tuple[float, float, float], target: tuple[float, float, float], scale: float, width: int = 1200, height: int = 900) -> None:
    scene = bpy.context.scene
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    aim_camera(camera, position, target, scale)
    scene.render.filepath = str(render_dir / filename)
    bpy.ops.render.render(write_still=True)


def render_evidence(camera: bpy.types.Object, groups: dict[str, bpy.types.Object], render_dir: Path) -> None:
    render_dir.mkdir(parents=True, exist_ok=True)
    render_to(camera, render_dir, "temple-front.png", (0, -22, 9.2), (0, 0, 4.8), 14.8)
    render_to(camera, render_dir, "temple-side.png", (22, 0, 9.2), (0, 0, 4.8), 14.8)
    render_to(camera, render_dir, "temple-back.png", (0, 22, 9.2), (0, 0, 4.8), 14.8)
    render_to(camera, render_dir, "temple-overview-45.png", (15, -15, 15.5), (0, 0, 4.75), 15.1)
    render_to(camera, render_dir, "temple-close.png", (11, -13, 9.3), (0, 0, 5.65), 9.2)

    asset_meshes = [obj for group in groups.values() for obj in bpy.data.objects if obj.parent == group]
    # Temporary separation proves the six named groups are actual editable model layers.
    offsets = {
        "base": -1.2,
        "hall": 0.15,
        "roofLower": 1.5,
        "roofMiddle": 2.55,
        "roofUpper": 3.55,
        "finial": 4.55,
    }
    for name, offset in offsets.items():
        groups[name].location.z = offset
    bpy.context.view_layer.update()
    render_to(camera, render_dir, "temple-exploded.png", (18, -20, 17.5), (0, 0, 6.9), 20.0, 1100, 900)
    for name, offset in offsets.items():
        groups[name].location.z = 0
    bpy.context.view_layer.update()

    group_views = {
        "base": ((14, -14, 14), (0, 0, 0.75), 16.0),
        "hall": ((14, -14, 14), (0, 0, 2.7), 12.2),
        "roofLower": ((14, -14, 14), (0, 0, 4.35), 12.8),
        "roofMiddle": ((14, -14, 14), (0, 0, 5.1), 11.2),
        "roofUpper": ((14, -14, 14), (0, 0, 6.35), 9.8),
        "finial": ((9, -10, 9.5), (0, 0, 8.4), 4.5),
    }
    for selected in ("base", "hall", "roofLower", "roofMiddle", "roofUpper", "finial"):
        for obj in asset_meshes:
            obj.hide_render = obj.parent.name != selected
        position, target, scale = group_views[selected]
        render_to(camera, render_dir, f"group-{selected}.png", position, target, scale, 760, 650)
    for obj in asset_meshes:
        obj.hide_render = False


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--render-dir", default="/tmp/p22a-r2a-blender-renders")
    parser.add_argument("--skip-render", action="store_true")
    args = parser.parse_args(argv)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    setup_materials()

    root = bpy.data.objects.new("TempleAsset", None)
    root.empty_display_type = "PLAIN_AXES"
    scene.collection.objects.link(root)
    groups: dict[str, bpy.types.Object] = {}
    for group_name in ("base", "hall", "roofLower", "roofMiddle", "roofUpper", "finial"):
        empty = bpy.data.objects.new(group_name, None)
        empty.empty_display_type = "PLAIN_AXES"
        empty.empty_display_size = 0.45
        empty["semantic_group"] = group_name
        scene.collection.objects.link(empty)
        empty.parent = root
        groups[group_name] = empty

    build_base(groups)
    build_hall(groups)
    build_roofs(groups)
    build_finial(groups)
    joined = join_assets(groups)
    bpy.context.view_layer.update()

    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    blend_path = ASSET_DIR / "temple-of-heaven.blend"
    glb_path = ASSET_DIR / "temple-of-heaven.glb"
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    for empty in groups.values():
        empty.select_set(True)
    for obj in joined:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    bpy.ops.export_scene.gltf(
        filepath=str(glb_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_extras=True,
    )

    bpy.ops.object.select_all(action="DESELECT")
    if not args.skip_render:
        camera, _, _, _ = setup_render_rig(Path(args.render_dir))
        render_evidence(camera, groups, Path(args.render_dir))

    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    summary = {
        "blender": bpy.app.version_string,
        "blend": str(blend_path),
        "glb": str(glb_path),
        "root": root.name,
        "groups": list(groups),
        "materials": sorted(MATERIALS),
        "meshObjects": len(joined),
        "renderDir": args.render_dir,
    }
    print("P22A_R2A_BUILD_SUMMARY " + json.dumps(summary, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    payload = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    raise SystemExit(main(payload))
