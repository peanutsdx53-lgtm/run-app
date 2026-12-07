"""Export exact tracked app bytes from the checked-out commit; exclude verification code."""
import hashlib, json, re, subprocess, sys
from pathlib import Path, PurePosixPath

dest = Path(sys.argv[1])
assert not dest.exists(), dest
out = Path(sys.argv[2])
raw = subprocess.check_output(['git', 'ls-tree', '-r', '-z', 'HEAD'])
manifest = {}
for entry in raw.split(b'\0'):
    if not entry:
        continue
    meta, name = entry.split(b'\t', 1)
    name = name.decode('utf-8')
    if name.startswith(('.github/', 'verification/')):
        continue
    mode, kind, oid = meta.decode().split()
    assert kind == 'blob' and mode in ('100644', '100755'), (name, kind, mode)
    path = PurePosixPath(name)
    assert not path.is_absolute() and '..' not in path.parts
    content = subprocess.check_output(['git', 'cat-file', 'blob', oid])
    file = dest / path
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_bytes(content)
    manifest[name] = hashlib.sha256(content).hexdigest()
assert {'index.html', 'sw.js', '.nojekyll'} <= manifest.keys()
pwa = re.findall(r'<script\b[^>]*\bsrc="\./pwa\.js\?v=([A-Za-z0-9._-]+)"', (dest/'index.html').read_text())
worker = re.findall(r'^const RELEASE="([A-Za-z0-9._-]+)";$', (dest/'sw.js').read_text(), re.M)
assert len(pwa) == 1 and pwa == worker, (pwa, worker)
evidence = Path('evidence')
evidence.mkdir(exist_ok=True)
(evidence/'manifest.json').write_text(json.dumps(manifest, sort_keys=True, indent=2)+'\n')
sha = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
(evidence/'checkout.json').write_text(json.dumps({'sha': sha, 'release': pwa[0], 'files': len(manifest)}, indent=2)+'\n')
with out.open('a') as f:
    f.write(f'release={pwa[0]}\nfile_count={len(manifest)}\n')
print(f'Verified {sha}: {len(manifest)} tracked app files, release {pwa[0]}')
