import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {environmentPhotos} from '../ui/environmentPhotos.js';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const manifest=JSON.parse(read('assets/environment/ATTRIBUTION.json'));
const expected=['01_surface_asphalt.jpg','02_surface_packed_gravel.jpg','03_surface_wet_cracks.jpg','04_weather_sun_and_shade.jpg'];
test('only the four credited photographs are shipped, under approved licenses',()=>{
 assert.deepEqual(readdirSync(new URL('assets/environment/',root)).sort(),[...expected,'ATTRIBUTION.json'].sort());
 assert.deepEqual(manifest.map(x=>x.name),expected);
 let total=0;for(const [i,x] of manifest.entries()){
  assert.equal(x.license,i===3?'CC BY-SA 4.0':'CC0 1.0');
  assert.match(x.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  assert.match(x.licenseURL,/^https:\/\/creativecommons\.org\//);
  const b=readFileSync(new URL('assets/environment/'+x.name,root));
  assert.equal(b.subarray(0,2).toString('hex'),'ffd8');assert.equal(b.length,x.bytes);total+=b.length;
  assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256);assert.ok(b.length<=180*1024&&b.length>10000);
  assert.ok(x.width<=800&&x.height<=800&&x.alt.every(Boolean));assert.ok(read('assets/ASSET_REGISTER.md').includes(x.name));
 }
 assert.ok(total<=720*1024);
});
test('photos use local addresses and retain bilingual explanations and source terms',()=>{
 for(const lang of ['ja','en'])for(const kind of ['surface','weather'])for(const links of [false,true]){
  const html=environmentPhotos(lang,kind,{links});
  const rows=kind==='surface'?manifest.slice(0,3):manifest.slice(3);assert.equal((html.match(/<img /g)||[]).length,rows.length);
  for(const x of rows){assert.ok(html.includes(x.name)&&html.includes(x.author)&&html.includes(x.license)&&html.includes(x.source)&&html.includes(x.licenseURL));assert.ok(html.includes(x.alt[lang==='en'?1:0]));}
  assert.doesNotMatch(html,/<img[^>]+src="https?:/);assert.equal((html.match(/<a /g)||[]).length,links?rows.length*2:0);assert.match(html,/loading="lazy"/);
 }
 assert.equal(environmentPhotos('ja','other'),'');
});
test('the active cache includes every photograph and renderer',()=>{
 const a=JSON.parse(read('sw.js').match(/const ASSETS=(\[[^\n]*\]);/)[1]);
 for(const x of manifest)assert.ok(a.includes('./assets/environment/'+x.name));assert.ok(a.includes('./ui/environmentPhotos.js'));
});
