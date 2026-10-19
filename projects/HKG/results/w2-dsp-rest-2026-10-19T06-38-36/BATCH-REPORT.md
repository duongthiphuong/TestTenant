# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: cf338ca | Tài khoản: admin_A, quan_ly, ho_tro
- Thời điểm: 2026-10-19T06:38:36.920Z → 2026-10-19T07:35:25.013Z
- Run ID: 202610191338 | TOKEN dọn: 202610191338-P5148 | Môi trường: stag
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 | Cổng môi trường: ĐẠT — mở /admin/meetings, có bearer | Vệ sinh dữ liệu: SẠCH
- Tiến độ: 86 dòng kết quả · PASS 23 · FAIL 15 · BLOCKED 17 · NOT-RUN 31 · INVALIDATED 0
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên» / «Kết thúc phiên». DSP_60/11 không dựng Đang diễn ra và Hoàn thành.
- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.
- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.
- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.

## FAIL
### HKG_DSP_70
- N trước=null · đang lọc=null · sau xóa=33 · từ khóa="QA" · trạng thái còn «Bản nháp»=false
- Bằng chứng: evidence\HKG_DSP_70\HKG_DSP_70__ket-qua.png
### HKG_DSP_37
- cách bấm=aria · request odata/Meetings=5 · mã=[400,400,400,400,400] · dòng=0
- Bằng chứng: evidence\HKG_DSP_37\HKG_DSP_37__ket-qua.png
### HKG_DSP_39
- tìm «202610191338-P5148 DSP_39» → 0 dòng · tìm «Giao ban tuần» → 0 dòng, mọi dòng chứa chuỗi=true
- Bằng chứng: evidence\HKG_DSP_39\HKG_DSP_39__ket-qua.png
### HKG_DSP_41
- chữ thường → 0 dòng · đúng chuỗi → 0 dòng (R-4: không phân biệt HOA/thường)
- Bằng chứng: evidence\HKG_DSP_41\HKG_DSP_41__ket-qua.png
### HKG_DSP_42
- từ khóa có khoảng trắng → 0 dòng chứa đúng phiên=false (R-4: có cắt khoảng trắng)
- Bằng chứng: evidence\HKG_DSP_42\HKG_DSP_42__ket-qua.png
### HKG_DSP_45
- Enter → 0 dòng · đúng phiên=false
- Bằng chứng: evidence\HKG_DSP_45\HKG_DSP_45__ket-qua.png
### HKG_DSP_46
- bấm kính lúp → 0 dòng · có phiên=false
- Bằng chứng: evidence\HKG_DSP_46\HKG_DSP_46__ket-qua.png
### HKG_DSP_49
- dán Ctrl+V → 0 dòng · có phiên=false
- Bằng chứng: evidence\HKG_DSP_49\HKG_DSP_49__ket-qua.png
### HKG_DSP_52
- sau F5 từ khóa="QA-AUTOTEST 202610191338-P5148 DSP_45" · N=null (R-3: F5 về mặc định, mất từ khóa)
- Bằng chứng: evidence\HKG_DSP_52\HKG_DSP_52__ket-qua.png
### HKG_DSP_53
- N trước=null · khi lọc dòng=0 · sau xóa từ khóa N=null dòng=0
- Bằng chứng: evidence\HKG_DSP_53\HKG_DSP_53__ket-qua.png
### HKG_DSP_10
- tiêu đề gửi dài 500 · lưu thực tế dài 500 · ô=null · tooltip=""
- Bằng chứng: evidence\HKG_DSP_10\HKG_DSP_10__ket-qua.png
### HKG_DSP_21
- trang 2 từ khóa giữ=true · trạng thái="Trạng thái Trạng thái" · dòng=1
- Bằng chứng: evidence\HKG_DSP_21\HKG_DSP_21__ket-qua.png
### HKG_DSP_23
- check Tất cả → 11/10 dòng trang hiện tại
- Bằng chứng: evidence\HKG_DSP_23\HKG_DSP_23__ket-qua.png
### HKG_DSP_30
- quay lại trang 1 còn check=2 (R-3: không giữ check)
- Bằng chứng: evidence\HKG_DSP_30\HKG_DSP_30__ket-qua.png
### HKG_DSP_22
- toast="Xóa thành công!" · sau xóa "1-10 / 10 1 10 / trang" dòng=0 · API còn 10
- Bằng chứng: evidence\HKG_DSP_22\HKG_DSP_22__ket-qua.png

