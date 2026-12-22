# Tài liệu test case — testcases/hoso

> Gộp tự động ngày 22/12/2026 từ 4 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## testcases/hoso/blueprint_INT-03_20261003.md

## Blueprint INT-03 — Hồ sơ kiến nghị

Ngày: 20261003. Sheet «Hồ sơ kiến nghị» trong testcase_MTTQ.xlsx.

Nguồn: `Danh sách chức năng.xlsx`, dòng **INT-03** «Danh sách hồ sơ nội bộ» — lọc, tìm kiếm, phân trang backend, phạm vi theo vai trò. Màn tương ứng là menu **Hồ sơ kiến nghị**, `https://ubmattran-caobang.ddns.net/admin/Petitions`.

### Không đưa vào sheet

- INT-04 chi tiết, nút theo bước, file, lịch sử xử lý (trừ một lần mở để kiểm hồ sơ Theo dõi).
- INT-05 form nhập tay, INT-07 lý do hủy, INT-08 import.
- INT-02 ma trận 12 vai trò. Sheet này chỉ giữ phạm vi dữ liệu của danh sách.
- Email, mật khẩu, upload, rich text, checkbox, radio: màn danh sách không có.
- Nút Làm mới: tài liệu màn này không mô tả nút đó, không lấy kỳ vọng «giữ bộ lọc» của mục 13.3.
- Xuất file: không thấy trong mô tả INT-03.
- Payload xóa bảng: UAT có dữ liệu công dân, không đưa case DROP.

### Happy path

| Việc | Case |
|---|---|
| Nhóm đường thành công của danh sách | INT03_001, INT03_002, INT03_003, INT03_004, INT03_005, INT03_006, INT03_007, INT03_008, INT03_009, INT03_010, INT03_011, INT03_012, INT03_013, INT03_014 |
| Case happy path ở các control | INT03_001, INT03_002, INT03_006, INT03_007, INT03_010, INT03_013, INT03_024, INT03_030, INT03_034, INT03_038, INT03_039, INT03_051, INT03_055, INT03_056, INT03_068, INT03_072, INT03_073, INT03_085, INT03_089, INT03_090, INT03_102, INT03_106, INT03_107, INT03_119, INT03_123, INT03_124, INT03_136, INT03_138, INT03_147, INT03_149, INT03_162 |

Tổng 183 case. Happy path 31. PENDING 49.
P0 37 · P1 74 · P2 58 · P3 14


---

## testcases/hoso/charters_INT-03_20261003.md

## Charter ET-01 — Danh sách hồ sơ kiến nghị

Khám phá: đổi lần lượt Chế độ xem, Trạng thái, Lĩnh vực, Cấp thụ lý, Đơn vị xử lý, khoảng ngày, cỡ trang, rồi mở một dòng và quay lại.
Bằng: https://ubmattran-caobang.ddns.net/admin/Petitions, alias QA-AT-mttq-tinh.
Để phát hiện: bộ lọc mất sau khi xem chi tiết, thẻ thống kê lệch tổng dòng, nhầm ô Chế độ xem với ô Trạng thái.
Timebox: 30 phút.
Không đụng: xóa hồ sơ công dân, import, tạo hồ sơ, payload phá bảng.

### Phiếu phiên

| Mục | Ghi |
|---|---|
| Người chạy | |
| Thời điểm | |
| Việc đã làm | |
| Lỗi thấy | |
| Câu chưa chốt | |


---

## testcases/hoso/questions_INT-03_20261003.md

## Câu chưa chốt — INT-03 Hồ sơ kiến nghị

Đã chốt và chạy trên UAT ngày 2026-10-03. Enter trong ô từ khóa thì tìm kiếm. Các câu dưới đây cũng đã chốt theo màn danh sách: mặc định Tất cả và cỡ trang 10, F5 đưa bộ lọc về mặc định, tên dài không được tràn ô, năm không hợp lệ không được nhận, không có cột số thứ tự và không có ô nhập số trang. Kết quả nằm trên sheet.

- Q-ALIGN: 6 case (INT03_044, INT03_061, INT03_078, INT03_095, INT03_112, INT03_129)
- Q-DATE-DEF: 2 case (INT03_136, INT03_147)
- Q-DEFAULT: 4 case (INT03_051, INT03_068, INT03_085, INT03_102)
- Q-DV-OFF: 1 case (INT03_116)
- ~~Q-ELLIPSIS~~: 7 case (INT03_043, INT03_060, INT03_077, INT03_094, INT03_111, INT03_128, INT03_171) — đã chốt (bảng Q-TOOLTIP / Q-ELLIPSIS ở `decisions.md`): tên dài cắt «…» phải có tooltip; `077`, `111` là bug L-50 (`D-23`)
- Q-F5: 6 case (INT03_047, INT03_064, INT03_081, INT03_098, INT03_115, INT03_132)
- Q-KEY: 6 case (INT03_046, INT03_063, INT03_080, INT03_097, INT03_114, INT03_131)
- Q-LV: 1 case (INT03_069)
- Q-LV-OFF: 1 case (INT03_082)
- Q-MAX: 1 case (INT03_032)
- Q-ONE-SIDE: 1 case (INT03_159)
- Q-ORDER-CAP: 1 case (INT03_087)
- Q-ORDER-DV: 1 case (INT03_104)
- Q-ORDER-LV: 1 case (INT03_070)
- Q-ORDER-PAGE: 1 case (INT03_121)
- Q-ORDER-ST: 1 case (INT03_053)
- Q-ORDER-VIEW: 1 case (INT03_036)
- Q-PAGE: 1 case (INT03_119)
- Q-PAGENO: 1 case (INT03_170)
- Q-RESP: 1 case (INT03_023)
- Q-STT: 1 case (INT03_163)
- Q-YEAR: 2 case (INT03_145, INT03_156)


---

## testcases/hoso/report_INT-03_20261003.md

## Báo cáo sinh case INT-03

1. Requirement — INT-03 Danh sách hồ sơ nội bộ, actor cán bộ có quyền, mô tả: lọc, tìm kiếm, phân trang backend, phạm vi theo vai trò.
2. Business rules — R-01 Chế độ xem Đang xử lý / Theo dõi; 8 trạng thái; cấp Tỉnh đi quy trình 6 bước, cấp xã 4 bước; thẻ đếm trong chế độ xem đang chọn; xóa mềm không nằm ở danh sách thường.
3. Scope — Một màn danh sách. Không gồm chi tiết, nhập tay, import.
4. Techniques — CL theo control, BVA cho ngày và cỡ trang, DT cho lọc giao, AUTHZ cho phạm vi, EG cho tìm độc hại.
5. Test data — Mã KN- lấy trên màn, alias QA-AT-*, tiền tố QA-AUTOTEST, chuỗi thăm dò script và SQL. Không bịa mã hồ sơ.
6. Scenarios — 9 nhóm trong sheet.
7. Detailed cases — sheet «Hồ sơ kiến nghị», 183 case.
8. Coverage — blueprint_INT-03_20261003.md.
9. Gap — 49 case PENDING vì thiếu số hoặc thiếu câu chốt.
10. Review — chưa có vòng Jordan riêng vì yêu cầu là ghi sheet trong lượt này.
11. Pending — questions_INT-03_20261003.md.
12. Summary — 183 case. P0 37 · P1 74 · P2 58 · P3 14. Happy path 31 · Business rule 6 · Boundary 19 · Positive variation 49 · Negative 25 · Error handling 9 · Validation 34 · Permission/Role 7 · Combination 1 · Output conformance 1 · State transition 1.
