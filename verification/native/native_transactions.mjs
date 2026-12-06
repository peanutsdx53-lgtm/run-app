/* Isolated test origin only. No production data; browser storage is real in the native runner. */
export async function runNativeTransactions(load, storage, legacyFixture) {
  const [g,a,b,v2,u,c,m,snap,atomic]=await Promise.all(['gpsReplayIndexedDbStore','annotationStore','annotationBackup','portableDataV2','gpsPrivatePortableUiFlow','manualRunCanonical','manualRunStore','gpsReflectionBackupSnapshot','gpsPrivateAtomicRestore'].map(load));
  const rows=[];const ck=(name,passed,detail)=>rows.push({name,passed:!!passed,detail});
  const good=(x)=>{if(!x?.ok)throw Error(JSON.stringify(x));return x};
  const choice={includeGps:true,includeGpsReflections:true};const confirm={...choice,confirmPrivateRestore:true};
  const draft={date:'2026-12-01',distance:'3',minutes:'30',activityGait:'WALK',runningFormat:'CONTINUOUS_RUN',gradeMode:'UNKNOWN',surfaceMode:'UNKNOWN'};
  const read=async()=>good(await c.readCanonical());
  const restoreOther=async(text)=>{const r=await c.portableMutation(storage,s=>v2.restorePortableBase(s,text));return r.ok?v2.restorePortableAnnotations(text,r):r};
  const clear=async()=>{const r=await c.portableMutation(storage,s=>v2.removeAllPortableBase(s));return r.ok?v2.removeAllPortableAnnotations(r):r};
  try {
    good(await c.initialize());const initial=await read();const s0=good(await snap.readGpsPrivateBackupSnapshot(choice));
    const db=good(await a.openAnnotationStore()).value.db;
    const a0=good(await b.snapshotAnnotationStore(db)).value;
    const fresh=initial.read.records.length===0&&s0.gps.summaries.length===0&&s0.reflections.events.length===0&&a0.events.length===0;
    ck('fresh isolated databases',fresh);if(!fresh)throw Error('Refuse nonempty origin');
    storage.setItem('acceptance-unrelated-fixture','keep');
    const manual=good(await c.mutate(st=>m.saveManualRun(st,draft,{requestId:'run-v1-12345678-1234-1234-1234-123456789abc'})));
    const raw=(await read()).raw;ck('manual canonical write',typeof raw==='string');
    // Valid staged mutation followed by failure: the app must abort without committing it.
    const refused=await c.mutate(st=>{const r=m.saveManualRun(st,{...draft,distance:'4'},{requestId:'run-v1-12345678-1234-1234-1234-123456789abd'});if(!r.ok)throw Error('fixture staging failed');return {ok:false,reason:'fixture abort'};});
    ck('manual transaction abort preserves bytes',!refused.ok&&(await read()).raw===raw);
    const ref={sourceType:'MANUAL',recordId:manual.record.id};
    const req={recordRef:ref,fieldKey:'memo',operation:'ADD',payload:{text:'annotation fixture'},expectedHeadEventId:null,expectedRevision:0,clientRequestId:'request-fixture001',eventId:'event-fixture001',declaredPhase:'AFTER',timeBasis:'UNKNOWN',assessedAt:null,enteredAt:'2026-12-01T00:00:00.000Z'};
    const created=good(await a.appendAnnotation(db,req));ck('annotation add',created.ok);
    const duplicate=await a.appendAnnotation(db,req);ck('annotation idempotence',duplicate.ok&&duplicate.value.duplicate);
    const stale=await a.appendAnnotation(db,{...req,eventId:'event-fixture002',clientRequestId:'request-fixture002',operation:'CORRECT'});ck('stale annotation refused',!stale.ok);
    const edit={...req,eventId:'event-fixture002',clientRequestId:'request-fixture002',operation:'CORRECT',expectedRevision:1,expectedHeadEventId:created.value.event.eventId,payload:{text:'edited fixture'}};
    good(await a.appendAnnotation(db,edit));ck('annotation correction retains original',good(await b.snapshotAnnotationStore(db)).value.events.length===2&&(await read()).raw===raw);
    const track=[0,1,2].map(i=>({t:1700000000000+i*10000,km:i*.025,breakBefore:false,lat:35+i*.0001,lon:139,ele:null,altitudeAccuracy:null,altitudeQuality:'missing',activity:'JOGGING'}));
    const session={phase:'finished',activity:'JOGGING',distanceM:50,elapsedMs:20000,accepted:3,rejected:0,track,replayTrack:track,replayTrackAvailable:true};
    const saved=good(await g.saveGpsV2Run(session,{date:'2026-12-01',saveDetails:true,requestId:'gps-v2-12345678-1234-4234-8234-123456789abc'}));
    const gr={sourceType:'GPS_V2',recordId:saved.summary.id};ck('GPS summary and detail stored',good(await snap.readGpsPrivateBackupSnapshot(choice)).gps.details.length===1);
    const note={action:'CREATE',expectedLastEventId:null,expectedRevision:0,noteId:'gps-refnote-fixture001',recordRef:gr,requestId:'gps-refrequest-fixture001',text:'PRIVATE_FIXTURE'};
    const n=good(await g.commitGpsV2ReflectionChange(note));ck('private note created',n.ok);
    ck('private duplicate refused',!(await g.commitGpsV2ReflectionChange(note)).ok);
    const next={...note,action:'EDIT',requestId:'gps-refrequest-fixture002',expectedRevision:n.revision,expectedLastEventId:n.latestEventId,text:'PRIVATE_NEW'};
    const edited=good(await g.commitGpsV2ReflectionChange(next));ck('private correction stored',edited.ok);
    ck('private stale edit refused',!(await g.commitGpsV2ReflectionChange({...next,requestId:'gps-refrequest-fixture003'})).ok);
    const v2b=good(await c.snapshotTask(storage,st=>v2.exportPortableBackup(st,{includeGps:true})));const v3b=good(await c.snapshotTask(storage,st=>u.exportPrivatePortableV3(st)));
    ck('v2 excludes private note',!v2b.text.includes('PRIVATE_'));ck('v3 includes current note only',v3b.text.includes('PRIVATE_NEW')&&!v3b.text.includes('PRIVATE_FIXTURE'));
    good(await clear());ck('clear all isolated app stores',(await read()).read.records.length===0&&good(await b.snapshotAnnotationStore(db)).value.events.length===0&&good(await snap.readGpsPrivateBackupSnapshot(choice)).gps.summaries.length===0);
    ck('unrelated storage preserved',storage.getItem('acceptance-unrelated-fixture')==='keep');
    good(await restoreOther(v2b.text));ck('v2 actual restore original bytes',(await read()).raw===raw&&good(await b.snapshotAnnotationStore(db)).value.events.length===2);
    ck('v2 private omitted',good(await snap.readGpsPrivateBackupSnapshot(choice)).reflections.contents.length===0);
    const repeated=await restoreOther(v2b.text);ck('v2 repeat idempotent',repeated.ok&&repeated.annotationsAdded===0);
    good(await clear());
    const no=await u.restorePrivatePortableV3(c.viewStorage(storage),v3b.text,{confirmed:false,restoreOthers:restoreOther});ck('v3 explicit confirmation required',!no.ok&&good(await snap.readGpsPrivateBackupSnapshot(choice)).gps.summaries.length===0);
    // Deliberate failure of the later-store callback, not a simulated browser fault.
    const partial=await u.restorePrivatePortableV3(c.viewStorage(storage),v3b.text,{confirmed:true,restoreOthers:async()=>({ok:false,code:'FIXTURE',reason:'later step intentionally refused'})});
    ck('v3 later-store failure reported partial',!partial.ok&&partial.partial===true);
    ck('v3 partial GPS note committed, manual not committed',good(await snap.readGpsPrivateBackupSnapshot(choice)).reflections.contents.length===1&&(await read()).read.records.length===0);
    good(await u.restorePrivatePortableV3(c.viewStorage(storage),v3b.text,{confirmed:true,restoreOthers:restoreOther}));
    const restored=good(await snap.readGpsPrivateBackupSnapshot(choice));ck('v3 retry restores canonical and annotation',(await read()).raw===raw&&good(await b.snapshotAnnotationStore(db)).value.events.length===2);ck('v3 private text and metadata restored',restored.reflections.contents[0]?.text==='PRIVATE_NEW'&&restored.reflections.events.length===2);
    const del={action:'DELETE',recordRef:gr,noteId:note.noteId,requestId:'gps-refrequest-fixture004',expectedRevision:edited.revision,expectedLastEventId:edited.latestEventId};good(await g.commitGpsV2ReflectionChange(del));
    const dead=good(await snap.readGpsPrivateBackupSnapshot(choice));ck('private deletion removes text retains metadata',dead.reflections.contents.length===0&&dead.reflections.events.length===3&&!JSON.stringify(dead.reflections).includes('PRIVATE_NEW'));
    const resurrection=await atomic.restoreGpsPrivateV3Atomic(v3b.text,confirm);ck('deleted private note cannot be restored over current',!resurrection.ok&&good(await snap.readGpsPrivateBackupSnapshot(choice)).reflections.contents.length===0);
    good(await g.deleteGpsV2Run(gr.recordId));const end=good(await snap.readGpsPrivateBackupSnapshot(choice));ck('GPS individual delete dependent records',end.gps.summaries.length===0&&end.gps.details.length===0&&end.reflections.events.length===0);ck('GPS deletion preserves manual and annotations',(await read()).raw===raw&&good(await b.snapshotAnnotationStore(db)).value.events.length===2);
    if(legacyFixture){const text=JSON.stringify(legacyFixture);const r=await g.importGpsV2Backup(text);ck('old GPS fixture real import',r.ok&&r.added===2);const ex=good(await g.exportGpsV2Backup());const out=JSON.parse(ex.text);ck('old GPS scientific bytes unchanged',legacyFixture.summaries.every(s=>JSON.stringify(s)===JSON.stringify(out.summaries.find(x=>x.id===s.id)))&&legacyFixture.details.every(s=>JSON.stringify(s)===JSON.stringify(out.details.find(x=>x.id===s.id))));const r2=await g.importGpsV2Backup(text);ck('legacy import idempotent',r2.ok&&r2.added===0&&r2.skipped===2);const bad=structuredClone(legacyFixture);bad.summaries[0].date='2026-12-02';const conflict=await g.importGpsV2Backup(JSON.stringify(bad));ck('legacy conflict preserves stored records',!conflict.ok&&JSON.stringify(JSON.parse(good(await g.exportGpsV2Backup()).text))===JSON.stringify(out));}

    // Real IndexedDB regression for exploration notes; two existing synthetic GPS parents.
    const iq=await load('gpsReflectionScreen');
    const refs=good(await g.readGpsV2Summaries()).records.map(x=>({sourceType:'GPS_V2',recordId:x.id}));
    if(refs.length!==2)throw Error('Expected two GPS parents for inquiry regression');
    const [aRef,bRef]=refs,topicId='running-effort',createText='GPS_INQUIRY_TEST_ORIGINAL',editText='GPS_INQUIRY_TEST_REVISED';
    const create=await iq.changeGpsInquiryNote({ref:aRef,topicId,text:createText});
    ck('inquiry native create',create.ok);
    const aRead=good(await iq.readPrivateGpsRunNotes(aRef.recordId)),bRead=good(await iq.readPrivateGpsRunNotes(bRef.recordId)),iNote=aRead.notes.find(x=>x.topicId===topicId);
    ck('inquiry typed parent and topic retained',iNote?.text===createText&&iNote?.recordRef.recordId===aRef.recordId&&iNote?.recordRef.sourceType==='GPS_V2');
    ck('inquiry no cross record leakage',bRead.notes.length===0);
    if(!iNote)throw Error('Inquiry native note missing');
    const wrong=await iq.changeGpsInquiryNote({ref:bRef,topicId,note:iNote,text:'WRONG',action:'EDIT'});
    ck('inquiry rejects wrong parent',!wrong.ok);
    const missing=await iq.changeGpsInquiryNote({ref:{sourceType:'GPS_V2',recordId:'gps-v2-ffffffff-ffff-4fff-8fff-ffffffffffff'},topicId,text:'WRONG'});
    ck('inquiry rejects missing parent',!missing.ok);
    const modified=await iq.changeGpsInquiryNote({ref:aRef,topicId,note:iNote,text:editText,action:'EDIT'});
    const editedNote=good(await iq.readPrivateGpsRunNotes(aRef.recordId)).notes.find(x=>x.noteId===iNote.noteId);
    ck('inquiry edit keeps exact link',modified.ok&&editedNote?.text===editText&&editedNote?.topicId===topicId&&editedNote?.revision===2);
    const staleIq=await iq.changeGpsInquiryNote({ref:aRef,topicId,note:iNote,text:'WRONG',action:'EDIT'});
    ck('inquiry stale edit refused',!staleIq.ok&&good(await iq.readPrivateGpsRunNotes(aRef.recordId)).notes.find(x=>x.noteId===iNote.noteId)?.text===editText);
    const ordinary=good(await c.snapshotTask(storage,st=>v2.exportPortableBackup(st,{includeGps:true})));
    ck('inquiry private excluded ordinary backup',!ordinary.text.includes('GPS_INQUIRY_TEST')&&!ordinary.text.includes(iNote.noteId));
    const privateBundle=good(await c.snapshotTask(storage,st=>u.exportPrivatePortableV3(st)));
    ck('inquiry private backup current text only',privateBundle.text.includes(editText)&&privateBundle.text.includes(iNote.noteId)&&!privateBundle.text.includes(createText));
    good(await g.clearGpsV2Runs());
    const restoredIq=await atomic.restoreGpsPrivateV3Atomic(privateBundle.text,confirm);
    const restoredNote=good(await iq.readPrivateGpsRunNotes(aRef.recordId)).notes.find(x=>x.noteId===iNote.noteId);
    ck('inquiry consented restore exact parent and topic',restoredIq.ok&&restoredNote?.text===editText&&restoredNote?.topicId===topicId&&restoredNote?.recordRef.recordId===aRef.recordId);
    const deletedIq=await iq.changeGpsInquiryNote({ref:aRef,topicId,note:restoredNote,action:'DELETE'});
    const afterDelete=good(await snap.readGpsPrivateBackupSnapshot(choice));
    ck('inquiry deletion erases text and keeps metadata',deletedIq.ok&&!afterDelete.reflections.contents.some(x=>x.noteId===iNote.noteId)&&!JSON.stringify(afterDelete.reflections).includes(editText)&&afterDelete.reflections.events.filter(x=>x.noteId===iNote.noteId).length===3);
    const reCreate=await atomic.restoreGpsPrivateV3Atomic(privateBundle.text,confirm);
    ck('inquiry deleted note cannot resurrect over existing metadata',!reCreate.ok&&good(await iq.readPrivateGpsRunNotes(aRef.recordId)).notes.length===0);
    good(await clear());ck('final cleanup only isolated origin',(await read()).read.records.length===0&&good(await snap.readGpsPrivateBackupSnapshot(choice)).gps.summaries.length===0&&storage.getItem('acceptance-unrelated-fixture')==='keep');storage.removeItem('acceptance-unrelated-fixture');
  }catch(e){ck('unexpected fixture or implementation failure',false,String(e.stack||e));}
  return rows;
}
