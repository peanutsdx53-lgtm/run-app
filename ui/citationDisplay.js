// Format non-interactive citations for compact offline reading. Full source URLs remain in their original source dictionaries.
// Only the explicitly reviewed institutional pages can omit a separate identifier; unknown sources stay visible.
const NAMED_PAGES=new Map([
 ['https://www.cdc.gov/physical-activity-basics/measuring/',''],
 ['https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-drink',''],
 ['https://ukkinstituutti.fi/en/aineistot/the-runrct-hip-and-core-program/','Run RCT: hip and core program'],
 ['https://openstax.org/books/anatomy-and-physiology-2e/pages/8-4-bones-of-the-lower-limb','§8.4'],
 ['https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs','§11.6'],
 ['https://kennet.mhlw.go.jp/information/information/heart/k-01-001','k-01-001'],
 ['https://kennet.mhlw.go.jp/information/information/exercise/s-00-008.html','s-00-008'],
 ['https://www.canada.ca/en/health-canada/services/environmental-workplace-health/reports-publications/climate-change-health/extreme-heat-events-guidelines-technical-guide-health-care-workers.html','Extreme Heat Events Guidelines'],
 ['https://www.cdc.gov/niosh/bulletin/2021/cold_ppe.html','2021 NIOSH bulletin'],
 ['https://www.cdc.gov/winter-weather/prevention/index.html',''],
 ['https://www.cdc.gov/yellow-book/hcp/environmental-hazards-risks/heat-and-cold-illness-in-travelers.html',''],
 ['https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/how-to-keep-cool-during-warm-weather-workouts',''],
 ['https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-with-cool-weather-workouts-infographic',''],
 ['https://www.japan-sports.or.jp/medicine/heatstroke/tabid922.html',''],
 ['https://www.wbgt.env.go.jp/wbgt.php',''],
 ['https://www.wbgt.env.go.jp/wbgt_lp.php',''],
 ['https://www.worksafe.qld.gov.au/safety-and-prevention/hazards/workplace-hazards/slips-trips-and-falls/floor-and-ground-surfaces','']
]);
export function citationIdentifier(value){
 if(typeof value!=='string'||!value)return '';
 if(NAMED_PAGES.has(value))return NAMED_PAGES.get(value);
 let m=value.match(/^https:\/\/doi\.org\/(10\.\d{4,9}\/[^?#]+)$/i)||value.match(/^https:\/\/link\.springer\.com\/article\/(10\.\d{4,9}\/[^?#]+)$/i);
 if(m)return 'DOI: '+m[1];
 m=value.match(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/i);if(m)return 'PMID: '+m[1];
 m=value.match(/^https:\/\/pmc\.ncbi\.nlm\.nih\.gov\/articles\/(PMC\d+)\/?$/i);if(m)return 'PMCID: '+m[1];
 m=value.match(/^https:\/\/hdl\.handle\.net\/([^?#]+)$/i);if(m)return 'Handle: '+m[1];
 return value;
}
