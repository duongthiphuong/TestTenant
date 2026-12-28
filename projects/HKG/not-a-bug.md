# Không phải bug — HKG (Họp không giấy)

FAIL đã được QA kết luận **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

Mục đích không phải thủ tục: lần sau gặp lại đúng triệu chứng này, agent đọc file này sẽ không đem
đi log bug lần nữa. Mục không ghi **lý do** là mục vô dụng.

---

### N-01 · HKG_GME_46 — icon bút chì trên giấy mời .pdf / .png / .xlsx

**QA:** 2026-10-14 · không tạo ADO

**Triệu chứng:** Form «Cập nhật phiên họp», bảng Giấy mời, mỗi dòng `.png`, `.pdf`, `.xlsx` có nút `[aria-label=edit]` (bút chì) cạnh tên. Ảnh: `results/w6-gme-p1-2026-10-13T07-56-29/evidence/HKG_GME_46/HKG_GME_46__hang-hanh-dong.png`.

**Vì sao không phải bug:** Bút chì là **đổi tên** dòng, không phải «Sửa» nội dung Word (BMTPH_75). Case chưa bấm icon. Không log lại triệu chứng này.


### N-02 · HKG_LPH_39 — FAIL do bộ chấm danh sách rỗng

**QA:** 2026-10-16 · xác nhận không phải bug, không log ADO.

**Phân loại:** Automation Issue. Tìm `%` trả 0 dòng; tìm `_` trả các dòng có `_`, bộ đếm foreign=0. Runner đọc tổng danh sách rỗng thành null và điều kiện `o.M != null` làm case FAIL. Không có căn cứ kết luận sản phẩm hiểu ký tự thành wildcard.

**Nguồn:** results/w1-p3-lph-2026-10-14T10-31-00/RESULT.json; ảnh evidence/HKG_LPH_39/HKG_LPH_39__ket-qua.png; run-w1-p3-lph.js dòng 408–411. Giữ FAIL gốc để truy vết; sửa dụng cụ và chạy lại khi có lượt chạy được duyệt, không tự đổi thành PASS.

### N-03 · Phiên Đã hủy vẫn sửa, Lưu và Gửi duyệt
- **QA:** 2026-10-19 · xác nhận là luồng, không log bug.
- **Phân loại:** Testcase Issue nếu kỳ vọng cũ cấm ba thao tác này; sản phẩm hợp lệ theo D-51.
- **Lý do:** QA chốt được sửa/Lưu/Gửi duyệt sau hủy, thay phần cũ của D-09. Không suy ra quyền khác trong phiên.
- **Case:** Nhóm vòng đời phiên đã hủy; chưa xác định duy nhất ID, không tự gán. Giữ kết quả lịch sử.

### N-04 · HKG_TCH_21 — QA thử tay đánh dấu tất cả đã đọc đúng

**Quyết định / căn cứ:** QA 19/10/2026 xác nhận #22 không log: thử tay vẫn hiện đã đọc hết. Giữ verdict lịch sử để truy vết, không dùng FAIL cũ để đề xuất lại. Không gán PASS tự động cho lượt thủ công thiếu artifact.

**Nguồn:** QA xác nhận trong hội thoại ngày 19/10/2026.

### N-05 · HKG_PLQ_17 — lỗi đo khi danh sách đang tải

**Quyết định / căn cứ:** Ảnh cũ còn spinner. Lượt đối chứng 19/10 chờ tải xong: chu_tri thấy đúng phiếu được gán điều hành. Automation Issue; không log #14.

**Nguồn:** projects/HKG/results/confirm-plq-20261019-1792387169790/results.json và ảnh cùng thư mục.

### N-06 · HKG_PLQ_20 — lỗi đo khi danh sách đang tải

**Quyết định / căn cứ:** Ảnh cũ còn spinner. Lượt đối chứng 19/10 chờ tải xong: tìm chuỗi chung trả đủ hai phiếu. Automation Issue; không log #15.

**Nguồn:** projects/HKG/results/confirm-plq-20261019-1792387169790/results.json và ảnh cùng thư mục.

### N-07 · HKG_PLQ_24 — giữ hai trạng thái khi lọc

