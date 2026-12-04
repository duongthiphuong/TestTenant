# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net/admin/meetings
- Commit / phiên bản: d9d803e | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-12-03T03:33:55.164Z → 2026-12-03T03:44:49.269Z
- Run ID: 202612031033 | TOKEN dọn: 202612031033-P6816 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: INVALIDATED
- Tiến độ: 3 dòng kết quả · PASS 0 · FAIL 0 · BLOCKED 1 · NOT-RUN 1 · INVALIDATED 1
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- DSP_60 dựng Đang diễn ra và Hoàn thành bằng «Bắt đầu phiên họp» / «Kết thúc phiên họp» trên panel Quản trị.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
Không có.

## BLOCKED
### HKG_DSP_60 · TOOL
- lỗi dụng cụ/UI: locator.fill: Timeout 30000ms exceeded.

## PASS
Không có.

## NOT-RUN
- HKG_DSP_51: XSS (thẻ HTML) — NOT-RUN, không chạy (chưa gọi --security)
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: NOT-RUN — XSS (thẻ HTML), không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202612031033-P6816` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 6 phiên.
- Còn sót: QA-AUTOTEST 202612031033-P6816 DSP_60 CD | QA-AUTOTEST 202612031033-P6816 DSP_60 CB | QA-AUTOTEST 202612031033-P6816 DSP_60 DDR | QA-AUTOTEST 202612031033-P6816 DSP_60 TC | QA-AUTOTEST 202612031033-P6816 DSP_60 DH | QA-AUTOTEST 202612031033-P6816 DSP_81

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.