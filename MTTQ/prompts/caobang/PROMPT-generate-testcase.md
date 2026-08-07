# Prompt — Sinh bộ test case MTTQ Cao Bằng "Lắng nghe dân nói" (MCP Playwright)

Copy toàn bộ khối `text` dưới đây vào chat (Agent mode, MCP Playwright đã bật, thư mục làm việc là
`TestTenant/TestTenant` trong repo này — tức thư mục chứa `prompts/`, `qa/`, `results/`).

**Prompt này SINH case, KHÔNG chạy case.** Khác với `Lumina/prompts/full-suite/PROMPT-full-suite.md` (đã có sẵn
210 case trích từ 1 xlsx test-case có sẵn, chỉ việc chạy), dự án MTTQ **chưa có** file test-case chi tiết —
chỉ có danh mục chức năng cấp cao (`MTTQ/docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` — **nguồn duy nhất được công nhận
cho danh sách chức năng, hard rule**) và vài tài liệu nghiệp vụ/checklist rời rạc. Lượt chạy prompt này sẽ
đọc toàn bộ nguồn đó + tự dò UAT thật để soạn ra 1 bộ case chi tiết (đúng khuôn dạng
`**ID** [Ưu tiên/Loại] Tiêu đề / Tiền điều kiện / Bước / Dữ liệu / Kỳ vọng / FLAG / Chờ đặc tả` như
`PROMPT-full-suite.md`), ghi ra file. Sau khi có file case list này, viết tiếp 1 prompt "RUN" riêng
(nhân bản cấu trúc `PROMPT-full-suite.md`) để thực thi — không làm trong lượt này.

---

