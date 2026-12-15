"""Convert the selected official Quaternius Stylized Nature MegaKit glTF files to GLB.

The downloaded archive stays outside the repository. This script uses Blender's
native importer/exporter only, removes unused source variants, normalizes height
and ground origin, and embeds textures in single local GLB files.

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/convert_quaternius.py -- \
    --source-dir /tmp/p22a-r2a-quaternius/extracted/glTF \
    --report /tmp/p22a-r2a-quaternius/conversion-report.json
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


SCRIPT_PATH = Path(__file__).resolve()
REPO_ROOT = SCRIPT_PATH.parents[3]
OUTPUT_DIR = REPO_ROOT / "src" / "sandbox" / "assets"

LEAF_PALETTES = {
    "lime": "#B8DA5B",
    "fresh": "#94C95D",
    "woodland": "#70AE60",
    "pine": "#329473",
    "pink": "#FF9FAE",
}

SELECTIONS = [
    ("broadleaf-1", "CommonTree_1.gltf", 5.4, "lime"),
    ("broadleaf-2", "CommonTree_3.gltf", 5.0, "fresh"),
    ("broadleaf-3", "TwistedTree_5.gltf", 5.7, "woodland"),
    ("pine-1", "Pine_1.gltf", 6.6, "pine"),
    ("flower-tree", "TwistedTree_3.gltf", 5.4, "pink"),
    ("shrub-common", "Bush_Common.gltf", 1.45, "woodland"),
    ("shrub-flowering", "Bush_Common_Flowers.gltf", 1.55, "fresh"),
    ("flower-3-group", "Flower_3_Group.gltf", 0.85, "fresh"),
    ("flower-4-group", "Flower_4_Group.gltf", 0.82, "fresh"),
    ("grass-tall", "Grass_Common_Tall.gltf", 0.78, "fresh"),
    ("rock-medium-1", "Rock_Medium_1.gltf", 1.35, "stone"),
    ("rock-medium-3", "Rock_Medium_3.gltf", 1.10, "stone"),
]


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

def rgb_srgb(hex_color: str) -> tuple[float, float, float]:
    value = hex_color.lstrip("#")
    return (int(value[0:2], 16) / 255, int(value[2:4], 16) / 255, int(value[4:6], 16) / 255)


def is_leaf_material(material: bpy.types.Material) -> bool:
    name = material.name.lower()
    if "leaf" in name or "leaves" in name or "foliage" in name or "grass" in name:
        return True
    if material.node_tree:
        for node in material.node_tree.nodes:
            if node.type == "TEX_IMAGE" and node.image and any(
                token in node.image.name.lower() for token in ("leave", "leaf", "foliage", "grass")
            ):
                return True
    return False


def grade_material(material: bpy.types.Material, palette_name: str, graded_images: set[str]) -> list[str]:
    if palette_name == "stone":
        return []
    if not is_leaf_material(material) or not material.node_tree:
        return []
    # Blender byte-image pixel buffers are written in display sRGB here; do not pass linearised values.
    target = rgb_srgb(LEAF_PALETTES[palette_name])
    touched: list[str] = []
    for node in material.node_tree.nodes:
        if node.type != "TEX_IMAGE" or not node.image or node.image.name in graded_images:
            continue
        image = node.image
        if not any(token in image.name.lower() for token in ("leave", "leaf", "foliage")):
            continue
        pixels = list(image.pixels[:])
        # Preserve alpha/leaves' painted shading, but normalize the hue/value into the approved pastel palette.
        for index in range(0, len(pixels), 4):
            luminance = max(0.0, min(1.0, pixels[index] * 0.2126 + pixels[index + 1] * 0.7152 + pixels[index + 2] * 0.0722))
            gain = 0.55 + luminance * 1.25
            pixels[index] = min(1.0, target[0] * gain)
            pixels[index + 1] = min(1.0, target[1] * gain)
            pixels[index + 2] = min(1.0, target[2] * gain)
        image.pixels.foreach_set(pixels)
        image.update()
        image.pack()
        graded_images.add(image.name)
        touched.append(image.name)
    return touched


def scale_large_images(limit: int) -> list[dict[str, object]]:
    records: list[dict[str, object]] = []
    for image in bpy.data.images:
        if image.type != "IMAGE" or image.source != "FILE":
            continue
        # glTF import is lazy: reading size/pixels forces the external PNG to load before rescaling.
        width, height = int(image.size[0]), int(image.size[1])
        if width <= 0 or height <= 0:
            continue
        _ = image.pixels[0]
        original = [width, height]
        if width > limit or height > limit:
            ratio = limit / max(width, height)
            image.scale(max(1, round(width * ratio)), max(1, round(height * ratio)))
        image.pack()
        records.append(
            {
                "name": image.name,
                "original": original,
                "final": [int(image.size[0]), int(image.size[1])],
            }
        )
    return records


def convert_one(source_dir: Path, asset_id: str, filename: str, target_height: float, palette_name: str) -> dict[str, object]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    source = source_dir / filename
    if not source.exists():
        raise FileNotFoundError(source)
    bpy.ops.import_scene.gltf(filepath=str(source))
    imported = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
    if not imported:
        raise RuntimeError(f"{filename} imported no meshes")
    bpy.context.view_layer.update()
    for obj in imported:
        obj.hide_render = False
        obj.hide_viewport = False

    before_points = [obj.matrix_world @ Vector(corner) for obj in imported for corner in obj.bound_box]
    before_min = [min(point[index] for point in before_points) for index in range(3)]
    before_max = [max(point[index] for point in before_points) for index in range(3)]
    before_size = [before_max[index] - before_min[index] for index in range(3)]

    bpy.ops.object.select_all(action="DESELECT")
    for obj in imported:
        obj.select_set(True)
    active = imported[0]
    bpy.context.view_layer.objects.active = active
    if len(imported) > 1:
        result = bpy.ops.object.join()
        if "FINISHED" not in result:
            raise RuntimeError(f"Could not join {filename}: {result}")
    merged = bpy.context.object
    merged.name = asset_id
    merged.data.name = f"{asset_id}_mesh"
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.context.view_layer.update()

    graded: list[str] = []
    graded_images: set[str] = set()
    for material in merged.data.materials:
        if material:
            touched = grade_material(material, palette_name, graded_images)
            if touched:
                graded.append(f"{material.name}:{','.join(touched)}")
    # Grass sprites keep the package's baked green atlas; the broadleaf/pine variants must be graded.
    if palette_name in {"lime", "fresh", "woodland", "pine", "pink"} and not filename.startswith("Grass_") and not graded:
        raise RuntimeError(f"Could not identify leaf texture for {filename} ({palette_name})")
    if palette_name == "pink":
        # The TwistedTree source paints a red multiplier through COLOR_0; neutralize it so the graded warm-pink atlas wins.
        for attribute in merged.data.color_attributes:
            for element in attribute.data:
                element.color = (1.0, 1.0, 1.0, 1.0)

    points = [vertex.co.copy() for vertex in merged.data.vertices]
    minimum = Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points)))
    maximum = Vector((max(p.x for p in points), max(p.y for p in points), max(p.z for p in points)))
    size = maximum - minimum
    center = (minimum + maximum) / 2
    uniform_scale = target_height / max(size.z, 1e-6)
    for vertex in merged.data.vertices:
        vertex.co.x = (vertex.co.x - center.x) * uniform_scale
        vertex.co.y = (vertex.co.y - center.y) * uniform_scale
        vertex.co.z = (vertex.co.z - minimum.z) * uniform_scale
    merged.data.update()
    merged.location = (0, 0, 0)
    merged.rotation_euler = (0, 0, 0)
    merged.scale = (1, 1, 1)
    bpy.context.view_layer.update()

    images = scale_large_images(512)
    output = OUTPUT_DIR / f"{asset_id}.glb"
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    merged.select_set(True)
    bpy.context.view_layer.objects.active = merged
    bpy.ops.export_scene.gltf(
        filepath=str(output),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_cameras=False,
        export_lights=False,
        export_extras=True,
    )
    merged.data.calc_loop_triangles()
    return {
        "id": asset_id,
        "source": f"glTF/{filename}",
        "output": output.name,
        "outputBytes": output.stat().st_size,
        "sourceBoundsBlender": {
            "size": [round(value, 5) for value in before_size],
            "min": [round(value, 5) for value in before_min],
            "max": [round(value, 5) for value in before_max],
        },
        "targetHeight": target_height,
        "uniformScale": round(uniform_scale, 7),
        "triangles": len(merged.data.loop_triangles),
        "materials": [material.name for material in merged.data.materials if material],
        "palette": palette_name,
        "gradedMaterials": graded,
        "images": images,
        "finite": all(
            math.isfinite(value) for vertex in merged.data.vertices for value in (vertex.co.x, vertex.co.y, vertex.co.z)
        ),
    }


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", required=True)
    parser.add_argument("--report", required=True)
    args = parser.parse_args(argv)
    records = []
    for asset_id, filename, target_height, palette_name in SELECTIONS:
        record = convert_one(Path(args.source_dir), asset_id, filename, target_height, palette_name)
        records.append(record)
        print(
            "P22A_R2A_CONVERTED "
            + json.dumps(
                {
                    "id": asset_id,
                    "source": record["source"],
                    "outputBytes": record["outputBytes"],
                    "triangles": record["triangles"],
                    "materials": record["materials"],
                    "palette": record["palette"],
                    "graded": record["gradedMaterials"],
                    "images": record["images"],
                },
                ensure_ascii=False,
            )
        )
    report_path = Path(args.report)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps({"blender": bpy.app.version_string, "assets": records}, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    payload = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    raise SystemExit(main(payload))
