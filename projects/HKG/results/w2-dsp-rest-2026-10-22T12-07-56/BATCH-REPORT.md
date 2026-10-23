# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f5b803b | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-22T12:07:56.793Z → 2026-10-22T15:17:12.906Z
- Run ID: 202610221907 | TOKEN dọn: 202610221907-P20712 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 20 dòng kết quả · PASS 3 · FAIL 2 · BLOCKED 5 · NOT-RUN 10 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên» / «Kết thúc phiên». DSP_60/11 không dựng Đang diễn ra và Hoàn thành.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
### HKG_DSP_22
- toast="Xóa thành công!" · sau xóa "1-10 / 10 1 10 / trang" dòng=0 · API còn 10
- Bằng chứng: evidence\HKG_DSP_22\HKG_DSP_22__ket-qua.png
### HKG_DSP_35
- tab 2 Gửi Duyệt="Gửi duyệt phiên họp thành công" · Làm mới=aria · dòng=""
- Bằng chứng: evidence\HKG_DSP_35\HKG_DSP_35__ket-qua.png

## BLOCKED
### HKG_DSP_56 · DATA
- A="Thêm mới phiên họp thành công" · B="Thêm mới phiên họp thành công" · chọn được Chuyên đề=false
### HKG_DSP_57 · DATA
- A="Thêm mới phiên họp thành công" · B="Thêm mới phiên họp thành công" · chọn được phòng Ban Thường vụ=false
### HKG_DSP_64 · SPEC
- ô Thời gian bắt đầu="" · dòng còn=2 · A=true · B=true (nghĩa lọc chưa được R-4 chốt — ghi số đo) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_65 · SPEC
- ô Thời gian kết thúc="" · dòng còn=2 · A=true · B=true · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_69 · TOOL
- không có lựa chọn «Phiên họp Thường kỳ UBND» · Gửi Duyệt C="Gửi duyệt phiên họp thành công"

## PASS
HKG_DSP_58, HKG_DSP_67, HKG_DSP_34

## NOT-RUN
- HKG_DSP_11: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_12: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_33: đã có kết quả BLOCKED tại ready-dsp-ui-2026-10-22T06-23-37\RESULT.json
- HKG_DSP_60: không chạy tới case này
- HKG_DSP_61: không chạy tới case này
- HKG_DSP_62: không chạy tới case này
- HKG_DSP_74: không chạy tới case này
- HKG_DSP_75: không chạy tới case này
- HKG_DSP_76: không chạy tới case này
- HKG_DSP_81: không chạy tới case này
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: XSS (thẻ HTML) — không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610221907-P20712` (đúng TOKEN, có RUN_ID).
- Lượt runner để lại 31 phiên vì nút hủy trong hộp thoại không còn. Dọn bổ sung từng phiên, đọc lại còn 0.
- Danh sách đã dọn bổ sung (đọc lại còn 0): QA-AUTOTEST 202610221907-P20712 DSP_17 05 | QA-AUTOTEST 202610221907-P20712 DSP_26 A | QA-AUTOTEST 202610221907-P20712 DSP_17 06 | QA-AUTOTEST 202610221907-P20712 DSP_17 07 | QA-AUTOTEST 202610221907-P20712 DSP_57 A | QA-AUTOTEST 202610221907-P20712 DSP_17 01 | QA-AUTOTEST 202610221907-P20712 DSP_17 08 | QA-AUTOTEST 202610221907-P20712 DSP_17 02 | QA-AUTOTEST 202610221907-P20712 DSP_17 03 | QA-AUTOTEST 202610221907-P20712 DSP_26 B | QA-AUTOTEST 202610221907-P20712 DSP_17 04 | QA-AUTOTEST 202610221907-P20712 DSP_17 09 | QA-AUTOTEST 202610221907-P20712 DSP_17 10 | QA-AUTOTEST 202610221907-P20712 DSP_65 A | QA-AUTOTEST 202610221907-P20712 DSP_56 A | QA-AUTOTEST 202610221907-P20712 DSP_57 B | QA-AUTOTEST 202610221907-P20712 DSP_56 B | QA-AUTOTEST 202610221907-P20712 DSP_58 CD | QA-AUTOTEST 202610221907-P20712 DSP_58 NHAP | QA-AUTOTEST 202610221907-P20712 DSP_64 A | QA-AUTOTEST 202610221907-P20712 DSP_64 B | QA-AUTOTEST 202610221907-P20712 DSP_65 B | QA-AUTOTEST 202610221907-P20712 DSP_67 | QA-AUTOTEST 202610221907-P20712 DSP_69 A | QA-AUTOTEST 202610221907-P20712 DSP_69 B | QA-AUTOTEST 202610221907-P20712 DSP_60 TC | QA-AUTOTEST 202610221907-P20712 DSP_69 C | QA-AUTOTEST 202610221907-P20712 DSP_34 | QA-AUTOTEST 202610221907-P20712 DSP_35 | QA-AUTOTEST 202610221907-P20712 DSP_60 CD | QA-AUTOTEST 202610221907-P20712 DSP_60 CB

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.