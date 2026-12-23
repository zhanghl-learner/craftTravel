"""Validate the P23-A1 GLB contract without a runtime dependency.
Usage: python3 tools/art/blender/p23/inspect_glb.py [output-report.json]
"""
import hashlib, json, math, struct, sys
from pathlib import Path

root=Path(__file__).resolve().parents[4]
path=root/'src/p23/assets/landmark/temple_paper_v1.glb'
raw=path.read_bytes()
assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
chunk=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+chunk])
names={n['name']:n for n in doc['nodes']}
required=('base','hall','roofLower','roofMiddle','roofUpper','finial')
assert all(x in names and names[x].get('children') for x in required)
assert len(raw)<=5*1024*1024
assert not doc.get('images') and not doc.get('textures')
assert not doc.get('extensionsRequired')
triangles=0
positions=[]
normal_count=0
uv_count=0
for mesh in doc['meshes']:
    for p in mesh['primitives']:
        assert p.get('mode',4)==4
        attrs=p['attributes']
        assert 'POSITION' in attrs and 'NORMAL' in attrs
        a=doc['accessors'][attrs['POSITION']]
        assert a['count']>0 and all(math.isfinite(v) for v in a['min']+a['max'])
        assert all(a['min'][i]<=a['max'][i] for i in range(3))
        positions.append((a['min'],a['max']))
        normal_count+=doc['accessors'][attrs['NORMAL']]['count']
        if 'TEXCOORD_0' in attrs:
            uv_count+=doc['accessors'][attrs['TEXCOORD_0']]['count']
        triangles+=(doc['accessors'][p['indices']]['count'] if 'indices' in p else a['count'])//3
for m in doc['materials']:
    p=m['pbrMetallicRoughness']
    assert p.get('metallicFactor',1)==0
    assert p.get('roughnessFactor',1)>=.9
    assert 'baseColorTexture' not in p
report={
    'asset':str(path.relative_to(root)),
    'sha256':hashlib.sha256(raw).hexdigest(),
    'bytes':len(raw),
    'nodes':len(doc['nodes']),
    'rootGroups':list(required),
    'meshes':len(doc['meshes']),
    'materials':len(doc['materials']),
    'triangles':triangles,
    'normalSamples':normal_count,
    'uvSamples':uv_count,
    'textureCount':len(doc.get('textures',[])),
    'accessorLocalBoundsBeforeNodeTransforms':[min(x[0][i] for x in positions) for i in range(3)]+[max(x[1][i] for x in positions) for i in range(3)],
    'externalRuntimeResources':False,
}
assert triangles<=100_000
serialized=json.dumps(report,indent=2)
if len(sys.argv)>1: Path(sys.argv[1]).write_text(serialized+'\n')
print(serialized)
