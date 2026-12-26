"""Verify the P23 asset tree against a locked commit and emit a SHA256 inventory.

Usage: python3 freeze_manifest.py COMMIT REFERENCE_ROOT OUTPUT_JSON [REFERENCE_ZIP]
The supplied reference root is the extracted user-provided Art Direction V2 ZIP.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]
commit, reference_root_arg, output_arg = sys.argv[1:4]
reference_root = Path(reference_root_arg)
output = Path(output_arg)
reference_zip = Path(sys.argv[4]) if len(sys.argv) > 4 else None

def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT)

def sha(data):
    return hashlib.sha256(data).hexdigest()

paths = git('ls-tree', '-r', '--name-only', commit).decode().splitlines()
paths = [path for path in paths if path.startswith(('src/p23/', 'tools/art/blender/p23/'))
         or (path.startswith('p23-') and path.endswith('.html'))]
tracked = []
for path in paths:
    source = git('show', f'{commit}:{path}')
    actual = (ROOT / path).read_bytes()
    assert actual == source, f'Frozen Git path changed: {path}'
    tracked.append({'path': path, 'bytes': len(source), 'sha256': sha(source),
                    'sourceCommit': commit, 'origin': 'CraftTravel original procedural work',
                    'license': 'Original CraftTravel procedural work'})

art_manifest = json.loads((reference_root / 'manifest.json').read_text())
references = []
for item in art_manifest:
    for variant, extension in (('original', 'png'), ('light', 'jpg')):
        path = reference_root / variant / f"{item['id']}.{extension}"
        data = path.read_bytes()
        assert sha(data) == item[f'{variant}_sha256'], str(path)
        assert len(data) == item[f'{variant}_bytes'], str(path)
        references.append({'path': f"{variant}/{item['id']}.{extension}",
                           'bytes': len(data), 'sha256': sha(data),
                           'origin': 'user-provided Art Direction V2 reference ZIP',
                           'license': 'User-provided reference; redistribution rights not asserted'})

for version in ('temple-v2', 'temple-v2-1', 'temple-v2-2'):
    stem = version.replace('-', '_')
    folder = ROOT / 'src/p23/assets' / version
    manifest = json.loads((folder / f'{stem}_manifest.json').read_text())
    for name, expected in manifest['files'].items():
        assert sha((folder / name).read_bytes()) == expected, f'{version}/{name}'
    assert sha((ROOT / manifest['atlasSource']).read_bytes()) == manifest['atlasSha256']

assert len(references) == 12
result = {'frozenCommit': commit, 'blenderVersion': '5.3.1',
          'gitTrackedP23FileCount': len(tracked), 'referenceCount': len(references),
          'source': 'Git tree bytes and user-provided Art Direction V2 manifest',
          'files': tracked, 'references': references,
          'manifestCrossCheck': ['temple-v2', 'temple-v2-1', 'temple-v2-2']}
if reference_zip:
    result['referenceArchive'] = {'name': reference_zip.name,
                                  'bytes': reference_zip.stat().st_size,
                                  'sha256': sha(reference_zip.read_bytes()),
                                  'origin': 'user-provided Art Direction V2 ZIP',
                                  'license': 'User-provided reference; redistribution rights not asserted'}
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'gitTrackedP23FileCount': len(tracked), 'referenceCount': len(references),
                  'manifestCrossCheck': result['manifestCrossCheck']}))
