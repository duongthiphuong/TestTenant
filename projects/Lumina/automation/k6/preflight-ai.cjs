'use strict';
const fs=require('node:fs'),path=require('node:path');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
(async()=>{
 const {listData,documentState}=await import('./protocol.mjs');
 const base='https://lumina.qctechnology.vn';
 const accounts=parseAccounts(fs.readFileSync(path.join(__dirname,'../../account.md'),'utf8'));
 const key=fs.readFileSync(path.join(__dirname,'login-public-key.pem'),'utf8');
 const token=await acquireSharedAuthorization(base,accounts[0].email,encryptPassword(accounts[0].password,key),60);
 const observations=[];
 async function get(p,label){
  const r=await fetch(base+p,{headers:{Authorization:token},redirect:'error',signal:AbortSignal.timeout(60000)});
  const b=await r.json();observations.push({operation:label,http:r.status,code:b.code});
  if(!r.ok||b.code!==0)throw new Error('READ_PREFLIGHT_'+label);
  return b;
 }
 const models=await get('/api/v1/users/me/models','models');
 const defaults=await get('/api/v1/tenant-config/chat_defaults/effective','chat_defaults');
 const all=[];
 for(let page=1;page<=50;page++){
  const b=await get('/api/v1/datasets?page='+page+'&page_size=100','datasets');
  const rows=listData(b,'datasets');all.push(...rows);
  const total=typeof b.total==='number'?b.total:null;
  if(total!==null?all.length>=total:rows.length<100)break;
 }
 const fixtures=all.filter(d=>/^QA-AUTOTEST-(?:AB-[AB]$|OCR-KEEP-)/.test(d.name||''));
 const ready=[];
 for(const d of fixtures.slice(0,4)){
  const b=await get('/api/v1/datasets/'+d.id+'/documents?page=1&page_size=100','fixture_documents');
  const docs=listData(b,'documents'),hist={};
  for(const doc of docs){const state=String(doc.run);hist[state]=(hist[state]||0)+1;}
  const done=docs.filter(doc=>documentState(doc)==='ready');
  ready.push({datasetId:d.id,name:d.name,parser:d.parser_id||d.chunk_method||null,states:hist,
   ready:done.length,total:b.data.total??b.total??docs.length,
   documentIds:done.slice(0,3).map(doc=>doc.id)});
 }
 const report={target:base,time:new Date().toISOString(),account:'user_1',observations,
  models:{embeddingConfigured:!!models.data?.embd_id,chatConfigured:!!models.data?.llm_id},
  defaults:{hasPayload:!!defaults.data?.payload,payloadKeys:Object.keys(defaults.data?.payload||{}),
   hasPrompt:!!defaults.data?.payload?.prompt_config},
  registeredFixtures:ready};
 fs.writeFileSync(path.join(__dirname,'reports','ai-preflight-20261015.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
})().catch(e=>{console.error(String(e.message).replace(/https?:\/\/\S+/g,'[URL]'));process.exitCode=1;});
