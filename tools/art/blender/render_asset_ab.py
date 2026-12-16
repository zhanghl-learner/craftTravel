"""Render R2a-original vs R2b-derived GLBs under identical Blender lighting/camera.

Run:
  /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
    --python tools/art/blender/render_asset_ab.py -- --render-dir /tmp/p22a-r2b-blender
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[3]
ASSETS = ROOT / "src/sandbox/assets"


def color(hex_value: str) -> tuple[float, float, float, float]:
    value = hex_value.lstrip("#")
    rgb = [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c < 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb) + (1.0,)


def render_one(source: Path, output: Path, position: tuple[float, float, float], target: tuple[float, float, float], scale: float) -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene.eevee, "use_fast_gi"):
        scene.eevee.use_fast_gi = False
    scene.render.resolution_x = 1200
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.25
    world = bpy.data.worlds.new("AB World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = color("#DDEAF1")
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.8
    scene.world = world
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.04))
    ground = bpy.context.object
    material = bpy.data.materials.new("AB Ground")
    material.use_nodes = True
    material.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = color("#B9D99A")
    material.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.95
    ground.data.materials.append(material)
    light = bpy.data.lights.new("AB Sun", "SUN")
    light.energy = 3.0
    light.angle = math.radians(16)
    light.color = (1.0, 0.78, 0.54)
    sun = bpy.data.objects.new("AB Sun", light)
    scene.collection.objects.link(sun)
    sun.rotation_euler = (math.radians(27), math.radians(-18), math.radians(-32))
    fill_data = bpy.data.lights.new("AB Fill", "AREA")
    fill_data.energy = 1200
    fill_data.size = 10
    fill = bpy.data.objects.new("AB Fill", fill_data)
    scene.collection.objects.link(fill)
    fill.location = (9, 5, 14)
    fill.rotation_euler = ((Vector((0, 0, 4)) - fill.location).to_track_quat("-Z", "Y").to_euler())
    bpy.ops.import_scene.gltf(filepath=str(source))
    camera_data = bpy.data.cameras.new("AB Camera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = scale
    camera = bpy.data.objects.new("AB Camera", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera
    camera.location = position
    camera.rotation_euler = ((Vector(target) - camera.location).to_track_quat("-Z", "Y").to_euler())
    scene.render.filepath = str(output)
    bpy.ops.render.render(write_still=True)


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--render-dir", required=True)
    args = parser.parse_args(argv)
    output = Path(args.render_dir)
    output.mkdir(parents=True, exist_ok=True)
    pairs = [
        ("temple-ab-old.png", ASSETS / "temple-of-heaven.glb"),
        ("temple-ab-new.png", ASSETS / "landscape/temple-of-heaven-landscape.glb"),
        ("flower-ab-old.png", ASSETS / "flower-tree.glb"),
        ("flower-ab-new.png", ASSETS / "landscape/flower-tree.glb"),
    ]
    for name, path in pairs:
        if name.startswith("temple"):
            render_one(path, output / name, (14, -19, 15), (0, 0, 4.7), 14.2)
        else:
            render_one(path, output / name, (7, -9, 6), (0, 0, 2.7), 7.2)
    print("R2B_ASSET_AB " + str(output))
    return 0


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    raise SystemExit(main(args))
