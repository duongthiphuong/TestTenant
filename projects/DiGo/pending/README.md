# Câu hỏi chưa ai chốt — DiGo («Thôn bản số»)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-08-22:** Q-DIGO-01→D-09 · 03→D-03 · 06→D-06 · 07→D-07 · 08→D-08 · 09→D-10 ·
10→D-04 · 11→D-11 · 12→D-12 · 13→D-13 · upload/phiên/offline bổ sung → **D-14…D-18** (QA Phuong).

**Đóng 2026-08-27:** Q-DIGO-15 → D-19/D-20/D-21/D-22 (BA confirm 4 luồng §4.1–§4.4).

**Đang treo:** Q-DIGO-02 (server) · Q-DIGO-04 (account/phân quyền) · Q-DIGO-05 (MTTQ) ·
Q-DIGO-14 · Q-DIGO-16 (whitelist upload) · Q-DIGO-17 (phiên 2 máy) ·
Q-DIGO-18 (ảnh chụp results/mobile chứa PII) · Q-DIGO-19 (danh sách thôn lệch giữa 3 module) ·
Q-DIGO-20 (toggle "Xã xác nhận") · Q-DIGO-21 (nhiệm vụ đi đâu sau khi thôn từ chối) ·
**offline/sync** → `offline-sync-chua-chot.md` (chờ confirm, tạm không dùng D-12 làm spec kỹ thuật).

---

## 🔴 NHÓM CHẶN

### Q-DIGO-02 · Bao giờ server / môi trường sẵn sàng chạy?
- **Điền vào:** `README.md` §6 — dòng `BASE_URL`
- **Cập nhật 2026-08-22 · QA:** **chưa** — không coi là sẵn sàng join chạy dù từng thấy HTTP 200.
- **Vấn đề:** bao giờ bật ổn định? URL `digital-gov.ddns.net` còn đúng không (ddns có thể đổi IP)?
- **Ảnh hưởng:** chặn chạy trên hệ; **không** chặn gen TC (`D-04` · `D-05` · `D-07`).
- **Cần ai trả lời:** Dev / DevOps

---

## 🟡 NHÓM KHÔNG CHẶN

### Q-DIGO-04 · Vai trò và phân quyền — chưa có bộ account theo nhóm
- **Điền vào:** `README.md` §2 — bảng vai trò, cột "Tài khoản test"
- **Cập nhật 2026-08-22 · QA:** chưa bổ sung account. Dev đang triển khai. Phase hiện tại = phân
  tích + gen dần TC (`D-05`) — **không chặn gen**.
- **Cập nhật 2026-08-28 — phần App, đã setup xong `mobile-automation/` và chạy thật (không phải
  đoán):** `npm run test:smoke` PASS 4/5 (1 fail do hiệu chỉnh framework, không phải bug app).
  - Account `admin` trên App **xác nhận vai trò "Cán bộ thôn"** qua automation (không phải bấm tay
    đoán) — nhãn "Quản trị hệ thống (Host)" thấy trước đó không rõ ý nghĩa, chưa chắc là tenant.
    **Vẫn chưa xác nhận** account này thuộc xã nào (nghi Hữu Lễ).
  - **Đính chính cùng ngày:** kết luận ban đầu "App vẫn gọi API thành công" là **SAI** — kiểm sâu
    hơn (bấm "Danh sách đã báo cáo" thật) thấy rõ: **"Chưa có dữ liệu offline. Cần mở khi có mạng
    một lần."** App **chưa từng đồng bộ được với server** trên máy ảo này. Badge số "4" thấy trước
    đó là giá trị tĩnh/mặc định trên UI, không phải dữ liệu thật — không dùng làm căn cứ.
  - **Kết luận đúng:** `ERR_CONNECTION_REFUSED` (trình duyệt) và "Ngoại tuyến"/"chưa có dữ liệu
    offline" (trong App) là **cùng một vấn đề kết nối server**, không phải hai hiện tượng tách biệt.
  - Tức là: **công cụ automation đã sẵn sàng** (setup xong, chạy được, đo đúng những gì nó thấy) —
    nhưng **chưa chạy được case `[App]` nghiệp vụ nào** vì server chưa kết nối được từ máy ảo này.
    Cần Dev/DevOps xử lý phần kết nối trước.
