import http from 'k6/http';
import {sleep} from 'k6';
import exec from 'k6/execution';
import {Counter,Rate,Trend} from 'k6/metrics';
import {sha256} from 'k6/crypto';
import {chatWorkflow} from './chat-adapter.js';
import {listData,parseJSON,documentState} from './protocol.mjs';
const c=JSON.parse(open(__ENV.CHAT_EXISTING_CONFIG)),runId=__ENV.RUN_ID,target=c.baseUrl;
const token=__ENV.LUMINA_CHAT_AUTHORIZATION,qs=c.questions;
let phase='gate',previousAnswer=null,previousQuestion=null;
const count={};for(const n of ['requests','errors','completed','workflow_errors','cleanup_failed','invalidated','timeouts'])count[n]=new Counter('chat_'+n);
const trend={};for(const n of ['ai_attempt_ms','ai_response_ms'])trend[n]=new Trend('existing_'+n,true);
const first=new Trend('chat_start_epoch_ms'),last=new Trend('chat_end_epoch_ms');
const rate=new Rate('chat_request_error_rate');
function event(x){console.log(JSON.stringify({time:new Date().toISOString(),runId,phase,...x}));}
function request(method,path,data,name,multipart=false,timeout,decoder){
 const t=Date.now();
 const r=http.request(method,target+path,data===null?null:JSON.stringify(data),
  {headers:{Authorization:token,'Content-Type':'application/json',...(name==='ai_chat'?{Accept:'text/event-stream'}:{})},
   timeout:(timeout||60)+'s',tags:{name,phase,vu:String(exec.vu.idInTest)},redirects:0,responseType:'text'});
 let b;try{b=decoder?decoder(r.body,r):parseJSON(r.body);}catch(_){b={code:-1,reason:'DECODER_ERROR'};}
 const ok=r.status>=200&&r.status<300&&!r.error_code&&b&&b.code===0;
 if(phase==='load'){
  const tags={operation:name,status:String(r.status),vu:String(exec.vu.idInTest)};
  count.requests.add(1,tags);if(!ok)count.errors.add(1,tags);rate.add(!ok);first.add(t);last.add(Date.now());
  if(r.error_code===1050)count.timeouts.add(1);
 }
 event({event:'http',operation:name,status:r.status,code:b?.code??null,reason:b?.reason??null,durationMs:r.timings.duration});
 if(name==='ai_chat'){
  const contentType=Object.keys(r.headers).find(k=>k.toLowerCase()==='content-type');
  let schemas=[];
  if(typeof r.body==='string')for(const m of r.body.matchAll(/^data:\s*(.+)$/gm)){
   const x=parseJSON(m[1]);
   if(x)schemas.push({code:x.code,dataType:typeof x.data,keys:x.data&&typeof x.data==='object'?Object.keys(x.data):[],
    final:x.data?.final??null,answerChars:typeof x.data?.answer==='string'?x.data.answer.length:null});
  }
  event({event:'stream_schema',contentType:r.headers[contentType]||null,frames:schemas.length,
   firstFrames:schemas.slice(0,2),lastFrames:schemas.slice(-2)});
 }
 return {r,b,ok};
}
function must(x){if(!x.ok)throw new Error(x.b?.reason||'HTTP_OR_CONTRACT_ERROR');return x.b;}
function paged(path,kind){
 const out=[];for(let page=1;page<=1000;page++){
  const b=must(request('GET',path+'?page='+page+'&page_size=100',null,'list_'+kind));
  const rows=listData(b,kind);out.push(...rows);
  const total=typeof b.total==='number'?b.total:b.data&&typeof b.data.total==='number'?b.data.total:null;
  if(total!==null?out.length>=total:rows.length<100)return out;
  if(!rows.length)throw new Error('PAGINATION_INCONSISTENT');
 }throw new Error('PAGINATION_LIMIT');
}
function verifyGone(path,kind,id){if(paged(path,kind).some(v=>String(v.id)===String(id)))throw new Error('CLEANUP_FAILED');}
function sweep(prefix){
 for(const chat of paged('/api/v1/chats','chats').filter(v=>typeof v.name==='string'&&v.name.startsWith(prefix))){
  must(request('DELETE','/api/v1/chats/'+chat.id,null,'sweep_chat'));verifyGone('/api/v1/chats','chats',chat.id);
 }
}
function workflow(slot,index){
 const prefix='QA-AUTOTEST-K6-'+runId+'-'+slot+'-',name=prefix+index;
 const q=qs[(Math.max(0,Number(slot)||0)+index)%qs.length],datasetId=c.datasetId;
 const status=must(request('GET','/api/v1/datasets/'+datasetId+'/documents/status?ids='+encodeURIComponent(q.documentId),null,'fixture_status'));
 const d=listData(status,'documents').find(v=>String(v.id)===String(q.documentId));
 if(!d||documentState(d)!=='ready')throw new Error('FIXTURE_NOT_READY');
 try{
  chatWorkflow({request,must,paged,verifyGone,datasetId,documentId:q.documentId,fixture:q,name,config:c,
   metrics:Object.fromEntries(Object.entries(trend).map(([k,v])=>[k,{add:n=>{if(phase==='load')v.add(n);}}])),
   messageId:sha256(name,'hex').slice(0,32),
   register:r=>event({event:'created',...r,name}),
   observe:(answer,fixture)=>{
    if(previousQuestion!==fixture.question&&previousAnswer===answer.answer){count.invalidated.add(1);throw new Error('INVALIDATED_IDENTICAL_ANSWER');}
    previousQuestion=fixture.question;previousAnswer=answer.answer;
    event({event:'ai_answer',fixture:fixture.fileName,answerHash:sha256(answer.answer,'hex'),
     answerChars:answer.answer.length,referenceMatch:answer.answer.includes(String(fixture.expected)),final:answer.final,terminal:answer.terminal});
   }});
  if(phase==='load')count.completed.add(1);
 }finally{
  const original=phase;phase='cleanup';
  try{sweep(prefix);}catch(_){count.cleanup_failed.add(1);exec.test.abort('CLEANUP_FAILED');}
  finally{phase=original;}
 }
}
export const options={scenarios:{chat:{executor:'ramping-vus',startVUs:0,
 stages:[{duration:'30s',target:6},{duration:'5m',target:6},{duration:'30s',target:0}],
 gracefulStop:'7m',gracefulRampDown:'7m'}},setupTimeout:'10m',teardownTimeout:'7m',
 summaryTrendStats:['avg','min','med','max','p(90)','p(95)','p(99)'],
 systemTags:['name','status','method','scenario','expected_response'],maxRedirects:0};