**Quyết định / căn cứ:** Ảnh gốc cho thấy cùng tick Hoạt động và Đang biểu quyết; script chỉ thêm lựa chọn nhưng chấm như chỉ chọn một. Lượt đối chứng 19/10 bỏ lựa chọn cũ rồi chỉ chọn Đang biểu quyết: chỉ còn phiếu đúng trạng thái. Automation Issue; không log #16.

**Nguồn:** projects/HKG/results/confirm-plq-20261019-1792387169790/results.json và ảnh cùng thư mục.

### N-08 · HKG_PLQ_31 — thêm trạng thái thay vì đổi

**Quyết định / căn cứ:** Ảnh gốc có Hoạt động và Bản Nháp cùng được chọn; runner chấm như chỉ có Bản nháp. Lượt đối chứng chỉ chọn Bản Nháp: chỉ còn phiếu nháp. Automation Issue; không log #17. Lượt mới chỉ kiểm phần thay trạng thái gây FAIL, không tuyên bố chạy đủ giao của bốn bộ lọc.

**Nguồn:** projects/HKG/results/confirm-plq-20261019-1792387169790/results.json và ảnh cùng thư mục.

### N-09 · HKG_KM_116 — Ảnh đã được thay, DocumentId không đổi
- **Ngày:** 2026-10-19 · Automation Issue.
- **Lý do:** Bộ chấm lịch sử chỉ so ID tài liệu. Đối chứng tải ảnh thật với cache no-store: JPG cũ khác PNG preview, ảnh sau lưu khớp PNG preview. Vì vậy sản phẩm lưu ảnh mới đúng; không log.
- **Bằng chứng:** results/recheck-km116-content-20261019-2026-10-19T05-39-22/CONTENT-COMPARISON.json và RESULT.json. HTTP 200, loại ảnh từ image/jpeg sang image/png; cleanupLeft rỗng.
- **Giới hạn:** Không tự đổi verdict cũ; phép đo DocumentId được đánh dấu INVALIDATED bằng file cảnh báo riêng.

### N-10 · HKG_PLB_18, HKG_PLB_21, HKG_PLB_37 — danh sách trống do giữ bộ lọc trạng thái

**Phân loại:** Automation Issue · 19/10/2026.

**Lý do:** Ảnh gốc các case cho thấy bộ lọc «Đang biểu quyết» vẫn chọn trong khi handler tìm phiếu Hoạt động hoặc Kết thúc. Lưới trống nên runner nhận info=null; không chứng minh sản phẩm thiếu các nút.

**Nguồn:** results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_18, PLB_21, PLB_37.

**Chạy lại:** Batch hợp lệ projects/HKG/results/w5-plb-2026-10-19T08-46-12/ cho PLB_18, PLB_21, PLB_37 đều PASS. Kết quả mới nhất xác nhận triệu chứng trước đó do bộ lọc/đo sai; không log bug.

### N-11 · HKG_PLB_27, HKG_PLB_36 — phép đo không chứng minh lần chọn/gửi đã thực hiện đúng

**Phân loại:** Automation Issue · 19/10/2026.

**Lý do:** PLB_27 không chụp trạng thái lựa chọn trước khi gửi và không kiểm tra thao tác chọn thành công; PLB_36 trả HTTP null, trong khi kết quả biểu quyết vẫn 1/1, không nhân đôi. Không đủ căn cứ quy lỗi cho sản phẩm.

**Nguồn:** results/ready-wave5-2026-10-15T11-27-53/BATCH-REPORT.md; results/w5-plb-2026-10-19T06-53-52/BATCH-REPORT.md.

**Chạy lại:** Batch hợp lệ projects/HKG/results/w5-plb-2026-10-19T08-46-12/ tiếp tục ghi PLB_27 FAIL nhưng chưa xác minh lựa chọn trước khi gửi; PLB_36 không bắt được HTTP phản hồi trong khi tổng kết vẫn là 1/1. Hai FAIL vẫn là Automation Issue, chưa đủ căn cứ log lỗi sản phẩm.

### N-12 · HKG_PLB_22, HKG_PLB_23 — fixture thiếu thời lượng để kiểm tra trường thời gian