- **Vẫn cần khi chạy:** mỗi nhóm người dùng / chức danh thôn một tài khoản; 2 chủ sở hữu cùng vai
  để kiểm chéo; `admin` thuộc nhóm nào.
- **Cần ai trả lời:** Dev / PO — xác nhận account `admin` trên App thuộc xã nào; giải thích vì sao
  trình duyệt mobile bị chặn nhưng App gọi API vẫn được.

---

### Q-DIGO-05 · DiGo có cùng nền tảng / cùng đơn vị triển khai với MTTQ không?
- **Điền vào:** `README.md` §6 — đoạn trùng hợp ddns / mật khẩu
- **Cập nhật 2026-08-22 · QA:** **có thể chung**, QA **không rõ** — giữ treo, **không mượn** case/selector MTTQ cho đến khi chốt.
- **Cần ai trả lời:** PO / Dev

---

### Q-DIGO-14 · Nhiều xã trên một hệ — cách ly dữ liệu kiểm thế nào?
- **Điền vào:** `README.md` §6 — dòng `Mô hình dữ liệu`
- **Phát sinh:** báo cáo §VII.1: mỗi xã một không gian dữ liệu riêng; lãnh đạo tỉnh giám sát đến thôn
- **Vấn đề:** xã A thấy dữ liệu xã B không? Cần ≥2 tài khoản 2 xã để kiểm.
- **Cần ai trả lời:** Dev / PO

---

### Q-DIGO-16 · Whitelist đuôi file upload App — danh sách đầy đủ?
- **Điền vào:** `decisions.md` D-14 — bổ sung danh sách đuôi cho phép
- **Phát sinh:** QA chốt chặn sai định dạng + >15MB (`D-14`); W1_61 cần biết đuôi nào **được** để đối chiếu
- **Cần ai trả lời:** Dev / BA

---

### Q-DIGO-17 · Đăng nhập cùng account trên 2 thiết bị — hành vi máy cũ mong muốn?
- **Điền vào:** `decisions.md` D-17 — bổ sung chính sách (đăng xuất máy cũ / song song / cảnh báo)
- **Phát sinh:** W1_64 — hiện chỉ ghi quan sát
- **Cần ai trả lời:** PO / Dev bảo mật

---

### Q-DIGO-18 · Ảnh chụp trong `results/mobile/` có thể chứa dữ liệu dân cư — xử lý thế nào?
- **Điền vào:** `mobile-automation/README.md` §7.3 (đổi ⚠ thành kết luận) + `decisions.md` — **cấp số
  D mới tại thời điểm chốt** (KHÔNG dùng D-19 — số đó đã bị BA-confirm luồng nhiệm vụ 2026-08-27 lấy)
- **Phát sinh:** kho **có** commit `results/` (không gitignore ảnh). Bằng chứng E-03 của mobile-automation
  là ảnh chụp màn hình app **đang đăng nhập** — hiện màn "Sổ địa bàn" còn trống nên chưa lộ gì, nhưng
  chạy case UC-04 / sổ tay địa bàn trên dữ liệu thật thì ảnh sẽ chứa dữ liệu dân cư (chạm `D-04`, và
  Nghị định 13/2023/NĐ-CP nêu ở `run-tc/references/schemas.md`).
- **Ba lựa chọn đã liệt kê trong README, chưa chọn:** (a) gitignore `results/mobile/evidence/*.png` ·
  (b) che vùng nhạy cảm trước khi ghi đĩa (cần thêm bước xử lý ảnh vào `evidence.js`) · (c) chỉ giữ
  XML bỏ ảnh (yếu bằng chứng E-03 hơn — ảnh chứng minh "nhìn thấy", XML chứng minh "phần tử tồn tại",
  mất ảnh là mất một nửa).
- **Ảnh hưởng:** không chặn smoke (màn hiện tại trống dữ liệu); **chặn** batch nghiệp vụ đầu tiên chạy
  trên hệ có dữ liệu thật — phải chốt trước, không chạy rồi tính sau.
- **Cần ai trả lời:** QA (chọn phương án) — có thể tự chốt không cần PO/Dev, đây là quyết định vận
  hành nội bộ của kho, không phải nghiệp vụ sản phẩm.

---

