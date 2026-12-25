"""Render the saved editable V2.1 source through native Blender Workbench."""
import bpy
from mathutils import Vector
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
source = ROOT / 'src/p23/assets/temple-v2-1/temple_v2_1.blend'
output = Path('/private/tmp/p23a2r1-evidence/blender-native-v21.png')
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(source))
camera_data = bpy.data.cameras.new('P23 A2 native evidence camera')
camera = bpy.data.objects.new('P23 A2 native evidence camera', camera_data)
bpy.context.scene.collection.objects.link(camera)
camera.location = (13, -17, 17)
direction = Vector((0, 0, 3.7)) - camera.location
camera.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
camera_data.type = 'ORTHO'
camera_data.ortho_scale = 17
bpy.context.scene.camera = camera
scene = bpy.context.scene
scene.render.engine = 'BLENDER_WORKBENCH'
scene.display.shading.color_type = 'MATERIAL'
scene.display.shading.light = 'STUDIO'
scene.display.shading.show_shadows = True
scene.render.resolution_x = 1600
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = str(output)
bpy.ops.render.render(write_still=True)
print(f'NATIVE_RENDER={output} bytes={output.stat().st_size}')
