"""Pure standard-library GLB and manifest check for the R1 craft coupons."""
import hashlib,json,struct
from pathlib import Path
root=Path(__file__).resolve().parents[5]
assets=root/'src/p23/assets/craft-samples'
manifest=json.loads((assets/'manifest.json').read_text())
for name,expected in manifest['files'].items():
 assert hashlib.sha256((assets/name).read_bytes()).hexdigest()==expected,name
raw=(assets/'craft_samples_v1.glb').read_bytes()
assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
n=struct.unpack_from('<I',raw,12)[0];doc=json.loads(raw[20:20+n])
names={x['name']:x for x in doc['nodes']}
assert all(names[x].get('children') for x in manifest['nodes'])
assert len(doc.get('images',[]))==1 and len(doc.get('textures',[]))>=1
assert len(raw)<=5*1024*1024
assert (assets/manifest['fibreTexture']).read_bytes()[16:24]==struct.pack('>II',256,512)
tri=0;uv=0
for m in doc['meshes']:
 for p in m['primitives']:
  a=p['attributes'];assert 'POSITION' in a and 'NORMAL' in a and 'TEXCOORD_0' in a
  uv+=doc['accessors'][a['TEXCOORD_0']]['count']
  tri+=doc['accessors'][p['indices']]['count']//3
for m in doc['materials']:
 p=m['pbrMetallicRoughness'];assert p.get('metallicFactor',1)==0
 assert p.get('roughnessFactor',1)>=.95 and 'baseColorTexture' in p
print(json.dumps({'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),
 'roots':manifest['nodes'],'meshes':len(doc['meshes']),'materials':len(doc['materials']),
 'triangles':tri,'uvSamples':uv,'images':len(doc['images']),'texturePixels':[256,512]},indent=2))