### Q-DIGO-19 · Ba module cho ra ba danh sách tên thôn khác nhau, không trùng thôn nào
- **Điền vào:** không có ⚠ cụ thể trong README — ghi trực tiếp `decisions.md` khi có câu trả lời
- **Phát sinh:** UI probe 2026-08-27 (`testcases/wave1-core/UI-PROBE_20260827.md`), tenant xã Hữu Lễ.
  Bản đồ địa bàn (dashboard) thấy ~12 thôn, form "Gửi phản ánh" công khai thấy 8 thôn, màn Tạo nhiệm
  vụ → Đơn vị thực hiện thấy 4 thôn — ba tập tên **không giao nhau**. Trang chủ công khai ghi xã có
  "24 thôn, tổ dân phố", không khớp con số nào.
- **Vấn đề:** seed data giữa các module có đang đồng bộ không, hay mỗi module trỏ vào một nguồn dữ
  liệu thôn khác nhau (bug tiềm ẩn)? Không tự suy diễn (`K-01`).
- **Cập nhật 2026-08-27 (quét bổ sung, `results/digo/20260827-131509/BATCH-REPORT.md` phát hiện #12):**
  màn **"Quản lý đơn vị"** (`/admin/org-units`, Hệ thống) cho danh sách đơn vị **chính thức** của xã:
  10 đơn vị = UBND xã + **9 thôn** (Pò Háng/Lũng Cải/Bản Lải/Nà Tông có cán bộ; Bản Chặng/Bản Số/Nà
  Lùng/Bản Rượi/Hữu Nhất chưa có cán bộ). 4 thôn có cán bộ **khớp chính xác** với danh sách trong
  wizard tạo nhiệm vụ/chỉ đạo — phần này **đã giải thích được** (wizard lọc theo thôn có cán bộ, không
  phải bug). Phần **chưa giải thích được**: không thôn nào trong 9 thôn trên trùng tên với ~12 thôn ở
  mini-map dashboard (Nà Lầu, Bản Cáy, Pắc Nà, Khuổi Ma…) — nghi vấn dashboard dùng dữ liệu demo tách
  biệt khỏi "Quản lý đơn vị" thật, xem thêm phát hiện #5/#12 cùng file trên.
- **Ảnh hưởng:** case nào cần nêu tên thôn cụ thể phải lấy đúng tên từ combobox của chính màn đang
  test tại thời điểm chạy, không cố định theo danh sách nào trong 3 danh sách trên. Coi "Quản lý đơn
  vị" là nguồn thật (source of truth) cho tên thôn, không phải dashboard.
- **Cần ai trả lời:** Dev — xác nhận dashboard có đang dùng dữ liệu mock/demo hay không. QA quyết định
  chưa đưa vào `analyze-failure`/`log-bug` cho tới khi có câu trả lời.

---

### Q-DIGO-20 · Toggle "Xã xác nhận" khi tắt thì khác gì so với bật?
- **Điền vào:** `decisions.md` D-19 (bổ sung) + `gen_testcase_digo_wave1.js` DIGO_W1_08 bước 2
- **Phát sinh:** Jordan review delta 2026-08-27 (`review_manual_digo-wave1-delta_20260827.md` #24).
  Wizard tạo nhiệm vụ có toggle "Xã xác nhận" ở bước 2/4 — chưa rõ tắt thì luồng hoàn thành khác gì
  (có bỏ qua bước xã xác nhận, thôn tự đóng được nhiệm vụ không?).
- **Ảnh hưởng:** W1_08 hiện chỉ ghi lại trạng thái mặc định của toggle, không assert hành vi khi đổi.
- **Cần ai trả lời:** BA/Dev.

---

### Q-DIGO-21 · Nhiệm vụ đi về đâu sau khi thôn từ chối?
- **Điền vào:** `decisions.md` D-19 (bổ sung) + `gen_testcase_digo_wave1.js` DIGO_W1_70
- **Phát sinh:** Jordan review delta 2026-08-27 (cùng báo cáo, #24). D-19 chốt "thôn được quyền từ
  chối" nhưng không nói nhiệm vụ sau đó ở trạng thái gì lâu dài: xã phải giao lại cho thôn khác? Nhiệm
  vụ tự đóng? Xã phải tự thao tác tiếp?
- **Ảnh hưởng:** W1_70 hiện chỉ assert "khác Chưa nhận", chưa assert được trạng thái đích cụ thể —
  cần câu trả lời này để viết assertion chặt hơn.
- **Cần ai trả lời:** BA/Dev — cùng lúc với Q-DIGO-04 khi có account vai thôn để chạy thử thật.
