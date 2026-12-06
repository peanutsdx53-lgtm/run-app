"""Zero unreviewed app differences: compare the candidate to main, not to another test branch."""
import json, sys
from pathlib import Path

base = sys.argv[1]
changed = {p for p in Path('evidence/app-path-delta').read_text().split('\0') if p}
manifest = json.loads(Path('evidence/manifest.json').read_text())
if changed:
    approved_scope = json.loads(Path('verification/candidate-app-delta.json').read_text())
    assert approved_scope['base'] == base, 'main advanced; refresh the candidate baseline'
    expected = approved_scope['sha256']
    assert changed == set(expected), (changed, list(expected))
    assert all(manifest.get(p) == digest for p, digest in expected.items()), 'candidate bytes changed'
print(f'Application delta vs main {base}: {sorted(changed)}')