**Phân loại:** Data Issue ở fixture ban đầu · đã kiểm tra lại, không phải bug sản phẩm.

**Lý do:** Fixture mặc định của lượt cũ không gửi hour/minute/isDateType/toDate nên lượt đó chưa kiểm tra được thời lượng. Với seed 1 giờ 0 phút đã xác minh qua API, UI hiển thị thời lượng và đồng hồ giảm đúng expected. Đây là thiếu sót ở fixture, không phải lỗi sản phẩm.

**Nguồn ban đầu:** projects/HKG/w5-lib.js; results/ready-wave5-2026-10-15T11-27-53/evidence/PLB_22, PLB_23.

**Chạy lại 2026-10-19:** projects/HKG/results/w5-plb-2026-10-19T09-04-35/ seed isDateType=false, hour=1, minute=0; API trả lại đúng các giá trị seed. PLB_22 hiển thị “1 giờ 0 phút” và 00:59:53; PLB_23 giảm từ 00:59:53 xuống 00:58:52 sau 60 giây. Cả hai PASS, cleanup theo case thành công. FAIL cũ do fixture thiếu thời lượng; không log bug.

### N-13 · HKG_PLB_78 — assertion đọc sai thứ tự nhãn và số liệu

**Phân loại:** Automation Issue · recheck 19/10/2026.

**Lý do:** Ảnh recheck riêng `results/w5-plb-2026-10-19T08-02-00/evidence/PLB_78/PLB_78__ket-qua.png` hiển thị Phương án 1 `0/1 — 0%`, Phương án 2 `1/1 — 100%`, và tổng đã biểu quyết `1/1`, đúng kỳ vọng. Assertion lại tìm tên phương án trước số đếm, trong khi UI hiển thị số đếm trước tên phương án, nên ghi FAIL giả. Không log bug sản phẩm; giữ verdict lịch sử để truy vết, sửa phép đo theo quy trình H-01 trước lần chạy sau.

**Chạy lại:** Batch hợp lệ projects/HKG/results/w5-plb-2026-10-19T08-46-12/ vẫn ghi PLB_78 FAIL từ assertion cũ; ảnh tiếp tục cho thấy Phương án 1 0/1, Phương án 2 1/1, tổng đã biểu quyết 1/1. Kết luận Automation Issue được giữ; phép đo chưa được sửa trong lượt đó.

### N-14 · HKG_KM_94 — xóa trống ngày sinh không tồn tại
- QA chấp nhận hành vi hiện tại ngày 19/10/2026, D-57. Kỳ vọng cũ yêu cầu thông báo lỗi là Testcase Issue; đã sửa nguồn TC, workbook và replay. Giữ nguyên kết quả thực thi lịch sử, không coi cập nhật kỳ vọng là một lượt PASS mới.

### N-15 · HKG_PLB_26 — kiểm lại với seed mới đạt
- Ngày 19/10/2026, seed SingleChoice với hai phương án và thời lượng 1 giờ; đọc lại API đủ dữ liệu. Chọn phương án 1 rồi 2: chỉ phương án 2 được chọn. Không tái hiện FAIL cũ, không log bug.
- Nguồn: results/plb26-fresh-1792404740772/RESULT.json; ảnh modal, chon-1, chon-2. Self-test 29/29; cổng môi trường đạt; cleanup deleted=1, left=0.
- Nguyên nhân FAIL cũ: Unknown, chưa chứng minh Data Issue hay lỗi sản phẩm đã thay đổi; không khẳng định nguyên nhân kỹ thuật của FAIL cũ. Hai lượt chuẩn bị trước dừng ở bộ đọc seed, không dùng để kết luận sản phẩm.

### N-16 · QA50 đối chứng dụng cụ ngày 20/10/2026
- HKG_TSP_99 — Automation Issue: ảnh lượt 19/10 hiển thị cả hai thẻ Người hỗ trợ; container bộ đọc cũ trả 0 thẻ. Đã đối chiếu ảnh trực tiếp, không log lỗi sản phẩm.
- HKG_TSP_149 — Automation Issue của verdict cũ: OData WAITING/ANNOUNCED không thể khớp assertion số 0/4. API chi tiết đối chứng trả bản sao 0, nguồn 4, đủ bốn thành phần và ND1. Vế phiếu vẫn BLOCKED DATA; không dùng kết quả sao chép để kết luận vế phiếu.
- Nguồn: results/qa50-resume-20261020 và results/qa50-copy-check-2026-10-20T02-45-56/COPY-READBACK.json. Giữ bằng chứng gốc và cảnh báo INVALIDATED.

