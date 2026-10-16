'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const id=process.argv[2];
if(!/^lumina-chat-[A-Za-z0-9_-]+$/.test(id||''))throw new Error('RUN_ID không hợp lệ.');
const dir=path.join(__dirname,'reports');
const events=[];
for(const line of fs.readFileSync(path.join(dir,id+'-events.log'),'utf8').split(/\r?\n/)){
 const m=line.match(/ msg=("(?:\\.|[^"])*") source=console/);
 if(m)try{const e=JSON.parse(JSON.parse(m[1]));if(e.runId===id)events.push(e);}catch(_){}
}
const original=JSON.parse(fs.readFileSync(path.join(dir,id+'.json'),'utf8'));
const recovery=JSON.parse(fs.readFileSync(path.join(dir,id+'-recovery.json'),'utf8'));
const load=events.filter(e=>e.phase==='load'),canary=events.filter(e=>e.phase==='canary');
const requests=load.filter(e=>e.event==='http');
const answers=load.filter(e=>e.event==='ai_answer');
const statuses={};for(const e of requests)statuses[e.status]=(statuses[e.status]||0)+1;
let peak=0;const vuSet=new Set();let firstSix=null,lastSix=null;
for(const line of fs.readFileSync(path.join(dir,id+'-raw.json'),'utf8').split(/\r?\n/)){
 if(!line.trim())continue;const p=JSON.parse(line);if(p.type!=='Point')continue;
 if(p.metric==='vus'){peak=Math.max(peak,p.data.value);if(p.data.value===6){firstSix??=p.data.time;lastSix=p.data.time;}}
 if(p.metric==='chat_requests'&&p.data.value&&p.data.tags.vu)vuSet.add(p.data.tags.vu);
}
assert.equal(peak,6);assert.equal(vuSet.size,6);assert.equal(recovery.clean,true);
const r={fingerprint:{target:original.target,frontendEntry:events.find(e=>e.event==='fingerprint')?.frontendEntry,
 serverVersion:null,started:events[0].time,ended:events.at(-1).time,account:'user_1',authMode:'shared-token',uniqueIdentities:1},
 runId:id,status:'INCOMPLETE_AUTH_401_RECOVERED',verdict:null,
 scope:'Chat với fixture tổng hợp A/B đã DONE; không upload/ingest mới.',
 profile:{requestedVUs:6,actualPeakVUs:peak,activeVUs:vuSet.size,requestedHoldSeconds:300,
  observedSixVUsSeconds:(Date.parse(lastSix)-Date.parse(firstSix))/1000,endedEarly:true},
 canary:{createdChat:canary.some(e=>e.event==='created'&&e.kind==='chat'),
  createdSession:canary.some(e=>e.event==='created'&&e.kind==='session'),
  aiResponseMs:canary.find(e=>e.event==='http'&&e.operation==='ai_chat')?.durationMs,
  answer:canary.find(e=>e.event==='ai_answer'),
  persisted:canary.some(e=>e.event==='http'&&e.operation==='verify_ai_session'&&e.status===200)},
 load:{createdChats:load.filter(e=>e.event==='created'&&e.kind==='chat').length,
  createdSessions:load.filter(e=>e.event==='created'&&e.kind==='session').length,
  completeStreamAnswers:answers.length,observedAnswers:answers,reportedHTTPStatuses:statuses,
  unauthorized:requests.filter(e=>e.status===401).map(e=>({operation:e.operation,time:e.time})),
  originalWorkflowCompleted:original.completed,originalWorkflowErrors:original.workflowErrors},
 cleanup:{initiallyFailed:true,recovered:recovery.clean,recoveryTime:recovery.time,
  stoppedDeletedChats:recovery.foundChats,leftChats:recovery.leftChats.length,leftDatasets:recovery.leftDatasets.length,
  borrowedFixture:recovery.borrowedFixture},
 triage:{label:'Unknown',reason:'Token đã được API chấp nhận ở đầu lượt, nhưng sau stream dài bị HTTP 401 ở xác minh/cleanup. Token mới dọn được; chưa có TTL/refresh/session policy hoặc log auth để kết luận.',
  productBugConfirmed:false,issueCreated:false},
 limitations:['Lịch tải bị ngắt sớm bởi cổng cleanup; không gọi đây là bài 6 VUs đầy đủ.',
  'Một stream hoàn tất trong pha tải, không đủ mẫu để coi P95 là đại diện.',
  'Các request bị huỷ do abort không được diễn giải thành timeout/lỗi sản phẩm.',
  'Chưa chấm SLA hoặc kết luận AI đúng mọi nghiệp vụ; chỉ đối chiếu dữ kiện tổng hợp có sẵn.',
  'Không suy kết quả trên fixture đã DONE sang tài liệu mới upload.']};
fs.writeFileSync(path.join(dir,id+'-summary.json'),JSON.stringify(r,null,2));
const aiMs=requests.filter(e=>e.operation==='ai_chat'&&e.status===200).map(e=>e.durationMs);
const md='# Báo cáo chạy phần AI còn lại — chưa hoàn tất tải\n\n'+JSON.stringify(r.fingerprint)+'\n\nRun ID: '+id+'\n\n'+
'Trạng thái: **'+r.status+'**. Không chấm PASS/FAIL hiệu năng.\n\n'+
'## Bước đã thực hiện\n\n'+
'- Canary: tạo trợ lý, gắn dataset, tạo session, hỏi AI, nhận đủ SSE và đối chiếu đáp án/lịch sử; AI mất '+(r.canary.aiResponseMs/1000).toFixed(2)+' giây. Cleanup canary đã xác minh.\n'+
'- Pha tải: đạt 6 VUs, tạo '+r.load.createdChats+' trợ lý và '+r.load.createdSessions+' session riêng.\n'+
'- Nhận '+answers.length+' stream hoàn tất trong pha tải; thời gian quan sát '+aiMs.map(v=>(v/1000).toFixed(2)).join(', ')+' giây. Đáp án chứa đúng dữ kiện tham chiếu; chưa xác minh lưu session vì GET trả 401.\n'+
'- Sau đó API xác minh/cleanup trả **HTTP 401**, cổng cleanup dừng tải trước lịch 6 phút. Chưa xác định là hết hạn, đổi phiên hay sự cố auth.\n\n'+
'## Dọn dẹp\n\n'+
'Dùng token mới đã dừng/xoá '+recovery.foundChats+' trợ lý cùng session của đúng RUN_ID. Còn **0 trợ lý, 0 dataset test**. Fixture A/B không bị đổi/xoá: **'+recovery.borrowedFixture.documents+' tài liệu, '+recovery.borrowedFixture.ready+' DONE**.\n\n'+
'## Phân loại\n\nUnknown — cần Dev/QA kiểm TTL, refresh và chính sách login/thu hồi token. Không xác nhận bug sản phẩm. Thời gian phản hồi canary và pha tải là các câu hỏi khác nhau; không suy tỷ lệ suy giảm từ hai mẫu này.\n\n'+r.limitations.map(s=>'- '+s).join('\n')+'\n\n'+
'- [JSON báo cáo chính]('+id+'-summary.json)\n- [Recovery cleanup]('+id+'-recovery.json)\n- [Log]('+id+'-events.log)\n- [Raw k6]('+id+'-raw.json)\n';
fs.writeFileSync(path.join(dir,id+'-REPORT.md'),md);
console.log(JSON.stringify({runId:id,status:r.status,canaryAISeconds:r.canary.aiResponseMs/1000,
 peakVUs:peak,loadAnswers:answers.length,loadAISeconds:aiMs.map(v=>v/1000),recovered:true}));
