/* UniszaFind – shared data, state and behaviour for all pages */
const B={A:{n:'Block A',x:30,y:30,w:80,h:60},B:{n:'Block B',x:130,y:30,w:70,h:60},F:{n:'Block F',x:230,y:30,w:80,h:80},L:{n:'Library',x:30,y:150,w:90,h:60},C:{n:'Cafeteria',x:240,y:170,w:70,h:50}};
const T={am:[{s:'08:00',e:'10:00'},{s:'10:00',e:'12:00'}],pm:[{s:'14:00',e:'16:00'},{s:'16:00',e:'18:00'}],eve:[{s:'18:00',e:'20:00'},{s:'20:00',e:'22:00'}]};
const DAY=[...T.am,...T.pm],ALL=[...DAY,...T.eve];

/* The initial twelve classrooms. Seeded into localStorage only on first launch. */
const SEED_ROOMS=[
{id:'a',n:'Lecture Hall A',r:'LH-A',b:'A',f:'Ground floor',floor:0,c:'Lecture Room',m:2,img:'lecture.svg',cap:180,available:true,slots:ALL,fac:['Projector','Whiteboard','Air Conditioning','Wi-Fi','Wheelchair Access'],desc:'Main tiered lecture theatre used for large faculty classes and guest talks.'},
{id:'b',n:'Block F, Room 203',r:'F203',b:'F',f:'Level 2',floor:2,c:'Lecture Room',m:4,img:'lecture.svg',cap:60,available:true,slots:DAY,fac:['Projector','Whiteboard','Air Conditioning','Wi-Fi'],desc:'Medium lecture room on the second floor of Block F, facing the main stairwell.'},
{id:'c',n:'Computer Laboratory 2',r:'F-L2',b:'F',f:'Level 1',floor:1,c:'Laboratory',m:4,img:'lab.svg',cap:40,available:true,slots:DAY,fac:['Computers','Projector','Air Conditioning','Wi-Fi'],desc:'Computer lab with 40 workstations for practical coursework and assessments.'},
{id:'d',n:'Physics Laboratory 1',r:'B104',b:'B',f:'Level 1',floor:1,c:'Laboratory',m:3,img:'lab.svg',cap:32,available:true,slots:DAY,fac:['Lab Benches','Whiteboard','Air Conditioning','Wi-Fi'],desc:'Equipment-based physics lab with safety shower and demonstration bench.'},
{id:'e',n:'Faculty of Informatics Office',r:'F-001',b:'F',f:'Ground floor',floor:0,c:'Faculty Building',m:4,img:'office.svg',cap:12,available:false,slots:[],fac:['Air Conditioning','Wi-Fi','Reception'],desc:'Administrative office for faculty staff; not available for class booking.'},
{id:'f',n:'Main Library',r:'L-G',b:'L',f:'Ground floor',floor:0,c:'Facility',m:5,img:'facility.svg',cap:120,available:true,slots:ALL,fac:['Wi-Fi','Air Conditioning','Printing','Study Spaces'],desc:'Quiet study hall on the library ground floor with printed reference materials.'},
{id:'g',n:'Student Cafeteria',r:'C-01',b:'C',f:'Ground floor',floor:0,c:'Facility',m:3,img:'facility.svg',cap:200,available:false,slots:[],fac:['Wi-Fi','Seating'],desc:'Student dining area; used for events only by prior arrangement with management.'},
{id:'h',n:'Lecture Hall B',r:'LH-B',b:'A',f:'Level 1',floor:1,c:'Lecture Room',m:3,img:'lecture.svg',cap:120,available:true,slots:DAY,fac:['Projector','Whiteboard','Air Conditioning','Wi-Fi'],desc:'Second lecture theatre in Block A with front-row accessible seating.'},
{id:'i',n:'Computer Laboratory 1',r:'F-L1',b:'F',f:'Ground floor',floor:0,c:'Laboratory',m:4,img:'lab.svg',cap:35,available:true,slots:ALL,fac:['Computers','Projector','Air Conditioning','Wi-Fi'],desc:'Ground-floor computer lab with 35 PCs and a instructor demonstration screen.'},
{id:'j',n:'Chemistry Laboratory',r:'B204',b:'B',f:'Level 2',floor:2,c:'Laboratory',m:3,img:'lab.svg',cap:28,available:true,slots:DAY,fac:['Lab Benches','Safety Shower','Air Conditioning','Wi-Fi'],desc:'Fume-cupboard chemistry lab reserved for supervised practical sessions.'},
{id:'k',n:'Tutorial Room 3',r:'A-T3',b:'A',f:'Ground floor',floor:0,c:'Lecture Room',m:2,img:'lecture.svg',cap:45,available:true,slots:ALL,fac:['Whiteboard','Projector','Air Conditioning','Wi-Fi'],desc:'Small tutorial room near the Block A entrance for seminars and group work.'},
{id:'l',n:'Multipurpose Hall',r:'L-1',b:'L',f:'Level 1',floor:1,c:'Facility',m:5,img:'facility.svg',cap:150,available:true,slots:ALL,fac:['Projector','Whiteboard','Air Conditioning','Wi-Fi'],desc:'Flexible hall above the library used for workshops, briefings and exams.'}];

