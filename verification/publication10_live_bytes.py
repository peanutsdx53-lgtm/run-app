"""Read-only published-byte check, with exact Git product manifest. No user data."""
import argparse,concurrent.futures,hashlib,json,time,urllib.request,urllib.parse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--manifest',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
base='https://peanutsdx53-lgtm.github.io/run-app/'
def check_bytes(b,expected):return hashlib.sha256(b).hexdigest()==expected
spec={}
for line in a.manifest.read_text().splitlines():
 mode,sha,path=line.split('\t');b=(a.product/path).read_bytes();assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==sha
 assert not path.startswith(('.github/','verification/'));spec[path]=hashlib.sha256(b).hexdigest()
assert len(spec)==236
assert set(spec)=={x.relative_to(a.product).as_posix() for x in a.product.rglob('*') if x.is_file()}
assert check_bytes(b'abc',hashlib.sha256(b'abc').hexdigest()) and not check_bytes(b'abd',hashlib.sha256(b'abc').hexdigest())
def check(path):
 try:
  req=urllib.request.Request(base+urllib.parse.quote(path),headers={'Cache-Control':'no-cache','Accept-Encoding':'identity','User-Agent':'RunLoad-publication-integrity-check'})
  with urllib.request.urlopen(req,timeout=20) as r:
   b=r.read();url=r.geturl();status=r.status
  return {'match':status==200 and url==base+urllib.parse.quote(path) and check_bytes(b,spec[path]),'status':status,'sha256':hashlib.sha256(b).hexdigest()}
 except Exception as e:return {'match':False,'error':str(e)}
results={};deadline=time.monotonic()+180
while True:
 pending=[path for path in spec if not results.get(path,{}).get('match')]
 with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
  for path,result in zip(pending,ex.map(check,pending)):results[path]=result
 matched=sum(x['match'] for x in results.values());report={'expected':236,'matched':matched,'files':results,'passed':matched==236}
 (a.out/'deployed-bytes.json').write_text(json.dumps(report,indent=2));print('published bytes',matched,'/236',flush=True)
 if matched==236:break
 if time.monotonic()>deadline:raise AssertionError({k:v for k,v in results.items() if not v['match']})
 time.sleep(5)