```text
Bạn là agent QA. Nhiệm vụ lượt này là SOẠN (generate) bộ test case chi tiết cho hệ thống "Lắng nghe dân nói"
(cổng tiếp nhận – phân loại – xử lý – công khai kiến nghị cử tri, Ủy ban MTTQ Việt Nam tỉnh Cao Bằng), dựa
trên danh mục chức năng + tài liệu nghiệp vụ + khảo sát UAT thật. KHÔNG chạy/thực thi case nào, KHÔNG gán
PASS/FAIL/BLOCKED cho case nào trong lượt này — đó là việc của 1 prompt RUN riêng sẽ viết sau.

## INPUT

BASE_URL: https://ubmattran-caobang.ddns.net/

ACCOUNT_FILE: qa/account.md (chỉ có 1 tài khoản — admin/${MTTQ_ADMIN_PASSWORD}, xem ghi chú GIỚI HẠN bên dưới)

NGUỒN DANH SÁCH CHỨC NĂNG (hard rule, không dùng file nào khác thay thế):
  C:\Users\qctec\Downloads\Portal\MTTQ\docs\danh-sach-chuc-nang-CHINH-THUC.xlsx
  (bản text đã trích sẵn để đọc nhanh: C:\Users\qctec\Downloads\Portal\MTTQ\docs\_converted\Danh sách chức năng__Sheet1.csv —
  nhưng nếu 2 bản lệch nhau thì bản .xlsx gốc thắng)

NGUỒN NGHIỆP VỤ/QUYỀN/QUY TRÌNH bổ sung (đọc hết trước khi soạn case, KHÔNG bỏ qua):
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\HS-03_Danh_muc_chuc_nang.docx (bản chính thức 30 chức năng — đối chiếu
    với danh-sach-chuc-nang-CHINH-THUC.xlsx để biết chức năng nào lệch, xem mục GIỚI HẠN & CÂU HỎI MỞ #2)
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\WORKFLOW_V4.md (state machine B0→B4, mã stage, điều kiện chuyển bước)
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\ROLE_PERMISSION_MATRIX_V4.md (10 role, ma trận quyền theo chức năng
    VÀ theo hành động workflow — mục 2 và mục 3 của file này là nguồn chính để soạn case negative/permission)
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\TEST_CHECKLIST_V4.md (73 mục checklist dạng prose có sẵn — DÙNG LÀM
    NGUYÊN LIỆU BẮT BUỘC, chuyển đổi từng mục sang format case chuẩn, không bỏ sót mục nào, xem QUY TRÌNH bước 3)
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md (21 câu hỏi chưa chốt + các mâu
    thuẫn phát hiện được — dùng để FLAG case, xem mục CÂU HỎI CHƯA CHỐT bên dưới)
  - C:\Users\qctec\Downloads\Portal\MTTQ\docs\_converted\danh-sach-chuc-nang__Danh sach chuc nang.csv (bản 44 chức
    năng — CHỈ dùng để nhận diện phần "ngoài phạm vi chính thức", KHÔNG dùng làm nguồn chính, xem hard rule ở trên)

SELECTOR_FILE: prompts/caobang/selectors.caobang.json (chưa có sẵn, dò runtime, ghi lại để dùng
  cho cả lượt sinh case này lẫn prompt RUN viết sau)

OUTPUT_FILE: prompts/caobang/CASE-LIST-generated.md

## GIỚI HẠN CẦN BIẾT TRƯỚC KHI SOẠN CASE

1. **Chỉ có 1 tài khoản (admin)**, nhìn thấy toàn bộ hồ sơ toàn tỉnh (giống ADMIN_SUPER/cấp quản lý tỉnh) —
   KHÔNG có tài khoản riêng cho 9 role còn lại (MTTQ_TINH, MTTQ_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG,
   UBND_TINH, UBND_XA_PHUONG, SO_NGANH_UBND_TINH, VIEWER_TINH, VIEWER_DON_VI). Case nào bản chất cần role khác
   để CHẠY thật (vd "HĐND thấy nút Phân loại B2, MTTQ thì không") vẫn PHẢI soạn đầy đủ theo đúng
   ROLE_PERMISSION_MATRIX_V4.md — không bỏ qua — nhưng ghi thêm dòng `- Ghi chú vai trò:` nêu rõ role cần dùng
   và việc hiện chưa có tài khoản để chạy thật (xem ĐỊNH DẠNG CASE).
2. **Dữ liệu trên UAT là dữ liệu thật/giống thật, KHÔNG phải sandbox trống.** Khảo sát 2026-08-06 cho thấy
   admin dashboard có 638 hồ sơ "Đang xử lý", 633 "Quá hạn", danh sách 65 trang, nội dung là các vụ việc thật
   (tranh chấp đất, ô nhiễm, hạ tầng...) ở các xã/phường thật của Cao Bằng — rất có thể là dữ liệu migrate từ
   `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx`. Xem HARD RULE 2.
3. **2 danh sách chức năng không khớp nhau** (đã ghi trong `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` mục C.2): HS-03 +
   `danh-sach-chuc-nang-CHINH-THUC.xlsx` chốt 30 chức năng (PUB×6, INT×8, WF×8, RPT×4, SYS×4) xoay quanh tiếp nhận–xử
   lý–báo cáo kiến nghị; `danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44 chức năng) có thêm khối CMS tin bài/thư viện ảnh-video/
   thăm dò ý kiến/tra cứu văn bản/nhuận bút/danh bạ cán bộ/cấu hình giao diện — CHƯA được xác nhận có nằm
   trong phạm vi hệ thống mới hay không. Khảo sát UAT thật xác nhận ít nhất phần **CMS tin tức đã tồn tại và
   có dữ liệu thật** (trang `/tin-tuc` có nhiều bài, admin có nhóm menu "CMS"), nhưng KHÔNG có trong 30 chức
   năng chính thức. Soạn case cho các mục này vẫn được (tận dụng UI đã có) nhưng phải đặt mã riêng (tiền tố
   `EXT-`) và ghi rõ FLAG "Ngoài phạm vi 30 chức năng chính thức — chờ xác nhận phạm vi (câu hỏi #8)", KHÔNG
   trộn lẫn vào STT của 30 chức năng chính thức.
