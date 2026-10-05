# Báo cáo thiết kế test — Cấu hình quy trình xử lý (`/admin/WorkflowConfig`)

> Theo `test-design-engine.md` (12 mục). Bộ case: **170 case QT01–QT170**, sheet «Quy trình» trong
> `Testcase_MTTQ.xlsx` (gốc kho). Dữ liệu nguồn: `tc-data/*.mjs` · xuất lại: `node xuat-testcase-excel.mjs --ghi-de`
> · kiểm: `node tc-data/kiem-tra.mjs`.
> Ngày: 2026-10-05 · Thiết kế: Morgan (AI) · Review: Jordan (AI, 6/10 → QA chọn «tất cả» 36 mục) · QA duyệt: Duong Phuong.
> Đây là bộ case **thiết kế**, chưa chạy. Không có số liệu PASS/FAIL nào trong báo cáo này.

---

## 1. Requirement Analysis

Không có tài liệu đặc tả màn hình. Yêu cầu ghép từ câu trả lời của khách và hai lần khảo sát UAT tháng 8.

| Mục | Nội dung | Nguồn |
|---|---|---|
| Functional requirement | Quản trị viên cấu hình bước xử lý, đơn vị tiếp nhận, điều kiện chuyển bước, trạng thái, vai trò thao tác, SLA, nhánh xã/tỉnh, chuyển cấp | KH-05 |
| Input field | Tên bước · Loại xử lý chính · Trạng thái hồ sơ · Trạng thái sau lưu phân loại · Trạng thái sau hoàn thành · nút chuyển bước (nhãn, đích, màu, lý do, thứ tự) · 4 cờ hành động · chuyển quy trình · SLA (áp dụng, số ngày, cảnh báo) | KS-0810, KS-0812 |
| Output | Bản nháp / phiên bản xuất bản; luồng hồ sơ mới theo cấu hình đã xuất bản | KS-0810 |
| Validation rule | UNSPECIFIED — Q-MTTQ-124, 125, 126, 134, 135 | — |
| Permission / role | Quyền 38 xem, 39 sửa nháp, 40 xuất bản; R-04 chỉ super admin; cán bộ xử lý thường không được đổi | MQ, R-04, KH-05 |
| Status/state | Bản nháp ↔ đã xuất bản; số phiên bản | KS-0810 |
| Audit/history | Lịch sử phiên bản, thời điểm hiệu lực; nhật ký thay đổi SLA | KH-05, KH-02 |
| Ảnh hưởng module khác | Chi tiết hồ sơ (giai đoạn, nút, trạng thái, hạn xử lý), Danh mục Trạng thái | KS-0812 |
| Error handling · Notification · Tích hợp ngoài | UNSPECIFIED | — |
| Thêm/xoá bước | Khách yêu cầu, chưa ai thấy trên giao diện — Q-MTTQ-120 | KH-05 |

## 2. Business Rules

| BR | Quy tắc | Nguồn | Trạng thái nguồn |
|---|---|---|---|
| BR-01 | Hai quy trình theo cấp: QT_TINH, QT_XA | KS-0810 | quan sát, số bước đã đổi theo D-09 |
| BR-02 | Mỗi bước có tên và **một** loại xử lý chính | KS-0810 | quan sát |
| BR-03 | Bước ≠ trạng thái; mỗi bước gán 0 hoặc 1 trạng thái | KS-0810, README §4.2 | đã chốt |
| BR-04 | Nút chuyển bước cấu hình được: nhãn, đích, màu, «Yêu cầu nhập lý do», thứ tự | KS-0812 §4.3 | quan sát |
| BR-05 | Hành động đặc biệt bật/tắt theo bước; «Kết quả/hoàn thành» mỗi quy trình một bước | KS-0812 §5 | quan sát, cách chặn chưa rõ (Q-132) |
| BR-06 | Chuyển quy trình giữa cấp, có lý do | KH-05, KS-0810 | đã chốt |
| BR-07 | SLA theo bước: áp dụng, số ngày, cảnh báo trước; mốc là lúc đơn vị nhận | KH-05, HS-02 VII, D-06 | đã chốt một phần |
| BR-08 | Phiên bản: hiệu lực, lịch sử, hồ sơ biết phiên bản áp dụng | KH-05 | yêu cầu, cách làm chưa rõ (Q-123) |
| BR-09 | Chỉ quản trị có thẩm quyền được cấu hình | KH-05, R-04, MQ-38/39/40 | đã chốt; Q-45 mở |
| BR-10 | Mọi thay đổi SLA ghi nhật ký 5 thông tin | KH-02 | yêu cầu (Q-140) |
| BR-11 | Quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền cấu hình SLA | KH-02 | yêu cầu (Q-141) |

