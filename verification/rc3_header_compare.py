"""Compare RC2/RC3 on the same runner. Explicitly verify unchanged headers and correction."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageChops
p=argparse.ArgumentParser();p.add_argument('--evidence',type=Path,required=True);a=p.parse_args()
d=a.evidence
b=json.loads((d/'baseline/report.json').read_text());c=json.loads((d/'candidate/report.json').read_text())
rows=[]
for x,y in zip(b['cases'],c['cases'],strict=True):
 assert x['label']==y['label'] and x['passed'] and y['passed']
 label=x['label'];u=x['header'];v=y['header'];target=b['lang']=='en' and label=='root200'
 im=Image.open(d/'baseline'/f'{label}-header.png').convert('RGB')
 jm=Image.open(d/'candidate'/f'{label}-header.png').convert('RGB')
 identical=im.size==jm.size and ImageChops.difference(im,jm).getbbox() is None
 ok=(u['font']==v['font'] and u['text']==v['text'] and u['back']['h']==v['back']['h'] and u['help']['h']==v['help']['h'] and
     x['outputs']==y['outputs'] and x['learn']==y['learn'] and not v['overlap'] and
     ((u['lines']>1 and v['lines']==1 and v['title']['y']>=max(v['back']['bottom'],v['help']['bottom'])-.5) if target else
      (u['lines']==v['lines'] and identical)))
 row=dict(label=label,target=target,oldLines=u['lines'],newLines=v['lines'],oldFont=u['font'],newFont=v['font'],headerPixelsIdentical=identical,ok=ok)
 rows.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
(d/'comparison.json').write_text(json.dumps(rows,indent=2))
assert all(x['ok'] for x in rows),rows
