# Báo cáo kiểm thử — HKG Loại phiên họp (w1-p3)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 | Tài khoản: admin_A
- Thời điểm: 2026-10-14T10:31:00.794Z → 2026-10-14T10:47:42.946Z
- Run ID: 202610141731 | Môi trường: stag
- Tiến độ: 56 dòng kết quả · PASS 32 · FAIL 7 · BLOCKED 3 · OBSERVED 14 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — self-test 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security

## Giới hạn của phép đo này
- Chỉ case HKG_LPH còn thiếu kết quả đo mới nhất. Bỏ HKG_LPH_145 và HKG_LPH_146 (phát lại request / lane security).
- Không bấm «Bắt đầu phiên». Không đổi vai trò (chỉ admin_A).
- Case còn câu hỏi Q-HKG chưa chốt: ghi OBSERVED, không chấm Pass/Fail.

## FAIL
- HKG_LPH_16: sau xóa dòng trang cuối (tập lọc, không đụng bản ghi khác): trang đang chọn="1" · 0 dòng · nhãn="1-10 / 10 1 10 / trang" · M hệ thống lúc đầu=24
- HKG_LPH_39: M ban đầu=24 · [{"ch":"%","M":null,"rows":0,"foreign":0},{"ch":"_","M":14,"rows":10,"foreign":0}]
- HKG_LPH_51: gõ abc không bấm chuột → ô Tên=""
- HKG_LPH_54: Enter trong ô Tên → bản ghi=0 · modal còn=1 · thông báo=""
- HKG_LPH_72: ô nhận="QA-AUTOTEST LPH_72 202610141731 dòng2\ttab" · toast="Thêm mới loại phiên họp thành công" · 1 dòng · cao dòng=65px
- HKG_LPH_91: sau Không hoạt động → Hoạt động và Ctrl+click: "Không hoạt động"
- HKG_LPH_110: đã chọn 0 thẻ · thẻ nằm trong modal=true. Không ghi họ tên vào báo cáo.

## BLOCKED
- HKG_LPH_79: blockedCause=TOOL · máy chạy không bật được bộ gõ Telex (Unikey/EVKey). Không gõ chuỗi thô để khỏi chấm sai độ dài maxlength.
- HKG_LPH_107: lỗi dụng cụ: locator.click: Timeout 45000ms exceeded.
- HKG_LPH_152: blockedCause=TOOL · R-15 nêu Chrome + Edge + Firefox bản mới nhất, nhưng lượt này chỉ mở được Chromium đi kèm Playwright. Không chấm Pass khi thiếu trình duyệt. Q-HKG-70 không có danh sách phiên bản cụ thể.

