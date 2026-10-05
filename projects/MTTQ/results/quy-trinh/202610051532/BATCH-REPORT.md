# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

> ⚠ **INVALIDATED** — trùng từng byte: QT109 & QT122; trùng từng byte: QT106 & QT107; chuỗi mẫu trong QT11: «Sau 10s: còn «Đang tải bước…»=false, 11 »; ngắn bất thường QT94 (38 ký tự); ngắn bất thường QT109 (23 ký tự); ngắn bất thường QT122 (23 ký tự); ngắn bất thường QT161 (38 ký tự); ngắn bất thường QT165 (38 ký tự); ngắn bất thường QT166 (39 ký tự); ngắn bất thường QT162 (37 ký tự); ngắn bất thường QT163 (37 ký tự); ngắn bất thường QT164 (37 ký tự). CẤM trích số liệu từ lượt này (E-04).

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 913a7d1 · bundle ứng dụng `_v=639267859612553605` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-05T08:32:29.414Z → 2026-10-05T08:49:08.640Z
- Tài khoản (alias): admin_A, admin_hdnd, chưa đăng nhập, admin_ubnd, viewer_tinh, mttq_xa_a, ubnd_xa_a, mttq_tinh

- Run ID: 202610051532 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 25 · FAIL 5 · BLOCKED 139 · NOT TEST 1 · INVALIDATED 170
- Cổng dụng cụ đo: ĐẠT — self-test 9/9 · Vệ sinh dữ liệu: KHÔNG SẠCH — trùng từng byte: QT109 & QT122; trùng từng byte: QT106 & QT107; chuỗi mẫu trong QT11: «Sau 10s: còn «Đang tải bước…»=false, 11 »; ngắn bất thường QT94 (38 ký tự); ngắn bất thường QT109 (23 ký tự); ngắn bất thường QT122 (23 ký tự); ngắn bất thường QT161 (38 ký tự); ngắn bất thường QT165 (38 ký tự); ngắn bất thường QT166 (39 ký tự); ngắn bất thường QT162 (37 ký tự); ngắn bất thường QT163 (37 ký tự); ngắn bất thường QT164 (37 ký tự)
- Phân tầng: T2 (node + Playwright headless) 65 case · Lane: ui
- Phạm vi QA chọn 05/10: **chỉ xem**. 90 case chặn bởi Q-MTTQ-121, 14 case chặn bởi Q-MTTQ-122, 1 case lane security Not test.

## Giới hạn của phép đo này
- Trình duyệt chặn mọi POST/PUT/DELETE (trừ đăng nhập, signalr). Nếu màn có tự lưu ngầm thì lượt này không thấy được — request bị chặn được liệt kê ở mục Dọn dẹp.
- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (5)

### QT03 — Thao tác bàn phím: Tab/Shift+Tab trên danh sách và mở-chọn-đóng droplist Loại xử lý chính (gộp G2)
- Failed: Tab 25 điểm dừng; Shift+Tab ngược đúng=true; không thấy viền focus: A#MenuItem_CitizenVoice_Home|Quản trị, A#MenuItem_CitizenVoice_Petitions|Hồ sơ kiến nghị, A#MenuItem_CitizenVoice_Reports|Báo cáo, A#MenuItem_CitizenVoice_Notifications|Thông báo, A#MenuItem_CitizenVoice_WorkflowConfig|Cấu hình quy trình, A#MenuItem_CitizenVoice_UserGuides|Hướng dẫn sử dụng; lùi thứ tự trên-dưới: A#|Lịch sử thay đổi → A#|admin. Droplist Loại xử lý chính: focus + ↓ đổi «BAN_DAN_CHU»→«MTTQ», Esc giữ «MTTQ». Không đo được popup native (headless). Không lưu.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT03/QT03__tab-danh-sach.png` · `results/quy-trinh/202610051532/evidence/QT03/QT03__ban-phim-droplist.png`