export function setup(){
 if(__ENV.LUMINA_TARGET_DU_KIEN!==target||!token||!qs.length||!c.loadAllowed||c.environment==='prod')throw new Error('CONFIG_GATE');
 const now=Date.now();
 if(!Number.isFinite(Date.parse(c.approvedWindowStart))||!Number.isFinite(Date.parse(c.approvedWindowEnd))||
 now<Date.parse(c.approvedWindowStart)||now>=Date.parse(c.approvedWindowEnd))throw new Error('APPROVED_WINDOW_GATE');
 for(const v of Object.values(count))v.add(0);
 event({event:'fingerprint',target,account:'user_1',authMode:'shared-token',borrowedDatasetId:c.datasetId,
  fixtureName:c.fixtureName,scope:'CHAT_EXISTING_READY_SYNTHETIC',frontendEntry:c.frontendEntry});
 const page=http.get(target+'/',{tags:{name:'target',phase},redirects:0});
 if(page.status!==200||!page.body.includes(c.frontendEntry))throw new Error('FRONTEND_CHANGED');
 phase='canary';workflow('canary',0);phase='gate';event({event:'canary_complete'});
 return {canary:true};
}
export default function(data){
 if(!data?.canary)exec.test.abort('CANARY_GATE');phase='load';
 try{workflow(String(exec.vu.idInTest),exec.vu.iterationInScenario);}
 catch(e){count.workflow_errors.add(1);event({event:'workflow_error',reason:e.message});
 if(String(e.message).startsWith('INVALIDATED'))exec.test.abort(e.message);}
 sleep(2);
}
export function teardown(){phase='cleanup';try{sweep('QA-AUTOTEST-K6-'+runId+'-');}catch(_){count.cleanup_failed.add(1);}}
export function handleSummary(data){
 const n=k=>data.metrics['chat_'+k]?.values?.count||0;
 const result={target,runId,mode:'CHAT_EXISTING_READY_SYNTHETIC',account:'user_1',authMode:'shared-token',uniqueIdentities:1,
  datasetId:c.datasetId,fixtureName:c.fixtureName,
  status:n('cleanup_failed')?'CLEANUP_FAILED':n('invalidated')?'INVALIDATED':n('completed')?'MEASURED_NO_VERDICT':'BLOCKED',
  verdict:null,completed:n('completed'),workflowErrors:n('workflow_errors'),requests:n('requests'),requestErrors:n('errors'),
  ttft:null,metrics:data.metrics,
  caveats:['Dùng fixture tổng hợp đã DONE, không chứng minh upload mới/ingest mới hoạt động.',
   'Một token, session/trợ lý riêng từng lượt; không đổi hoặc xoá dataset fixture.',
   'Chưa có SLA/rubric, không chấm PASS/FAIL; không đo TTFT bằng buffered SSE.']};
 const md='# Báo cáo phần AI còn lại\n\n'+JSON.stringify(result,null,2)+'\n';
 return {['reports/'+runId+'.json']:JSON.stringify(result,null,2),['reports/'+runId+'.md']:md,stdout:md};
}
