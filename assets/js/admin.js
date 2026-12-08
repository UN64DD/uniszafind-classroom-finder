/* UniFind mock administrator dashboard – local data only, no real authentication */
(function(){
'use strict';

const EMAIL='admin@unifind.edu.my',PASSWORD='admin123';
const TITLES={overview:'Overview',classrooms:'Classroom Management',bookings:'Booking Management',reports:'Report Management',analytics:'Analytics'};
const rf={q:'',b:'All',cap:'All',status:'All'};
const bf={date:'',room:'All',status:'All',q:''};
let editingRoomId=null,openBookingId=null,openReportId=null,loginBusy=false;

function getAdmin(){try{const s=JSON.parse(lsGet(ADMINKEY));return s&&s.email?s:null}catch(e){return null}}
function setAdmin(email){lsSet(ADMINKEY,JSON.stringify({email:email,at:new Date().toISOString()}))}
function clearAdmin(){lsDel(ADMINKEY)}
function view(){return param('view')||'overview'}
function adminURL(v){return 'admin.html?view='+v}
function showError(id,msg){const el=$(id);if(!el)return;el.textContent=msg;el.classList.add('on')}
function clearError(id){const el=$(id);if(el){el.textContent='';el.classList.remove('on')}}
function imgFor(c){return c==='Laboratories'?'lab.svg':c==='Classrooms and Lecture Spaces'?'lecture.svg':'facility.svg'}
function minutes(s,e){const a=s.split(':'),b=e.split(':');return(Number(b[0])*60+Number(b[1]))-(Number(a[0])*60+Number(a[1]))}
function statusPill(s){
  const k=s==='pending'?'partial':isConfirmed(s)?'free':'unavailable';
  const label=s==='confirmed'?'Approved':s.charAt(0).toUpperCase()+s.slice(1);
  return `<span class="pill status-${k}">${label}</span>`;
}
function opts(list,selected,labels){
  return list.map(x=>`<option value="${esc(x)}" ${String(selected)===String(x)?'selected':''}>${esc(labels?labels[x]:x)}</option>`).join('');
}

/* --- login --- */
function initAdminLogin(){
  if(getAdmin()){location.replace('admin.html');return}
  if(param('out')==='1'){
    const msg=$('#admLogoutMsg');if(msg){msg.classList.add('on');msg.textContent='You have been logged out successfully.'}
  }
  const form=$('#adminLoginForm');if(!form)return;
  form.addEventListener('submit',e=>{
    e.preventDefault();clearError('#admLoginError');
    const email=$('#admEmail').value.trim().toLowerCase(),pw=$('#admPassword').value;
    if(email!==EMAIL||pw!==PASSWORD){showError('#admLoginError','Those details do not match the demo administrator account.');return}
    if(loginBusy)return;loginBusy=true;
    const btn=form.querySelector('[type=submit]');btn.disabled=true;btn.textContent='Signing in…';
    setTimeout(()=>{setAdmin(email);location.href='admin.html?view=overview'},250);
  });
}

/* --- shell --- */
function initAdmin(){
  const session=getAdmin();
  if(!session){location.replace('admin-login.html');return}
  const who=$('#adminEmail');if(who)who.textContent=session.email;
  const v=view(),title=$('#adminTitle');if(title)title.textContent=TITLES[v]||TITLES.overview;
  document.querySelectorAll('.admin-nav [data-view]').forEach(a=>{
    if(a.dataset.view===v)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  ({overview:renderOverview,classrooms:renderClassrooms,bookings:renderBookings,reports:renderReports,analytics:renderAnalytics}[v]||renderOverview)();
}

/* --- overview --- */
function statCard(label,value,note){
  return `<div class="stat card"><span class="cap mu">${esc(label)}</span><b class="stat-num">${value}</b><span class="cap mu">${esc(note)}</span></div>`;
}
function miniTable(rows,cols){
  if(!rows.length)return '<div class="empty card"><b>Nothing to show</b><p class="mu">Records will appear here as they are added.</p></div>';
  return `<div class="table-wrap"><table class="data"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function renderOverview(){
  const all=loadBookings(),today=todayStr();
  const approvedToday=all.filter(b=>isConfirmed(b.status)&&b.date===today);
  let available=0,busy=0;
  R.forEach(r=>{const k=roomStatus(r).key;if(k==='available')available++;if(k==='booked'||k==='partial')busy++});
  const pending=all.filter(b=>b.status==='pending');
  $('#adminContent').innerHTML=`<div class="stat-grid">
    ${statCard('Total Classrooms',R.length,'Saved classroom records')}
    ${statCard('Available Classrooms',available,'No approved booking today')}
    ${statCard('Currently Booked Classrooms',busy,'Booked or partially occupied')}
    ${statCard('Total Bookings Today',approvedToday.length,esc(today))}
    ${statCard('Pending Booking Requests',pending.length,'Awaiting admin review')}
    ${statCard('Open Facility Reports',loadReports().filter(r=>r.status!=='Resolved'&&r.status!=='Rejected').length,'Submitted or in progress')}
  </div>
  <div class="panel card" style="margin-top:20px"><div class="row sp"><div><h2>Today’s bookings</h2><p class="cap mu">Approved reservations for ${esc(today)}</p></div><a class="btn s admin-btn" href="${adminURL('bookings')}">Manage bookings</a></div>
    ${miniTable(approvedToday.slice(0,6).map(b=>`<tr><td><b>${esc(b.roomName||'Classroom')}</b><div class="cap mu">${esc(b.room||'')}</div></td><td>${esc(b.start)} – ${esc(b.end)}</td><td>${esc(b.purpose)}</td><td>${esc(b.bookedBy||'—')}</td><td>${statusPill(b.status)}</td></tr>`),['Room','Time','Purpose','Booked by','Status'])}
  </div>
  <div class="panel card" style="margin-top:20px"><div class="row sp"><div><h2>Pending requests</h2><p class="cap mu">Review these bookings</p></div><a class="btn s admin-btn" href="${adminURL('bookings')}">Review</a></div>
    ${miniTable(pending.slice(0,5).map(b=>`<tr><td><b>${esc(b.roomName||'Classroom')}</b></td><td>${esc(b.date)}</td><td>${esc(b.start)} – ${esc(b.end)}</td><td>${esc(b.purpose)}</td><td>${statusPill(b.status)}</td></tr>`),['Room','Date','Time','Purpose','Status'])}
  </div>
  <div class="panel card" style="margin-top:20px"><h2>Quick actions</h2><div class="quick-row"><a class="btn s admin-btn" href="${adminURL('classrooms')}">Manage classrooms</a><a class="btn s admin-btn" href="${adminURL('reports')}">Manage facility reports</a><a class="btn s admin-btn" href="${adminURL('analytics')}">View analytics</a><a class="btn s admin-btn" href="../index.html">Student view</a></div></div>`;
}

/* --- classroom management --- */
function renderClassrooms(){
  $('#adminContent').innerHTML=`<div class="panel card">
    <div class="row sp wrap"><div><h2>Classrooms</h2><p class="cap mu">Search, edit and manage room availability.</p></div><button class="btn p admin-btn" data-a="adm-room-add">+ Add classroom</button></div>
    <div class="filters">
      <input id="rfq" class="field-input" type="search" placeholder="Search name or room number..." value="${esc(rf.q)}" aria-label="Search classrooms">
      <select id="rfb" class="field-input" aria-label="Filter by building"><option value="All">All buildings</option>${opts(Object.keys(B),rf.b,Object.fromEntries(Object.entries(B).map(([k,v])=>[k,v.n])))}</select>
      <select id="rfcap" class="field-input" aria-label="Filter by capacity">${opts(['All','small','medium','large'],rf.cap,{All:'Any capacity',small:'Up to 30',medium:'31 – 60',large:'More than 60'})}</select>
      <select id="rfstatus" class="field-input" aria-label="Filter by booking status">${opts(['All','available','partial','booked','unavailable'],rf.status,{All:'Any status',available:'Available',partial:'Partially Occupied',booked:'Booked',unavailable:'Not bookable'})}</select>
    </div>
    <div id="admRoomTable"></div>
  </div><div id="admRoomEditor"></div>`;
  renderRoomTable();
}
function filteredRooms(){
  const q=rf.q.trim().toLowerCase();
  return R.filter(r=>{
    if(q&&!(r.n+' '+r.r+' '+r.f).toLowerCase().includes(q))return false;
    if(rf.b!=='All'&&r.b!==rf.b)return false;
    if(rf.cap==='small'&&r.cap>30)return false;
    if(rf.cap==='medium'&&(r.cap<31||r.cap>60))return false;
    if(rf.cap==='large'&&r.cap<=60)return false;
    if(rf.status!=='All'&&roomStatus(r).key!==rf.status)return false;
    return true;
  });
}
function renderRoomTable(){
  const el=$('#admRoomTable');if(!el)return;
  const list=filteredRooms();
  if(!list.length){el.innerHTML=`<div class="empty card"><div class="ib">${ic('s')}</div><b>No classrooms found</b><p class="mu">Try a different search or filter, or add a new classroom.</p></div>`;return}
  el.innerHTML=`<div class="table-wrap"><table class="data"><thead><tr><th>Room</th><th>Building</th><th>Floor</th><th>Capacity</th><th>Facilities</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map(r=>`<tr>
    <td><b>${esc(r.n)}</b><div class="cap mu">${esc(r.r||'—')}</div></td>
    <td>${esc(B[r.b]?B[r.b].n:'')}</td><td>${esc(r.f||'—')}</td><td>${r.cap}</td>
    <td class="cap">${esc((r.fac||[]).join(', '))}</td>
    <td>${statusBadge(r)}</td>
    <td><div class="row-act"><button class="mini" data-a="adm-room-edit" data-id="${esc(r.id)}">Edit</button><button class="mini" data-a="adm-room-toggle" data-id="${esc(r.id)}">${r.available?'Disable':'Enable'}</button><button class="mini danger" data-a="adm-room-delete" data-id="${esc(r.id)}">Delete</button></div></td>
  </tr>`).join('')}</tbody></table></div><p class="cap mu" style="margin-top:10px">Showing ${list.length} of ${R.length} classrooms · Status is calculated from approved bookings for today.</p>`;
}
function openRoomEditor(id){
  editingRoomId=id||null;
  const r=id?R.find(x=>x.id===id):null;
  const box=$('#admRoomEditor');if(!box)return;
  box.innerHTML=`<div class="panel card editor"><div class="row sp"><div><h2>${r?'Edit classroom':'Add classroom'}</h2><p class="cap mu">Changes are saved in this browser.</p></div><button class="mini" data-a="adm-room-close">Close</button></div>
    <form id="admRoomForm" novalidate>
      <div class="form-grid">
        <div class="field"><label for="arName">Room name</label><input id="arName" class="field-input" value="${esc(r?r.n:'')}" required></div>
        <div class="field"><label for="arCode">Room number / code</label><input id="arCode" class="field-input" value="${esc(r?r.r:'')}" placeholder="Optional if the room has no code"></div>
        <div class="field"><label for="arBuilding">Building</label><select id="arBuilding" class="field-input">${opts(Object.keys(B),r?r.b:'F',Object.fromEntries(Object.entries(B).map(([k,v])=>[k,v.n])))}</select></div>
        <div class="field"><label for="arFloor">Floor</label><select id="arFloor" class="field-input"><option value="">Not specified</option>${opts(['Ground floor','Level 1','Level 2','Level 3'],r?r.f:'')}</select></div>
        <div class="field"><label for="arCap">Capacity</label><input id="arCap" class="field-input" type="number" min="1" value="${r?r.cap:30}" required></div>
        <div class="field"><label for="arCat">Room type</label><select id="arCat" class="field-input">${opts(CATS.slice(1),r?r.c:'Classrooms and Lecture Spaces')}</select></div>
        <div class="field" style="grid-column:1/-1"><label for="arFac">Facilities (comma separated)</label><input id="arFac" class="field-input" value="${esc(r?(r.fac||[]).join(', '):'Projector, Wi-Fi')}"></div>
        <div class="field" style="grid-column:1/-1"><label for="arDesc">Description</label><textarea id="arDesc" class="field-input" rows="2">${esc(r?r.desc:'')}</textarea></div>
        <div class="field"><label for="arSlots">Published slots</label><select id="arSlots" class="field-input"><option value="day" ${r&&r.slots&&r.slots.length===ALL.length?'':'selected'}>Daytime (08:00 – 18:00)</option><option value="all" ${r&&r.slots&&r.slots.length===ALL.length?'selected':''}>All day (08:00 – 22:00)</option></select></div>
        <div class="field"><label class="check"><input id="arBookable" type="checkbox" ${!r||r.available?'checked':''}> Bookable for reservations</label><span class="hint">Turn off to mark this room as not bookable.</span></div>
      </div>
      <div id="admRoomError" class="form-error" role="alert"></div>
      <div class="quick-row"><button class="btn p admin-btn" type="submit">Save classroom</button><button class="btn s admin-btn" type="button" data-a="adm-room-close">Cancel</button></div>
    </form>
  </div>`;
  box.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function saveRoomFromForm(){
  clearError('#admRoomError');
  const name=$('#arName').value.trim(),code=$('#arCode').value.trim(),cap=Number($('#arCap').value);
  if(!name)return showError('#admRoomError','Room name is required.');
  if(!Number.isInteger(cap)||cap<1)return showError('#admRoomError','Capacity must be a positive whole number.');
  const cat=$('#arCat').value,bookable=$('#arBookable').checked,slots=bookable?($('#arSlots').value==='all'?clone(ALL):clone(DAY)):[];
  const floorLabel=$('#arFloor').value,base={
    n:name,r:code,b:$('#arBuilding').value,f:floorLabel,floor:Number(floorLabel.replace(/\D/g,''))||0,c:cat,cap:cap,
    img:imgFor(cat),available:bookable,slots:slots,
    fac:$('#arFac').value.split(',').map(x=>x.trim()).filter(Boolean),
    desc:$('#arDesc').value.trim()
  };
  let next;
  if(editingRoomId){
    next=R.map(x=>x.id===editingRoomId?Object.assign({},x,base,{m:x.m||3}):x);
    if(!next.some(x=>x.id===editingRoomId))return showError('#admRoomError','This classroom no longer exists.');
  }else next=R.concat([Object.assign({id:'r'+Date.now(),m:3},base)]);
  saveRooms(next);
  $('#admRoomEditor').innerHTML='';
  renderRoomTable();
  toast(editingRoomId?'Classroom updated':'Classroom added');
  editingRoomId=null;
}
function toggleRoom(id){
  const list=R.map(r=>{
    if(r.id!==id)return r;
    const available=!r.available;
    return Object.assign({},r,{available:available,slots:available&&!r.slots.length?clone(DAY):r.slots});
  });
  saveRooms(list);renderRoomTable();toast('Availability updated');
}
function deleteRoom(id){
  const r=R.find(x=>x.id===id);if(!r)return;
  if(!window.confirm('Delete '+r.n+' ('+r.r+')? Existing bookings will be kept as historical records.'))return;
  saveRooms(R.filter(x=>x.id!==id));renderRoomTable();toast('Classroom deleted');
}

/* --- booking management --- */
function renderBookings(){
  $('#adminContent').innerHTML=`<div class="panel card">
    <div><h2>Bookings</h2><p class="cap mu">Review requests and manage confirmed reservations.</p></div>
    <div class="filters">
      <input id="bfq" class="field-input" type="search" placeholder="Search room, purpose or user..." value="${esc(bf.q)}" aria-label="Search bookings">
      <input id="bfdate" class="field-input" type="date" value="${esc(bf.date)}" aria-label="Filter by date">
      <select id="bfroom" class="field-input" aria-label="Filter by room"><option value="All">All rooms</option>${opts(R.map(r=>r.id),bf.room,Object.fromEntries(R.map(r=>[r.id,r.n+' ('+r.r+')'])))}</select>
      <select id="bfstatus" class="field-input" aria-label="Filter by status">${opts(['All','pending','approved','rejected','cancelled'],bf.status,{All:'Any status',pending:'Pending',approved:'Approved',rejected:'Rejected',cancelled:'Cancelled'})}</select>
    </div>
    <div id="admBookingError" class="form-error" role="alert"></div>
    <div id="admBookingTable"></div>
  </div>`;
  renderBookingTable();
}
function filteredBookings(){
  const q=bf.q.trim().toLowerCase();
  return loadBookings().filter(b=>{
    if(bf.date&&b.date!==bf.date)return false;
    if(bf.room!=='All'&&b.roomId!==bf.room)return false;
    const s=isConfirmed(b.status)?'approved':b.status;
    if(bf.status!=='All'&&s!==bf.status)return false;
    if(q&&!((b.roomName||'')+' '+(b.room||'')+' '+(b.purpose||'')+' '+(b.bookedBy||'')).toLowerCase().includes(q))return false;
    return true;
  }).sort((a,b)=>(b.date+b.start).localeCompare(a.date+a.start));
}
function renderBookingTable(){
  const el=$('#admBookingTable');if(!el)return;
  const list=filteredBookings();
  if(!list.length){el.innerHTML=`<div class="empty card"><div class="ib">${ic('k')}</div><b>No bookings found</b><p class="mu">Try another filter or create a booking from the student view.</p></div>`;return}
  el.innerHTML=`<div class="table-wrap"><table class="data"><thead><tr><th>Room</th><th>Date</th><th>Time</th><th>Purpose</th><th>Booked by</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map(b=>{
    const s=isConfirmed(b.status)?'approved':b.status,acts=[`<button class="mini" data-a="adm-bk-detail" data-id="${esc(b.id)}">${openBookingId===b.id?'Hide':'Details'}</button>`];
    if(s==='pending')acts.push(`<button class="mini ok" data-a="adm-bk-approve" data-id="${esc(b.id)}">Approve</button><button class="mini danger" data-a="adm-bk-reject" data-id="${esc(b.id)}">Reject</button>`);
    if(s==='approved')acts.push(`<button class="mini danger" data-a="adm-bk-cancel" data-id="${esc(b.id)}">Cancel</button>`);
    const detail=openBookingId===b.id?`<tr class="detail-row"><td colspan="7"><div class="detail-grid">
      <div><span class="mu cap">Room</span><b>${esc(b.roomName||'Classroom')}${b.room&&b.room!==b.roomName?` · ${esc(b.room)}`:''}</b></div>
      <div><span class="mu cap">Building</span><b>${esc(b.building||'')}</b></div>
      <div><span class="mu cap">Date</span><b>${esc(b.date)}</b></div>
      <div><span class="mu cap">Time</span><b>${esc(b.start)} – ${esc(b.end)}</b></div>
      <div><span class="mu cap">Purpose</span><b>${esc(b.purpose)}</b></div>
      <div><span class="mu cap">Booked by</span><b>${esc(b.bookedBy||'Campus user')}</b></div>
      <div><span class="mu cap">Participants</span><b>${esc(b.participants||'—')}</b></div>
      <div><span class="mu cap">Created</span><b>${esc((b.createdAt||'').slice(0,10)||'—')}</b></div>
      ${b.remarks?`<div style="grid-column:1/-1"><span class="mu cap">Remarks</span><b>${esc(b.remarks)}</b></div>`:''}
    </div></td></tr>`:'';
    return `<tr><td><b>${esc(b.roomName||'Classroom')}</b>${b.room&&b.room!==b.roomName?`<div class="cap mu">${esc(b.room)}</div>`:''}</td><td>${esc(b.date)}</td><td>${esc(b.start)} – ${esc(b.end)}</td><td>${esc(b.purpose)}</td><td>${esc(b.bookedBy||'—')}</td><td>${statusPill(b.status)}</td><td><div class="row-act">${acts.join('')}</div></td></tr>${detail}`;
  }).join('')}</tbody></table></div><p class="cap mu" style="margin-top:10px">Showing ${list.length} booking record${list.length===1?'':'s'}.</p>`;
}
function changeBookingStatus(id,status){
  clearError('#admBookingError');
  const all=loadBookings(),b=all.find(x=>x.id===id);if(!b)return;
  if(status==='approved'){
    const conflict=all.some(x=>x.id!==id&&isConfirmed(x.status)&&x.roomId===b.roomId&&x.date===b.date&&overlaps(b.start,b.end,x));
    if(conflict)return showError('#admBookingError','Approval blocked: another approved booking already occupies this room at that time.');
  }
  saveBookings(all.map(x=>x.id===id?Object.assign({},x,{status:status}):x));
  openBookingId=null;renderBookingTable();
  toast('Booking '+(status==='approved'?'approved':status==='rejected'?'rejected':'cancelled'));
}

/* --- report management --- */
const rp={q:'',building:'All',category:'All',severity:'All',status:'All',sort:'new'};
function rpPill(s){
  const m={'Submitted':'status-submitted','Under Review':'status-review','In Progress':'status-progress','Resolved':'status-resolved','Rejected':'status-rejected'};
  return `<span class="pill ${m[s]||'status-submitted'}">${esc(s||'Submitted')}</span>`;
}
function rpSev(s){
  const k=s==='Critical'?'status-rejected sev-crit':s==='High'?'status-review':s==='Medium'?'status-progress':'status-resolved';
  return `<span class="pill ${k}">${esc(s||'-')}</span>`;
}
function reportRows(){
  const q=rp.q.trim().toLowerCase();
  let list=loadReports().map(normReport).filter(r=>{
    if(rp.building!=='All'&&r.building!==rp.building)return false;
    if(rp.category!=='All'&&r.category!==rp.category)return false;
    if(rp.severity!=='All'&&r.severity!==rp.severity)return false;
    if(rp.status!=='All'&&r.status!==rp.status)return false;
    if(q&&!((r.id||'')+' '+(r.title||'')+' '+(r.facility||'')+' '+(r.category||'')+' '+(r.reportedBy||'')+' '+((r.reporter&&r.reporter.name)||'')).toLowerCase().includes(q))return false;
    return true;
  });
  list.sort((a,b)=>{const da=a.createdAt||'',db=b.createdAt||'';return rp.sort==='old'?da.localeCompare(db):db.localeCompare(da)});
  return list;
}
function renderReports(){
  const qEl=$('#rpq'),hadFocus=qEl===document.activeElement,qPos=qEl?qEl.selectionStart:0;
  const all=loadReports().map(normReport);
  const total=all.length,pending=all.filter(r=>r.status==='Submitted'||r.status==='Under Review').length;
  const progress=all.filter(r=>r.status==='In Progress').length,resolved=all.filter(r=>r.status==='Resolved').length;
  const critical=all.filter(r=>r.severity==='Critical'&&r.status!=='Resolved'&&r.status!=='Rejected').length;
  const cats=['All'].concat(REPORT_CATS),sevs=['All'].concat(SEVERITIES),statuses=['All'].concat(REPORT_STATUS);
  const list=reportRows();
  const rows=list.map(r=>{
    const open=openReportId===r.id; const who=r.reporter||{name:r.reportedBy||'Student',studentId:''};
    const detail=open?`<tr class="detail-row"><td colspan="10"><div class="detail-grid">
      <div><span class="mu cap">Report ID</span><b>${esc(r.id)}</b></div>
      <div><span class="mu cap">Facility type</span><b>${esc(r.facility||'-')}</b></div>
      <div><span class="mu cap">Category</span><b>${esc(r.category)}</b></div>
      <div><span class="mu cap">Building</span><b>${esc(r.buildingName||r.building||'-')}</b></div>
      <div><span class="mu cap">Room</span><b>${esc(r.roomName||'-')} ${r.room&&r.room!==r.roomName?`(${esc(r.room)})`:''}</b></div>
      <div><span class="mu cap">Specific location</span><b>${esc(r.specificLocation||'-')}</b></div>
      <div><span class="mu cap">Reporter</span><b>${esc(who.name||'Student')}${who.studentId?` (${esc(who.studentId)})`:''}</b></div>
      <div><span class="mu cap">Submitted</span><b>${esc(fmtDateTime(r.createdAt))}</b></div>
      <div><span class="mu cap">Last updated</span><b>${esc(fmtDateTime(r.updatedAt))}</b></div>
      <div style="grid-column:1/-1"><span class="mu cap">Title</span><b>${esc(r.title)}</b></div>
      <div style="grid-column:1/-1"><span class="mu cap">Description</span><div style="margin-top:4px;white-space:pre-wrap">${esc(r.description)}</div></div>
      ${r.image?`<div style="grid-column:1/-1"><span class="mu cap">Photo</span><img class="rp-thumb" src="${esc(r.image)}" alt="Photo for ${esc(r.id)}" style="margin-top:8px"></div>`:''}
    </div>
    <div class="sec" style="margin-top:16px"><h3 style="margin:0 0 8px;font-size:1rem">Status timeline</h3>${reportTimelineHTML(r)}</div>
    <div class="form-grid" style="margin-top:16px">
      <div class="field"><label for="rpStatus-${esc(r.id)}">Update status</label><select id="rpStatus-${esc(r.id)}" class="field-input">${opts(REPORT_STATUS,r.status)}</select></div>
      <div class="field"><label for="rpNotes-${esc(r.id)}">Resolution notes (optional)</label><input id="rpNotes-${esc(r.id)}" class="field-input" value="${esc(r.resolutionNotes||'')}" maxlength="200" placeholder="Visible to student when resolved"></div>
      <div class="field" style="grid-column:1/-1"><label for="rpRemark-${esc(r.id)}">Admin remark / update for student</label><textarea id="rpRemark-${esc(r.id)}" class="field-input" rows="2" maxlength="300" placeholder="e.g. Technician assigned, parts ordered...">${esc(r.adminRemarks||'')}</textarea></div>
    </div>
    <div class="quick-row"><button class="btn p admin-btn" data-a="adm-rp-save" data-id="${esc(r.id)}">Save update</button><button class="btn s admin-btn" data-a="adm-rp-resolve" data-id="${esc(r.id)}">Mark resolved</button><button class="btn s admin-btn" data-a="adm-rp-reject" data-id="${esc(r.id)}" style="color:var(--er)">Reject</button></div>
    </td></tr>`:'';
    return `<tr><td><b>${esc(r.id)}</b></td><td><b>${esc(r.title)}</b></td><td>${esc(r.category)}</td><td>${esc(r.buildingName||r.building||'-')}</td><td>${esc(r.room||'-')}</td><td>${esc((who.name||'Student').split(' ')[0])}</td><td>${rpSev(r.severity)}</td><td>${esc(fmtDate(r.createdAt))}</td><td>${rpPill(r.status)}</td><td><button class="mini" data-a="adm-rp-detail" data-id="${esc(r.id)}">${open?'Hide':'View'}</button></td></tr>${detail}`;
  }).join('');
  $('#adminContent').innerHTML=`<div class="stat-grid">
    ${statCard('Total Reports',total,'All facility reports')}
    ${statCard('Pending Reports',pending,'Submitted or under review')}
    ${statCard('In Progress',progress,'Being worked on')}
    ${statCard('Resolved Reports',resolved,'Closed by facilities')}
    ${statCard('Critical Open',critical,'Critical, not closed')}
  </div>
  <div class="panel card" style="margin-top:20px">
    <div class="row sp wrap"><div><h2>Report management</h2><p class="cap mu">Review facility issues reported by students and update their status.</p></div></div>
    <div class="filters">
      <input id="rpq" class="field-input" type="search" placeholder="Search by ID or title..." value="${esc(rp.q)}" aria-label="Search reports">
      <select id="rpb" class="field-input" aria-label="Filter by building"><option value="All">All buildings</option>${opts(Object.keys(B),rp.building,Object.fromEntries(Object.entries(B).map(([k,v])=>[k,v.n])))}</select>
      <select id="rpc" class="field-input" aria-label="Filter by category">${opts(cats,rp.category)}</select>
      <select id="rpsev" class="field-input" aria-label="Filter by severity">${opts(sevs,rp.severity,{All:'Any severity'})}</select>
      <select id="rpst" class="field-input" aria-label="Filter by status">${opts(statuses,rp.status,{All:'Any status'})}</select>
      <select id="rpsort" class="field-input" aria-label="Sort by date">${opts(['new','old'],rp.sort,{new:'Newest first',old:'Oldest first'})}</select>
    </div>
    ${list.length?`<div class="table-wrap"><table class="data"><thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Building</th><th>Room</th><th>Reporter</th><th>Severity</th><th>Date</th><th>Status</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table></div><p class="cap mu" style="margin-top:10px">Showing ${list.length} of ${total} report${total===1?'':'s'}.</p>`:`<div class="empty card" style="margin-top:12px"><div class="ib">${ic('n')}</div><b>No reports found</b><p class="mu">Try clearing filters, or wait for students to submit facility reports.</p></div>`}
  </div>`;
  if(hadFocus){const el=$('#rpq');if(el){el.focus();el.setSelectionRange(qPos,qPos)}}
}
function saveReportUpdate(id,forceStatus){
  const statusEl=$('#rpStatus-'+id),remarkEl=$('#rpRemark-'+id),notesEl=$('#rpNotes-'+id);
  if(!statusEl && !forceStatus)return;
  const list=loadReports().map(normReport);
  const r=list.find(x=>x.id===id); if(!r)return;
  const nextStatus=forceStatus||statusEl.value;
  const remark=remarkEl?remarkEl.value.trim():(r.adminRemarks||'');
  const notes=notesEl?notesEl.value.trim():(r.resolutionNotes||'');
  if(nextStatus==='Rejected' && !remark){window.alert('Please add a remark explaining why this report is being rejected.'); return;}
  if(forceStatus==='Resolved' && !window.confirm('Mark report '+id+' as Resolved? The student will see this status.')) return;
  if(nextStatus==='Rejected' && (forceStatus==='Rejected' || nextStatus!==r.status) && !window.confirm('Reject report '+id+'? The student will see your reason.')) return;
  if(nextStatus==='Resolved' && nextStatus!==r.status && !forceStatus && !window.confirm('Mark report '+id+' as Resolved?')) return;
  const statusChanged=nextStatus!==r.status;
  const changed=statusChanged || remark!==(r.adminRemarks||'') || notes!==(r.resolutionNotes||'');
  r.status=nextStatus; r.adminRemarks=remark; r.resolutionNotes=notes; r.updatedAt=new Date().toISOString();
  if(changed){
    const note = statusChanged ? (remark||('Status changed to '+nextStatus+'.')) : (remark||'Admin updated the report.');
    r.timeline.push(reportStamp(nextStatus, note + (notes?(' Resolution: '+notes):''), 'Facilities Admin'));
  }
  if(!saveReports(list)){toast('Could not save (storage full)');return;}
  openReportId=id; // keep detail open to show result
  renderReports();
  toast('Report '+id+' updated');
}

/* --- analytics --- */
function barRow(label,value,count,cls){
  return `<div class="bar-row"><span>${esc(label)}</span><div class="bar"><i class="${cls||''}" style="width:${Math.max(0,Math.min(100,value))}%"></i></div><b class="cap">${count}</b></div>`;
}
function renderAnalytics(){
  const all=loadBookings(),approved=all.filter(b=>isConfirmed(b.status));
  const days=[];for(let i=6;i>=0;i--)days.push(dayOffset(-i));
  const perDay=days.map(d=>({d:d,n:all.filter(b=>b.date===d&&b.status!=='rejected'&&b.status!=='cancelled').length}));
  const peak=Math.max(1,...perDay.map(x=>x.n));
  const counts={};approved.forEach(b=>{counts[b.roomId]=(counts[b.roomId]||0)+1});
  const top=R.filter(r=>counts[r.id]).sort((a,b)=>counts[b.id]-counts[a.id]).slice(0,5);
  const topPeak=Math.max(1,...top.map(r=>counts[r.id]));
  const today=todayStr(),bookable=R.filter(r=>r.available&&r.slots.length);
  const totalMin=bookable.reduce((n,r)=>n+r.slots.reduce((m,s)=>m+minutes(s.s,s.e),0),0);
  let usedMin=0;
  approved.filter(b=>b.date===today).forEach(b=>{
    const r=bookable.find(x=>x.id===b.roomId);if(!r)return;
    r.slots.forEach(s=>{const a=Math.max(s.s,b.start),z=Math.min(s.e,b.end);if(a<z)usedMin+=minutes(a,z)});
  });
  const util=totalMin?Math.round(usedMin/totalMin*100):0;
  const dist=[['pending','Pending','partial'],['approved','Approved','free'],['rejected','Rejected','busy'],['cancelled','Cancelled','unavailable']]
    .map(([k,l,c])=>({label:l,count:all.filter(b=>(isConfirmed(b.status)?'approved':b.status)===k).length,cls:c}));
  const distPeak=Math.max(1,...dist.map(x=>x.count));
  $('#adminContent').innerHTML=`<div class="panel card"><h2>Bookings per day</h2><p class="cap mu">Last seven days, including today</p>
    ${perDay.map(x=>barRow(x.d,Math.round(x.n/peak*100),x.n,'blue')).join('')}</div>
  <div class="panel card" style="margin-top:20px"><h2>Most frequently booked classrooms</h2><p class="cap mu">Approved bookings across all stored dates</p>
    ${top.length?top.map(r=>barRow(r.n+' ('+r.r+')',Math.round(counts[r.id]/topPeak*100),counts[r.id],'green')).join(''):'<div class="empty card"><b>No approved bookings yet</b><p class="mu">Approve a request or book a room to see activity.</p></div>'}</div>
  <div class="panel card" style="margin-top:20px"><h2>Classroom utilization rate</h2><p class="cap mu">Approved bookings today vs. published slot hours across ${bookable.length} bookable classrooms</p>
    <div class="util"><b>${util}%</b><div class="bar big"><i style="width:${util}%"></i></div><span class="cap mu">${usedMin} of ${totalMin} slot minutes used</span></div></div>
  <div class="panel card" style="margin-top:20px"><h2>Booking status distribution</h2><p class="cap mu">All stored booking records</p>
    ${dist.map(x=>barRow(x.label,Math.round(x.count/distPeak*100),x.count,x.cls)).join('')}</div>`;
}

/* --- admin events --- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(!t||t.dataset.a.indexOf('adm-')!==0)return;
  const a=t.dataset.a,id=t.dataset.id;
  if(a==='adm-logout'){clearAdmin();location.href='admin-login.html?out=1';return}
  if(a==='adm-room-add'){openRoomEditor(null);return}
  if(a==='adm-room-edit'){openRoomEditor(id);return}
  if(a==='adm-room-close'){const box=$('#admRoomEditor');if(box)box.innerHTML='';editingRoomId=null;return}
  if(a==='adm-room-toggle'){toggleRoom(id);return}
  if(a==='adm-room-delete'){deleteRoom(id);return}
  if(a==='adm-bk-detail'){openBookingId=openBookingId===id?null:id;renderBookingTable();return}
  if(a==='adm-bk-approve'){changeBookingStatus(id,'approved');return}
  if(a==='adm-bk-reject'){changeBookingStatus(id,'rejected');return}
  if(a==='adm-bk-cancel'){changeBookingStatus(id,'cancelled');return}
  if(a==='adm-rp-detail'){openReportId=openReportId===id?null:id;renderReports();return}
  if(a==='adm-rp-save'){saveReportUpdate(id);return}
  if(a==='adm-rp-resolve'){saveReportUpdate(id,'Resolved');return}
  if(a==='adm-rp-reject'){saveReportUpdate(id,'Rejected');return}
});
document.addEventListener('input',e=>{
  if(e.target.id==='rfq'){rf.q=e.target.value;renderRoomTable()}
  if(e.target.id==='bfq'){bf.q=e.target.value;renderBookingTable()}
  if(e.target.id==='rpq'){rp.q=e.target.value;renderReports()}
});
document.addEventListener('change',e=>{
  if(e.target.id==='rfb'){rf.b=e.target.value;renderRoomTable()}
  if(e.target.id==='rfcap'){rf.cap=e.target.value;renderRoomTable()}
  if(e.target.id==='rfstatus'){rf.status=e.target.value;renderRoomTable()}
  if(e.target.id==='bfdate'){bf.date=e.target.value;renderBookingTable()}
  if(e.target.id==='bfroom'){bf.room=e.target.value;renderBookingTable()}
  if(e.target.id==='bfstatus'){bf.status=e.target.value;renderBookingTable()}
  if(e.target.id==='rpb'){rp.building=e.target.value;renderReports()}
  if(e.target.id==='rpc'){rp.category=e.target.value;renderReports()}
  if(e.target.id==='rpsev'){rp.severity=e.target.value;renderReports()}
  if(e.target.id==='rpst'){rp.status=e.target.value;renderReports()}
  if(e.target.id==='rpsort'){rp.sort=e.target.value;renderReports()}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='admRoomForm'){e.preventDefault();saveRoomFromForm()}
});

if(page()==='admin-login')initAdminLogin();
else if(page()==='admin')initAdmin();
})();