### QT05 — Mở cấu hình của mã quy trình không tồn tại KHONG_TON_TAI
- Failed: HTTP 200, URL /admin/WorkflowConfig. Câu tiếng Việt «không tìm thấy/không tồn tại»=false. Popup: «không». Đường về danh sách: không. Stack=false. Nút Lưu nháp bấm được=false. Số bước hiện=0.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT05/QT05__khong-ton-tai.png`

### QT51 — Ô Trạng thái sau khi hoàn thành mặc định «PUBLIC_DONE — Đã xử lý»
- Failed: B3 MTTQ xã xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» · B5 HĐND xã xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» · B6 UBND xã tiếp nhận xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá»
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT51/QT51__trang-thai-hoan-thanh.png`

### QT63 — Con trỏ tự vào ô đầu của dòng nút vừa thêm
- Failed: UI mới: popup. Focus sau khi mở: DIV#modal-add-transition. Gõ ngay «abc» → ô Tên hiển thị «».
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT63/QT63__go-ngay.png`

### QT87 — Phím Space khi focus ô «Yêu cầu nhập lý do» đổi trạng thái
- Failed: Popup mới. Tab 12 lần tới ô (). Space: false → false.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT87/QT87__space.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (8)

### QT01 — Mở danh sách cấu hình quy trình bằng super admin thấy QT_TINH và QT_XA kèm nhãn phiên bản
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Lưới có 3 dòng (QT_HUY, QT_TINH, QT_XA), case chờ đúng 2 dòng. Màn đã có nút «Thêm quy trình». QT_TINH, QT_XA đúng tên và cấp. Nhãn: QT_HUY nháp v1 / XB —; QT_TINH nháp v1.1 / XB v1; QT_XA nháp v1.1 / XB v1
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT01/QT01__luoi.png`

### QT06 — Bấm F5 trên danh sách quy trình giữ nguyên dữ liệu
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). F5 giữ nguyên 3 dòng, nhãn giống trước, không báo lỗi. Case chờ 2 dòng (QT_HUY mới).
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT06/QT06__sau-f5.png`

### QT34 — Danh sách Loại xử lý chính có đủ 5 giá trị, không trùng, không thừa
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). 6 giá trị: Xử lý chính của bước trước | Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) | MTTQ (MTTQ) | HĐND (HDND) | UBND (UBND) | Sở / ngành (SO_NGANH). Thừa «Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU)» — khớp D-09 (Ban dân chủ giữ B1), Test Data chưa cập nhật.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT34/QT34__loai-xu-ly.png`

### QT56 — Thêm 1 dòng nút chuyển bước có đủ control mặc định
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Bấm «+ Thêm chuyển bước» mở popup, không thêm dòng (số dòng 1 → 1). Popup có: Tên hiển thị «» (placeholder «Nhãn nút trên hồ sơ»), Đến bước «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», Màu «#0d6efd», Yêu cầu nhập lý do=false. Không có nút xoá trong popup (xoá ở menu dòng). Hủy popup không thêm dòng.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT56/QT56__popup-them.png`

### QT61 — Thêm dòng mới khi dòng khác đang nhập dở không làm mất dữ liệu
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Đang gõ trong popup thì nút «+ Thêm chuyển bước» phía sau bị popup che, không bấm được — kịch bản «thêm dòng khi dòng khác đang nhập dở» không còn áp dụng.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT61/QT61__popup-dang-go.png`

### QT64 — Click «+ Thêm» nhanh 5 lần chỉ thêm đúng 5 dòng
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Click nhanh 5 lần: 1 popup đang mở, số dòng 1 → 1. Không còn cơ chế mỗi click một dòng.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT64/QT64__click-nhanh.png`

