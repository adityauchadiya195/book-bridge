import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { createEbookLibrary } from './ebooks.js';
import { createDifyAdapter } from './dify.js';

mkdirSync('data', { recursive: true });
const db = new DatabaseSync('data/bookbridge.sqlite');
const ebooks = createEbookLibrary(db);
const dify = createDifyAdapter();
db.exec(`CREATE TABLE IF NOT EXISTS records (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL, owner TEXT NOT NULL,
 created TEXT NOT NULL, body TEXT NOT NULL
); CREATE INDEX IF NOT EXISTS record_kind ON records(kind);`);
const list = kind => db.prepare('SELECT * FROM records WHERE kind = ? ORDER BY created DESC').all(kind).map(r => ({...JSON.parse(r.body), id:r.id, owner:r.owner, created:r.created}));
const put = (kind, owner, body) => {
 const id = randomUUID(), created = new Date().toISOString();
 db.prepare('INSERT INTO records VALUES (?, ?, ?, ?, ?)').run(id,kind,owner,created,JSON.stringify(body));
 return {...body,id,owner,created};
};
const update = (id, body) => db.prepare('UPDATE records SET body = ? WHERE id = ?').run(JSON.stringify(body),id);
const find = id => db.prepare('SELECT * FROM records WHERE id = ?').get(id);
const kinds = ['books','notes','pyqs','wanted','supplies','requests','messages','notifications','saved','history','reports','profiles'];
const reply = (res, code, obj) => { res.writeHead(code, {'Content-Type':'application/json'}); res.end(JSON.stringify(obj)); };
const notify = (owner, message) => put('notifications',owner,{message,read:false});
const match = (book, want) => book.title.toLowerCase().includes(want.title.toLowerCase()) || want.title.toLowerCase().includes(book.title.toLowerCase());
const server = createServer(async (req,res) => {
 try {
  const url = new URL(req.url,'http://localhost');
  if(await dify.handle(req,res,url))return;
  if(req.method==='GET' && ebooks.serve(url,res)) return;
  if (url.pathname === '/api/state' && req.method === 'GET') {
   return reply(res,200,{...Object.fromEntries(kinds.map(k=>[k,list(k)])),ebooks:ebooks.list(),ebookViews:ebooks.views()});
  }
  if (url.pathname === '/api/action' && req.method === 'POST') {
   let raw=''; for await (const part of req) { raw+=part; if(raw.length>14000000) return reply(res,413,{error:'Attachment is too large.'}); }
   const {action,kind,owner='local-student',data={}}=JSON.parse(raw);
   if(kind==='ebooks') {
    const result=ebooks.action(action,owner,data);
    return reply(res,result.error?400:200,result);
   }
   if(action==='create' && ['books','notes','pyqs','wanted','supplies','profiles'].includes(kind)) {
    if(!String(data.title||'').trim()) return reply(res,400,{error:'A title is required.'});
    if(kind!=='profiles' && (!data.course || !data.subject || !data.university)) return reply(res,400,{error:'Course, subject and university are required.'});
    if(['notes','pyqs'].includes(kind) && !data.attachment) return reply(res,400,{error:'Attach a document or image.'});
    if(['notes','pyqs'].includes(kind) && !data.permission) return reply(res,400,{error:'Confirm sharing permission.'});
    const item=put(kind,owner,data);
    if(kind==='books') {
     put('history',owner,{bookId:item.id,event:'Listed'});
     for(const w of list('wanted')) if(w.owner!==owner && match(item,w)) notify(w.owner,'A matching book was listed: '+item.title);
    }
    return reply(res,200,item);
   }
   if(action==='edit' || action==='delete') {
    const row=find(data.id); if(!row || row.owner!==owner) return reply(res,400,{error:'Listing not found.'});
    if(action==='delete') db.prepare('DELETE FROM records WHERE id = ?').run(data.id);
    else { const body={...JSON.parse(row.body),...data.changes}; update(data.id,body); }
    return reply(res,200,{ok:true});
   }
   if(action==='save') {
    const existing=list('saved').find(x=>x.owner===owner && x.resourceId===data.id);
    if(existing) db.prepare('DELETE FROM records WHERE id = ?').run(existing.id);
    else put('saved',owner,{resourceId:data.id});
    return reply(res,200,{ok:true});
   }
   if(action==='request') {
    const row=find(data.id); if(!row) return reply(res,400,{error:'Listing not found.'});
    const book=JSON.parse(row.body);
    if(row.owner===owner || (book.status && book.status!=='Available')) return reply(res,400,{error:'Listing is unavailable.'});
    if(list('requests').some(r=>r.owner===owner && r.bookId===row.id && !['Rejected','Completed'].includes(r.status))) return reply(res,400,{error:'You already requested this listing.'});
    if(book.type==='Exchange' && !list('books').some(b=>b.id===data.offerId && b.owner===owner && b.status==='Available')) return reply(res,400,{error:'Choose an available book to offer.'});
    const r=put('requests',owner,{bookId:row.id,recipient:row.owner,offerId:data.offerId||'',message:data.message||'',status:'Pending',title:book.title});
    notify(row.owner,'New request for '+book.title); return reply(res,200,r);
   }
   if(action==='respond') {
    const row=find(data.id); if(!row || row.kind!=='requests') return reply(res,400,{error:'Request not found.'});
    const r=JSON.parse(row.body);
    if(r.recipient!==owner || r.status!=='Pending' || !['Accepted','Rejected'].includes(data.status)) return reply(res,400,{error:'Request cannot be updated.'});
    if(data.status==='Accepted') {
     const book=find(r.bookId); if(!book || (JSON.parse(book.body).status||'Available')!=='Available') return reply(res,400,{error:'Book is already reserved.'});
     update(book.id,{...JSON.parse(book.body),status:'Reserved'});
    }
    update(row.id,{...r,status:data.status}); notify(row.owner,'Request '+data.status.toLowerCase()+' for '+r.title); return reply(res,200,{ok:true});
   }
   if(action==='complete') {
    const row=find(data.id); if(!row) return reply(res,400,{error:'Request not found.'});
    const r=JSON.parse(row.body);
    if(![row.owner,r.recipient].includes(owner) || r.status!=='Accepted') return reply(res,400,{error:'Request cannot be completed.'});
    const confirmations=[...new Set([...(r.confirmations||[]),owner])];
    if(confirmations.length===2) {
     r.status='Completed'; const b=find(r.bookId);
     if(b) { const body=JSON.parse(b.body); update(b.id,{...body,status:body.type==='For Sale'?'Sold':body.type==='Donation'?'Donated':'Unavailable'}); }
     put('history',owner,{bookId:r.bookId,event:'Transfer completed'});
    }
    update(row.id,{...r,confirmations}); return reply(res,200,{ok:true});
   }
   if(action==='message' && data.recipient && String(data.message||'').trim()) {
    const m=put('messages',owner,{recipient:data.recipient,bookId:data.bookId||'',message:data.message});
    notify(data.recipient,'New message'); return reply(res,200,m);
   }
   if(action==='read') { for(const n of list('notifications').filter(n=>n.owner===owner)) update(n.id,{message:n.message,read:true}); return reply(res,200,{ok:true}); }
   if(action==='report' && data.id && data.reason) return reply(res,200,put('reports',owner,{resourceId:data.id,reason:data.reason}));
   return reply(res,400,{error:'Unknown action.'});
  }
  const files={'/':'index.html','/ai-assistant':'index.html','/ai.js':'ai.js','/app.js':'app.js','/style.css':'style.css','/hero.svg':'hero.svg','/logo.svg':'logo.svg'};
  const file=files[url.pathname]; if(!file) {res.writeHead(404); return res.end('Not found');}
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
  res.writeHead(200,{'Content-Type':types[extname(file)]}); res.end(readFileSync(join(process.cwd(),file)));
 } catch(e) { reply(res,500,{error:'Unable to complete the request.'}); }
});
server.listen(process.env.PORT||3000,'127.0.0.1',()=>console.log('BookBridge running at http://127.0.0.1:'+(process.env.PORT||3000)));
