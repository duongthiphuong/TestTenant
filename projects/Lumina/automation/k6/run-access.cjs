'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawnSync,spawn}=require('node:child_process');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
(async()=>{
 const root=__dirname;
 for(const name of ['selftest.cjs','access-selftest.cjs']){
  const r=spawnSync(process.execPath,[path.join(root,name)],{cwd:root,stdio:'inherit'});
  if(r.status!==0)throw new Error('Self-test không đạt.');
 }
 const k6=process.env.K6_BIN||'C:\\Program Files\\k6\\k6.exe';
 if(process.argv.includes('--inspect')){
  const r=spawnSync(k6,['inspect','access-test.js'],{cwd:root,stdio:'inherit'});
  if(r.error||r.status!==0)throw new Error('Không inspect được script truy cập.');
  return;
 }
 if(!process.argv.includes('--run')){console.log('Chưa chạy; thêm --run và cấu hình lượt chạy được duyệt.');return;}
 const configPath=process.env.LUMINA_ACCESS_CONFIG;
 if(!configPath)throw new Error('Thiếu cấu hình lượt truy cập.');
 const c=JSON.parse(fs.readFileSync(path.resolve(root,configPath),'utf8'));
 const now=Date.now(),from=Date.parse(c.approvedWindowStart),to=Date.parse(c.approvedWindowEnd);
 if(!c.loadAllowed||c.environment==='prod'||!Number.isFinite(from)||!Number.isFinite(to)||now<from||now>=to)throw new Error('Cửa sổ chạy/quyền tải chưa hợp lệ.');
 const target=c.baseUrl.replace(/\/$/,'');
 if(process.env.LUMINA_TARGET_DU_KIEN!==target)throw new Error('Sai target dự kiến.');
 const env={...process.env};
 const accounts=parseAccounts(fs.readFileSync(path.join(root,'../../account.md'),'utf8'));
 if(!accounts.length)throw new Error('Thiếu tài khoản lấy token.');
 const key=fs.readFileSync(path.join(root,'login-public-key.pem'),'utf8');
 env.LUMINA_ACCESS_AUTHORIZATION=env.LUMINA_SHARED_AUTHORIZATION||
  await acquireSharedAuthorization(target,accounts[0].email,encryptPassword(accounts[0].password,key),c.requestTimeoutSeconds);
 delete env.LUMINA_SHARED_AUTHORIZATION;
 env.RUN_ID=process.env.RUN_ID||'access-'+new Date().toISOString().replace(/[^0-9]/g,'')+'-'+crypto.randomBytes(3).toString('hex');
 if(!/^[A-Za-z0-9_-]{1,80}$/.test(env.RUN_ID))throw new Error('RUN_ID không hợp lệ.');
 const dir=path.join(root,'reports'),logPath=path.join(dir,env.RUN_ID+'-events.log'),rawPath=path.join(dir,env.RUN_ID+'-raw.json');
 if([logPath,rawPath,path.join(dir,env.RUN_ID+'.json')].some(p=>fs.existsSync(p)))throw new Error('RUN_ID đã tồn tại.');
 const fd=fs.openSync(logPath,'wx');
 console.log(JSON.stringify({runId:env.RUN_ID,target,vus:c.vus,scope:'GET_ONLY',sharedToken:true}));
 const child=spawn(k6,['run','--quiet','--out','json='+rawPath,'access-test.js'],{cwd:root,env,stdio:['inherit','pipe','pipe']});
 child.stdout.on('data',b=>{process.stdout.write(b);fs.writeSync(fd,b);});
 child.stderr.on('data',b=>{process.stderr.write(b);fs.writeSync(fd,b);});
 let closed=false;const close=()=>{if(!closed){fs.closeSync(fd);closed=true;}};
 child.on('error',()=>{close();console.error('Không khởi động được k6.');process.exitCode=1;});
 child.on('exit',code=>{close();process.exitCode=code===0?0:1;});
})().catch(e=>{console.error(e.message);process.exitCode=1;});
