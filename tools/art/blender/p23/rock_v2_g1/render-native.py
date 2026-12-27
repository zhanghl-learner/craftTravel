"""Fixed Blender Workbench volume views for the three editable G1 samples."""
import bpy
import os
from pathlib import Path
from mathutils import Vector

folder = Path(os.environ.get('CT_ROCK_V2_OUT', '/private/tmp/p23a2-2-r1-g1-native'))
folder.mkdir(parents=True, exist_ok=True)
blend = Path(os.environ.get('CT_ROCK_V2_BLEND',
                            'src/p23/assets/rock-v2-g1/rock_v2_g1.blend'))
bpy.ops.wm.open_mainfile(filepath=str(blend.resolve()))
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
camera_data = bpy.data.cameras.new('G1 diagnostic orthographic camera')
camera = bpy.data.objects.new('G1 diagnostic orthographic camera', camera_data)
bpy.context.collection.objects.link(camera)
scene.camera = camera
camera_data.type = 'ORTHO'

for kind, width, height in [('rockA', 1.42, .52), ('cliffA', 3.10, 2.7), ('ridgeA', 7.50, 4.9)]:
    for obj in bpy.data.objects:
        if obj.type == 'MESH':
            obj.hide_render = not (obj.parent and obj.parent.name == kind + '_LOD0')
    target = Vector((0, 0, height * .4))
    for view, location in [
        ('front', (width * .35, -width * 2.3, height * 1.12)),
        ('back', (-width * .35, width * 2.3, height * 1.12)),
        ('side', (width * 2.3, -width * .35, height * 1.12)),
        ('top', (width * .20, -width * .30, max(width, height) * 2.3)),
    ]:
        camera.location = location
        camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
        camera_data.ortho_scale = max(width * 1.6, height * 1.6)
        scene.render.filepath = str(folder / f'{kind}-{view}.png')
        bpy.ops.render.render(write_still=True)
        print('G1_NATIVE', kind, view, scene.render.filepath)
