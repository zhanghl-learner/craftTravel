"""Render the four editable source plants in Blender Workbench for craft QA."""
import bpy
from pathlib import Path
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[5]
bpy.ops.wm.open_mainfile(filepath=str(ROOT / 'src/p23/assets/vegetation-v1/vegetation_v1.blend'))
for name, x in [('pine', -3.2), ('broadleaf', -1.1), ('blossom', 1.1), ('shrub', 3.15)]:
    for obj in bpy.data.objects:
        if obj.type == 'EMPTY' and obj.name.startswith(name + '_LOD0'):
            obj.location.x = x
        elif obj.type == 'EMPTY' and obj.name.startswith(name + '_LOD'):
            obj.hide_render = True
camera_data = bpy.data.cameras.new('Vegetation craft QA orthographic camera')
camera = bpy.data.objects.new('Vegetation craft QA camera', camera_data)
bpy.context.collection.objects.link(camera)
camera.location = (5.8, -11, 6.8)
target = Vector((0, 0, 1.18))
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
camera_data.type = 'ORTHO'
camera_data.ortho_scale = 9.3
scene = bpy.context.scene
scene.camera = camera
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'MATERIAL'
scene.display.shading.light = 'STUDIO'
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.render.resolution_x = 1600
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '/private/tmp/p23a2-1-g1-native.png'
bpy.ops.render.render(write_still=True)
print(scene.render.filepath)
