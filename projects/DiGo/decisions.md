# Quyết định đã chốt — DiGo

Nghiệp vụ / kỹ thuật **đã được người xác nhận** nhưng chưa (hoặc chưa đủ) trong tài liệu nguồn.
Agent bắt buộc đọc file này trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`, không phải ở đây.

Ngày ghi dạng tuyệt đối — file này sống lâu hơn trí nhớ người viết ra nó.

---

### D-02 · Tài liệu duy nhất là tờ trình, không phải đặc tả
- **Chốt:** 2026-08-20 · QA sau khi đọc hết tài liệu
- **Kết luận:** `docs/Bao_cao_Nen_tang_Thon_ban_so_So_KHCN_Lang_Son_1 (1).docx` là **báo cáo của Sở
  KH&CN Lạng Sơn trình UBND tỉnh xin chủ trương**, tháng 8/2026. Sản phẩm tên **«Thôn bản số»** —
  nền tảng số tương tác Xã – Thôn.
- **Dùng được cho:** hiểu nghiệp vụ, 3 nhóm người dùng, 8 nhóm chức năng, 5 luồng chính (§V của báo
  cáo mô tả theo từng bước).
- **KHÔNG dùng được cho:** viết test case chi tiết — không có màn hình, tên trường, quy tắc kiểm tra,
  tên trạng thái, thông báo lỗi, ma trận phân quyền.
- **Hệ quả bắt buộc nhớ:** các con số trong báo cáo ("dưới 05 phút", "trên 90%", "01 phút") là **mục
  tiêu chính sách trong tờ trình**, không phải tiêu chí nghiệm thu. Không được biến thành assert
  (`K-01`) — xem `D-13` (đóng Q-DIGO-13).
- **Thêm một điều báo cáo tự khai:** các phân hệ *"đều đã có sản phẩm hoàn chỉnh của doanh nghiệp
  công nghệ số trong nước"*, triển khai *"chủ yếu là cài đặt, tùy biến"*. Đã **hiệu chỉnh** bởi
  `D-08`: sản phẩm do **bên mình** xây.

### D-01 · Dự án mới nhận, mới có URL và một tài khoản
- **Chốt:** 2026-08-19 · QA
- **Kết luận:** nhận `https://digital-gov.ddns.net/` + một tài khoản `admin`. **Chưa có tài liệu
  nào**, `docs/` rỗng. **Server đang tắt** — đã kiểm, không kết nối được và DNS không phân giải.
- **Cập nhật:** server từng trả HTTP 200 (2026-08-21) nhưng QA 2026-08-22 xác nhận **Q-DIGO-02 vẫn
  chưa** — chưa coi môi trường sẵn sàng chạy. Xem `pending/` Q-DIGO-02.

### D-03 · Có dữ liệu thật — cấm security / tải nặng; dọn bằng API (đóng Q-DIGO-03)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** môi trường **có dữ liệu thật**.
- **Cấm:** lane `security` · case tải nặng · **không** đụng / xuất dữ liệu cá nhân nhạy cảm (dân
  cư, hộ nghèo, đối tượng chính sách…) vào file kết quả — dùng alias (`D-04`).
- **Cleanup:** sau mỗi case (hoặc cuối batch đã tạo dữ liệu test) **phải gọi API để xoá** — không
  để rác trên hệ có dữ liệu thật. Verify đã mất (`D-02` v1.1). Tiền tố nhận diện `QA-AUTOTEST` khi
  tạo được trên UI/API.
- **Được mutate:** chỉ trên dữ liệu test tự tạo; không sửa/xoá dữ liệu nghiệp vụ thật.

### D-04 · Gen TC Web + App, tránh trùng (đóng Q-DIGO-10)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** gen test case cho **cả web và app**.
- **Cách viết:** luồng/chức năng **chung** → một case, ghi nền tảng `[Both]` / ghi chú Web+App.
  Phần **riêng** nền tảng → case riêng `[Web]` hoặc `[App]`. **Không** nhân đôi step y hệt làm dài bộ.
- **Phase hiện tại:** phân tích tài liệu + **gen dần** TC để khi web sẵn sàng tester join được và
  hiểu đúng luồng (dự án gấp) — `D-07`.

### D-05 · Phase Tester: phân tích + gen dần trước khi web sẵn (cập nhật Q-DIGO-04)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** phần mềm **đang được dev triển khai**. Chưa bổ sung tài khoản theo vai trò.
- **Việc QA làm ngay:** phân tích tài liệu + gen TC dần (blueprint / case mức luồng + chỗ hở),
  **không** chờ đủ account mới bắt đầu viết. Khi web sẵn → join chạy; thiếu account → `BLOCKED`
  (`K-01`), không bịa.