## 3. Scope & Impact Analysis

- **In scope:** màn danh sách và màn Edit `/admin/WorkflowConfig`, Lưu nháp, Xuất bản, tác động lên hồ sơ mới.
- **Out of scope:** luồng xử lý hồ sơ WF-01…WF-08 (bộ riêng, 41 case cần viết lại); hiệu năng.
- **Impacted areas:** chi tiết hồ sơ · Danh mục Trạng thái · phân quyền vai trò · nhật ký hệ thống.
- **Rủi ro cao nhất:** màn này đổi luồng thật trên UAT dùng chung có dữ liệu công dân. Vì vậy:
  case sửa chỉ Lưu nháp kèm «Sau case» hoàn nguyên (R-35) và so lại số nháp; case xuất bản chờ Q-122;
  case bảo mật chờ gọi tên lane security.

## 4. Selected Test Techniques

| Kỹ thuật | Số case | Dùng cho |
|---|---|---|
| CL | 58 | giao diện chung, droplist, checkbox, danh sách động, popup (checklist control) |
| EP | 58 | lớp hợp lệ / không hợp lệ của từng ô |
| EG | 18 | dài bất thường, XSS, double-click, hai tab, DevTools |
| CROSS-C | 12 | cấu hình → hồ sơ mới, Danh mục Trạng thái → dropdown |
| AUTHZ | 11 | super admin, vai trò chỉ xem, chặn truy cập, cURL trái quyền, CSRF |
| DT | 8 | tổ hợp cờ × vị trí bước, SLA × cảnh báo |
| ST | 5 | vòng đời nháp/xuất bản, hồ sơ giữa hai phiên bản |
| BVA | 0 | ⚠0 — tài liệu không có số (Q-126, Q-130, Q-134) |
| ET | 2 charter | `charters_WFCFG_20261005.md` |

## 5. Test Data Strategy

- **Dữ liệu thăm dò (sinh):** chuỗi ký tự đặc biệt, emoji riêng (R-36), NFC/NFD, NBSP/zero-width, 10.000 ký tự,
  `null`/`undefined`/`0`, payload XSS có dấu vết `document.title` (R-19), số âm, thập phân, `1e5`, 2147483648, 999999999999.
- **Dữ liệu nghiệp vụ:** không bịa. Bước, loại xử lý, trạng thái đọc từ màn (QT09/QT10/QT32) rồi dùng bảng ánh xạ.
- **Case luồng (R-38):** mỗi case tạo hồ sơ mới «QA-AUTOTEST <TC_ID> <RUN_ID>» theo khuôn INT-07, dọn bằng admin, kiểm cả «Xem hồ sơ đã xóa».
- **Cấu hình:** giá trị gốc chụp trước, trả về sau, so số nháp N0.

## 6. Test Scenarios

| Nhóm | Số case |
|---|---|
| Happy path | 21 |
| Positive | 27 |
| Negative | 22 |
| Validation | 45 |
| Boundary | 6 |
| Business rule | 8 |
| Permission | 12 |
| State transition | 4 |
| Combination | 5 |
| Error handling | 10 |
| Cross-module | 10 |
| Regression impact | N/A — chưa có thay đổi để so |

## 7. Detailed Test Cases

Sheet «Quy trình» của `Testcase_MTTQ.xlsx`: 170 case, 85 dòng nhóm, 12 cột theo `tc-format.md`.
Cột K/L để trống. Theo use case: UC-01 8 · UC-02 5 · UC-03 40 · UC-04 0 · UC-05 35 · UC-06 15 · UC-07 28 ·
UC-08 8 · UC-09 8 · UC-10 11 · UC-11 11 · UC-12 1.

## 8. Coverage Matrix

