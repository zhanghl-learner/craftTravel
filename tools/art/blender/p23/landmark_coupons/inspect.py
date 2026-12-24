"""Inspect P23 R2-B GLB and editable Blender paper geometry.
Run Blender --background --python tools/art/blender/p23/landmark_coupons/inspect.py
Check output for Traceback: Blender may return 0 for a Python assertion.
"""
import bpy, hashlib, json, math, struct
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[5]
OUT=ROOT/'src/p23/assets/landmark-coupons'
manifest=json.loads((OUT/'manifest.json').read_text())
for name,digest in manifest['files'].items():
 assert hashlib.sha256((OUT/name).read_bytes()).hexdigest()==digest,name
atlas=ROOT/manifest['sourceAtlas']
assert hashlib.sha256(atlas.read_bytes()).hexdigest()==manifest['sourceAtlasSha256']
data=(OUT/'landmark_coupons_v2.glb').read_bytes()
assert len(data)<=1024*1024,len(data)
assert data[:4]==b'glTF' and struct.unpack_from('<I',data,8)[0]==len(data)
length,tag=struct.unpack_from('<I4s',data,12)
assert tag==b'JSON'
gltf=json.loads(data[20:20+length])
nodes={n.get('name'):n for n in gltf['nodes']}
assert set(manifest['roots'])<=set(nodes)
assert {'roof folded sector 1','roof folded sector 2','roof folded sector 3','doorTab'}<=set(nodes)
assert len(gltf.get('images',[]))==1 and gltf['images'][0].get('bufferView') is not None
assert gltf.get('textures') and all(t['source']==0 for t in gltf['textures'])
for material in gltf['materials']:
 p=material['pbrMetallicRoughness']
 assert p.get('metallicFactor',0)==0 and p.get('roughnessFactor',1)>=.98
for accessor in gltf['accessors']:
 assert all(math.isfinite(v) for field in ('min','max') for v in accessor.get(field,[]))
triangles=0
for mesh in gltf['meshes']:
 for primitive in mesh['primitives']:
  assert 'TEXCOORD_0' in primitive['attributes']
  count=gltf['accessors'][primitive['indices']]['count']
  assert count%3==0
  triangles+=count//3
assert triangles<=10000,triangles

bpy.ops.wm.open_mainfile(filepath=str(OUT/'landmark_coupons_v2.blend'))
objects=[o for o in bpy.data.objects if o.type=='MESH']
for o in objects:
 edges={}
 for polygon in o.data.polygons:
  assert polygon.area>1e-9,(o.name,polygon.index)
  assert polygon.material_index<len(o.data.materials)
  for key in polygon.edge_keys:edges[key]=edges.get(key,0)+1
 assert all(v==2 for v in edges.values()),(o.name,[v for v in edges.values() if v!=2][:5])
 assert o.data.uv_layers.active is not None
window=next(o for o in objects if o.name=='one continuous pierced cinnabar window')
window_origin=Vector((-.70,-1,.74))
hit,_,_,_=window.ray_cast(window_origin,Vector((0,1,0)),distance=2)
assert not hit,'window hole is capped'
fascia=next(o for o in objects if o.name=='slotted teal fascia')
hit,_,_,_=fascia.ray_cast(Vector((0,-.26,4)),Vector((0,0,-1)),distance=2)
assert not hit,'door fascia slot is capped'
tab=next(o for o in objects if o.name=='folded inserted blue tab')
top_faces=[p for p in tab.data.polygons if p.material_index==1]
assert len(top_faces)==2
assert top_faces[0].normal.dot(top_faces[1].normal)<.9,'tab fold is coplanar'
assert manifest['doorTongueMetres'][0]<manifest['doorSlotMetres'][0]
assert manifest['doorTongueMetres'][1]<manifest['doorSlotMetres'][1]
for o in objects:
 if o.name.startswith('podium tier'):
  assert all(p.material_index==0 for p in o.data.polygons if p.normal.z>.9),o.name
print(json.dumps({'glbBytes':len(data),'sha256':manifest['files']['landmark_coupons_v2.glb'],
                  'roots':manifest['roots'],'meshes':len(gltf['meshes']),
                  'materials':len(gltf['materials']),'modelTriangles':triangles,
                  'sourceMeshObjects':len(objects),'closedManifold':True,
                  'windowApertureOpen':True,'slotApertureOpen':True,
                  'tabNonCoplanar':True,'podiumHorizontalIvory':True},indent=2))
