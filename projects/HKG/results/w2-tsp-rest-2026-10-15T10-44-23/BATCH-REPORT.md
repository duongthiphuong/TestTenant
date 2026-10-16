> Cảnh báo: các verdict HKG_TSP_54, HKG_TSP_64, HKG_TSP_65, HKG_TSP_66, HKG_TSP_68, HKG_TSP_96 đã hủy riêng; không dùng số cũ của những ID này.
Thiếu bằng chứng tiền đề xóa trống/không hoạt động; assertion giờ sai bỏ qua nhánh báo lỗi. Chạy lại bằng phép đo kiểm đủ tiền đề, không coi là lỗi sản phẩm.

# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f3dd38e | Tài khoản: admin_A
- Thời điểm: 2026-10-15T10:44:23.426Z → 2026-10-15T11:07:21.099Z
- Run ID: 202610151744 | Môi trường: stag
- Tiến độ: 75/99 · PASS 22 · FAIL 15 · BLOCKED 16 · RECORDED 6 · INVALIDATED 0 · NOT-RUN 16
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 75 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610151744. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
### HKG_TSP_54
- [HKG_TSP_54] sau xóa: giá trị=["15-10-2026","17:44","15-10-2026","21:44"] · placeholder=["Chọn một ngày","Giờ bắt đầu","Chọn một ngày","Giờ kết thúc"]
- Bằng chứng: evidence\HKG_TSP_54\HKG_TSP_54__ket-qua.png

### HKG_TSP_68
- [HKG_TSP_68] gõ 24:60 → ô="24:60" (trước "17:44")
- Bằng chứng: evidence\HKG_TSP_68\HKG_TSP_68__ket-qua.png

### HKG_TSP_79
- [HKG_TSP_79] Chủ trì 72 mục, mục không giống cá nhân=["QĐ QA-AUTOTEST Đại diện Đơn vị 2 Email: qa_dv2@qa-autotest.local","QĐ QA-AUTOTEST-READY-KEEP Đơn vị 2 Email: qaready_unit2@qa-autotest.local","Ql Quản lý lịch đơn vị Nguyễn Thị Hạnh SĐT: 0901234511 - Email: quanlylich@local.dev"]
- Bằng chứng: evidence\HKG_TSP_79\HKG_TSP_79__ket-qua.png

### HKG_TSP_80
- [HKG_TSP_80] thứ tự Chủ trì chữ cái=false · 72 mục · mẫu ["a admin","Cb Cán bộ Công an xã Hạng A Dính SĐT: 0983100122 -","Cb Cán bộ demo xác thực hai lớp Lò Văn Kiểm SĐT: 0983100130 -","CV Chánh Văn phòng HĐND và UBND xã Giàng A Súa SĐT: 0983100106 -","CV Chánh Văn phòng Lê Thị Mai SĐT: 0901234502 -","Ch Chỉ huy phó Ban CHQS xã Mùa Văn Panh SĐT: 0983100124 -"]
- Bằng chứng: evidence\HKG_TSP_80\HKG_TSP_80__ket-qua.png

### HKG_TSP_83
- [HKG_TSP_83] avatar Chủ trì sau khi chọn=[]
- Bằng chứng: evidence\HKG_TSP_83\HKG_TSP_83__ket-qua.png

### HKG_TSP_102
- [HKG_TSP_102] chi tiết khi chưa chọn (trừ mặc định): Danh sách thành phần tham dự Lọc theo vai trò Tổng: 1 Tham gia: 0/1 Vắng mặt: 0/1 Chưa phản hồi: 1/1 STT Người tham dự Vai trò Trạng thái 1 QC QA-AUTOTEST Chủ trì Email: qa_chutri@qa-autotest.local Chủ trì Chưa phản hồi
- Bằng chứng: evidence\HKG_TSP_102\HKG_TSP_102__ket-qua.png

### HKG_TSP_94
- [HKG_TSP_94] trước 0 thẻ · sau bỏ 1: Chủ tịch UBND Nguyễn Văn Thắng QA-AUTOTEST Thành viên Chủ tịch UBND xã Lò Văn Khăm QA-AUTOTEST Người duyệt TL
- Bằng chứng: evidence\HKG_TSP_94\HKG_TSP_94__ket-qua.png

### HKG_TSP_104
- [HKG_TSP_104] đã chọn 0 thẻ · cao ô=80px
- Bằng chứng: evidence\HKG_TSP_104\HKG_TSP_104__ket-qua.png

### HKG_TSP_98
- [HKG_TSP_98] gõ «GT Giàng» → 0 mục
- Bằng chứng: evidence\HKG_TSP_98\HKG_TSP_98__ket-qua.png

