/* Local A4 PDF fallback for installed web apps. Export only the selected,
   already localized report, not the editor, underlying records or storage. */
const WIDTH=794,HEIGHT=1123,MARGIN=48,SCALE=2;
const hidden=el=>el.hidden||el.classList.contains('cp-hidden')||el.classList.contains('number')||el.classList.contains('cp-period-original')||el.classList.contains('cp-period-only')&&!el.classList.contains('cp-printed')||el.style.display==='none'||['SCRIPT','STYLE','INPUT','TEXTAREA','SELECT','BUTTON'].includes(el.tagName);
const cleanText=s=>s.replace(/\r\n?/g,'\n').replace(/[\t\u00a0]+/g,' ').trim();
function svgBlock(el){
 const vb=el.viewBox.baseVal;if(!(vb.width>0&&vb.height>0))throw Error('Invalid report figure');
 const clone=el.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',String(vb.width));clone.setAttribute('height',String(vb.height));
 clone.setAttribute('font-family','sans-serif');
 return {kind:'figure',svg:new XMLSerializer().serializeToString(clone),width:vb.width,height:vb.height};
}
// A synchronous snapshot: later edits cannot modify an in-flight PDF.
export function consultationPdfSnapshot(host){
 const pages=[];
 for(const sheet of host.querySelectorAll('.cp-paper-scale')){
  if(hidden(sheet))continue;
  const paper=sheet.querySelector('.cp-paper');if(!paper||hidden(paper))continue;
  const blocks=[];
  function walk(el){
   if(hidden(el))return;
   if(el.matches('.cp-body-figures')){
    const figures=[...el.querySelectorAll('figure')].filter(f=>!hidden(f)).map(f=>({...svgBlock(f.querySelector('svg')),caption:cleanText(f.querySelector('figcaption')?.textContent||'')}));
    if(figures.length)blocks.push({kind:'figures',figures});return;
   }
   if(el.localName==='svg'){
    if(!el.classList.contains('cp-reference-swatch'))blocks.push(svgBlock(el));return;
   }
   if(el.matches('tr')){
    const text=[...el.cells].filter(cell=>!hidden(cell)).map(cell=>cleanText(cell.textContent)).join('    |    ');
    const swatch=el.querySelector('.cp-reference-swatch rect')?.getAttribute('fill');
    if(text)blocks.push({kind:'text',text,small:true,swatch});return;
   }
   if(el.matches('.cp-fact,.cp-condition')){
    const text=[...el.children].filter(child=>!hidden(child)).map(child=>cleanText(child.textContent)).join('  :  ');
    if(text)blocks.push({kind:'text',text,bold:true});return;
   }
   if(el.matches('.cp-section-heading,.cp-report-head h2,.cp-report-kicker,.cp-report-sub,.cp-mini-pill,h4,.cp-explain-title,.cp-explain-formula,figcaption')){
    const text=cleanText(el.textContent);if(text)blocks.push({kind:'text',text,heading:el.matches('.cp-section-heading,.cp-report-head h2'),bold:true});return;
   }
   if(el.matches('.cp-purpose,[data-report-observation],[data-report-question]')){
    const text=cleanText(el.textContent);if(text)blocks.push({kind:'text',text});return;
   }
   let pending='';
   const flush=()=>{const text=cleanText(pending);if(text)blocks.push({kind:'text',text,small:el.matches('.cp-txtmeta,.cp-footer')});pending='';};
   for(const n of el.childNodes){
    if(n.nodeType===3)pending+=n.data;
    else if(n.nodeType===1&&!hidden(n)){
     if(n.matches('br'))pending+='\n';
     else if(n.matches('strong,span,small,b')&&!n.querySelector('svg')&&!n.children.length&&!n.matches('.cp-bubble,.cp-mini-pill'))pending+=' '+n.textContent+' ';
     else{flush();walk(n);}
    }
   }
   flush();
  }
  walk(paper);if(blocks.length)pages.push(blocks);
 }
 return pages;
}
function figureImage(block){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not render report figure'));
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(block.svg);
 });
}
function jpegBytes(canvas){
 const data=canvas.toDataURL('image/jpeg',0.9);
 if(!data.startsWith('data:image/jpeg;base64,'))throw Error('Could not render PDF page');
 return Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0));
}
// PDF 1.4 image pages with byte-accurate offsets; no external library or server.
export function consultationPdfBlob(images,width=WIDTH*SCALE,height=HEIGHT*SCALE){
 if(!images.length)throw Error('No selected report pages');
 const enc=new TextEncoder(),chunks=[],offsets=[0];let length=0;
 const add=x=>{const bytes=typeof x==='string'?enc.encode(x):x;chunks.push(bytes);length+=bytes.length;};
 const obj=(n,body,stream)=>{offsets[n]=length;add(n+' 0 obj\n'+body);if(stream){add('\nstream\n');add(stream);add('\nendstream');}add('\nendobj\n');};
 add('%PDF-1.4\n%RunLoad\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(const [i,image] of images.entries()){
  const n=3+i*3;const ops=enc.encode('q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n');
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
  obj(n+1,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>',image);
  obj(n+2,'<< /Length '+ops.length+' >>',ops);
 }
 const xref=length;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
export async function buildConsultationPdf(pages,doc=document){
 const canvas=doc.createElement('canvas');canvas.width=WIDTH*SCALE;canvas.height=HEIGHT*SCALE;
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.scale(SCALE,SCALE);
 const images=[];let y=MARGIN;
 const start=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,WIDTH,HEIGHT);ctx.fillStyle='#147987';ctx.fillRect(MARGIN,MARGIN-12,WIDTH-2*MARGIN,4);y=MARGIN+6;};
 const finish=()=>{ctx.fillStyle='#395b68';ctx.font='14px sans-serif';ctx.textAlign='right';ctx.fillText(String(images.length+1),WIDTH-MARGIN,HEIGHT-25);ctx.textAlign='left';images.push(jpegBytes(canvas));};
 const room=h=>{if(y+h>HEIGHT-MARGIN){finish();start();}};
 try{
  for(const blocks of pages){
   start();
   for(const block of blocks){
    if(block.kind==='figures'){
     const cell=(WIDTH-2*MARGIN)/block.figures.length,h=210;room(h+32);
     for(const [i,f] of block.figures.entries()){
      const img=await figureImage(f),scale=Math.min((cell-12)/f.width,h/f.height),w=f.width*scale,ih=f.height*scale;
      const center=MARGIN+(i+.5)*cell;ctx.drawImage(img,center-w/2,y+(h-ih)/2,w,ih);
      ctx.fillStyle='#395b68';ctx.font='15px sans-serif';ctx.textAlign='center';ctx.fillText(f.caption,center,y+h+19,cell-8);ctx.textAlign='left';
     }
     y+=h+32;continue;
    }
    if(block.kind==='figure'){
     const img=await figureImage(block);const scale=Math.min((WIDTH-2*MARGIN)/block.width,250/block.height);const w=block.width*scale,h=block.height*scale;
     room(h+12);ctx.drawImage(img,MARGIN+(WIDTH-2*MARGIN-w)/2,y,w,h);y+=h+12;continue;
    }
    const size=block.heading?23:block.small?15:18,leading=Math.ceil(size*1.5);
    const font=(block.heading||block.bold?'700 ':'400 ')+size+'px system-ui, sans-serif';
    ctx.font=font;
    const lines=[];
    for(const paragraph of block.text.split('\n')){
     let line='';for(const ch of paragraph){if(line&&ctx.measureText(line+ch).width>WIDTH-2*MARGIN-(block.swatch?24:0)){lines.push(line);line=ch;}else line+=ch;}lines.push(line);
    }
    if(block.heading)room(leading*Math.min(lines.length+1,3)+8);
    for(const [i,line] of lines.entries()){room(leading);ctx.font=font;if(block.swatch&&i===0){ctx.fillStyle=block.swatch;ctx.fillRect(MARGIN,y+4,15,15);ctx.strokeStyle='#52636b';ctx.strokeRect(MARGIN,y+4,15,15);}ctx.fillStyle=block.heading?'#125a67':'#213b49';ctx.fillText(line,MARGIN+(block.swatch?24:0),y+size);y+=leading;}
    y+=block.heading?10:5;
   }
   finish();
  }
  return consultationPdfBlob(images);
 }finally{canvas.width=0;canvas.height=0;}
}
export function mountConsultationPdf(host,redraw,signal){
 const print=host.querySelector('#cp-print'),actions=print.parentElement,doc=host.ownerDocument,win=doc.defaultView;
 const standalone=win.navigator.standalone===true||win.matchMedia('(display-mode: standalone)').matches;
 const en=()=>doc.documentElement.lang==='en';const tr=(ja,eng)=>en()?eng:ja;
 const prepare=standalone?print:doc.createElement('button');
 if(!standalone){prepare.type='button';prepare.className='cp-button';prepare.dataset.consultationPdf='';actions.append(prepare);}
 prepare.textContent=tr('PDFファイルを作成','Create PDF file');
 const hint=doc.createElement('p');hint.className='cp-description cp-output-hint';
 hint.textContent=standalone?tr('アプリ内で画像形式のA4 PDFを作成します。','Creates an image-based A4 PDF in the app.'):tr('印刷画面：端末の印刷機能（対応端末ではPDF保存も可能）。PDFファイル：アプリ内で画像形式のA4 PDFを作成。','Print dialog: device printing (PDF saving if supported). PDF file: creates an image-based A4 PDF in the app.');
 actions.insertAdjacentElement('afterend',hint);
 const output=doc.createElement('div');output.dataset.consultationPdfOutput='';output.hidden=true;
 const status=doc.createElement('p');status.className='cp-description';status.setAttribute('role','status');
 const save=doc.createElement('a');save.className='cp-button';save.hidden=true;
 const share=doc.createElement('button');share.type='button';share.className='cp-button';share.hidden=true;
 output.append(status,save,share);hint.insertAdjacentElement('afterend',output);
 let generation=0,url=null,file=null;
 const clear=()=>{generation++;if(url)URL.revokeObjectURL(url);url=null;file=null;save.removeAttribute('href');save.hidden=true;share.hidden=true;output.hidden=true;status.textContent='';prepare.disabled=print.disabled;};
 signal.addEventListener('abort',clear,{once:true});
 const invalidate=()=>{clear();prepare.disabled=print.disabled;};
 if(!standalone)print.addEventListener('click',()=>{redraw();if(!print.disabled)win.print();},{signal});
 prepare.addEventListener('click',async()=>{
  redraw();if(print.disabled)return;
  const token=++generation;output.hidden=false;status.textContent=tr('PDFを作成しています…','Preparing PDF…');prepare.disabled=true;
  try{
   const snapshot=consultationPdfSnapshot(host);const blob=await buildConsultationPdf(snapshot,doc);
   if(token!==generation||signal.aborted||!host.isConnected)return;
   const name=tr('活動記録・相談共有レポート.pdf','Activity Consultation Report.pdf');
   file=new File([blob],name,{type:'application/pdf'});url=URL.createObjectURL(blob);
   save.href=url;save.download=name;save.textContent=tr('PDFを開く・保存','Open / Save PDF');save.hidden=false;
   share.textContent=tr('PDFを共有・印刷','Share / Print PDF');
   try{share.hidden=!(typeof win.navigator.share==='function'&&win.navigator.canShare?.({files:[file]}));}catch{share.hidden=true;}
   status.textContent=tr('PDFを作成しました。保存、または共有メニューから印刷してください。画像形式のA4 PDFです。','PDF ready. Save it or print from the share menu. This is an image-based A4 PDF.');
  }catch{if(token===generation&&!signal.aborted)status.textContent=tr('PDFを作成できませんでした。もう一度お試しください。','Could not create the PDF. Please try again.');}
  finally{if(token===generation&&!signal.aborted)prepare.disabled=prepare===print?false:print.disabled;}
 },{signal});
 share.addEventListener('click',async()=>{
  if(!file)return;const token=generation;
  try{await win.navigator.share({files:[file]});}catch(e){if(token===generation&&e?.name!=='AbortError')status.textContent=tr('共有できませんでした。PDFを保存してから印刷してください。','Sharing failed. Save the PDF and print it from your device.');}
 },{signal});
 return invalidate;
}
