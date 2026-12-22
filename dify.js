// Dify Chatflow / Chatbot API adapter.
export function createDifyAdapter() {
 const base=(process.env.DIFY_API_URL||'https://api.dify.ai/v1').replace(/\/$/,'');
 const key=process.env.DIFY_API_KEY;
 const configured=Boolean(key);
 const headers=()=>({Authorization:'Bearer '+key});
 async function handle(req,res,url) {
  if(url.pathname==='/api/ai/status' && req.method==='GET'){
   res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({configured}));return true;
  }
  if(!['/api/ai/chat','/api/ai/upload','/api/ai/stop'].includes(url.pathname)||req.method!=='POST')return false;
  const json=(code,body)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(body))};
  if(!configured){json(503,{error:'BookBridge AI needs a configured Dify app.'});return true}
  try{
   let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>12000000){json(413,{error:'Attachment is too large.'});return true}}
   const data=JSON.parse(raw);
   if(url.pathname==='/api/ai/upload'){
    const match=String(data.file||'').match(/^data:(application\/pdf|image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
    if(!match){json(400,{error:'Choose a PDF, PNG, JPEG or WebP file.'});return true}
    const bytes=Buffer.from(match[2],'base64');
    if(bytes.length>8*1024*1024){json(413,{error:'File must be 8 MB or smaller.'});return true}
    const form=new FormData();form.append('file',new Blob([bytes],{type:match[1]}),String(data.name||'attachment'));form.append('user',String(data.user));
    const r=await fetch(base+'/files/upload',{method:'POST',headers:headers(),body:form});
    if(!r.ok){json(502,{error:'Dify could not upload the file. Check the app file settings.'});return true}
    const j=await r.json();json(200,{id:j.id});return true;
   }
   if(url.pathname==='/api/ai/stop'){
    const r=await fetch(base+'/chat-messages/'+encodeURIComponent(data.taskId)+'/stop',{method:'POST',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({user:data.user})});
    json(r.ok?200:502,{ok:r.ok});return true;
   }
   const r=await fetch(base+'/chat-messages',{method:'POST',headers:{...headers(),'Content-Type':'application/json'},body:JSON.stringify({
    inputs:{},query:String(data.query||''),response_mode:'streaming',user:String(data.user),conversation_id:data.conversationId||'',
    files:(data.files||[]).map(f=>({type:f.type,transfer_method:'local_file',upload_file_id:f.id}))
   })});
   if(!r.ok||!r.body){json(502,{error:'Dify could not complete the request. Check the published app configuration.'});return true}
   res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
   for await(const chunk of r.body)res.write(chunk);
   res.end();return true;
  }catch{if(!res.headersSent)json(502,{error:'Dify is unavailable. Please try again.'});else res.end();return true}
 }
 return {handle};
}
