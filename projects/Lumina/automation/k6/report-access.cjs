'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const id=process.argv[2];
if(!/^access-[A-Za-z0-9_-]+$/.test(id||''))throw new Error('RUN_ID không hợp lệ.');
const dir=path.join(__dirname,'reports');
const summary=JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8'));
let requests=0,failed=0,peak=0,firstSix=null,lastSix=null;
const vus=new Set(),statuses={};
for(const line of fs.readFileSync(path.join(dir,id+'-raw.json'),'utf8').split(/\r?\n/)){
 if(!line.trim())continue;const p=JSON.parse(line);
 if(p.type!=='Point')continue;
 if(p.metric==='access_requests'&&p.data.value){
  requests+=p.data.value;
  if(p.data.tags.vu)vus.add(p.data.tags.vu);
  statuses[p.data.tags.status]=(statuses[p.data.tags.status]||0)+p.data.value;
 }
 if(p.metric==='access_failed')failed+=p.data.value;
 if(p.metric==='vus'){
  peak=Math.max(peak,p.data.value);
  if(p.data.value===6){if(firstSix===null)firstSix=p.data.time;lastSix=p.data.time;}
 }
}
assert.equal(requests,summary.requests,'Counter request không khớp raw JSON.');
assert.equal(failed,summary.failed,'Counter lỗi không khớp raw JSON.');
if(requests>0){assert.equal(peak,6,'Chưa đạt 6 VUs.');assert.equal(vus.size,6,'Chưa có request từ đủ 6 VUs.');}
summary.executionEvidence={
 rawCountersMatch:true,actualPeakVUs:peak,activeVUAliases:[...vus].sort().map(v=>'vu_'+v),
 firstSixVUs:firstSix,lastSixVUs:lastSix,
 sixVUsObservedSeconds:firstSix&&lastSix?(Date.parse(lastSix)-Date.parse(firstSix))/1000:null,
 allHTTPStatuses:statuses
};
fs.writeFileSync(path.join(dir,id+'-summary.json'),JSON.stringify(summary,null,2));
const fmt=v=>typeof v==='number'?v.toFixed(2):'—';
const table=summary.byRoute.map(r=>'| '+r.name+' | '+r.requests+' | '+r.failed+' | '+fmt(r.durationMs&&r.durationMs['p(95)'])+' |').join('\n');
const text='# Báo cáo truy cập đồng thời Lumina\n\n'+
'URL: '+summary.fingerprint.target+' · Frontend: '+summary.fingerprint.frontendEntry+' · Backend version: chưa biết.\n\n'+
'Thời điểm pha tải: '+summary.fingerprint.started+' → '+summary.fingerprint.ended+' · Token dùng chung của user_1.\n\n'+
'Run ID: '+id+' · Trạng thái: '+summary.status+' · Chưa chấm SLA.\n\n'+
'- Đỉnh thực tế: '+peak+' VUs; có request từ đủ '+vus.size+' VUs. Chuỗi quan sát 6 VUs: '+fmt(summary.executionEvidence.sixVUsObservedSeconds)+' giây.\n'+
'- Request: '+requests+'; thành công: '+summary.successful+'; lỗi: '+failed+'; tỷ lệ lỗi: '+fmt(summary.errorRate*100)+'%.\n'+
'- RPS: '+fmt(summary.rps)+'; P95 tổng: '+fmt(summary.durationMs&&summary.durationMs['p(95)'])+' ms; timeout: '+summary.timeouts+'.\n'+
'- Mã HTTP: '+JSON.stringify(statuses)+'.\n\n'+
'| Route | Request | Lỗi | P95 (ms) |\n|---|---:|---:|---:|\n'+table+'\n\n'+
'## Phạm vi kết luận\n\n'+summary.limitations.map(s=>'- '+s).join('\n')+
'\n\nKhông tạo dataset, trợ lý, session hoặc tài liệu; không cần cleanup dữ liệu. Login lấy token nằm ngoài workload HTTP GET.\n\n'+
'Đã đối chiếu counter với raw JSON. Số liệu này thuộc bài truy cập, tách biệt hoàn toàn với canary ingest bị chặn trước đó.\n\n'+
'- [JSON báo cáo]('+id+'-summary.json)\n- [Raw metrics]('+id+'-raw.json)\n- [Log]('+id+'-events.log)\n';
fs.writeFileSync(path.join(dir,id+'-REPORT.md'),text);
console.log(JSON.stringify({id,requests,failed,peak,activeVUs:vus.size,p95Ms:summary.durationMs&&summary.durationMs['p(95)'],rps:summary.rps,timeouts:summary.timeouts,statuses}));
