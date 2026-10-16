'use strict';
const fs=require('node:fs'),path=require('node:path');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
const id=process.argv[2],base='https://lumina.qctechnology.vn';
if(!/^lumina-[A-Za-z0-9_-]+$/.test(id||''))throw new Error('RUN_ID không hợp lệ.');
const prefix='QA-AUTOTEST-K6-'+id+'-';
(async()=>{
 const rows=parseAccounts(fs.readFileSync(path.join(__dirname,'../../account.md'),'utf8'));
 const token=await acquireSharedAuthorization(base,rows[0].email,encryptPassword(rows[0].password,fs.readFileSync(path.join(__dirname,'login-public-key.pem'),'utf8')),60);
 const events=[];
 async function call(method,p,data,label){
  const r=await fetch(base+p,{method,headers:{Authorization:token,...(data?{'Content-Type':'application/json'}:{})},
   body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(60000),redirect:'error'});
  let b;try{b=await r.json();}catch(_){b={};}
  events.push({operation:label,status:r.status,code:b.code??null});
  return {ok:r.ok&&b.code===0,b};
 }
 async function list(p,kind){
  const out=[];for(let page=1;page<=1000;page++){
   const x=await call('GET',p+'?page='+page+'&page_size=100',null,'list_'+kind);
   if(!x.ok)throw new Error('LIST_FAILED_'+kind);
   const a=kind==='chats'?(Array.isArray(x.b.data)?x.b.data:x.b.data?.chats):x.b.data;
   if(!Array.isArray(a))throw new Error('LIST_SHAPE');
   out.push(...a);const total=typeof x.b.total==='number'?x.b.total:x.b.data?.total;
   if(typeof total==='number'?out.length>=total:a.length<100)return out;
   if(!a.length)throw new Error('PAGE_INCONSISTENT');
  }throw new Error('PAGE_LIMIT');
 }
 const before=(await list('/api/v1/chats','chats')).filter(c=>typeof c.name==='string'&&c.name.startsWith(prefix));
 const failures=[];
 for(const c of before){
  try{
   const sessions=await list('/api/v1/chats/'+c.id+'/sessions','sessions');
   for(const s of sessions){
    await call('POST','/api/v1/chat/completions/stop',{chat_id:c.id,session_id:s.id},'stop_chat');
    const deleted=await call('DELETE','/api/v1/chats/'+c.id+'/sessions',{ids:[s.id]},'delete_session');
    if(!deleted.ok)failures.push({kind:'session',id:s.id});
   }
   const remaining=await list('/api/v1/chats/'+c.id+'/sessions','sessions');
   if(remaining.length)failures.push({kind:'sessions_remaining',chatId:c.id,count:remaining.length});
   const deleted=await call('DELETE','/api/v1/chats/'+c.id,null,'delete_chat');
   if(!deleted.ok)failures.push({kind:'chat',id:c.id});
  }catch(_){failures.push({kind:'chat_cleanup_exception',id:c.id});}
 }
 const after=(await list('/api/v1/chats','chats')).filter(c=>typeof c.name==='string'&&c.name.startsWith(prefix));
 const datasets=(await list('/api/v1/datasets','datasets')).filter(d=>typeof d.name==='string'&&d.name.startsWith(prefix));
 const fixture=await call('GET','/api/v1/datasets/e550116296ea11f1a6063fee691a0d03/documents?page=1&page_size=100',null,'verify_borrowed_fixture');
 const docs=fixture.b.data?.docs;
 const report={target:base,runId:id,time:new Date().toISOString(),account:'user_1',recoveredWithFreshToken:true,
  foundChats:before.length,leftChats:after.map(c=>({id:c.id,name:c.name})),
  leftDatasets:datasets.map(d=>({id:d.id,name:d.name})),failures,events,
  borrowedFixture:{exists:fixture.ok,documents:Array.isArray(docs)?docs.length:null,
   ready:Array.isArray(docs)?docs.filter(d=>['DONE','3'].includes(String(d.run))).length:null}};
 report.clean=after.length===0&&datasets.length===0&&fixture.ok;
 fs.writeFileSync(path.join(__dirname,'reports',id+'-recovery.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report));
 if(!report.clean)process.exitCode=1;
})().catch(()=>{console.error('Chưa dọn/xác minh được đầy đủ; không kết luận sạch.');process.exitCode=1;});
