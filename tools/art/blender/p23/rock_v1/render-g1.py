"""Native Blender geometry/craft diagnostic for three G1 samples."""
import bpy
import math
import os
from pathlib import Path
from mathutils import Vector

source = Path(os.environ.get('CT_ROCK_G1', '/private/tmp/p23a2-2-g1'))
bpy.ops.wm.open_mainfile(filepath=str(source / 'rock_v1.blend'))
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'MATERIAL'
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.display.shading.cavity_type = 'BOTH'
scene.render.resolution_x = 800
scene.render.resolution_y = 600
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
camera_data = bpy.data.cameras.new('G1 fixed orthographic craft camera')
camera = bpy.data.objects.new('G1 fixed orthographic craft camera', camera_data)
bpy.context.collection.objects.link(camera)
scene.camera = camera
camera_data.type = 'ORTHO'

for kind, width, height in [('rockA', 1.42, .52), ('cliffA', 3.10, 2.70), ('ridgeA', 7.50, 4.90)]:
    for obj in bpy.data.objects:
        if obj.type == 'MESH':
            obj.hide_render = not (obj.parent and obj.parent.name == kind + '_LOD0')
    target = Vector((0, 0, height * .43))
    camera.location = (width * .45, -max(width, height) * 1.25, height * 1.1)
    direction = target - camera.location
    camera.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    camera_data.ortho_scale = max(width * 1.38, height * 1.7)
    scene.render.filepath = str(source / f'g1-{kind}.png')
    bpy.ops.render.render(write_still=True)
    print(f'G1_RENDER {kind} {scene.render.filepath}')
