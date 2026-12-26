"""Inspect V2.2 roof-only derived source, openings, groups and GLB."""
import bpy, hashlib, json, math, struct
from pathlib import Path
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[5]
OUT=ROOT/'src/p23/assets/temple-v2-2'
manifest=json.loads((OUT/'temple_v2_2_manifest.json').read_text())
assert manifest['roots']==['base','hall','roofLower','roofMiddle','roofUpper','finial']
for name,digest in manifest['files'].items():
 assert hashlib.sha256((OUT/name).read_bytes()).hexdigest()==digest,name
atlas=ROOT/manifest['atlasSource']
assert hashlib.sha256(atlas.read_bytes()).hexdigest()==manifest['atlasSha256']
data=(OUT/'temple_v2_2.glb').read_bytes();assert data[:4]==b'glTF'
assert struct.unpack_from('<I',data,8)[0]==len(data)
assert len(data)<=5*1024*1024,len(data)
size,tag=struct.unpack_from('<I4s',data,12);assert tag==b'JSON'
gltf=json.loads(data[20:20+size]);nodes=gltf['nodes']
for name in manifest['roots']:
 assert sum(n.get('name')==name for n in nodes)==1,name
 assert next(n for n in nodes if n.get('name')==name).get('children'),name
assert len(gltf['meshes'])==6
assert len(gltf.get('images',[]))==1 and gltf['images'][0].get('bufferView') is not None
assert all('uri' not in x for x in gltf.get('images',[])+gltf.get('buffers',[]))
assert all(t['source']==0 for t in gltf['textures'])
for m in gltf['materials']:
 p=m['pbrMetallicRoughness']
 assert p.get('metallicFactor',0)==0 and p.get('roughnessFactor',1)>=.98
triangles=0;group_bounds={}
for name in manifest['roots']:
 root=next(n for n in nodes if n.get('name')==name)
 meshes=[nodes[i]['mesh'] for i in root['children'] if 'mesh' in nodes[i]]
 assert len(meshes)==1,(name,meshes)
 mins=[float('inf')]*3;maxs=[float('-inf')]*3
 for primitive in gltf['meshes'][meshes[0]]['primitives']:
  assert 'NORMAL' in primitive['attributes'] and 'TEXCOORD_0' in primitive['attributes']
  count=gltf['accessors'][primitive['indices']]['count'];assert count%3==0
  triangles+=count//3
  a=gltf['accessors'][primitive['attributes']['POSITION']]
  for k in range(3):mins[k]=min(mins[k],a['min'][k]);maxs[k]=max(maxs[k],a['max'][k])
 group_bounds[name]={'min':mins,'max':maxs,'pivotBlender':manifest['pivotsBlenderMetres'][name]}
for a in gltf['accessors']:
 assert all(math.isfinite(x) for key in ('min','max') for x in a.get(key,[]))
assert triangles<=100000,triangles

bpy.ops.wm.open_mainfile(filepath=str(OUT/'temple_v2_2.blend'))
objects=[o for o in bpy.data.objects if o.type=='MESH']
assert len(objects)==sum(manifest['sourceMeshCounts'].values())
for o in objects:
 edges={}
 assert o.parent and o.parent.name in manifest['roots'],o.name
 uv=o.data.uv_layers.active;assert uv is not None,o.name
 for polygon in o.data.polygons:
  assert polygon.area>1e-9,(o.name,polygon.index)
  assert polygon.normal.length>.99,(o.name,polygon.index)
  assert polygon.material_index<len(o.data.materials)
  for li in polygon.loop_indices:
   u,v=uv.data[li].uv
   assert .029<=u<=.971,(o.name,'u wrap')
   role=polygon.material_index
   assert (role+.119)/6<=v<=(role+.881)/6,(o.name,'atlas band',role,v)
  for edge in polygon.edge_keys:edges[edge]=edges.get(edge,0)+1
 assert all(count==2 for count in edges.values()),(o.name,'nonmanifold')

# Every aperture is checked against the assembled hall, not just its own
# punched sheet. Short rays avoid the opposite side of the circular building.
depsgraph=bpy.context.evaluated_depsgraph_get()
for aperture in manifest['windowCentres']:
 angle=aperture['angle'];u=aperture['u'];z=aperture['z']
 radial=Vector((math.cos(angle),math.sin(angle),0))
 tangent=Vector((-math.sin(angle),math.cos(angle),0))
 origin=radial*3.62+tangent*u+Vector((0,0,z))
 hit,_,_,_,_,_=bpy.context.scene.ray_cast(depsgraph,origin,-radial,distance=.68)
 assert not hit,('assembled window obstructed',aperture)
assert len(manifest['windowCentres'])==44
assert manifest['bayTypes']=={'mainEntrance':4,'secondaryWindow':8,'wallWindow':12}
assert sum(o.name.startswith('hall main ') and 'folded red door leaf' in o.name for o in objects)==8
tile_objects=[o for o in objects if 'layered folded roof tile' in o.name]
assert len(tile_objects)==324
for o in tile_objects:
 assert sum(p.material_index==1 and p.normal.z<-.65 for p in o.data.polygons)==2,o.name
 assert sum(p.material_index==5 for p in o.data.polygons)==6,o.name

for i in range(4):
 slot=bpy.data.objects[f'hall slotted connector {i}']
 tab=bpy.data.objects[f'hall folded connector tab {i}']
 a=(-math.pi/2,0,math.pi/2,math.pi)[i]
 origin=Vector((3.43*math.cos(a),3.43*math.sin(a),3.42))
 hit,_,_,_=slot.ray_cast(origin,Vector((0,0,-1)),distance=.4)
 assert not hit,('connector slot capped',i)
 front=[p for p in tab.data.polygons if p.material_index==4]
 assert len(front)==2 and front[0].normal.dot(front[1].normal)<.9,i
 zs=[v.co.z for v in tab.data.vertices]
 assert min(zs)<3.25<max(zs),('tongue does not cross slot plane',i)
 assert float(slot['slotWidthMetres'])>float(tab['tongueWidthMetres']),i
 assert float(slot['slotDepthMetres'])>.025,i

roof_counts={}
for name in ('roofLower','roofMiddle','roofUpper'):
 sectors=[o for o in objects if o.name.startswith(name+' folded sector ')]
 assert len(sectors)==36,name
 angles=sorted(float(o['mountainAngleRadians']) for o in sectors)
 pitches=[(angles[(i+1)%36]-angles[i])%(2*math.pi) for i in range(36)]
 assert max(abs(p-2*math.pi/36) for p in pitches)<1e-5,name
 roof_counts[name]=len(sectors)

tiers=[o for o in objects if o.name.startswith('podium tier ') and ' card ' in o.name]
assert len(tiers)==12
for o in tiers:
 assert all(p.material_index==0 for p in o.data.polygons if p.normal.z>.9),o.name
print(json.dumps({'glbBytes':len(data),'glbSha256':manifest['files']['temple_v2_2.glb'],
 'modelTriangles':triangles,'exportMeshes':len(gltf['meshes']),
 'materials':len(gltf['materials']),'embeddedImages':len(gltf['images']),
 'sourceMeshes':len(objects),'assembledWindowRays':44,'connectorSlots':4,
 'roofTileBackFacesBlue':648,'roofTileCoreFacesWarmGrey':1944,
 'closedManifold':True,'roofSectors':roof_counts,
 'actualSeamInspection':'Run temple_v2_1/seams.py against source and round-tripped GLB',
 'groupBoundsGltfYUp':group_bounds},indent=2))
