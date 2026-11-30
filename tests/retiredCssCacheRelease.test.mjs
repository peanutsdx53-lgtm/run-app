import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('retired CSS release activates a fresh cache, keeps unrelated caches and matches page release',async()=>{
 const source=read('sw.js'),html=read('index.html');
 const release='20261130-inquiry-namespace-v1',current='running-app-ui-shell-'+release,previous='runload-ui-next-shell-20261128-previous';
 assert.equal(source.match(/const CACHE="([^"]+)"/)[1],current);
 assert.match(html,new RegExp('pwa\\.js\\?v='+release+'"'));
 assert.doesNotMatch(html,/(?:interpretationExperience|resultExperience)\\.css/);
 const handlers=new Map(),stores=new Map([[previous,new Set(['https://example.test/run-app/index.html','https://example.test/run-app/ui/interpretationExperience.css','https://example.test/run-app/ui/resultExperience.css'])],['unrelated-cache',new Set()],['runload-ui-next-shell-other-app',new Set(['https://example.test/other/index.html'])]]);
 let claimed=false,skipped=false;
 const caches={keys:async()=>[...stores.keys()],delete:async key=>stores.delete(key),open:async key=>{
  if(!stores.has(key))stores.set(key,new Set());
  return {keys:async()=>[...stores.get(key)].map(url=>({url})),addAll:async urls=>urls.forEach(url=>stores.get(key).add(url))};
 }};
 const self={location:{href:'https://example.test/run-app/sw.js'},addEventListener:(name,fn)=>handlers.set(name,fn),skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}};
 vm.runInNewContext(source,{self,caches,URL});
 async function fire(name){let pending;handlers.get(name)({waitUntil:p=>{pending=p}});await pending;}
 await fire('install');assert.ok(skipped);assert.ok(stores.has(previous),'old cache stays until activation');
 await fire('activate');assert.ok(claimed);assert.ok(!stores.has(previous));assert.ok(stores.has('unrelated-cache'));assert.ok(stores.has('runload-ui-next-shell-other-app'),'different scope stays');
 const urls=[...stores.get(current)];
 assert.ok(urls.length>=150);assert.ok(urls.some(u=>u.endsWith('/pwa.js?v='+release)));assert.ok(!urls.some(u=>/(?:interpretationExperience|resultExperience)\.css|mentalExperience|mentalSaveFlow|explorationMentalInquiry/.test(u)));
 let reply;handlers.get('message')({data:{type:'RUNNING_APP_GET_RELEASE'},ports:[{postMessage:x=>{reply=x}}]});assert.equal(reply.release,release);assert.equal(reply.type,'RUNNING_APP_RELEASE');
 handlers.get('message')({data:{type:'RUNLOAD_GET_RELEASE'},ports:[{postMessage:x=>{reply=x}}]});assert.equal(reply.type,'RUNLOAD_RELEASE');assert.equal(reply.release,release);
});

test('offline fetch is scoped to the active release and never reads a different cache',async()=>{
 const source=read('sw.js'),current=source.match(/const CACHE="([^"]+)"/)[1];
 const handlers=new Map(),opens=[],lookups=[];
 let crossReads=0,networkReads=0;
 const known=new Map([['https://example.test/run-app/index.html',{status:200,body:'current shell'}]]);
 const caches={open:async name=>{opens.push(name);return {match:async req=>{const url=typeof req==='string'?req:req.url;lookups.push(url);return known.get(url);}}},match:async()=>{crossReads++;return {status:200,body:'stale'}}};
 const self={location:{href:'https://example.test/run-app/sw.js',origin:'https://example.test'},addEventListener:(name,fn)=>handlers.set(name,fn)};
 const fetch=async()=>{networkReads++;throw Error('offline')};
 const Response={error:()=>({status:0})};
 vm.runInNewContext(source,{self,caches,URL,Request:class {constructor(req){this.url=req.url}},fetch,Response});
 async function request(url,mode='cors'){let pending;handlers.get('fetch')({request:{url,mode,method:'GET'},respondWith:p=>{pending=p}});return pending;}
 assert.equal((await request('https://example.test/run-app/#/measurement','navigate')).body,'current shell');
 assert.equal((await request('https://example.test/run-app/ui/removed.js?v=old')).status,0);
 assert.equal(crossReads,0);assert.equal(networkReads,2);assert.ok(opens.every(name=>name===current));
 assert.equal(await request('https://tile.openstreetmap.org/16/1/1.png'),undefined,'map remains an optional network resource');
});
