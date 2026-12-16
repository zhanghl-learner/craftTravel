"""Render small Blender-authored preview boards for the R2b-R2 natural kit."""
from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[3]
ASSETS = ROOT / "src" / "sandbox" / "assets" / "landscape" / "natural"
OUT = ROOT / "frames" / "p22a-r2b-r2-review" / "blender"
OUT.mkdir(parents=True, exist_ok=True)


def look_at(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def scene(camera_location, target, scale, width=1000, height=600):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.object.camera_add(location=camera_location)
    camera = bpy.context.object
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = scale
    look_at(camera, target)
    bpy.context.scene.camera = camera
    render = bpy.context.scene.render
    render.engine = "BLENDER_WORKBENCH"
    render.resolution_x = width
    render.resolution_y = height
    render.resolution_percentage = 100
    render.image_settings.file_format = "PNG"
    shading = bpy.context.scene.display.shading
    shading.light = "STUDIO"
    shading.color_type = "MATERIAL"
    shading.show_shadows = True
    shading.show_cavity = True
    world = bpy.data.worlds.new("Natural preview world")
    world.color = (0.22, 0.28, 0.3)
    bpy.context.scene.world = world


def trees():
    scene((8, -15, 8), (0, 0, 2), 12)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "cozy-trees.glb"))
    names = ["broadleaf-1__lod0", "broadleaf-2__lod0", "broadleaf-3__lod0", "flower-tree__lod0", "pine-1__lod0"]
    for index, name in enumerate(names):
        obj = bpy.data.objects[name]
        obj.location.x = (index - 2) * 2.8
    bpy.context.scene.render.filepath = str(OUT / "trees-authored-preview.png")
    bpy.ops.render.render(write_still=True)


def cliffs():
    scene((8, -11, 7), (0, 0, 1), 12)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "natural-cliffs.glb"))
    for index, name in enumerate(["cliff-shelf", "cliff-shoulder", "cliff-corner", "cliff-mossblock"]):
        bpy.data.objects[name].location.x = (index - 1.5) * 3.2
    bpy.context.scene.render.filepath = str(OUT / "cliffs-authored-preview.png")
    bpy.ops.render.render(write_still=True)


def ridges():
    scene((0, -55, 28), (0, 31, 2), 126, 1100, 420)
    bpy.ops.import_scene.gltf(filepath=str(ASSETS / "natural-ridges.glb"))
    bpy.context.scene.render.filepath = str(OUT / "ridges-authored-preview.png")
    bpy.ops.render.render(write_still=True)


trees()
cliffs()
ridges()