### QT65 — Thêm dòng nút bằng bàn phím Tab rồi Enter và Space
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Enter trên nút mở popup=true; Space mở popup=true. Case chờ thêm dòng trực tiếp.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT65/QT65__enter.png` · `results/quy-trinh/202610051532/evidence/QT65/QT65__space.png`

### QT90 — Bốn cờ hành động đặc biệt của từng bước QT_TINH và QT_XA hiển thị trạng thái đang cấu hình
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Mỗi cờ là checkbox (bật/tắt rõ). 7 cờ (case chờ 4). Chú thích: Hủy: «Hủy tiếp nhận Cho phép hủy hồ sơ tại bước này.» · CK hồ sơ: «Công khai hồ sơ» · CK kết quả: «Công khai kết quả trả lời» · Phân loại: «Phân loại hồ sơ Form lĩnh vực, nguồn tiếp nhận và ghi chú.» · Sửa HS: «Chỉnh sửa hồ sơ Sửa tiêu đề, nội dung, đề xuất và file đính kèm kiến nghị. Không đổi trạng thái hồ sơ.» · Chuyển XL chính: «Chuyển xử lý chính» · XL kết quả: «Xử lý kết quả hồ sơ». QT_TINH B1[Hủy,Phân loại,Sửa HS] B2[CK hồ sơ,Phân loại] B3[CK hồ sơ,Phân loại] B4[CK hồ sơ] B5[CK hồ sơ,XL kết quả] B6[CK hồ sơ,CK kết quả] B7[CK hồ sơ,CK kết quả] B8[CK hồ sơ] B9[CK hồ sơ,CK kết quả,XL kết quả] B10[CK hồ sơ,CK kết quả,XL kết quả] B11[CK hồ sơ,CK kết quả,XL kết quả]. QT_XA B1[Hủy,Phân loại,Sửa HS] B2[CK hồ sơ,Phân loại,Chuyển XL chính] B3[CK hồ sơ,XL kết quả] B4[CK hồ sơ,Phân loại,Chuyển XL chính] B5[CK hồ sơ,XL kết quả] B6[CK hồ sơ,Chuyển XL chính,XL kết quả] B7[CK hồ sơ,CK kết quả] B8[CK hồ sơ,CK kết quả] B9[CK hồ sơ,CK kết quả] B10[CK hồ sơ,CK kết quả] B11[CK hồ sơ,CK kết quả] B12[CK hồ sơ,CK kết quả]. Bước bật «Xử lý kết quả hồ sơ»: QT_TINH 4, QT_XA 3. Chú thích không còn câu «Mỗi QT chỉ một bước»; tên cờ đổi «Kết quả/hoàn thành» → «Xử lý kết quả hồ sơ»; luật một bước chờ Q-MTTQ-132.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT90/QT90__qt-tinh.png` · `results/quy-trinh/202610051532/evidence/QT90/QT90__qt-xa.png`

## BLOCKED — PENDING / khác (27)

### QT07 — Lưới danh sách quy trình hiển thị đủ cột
- Blocked (SPEC): [PENDING Q-MTTQ-120] Đã quan sát: Cột: MÃ QUY TRÌNH | TÊN QUY TRÌNH | CẤP ĐƠN VỊ | BẢN NHÁP | ĐÃ XB | ĐẦU VÀO | ĐANG HOẠT ĐỘNG | HỆ THỐNG | THAO TÁC. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT07/QT07__cot.png`

### QT13 — Màn cấu hình cho biết đang sửa phiên bản nào
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Khung đầu màn: ĐANG SỬA=QT_TINH · ĐÃ XUẤT BẢN=v1 · BẢN NHÁP=v1.1 · CHUYỂN QT=4. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT13/QT13__meta.png`

### QT35 — Thứ tự các giá trị trong danh sách Loại xử lý chính
- Blocked (SPEC): [PENDING Q-MTTQ-127] Đã quan sát: Thứ tự: Xử lý chính của bước trước → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) → MTTQ (MTTQ) → HĐND (HDND) → UBND (UBND) → Sở / ngành (SO_NGANH). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT35/QT35__loai-xu-ly.png`

### QT36 — Mở và đóng danh sách Loại xử lý chính bằng click và click ra ngoài
- Blocked (TOOL): Ô là <select> native=true: danh sách xổ ra do hệ điều hành vẽ, trình duyệt headless không chụp/đo được trạng thái mở-đóng. Phần đo được: giá trị trước «BAN_DAN_CHU», sau 2 lượt click/click ra ngoài «BAN_DAN_CHU» (không đổi=true).
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT36/QT36__sau-click.png`

### QT48 — Trạng thái mới thêm ở Danh mục Trạng thái xuất hiện trong ô Trạng thái hồ sơ
- Blocked (SCOPE): Case phải thêm trạng thái QA_AUTOTEST_TT vào Danh mục › Trạng thái dùng chung. Ngoài phạm vi «chỉ xem» QA chọn 05/10 — không thao tác.

