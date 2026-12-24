"""Inspect the editable R2-B R1 source and its isolated GLB/atlas."""
import bpy, hashlib, json, math, struct
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[5]
OUT=ROOT/'src/p23/assets/architecture-r1'
manifest=json.loads((OUT/'manifest.json').read_text())
for name,digest in manifest['files'].items():
 assert hashlib.sha256((OUT/name).read_bytes()).hexdigest()==digest,name
source=ROOT/manifest['sourceAtlas']
assert hashlib.sha256(source.read_bytes()).hexdigest()==manifest['sourceAtlasSha256']
assert manifest['files']['paper_material_v2_1_512.png']!=manifest['sourceAtlasSha256']
data=(OUT/'architecture_r1.glb').read_bytes()
assert data[:4]==b'glTF' and struct.unpack_from('<I',data,8)[0]==len(data)
length,tag=struct.unpack_from('<I4s',data,12);assert tag==b'JSON'
gltf=json.loads(data[20:20+length]);nodes={n.get('name'):n for n in gltf['nodes']}
assert set(manifest['roots'])<=nodes.keys()
assert {'roof folded sector 1','roof folded sector 2','roof folded sector 3','doorTab'}<=nodes.keys()
assert len(gltf.get('images',[]))==1 and gltf['images'][0].get('bufferView') is not None
assert all(t['source']==0 for t in gltf['textures'])
for material in gltf['materials']:
 p=material['pbrMetallicRoughness']
 assert p.get('metallicFactor',0)==0 and p.get('roughnessFactor',1)>=.98
triangles=0
for mesh in gltf['meshes']:
 for primitive in mesh['primitives']:
  assert 'TEXCOORD_0' in primitive['attributes']
  count=gltf['accessors'][primitive['indices']]['count'];assert count%3==0
  triangles+=count//3
for accessor in gltf['accessors']:
 assert all(math.isfinite(v) for field in ('min','max') for v in accessor.get(field,[]))
bpy.ops.wm.open_mainfile(filepath=str(OUT/'architecture_r1.blend'))
objects=[o for o in bpy.data.objects if o.type=='MESH']
for o in objects:
 edges={}
 for polygon in o.data.polygons:
  assert polygon.area>1e-9,(o.name,polygon.index)
  assert polygon.material_index<len(o.data.materials)
  for loop_index in polygon.loop_indices:
   u,v=o.data.uv_layers.active.data[loop_index].uv
   assert .029<=u<=.971,(o.name,'u wrap',u)
   assert (polygon.material_index+.119)/6<=v<=(polygon.material_index+.881)/6,(o.name,'band seam',v)
  for key in polygon.edge_keys:edges[key]=edges.get(key,0)+1
 assert all(v==2 for v in edges.values()),o.name
 assert o.data.uv_layers.active is not None
window=next(o for o in objects if o.name=='one continuous pierced cinnabar window')
hit,_,_,_=window.ray_cast(Vector((-.70,-1,.74)),Vector((0,1,0)),distance=2)
assert not hit,'window aperture is capped'
fascia=next(o for o in objects if o.name=='slotted teal fascia')
hit,_,_,_=fascia.ray_cast(Vector((0,-.26,4)),Vector((0,0,-1)),distance=2)
assert not hit,'fascia slot is capped'
tab=next(o for o in objects if o.name=='folded inserted gold tab')
top=[p for p in tab.data.polygons if p.material_index==4]
assert len(top)==2 and top[0].normal.dot(top[1].normal)<.9
assert manifest['doorTongueMetres'][0]<manifest['doorSlotMetres'][0]
assert manifest['doorTongueMetres'][1]<manifest['doorSlotMetres'][1]
tiers=[o for o in objects if o.name.startswith('podium tier')]
assert len(tiers)==12
for o in tiers:
 assert all(p.material_index==0 for p in o.data.polygons if p.normal.z>.9),o.name
assert len([o for o in objects if o.name.startswith('roof folded sector')])==3
print(json.dumps({'glbBytes':len(data),'glbSha256':manifest['files']['architecture_r1.glb'],
 'modelTriangles':triangles,'exportMeshes':len(gltf['meshes']),
 'sourceMeshObjects':len(objects),'closedManifold':True,
 'windowAndSlotOpen':True,'tabNonCoplanar':True,'twelveStairCards':True},indent=2))
