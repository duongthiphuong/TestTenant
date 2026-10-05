# Blueprint INT-03 — Hồ sơ kiến nghị

Ngày: 20261003. Sheet «Hồ sơ kiến nghị» trong testcase_MTTQ.xlsx.

Nguồn: `Danh sách chức năng.xlsx`, dòng **INT-03** «Danh sách hồ sơ nội bộ» — lọc, tìm kiếm, phân trang backend, phạm vi theo vai trò. Màn tương ứng là menu **Hồ sơ kiến nghị**, `https://ubmattran-caobang.ddns.net/admin/Petitions`.

## Không đưa vào sheet

- INT-04 chi tiết, nút theo bước, file, lịch sử xử lý (trừ một lần mở để kiểm hồ sơ Theo dõi).
- INT-05 form nhập tay, INT-07 lý do hủy, INT-08 import.
- INT-02 ma trận 12 vai trò. Sheet này chỉ giữ phạm vi dữ liệu của danh sách.
- Email, mật khẩu, upload, rich text, checkbox, radio: màn danh sách không có.
- Nút Làm mới: tài liệu màn này không mô tả nút đó, không lấy kỳ vọng «giữ bộ lọc» của mục 13.3.
- Xuất file: không thấy trong mô tả INT-03.
- Payload xóa bảng: UAT có dữ liệu công dân, không đưa case DROP.

## Happy path

| Việc | Case |
|---|---|
| Nhóm đường thành công của danh sách | INT03_001, INT03_002, INT03_003, INT03_004, INT03_005, INT03_006, INT03_007, INT03_008, INT03_009, INT03_010, INT03_011, INT03_012, INT03_013, INT03_014 |
| Case happy path ở các control | INT03_001, INT03_002, INT03_006, INT03_007, INT03_010, INT03_013, INT03_024, INT03_030, INT03_034, INT03_038, INT03_039, INT03_051, INT03_055, INT03_056, INT03_068, INT03_072, INT03_073, INT03_085, INT03_089, INT03_090, INT03_102, INT03_106, INT03_107, INT03_119, INT03_123, INT03_124, INT03_136, INT03_138, INT03_147, INT03_149, INT03_162 |

Tổng 183 case. Happy path 31. PENDING 49.
P0 37 · P1 74 · P2 58 · P3 14