### QT62 — Thêm dòng mới khi dòng cũ đang có lỗi (nhãn trống)
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Lưu popup khi Tên hiển thị trống: popup còn mở=true, thông báo «! Nhập tên hiển thị. Vâng», số dòng 1 → 1. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT62/QT62__nhan-trong.png`

### QT69 — Xoá dòng duy nhất còn lại trong danh sách nút của bước cuối QT_XA (không lưu)
- Blocked (TOOL): Lỗi khi chạy: locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#transition-list .cfg-action-row').filter({ hasText: '⋮⋮ Chỉnh sửa kết quả xử l' }).first().locator('.cfg-action-actions').getByText('Xóa').first(
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT69/QT69__loi.png`

### QT70 — Bấm xoá dòng nút có hỏi xác nhận không
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Xoá qua menu dòng: popup xác nhận «không có», số dòng 2 → 1. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT70/QT70__sau-bam-xoa.png`

### QT80 — Danh sách Bước đích gồm các bước của cùng quy trình
- Blocked (SPEC): [PENDING Q-MTTQ-131] Đã quan sát: Đến bước (12): Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn | MTTQ xã tiếp nhận và phân loại | MTTQ xã xử lý | HĐND xã phân loại | HĐND xã xử lý | UBND xã tiếp nhận xử lý | MTTQ tỉnh đánh giá kết quả | HĐND tỉnh đánh giá kết quả | UBND tỉnh đánh giá kết quả | Công khai kết quả tại MTTQ xã | Công khai kết quả tại HĐND xã | Công khai kết quả tại UBND xã. Bước của QT_TINH lọt vào: không. Thiếu bước QT_XA: không. Có chính B2 «MTTQ xã tiếp nhận và phân loại»=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT80/QT80__buoc-dich.png`

### QT84 — Ô «Yêu cầu nhập lý do» ở dòng nút mới có trạng thái mặc định
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Popup mới: «Yêu cầu nhập lý do» mặc định chưa tích. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT84/QT84__mac-dinh.png`

### QT94 — Tài khoản chỉ có quyền xem cấu hình không đổi được cờ «Hủy tiếp nhận»
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-admin-hdnd.

### QT103 — Nhóm hành động đặc biệt có cờ «Giao đơn vị phối hợp» hay không
- Blocked (SPEC): [PENDING Q-MTTQ-120] Đã quan sát: B4 «Tiếp nhận và giao xử lý tại UBND tỉnh» có 7 cờ: Hủy tiếp nhận | Công khai hồ sơ Bật/tắt công | Công khai kết quả trả lời | Phân loại hồ sơ | Chỉnh sửa hồ sơ | Chuyển xử lý chính | Xử lý kết quả hồ sơ. Cờ «Giao đơn vị phối hợp»: không có. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT103/QT103__b4.png`

### QT106 — Bỏ tích «Áp dụng SLA» làm hai ô số bị khoá hoặc ẩn
- Blocked (DATA): QT_XA không có bước nào đang tích Áp dụng SLA.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT106/QT106__sla.png`

### QT107 — Tích lại «Áp dụng SLA» sau khi bỏ tích: giá trị cũ của hai ô số
- Blocked (DATA): QT_XA không có bước nào đang tích Áp dụng SLA.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT107/QT107__sla.png`

### QT109 — Ô Số ngày SLA hiển thị số đang cấu hình
- Blocked (DATA): Không có bước tích SLA.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT109/QT109__sla.png`

### QT122 — Ô Cảnh báo trước hiển thị số đang cấu hình
- Blocked (DATA): Không có bước tích SLA.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT122/QT122__sla.png`

### QT137 — Rời màn cấu hình khi chưa Lưu nháp
- Blocked (SPEC): [PENDING Q-MTTQ-136] Đã quan sát: Đổi tên B4 «HĐND xã phân loại» → «QA-AUTOTEST chưa lưu», bấm menu «Hồ sơ kiến nghị»: hộp thoại trình duyệt không; popup «không»; đã rời màn=true; request ghi bị chặn khi rời màn: không. Quay lại: tên B4 «HĐND xã phân loại» (giữ tên cũ=true). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT137/QT137__roi-man.png` · `results/quy-trinh/202610051532/evidence/QT137/QT137__quay-lai.png`

### QT141 — Nút Xuất bản khi quy trình không có bản nháp
- Blocked (DATA): Tiên quyết: cần quy trình không có bản nháp. API danh sách: QT_HUY nháp v1.0, QT_TINH nháp v1.1, QT_XA nháp v1.1 → không có quy trình không nháp.

### QT146 — Xem lịch sử phiên bản và thời điểm hiệu lực của quy trình
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Link «Lịch sử thay đổi» ở dòng QT_TINH mở popup lịch sử: 0 phiên bản — . Chi tiết: «». Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT146/QT146__lich-su.png`

