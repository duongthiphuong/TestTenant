# Câu hỏi chưa ai chốt — DiGo («Thôn bản số»)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-08-22:** Q-DIGO-01→D-09 · 03→D-03 · 06→D-06 · 07→D-07 · 08→D-08 · 09→D-10 ·
10→D-04 · 11→D-11 · 12→D-12 · 13→D-13 · upload/phiên/offline bổ sung → **D-14…D-18** (QA Phuong).

**Đóng 2026-08-27:** Q-DIGO-15 → D-19/D-20/D-21/D-22 (BA confirm 4 luồng §4.1–§4.4).

**Đóng 2026-09-03 (user):** Q-DIGO-02 → **D-23** (server bật theo yêu cầu — báo Dev trước mỗi đợt test).
Q-DIGO-22 → **hạ cấp**: lỗi tạo tenant thì báo user, KHÔNG điều tra thêm (user 2026-09-03).

**Đang treo:** Q-DIGO-04 (account/phân quyền) · Q-DIGO-05 (MTTQ) ·
Q-DIGO-14 (cách ly 2 xã) · Q-DIGO-16 (whitelist upload) · Q-DIGO-17 (phiên 2 máy) ·
Q-DIGO-18 (ảnh chụp results/mobile chứa PII — QA tự chốt) · Q-DIGO-19 (~đã rõ, chờ Dev xác nhận dashboard mock) ·
Q-DIGO-20 (toggle "Xã xác nhận" — user nghĩ thôn tự đóng được, chờ Dev/BA chốt) ·
Q-DIGO-21 (nhiệm vụ đi đâu sau khi thôn từ chối) ·
**Q-DIGO-23** (dashboard demo — Dev **chưa hẹn ngày** nối API thật) ·
**Q-DIGO-24** (ai reset Hữu Lễ — user nghĩ là Dev) · **Q-DIGO-25** (acc seed login app — **Dev đang fix**) ·
**Q-DIGO-26** (API access-denied HTML 200 — Dev-only hygiene) · **Q-DIGO-27** (3 phát hiện W1 nhỏ) ·
**Q-DIGO-28** (`admin` login: ô Đơn vị không được tôn trọng) ·
**offline/sync** → `offline-sync-chua-chot.md` (chờ confirm, tạm không dùng D-12 làm spec kỹ thuật).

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
  test tại thời điểm chạy. Coi "Quản lý đơn vị" / wizard là nguồn thật, không phải dashboard.
- **Gần như đã rõ (2026-09-03):** trên tenant Thất Khê rỗng, dashboard vẫn hiện 12 thôn mock trùng
  y hệt Hữu Lễ → **dashboard 100% mock hardcode** = câu trả lời cho phần "3 danh sách lệch". Chỉ còn
  chờ Dev xác nhận chính thức (gộp vào `Q-DIGO-23`). Sau khi Dev xác nhận → đóng cả hai.
- **Cần ai trả lời:** Dev (gộp `Q-DIGO-23`).

---