| Requirement | Case | Loại | Trạng thái phủ |
|---|---|---|---|
| BR-01 hai quy trình | QT01–QT13 | Happy, Validation | Covered |
| BR-02 tên bước, loại xử lý | QT14–QT43 | EP, CL, EG, DT | Partial — BVA ⚠0 (Q-126) |
| BR-03 trạng thái bước | QT44–QT53 | CL, EP, CROSS-C | Partial — Q-129 |
| BR-04 nút chuyển bước | QT54–QT88 | CL, EP, EG | Partial — ô Màu ○, giới hạn số nút ⚠0 (Q-120, Q-130) |
| BR-05 hành động đặc biệt | QT89–QT98 | CL, EP, DT | Partial — Q-132 |
| BR-06 chuyển quy trình | QT99–QT102 | EP, CL, DT | Covered (QT101, QT102 Pending) |
| BR-07 SLA | QT104–QT130, QT155 | CL, EP, EG, DT, CROSS-C | Partial — BVA ⚠0 (Q-134), Q-133, Q-135, Q-138 |
| BR-08 phiên bản | QT132–QT158 (UC-08 Lưu nháp, UC-09 Xuất bản, UC-10 Hiệu lực) | ST, CROSS-C, EG | Pending — Q-122, Q-123 |
| BR-09 phân quyền | QT94, QT159–QT169 | AUTHZ | Covered (QT162, QT163 Pending Q-45) |
| BR-10 nhật ký SLA | QT131 | CL | Pending — Q-140 |
| BR-11 quyền SLA cấp tỉnh | QT164 | AUTHZ | Pending — Q-141 |
| Thêm/xoá bước | — | — | Not covered — Q-120 |
| Bảo mật đầu vào | QT28, QT29, QT78, QT82, QT120, QT167, QT168, QT170 | EG, AUTHZ | Covered (chờ gọi lane security) |

## 9. Coverage Gap Analysis

- **Missing Coverage:** UC-04 thêm/xoá/sắp xếp bước (≈18 case theo §13.6) · ô Màu · BVA của tên bước, nhãn nút, số ngày SLA, số nút.
- **Weak Test Cases:** 48 case có kỳ vọng `[PENDING]` (chấm được sàn R-28, phần còn lại Blocked đến khi có đáp án).
- **Redundant Test Cases:** không có (QT31 gần trùng QT16, giữ theo blueprint đã duyệt).
- **Data Gaps:** chưa có giá trị biên thật cho mọi ô; chưa có tài khoản ADMIN_HDND, ADMIN_UBND, VIEWER_TINH (QT161, QT165, QT166 Blocked nếu thiếu mật khẩu).
- **Requirement Gaps:** cách áp phiên bản cho hồ sơ đang chạy (Q-123); nhật ký SLA (Q-140); ai được cấu hình SLA (Q-141).
- **Pending Clarifications:** 22 câu Q-MTTQ-120…141 + Q-MTTQ-45 — `questions_WFCFG_20261005.md`.

## 10. Test Case Quality Review

Jordan (agent review độc lập) chấm bản 166 case **6/10**: 2 Critical, 20 Major, 14 Minor. QA chọn «tất cả».
Đã sửa đủ 36 mục, thêm 4 case (#2, #33, #34, #35), đưa happy path lên đầu nhóm, đánh lại ID (bảng đổi ID: blueprint §9).
Hai lỗi Critical đã xử lý: baseline bước cũ hơn D-09 (có thể PASS giả) và phần cURL có thể hủy nhầm hồ sơ thật.
Bộ kiểm `tc-data/kiem-tra.mjs` chạy sạch sau khi sửa.

## 11. Pending Clarifications

Xem `questions_WFCFG_20261005.md` và `pending/README.md`. Hai câu phải trả lời **trước lượt chạy đầu**:
- **Q-MTTQ-121** — được sửa bản nháp trên UAT không (chặn 90 case)
- **Q-MTTQ-122** — được xuất bản trên UAT không (chặn 14 case)

## 12. Final Test Suite Summary

| Chỉ số | Giá trị |
|---|---|
| Tổng số case | 170 (+ 2 charter) |
| Priority | P0 16 · P1 51 · P2 66 · P3 37 |
| Coverage Category | Happy path 21 · Positive 27 · Negative 22 · Validation 45 · Boundary 6 · Business rule 8 · Permission 12 · State transition 4 · Combination 5 · Error handling 10 · Cross-module 10 |
| Requirement | Covered 3 · Partial 5 · Pending 3 · Not covered 1 (thêm/xoá bước) |
| Case có PENDING | 48 |
| Case chặn bởi Q-121/Q-122 | 104 |
| Case chạy được ngay (chỉ xem, không cần lane security, không PENDING) | 48 |
| Case cần gọi tên lane security | 9 |
