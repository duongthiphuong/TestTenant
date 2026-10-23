# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f5b803b | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-23T04:03:03.137Z → 2026-10-23T05:17:38.384Z
- Run ID: 202610231103 | TOKEN dọn: 202610231103-P9780 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 2 dòng kết quả · PASS 0 · FAIL 1 · BLOCKED 0 · NOT-RUN 1 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- DSP_60 dựng Đang diễn ra và Hoàn thành bằng «Bắt đầu phiên họp» / «Kết thúc phiên họp» trên panel Quản trị.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
### HKG_DSP_22
- toast="Xóa thành công!" · sau xóa "1-10 / 10 1 10 / trang" dòng=0 · API còn 10
- Bằng chứng: evidence\HKG_DSP_22\HKG_DSP_22__ket-qua.png

## BLOCKED

## PASS
Không có.

## NOT-RUN
- HKG_DSP_51: XSS (thẻ HTML) — NOT-RUN, không chạy
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: NOT-RUN — XSS (thẻ HTML), không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610231103-P9780` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 0 phiên.

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.