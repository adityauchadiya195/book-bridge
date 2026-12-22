import {renderAI} from './ai.js';
const icons={
 bridge:'<path d="M3 18h18M5 18V8l7 4 7-4v10M5 8l7-4 7 4M12 12v6"/>',
 home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',
 book:'<path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/>',
 swap:'<path d="M3 7h16l-4-4m4 4-4 4M21 17H5l4 4m-4-4 4-4"/>',
 gift:'<rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8M12 9v12M12 9H8a3 3 0 1 1 3-3l1 3zm0 0h4a3 3 0 1 0-3-3z"/>',
 tag:'<path d="M3 4h9l9 9-8 8-10-10z"/><circle cx="8" cy="8" r="1"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
 cart:'<path d="M2 4h3l3 12h11l3-9H6M9 20h1m7 0h1"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 message:'<path d="M3 4h18v13H9l-6 4z"/>',
 bell:'<path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4zM10 20h4"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-8 8-8s8 3 8 8"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]||icons.book}</svg>`;
const aiLogo=`<svg class="ai-logo-art" viewBox="0 0 64 64" fill="none" aria-hidden="true">
 <defs><linearGradient id="aiLogoOrange" x1="8" y1="4" x2="55" y2="61" gradientUnits="userSpaceOnUse"><stop stop-color="#ffae53"/><stop offset=".55" stop-color="#f47716"/><stop offset="1" stop-color="#c44900"/></linearGradient></defs>
 <rect x="2" y="2" width="60" height="60" rx="19" fill="url(#aiLogoOrange)"/>
 <path d="M11 28c8-1 15 1 21 7 6-6 13-8 21-7l-3 17c-7-1-13 1-18 6-5-5-11-7-18-6z" fill="#fff5e7"/>
 <path d="M32 35v16M15 40c6 0 11 2 16 6m2 0c5-4 10-6 16-6" stroke="#e66a14" stroke-width="2" stroke-linecap="round"/>
 <path d="M15 27c5-7 11-11 17-11s12 4 17 11M20 23v5m8-10v11m8-11v11m8-6v5" stroke="#fff5e7" stroke-width="2.4" stroke-linecap="round"/>
 <path d="m48 7 1.7 4.5L54 13l-4.3 1.5L48 19l-1.6-4.5L42 13l4.4-1.5z" fill="#fff9e9"/>
 <circle cx="36" cy="9" r="1.5" fill="#fff1d2"/>
 </svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state={}, page=location.pathname==='/ai-assistant'?'AI Assistant':'Home', query='', filter='', owner=localStorage.getItem('bb-owner')||'local-student', modal='', dark=localStorage.getItem('bb-theme')==='dark';
const nav=[['DISCOVER',[['Home','home'],['Explore Books','book'],['Exchange Books','swap'],['Free Books','gift'],['Books for Sale','tag'],['Wanted Books','search'],['Donate Books','gift']]],['LIBRARY',[['Notes Library','file'],['PYQ Library','layers'],['Student Marketplace','cart'],['Reading Room','book']]],['WORKSPACE',[['My Dashboard','grid'],['My Listings','book'],['My Requests','swap'],['Saved Resources','bookmark'],['Messages','message'],['Notifications','bell'],['Student Profile','user']]]];
const kinds={'Explore Books':'books','Exchange Books':'books','Free Books':'books','Books for Sale':'books','Donate Books':'books','Wanted Books':'wanted','Notes Library':'notes','PYQ Library':'pyqs','Student Marketplace':'supplies'};
nav[1][1].unshift(['E-Book Library','book']);
nav[1][1].push(['AI Assistant','message']);
nav[2][1].splice(1,0,['My E-Books','book']);
const profile=()=>state.profiles?.find(p=>p.owner===owner);
let initialResource=new URLSearchParams(location.search).get('resource');
async function refresh(){
 state=await (await fetch('/api/state')).json();render();
 if(initialResource){
  const id=initialResource;initialResource='';
  if(state.ebooks?.some(b=>b.id===id&&b.status==='Approved')){ebId=id;go('E-Book Details')}
  else if(['books','notes','pyqs','supplies','wanted'].some(k=>state[k]?.some(b=>b.id===id)))openModal('detail:'+id);
 }
}
async function act(action,kind,data){const r=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,kind,owner,data})}); const j=await r.json(); if(!r.ok)throw Error(j.error);return j}
let toastTimer;
function toast(s){const t=document.querySelector('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),3200)}
history.replaceState({bbPage:page,bbDepth:0},'',location.pathname);
function go(p){
 if(p!==page)history.pushState({bbPage:p,bbDepth:(history.state?.bbDepth||0)+1},'',p==='AI Assistant'?'/ai-assistant':'/#'+encodeURIComponent(p));
 page=p;query='';filter='';modal='';document.body.classList.remove('nav-open');render();window.scrollTo(0,0)
}
window.addEventListener('popstate',e=>{
 page=e.state?.bbPage||'Home';query='';filter='';modal='';
 document.querySelector('.overlay')?.remove();document.body.classList.remove('nav-open');render();window.scrollTo(0,0);
});
function navButton([label,i]){return `<button class="nav-item ${page===label?'active':''}" data-page="${esc(label)}">${icon(i)}<span>${esc(label)}</span>${label==='Notifications'&&state.notifications?.some(n=>n.owner===owner&&!n.read)?'<i class="dot"></i>':''}</button>`}
function render(){
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.querySelector('#app').innerHTML=`
 <aside class="sidebar"><button class="brand" data-page="Home" aria-label="BookBridge home"><img class="brand-logo" src="/logo.svg?v=3" alt=""><span class="brand-wordmark">Book<span>Bridge</span><small>B.SC. LEARNING LIBRARY</small></span></button>
 <nav>${nav.map(([h,items])=>`<div class="nav-group"><div class="nav-label">${h}</div>${items.map(navButton).join('')}</div>`).join('')}</nav>
 <div class="side-bottom"><button data-page="About BookBridge">${icon('info')} About BookBridge</button><button data-page="Contact & Support">${icon('message')} Contact & Support</button></div></aside>
 <div class="workspace"><header class="topbar"><button class="mobile-menu icon-btn" data-action="menu" aria-label="Open navigation">${icon('menu')}</button>
 <div class="crumb"><button class="back-btn" data-action="back" aria-label="Go to previous page" ${!history.state?.bbDepth?'disabled':''}><span aria-hidden="true">←</span> Back</button><img class="crumb-logo" src="/logo.svg?v=3" alt=""> BookBridge <span>/</span> <strong>${esc(page)}</strong></div>
 <div class="top-actions"><button class="icon-btn" data-action="theme" aria-label="Toggle color theme">${icon(dark?'sun':'moon')}</button><button class="icon-btn" data-page="Notifications" aria-label="Notifications">${icon('bell')}</button>
 <button class="account" data-page="Student Profile"><span class="avatar">${profile()?esc(profile().title.charAt(0).toUpperCase()):icon('user')}</span><span>${esc(profile()?.title||'Student space')}</span></button></div></header>
 <main>${page==='Home'?home():page==='AI Assistant'?renderAI(state):content()}</main>
 <footer><span>© BookBridge · B.Sc. Learning Library</span><div><button data-page="Privacy Policy">Privacy</button><button data-page="Terms & Conditions">Terms</button></div></footer></div>
 ${page==='Home'?`<button class="ai-float" data-page="AI Assistant" aria-label="Open BookBridge AI"><span class="ai-float-icon">${aiLogo}</span><span>BookBridge AI</span></button>`:''}`;
 if(modal)showModal(modal);
}
function home(){
 const quick=[['Free Books','gift','Give & receive','mint'],['Exchange Books','swap','Trade academic books','blue'],['Books for Sale','tag','Find affordable books','sand'],['Donate Books','book','Share with students','lilac']];
 return `<section class="hero"><div class="hero-copy"><div class="eyebrow"><span></span> B.SC. STUDENT LIBRARY</div>
 <h1>Your Next Book Is<br>Already on Campus.</h1><p>Discover, exchange, buy and share academic resources with fellow B.Sc. students.</p>
 <form class="hero-search" id="search-form">${icon('search')}<input name="query" aria-label="Search books" placeholder="Search books, subjects or authors…"><button>Search ${icon('arrow')}</button></form>
 <div class="hero-actions"><button class="primary" data-page="Explore Books">Explore Books ${icon('arrow')}</button><button class="outline-light" data-action="upload"> ${icon('upload')} Upload Your Book</button></div></div>
 <div class="hero-art" aria-hidden="true"></div></section>
 <section class="section"><div class="section-heading"><div><div class="overline">BROWSE THE LIBRARY</div><h2>Find books your way</h2></div></div>
 <div class="quick-grid">${quick.map(([p,i,d,c])=>`<button class="quick-card" data-page="${p}"><span class="quick-icon ${c}">${icon(i)}</span><strong>${p}</strong><small>${d}</small><span class="quick-arrow">${icon('arrow')}</span></button>`).join('')}</div></section>
 <section class="section"><div class="section-heading"><div><div class="overline">THE COLLECTION</div><h2>Recently added books</h2></div><button class="text-link" data-page="Explore Books">View all books ${icon('arrow')}</button></div>
 ${state.books?.length?cards(state.books.slice(0,4),'books'):empty('book','Your library starts here','Be the first to share a B.Sc. book with the community.','Upload a book','upload')}</section>
 <section class="section"><div class="section-heading"><div><div class="overline">STUDY RESOURCES</div><h2>Notes & question papers</h2></div></div>
 <div class="resource-grid">${[['Notes Library','file','Browse shared class notes and revision materials.'],['PYQ Library','layers','Find previous-year examination papers.'],['Reading Room','book','Read legally shared study documents.']].map(([p,i,d])=>`<button class="resource-card" data-page="${p}"><span class="quick-icon mint">${icon(i)}</span><strong>${p}</strong><small>${d}</small>${icon('arrow')}</button>`).join('')}</div></section>
 ${[['Free books','books','Free','Free Books'],['Books for exchange','books','Exchange','Exchange Books'],['Books for sale','books','For Sale','Books for Sale'],['Popular academic books','popular','','Explore Books'],['Recently uploaded notes','notes','','Notes Library'],['Latest PYQs','pyqs','','PYQ Library'],['Wanted books','wanted','','Wanted Books'],['Student marketplace','supplies','','Student Marketplace']].map(([title,k,type,p])=>{
 const items=k==='popular'?[...(state.books||[])].sort((a,b)=>(state.requests||[]).filter(r=>r.bookId===b.id).length-(state.requests||[]).filter(r=>r.bookId===a.id).length):(state[k]||[]).filter(b=>!type||b.type===type);
 return items.length?`<section class="section"><div class="section-heading"><h2>${title}</h2><button class="text-link" data-page="${p}">View all ${icon('arrow')}</button></div>${cards(items.slice(0,4),k==='popular'?'books':k)}</section>`:'';
 }).join('')}
 <section class="section"><div class="overline">GETTING STARTED</div><h2>How BookBridge works</h2><div class="steps">${[['01','Explore','Find a book or resource for your B.Sc. course.'],['02','Connect','Send a request or message the student sharing it.'],['03','Share','Confirm the transfer and keep resources circulating.']].map(([n,t,d])=>`<div><span>${n}</span><strong>${t}</strong><p>${d}</p></div>`).join('')}</div></section>`;
}
function empty(i,t,d,b,a){return `<div class="empty"><div class="empty-icon">${icon(i)}</div><div><h3>${t}</h3><p>${d}</p></div>${b?`<button class="primary" data-action="${a}">${b} ${icon('arrow')}</button>`:''}</div>`}
function cards(items,k){return `<div class="listing-grid">${items.map(b=>b.kind==='ebooks'?ebCard(b):`<article class="listing"><div class="cover">${b.photo?`<img src="${esc(b.photo)}" alt="Book photograph">`:icon(k==='books'?'book':'file')}</div><div class="listing-body"><span class="pill">${esc(b.type||k)}</span><h3>${esc(b.title)}</h3><p>${esc(b.subject)} · ${esc(b.course)} · Sem ${esc(b.semester)}</p><button class="text-link" data-detail="${b.id}">View details ${icon('arrow')}</button></div></article>`).join('')}</div>`}
function content(){
 if(['E-Book Library','My E-Books','E-Book Details','E-Book Reader','E-Book Review'].includes(page))return ebookContent();
 const k=kinds[page];
 if(k){
 let items=[...(state[k]||[])]; const types={'Exchange Books':'Exchange','Free Books':'Free','Books for Sale':'For Sale','Donate Books':'Donation'};
 if(types[page])items=items.filter(b=>b.type===types[page]);
 if(query)items=items.filter(b=>[b.title,b.author,b.publisher,b.subject,b.course,b.university,b.college,b.academicType,b.academicPaper,b.academicOther].join(' ').toLowerCase().includes(query.toLowerCase()));
 if(filter)items=items.filter(b=>b.type===filter);
 return `<div class="page-head"><div><div class="overline">BOOKBRIDGE LIBRARY</div><h1>${esc(page)}</h1></div><button class="primary" data-create="${k}">${icon('upload')} ${k==='wanted'?'Post wanted book':k==='notes'?'Upload Notes PDF':'Add '+({books:'book',pyqs:'PYQ',supplies:'supply'}[k])}</button></div>
 <form id="filter-form" class="filter-bar"><label>${icon('search')}<input name="query" value="${esc(query)}" placeholder="Search title, subject, author…"></label><select name="type" aria-label="Listing type"><option value="">All types</option>${['Free','Exchange','For Sale','Donation'].map(t=>`<option ${filter===t?'selected':''}>${t}</option>`).join('')}</select><button class="primary">Apply</button></form>
 ${items.length?cards(items,k):empty('search','No resources found',query?'Try a different search or filter.':'Resources will appear here when students add them.')}`;
 }
 if(page==='My Dashboard'){
 const counts=[['Books uploaded',state.books],['Active listings',state.books?.filter(b=>b.status==='Available')],['Notes shared',state.notes],['Requests sent',state.requests],['Saved resources',state.saved]];
 return `<div class="page-head"><div><div class="overline">YOUR WORKSPACE</div><h1>My Dashboard</h1></div></div><div class="quick-grid">${counts.map(([t,a])=>`<div class="quick-card"><strong class="count">${(a||[]).filter(x=>x.owner===owner).length}</strong><small>${t}</small></div>`).join('')}</div><div class="section"><h2>Manage your workspace</h2><div class="resource-grid">${['My Listings','My Requests','Saved Resources','Messages','Student Profile'].map(p=>`<button class="resource-card" data-page="${p}"><strong>${p}</strong>${icon('arrow')}</button>`).join('')}</div></div>`;
 }
 if(page==='My Listings'||page==='Saved Resources'||page==='Reading Room'){
 let all=['books','notes','pyqs','supplies','ebooks'].flatMap(k=>(state[k]||[]).map(b=>({...b,kind:k})));
 if(page==='My Listings') all=all.filter(b=>b.owner===owner);
 if(page==='Saved Resources') all=all.filter(b=>state.saved?.some(s=>s.owner===owner&&s.resourceId===b.id));
 if(page==='Reading Room') all=all.filter(b=>(['notes','pyqs'].includes(b.kind)&&b.permission)||(b.kind==='ebooks'&&b.status==='Approved'));
 const actions=page==='Reading Room'?`<div class="room-actions"><button class="primary" data-eb-upload>${icon('upload')} Upload E-Book</button></div>`:page==='My Listings'?'<button class="primary" data-action="upload">Upload a book</button>':'';
 return `<div class="page-head"><h1>${page}</h1>${actions}</div>${all.length?cards(all,'books'):empty('book','Nothing here yet','Your resources will appear here as you use BookBridge.')}`;
 }
 if(page==='My Requests') {const rs=(state.requests||[]).filter(r=>r.owner===owner||r.recipient===owner);return `<div class="page-head"><h1>My Requests</h1></div>${rs.length?rs.map(r=>`<div class="row-card"><strong>${esc(r.title)}</strong><span class="pill">${esc(r.status)}</span>${r.status==='Pending'&&r.recipient===owner?`<button data-response="Accepted" data-id="${r.id}">Accept</button><button data-response="Rejected" data-id="${r.id}">Reject</button>`:''}${r.status==='Accepted'?`<button data-complete="${r.id}">Confirm transfer</button>`:''}</div>`).join(''):empty('swap','No requests yet','Requests you send and receive appear here.')}`}
 if(page==='Notifications'){const ns=(state.notifications||[]).filter(n=>n.owner===owner);return `<div class="page-head"><h1>Notifications</h1><button class="primary" data-action="read">Mark all read</button></div>${ns.length?ns.map(n=>`<div class="row-card">${esc(n.message)} ${n.read?'':'<span class="pill">Unread</span>'}</div>`).join(''):empty('bell','All caught up','Your notifications will appear here.')}`}
 if(page==='Messages'){const ms=(state.messages||[]).filter(m=>m.owner===owner||m.recipient===owner);return `<div class="page-head"><h1>Messages</h1></div>${ms.length?ms.map(m=>`<div class="row-card"><div><strong>${m.owner===owner?'Sent':'Received'}</strong><p>${esc(m.message)}</p><small>${esc(m.created)}</small></div><button data-message="${esc(m.owner===owner?m.recipient:m.owner)}">Reply</button></div>`).join(''):empty('message','No conversations yet','Open a listing to message its student.')}`}
 if(page==='Student Profile')return `<div class="page-head"><h1>Student Profile</h1><button class="primary" data-action="profile">Create local profile</button></div>${profile()?empty('user',esc(profile().title),esc(profile().course+' · '+profile().university)):empty('user','Set up your student space','Create a local B.Sc. profile to label your contributions.')}
 <section class="section"><h2>Local profiles</h2><p>Switch between development profiles on this device.</p><div class="modal-actions"><button data-switch="local-student">Default workspace</button>${(state.profiles||[]).map(p=>`<button data-switch="${esc(p.owner)}">${esc(p.title)}</button>`).join('')}</div></section>`;
 return `<div class="page-head"><h1>${esc(page)}</h1></div><div class="row-card"><p>${esc(({'About BookBridge':'BookBridge helps B.Sc. students share books and academic resources.','Contact & Support':'For support, contact your institution’s BookBridge administrator.','Privacy Policy':'This local workspace stores contributions in a local database. Avoid entering private contact information.','Terms & Conditions':'Share only materials you have permission to distribute. Arrange any payments directly with the seller.'})[page]||'Page unavailable.')}</p></div>`;
}
const field=(name,label,type='text',required=true,placeholder='')=>`<label class="field">${label}<input name="${name}" type="${type}" ${required?'required':''} placeholder="${esc(placeholder)}"></label>`;
const select=(name,label,opts)=>`<label class="field">${label}<select name="${name}" required>${opts.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label>`;
function academicFields(b={}){
 const types=['Major','Minor','Vocational','PWD','AEC','SEC','VAC','Multidisciplinary','Co-curricular','Other'];
 const type=b.academicType||'Major', count=type==='Major'?3:type==='Minor'?2:0;
 return `<label class="field">Academic category<select name="academicType" required>${types.map(t=>`<option ${t===type?'selected':''}>${t}</option>`).join('')}</select></label>
 <label class="field" id="academic-paper-field" ${count?'':'hidden'}>${esc(type)} paper${count?`<select name="academicPaper" required>${Array.from({length:count},(_,i)=>`${type} ${i+1}`).map(p=>`<option ${p===b.academicPaper?'selected':''}>${p}</option>`).join('')}</select>`:''}</label>
 <label class="field" id="academic-other-field" ${type==='Other'?'':'hidden'}>Category name<input name="academicOther" value="${esc(b.academicOther||'')}" ${type==='Other'?'required':''}></label>`;
}
function showModal(mode){
 document.querySelector('.overlay')?.remove();
 let title='',body='',submit='Save';
 if(mode==='books'){
 title='Add a book';submit='Publish';
 body=field('title','Book title')+field('author','Author')+
 select('course','B.Sc. course',['B.Sc. Computer Science','B.Sc. Mathematics','B.Sc. Physics','B.Sc. Chemistry','B.Sc. Biology','B.Sc. Statistics','B.Sc. Computer Applications','Other B.Sc.'])+
 select('semester','Semester',['1','2','3','4','5','6','7','8'])+field('subject','Subject')+field('university','University')+
 academicFields()+
 select('type','Listing type',['Free','Exchange','For Sale','Donation'])+
 '<label class="field" id="book-price-field" hidden>Price<input name="price" type="number" min="0" step="0.01"></label>';
 } else if(mode==='notes'){
 title='Upload notes';submit='Publish';
 body=field('title','Notes title')+
 select('course','B.Sc. course',['B.Sc. Computer Science','B.Sc. Mathematics','B.Sc. Physics','B.Sc. Chemistry','B.Sc. Biology','B.Sc. Statistics','B.Sc. Computer Applications','Other B.Sc.'])+
 select('semester','Semester',['1','2','3','4','5','6','7','8'])+field('subject','Subject')+field('university','University')+academicFields()+
 '<label class="field">Notes PDF or image<input name="attachmentFile" type="file" accept="application/pdf,image/*" required></label>'+
 '<label class="check"><input name="permission" type="checkbox" required> I have permission to share these notes.</label>';
 } else if(['pyqs','wanted','supplies','profiles'].includes(mode)){
 title={books:'Add a book',notes:'Share notes',pyqs:'Upload a question paper',wanted:'Post a wanted book',supplies:'List educational supplies',profiles:'Create a local student profile'}[mode];
 body=field('title',mode==='profiles'?'Full name':mode==='wanted'?'Book name':'Title');
 if(mode==='books'||mode==='wanted')body+=field('author','Author','text',mode==='wanted');
 if(mode==='books')body+=field('publisher','Publisher')+field('edition','Edition')+field('isbn','ISBN','text',false);
 body+=select('course','B.Sc. course',['B.Sc. Computer Science','B.Sc. Mathematics','B.Sc. Physics','B.Sc. Chemistry','B.Sc. Biology','B.Sc. Statistics','B.Sc. Computer Applications','Other B.Sc.']);
 body+=select('semester','Semester',['1','2','3','4','5','6','7','8'])+field('subject','Subject')+field('university','University');
 if(mode==='books'||mode==='profiles'||mode==='supplies')body+=field('college','College');
 if(mode==='books'||mode==='supplies')body+=select('type','Listing type',mode==='books'?['Free','Exchange','For Sale','Donation']:['Free','Exchange','For Sale'])+select('condition','Condition',['Like New','Very Good','Good','Acceptable'])+field('price','Price (for sale only)','number',false)+`<label class="field">Photograph<input name="photoFile" type="file" accept="image/*"></label>`;
 if(mode==='wanted')body+=select('preference','Preferred option',['Free','Exchange','Purchase']);
 if(mode==='pyqs')body+=field('year','Examination year','number')+select('examType','Examination type',['Semester','Internal','Practical','Other']);
 if(['notes','pyqs'].includes(mode))body+=`<label class="field">Document or image<input name="attachmentFile" type="file" accept="application/pdf,image/*" required></label><label class="check"><input name="permission" type="checkbox" required> I have permission to share this material.</label>`;
 body+=`<label class="field">Description<textarea name="description" rows="3"></textarea></label>`; submit=mode==='profiles'?'Create profile':'Publish';
 } else if(mode.startsWith('detail:')){
 const id=mode.slice(7);const item=['books','notes','pyqs','supplies','wanted'].flatMap(k=>(state[k]||[]).map(x=>({...x,kind:k}))).find(x=>x.id===id);
 if(!item)return;
 title=item.title;body=`<div class="detail-meta"><span class="pill">${esc(item.type||item.kind)}</span><p>${esc(item.author||'')} · ${esc(item.subject)} · ${esc(item.course)}</p>${item.academicType?`<p>Academic category · ${esc(item.academicPaper||item.academicOther||item.academicType)}</p>`:''}<p>${esc(item.description||'No description provided.')}</p><p>${esc(item.university)} · Semester ${esc(item.semester)}</p></div>
 <div class="modal-actions"><button type="button" data-save="${id}">Toggle saved</button>
 ${item.attachment?`<a class="button" href="${esc(item.attachment)}" download="${esc(item.title)}">Download</a><a class="button" href="${esc(item.attachment)}" target="_blank">Preview</a>`:''}
 ${item.owner===owner?`<button type="button" data-edit="${id}">Edit</button><button type="button" data-delete="${id}">Delete</button>`:
 ['books','supplies'].includes(item.kind)?`<button type="button" data-request="${id}">Request</button><button type="button" data-message="${esc(item.owner)}" data-book="${id}">Message</button>`:''}
 <button type="button" data-report="${id}">Report</button></div>`;submit='';
 } else if(mode.startsWith('request:')){
 const id=mode.slice(8),b=state.books.find(x=>x.id===id)||state.supplies.find(x=>x.id===id);
 title='Request '+(b?.title||'listing');body=`<input type="hidden" name="id" value="${id}">`;
 if(b?.type==='Exchange')body+=select('offerId','Book to offer',['',...(state.books||[]).filter(x=>x.owner===owner&&x.status==='Available').map(x=>x.id)]).replace(/<option>([^<]+)<\/option>/g,(m,v)=>`<option value="${v}">${esc(state.books.find(x=>x.id===v)?.title||v)}</option>`);
 body+=`<label class="field">Message<textarea name="message"></textarea></label>`;submit='Send request';
 } else if(mode.startsWith('message:')){
 const [recipient,bookId='']=mode.slice(8).split('|');title='Send a message';body=`<input type="hidden" name="recipient" value="${esc(recipient)}"><input type="hidden" name="bookId" value="${esc(bookId)}"><label class="field">Message<textarea name="message" required rows="4"></textarea></label>`;submit='Send';
 } else if(mode.startsWith('edit:')){
 const id=mode.slice(5),b=['books','notes','pyqs','supplies','wanted'].flatMap(k=>state[k]||[]).find(x=>x.id===id);if(!b)return;
 const hasAcademic=(state.books||[]).some(x=>x.id===id)||(state.notes||[]).some(x=>x.id===id);
 title='Edit listing';body=`<input type="hidden" name="id" value="${id}"><label class="field">Title<input name="title" required value="${esc(b.title)}"></label>${hasAcademic?academicFields(b):`<label class="field">Description<textarea name="description">${esc(b.description)}</textarea></label>`}`;submit='Save changes';
 } else if(mode.startsWith('report:')){
 title='Report resource';body=`<input type="hidden" name="id" value="${mode.slice(7)}"><label class="field">Reason<textarea name="reason" required></textarea></label>`;submit='Submit report';
 } else if(mode.startsWith('delete:')){
 title='Delete listing?';body=`<input type="hidden" name="id" value="${mode.slice(7)}"><p>This removes the listing from the local database.</p>`;submit='Delete';
 }
 const overlay=document.createElement('div');overlay.className='overlay';overlay.innerHTML=`<div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dialog-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-action="close" aria-label="Close">${icon('close')}</button></div><form id="modal-form">${body}${submit?`<button class="primary submit">${submit}</button>`:''}</form></div>`;
 document.body.append(overlay);overlay.querySelector('input:not([type=hidden]),textarea,button')?.focus();
}
function openModal(m){modal=m;showModal(m)}
document.addEventListener('bb-ai-resource',e=>{
 const {id,kind}=e.detail;
 if(kind==='ebooks'){ebId=id;go('E-Book Details')}
 else openModal('detail:'+id);
});
function closeModal(){modal='';document.querySelector('.overlay')?.remove()}
const fileData=f=>new Promise((resolve,reject)=>{if(!f?.size)return resolve('');if(f.size>8*1024*1024)return reject(Error('Files must be under 8 MB.'));const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a');if(!b)return;
 try{
 if(b.dataset.page)return go(b.dataset.page);
 if(b.dataset.switch){owner=b.dataset.switch;localStorage.setItem('bb-owner',owner);closeModal();render();return toast('Local profile switched.')}
 if(b.dataset.create)return openModal(b.dataset.create);
 if(b.dataset.detail)return openModal('detail:'+b.dataset.detail);
 if(b.dataset.request)return openModal('request:'+b.dataset.request);
 if(b.dataset.message)return openModal('message:'+b.dataset.message+'|'+(b.dataset.book||''));
 if(b.dataset.edit)return openModal('edit:'+b.dataset.edit);
 if(b.dataset.delete)return openModal('delete:'+b.dataset.delete);
 if(b.dataset.report)return openModal('report:'+b.dataset.report);
 if(b.dataset.save){await act('save','',{id:b.dataset.save});closeModal();await refresh();return toast('Saved resources updated.')}
 if(b.dataset.response){await act('respond','',{id:b.dataset.id,status:b.dataset.response});await refresh();return toast('Request updated.')}
 if(b.dataset.complete){await act('complete','',{id:b.dataset.complete});await refresh();return toast('Confirmation recorded.')}
 const a=b.dataset.action;
 if(a==='back'){if(history.state?.bbDepth)history.back();return}
 if(a==='menu')document.body.classList.toggle('nav-open');
 if(a==='theme'){dark=!dark;localStorage.setItem('bb-theme',dark?'dark':'light');render()}
 if(a==='upload')openModal('books');
 if(a==='profile')openModal('profiles');
 if(a==='close')closeModal();
 if(a==='read'){await act('read','',{});await refresh();toast('Notifications marked read.')}
 }catch(err){toast(err.message)}
});
document.addEventListener('submit',async e=>{
 const f=e.target;
 if(!['search-form','filter-form','modal-form'].includes(f.id))return;
 e.preventDefault();const fd=new FormData(f);
 if(f.id==='search-form'){go('Explore Books');query=String(fd.get('query')||'');return render()}
 if(f.id==='filter-form'){query=String(fd.get('query')||'');filter=String(fd.get('type')||'');return render()}
 try{
 const data=Object.fromEntries(fd.entries());const mode=modal;
 if(['books','notes','pyqs','wanted','supplies','profiles'].includes(mode)){
 if(data.photoFile) data.photo=await fileData(data.photoFile);
 if(data.attachmentFile) data.attachment=await fileData(data.attachmentFile);
 delete data.photoFile;delete data.attachmentFile;
 if(mode==='profiles'){owner=crypto.randomUUID();localStorage.setItem('bb-owner',owner)}
 data.status='Available';await act('create',mode,data);
 }else if(mode.startsWith('request:'))await act('request','',data);
 else if(mode.startsWith('message:'))await act('message','',data);
 else if(mode.startsWith('edit:')){const {id,...changes}=data;await act('edit','',{id,changes})}
 else if(mode.startsWith('delete:'))await act('delete','',data);
 else if(mode.startsWith('report:'))await act('report','',data);
 closeModal();await refresh();toast('Changes saved.');
 }catch(err){toast(err.message)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
refresh().catch(()=>toast('Could not load the library. Please refresh.'));
setInterval(()=>{if(!modal&&!document.activeElement?.matches('input,textarea,select')&&['Notifications','Messages','My Requests'].includes(page))refresh().catch(()=>{})},15000);

const ebCategories=['Computer Science','Mathematics','Physics','Chemistry','Biology','Statistics','Other B.Sc. Subjects'];
let ebId='', ebFilters={}, ebPage=1, ebZoom=100;
const ebFile=(id,k)=>'/ebook-file/'+id+'/'+k;
const ebName=id=>state.profiles?.find(p=>p.owner===id)?.title||'Student';
const ebGet=()=>state.ebooks?.find(b=>b.id===ebId);
function ebCard(b){
 return `<article class="listing eb-card"><button class="eb-cover" data-eb-open="${b.id}" aria-label="View ${esc(b.title)}"><img src="${ebFile(b.id,'cover')}" alt="Cover of ${esc(b.title)}" loading="lazy"></button><div class="listing-body"><span class="pill">${esc(b.category)}</span><h3>${esc(b.title)}</h3><p>${esc(b.author)} · Semester ${esc(b.semester)}</p><button class="text-link" data-eb-open="${b.id}">View e-book ${icon('arrow')}</button></div></article>`;
}
function ebGrid(bs){return `<div class="listing-grid eb-grid">${bs.map(ebCard).join('')}</div>`}
function ebOptions(values,selected,blank='All'){
 return `<option value="">${blank}</option>`+values.map(v=>`<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
}
function ebookContent(){
 const all=state.ebooks||[], approved=all.filter(b=>b.status==='Approved'), b=ebGet();
 if(page==='E-Book Library'){
  const f=ebFilters;
  const results=approved.filter(b=>['title','author','subject','course','university','language','academicType','academicPaper','academicOther'].some(k=>String(b[k]||'').toLowerCase().includes(String(f.q||'').toLowerCase()))&&(!f.category||b.category===f.category)&&(!f.semester||b.semester===f.semester)&&(!f.subject||b.subject.toLowerCase().includes(f.subject.toLowerCase()))&&(!f.course||b.course.toLowerCase().includes(f.course.toLowerCase()))&&(!f.university||b.university.toLowerCase().includes(f.university.toLowerCase()))&&(!f.language||b.language.toLowerCase().includes(f.language.toLowerCase())));
  const sections=!Object.values(f).some(Boolean)?[
   ['Recently uploaded',approved.slice(0,4)],
   ['Popular e-books',[...approved].sort((a,b)=>b.downloads-a.downloads).filter(b=>b.downloads>0).slice(0,4)],
   ['Recommended for you',approved.filter(b=>profile()&&b.course===profile().course).slice(0,4)]
  ]:[];
  return `<div class="page-head"><div><div class="overline">DIGITAL COLLECTION</div><h1>E-Book Library</h1><p class="eb-muted">Discover legally shared B.Sc. textbooks and read them online.</p></div><button class="primary" data-eb-upload>${icon('upload')} Upload e-book</button></div>
  <form id="eb-filter" class="eb-filters"><label class="field eb-search">Search<input name="q" placeholder="Title, author or keyword" value="${esc(f.q||'')}"></label>
  <label class="field">Category<select name="category">${ebOptions(ebCategories,f.category,'All categories')}</select></label>
  <label class="field">Semester<select name="semester">${ebOptions(['1','2','3','4','5','6','7','8'],f.semester,'All semesters')}</select></label>
  ${['subject','course','university','language'].map(k=>`<label class="field">${k[0].toUpperCase()+k.slice(1)}<input name="${k}" value="${esc(f[k]||'')}" placeholder="Any"></label>`).join('')}
  <button class="primary">Apply filters</button><button type="button" data-eb-clear>Clear</button></form>
  ${sections.map(([t,bs])=>bs.length?`<section class="section"><h2>${t}</h2>${ebGrid(bs)}</section>`:'').join('')}
  <section class="section"><h2>All e-books</h2>${results.length?ebGrid(results):empty('book','No e-books found','Approved e-books will appear here. Try changing your filters or submit a legally shared PDF.')}</section>`;
 }
 if(page==='My E-Books'){
  const mine=all.filter(x=>x.owner===owner);
  const views=(state.ebookViews||[]).filter(v=>v.owner===owner).map(v=>all.find(x=>x.id===v.ebook_id)).filter(Boolean);
  return `<div class="page-head"><h1>My E-Books</h1><button class="primary" data-eb-upload>Upload e-book</button></div>
   <div class="modal-actions"><button data-page="E-Book Review">Local review queue</button></div>
   <section class="section"><h2>My uploads</h2>${mine.length?mine.map(x=>`<div class="row-card"><strong>${esc(x.title)}</strong><span class="pill">${esc(x.status)}</span><span>${x.downloads} downloads</span><button data-eb-open="${x.id}">Details</button><button data-eb-edit="${x.id}">Edit</button><button data-eb-delete="${x.id}">Remove</button></div>`).join(''):empty('upload','No uploads yet','Your submitted e-books will appear here.')}</section>
   <section class="section"><h2>Reading history</h2>${views.length?ebGrid(views):empty('clock','No reading history','E-books you open in the reader appear here.')}</section>`;
 }
 if(page==='E-Book Review'){
  const pending=all.filter(x=>x.status==='Pending');
  return `<div class="page-head"><div><h1>Local e-book review</h1><p class="eb-muted">Development review queue. This workspace has no authenticated administrator.</p></div></div>${pending.length?pending.map(x=>`<div class="row-card"><strong>${esc(x.title)}</strong><button data-eb-open="${x.id}">Inspect</button><button data-eb-review="Approved" data-id="${x.id}">Approve</button><button data-eb-review="Rejected" data-id="${x.id}">Reject</button></div>`).join(''):empty('check','Queue is clear','No pending submissions.')}
  <section class="section"><h2>Copyright reports</h2>${(state.reports||[]).filter(r=>all.some(x=>x.id===r.resourceId)).map(r=>`<div class="row-card"><strong>${esc(all.find(x=>x.id===r.resourceId)?.title)}</strong><span>${esc(r.reason)}</span><button data-eb-open="${r.resourceId}">Inspect</button></div>`).join('')||'<p class="eb-muted">No reports.</p>'}</section>`;
 }
 if(!b)return empty('book','E-book unavailable','Return to the library.');
 if(page==='E-Book Reader'){
  return `<div class="page-head"><div><div class="overline">READING ROOM</div><h1>${esc(b.title)}</h1></div><button data-eb-open="${b.id}">Back to details</button></div>
  <div class="eb-reader" id="eb-reader"><div class="eb-toolbar"><button data-eb-turn="-1">Previous</button><label>Page <input id="eb-page-number" type="number" min="1" value="${ebPage}"></label><button data-eb-turn="1">Next</button><button data-eb-zoom="-25">−</button><span class="eb-zoom-label">${ebZoom}%</span><button data-eb-zoom="25">+</button><button data-eb-full>Full screen</button>
  ${b.downloadAllowed&&b.status==='Approved'?`<a class="button" href="${ebFile(b.id,'pdf')}?download=1">Download</a>`:''}</div>
  <iframe title="PDF reader" id="eb-frame" src="${ebFile(b.id,'pdf')}#page=${ebPage}&zoom=${ebZoom}"></iframe></div>`;
 }
 const saved=state.saved?.some(s=>s.owner===owner&&s.resourceId===b.id);
 return `<div class="page-head"><h1>E-Book Details</h1><button data-page="E-Book Library">Back to library</button></div>
 <article class="eb-detail"><img src="${ebFile(b.id,'cover')}" alt="Cover of ${esc(b.title)}"><div><span class="pill">${esc(b.category)} · ${esc(b.status)}</span><h1>${esc(b.title)}</h1><p>${esc(b.author)} · ${esc(b.publisher)} · ${esc(b.edition)}</p>
 <p>${esc(b.course)} · Semester ${esc(b.semester)} · ${esc(b.subject)}</p>${b.academicType?`<p>Academic category · ${esc(b.academicPaper||b.academicOther||b.academicType)}</p>`:''}<p>${esc(b.university)} · ${esc(b.language)}</p><p>${esc(b.description)}</p>
 <p>Uploaded by ${esc(ebName(b.owner))} · ${esc(new Date(b.created).toLocaleDateString())}</p><p>Sharing permission: ${esc(b.permission)}</p>
 <div class="modal-actions"><button class="primary" data-eb-read="${b.id}">Read PDF</button>
 ${b.downloadAllowed&&b.status==='Approved'?`<a class="button" href="${ebFile(b.id,'pdf')}?download=1">Download PDF</a>`:''}
 <button data-eb-save="${b.id}">${saved?'Remove favourite':'Save favourite'}</button><button data-report="${b.id}">Report resource</button></div></div></article>`;
}
function ebUpload(id=''){
 if(!profile()){toast('Create a local student profile first.');go('Student Profile');return}
 const b=(state.ebooks||[]).find(x=>x.id===id)||{};
 const field=(k,t)=>`<label class="field">${t}<input name="${k}" required value="${esc(b[k]||'')}"></label>`;
 const overlay=document.createElement('div');overlay.className='overlay';overlay.innerHTML=`<div class="dialog" role="dialog" aria-modal="true" aria-label="E-book submission"><div class="dialog-head"><h2>${id?'Edit e-book':'Upload e-book'}</h2><button data-eb-close aria-label="Close">${icon('close')}</button></div>
 <form id="eb-upload" data-id="${esc(id)}">${field('title','E-book title')}${field('author','Author')}${field('publisher','Publisher')}${field('edition','Edition')}
 <label class="field">Category<select name="category" required>${ebCategories.map(c=>`<option ${b.category===c?'selected':''}>${c}</option>`).join('')}</select></label>
 <label class="field">B.Sc. course<select name="course">${['B.Sc. Computer Science','B.Sc. Mathematics','B.Sc. Physics','B.Sc. Chemistry','B.Sc. Biology','B.Sc. Statistics','Other B.Sc.'].map(c=>`<option ${b.course===c?'selected':''}>${c}</option>`).join('')}</select></label>
 <label class="field">Semester<select name="semester">${['1','2','3','4','5','6','7','8'].map(s=>`<option ${b.semester===s?'selected':''}>${s}</option>`).join('')}</select></label>
 ${field('subject','Subject')}${field('university','University')}${field('language','Language')}${academicFields(b)}
 <label class="field">Short description<textarea name="description" required>${esc(b.description||'')}</textarea></label>
 ${id?'':`<label class="field">Cover image (PNG, JPEG or WebP, up to 2 MB)<input name="coverFile" type="file" accept="image/png,image/jpeg,image/webp" required></label>
 <label class="field">PDF (up to 8 MB)<input name="pdfFile" type="file" accept="application/pdf" required></label>`}
 <label class="field">Sharing permission<select name="permission" required>${['','Public domain','Open license','Institution-authorized','Permission from rights holder'].map(p=>`<option value="${p}" ${b.permission===p?'selected':''}>${p||'Select permission'}</option>`).join('')}</select></label>
 <label class="check"><input type="checkbox" name="declaration" required> I confirm I have permission to share this PDF.</label>
 <label class="check"><input type="checkbox" name="downloadAllowed" ${b.downloadAllowed?'checked':''}> Download permitted by the sharing terms</label>
 <button class="primary">${id?'Save for review':'Submit for review'}</button></form></div>`;
 document.body.append(overlay);overlay.querySelector('input')?.focus();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
  if(b.hasAttribute('data-eb-upload'))return ebUpload();
  if(b.hasAttribute('data-eb-close'))return b.closest('.overlay')?.remove();
  if(b.dataset.ebOpen){ebId=b.dataset.ebOpen;return go('E-Book Details')}
  if(b.dataset.ebEdit)return ebUpload(b.dataset.ebEdit);
  if(b.dataset.ebDelete){
   if(!confirm('Remove this e-book and its files?'))return;
   await act('delete','ebooks',{id:b.dataset.ebDelete});await refresh();return toast('E-book removed.');
  }
  if(b.dataset.ebReview){await act('review','ebooks',{id:b.dataset.id,status:b.dataset.ebReview});await refresh();return toast('Review recorded.')}
  if(b.dataset.ebSave){await act('save','',{id:b.dataset.ebSave});await refresh();return toast('Favourites updated.')}
  if(b.dataset.ebRead){
   ebId=b.dataset.ebRead;ebPage=1;ebZoom=100;await act('view','ebooks',{id:ebId});await refresh();return go('E-Book Reader');
  }
  if(b.dataset.ebTurn || b.dataset.ebZoom){
   if(b.dataset.ebTurn)ebPage=Math.max(1,ebPage+Number(b.dataset.ebTurn));
   if(b.dataset.ebZoom)ebZoom=Math.max(50,Math.min(200,ebZoom+Number(b.dataset.ebZoom)));
   return ebRefreshFrame();
  }
  if(b.hasAttribute('data-eb-full')){
   const r=document.querySelector('#eb-reader');if(document.fullscreenElement)await document.exitFullscreen();else await r.requestFullscreen();return;
  }
  if(b.hasAttribute('data-eb-clear')){ebFilters={};return render()}
 }catch(err){toast(err.message||'Unable to complete the action.')}
});
function ebRefreshFrame(){
 const frame=document.querySelector('#eb-frame');if(!frame)return;
 frame.src=ebFile(ebId,'pdf')+'#page='+ebPage+'&zoom='+ebZoom;
 document.querySelector('#eb-page-number').value=ebPage;
 document.querySelector('.eb-zoom-label').textContent=ebZoom+'%';
}
document.addEventListener('change',e=>{
 if(e.target.name==='type' && e.target.closest('#modal-form')){
  const price=document.querySelector('#book-price-field');
  if(price){price.hidden=e.target.value!=='For Sale';price.querySelector('input').required=!price.hidden}
 }
 if(e.target.name==='academicType'){
  const paper=document.querySelector('#academic-paper-field'), other=document.querySelector('#academic-other-field');
  if(paper && other){
   const type=e.target.value, count=type==='Major'?3:type==='Minor'?2:0;
   paper.hidden=!count;
   paper.innerHTML=count?`${type} paper<select name="academicPaper" required>${Array.from({length:count},(_,i)=>`<option>${type} ${i+1}</option>`).join('')}</select>`:'';
   other.hidden=type!=='Other';other.querySelector('input').required=type==='Other';
   if(type!=='Other')other.querySelector('input').value='';
  }
 }
 if(e.target.id==='eb-page-number'){ebPage=Math.max(1,Math.floor(Number(e.target.value)||1));ebRefreshFrame()}
});
document.addEventListener('submit',async e=>{
 if(e.target.id==='eb-filter'){e.preventDefault();ebFilters=Object.fromEntries(new FormData(e.target));return render()}
 if(e.target.id!=='eb-upload')return;
 e.preventDefault();const f=e.target, fd=new FormData(f), data=Object.fromEntries(fd);
 try{
  data.downloadAllowed=fd.has('downloadAllowed');
  if(f.dataset.id){
   delete data.declaration;
   await act('edit','ebooks',{id:f.dataset.id,changes:data});
  }else{
   const pdf=fd.get('pdfFile'),cover=fd.get('coverFile');
   if(pdf?.size>8*1024*1024||cover?.size>2*1024*1024)throw Error('PDF limit is 8 MB and cover limit is 2 MB.');
   data.pdf=await fileData(pdf);data.cover=await fileData(cover);
   delete data.pdfFile;delete data.coverFile;await act('submit','ebooks',data);
  }
  f.closest('.overlay')?.remove();await refresh();toast('E-book submitted for review.');go('My E-Books');
 }catch(err){toast(err.message)}
});

