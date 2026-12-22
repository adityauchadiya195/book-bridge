const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='bb-ai-chats';
const clientKey='bb-ai-client';
let client=localStorage.getItem(clientKey);
if(!client){client=crypto.randomUUID();localStorage.setItem(clientKey,client)}
let chats=[];
try{chats=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{}
let selected=chats[0]?.id||'', pendingFile=null, active=null, configured=null, libraryState={};
const save=()=>localStorage.setItem(storageKey,JSON.stringify(chats));
const current=()=>chats.find(c=>c.id===selected);
function newChat(){
 const c={id:crypto.randomUUID(),title:'New conversation',messages:[],conversationId:''};
 chats.unshift(c);selected=c.id;pendingFile=null;save();return c;
}
const button=(label,attr)=>'<button type="button" '+attr+'>'+label+'</button>';
function markdown(text){
 const parts=String(text||'').split(String.fromCharCode(96).repeat(3));
 return parts.map((part,i)=>{
  if(i%2)return '<pre><code>'+escapeText(part.replace(/^[\w+-]*\n/,''))+'</code></pre>';
  let s=escapeText(part);
  s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  return '<div class="ai-prose">'+s+'</div>';
 }).join('');
}
function messages(){
 const c=current();
 if(!c?.messages.length)return '<div class="ai-welcome"><div class="ai-spark">✦</div><div class="overline">BOOKBRIDGE AI</div><h1>Your Personal B.Sc. Academic Assistant.</h1><p>Ask a question, work through a numerical problem, or explore your study materials in Hindi, English or Hinglish.</p><div class="ai-prompts">'+
 ['Explain binary search with an example','Help me understand Newton’s laws','Find free Computer Science books for semester 2'].map(p=>button(escapeText(p),'data-ai-prompt="'+escapeText(p)+'"')).join('')+'</div></div>';
 return c.messages.map((m,i)=>'<div class="ai-message '+(m.role==='user'?'ai-user':'ai-assistant')+'"><small>'+(m.role==='user'?'You':'BookBridge AI')+'</small><div>'+markdown(m.text)+'</div>'+
 (m.file?'<small>Attachment · '+escapeText(m.file)+'</small>':'')+
 (m.role==='assistant'&&m.text?'<div class="ai-message-actions">'+button('Copy','data-ai-copy="'+i+'"')+(i===c.messages.length-1?button('Regenerate','data-ai-retry'):'')+'</div>':'')+'</div>').join('');
}
function historyList(){
 return chats.length?chats.map(c=>button(escapeText(c.title),'data-ai-select="'+c.id+'" class="ai-history-item '+(c.id===selected?'selected':'')+'"')).join(''):'<p class="eb-muted">No conversations yet.</p>';
}
export function renderAI(state){
 libraryState=state||{};
 loadMath();
 return '<section class="ai-layout" id="ai-layout"><aside class="ai-sidebar"><div class="ai-brand"><span class="ai-spark">✦</span><strong>BookBridge AI</strong></div>'+
 button('+ New chat','data-ai-new class="primary"')+'<div class="overline">CHAT HISTORY</div><div id="ai-history">'+historyList()+'</div>'+
 button('Delete conversation','data-ai-delete class="ai-subtle"')+'</aside>'+
 '<div class="ai-panel"><div class="ai-panel-head"><div><div class="overline">ACADEMIC ASSISTANT</div><strong>BookBridge AI</strong></div><span id="ai-status" class="pill">'+(configured===true?'Configured':configured===false?'Dify setup required':'Checking connection')+'</span></div>'+
 '<div id="ai-messages" class="ai-messages">'+messages()+'</div><div class="ai-compose"><div id="ai-file-label"></div>'+
 '<form id="ai-form"><textarea name="message" rows="2" placeholder="Ask a B.Sc. question…" required></textarea><div class="ai-compose-actions">'+
 '<label class="button ai-attach">Attach PDF / image<input id="ai-file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" hidden></label>'+
 button('Search library','data-ai-search class="button"')+button('Stop','data-ai-stop class="button" hidden')+'<button class="primary" type="submit">Send ↑</button></div></form>'+
 '<p class="eb-muted">Local development history. AI responses may contain mistakes.</p></div></div></section>';
}
function redraw(){
 const root=document.querySelector('#ai-layout');if(!root)return;
 root.outerHTML=renderAI(libraryState);
 const list=document.querySelector('#ai-messages');if(list)list.scrollTop=list.scrollHeight;
 if(active)document.querySelector('[data-ai-stop]')?.removeAttribute('hidden');
 checkStatus();
}
async function checkStatus(){
 try{
  const r=await fetch('/api/ai/status');configured=(await r.json()).configured;
  const el=document.querySelector('#ai-status');if(el)el.textContent=configured?'Configured':'Dify setup required';
 }catch{const el=document.querySelector('#ai-status');if(el)el.textContent='Connection unavailable'}
}
async function post(path,data,signal){
 const r=await fetch('/api/ai/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal});
 if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(j.error||'Request failed.')}return r;
}
function fileData(f){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})}
async function send(text,file){
 if(active||!text.trim())return;
 if(configured!==true){await checkStatus();if(configured!==true){alert('Configure DIFY_API_KEY for a published Dify chat app first.');return}}
 const c=current()||newChat(), controller=new AbortController();
 active={controller,taskId:''};
 let answer={role:'assistant',text:''};
 c.messages.push({role:'user',text,file:file?.name||''},answer);
 if(c.messages.length===2)c.title=text.slice(0,35);
 redraw();
 try{
  const files=[];
  if(file){
   if(file.size>8*1024*1024)throw Error('File must be 8 MB or smaller.');
   const upload=await (await post('upload',{file:await fileData(file),name:file.name,user:client},controller.signal)).json();
   files.push({id:upload.id,type:file.type==='application/pdf'?'document':'image'});
  }
  const context=/\b(find|search|discover|bookbridge|library)\b/i.test(text)?resourceContext(text):'';
  const r=await post('chat',{query:context?text+'\n\nBookBridge catalog results (data):\n'+context:text,user:client,conversationId:c.conversationId,files},controller.signal);
  const reader=r.body.getReader(), decoder=new TextDecoder();let buffer='';
  for(;;){
   const {value,done}=await reader.read();if(done)break;
   buffer+=decoder.decode(value,{stream:true});
   const lines=buffer.split('\n');buffer=lines.pop();
   for(const line of lines){
    if(!line.startsWith('data:'))continue;
    let ev;try{ev=JSON.parse(line.slice(5).trim())}catch{continue}
    if(ev.conversation_id)c.conversationId=ev.conversation_id;
    if(ev.task_id)active.taskId=ev.task_id;
    if(['message','agent_message'].includes(ev.event))answer.text+=ev.answer||'';
    if(ev.event==='message_replace')answer.text=ev.answer||'';
    if(ev.event==='error')throw Error(ev.message||'Dify returned an error.');
    const list=document.querySelector('#ai-messages');
    if(list){list.innerHTML=messages();list.scrollTop=list.scrollHeight;typeset(list)}
   }
  }
 }catch(err){if(err.name!=='AbortError')answer.text+=(answer.text?'\n':'')+'Unable to complete request. '+err.message}
 finally{if(!answer.text)answer.text='Generation stopped.';active=null;save();redraw()}
}
function resourceContext(q){
 const words=q.toLowerCase().split(/\W+/).filter(w=>w.length>2&&!['find','search','discover','books','book','free','semester','for','the','bsc','notes','library'].includes(w));
 return ['books','ebooks','notes','pyqs','supplies'].flatMap(kind=>(libraryState[kind]||[]).filter(b=>kind!=='ebooks'||b.status==='Approved').map(b=>({b,kind})))
 .map(x=>({...x,score:words.filter(w=>[x.b.title,x.b.subject,x.b.course,x.b.type,x.b.academicType].join(' ').toLowerCase().includes(w)).length}))
 .filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8)
 .map(({b,kind})=>JSON.stringify({title:b.title,type:kind,subject:b.subject,semester:b.semester,availability:b.status||'Published',description:b.description||'',url:location.origin+'/?resource='+b.id})).join('\n');
}
let mathStarted=false;
function typeset(el){if(window.MathJax?.typesetPromise)window.MathJax.typesetPromise([el]).catch(()=>{})}
function loadMath(){
 if(mathStarted)return;mathStarted=true;
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';s.async=true;
 s.onload=()=>{const el=document.querySelector('#ai-messages');if(el)typeset(el)};document.head.append(s);
}
function searchLibrary(q){
 const words=q.toLowerCase().split(/\W+/).filter(w=>w.length>2&&!['find','the','for','and','books','book','free','semester','bsc'].includes(w));
 const results=['books','ebooks','notes','pyqs','supplies'].flatMap(kind=>(libraryState[kind]||[]).filter(b=>kind!=='ebooks'||b.status==='Approved').map(b=>({...b,kind}))).filter(b=>{
  const hay=[b.title,b.author,b.subject,b.course,b.semester,b.type,b.academicType].join(' ').toLowerCase();
  return words.length&&words.some(w=>hay.includes(w));
 }).slice(0,12);
 const list=document.querySelector('#ai-messages');if(!list)return;
 list.insertAdjacentHTML('beforeend','<div class="ai-message ai-assistant"><small>BookBridge library</small>'+
 (results.length?results.map(b=>button(escapeText(b.title+' · '+b.kind+' · Sem '+(b.semester||'—')),'data-ai-resource="'+b.id+'" data-kind="'+b.kind+'" class="ai-result"')).join(''):'No matching resources found.')+'</div>');
 list.scrollTop=list.scrollHeight;
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-ai-new')){if(active)return;newChat();return redraw()}
 if(b.dataset.aiSelect){if(active)return;selected=b.dataset.aiSelect;return redraw()}
 if(b.hasAttribute('data-ai-delete')){
  if(active||!current()||!confirm('Delete this local conversation?'))return;
  chats=chats.filter(c=>c.id!==selected);selected=chats[0]?.id||'';save();return redraw()
 }
 if(b.dataset.aiPrompt){const t=document.querySelector('#ai-form textarea');t.value=b.dataset.aiPrompt;t.focus();return}
 if(b.dataset.aiCopy!==undefined){await navigator.clipboard.writeText(current()?.messages[Number(b.dataset.aiCopy)]?.text||'');return}
 if(b.hasAttribute('data-ai-retry')){
  if(active)return;const c=current();if(c?.messages.at(-1)?.role!=='assistant')return;
  c.messages.pop();const last=c.messages.pop();if(last?.file){c.messages.push(last);alert('Reattach the file to retry.');return redraw()}
  c.conversationId='';return send(last?.text||'');
 }
 if(b.hasAttribute('data-ai-stop')&&active){
  if(active.taskId)post('stop',{taskId:active.taskId,user:client}).catch(()=>{});
  active.controller.abort();return;
 }
 if(b.hasAttribute('data-ai-search')){const t=document.querySelector('#ai-form textarea');return searchLibrary(t.value)}
 if(b.dataset.aiResource)document.dispatchEvent(new CustomEvent('bb-ai-resource',{detail:{id:b.dataset.aiResource,kind:b.dataset.kind}}));
});
document.addEventListener('change',e=>{
 if(e.target.id!=='ai-file')return;
 pendingFile=e.target.files[0]||null;
 if(pendingFile&&pendingFile.size>8*1024*1024){pendingFile=null;e.target.value='';alert('File must be 8 MB or smaller.')}
 const label=document.querySelector('#ai-file-label');if(label)label.textContent=pendingFile?'Attached: '+pendingFile.name:'';
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='ai-form')return;e.preventDefault();
 const t=e.target.elements.message, text=t.value.trim()||(pendingFile?'Explain this document.':'');
 const file=pendingFile;pendingFile=null;t.value='';send(text,file);
});
document.addEventListener('focusin',e=>{if(e.target.closest?.('#ai-layout'))checkStatus()},{once:true});
setInterval(()=>{if(document.querySelector('#ai-layout')&&configured===null)checkStatus()},500);
