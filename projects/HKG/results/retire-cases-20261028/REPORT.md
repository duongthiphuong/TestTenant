# HKG — xóa testcase đã bỏ

Đối soát hồ sơ ngày 28/10/2026, không chạy sản phẩm. Nguồn chốt QA: D-80, D-81, D-95.

- Đã xóa 29 case khỏi nguồn hoạt động và Excel: 4 Telex, 25 kinh/vĩ độ.
- Catalog: 2604 → 2575.
- Giữ nguyên nội dung/K-L và trạng thái các case còn lại; không regenerate workbook.
- 7 case nhắn tin đang đánh dấu phase sau vẫn giữ.
- Lịch sử chạy và registry còn nguyên; ID đã xóa không dùng lại. Bộ xuất Excel có guard chống đưa ID đã nghỉ trở lại.
- Kiểm nguồn không sinh ID đã xóa; đối soát toàn bộ dòng còn lại giữ nguyên; self-test đồng bộ 17/17.

[ID đã xóa](../../testcases/imeeting/tc-data/retired-cases-20261028.json) · [Dòng gốc lưu truy vết](REMOVED-ROWS.json)
