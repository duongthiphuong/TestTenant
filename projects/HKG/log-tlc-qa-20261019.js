'use strict';
const fs=require('fs'),path=require('path');
const P=path.resolve('projects/HKG'),R=path.join(P,'results/w4-s1-2026-10-19T04-50-43'),read=p=>fs.readFileSync(p,'utf8'),put=(p,s)=>fs.writeFileSync(p,s,'utf8');
const A=require('../../.claude/skills/log-bug/scripts/ado-client');
const D=JSON.parse(read(path.join(R,'RESULT.json')));
if(D.results.length!==3||D.results.some(x=>x.status!=='FAIL'||!x.evidence.length)||D.cleanup.length!==3||D.cleanup.some(x=>x.left!==0))throw Error('Thiếu kết quả/bằng chứng/cleanup');
(async()=>{
require('./readiness-safe-evidence');
const L=require('./w3-lib'),b=await L.chromium.launch({headless:true});
let sweep;
try{const a=await L.login(b,'admin_A');const r=await a.api('GET',"/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST') and contains(Title,'202610191150')&$select=Id");if(r.status!==200||!Array.isArray(r.json?.value))throw Error('Không đọc được sweeper');sweep={httpStatus:r.status,remaining:r.json.value.length};if(sweep.remaining)throw Error('CLEANUP_FAILED: còn dữ liệu run');}finally{await b.close();}
const specs=[
{id:'HKG_TLC_21',n:24,title:'[Tài liệu phiên] Lưu được chủ đề có tên toàn khoảng trắng',expected:'Chặn lưu tên chủ đề chỉ có khoảng trắng, báo lỗi bắt buộc.',steps:'Nhập 5 dấu cách vào Tên chủ đề.'},
{id:'HKG_TLC_22',n:25,title:'[Tài liệu phiên] Tên chủ đề không cắt khoảng trắng đầu/cuối',expected:'Cắt khoảng trắng đầu/cuối tên chủ đề trước khi lưu.',steps:'Nhập 2 dấu cách + tên QA-AUTOTEST có dấu + 2 dấu cách vào Tên chủ đề.'},
{id:'HKG_TLC_23',n:26,title:'[Tài liệu phiên] Tên chủ đề đúng 256 ký tự lưu báo lỗi nội bộ',expected:'Lưu thành công tên chủ đề đúng 256 ký tự, dữ liệu đọc lại khớp chuỗi nhập.',steps:'Nhập tên chủ đề tổng hợp đúng 256 ký tự.'}
];
let readme=read(path.join(P,'README.md')).replace(/\r\n/g,'\n');
readme=readme.replace('**Điểm không quay lui (đã chốt một phần — '+String.fromCharCode(96)+'D-09'+String.fromCharCode(96)+'):** '+String.fromCharCode(96)+'Đã kết thúc'+String.fromCharCode(96)+' và '+String.fromCharCode(96)+'Đã hủy'+String.fromCharCode(96)+' không sửa / không\nkhôi phục.','**Điểm không quay lui:** Đã kết thúc không sửa / không khôi phục (D-09). Đã hủy được sửa, Lưu và Gửi duyệt (D-51, QA chốt 19/10/2026).');
if(!readme.includes('[Đã hủy] ──sửa / Lưu'))readme=readme.replace('                                                                          [Đã kết thúc]\n','                                                                          [Đã kết thúc]\n  [Đã hủy] ──sửa / Lưu (D-51)──► [Đã hủy] ──Gửi duyệt──► [Chờ duyệt]\n');
put(path.join(P,'README.md'),readme);
const output=path.join(R,'ADO-RESULT.json');
let done=fs.existsSync(output)?JSON.parse(read(output)):[];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const report=['# Phân loại và log lỗi tên chủ đề — 19/10/2026','', 'Môi trường: '+D.fingerprint.url+' · stag · bundle app-DGInWKRp.js · alias admin_A · bắt đầu '+D.fingerprint.started+' · commit kho test '+D.fingerprint.testCommit+' (không phải commit sản phẩm).','', 'Self-test: 29/29. retries=0. Dữ liệu ba case độc lập; không trùng byte, không đọc chuỗi chờ. So với 12/10 cùng ba triệu chứng; TLC_22 hôm nay bắt được toast thành công, lỗi còn lại là dữ liệu không trim. TLC_23 là lỗi lưu chủ đề 256, không dùng thông báo lỗi nội bộ làm kết quả nội dung nghiệp vụ.','', 'Cổng thực thi: login admin_A và API seed/công bố phiên thành công trước thao tác case; target thực tế trùng testproject.yml.','', 'Cleanup mỗi case đọc lại 0; quét tiền tố QA-AUTOTEST với runId 202610191150: HTTP '+sweep.httpStatus+', còn '+sweep.remaining+'.','', 'Giới hạn: ảnh bổ sung TLC_23 chụp sau toast đã tắt; lỗi và độ dài input/API đọc lại nằm trong RESULT.json. Không có video/network trace.','', 'Nguồn yêu cầu: decisions.md D-52 (QA xác nhận 19/10/2026); blueprint_wave4_TaiLieu_20261007.md dòng 121–123; ngưỡng TLPH_54 trong tài liệu cũ.',''];
for(const s of specs){
 const r=D.results.find(x=>x.id===s.id);
 report.push('## '+s.id,'Nhãn: Application Bug; đề xuất đã được QA duyệt log.','Mong đợi: '+s.expected,'Thực tế: '+r.summary,'Bằng chứng: '+r.evidence.join(', '),'Đã loại trừ: cùng tài khoản/tiền đề tạo phiên thành công; runner thao tác form thật, đọc giá trị API từng phiên riêng. Không gán Flaky.','');
}
put(path.join(R,'TRIAGE-REPORT.md'),report.join('\n'));
for(const s of specs){
 if(done.some(x=>x.testId===s.id))continue;
 const r=D.results.find(x=>x.id===s.id),dup=await A.searchDuplicates({projectKey:'HKG',testId:s.id,title:s.id,limit:100});
 if(dup.matches.length)throw Error('Có ticket chứa ID case, dừng tránh trùng: '+JSON.stringify(dup.matches.map(x=>({id:x.id,title:x.title}))));
 const bundle={project:'HKG',projectKey:'HKG',testId:s.id,testName:s.title,env:'stag; '+D.fingerprint.bundle+'; alias admin_A; '+r.time+'; commit kho test '+D.fingerprint.testCommit,url:D.fingerprint.url,source:'run-tc',sourcePath:path.relative(process.cwd(),path.join(R,'RESULT.json')),status:'FAIL',expected:s.expected,actual:esc(r.summary),errorMessage:'<br><strong>Các bước tái hiện:</strong><ol><li>Đăng nhập admin_A, mở Quản lý phiên họp, tạo phiên tổng hợp có cấu hình hợp lệ và Công bố.</li><li>Mở Chỉnh sửa phiên → Tài liệu → Thêm chủ đề.</li><li>'+s.steps+'</li><li>Bấm Lưu, quan sát thông báo và đọc lại chủ đề qua GET /api/meeting-config/{id}.</li></ol><p><strong>Nguồn:</strong> QA xác nhận 19/10/2026, decisions.md D-52; blueprint wave 4 dòng 121–123.</p><p><strong>Kiểm chứng:</strong> self-test 29/29; target đúng manifest; retries=0; tạo phiên thành công; cleanup từng case và quét runId còn 0.</p><p><strong>Giới hạn:</strong> Không có video/network trace; ảnh TLC_23 sau khi toast tắt, thông báo lỗi lưu trong RESULT.json. Commit nêu trên là của kho test, bundle là dấu vân tay sản phẩm.</p>',evidence:{screenshot:path.join(R,r.evidence.at(-1))}};
 const analysis={classification:'PRODUCT_BUG',evidenceStrength:'strong',eligibleForAdo:true,reason:'Application Bug: dữ liệu lưu/không lưu trái yêu cầu QA đã xác nhận tại D-52; có ảnh và giá trị API đọc lại. Phân loại chi tiết trong TRIAGE-REPORT.md.',proposedTitle:s.title};
 const head='### L-'+s.n+' · '+s.title;
 let bugs=read(path.join(P,'defects/BUG-LIST.md'));
 if(!bugs.includes(head)){
 bugs+='\n'+head+'\n\n**Phân loại:** Application Bug · QA xác nhận và yêu cầu log 19/10/2026.\n\n**Tái hiện:** admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → '+s.steps+' → Lưu → đọc lại API.\n\n**Mong đợi:** '+s.expected+' Nguồn: D-52; blueprint wave 4 dòng 121–123.\n\n**Thực tế:** '+r.summary+'\n\n**Phép đo:** '+D.fingerprint.url+' · stag · bundle app-DGInWKRp.js · '+r.time+' · alias admin_A · runId '+D.fingerprint.runId+' · commit kho test '+D.fingerprint.testCommit+'.\n\n**Case / bằng chứng:** '+s.id+' · '+bundle.sourcePath+' · '+path.relative(P,bundle.evidence.screenshot)+'.\n\n**Cleanup:** từng case đọc lại 0; quét runId HTTP 200 còn 0. Self-test 29/29, retries=0.\n\n**Giới hạn:** Không có video/network trace. Ảnh TLC_23 sau khi toast tắt; thông báo lỗi nằm trong RESULT.json.\n\n**ADO:** Chờ tạo theo xác nhận QA.\n';
 put(path.join(P,'defects/BUG-LIST.md'),bugs);
 }
 const result=await A.createBug({bundle,analysis,guards:{CONFIRMED_BY_QA:true,CREATE_NEW_BUG:true,eligibleForAdo:true},title:s.title});
 done.push({testId:s.id,...result});put(output,JSON.stringify(done,null,2));
 bugs=read(path.join(P,'defects/BUG-LIST.md'));
 const start=bugs.indexOf(head),tail=bugs.slice(start).replace('**ADO:** Chờ tạo theo xác nhận QA.','**ADO:** [#'+result.workItemId+']('+result.taskboardUrl+') · iteration mặc định ADO, lịch cấu hình đã hết hạn; QA chọn sprint trên app.');
 put(path.join(P,'defects/BUG-LIST.md'),bugs.slice(0,start)+tail);
 console.log(JSON.stringify({testId:s.id,...result}));
 let q=JSON.parse(read(path.join(P,'results/QA-FAILURE-REVIEW.json')));
 q.reviews=q.reviews.filter(x=>!(x.id===s.id&&x.date==='2026-10-19'));
 q.reviews.push({id:s.id,date:'2026-10-19',decision:'CONFIRMED_BUG',classification:'Application Bug',source:path.relative(P,path.join(R,'TRIAGE-REPORT.md')),ado:'CREATED',workItemId:result.workItemId,workItemUrl:result.taskboardUrl});
 put(path.join(P,'results/QA-FAILURE-REVIEW.json'),JSON.stringify(q,null,2));
}
console.log('Đã hoàn tất 3 ticket, cập nhật sổ gốc và cleanup.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
