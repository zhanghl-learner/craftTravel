"""Fixed Blender Workbench volume views for the three editable V2.1 G1 samples."""
import bpy
import os
from pathlib import Path
from mathutils import Vector

folder = Path(os.environ.get('CT_ROCK_V21_NATIVE_OUT', '/private/tmp/p23a2-2-r1-g1-r1a-native'))
folder.mkdir(parents=True, exist_ok=True)
blend = Path(os.environ.get('CT_ROCK_V21_BLEND',
                            'src/p23/assets/rock-v2-1-g1/rock_v2_1_g1.blend'))
bpy.ops.wm.open_mainfile(filepath=str(blend.resolve()))
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.light = 'STUDIO'
scene.display.shading.color_type = 'SINGLE'
scene.display.shading.single_color = (.74, .72, .67)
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
        ('left', (-width * 2.3, -width * .35, height * 1.12)),
        ('right', (width * 2.3, -width * .35, height * 1.12)),
        ('iso', (width * 1.5, -width * 2.0, height * 1.65)),
        ('top', (width * .20, -width * .30, max(width, height) * 2.3)),
    ]:
        camera.location = location
        camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
        camera_data.ortho_scale = max(width * 1.6, height * 1.6)
        scene.render.filepath = str(folder / f'{kind}-{view}.png')
        bpy.ops.render.render(write_still=True)
        print('G1_NATIVE', kind, view, scene.render.filepath)

# Source construction view: separate the four closed cut layers from the
# continuous scarp only for diagnostic rendering; saved asset is unchanged.
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        obj.hide_render = not (obj.parent and obj.parent.name == 'cliffA_LOD0')
        if not obj.hide_render and 'die-cut layer' in obj.name:
            obj.location.y -= .35 + .20 * int(obj.name.split()[3])
camera.location = (3.7, -6.8, 4.4)
target = Vector((0, -.2, 1.2))
camera.rotation_euler = (target - camera.location).to_track_quat('-Z', 'Y').to_euler()
camera_data.ortho_scale = 5.7
scene.render.filepath = str(folder / 'cliffA-source-layers-separated.png')
bpy.ops.render.render(write_still=True)
print('G1_NATIVE', 'cliffA', 'source-layers-separated', scene.render.filepath)
