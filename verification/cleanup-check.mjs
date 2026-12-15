import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import http from 'node:http';
import vm from 'node:vm';
const [before,after,toolRoot]=process.argv.slice(2);
const require=createRequire(path.join(toolRoot,'package.json'));
const {parse}=require('acorn');
const {chromium}=require('playwright');
const git=(root,args)=>execFileSync('git',['-C',root,...args],{encoding:'utf8'}).trim();
const read=(root,p)=>fs.readFileSync(path.join(root,p),'utf8');
const files=git(before,['ls-files']).split('\n');
assert.equal(files.length,236);
assert.deepEqual(git(after,['ls-files']).split('\n'),files);
const changes=git(after,['diff','--name-status','HEAD^','HEAD']).split('\n').map(x=>x.split('\t'));
assert.equal(changes.length,35);assert.ok(changes.every(([s])=>s==='M'));
const paths=changes.map(x=>x[1]);
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const removeDecl=new Map([['ui/annotationEditor.js','groupOptions'],['ui/historyExperience.js','humanDate']]);
let js=0,css=0,removed=0,dups=0;
function normalized(node,file,old){
 if(Array.isArray(node))return node.filter(n=>{
  if(old&&n?.type==='VariableDeclaration'&&removeDecl.has(file)&&n.declarations.length===1&&n.declarations[0].id.name===removeDecl.get(file)){removed++;return false}return true
 }).map(n=>normalized(n,file,old));
 if(!node||typeof node!=='object')return node;
 if(node.type==='TemplateElement')return {type:node.type,tail:node.tail,value:{raw:strip(node.value.raw),cooked:node.value.cooked==null?null:strip(node.value.cooked)}};
 let obj=node;
 if(old&&file==='ui/englishSharingCopy.js'&&node.type==='ObjectExpression'){
  const seen=new Map(),props=[];
  for(const p of node.properties){const k=p.key?.value;if(['1回の運動','一定期間'].includes(k)&&seen.has(k)){assert.equal(p.value.value,seen.get(k));dups++;continue}if(['1回の運動','一定期間'].includes(k))seen.set(k,p.value.value);props.push(p)}
  obj={...node,properties:props}
 }
 const result={};
 for(const [k,v] of Object.entries(obj)){
  if(['start','end','loc','range','raw'].includes(k))continue;
  result[k]=k==='value'&&node.type==='Literal'&&typeof v==='string'?strip(v):normalized(v,file,old)
 }
 return result
}
for(const p of paths){
 const a=read(before,p),b=read(after,p);
 if(p.endsWith('.css')){assert.equal(strip(a),strip(b),p);css++;continue}
 assert.ok(p.endsWith('.js'),p);
 for(const src of [a,b]){const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:src,encoding:'utf8'});assert.equal(r.status,0,p+': '+r.stderr)}
 assert.deepEqual(normalized(parse(a,{ecmaVersion:'latest',sourceType:'module'}),p,true),normalized(parse(b,{ecmaVersion:'latest',sourceType:'module'}),p,false),p);js++
}
assert.equal(js,19);assert.equal(css,16);assert.equal(removed,2);assert.equal(dups,2);
const count=(root,name)=>files.filter(p=>p.endsWith('.js')).reduce((n,p)=>n+[...read(root,p).matchAll(new RegExp('\\b'+name+'\\b','g'))].length,0);
for(const k of removeDecl.values()){assert.equal(count(before,k),1,k);assert.equal(count(after,k),0,k)}
const mod=(root,p)=>import(pathToFileURL(path.join(root,p)).href);
for(const [file,key] of [['ui/englishSharingCopy.js','ENGLISH_SHARING_COPY'],['ui/englishUi.js','ENGLISH_UI_TEXT']]){
 const a=(await mod(before,file))[key],b=(await mod(after,file))[key];
 assert.deepEqual(Object.entries(a),Object.entries(b),key);
 assert.equal(a['1回の運動'],b['1回の運動']);assert.equal(a['一定期間'],b['一定期間']);
 console.log('Dictionary entries identical:',key,Object.keys(a).length)
}
const H1=await mod(before,'ui/historyExperience.js'),H2=await mod(after,'ui/historyExperience.js');
const sample={id:'verification-record',type:'run',date:'2026-12-15',sourceType:'MANUAL',activityGait:'RUNNING',distanceKm:5,durationSeconds:1800,rofBefore:1,rofAfter:3};
for(const language of ['ja','en'])for(const records of [[],[sample]]){
 const opts={connected:true,reportLanguage:language},u={...H1.createHistoryUi(),month:'2026-12'};
 assert.equal(strip(H1.renderHistory({...u},records,opts)),strip(H2.renderHistory({...u},records,opts)),'history '+language)
}
function swContract(root){
 const context=vm.createContext({URL,Request,Response,self:{location:new URL('https://example.test/run-app/sw.js'),addEventListener(){}},caches:{}});
 vm.runInContext(read(root,'sw.js'),context);
 return JSON.parse(vm.runInContext('JSON.stringify({release:RELEASE,cache:CACHE,aliases:[...assetAliases],keys:cacheKeys})',context))
}
const s1=swContract(before),s2=swContract(after);assert.deepEqual(s1,s2);assert.equal(s2.aliases.length,3858);assert.equal(s2.keys.length,233);
console.log('PASS: fixed 236 paths; 19 JS syntax/AST; 16 CSS; two private definitions; two repeated keys; four history render comparisons; 3858 aliases and 233 keys identical.');
let root=before;
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{
  const u=new URL(req.url,'http://localhost');
  if(!u.pathname.startsWith('/run-app/')){res.writeHead(404);res.end();return}
  const rel=decodeURIComponent(u.pathname.slice('/run-app/'.length))||'index.html';
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('missing');
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/run-app/';
const expected=root=>Object.fromEntries(paths.filter(p=>p!=='sw.js').map(p=>[p,createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex')]));
let browser;
try{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const waitCache=async expected=>{
  await page.waitForFunction(async exp=>{
   const k=(await caches.keys()).find(k=>k.startsWith('running-app-ui-shell-'));if(!k)return false;
   const c=await caches.open(k),keys=await c.keys();if(keys.length!==233)return false;
   for(const [p,h] of Object.entries(exp)){
    const req=keys.find(r=>new URL(r.url).pathname==='/run-app/'+p);if(!req)return false;
    const res=await c.match(req);if(!res)return false;
    const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await res.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
    if(actual!==h)return false
   }
   return true
  },expected,{timeout:60000})
 };
 await page.goto(url,{waitUntil:'load'});
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:60000});
 await waitCache(expected(before));
 await page.evaluate(()=>{window.cleanupControllerChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.cleanupControllerChanges++)});
 root=after;
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();if(!r)throw Error('registration missing');await r.update()});
 await waitCache(expected(after));
 await page.waitForFunction(()=>window.cleanupControllerChanges>0,null,{timeout:60000});
 await context.setOffline(true);
 const response=await page.reload({waitUntil:'load'});assert.equal(response.status(),200);
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null&&document.querySelector('#app')?.childElementCount>0,null,{timeout:30000});
 await waitCache(expected(after));
 assert.deepEqual(errors,[],'browser page errors');
 console.log('PASS: actual Chromium installed RC29, updated to cleanup, verified changed cached resources, reloaded offline, no page errors.');
 await context.close();
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