### HKG_TSP_100
- [HKG_TSP_100] Người hỗ trợ 65 mục · không giống cá nhân=["QĐ QA-AUTOTEST Đại diện Đơn vị 2 Email: qa_dv2@qa-autotest.local","QĐ QA-AUTOTEST-READY-KEEP Đơn vị 2 Email: qaready_unit2@qa-autotest.local","Ql Quản lý lịch đơn vị Nguyễn Thị Hạnh SĐT: 0901234511 - Email: quanlylich@local.dev"]
- Bằng chứng: evidence\HKG_TSP_100\HKG_TSP_100__ket-qua.png

### HKG_TSP_35
- [HKG_TSP_35] lưu thành công nhưng độ dài API=4999 (cắt im lặng, kỳ vọng không cắt)
- Bằng chứng: evidence\HKG_TSP_35\HKG_TSP_35__ket-qua.png

### HKG_TSP_64
- [HKG_TSP_64] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_64\HKG_TSP_64__ket-qua.png

### HKG_TSP_65
- [HKG_TSP_65] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_65\HKG_TSP_65__ket-qua.png

### HKG_TSP_66
- [HKG_TSP_66] toast=Thêm mới phiên họp thành công · inline= · tạo=1
- Bằng chứng: evidence\HKG_TSP_66\HKG_TSP_66__ket-qua.png

### HKG_TSP_96
- [HKG_TSP_96] tạo guests «Không hoạt động» toast=Thêm mới khách mời thành công · trong ô phiên=["QT QA-AUTOTEST TSP_96 202610151744 KM-OFF"]
- Bằng chứng: evidence\HKG_TSP_96\HKG_TSP_96__ket-qua.png

## BLOCKED
### HKG_TSP_113
- [HKG_TSP_113] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_122
- [HKG_TSP_122] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_124
- [HKG_TSP_124] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_125
- [HKG_TSP_125] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_130
- [HKG_TSP_130] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_131
- [HKG_TSP_131] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_118
- [HKG_TSP_118] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_119
- [HKG_TSP_119] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_121
- [HKG_TSP_121] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_123
- [HKG_TSP_123] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_126
- [HKG_TSP_126] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_127
- [HKG_TSP_127] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_128
- [HKG_TSP_128] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_129
- [HKG_TSP_129] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_132
- [HKG_TSP_132] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_133
- [HKG_TSP_133] lỗi dụng cụ/UI: locator.click: Timeout 20000ms exceeded.
- Bằng chứng: —
- blockedCause: TOOL

## RECORDED
### HKG_TSP_76
- [HKG_TSP_76] trước=["29-02-2028","17:44","29-02-2028","21:44"] · sau khi đổi ngày bắt đầu +3=["18-10-2026","17:44","18-10-2026","21:44"]
- Bằng chứng: evidence\HKG_TSP_76\HKG_TSP_76__ket-qua.png

### HKG_TSP_14
- [HKG_TSP_14] Q-HKG-92: sau F5 còn form=true · phiên tạo=0
- Bằng chứng: evidence\HKG_TSP_14\HKG_TSP_14__ket-qua.png

### HKG_TSP_17
- [HKG_TSP_17] Q-HKG-92: esc:form=0 · out:form=1 · x:form=0 · phiên mới=0
- Bằng chứng: evidence\HKG_TSP_17\HKG_TSP_17__ket-qua.png

### HKG_TSP_38
- [HKG_TSP_38] Q-HKG-85: toast=Thêm mới phiên họp thành công · API="QA-AUTOTEST TSP_38 202610151744 📢"
- Bằng chứng: evidence\HKG_TSP_38\HKG_TSP_38__ket-qua.png

### HKG_TSP_39
- [HKG_TSP_39] Q-HKG-85: dán 2 dòng · toast=Thêm mới phiên họp thành công · API="QA-AUTOTEST TSP_39 202610151744 dòng 2"
- Bằng chứng: evidence\HKG_TSP_39\HKG_TSP_39__ket-qua.png

### HKG_TSP_41
- [HKG_TSP_41] NBSP: toast=Tiêu đề không được chứa toàn bộ là ký tự khoảng trắng · tạo thêm=0 · title="" · ZWSP: toast=Thêm mới phiên họp thành công · tạo thêm=1 · title="​​​"
- Bằng chứng: evidence\HKG_TSP_41\HKG_TSP_41__ket-qua.png

## INVALIDATED
—