### N-17 · QA chấp nhận hành vi các mục #9, #25, #28, #48, #49
- Case: HKG_TSP_59, HKG_TLC_08, HKG_TLT_71, HKG_KM_93, HKG_KM_95.
- QA xác nhận 19/10/2026; nguồn D-60, D-61, D-62. Đã sửa nguồn TC, workbook và assertion liên quan. Giữ kết quả lịch sử, chưa tự đổi FAIL thành PASS.

### N-18 · TSP_115 và GME_23: không log từ phép đo cũ
- TSP_115: ảnh nguồn hiển thị ND1/ND2/ND3 đúng thứ tự; runner tìm giá trị textarea trong innerText nên false. Automation Issue.
- GME_23: runner nối hai lần đọc toast (toastPoll + toasts) và bắt dấu !; chưa chứng minh hai thông báo. Automation Issue của phép kết luận lặp. Không đổi verdict gốc.
- Nguồn: results/qa-disposition-50-20261019/DISPOSITION.json; ảnh và code nguồn đã đối chiếu.

### N-19 · QA50 đối soát hoàn tất 20/10/2026
- DHP_13 — Automation Issue: runner cũ mở menu nhưng không chọn Điều hành; đo lại đúng đường nút hiển thị PASS (mô phỏng viewport 720×450 theo replay).
- DHP_59/109/110 — Automation Issue: control Lưu ẩn có trước nút thao tác trong DOM; thao tác gửi Enter ở đúng input sinh POST 200, trạng thái và bộ đếm đổi đúng. Nguồn replay trực tiếp trong RERUN-RESULT.json.
- VDP_73 — Data Issue của lượt chạy: role bổ sung D-35 khiến tài khoản không đại diện quyền Chủ trì tối thiểu; BLOCKED ACCOUNT, không kết luận sản phẩm đã đúng.
- VDP_74/75 — Testcase Issue của cách gán verdict: theo R-1/R-7 chỉ ghi nhận nhãn/ghi đè đồng thời; JSON dùng RECORDED, workbook dùng Blocked kèm ghi chú, không coi là lỗi sản phẩm.
- TVT_24 — Automation Issue của bước dựng/điều hướng: browser độc lập chờ đúng lưới tạo được cha-con và đọc lại đúng Id; đã xác minh dọn riêng.
- Các kết luận chỉ loại giả thuyết bug tương ứng; không xóa các bug đã xác nhận khác. Nguồn: results/qa50-resume-20261020/BATCH-REPORT.md.

### N-20 · DHP_20: đã có thời gian còn lại, không log
- Automation Issue: bộ đọc bỏ sót dòng Phiên họp kết thúc sau m:ss bên cạnh trạng thái; ảnh ba mốc có 9:46, 4:46, 0:45. Đã xem trực tiếp từng ảnh ngày 20/10/2026.
- Hủy phép chấm FAIL cũ (INVALIDATED), giữ file/bằng chứng; nguồn đối chiếu mới results/qa-confirm-20261020/TIMER-VISUAL-REVIEW.json. QA đã duyệt log dựa trên phần trình bày sai; bằng chứng bác bỏ nên không tạo ticket.


### QA50-D69-20261020 · Kỳ vọng cũ được QA bác bỏ
- HKG_PH_98 — Testcase Issue: QA xác nhận chỉ cần hộp chọn file, không yêu cầu drop JPG; không log lỗi thiếu kéo thả.
- HKG_GME_66 — Testcase Issue: không yêu cầu đổi tên ở hộp File chờ xác nhận; phải kiểm icon bút ở tiêu đề giấy mời sau upload và trước Lưu phiên. Chưa kết luận luồng icon bút PASS.
- HKG_LH_46 — QA kiểm tay không thấy mất sự kiện; không log dựa trên FAIL cũ. Chưa xác định lỗi dụng cụ nào, không gán PASS/Automation Issue khi chưa đo lại.
- Nguồn: D-69, hội thoại QA ngày 20/10/2026. Không đổi verdict lịch sử.