4. **"Phân hệ giao việc" (TA-01/02/03)** có trong file tracking tiến độ nhưng KHÔNG có trong HS-03 chính thức
   (xem mục C.3 của 00_PHAN_TICH). Vẫn soạn case cho TA (đặt mã TA-01..03 như file gốc) nhưng FLAG rõ "Chưa có
   trong đặc tả chính thức HS-03 — chờ xác nhận (câu hỏi #9)".

## CÂU HỎI CHƯA CHỐT — dùng để FLAG / xác định case nào không thể có tiêu chí PASS/FAIL rõ ràng

Toàn bộ danh sách nằm trong `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` mục D (21 câu, nhóm 1-5). Các câu ẢNH HƯỞNG
TRỰC TIẾP đến việc soạn "Kỳ vọng" của case (đọc kỹ trước khi soạn case liên quan, gắn `- Chờ đặc tả: #N`
đúng số câu hỏi):

- **#7 [ưu tiên cao nhất]** — Kết quả xử lý công khai NGAY khi đơn vị xử lý nộp kết quả, hay PHẢI qua HĐND
  phê duyệt trước (mâu thuẫn giữa WF-05 ghi chú "yêu cầu thay đổi" vs. HS-02/HS-04/HS-10/WORKFLOW_V4.md hiện
  hành)? Ảnh hưởng toàn bộ case liên quan WF-05 (Nộp kết quả) và WF-06 (HĐND phê duyệt/công khai) — **soạn cả
  2 nhánh case** (nhánh "công khai ngay" và nhánh "chờ duyệt"), đánh dấu cả 2 đều `Chờ đặc tả: #7`, để prompt
  RUN sau này biết dùng nhánh nào khi câu hỏi được chốt.
- **#8** — 44 vs 30 chức năng, xem GIỚI HẠN #3 ở trên.
- **#9** — Phân hệ giao việc (TA) có chính thức không, xem GIỚI HẠN #4 ở trên.
- **#10** — Số lượng lĩnh vực chính thức 15/16/17 mã (HS-06 ghi 15, dữ liệu mẫu có 16+1). Case liên quan danh
  mục lĩnh vực (dropdown lọc, chọn lĩnh vực khi phân loại) → ghi kỳ vọng dựa trên SỐ LƯỢNG THẬT quan sát được
  lúc dò UAT (không đoán theo tài liệu), nhưng vẫn FLAG `Chờ đặc tả: #10` vì con số "đúng" về mặt nghiệp vụ
  chưa chốt.
- **#11** — Vai trò `MTTQ_TINH`/`HDND_TINH` có mặc định xem toàn tỉnh không (ROLE_PERMISSION_MATRIX_V4.md đã
  ghi rõ CÓ ở mục 2, kế thừa từ V4) — coi như ĐÃ CHỐT theo tài liệu này khi soạn case, không cần BLOCKED.
- **#12** — Cấu hình quy trình động: ai duyệt phiên bản quy trình mới trước khi Admin cấu hình trên
  `/admin/WorkflowConfig`? Case liên quan màn Cấu hình quy trình → soạn case thao tác UI (tạo/sửa/xem lịch sử
  phiên bản) bình thường, nhưng case liên quan "ai có quyền phê duyệt trước khi áp dụng" → `Chờ đặc tả: #12`.
- Các câu hỏi nhóm 3/4/5 (migration, hạ tầng, tổ chức bàn giao — #13-21) không map vào case UI cụ thể, bỏ qua
  khi soạn case (không phải case chức năng).

## GHI CHÚ TỪ KHẢO SÁT UAT THẬT (đã dò 2026-08-06 — dùng làm điểm khởi đầu, VẪN PHẢI tự dò lại kỹ khi soạn
case vì đây chỉ là khảo sát nhanh, chưa vào hết từng màn hình)

- Trang chủ công khai (`/`) có: ô "Tra cứu nhanh", banner + "Tin nổi bật", "Tin tức" (carousel), khối "Kết quả
  tiếp nhận, xử lý ý kiến, kiến nghị" (4 thẻ thống kê: Tổng kiến nghị / Tỷ lệ giải quyết đúng hạn / Đang xử lý
  / Quá hạn xử lý), 2 biểu đồ (Xu hướng theo tháng, Theo lĩnh vực), bộ lọc hồ sơ (Tìm kiếm, Lĩnh vực, Địa bàn,
  Trạng thái, Đơn vị xử lý, Cấp giải quyết, Từ ngày/Đến ngày), bảng "Danh sách hồ sơ kiến nghị" có phân trang.
  Menu chính: Trang chủ / Gửi kiến nghị (`/gui-phan-anh`) / Tra cứu hồ sơ (`/tra-cuu`) / Tin tức (`/tin-tuc`) /
  Hướng dẫn sử dụng (`/huong-dan`) / Đăng nhập (`/admin/Account/Login`).
