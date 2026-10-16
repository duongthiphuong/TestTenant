const fs=require('fs'),p=require('path'),E=require('exceljs'),assert=require('assert');const root=__dirname,out=p.join(root,'results/readiness-20261015'),d=JSON.parse(fs.readFileSync(p.join(out,'investigation.json'),'utf8'));const proof=n=>'results/readiness-20261015/'+n;for(const c of d.scope){c.preparation='Chưa chạy testcase; cần kiểm UI/runner theo ID';c.proof='';if(c.needs?.includes('pool15')){c.preparation='Đã seed; dropdown thực tế thấy đủ 15 user';c.proof=proof('dropdown-check.json');}if(c.needs?.includes('userGroup')){c.preparation='Đã seed nhóm 2 thành viên; readback và dropdown xác nhận';c.proof=proof('extra-fixtures.json')+'; '+proof('dropdown-check.json');}if(c.needs?.includes('splitRoles')){c.preparation='Đã seed 3 user/role tách Create/Edit/Delete; đăng nhập và grantedPolicies xác nhận. Cần nối alias vào handler cũ.';c.proof=proof('data-canaries.json');}if(c.needs?.includes('libraryFiles')){c.preparation='Đã seed thư mục cá nhân/Tài liệu của tôi và 2 PDF; chưa kiểm từng luồng chia sẻ';c.proof=proof('library-fixture.json');}if(c.needs?.includes('isolatedUsers')&&!c.needs?.includes('splitRoles')){c.preparation='Có pool user cô lập; phải cấp đúng quyền đầu case, cleanup/khôi phục sau case';c.proof=proof('live-preflight.json');}if(c.needs?.includes('largeFiles')){c.preparation='Đã tạo file biên cục bộ; manifest 127/127 hợp lệ. Chưa upload tải lớn lên server dùng chung';c.proof='../../shared/upload-fixtures/TEST_DATA_MANIFEST.csv';}if(c.needs?.includes('approvedFiles')){c.preparation='Canary đã lưu tài liệu APPROVED và đọc lại tồn tại; chưa xác nhận UI trong phòng';c.proof=proof('data-canaries.json');}if(c.needs?.includes('votingTemplate')&&!c.proof){c.preparation='Canary mẫu/phiếu chạy qua Active → Processing → Closed → Published; cần kiểm handler từng ID';c.proof=proof('data-canaries.json');}if(c.needs?.includes('unitCalendarManager')){c.preparation='Đã xác nhận quản lý lịch đơn vị; còn thiếu thao tác ủy quyền/nhận ủy quyền trong runner';c.proof=proof('data-canaries.json');}if(c.needs?.includes('expiryFixture')){c.preparation='BLOCKED chuẩn bị: lưu UI báo thành công nhưng API hạn=null; đã dọn phiên thử, left=0. Cần kiểm cách nhập và request cập nhật ngày, seed lại rồi chờ D+2';c.proof=proof('expiry-fixture.json');}if(c.category==='SECURITY CHƯA GẮN NHÃN')c.preparation='Tạm loại thêm: nội dung security dù nhãn ban đầu thiếu';}
const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';const cols=['id','module','title','category','conditionReason','preparation','solution','proof'];fs.writeFileSync(p.join(out,'334-readiness.csv'),'\uFEFF'+cols.join(',')+'\n'+d.scope.map(c=>cols.map(k=>q(c[k])).join(',')).join('\n'));fs.writeFileSync(p.join(out,'investigation.json'),JSON.stringify(d,null,2));
const report=`# Rà soát điều kiện và truy vết trạng thái HKG

Môi trường: https://hopkhonggiay.ddns.net · commit f3dd38e · FE app-DGInWKRp.js · ${new Date().toISOString()} · alias admin_A và alias QA trong bằng chứng.

## Phạm vi 451 case

Loại 117 case gắn nhãn security, đã rà soát điều kiện của 334 case theo testcase và runner. Phát hiện thêm 4 case nội dung security chưa gắn nhãn: HKG_TLP_43, HKG_TLP_44, HKG_TVT_66, HKG_PLB_75; tiếp tục giữ ngoài lô chức năng, còn 330 case. Đây là kiểm điều kiện/seed, không phải kết quả thực thi 334 testcase.

### Đã làm được

- Seed 19 user riêng: pool 15, 3 user quyền lẻ, 1 user đơn vị thứ hai; 3 role riêng; readback active và đăng nhập/permission canary. Dropdown thấy đủ 15 pool user.
- Seed nhóm 2 thành viên; đọc lại thành viên và thấy nhóm trong dropdown.
- Seed thư mục Thư viện cá nhân → Tài liệu của tôi với 2 PDF tổng hợp; đã xác nhận tồn tại.
- Canary lưu tài liệu APPROVED đọc lại tồn tại; mẫu/phiếu qua vòng đời Active → Processing → Closed → Published; xác nhận quản lý lịch đơn vị và 3 biểu mẫu hiện có.
- Bổ sung 5 DOCX đúng dung lượng biên, sửa manifest thiếu 6 ảnh; kiểm 127/127 file đạt. Chưa upload tải lớn.
- Self-test dụng cụ 29/29, bộ đọc trạng thái 8/8. Sửa bộ đọc QTP/PLB không skip case vì xuất hiện trong batch INVALIDATED hoặc status rỗng.
- Phiên/phiếu/mẫu canary tạm đã dọn và kiểm không còn. Fixture giữ lại có ledger, chủ quản, hạn 22/10 và cờ --purge trong README; credential chỉ ở file cục bộ bị gitignore.

### Những gì seed không giải quyết được

- TLT_52: thử đặt hạn qua UI, toast thành công nhưng API đọc lại hạn=null; đã dọn phiên thử, left=0. Chưa đủ căn cứ kết luận lỗi sản phẩm. Cần kiểm request/định dạng ngày, seed lại thành công rồi chờ D+2; không giả đồng hồ.
- 7 case thiếu handler: MP_62/76/77/78/79/80, PLQ_121. 5 case thiếu luồng ủy quyền: LH_39/40/41/56, PQ_64. Bổ sung automation bám nguyên bước/expected; dữ liệu không thay được thao tác.
- MP_04/05/06 đã có tài khoản đúng quyền, cần nối alias vào handler đang chặn cứng. 188 case PLQ/PLB/PLP có nhánh bổ sung nhưng chưa xác minh UI từng case; có code không đồng nghĩa chạy được.
- KL_04/09/13 cần canary phiên đang diễn ra qua Bắt đầu thật; không gán trạng thái giả. TSP_43 cần bộ gõ Windows; TSP_158 cần các browser theo testcase. TSP_45/96 có cơ chế seed phòng/khách inactive riêng trong case và dọn ngay sau đó.
- GME_109 thiếu hộp thư test có quyền đọc (Q-HKG-271). Các case editor cần kiểm đúng biểu mẫu/control hiện hành.
- 7 case tải lớn TLT_72, TLP_63/65, GME_62/63, PLQ_78/79 có file cục bộ nhưng cần đồng ý rõ cửa sổ tải trên server dùng chung trước khi upload.
- Canary tài liệu ngoài form chưa thay được kiểm quyền/UI trong phòng. Fixture thư viện chưa thay được thực thi các luồng chia sẻ.

Danh sách từng ID, điều kiện, phần đã chuẩn bị và cách xử lý: [334-readiness.csv](334-readiness.csv). Không gán PASS hoặc đổi cột K/L từ kiểm điều kiện này.

## Vì sao 493 case chưa có trạng thái hợp lệ

Đã quét workbook/Report, JSON nhiều schema, báo cáo và đường dẫn artifact. Không tìm thêm verdict cá nhân hợp lệ để tự phục hồi. Không thể kết luận cả 493 chưa từng chạy ở mọi nơi; đây là phạm vi hồ sơ cục bộ hiện có.

| Nhóm | Số case | Lý do và xử lý |
|---|---:|---|
| Có nhánh runner, thiếu kết quả cá nhân | 281 | Nhánh tĩnh/động có thể khớp ID; không có result/artifact theo ID. Kiểm nhánh, seed, chạy đúng ID và lưu sau từng case. |
| Không có dấu vết thực thi/nhánh cụ thể | 134 | Không đủ hồ sơ để biết đã chạy. Ánh xạ runner hoặc chạy manual có bằng chứng. |
| Chỉ có lượt INVALIDATED | 46 | Các case QTP trong w4-qtp-a-2026-10-14T08-16-23/RESULT.json; cấm lấy verdict cũ. Đã sửa bộ đọc skip; cần chạy lại với phép đo hợp lệ. |
| Security ngoài các lượt chức năng | 31 | Tiếp tục giữ ngoài phạm vi hiện tại; chờ lô security riêng. |
| Có ảnh, thiếu result | 1 | HKG_QTP_64 có ảnh chu-tri trong w4-qtp-b-2026-10-14T08-17-00; ảnh không chứng minh đầy đủ assertion. Phục hồi nếu đủ fingerprint/assert, nếu thiếu chạy lại. |

Tổng 493; đây là tập riêng với 451 NOT_RUN. Các lượt trước chạy theo danh sách ID nhỏ và ngắt khi cổng/runner chặn, chưa phủ toàn workbook. Vì vậy không được coi tất cả ID có trong script/backlog là đã chạy, cũng không được chỉ dựa cột K để kết luận chưa chạy.

Danh sách đầy đủ: [493-cases.csv](493-cases.csv), dữ liệu truy vết [investigation.json](investigation.json). Hai sheet hỗ trợ được thêm vào workbook; testcase và trạng thái thực thi gốc giữ nguyên.
`;
fs.writeFileSync(p.join(out,'READINESS-REPORT.md'),report);(async()=>{assert.equal(d.scope.length,334);assert.equal(d.unknown.length,493);assert.equal(Object.values(d.unknownCounts).reduce((a,b)=>a+b,0),493);const file=p.join(root,'testcases/testcase_HKG.xlsx'),wb=new E.Workbook();await wb.xlsx.readFile(file);for(const [name,rows,fields] of [['Điều kiện 334 case',d.scope,cols],['Điều tra 493 case',d.unknown,['id','module','title','reasonCode','reason','solution']]]){const old=wb.getWorksheet(name);if(old)wb.removeWorksheet(old.id);const s=wb.addWorksheet(name);s.addRow(fields);for(const c of rows)s.addRow(fields.map(k=>String(c[k]??'')));s.views=[{state:'frozen',ySplit:1}];s.autoFilter={from:'A1',to:{row:rows.length+1,column:fields.length}};s.getRow(1).font={bold:true};s.columns.forEach((c,i)=>c.width=i<3?25:65);}await wb.xlsx.writeFile(file);console.log('Đã xuất báo cáo, CSV 334/493 và hai sheet hỗ trợ; không sửa trạng thái testcase.');})();
