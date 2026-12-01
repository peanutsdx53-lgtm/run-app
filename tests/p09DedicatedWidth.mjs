/** Optional missing-width selection; default regression retains its original cases. */
const raw=process.env.P09_DEDICATED_WIDTH;
export const dedicatedWidth=raw===undefined?null:Number(raw);
if(dedicatedWidth!==null&&![320,360,375,390,414,430,768,1440].includes(dedicatedWidth))throw Error('Invalid P09 dedicated width');
export function auditWidths(defaults){return dedicatedWidth===null?defaults:[dedicatedWidth];}
export function missingCases(defaults){
 if(dedicatedWidth===null)return defaults;
 const zooms=[320,390,768,1440].includes(dedicatedWidth)?[100,200]:[100];
 return ['ja','en'].flatMap(lang=>zooms.map(zoom=>[dedicatedWidth,lang,zoom])).filter(c=>!defaults.some(d=>d.every((v,i)=>v===c[i])));
}
