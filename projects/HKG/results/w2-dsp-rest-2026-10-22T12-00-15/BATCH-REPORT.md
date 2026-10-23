# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f5b803b | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-22T12:00:15.927Z → 2026-10-22T12:06:14.555Z
- Run ID: 202610221900 | TOKEN dọn: 202610221900-P13256 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 20 dòng kết quả · PASS 0 · FAIL 0 · BLOCKED 0 · NOT-RUN 20 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên» / «Kết thúc phiên». DSP_60/11 không dựng Đang diễn ra và Hoàn thành.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
Không có.

## BLOCKED

## PASS
Không có.

## NOT-RUN
- HKG_DSP_11: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_12: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_22: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-27-54\RESULT.json
- HKG_DSP_33: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_34: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_35: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_56: đã có kết quả BLOCKED tại w2-dsp-rest-2026-10-15T11-10-30\RESULT.json
- HKG_DSP_57: đã có kết quả FAIL tại w2-dsp-rest-2026-10-15T11-10-30\RESULT.json
- HKG_DSP_58: không chạy tới case này
- HKG_DSP_60: không chạy tới case này
- HKG_DSP_61: không chạy tới case này
- HKG_DSP_62: không chạy tới case này
- HKG_DSP_64: không chạy tới case này
- HKG_DSP_65: không chạy tới case này
- HKG_DSP_67: không chạy tới case này
- HKG_DSP_69: không chạy tới case này
- HKG_DSP_74: không chạy tới case này
- HKG_DSP_75: không chạy tới case này
- HKG_DSP_76: không chạy tới case này
- HKG_DSP_81: không chạy tới case này
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: XSS (thẻ HTML) — không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610221900-P13256` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 0 phiên.

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.