"""Render real saved whitebox geometry from fixed native cameras."""

import sys
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "frames/p23a2-2-r1-g1-r2a-d1-review/native"
OUT.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.studio_light = "paint.sl"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = "BOTH"
scene.display.shading.curvature_ridge_factor = 1.4
scene.display.shading.curvature_valley_factor = 1.1
scene.display.shading.show_shadows = True
scene.display.shading.background_type = "WORLD"
scene.display.shading.background_color = (0.78, 0.76, 0.71)
scene.render.resolution_x = 960
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.camera = bpy.data.objects.new("D1_capture_camera", bpy.data.cameras.new("D1_capture_camera"))
scene.collection.objects.link(scene.camera)
scene.camera.data.type = "ORTHO"
scene.camera.data.ortho_scale = 5.5
target = Vector((0, 0.15, 1.05))


def capture(name, location, scale=5.5):
    scene.camera.location = location
    direction = target - scene.camera.location
    scene.camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    scene.camera.data.ortho_scale = scale
    scene.render.filepath = str(OUT / (name + ".png"))
    bpy.ops.render.render(write_still=True)
    print("D1_RENDER", name)


views = {
    "front": (0, -7, 3.0), "back": (0, 7, 3.0),
    "left": (-7, 0, 3.0), "right": (7, 0, 3.0),
    "top": (0, 0, 9), "iso": (6, -7, 5),
}
for name, point in views.items():
    capture(name, Vector(point))

# The separate source modules may be displaced only in this diagnostic image.
runtime = bpy.data.objects["D1_runtime_shell"]
runtime.hide_render = True
for key in ("B0", "L1", "L2", "L3", "C", "R", "E-L", "E-R"):
    obj = bpy.data.objects["D1_source_" + key]
    obj.hide_render = False
    import json
    offset = json.loads(obj["d1_exploded_translation_visual_only"])
    obj.location = Vector(offset) * 3.0799999237060547 * 0.28
capture("assembly", Vector((7, -9, 6)), 7.8)
