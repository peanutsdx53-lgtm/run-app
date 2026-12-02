/** P09-F: independent UI contract checks for educational figures, search,
 * keyboard navigation, and cross-feature links. The expected numbers below
 * are fixed accepted example data, not imported from the rendering functions.
 * This checks rendering/interaction, not scientific validation of the sources.
 */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {LESSON_CONTENT,LESSON_SOURCES} from '../ui/learningContent.js';
import {CONTENT} from '../ui/explorationContent.js';
import {THEME_LABELS} from '../ui/explorationCatalog.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const engine=process.env.RUNNING_APP_BROWSER_ENGINE,width=Number(process.env.P09_WIDTH),zoom=Number(process.env.P09_ZOOM);
assert.ok(['chromium','webkit'].includes(engine));assert.ok([320,360,375,390,414,430,768,1440].includes(width));assert.ok([100,200].includes(zoom));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(f!==root&&!f.startsWith(root+sep))throw Error('outside');const actual=f===root?resolve(root,'index.html'):f;res.setHeader('content-type',types[extname(actual)]||'application/octet-stream');res.end(await readFile(actual));}catch{res.writeHead(404);res.end('not found');}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true});
const out=resolve(root,'audit-output',`p09-interaction-${engine}-${width}-${zoom}`);await mkdir(out,{recursive:true});
const rows=[],links=[],searches=[],keyboard=[],failures=[],imageNames=new Set();
const report=()=>writeFile(resolve(out,'report.json'),JSON.stringify({engine,width,zoom,rows,links,searches,keyboard,failures},null,2));
const SLOPE=[[962,13275,324,15.5,128,4.51],[850,12401,367,13.2,117,5.59],[787,12424,439,11.5,120,6.91],[733,12553,516,10.2,127,8.49],[703,13171,611,9.05,136,10.1]];
const SPEED=[[93,161.64,43.75,93.52,26.36],[123,171.36,52.76,108.68,26.54],[148,183.48,60.50,119.12,26.79]];
const choose=(ja,en,l)=>l?en:ja;
const product=sets=>sets.reduce((a,[k,vals])=>a.flatMap(x=>vals.map(v=>({...x,[k]:v}))),[{}]);
const states={
 'distance-patterns':[['schedule',[0,1]],['newDistance',[2,4.5,6,9]]],
 'perceived-intensity':[['talk',[0,1]]],
 'fueling-basics':[['durationCase',[0,1]]],
 'conditioning':[['supportType',[0,1,2]]],
 'pace-basics':[['split',[4,6,8]]], 'record-origin-missing':[['origin',[0,1,2,3,4,5]]],
 'step-pace':[['length',[60,90,120]],['rate',[120,160,200]]], 'running-motion-basics':[['motion',[0,1,2,3,4,5]]],
 'speed-motion':[['speed',[0,1,2]],['indicator',[0,1,2,3,4]]], 'joint-work':[['joint',[0,1]],['speed',[0,1,2]]],
 'muscle-signal':[['signal',[0,1]]], 'tissue-stress':[['area',[10,20,40]]], 'tendon-strain':[['extension',[0,4,8]]],
 'sole-force':[['sole',[0,1,2]]], 'step-repeat':[['amount',[1,3,5]],['count',[1,10,20]]],
 'slope-body':[['part',[0,1,2]],['kind',[0,1]],['angle',[0,1,2,3,4]]], 'surface-measures':[['measure',[0,1,2,3]]],
 'weather-safety':[['weather',[0,1,2,3]]], 'effort-fatigue-recovery':[['phase',[0,1,2]]],
 'sleep-rest':[['bed',[20,22,23]],['wake',[4,7,10]]], 'exercise-safety':[['phase',[0,1,2,3]]]
};
const expectedPerLang=Object.values(states).reduce((n,s)=>n+product(s).length,0);assert.equal(Object.keys(states).length,21);assert.deepEqual(Object.keys(states).sort(),LESSON_CONTENT.map(x=>x.id).sort());
function verify(id,s,a,l){
 const has=x=>assert.ok(a.text.includes(String(x)),`${id} ${JSON.stringify(s)} missing ${x}`);
 const eq=(x,y)=>assert.deepEqual(x,y,`${id} ${JSON.stringify(s)}`);
 switch(id){
  case 'distance-patterns':{const values=s.schedule?[4,8]:[3,3,3,3],d=s.newDistance-4.5;eq(a.bars,values.map(v=>v+' km'));has('12');has(Math.max(...values)+' km');has((d>0?'+':'')+d.toFixed(1)+' km');break;}
  case 'perceived-intensity':has('6:00/km');has(choose(['中強度の例','高強度の例'],['Example of moderate intensity','Example of vigorous intensity'],l)[s.talk]);break;
  case 'fueling-basics':eq(a.bars,['25','100']);eq(a.selected,[s.durationCase]);has(choose(['糖質補給は不要','糖質を補うことも選択肢'],['generally unnecessary','Carbohydrate along the way is an option'],l)[s.durationCase]);break;
  case 'conditioning':{
   const role=choose(['脚を動かす間も体幹を支える','股関節で脚を動かし、骨盤を支える働きに関わる','足首を動かし、地面を押す働きに関わる'],['Support the trunk while moving the legs','Move the leg at the hip and help support the pelvis','Move the ankle and contribute to push-off'],l)[s.supportType];
   const example=choose(['体幹を支えるプランク','骨盤を持ち上げる運動（ヒップリフト）など','かかとを上げる運動など（一般例）'],['Plank to support the trunk','Pelvic lift (bridge), for example','Heel raises, for example (general example)'],l)[s.supportType];
   has(role);has(example);eq(a.svgLabel,role);eq(a.circles,[[139,19],[[143,48],[155,69],[188,113]][s.supportType]]);
   has(choose('運動の実施姿勢ではありません。','it is not an exercise instruction.',l));
   has(choose('研究は複数種目を組み合わせて比較しました。','The study compared combinations of exercises.',l));break;
  }
  case 'pace-basics':has('6:00/km');has(l?`${s.split} + ${12-s.split} = 12 minutes`:`最初${s.split}分＋次${12-s.split}分＝12分`);eq(a.bars,[String(s.split),String(12-s.split)]);break;
  case 'record-origin-missing':has(choose(['本人入力','GPSログ','算術値','本人の感覚','文献参考値','読取失敗'],['Manual input','GPS log','Calculated','Personal report','Literature','Read failure'],l)[s.origin]);has(choose(['測定の証明ではありません','取得条件の影響','5:30/km','有効な回答','本人の測定ではありません','0にも未回答にも'],['not proof of measurement','subject to measurement conditions','5:30/km','valid personal response','not a personal measurement','0 or unanswered'],l)[s.origin]);break;
  case 'step-pace':{const d=s.length*s.rate/100,t=Math.round(60000/d);has(`${d} m/min · ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}/km`);eq(a.ellipses,Math.round(720/s.length));break;}
  case 'running-motion-basics':has(choose(['3つの関節の位置','足が地面に触れる期間','足が地面を離れる期間','かかと側が先','前後がほぼ同時','前足部が先'],['Three joint locations','Foot in contact','Foot off the ground','Heel touches first','Heel and forefoot approximately together','Forefoot touches first'],l)[s.motion]);assert.ok(a.svg.length);break;
  case 'speed-motion':{const vals=SPEED.map(r=>r[s.indicator]);has(`${vals[0]} → ${vals[s.speed]}`);eq(a.bars,vals.map(String));eq(a.selected,[s.speed]);if(s.indicator===4)has(choose('統計的に明確な差は確認されず','No clear main effect detected',l));break;}
  case 'joint-work':{const vals=s.joint?[.64,.78,.95]:[.8,1.49,2.43];has(`${vals[0]} → ${vals[s.speed]} J/kg`);eq(a.bars,vals.map(String));eq(a.selected,[s.speed]);break;}
  case 'muscle-signal':has(choose(['皮膚表面で捉える信号','選んだ成分の係数'],['Signal recorded at the skin','Selected component coefficient'],l)[s.signal]);has(choose('筋力を表しません','not muscle force',l));assert.ok(a.svg.length);break;
  case 'tissue-stress':has(`${Number((100/s.area).toFixed(2))} N/cm²`);eq(a.rects[0]?.w,50+s.area*4);has(`${s.area} cm²`);break;
  case 'tendon-strain':has(`${s.extension}%`);assert.ok(a.textBounds.some(t=>t.text===`${100+s.extension} mm`));assert.ok(a.svg.includes(`M40 94H${240+s.extension*2}`));break;
  case 'sole-force':has(choose(['かかとの区域','内側の中足区域','中央の中足骨区域'],['Heel region','Medial midfoot region','Central metatarsal region'],l)[s.sole]);eq(a.circles[0],[[155,108],[130,66],[158,35]][s.sole]);break;
  case 'step-repeat':eq(a.rects.length,s.count);assert.ok(a.rects.every(r=>r.h===s.amount*10));has(l?`${s.amount} × ${s.count}`:`一回${s.amount}×${s.count}回`);eq(a.output,String(s.amount*s.count));break;
  case 'slope-body':{const col=s.part+3*s.kind,vals=SLOPE.map(r=>r[col]);has(`${vals[2]} → ${vals[s.angle]}`);const unit=s.kind?(s.part===2?'%·(s/km)^(1/9.3)':'MPa·(s/km)^(1/7)'):(s.part===2?'%·s/km':'MPa·s/km');has(unit);eq(a.selected,[s.angle]);eq(a.bars,vals.map(v=>{const d=100*(v/vals[2]-1);return (d>0?'+':d<0?'−':'')+(d!==0&&Math.abs(d)<.5?'<0.5':Math.round(Math.abs(d)))+'%'}));break;}
  case 'surface-measures':has(choose(['すねの動く速さの変わり方','床反力と足底圧を統合した分析','力の増加の速さ','足が地面に触れる時間'],['How rapidly the shin’s velocity changes','Analysis pooled ground reaction force and plantar pressure','How quickly force increases','Time the foot touches the ground'],l)[s.measure]);assert.ok(a.svg.length);break;
  case 'weather-safety':has(choose(['気温だけでは決まらない','湿度も確認する','日なた・日陰を区別する','風も条件の一つ'],['Air temperature alone is insufficient','Check humidity too','Distinguish sun and shade','Wind is another condition'],l)[s.weather]);assert.ok(a.svg.length);break;
  case 'effort-fatigue-recovery':has(choose(['運動がきついと感じること','終わった後にも感じ得る疲れ','生活の条件も別の情報'],['How demanding exercise feels','Fatigue may continue after exercise','Daily context is separate information'],l)[s.phase]);eq(a.circleR,[0,1,2].map(i=>i===s.phase?14:9));break;
  case 'sleep-rest':has(choose(`${24-s.bed+s.wake}時間`,`${24-s.bed+s.wake} hours`,l));has(`${s.bed}:00`);has(`${s.wake}:00`);eq(a.rects[0]?.w,(24-s.bed+s.wake)*20);break;
  case 'exercise-safety':has(choose(['体調・天候・準備を確認','強い痛みや異変があれば中止','通常終了後の体調確認と整理運動','目標や整理運動より中止を優先'],['Check condition, weather and preparation','Stop if severe pain or unusual symptoms occur','Check condition and cool down after normal completion','Stop before targets or cool-down'],l)[s.phase]);if(s.phase===3)has(choose('中止','STOP',l));else eq(a.circleR,[0,1,2].map(i=>i===s.phase?15:9));break;
  default:throw Error(id);
 }
}
try{for(const lang of ['ja','en']){const l=lang==='en'?1:0;const context=await browser.newContext({viewport:{width,height:width===1440?900:850},locale:l?'en-US':'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});const page=await context.newPage();page.setDefaultTimeout(15000);const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 try{
  await page.addInitScript(lang=>{localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:lang}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:lang,textSize:'standard',motion:'system'}));},lang);
  const go=async(hash,selector)=>{if(!page.url().startsWith(base))await page.goto(base+hash,{waitUntil:'domcontentloaded'});else await page.evaluate(h=>{location.hash=h},hash);await page.locator(selector).first().waitFor();await page.waitForFunction(v=>document.documentElement.lang===v,lang);if(zoom===200)await page.evaluate(()=>document.documentElement.style.fontSize='200%');};
  const check=async(id,fn)=>{try{await fn();}catch(e){failures.push({lang,id,error:String(e),url:page.url(),pageErrors:[...pageErrors]});console.error(lang,id,e);await page.screenshot({path:resolve(out,`${lang}-${id}-failure.png`),fullPage:true}).catch(()=>{});}finally{await report();}};
  const activate=async(loc,key='Enter')=>{await loc.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));await loc.focus();assert.equal(await loc.evaluate(el=>document.activeElement===el),true,'keyboard focus not assigned');await loc.press(key);};
  const capture=async(loc)=>{const b=await loc.screenshot({type:'jpeg',quality:88,animations:'disabled'}),sha=createHash('sha256').update(b).digest('hex');if(!imageNames.has(sha)){await writeFile(resolve(out,sha+'.jpg'),b);imageNames.add(sha);}return sha;};
  const canonical=()=>page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');const r=await c.readCanonical();if(!r.ok)throw Error('canonical read failed');return {raw:r.raw,count:r.read?.records?.length};});
  await go('#/learning','.lc-catalog');assert.equal((await canonical()).count,0);
  const saved=await page.evaluate(async()=>{const [c,m]=await Promise.all([import('/ui/manualRunCanonical.js'),import('/ui/manualRunStore.js')]);const open=await c.refresh();if(!open.ok)throw Error('refresh');const r=await c.mutate(s=>m.saveManualRun(s,{date:'2026-10-18',distance:'6',hours:'',minutes:'33',seconds:'',rofBefore:0,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',runningFormat:'UNKNOWN',memo:'P09-F-SYNTHETIC-PRIVATE',shoeName:'',courseName:''}));if(!r.ok)throw Error(r.reason||'save');return r.record.id;});
  const baseline=await canonical();assert.equal(baseline.count,1);await page.reload({waitUntil:'domcontentloaded'});await page.locator('.lc-catalog').waitFor();
  for(const lesson of LESSON_CONTENT)await check(lesson.id,async()=>{
   await go('#/learning?lesson='+lesson.id,'.lc-article');await page.locator('.lc-top h1').filter({hasText:lesson.title[l]}).waitFor();
   await activate(page.locator('.atlas-chapters [data-lc-chapter="1"]'));const fig=page.locator('[data-lc-activity]');
   // Actual sequential keyboard traversal from heading to the first activity control.
   await page.locator('.atlas-chapters [data-lc-chapter="1"]').focus();const reached=[];let first=false;
   for(let i=0;i<100;i++){await page.keyboard.press('Tab');const a=await page.evaluate(()=>{const e=document.activeElement;return {tag:e.tagName,activity:!!e.closest('[data-lc-activity]'),key:e.dataset.lcSet||e.dataset.lcRange||e.dataset.lcSelect||null,visible:!!e.getClientRects().length};});reached.push(a);if(a.activity&&a.key){first=true;break;}}
   keyboard.push({lang,lesson:lesson.id,reached});assert.ok(first,'first activity control not reached by Tab');
   const axes=states[lesson.id];const signatures=new Map();
   for(const [i,s] of product(axes).entries()){
    for(const [key,v] of Object.entries(s)){
     const button=fig.locator(`[data-lc-set="${key}"][data-value="${v}"]`),slider=fig.locator(`[data-lc-range="${key}"]`),picker=fig.locator(`[data-lc-select="${key}"]`);
     if(await button.count()){if(await button.getAttribute('aria-pressed')!=='true')await activate(button,i%2?'Space':'Enter');assert.equal(await button.getAttribute('aria-pressed'),'true');assert.equal(await fig.locator(`[data-lc-set="${key}"][aria-pressed="true"]`).count(),1);}
     else if(await picker.count()){
      const original=await picker.elementHandle();assert.ok(original);await picker.focus();
      await original.evaluate(el=>{el.__pickerRefocus=0;el.addEventListener('focus',()=>el.__pickerRefocus++);});
      await picker.press('Home');for(let j=0;j<v;j++)await picker.press('ArrowDown');assert.equal(Number(await picker.inputValue()),v);
      assert.ok(await original.evaluate(el=>el.isConnected&&el===document.querySelector(`[data-lc-select="${el.dataset.lcSelect}"]`)),'native select replaced');
      assert.equal(await original.evaluate(el=>el.__pickerRefocus),0,'native select refocused after change');await original.dispose();
     }
     else{assert.equal(await slider.count(),1);await slider.focus();await slider.press('Home');const min=Number(await slider.getAttribute('min')),step=Number(await slider.getAttribute('step'));for(let n=min;n<v;n+=step)await slider.press('ArrowRight');assert.equal(Number(await slider.inputValue()),v);}
    }
    const a=await fig.evaluate(el=>{const svg=el.querySelector('svg');const nums=(tag,attrs)=>[...el.querySelectorAll('svg '+tag)].map(x=>attrs.map(k=>Number(x.getAttribute(k))));const b=svg?.getBBox();const v=svg?.viewBox.baseVal;const textBounds=[...el.querySelectorAll('svg text')].map(x=>{const b=x.getBBox();return {text:x.textContent,x:b.x,y:b.y,right:b.x+b.width,bottom:b.y+b.height};});return {text:el.innerText,output:el.querySelector('.lc-output strong')?.innerText||'',svg:svg?.innerHTML||'',svgLabel:svg?.getAttribute('aria-label')||'',svgBox:b?{x:b.x,y:b.y,right:b.x+b.width,bottom:b.y+b.height}:null,view:v?{x:v.x,y:v.y,right:v.x+v.width,bottom:v.y+v.height}:null,textBounds,bars:[...el.querySelectorAll('.lc-bar-row strong')].map(x=>x.innerText),selected:[...el.querySelectorAll('.lc-bar-row')].flatMap((x,i)=>x.dataset.selected==='true'?[i]:[]),ellipses:el.querySelectorAll('svg ellipse').length,rects:nums('rect',['width','height']).map(([w,h])=>({w,h})),circles:nums('circle',['cx','cy']),circleR:nums('circle',['r']).flat(),docWidth:document.documentElement.scrollWidth,font:parseFloat(getComputedStyle(document.documentElement).fontSize)};});
    verify(lesson.id,s,a,l);assert.ok(a.docWidth<=width+2);if(zoom===200)assert.ok(a.font>=30);if(a.svg)assert.ok(a.svgLabel);
    // Range bounds detect internal text clipping even when the page scrollWidth passes.
    const chartBounds=await fig.locator('.lc-bars').evaluateAll(groups=>groups.map(g=>{
     const bounds=g.getBoundingClientRect();return [...g.querySelectorAll('.lc-bar-row>span:first-child,.lc-bar-row>strong')].map(el=>{const range=document.createRange();range.selectNodeContents(el);return {text:el.textContent,parts:[...range.getClientRects()].map(r=>({left:r.left-bounds.left,right:r.right-bounds.right})),width:el.clientWidth,scrollWidth:el.scrollWidth};});
    })).then(groups=>groups.flat());
    assert.ok(chartBounds.every(x=>x.parts.length&&x.parts.every(r=>r.left>=-1&&r.right<=1)),`chart text outside visible group ${JSON.stringify(chartBounds)}`);
    if(a.view)assert.ok(a.textBounds.every(t=>t.x>=a.view.x-.5&&t.y>=a.view.y-.5&&t.right<=a.view.right+.5&&t.bottom<=a.view.bottom+.5),`SVG label outside viewBox ${JSON.stringify(a.textBounds)}`);
    const textBounds=await fig.locator('.lc-options button,.lc-output>strong,.lc-output>p,.lc-tiles strong,.lc-tiles p,.lc-slider span').evaluateAll(els=>els.map(el=>{const b=el.getBoundingClientRect(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),parts=[];while(walker.nextNode()){const range=document.createRange();range.selectNodeContents(walker.currentNode);for(const rect of range.getClientRects())parts.push({left:rect.left-b.left,right:rect.right-b.right});}return {text:el.textContent,parts};}));
    assert.ok(textBounds.every(x=>x.parts.every(r=>r.left>=-1&&r.right<=1)),`activity text outside own box ${JSON.stringify(textBounds)}`);
    a.chartBounds=chartBounds;a.activityTextBounds=textBounds;

    if(['running-motion-basics','muscle-signal','sole-force','surface-measures','weather-safety','effort-fatigue-recovery','exercise-safety'].includes(lesson.id)){assert.ok(!signatures.has(a.svg),'distinct selected conditions rendered identical diagram');signatures.set(a.svg,i);}
    const imageSha256=await capture(fig);rows.push({lang,lesson:lesson.id,state:s,imageSha256,...a});
   }
   await activate(page.locator('[data-lc-chapter="source"]'));const source=page.locator('[data-atlas-chapter="source"]');assert.equal(await source.isVisible(),true);const actual=await source.locator('a').evaluateAll(xs=>xs.map(x=>x.getAttribute('href')));assert.deepEqual(actual,lesson.sources.flatMap(id=>LESSON_SOURCES[id].slice(1).filter(Boolean)));
   await activate(page.locator('[data-lc-chapter="back"]'));await activate(page.locator('.atlas-chapters [data-lc-chapter="2"]'));await activate(page.locator('[data-lc-explore]'));await page.locator(`[data-xc-article="${lesson.topic}"]`).waitFor();assert.equal(await page.locator('.xc-evidence').getAttribute('data-xc-state'),'none');assert.equal(await page.locator('.xc-record-context').count(),0);assert.doesNotMatch(await page.locator('.xc-root').innerText(),/P09-F-SYNTHETIC-PRIVATE/);links.push({lang,from:lesson.id,to:lesson.topic,kind:'learning-to-inquiry',imageSha256:await capture(page.locator('.xc-article header'))});assert.equal((await canonical()).raw,baseline.raw);
  });
  for(const [topic,c] of Object.entries(CONTENT))await check('search-'+topic,async()=>{
   await go('#/exploration-tree','.xc-start');const field=page.locator('[data-xc-search]');await field.fill(c.title[l]);await field.press('Enter');const expected=Object.keys(CONTENT).filter(id=>[CONTENT[id].title[l],CONTENT[id].question[l],CONTENT[id].insight[l],THEME_LABELS[CONTENT[id].theme][l]].join(' ').toLocaleLowerCase().includes(c.title[l].toLocaleLowerCase()));assert.deepEqual((await page.locator('[data-xc-topic]').evaluateAll(xs=>xs.map(x=>x.dataset.xcTopic))).sort(),expected.sort());const target=page.locator(`[data-xc-topic="${topic}"]`);await activate(target);await page.locator(`[data-xc-article="${topic}"]`).waitFor();assert.equal(await page.locator('.xc-evidence').getAttribute('data-xc-state'),'none');searches.push({lang,topic,query:c.title[l],matches:expected});
   const actual=await page.locator('[data-xc-lesson]').evaluateAll(xs=>xs.map(x=>({id:x.dataset.xcLesson,href:x.getAttribute('href')})));assert.deepEqual(actual.map(x=>x.id),[...new Set(c.links)]);for(const a of actual){assert.equal(a.href,'#/learning?lesson='+encodeURIComponent(a.id));}
   if(actual.length){const refRoute=await page.evaluate(async({topic,saved})=>(await import('/ui/inquiryIntegration.js')).inquiryHref({sourceType:'MANUAL',recordId:saved},topic),{topic,saved});
    await go(refRoute,`[data-xc-article="${topic}"]`);await page.waitForFunction(()=>document.querySelector('.xc-evidence')?.dataset.xcState==='ready'&&document.querySelector('.xc-record-context')?.textContent.includes('2026-10-18'));
    for(const link of actual){await activate(page.locator(`[data-xc-lesson="${link.id}"]`));const lesson=LESSON_CONTENT.find(x=>x.id===link.id);await page.locator('.lc-top h1').filter({hasText:lesson.title[l]}).waitFor();assert.doesNotMatch(page.url(),/record=|source=|gps=/);assert.doesNotMatch(await page.locator('.lc-root').innerText(),/P09-F-SYNTHETIC-PRIVATE/);await activate(page.locator('.inquiry-return'));await page.locator(`[data-xc-article="${topic}"]`).waitFor();await page.waitForFunction(()=>document.querySelector('.xc-evidence')?.dataset.xcState==='ready'&&document.querySelector('.xc-record-context')?.textContent.includes('2026-10-18'));assert.equal(new URL(page.url()).hash,refRoute);links.push({lang,from:topic,to:lesson.id,kind:'inquiry-to-learning-return',recordPreserved:true});}
   }
   assert.equal((await canonical()).raw,baseline.raw);
  });
  await check('search-empty',async()=>{await go('#/exploration-tree','.xc-start');const f=page.locator('[data-xc-search]');await f.fill('P09-NO-MATCH-98765');await f.press('Enter');assert.equal(await page.locator('[data-xc-topic]').count(),0);assert.match(await page.locator('.xc-root').innerText(),l?/No matching topics/:/該当するテーマがありません/);await f.fill('');await f.press('Enter');assert.equal(await page.locator('[data-xc-topic]').count(),28);searches.push({lang,topic:'no-match-and-reset'});});
  if(pageErrors.length)failures.push({lang,id:'page-errors',errors:pageErrors});
 }catch(e){failures.push({lang,id:'setup',error:String(e),pageErrors});}finally{await context.close();await report();}
}}finally{await browser.close();await new Promise(ok=>server.close(ok));await report();}
console.log(JSON.stringify({engine,width,zoom,expected:2*expectedPerLang,observed:rows.length,keyboard:keyboard.length,searches:searches.length,links:links.length,failures}));
assert.equal(rows.length,2*expectedPerLang,'figure states incomplete');assert.equal(keyboard.length,42,'keyboard traversal incomplete');assert.equal(searches.length,58,'search states incomplete');assert.equal(links.filter(x=>x.kind==='learning-to-inquiry').length,42);assert.equal(links.filter(x=>x.kind==='inquiry-to-learning-return').length,108);assert.deepEqual(failures,[]);
