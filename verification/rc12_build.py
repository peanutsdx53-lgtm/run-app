"""Apply only in an isolated, clean checkout reconstructed from RC11."""
from pathlib import Path
import subprocess,sys
def git(*args):
 return subprocess.check_output(['git',*args]).decode().strip()
assert git('write-tree')=='d12b79729ceb7cd74657fbcb9d43aa299999aee6'
# Reconstructed trees are fully staged in a repository without a HEAD commit.
assert git('diff','--name-only')==''
assert git('ls-files','--others')==''
out=Path(sys.argv[1])
def change(path,a,b,count=1):
 f=Path(path)
 data=f.read_text()
 if data.count(a)!=count and path=='ui/annotationEditor.js':
  print([line.strip()[:200] for line in data.splitlines() if 'originalFieldValue' in line])
 assert data.count(a)==count,(path,a,data.count(a),count)
 f.write_text(data.replace(a,b))
change('ui/annotationEditorCore.js','originalFieldValue(ref,parent,field){',"originalFieldValue(ref,parent,field,language='ja'){")
change('ui/annotationEditorCore.js',"String(x)+' / 10（本人申告）'", "String(x)+(gpsv2&&language==='en'?' / 10 (self-reported)':' / 10（本人申告）')")
change('ui/annotationEditor.js','originalFieldValue(ref,parent,state.fieldKey)',"originalFieldValue(ref,parent,state.fieldKey,english?'en':'ja')")
change('index.html','20261215.rc11','20261215.rc12',21)
change('sw.js','const RELEASE="20261215.rc11";','const RELEASE="20261215.rc12";')
change('sw.js','"20261214.rc10"])ASSETS.push','"20261214.rc10","20261215.rc11"])ASSETS.push')
paths=['index.html','sw.js','ui/annotationEditor.js','ui/annotationEditorCore.js']
assert git('diff','--name-only').splitlines()==paths
git('diff','--check')
(out/'rc12.patch').write_bytes(subprocess.check_output(['git','diff','--binary']))
git('add','-u')
tree=git('write-tree')
print('RC12_TREE',tree)
(out/'rc12-tree.txt').write_text(tree+'\n')
rows=[]
for row in git('ls-files','-s').splitlines():
 head,name=row.split('\t')
 mode,sha,stage=head.split()
 assert stage=='0' and mode=='100644'
 rows.append('\t'.join([mode,sha,name]))
 if name in paths:print('RC12_BLOB',sha,name)
assert len(rows)==236
(out/'rc12_manifest.tsv').write_text('\n'.join(rows)+'\n')