- **Q-DIGO-04** vẫn treo về ma trận quyền / cấp account — không chặn gen.

### D-06 · ADO bug board = GovServices-Platform (đóng Q-DIGO-06)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** log bug vào org `bpn25106`, project **`GovServices-Platform`**, team
  **`GovServices-Platform Team`**.
- **Sprint mẫu (URL taskboard):**  
  `…/GovServices-Platform/Sprint 34-2026 form 17-8 to 21-8`  
  Path iteration: `GovServices-Platform\Sprint 34-2026 form 17-8 to 21-8` — đã ghi
  `ado-sprints.yml` + `bug-routing.yml`.

### D-07 · Lịch join test / demo khách (đóng Q-DIGO-07)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - **~2026-08-24:** có thể join test
  - **~2026-08-25–26:** gửi bản demo sớm nhất cho khách
- **Hệ quả:** ưu tiên gen TC / checklist sẵn trước 24/8; không chờ đặc tả “đầy đủ tuyệt đối”
  (`D-09`).

### D-08 · Sản phẩm bên mình xây — đề xuất khách, hướng nhân bản (đóng Q-DIGO-08)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** đây là **sản phẩm bên mình xây dựng**, đưa phương án đề xuất khách hàng; nếu tốt sẽ
  ký hợp đồng và **có thể nhân bản cho nhiều xã**.
- **Hệ quả:** kỳ vọng lấy từ tài liệu nội bộ + hệ thật khi có; **không** giả định là sản phẩm
  vendor bên thứ ba. **Không** tự nối MyMeeting / nhà cung cấp ngoài (`K-01`). Báo cáo tờ trình tỉnh
  vẫn là ngôn ngữ chính sách, không thay đặc tả kỹ thuật (`D-09`).

### D-09 · Tài liệu hiện tại = hướng phát triển / base, chưa đủ chi tiết (đóng Q-DIGO-01)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** bộ tài liệu hiện có là **hướng phát triển của dev / base**. Trong quá trình làm sẽ
  **có bổ sung**; **chưa** phải bản chi tiết, đầy đủ, chính xác nhất.
- **Hệ quả gen TC:** được gen dần theo base + `Tóm_tắt_chức_năng.md` + luồng README; chỗ thiếu →
  `pending/` / expected dạng quan sát / `BLOCKED` khi chạy. **Không** bịa field/trạng thái.
  Khi doc/UI đổi → cập nhật gia tăng (`K-06`), không regenerate toàn bộ.

### D-10 · Phạm vi test = tất cả nhóm chức năng (đóng Q-DIGO-09)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:** thí điểm / đợt gen-test gồm **tất cả** nhóm chức năng (7 cơ bản + nâng cao nếu có
  trên build). Không cắt scope trừ khi PO đổi lại.

### D-11 · Tích hợp đã biết: Zalo OA + bản đồ/định vị sự cố (đóng Q-DIGO-11 — một phần)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Trong phạm vi đã nêu:**
  - **Zalo OA** — người dân theo dõi
  - **Bản đồ số** — khi sự cố / phản ánh hiện trường: chụp ảnh **kèm định vị** gửi lên
- **Chưa nêu trong lượt này:** SMS · loa truyền thanh · VNeID · IOC tỉnh — không tự khẳng định đã
  nối; khi gặp trên UI thì ghi evidence + hỏi thêm nếu cần assert.

### D-12 · Hành vi offline (đóng Q-DIGO-12)
- **Chốt:** 2026-08-22 · QA (Phuong)
- **Kết luận:**
  - Cán bộ thao tác/gửi khi offline; khi có mạng hệ thống **tự bắt và đồng bộ lên** — **không** bắt
    cán bộ vào thao tác tay lại.
  - **Không gửi trùng, không mất** dữ liệu đã soạn.
  - Đang dùng mà mất sóng: **lưu lại**, không mất hết — tránh nhập lại từ đầu.
  - Offline vẫn **thao tác được hết**, nhưng **chưa báo thành công** (đến khi đồng bộ xong).
- **Hệ quả TC:** case offline assert đồng bộ tự động + không trùng/mất + UX “chưa thành công” khi
  offline; thiếu thiết bị/môi trường giả lập mất sóng → `BLOCKED` (không Failed).

### D-13 · Con số tờ trình: chỉ báo số đo, không chấm đạt (đóng Q-DIGO-13)
- **Chốt:** 2026-08-22 · QA (Phuong) — khớp `K-01`
- **Kết luận:** các con số trong báo cáo ("dưới 05 phút", "trên 90%"…) **không** dùng làm tiêu chí
  Pass/Fail. QA **chỉ được báo số đo** quan sát được, **không chấm đạt/không đạt**.
