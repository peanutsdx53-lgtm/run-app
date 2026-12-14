"""Check archived stage 21 outputs and simulate the publication file set, read only."""
import hashlib,json,subprocess,zipfile,sys,io
from pathlib import Path
from PIL import Image
spec=json.loads(Path('verification/rc12_evidence.json').read_text())
root=Path(sys.argv[1])
out=Path('audit')
out.mkdir(exist_ok=True)
def sha(raw):
 return hashlib.sha256(raw).hexdigest()
def git(*args):
 return subprocess.check_output(['git',*args]).decode().strip()
def tree(ref):
 rows=git('ls-tree','-r',ref).splitlines()
 return {p:(meta.split()[0],meta.split()[2]) for meta,p in (r.split('\t',1) for r in rows)}
def product(t):
 return {p:v for p,v in t.items() if not p.startswith(('verification/','.github/'))}
def manifest(raw):
 rows=[s.split('\t') for s in raw.splitlines()]
 assert len(rows)==236
 return {p:(mode,blob) for mode,blob,p in rows}
target=manifest(Path('verification/rc12_manifest.tsv').read_text())
assert len(target)==236
base=tree(spec['base'])
prior=tree(spec['verification_base'])
current=tree('HEAD')
assert set(base)==set(target) and product(prior)==product(current)
assert set(product(current))==set(base)
delta=sorted(p for p in base if base[p]!=target[p])
assert len(delta)==31
assert sorted(p for p in base if base[p]!=current[p])==['index.html','sw.js','ui/visualMaterial.css']
candidate=base.copy()
for name in delta:candidate[name]=target[name]
assert candidate==target
proposed=current.copy()
proposed.update(target)
assert product(proposed)==candidate
assert all(proposed[p]==current[p] for p in current if p not in target)
print('Dry run: identical',len(candidate),'product paths, changes',len(delta),'retained verification-only',len(current)-236)
(out/'delta.tsv').write_text('path\tmain\tcandidate\n'+''.join(f'{p}\t{base[p][1]}\t{candidate[p][1]}\n' for p in delta))
print('Changed paths',delta)
def tree_hash(paths):
 entries={}
 for key,(mode,oid) in paths.items():
  name,sep,tail=key.partition('/')
  if sep:entries.setdefault(name,{}).update({tail:(mode,oid)})
  else:entries[name]=(mode,oid)
 data=b''
 for name,entry in sorted(entries.items(),key=lambda e:(e[0]+('/' if type(e[1]) is dict else '')).encode()):
  mode,oid=('40000',tree_hash(entry)) if type(entry) is dict else entry
  data+=(mode+' '+name).encode()+b'\0'+bytes.fromhex(oid)
 return hashlib.sha1(b'tree '+str(len(data)).encode()+b'\0'+data).hexdigest()
assert tree_hash(base)==git('rev-parse',spec['base']+'^{tree}')
assert tree_hash(current)==git('rev-parse','HEAD^{tree}')
assert tree_hash(candidate)==spec['tree']
print('Candidate tree',tree_hash(candidate),'projected verification tree',tree_hash(proposed))
summary=[]
for entry in spec['runs']:
 run=root/str(entry['id'])
 assert sorted(p.name for p in run.iterdir())==sorted(entry['artifacts'])
 for name,expected in sorted(entry['artifacts'].items()):
  folder=run/name
  if name=='RunLoad-RC12-product':
   archive=folder/'RunLoad-RC12.zip'
   assert sha(archive.read_bytes())==spec['zip']
   with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    paths=[i.filename for i in z.infolist() if not i.is_dir()]
    assert sorted(paths)==sorted(candidate)
    for p in paths:
     b=z.read(p)
     assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==candidate[p][1],p
   print('Verified archive hash, CRC and all 236 blobs',spec['zip'])
   continue
  idx=folder/'hashes.txt'
  assert sha(idx.read_bytes())==expected['index'],name
  files={}
  for row in idx.read_text().splitlines():
   digest,filename=row.split('  ',1)
   assert filename.startswith('./') and '..' not in Path(filename).parts
   assert filename[2:] not in files
   files[filename[2:]]=digest
  assert set(files)=={str(p.relative_to(folder)) for p in folder.rglob('*') if p.is_file() and p!=idx},name
  counts={'files':len(files),'png':0,'json':0,'native':0,'fallback':0}
  for filename,digest in files.items():
   raw=(folder/filename).read_bytes()
   assert sha(raw)==digest,(name,filename)
   if filename.endswith('.png'):
    with Image.open(io.BytesIO(raw)) as image:
     assert min(image.size)>0 and image.format=='PNG'
     image.verify()
    counts['png']+=1
   if filename.endswith('.json'):
    # These three original Node suites use one JSON object per console.log.
    expected_lines={'legacy-cleanup.json':2,'rc1-context-only.json':5,'resource-compatibility.json':7}
    if name=='rc12-regress-static' and filename in expected_lines:
     report=[json.loads(line) for line in raw.splitlines()]
     assert len(report)==expected_lines[filename],(filename,len(report))
     assert all(isinstance(v,dict) and v.get('passed') is not False for v in report)
     assert any(v.get('passed') is True for v in report)
     print('JSON Lines',filename,len(report))
    else:
     try:report=json.loads(raw)
     except ValueError as e:raise ValueError((name,filename,str(e))) from e
    counts['json']+=1
    if type(report) is dict:
     assert report.get('passed') is not False,(name,filename)
     for signal in report.get('foreground',[]) if isinstance(report.get('foreground'),list) else []:
      if type(signal) is dict and 'trusted' in signal:counts['native' if signal['trusted'] else 'fallback']+=1
  assert (folder/'verification-commit.txt').read_text().strip()==entry['commit']
  assert (folder/'rc12-tree.txt').read_text().strip()==spec['tree']
  assert manifest((folder/'rc12_manifest.tsv').read_text())==target
  summary.append(dict(artifact=name,**counts))
  print(name,counts,flush=True)
assert len(summary)==31
totals={k:sum(x[k] for x in summary) for k in counts}
print('Verified evidence',len(summary),totals)
(out/'verified.json').write_text(json.dumps({'product_tree':tree_hash(candidate),'projected_verification_tree':tree_hash(proposed),'totals':totals,'results':summary},indent=2))
