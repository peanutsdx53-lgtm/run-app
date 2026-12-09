"""Report candidate wording (not automatic violations) and literal local dependencies."""
import argparse,json,re,subprocess,unicodedata
from pathlib import Path
from urllib.parse import unquote,urlsplit
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path('.'));p.add_argument('--out',type=Path,required=True);a=p.parse_args()
root=a.root.resolve(); a.out.mkdir(parents=True,exist_ok=True)
rules={
'W01':r'(?i)run[ -]?load',
'W02':r'(?i)ChatGPT|OpenAI|\bGPT\b|Codex|Claude|AI.generated|AI生成|生成AI|プロンプト',
'W03':r'(?i)\b(?:TODO|FIXME|debug|mock|placeholder|dummy|candidate|temporary|preview|prototype|chat|v[1-4])\b|仮|テスト|作業|旧|工程番号',
'W04':r'(?i)傷害リスク|injury risk|diagnos(?:is|e)|\b(?:safe|unsafe)\b|危険度|診断|組織負荷|tissue load|measured load|安全判定',
'W05':r'(?i)自己理解向上|improves self.understanding|prevent injury|継続率|recovery score|疲労判定|原因|おすすめ|recommendation',
'W06':r'(?i)負荷スコア|risk score|\b(?:normal|reference|load|100|ranking)\b|ランキング',
'W07':r'(?i)表示例を見る|\bF21\b|\bS18\b|条件変更シミュレーション|simulation|GPX仮表示|旧学習|復習|旧20記事|28テーマ|category/topic',
'W08':r'(?i)\b(?:private|mail|token|secret|password)\b|ROF_scale_re|API key|個人情報',
'W09':r'(?i)探求|探究|ランファイル|記録ファイル|exploration|\blearn\b|\blesson\b'}
rules={k:re.compile(v) for k,v in rules.items()}
files=[f for f in sorted(root.rglob('*')) if f.is_file() and f.relative_to(root).parts[0] not in ('.git','.github','verification','node_modules','evidence')]
text_ext={'.js','.css','.html','.svg','.json','.webmanifest','.md'}
hits=[];edges=[];errors=[];text_count=0;js_count=0
def ref(f,s,line,kind):
 if not s.startswith(('./','../')) or any(c in s for c in '${}'):return
 target=(f.parent/unquote(urlsplit(s).path)).resolve()
 ok=target.is_relative_to(root) and (target.is_file() or (target.is_dir() and (target/'index.html').is_file()))
 edges.append({'path':str(f.relative_to(root)),'line':line,'kind':kind,'ref':s,'exists':ok})
 if not ok:errors.append(edges[-1])
for f in files:
 rel=str(f.relative_to(root))
 for k,rx in rules.items():
  if rx.search(unicodedata.normalize('NFKC',rel)):hits.append({'path':rel,'line':0,'rule':k,'count':1})
 if f.suffix not in text_ext:continue
 text_count+=1;s=f.read_text(encoding='utf-8')
 if f.suffix=='.js':
  js_count+=1
  proc=subprocess.run(['node','--input-type=module','--check'],input=s,text=True,capture_output=True)
  if proc.returncode:errors.append({'path':rel,'kind':'syntax','error':proc.stderr[:500]})
 for k,rx in rules.items():
  for i,l in enumerate(s.splitlines(),1):
   matches=list(rx.finditer(unicodedata.normalize('NFKC',l)))
   if matches:hits.append({'path':rel,'line':i,'rule':k,'count':len(matches)})
 if f.suffix=='.js':
  for m in re.finditer(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"](\.{1,2}/[^'"\n]+)['"]""",s):ref(f,m[1],s.count('\n',0,m.start())+1,'module-literal')
 if f.suffix=='.html':
  for m in re.finditer(r"""\b(?:src|href)=["'](\.{1,2}/[^"'\n]+)["']""",s):ref(f,m[1],s.count('\n',0,m.start())+1,'html-literal')
 if f.suffix=='.css':
  for m in re.finditer(r"""url\(\s*["']?(\.{1,2}/[^"'\)\s]+)""",s):ref(f,m[1],s.count('\n',0,m.start())+1,'css-literal')
summary={'files':len(files),'text_files':text_count,'js_files':js_count,'literal_edges':len(edges),'structural_errors':len(errors),'word_candidate_locations':len(hits),'word_violations':'NOT_ADJUDICATED','limitations':'Literal references only; generated URLs, image text, context review and secrets inspection require later audits. No matched secret text stored.'}
for name,data in [('static-summary',summary),('word-candidates',hits),('literal-edges',edges),('static-errors',errors)]: (a.out/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
print(json.dumps(summary,ensure_ascii=False));raise SystemExit(bool(errors))
