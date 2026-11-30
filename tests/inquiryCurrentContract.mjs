// Actual current view and integration markup; minimal DOM double, not browser acceptance.
import {mountExplorationContent} from '../ui/explorationContentView.js';
import {createInquiryIntegration,inquiryHref} from '../ui/inquiryIntegration.js';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import * as notesApi from '../ui/inquiryNotes.js';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {prepareGpsV2Run} from '../ui/gpsReplayIndexedDbStore.js';
export const storage=(raw=null)=>{const m=new Map(raw===null?[]:[[notesApi.EXPLORATION_NOTE_KEY,raw]]);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
export const manualId=n=>'run-v1-00000000-0000-4000-8000-'+String(n).padStart(12,'0');
export const manualRecord=n=>({id:manualId(n),source:'manual',type:'run',schema:2,date:'2026-11-08',distanceKm:5,durationSeconds:1800,draft:{activityGait:'RUNNING'}});
export const manualRef=n=>({sourceType:'MANUAL',recordId:manualId(n)});
export const manualReads={MANUAL:{ok:true,records:[manualRecord(1),manualRecord(2)]}};
export function markup(id,ctx={},language='ja'){
 const h={innerHTML:'',addEventListener(){},removeEventListener(){}};
 mountExplorationContent(h,{topicId:id,language,enabledLessons:LESSON_IDS,evidence:(topic,region)=>projectEvidence(topic,ctx,region)});return h.innerHTML;
}
export function integratedMarkup(id,{ref=null,raw=null,reads=manualReads,language='ja',memories=false}={}){
 const h={innerHTML:'',children:[],addEventListener(){},removeEventListener(){},append(n){this.children.push(n)},replaceChildren(){this.innerHTML='';this.children=[]}};
 const prev=globalThis.document;
 globalThis.document={createElement(){return {dataset:{},innerHTML:'',setAttribute(){},addEventListener(){},showModal(){},close(){},remove(){}}}};
 const instance=createInquiryIntegration({language:()=>language,storage:storage(raw),notes:notesApi,reads:()=>reads,conditions:()=>({canSave:true,entries:[]}),rests:()=>({ok:true,records:[]})});
 try{const href=inquiryHref(ref,id);instance.mountExplore(h,href+(memories?(href.includes('?')?'&':'?')+'memories=1':''));return {html:h.innerHTML,dialog:h.children.map(n=>n.innerHTML).join('')};}finally{instance.dispose();if(prev===undefined)delete globalThis.document;else globalThis.document=prev;}
}
export function gpsFixture(){const t=1700000000000,track=[0,1,2].map(i=>({lat:37.5+i*.00005,lon:139.91,ele:null,altitudeAccuracy:null,altitudeQuality:'missing',km:i*.0125,t:t+i*5000,breakBefore:i===0,activity:'RUNNING'}));const x=prepareGpsV2Run({phase:'finished',activity:'RUNNING',distanceM:25,elapsedMs:10000,accepted:3,rejected:0,track,trackSimplified:false,replayTrack:track.map(p=>({t:p.t,km:p.km,breakBefore:p.breakBefore})),replayTrackAvailable:true,flags:[]},{saveDetails:true,date:'2026-11-08',experience:{rofBefore:0,rofAfter:7,beforeCapturedAt:null,afterCapturedAt:null,memo:'',surface:'track'}});if(!x.ok)throw Error(x.reason);return {ref:{sourceType:'GPS_V2',recordId:x.summary.id},reads:{GPS_V2:{ok:true,records:[x.summary]}}};}
