// Pure content/read-only projection. No storage, network, science calculations or SVG changes.
import {EXPLORATION_V2} from './explorationV2Data.js';
const articles=EXPLORATION_V2.articles;
const byId=new Map(articles.map(a=>[a.topicId,a]));
export const currentArticleIds=Object.freeze(articles.map(a=>a.topicId));
export const articleByTopic=topicId=>typeof topicId==='string'?byId.get(topicId)??null:null;
export const isCurrentArticle=topicId=>articleByTopic(topicId)!==null;
const l=language=>language==='en'?'en':'ja';
export function findArticles({language='ja',query='',group=null,relatedOnly=false,relatedIds=[],interestOnly=false,interestIds=[]}={}){
 const lang=l(language),q=String(query).trim().toLocaleLowerCase(),rel=new Set(relatedIds),interest=new Set(interestIds);
 if(group!==null&&!Object.hasOwn(EXPLORATION_V2.groups,group))return [];
 return articles.filter(a=>(group===null||a.group===group)&&(!relatedOnly||rel.has(a.topicId))&&(!interestOnly||interest.has(a.topicId))&&(!q||[a.content[lang].title,a.question[lang],...a.content[lang].parts.map(s=>s.heading)].join(' ').toLocaleLowerCase().includes(q))).map(a=>({topicId:a.topicId,id:a.id,group:a.group,title:a.content[lang].title,question:a.question[lang],recordRelated:rel.has(a.topicId),interest:interest.has(a.topicId)}));
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=(language,ja,en)=>l(language)==='ja'?ja:en;
const safeLink=v=>typeof v==='string'&&/^https:\/\//.test(v)?esc(v):'';
const credit=p=>`<li>${esc(p.title)} — ${esc(p.author)} · <a href="${safeLink(p.license_url)}" target="_blank" rel="noopener noreferrer">${esc(p.license)}</a> · <a href="${safeLink(p.source_url)}" target="_blank" rel="noopener noreferrer">${esc(p.source_url)}</a><br>${esc(p.modifications)}</li>`;
export function photoCredits(photos,language='ja'){
 const unique=new Map(photos.filter(p=>p&&safeLink(p.source_url)&&safeLink(p.license_url)).map(p=>[p.id,p]));
 return unique.size?`<details class="xv2-sources" data-v2-photo-credits><summary>${local(language,'写真の出典','Photo credits')}</summary><ul>${[...unique.values()].map(credit).join('')}</ul></details>`:'';
}
// Layout only: the original trusted renderer still receives its original part index.
// These first illustrations explain the second chapter, not the opening chapter.
const firstFigureInSecondChapter=new Set(['A05','B06','C03','C05']);
const refs=(a,language)=>`<details class="xv2-sources" data-v2-references><summary>${local(language,'参考資料','References')}</summary>${a.references.html}</details>`;
// Any figure markup is supplied by the trusted host's approved renderer. No SVG content here.
// Caller must supply already verified run readiness (not a date or a URL guess).
export function renderArticle(topicId,{language='ja',canWrite=false,figureForPart=()=>'',heroForTopic=()=>''}={}){
 const a=articleByTopic(topicId);if(!a)return null;const lang=l(language),v=a.content[lang];
 const hero=heroForTopic(topicId)||'';const p=a.photo,variant=p?.variants.find(x=>x.role==='article')??p?.variants[0];
 const photo=variant?`<figure><img src="./${esc(variant.path)}" alt="${esc(p.alt[lang==='ja'?0:1])}" width="${variant.width}" height="${variant.height}" loading="lazy" decoding="async"><figcaption>${esc(p.alt[lang==='ja'?0:1])}</figcaption></figure>`:'';
 return `<article class="xv2-article" data-v2-article="${esc(topicId)}" data-field="${esc(a.group)}" data-reading-kind="${a.retrospectiveOnly?'safety':/^B0[123]$/.test(a.id)?'anatomy':'editorial'}"><header class="xv2-hero"><div class="xv2-hero-copy"><p class="xv2-kicker">${esc(EXPLORATION_V2.groups[a.group][lang])}</p><h1>${esc(v.title)}</h1><p class="xv2-hero-question">${esc(a.question[lang])}</p></div>${hero?`<div class="xv2-hero-art" aria-hidden="true">${hero}</div>`:''}</header><div class="xv2-intro">${v.intro.html}</div>${v.parts.length>2?`<nav class="xv2-toc" aria-label="${local(lang,'記事の目次','Article contents')}">${v.parts.map((part,i)=>`<a href="#" data-xv2-jump="xv2-part-${i}">${esc(part.heading)}</a>`).join('')}</nav>`:''}${v.parts.map((s,i)=>{const moveFirst=firstFigureInSecondChapter.has(a.id);const diagram=a.retrospectiveOnly?'':moveFirst?(i===0?'':i===1?(figureForPart(a.id,0,lang)||'')+(figureForPart(a.id,1,lang)||''):(figureForPart(a.id,i,lang)||'')):(figureForPart(a.id,i,lang)||'');const visual=(i===0?photo:'')+diagram;const end=s.html.indexOf('</p>');const cut=visual&&/^\s*<p[\s>]/.test(s.html)&&end>=0?end+4:s.html.length;return `<section class="xv2-chapter" id="xv2-part-${i}"${a.retrospectiveOnly?' data-reading-role="safety"':''}><h2 tabindex="-1">${esc(s.heading)}</h2>${s.html.slice(0,cut)}${visual}${s.html.slice(cut)}</section>`;}).join('')}<section class="xv2-conclusion"><h2>${esc(v.conclusion.heading)}</h2>${v.conclusion.html}</section><section class="xv2-reflection"><h2>${esc(v.reflection.heading)}</h2>${v.reflection.html}${canWrite===true&&!a.retrospectiveOnly?`<button type="button" data-v2-open-runfile>${local(lang,'ランファイルを書く','Write in Run File')}</button>`:''}</section><section class="xv2-supplement-link"><h2>${local(lang,'補足説明','Further explanation')}</h2><button type="button" data-v2-supplement="${esc(topicId)}">${esc(v.supplement.heading.replace(/^補足：|^Supplement: /,''))} ›</button></section><footer>${refs(v,lang)}${photoCredits(p?[p]:[],lang)}</footer></article>`;
}
export function renderSupplement(topicId,language='ja'){
 const a=articleByTopic(topicId);if(!a)return null;const lang=l(language),v=a.content[lang];return `<article class="xv2-supplement" data-v2-supplement-page="${esc(topicId)}" data-field="${esc(a.group)}"><header class="xv2-hero xv2-hero-compact"><p class="xv2-kicker">${esc(v.title)}</p><h1>${esc(v.supplement.heading.replace(/^補足：|^Supplement: /,''))}</h1></header><div class="xv2-supplement-body">${v.supplement.html}</div><footer>${refs(v,lang)}</footer></article>`;
}
// Pre-release: accept current article routes only. Update active link producers in the app; no migration.
export function parseCurrentTopic(params){
 if(!(params instanceof URLSearchParams)||params.has('category')||params.has('topic'))return {ok:false};
 const all=params.getAll('article');if(!all.length)return {ok:true,topicId:null};
 if(all.length!==1||!isCurrentArticle(all[0]))return {ok:false};
 return {ok:true,topicId:all[0]};
}