### QA50-D69-LPH91 · LPH_91 là lỗi kỳ vọng automation
- Code run-w1-p3-lph.js:566–572 chọn Không hoạt động → Hoạt động → mở dropdown và Ctrl+click Không hoạt động, rồi đòi Hoạt động. Giá trị cuối Không hoạt động khớp thao tác cuối, không chứng minh bug sản phẩm. Control thực tế là ant-select chọn đơn. Phân loại Automation Issue; không log, không đổi FAIL lịch sử thành PASS.

### QA50-D69-TCH13 · Đối chiếu quyền cấp thực tế
- Đọc cấu hình ngày 20/10/2026 dưới alias thu_ky, HTTP 200. Quyền System_MeetingGuest, MeetingManage.MANAGER_ORGANIZATION_SCHEDULE, System_Voting/Voting và DynamicFormBE.Forms đang được cấp; đọc permission-management xác nhận quyền Khách mời/Lịch đơn vị từ role. Có các role Cán bộ, QA-AUTOTEST Điều hành phiên, Quản trị phiên họp. Không log việc xuất hiện menu theo kỳ vọng cũ cấm mặc định.
- Đây là snapshot hiện tại, không suy ngược quyền ngày 14/10. Bằng chứng: results/qa-followup-confirm-20261020/PERMISSIONS.json. Chỉ đọc cấu hình, không sửa quyền. Chưa khẳng định ánh xạ chi tiết mọi mục con của Mẫu phiếu ngoài các policy đã quan sát.


### QA-LH45-D71 · Popup xác nhận rời phiên sau bấm X
- HKG_LH_45: QA xác nhận có popup xác nhận rời phiên sau X ở chi tiết phiên (D-71). Không log sự xuất hiện popup là lỗi.
- Phân loại: Automation Issue cho phép đo X đóng ngay; runner run-w7-lh2.js:195–197 bỏ bước xử lý xác nhận. Chưa chứng minh các nhánh Esc/click ngoài, không chuyển toàn case sang PASS.


### QA578-20261020 · Đối chứng lỗi phép đo #5/#7/#8
- HKG_KL_50/HKG_KL_53 — Automation Issue: runner cũ thao tác selector cạnh ô nhập thay vì nút Lọc kết luận. Chạy đúng checkbox ND1 → Áp dụng: KL_50 chỉ ND1, KL_53 chỉ ND1 Alpha, đều PASS. Không log.
- HKG_LH_34 — Automation Issue: chọn chỉ báo +n đầu tiên trên lịch nên mở sai ngày. Khóa data-start-date của ngày 21/10/2026: +4 more liệt kê đủ bốn phiên QA, PASS. Không log.
- HKG_LH_45 — Automation Issue: runner cũ nuốt lỗi click X không tồn tại ở popup nhanh, chưa phân biệt popup nhanh, màn chờ và phòng họp. Esc/click ngoài đóng popup nhanh; X đóng màn chờ giữ lịch; trong phòng X mở xác nhận, Hủy giữ phòng, Xác nhận rời phòng. PASS theo D-71, không log.
- Nguồn: results/recheck-qa578-2026-10-20T08-57-20/BATCH-REPORT.md. Lượt có đổi bundle; không tuyên bố dev fix và không biến kết quả lịch sử thành PASS. Workbook chỉ cập nhật kết quả mới nhất.


### QA85-20261021 · Chủ đề và validation đã đối chứng
- HKG_TLC_16: QA chấp nhận xóa chủ đề có tài liệu theo D-74; không log theo quy tắc chặn cũ.
- HKG_TLT_41: đối chứng mới PASS, ô maxlength=256; dán257 chỉ nhận256. FAIL tạm của runner bỏ sót độ dài trước submit là Automation Issue, đã INVALIDATED; không phải bug cắt tên sau lưu.
- HKG_TLT_62: PASS, lỗi “Tên của nhóm tài liệu không được quá 256 ký tự” hiển thị dưới ô, popup không đóng. Bộ đọc toast cũ bỏ sót inline error, không log thiếu thông báo.
- Nguồn: results/qa3-closeout-20261021/REPORT.md; không mở rộng kết luận sang field khác.


