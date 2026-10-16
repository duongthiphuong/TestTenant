'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {parseAccounts,encryptPassword,acquireSharedAuthorization,sharedEnvironment}=require('./run.cjs');
(async()=>{
 const p=await import('./protocol.mjs');
 const {chatWorkflow}=await import('./chat-adapter.js');
 let count=0;
 function test(name,fn){fn();count++;console.log('Đạt: '+name);}
 const event=data=>'data: '+JSON.stringify(data)+'\n\n',frame=d=>event({code:0,data:d});
 const complete=frame({answer:'HẠC-'})+frame({answer:'XANH-17'})+frame(true);
 test('Cộng delta tiếng Việt',()=>assert.equal(p.decodeCompletion(complete,'s1').data.answer,'HẠC-XANH-17'));
 test('Không nhân đôi cumulative',()=>assert.equal(p.decodeCompletion(frame({answer:'HẠC-'})+frame({answer:'HẠC-XANH-17',final:true}),'s1').data.answer,'HẠC-XANH-17'));
 test('Final thay thế draft',()=>assert.equal(p.decodeCompletion(frame({answer:'Nháp'})+frame({answer:'Đáp án',final:true}),'s1').data.answer,'Đáp án'));
 test('Heartbeat, CRLF và data nhiều dòng',()=>assert.equal(p.decodeCompletion(': ping\r\n\r\ndata: {"code":0,\r\ndata: "data":{"answer":"Đáp án","final":true}}\r\n\r\n','s1').code,0));
 test('Lỗi trong stream HTTP 200',()=>assert.equal(p.decodeCompletion(event({code:500,data:{answer:'lỗi'}}),'s1').reason,'SSE_APPLICATION_ERROR'));
 test('Stream cắt cụt',()=>assert.equal(p.decodeCompletion(complete.slice(0,-1),'s1').reason,'TRUNCATED_SSE'));
 test('Stream thiếu terminal',()=>assert.equal(p.decodeCompletion(frame({answer:'Chưa xong'}),'s1').reason,'MISSING_TERMINAL'));
 test('Trả nhầm session',()=>assert.equal(p.decodeCompletion(frame({answer:'Đáp án',session_id:'s2',final:true}),'s1').reason,'SESSION_MISMATCH'));
 test('Thông báo chờ, lời chào và lỗi',()=>{
  for(const answer of ['Đang tìm kiếm','Xin chào! Tôi là trợ lý','**ERROR** provider','Vui lòng thử lại','']){
   assert.equal(p.decodeCompletion(frame({answer,final:true}),'s1').code,-1);
  }
 });
 test('Reasoning không phải đáp án',()=>assert.equal(p.decodeCompletion(frame({answer:'<think>Đang nghĩ</think>',final:true}),'s1').code,-1));
 test('Bỏ reasoning đã đóng',()=>assert.equal(p.visibleAnswer('<think>Nháp</think>Đáp án'),'Đáp án'));
 test('Dữ liệu sau terminal',()=>assert.equal(p.decodeCompletion(frame(true)+frame({answer:'stale'}),'s1').reason,'DATA_AFTER_TERMINAL'));
 test('Trạng thái chỉ dựa vào run',()=>{
  assert.equal(p.documentState({run:'3',progress:0}),'ready');
  assert.equal(p.documentState({run:4,progress:1}),'error');
  assert.equal(p.documentState({run:1,progress:1}),'pending');
 });
 test('Không biến lỗi danh sách thành rỗng',()=>assert.throws(()=>p.listData({code:0,data:{}},'sessions')));
 test('Credential ghép theo từng mục',()=>{
  assert.deepEqual(parseAccounts('user:\nemail: user_A@example.test\npassword: probe_A\nadmin:\nemail: user_B@example.test\npassword: probe_B'),
   [{email:'user_A@example.test',password:'probe_A'},{email:'user_B@example.test',password:'probe_B'}]);
  assert.throws(()=>parseAccounts('email: user_A@example.test\nemail: user_B@example.test\npassword: probe_B'));
 });
 test('Base64 UTF-8 rồi RSA PKCS1 v1.5',()=>{
  const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
  const ciphertext=Buffer.from(encryptPassword('Thăm dò tổng hợp',publicKey),'base64');
  const encoded=crypto.privateDecrypt({key:privateKey,padding:crypto.constants.RSA_NO_PADDING},ciphertext);
  assert.equal(encoded[0],0);assert.equal(encoded[1],2);
  const separator=encoded.indexOf(0,2);assert.ok(separator>=10);
  assert.equal(Buffer.from(encoded.subarray(separator+1).toString(),'base64').toString('utf8'),'Thăm dò tổng hợp');
 });
 test('Token dùng chung phân phối đúng 6 VUs',()=>{
  const env={LUMINA_SHARED_AUTHORIZATION:'SYNTHETIC-TOKEN'};
  sharedEnvironment(env,6);
  for(let i=1;i<=6;i++)assert.equal(env['LUMINA_USER_'+i+'_AUTHORIZATION'],'SYNTHETIC-TOKEN');
 });
 test('Một credential chuẩn bị cho 5 VUs',()=>{
  const env={LUMINA_USER_1_EMAIL:'user_A@example.test',LUMINA_USER_1_PASSWORD:'synthetic'};
  sharedEnvironment(env,5);
  assert.equal(env.LUMINA_USER_5_EMAIL,env.LUMINA_USER_1_EMAIL);
 });
 const sharedToken=await acquireSharedAuthorization('https://example.test','user_A@example.test','SYNTHETIC-CIPHERTEXT',1,
  async(url,opts)=>{assert.equal(opts.redirect,'error');assert.equal(JSON.parse(opts.body).password,'SYNTHETIC-CIPHERTEXT');
    return {status:200,headers:{get:()=> 'SYNTHETIC-AUTHORIZATION'},json:async()=>({code:0})};});
 test('Tự lấy Authorization bằng login qua mock',()=>assert.equal(sharedToken,'SYNTHETIC-AUTHORIZATION'));
 await assert.rejects(()=>acquireSharedAuthorization('https://example.test','user_A@example.test','SYNTHETIC',1,
  async()=>({status:401})),/Không lấy được token/);
 count++;console.log('Đạt: Login lỗi chặn trước tải');
 const c=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json'),'utf8'));
 test('Lịch tải theo yêu cầu',()=>{assert.ok(c.vus===6||c.vus===50||(Number.isSafeInteger(c.vus)&&c.vus>=1));assert.equal(c.rampUp,'30s');assert.equal(c.hold,'5m');assert.equal(c.rampDown,'30s');});
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../../../../shared/lumina-performance/manifest.json'),'utf8'));
 test('Tài liệu có đáp án tham chiếu riêng',()=>{
  assert.ok(manifest.length>=3);assert.equal(new Set(manifest.map(v=>v.expected)).size,manifest.length);
  for(const f of manifest){assert.ok(f.question&&f.expected);assert.ok(fs.readFileSync(path.join(__dirname,'../../../../shared/lumina-performance',f.file),'utf8').includes(f.expected));}
 });
 function mockChat(failAI=false){
  let chats=[],sessions=[],observed=0;
  const calls=[];
  const request=(method,url,data,name,multipart,timeout,decoder)=>{
   calls.push(name);
   if(name==='chat_defaults')return {ok:true,b:{code:0,data:{payload:{prompt_config:{quote:true}}}}};
   if(name==='create_chat'){chats=[{id:'c1'}];return {ok:true,b:{code:0,data:{id:'c1'}}};}
   if(name==='verify_chat_binding')return {ok:true,b:{code:0,data:{dataset_ids:['d1']}}};
   if(name==='create_session'){sessions=[{id:'s1',name:data.name}];return {ok:true,b:{code:0,data:{id:'s1'}}};}
   if(name==='ai_chat'){const b=decoder(failAI?event({code:500}):complete,{headers:{'Content-Type':'text/event-stream'}});return {ok:b.code===0,b};}
   if(name==='verify_ai_session')return {ok:true,b:{code:0,data:{messages:[{role:'user',content:'Mã là gì?'},{role:'assistant',content:'HẠC-XANH-17'}]}}};
   if(name==='delete_session'){sessions=[];return {ok:true,b:{code:0}};}
   if(name==='delete_chat'){chats=[];return {ok:true,b:{code:0}};}
   throw new Error('Unexpected mock operation '+name);
  };
  let thrown=false;
  try{
   chatWorkflow({request,must:x=>{if(!x.ok)throw new Error('MOCK_AI_ERROR');return x.b;},
    paged:()=>sessions,verifyGone:()=>assert.equal(chats.length,0),datasetId:'d1',documentId:'doc1',
    fixture:{question:'Mã là gì?',expected:'HẠC-XANH-17'},name:'QA-AUTOTEST-K6-test-1-0',
    config:{aiTimeoutSeconds:300},metrics:{ai_attempt_ms:{add(){}},ai_response_ms:{add(){}}},
    observe:()=>observed++,register(){},messageId:'m1'});
  }catch(_){thrown=true;}
  assert.equal(thrown,failAI);assert.equal(chats.length,0);assert.equal(sessions.length,0);
  assert.equal(observed,failAI?0:1);assert.ok(calls.includes('delete_chat'));assert.ok(calls.includes('delete_session'));
 }
 test('Vòng đời chat và cleanup với mock',()=>mockChat());
 test('AI lỗi vẫn dọn session/trợ lý',()=>mockChat(true));
 console.log('Tổng '+count+' kiểm tra cục bộ đạt; không gọi mạng hoặc chạy tải.');
})().catch(error=>{console.error(error.stack);process.exitCode=1;});