### QT147 — Nút «Khôi phục bản nháp mặc định» không dùng được vì không vai trò nào có quyền 57
- Blocked (SPEC): Nút «Khôi phục bản nháp mặc định»: không có. Menu «Thêm…» màn sửa: Lịch sử thay đổi | So sánh với bản XB | Xóa bản nháp. Màn danh sách: «Khôi phục QT tỉnh·xã» hiện=true, disabled=false (gọi restore-seed: ghi đè QT_TINH/QT_XA theo seed rồi xuất bản ngay). KHÔNG bấm nút nào. Nút cùng chức năng hiện và bấm được → báo QA (lệch A2: không vai trò nào có quyền 57).
- Bằng chứng: `results/quy-trinh/202610051532/evidence/QT147/QT147__menu-them.png` · `results/quy-trinh/202610051532/evidence/QT147/QT147__danh-sach.png`

### QT158 — Chi tiết hồ sơ cho biết hồ sơ đang áp dụng phiên bản quy trình nào
- Blocked (SPEC): [PENDING Q-MTTQ-123] Case phải tạo hồ sơ mới; kỳ vọng còn chờ Q-MTTQ-123 nên không chấm được. Không tạo dữ liệu trong lượt chỉ xem.

### QT161 — ADMIN_HDND xem được cấu hình nhưng không có Lưu nháp và Xuất bản
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-admin-hdnd.

### QT162 — Tài khoản MTTQ xã xem được cấu hình quy trình toàn hệ thống
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-mttq-xa-a.

### QT163 — Tài khoản UBND xã chỉ xem được cấu hình, không có Lưu nháp và Xuất bản
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-ubnd-xa-a.

### QT164 — Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-mttq-tinh.

### QT165 — ADMIN_UBND không có quyền 38 bị chặn khỏi màn cấu hình
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-admin-ubnd.

### QT166 — VIEWER_TINH bị chặn khỏi màn cấu hình
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-viewer-tinh.

## PASS (25)