/* --- local storage (browser only; sessionStorage fallback for file:// browsers) --- */
function lsGet(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}try{return sessionStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return}catch(e){}try{sessionStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}try{sessionStorage.removeItem(k)}catch(e){}}
function clone(v){return JSON.parse(JSON.stringify(v))}
const ROOMKEY='uniszafind-rooms',BKKEY='uniszafind-bookings',ADMINKEY='uniszafind-admin',REPORTKEY='uniszafind-reports';
function dayOffset(n){const d=new Date();d.setDate(d.getDate()+n);return[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function seedBookings(){
  const raw=[
    ['a',0,'08:00','10:00','Lecture: Database Systems',150,'Dr. Aminah Yusof','approved'],
    ['a',0,'14:00','16:00','Tutorial Week 3',45,'Puan Salmah Ibrahim','approved'],
    ['b',0,'10:00','12:00','Academic Writing Seminar',38,'Dr. Hafiz Rahman','approved'],
    ['c',0,'10:00','12:00','Laboratory: Data Structures',32,'Dr. Faridah Omar','approved'],
    ['d',0,'08:00','10:00','Physics Lab Induction',30,'Puan Zainab Ali','approved'],
    ['d',0,'10:00','12:00','Physics Lab Orientation',28,'Puan Zainab Ali','approved'],
    ['d',0,'14:00','16:00','Physics Practical 2',26,'Puan Zainab Ali','approved'],
    ['d',0,'16:00','18:00','Advanced Lab Session',24,'Dr. Karim Bakri','approved'],
    ['f',0,'16:00','18:00','Study Group: Final Revision',18,'Nurul Aina','approved'],
    ['h',0,'08:00','10:00','Lecture: Calculus II',95,'Dr. Karim Bakri','approved'],
    ['i',0,'08:00','10:00','Programming Class',30,'Dr. Suzana Yahya','approved'],
    ['i',0,'14:00','16:00','Practical Session',28,'Dr. Suzana Yahya','approved'],
    ['k',1,'10:00','12:00','Group Presentation',24,'Puan Salmah Ibrahim','approved'],
    ['l',1,'08:00','10:00','Faculty Briefing',110,'Dean Office','approved'],
    ['j',2,'10:00','12:00','Chemistry Practical 4',22,'Dr. Lim Wei Jian','approved'],
    ['h',0,'16:00','18:00','Student club briefing',40,'Muhammad Irfan','pending'],
    ['c',1,'14:00','16:00','Maker workshop',25,'Aisyah Rahim','pending'],
    ['f',2,'10:00','12:00','Study group session',12,'Adam Mukhtar','pending']
  ];
  return raw.map((x,i)=>{
    const r=SEED_ROOMS.find(y=>y.id===x[0])||{};
    return{id:'seed'+String(i+1).padStart(2,'0'),roomId:x[0],roomName:r.n,building:B[r.b]?B[r.b].n:'',room:r.r,date:dayOffset(x[1]),start:x[2],end:x[3],purpose:x[4],participants:x[5],bookedBy:x[6],status:x[7],remarks:'',createdAt:new Date().toISOString()};
  });
}
/* Seed facility reports; created once so the student and admin views share the same records. */
function seedReports(){
  const rows=[
    {id:'RPT-2026-001',fac:'Computer and Networking Labs',cat:'Air Conditioning',code:'F-L2',title:'Air conditioning not cooling',desc:'The unit above the whiteboard runs but blows warm air. The room gets uncomfortable during afternoon labs.',sev:'High',status:'In Progress',age:3,loc:'Near the whiteboard',reporter:{name:'Adam Mukhtar',studentId:'072456'},remarks:'Technician scheduled to inspect the compressor this Friday.',notes:'',timeline:[
      {status:'Submitted',note:'Report submitted by Adam Mukhtar.',by:'Adam Mukhtar',ago:3},
      {status:'Under Review',note:'Facilities team acknowledged the report.',by:'Facilities Admin',ago:2},
      {status:'In Progress',note:'Technician scheduled to inspect the compressor this Friday.',by:'Facilities Admin',ago:1}
    ]},
    {id:'RPT-2026-002',fac:'Standard Lecture Rooms',cat:'Projector/Display',code:'F203',title:'Projector flickers during lectures',desc:'The projector image flickers every few minutes and sometimes loses signal. It happened in two sessions this week.',sev:'Medium',status:'Submitted',age:2,loc:'Front lecturer desk',reporter:{name:'Nurul Aina',studentId:'071882'},remarks:'',notes:'',timeline:[
      {status:'Submitted',note:'Report submitted by Nurul Aina.',by:'Nurul Aina',ago:2}
    ]},
    {id:'RPT-2026-003',fac:'Computer and Networking Labs',cat:'Internet/Wi-Fi',code:'F-L1',title:'Weak Wi-Fi in the computer lab',desc:'The signal drops at the back row of workstations. Opening lecture slides takes several attempts.',sev:'Medium',status:'Resolved',age:8,loc:'Back row of workstations',reporter:{name:'Aisyah Rahim',studentId:'070331'},remarks:'An additional access point was installed near the lab entrance.',notes:'Access point installed and signal confirmed stable.',timeline:[
      {status:'Submitted',note:'Report submitted by Aisyah Rahim.',by:'Aisyah Rahim',ago:8},
      {status:'Under Review',note:'Network team assigned to investigate.',by:'Facilities Admin',ago:7},
      {status:'In Progress',note:'Site survey completed; access point ordered.',by:'Facilities Admin',ago:5},
      {status:'Resolved',note:'An additional access point was installed near the lab entrance. Signal confirmed stable.',by:'Facilities Admin',ago:4}
    ]},
    {id:'RPT-2026-004',fac:'Information Technology Lab',cat:'Furniture',code:'B104',title:'Broken stool at the lab bench',desc:'One of the stools at the front bench has a cracked seat and wobbles when used.',sev:'Low',status:'Resolved',age:12,loc:'Front lab bench',reporter:{name:'Muhammad Irfan',studentId:'072009'},remarks:'Damaged stool replaced.',notes:'Replaced with a new stool.',timeline:[
      {status:'Submitted',note:'Report submitted by Muhammad Irfan.',by:'Muhammad Irfan',ago:12},
      {status:'In Progress',note:'Replacement requested from store.',by:'Facilities Admin',ago:10},
      {status:'Resolved',note:'The damaged stool was replaced by the facilities team.',by:'Facilities Admin',ago:9}
    ]},
    {id:'RPT-2026-005',fac:'Computer and Networking Labs',cat:'Lighting',code:'F-L1',title:'Two ceiling lights not working',desc:'Two fluorescent lights above the last row of workstations have been out since Monday, leaving that corner quite dark.',sev:'High',status:'Under Review',age:1,loc:'Last row of workstations',reporter:{name:'Adam Mukhtar',studentId:'072456'},remarks:'Assigned to electrical maintenance.',notes:'',timeline:[
      {status:'Submitted',note:'Report submitted by Adam Mukhtar.',by:'Adam Mukhtar',ago:1},
      {status:'Under Review',note:'Assigned to electrical maintenance.',by:'Facilities Admin',ago:0}
    ]}
  ];
  return rows.map(x=>{
    const room=SEED_ROOMS.find(r=>r.r===x.code)||{};
    const created=dayOffset(-x.age)+'T10:00:00.000Z';
    const tl=(x.timeline||[]).map(t=>({status:t.status,note:t.note,by:t.by,at:dayOffset(-t.ago)+'T10:00:00.000Z'}));
    const updated=tl.length?tl[tl.length-1].at:created;
    return {id:x.id,facility:x.fac||'',category:x.cat,building:room.b||'F',buildingName:B[room.b]?B[room.b].n:'Block F',roomId:room.id||'',room:room.r||x.code,roomName:room.n||'',specificLocation:x.loc||'',title:x.title,description:x.desc,severity:x.sev,image:null,status:x.status,adminRemarks:x.remarks||'',resolutionNotes:x.notes||'',reporter:x.reporter,reportedBy:x.reporter.name,createdAt:created,updatedAt:updated,timeline:tl};
  });
}
function initData(){
  if(lsGet(ROOMKEY)===null)lsSet(ROOMKEY,JSON.stringify(SEED_ROOMS));
  if(lsGet(BKKEY)===null)lsSet(BKKEY,JSON.stringify(seedBookings()));
  if(lsGet(REPORTKEY)===null){
    lsSet(REPORTKEY,JSON.stringify(seedReports()));
  }else{
    // normalise records from an older draft shape; never duplicate seeds
    try{const a=JSON.parse(lsGet(REPORTKEY)); if(Array.isArray(a)) lsSet(REPORTKEY,JSON.stringify(a.map(normReport)));}catch(e){}
  }
}
initData();

function loadRooms(){try{const a=JSON.parse(lsGet(ROOMKEY));if(Array.isArray(a))return a}catch(e){}return clone(SEED_ROOMS)}
function saveRooms(list){R=list;lsSet(ROOMKEY,JSON.stringify(list))}
let R=loadRooms();

const CATS=['All','Lecture Room','Laboratory','Faculty Building','Facility'];
const CL={'Lecture Room':'Lecture Rooms','Laboratory':'Laboratories','Faculty Building':'Faculty Buildings','Facility':'Facilities'};
const DEF={q:'',cat:'All',sort:'near',sel:null,saved:[],recent:['Lecture Hall A','Block F, Room 203'],step:0,list:false,big:false,prevUrl:''};
const KEY='uniszafind';

const $=s=>document.querySelector(s);
const page=()=>document.body.dataset.page||'home';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=i=>`<svg class="i" aria-hidden="true"><use href="#i-${i}"/></svg>`;
const param=n=>new URLSearchParams(location.search).get(n);
const atRoot=()=>page()==='home';
const url=(name,params={})=>{
  const file=name==='index'?(atRoot()?'index.html':'../index.html'):((atRoot()?'pages/':'')+name+'.html');
  const q=new URLSearchParams(params).toString();
  return file+(q?'?'+q:'');
};
const asset=p=>(atRoot()?'':'../')+'assets/'+p;

/* --- bookings and live availability --- */
function loadBookings(){try{const a=JSON.parse(lsGet(BKKEY));if(Array.isArray(a))return a}catch(e){}return[]}
function saveBookings(list){lsSet(BKKEY,JSON.stringify(list))}
const isConfirmed=s=>s==='approved'||s==='confirmed';
function approvedBookings(){return loadBookings().filter(b=>isConfirmed(b.status))}
function blockingBookings(){return loadBookings().filter(b=>isConfirmed(b.status)||b.status==='pending')}
function activeBookings(){return loadBookings().filter(b=>b.status!=='cancelled'&&b.status!=='rejected')}
function overlaps(start,end,b){return start<b.end&&end>b.start}
function bookingConflict(roomId,date,start,end,ignoreId){return blockingBookings().some(b=>b.id!==ignoreId&&b.roomId===roomId&&b.date===date&&overlaps(start,end,b))}
function todayStr(){return dayOffset(0)}
function nowTime(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function slotsText(r){return r.slots.length?r.slots.map(s=>s.s+'–'+s.e).join('  ·  '):'No bookable slots'}
function roomStatus(r,date=todayStr()){
  if(!r||!r.available||!r.slots||!r.slots.length)return{key:'unavailable',label:'Not bookable'};
  const bs=approvedBookings().filter(b=>b.roomId===r.id&&b.date===date);
  const free=r.slots.some(s=>!bs.some(b=>overlaps(s.s,s.e,b)));
  if(!free)return{key:'booked',label:'Booked'};
  return bs.length?{key:'partial',label:'Partially Occupied'}:{key:'available',label:'Available'};
}
function statusBadge(r,date=todayStr()){const s=roomStatus(r,date);return `<span class="pill status-${s.key}">${s.label}</span>`}
function timelineHTML(r,date){
  if(!r.slots.length)return `<div class="empty card"><b>No bookable slots</b><p class="mu">This room is not open for classroom bookings.</p></div>`;
  const bs=approvedBookings().filter(b=>b.roomId===r.id&&b.date===date).sort((a,b)=>a.start.localeCompare(b.start));
  const now=date===todayStr()?nowTime():'';
  return `<div class="timeline">`+r.slots.map(s=>{
    const b=bs.find(x=>overlaps(s.s,s.e,x)),live=now&&s.s<=now&&now<s.e;
    return `<div class="slot ${b?'busy':'free'} ${live?'now':''}"><span class="slot-time">${esc(s.s)}<span class="mu"> – </span>${esc(s.e)}</span><div class="slot-body">${b?`<b>${esc(b.purpose)}</b><span class="cap mu">${esc(b.bookedBy||'Campus user')} · ${esc(b.roomName||r.n)} (${esc(b.room||r.r)})</span>`:`<b>Available</b><span class="cap mu">Open for booking</span>`}</div><span class="pill status-${b?'booked':'available'}">${live?'Now · ':''}${b?'Occupied':'Free'}</span></div>`;
  }).join('')+`</div>`;
}
function bookingInfoHTML(r,date){
  const bs=approvedBookings().filter(b=>b.roomId===r.id&&b.date===date).sort((a,b)=>a.start.localeCompare(b.start));
  if(!bs.length)return `<div class="empty card"><b>No bookings on this date</b><p class="mu">Every published slot is open for booking.</p></div>`;
  return bs.map(b=>`<div class="card" style="padding:16px;margin-bottom:12px">
    <div class="row sp"><b>${esc(b.roomName||r.n)}</b><span class="pill status-booked">Approved</span></div>
    <div class="cap mu" style="margin-top:2px">Room ${esc(b.room||r.r)} · ${esc(b.building||B[r.b].n)}</div>
    <div class="kv"><span class="mu">Date</span><b>${esc(b.date)}</b></div>
    <div class="kv"><span class="mu">Start time</span><b>${esc(b.start)}</b></div>
    <div class="kv"><span class="mu">End time</span><b>${esc(b.end)}</b></div>
    <div class="kv"><span class="mu">Purpose</span><b>${esc(b.purpose)}</b></div>
    <div class="kv"><span class="mu">Booked by</span><b>${esc(b.bookedBy||'Campus user')}</b></div>
    ${b.remarks?`<p class="cap mu" style="margin:10px 0 0">Remarks: ${esc(b.remarks)}</p>`:''}
  </div>`).join('');
}

function load(){
  const base=()=>JSON.parse(JSON.stringify(DEF));
  try{const raw=sessionStorage.getItem(KEY);if(raw)return Object.assign(base(),JSON.parse(raw))}catch(e){}
  try{if(window.name&&window.name.indexOf('uniszafind:')===0)return Object.assign(base(),JSON.parse(window.name.slice(11)))}catch(e){}
  return base();
}
function save(){
  const val=JSON.stringify(S);
  try{sessionStorage.setItem(KEY,val);return}catch(e){}
  try{window.name='uniszafind:'+val}catch(e){}
}
const S=load();

/* icon sprite (injected once, so every page can use <use href="#i-…">) */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-s" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></symbol><symbol id="i-h" viewBox="0 0 24 24"><path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/></symbol><symbol id="i-c" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></symbol><symbol id="i-b" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4-6 4z"/></symbol><symbol id="i-u" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></symbol><symbol id="i-r" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></symbol><symbol id="i-l" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol><symbol id="i-p" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></symbol><symbol id="i-n" viewBox="0 0 24 24"><path d="M12 3l7 17-7-4-7 4z"/></symbol><symbol id="i-k" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol><symbol id="i-a" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/><path d="M12 5v6M9 8h6"/></symbol></svg>`);

let toastTimer;
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),2200)}
function applyBig(){document.documentElement.classList.toggle('big',!!S.big)}
function nav(p,params={}){S.prevUrl=location.href;save();location.href=url(p,params)}
function find(){const q=S.q.trim().toLowerCase();let r=R.filter(x=>(S.cat==='All'||x.c===S.cat)&&(!q||(x.n+' '+x.r+' '+B[x.b].n).toLowerCase().includes(q)));return S.sort==='name'?r.sort((a,b)=>a.n.localeCompare(b.n)):r.sort((a,b)=>a.m-b.m)}

function renderNav(){
  const t=[['index','Home','h'],['map','Explore','c'],['bookings','Bookings','k'],['saved','Saved','b'],['report','Report','n'],['profile','Profile','u']];
  const on=['results','search','details'].includes(page())?'index':(page()==='booking'?'bookings':(page()==='my-reports'?'report':page()));
  const el=$('#nav div');if(!el)return;
  el.innerHTML=t.map(([k,l,i])=>`<a href="${url(k)}" ${on===k?'aria-current="page"':''}><span class="pl">${ic(i)}</span>${l}</a>`).join('');
  $('#nav').style.display=page()==='navigate'?'none':'';
}

function chipHTML(){return `<div class="chips" role="group" aria-label="Filter by type">${CATS.map(c=>`<button class="chip" data-a="chip" data-c="${c}" aria-pressed="${S.cat===c}">${c==='All'?'All':CL[c]}</button>`).join('')}</div>`}
function renderChips(){const el=$('#chips');if(el)el.innerHTML=chipHTML()}
function rcard(r){return `<a class="card res" href="${url('details',{id:r.id})}"><div class="ib">${ic('p')}</div><div style="flex:1;min-width:0"><b>${esc(r.n)}</b><div class="cap mu">${esc(r.r)} · ${esc(B[r.b]?B[r.b].n:'')} · ${esc(r.f)}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><span class="pill">${esc(r.c)}</span>${statusBadge(r)}</div></div>${ic('r')}</a>`}
function emptyHTML(){return `<div class="empty card"><div class="ib">${ic('s')}</div><b>No classrooms found</b><p class="mu">Check the spelling, or try a room number such as “F203” or a building name.</p><button class="btn s" data-a="clear">Clear search and filters</button></div>`}

function mapSVG(sel,route){
  let d=sel?door(sel):null,p=d?[[170,260],[170,125],[d.x,125],[d.x,d.y]]:null,pts=p?p.map(a=>a.join(',')).join(' '):'';
  return `<svg class="map" viewBox="0 0 340 290" role="img" aria-label="Campus map${sel?' with route to '+esc(B[sel].n):''}"><rect x="0" y="118" width="340" height="14" fill="var(--bd)"/><rect x="163" y="118" width="14" height="172" fill="var(--bd)"/>`+
  Object.entries(B).map(([k,b])=>`<g ${route?'':`data-a="bld" data-id="${k}" style="cursor:pointer" role="button" tabindex="0" aria-label="${esc(b.n)}"`}><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${k===sel?'var(--pr)':'var(--sf)'}" stroke="var(--in)"/><text x="${b.x+b.w/2}" y="${b.y+b.h/2+4}" text-anchor="middle" style="fill:${k===sel?'var(--onp)':'var(--tx)'}">${esc(b.n)}</text></g>`).join('')+
  (p?`<polyline points="${pts}" fill="none" stroke="var(--sc)" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round"/>`:'')+
  `<circle cx="170" cy="260" r="9" fill="var(--sc)" stroke="#fff" stroke-width="3"/><text x="170" y="282" text-anchor="middle">You are here</text>`+
  (d?`<path transform="translate(${d.x-12} ${d.y-(d.top?0:24)})" d="M12 22s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z" fill="var(--er)"/>`:'')+`</svg>`
}
function door(id){const b=B[id],top=b.y<120,x=b.x+b.w/2;return{x,y:top?b.y+b.h:b.y,top}}
function steps(r){const b=B[r.b].n;return['Head north along Main Walk',`Turn at the junction toward ${b}`,`Enter ${b} and go to ${r.f.toLowerCase()}`,`${r.n} (${r.r}) is on your right`]}

/* --- page initialisers --- */
function initHome(){
  $('#logoIcon').innerHTML=ic('p');
  $('#quick').innerHTML=Object.entries(CL).map(([k,l])=>`<a class="card tile" href="${url('results',{cat:k})}"><span class="ib">${ic(k==='Facility'?'c':k==='Laboratory'?'n':k==='Lecture Room'?'h':'p')}</span>${esc(l)}</a>`).join('');
  $('#recent').innerHTML=S.recent.map(t=>`<a class="item" href="${url('results',{q:t})}"><span class="mu">${ic('k')}</span><span style="flex:1">${esc(t)}</span><span class="mu">${ic('r')}</span></a>`).join('');
  $('#nearby').innerHTML=[['F','3 min walk'],['L','5 min walk']].map(([k,m])=>`<a class="card tile" style="flex-direction:column;align-items:flex-start;padding:12px" href="${url('results',{q:B[k].n})}"><span class="ib">${ic('p')}</span>${esc(B[k].n)}<span class="cap mu">${m}</span></a>`).join('');
}

function suggestionsHTML(){
  const r=find().slice(0,5);
  return S.q&&!r.length?emptyHTML():`<h2 style="margin-top:8px">${S.q?'Suggestions':'Recent searches'}</h2>`+
    (S.q?r.map(x=>`<a class="item" href="${url('details',{id:x.id})}"><span class="mu">${ic('s')}</span><span style="flex:1"><b>${esc(x.n)}</b><span class="cap mu"> · ${esc(B[x.b].n)}</span></span>${statusBadge(x)}</a>`).join('')
         :S.recent.map(t=>`<a class="item" href="${url('results',{q:t})}"><span class="mu">${ic('k')}</span><span style="flex:1">${esc(t)}</span></a>`).join(''))+
    (S.q?`<a class="btn p" style="margin-top:12px" href="${url('results')}">See all results</a>`:'')
}
function renderSuggestions(){const el=$('#sg');if(el)el.innerHTML=suggestionsHTML()}
function initSearch(){
  const q=$('#q');q.value=S.q;
  renderChips();renderSuggestions();
  q.focus();q.setSelectionRange(q.value.length,q.value.length);
}

function syncResultsURL(){if(page()!=='results')return;try{const p=new URLSearchParams();if(S.q)p.set('q',S.q);if(S.cat!=='All')p.set('cat',S.cat);history.replaceState(null,'',url('results')+(p.toString()?'?'+p:''))}catch(e){}}
function renderResults(){
  const r=find();
  $('#resultTitle').innerHTML=`${r.length} result${r.length===1?'':'s'}${S.q?` for “${esc(S.q)}”`:''}`;
  renderChips();
  $('#sortLabel').textContent='Sorted by '+(S.sort==='near'?'nearest':'name');
  $('#sortBtn').textContent='Sort: '+(S.sort==='near'?'Nearest':'Name');
  $('#results').innerHTML=r.length?r.map(rcard).join(''):emptyHTML();
  syncResultsURL();
}
function initResults(){
  const c=param('cat'),q=param('q');
  if(c!==null){S.cat=c;if(q===null)S.q=''}
  if(q!==null){S.q=q;if(c===null)S.cat='All'}
  save();renderResults();
}

function renderDetailSchedule(){
  const r=R.find(x=>x.id===(param('id')||(S.sel&&S.sel.id))),input=$('#detailDate');
  if(!r||!input)return;
  const date=input.value||todayStr(),s=roomStatus(r,date),badge=$('#detailStatus');
  if(badge){badge.className='pill status-'+s.key;badge.textContent=s.label}
  $('#detailTimeline').innerHTML=timelineHTML(r,date);
  $('#detailBookingInfo').innerHTML=bookingInfoHTML(r,date);
}
function initDetails(){
  const id=param('id')||(S.sel&&S.sel.id);
  const r=R.find(x=>x.id===id);
  if(!r){$('#details').innerHTML=`<div class="empty card"><div class="ib">${ic('s')}</div><b>Room not found</b><p class="mu">Choose a room from search or the campus map.</p><a class="btn p" href="${url('search')}">Search rooms</a></div>`;return}
  S.sel=r;S.recent=[r.n,...S.recent.filter(x=>x!==r.n)].slice(0,3);save();
  const sv=S.saved.includes(r.id),st=roomStatus(r);
  $('[data-back]').setAttribute('href',url('results'));
  $('#details').innerHTML=`<img class="room-shot" src="${asset(r.img)}" alt="${esc(r.n)}">
 <span class="pill" style="margin-top:16px">${esc(r.c)}</span> <span class="pill status-${st.key}" id="detailStatus">${st.label}</span>
 <h1 style="margin-top:8px">${esc(r.n)}</h1><p class="mu" style="margin:0 0 16px">Room ${esc(r.r)} · ${esc(B[r.b]?B[r.b].n:'')}</p>
 <p class="mu" style="margin:0 0 16px">${esc(r.desc)}</p>
 <div class="grid"><div class="card" style="padding:12px"><div class="cap mu">Building</div><b>${esc(B[r.b]?B[r.b].n:'')}</b></div><div class="card" style="padding:12px"><div class="cap mu">Floor</div><b>${esc(r.f)}</b></div></div>
 <div class="grid" style="margin-top:12px"><div class="card" style="padding:12px"><div class="cap mu">Capacity</div><b>${r.cap} people</b></div><div class="card" style="padding:12px"><div class="cap mu">Room code</div><b>${esc(r.r)}</b></div></div>
 <div class="sec"><div class="row sp"><h2>Facilities</h2><a class="chip" href="${url('report')}">${ic('n')}Report an issue</a></div><div style="display:flex;flex-wrap:wrap;gap:8px">${r.fac.map(f=>`<span class="pill">${esc(f)}</span>`).join('')}</div></div>
 <div class="sec"><div class="row sp"><h2>Booking schedule</h2><label class="cap mu" for="detailDate">Date <input type="date" id="detailDate" class="inline-date" value="${todayStr()}"></label></div><p class="cap mu" style="margin:0 0 10px">Published slots: ${esc(slotsText(r))}</p><div id="detailTimeline"></div></div>
 <div class="sec"><h2>Booking information</h2><p class="cap mu" style="margin:0 0 10px">Approved reservations for the selected date</p><div id="detailBookingInfo"></div></div>
 <div class="sec"><h2>Direction preview</h2>${mapSVG(r.b,1)}<p class="cap mu">About ${r.m} min walk from your location</p></div>
 <div style="display:grid;gap:12px;margin-top:24px">${r.available&&r.slots.length?`<button class="btn p" data-a="book" data-id="${r.id}">${ic('k')}Book Classroom</button>`:`<button class="btn p" disabled style="opacity:.5">${ic('k')}Booking unavailable</button>`}<button class="btn s" data-a="dir">${ic('n')}Get Directions</button><button class="btn s" data-a="save">${ic('b')}<span id="saveLabel">${sv?'Saved – tap to remove':'Save room'}</span></button></div>`;
  renderDetailSchedule();
}

function renderNavigate(){
  const r=S.sel,st=steps(r),done=S.step>=st.length;
  $('#navigate').innerHTML=`<h3>To ${esc(r.n)}</h3><p class="mu" style="margin:0 0 12px">From: Main Gate (your location) · <b>${r.m} min · ${r.m*70} m</b></p>${mapSVG(r.b,1)}
 <div class="sec" aria-live="polite">${done?`<div class="arr">You’ve arrived at ${esc(r.n)}</div>`:''}${st.map((s,i)=>`<div class="step ${i===S.step?'on':''} ${i<S.step?'done':''}"><span class="n">${i<S.step?'✓':i+1}</span>${esc(s)}</div>`).join('')}</div>
 <div style="display:grid;gap:12px;margin-top:16px">${done?'':`<button class="btn p" data-a="next">${S.step===st.length-1?'I’ve arrived':'Next step'}</button>`}<button class="btn s" data-a="end">${done?'Done':'End navigation'}</button></div>`;
}
function initNavigate(){
  const id=param('id')||(S.sel&&S.sel.id);
  const r=R.find(x=>x.id===id);
  if(!r){$('#navigate').innerHTML=`<div class="empty card"><b>No route selected</b><p class="mu">Open a room and tap Get Directions.</p><a class="btn p" href="${url('search')}">Search rooms</a></div>`;return}
  S.sel=r;save();
  $('[data-back]').setAttribute('href',url('details',{id:r.id}));
  renderNavigate();
}

function renderMap(){
  $('#mapBtn').setAttribute('aria-pressed',String(!S.list));
  $('#listBtn').setAttribute('aria-pressed',String(!!S.list));
  $('#mapContent').innerHTML=S.list
    ?Object.entries(B).map(([k,b])=>`<a class="card res" href="${url('results',{q:b.n})}"><div class="ib">${ic('p')}</div><b style="flex:1">${esc(b.n)}</b>${ic('r')}</a>`).join('')
    :mapSVG(null,0)+'<p class="cap mu">Tap a building to see its rooms.</p>';
}
function initMap(){renderMap()}

function initSaved(){
  const ids=S.saved.filter(id=>R.some(x=>x.id===id));
  $('#saved').innerHTML=ids.length?ids.map(id=>rcard(R.find(x=>x.id===id))).join(''):`<div class="empty card"><div class="ib">${ic('b')}</div><b>No saved rooms yet</b><p class="mu">Open a room and tap “Save room” to find it here quickly.</p><a class="btn p" href="${url('search')}">Search rooms</a></div>`;
}
function initProfile(){
  $('#bigBtn').setAttribute('aria-pressed',String(!!S.big));
  $('#bigState').textContent=S.big?'On':'Off';
}

/* --- classroom booking --- */
function validateBooking(r,f){
  if(!r)return 'Classroom not found.';
  if(!r.available||!r.slots.length)return 'This classroom is not available for booking.';
  if(!f.date)return 'Choose a date for the booking.';
  const d=new Date(f.date+'T00:00:00');
  if(isNaN(d.getTime())||f.date<todayStr())return 'Choose today or a future date.';
  if(!f.start||!f.end)return 'Choose both a start and an end time.';
  if(f.start>=f.end)return 'The end time must be after the start time.';
  if(!r.slots.some(s=>f.start>=s.s&&f.end<=s.e))return 'Choose a time inside the available slots listed above.';
  const n=Number(f.participants);
  if(!Number.isInteger(n)||n<1)return 'Enter at least one participant.';
  if(n>r.cap)return 'Participants exceed the capacity of '+r.cap+'.';
  if(!f.purpose||!f.purpose.trim())return 'Enter the purpose of the booking.';
  if(bookingConflict(r.id,f.date,f.start,f.end))return 'This time slot is occupied. Please choose another available slot.';
  return '';
}
function renderBookingSlots(){
  const el=$('#bkSlotsList');if(!el)return;
  const r=R.find(x=>x.id===$('#bkRoom').value),date=$('#bkDate').value||todayStr();
  if(!r||!r.slots.length){el.innerHTML='<span class="hint">This room has no bookable slots.</span>';return}
  const bs=blockingBookings().filter(b=>b.roomId===r.id&&b.date===date);
  el.innerHTML=r.slots.map(s=>{
    const b=bs.find(x=>overlaps(s.s,s.e,x)),on=$('#bkStart').value===s.s&&$('#bkEnd').value===s.e;
    return `<button type="button" class="slot-btn ${b?'busy':''} ${on?'on':''}" data-a="slot" data-s="${s.s}" data-e="${s.e}" ${b?'disabled aria-disabled="true"':''}><b>${s.s} – ${s.e}</b><span class="cap">${b?esc(b.purpose):'Available'}</span></button>`;
  }).join('');
  $('#bkSlots').textContent='Published slots: '+slotsText(r)+'. Occupied slots cannot be selected.';
}
function initBooking(){
  const id=param('id')||(S.sel&&S.sel.id);
  const r=R.find(x=>x.id===id);
  if(!r){$('#bookingRoom').innerHTML=`<div class="empty card"><b>Classroom not found</b><p class="mu">Choose a classroom from search to start a booking.</p><a class="btn p" href="${url('search')}">Search rooms</a></div>`;return}
  S.sel=r;save();
  $('[data-back]').setAttribute('href',url('details',{id:r.id}));
  const st=roomStatus(r);
  $('#bookingRoom').innerHTML=`<img class="room-shot" src="${asset(r.img)}" alt="${esc(r.n)}"><h3 style="margin-top:12px">${esc(r.n)}</h3><p class="cap mu" style="margin:4px 0 12px">${esc(r.r)} · ${esc(B[r.b]?B[r.b].n:'')} · ${esc(r.f)}</p><div style="display:flex;flex-wrap:wrap;gap:8px"><span class="pill">Capacity ${r.cap}</span><span class="pill">${esc(r.c)}</span><span class="pill status-${st.key}">${st.label}</span></div><p class="cap mu" style="margin:12px 0 0">${esc(r.desc)}</p>`;
  $('#bkDate').min=todayStr();$('#bkDate').value=todayStr();
  $('#bkParticipants').max=r.cap;$('#bkParticipants').value=1;
  $('#bkRoom').value=r.id;
  $('#bkCancel').setAttribute('href',url('details',{id:r.id}));
  renderBookingSlots();
}
function initBookings(){
  const list=activeBookings().filter(b=>isConfirmed(b.status)||b.status==='pending').sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
  const banner=$('#bookingsBanner');
  if(param('new')==='1'){
    const last=loadBookings().slice(-1)[0];
    banner.innerHTML=`<div class="arr" role="status">Booking confirmed${last?` for ${esc(last.roomName||'')} on ${esc(last.date)}, ${esc(last.start)}–${esc(last.end)}`:''}. Availability has been updated.</div>`;
    toast('Booking confirmed');
  }else banner.innerHTML='';
  $('#bookings').innerHTML=list.length?list.map(b=>{const r=R.find(x=>x.id===b.roomId)||{};
    return `<div class="card" style="padding:16px;margin-bottom:12px"><div class="row sp"><b>${esc(b.roomName||r.n||'Classroom')}</b><span class="pill status-${b.status==='pending'?'partial':'free'}">${b.status==='pending'?'Pending approval':'Confirmed'}</span></div>
 <div class="cap mu" style="margin-top:4px">${esc(b.building||'')} · ${esc(b.room||'')}</div>
 <div class="row sp" style="margin-top:12px"><span class="cap mu">Date</span><b class="cap">${esc(b.date)}</b></div>
 <div class="row sp" style="margin-top:4px"><span class="cap mu">Time</span><b class="cap">${esc(b.start)} – ${esc(b.end)}</b></div>
 <div class="row sp" style="margin-top:4px"><span class="cap mu">Purpose</span><b class="cap" style="text-align:right">${esc(b.purpose)}</b></div>
 <div class="row sp" style="margin-top:4px"><span class="cap mu">Booked by</span><b class="cap">${esc(b.bookedBy||'You')}</b></div>
 <div class="row sp" style="margin-top:4px"><span class="cap mu">Participants</span><b class="cap">${b.participants}</b></div>
 ${b.remarks?`<p class="cap mu" style="margin:10px 0 0">Remarks: ${esc(b.remarks)}</p>`:''}
 <button class="btn s" style="margin-top:12px" data-a="cancel" data-id="${esc(b.id)}">Cancel booking</button></div>`;
  }).join(''):`<div class="empty card"><div class="ib">${ic('k')}</div><b>No bookings yet</b><p class="mu">Open a classroom and tap “Book Classroom” to reserve a slot.</p><a class="btn p" href="${url('search')}">Find a classroom</a></div>`;
}

/* --- facility reports --- */
const FACILITIES=['Information Technology Lab','Database Lab','Multimedia Lab','iMac Lab','Virtual Reality Lab','Computer and Networking Labs','Standard Lecture Rooms','Academic and Administration Complex Lecture Rooms'];
const REPORT_CATS=['Computer/Workstation','Projector/Display','Internet/Wi-Fi','Air Conditioning','Lighting','Electrical Socket','Furniture','Whiteboard','Cleanliness','Other'];
const SEVERITIES=['Low','Medium','High','Critical'];
const REPORT_STATUS=['Submitted','Under Review','In Progress','Resolved','Rejected'];
const REPORTER={name:'Adam Mukhtar',studentId:'072456'};
function reportStamp(status,note,by){
  return {status:status,note:note||'',by:by||'System',at:new Date().toISOString()};
}
function normReport(r){
  const o=Object.assign({id:'',facility:'',category:'Other',building:'',buildingName:'',roomId:'',room:'',roomName:'',title:'',description:'',severity:'Low',image:null,status:'Submitted',adminRemarks:'',resolutionNotes:'',reportedBy:'Student',reporter:null,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),timeline:[]},r||{});
  if(!o.reporter){o.reporter=typeof o.reportedBy==='object'?o.reportedBy:{name:o.reportedBy||'Student',studentId:''};}
  if(!o.reporter.name)o.reporter.name='Student';
  if(!Array.isArray(o.timeline)||!o.timeline.length){o.timeline=[reportStamp(o.status||'Submitted','Report submitted.',o.reporter.name)]}
  if(o.adminResponse&&!o.adminRemarks){o.adminRemarks=o.adminResponse;} // compat with early draft records
  if(!o.facility){try{const rm=(JSON.parse(lsGet(ROOMKEY))||[]).find(x=>x.id===o.roomId);if(rm)o.facility=rm.c==='Laboratory'?'Computer and Networking Labs':rm.c==='Lecture Room'?'Standard Lecture Rooms':rm.c==='Faculty Building'?'Academic and Administration Complex Lecture Rooms':''}catch(e){}} // derive for records saved before facility type existed
  return o;
}
function loadReports(){
  try{const a=JSON.parse(lsGet(REPORTKEY));if(Array.isArray(a))return a.map(normReport)}catch(e){}
  try{const a=JSON.parse(sessionStorage.getItem(REPORTKEY));if(Array.isArray(a))return a.map(normReport)}catch(e){}
  return [];
}
function saveReports(list){
  const val=JSON.stringify(list);
  try{localStorage.setItem(REPORTKEY,val);return true}catch(e){
    try{sessionStorage.setItem(REPORTKEY,val);return true}catch(e2){return false}
  }
}
function nextReportId(list){
  let n=1000;
  list.forEach(r=>{const m=/^RPT-(\d+)$/.exec(r.id);if(m)n=Math.max(n,Number(m[1]))});
  return 'RPT-'+(n+1);
}
function fmtDate(iso){return String(iso||'').slice(0,10)||'-'}
function fmtDateTime(iso){if(!iso)return '-';const d=new Date(iso);return isNaN(d)?String(iso).slice(0,16).replace('T',' '):d.toLocaleString('en-MY',{dateStyle:'medium',timeStyle:'short'})}
function severityPill(s){
  const k=s==='Critical'?'status-rejected sev-crit':s==='High'?'status-review':s==='Medium'?'status-progress':s==='Low'?'status-resolved':'';
  return `<span class="pill ${k}">${esc(s||'-')}</span>`;
}
function reportStatusPill(s){
  const m={'Submitted':'status-submitted','Under Review':'status-review','In Progress':'status-progress','Resolved':'status-resolved','Rejected':'status-rejected'};
  return `<span class="pill ${m[s]||'status-submitted'}">${esc(s||'Submitted')}</span>`;
}
function reportTimelineHTML(r){
  const tl=Array.isArray(r.timeline)?r.timeline:[];
  if(!tl.length)return '<p class="cap mu">No timeline recorded.</p>';
  return '<div class="timeline" style="gap:0">'+tl.map((t,i)=>`<div class="slot ${i===tl.length-1?'now':''}"><span class="slot-time" style="min-width:150px">${esc(fmtDateTime(t.at))}</span><div class="slot-body"><b>${esc(t.status||'Update')}</b><span class="cap mu">${esc(t.note||'')}${t.by?` · ${esc(t.by)}`:''}</span></div></div>`).join('')+'</div>';
}
let reportImageData=null;
function fillReportRooms(){
  const b=$('#rpBuilding')&&$('#rpBuilding').value,sel=$('#rpRoom');if(!sel)return;
  const rooms=R.filter(r=>r.b===b);
  sel.innerHTML='<option value="">Select room</option>'+rooms.map(r=>`<option value="${esc(r.id)}">${esc(r.n)} (${esc(r.r)})</option>`).join('');
  sel.disabled=!rooms.length;
}
function readReportImage(file){
  const box=$('#reportImageError'),prev=$('#rpPreview'),clear=$('#rpClearImage');
  const fail=m=>{
    reportImageData=null;
    if(prev){prev.classList.remove('on');prev.removeAttribute('src')}
    if(clear)clear.hidden=true;
    if(box){box.textContent=m;box.classList.add('on')}
  };
  if(box){box.textContent='';box.classList.remove('on')}
  if(!file){reportImageData=null;if(prev)prev.classList.remove('on');if(clear)clear.hidden=true;return}
  if(!/^image\//.test(file.type))return fail('Choose an image file (JPG, PNG or similar).');
  // shortcut: one inline base64 photo capped at 800 KB; upgrade to compressed upload if larger photos are needed
  if(file.size>800*1024)return fail('Image must be under 800 KB.');
  const reader=new FileReader();
  reader.onload=()=>{reportImageData=reader.result;if(prev){prev.src=reader.result;prev.classList.add('on')}if(clear)clear.hidden=false};
  reader.onerror=()=>fail('The image could not be read. Try another file.');
  reader.readAsDataURL(file);
}
function initReport(){
  const form=$('#reportForm');if(!form)return;
  $('#rpFacility').innerHTML='<option value="">Select facility type</option>'+FACILITIES.map(f=>`<option>${esc(f)}</option>`).join('');
  $('#rpCategory').innerHTML='<option value="">Select category</option>'+REPORT_CATS.map(c=>`<option>${esc(c)}</option>`).join('');
  $('#rpBuilding').innerHTML='<option value="">Select building</option>'+Object.entries(B).map(([k,v])=>`<option value="${k}">${esc(v.n)}</option>`).join('');
  $('#rpSeverity').innerHTML='<option value="">Select severity</option>'+SEVERITIES.map(s=>`<option>${esc(s)}</option>`).join('');
  fillReportRooms();
  $('#rpBuilding').addEventListener('change',fillReportRooms);
  $('#rpImage').addEventListener('change',e=>readReportImage(e.target.files[0]));
  $('#rpClearImage').addEventListener('click',()=>{const i=$('#rpImage');if(i)i.value='';readReportImage(null)});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const box=$('#reportError');
    const show=m=>{if(box){box.textContent=m;box.classList.add('on');box.scrollIntoView({block:'nearest'})}};
    const category=$('#rpCategory').value,building=$('#rpBuilding').value,roomId=$('#rpRoom').value;
    const facility=$('#rpFacility').value;
    const title=$('#rpTitle').value.trim(),description=$('#rpDesc').value.trim(),severity=$('#rpSeverity').value;
    const specific=($('#rpLocation')?$('#rpLocation').value:'').trim();
    const room=R.find(r=>r.id===roomId);
    if(!facility)return show('Choose the facility type.');
    if(!category)return show('Choose an issue category.');
    if(!building||!room)return show('Choose the building and room where the issue is.');
    if(title.length<4)return show('Enter a short issue title (at least 4 characters).');
    if(description.length<10)return show('Describe the issue in at least 10 characters (what happened and where).');
    if(!severity)return show('Choose a severity level.');
    if(box){box.textContent='';box.classList.remove('on')}
    const list=loadReports(),now=new Date().toISOString();
    const report={id:nextReportId(list),facility:facility,category:category,building:building,buildingName:B[building].n,roomId:room.id,room:room.r,roomName:room.n,specificLocation:specific,title:title,description:description,severity:severity,image:reportImageData,status:'Submitted',adminRemarks:'',resolutionNotes:'',reporter:Object.assign({},REPORTER),reportedBy:REPORTER.name,createdAt:now,updatedAt:now,timeline:[reportStamp('Submitted','Report submitted by '+REPORTER.name+'.',REPORTER.name)]};
    list.push(report);
    if(!saveReports(list))return show('Could not save this report (the photo may be too large for this browser). Try removing the photo.');
    const ok=$('#reportSuccess');
    if(ok){ok.innerHTML=`<b>Report ${esc(report.id)} submitted.</b><div class="cap" style="margin-top:6px">${esc(report.facility)} · ${esc(report.category)} · ${esc(report.buildingName)} · ${esc(report.roomName)} (${esc(report.room)}) · ${esc(report.severity)} severity</div><div style="margin-top:10px"><a class="chip" href="${url('my-reports',{id:report.id})}">View this report</a> <a class="chip" href="${url('my-reports')}">My reports</a></div>`;ok.hidden=false;ok.scrollIntoView({block:'nearest'})}
    form.reset();reportImageData=null;
    const prev=$('#rpPreview');if(prev){prev.classList.remove('on');prev.removeAttribute('src')}
    const clear=$('#rpClearImage');if(clear)clear.hidden=true;
    $('#rpFacility').value='';$('#rpCategory').value='';$('#rpBuilding').value='';$('#rpSeverity').value='';
    fillReportRooms();
    toast('Report '+report.id+' submitted');
  });
}
function reportCard(r){
  return `<a class="card res" href="${url('my-reports',{id:r.id})}"><div class="ib">${ic('n')}</div><div style="flex:1;min-width:0"><b>${esc(r.title)}</b><div class="cap mu">${esc(r.id)} · ${esc(r.facility||r.category)} · ${esc(r.roomName||r.room||'')}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${severityPill(r.severity)}${reportStatusPill(r.status)}<span class="pill">${esc(fmtDate(r.createdAt))}</span></div></div>${ic('r')}</a>`;
}
function initMyReports(){
  const box=$('#myReports');if(!box)return;
  const id=param('id');
  if(id){
    const r=loadReports().find(x=>x.id===id);
    if(!r){box.innerHTML=`<div class="empty card"><div class="ib">${ic('n')}</div><b>Report not found</b><p class="mu">It may have been removed from this browser.</p><a class="btn p" href="${url('my-reports')}">Back to my reports</a></div>`;return}
    const who=r.reporter||{name:r.reportedBy||'Student',studentId:''};
    box.innerHTML=`<a class="back" href="${url('my-reports')}">${ic('l')}Back to my reports</a>
      <h2 style="margin-top:8px">${esc(r.title)}</h2>
      <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">${severityPill(r.severity)}${reportStatusPill(r.status)}<span class="pill">${esc(r.id)}</span></div>
      <div class="card" style="padding:16px;margin-top:16px">
        <div class="kv"><span class="mu">Facility</span><b>${esc(r.facility||'-')}</b></div>
        <div class="kv"><span class="mu">Category</span><b>${esc(r.category)}</b></div>
        <div class="kv"><span class="mu">Building</span><b>${esc(r.buildingName||'-')}</b></div>
        <div class="kv"><span class="mu">Room</span><b>${esc(r.roomName||'-')} ${r.room?`(${esc(r.room)})`:''}</b></div>
        ${r.specificLocation?`<div class="kv"><span class="mu">Specific location</span><b>${esc(r.specificLocation)}</b></div>`:''}
        <div class="kv"><span class="mu">Reported by</span><b>${esc(who.name||'Student')}${who.studentId?` (${esc(who.studentId)})`:''}</b></div>
        <div class="kv"><span class="mu">Date submitted</span><b>${esc(fmtDateTime(r.createdAt))}</b></div>
        <div class="kv"><span class="mu">Last updated</span><b>${esc(fmtDateTime(r.updatedAt))}</b></div>
      </div>
      <div class="sec"><h2>Description</h2><p style="margin:0;white-space:pre-wrap">${esc(r.description)}</p></div>
      ${r.image?`<div class="sec"><h2>Photo</h2><img class="rp-thumb" src="${esc(r.image)}" alt="Photo attached to report ${esc(r.id)}"></div>`:''}
      <div class="sec"><h2>Status timeline</h2>${reportTimelineHTML(r)}</div>
      <div class="sec"><h2>Admin update</h2>${r.adminRemarks||r.resolutionNotes?`<div class="card" style="padding:16px">${r.adminRemarks?`<p style="margin:0"><b>Remark:</b> ${esc(r.adminRemarks)}</p>`:''}${r.resolutionNotes?`<p style="margin:${r.adminRemarks?'8px':'0'} 0 0"><b>Resolution:</b> ${esc(r.resolutionNotes)}</p>`:''}<p class="cap mu" style="margin:8px 0 0">Last updated ${esc(fmtDateTime(r.updatedAt))}</p></div>`:`<div class="empty card"><b>Awaiting response</b><p class="mu">Facilities staff have not posted an update yet.</p></div>`}</div>`;
    return;
  }
  const list=loadReports().slice().sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
  box.innerHTML=list.length?list.map(reportCard).join(''):`<div class="empty card"><div class="ib">${ic('n')}</div><b>No reports yet</b><p class="mu">Report a problem with air conditioning, lighting, furniture or anything else that needs fixing.</p><a class="btn p" href="${url('report')}">Report a facility issue</a></div>`;
}

