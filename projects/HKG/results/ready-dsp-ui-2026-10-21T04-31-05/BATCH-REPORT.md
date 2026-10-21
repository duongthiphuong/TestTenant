# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-21T04:31:05.090Z → 2026-10-21T04:32:38.430Z
- Run ID: 202610211131 | TOKEN dọn: 202610211131-P7664 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 86 dòng kết quả · PASS 0 · FAIL 0 · BLOCKED 4 · NOT-RUN 82 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên» / «Kết thúc phiên». DSP_60/11 không dựng Đang diễn ra và Hoàn thành.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
Không có.

## BLOCKED
### HKG_DSP_88 · SPEC
- viewport 768x1024:{"rows":0,"btn":true} · 375x812:{"rows":0,"btn":true} (R-15: mobile/tablet ghi nhận, không chấm Fail) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_89 · TOOL
- lượt này chỉ có Chromium (Playwright). Edge và Firefox không mở được trong runner — không có bằng chứng 3 trình duyệt (R-15). Chromium 1440 đã mở được «Danh sách phiên họp».
### HKG_DSP_90 · SPEC
- nút biểu tượng dòng (tối đa 12)=[{"al":"Quản trị","tx":""},{"al":"Sao chép","tx":""},{"al":"Sửa","tx":""},{"al":"Xóa","tx":""},{"al":"Quản trị","tx":""},{"al":"Sao chép","tx":""},{"al":"Sửa","tx":""},{"al":"Xóa","tx":""},{"al":"Quản trị","tx":""},{"al":"Sao chép","tx":""},{"al":"Sửa","tx":""},{"al":"Xóa","tx":""}] · thiếu cả aria-label lẫn chữ=0 (R-15: WCAG ghi nhận, không chấm Fail). Không chạy Lighthouse. · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_87 · TOOL
- không thấy nút Đăng xuất trên tab thứ hai

## PASS
Không có.

## NOT-RUN
- HKG_DSP_02: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_03: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_04: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_05: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_06: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_07: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_08: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_09: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_10: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_11: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_12: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_13: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_14: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_15: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_16: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_17: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_18: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_19: đã có kết quả HOLD tại Ngoài lô được chọn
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
- HKG_DSP_39: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_40: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_41: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_42: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_43: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_44: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_45: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_46: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_47: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_48: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_49: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_50: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_52: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_53: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_54: đã có kết quả HOLD tại Ngoài lô được chọn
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
- HKG_DSP_81: không chạy tới case này
- HKG_DSP_82: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_83: không chạy tới case này
- HKG_DSP_84: đã có kết quả HOLD tại Ngoài lô được chọn
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: XSS (thẻ HTML) — không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610211131-P7664` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 0 phiên.

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.