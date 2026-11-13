# LESSONS — CCT Tóm tắt · 2026-11-10T08-27-43

## Môi trường
- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: user
- Tool id: 8e836aa8c71611f18f4407cf7b9df386

## Bài học UI / automation
- Chip mức độ / định dạng trùng text với chỗ khác — nên scope trong khối CẤU HÌNH.
- File `CC-BAD-0byte.docx` (0 byte trên đĩa) UI hiển thị **33 B** và vẫn cho chạy Tóm tắt → AI trả khung «Chưa có thông tin» thay vì chặn upload (`CCT_40` FAIL).
- Tab «Chọn từ bộ dữ liệu» có trên UI (`CCT_41`) — chờ Q-LUM-34 trước khi gen/chạy đủ.
- Lịch sử trống (`CCT_37`) không chứng được trên UAT dùng chung → cần phiên/user sạch hoặc API xoá lịch sử.

## TC đề xuất (chưa có trong sheet)
- Assert định dạng thật (DOM list/table) khi chọn Danh sách/Bảng — hiện ASSUMPTION.
- Case file `.pdf` / `.xlsx` hợp lệ (UI ghi nhận đuôi).
- Sau Tóm tắt: nút «Sao chép», «Word», «Tiếp tục trong Trò chuyện».

## Phân loại FAIL (chờ cổng QA — không tự log bug)
| ID | Nhãn đề xuất | Căn cứ |
|---|---|---|
| CCT_40 | **INVALIDATED / Automation Issue** (cập nhật sau D-06) | QA: phải chờ file **quét xong** mới Tóm tắt. Lượt 08-27-43 bấm sớm → không đủ điều kiện chấm. Tái lại với `waitFileScan` + upload API. |

## D-06
Sau Chọn tệp → chờ quét xong (hoặc lỗi quét) → mới CTA.
