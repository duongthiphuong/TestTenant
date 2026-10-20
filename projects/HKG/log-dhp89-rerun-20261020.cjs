'use strict';
const fs=require('fs'),path=require('path'),A=require('../../.claude/skills/log-bug/scripts/ado-client');
(async()=>{
const root=__dirname,out=path.join(__dirname,'results/qa-confirm-20261020');
const resultPath=path.join(root,'results/dhp89-direct-2026-10-20T06-17-04/RESULT.json');
const run=JSON.parse(fs.readFileSync(resultPath,'utf8')),r=run.results.find(x=>x.id==='HKG_DHP_89');
if(!r||r.status!=='FAIL'||r.checks.biDayKhoiPhong!==false||run.cleanup?.left!==0)throw Error('Bằng chứng DHP_89 không đạt điều kiện log');
const title='[Điều hành phiên] Xóa thành viên nhưng người đó vẫn ở phòng sau khi bị xóa khỏi phiên (HKG_DHP_89, tái hiện #5502)';
const dup=await A.searchDuplicates({projectKey:'HKG',testId:'HKG_DHP_89',title:'người tham dự không bị out khỏi phiên họp sau khi bị xóa khỏi danh sách tham dự',limit:100});
fs.writeFileSync(path.join(out,'HKG_DHP_89-DEDUPLICATION-RECHECK.json'),JSON.stringify(dup,null,2),'utf8');
const relevant=dup.matches.filter(x=>/không bị out khỏi phiên họp sau khi bị xóa khỏi danh sách tham dự/i.test(x.title));
// QA đã xem kết quả ADO: ticket #5502 là lỗi trùng và trạng thái Done; người dùng yêu cầu log lại tái hiện.
const bugList=path.join(root,'defects/BUG-LIST.md');let text=fs.readFileSync(bugList,'utf8');
const marker='**Hồ sơ:** HKG-QA-20261020-DHP_89-REPRO-01';
if(text.includes(marker))throw Error('Đã có mục BUG-LIST cho hồ sơ tái hiện DHP_89');
const max=Math.max(...[...text.matchAll(/^### L-(\d+)/gm)].map(m=>Number(m[1]))),lid='L-'+(max+1);
const expected='Sau khi Chủ trì xác nhận xóa thành viên khỏi phiên đang diễn ra, người đó bị đưa khỏi phòng ngay và không thể tiếp tục truy cập phiên; phiên cũng không còn trên lịch của người đó.';
const actual='Modal xác nhận đúng thành viên; POST /api/meeting-attendees trả HTTP 200; GET lại cấu hình xác nhận thành viên đã bị xóa; lịch trước/sau=true/false. Tuy nhiên tài khoản thanh_vien vẫn ở URL phòng có join=1 và không bị đưa ra; tài khoản ho_tro đối chứng vẫn ở phòng. Bằng chứng ghi checks.biDayKhoiPhong=false.';
const entry=`

### ${lid} · [Điều hành phiên] Xóa thành viên nhưng người đó vẫn ở phòng sau khi bị xóa khỏi phiên — tái hiện #5502

${marker} · QA yêu cầu log lại ngày 20/10/2026 vì #5502 đã Done nhưng lỗi tái hiện trở lại.

**Phân loại:** Application Bug (tái hiện sau ticket đã Done).

**Case:** HKG_DHP_89

**Tái hiện:** 1. Tạo phiên đang diễn ra với Chủ trì, Thành viên và Hỗ trợ. 2. Thành viên và Hỗ trợ cùng vào phòng. 3. Chủ trì mở quản lý thành phần, chọn Xóa ở dòng Thành viên và xác nhận đúng modal. 4. Đọc lại cấu hình thành phần, lịch cá nhân của Thành viên và trạng thái phòng của cả Thành viên lẫn Hỗ trợ.

**Mong đợi:** ${expected}

**Thực tế:** ${actual}

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · bundle app-DGInWKRp.js · 2026-10-20T06:17:04Z · alias admin_A, chu_tri, thanh_vien, ho_tro. Commit 96341f8 là commit kho test, không phải phiên bản sản phẩm.

**Nguồn / bằng chứng:** projects/HKG/results/dhp89-direct-2026-10-20T06-17-04/RESULT.json; ảnh HKG_DHP_89__xac-nhan.png, HKG_DHP_89__thanh-vien-sau-xoa.png, HKG_DHP_89__ho-tro-doi-chung.png. Cleanup đọc lại còn 0.

**Ticket liên quan:** [#5502](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Meeting%20Phase%201?workitem=5502) đã Done; QA xác nhận log ticket mới do lỗi tái hiện lại.

**ADO:** Đang tạo theo xác nhận QA.
`;
fs.writeFileSync(bugList,text+entry,'utf8');
const shot=path.join(root,'results/dhp89-direct-2026-10-20T06-17-04/evidence/HKG_DHP_89/HKG_DHP_89__thanh-vien-sau-xoa.png');
const bundle={project:'HKG',projectKey:'HKG',testId:'HKG_DHP_89',testName:title,status:'FAIL',env:'stag · https://hopkhonggiay.ddns.net · bundle app-DGInWKRp.js · 2026-10-20T06:17:04Z · alias admin_A, chu_tri, thanh_vien, ho_tro',url:'https://hopkhonggiay.ddns.net',timestamp:'2026-10-20T06:17:04Z',expected,actual,source:'run-tc',sourcePath:'projects/HKG/results/dhp89-direct-2026-10-20T06-17-04/RESULT.json',errorMessage:'<p><strong>Tái hiện:</strong> phiên đang diễn ra; Thành viên và Hỗ trợ vào phòng; Chủ trì xóa Thành viên qua modal xác nhận; kiểm tra API, lịch và phòng.</p><p>QA yêu cầu log lại vì ticket #5502 đã Done nhưng lỗi tái hiện ngày 20/10/2026.</p><p>Self-test 29/29; retries=0; cleanup đọc lại còn 0. Commit 96341f8 là commit kho test.</p>',evidence:{screenshot:shot}};
const created=await A.createBug({bundle,analysis:{classification:'PRODUCT_BUG',evidenceStrength:'strong',eligibleForAdo:true,reason:'D-66 yêu cầu thu hồi quyền vào phiên khi xóa thành viên. Lượt mới xác nhận xóa khỏi cấu hình và lịch nhưng tài khoản vẫn ở phòng. QA yêu cầu log lại vì ticket #5502 đã Done.'},guards:{CONFIRMED_BY_QA:true,CREATE_NEW_BUG:true,eligibleForAdo:true},title,iterationPath:'eCabinet\\Features\\Sprint 34-2026 form 17-8 to 21-8'});
text=fs.readFileSync(bugList,'utf8');const pos=text.indexOf(marker),end=text.indexOf('\n### L-',pos);const section=text.slice(pos,end<0?undefined:end).replace('**ADO:** Đang tạo theo xác nhận QA.','**ADO:** [#'+created.workItemId+']('+created.taskboardUrl+') · ticket mới do tái hiện sau khi #5502 đã Done; iteration đã được QA xác nhận cho HKG ngày 20/10/2026.');fs.writeFileSync(bugList,text.slice(0,pos)+section+(end<0?'':text.slice(end)),'utf8');
fs.writeFileSync(path.join(out,'HKG_DHP_89-CREATED.json'),JSON.stringify({existingRelatedTicket:{id:5502,state:'Done'},...created},null,2),'utf8');
const verify=await A.searchDuplicates({projectKey:'HKG',testId:'HKG_DHP_89',title:'[Điều hành phiên] Xóa thành viên nhưng người đó vẫn ở phòng sau khi bị xóa khỏi phiên',limit:100});const found=verify.matches.find(x=>x.id===created.workItemId);if(!found)throw Error('Không tìm lại được ticket mới qua ADO: '+created.workItemId);
const report=path.join(out,'BATCH-REPORT.md');let rep=fs.readFileSync(report,'utf8');rep=rep.replace('FAIL, trùng ticket cũ','FAIL, tái hiện sau #5502').replace('Trùng ADO #5502 (Done), không tạo ticket mới.','Đã log lại ticket mới #'+created.workItemId+' vì #5502 đã Done và lỗi tái hiện.').replace('DHP_89 tái hiện lỗi đã có ticket ADO #5502 (Done), nên không tạo ticket trùng; kết quả hiện tại được ghi làm bằng chứng tái hiện.','DHP_89 tái hiện sau ticket ADO #5502 (Done); theo yêu cầu QA đã tạo ticket mới #'+created.workItemId+'.').replace('Lỗi đo ngày 20/10 trùng trực tiếp hành vi này; không tạo ticket mới.','Lỗi đo ngày 20/10 trùng trực tiếp hành vi này; QA yêu cầu log lại thành #'+created.workItemId+'.');fs.writeFileSync(report,rep,'utf8');
const pend=path.join(root,'pending/qa50-tiep-tuc-20261020.md');let p=fs.readFileSync(pend,'utf8');p=p.replace('Đã kiểm tra ADO: #5502 đã Done; theo yêu cầu QA log lại thành [#'+created.workItemId+']('+created.taskboardUrl+') vì lỗi tái hiện. Bằng chứng chạy mới liên kết trong BUG-LIST và báo cáo.','Đã kiểm tra ADO: #5502 đã Done; theo yêu cầu QA log lại thành [#'+created.workItemId+']('+created.taskboardUrl+') vì lỗi tái hiện. Bằng chứng chạy mới liên kết trong BUG-LIST và báo cáo.');p=p.replace('Đã kiểm tra ADO: #5502 đã Done; theo yêu cầu QA log lại thành [#8409]','Đã kiểm tra ADO: #5502 đã Done; theo yêu cầu QA log lại thành [#'+created.workItemId+']');fs.writeFileSync(pend,p,'utf8');
const readme=path.join(root,'README.md');let rm=fs.readFileSync(readme,'utf8').replace('HKG_DHP_89 tái hiện ticket cũ #5502 (Done), không tạo trùng;','HKG_DHP_89 tái hiện sau ticket #5502 (Done), đã log lại #'+created.workItemId+';');fs.writeFileSync(readme,rm,'utf8');
console.log(JSON.stringify({id:created.workItemId,url:created.taskboardUrl,existingRelated:5502,existingState:'Done',verified:found.id,attachWarnings:created.attachWarnings,areaPath:created.areaPath,iterationPath:created.iterationPath},null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1});