## OBSERVED
- HKG_LPH_02: không thấy chữ không dấu trên nút/cột đã đọc · chiều cao nút=[{"t":"Đăng xuất","y":852,"h":32},{"t":"Đóng menu","y":16,"h":32},{"t":"Thông báo","y":9,"h":36},{"t":"Làm mới","y":107,"h":32},{"t":"Thêm mới","y":107,"h":32},{"t":"","y":157,"h":32}] · không chấm «thẳng hàng» vì spec không có ngưỡng pixel
- HKG_LPH_23: Q-HKG-75 chưa chốt — không chấm. M=24. Chọn hết trang 1 rồi sang trang 2: 0/10 dòng được chọn. Không bấm Xóa.
- HKG_LPH_24: Q-HKG-75 chưa chốt — không chấm. Sau khi sang trang 2 rồi quay lại, dòng 1 còn chọn=true.
- HKG_LPH_27: Q-HKG-74 chưa chốt — không chấm. Sau Làm mới còn 2 dòng được chọn. Không 5xx trong thao tác này.
- HKG_LPH_33: Q-HKG-76 chưa chốt — không chấm. Tìm «HỘI NGHỊ» → 2 dòng có «Hội Nghị»; tìm «hội nghị» → 2 dòng.
- HKG_LPH_41: Q-HKG-77 chưa chốt độ dài tối đa — không chấm ngưỡng. Ô giữ 500/500 ký tự · không 5xx · không trắng trang.
- HKG_LPH_77: Q-HKG-76 chưa chốt — không chấm. «Họp» rồi «Hop»: toast="Thêm mới loại phiên họp thành công" · lỗi ô=[] · 2 bản ghi.
- HKG_LPH_80: Q-HKG-78 chưa chốt — không chấm. NBSP×3 + ZWSP×3 nối sau tên. Ô hiện dài=37 · toast="Thêm mới loại phiên họp thành công" · lỗi=[] · bản ghi=1.
- HKG_LPH_96: Q-HKG-76 chưa chốt — không chấm. «phong hop» → 0 mục ([]) · «PHÒNG HỌP» → 4 mục (["Phòng họp Ban Thường vụ (Phòng 101)","Phòng họp Chuyển đổi số và CCHC (Phòng 204)","Phòng họp Hội đồng Nhân dân (Phòng 202)","Phòng họp Trực tuyến Trung tâm (Phòng 303)"]) · trang lỗi=false.
- HKG_LPH_114: Q-HKG-68 chưa chốt — không chấm. Esc: modal còn=0 chữ="" · click vùng tối: modal còn=1 chữ="Thêm loại phiên họp Tên loại phiên họp Mô tả Địa điểm mặc định Trạng thái Hoạt động Thành phần tham gia mặc định Chủ trì Chọn chủ trì Thư ký Chọn thư ký Người tham gia Chọn người t" · bản ghi tạo ra=0.
- HKG_LPH_129: Q-HKG-81 chưa chốt — không chấm. Tab 2 lưu sau: thông báo="Cập nhật loại phiên họp thành công" · mô tả cuối="Tab2" · lỗi kỹ thuật=false.
- HKG_LPH_132: Q-HKG-68 chưa chốt — không chấm. không thấy nút X trên popup · sau Esc popup còn=0 · sau click ngoài popup còn=0 · bản ghi còn=1.
- HKG_LPH_151: Q-HKG-70 / R-15: mobile ghi nhận, không chấm. 768×1024: nút Thêm mới=1 · lưới=0 · form 768: modal=1 · 375×812: nút Thêm mới=1 · lưới=0 · form 375: modal=1
- HKG_LPH_153: R-15: WCAG ghi nhận, không chấm. Bấm nhãn «Tên loại phiên họp» → focus id="name". Không chạy Lighthouse (chưa có chuẩn để chấm điểm).

## NOT-RUN
(không có)

## PASS
HKG_LPH_01, HKG_LPH_03, HKG_LPH_04, HKG_LPH_05, HKG_LPH_06, HKG_LPH_13, HKG_LPH_14, HKG_LPH_15, HKG_LPH_20, HKG_LPH_21, HKG_LPH_28, HKG_LPH_35, HKG_LPH_37, HKG_LPH_38, HKG_LPH_40, HKG_LPH_43, HKG_LPH_49, HKG_LPH_52, HKG_LPH_53, HKG_LPH_63, HKG_LPH_65, HKG_LPH_66, HKG_LPH_83, HKG_LPH_84, HKG_LPH_87, HKG_LPH_89, HKG_LPH_95, HKG_LPH_97, HKG_LPH_100, HKG_LPH_108, HKG_LPH_115, HKG_LPH_128

## Dọn dẹp
- đọc lại ô tìm RUN_ID=202610141731: còn 0 dòng của lượt này · bằng chứng evidence\CLEANUP\CLEANUP__con-lai.png
- Sót theo case: {}
- Không xóa bản ghi không chứa RUN_ID của lượt này. Không đụng fixture người dùng QA-AUTOTEST Chủ trì / Thư ký / Thành viên / Hỗ trợ.

## Bài học UI / TC đề xuất
- L1: nút xóa hàng loạt trên Loại phiên họp chỉ hiện sau khi chọn dòng — case 01 đã đo lại.
- L2: zoom Ctrl± trong Chromium headless không đổi layout; case 06 đo bằng CSS zoom và ghi rõ trong actual.

## Câu hỏi còn mở (không chấm)
- Q-HKG-74 giữ check sau Làm mới · Q-HKG-75 phạm vi «Tất cả» và check khi đổi trang · Q-HKG-76 hoa/thường và dấu · Q-HKG-77 độ dài ô tìm · Q-HKG-78 NBSP/zero-width · Q-HKG-68 Esc/click ngoài · Q-HKG-81 hai tab cùng sửa · Q-HKG-70 responsive/trình duyệt/WCAG (R-15: mobile và WCAG chỉ ghi nhận).