'use strict';
const fs=require('fs'),path=require('path');
const P=path.resolve('projects/HKG'),R=path.join(P,'results/w4-s1-2026-10-19T04-50-43'),read=p=>fs.readFileSync(p,'utf8'),put=(p,s)=>fs.writeFileSync(p,s,'utf8');
const A=require('../../.claude/skills/log-bug/scripts/ado-client');
const D=JSON.parse(read(path.join(R,'RESULT.json')));
if(D.results.length!==3||D.results.some(x=>x.status!=='FAIL'||!x.evidence.length)||D.cleanup.length!==3||D.cleanup.some(x=>x.left!==0))throw Error('Thiếu kết quả/bằng chứng/cleanup');
const specs=[
{id:'HKG_TLC_21',n:24,title:'[Tài liệu phiên] Lưu được chủ đề có tên toàn khoảng trắng',expected:'Chặn lưu tên chủ đề chỉ có khoảng trắng, báo lỗi bắt buộc.',steps:'Nhập 5 dấu cách vào Tên chủ đề.'},
{id:'HKG_TLC_22',n:25,title:'[Tài liệu phiên] Tên chủ đề không cắt khoảng trắng đầu/cuối',expected:'Cắt khoảng trắng đầu/cuối tên chủ đề trước khi lưu.',steps:'Nhập 2 dấu cách + tên QA-AUTOTEST có dấu + 2 dấu cách vào Tên chủ đề.'},
{id:'HKG_TLC_23',n:26,title:'[Tài liệu phiên] Tên chủ đề đúng 256 ký tự lưu báo lỗi nội bộ',expected:'Lưu thành công tên chủ đề đúng 256 ký tự, dữ liệu đọc lại khớp chuỗi nhập.',steps:'Nhập tên chủ đề tổng hợp đúng 256 ký tự.'}
];

const rows=[];
for(const s of specs){
 const r=D.results.find(x=>x.id===s.id);
 const bundle={project:'HKG',projectKey:'HKG',testId:s.id,testName:s.title,env:'stag · '+D.fingerprint.bundle+' · alias admin_A · '+r.time+' · commit kho test '+D.fingerprint.testCommit,url:D.fingerprint.url,source:'run-tc',sourcePath:path.relative(process.cwd(),path.join(R,'RESULT.json')),status:'FAIL',expected:s.expected,actual:r.summary,errorMessage:'<p><strong>Các bước:</strong> Đăng nhập admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → '+s.steps+' → Lưu → đối chiếu GET /api/meeting-config/{id}.</p><p>Nguồn: QA xác nhận 19/10/2026, D-52; blueprint wave 4 dòng 121–123. Self-test 29/29, retries=0. Dọn mỗi case đọc lại 0; quét runId HTTP 200 còn 0. Không có video/network trace. Ảnh TLC_23 sau khi toast tắt, thông báo lỗi trong RESULT.json. Commit kho test không phải commit sản phẩm.</p>',evidence:{screenshot:path.join(R,r.evidence.at(-1))}};
 const analysis={classification:'PRODUCT_BUG',evidenceStrength:'strong',eligibleForAdo:true,reason:'Dữ liệu lưu/không lưu trái yêu cầu D-52 đã được QA xác nhận; có ảnh và kết quả đọc API riêng từng phiên. Phân loại Application Bug; xem TRIAGE-REPORT.md.',proposedTitle:s.title};
 rows.push({n:s.n,bundle,analysis,title:s.title});
 let bugs=read(path.join(P,'defects/BUG-LIST.md')),head='### L-'+s.n+' · '+s.title;
 if(!bugs.includes(head)){bugs+='\n'+head+'\n\n**Phân loại:** Application Bug · QA xác nhận log 19/10/2026.\n\n**Tái hiện:** admin_A → dựng phiên Công bố → Chỉnh sửa → Tài liệu → Thêm chủ đề → '+s.steps+' → Lưu → đọc lại API.\n\n**Mong đợi:** '+s.expected+' Nguồn: D-52, blueprint wave 4 dòng 121–123.\n\n**Thực tế:** '+r.summary+'\n\n**Phép đo:** '+bundle.env+' · '+bundle.url+' · runId '+D.fingerprint.runId+'.\n\n**Case / bằng chứng:** '+s.id+' · '+bundle.sourcePath+' · '+path.relative(P,bundle.evidence.screenshot)+'.\n\n**Kiểm chứng:** self-test 29/29, retries=0; cleanup mỗi case và quét runId còn 0. Không có video/network trace; ảnh TLC_23 sau toast tắt, lỗi lưu trong RESULT.json.\n\n**ADO:** Chờ tạo theo xác nhận QA.\n';put(path.join(P,'defects/BUG-LIST.md'),bugs);}
}
put(path.join(R,'ADO-BUNDLES.json'),JSON.stringify(rows,null,2));
console.log('Đã ghi 3 mục sổ gốc trước khi gọi ADO; bundle sẵn sàng.');
