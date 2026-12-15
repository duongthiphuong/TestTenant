# CongDuc — Bối cảnh gen testcase theo màn (1 file) — bản chia 2 tester A/B

> **Hai máy QA:** nói «Làm kế hoạch tester A» hoặc «Làm kế hoạch tester B» → AI làm theo mục **3A** (phân công) và **3B** (kế hoạch chung), rồi tự lập chi tiết từng màn.

> Xuất 2026-12-15 · Ngoài thư mục dự án · Đưa file này cho AI/QA khác lập kế hoạch & sinh TC.
> Workbook trong kho: `projects/CongDuc/testcases/testcase_CongDuc.xlsx`.
> **Không** chứa mật khẩu. Alias: `host_admin` (UAT), `vtb_sim_admin` (mock).

## 1. Nhiệm vụ cho AI

1. Đọc hết file này.
2. Hoàn thiện / xác nhận blueprint **WAVE** (mục 3). Wave đầu ưu tiên chức năng chính: công đức, QR/mock, CTV tiếp nhận, thu–chi–quỹ.
3. Với từng wave được QA duyệt: lập kế hoạch chi tiết từng màn (control, nhóm case, số case ước lượng, PENDING), rồi sinh TC vào **đúng sheet** Excel (`DT-*` / `CTT-*`).
4. **Cổng K-05:** chưa có câu «Duyệt Wn, gen» → không sinh hàng loạt vào Excel.
5. Không bịa ngưỡng số; thiếu dữ liệu nghiệp vụ → BLOCKED; dữ liệu thăm dò (XSS, biên…) bắt buộc sinh; cleanup `QA-AUTOTEST`; tiếng Việt có dấu.
6. Review chỉ đánh số lỗi; người chọn mới sửa (H-01). Không tự log bug ADO (H-02).

### Prompt ngắn (copy)

```

Đọc file CongDuc-TC-BOI-CANH.md. Lập kế hoạch TC chi tiết theo WAVE (ưu tiên W1–W2).
Xuất plan từng màn Wave 1 rồi DỪNG hỏi duyệt. Không gen Excel đến khi tôi nói «Duyệt W1, gen».
Tuân thủ mục Quyết định & Format trong file. Tiếng Việt có dấu.

```

## 2. Số liệu nhanh

| Hạng mục | Số |
|---|---:|
| Màn Admin (path duy nhất) | **72** |
| · Di tích (finance) | **21** |
| · Cổng thông tin (portal) | **51** |
| Link nav public (tham chiếu) | **12** |
| Case trên sheet màn (gồm smoke) | **~186** |
| UAT | `https://congduclangson.ddns.net/denkycung` |
| Mock NH | `https://vietinbank-simulator.ddns.me/` |
| Admin domain switcher | Di tích (`finance`) · Cổng thông tin (`portal`) |

## 3. Kế hoạch WAVE (blueprint — chờ duyệt)

**Nguyên tắc:** W1–W2 = xương sống tiền + công đức + QR (D-04). Màn đã nhiều case → bổ sung gap. Màn smoke-only → sinh chi tiết lần đầu. CTT Settings/OpenId → wave sau.

### WAVE 1 — Công đức & thanh toán (P0)

| # | Màn / sheet | Path rút gọn | Việc |
|---|---|---|---|
| 1.1 | Public công đức (`Cong-khai-va-UI` / tách sau) | `/cong-duc`, `#dt-cong-duc` | Gap validate + tạo QR + trạng thái sau pay |
| 1.2 | `Tiep-nhan-CTV` | `/tiep-nhan-cong-duc` | Gap biên / CK / hiện vật |
| 1.3 | `Man-hinh-khach` | kiosk `pointId` | Đồng bộ điểm tiếp nhận |
| 1.4 | `DT-Quan-ly-cong-duc` | `…/CongDuc` | Gap form/BVA; giữ QT_* |
| 1.5 | `DT-Tong-quan-cong-duc` | `…/Dashboard` | Lọc / drill-down |
| 1.6 | `DT-Hom-cong-duc` | `…/HomCongDuc` | Chi tiết lần đầu |
| 1.7 | `DT-Bang-vang-cong-duc` | `…/BangVang` | Gap xếp hạng / public |
| 1.8 | `Tra-cuu-CD` + `/bang-vang` | public | Khớp D-10 |
| 1.9 | `DT-Cau-hinh-QR-Thanh-toan` | `…/QrConfig` | Penny / QR |
| 1.10 | `DT-Tra-cuu` | `/Admin/PaymentEvents` | Lọc / JSON / notify |
| 1.11 | `Mock-VTB` | simulator | Auto-pay ~3s (D-05), lỗi pay |
| 1.12 | `Auth-Dang-nhap` | `/Login` | Smoke trước batch |

BanVé `/ban-ve|/mua-ve|/soat-ve` từng 404 trên denkycung → BLOCKED/OBS trừ khi URL sống lại.

### WAVE 2 — Thu – chi & quỹ (P0/P1)

`DT-Tong-quan-thu-chi`, `DT-Quan-ly-thu`, `DT-Quan-ly-chi`, `DT-Quy`, `DT-Tai-khoan-nhan`, `DT-Doi-soat-ket`, `DT-Bao-cao-tai-chinh`, `DT-Ky-tai-chinh` + public `/cong-khai-thu-chi`.
Nhấn mạnh D-08 (chỉ mặt + CK); nộp mặt→CK; không bịa % TT 04.

### WAVE 3 — Hiện vật / kho / điểm TN / âm thanh (P1)

`DT-Tong-quan-hien-vat`, `DT-Loai-hien-vat`, `DT-Cho-nhap-tu-cong-duc`, `DT-Kho-hien-vat`, `DT-Diem-tiep-nhan`, `DT-Am-thanh-doc-so-tien`, `DT-Xoa-du-lieu`.