### Q-DIGO-20 · Toggle "Xã xác nhận" khi tắt thì khác gì so với bật?
- **Điền vào:** `decisions.md` D-19 (bổ sung) + `gen_testcase_digo_wave1.js` DIGO_W1_08 bước 2
- **Phát sinh:** Jordan review delta 2026-08-27 (#24). Wizard tạo nhiệm vụ có toggle "Xã xác nhận" ở
  bước 2/4.
- **User 2026-09-03 (nghĩ, chưa chốt cứng):** khi **TẮT** → **thôn tự đóng được nhiệm vụ**, không cần
  xã bấm "Xác nhận hoàn thành". Khi **BẬT** (mặc định) → phải xã xác nhận mới đóng.
- **Ảnh hưởng — các case dính:**
  - `W1_08` (tạo nhiệm vụ) — ghi rõ trạng thái toggle lúc tạo (mặc định bật).
  - `W1_11` (Xã xác nhận hoàn thành) — chỉ đúng khi toggle **BẬT**. Toggle tắt → bước này không tồn
    tại phía xã, thôn tự làm.
  - `W1_74` — **ĐÃ CHỐT 2026-09-03:** xã đóng khi thôn "Chưa nhận" = **đúng thiết kế** (`not-a-bug.md`
    NB-01, `decisions.md` D-19). `W1_48` (xã đóng khi thôn đã nhận nhưng chưa cập nhật kết quả) — vẫn
    theo toggle.
  - `W1_09/10` (thôn nhận + cập nhật kết quả trên app) — toggle tắt thì thôn có thêm nút "hoàn thành".
  - **Cần thêm case:** luồng toggle BẬT vs TẮT (2 đường đóng nhiệm vụ khác nhau); xã có mở lại được
    nhiệm vụ thôn đã tự đóng không.
  - Ảnh hưởng cách hiểu **toàn bộ UC-03 giao nhiệm vụ** + số liệu "Nhiệm vụ đúng hạn" (ai/lúc nào
    đánh dấu xong).
- **Cần ai trả lời:** BA/Dev — xác nhận hành vi user nghĩ; xã có quyền override không.

---

### Q-DIGO-21 · Nhiệm vụ đi về đâu sau khi thôn từ chối?
- **Điền vào:** `decisions.md` D-19 (bổ sung) + `gen_testcase_digo_wave1.js` DIGO_W1_70
- **Phát sinh:** Jordan review delta 2026-08-27 (cùng báo cáo, #24). D-19 chốt "thôn được quyền từ
  chối" nhưng không nói nhiệm vụ sau đó ở trạng thái gì lâu dài: xã phải giao lại cho thôn khác? Nhiệm
  vụ tự đóng? Xã phải tự thao tác tiếp?
- **Ảnh hưởng:** W1_70 hiện chỉ assert "khác Chưa nhận", chưa assert được trạng thái đích cụ thể —
  cần câu trả lời này để viết assertion chặt hơn.
- **Cần ai trả lời:** BA/Dev — cùng lúc với Q-DIGO-04 khi có account vai thôn để chạy thử thật.

---

## 🔴 Phát sinh từ lượt kiểm multi-tenancy — 2026-09-03

Nguồn: `results/digo/20260903-multitenancy/BATCH-REPORT.md`. Lượt này user yêu cầu: kiểm tenant
root/xã/thôn hiển thị dữ liệu chính xác + phân quyền, và **tạo tenant mới gói Pro** (kiểm AI).

### Q-DIGO-22 · `POST /api/saas/tenants` thỉnh thoảng HTTP 500 khi tạo tenant — HẠ CẤP
- **Quyết định 2026-09-03 (user):** *"phần này lỗi thì báo tôi thôi, không cần tìm hiểu"*. →
  **KHÔNG điều tra thêm.** Nếu gặp lại 500 khi tạo tenant → báo user, không tự dò nguyên nhân.
- **Bối cảnh:** lượt QA thử tạo `QA-AUTOTEST-Pro` → 3/3 cách đều 500 (không `validationErrors`).
  Ngay sau đó user tạo `Thất Khê` (Pro) OK. → không phải chặn cứng, phụ thuộc input/thời điểm.
- **Giữ mã Q để lịch sử không dùng lại; không cần câu trả lời.**

### Q-DIGO-23 · Bảng điều hành + Cổng công khai hardcode dữ liệu demo, không nối dữ liệu tenant
- **Điền vào:** `decisions.md` (cấp số D mới khi chốt) — mở rộng phát hiện #5/#10/#12 batch 2026-08-27
- **Phát sinh:** tenant `Hữu Lễ` có dữ liệu THẬT rỗng (`/admin/org-units` = 0 đơn vị, `/admin/users`
  = 1 user) **nhưng** `/admin` (Bảng điều hành) vẫn hiện KPI "87%", "22/24 thôn", mini-map 12 thôn
  có tên, bảng tiến độ 6 thôn + tên trưởng thôn; Cổng công khai `/` hiện "24 thôn · 12.847 nhân
  khẩu" + tên hộ dân + "đóng góp 78.500.000₫". Kiểm mạng: `/admin` **không gọi API nào** cấp các số
  liệu đó → hardcode frontend.
- **XÁC NHẬN 2026-09-03:** tenant `Thất Khê` **vừa tạo, 0 đơn vị / 0 thôn / 0 dữ liệu** → mở `/admin`
  ra dashboard **giống hệt `Hữu Lễ` tới từng byte**. → chắc chắn 100% mock hardcode, không phụ thuộc
  tenant. Tên hộ dân trên dashboard = dữ liệu demo (không phải PII thật).
- **Ảnh hưởng:** không dùng được dashboard/cổng công khai để đánh giá tình hình thật; rủi ro nghiệm
  thu nhà nước.
- **Cập nhật 2026-09-03 (user):** xác nhận là demo/chưa nối, nhưng **chưa rõ thời gian** Dev nối API
  thật. → giữ treo, mọi case đọc số dashboard vẫn "đo, không chấm".
- **Cần ai trả lời:** Dev — mốc thời gian nối API thật.

### Q-DIGO-24 · Dữ liệu tenant `Hữu Lễ` bị làm rỗng so với 2026-08-27; account thôn mất
- **Điền vào:** `account.md` (cập nhật sau khi seed lại) + `README.md` §2 bảng vai trò
- **Phát sinh:** 2026-08-27 batch thấy 10 đơn vị + 15 user + login được `dangthinhung.pohang`. Nay:
  0 đơn vị, 1 user (`admin`), `dangthinhung.pohang` → "Invalid username or password". `admin` vẫn
  vào được (Host + tenant Hữu Lễ, cùng username khác Organization).
- **Ảnh hưởng:** mọi case cần vai thôn/xã `BLOCKED` (cause ACCOUNT) — mở rộng `Q-DIGO-04`. Cần Dev
  seed lại (`/admin/dev-tools/seeding`) + cấp lại bộ account + cập nhật `account.md`.
- **Cập nhật 2026-09-03:** `/admin/dev-tools/seeding` **chạy được** — QA đã seed tenant test `Thất Khê`
  (5 đơn vị + 11 user, 4 vai). `Hữu Lễ` **chưa** seed lại.
- **User 2026-09-03:** *"nghĩ là dev"* reset — chưa xác nhận cứng, chưa rõ quy trình chuẩn.
- **Cần ai trả lời:** Dev — xác nhận ai reset + quy trình reset→seed; `admin` là 1 user hay 2.

### Q-DIGO-25 · App v1.0.1: tài khoản seed KHÔNG đăng nhập được trên app, `admin` thì được
- **Điền vào:** `account.md` (mục App) + `mobile-automation/README.md` §7.2 khi có câu trả lời
- **Phát sinh:** Dev cập nhật app `com.digitalgov.mobile` lên **v1.0.1 (vc2)** ngày 2026-08-28 —
  màn đăng nhập mới, bản đồ OSM, FCM push.
- **Xác nhận từ user 2026-09-03:** trên thiết bị thật app **kết nối server bình thường**, `admin`
  đăng nhập + thao tác OK. **Lỗi:** tài khoản **seed** (`dangthinhung.pohang`…) **không đăng nhập
  được trên app** — dù chính account đó **đăng nhập WEB được** (QA đã test 2026-09-03).
  ("Không kết nối được máy chủ" mà QA thấy trên máy ảo MuMu là lỗi cục bộ máy ảo, KHÔNG phải lỗi app.)
- **Nghi (CHƯA xác nhận, `K-01`):** user seed thiếu điều kiện luồng login mobile bắt buộc — email
  chưa xác nhận · cờ `ShouldChangePasswordOnNextLogin` · thiếu số điện thoại (field login là
  "Tài khoản / Email / Số điện thoại") · client `DigitalGov_Mobile` giới hạn theo vai. `admin` không
  dính vì được tạo khác luồng.
- **Thêm:** app login **không có ô chọn Organization/tenant** (web bắt buộc) — chưa rõ cơ chế chọn xã.
- **Ảnh hưởng:** chặn mọi case `[App]` chạy bằng vai thôn/xã (`Q-DIGO-04` phần App). `admin` chạy được
  nhưng `admin` không đại diện vai nghiệp vụ.
- **User 2026-09-03:** **Dev đang fix.** → chờ bản mới, chưa cần điều tra thêm; recheck khi Dev báo xong.
- **Cần ai trả lời:** Dev (đang xử lý).

### Q-DIGO-27 · Phát sinh từ chạy Wave 1 trên Thất Khê (2026-09-03)
- **Nguồn:** `results/digo/20260903-wave1-thatkhe/BATCH-REPORT.md` §Phát hiện
- Ba việc nhỏ cần Dev/BA xác nhận (không chặn):
  1. **W1_07** — phát hành chỉ đạo **0 đơn vị nhận** giờ **không còn dialog cảnh báo** (27/8 có). Regression?
  2. **W1_08** — chọn 2 thôn → hệ **tự thêm "UBND Xã"** thành 3 đơn vị thực hiện. Chủ đích?
  3. **"Đã xem 0/0 người"** trên mọi chỉ đạo/nhiệm vụ vừa tạo — số người nhận (mẫu số) không đếm cán
     bộ thôn. Liên quan Q-DIGO-25?
  4. `DELETE /api/directive/directives/{id}` → **403** cho bản ghi đã phát hành; UI "Xóa" cũng disabled.
     → không hard-delete được dữ liệu test nhóm `directive` (chỉ Thu hồi). Cần API cleanup thật.
- **Cần ai trả lời:** Dev / BA
- **BUG L-01** (crash Lịch trực): recheck 2026-09-03 **vẫn lỗi** sau ~1 tuần — xem `defects/BUG-LIST.md`.

### Q-DIGO-26 · API bị từ chối quyền trả HTML "Access denied!" + HTTP 200 (sai contract) — Dev-only
- **Không cần user quyết** — đây là lỗi kỹ thuật cho Dev, QA chỉ ghi nhận.
- **Giải thích ngắn:** khi tài khoản không đủ quyền gọi một API, server **đúng ra** phải trả mã lỗi
  `403` + JSON. Thực tế nó trả **trang HTML "Access denied"** với mã `200` (=thành công). Quyền vẫn
  bị chặn (an toàn), nhưng phần mềm nào gọi API sẽ hiểu nhầm là "OK, thành công".
- **Thêm:** trang báo lỗi quyền (`/auth/unauthorized`) còn để chữ mẫu **"React · Ant Design"** chưa thay.
- **Cập nhật 2026-09-04 (monkey r2):** CAN_BO_XA / TRUC_XA vào URL không đủ quyền vẫn thấy branding
  «React · Ant Design» trên `/auth/unauthorized` (bằng chứng `*-L01-lichtruc.png`).
- **Cần ai:** Dev (backlog hygiene, không gấp). QA không theo dõi tiếp trừ khi Dev hỏi.

### Q-DIGO-28 · Username `admin` — ô "Đơn vị / Organization" lúc login KHÔNG được tôn trọng
- **Điền vào:** `README.md` §2 / `account.md` (cấm dùng `admin` cho lượt đa tenant) + gộp với Q-DIGO-04
- **Phát sinh:** monkey 2026-09-04 lượt 1 — chọn «Hữu Lễ» vẫn có thể ra token `admin` của **Thất Khê**;
  không chọn được Đơn vị → phiên rơi **Hữu Lễ** (dữ liệu thật). Account seed tên riêng: chọn sai xã →
  reject sạch. Chi tiết + bảng bằng chứng: `results/digo/20260904-monkey/BATCH-REPORT.md` §F-01.
- **Ảnh hưởng:** E-02 + D-03 mọi lượt dùng `admin`. Gate cứng: seed tên riêng + verify `token.tenantid`.
- **Cần ai trả lời:** Dev / BA — `admin` có hỗ trợ login đa tenant không? Bug hay by design?
- **QA tạm:** không dùng `admin` cho mọi lượt DiGo sau (đã ghi charter monkey).
