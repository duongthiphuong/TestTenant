# Đã duyệt 23/12: ghi BUG-LIST.md L-31, chưa log ADO

## Tiêu đề
[SmartAttend][Đồng bộ giữa thiết bị] Chuyển dữ liệu sang máy khác cùng trường: học sinh và khuôn mặt không tới máy nhận, lô nằm ở «Đang chờ»

## Môi trường
`https://i-attendance.ddns.net/sgddtlangson` · UI v1.1.2.2 · commit `884ca69` · 23/12/2026 · trường `00000000` · tài khoản `admin_A` · **máy giả lập** (`qc-gialap`), chưa đo trên máy thật

## Các bước
1. Menu «Đồng bộ giữa thiết bị».
2. Thiết bị nguồn: Máy chấm công cổng phía Bắc (4 học sinh).
3. Thiết bị nhận: Máy chấm công 1 cổng phía Đông → «Chuyển dữ liệu» → xác nhận.
4. Chờ, mở danh sách người dùng trên máy nhận và «Lịch sử đồng bộ học sinh».

## Kết quả thực tế
- Web báo «Đã xếp lịch gửi 4 lượt học sinh, 2 mẫu vân tay».
- Máy nhận chỉ nhận 2 mẫu vân tay. Không có lệnh ghi người dùng hay khuôn mặt. Học sinh chưa có trên máy vẫn không có.
- Lô 15:50:10: tổng 4, thành công 0, lỗi 0, đang chờ 4 — đọc lại 16:33 (43 phút).
- Lặp lại với máy cổng phía Tây (lô 16:05:04): kết quả giống, đang chờ 4 lúc 16:33.
- Không có thông báo lỗi nào.

## Kết quả mong đợi
Học sinh được phép điểm danh trên máy nhận có tên và khuôn mặt trên máy đó. Căn cứ: mô tả trên màn hình «Chuyển khuôn mặt, thẻ, vân tay sang máy khác cùng trường».
Spec không ghi thời gian tối đa (Q-SA-20).

## Bằng chứng
- `results/cl-w4-chuyen-2026-12-23T08-49-25/evidence/` (trước và sau khi chuyển sang cổng Đông)
- `results/cl-w4-tay-2026-12-23T09-04-23/evidence/` (đối chứng cổng Tây, lịch sử)
- `results/cl-w4-lai-2026-12-23T09-33-27/evidence/lich-su-chuyen.png`

## Chưa loại trừ
Máy giả lập cổng Đông, Tây xử lý lệnh khác máy thật. Chúng vẫn nhận lệnh vân tay và kiểm tra kết nối.

## Đề xuất mức độ
Cao (QA quyết).

