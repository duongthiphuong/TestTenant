'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
const {pickDocs,buildQuestions}=require('../ocr-testdata/ab-questions.js');
(async()=>{
 const P=await import('./protocol.mjs');
 const base='https://lumina.qctechnology.vn',id='lumina-pdf-'+new Date().toISOString().replace(/[^0-9]/g,'')+'-'+crypto.randomBytes(3).toString('hex');
 const prefix='QA-AUTOTEST-K6-'+id+'-',name=prefix+'canary';
 const accounts=parseAccounts(fs.readFileSync(path.join(__dirname,'../../account.md'),'utf8'));
 const key=fs.readFileSync(path.join(__dirname,'login-public-key.pem'),'utf8');
 const loginPassword=encryptPassword(accounts[0].password,key);
 let token=await acquireSharedAuthorization(base,accounts[0].email,loginPassword,60),renewals=0;
 const docs=pickDocs({onlySlugs:['in'],perGroup:1,pick:'first'});
 const q=buildQuestions(docs,6).find(x=>x.key==='sohieu');
 if(!q)throw new Error('Thiếu câu hỏi ground truth.');
 const report={fingerprint:{target:base,frontendEntry:'/entry/js/index-DCHjkzIq.js',serverVersion:null,
  started:new Date().toISOString(),account:'user_1'},runId:id,scope:'ONE_FRESH_PDF_WORKFLOW',
  fixture:{file:q.fileName,sourceFile:q.sourceFile,questionId:q.id},events:[],steps:{},authRenewals:0,verdict:null};
 let datasetId=null,documentId=null,chatId=null,sessionId=null,complete=false,aiStarted=false,aiFinished=false;
 function event(data){const e={time:new Date().toISOString(),...data};report.events.push(e);console.log(JSON.stringify({runId:id,...e}));}
 async function api(method,p,data,operation,opt={}){
  const timeout=opt.timeout??60;
  for(let attempt=0;attempt<2;attempt++){
   const headers={Authorization:token,...(data&&!opt.multipart?{'Content-Type':'application/json'}:{}),...(opt.sse?{Accept:'text/event-stream'}:{})};
   const t=Date.now();
   const r=await fetch(base+p,{method,headers,body:data?(opt.multipart?data:JSON.stringify(data)):undefined,
    signal:AbortSignal.timeout(Math.max(1,Math.ceil(timeout*1000))),redirect:'error'});
   if(r.status===401&&attempt===0){
    event({event:'http',operation,status:401,renewing:true});
    await r.body?.cancel();
    token=await acquireSharedAuthorization(base,accounts[0].email,loginPassword,60);
    renewals++;event({event:'auth_renewal',count:renewals});continue;
   }
   const text=await r.text(),b=opt.sse?P.decodeCompletion(text,sessionId):P.parseJSON(text);
   event({event:'http',operation,status:r.status,code:b?.code??null,reason:b?.reason??null,durationMs:Date.now()-t});
   if(!r.ok||!b||b.code!==0)throw new Error(b?.reason||'API_ERROR_'+operation);
   return {b,durationMs:Date.now()-t};
  }throw new Error('AUTH_RENEWAL_FAILED');
 }
 async function list(p,kind){
  const out=[];for(let page=1;page<=1000;page++){
   const {b}=await api('GET',p+'?page='+page+'&page_size=100',null,'list_'+kind);
   const a=P.listData(b,kind);out.push(...a);
   const total=typeof b.total==='number'?b.total:b.data?.total;
   if(typeof total==='number'?out.length>=total:a.length<100)return out;
   if(!a.length)throw new Error('PAGE_INCONSISTENT');
  }throw new Error('PAGE_LIMIT');
 }
 async function verifyGone(p,kind,resourceId){
  if((await list(p,kind)).some(x=>String(x.id)===String(resourceId)))throw new Error('CLEANUP_VERIFY_'+kind);
 }
 try{
  const landing=await fetch(base+'/',{redirect:'error',signal:AbortSignal.timeout(60000)});
  if(landing.status!==200||!(await landing.text()).includes(report.fingerprint.frontendEntry))throw new Error('TARGET_FRONTEND_CHANGED');
  event({event:'resource_intent',kind:'dataset',name});
  const made=(await api('POST','/api/v1/datasets',{name,scope:'personal'},'create_dataset')).b;
  datasetId=P.objectId(made);if(!datasetId)throw new Error('MISSING_DATASET_ID');
  event({event:'created',kind:'dataset',id:datasetId,name});
  const details=(await api('GET','/api/v1/datasets/'+datasetId,null,'dataset_config')).b.data;
  event({event:'dataset_config',hasEmbeddingModel:!!details?.embd_id,
   parserId:typeof details?.parser_id==='string'?details.parser_id:null,parserKeys:Object.keys(details?.parser_config||{})});
  const form=new FormData();form.append('file',new Blob([fs.readFileSync(docs[0].file)],{type:'application/pdf'}),name+'-'+q.fileName);
  const uploadStart=Date.now();
  const up=await api('POST','/api/v1/datasets/'+datasetId+'/documents',form,'upload',{multipart:true});
  documentId=Array.isArray(up.b.data)?up.b.data[0]?.id:up.b.data?.id;
  if(!documentId)throw new Error('MISSING_DOCUMENT_ID');
  report.steps.upload={http:200,responseMs:up.durationMs,documentId};
  event({event:'created',kind:'document',id:documentId});
  const ingestStart=Date.now();
  await api('POST','/api/v1/documents/ingest',{doc_ids:[documentId],run:1},'ingest');
  const deadline=ingestStart+300000;
  let ready=false,lastState=null;
  while(Date.now()<deadline){
   let result;
   try{result=await api('GET','/api/v1/datasets/'+datasetId+'/documents/status?ids='+encodeURIComponent(documentId),null,'document_status',
    {timeout:Math.min(60,Math.max(.001,(deadline-Date.now())/1000))});}
   catch(e){if(Date.now()>=deadline)throw new Error('PROCESSING_TIMEOUT');throw e;}
   const d=P.listData(result.b,'documents').find(x=>String(x.id)===String(documentId));
   if(d){
    lastState={run:String(d.run),progress:d.progress,chunkCount:d.chunk_count??d.chunk_num??null};
    event({event:'processing',...lastState});
    if(P.documentState(d)==='error')throw new Error('DOCUMENT_PROCESSING_ERROR');
    if(P.documentState(d)==='ready'){ready=true;break;}
   }
   await new Promise(r=>setTimeout(r,Math.max(0,Math.min(3000,deadline-Date.now()))));
  }
  report.steps.processing={ready,lastState,waitedMs:Date.now()-ingestStart,fromUploadMs:Date.now()-uploadStart};
  if(!ready)throw new Error('PROCESSING_TIMEOUT');
  const effective=(await api('GET','/api/v1/tenant-config/chat_defaults/effective',null,'chat_defaults')).b;
  chatId=P.objectId((await api('POST','/api/v1/chats',P.chatPayload(name,datasetId,effective.data?.payload),'create_chat')).b);
  if(!chatId)throw new Error('MISSING_CHAT_ID');
  const binding=(await api('GET','/api/v1/chats/'+chatId,null,'verify_chat_binding')).b.data;
  if(!(binding?.dataset_ids||binding?.kb_ids||[]).some(x=>String(x)===String(datasetId)))throw new Error('BINDING_MISMATCH');
  report.steps.assistant={id:chatId,datasetBinding:true};event({event:'created',kind:'chat',id:chatId});
  sessionId=P.objectId((await api('POST','/api/v1/chats/'+chatId+'/sessions',{name:name+'-session'},'create_session')).b);
  if(!sessionId)throw new Error('MISSING_SESSION_ID');
  report.steps.session={id:sessionId};event({event:'created',kind:'session',id:sessionId,chatId});
  aiStarted=true;
  const result=await api('POST','/api/v1/chat/completions',{chat_id:chatId,session_id:sessionId,internet:false,reasoning:false,
   messages:[{id:crypto.randomUUID().replaceAll('-',''),role:'user',content:q.question,files:[]}]},'ai_chat',{sse:true,timeout:300});
  aiFinished=true;
  const a=result.b.data;
  report.steps.ai={responseMs:result.durationMs,terminal:a.terminal,final:a.final,
   answerChars:a.answer.length,answerHash:crypto.createHash('sha256').update(a.answer).digest('hex'),
   referenceMatch:a.answer.includes(String(q.expected))};
  const persisted=(await api('GET','/api/v1/chats/'+chatId+'/sessions/'+sessionId,null,'verify_ai_session')).b.data;
  const messages=persisted?.messages;
  const pos=Array.isArray(messages)?messages.findIndex(m=>m.role==='user'&&m.content===q.question):-1;
  const reply=pos>=0?messages.slice(pos+1).find(m=>m.role==='assistant'&&m.content):null;
  report.steps.ai.persisted=!!reply&&P.visibleAnswer(reply.content)===a.answer;
  if(!report.steps.ai.persisted)throw new Error('ANSWER_PERSISTENCE_MISMATCH');
  complete=true;event({event:'workflow_complete',referenceMatch:report.steps.ai.referenceMatch});
 }catch(e){
  report.error={reason:String(e.message).replace(/https?:\/\/\S+/g,'[URL]'),type:e.name};
  event({event:'workflow_error',...report.error});
 }finally{
  const cleanupErrors=[];
  if(chatId){
   if(sessionId){
    if(aiStarted&&!aiFinished)try{await api('POST','/api/v1/chat/completions/stop',{chat_id:chatId,session_id:sessionId},'stop_chat');}catch(_){}
    try{await api('DELETE','/api/v1/chats/'+chatId+'/sessions',{ids:[sessionId]},'delete_session');
     await verifyGone('/api/v1/chats/'+chatId+'/sessions','sessions',sessionId);}catch(_){cleanupErrors.push('session');}
   }
   try{await api('DELETE','/api/v1/chats/'+chatId,null,'delete_chat');await verifyGone('/api/v1/chats','chats',chatId);}catch(_){cleanupErrors.push('chat');}
  }
  if(datasetId)try{await api('DELETE','/api/v1/datasets',{ids:[datasetId]},'delete_dataset');await verifyGone('/api/v1/datasets','datasets',datasetId);}catch(_){cleanupErrors.push('dataset');}
  try{
   // Sweeper đúng prefix, kể cả POST timeout không trả ID.
   for(const x of (await list('/api/v1/chats','chats')).filter(x=>typeof x.name==='string'&&x.name.startsWith(prefix))){
    await api('DELETE','/api/v1/chats/'+x.id,null,'sweep_chat');await verifyGone('/api/v1/chats','chats',x.id);
   }
   for(const x of (await list('/api/v1/datasets','datasets')).filter(x=>typeof x.name==='string'&&x.name.startsWith(prefix))){
    await api('DELETE','/api/v1/datasets',{ids:[x.id]},'sweep_dataset');await verifyGone('/api/v1/datasets','datasets',x.id);
   }
   const leftChats=(await list('/api/v1/chats','chats')).filter(x=>typeof x.name==='string'&&x.name.startsWith(prefix));
   const leftDatasets=(await list('/api/v1/datasets','datasets')).filter(x=>typeof x.name==='string'&&x.name.startsWith(prefix));
   report.cleanup={verified:true,leftChats:leftChats.length,leftDatasets:leftDatasets.length,errors:cleanupErrors};
  }catch(_){report.cleanup={verified:false,errors:cleanupErrors};}
  report.status=!report.cleanup.verified||report.cleanup.leftChats||report.cleanup.leftDatasets?'CLEANUP_FAILED':complete?'OBSERVED_COMPLETE':'BLOCKED';
  report.authRenewals=renewals;report.fingerprint.ended=new Date().toISOString();
  fs.writeFileSync(path.join(__dirname,'reports',id+'.json'),JSON.stringify(report,null,2));
  const md='# Luồng mới với PDF tổng hợp\n\n'+JSON.stringify(report.fingerprint)+'\n\nRun ID: '+id+' · '+report.status+
   '\n\nPhạm vi: một workflow Node API, không phải tải 6 VUs. Không chấm SLA.\n\n'+
   '| Bước | Quan sát |\n|---|---|\n'+
   '| Upload | '+JSON.stringify(report.steps.upload||null)+' |\n'+
   '| Xử lý | '+JSON.stringify(report.steps.processing||null)+' |\n'+
   '| Trợ lý | '+JSON.stringify(report.steps.assistant||null)+' |\n'+
   '| Session | '+JSON.stringify(report.steps.session||null)+' |\n'+
   '| AI | '+JSON.stringify(report.steps.ai||null)+' |\n'+
   '| Cleanup | '+JSON.stringify(report.cleanup)+' |\n\n'+
   'Lỗi: '+JSON.stringify(report.error||null)+'; số lần đổi token do 401: '+renewals+'.\n\nKhông suy từ PDF này sang TXT hoặc tải đồng thời; TTFT chưa đo.\n';
  fs.writeFileSync(path.join(__dirname,'reports',id+'-REPORT.md'),md);
  event({event:'report',status:report.status,cleanup:report.cleanup,report:id+'-REPORT.md'});
  if(report.status!=='OBSERVED_COMPLETE')process.exitCode=1;
 }
})().catch(e=>{console.error(String(e.message).replace(/https?:\/\/\S+/g,'[URL]'));process.exitCode=1;});