## BLOCKED
### HKG_DSP_14 · SPEC
- bấm 6 tiêu đề cột · thứ tự dòng đầu đổi=[false,false,false,false,false,false] · 3 dòng đầu trước=[" Họp rà soát hồ sơ giải ngân vốn sự nghi"," Phiên họp thường kỳ UBND xã tháng 10/20"," Họp Ban Chỉ đạo Đại đoàn kết toàn dân t"] (R-4 sắp xếp: ghi số đo) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_50 · SPEC
- ô tìm không có maxlength · sau khi dán 500 chữ a, ô giữ 500 ký tự · dòng=0 · 5xx=false (R-4 / Q-HKG-77: không có maxlength thì ghi số đo, không chấm biên) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_66 · SPEC
- bắt đầu= (ngày kia) · kết thúc= (ngày mai) · dòng=0 · N=null · lỗi="" (R-4 đóng Q-HKG-103 nhưng không chốt nghĩa lọc lệch ngày — ghi số đo) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_68 · TOOL
- lỗi dụng cụ/UI: locator.click: Timeout 30000ms exceeded.
### HKG_DSP_72 · DATA
- lưới không có dòng để đọc nút hành động
### HKG_DSP_36 · DATA
- trang có 0 dòng, cần ít nhất 2 để check
### HKG_DSP_88 · SPEC
- viewport 768x1024:{"rows":0,"btn":true} · 375x812:{"rows":0,"btn":true} (R-15: mobile/tablet ghi nhận, không chấm Fail) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_89 · TOOL
- lượt này chỉ có Chromium (Playwright). Edge và Firefox không mở được trong runner — không có bằng chứng 3 trình duyệt (R-15). Chromium 1440 đã mở được «Danh sách phiên họp».
### HKG_DSP_90 · SPEC
- nút biểu tượng dòng (tối đa 12)=[] · thiếu cả aria-label lẫn chữ=0 (R-15: WCAG ghi nhận, không chấm Fail). Không chạy Lighthouse. · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_40 · SPEC
- tìm không dấu «Hop ra soat» → 0 dòng · có phiên có dấu của lượt này=false (R-4: phân biệt dấu thì ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_13 · SPEC
- Làm mới=aria · dòng đầu="" · phiên vừa tạo DSP_10 đứng đầu=false (R-4: thứ tự mặc định ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_17 · TOOL
- trang 1 có dòng không thuộc TOKEN này (0 dòng) — không đo lẫn phiên agent khác
### HKG_DSP_15 · SPEC
- lọc 11 phiên của lượt này · nhãn="" · dòng trang 1=0 · số trang=0 (R-4: cỡ trang mặc định ghi số đo, không chấm) · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]
### HKG_DSP_18 · TOOL
- lỗi dụng cụ/UI: locator.evaluate: Timeout 30000ms exceeded.
### HKG_DSP_19 · TOOL
- lỗi dụng cụ/UI: locator.click: Timeout 30000ms exceeded.
### HKG_DSP_56 · DATA
- A="Thêm mới phiên họp thành công" · B="Thêm mới phiên họp thành công" · chọn được Chuyên đề=false
### HKG_DSP_87 · TOOL
- không thấy nút Đăng xuất trên tab thứ hai

## PASS
HKG_DSP_02, HKG_DSP_03, HKG_DSP_04, HKG_DSP_05, HKG_DSP_06, HKG_DSP_20, HKG_DSP_43, HKG_DSP_44, HKG_DSP_47, HKG_DSP_55, HKG_DSP_59, HKG_DSP_63, HKG_DSP_71, HKG_DSP_54, HKG_DSP_48, HKG_DSP_24, HKG_DSP_25, HKG_DSP_27, HKG_DSP_28, HKG_DSP_29, HKG_DSP_26, HKG_DSP_32, HKG_DSP_57

## NOT-RUN
- HKG_DSP_07: không chạy tới case này
- HKG_DSP_08: không chạy tới case này
- HKG_DSP_09: không chạy tới case này
- HKG_DSP_11: không chạy tới case này
- HKG_DSP_12: không chạy tới case này
- HKG_DSP_16: không chạy tới case này
- HKG_DSP_31: không chạy tới case này
- HKG_DSP_33: không chạy tới case này
- HKG_DSP_34: không chạy tới case này
- HKG_DSP_35: không chạy tới case này
- HKG_DSP_38: không chạy tới case này
- HKG_DSP_58: không chạy tới case này
- HKG_DSP_60: không chạy tới case này
- HKG_DSP_61: không chạy tới case này
- HKG_DSP_62: không chạy tới case này
- HKG_DSP_64: không chạy tới case này
- HKG_DSP_65: không chạy tới case này
- HKG_DSP_67: không chạy tới case này
- HKG_DSP_69: không chạy tới case này
- HKG_DSP_73: không chạy tới case này
- HKG_DSP_74: không chạy tới case này
- HKG_DSP_75: không chạy tới case này
- HKG_DSP_76: không chạy tới case này
- HKG_DSP_77: không chạy tới case này
- HKG_DSP_78: không chạy tới case này
- HKG_DSP_79: không chạy tới case này
- HKG_DSP_80: không chạy tới case này
- HKG_DSP_81: không chạy tới case này
- HKG_DSP_82: không chạy tới case này
- HKG_DSP_83: không chạy tới case này
- HKG_DSP_84: không chạy tới case này
- HKG_DSP_85: lane security / phát lại API — không chạy
- HKG_DSP_86: SQLi — không chạy
- HKG_DSP_51: XSS (thẻ HTML) — không chạy

## Dọn dẹp
- Đã dọn tiền tố `QA-AUTOTEST 202610191338-P5148` (đúng TOKEN, có RUN_ID).
- Đọc lại còn: 0 phiên.

## Bài học UI / TC đề xuất
- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.