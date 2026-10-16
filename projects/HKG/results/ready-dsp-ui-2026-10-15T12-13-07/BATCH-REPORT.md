# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f3dd38e | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-15T12:13:07.575Z → 2026-10-15T12:30:49.204Z
- Run ID: 202610151913 | TOKEN dọn: 202610151913-P16492 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 86 dòng kết quả · PASS 13 · FAIL 1 · BLOCKED 3 · NOT-RUN 69 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên» / «Kết thúc phiên». DSP_60/11 không dựng Đang diễn ra và Hoàn thành.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
### HKG_DSP_52
- sau F5 từ khóa="QA-AUTOTEST 202610151913-P16492 DSP_45" · N=1 (R-3: F5 về mặc định, mất từ khóa)
- Bằng chứng: evidence\HKG_DSP_52\HKG_DSP_52__ket-qua.png

## BLOCKED
### HKG_DSP_40 · SPEC
- tìm không dấu «Hop ra soat» → 0 dòng · có phiên có dấu của lượt này=false (R-4: phân biệt dấu thì ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_13 · SPEC
- Làm mới=aria · dòng đầu="" · phiên vừa tạo DSP_10 đứng đầu=false (R-4: thứ tự mặc định ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_15 · SPEC
- lọc 11 phiên của lượt này · nhãn="1-10 / 11 1 2 10 / trang ĐếnTrang" · dòng trang 1=10 · số trang=2 (R-4: cỡ trang mặc định ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]

## PASS
HKG_DSP_39, HKG_DSP_41, HKG_DSP_42, HKG_DSP_45, HKG_DSP_46, HKG_DSP_49, HKG_DSP_53, HKG_DSP_54, HKG_DSP_10, HKG_DSP_48, HKG_DSP_17, HKG_DSP_18, HKG_DSP_19

## NOT-RUN
- HKG_DSP_87: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_02: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_03: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_04: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_05: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_06: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_07: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_08: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_09: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_11: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_12: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_14: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_16: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_20: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_21: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_22: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_23: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_24: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_25: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_26: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_27: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_28: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_29: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_30: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_31: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_32: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_33: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_34: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_35: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_36: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_37: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_38: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_43: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_44: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_47: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_50: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_55: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_56: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_57: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_58: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_59: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_60: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_61: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_62: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_63: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_64: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_65: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_66: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_67: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_68: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_69: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_70: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_71: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_72: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_73: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_74: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_75: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_76: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_77: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_78: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_79: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_80: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_81: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_82: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_83: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_84: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_88: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_89: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_90: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: XSS (thẻ HTML) — không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610151913-P16492` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 0 phiên.

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.