### PLP50 — kiểm handler và chạy lại ngày 21/10/2026
- Lỗi dụng cụ: gridText gốc có thể đọc bảng phiên phía sau modal; PLP_21 thiếu bước thêm người thủ công sau khi tắt đồng bộ; reader PLP_25 chỉ tìm ant-form-item-explain nên bỏ sót các lỗi đỏ thực tế. Không dùng các FAIL này để quy lỗi sản phẩm.
- PLP_25 đã chạy lại với reader DOM đang hiển thị, thấy đủ lỗi bắt buộc và không tạo phiếu. Các lô INVALIDATED giữ làm bằng chứng lỗi dụng cụ, không trích verdict.
- ND1 có nút bút mở modal Cập nhật nội dung phiên họp, rồi tab Phiếu lấy ý kiến. Nhãn FEATURE từ đường mở cũ không đủ chứng minh thiếu chức năng. Probe đã dọn và đọc lại left=0.
- Căn cứ: [results/plp50-check-20261021/BATCH-REPORT.md](results/plp50-check-20261021/BATCH-REPORT.md), results/plp50-check-20261021/HANDLER-AUDIT.json và ND1-PROBE.json. Không kết luận mọi chức năng phiếu đều không có bug.

#### PLP50 — cập nhật sau khi sửa handler 21/10/2026
- Kết quả mới supersedes blocker cũ của PLP_17/PLP_21: cả hai PASS sau khi định vị đúng hai select đồng bộ và thêm thủ công Chủ trì/Thành viên.
- PLP_05/14 đọc lại vẫn `Độc lập` sau PUT phiên HTTP 200; hiện là Potential Failure chờ QA xác nhận mapping nghiệp vụ. Không tạo ticket.
- PLP_07 readback G2 cũng `Độc lập`; PLP_32 không tạo được phiếu (PUT 502), nên chưa đo thao tác xóa. Xem báo cáo và từng source trước khi phân loại tiếp.

### N-20 · HKG_LPH_101 — chọn chủ trì thứ hai thì thay người trước

