// Report failed local image loads without changing the source or attribution.
export function markEditorialPhotoFailures(host){const fail=e=>{if(e.target.matches?.('.atlas-photo-thumb img,.atlas-photo-frame img'))e.target.classList.add('atlas-photo-failed');};host.addEventListener('error',fail,true);return ()=>host.removeEventListener('error',fail,true);}
