import { mkdirSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const directory='data/ebooks';
mkdirSync(directory,{recursive:true});
const categories=['Computer Science','Mathematics','Physics','Chemistry','Biology','Statistics','Other B.Sc. Subjects'];
export function createEbookLibrary(db) {
 db.exec(`CREATE TABLE IF NOT EXISTS ebooks (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL, created TEXT NOT NULL,
  metadata TEXT NOT NULL, status TEXT NOT NULL, downloads INTEGER NOT NULL DEFAULT 0
 ); CREATE TABLE IF NOT EXISTS ebook_views (
  owner TEXT NOT NULL, ebook_id TEXT NOT NULL, viewed TEXT NOT NULL,
  PRIMARY KEY(owner,ebook_id)
 );`);
 const unpack=r=>r?{...JSON.parse(r.metadata),id:r.id,owner:r.owner,created:r.created,status:r.status,downloads:r.downloads}:null;
 const get=id=>unpack(db.prepare('SELECT * FROM ebooks WHERE id=?').get(id));
 const list=()=>db.prepare('SELECT * FROM ebooks ORDER BY created DESC').all().map(unpack);
 const views=()=>db.prepare('SELECT * FROM ebook_views ORDER BY viewed DESC').all();
 const fail=(message)=>({error:message});
 const saveFile=(id,kind,uri)=>{
  const m=String(uri||'').match(/^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(!m || (kind==='pdf' ? m[1]!=='application/pdf' : !m[1].startsWith('image/'))) throw Error('Choose a PDF and a PNG, JPEG or WebP cover.');
  const bytes=Buffer.from(m[2],'base64');
  if(bytes.length>(kind==='pdf'?8:2)*1024*1024) throw Error(kind==='pdf'?'PDF must be 8 MB or smaller.':'Cover must be 2 MB or smaller.');
  if(kind==='pdf' && bytes.subarray(0,5).toString()!=='%PDF-') throw Error('The document must be a PDF.');
  writeFileSync(join(directory,id+'-'+kind),bytes);
  return m[1];
 };
 const removeFiles=id=>{for(const k of ['pdf','cover'])try{unlinkSync(join(directory,id+'-'+k))}catch{}};
 function action(action,owner,data) {
  if(action==='submit'){
   if(!owner || owner==='local-student' || !db.prepare("SELECT id FROM records WHERE kind='profiles' AND owner=?").get(owner))return fail('Create a local student profile first.');
   if(!data.declaration)return fail('Confirm permission to share the PDF.');
   const fields=['title','author','publisher','edition','course','semester','subject','university','language','description','permission'];
   if(fields.some(k=>!String(data[k]||'').trim()))return fail('Complete all e-book details and sharing permission.');
   if(!categories.includes(data.category))return fail('Choose a B.Sc. category.');
   const id=randomUUID();
   try {
    const pdfType=saveFile(id,'pdf',data.pdf);
    const coverType=saveFile(id,'cover',data.cover);
    const meta=Object.fromEntries(fields.map(k=>[k,String(data[k]).trim()]));
    Object.assign(meta,{category:data.category,academicType:data.academicType||'',academicPaper:data.academicPaper||'',academicOther:data.academicOther||'',downloadAllowed:!!data.downloadAllowed,pdfType,coverType});
    db.prepare('INSERT INTO ebooks(id,owner,created,metadata,status) VALUES(?,?,?,?,?)').run(id,owner,new Date().toISOString(),JSON.stringify(meta),'Pending');
    return get(id);
   }catch(e){removeFiles(id);return fail(e.message)}
  }
  const b=get(data.id); if(!b)return fail('E-book not found.');
  if(action==='view'){
   db.prepare('INSERT INTO ebook_views VALUES(?,?,?) ON CONFLICT(owner,ebook_id) DO UPDATE SET viewed=excluded.viewed').run(owner,b.id,new Date().toISOString());
   return {ok:true};
  }
  if(action==='review' && ['Approved','Rejected'].includes(data.status)){
   db.prepare('UPDATE ebooks SET status=? WHERE id=?').run(data.status,b.id);return get(b.id);
  }
  if(b.owner!==owner)return fail('This upload belongs to another profile.');
  if(action==='delete'){
   db.prepare('DELETE FROM ebooks WHERE id=?').run(b.id);
   db.prepare('DELETE FROM ebook_views WHERE ebook_id=?').run(b.id);removeFiles(b.id);return {ok:true};
  }
  if(action==='edit'){
   const allowed=['title','author','publisher','edition','course','semester','subject','university','language','description','permission','category','downloadAllowed','academicType','academicPaper','academicOther'];
   const meta={...b,...Object.fromEntries(allowed.filter(k=>k in data.changes).map(k=>[k,data.changes[k]]))};
   if(!meta.title||!categories.includes(meta.category)||!meta.permission)return fail('Title, category and permission are required.');
   db.prepare('UPDATE ebooks SET metadata=?,status=? WHERE id=?').run(JSON.stringify(meta),'Pending',b.id);return get(b.id);
  }
  return fail('Unknown e-book action.');
 }
 function serve(url,res) {
  const m=url.pathname.match(/^\/ebook-file\/([a-f0-9-]+)\/(pdf|cover)$/);
  if(!m)return false;
  const b=get(m[1]);if(!b){res.writeHead(404);res.end();return true}
  const download=url.searchParams.get('download')==='1';
  if(download && (!b.downloadAllowed||b.status!=='Approved')){res.writeHead(403);res.end();return true}
  if(download)db.prepare('UPDATE ebooks SET downloads=downloads+1 WHERE id=?').run(b.id);
  const kind=m[2], bytes=readFileSync(join(directory,b.id+'-'+kind));
  res.writeHead(200,{'Content-Type':kind==='pdf'?b.pdfType:b.coverType,...(download?{'Content-Disposition':'attachment; filename="ebook.pdf"'}:{})});
  res.end(bytes);return true;
 }
 return {list,views,action,serve};
}