## NOT-RUN
### HKG_TSP_93
- [HKG_TSP_93] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_136
- [HKG_TSP_136] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_137
- [HKG_TSP_137] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_138
- [HKG_TSP_138] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_139
- [HKG_TSP_139] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_140
- [HKG_TSP_140] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_141
- [HKG_TSP_141] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_142
- [HKG_TSP_142] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_143
- [HKG_TSP_143] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_146
- [HKG_TSP_146] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_147
- [HKG_TSP_147] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_148
- [HKG_TSP_148] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_157
- [HKG_TSP_157] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_161
- [HKG_TSP_161] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_162
- [HKG_TSP_162] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

### HKG_TSP_163
- [HKG_TSP_163] dừng vì TOOL liên tiếp (circuit)
- Bằng chứng: —
- blockedCause: TOOL

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_55, HKG_TSP_56, HKG_TSP_57, HKG_TSP_61, HKG_TSP_62, HKG_TSP_67, HKG_TSP_85, HKG_TSP_89, HKG_TSP_92, HKG_TSP_95, HKG_TSP_103, HKG_TSP_108, HKG_TSP_109, HKG_TSP_24, HKG_TSP_25, HKG_TSP_31, HKG_TSP_32, HKG_TSP_42, HKG_TSP_50, HKG_TSP_91, HKG_TSP_107, HKG_TSP_45

## Dọn dẹp
- HKG_TSP_54: còn 0 · []
- HKG_TSP_55: còn 0 · []
- HKG_TSP_56: còn 0 · []
- HKG_TSP_57: còn 0 · []
- HKG_TSP_61: còn 0 · []
- HKG_TSP_62: còn 0 · []
- HKG_TSP_67: còn 0 · []
- HKG_TSP_68: còn 0 · []
- HKG_TSP_76: còn 0 · []
- HKG_TSP_79: còn 0 · []
- HKG_TSP_80: còn 0 · []
- HKG_TSP_83: còn 0 · []
- HKG_TSP_85: còn 0 · []
- HKG_TSP_89: còn 0 · []
- HKG_TSP_92: còn 0 · []
- HKG_TSP_94: còn 0 · []
- HKG_TSP_95: còn 0 · []
- HKG_TSP_98: còn 0 · []
- HKG_TSP_100: còn 0 · []
- HKG_TSP_102: còn 0 · []
- HKG_TSP_103: còn 0 · []
- HKG_TSP_104: còn 0 · []
- HKG_TSP_108: còn 0 · []
- HKG_TSP_109: còn 0 · []
- HKG_TSP_113: còn 0 · []
- HKG_TSP_122: còn 0 · []
- HKG_TSP_124: còn 0 · []
- HKG_TSP_125: còn 0 · []
- HKG_TSP_130: còn 0 · []
- HKG_TSP_131: còn 0 · []
- HKG_TSP_14: còn 0 · []
- HKG_TSP_17: còn 0 · []
- HKG_TSP_24: còn 0 · []
- HKG_TSP_25: còn 0 · []
- HKG_TSP_31: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_32: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_35: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_38: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_39: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_41: còn 0 · []
- HKG_TSP_42: còn 0 · [{"step":"delete","status":204,"n":2}]
- HKG_TSP_45: còn 0 · []
- HKG_TSP_50: còn 0 · []
- HKG_TSP_64: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_65: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_66: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_91: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_96: còn 0 · []
- HKG_TSP_107: còn 0 · [{"step":"delete","status":204,"n":1}]
- HKG_TSP_118: còn 0 · []
- HKG_TSP_119: còn 0 · []
- HKG_TSP_121: còn 0 · []
- HKG_TSP_123: còn 0 · []
- HKG_TSP_126: còn 0 · []
- HKG_TSP_127: còn 0 · []
- HKG_TSP_128: còn 0 · []
- HKG_TSP_129: còn 0 · []
- HKG_TSP_132: còn 0 · []
- HKG_TSP_133: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| L1 | Nút «Chi tiết thành phần tham dự» trên form phiên — đọc danh sách đã chọn | chưa ghi CASE-LIST (lượt này chỉ được sửa runner) |

## Câu hỏi
### Q1 — Q đổi Ngày bắt đầu có kéo Ngày kết thúc theo không
### Q2 — Q-HKG-92 F5 trên form Thêm mới
### Q3 — Q-HKG-92 Esc / click ngoài / X
### Q4 — Q-HKG-104 giới hạn tiêu đề
### Q5 — Q-HKG-78 NBSP / zero-width có coi là khoảng trắng không
### Q6 — Q-HKG-102 nội dung ngoài giờ / chồng giờ


## Đính chính phép đo
TSP_79/80/83/94/98/100/102/104: verdict ban đầu đã hủy riêng từng case vì selector/tiền đề sai. Không dùng các PASS/FAIL cũ của những ID này. Xem invalidationReason trong RESULT.json; kết quả hợp lệ thay thế có nguồn riêng.