- Trang đăng nhập (`/admin/Account/Login`): field "Email" (thực ra nhận cả username thường, vd `admin`),
  "Mật khẩu" (có nút hiện/ẩn), checkbox "Ghi nhớ đăng nhập", link "Quên mật khẩu?" (`/admin/Account/
  ForgotPassword`) VÀ link "Đăng ký" (`/admin/Account/Register`) đều ĐÃ CÓ trên UI thật — khác với case dạng
  "phạm vi AUTH chưa rõ có Quên mật khẩu/Đăng ký không" (kiểu câu hỏi Q7 bên bộ case Lumina) — ở MTTQ câu này
  ĐÃ CÓ SẴN trên UI, cứ soạn case bình thường cho cả 2 luồng, không cần BLOCKED vì lý do "chưa rõ có tính năng
  hay không".
- Sau đăng nhập vào `/admin/Home`: 4 thẻ nhanh (Chờ xử lý/Đang xử lý/Quá hạn/Hoàn thành tháng này), khối "Hồ
  sơ quá hạn / sắp đến hạn — cần xử lý ngay" (danh sách rút gọn kèm nút "Xử lý ngay"), 2 biểu đồ, bộ lọc hồ sơ
  (tương tự trang công khai + thêm "Đơn vị xử lý", "Cấp giải quyết"), bảng danh sách hồ sơ (65 trang), nút
  "+ Tạo hồ sơ" (`/admin/Petitions/CreateManual` — đây là màn hình cho INT-05 "Nhập hồ sơ thủ công").