**QA:** 26/10/2026. Đóng [#8465](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8465), state Done. Xóa L-83 khỏi BUG-LIST.

**Vì sao không phải bug:** QA thử tay: tick một chủ trì rồi chọn người khác thì người sau thay người đầu, không hiện hai thẻ. Ảnh mở Sửa ngày 12/10 cũng chỉ còn một thẻ. Runner ghi «chọn 2 người» là đọc nhầm thao tác bấm hai lần. Đúng nguyên tắc chỉ một chủ trì.

### N-21 · HKG_KM_42 — đóng tìm kiếm nâng cao vẫn giữ Đơn vị

**QA:** 26/10/2026, sửa lại sau khi nói nhầm fail. Đóng [#8467](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8467). Xóa L-85.

**Vì sao không phải bug:** Đóng panel rồi mở lại còn «Sở» đúng với D-31 R-2: panel tìm kiếm nâng cao giữ giá trị trong phiên làm việc.

### N-22 · HKG_DHP_09 — icon thanh đáy không có tooltip

**QA:** 27/10/2026. Đóng [#8494](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8494). Xóa L-100.

**Vì sao không phải bug:** QA chốt không cần tooltip cho icon thanh công cụ đáy phòng họp.



### N-23 · D-94 — kỳ vọng cũ không còn áp dụng, 27/10/2026
- Nhãn: Testcase Issue. QA chấp nhận MC_67 placeholder Lọc theo vai trò, DHP_85 chọn đơn, DBP_06 chỉ Mở rộng, DBP_69 không có ô nội dung chỉ định, LH_23 giữ ngữ cảnh, LH_25 F5 về mặc định, LH_29 theo múi giờ. Không log thiếu các hành vi mà QA không yêu cầu.
- Đăng ký phát biểu sau gửi không được Sửa/Thu hồi/Hủy; các case DBP_29/30/50/95/96/99 đã đổi sang kiểm không có thao tác đó. Không áp quy tắc này lên diễn biến thông thường.
- Đây là căn cứ sửa testcase, không tạo PASS mới cho phép đo chưa thực hiện.

### N-24 · PE đổi đuôi `.pdf` được nhận — không phải bug (#8515 Done)

**QA:** 28/10/2026 · ADO [#8515](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8515) Done · không phải bug · xóa L-113.

**Triệu chứng:** Tệp nội dung PE (`MZ`) đổi đuôi `.pdf` vẫn lên lưới / File chờ; tải về còn `MZ` (TVT_48, PLQ_80 `Gia.pdf`, GME_60, TLP_80, TLT_12).

**Vì sao không phải bug:** QA chốt hệ **cho nhận theo đuôi `.pdf`** (D-99). Kỳ vọng cũ «không cho nhận» (D-97) **bãi** cho nhánh PE-as-pdf. Vẫn chặn: đuôi `.exe` thật, đuôi kép `….pdf.exe`, file **0 byte**. Không log lại cùng triệu chứng.

### N-25 · CW18 — toast «Thời gian bắt đầu không được trong quá khứ» khi Lưu tạo phiên

**QA:** 18/11/2026 · không phải bug · không log ADO.

**Triệu chứng:** Form `/admin/meetings/new` mặc định giờ bắt đầu ≈ giờ mở form; bấm Lưu → toast «Thời gian bắt đầu không được trong quá khứ». Runner CW18 từng ghi FAIL (`cw18-residual-…/evidence/07_save.png`).

**Vì sao không phải bug:** Đây là **validate đúng**. Muốn assert «Lưu OK» phải chỉnh giờ bắt đầu **tương lai** rồi mới Lưu. Không lấy toast này làm Application Bug.

### N-26 · HKG_TLT_112 — trùng tên nhóm Mat/MAT (không phân biệt hoa/thường)

**QA:** 19/11/2026 · không cần thiết · gỡ khỏi #8724 / L-144.

**Triệu chứng:** Thêm nhóm `Mat` rồi `MAT` trong cùng phiên vẫn lưu được cả hai (lượt full-tl-d102 19/11).

**Vì sao không phải bug:** QA chốt **không bắt buộc** chặn trùng tên không phân biệt hoa/thường cho nhóm tài liệu. Không giữ trong phạm vi #8724; không log riêng.

**Excel 03/12/2026:** `Kết quả Dev` = **Passed** (không để Not test).

### N-29 · HKG_TLT_113 / TLT_116 / TLT_120 / TLT_128 — FAIL ảo TOOL (03/12)

**QA:** 03/12/2026 · ghi **Passed** (không Not test).

**Vì sao không phải bug sản phẩm:**
- TLT_113: scrape độ dài=0 trong khi ảnh thấy A×256 trên cây.
- TLT_116: scrape dính `RootGroupName`+tên; UI đã trim.
- TLT_120: assert còn tìm «Tài liệu chung» trong khi UI RootGroupName (#8920).
- TLT_128: evaluate «nút xóa» dính «Xóa Chủ trì» ngoài vùng nhóm ND.

### N-27 · HKG_DBP_85 — thêm diễn biến sau phiên Hoàn thành (#8518)

**QA:** 20/11/2026 · ADO [#8518](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8518) · xóa L-116.

**Triệu chứng:** Kết thúc phiên → panel Diễn biến vẫn còn ô thêm; thêm được nội dung mới.

**Vì sao không phải bug:** Được phép thêm diễn biến sau khi phiên họp đã hoàn thành. Kỳ vọng cũ «chỉ đọc / không thêm» (D-98) **bãi** theo D-103 / R-21. Không log lại cùng triệu chứng.

### N-28 · HKG_DHP_88 — thêm thành phần sau phiên Đã kết thúc (#8519)

**QA:** 20/11/2026 · ADO [#8519](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8519) · xóa L-117.

**Triệu chứng:** Phiên đã kết thúc → còn nút «Thêm thành phần»; chọn/lưu người mới được.

**Vì sao không phải bug:** Được phép thêm thành phần sau khi phiên đã kết thúc. Kỳ vọng cũ «không thêm» (D-98) **bãi** theo D-103 / R-21. Không log lại cùng triệu chứng.

### N-30 · HKG_DV_26 / HKG_NTG_17 — FAIL d105-dv-ntg-rest 07/12 (Automation Issue)

**QA vận hành:** 07/12/2026 · không tạo ADO · E-05 Automation Issue

**DV_26:** API DELETE báo `gone=true` nhưng ô tìm cây vẫn `nodes=2` (trùng node/cache UI). Chưa chứng minh xóa thất bại trên sản phẩm.

**NTG_17:** kỳ vọng 2 nhóm cùng user; đo `rows=1` — khả năng lọc/tạo nhóm thứ hai lỗi harness (picker TV timeout cùng lượt). Chạy lại với seed ổn định trước khi log sản phẩm.

### N-31 · HKG_NTG_18 — picker còn «Đơn vị» (#9064) — không phải bug

**QA:** 07/12/2026 · ADO [#9064](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9064) · xóa L-222.

**Triệu chứng:** Nhóm tổng hợp › Thêm thành viên → picker hiện «Cá nhân» và «Đơn vị».

**Vì sao không phải bug:** Nhóm **được phép** thêm thành viên là đơn vị. Kỳ vọng cũ D-105 «Thành viên chỉ User» / `HKG_NTG_18` cấm Đơn vị là **sai rule** (mâu thuẫn filter Thành phần Cá nhân+Đơn vị). Siết D-105 + NTG-BR02 + TC/runner; không log lại cùng triệu chứng.

### N-32 · HKG_DV_38 — Sắp xếp Đơn vị không mở modal (#9067) — không phải bug

**QA:** 07/12/2026 · ADO [#9067](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9067) · xóa L-225.

**Triệu chứng:** Bấm «Sắp xếp» trên màn Đơn vị → không mở modal/drawer (`sortUiOpen=false`).

**Vì sao không phải bug:** Sắp xếp là **chế độ trên list**: hiện nút lên/xuống và/hoặc kéo thả, tooltip «Sắp xếp bằng kéo thả hoặc nút lên / xuống», nút «Xong sắp xếp». Không bắt buộc modal. Kỳ vọng runner/TC cũ «mở modal» sai; evidence `HKG_DV_38__sort.png` đã thấy UI inline. Siết `HKG_DV_38` + runner; không log lại.

### N-33 · HKG_DHP_28 / L-101 — nội dung hết giờ không tự kết thúc

**QA:** 24/12/2026 · D-124 · chưa đóng ADO [#8495](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8495) trong lượt này.

**Triệu chứng:** Tới giờ kết thúc, nội dung không tự chuyển «Đã kết thúc» / API còn status đang diễn ra.

**Vì sao không phải bug:** Nội dung có thể kéo dài hơn ngoài dự tính. QA chốt chỉ cần hiện cảnh báo; không bắt nội dung tự kết thúc. Không log lại triệu chứng «nội dung không tự kết thúc».

### N-29 · HKG_MOI_40 — FAIL batch P1 không đủ căn cứ log sản phẩm

**QA:** 27/11/2026 · không tạo ADO · Automation Issue (E-05)

**Triệu chứng:** Batch ghi FAIL `hasInOu=false` khi mời ĐV X và mở danh sách cử.

**Vì sao không log bug:** Ảnh evidence mở drawer **«Ủy quyền thay mặt cá nhân»** (UQ cá nhân), không phải UI phân công/ủy quyền **đơn vị** theo TC G8. Chưa đo đúng control → không kết luận «cử được người ngoài ĐV». Sửa harness (mở đúng drawer ĐV / QL lịch) rồi chạy lại; giữ FAIL lịch sử để truy vết.

### N-33 · HKG_DHP_28 / L-101 — nội dung hết giờ không tự kết thúc

**QA:** 24/12/2026 · D-124 · chưa đóng ADO [#8495](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8495) trong lượt này.

**Triệu chứng:** Tới giờ kết thúc, nội dung không tự chuyển «Đã kết thúc» / API còn status đang diễn ra.

**Vì sao không phải bug:** Nội dung có thể kéo dài hơn ngoài dự tính. QA chốt chỉ cần hiện cảnh báo; không bắt nội dung tự kết thúc. Không log lại triệu chứng «nội dung không tự kết thúc».
