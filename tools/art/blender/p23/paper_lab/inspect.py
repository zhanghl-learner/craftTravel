"""Inspect R2-A editable source and GLB. Run Blender --background --python .../inspect.py."""
import bpy, hashlib, json, math, struct
from pathlib import Path
from mathutils import Vector

root=Path(__file__).resolve().parents[5]
out=root/'src/p23/assets/paper-lab'
manifest=json.loads((out/'manifest.json').read_text())
for name,digest in manifest['files'].items():
    assert hashlib.sha256((out/name).read_bytes()).hexdigest()==digest,name
data=(out/'paper_lab_v2.glb').read_bytes()
assert len(data)<=1024*1024, len(data)
assert data[:4]==b'glTF' and struct.unpack_from('<I',data,8)[0]==len(data)
length,tag=struct.unpack_from('<I4s',data,12)
assert tag==b'JSON'
gltf=json.loads(data[20:20+length])
names={n.get('name') for n in gltf['nodes']}
assert set(manifest['roots'])<=names
batch=next(n for n in gltf['nodes'] if n.get('name')=='seven paper cards | export batch')
assert len(json.loads(batch['extras']['sourceComponentIds']))==7
assert len(gltf.get('images',[]))==1
assert gltf.get('textures') and all(t['source']==0 for t in gltf['textures'])
assert gltf['images'][0].get('bufferView') is not None
assert all(m.get('pbrMetallicRoughness',{}).get('metallicFactor',0)==0 for m in gltf['materials'])
assert all(m.get('pbrMetallicRoughness',{}).get('roughnessFactor',1)>=.95 for m in gltf['materials'])
for accessor in gltf['accessors']:
    assert all(math.isfinite(value) for field in ('min','max') for value in accessor.get(field,[]))
triangles=0
for mesh in gltf['meshes']:
    for primitive in mesh['primitives']:
        assert 'TEXCOORD_0' in primitive['attributes']
        count=gltf['accessors'][primitive['indices']]['count']
        assert count%3==0
        triangles+=count//3
assert triangles<=10000,triangles

bpy.ops.wm.open_mainfile(filepath=str(out/'paper_lab_v2.blend'))
assert tuple(bpy.data.images['Paper Material V2 | generated fibre atlas'].size)==(512,512)
objects=[o for o in bpy.data.objects if o.type=='MESH']
assert len(objects)==13,len(objects)
for obj in objects:
    edges={}
    for face in obj.data.polygons:
        assert face.area>1e-9,(obj.name,face.index)
        assert face.material_index<len(obj.data.materials)
        for key in face.edge_keys: edges[key]=edges.get(key,0)+1
    assert all(n==2 for n in edges.values()),(obj.name,[n for n in edges.values() if n!=2][:5])
    assert obj.data.uv_layers.active is not None

scene=bpy.context.scene
depsgraph=bpy.context.evaluated_depsgraph_get()
cut=next(o for o in objects if o.name=='single pierced cinnabar card')
center=cut.matrix_world@Vector((0,0,2))
hit,_,_,_,obj,_=scene.ray_cast(depsgraph,center,Vector((0,0,-1)),distance=3)
assert not hit or obj!=cut,'center aperture has a false cap'
slot=next(o for o in objects if o.name=='separated slotted green card')
slot_hit,_,_,_=slot.ray_cast(Vector((0,0,1)),Vector((0,0,-1)),distance=2)
assert not slot_hit,'slot is only a dark mark, not a through opening'
print(json.dumps({'glbBytes':len(data),'glbSha256':manifest['files']['paper_lab_v2.glb'],
                  'roots':manifest['roots'],'meshes':len(gltf['meshes']),
                  'materials':len(gltf['materials']),'triangles':triangles,
                  'imagePixels':[512,512],'sourceMeshObjects':len(objects),
                  'closedManifold':True,'centerApertureOpen':True,'slotApertureOpen':True},indent=2))
