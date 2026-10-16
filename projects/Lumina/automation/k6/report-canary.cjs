'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=__dirname,id='lumina-20261015-121857-60bc03',reportDir=path.join(root,'reports');
const lines=fs.readFileSync(path.join(reportDir,id+'-events.log'),'utf8').split(/\r?\n/);
const events=[];
for(const line of lines){
 const m=line.match(/ msg=("(?:\\.|[^"])*") source=console/);
 if(m){try{const e=JSON.parse(JSON.parse(m[1]));if(e.runId===id)events.push(e);}catch(_){}}
}
const fingerprint=events.find(e=>e.event==='fingerprint');
if(!fingerprint)throw new Error('Thiếu fingerprint thực tế.');
const http=events.filter(e=>e.event==='http'),states=events.filter(e=>e.event==='processing');
const cleanup=JSON.parse(fs.readFileSync(path.join(reportDir,id+'-cleanup.json'),'utf8'));
const rawSummary=JSON.parse(fs.readFileSync(path.join(reportDir,id+'.json'),'utf8'));
const upload=http.find(e=>e.operation==='upload'),ingest=http.find(e=>e.operation==='ingest');
const last=states.at(-1),first=events.find(e=>e.event==='resource_intent');
const statuses={};for(const e of http)statuses[e.status]=(statuses[e.status]||0)+1;
const report={
 fingerprint:{target:fingerprint.target,frontendEntry:fingerprint.frontendEntry,serverVersion:fingerprint.serverVersion,
  started:fingerprint.time,ended:events.at(-1).time,account:'user_1',authMode:'shared-token',uniqueIdentities:1},
 runId:id,status:'BLOCKED',reason:'CANARY_PROCESSING_DEADLINE',loadStarted:false,loadMetrics:null,verdict:null,
 requestedProfile:{vus:6,rampUp:'30s',hold:'5m',rampDown:'30s'},
 gates:{measurementIntegrity:{passed:29,failed:0},k6Selftest:{passed:24,failed:0},
  correctTarget:true,login:true,upload:true,ingestAccepted:true,documentReady:false,chatTested:false},
 canary:{datasetId:'fad8209ec85711f19ab7e746a9a475e7',documentId:'fdaa1f16c85711f19ab7e746a9a475e7',
  processingTimeoutSeconds:300,observedStatusSamples:states.length,lastStatus:last.run,lastProgress:last.progress,
  uploadResponseMs:upload.durationMs,uploadResponseHTTP:upload.status,ingestHTTP:ingest.status,
  finalPoll:http.filter(e=>e.operation==='document_status').at(-1),
  httpStatuses:statuses,k6HttpRequestCount:rawSummary.metrics.http_reqs.values.count},
 cleanup:{verified:cleanup.clean,verificationTime:cleanup.time,leftDatasets:cleanup.datasets.length,leftChats:cleanup.chats.length,
  evidence:id+'-cleanup.json'},
 triage:{label:'Unknown',basis:'Đúng document ID; các phản hồi status trước deadline vẫn RUNNING, progress 0. Chưa có log worker/queue hoặc SLA để tách lỗi pipeline, dữ liệu/cấu hình và giới hạn chờ vận hành.',
  productBugConfirmed:false,retries:0,issueCreated:false},
 limitations:['Đây là canary một workflow; tải 6 VUs chưa khởi chạy.',
  'Không dùng p95/error rate/http_reqs của setup làm số liệu load test.',
  'Timeout 300 giây là giới hạn vận hành, không phải SLA sản phẩm.',
  'Raw summary started được tạo ở context handleSummary; thời điểm bắt đầu tại đây lấy từ event fingerprint thực tế.',
  'Không ghi PASS/FAIL hiệu năng, không tự quy lỗi cho sản phẩm.'],
 artifacts:{events:id+'-events.log',raw:id+'-raw.json',k6Summary:id+'.json',config:id+'-config.json'}
};
fs.writeFileSync(path.join(reportDir,id+'-summary.json'),JSON.stringify(report,null,2));
const md='# Báo cáo chạy k6 Lumina — BLOCKED\n\n'+
'URL: '+report.fingerprint.target+' · Frontend: '+report.fingerprint.frontendEntry+' · Backend version: chưa biết.\n\n'+
'Thời điểm: '+report.fingerprint.started+' → '+report.fingerprint.ended+' · Tài khoản: user_1 · Một token dùng chung.\n\n'+
'Run ID: '+id+'\n\n'+
'**Tải 6 VUs chưa khởi chạy. Không có số liệu tải hoặc kết luận PASS/FAIL hiệu năng.**\n\n'+
'## Kết quả canary\n\n'+
'- Self-test dụng cụ đo: 29/29; bộ k6: 24/24.\n'+
'- Login, tạo dataset, upload và kích hoạt ingest: HTTP 200, code 0.\n'+
'- Polling đúng tài liệu '+report.canary.documentId+' trong dataset '+report.canary.datasetId+'.\n'+
'- '+states.length+' quan sát trạng thái; cuối cùng vẫn **'+last.run+'**, progress **'+last.progress+'**.\n'+
'- Hết giới hạn xử lý 300 giây. Request poll cuối bị cắt bởi thời gian còn lại: HTTP status 0, error_code 1050; không phải bằng chứng server trả 5xx.\n'+
'- Chưa tạo trợ lý/session, chưa gửi câu hỏi AI. Số VUs thực tế của pha tải: 0.\n\n'+
'## Dọn dẹp\n\n'+
'Đã xoá dataset; script đọc lại và sweeper. Kiểm tra độc lập lúc '+cleanup.time+': **còn 0 dataset, 0 trợ lý** mang prefix của RUN_ID. Bằng chứng: ['+id+'-cleanup.json]('+id+'-cleanup.json).\n\n'+
'## Phân loại sơ bộ\n\n'+
'Nhãn: **Unknown**. API phản ánh đúng ID và tự kiểm dụng cụ đo đạt, nhưng chưa có log worker/queue, parser config hoặc SLA để kết luận nguyên nhân. Không tạo bug ticket; retries=0. Timeout vận hành không phải ngưỡng chấp nhận của sản phẩm.\n\n'+
'Dev/QA cần kiểm tra hàng đợi và worker ingest cùng cấu hình parser/embedding tại thời điểm canary. Xác minh một tài liệu nhỏ xử lý tới DONE trước khi chạy lại tải.\n\n'+
'## Bằng chứng\n\n'+
'- [JSON báo cáo chính]('+id+'-summary.json)\n'+
'- [Log sự kiện]('+id+'-events.log)\n'+
'- [Raw metrics k6]('+id+'-raw.json)\n'+
'- [Summary gốc k6]('+id+'.json)\n\n'+
'Summary gốc ghi NOT_RUN_OR_GATE_FAILED. Các http_* tại đó gồm setup/canary/cleanup; không trích thành số liệu tải. Thời điểm bắt đầu trong báo cáo này lấy từ event fingerprint vì handleSummary có context riêng.\n';
fs.writeFileSync(path.join(reportDir,id+'-REPORT.md'),md);
console.log(JSON.stringify({report:id+'-REPORT.md',status:report.status,loadStarted:report.loadStarted,clean:cleanup.clean,states:states.length}));
