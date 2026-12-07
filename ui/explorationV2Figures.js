// Article SVG candidate. Existing body geometry, motion images and binding API preserved.
import {BODY_REGION_VIEWS} from '../assets/bodyRegionVisuals.js';
// Separate annotation layer. Coordinates are derived from the unchanged protected shoe transforms.
// The artwork is not redrawn, recoloured, or cropped.
export function trackedPhaseMarkup(frame,alt=''){
 const centers=[[194,219],[154,222],[87,212],[147,181]], [x,y]=centers[frame]||centers[0];
 const safe=String(alt).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 return `<span class="rl-tracked-phase"><img src="./assets/editorial/body-study-phase${frame}.svg" alt="${safe}" width="320" height="260"><svg class="rl-tracked-overlay" viewBox="0 0 320 260" aria-hidden="true" focusable="false"><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${x}" cy="${y}" r="22" fill="none" stroke="#17333b" stroke-width="2" stroke-dasharray="5 3"/><path d="M${x+16} ${y-16}L${x+27} ${y-28}" stroke="#17333b" stroke-width="2"/><circle cx="${x+33}" cy="${y-33}" r="12" fill="#fff" stroke="#17333b" stroke-width="2"/><text x="${x+33}" y="${y-29}" text-anchor="middle" font-size="13" font-weight="700" fill="#17333b">A</text></svg></span>`;
}
export function provisionalFigures(lang='ja'){
const tr=(j,e)=>lang==='en'?e:j;const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tx=(x,y,t,cls='')=>`<text x="${x}" y="${y}" class="svgtext ${cls}" text-anchor="middle">${esc(t)}</text>`;
const svg=(a,content,h=160)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 ${h}" role="img" aria-label="${esc(a)}">${content}</svg>`;
const box=(x,y,w,h)=>`<rect class="labelbg" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`;
const ln=(x,y,a,b)=>`<path class="stroke" d="M${x},${y} L${a},${b}"/>`;
const arrow=(x,y,a,b)=>{const angle=Math.atan2(b-y,a-x);return ln(x,y,a,b)+ln(a,b,a-8*Math.cos(angle-.5),b-8*Math.sin(angle-.5))+ln(a,b,a-8*Math.cos(angle+.5),b-8*Math.sin(angle+.5))};
const fig=(title,body,cap='',extra='')=>`<figure>${body}${extra}<figcaption>${esc(title)}${cap?' — '+esc(cap):''}</figcaption></figure>`;
const chips=(labels)=>`<div class="demo">${labels.map((x,i)=>`<button type="button" data-demo="${i}" aria-pressed="${i===0}">${esc(x)}</button>`).join('')}</div>`;
// Scoped to the supplied article prototype. No records or network access.
const RL=(()=>{
 const c='var(--c)',k='var(--k)',w='var(--w)',p='var(--p)',b='var(--b)';
 const path=(d,s=c,f='none',width=3,attr='')=>`<path d="${d}" stroke="${s}" stroke-width="${width}" fill="${f}" stroke-linejoin="round" stroke-linecap="round" ${attr}/>`;
 const dot=(x,y,r=4,f=c,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="2"/>`;
 const art=(name,d,h=140)=>`<div class="rl-art">${svg(name,d,h)}</div>`;
 const move=(x,y,d,z=1)=>`<g transform="translate(${x} ${y}) scale(${z})">${d}</g>`;
 const drop=(x,y,z=1)=>move(x,y,path('M0 -15 C-4 -8 -11 -2 -11 5 A11 11 0 0 0 11 5 Q11 0 0 -15Z',c,p)+path('M-6 5 Q-6 10 -1 11',c,'none',2),z);
 const up=(x,y,h)=>path(`M${x} ${y}v-${h}m-6 6 6-6 6 6`,w,'none',4);
 const right=(x,y,l,s=c)=>path(`M${x} ${y}h${l}m-7 -6 7 6-7 6`,s);
 function pace(n){
  const times=[[360,360,360,360,360],[300,330,360,390,420],[420,390,360,330,300]][n];
  return `<div class="rl-art"><p class="rl-title">${tr('5 km・30分の架空例','5 km in 30 min · example')}</p><div class="rl-split">${times.map((t,i)=>`<span data-sec="${t}" style="--len:${t/4.2}%"><i>${i+1} km</i><svg aria-hidden="true" viewBox="0 0 52 96"><rect x="11" width="30" y="${90-t/5}" height="${t/5}" rx="3" fill="${c}"/>${path('M0 90H52',k,'none',2)}</svg><b>${Math.floor(t/60)}:${t%60?'30':'00'}</b></span>`).join('')}</div><p class="rl-title">${tr('平均 6:00/km','Average 6:00/km')}</p><p>${tr('長い棒ほど、1 kmに時間がかかります。','Longer bars mean more time per kilometre.')}</p></div>`
 }
 function humid(n){
  const d=path('M14 109H306V132H14Z',k,p)+path('M14 117H306',k,'none',1.5)+[74,160,246].map(x=>drop(x,96,.72)+(n?(x===160?up(x,76,24):''):up(x,76,51))).join('');
  return art(tr('皮膚の上の汗。上向きの矢印は蒸発を示します。','Sweat on skin. Upward arrows show evaporation.'),d,145)+`<p class="lesson-caption">${n?tr('湿度が高いと汗が蒸発しにくく、熱を逃がしにくくなることがあります。','In humid air, sweat can evaporate less easily, making it harder to lose heat.'):tr('比較的乾いた空気では汗が蒸発しやすく、皮膚から熱が奪われます。','Sweat evaporates more readily in drier air, carrying heat away from the skin.')}</p>`
 }
 const shoeParts=['M25 84Q20 60 29 28Q31 22 38 26Q66 53 99 23L110 13Q118 9 126 18L179 52Q204 64 261 64Q288 64 296 79Q300 86 280 89Q186 101 114 90Q73 85 25 84Z','M25 96Q75 96 112 102Q188 114 281 100L296 95Q307 103 290 112Q225 131 123 122L33 118Q20 117 25 96Z','M29 130L124 134L114 142H37ZM143 136Q228 142 292 121L281 133Q213 152 152 145Z'];
 function shoe(n){
  let parts=shoeParts.map((d,i)=>path(d,i===n?c:k,i===n?c:p,i===n?4:2)).join('');
  const detail=path('M35 40Q58 61 92 40M39 77Q56 56 78 78M34 49L38 67M98 55L136 76L170 65M119 38L137 27M135 47L153 36M151 56L168 45M211 83Q240 70 273 78M189 72h2M199 73h2M182 79h2',n===0?b:c,'none',3);
  return art(tr('上から、足を包む部分、靴底の中間、地面に触れる底。','Top to bottom: upper, midsole and outsole.'),parts+detail+path('M7 84H15M7 84V27H15 M7 96H15M7 96V117H15 M7 130H15M7 130V144H15'.split(' M')[n].replace(/^(?!M)/,'M'),w,'none',4),160)+`<p class="lesson-caption">${[tr('上部は足を包みます。','The upper wraps around the foot.'),tr('中間の層はクッションなどを担います。','The midsole provides cushioning.'),tr('一番下の層が地面に触れます。','The outsole meets the ground.')][n]}</p>`
 }
 function thumb(id){
  if(id==='B02'||id==='B03'){
   const symbol=id==='B02'?path('M18 10L40 32L62 54','currentColor','none',8)+dot(40,32,11,'var(--pale)','currentColor')+dot(40,32,5,'currentColor')+path('M47 9Q64 13 66 30','currentColor','none',4):path('M9 49Q40 -10 71 49M5 55H75','currentColor','none',4)+dot(9,49,5,'currentColor')+dot(71,49,5,'currentColor');
   return `<svg class="rl-thumb" viewBox="0 0 80 64" aria-hidden="true" focusable="false">${symbol}</svg>`
  }
  if(id==='B06')return `<svg class="rl-thumb" viewBox="0 0 80 64" aria-hidden="true" focusable="false">${path('M7 32H73M12 21V43M68 21V43M21 12V52M59 12V52','currentColor','none',7)}</svg>`;
  return id==='C05'?`<svg class="rl-thumb" viewBox="0 0 96 80" aria-hidden="true" focusable="false">${move(2,14,shoeParts.map((d,i)=>path(d,'currentColor',i===1?'currentColor':'none',7)).join('')+path('M34 46Q62 67 94 42M111 42L138 25M136 55L162 38','currentColor','none',7),.29)}</svg>`:''}
 const tile=(rows)=>`<div class="rl-list">${rows.map(([pic,label,desc])=>`<div><svg viewBox="0 0 80 64" aria-hidden="true">${pic}</svg><p><b>${label}</b>${desc||''}</p></div>`).join('')}</div>`;
 const clock=path('M33 5h14M40 5v7M57 17l5-5',k)+dot(40,36,22,p,c)+path('M40 21v15l11 6',k);
 const peak=path('M5 54L25 23L35 35L48 14L75 54Z',c,p)+path('M48 14V3l18 4-18 5',w)+path('M39 28l9 5 7-6',c);
 const talk=(n)=>path('M9 11H71V46H33L19 56V46H9Z',c,p)+path(['M18 23H62M18 34H52','M18 23H39M47 23H60M18 34H32','M18 23H26M36 23H44M54 23H62'][n],k);
 const dial=path('M9 47A31 31 0 0 1 71 47',c,'none',5)+path('M40 47L58 26',w,'none',4)+dot(40,47,5,k);
 const moon=path('M49 7A26 26 0 1 0 68 44A28 28 0 0 1 49 7Z',c,p)+path('M61 10v14m-7-7h14',w);
 const calendar=path('M10 14H70V55H10ZM10 25H70M24 8V18M56 8V18',c,p)+[21,40,59].map(x=>dot(x,38,4,k)).join('');
 const cols=(labels)=>`<div class="rl-cols">${labels.map(x=>`<span>${x}</span>`).join('')}</div>`;
 function effortTime(){
  const line=(xs)=>path('M53 28H267',k,'none',2)+[53,160,267].map(x=>dot(x,28,10,xs.includes(x)?c:b,c)).join('');
  return `<div class="rl-art">${cols([tr('走る前','Before'),tr('走行中','During'),tr('走った後','After')])}<p class="rl-title">${tr('努力を感じる時点','When you feel effort')}</p>${svg(tr('走行中','During the run'),line([160]),52)}<p class="rl-title">${tr('疲労を感じ得る時点','When you may feel tired')}</p>${svg(tr('走る前・走行中・走った後','Before, during or after'),line([53,160,267]),52)}</div>`
 }
 function reference(){
  const labels=[tr('基準条件','Reference'),tr('別の速度条件','Other speed')];
  return `<div class="rl-art"><p class="rl-title">${tr('架空の例・同じ系列','Example · one series')}</p>${[100,120].map((v,i)=>`<p>${labels[i]} <b>${v}</b></p>${svg(labels[i]+' '+v,path(`M4 4H${4+v*2.6}V24H4Z`,c,c,1),28)}`).join('')}<p>${tr('100は安全の境界ではありません。','100 is not a safety threshold.')}</p></div>`
 }

 function tissues(id){
  const items={
   B01:[[tr('骨盤','Pelvis'),tr('股関節','Hip joint'),tr('太ももの骨','Thigh bone')],tr('お尻や太ももの前後の筋肉が、身体の支持や脚の動きに関わります。','The buttock and thigh muscles help support the body and move the leg.')],
   B02:[[tr('太ももの骨','Thigh bone'),tr('膝関節','Knee joint'),tr('すねの骨','Shin bone')],tr('ふくらはぎの筋肉の力は、アキレス腱を通じて踵に伝わります。','The Achilles tendon transmits force from the calf muscles to the heel.')],
   B03:[[tr('ふくらはぎの筋肉','Calf muscles'),tr('アキレス腱','Achilles tendon'),tr('踵の骨','Heel bone')],tr('足のアーチには、骨や靱帯、足底腱膜などが関わります。','Bones, ligaments and the plantar fascia help form the arch.')]
  }[id];
  return fig(tr('組織のつながり','Tissue relationships'),`<div class="rl-art"><ol class="rl-chain">${items[0].map((name,i)=>`<li><svg viewBox="0 0 48 48" aria-hidden="true">${i===1?path('M24 0V48',k)+dot(24,24,14,c)+dot(24,24,6,b):path(i?'M24 0V24':'M24 24V48',k)+dot(24,24,10,p,k)}</svg>${name}</li>`).join('')}</ol><p>${items[1]}</p></div>`,tr('つながりを示す模式図で、実際の形とは異なります。','A diagram of connections, not actual shapes.'));
 }
 function arch(n){
  const curve=y=>'M26 102Q96 '+y+' 160 '+y+'Q224 '+y+' 294 102';
  const d=path('M12 115H308',k)+(n?path(curve(37),k,'none',2,'stroke-dasharray="6 6"')+path('M160 12V65m-8-8 8 8 8-8',w):'')+path(curve(n?79:37),c,'none',6)+dot(26,102,9,c)+dot(294,102,9,c);
  return art(n?tr('荷重時の例。破線は荷重前。','Loaded example. Dashes show the initial shape.'):tr('荷重前のアーチの例','Example arch before loading'),d,126)+cols([tr('踵','Heel'),tr('前足部','Forefoot')])+`<p class="lesson-caption">${n?tr('破線は荷重前の形です。荷重でアーチの形が変わる例です。','The dashed line shows the initial shape. The arch can change under load.'):tr('荷重前の形を実線で示しています。','The solid line shows the initial arch shape.')}</p>`
 }
 const muscle={light:'./assets/explore-recovery/muscle-lengthening-light.svg',dark:'./assets/explore-recovery/muscle-lengthening-dark.svg'};
 function soreness(){
  return `<img data-rl-muscle alt="${tr('左は比較用。右は筋肉が外側へ伸びながら内側へ力を出す例。','Left: comparison. Right: the muscle lengthens outward while exerting force inward.')}" src="${muscle[globalThis.document?.documentElement?.dataset?.appTheme==='dark'?'dark':'light']}"><div class="rl-art"><p>${tr('右図の上の矢印は伸びる向き、下の矢印は筋肉が力を出す向きです。','On the right, the top arrows show lengthening and the bottom arrows show the direction of muscle force.')}</p></div>`+tile([[clock,tr('走行中・直後','During or just after'),tr('いつ、どこで気づいたか','When and where did you notice it?')],[moon,tr('翌日以降','The next day or later'),tr('その後、どう変わったか','How did it change?')]]);
 }

 function hill(n){
  const y=[99,65,31][n],z=130-y,a=[-15,0,15][n];
  const label=[tr('上り・身体を高い位置へ','Uphill · raising the body'),tr('平地・高さは変わらない','Level · no change in elevation'),tr('下り・制動する働き','Downhill · braking')][n];
  return art(label,path(`M32 ${y}L288 ${z}V124H32Z`,c,p)+`<g transform="rotate(${a} 160 65)">${right(52,47,216,k)}</g>`+dot(32,y,5,k)+dot(288,z,5,k),136)+`<p class="lesson-caption">${label}</p>`
 }
 function wet(n){
  let shirt=path('M75 18L113 7Q132 37 151 7L189 18L217 58L188 74L179 60V132H85V60L76 74L47 58Z',k,n?p:b)+path('M88 120H176M107 11Q132 51 157 11',k,'none',2);
  if(n)shirt+=drop(111,67,.72)+drop(153,86,.75)+drop(141,49,.55)+path('M10 26H50Q64 26 58 14Q52 7 46 14M8 42H46M13 90H51Q67 90 61 103Q57 110 49 105',c);
  return art(n?tr('濡れた服と風。右向きは熱の移動。','Wet clothing and wind. Rightward arrows show heat loss.'):tr('乾いた服と熱の移動','Dry clothing and heat transfer'),shirt+right(196,88,n?102:65,w)+(n?right(196,111,102,w):''),145)+`<p class="lesson-caption">${n?tr('濡れた服や風で身体が冷えやすくなることがあります。','Wet clothes and wind can increase cooling.'):tr('右向きの矢印は身体から外へ逃げる熱です。','The arrow shows heat leaving the body.')}</p>`
 }
 function surface(n){
  const pics=[path('M14 65H306V99H14Z',k,p)+path('M30 84H72M100 84H142M170 84H212M240 84H282',c)+path('M160 12V54m-7-7 7 7 7-7',w),path('M14 68L59 64L74 47L90 52L107 70L156 70L172 85L197 85L213 65L259 56L277 68H306V105H14Z',k,p)+dot(76,36,6,c)+dot(259,43,5,c),path('M14 83H306V105H14Z',k,p)+drop(82,43)+drop(158,26,.83)+drop(216,49,.67)+path('M40 74Q73 61 107 74T178 74T250 74H282',c)];
  const label=[tr('硬さ・踏んだときの沈み込みに注目','Hardness · consider how much the surface gives'),tr('凹凸・出っ張りやくぼみに注目','Unevenness · look for bumps and dips'),tr('濡れ・同じ道でも雨で滑りやすさが変わる','Wetness · rain can change grip on the same path')][n];
  return art(label,pics[n],120)+`<p class="lesson-caption">${label}</p>`
 }
 function place(n){
  const track=path('M110 27H210A46 46 0 1 1 210 119H110A46 46 0 1 1 110 27Z',k,p)+path('M110 46H210A27 27 0 1 1 210 100H110A27 27 0 1 1 110 46Z',c,b)+right(139,36,42)+path('M198 109h-42l7-6m-7 6 7 6',c);
  const belt=path('M66 87H254A15 15 0 0 1 254 117H66A15 15 0 0 1 66 87Z',k,p)+dot(67,102,8,b,c)+dot(253,102,8,b,c)+path('M228 85L252 26H213L218 41H244M248 32h24',k,'none',5)+path('M205 72H99l9-8m-9 8 9 8',c,'none',4)+right(99,102,106);
  const road=path('M29 122L144 15H176L291 122Z',k,p)+path('M160 24V34M160 46V64M160 80V110',c,'none',4);
  const d=[road,track,path('M15 126V27L160 5L305 27V126',k)+move(18,20,track,.89),belt][n];
  const label=[tr('道路・曲がり角や周囲の状況','Road · turns and surroundings'),tr('競技場・周回数とレーン','Track · laps and lanes'),tr('屋内走路・建物内のコース','Indoor track · a route inside a building'),tr('トレッドミル・上面のベルトは後ろへ','Treadmill · the top of the belt moves backwards')][n];
  return art(label,d,140)+`<p class="lesson-caption">${label}</p>`
 }

 function sleep(n){
  const time=n?tr('睡眠 7時間・途中の覚醒 1時間','7 h asleep · 1 h awake'):tr('睡眠 8時間・覚醒なし','8 h asleep · no time awake');
  const bar=(a,z)=>path(`M${a} 10H${z}V36H${a}Z`,c,c,1);
  return `<div class="rl-art" data-sleep="${n?420:480}" data-awake="${n?60:0}"><p class="rl-title">${tr('在床 8時間','8 h in bed')}</p>${svg(tr('23時から翌朝7時まで','23:00 to 07:00'),path('M4 10H316V36H4Z',k,p,2),46)}<div style="display:flex;justify-content:space-between"><b>23:00</b><b>07:00</b></div>${svg(time,n?bar(4,140.5)+bar(179.5,316)+path('M146 33l9-20m1 20 9-20m1 20 9-20',w):bar(4,316),46)}<p class="rl-title">${time}</p>${n?'<p>'+tr('斜線は起きていた時間です。','Hatching marks time awake.')+'</p>':''}</div>`
 }
 function week(n){
  const days=n?[0,2,5]:[0,5],label=n?tr('週3回・合計 9 km','3 runs · 9 km total'):tr('週2回・合計 6 km','2 runs · 6 km total');
  return art(label,Array.from({length:7},(_,i)=>move(7+i*44,8,days.includes(i)?path('M0 5H36V54H0Z',c,p)+path('M7 36Q9 32 9 24L15 22L20 29L29 32V38H7Z',c):path('M3 30H33',k))).join(''),72)+`<p class="lesson-caption">${label} · ${tr('靴は走る日、横線は走らない日','Shoes mark run days, dashes mark days off')}</p>`
 }
 const bowl=path('M10 30Q12 18 24 18Q32 4 45 12Q63 10 69 30',k,b)+path('M7 30H73Q65 53 40 53Q15 53 7 30ZM28 57H52',c,p)+path('M27 24l4-2m12-3 3 2m7 3h3',k);
 const fish=path('M6 33Q29 5 56 28L73 17V49L56 38Q29 60 6 33Z',c,p)+dot(22,31,3,k)+path('M33 21Q42 33 33 45',c);
 const view=path('M5 52L25 23L37 40L50 26L75 52Z',c,p)+dot(57,12,8,w)+path('M18 59H62',k);
 const chat=talk(1)+move(30,22,talk(2),.64);
 const salt=path('M21 23L33 12L46 23L33 36ZM44 41L53 32L62 41L53 50ZM15 45l6-6 6 6-6 6Z',k,p);

 function main(id){
  if(id==='A01')return fig(tr('同じ速さでも変わる会話の余裕','Same speed, different ease of talking'),tile([[talk(0),tr('会話を楽しめる','Conversation feels easy')],[talk(1),tr('話せるが歌うのは難しい','Can talk but singing is difficult')],[talk(2),tr('長い会話が難しい','Hard to keep a conversation going')]]),tr('会話だけでは安全性を判断できません。','Conversation alone cannot establish safety.'));
  if(id==='A03')return fig(tr('努力と疲労感を分けて振り返る','Consider effort and fatigue separately'),effortTime(),tr('塗りつぶした点は時点を示し、強さを表しません。','Filled dots show when, not how much.'));
  if(id==='A04')return fig(tr('変化を捉える四つの視点','Four ways to notice change'),tile([[dial,tr('速さ','Speed'),tr('同じ道でのペース','Pace on the same route')],[clock,tr('時間','Duration'),tr('走り続けられた長さ','How long you could keep running')],[talk(0),tr('余裕','Ease'),tr('走っているときの息づかい','How your breathing felt')],[peak,tr('自信','Confidence'),tr('自分にもできそうという感覚','Feeling that you can do it')]]));
  if(id==='A05')return fig(tr('同じ系列で基準と比べる','Compare within one series'),reference());

  if(['B01','B02','B03'].includes(id))return bodymap(id)+tissues(id);
  if(id==='B05')return fig(tr('筋肉の働きと、痛みに気づく時点','Muscle action and when soreness is noticed'),soreness(),tr('時点や場所だけでは原因を決められません。','Timing and location alone cannot identify the cause.'));
  if(id==='B06')return fig(tr('走る動きの三つの観点','Three aspects of running movement'),tile([
    [path('M12 54H68M40 18V48M31 39L40 48L49 39',c,'none',4)+path('M28 12H52V21H28Z',k,p),tr('支える','Support'),tr('片脚で身体を支える','Support the body on one leg')],
    [path('M10 54H70M24 22L50 45M42 43L50 45L49 36',w,'none',4)+path('M53 39L64 27M56 27H64V35',c,'none',4),tr('地面を押す','Push against the ground'),tr('力を地面に伝える','Transfer force to the ground')],
    [path('M12 54H68M40 15V48M24 30H56M24 30L16 38M56 30L64 38',c,'none',4)+dot(40,14,5,k),tr('姿勢を保つ','Maintain balance'),tr('関節・筋肉・姿勢の調整','Joint motion, muscle action and posture')]
  ]),tr('働きを示す記号で、姿勢や練習の指示ではありません。','Conceptual symbols, not form or exercise instructions.'));

  if(id==='C02')return fig(tr('路面を見る三つの視点','Three surface properties'),lessonDemo('surface',[tr('硬さ','Hardness'),tr('凹凸','Unevenness'),tr('濡れ','Wetness')]),tr('一つの性質で安全性は決まりません。','One property alone cannot determine safety.'));
  if(id==='C03')return fig(tr('場所と距離の測り方','Where and how distance is measured'),lessonDemo('place',[tr('道路','Road'),tr('競技場','Track'),tr('屋内走路','Indoor track'),tr('トレッドミル','Treadmill')]),tr('同じ距離でも、走る環境や測り方は異なります。','The same distance can involve different surroundings and measurement methods.'));

  if(id==='D01')return fig(tr('食事が支える二つの役割','Two roles of food'),tile([[bowl,tr('炭水化物・脂質','Carbohydrates and fats'),tr('走るときのエネルギー源','Sources of energy for running')],[fish,tr('たんぱく質','Protein'),tr('身体の組織を保ち、修復する材料','Helps maintain and repair tissues')]]),tr('食品は一例です。','Foods shown are examples.'));
  if(id==='D02')return fig(tr('汗に含まれるもの','What sweat contains'),tile([[drop(40,31,1.6),tr('水分','Water')],[salt,tr('塩分など','Salts and other substances')]]),tr('図の大きさは割合や補給量を表しません。','Symbol sizes do not indicate proportions or intake needs.'));
  if(id==='D04')return fig(tr('1回 3 kmで比べる架空の1週間','Example week · 3 km per run'),lessonDemo('week',[tr('週2回','Twice'),tr('週3回','Three times')]),tr('距離・時間、頻度、強さ、休養は別の観点です。練習の推奨例ではありません。','Distance, duration, frequency, intensity and rest are separate factors. This is not a training plan.'));
  if(id==='D05')return fig(tr('自分に合う楽しみ方','What makes a run enjoyable?'),tile([[view,tr('景色・気分転換','Scenery and a change of mood')],[chat,tr('人との交流','Connecting with others')],[peak,tr('自分なりの挑戦','A personal challenge')],[clock,tr('生活に合う時間','Time that fits your life')]]));

  if(id==='C05')return fig(tr('靴の三つの部分','Three parts of a shoe'),lessonDemo('shoe',[tr('上部','Upper'),tr('中間','Midsole'),tr('底面','Outsole')]),tr('上から、足を包む部分、クッションを担う層、地面に触れる底です。形や厚さは製品によって異なります。','From top to bottom: the upper wraps the foot, the midsole cushions, and the outsole meets the ground. Shapes and thicknesses vary.'));
  return null;
 }
 const conditioningPurpose=()=>fig(tr('準備運動と筋力練習の目的の違い','Different purposes of warm-up and strength training'),tile([[clock,tr('準備運動','Warm-up'),tr('その日の運動に備える','Prepare for this session')],[calendar,tr('筋力練習','Strength training'),tr('継続して身体能力を養う','Build capacity over time')]]));
 return {muscle,sleep,week,hill,wet,surface,place,arch,pace,humid,shoe,thumb,main,conditioningPurpose}
})();

function pace(n){return RL.pace(n)}
function sleep(n){return RL.sleep(n)}
function hill(n){return RL.hill(n)}
function bodymap(id){let configs={B01:[['front',[[1,180,217],[3,175,263]]],['back',[[2,180,214],[4,176,268]]]],B02:[['front',[[5,176,311],[6,176,350]]],['back',[[7,175,345]]]],B03:[['front',[[8,177,394]]],['back',[[9,175,395]]],['sole',[[10,157,361],[11,154,266],[12,154,175]]]]};let names={1:tr('股関節','Hip'),2:tr('お尻','Buttock'),3:tr('太もも前','Front thigh'),4:tr('太もも後ろ','Back thigh'),5:tr('膝','Knee'),6:tr('すね','Shin'),7:tr('ふくらはぎ','Calf'),8:tr('足首','Ankle'),9:tr('アキレス腱','Achilles tendon'),10:tr('踵','Heel'),11:tr('足裏中央','Midfoot'),12:tr('足裏前部','Forefoot')};let s='',labels=[];const group=configs[id],w=320/group.length;group.forEach(([k,pins],i)=>{let crop=k==='sole'?'70 95 160 320':id==='B01'?'70 180 160 130':id==='B02'?'70 285 160 130':'70 365 160 75';let x0=id==='B03'?(k==='sole'?81:i*160+5):i*w+4,ww=id==='B03'?(k==='sole'?158:150):w-8,yy=id==='B03'&&k==='sole'?207:25,hh=k==='sole'?220:155;let rr=k==='sole'?14:10;s+=`<svg aria-hidden="true" focusable="false" x="${x0}" y="${yy}" width="${ww}" height="${hh}" viewBox="${crop}"><g class="bodyfill">${BODY_REGION_VIEWS.find(v=>v.key===k).silhouette}</g>${pins.map(([n,x,y])=>`<circle class="pin" cx="${x}" cy="${y}" r="${rr}"/><text class="pintext" style="font-size:${k==='sole'?17:13}px" x="${x}" y="${y}">${n}</text>`).join('')}</svg>`+tx(x0+ww/2,yy-9,k==='front'?tr('前面','Front'):k==='back'?tr('後面','Back'):tr('足裏','Sole'),'small');pins.forEach(([n])=>labels.push([n,names[n]]))});return fig(tr('部位の位置を確認','Locate the regions'),svg(tr('部位位置の模式図','Schematic region locations'),s,id==='B03'?438:188),tr('位置の目安。組織断面・病変の図ではありません。','Location guide, not a tissue or injury map.'),`<ul class="diagramlist">${labels.sort((a,b)=>a[0]-b[0]).map(([n,t])=>`<li>${n}. ${esc(t)}</li>`).join('')}</ul>`)}

function lessonDemo(kind,labels){return `<div class="lesson-demo" data-kind="${kind}"><div class="demo" role="group" aria-label="${tr('場面を切り替える','Choose a scene')}">${labels.map((x,i)=>`<button type="button" data-choice="${i}" aria-pressed="${i===0}">${esc(x)}</button>`).join('')}</div><div class="lesson-stage" aria-live="polite">${lessonScene(kind,0)}</div></div>`;}
function lessonScene(kind,n){if(["arch","wet","humid","surface","place","week","shoe"].includes(kind))return RL[kind](n);
 if(kind==='phase'||kind==='strike'){const phases=[tr('接地：支持期の始まり','Contact: stance begins'),tr('支持中：体重を支える','Stance: support'),tr('離地直前：足から力を伝える','Before toe-off: transmit force'),tr('遊脚：次の接地へ脚を運ぶ','Swing: move towards next contact')];const strikes=[tr('踵寄りが先に触れる例','Heel area contacts first'),tr('中央付近が先に触れる例','Midfoot area contacts first'),tr('前足部寄りが先に触れる例','Forefoot area contacts first')];const caption=(kind==='phase'?phases:strikes)[n];return `${kind==='phase'?trackedPhaseMarkup(n,caption+tr('（Aの印が付いた足）',' (tracked foot marked A)')):`<img src="./assets/editorial/body-study-${kind}${n}.svg" alt="${esc(caption)}" style="width:100%;max-height:none;display:block;border-radius:8px">`}<p class="lesson-caption">${esc(caption)}</p>`;}
 return '';
}
function secondDiagram(id){if(id==='B06')return RL.conditioningPurpose();if(id==='B04')return fig(tr('最初に接地する場所の違い','Different initial contact locations'),lessonDemo('strike',[tr('踵寄り','Rearfoot'),tr('中央付近','Midfoot'),tr('前足部寄り','Forefoot')]),tr('接地様式の例。推奨・採点ではありません。','Examples, not recommendations or a score.'));if(id==='B03')return fig(tr('アーチの形の変化','How arch shape can change'),lessonDemo('arch',[tr('荷重前の例','Before loading'),tr('荷重時の例','Under load')]),tr('大きさは説明用です。','Illustrative, not quantitative.'));if(id==='C04')return fig(tr('濡れと風の影響','Wetness and wind'),lessonDemo('wet',[tr('乾いた衣服','Dry clothing'),tr('濡れた衣服と風','Wet / windy')]),tr('冷えの仕組みの概念図。体温予測ではありません。','Conceptual cooling illustration, not a body-temperature prediction.'));return '';}

function diagram(id){const revised=RL.main(id);if(revised!==null)return revised;let s='',label='',cap=''; switch(id){
case 'A02':return fig(tr('配分を変えてみる','Explore pacing patterns'),`<div data-v2-demoviz aria-live="polite">${pace(0)}</div>`,tr('合計・平均が同じでも区間の時間は変わります。','Different splits can have the same total and average.'),chips([tr('一定','Even'),tr('序盤速め','Fast start'),tr('序盤控えめ','Gentle start')]));
case 'B04':return fig(tr('一歩の動きを追う','Explore a stride'),lessonDemo('phase',[tr('接地','Contact'),tr('支持中','Stance'),tr('離地直前','Before toe-off'),tr('遊脚','Swing')]),tr('Aの印が付いた靴の脚を追います。代表的な動作の模式図であり、時間・角度の計測値ではありません。','Follow the shoe marked A. Illustrative phases, not measured timings or angles.'));
case 'B07':return ''; // Safety is immediate plain text, no game or simulated triage.
case 'C01':return fig(tr('坂の向きを変えてみる','Explore slope direction'),`<div data-v2-demoviz aria-live="polite">${hill(0)}</div>`,tr('勾配の概念図。実測値・負荷推定ではありません。','A schematic, not a measurement or load estimate.'),chips([tr('上り','Uphill'),tr('平地','Level'),tr('下り','Downhill')]));
case 'C04':return fig(tr('湿度と汗の蒸発','Humidity and sweat evaporation'),lessonDemo('humid',[tr('比較的乾いた空気','Drier air'),tr('湿度の高い空気','Humid air')]),tr('矢印は蒸発の説明用。量・WBGT・安全性の算出ではありません。','Arrows are illustrative; no evaporation rate, WBGT or safety calculation.'));
case 'D03':return fig(tr('在床時間と睡眠時間','Time in bed and time asleep'),`<div data-v2-demoviz aria-live="polite">${sleep(0)}</div>`,tr('23時〜7時の架空例。休養感は時間と別の情報です。','Illustrative 23:00–07:00 interval; how rested you feel is separate.'),chips([tr('8時間眠る例','8 h asleep'),tr('途中で覚醒する例','Awake for part')]));
}return ''}
return {thumbnail:RL.thumb,figureForPart(id,i){return i===0?diagram(id):i===1?secondDiagram(id):'';},bind(host,id){for(const group of host.querySelectorAll('.lesson-demo')){for(const btn of group.querySelectorAll('[data-choice]'))btn.addEventListener('click',()=>{group.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));group.querySelector('.lesson-stage').innerHTML=lessonScene(group.dataset.kind,+btn.dataset.choice);});}for(const b of host.querySelectorAll('[data-demo]'))b.addEventListener('click',()=>{const n=+b.dataset.demo,figure=b.closest('figure');if(!figure)return;figure.querySelectorAll('[data-demo]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));figure.querySelector('[data-v2-demoviz]').innerHTML=id==='A02'?pace(n):id==='C01'?hill(n):sleep(n);});}};
}
