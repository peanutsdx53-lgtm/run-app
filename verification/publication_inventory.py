"""Enforce explicit publication and verification-only file inventories."""
import json, subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
spec=json.loads((root/'verification/publication_inventory.json').read_text())
pub=spec['product']; check=spec['verification_only']
assert len(pub)==len(set(pub)) and len(check)==len(set(check))
assert not set(pub)&set(check)
assert all(not p.startswith(('.github/','verification/')) for p in pub)
assert all(p.startswith(('.github/','verification/')) for p in check)
actual=set(subprocess.check_output(['git','ls-files','-z'],cwd=root).decode().rstrip('\0').split('\0'))
expected=set(pub+check)
missing=sorted(expected-actual); unexpected=sorted(actual-expected)
result={'product_paths':len(pub),'verification_only_paths':len(check),'missing':missing,'unexpected':unexpected,'scope':'tracked path allowlist, not content or publication acceptance'}
print(json.dumps(result,indent=2))
raise SystemExit(bool(missing or unexpected))