- **QT02** Tiêu đề màn, breadcrumb, mục menu và tiêu đề tab của màn Cấu hình quy trình — Tab «Cấu hình quy trình xử lý | Lắng nghe dân nói». Tiêu đề màn «Cấu hình quy trình xử lý». Breadcrumb «Cấu hình quy trình xử lý». Menu [{"t":"Cấu hình quy trình","act":true}] · `results/quy-trinh/202610051532/evidence/QT02/QT02__tieu-de.png`
- **QT04** Zoom trình duyệt 50% đến 200% không làm vỡ lưới danh sách quy trình — Giả lập zoom bằng kích thước viewport CSS (50%=3200px, 200%=800px). 50%: nút Thêm trong khung=true, ô bị cắt chữ=0, nút Sửa với tới được=true, cuộn ngang=false, tiêu đề đè nút=false · 200%: nút Thêm trong khung=true, ô b… · `results/quy-trinh/202610051532/evidence/QT04/QT04__zoom-50.png`
- **QT08** Nhãn phiên bản phân biệt bản đã xuất bản và bản nháp — Nhãn hiện ở 2 cột «BẢN NHÁP» và «ĐÃ XB» (không còn dạng chữ «BẢN NHÁP v…»/«ĐÃ XUẤT BẢN v…»). QT_TINH: nháp v1.1, XB v1; QT_XA: nháp v1.1, XB v1. N0 = {"QT_HUY":"v1","QT_TINH":"v1.1","QT_XA":"v1.1"}. · `results/quy-trinh/202610051532/evidence/QT08/QT08__nhan-phien-ban.png`
- **QT09** Mở cấu hình QT_TINH thấy danh sách bước tải xong — QT_TINH 11 bước (baseline 6, lệch do D-09 — ghi nhận): B1 Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 Phân loại tại MTTQ tỉnh → MTTQ (MTTQ) · B3 Ph… · `results/quy-trinh/202610051532/evidence/QT09/QT09__danh-sach-buoc.png`
- **QT10** Mở cấu hình QT_XA thấy danh sách bước tải xong — QT_XA 12 bước (baseline 4): B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 MTTQ xã tiếp nhận và phân loại → MTTQ (MTTQ… · `results/quy-trinh/202610051532/evidence/QT10/QT10__danh-sach-buoc.png`
- **QT11** Chữ «Đang tải bước…» biến mất sau khi danh sách bước tải xong — Sau 10s: còn «Đang tải bước…»=false, 11 bước. Sau F5 10s: còn chữ=false, 11 bước. Lỗi Console: không. · `results/quy-trinh/202610051532/evidence/QT11/QT11__sau-f5.png`
- **QT12** Một bước có đủ các nhóm cấu hình: thông tin chung, nút chuyển bước, hành động đặc biệt, SLA, chuyển quy trình — Đủ 5 nhóm control. Cờ hiện có (7): Hủy tiếp nhận Cho phép | Công khai hồ sơ | Công khai kết quả trả | Phân loại hồ sơ Form | Chỉnh sửa hồ sơ Sửa | Chuyển xử lý chính | Xử lý kết quả hồ. Nút chuyển bước nhập qua popup «Th… · `results/quy-trinh/202610051532/evidence/QT12/QT12__b1-qt-xa.png`
- **QT15** Ô Tên bước hiển thị tên hiện tại và sửa được — Rail «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn», ô Tên «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Gõ thêm → «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạnx», xoá → «Ban dân chủ MTTQ tỉnh tiếp nhận,… · `results/quy-trinh/202610051532/evidence/QT15/QT15__ten-buoc.png`
- **QT33** Ô Loại xử lý chính mặc định bằng giá trị đang cấu hình của bước — B1 Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn: Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 Phân loại tại MTTQ tỉnh: MTTQ (MTTQ) · B3 Phân loại tại HĐND tỉnh: HĐND (HDND) · B4 Tiếp nhận và giao… · `results/quy-trinh/202610051532/evidence/QT33/QT33__b4.png`
- **QT41** Ctrl+click và Shift+click trên danh sách Loại xử lý chính chỉ giữ một giá trị — Bước 3 «Phân loại tại HĐND tỉnh». Thuộc tính multiple=false. Sau HĐND/UBND/MTTQ ô giữ: HĐND (HDND) → UBND (UBND) → MTTQ (MTTQ). Popup native không nhận Ctrl/Shift+click khi không có multiple; đo bằng thuộc tính và select… · `results/quy-trinh/202610051532/evidence/QT41/QT41__chi-mot-gia-tri.png`
- **QT45** Ô Trạng thái hồ sơ mặc định bằng trạng thái đang gán cho bước — B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn: NEW — Mới tiếp nhận · B2 MTTQ xã tiếp nhận và phân loại: NEW — Mới tiếp nhận · B3 MTTQ xã xử lý: IN_PROGRESS — Đang xử lý · B4 HĐND xã ph… · `results/quy-trinh/202610051532/evidence/QT45/QT45__trang-thai.png`
- **QT46** Danh sách Trạng thái hồ sơ gồm 8 mã trạng thái và «— Không gán —» — 12 dòng: — Không gán — | NEW — Mới tiếp nhận | CLASSIFIED_MTTQ — MTTQ đã phân loại | CLASSIFIED_HDND — HĐND đã phân loại | ASSIGNED_UBND — UBND tiếp nhận/giao xử lý | IN_PROGRESS — Đang xử lý | AWAITING_EVALUATION — Đã x… · `results/quy-trinh/202610051532/evidence/QT46/QT46__ds-trang-thai.png`
- **QT53** Ô Trạng thái sau khi lưu phân loại của B1 QT_XA hiển thị giá trị đang cấu hình — Ô = «— Không đổi trạng thái —» (hiện=true). Chú thích quanh ô: «Trạng thái sau khi lưu phân loại — Không đổi trạng thái — NEW — Mới tiếp nhận CLASSIFIED_MTTQ — MTTQ đã phân loại CLASSIFIED_HDND — HĐND đã phân loại ASSIGN… · `results/quy-trinh/202610051532/evidence/QT53/QT53__sau-phan-loai.png`
- **QT55** Nút «+ Thêm» của danh sách nút chuyển bước hiển thị đúng — Nhãn «+ Thêm chuyển bước». Biểu tượng là ký tự «+» trong chữ. Bấm được=true. Màu trước/sau rê chuột: rgba(0, 0, 0, 0)|rgb(108, 93, 211)|rgb(108, 93, 211) → rgb(108, 93, 211)|rgb(255, 255, 255)|rgb(108, 93, 211). · `results/quy-trinh/202610051532/evidence/QT55/QT55__hover.png`
- **QT57** Thêm 5 dòng nút liên tiếp, mỗi dòng độc lập — Thêm qua popup (UI mới). Ban đầu 1 dòng, sau 5 lần 6. Lỗi thêm: không. Dòng 3: đã sửa qua popup. Cuối: ⋮⋮ QA-AUTOTEST n1 → MTTQ xã tiếp nhận và phân loại | ⋮⋮ QA-AUTOTEST n2 → MTTQ xã tiếp nhận và phân loại | ⋮⋮ QA-AUTOT… · `results/quy-trinh/202610051532/evidence/QT57/QT57__nam-dong.png`
- **QT60** Thêm, xoá rồi thêm lại dòng nút: dòng mới về mặc định — Thêm «QA-AUTOTEST tạm» + tích lý do: true. Xoá dòng: true. Mở thêm lại: tên «», lý do=false (mặc định=false). Không lưu. · `results/quy-trinh/202610051532/evidence/QT60/QT60__them-lai.png`
- **QT72** Ô Nhãn nút của dòng mới để trống, có placeholder hoặc không — UI mới: ô «Tên hiển thị» trong popup. Ban đầu «», placeholder «Nhãn nút trên hồ sơ», sửa được=true. · `results/quy-trinh/202610051532/evidence/QT72/QT72__o-nhan.png`
- **QT85** Click ô «Yêu cầu nhập lý do» để tích rồi bỏ tích — Popup mới. Mặc định false → click true → click lần nữa false. · `results/quy-trinh/202610051532/evidence/QT85/QT85__click.png`
- **QT86** Click vào chữ «Yêu cầu nhập lý do» đổi trạng thái ô — Popup mới. Click chữ nhãn: false → true. · `results/quy-trinh/202610051532/evidence/QT86/QT86__label.png`
- **QT92** Click vào chữ nhãn và bấm Space đổi trạng thái cờ «Hủy tiếp nhận» — Ban đầu true → click chữ «Hủy tiếp nhận» false → focus + Space true. Không lưu. · `results/quy-trinh/202610051532/evidence/QT92/QT92__co-huy.png`
- **QT93** Đổi cờ «Hủy tiếp nhận» rồi F5 khi chưa Lưu nháp — Đã lưu true → đổi false (không lưu) → F5 true → tải mới hoàn toàn true (headless không có Ctrl+F5; dùng tải lại từ about:blank). · `results/quy-trinh/202610051532/evidence/QT93/QT93__sau-tai-lai.png`
- **QT100** Bước B4 QT_XA mặc định không có chuyển quy trình — Cờ «Cho phép chuyển quy trình (Move)»: B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn: bật · B2 MTTQ xã tiếp nhận và phân loại: bật · B3 MTTQ xã xử lý: tắt · B4 HĐND xã phân loại: bật ·… · `results/quy-trinh/202610051532/evidence/QT100/QT100__chuyen-qt.png`
- **QT105** Ô «Áp dụng SLA cho bước này» và hai ô số hiển thị đúng trạng thái đang cấu hình — QT_XA: B1: không áp dụng · B2: không áp dụng · B3: không áp dụng · B4: không áp dụng · B5: không áp dụng · B6: không áp dụng · B7: không áp dụng · B8: không áp dụng · B9: không áp dụng · B10: không áp dụng · B11: không á… · `results/quy-trinh/202610051532/evidence/QT105/QT105__sla.png`
- **QT159** Super admin vào màn cấu hình thấy nút Lưu nháp và Xuất bản — Lưu nháp: hiện=true, khoá=false · Xuất bản QT: hiện=true, khoá=false. Không bấm. · `results/quy-trinh/202610051532/evidence/QT159/QT159__nut.png`
- **QT160** Chưa đăng nhập mở /admin/WorkflowConfig bị chuyển về đăng nhập — Danh sách → /admin/Account/Login?ReturnUrl=%2Fadmin%2FWorkflowConfig. Cấu hình → /admin/Account/Login?ReturnUrl=%2Fadmin%2FWorkflowConfig%2FEdit%2FQT_TINH. Thấy dòng QT=0, thấy bước=0. · `results/quy-trinh/202610051532/evidence/QT160/QT160__danh-sach.png`

## Không chạy theo phạm vi (105)

- Q-MTTQ-121 (sửa bản nháp): QT14, QT16, QT17, QT18, QT19, QT20, QT21, QT22, QT23, QT24, QT25, QT26, QT27, QT28, QT29, QT30, QT31, QT32, QT37, QT38, QT39, QT40, QT42, QT43, QT44, QT47, QT49, QT50, QT52, QT54, QT58, QT59, QT66, QT67, QT68, QT71, QT73, QT74, QT75, QT76, QT77, QT78, QT79, QT81, QT82, QT83, QT88, QT89, QT91, QT95, QT96, QT97, QT98, QT99, QT101, QT102, QT104, QT108, QT110, QT111, QT112, QT113, QT114, QT115, QT116, QT117, QT118, QT119, QT120, QT121, QT123, QT124, QT125, QT126, QT127, QT128, QT129, QT130, QT131, QT132, QT133, QT134, QT135, QT136, QT138, QT139, QT148, QT167, QT168, QT169
- Q-MTTQ-122 (xuất bản): QT140, QT142, QT143, QT144, QT145, QT149, QT150, QT151, QT152, QT153, QT154, QT155, QT156, QT157
- Lane security (Not test): QT170

## Dọn dẹp
- Dữ liệu tạo trong lượt: **không** (mọi thêm/sửa chỉ nằm trong bộ nhớ trang, không lưu; request ghi bị chặn).
- Bản nháp trước/sau batch (API GET, bỏ trường biến động): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|acttrue|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=957f1aa65481d3f9, QT_TINH=26f87bca690c7aff, QT_XA=fd4486e4bb272ab7
  - Sau: QT_HUY|d1.0|pnull.null|acttrue|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=957f1aa65481d3f9, QT_TINH=26f87bca690c7aff, QT_XA=fd4486e4bb272ab7
- Request ghi bị chặn ở trình duyệt (1): admin_A: PUT /admin/api/app/process-definition/draft
- Sweeper QA-AUTOTEST: không cần (không tạo bản ghi).

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | «+ Thêm chuyển bước» mở popup (Tên hiển thị, Đến bước, Màu, Yêu cầu nhập lý do, Lưu/Hủy); sửa/xoá qua menu dòng, xoá không hỏi xác nhận | viết lại nhóm QT55–QT88 theo popup | chưa |
| L2 | Có nút «+ Bước» và kéo-thả bước — UC-04 thêm/xoá/sắp xếp bước giờ test được | UC-04 (≈18 case, blueprint §13.6) | chưa |
| L3 | 7 cờ hành động: Hủy tiếp nhận, Công khai hồ sơ, Công khai kết quả trả lời, Phân loại hồ sơ, Chỉnh sửa hồ sơ, Chuyển xử lý chính, Xử lý kết quả hồ sơ | mở rộng QT89–QT98 | chưa |
| L4 | Danh sách có «Thêm quy trình», «Xóa» (quy trình không phải hệ thống), bộ lọc mã/tên + Xuất bản + Đầu vào + Đang hoạt động, phân trang 10 | nhóm UC-01 mới | chưa |
| L5 | «Khôi phục QT tỉnh·xã» (list) ghi đè seed và xuất bản ngay; «Xóa bản nháp» trong menu «Thêm…» | QT147 + case quyền | chưa |
| L6 | Popup «Lịch sử thay đổi»: phiên bản, thời điểm, người xuất bản, diff thêm/xoá/sửa; «So sánh với bản XB» | UC-10 | chưa |
| L7 | Quy trình QT_HUY («Quy trình Huy», nháp v1, chưa XB) đang tồn tại trên UAT — không thuộc bộ dữ liệu QA | hỏi QA ai tạo, có dọn không | chưa |
