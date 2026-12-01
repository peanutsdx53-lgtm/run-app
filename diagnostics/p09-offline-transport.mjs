// Diagnostic only: compare two genuine origin-loss mechanisms using the existing full app test.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const marker="if(name==='webkit'){originUnavailable=true;const before=blockedRequests;await assert.rejects(fetch(base+'index.html?origin-probe='+Date.now(),{cache:'no-store'}),'the origin must actually be unreachable');assert.ok(blockedRequests>before);}";
const restore='finally{originUnavailable=false;await context.close();}';
const stopped="if(name==='webkit'){await new Promise((ok,fail)=>{server.close(err=>err?fail(err):ok());server.closeAllConnections();});assert.equal(server.listening,false,'HTTP listener stopped');await assert.rejects(fetch(base+'index.html?origin-probe='+Date.now(),{cache:'no-store'}),'the origin must actually be unreachable');console.log('P09 diagnostic: listener closed and independent network probe rejected');}";
const restart="finally{await context.close();originUnavailable=false;if(!server.listening){await new Promise((ok,fail)=>{const err=e=>fail(e);server.once('error',err);server.listen(Number(new URL(base).port),'127.0.0.1',()=>{server.off('error',err);ok();});});}}";
function once(s,a,b){assert.equal(s.split(a).length,2,'exactly one diagnostic substitution required');return s.replace(a,b);}
function transform(s,mode){assert.ok(['socket','stop'].includes(mode));assert.equal(s.split(marker).length,2);assert.equal(s.split(restore).length,2);return mode==='socket'?s:once(once(s,marker,stopped),restore,restart);}
if(process.argv[2]==='--self-test'){
 const s='unchanged A\n'+marker+'\nunchanged B\n'+restore+'\nunchanged C';assert.equal(transform(s,'socket'),s);assert.equal(transform(s,'stop'),'unchanged A\n'+stopped+'\nunchanged B\n'+restart+'\nunchanged C');assert.throws(()=>transform('missing marker','stop'));assert.throws(()=>transform(s+marker,'stop'));
 let blocked=false,count=0;const server=createServer((req,res)=>{if(blocked){count++;req.socket.destroy();}else res.end('ready');});
 const start=(port=0)=>new Promise((ok,fail)=>{const err=e=>fail(e);server.once('error',err);server.listen(port,'127.0.0.1',()=>{server.off('error',err);ok();});});
 const stop=()=>new Promise((ok,fail)=>{server.close(err=>err?fail(err):ok());server.closeAllConnections();});
 await start();const port=server.address().port,base='http://127.0.0.1:'+port+'/';try{assert.equal(await (await fetch(base)).text(),'ready');blocked=true;await assert.rejects(fetch(base+'?socket=1',{cache:'no-store'}));assert.ok(count>0);blocked=false;await stop();assert.equal(server.listening,false);await assert.rejects(fetch(base+'?stop=1',{cache:'no-store'}));await start(port);assert.equal(await (await fetch(base+'?restore=1')).text(),'ready');}finally{if(server.listening)await stop();}
 console.log('PASS: exact transform, missing/duplicate marker rejection, socket cut, listener stop, listener restart');
}else{
 const mode=process.argv[2];const original=resolve(root,'tests/inquiryIntegratedBrowser.mjs');const target=resolve(root,'tests/.p09-offline-transport-diagnostic.mjs');const raw=await readFile(original,'utf8');const script=transform(raw,mode);await writeFile(target,script,{flag:'wx'});try{const check=spawnSync(process.execPath,['--check',target],{stdio:'inherit'});assert.equal(check.status,0,'transformed test syntax');const r=spawnSync(process.execPath,[target],{stdio:'inherit',env:{...process.env,RUNNING_APP_BROWSER_ENGINE:'webkit'}});process.exitCode=r.status??1;}finally{await unlink(target);}
}