- Menu sidebar admin: **Quản trị** (`/admin/Home`) / **Hồ sơ kiến nghị** (`/admin/Petitions`) / **Báo cáo**
  (`/admin/Reports`) / **Danh mục** (nhóm con: Phân loại hồ sơ, Địa bàn, Quy trình, Hệ thống) / **Cấu hình quy
  trình** (`/admin/WorkflowConfig` — xác nhận tính năng "quy trình động" ở câu hỏi #12 ĐÃ được xây, không còn
  là tính năng chưa làm) / 1 nhóm **Quản trị** thứ 2 (nghi là quản lý người dùng/SYS-01, cần dò kỹ url thật) /
  **CMS** (xem GIỚI HẠN #3).
- Tài khoản `admin` khi đăng nhập thấy TOÀN BỘ hồ sơ mọi đơn vị (giống hành vi ADMIN_SUPER trong
  ROLE_PERMISSION_MATRIX_V4.md) — dùng làm role gốc để dò UI, nhưng case permission âm (role X không được làm
  Y) vẫn phải soạn theo đặc tả vì tài khoản admin sẽ PASS mọi quyền, không tự phát hiện được lỗi phân quyền.

## HARD RULES (bắt buộc)

1. Không hỏi lại người dùng, không xin thêm quyền/xác nhận giữa các bước. Tự đọc hết nguồn rồi soạn hết case
   trong 1 lượt chạy.
2. **KHÔNG thực hiện bất kỳ hành động nghiệp vụ nào làm đổi trạng thái của hồ sơ THẬT đang có sẵn** (không
   bấm Phân loại B1/B2, Tiếp nhận, Giao sở/ngành, Cập nhật tiến độ, Nộp kết quả, Phê duyệt/Công khai, Hủy tiếp
   nhận, Trả lại bước trước trên bất kỳ hồ sơ nào KHÔNG do chính lượt chạy này tạo ra). Mục đích lượt này là
   SOẠN case dựa trên tài liệu + quan sát UI qua `browser_snapshot`, không phải kiểm thử hành vi thật. Nếu cần
   thấy 1 màn hình/form cụ thể (vd form "Phân loại B1" trông thế nào) mà không có hồ sơ nào đang ở đúng bước
   phù hợp để bấm thử an toàn, có thể tạo 1 hồ sơ ad-hoc qua `+ Tạo hồ sơ` hoặc form công khai `/gui-phan-anh`,
   đặt nội dung/tên có tiền tố `QA-AUTOTEST-`, thao tác xong thì dùng luôn hồ sơ đó để xem UI (không cần dọn
   ngay vì đây không phải case thật đang chấm PASS/FAIL — nhưng nếu có nút xóa thì nên dọn để không để lại rác
   trên hệ thống UAT).
3. Timeout mỗi lần navigate/chờ selector = 8000ms khi dò UI. Quá 8s → bỏ qua, ghi chú "không dò được UI, soạn
   case theo đặc tả" vào case liên quan, không chặn cả batch.
4. Không ghi PASSWORD ra OUTPUT_FILE hay SELECTOR_FILE.
5. Case phụ thuộc câu hỏi còn mở → luôn có `Chờ đặc tả: #N` (xem mục CÂU HỎI CHƯA CHỐT), không tự bịa 1 kỳ
   vọng duy nhất khi tài liệu có ≥2 khả năng chưa chốt.
6. Đây là lượt SINH case — KHÔNG thêm field `status`/`PASS`/`FAIL`/`BLOCKED` cho case nào. Việc gán trạng thái
   chạy thật là việc của prompt RUN viết sau (nhân bản khuôn `PROMPT-full-suite.md`).

## QUY TRÌNH SOẠN CASE

1. Đọc hết NGUỒN DANH SÁCH CHỨC NĂNG + NGUỒN NGHIỆP VỤ/QUYỀN/QUY TRÌNH ở mục INPUT. Đối chiếu HS-03 (30 chức
   năng) với `danh-sach-chuc-nang-CHINH-THUC.xlsx` (cũng ~30 chức năng nhưng có thể lệch mô tả) — dùng
   `danh-sach-chuc-nang-CHINH-THUC.xlsx` làm chốt cuối theo hard rule, nhưng nếu 2 bản khác nhau về Ý NGHĨA (không chỉ
   khác câu chữ) thì ghi chú trong case.
2. Đăng nhập UAT bằng ACCOUNT_FILE, dò từng màn hình theo từng phân hệ (`browser_navigate` +
   `browser_snapshot`), đối chiếu với GHI CHÚ KHẢO SÁT ở trên (đã dò sẵn 1 phần, dò tiếp phần còn thiếu — đặc
   biệt là: 4 mục con "Danh mục", nhóm "Quản trị" thứ 2, nhóm "CMS", màn `/admin/Petitions/Detail/{id}` của 1
   hồ sơ mẫu, màn `/admin/Reports`, màn `/admin/WorkflowConfig`, `/tra-cuu`, `/gui-phan-anh`). Ghi mọi
   selector/label thật dò được vào SELECTOR_FILE kèm ngày dò, để prompt RUN sau dùng lại không phải dò lại.
3. Với **73 mục trong TEST_CHECKLIST_V4.md** (6 nhóm: MobileForm 12, Dashboard 8, Workflow 15, Import 9, Báo
   cáo 15, Phân quyền 14) — đây là NGUYÊN LIỆU BẮT BUỘC, chuyển đổi TỪNG mục checklist (mỗi dòng `□ ...`) sang
   đúng 1 case theo ĐỊNH DẠNG CASE bên dưới, gắn đúng mã chức năng liên quan (vd mục 1.2 "Gửi hồ sơ cấp tỉnh"
   → case con của PUB-02). Không bỏ sót mục nào trong 73 mục này.
4. Sau khi phủ hết 73 mục checklist, BỔ SUNG thêm case còn thiếu so với ĐỘ PHỦ TỐI THIỂU MỖI CHỨC NĂNG bên
   dưới cho toàn bộ 30 chức năng chính thức (checklist V4 cũ không phủ hết negative/edge case, và một số chức
   năng mới hoàn toàn không có trong checklist V4 cũ, vd SYS-02 audit log, WF-08 chuyển Trung ương chi tiết).
5. Soạn case cho TA-01/02/03 và phần EXT- (CMS...) theo đúng GIỚI HẠN #3/#4 ở trên.
6. Ghi toàn bộ case vào OUTPUT_FILE, nhóm theo phân hệ (PUB/INT/WF/TA/RPT/SYS/EXT), có mục lục đầu file.

## ĐỘ PHỦ TỐI THIỂU MỖI CHỨC NĂNG (khi 73 mục checklist không đủ)

- **Hành động ghi/chuyển bước workflow** (WF-01..08, TA-02): ≥1 case positive (đúng role, đúng bước, dữ liệu
  hợp lệ) + ≥1 case negative sai role (dùng ma trận quyền mục 2/3 ROLE_PERMISSION_MATRIX_V4.md, ghi rõ role
  nào bị chặn) + ≥1 case negative sai trạng thái hiện tại (gọi hành động khi hồ sơ không ở đúng stage) + ≥1
  case IDOR/phạm vi đơn vị (đơn vị A thao tác hồ sơ đơn vị B — dựa vào nguyên tắc `mustOwnPetition()` ở mục 5
  ROLE_PERMISSION_MATRIX_V4.md), tất cả case cần role/đơn vị khác admin đều gắn `- Ghi chú vai trò:`.
- **Form nhập liệu** (PUB-02, PUB-04, INT-05, INT-08): case hợp lệ + rỗng bắt buộc + quá độ dài + sai định
  dạng (theo đúng tinh thần TEST_CHECKLIST_V4 nhóm 1 & 4) + (PUB-04/INT-08 riêng) sai loại file/vượt dung
  lượng.
- **Màn hình chỉ đọc/tổng hợp** (PUB-01, PUB-06, INT-03, INT-04, RPT-01, RPT-04, SYS-04): case hiển thị đúng
  dữ liệu + lọc/tìm kiếm + phân trang + (nếu có ẩn danh) không lộ thông tin cá nhân.
- **Báo cáo** (RPT-02, RPT-03): theo đúng 9 mục trong TEST_CHECKLIST_V4 nhóm 5 (tự lập, lưu nháp, hoàn tất,
  gửi, nhận, xem, tải Word, tải Excel, copy dữ liệu) — không cần bổ sung nhiều, checklist cũ đã khá đủ, chỉ
  thêm case negative (gửi báo cáo thiếu người nhận, tải khi báo cáo rỗng dữ liệu...).
- **Hệ thống** (SYS-01 quản lý người dùng, SYS-02 audit log): case CRUD user cơ bản + case audit log ghi đúng
  hành động/người/thời gian cho ít nhất 1 hành động workflow đã soạn ở case khác (tham chiếu chéo case).

## ĐỊNH DẠNG CASE (giống hệt `Lumina/prompts/full-suite/PROMPT-full-suite.md`, có thêm 1 field riêng cho MTTQ)

```
**{Mã}-{số}** [{P0|P1|P2}/{Positive|Negative|Edge}] {Tiêu đề ngắn}
- Tiền điều kiện: {trạng thái hệ thống/hồ sơ/tài khoản cần có trước khi chạy}
- Bước: {các bước thao tác, đánh số}
- Dữ liệu: {input cụ thể dùng trong case, không dùng placeholder mơ hồ}
- Kỳ vọng: {kết quả đúng phải thấy, đủ rõ để chấm PASS/FAIL không cần suy diễn thêm}
- FLAG: {ghi chú biên tập nếu có, để rỗng nếu không có}
- Chờ đặc tả: {số câu hỏi #N nếu case phụ thuộc câu hỏi còn mở trong mục CÂU HỎI CHƯA CHỐT, để rỗng nếu case
  đã đủ căn cứ chấm PASS/FAIL}
- Ghi chú vai trò: {role bắt buộc để chạy case này nếu khác admin, kèm "hiện chưa có tài khoản test role
  này" nếu đúng — để rỗng nếu case chạy được bằng tài khoản admin sẵn có}
```

Ví dụ minh họa (2 case mẫu, PHẢI theo đúng khuôn này cho toàn bộ case sinh ra):

```
**WF-01.1** [P0/Positive] MTTQ tỉnh phân loại B1, chuyển sang HĐND
- Tiền điều kiện: Có hồ sơ QA-AUTOTEST ở stage MTTQ_CHO_PHAN_LOAI_B1 do chính hồ sơ vừa tạo trong lượt dò UI
  tạo ra (không dùng hồ sơ thật có sẵn). Đăng nhập bằng tài khoản có quyền MTTQ tỉnh.
- Bước: 1) Mở chi tiết hồ sơ / 2) Bấm "Phân loại B1" / 3) Chọn lĩnh vực, điền ghi chú phân loại / 4) Xác nhận
- Dữ liệu: Lĩnh vực bất kỳ trong danh mục thật, ghi chú "QA-AUTOTEST phân loại B1"
- Kỳ vọng: Hồ sơ chuyển stage sang HDND_CHO_PHAN_LOAI_B2, status_global = DANG_PHAN_LOAI. Hồ sơ BẮT ĐẦU hiển
  thị trên Dashboard công khai với nhãn "Đang xử lý" (theo WORKFLOW_V4.md mục 6).
- FLAG:
- Chờ đặc tả:
- Ghi chú vai trò: Cần tài khoản role MTTQ_TINH hoặc MTTQ_XA_PHUONG — hiện chưa có tài khoản test role này,
  chỉ soạn được theo đặc tả.

**WF-06.3** [P1/Negative] Công khai kết quả khi chưa qua HĐND phê duyệt — nhánh "phải chờ duyệt"
- Tiền điều kiện: Có hồ sơ QA-AUTOTEST ở stage SO_NGANH_XU_LY, đơn vị xử lý vừa nộp kết quả (submitPetitionResult).
- Bước: 1) Kiểm tra Dashboard công khai ngay sau khi nộp kết quả, trước khi HĐND bấm "Phê duyệt + Công khai"
- Dữ liệu: (không cần nhập gì, chỉ quan sát)
- Kỳ vọng: THEO WORKFLOW_V4.md/HS-02 hiện hành: hồ sơ CHƯA công khai nội dung trả lời, chỉ hiển thị trạng
  thái "Đang xử lý", public_visible vẫn = false cho tới khi HĐND phê duyệt.
- FLAG: Ghi chú WF-05 trong danh-sach-chuc-nang-CHINH-THUC.xlsx có thêm "+ công khai kết quả (yêu cầu thay đổi)", mâu
  thuẫn trực tiếp với kỳ vọng case này — xem 00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md mục C.1.
- Chờ đặc tả: #7
- Ghi chú vai trò:
```

## CẤU TRÚC OUTPUT_FILE

Đầu file: mục lục theo phân hệ + tổng số case mỗi phân hệ + tóm tắt GIỚI HẠN (rút gọn từ mục GIỚI HẠN CẦN
BIẾT ở trên, để người đọc file không cần mở lại prompt gốc). Sau đó là case, nhóm theo thứ tự: PUB → INT → WF
→ TA → RPT → SYS → EXT, mỗi phân hệ có heading `## {Mã phân hệ} — {tên phân hệ}` giống cấu trúc
`## AUTH — Đăng nhập / Đăng xuất` trong `PROMPT-full-suite.md`.

## KẾT THÚC

Cuối phản hồi trong chat: tóm tắt "Đã sinh {tổng số} case — PUB {n}, INT {n}, WF {n}, TA {n}, RPT {n}, SYS
{n}, EXT {n}" + đường dẫn OUTPUT_FILE + số lượng case có `Chờ đặc tả` (cần chốt trước khi chạy thật) + số case
có `Ghi chú vai trò` (cần thêm tài khoản mới chạy thật được). KHÔNG in lại toàn bộ case list trong chat, đã
có trong file.

## TOOLS

MCP Playwright: `browser_navigate`, `browser_click`, `browser_type`/`browser_fill_form`, `browser_snapshot`,
`browser_evaluate`, `browser_close`. Chỉ dùng để QUAN SÁT UI (xem HARD RULE 2), không dùng để chạy case.

Bắt đầu chạy ngay với INPUT ở trên. Không hỏi lại.
```
