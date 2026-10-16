'use strict';
const fs=require('node:fs'),path=require('node:path');
const {parseAccounts,encryptPassword,acquireSharedAuthorization}=require('./run.cjs');
const runId=process.argv[2];
if(!/^lumina-[A-Za-z0-9_-]+$/.test(runId||''))throw new Error('Cần RUN_ID hợp lệ.');
const base='https://lumina.qctechnology.vn',prefix='QA-AUTOTEST-K6-'+runId+'-';
(async()=>{
 const accounts=parseAccounts(fs.readFileSync(path.join(__dirname,'../../account.md'),'utf8'));
 const key=fs.readFileSync(path.join(__dirname,'login-public-key.pem'),'utf8');
 const token=await acquireSharedAuthorization(base,accounts[0].email,encryptPassword(accounts[0].password,key),60);
 const requests=[];
 async function list(kind){
  const rows=[];
  for(let page=1;page<=1000;page++){
   const r=await fetch(base+'/api/v1/'+kind+'?page='+page+'&page_size=100',{
    headers:{Authorization:token},redirect:'error',signal:AbortSignal.timeout(60000)});
   const b=await r.json();
   requests.push({kind,page,httpStatus:r.status,code:b.code});
   if(!r.ok||b.code!==0)throw new Error('Không đọc được danh sách '+kind);
   const items=kind==='chats'&&b.data&&!Array.isArray(b.data)?b.data.chats:b.data;
   if(!Array.isArray(items))throw new Error('Danh sách không đúng contract.');
   rows.push(...items);
   const total=typeof b.total==='number'?b.total:b.data&&typeof b.data.total==='number'?b.data.total:null;
   if(total!==null?rows.length>=total:items.length<100)return rows;
   if(!items.length)throw new Error('Phân trang không nhất quán.');
  }
  throw new Error('Vượt giới hạn phân trang.');
 }
 const datasets=await list('datasets'),chats=await list('chats');
 const own=rows=>rows.filter(x=>typeof x.name==='string'&&x.name.startsWith(prefix)).map(x=>({id:x.id,name:x.name}));
 const report={target:base,runId,account:'user_1',time:new Date().toISOString(),
  datasets:own(datasets),chats:own(chats),requests};
 report.clean=report.datasets.length===0&&report.chats.length===0;
 fs.writeFileSync(path.join(__dirname,'reports',runId+'-cleanup.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({runId,clean:report.clean,leftDatasets:report.datasets.length,leftChats:report.chats.length}));
 if(!report.clean)process.exitCode=1;
})().catch(()=>{console.error('Chưa xác minh được cleanup độc lập; không kết luận sạch.');process.exitCode=1;});
