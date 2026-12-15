"""Render same-scale environment and mixed-asset boards from the final local GLBs.

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/render_asset_board.py -- \
    --render-dir /tmp/p22a-r2a-blender-final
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
ASSET_DIR = REPO_ROOT / "src" / "sandbox" / "assets"
MANIFEST = ASSET_DIR / "asset-manifest.json"


def rgba(hex_color: str) -> tuple[float, float, float, float]:
    value = hex_color.lstrip("#")
    channels = [int(value[index : index + 2], 16) / 255 for index in (0, 2, 4)]
    linear = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in channels]
    return (linear[0], linear[1], linear[2], 1.0)


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene.eevee, "use_fast_gi"):
        scene.eevee.use_fast_gi = False
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = 0.25

    world = bpy.data.worlds.new("Board World")
    world.use_nodes = True
    background = world.node_tree.nodes.get("Background")
    background.inputs["Color"].default_value = rgba("#DDEAF1")
    background.inputs["Strength"].default_value = 0.8
    scene.world = world


def add_ground_and_rig() -> bpy.types.Object:
    scene = bpy.context.scene
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, -0.045))
    ground = bpy.context.object
    ground.name = "Board Ground"
    mat = bpy.data.materials.new("Board Ground Material")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba("#B9D99A")
    bsdf.inputs["Roughness"].default_value = 0.95
    ground.data.materials.append(mat)

    sun_data = bpy.data.lights.new("Board Sun", "SUN")
    sun_data.energy = 3.0
    sun_data.angle = math.radians(16)
    sun_data.color = (1.0, 0.78, 0.54)
    sun = bpy.data.objects.new("Board Sun", sun_data)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(27), math.radians(-18), math.radians(-32))

    area_data = bpy.data.lights.new("Board Fill", "AREA")
    area_data.energy = 1400
    area_data.shape = "DISK"
    area_data.size = 11
    area_data.color = (0.62, 0.8, 1.0)
    area = bpy.data.objects.new("Board Fill", area_data)
    scene.collection.objects.link(area)
    area.location = (9, 5, 15)
    area.rotation_euler = ((Vector((0, 0, 3)) - area.location).to_track_quat("-Z", "Y").to_euler())

    camera_data = bpy.data.cameras.new("Board Camera")
    camera_data.type = "ORTHO"
    camera = bpy.data.objects.new("Board Camera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    return camera


def import_asset(file_name: str, position: tuple[float, float]) -> list[bpy.types.Object]:
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(ASSET_DIR / file_name))
    added = [obj for obj in bpy.context.scene.objects if obj not in before]
    roots = [obj for obj in added if obj.parent is None]
    for root in roots:
        root.location = (position[0], position[1], 0)
    for obj in added:
        if obj.type == "MESH":
            obj.visible_shadow = True
    return roots


def frame_camera(camera: bpy.types.Object, position: tuple[float, float, float], target: tuple[float, float, float], scale: float) -> None:
    camera.location = position
    camera.rotation_euler = ((Vector(target) - camera.location).to_track_quat("-Z", "Y").to_euler())
    camera.data.ortho_scale = scale


def render(camera: bpy.types.Object, output: Path, position: tuple[float, float, float], target: tuple[float, float, float], scale: float, width: int = 1600, height: int = 1000) -> None:
    scene = bpy.context.scene
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    frame_camera(camera, position, target, scale)
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--render-dir", required=True)
    args = parser.parse_args(argv)
    render_dir = Path(args.render_dir)
    render_dir.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    assets = manifest["assets"]

    clear_scene()
    camera = add_ground_and_rig()
    for asset in assets:
        if asset["category"] != "landmark":
            import_asset(asset["file"], tuple(asset["environmentPosition"]))
    render(camera, render_dir / "asset-environment-board.png", (16, -24, 16), (0, 0, 1.9), 29.0)

    clear_scene()
    camera = add_ground_and_rig()
    for asset in assets:
        position = asset["boardPosition"] if asset["category"] == "landmark" else asset["boardPosition"]
        import_asset(asset["file"], tuple(position))
    render(camera, render_dir / "asset-mixed-board.png", (18, -27, 18), (4.2, 1.2, 2.7), 39.0)
    print("P22A_R2A_BOARDS " + json.dumps({"renderDir": str(render_dir), "files": ["asset-environment-board.png", "asset-mixed-board.png"]}))
    return 0


if __name__ == "__main__":
    payload = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    raise SystemExit(main(payload))
