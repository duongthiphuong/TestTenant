'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync,spawn}=require('node:child_process');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
const {pickDocs,buildQuestions}=require('../ocr-testdata/ab-questions.js');
(async()=>{
 const root=__dirname;
 const s=spawnSync(process.execPath,[path.join(root,'selftest.cjs')],{cwd:root,stdio:'inherit'});
 if(s.status!==0)throw new Error('Self-test không đạt.');
 const base='https://lumina.qctechnology.vn';
 if(process.env.LUMINA_TARGET_DU_KIEN!==base)throw new Error('TARGET_GATE');
 const accounts=parseAccounts(fs.readFileSync(path.join(root,'../../account.md'),'utf8'));
 const token=await acquireSharedAuthorization(base,accounts[0].email,encryptPassword(accounts[0].password,fs.readFileSync(path.join(root,'login-public-key.pem'),'utf8')),60);
 const preflight=JSON.parse(fs.readFileSync(path.join(root,'reports/ai-preflight-20261015.json'),'utf8'));
 const fixture=preflight.registeredFixtures.find(x=>x.name==='QA-AUTOTEST-AB-A'&&x.ready>0);
 if(!fixture)throw new Error('Thiếu fixture đã đăng ký.');
 async function read(p){
  const r=await fetch(base+p,{headers:{Authorization:token},signal:AbortSignal.timeout(60000),redirect:'error'});
  const b=await r.json();if(!r.ok||b.code!==0)throw new Error('FIXTURE_PREFLIGHT');return b;
 }
 const details=await read('/api/v1/datasets/'+fixture.datasetId);
 if(details.data?.name!==fixture.name)throw new Error('FIXTURE_NAME_MISMATCH');
 const docs=(await read('/api/v1/datasets/'+fixture.datasetId+'/documents?page=1&page_size=100')).data?.docs;
 if(!Array.isArray(docs))throw new Error('FIXTURE_DOCUMENTS_CONTRACT');
 const qs=buildQuestions(pickDocs({onlySlugs:['in'],perGroup:10,pick:'first'}),6).filter(q=>q.key==='sohieu').map(q=>{
  const d=docs.find(d=>(d.name===q.fileName||d.location===q.fileName)&&['DONE','3'].includes(String(d.run)));
  return d?{id:q.id,fileName:q.fileName,question:q.question,expected:String(q.expected),documentId:d.id}:null;
 }).filter(Boolean).slice(0,6);
 if(qs.length<6)throw new Error('Chưa đối chiếu đủ 6 câu với tài liệu synthetic DONE.');
 const id='lumina-chat-'+new Date().toISOString().replace(/[^0-9]/g,'')+'-'+crypto.randomBytes(3).toString('hex');
 const c={baseUrl:base,frontendEntry:'/entry/js/index-DCHjkzIq.js',environment:'test',loadAllowed:true,
  approvedWindowStart:new Date(Date.now()-60000).toISOString(),approvedWindowEnd:new Date(Date.now()+35*60000).toISOString(),
  datasetId:fixture.datasetId,fixtureName:fixture.name,questions:qs,aiTimeoutSeconds:300};
 const relative='reports/'+id+'-config.json';
 fs.writeFileSync(path.join(root,relative),JSON.stringify(c,null,2));
 const env={...process.env,CHAT_EXISTING_CONFIG:relative,RUN_ID:id,LUMINA_CHAT_AUTHORIZATION:token};
 const k6='C:\\Program Files\\k6\\k6.exe';
 const inspect=spawnSync(k6,['inspect','--env','CHAT_EXISTING_CONFIG='+relative,'chat-existing-test.js'],{cwd:root,env,stdio:'pipe'});
 if(inspect.status!==0){console.error(inspect.stderr.toString());throw new Error('K6_INSPECT_ERROR');}
 if(!process.argv.includes('--run')){console.log('Đã chuẩn bị '+id+'; chưa gọi chat.');return;}
 console.log(JSON.stringify({runId:id,fixture:fixture.name,questions:qs.length,scope:'CHAT_EXISTING_READY_SYNTHETIC',vus:6}));
 const fd=fs.openSync(path.join(root,'reports',id+'-events.log'),'wx');
 const child=spawn(k6,['run','--quiet','--out','json='+path.join(root,'reports',id+'-raw.json'),'chat-existing-test.js'],{cwd:root,env,stdio:['inherit','pipe','pipe']});
 child.stdout.on('data',b=>{process.stdout.write(b);fs.writeSync(fd,b);});
 child.stderr.on('data',b=>{process.stderr.write(b);fs.writeSync(fd,b);});
 let closed=false;function close(){if(!closed){fs.closeSync(fd);closed=true;}}
 child.on('error',()=>{close();process.exitCode=1;});
 child.on('exit',code=>{close();process.exitCode=code===0?0:1;});
})().catch(e=>{console.error(e.message);process.exitCode=1;});