### WAVE 4 — Public & nội dung hiển thị (P1)

Sheet: `Cong-thong-tin`, `Tin-tuc`, phần còn `Cong-khai-va-UI`; Admin: `CTT-Tin-tuc`, `CTT-Van-ban-Tu-lieu`, `CTT-Binh-luan`, `CTT-Email-bi-chan`, `CTT-Gioi-thieu-trang-chu`, `CTT-Thong-tin-cong-thong-tin`.

### WAVE 5 — CTT biên tập & nhuận bút (P2)

Nội dung/Menu/Quảng cáo/Chiến dịch/Quy trình & danh sách biên tập/Nhuận bút/*/Đồng bộ/Đơn vị/Hỏi đáp — nhiều sheet đang smoke-only.

### WAVE 6 — CTT thiết kế / media / search / access (P2–P3)

Chủ đề, Tiện ích, ContentTypes, Thư viện, Indexes/Queries/Lucene/SQL, OpenId App/Scope, Người dùng, Vai trò (+ `Phan-quyen-Va-Audit`).

### WAVE 7 — Settings & Host (P3)

Toàn bộ Cài đặt CTT, Recipes, BackgroundTasks, Features, Audit; Host-Landing / QuanTri-Tenant / ThietBi-IoT — ngoài D-04 trừ khi mở scope.

### Template plan từng màn (AI điền trước khi gen)

```

Màn: … | Sheet: … | Path: …
Case hiện có: n (ID…)
Control UI: …
Nhóm case: Happy | Validate | BVA | Quyền | Responsive | PENDING
Câu hỏi chặn: …
Ước case mới: n

```

Ô duyệt: [ ] Duyệt W1 · [ ] Duyệt W1+W2 · [ ] Sửa: ___

## 3A. PHÂN CÔNG TESTER A / B (2 máy QA)

> Bổ sung cho mục 3. Mỗi màn / sheet chỉ thuộc **1** tester (72 màn Admin: A = 38, B = 34; các sheet xuyên suốt chia ở 3A.3).

### 3A.1 Cách gọi (AI đọc kỹ)

Người dùng chỉ cần nói một trong các câu sau:

| Câu người dùng | AI hiểu |
|---|---|
| «Làm kế hoạch tester A» | Vai = **A**, wave mặc định **W1** |
| «Làm kế hoạch tester B» | Vai = **B**, wave mặc định **W1** |
| «Làm kế hoạch tester A wave 2» (hoặc W3…W7) | Vai = A, đúng wave được nêu |
| «Làm kế hoạch tester B, W1+W2» | Vai = B, nhiều wave liền nhau |

Quy tắc khi đã nhận vai:

1. Đọc hết file này. Chỉ lập kế hoạch cho màn / sheet nằm ở **cột của vai mình** trong 3A.3.
2. Xuất plan **từng màn** theo *Template plan từng màn* (mục 3), đúng thứ tự wave, rồi **DỪNG** hỏi duyệt.
3. **Cổng K-05 tính theo từng tester:** «Duyệt W1-A, gen» chỉ mở cổng cho A; «Duyệt W1-B, gen» chỉ mở cho B. Nếu trong phiên đã nhận vai mà người dùng nói «Duyệt W1, gen» thì hiểu là cho **vai của phiên đó**. Chưa có câu duyệt → không sinh hàng loạt vào Excel.
4. Không lập plan / không gen cho màn của tester kia. Chỉ ghi **điểm bàn giao** (3A.4) liên quan đến phần mình.
5. Gặp màn không có trong danh sách A hay B → báo lại, không tự nhận.
6. Người dùng chưa nói A hay B → hỏi lại đúng 1 câu: «Bạn là tester A hay B?».
7. Mọi luật cũ vẫn giữ nguyên: K-01, K-02, K-05, D-01, H-01, H-02, tiếng Việt có dấu.

### Prompt ngắn (copy)

```
Đọc file CongDuc-TC-BOI-CANH-AB.md. Làm kế hoạch tester A (hoặc B), wave 1.
Xuất plan từng màn của tester đó rồi DỪNG hỏi duyệt. Không gen Excel đến khi tôi nói «Duyệt W1-A, gen» (hoặc W1-B).
```

### 3A.2 Nguyên tắc chia

- **A = luồng tiền vào:** công khai → QR / Mock → tiếp nhận CTV → quỹ két; cộng nhóm nội dung / thiết kế / tìm kiếm.
- **B = luồng quản trị sau thanh toán:** quản lý công đức, thu – chi, báo cáo, kỳ tài chính; cộng nhóm phân quyền, nhuận bút, cổng thông tin công khai.
- Cấu hình **dùng chung toàn hệ thống** chỉ có **một chủ** để hai máy không phá dữ liệu của nhau.

### 3A.3 Bảng phân công theo wave

**WAVE 1 — Công đức & thanh toán (P0)**

| Tester A | Tester B |
|---|---|
| 1.1 Public công đức (`Cong-khai-va-UI`, phần công đức) | 1.4 `DT-Quan-ly-cong-duc` |
| 1.2 `Tiep-nhan-CTV` (0 case → sinh lần đầu) | 1.5 `DT-Tong-quan-cong-duc` |
| 1.3 `Man-hinh-khach` | 1.6 `DT-Hom-cong-duc` |
| 1.9 `DT-Cau-hinh-QR-Thanh-toan` | 1.7 `DT-Bang-vang-cong-duc` |
| 1.11 `Mock-VTB` | 1.8 `Tra-cuu-CD` + `/bang-vang` |
| | 1.10 `DT-Tra-cuu` (PaymentEvents) |
| | 1.12 `Auth-Dang-nhap` + `Admin-smoke` |

Case hiện có: A ≈ 29 (chưa tính phần công đức trong `Cong-khai-va-UI`), B ≈ 71. A nhiều case **viết mới** (CTV, QR, Mock), B nhiều màn **bổ sung gap**.

**WAVE 2 — Thu – chi & quỹ (P0/P1)**

| Tester A | Tester B |
|---|---|
| `DT-Quy` | `DT-Tong-quan-thu-chi` |
| `DT-Doi-soat-ket` | `DT-Quan-ly-thu` |
| Public `/cong-khai-thu-chi` (trong `Cong-khai-va-UI`) | `DT-Quan-ly-chi` |
| | `DT-Tai-khoan-nhan` |
| | `DT-Ky-tai-chinh` |
| | `DT-Bao-cao-tai-chinh` |

A giữ luồng «tiền mặt CTV → két → nộp mặt → CK» (D-08). B chạy báo cáo / kỳ sau khi có dữ liệu thu – chi.

**WAVE 3 — Hiện vật / kho / điểm TN / âm thanh (P1)**

| Tester A | Tester B |
|---|---|
| `DT-Diem-tiep-nhan` | `DT-Tong-quan-hien-vat` |
| `DT-Cho-nhap-tu-cong-duc` | `DT-Loai-hien-vat` |
| `DT-Am-thanh-doc-so-tien` | `DT-Kho-hien-vat` |
| | `DT-Xoa-du-lieu` (chạy **cuối cùng**, xem 3A.5) |

**WAVE 4 — Public & nội dung hiển thị (P1)**

| Tester A | Tester B |
|---|---|
| `Cong-khai-va-UI` (phần còn lại) | `Cong-thong-tin` |
| `Tin-tuc` (public) | `CTT-Gioi-thieu-trang-chu` |
| `CTT-Tin-tuc` | `CTT-Thong-tin-cong-thong-tin` |
| `CTT-Van-ban-Tu-lieu` | |
| `CTT-Binh-luan` | |
| `CTT-Email-bi-chan` | |

**WAVE 5 — CTT biên tập & nhuận bút (P2)**

| Tester A | Tester B |
|---|---|
| `CTT-Cac-muc-Noi-dung`, `CTT-Menu` | `CTT-Thong-ke-nhuan-but` |
| `CTT-Quang-cao`, `CTT-Chien-dich` | `CTT-Nhuan-but-bai-viet` |
| `CTT-Quy-trinh-bien-tap` | `CTT-Cong-tac-vien` |
| `CTT-Danh-sach-bien-tap` | `CTT-Don-gia-nhuan-but` |
| `CTT-Hoi-dap` | `CTT-Vai-tro-nhuan-but` |
| | `CTT-Dong-bo-noi-dung` |
| | `CTT-Noi-dung-don-vi-cap-duoi` |

**WAVE 6 — CTT thiết kế / media / search / access (P2–P3)**

| Tester A | Tester B |
|---|---|
| `CTT-Chu-de`, `CTT-Tien-ich` | `CTT-Applications` |
| `CTT-Loai-Noi-dung`, `CTT-Phan-Noi-dung` | `CTT-Scopes` |
| `CTT-Thu-vien`, `CTT-Ho-so`, `CTT-Tuy-chon` | `CTT-Nguoi-dung` |
| `CTT-Indexes`, `CTT-All-Queries` | `CTT-Vai-tro` |
| `CTT-Run-Lucene-Query`, `CTT-Thuc-hien-truy-van-SQL` | `Phan-quyen-Va-Audit` (38 case; chờ Q-04) |

**WAVE 7 — Settings & Host (P3)**

| Tester A | Tester B |
|---|---|
| `CTT-Tong-quat`, `CTT-Go-loi`, `CTT-Ngon-ngu` | `CTT-Nguoi-dung-dang-nhap` |
| `CTT-Khu-vuc`, `CTT-Noi-dung-trang-chu`, `CTT-Site-Search` | `CTT-reCaptcha`, `CTT-Quan-tri` |
| `CTT-Cong-thuc`, `CTT-LS-hoat-dong` | `CTT-Authorization-Server`, `CTT-Token-Validation` |
| `CTT-Tac-vu-Chay-nen`, `CTT-Tinh-nang` | `CTT-Audit-Settings` |
| | `Host-Landing-Public`, `Host-QuanTri-Tenant`, `Host-ThietBi-IoT` (ngoài D-04 trừ khi mở scope) |

Đối chiếu đủ 72 màn Admin: A 38 + B 34 = 72, không trùng, không sót.

### 3A.4 Điểm bàn giao A ↔ B

| # | Từ | Sang | Việc cần khớp |
|---|---|---|---|
| H1 | A: QR công đức → Mock auto-pay ~3s | B: `DT-Tra-cuu`, `DT-Quan-ly-cong-duc`, `DT-Bang-vang` | Giao dịch QR thành công xuất hiện đúng ở Admin / bảng vàng; tên trạng thái sau thanh toán theo Q-13 |
| H2 | A: CTV nhận tiền mặt / CK | B: `DT-Quan-ly-thu`; A: `DT-Quy` | Phiếu ghi nhận đúng vào Thu và Quỹ |
| H3 | A: `DT-Cho-nhap-tu-cong-duc` | B: `DT-Kho-hien-vat` | Hiện vật chờ nhập chuyển sang kho đúng số lượng |
| H4 | A: `CTT-Quy-trinh-bien-tap` / `CTT-Tin-tuc` | B: `CTT-Nhuan-but-bai-viet` | Bài đã duyệt phát sinh nhuận bút đúng |

Mỗi điểm bàn giao có **một bên chủ trì case kiểm chứng** (bên «Sang»); bên «Từ» chỉ cung cấp dữ liệu và báo trong chat khi xong.

### 3A.5 Dùng chung 1 hệ UAT — tránh đạp nhau

- **Tiền tố dữ liệu ghi:** A dùng `QA-AUTOTEST-A-…`, B dùng `QA-AUTOTEST-B-…` (mở rộng R-38). Cleanup D-01 chỉ xóa đúng tiền tố của mình.
- **Mock-VTB Settings (D-05):** chỉ **A** được đổi để chạy case lỗi; xong phải trả mặc định (auto-pay ~3s) và báo B.
- **QR / Thanh toán (`QrConfig`):** chỉ A sửa; B chỉ đọc.
- **Kỳ tài chính, Xóa dữ liệu:** chỉ B. `DT-Xoa-du-lieu` chạy cuối wave, báo A trước, và chỉ xóa dữ liệu mang tiền tố QA.
- **Người dùng / Vai trò / Cài đặt đăng nhập, reCaptcha, Quản trị, OpenId:** chỉ B. Không đổi quyền của tài khoản mà A đang dùng.
- **Excel `testcase_CongDuc.xlsx`:** mỗi tester chỉ ghi vào **sheet của mình**. Hai máy không gen cùng lúc vào cùng một file; cách gộp xem câu hỏi Q-AB-1.

### 3A.6 Câu hỏi chờ chốt

- **Q-AB-1:** Hai máy gộp file Excel thế nào? (a) lần lượt từng máy, (b) mỗi máy một bản sao rồi copy sheet về bản chính.
- **Q-AB-2:** UAT có cho 2 phiên Admin đăng nhập đồng thời cùng tài khoản không, hay cần 2 tài khoản?
- **Q-AB-3:** Có muốn cân lại khối lượng W1 (B đang nhiều case hiện có hơn, A nhiều case viết mới hơn) không?

Ô duyệt phân công: [ ] Giữ nguyên · [ ] Sửa: ___

## 3B. KẾ HOẠCH CHUNG (A + B)

> Đây là khung chung. **Chi tiết từng màn** (control, nhóm case, số case, câu hỏi chặn) do AI của từng tester lập theo *Template plan từng màn* (mục 3), vì AI đó nắm hệ thống. Ngày tháng và người phụ trách điền ở cột trống, không tự bịa (K-01).

### 3B.1 Mục tiêu & phạm vi

- **Mục tiêu:** có bộ testcase đầy đủ trong `testcase_CongDuc.xlsx`, chạy được trên UAT `denkycung`, ưu tiên xương sống **QR gắn công đức** (D-04) và dòng tiền (D-08).
- **Trong phạm vi:** 72 màn Admin + các sheet xuyên suốt, theo W1 → W7.
- **Ngoài phạm vi mặc định:** Host (Landing / QuanTri-Tenant / ThietBi-IoT), bán vé (D-11), ngân hàng thật (D-06), Đồng Đăng QR (D-12) cho đến khi mở scope / có seed.
- **Chia việc:** A và B làm **song song** theo cột của mình ở 3A.3; chỉ gặp nhau ở các điểm bàn giao H1–H4.

### 3B.2 Chu trình mỗi wave (cả A và B đều làm giống nhau)

| Bước | Việc | Ai | Đầu ra | Cổng |
|---|---|---|---|---|
| 1 | Nhận vai, đọc bối cảnh | AI của tester | Xác nhận vai A/B, wave | — |
| 2 | Lập plan chi tiết từng màn của vai mình | AI của tester | Plan theo template, kèm câu hỏi chặn | Dừng, chờ duyệt |
| 3 | Duyệt plan | QA lead | «Duyệt Wn-A, gen» / «Duyệt Wn-B, gen» | **K-05** |
| 4 | Sinh TC vào đúng sheet | AI của tester | Case vào sheet `DT-*` / `CTT-*` | Theo Format mục 6 |
| 5 | Rà soát TC | Tester + AI | Danh sách lỗi đánh số, người chọn mới sửa | H-01 |
| 6 | Chạy TC trên UAT | Tester | Kết quả Pass / Fail / Blocked, bằng chứng | E-02 / E-03 |
| 7 | Bàn giao chéo (nếu wave có H1–H4) | Bên «Sang» chủ trì | Case kiểm chứng chạy xong | 3A.4 |
| 8 | Dọn dữ liệu `QA-AUTOTEST-A/B` | Tester | UAT sạch phần của mình | D-01 |
| 9 | Chốt wave, báo cáo | Cả hai | Tổng kết wave (3B.5) | QA lead xác nhận |

Quy ước: **wave sau chỉ bắt đầu gen khi wave trước đã qua bước 3 của cả hai tester**, trừ khi QA lead cho phép gối đầu.

### 3B.3 Thứ tự & mốc theo wave

| Wave | Trọng tâm | Ưu tiên | Điều kiện vào | Mốc xong |
|---|---|---|---|---|
| W1 | Công đức & thanh toán | P0 | Đăng nhập Admin OK (smoke `Auth-Dang-nhap`), Mock sống | Luồng QR → Mock → Admin chạy trọn, H1 xong |
| W2 | Thu – chi & quỹ | P0/P1 | W1 có dữ liệu giao dịch; H2 sẵn sàng | Dòng tiền khớp Thu / Chi / Quỹ, báo cáo đối chiếu được |
| W3 | Hiện vật / kho / điểm TN / âm thanh | P1 | Điểm tiếp nhận từ W1–W2 dùng được | H3 xong; `DT-Xoa-du-lieu` chạy cuối cùng |
| W4 | Public & nội dung hiển thị | P1 | Dữ liệu nội dung có sẵn | Public hiển thị khớp Admin |
| W5 | CTT biên tập & nhuận bút | P2 | W4 xong | H4 xong |
| W6 | Thiết kế / media / search / access | P2–P3 | Chờ Q-04 (ma trận role) cho `Phan-quyen-Va-Audit` | Phân quyền có kết luận hoặc Blocked ghi rõ |
| W7 | Settings & Host | P3 | Mở scope cho Host nếu muốn | Settings có case; Host chỉ chạy khi được mở scope |

Ngày bắt đầu / kết thúc từng wave: W1 ___ · W2 ___ · W3 ___ · W4 ___ · W5 ___ · W6 ___ · W7 ___ (QA lead điền).

### 3B.4 Điểm đồng bộ A ↔ B

- **Đầu wave:** hai bên thống nhất danh sách màn của wave (3A.3) và ai chủ trì điểm bàn giao nào.
- **Trước khi đổi cấu hình dùng chung** (Mock-VTB, QR, kỳ tài chính, vai trò, Xóa dữ liệu): người sở hữu báo bên kia trong chat, xong thì báo lại và xác nhận đã trả mặc định.
- **Cuối wave:** hai bên đối chiếu kết quả bàn giao, thống nhất danh sách Fail / Blocked trước khi chốt wave.

### 3B.5 Báo cáo & tiêu chí xong

Mỗi tester báo cáo cuối wave gồm:
- Số màn đã lập plan / đã gen / đã chạy (so với danh sách 3A.3).
- Số case Pass / Fail / Blocked, kèm lý do Blocked (thiếu spec, thiếu file mẫu, thiếu seed, URL 404…).
- Danh sách lỗi (lưu sổ `BUG-LIST.md`; **không tự log ADO**, H-02).
- Câu hỏi chặn còn mở (Q-03, Q-04, Q-13, Q-AB-*).

**Wave được coi là xong khi:** mọi màn trong cột của cả A và B có TC trong đúng sheet; case đã chạy có bằng chứng; Fail / Blocked đều có lý do ghi rõ; dữ liệu `QA-AUTOTEST-*` đã dọn; QA lead xác nhận.

### 3B.6 Rủi ro chung & cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| Hai máy cùng sửa cấu hình dùng chung | Mỗi cấu hình một chủ (3A.5), báo trước trong chat |
| Hai máy cùng ghi 1 file Excel | Mỗi bên chỉ ghi sheet của mình; chốt cách gộp ở Q-AB-1 |
| Thiếu spec khách (Q-03) | Căn cứ hệ + D-*; thiếu ngưỡng / dữ liệu nghiệp vụ → BLOCKED, không đoán |
| Chưa rõ tên trạng thái sau thanh toán (Q-13) | Ghi PENDING trong plan, hỏi QA lead trước khi gen |
| Mock lỗi hoặc không auto-pay ~3s | Báo A (chủ Mock); B tạm dừng case phụ thuộc QR |
| URL bán vé 404 | Ghi BLOCKED / OBS theo D-11, không tính FAIL |
| Dữ liệu test lẫn nhau | Tiền tố `QA-AUTOTEST-A-` / `-B-`, dọn đúng phần của mình |

### 3B.7 Phân vai AI trong kế hoạch này

- **Tài liệu này** chỉ chốt khung chung, phân công và quy tắc phối hợp.
- **AI của từng tester** (đã nhận vai A hoặc B) làm tiếp: plan chi tiết từng màn → chờ duyệt → gen TC. AI không tự mở rộng sang màn của tester kia.

## 4. Danh sách 72 màn Admin

| # | Domain | Section | Màn | Path | Sheet | Case | Ghi chú |

|---:|---|---|---|---|---|---:|---|

| 1 | Di tích | Công đức | Tổng quan công đức | `/denkycung/Admin/Merit/CongDuc/Dashboard` | DT-Tong-quan-cong-duc | 3 | có case |
| 2 | Di tích | Công đức | Quản lý công đức | `/denkycung/Admin/Merit/CongDuc/CongDuc` | DT-Quan-ly-cong-duc | 24 | có case |
| 3 | Di tích | Công đức | Hòm công đức | `/denkycung/Admin/Merit/CongDuc/HomCongDuc` | DT-Hom-cong-duc | 1 | có case |
| 4 | Di tích | Công đức | Bảng vàng công đức | `/denkycung/Admin/Merit/CongDuc/BangVang` | DT-Bang-vang-cong-duc | 4 | có case |
| 5 | Di tích | Thu – chi & quỹ | Tổng quan thu chi | `/denkycung/Admin/Merit/CongDuc/ThuChi` | DT-Tong-quan-thu-chi | 2 | có case |
| 6 | Di tích | Thu – chi & quỹ | Quản lý thu | `/denkycung/Admin/Merit/CongDuc/Thu` | DT-Quan-ly-thu | 8 | có case |
| 7 | Di tích | Thu – chi & quỹ | Quản lý chi | `/denkycung/Admin/Merit/CongDuc/Chi` | DT-Quan-ly-chi | 8 | có case |
| 8 | Di tích | Thu – chi & quỹ | Quỹ | `/denkycung/Admin/Merit/CongDuc/Quy` | DT-Quy | 8 | có case |
| 9 | Di tích | Thu – chi & quỹ | Tài khoản nhận | `/denkycung/Admin/Merit/CongDuc/TaiKhoan` | DT-Tai-khoan-nhan | 1 | có case |
| 10 | Di tích | Thu – chi & quỹ | Đối soát két | `/denkycung/Admin/Merit/CongDuc/Quy/DoiSoatKet` | DT-Doi-soat-ket | 1 | smoke seed |
| 11 | Di tích | Hiện vật & tiếp nhận | Tổng quan hiện vật | `/denkycung/Admin/Merit/CongDuc/HienVat/TongQuan` | DT-Tong-quan-hien-vat | 2 | có case |
| 12 | Di tích | Hiện vật & tiếp nhận | Loại hiện vật | `/denkycung/Admin/Merit/CongDuc/HienVat` | DT-Loai-hien-vat | 8 | có case |
| 13 | Di tích | Hiện vật & tiếp nhận | Chờ nhập từ công đức | `/denkycung/Admin/Merit/CongDuc/HienVat/ChoNhapCongDuc` | DT-Cho-nhap-tu-cong-duc | 1 | smoke seed |
| 14 | Di tích | Hiện vật & tiếp nhận | Kho hiện vật | `/denkycung/Admin/Merit/CongDuc/Kho` | DT-Kho-hien-vat | 8 | có case |
| 15 | Di tích | Hiện vật & tiếp nhận | Điểm tiếp nhận | `/denkycung/Admin/Merit/CongDuc/DiemTiepNhan` | DT-Diem-tiep-nhan | 7 | có case |
| 16 | Di tích | Báo cáo & cấu hình TC | Báo cáo tài chính | `/denkycung/Admin/Merit/CongDuc/BaoCao` | DT-Bao-cao-tai-chinh | 2 | có case |
| 17 | Di tích | Báo cáo & cấu hình TC | Kỳ tài chính | `/denkycung/Admin/Merit/CongDuc/KyTaiChinh` | DT-Ky-tai-chinh | 2 | có case |
| 18 | Di tích | Báo cáo & cấu hình TC | Cấu hình QR/Thanh toán | `/denkycung/Admin/Merit/CongDuc/QrConfig` | DT-Cau-hinh-QR-Thanh-toan | 4 | có case |
| 19 | Di tích | Báo cáo & cấu hình TC | Âm thanh đọc số tiền | `/denkycung/Admin/Merit/CongDuc/MoneyAudio` | DT-Am-thanh-doc-so-tien | 3 | có case |
| 20 | Di tích | Sự kiện thanh toán | Tra cứu | `/denkycung/Admin/PaymentEvents` | DT-Tra-cuu | 4 | có case |
| 21 | Di tích | Sự kiện thanh toán | Xóa dữ liệu | `/denkycung/Admin/Merit/CongDuc/XoaDuLieu` | DT-Xoa-du-lieu | 3 | có case |
| 22 | Cổng thông tin | Nội dung | Các mục Nội dung | `/denkycung/Admin/Contents/ContentItems` | CTT-Cac-muc-Noi-dung | 6 | có case |
| 23 | Cổng thông tin | Nội dung | Menu | `/denkycung/Admin/Contents/ContentItems/Menu?Options.SelectedContentType=Menu&Options.CanCreateSelectedContentType=True` | CTT-Menu | 1 | smoke seed |
| 24 | Cổng thông tin | Thiết kế | Chủ đề | `/denkycung/Admin/Themes` | CTT-Chu-de | 2 | có case |
| 25 | Cổng thông tin | Thiết kế | Tiện ích | `/denkycung/Admin/Layers` | CTT-Tien-ich | 1 | có case |
| 26 | Cổng thông tin | Thiết kế | Loại Nội dung | `/denkycung/Admin/ContentTypes/List` | CTT-Loai-Noi-dung | 1 | có case |
| 27 | Cổng thông tin | Thiết kế | Phần Nội dung | `/denkycung/Admin/ContentTypes/ListParts` | CTT-Phan-Noi-dung | 1 | smoke seed |
| 28 | Cổng thông tin | Quản lý nội dung | Quảng cáo | `/denkycung/Admin/Contents/ContentItems/Advertisement` | CTT-Quang-cao | 1 | smoke seed |
| 29 | Cổng thông tin | Quản lý nội dung | Chiến dịch | `/denkycung/Admin/Contents/ContentItems/AdvertisingCampaign` | CTT-Chien-dich | 1 | smoke seed |
| 30 | Cổng thông tin | Tin bài & tư liệu | Văn bản / Tư liệu | `/denkycung/Admin/VanBan` | CTT-Van-ban-Tu-lieu | 2 | có case |
| 31 | Cổng thông tin | Tin bài & tư liệu | Tin tức | `/denkycung/Admin/TinTuc` | CTT-Tin-tuc | 6 | có case |
| 32 | Cổng thông tin | Cộng đồng | Bình luận | `/denkycung/Admin/Portal.Core.Modules.Comment/CommentAdmin/Index` | CTT-Binh-luan | 4 | có case |
| 33 | Cổng thông tin | Cộng đồng | Email bị chặn | `/denkycung/Admin/Portal.Core.Modules.Comment/BlockedEmailAdmin/Index` | CTT-Email-bi-chan | 1 | có case |
| 34 | Cổng thông tin | Tìm kiếm | Indexes | `/denkycung/Admin/indexing` | CTT-Indexes | 1 | có case |
| 35 | Cổng thông tin | Tìm kiếm | All Queries | `/denkycung/Admin/Queries/Index` | CTT-All-Queries | 1 | có case |
| 36 | Cổng thông tin | Tìm kiếm | Run Lucene Query | `/denkycung/Admin/Lucene/query` | CTT-Run-Lucene-Query | 1 | có case |
| 37 | Cổng thông tin | Tìm kiếm | Thực hiện truy vấn SQL | `/denkycung/Admin/Queries/Sql/Query` | CTT-Thuc-hien-truy-van-SQL | 1 | có case |
| 38 | Cổng thông tin | Công cụ nội dung | Quy trình biên tập | `/denkycung/Admin/BienTap/QuyTrinh` | CTT-Quy-trinh-bien-tap | 2 | có case |
| 39 | Cổng thông tin | Công cụ nội dung | Hỏi đáp | `/denkycung/Admin/HoiDap` | CTT-Hoi-dap | 2 | có case |
| 40 | Cổng thông tin | Công cụ nội dung | Giới thiệu trang chủ | `/denkycung/Admin/TrangChu/GioiThieu` | CTT-Gioi-thieu-trang-chu | 1 | có case |
| 41 | Cổng thông tin | Công cụ nội dung | Thông tin cổng thông tin | `/denkycung/Admin/ThongTinCong` | CTT-Thong-tin-cong-thong-tin | 3 | có case |
| 42 | Cổng thông tin | Công cụ nội dung | Thống kê nhuận bút | `/denkycung/Admin/NhuanBut/ThongKe` | CTT-Thong-ke-nhuan-but | 1 | smoke seed |
| 43 | Cổng thông tin | Công cụ nội dung | Nhuận bút bài viết | `/denkycung/Admin/NhuanBut/BaiViet` | CTT-Nhuan-but-bai-viet | 3 | có case |
| 44 | Cổng thông tin | Công cụ nội dung | Cộng tác viên | `/denkycung/Admin/NhuanBut/CongTacVien` | CTT-Cong-tac-vien | 2 | có case |
| 45 | Cổng thông tin | Công cụ nội dung | Đơn giá nhuận bút | `/denkycung/Admin/NhuanBut/DonGia` | CTT-Don-gia-nhuan-but | 2 | có case |
| 46 | Cổng thông tin | Công cụ nội dung | Vai trò nhuận bút | `/denkycung/Admin/NhuanBut/VaiTro` | CTT-Vai-tro-nhuan-but | 2 | có case |
| 47 | Cổng thông tin | Công cụ nội dung | Đồng bộ nội dung | `/denkycung/Admin/DongBo/NoiDung` | CTT-Dong-bo-noi-dung | 2 | có case |
| 48 | Cổng thông tin | Công cụ nội dung | Nội dung đơn vị cấp dưới | `/denkycung/Admin/DonVi/NoiDung` | CTT-Noi-dung-don-vi-cap-duoi | 2 | có case |
| 49 | Cổng thông tin | Công cụ nội dung | Danh sách biên tập | `/denkycung/Admin/BienTap/DanhSach` | CTT-Danh-sach-bien-tap | 2 | có case |
| 50 | Cổng thông tin | Kiểm soát truy cập | Applications | `/denkycung/Admin/OpenId/Application` | CTT-Applications | 1 | có case |
| 51 | Cổng thông tin | Kiểm soát truy cập | Scopes | `/denkycung/Admin/OpenId/Scope` | CTT-Scopes | 1 | smoke seed |
| 52 | Cổng thông tin | Kiểm soát truy cập | Người dùng | `/denkycung/Admin/Users/Index` | CTT-Nguoi-dung | 1 | smoke seed |
| 53 | Cổng thông tin | Kiểm soát truy cập | Vai trò | `/denkycung/Admin/Roles/Index` | CTT-Vai-tro | 1 | smoke seed |
| 54 | Cổng thông tin | Tài nguyên | Thư viện | `/denkycung/Admin/Media` | CTT-Thu-vien | 3 | có case |
| 55 | Cổng thông tin | Tài nguyên | Hồ sơ | `/denkycung/Admin/MediaProfiles` | CTT-Ho-so | 1 | smoke seed |
| 56 | Cổng thông tin | Công cụ | Công thức | `/denkycung/Admin/Recipes` | CTT-Cong-thuc | 1 | có case |
| 57 | Cổng thông tin | Công cụ | Lịch sử hoạt động | `/denkycung/Admin/AuditTrail` | CTT-LS-hoat-dong | 1 | có case |
| 58 | Cổng thông tin | Công cụ | Tác vụ Chạy nền | `/denkycung/Admin/BackgroundTasks` | CTT-Tac-vu-Chay-nen | 1 | có case |
| 59 | Cổng thông tin | Công cụ | Tính năng | `/denkycung/Admin/Features` | CTT-Tinh-nang | 1 | smoke seed |
| 60 | Cổng thông tin | Cài đặt | Tổng quát | `/denkycung/Admin/Settings/general` | CTT-Tong-quat | 1 | có case |
| 61 | Cổng thông tin | Cài đặt | Gỡ lỗi | `/denkycung/Admin/Settings/debugging` | CTT-Go-loi | 1 | có case |
| 62 | Cổng thông tin | Cài đặt | Ngôn ngữ | `/denkycung/Admin/Settings/localization` | CTT-Ngon-ngu | 2 | có case |
| 63 | Cổng thông tin | Cài đặt | Người dùng đăng nhập | `/denkycung/Admin/Settings/userLogin` | CTT-Nguoi-dung-dang-nhap | 1 | có case |
| 64 | Cổng thông tin | Cài đặt | reCaptcha | `/denkycung/Admin/Settings/recaptcha` | CTT-reCaptcha | 1 | có case |
| 65 | Cổng thông tin | Cài đặt | Khu vực | `/denkycung/Admin/Settings/zones` | CTT-Khu-vuc | 1 | smoke seed |
| 66 | Cổng thông tin | Cài đặt | Authorization Server | `/denkycung/Admin/OpenId/ServerConfiguration` | CTT-Authorization-Server | 1 | smoke seed |
| 67 | Cổng thông tin | Cài đặt | Token Validation | `/denkycung/Admin/OpenId/ValidationConfiguration` | CTT-Token-Validation | 1 | smoke seed |
| 68 | Cổng thông tin | Cài đặt | Lịch sử hoạt động | `/denkycung/Admin/Settings/AuditTrail` | CTT-Audit-Settings | 1 | smoke seed |
| 69 | Cổng thông tin | Cài đặt | Nội dung trang chủ | `/denkycung/Admin/Settings/HomepageContent` | CTT-Noi-dung-trang-chu | 1 | có case |
| 70 | Cổng thông tin | Cài đặt | Quản trị | `/denkycung/Admin/Settings/admin` | CTT-Quan-tri | 2 | có case |
| 71 | Cổng thông tin | Cài đặt | Tùy chọn | `/denkycung/Admin/Media/Options` | CTT-Tuy-chon | 1 | smoke seed |
| 72 | Cổng thông tin | Cài đặt | Site Search | `/denkycung/Admin/Settings/search` | CTT-Site-Search | 1 | có case |

### Sheet xuyên suốt (không map 1-1 crawl Admin)

| Sheet | Case |

|---|---:|

| Cong-thong-tin | 75 |
| Tra-cuu-CD | 10 |
| Tin-tuc | 15 |
| Tiep-nhan-CTV | 0 |
| Man-hinh-khach | 7 |
| Mock-VTB | 18 |
| Admin-smoke | 3 |
| Auth-Dang-nhap | 22 |
| Cong-khai-va-UI | 41 |
| Phan-quyen-Va-Audit | 38 |
| Host-Landing-Public | 8 |
| Host-QuanTri-Tenant | 14 |
| Host-ThietBi-IoT | 12 |

## 5. Quyết định & ràng buộc

| Mã | Kết luận |
|---|---|
| D-02 | UAT được tạo/sửa/xoá dữ liệu test |
| D-03 | UAT không chứa dữ liệu thật end-user |
| **D-04** | Phạm vi chính = **QR** gắn **bán vé + công đức** |
| D-05 | Mock auto-pay **~3s**; case lỗi đổi Settings rồi trả mặc định |
| D-06 | Không NH thật — chỉ mock |
| D-07 | Nghiệp vụ trên **tenant** (`denkycung`), không host root |
| D-08 | Chỉ **tiền mặt** + **chuyển khoản** |
| D-09 | In phôi: thiếu file mẫu → có thể BLOCKED |
| D-10 | Tra cứu phiếu công đức online đã có |
| D-11 | Bán vé xe ẩn — không FAIL vì thiếu |
| D-12 | Đồng Đăng QR BLOCKED đến khi seed; mặc định denkycung |
| D-13 | Pháp lý: chỉ TT 04/2023/TT-BTC trong legal_refs kho |
| D-14 | Gen/run = UAT; CCU = product-QC |
| D-15 | ADO Portal / `Portal\Portal Merit`; sổ `BUG-LIST.md` |

**Luật:** K-01 không đoán/ngưỡng · K-02 hai loại dữ liệu · K-05 duyệt wave · E-02/E-03 dấu vân tay + bằng chứng PASS · D-01 cleanup · H-01/H-02 cổng người.
**Pending nổi bật:** Q-03 thiếu spec đầy đủ · Q-04 ma trận role · Q-13 tên trạng thái sau thanh toán.

## 6. Format testcase

File: `testcase_CongDuc.xlsx` — 1 sheet / 1 màn (`DT-*`, `CTT-*`). Không tạo file Excel mới mỗi lần gen.

Cột: ID | Requirement/Rule Ref | Tên TC | Độ ưu tiên P0–P3 | ĐK tiên quyết | Test Data | Các bước | Kết quả mong đợi | Kỹ thuật | Coverage Category | Kết quả Dev (trống) | Kết quả thực tế (khi Fail/Blocked).

ID: `PREFIX_NN` liên tục trên sheet. Giữ ID cũ (QT_*, TCQ_*, …) khi đã chuyển sang sheet màn.
Dòng nhóm: `Sheet › [EP] …`. Checklist control: trong kho `.claude/skills/gen-testcase/references/checklist_case_theo_loai_control.md` — giữ nguyên case trong mục đã chọn.
Case ghi dữ liệu: tạo mới `QA-AUTOTEST`, không dùng bản ghi có sẵn (R-38).

## 7. Bối cảnh nghiệp vụ

Hệ: quản trị nội dung đa tenant + công đức/thu hộ/QR trên UAT Lạng Sơn. Brand Admin: **Di tích**. Spec khách đầy đủ chưa có → căn cứ = hệ + D-*.

Luồng chính:
```
[Public /cong-duc hoặc CTV /tiep-nhan-cong-duc]
    → QR/CK/tiền mặt/hiện vật
    → (QR) Penny → Mock VTB auto-pay ~3s → notify
    → Admin QL công đức / Thu / Quỹ / PaymentEvents
    → Public công khai thu chi / bảng vàng
```

| Việc | URL |
|---|---|
| Public | `https://congduclangson.ddns.net/denkycung/` |
| Công đức | `…/denkycung/#dt-cong-duc` hoặc `…/cong-duc` |
| CTV | `…/denkycung/tiep-nhan-cong-duc` |
| Admin | `…/denkycung/Admin` |
| Mock | `https://vietinbank-simulator.ddns.me/` |
| Product QC (CCU) | `https://congduc-qc.qchub.vn/` |

## 8. Nav public (12 link — crawl)

| Nhãn | Path |
|---|---|
| Trang chủ | `/denkycung/` |
| Công đức ngay | `/denkycung/cong-duc` |
| Giới thiệu | `/denkycung/#dt-mo-ta` |
| Tin tức | `/denkycung/tin-tuc` |
| Lễ hội | `/denkycung/tin-tuc/le-hoi` |
| Thư viện | `/denkycung/#dt-thu-vien` |
| Bản đồ di tích | `/denkycung/ban-do` |
| Bảng vàng công đức | `/denkycung/bang-vang` |
| Công khai thu chi | `/denkycung/cong-khai-thu-chi` |
| Liên hệ | `/denkycung/lien-he` |
| Trang quản trị | `/denkycung/Admin` |