/* --- shared events --- */
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href*=".html"]');
  if(link&&!link.hasAttribute('data-back')&&link.getAttribute('href').indexOf('admin')<0){S.prevUrl=location.href;save()}
  const t=e.target.closest('[data-a]');if(!t)return;
  const a=t.dataset.a,d=t.dataset;
  if(a==='back'){
    e.preventDefault();
    let u=S.prevUrl;
    try{if(u&&new URL(u,location.href).pathname===location.pathname)u=''}catch(err){u=''}
    location.href=u||t.getAttribute('href')||url('index');return;
  }
  if(a==='chip'){S.cat=d.c;save();if(page()==='search'){renderChips();renderSuggestions()}else if(page()==='results')renderResults();return}
  if(a==='sort'){S.sort=S.sort==='near'?'name':'near';save();if(page()==='results')renderResults();return}
  if(a==='bld'){S.q=B[d.id].n;S.cat='All';save();nav('results');return}
  if(a==='save'){
    const id=S.sel&&S.sel.id;if(!id)return;
    const i=S.saved.indexOf(id);if(i<0)S.saved.push(id);else S.saved.splice(i,1);save();
    const lab=$('#saveLabel');if(lab)lab.textContent=S.saved.includes(id)?'Saved – tap to remove':'Save room';
    toast(S.saved.includes(id)?'Room saved':'Removed from saved');return;
  }
  if(a==='book'){nav('booking',{id:d.id||(S.sel&&S.sel.id)});return}
  if(a==='cancel'){const list=loadBookings().map(b=>b.id===d.id?Object.assign({},b,{status:'cancelled'}):b);saveBookings(list);toast('Booking cancelled');initBookings();return}
  if(a==='dir'){if(S.sel)nav('navigate',{id:S.sel.id});return}
  if(a==='next'){S.step++;save();renderNavigate();return}
  if(a==='end'){if(S.sel)nav('details',{id:S.sel.id});return}
  if(a==='tg'){S.list=t.textContent.trim()==='List';save();renderMap();return}
  if(a==='slot'){
    if(t.disabled)return;
    $('#bkStart').value=d.s;$('#bkEnd').value=d.e;
    const box=$('#bkError');if(box){box.textContent='';box.classList.remove('on')}
    renderBookingSlots();return;
  }
  if(a==='clear'){
    S.q='';S.cat='All';save();
    if(page()==='search'){const q=$('#q');if(q)q.value='';renderChips();renderSuggestions()}
    else if(page()==='results')renderResults();
    return;
  }
  if(a==='big'){S.big=!S.big;save();applyBig();initProfile();return}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='bookingForm')return;
  e.preventDefault();
  const f={date:$('#bkDate').value,start:$('#bkStart').value,end:$('#bkEnd').value,purpose:$('#bkPurpose').value,participants:$('#bkParticipants').value,remarks:$('#bkRemarks').value};
  const r=R.find(x=>x.id===$('#bkRoom').value);
  const err=validateBooking(r,f);
  const box=$('#bkError');
  if(err){box.textContent=err;box.classList.add('on');return}
  box.textContent='';box.classList.remove('on');
  const list=loadBookings();
  const room=B[r.b]||{n:''};
  list.push({id:'bk'+Date.now(),roomId:r.id,roomName:r.n,building:room.n,room:r.r,date:f.date,start:f.start,end:f.end,purpose:f.purpose.trim(),participants:Number(f.participants),remarks:f.remarks.trim(),bookedBy:'Adam Mukhtar',status:'approved',createdAt:new Date().toISOString()});
  saveBookings(list);
  nav('bookings',{new:'1'});
});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;save();renderSuggestions()}});
document.addEventListener('change',e=>{
  if(e.target.id==='detailDate')renderDetailSchedule();
  if(e.target.id==='bkDate'){
    $('#bkStart').value='';$('#bkEnd').value='';
    const box=$('#bkError');if(box){box.textContent='';box.classList.remove('on')}
    renderBookingSlots();
  }
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='q'&&e.key==='Enter'){nav('results');return}
  if(e.key==='Enter'&&e.target.matches&&e.target.matches('g[data-a="bld"]'))e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
});

/* --- boot; admin pages are initialised by admin.js --- */
applyBig();
renderNav();
if(page().indexOf('admin')!==0)({home:initHome,search:initSearch,results:initResults,details:initDetails,navigate:initNavigate,map:initMap,saved:initSaved,profile:initProfile,booking:initBooking,bookings:initBookings,report:initReport,'my-reports':initMyReports}[page()]||initHome)();
