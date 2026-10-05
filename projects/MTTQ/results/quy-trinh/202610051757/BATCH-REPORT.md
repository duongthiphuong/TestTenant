# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 913a7d1 · bundle ứng dụng `_v=639267878960647538` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-05T10:57:07.425Z → 2026-10-05T11:44:21.332Z
- Tài khoản (alias): admin_A, admin_hdnd, mttq_xa_a, chưa đăng nhập, admin_ubnd, viewer_tinh, ubnd_xa_a, mttq_tinh

- Run ID: 202610051757 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 73 · FAIL 11 · BLOCKED 76 · NOT TEST 10 · INVALIDATED 0
- **Chạy lại 3 case Blocked (TOOL)** ở lượt `202610051849` sau khi sửa runner (đóng hộp báo swal; tab tự về trang đăng nhập): QT169 → Passed; QT74, QT75 → Blocked (SPEC, chờ Q-MTTQ-124/125, đã có quan sát). Sheet ghi kết quả lượt 1849 cho 3 case này. Tổng sau chạy lại: PASS 74 · FAIL 11 · BLOCKED 75 · NOT TEST 10.
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 148 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 13 case chặn bởi Q-MTTQ-122, 9 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (11)

### QT03 — Thao tác bàn phím: Tab/Shift+Tab trên danh sách và mở-chọn-đóng droplist Loại xử lý chính (gộp G2)
- Failed: Tab 25 điểm dừng; Shift+Tab ngược đúng=true; không thấy viền focus: A#MenuItem_CitizenVoice_Home|Quản trị, A#MenuItem_CitizenVoice_Petitions|Hồ sơ kiến nghị, A#MenuItem_CitizenVoice_Reports|Báo cáo, A#MenuItem_CitizenVoice_Notifications|Thông báo, A#MenuItem_CitizenVoice_WorkflowConfig|Cấu hình quy trình, A#MenuItem_CitizenVoice_UserGuides|Hướng dẫn sử dụng; lùi thứ tự trên-dưới: A#|Lịch sử thay đổi → A#|admin. Droplist Loại xử lý chính: focus + ↓ đổi «BAN_DAN_CHU»→«MTTQ», Esc giữ «MTTQ». Không đo được popup native (headless). Không lưu.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT03/QT03__tab-danh-sach.png` · `results/quy-trinh/202610051757/evidence/QT03/QT03__ban-phim-droplist.png`

### QT05 — Mở cấu hình của mã quy trình không tồn tại KHONG_TON_TAI
- Failed: HTTP 200, URL /admin/WorkflowConfig. Câu tiếng Việt «không tìm thấy/không tồn tại»=false. Popup: «không». Đường về danh sách: không. Stack=false. Nút Lưu nháp bấm được=false. Số bước hiện=0.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT05/QT05__khong-ton-tai.png`

### QT16 — Để trống Tên bước rồi Lưu nháp
- Failed: [PENDING Q-MTTQ-124] Vi phạm sàn R-28 (5xx/stack/đổi cấu hình). Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên sau khi bấm lưu: "", viền lỗi=false, focus=false. Bản nháp lưu tên "Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn". Sàn: 5xx=true, stack=false, bước khác giữ nguyên=true
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT16/QT16__luu.png`

### QT17 — Tên bước chỉ gồm 5 khoảng trắng
- Failed: [PENDING Q-MTTQ-125] Vi phạm sàn R-28 (5xx/stack/đổi cấu hình). Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên sau khi bấm lưu: " ", viền lỗi=false, focus=false. Bản nháp lưu tên "Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn". Sàn: 5xx=true, stack=false, bước khác giữ nguyên=true
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT17/QT17__luu.png`

### QT27 — Tên bước dài 10.000 ký tự khi chưa biết độ dài tối đa
- Failed: Gửi 10000 ký tự. Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô nhận 10000 ký tự (maxlength ô cắt=false); server lưu 37 ký tự; mở lại 37 ký tự. Chỉ chấm sàn, độ dài tối đa chờ Q-MTTQ-126.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT27/QT27__luu.png` · `results/quy-trinh/202610051757/evidence/QT27/QT27__mo-lai.png`

### QT51 — Ô Trạng thái sau khi hoàn thành mặc định «PUBLIC_DONE — Đã xử lý»
- Failed: B3 MTTQ xã xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» · B5 HĐND xã xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» · B6 UBND xã tiếp nhận xử lý: ô «Trạng thái khi hoàn thành xử lý kết quả — Không đổi trạng th» = «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá»
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT51/QT51__trang-thai-hoan-thanh.png`

### QT63 — Con trỏ tự vào ô đầu của dòng nút vừa thêm
- Failed: UI mới: popup. Focus sau khi mở: DIV#modal-add-transition. Gõ ngay «abc» → ô Tên hiển thị «».
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT63/QT63__go-ngay.png`

### QT87 — Phím Space khi focus ô «Yêu cầu nhập lý do» đổi trạng thái
- Failed: Popup mới. Tab 12 lần tới ô (). Space: false → false.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT87/QT87__space.png`

### QT115 — Nhập toàn khoảng trắng vào Số ngày SLA
- Failed: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":" "} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=1, cảnh báo=0. Mở lại: tích=true, số ngày "1", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. So với QT116: xem kết quả QT116 cùng lượt.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT115/QT115__luu.png` · `results/quy-trinh/202610051757/evidence/QT115/QT115__mo-lai.png`

### QT134 — Double-click Lưu nháp chỉ lưu một lần, số phiên bản nháp không nhảy hai
- Failed: Double-click Lưu nháp: 2 request (200, 500), 1 thành công. Thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản. | Có một lỗi nội bộ xảy ra trong quá». Nhãn nháp v1.1 → v1.1 (lưu nháp không tăng số nháp — D-11).
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT134/QT134__double.png`

### QT139 — Lưu nháp với dữ liệu sai giữ nguyên các thay đổi khác trên form
- Failed: Ô số ngày nhận "1". Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Ô SLA: thông báo «», viền lỗi=false. Server số ngày 1, tên "QA-AUTOTEST giữ form". Ô Tên trên form sau lỗi: «QA-AUTOTEST giữ form».
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT139/QT139__loi-sla.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (9)

### QT01 — Mở danh sách cấu hình quy trình bằng super admin thấy QT_TINH và QT_XA kèm nhãn phiên bản
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Lưới có 3 dòng (QT_HUY, QT_TINH, QT_XA), case chờ đúng 2 dòng. Màn đã có nút «Thêm quy trình». QT_TINH, QT_XA đúng tên và cấp. Nhãn: QT_HUY nháp v1 / XB —; QT_TINH nháp v1.1 / XB v1; QT_XA nháp v1.1 / XB v1
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT01/QT01__luoi.png`

### QT06 — Bấm F5 trên danh sách quy trình giữ nguyên dữ liệu
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). F5 giữ nguyên 3 dòng, nhãn giống trước, không báo lỗi. Case chờ 2 dòng (QT_HUY mới).
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT06/QT06__sau-f5.png`

### QT34 — Danh sách Loại xử lý chính có đủ 5 giá trị, không trùng, không thừa
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). 6 giá trị: Xử lý chính của bước trước | Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) | MTTQ (MTTQ) | HĐND (HDND) | UBND (UBND) | Sở / ngành (SO_NGANH). Thừa «Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU)» — khớp D-09 (Ban dân chủ giữ B1), Test Data chưa cập nhật.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT34/QT34__loai-xu-ly.png`

### QT56 — Thêm 1 dòng nút chuyển bước có đủ control mặc định
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Bấm «+ Thêm chuyển bước» mở popup, không thêm dòng (số dòng 1 → 1). Popup có: Tên hiển thị «» (placeholder «Nhãn nút trên hồ sơ»), Đến bước «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», Màu «#0d6efd», Yêu cầu nhập lý do=false. Không có nút xoá trong popup (xoá ở menu dòng). Hủy popup không thêm dòng.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT56/QT56__popup-them.png`

### QT61 — Thêm dòng mới khi dòng khác đang nhập dở không làm mất dữ liệu
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Đang gõ trong popup thì nút «+ Thêm chuyển bước» phía sau bị popup che, không bấm được — kịch bản «thêm dòng khi dòng khác đang nhập dở» không còn áp dụng.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT61/QT61__popup-dang-go.png`

### QT64 — Click «+ Thêm» nhanh 5 lần chỉ thêm đúng 5 dòng
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Click nhanh 5 lần: 1 popup đang mở, số dòng 1 → 1. Không còn cơ chế mỗi click một dòng.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT64/QT64__click-nhanh.png`

### QT65 — Thêm dòng nút bằng bàn phím Tab rồi Enter và Space
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Enter trên nút mở popup=true; Space mở popup=true. Case chờ thêm dòng trực tiếp.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT65/QT65__enter.png` · `results/quy-trinh/202610051757/evidence/QT65/QT65__space.png`

### QT90 — Bốn cờ hành động đặc biệt của từng bước QT_TINH và QT_XA hiển thị trạng thái đang cấu hình
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Mỗi cờ là checkbox (bật/tắt rõ). 7 cờ (case chờ 4). Chú thích: Hủy: «Hủy tiếp nhận Cho phép hủy hồ sơ tại bước này.» · CK hồ sơ: «Công khai hồ sơ» · CK kết quả: «Công khai kết quả trả lời» · Phân loại: «Phân loại hồ sơ Form lĩnh vực, nguồn tiếp nhận và ghi chú.» · Sửa HS: «Chỉnh sửa hồ sơ Sửa tiêu đề, nội dung, đề xuất và file đính kèm kiến nghị. Không đổi trạng thái hồ sơ.» · Chuyển XL chính: «Chuyển xử lý chính» · XL kết quả: «Xử lý kết quả hồ sơ». QT_TINH B1[Hủy,Phân loại,Sửa HS] B2[CK hồ sơ,Phân loại] B3[CK hồ sơ,Phân loại] B4[CK hồ sơ] B5[CK hồ sơ,XL kết quả] B6[CK hồ sơ,CK kết quả] B7[CK hồ sơ,CK kết quả] B8[CK hồ sơ] B9[CK hồ sơ,CK kết quả,XL kết quả] B10[CK hồ sơ,CK kết quả,XL kết quả] B11[CK hồ sơ,CK kết quả,XL kết quả]. QT_XA B1[Hủy,Phân loại,Sửa HS] B2[CK hồ sơ,Phân loại,Chuyển XL chính] B3[CK hồ sơ,XL kết quả] B4[CK hồ sơ,Phân loại,Chuyển XL chính] B5[CK hồ sơ,XL kết quả] B6[CK hồ sơ,Chuyển XL chính,XL kết quả] B7[CK hồ sơ,CK kết quả] B8[CK hồ sơ,CK kết quả] B9[CK hồ sơ,CK kết quả] B10[CK hồ sơ,CK kết quả] B11[CK hồ sơ,CK kết quả] B12[CK hồ sơ,CK kết quả]. Bước bật «Xử lý kết quả hồ sơ»: QT_TINH 4, QT_XA 3. Chú thích không còn câu «Mỗi QT chỉ một bước»; tên cờ đổi «Kết quả/hoàn thành» → «Xử lý kết quả hồ sơ»; luật một bước chờ Q-MTTQ-132.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT90/QT90__qt-tinh.png` · `results/quy-trinh/202610051757/evidence/QT90/QT90__qt-xa.png`

### QT97 — Chuyển cờ «Kết quả/hoàn thành» từ B4 sang B3 QT_XA rồi Lưu nháp
- Blocked (SPEC): Case mô tả giao diện khảo sát 08/2026, UI hiện tại đã đổi — cần QA cập nhật case (Q-MTTQ-120). Case giả định QT_XA chỉ một bước bật «Kết quả/hoàn thành» (baseline B4). Bản nháp hiện có 3 bước bật «Xử lý kết quả hồ sơ»: B4, B2P, B3P; chú thích trên màn không còn câu «Mỗi QT chỉ một bước» (QT90). Kỳ vọng «chỉ một bước bật» không áp dụng được — chờ Q-MTTQ-132. Không thao tác

## BLOCKED — PENDING / khác (54)

### QT07 — Lưới danh sách quy trình hiển thị đủ cột
- Blocked (SPEC): [PENDING Q-MTTQ-120] Đã quan sát: Cột: MÃ QUY TRÌNH | TÊN QUY TRÌNH | CẤP ĐƠN VỊ | BẢN NHÁP | ĐÃ XB | ĐẦU VÀO | ĐANG HOẠT ĐỘNG | HỆ THỐNG | THAO TÁC. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT07/QT07__cot.png`

### QT13 — Màn cấu hình cho biết đang sửa phiên bản nào
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Khung đầu màn: ĐANG SỬA=QT_TINH · ĐÃ XUẤT BẢN=v1 · BẢN NHÁP=v1.1 · CHUYỂN QT=4. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT13/QT13__meta.png`

### QT18 — Tên bước có khoảng trắng đầu và cuối «  QA-AUTOTEST trim  »
- Blocked (SPEC): [PENDING Q-MTTQ-125] Đã quan sát: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Lưu trên server: "QA-AUTOTEST trim"; mở lại ô hiện "QA-AUTOTEST trim" (cắt khoảng trắng=true). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT18/QT18__luu.png` · `results/quy-trinh/202610051757/evidence/QT18/QT18__mo-lai.png`

### QT20 — Gõ Tên bước bằng bộ gõ Telex «Thaamr ddinhj» ra «Thẩm định»
- Blocked (TOOL): Cần bật bộ gõ Unikey/EVKey kiểu Telex trên hệ điều hành; trình duyệt headless không có bộ gõ tiếng Việt. Chạy tay.

### QT25 — Tên bước chỉ gồm NBSP và ký tự zero-width
- Blocked (SPEC): [PENDING Q-MTTQ-125] Đã quan sát: Bước B4 «Tiếp nhận và giao xử lý tại UBND tỉnh». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Ô Tên sau khi bấm lưu: "​", viền lỗi=false, focus=false. Bản nháp lưu tên "​". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT25/QT25__luu.png`

### QT30 — Nhập Tên bước bằng Ctrl+V, kéo-thả chữ và hoàn tác Ctrl+Z
- Blocked (TOOL): Cần kéo-thả chữ từ Notepad của hệ điều hành vào ô; headless không có Notepad. Chạy tay.

### QT35 — Thứ tự các giá trị trong danh sách Loại xử lý chính
- Blocked (SPEC): [PENDING Q-MTTQ-127] Đã quan sát: Thứ tự: Xử lý chính của bước trước → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) → MTTQ (MTTQ) → HĐND (HDND) → UBND (UBND) → Sở / ngành (SO_NGANH). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT35/QT35__loai-xu-ly.png`

### QT36 — Mở và đóng danh sách Loại xử lý chính bằng click và click ra ngoài
- Blocked (TOOL): Ô là <select> native=true: danh sách xổ ra do hệ điều hành vẽ, trình duyệt headless không chụp/đo được trạng thái mở-đóng. Phần đo được: giá trị trước «BAN_DAN_CHU», sau 2 lượt click/click ra ngoài «BAN_DAN_CHU» (không đổi=true).
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT36/QT36__sau-click.png`

### QT43 — Chọn «Xử lý chính của bước trước» cho B1 là bước không có bước trước
- Blocked (SPEC): [PENDING Q-MTTQ-128] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn» (bước đầu, không có bước trước) chọn «Xử lý chính của bước trước». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server lưu loại xử lý "PREVIOUS_PRIMARY". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT43/QT43__luu.png`

### QT48 — Trạng thái mới thêm ở Danh mục Trạng thái xuất hiện trong ô Trạng thái hồ sơ
- Blocked (SCOPE): Case phải thêm trạng thái QA_AUTOTEST_TT vào Danh mục › Trạng thái dùng chung. Ngoài phạm vi «chỉ xem» QA chọn 05/10 — không thao tác.

### QT49 — Trạng thái đang được bước dùng bị xoá ở Danh mục Trạng thái
- Blocked (SCOPE): Case phải thêm rồi ngưng/xoá trạng thái QA_AUTOTEST_TT ở Danh mục › Trạng thái dùng chung (chạy cùng QT48). D-11 chỉ cho sửa bản nháp quy trình, không cho sửa Danh mục.

### QT62 — Thêm dòng mới khi dòng cũ đang có lỗi (nhãn trống)
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Lưu popup khi Tên hiển thị trống: popup còn mở=true, thông báo «! Nhập tên hiển thị. Vâng», số dòng 1 → 1. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT62/QT62__nhan-trong.png`

### QT69 — Xoá dòng duy nhất còn lại trong danh sách nút của bước cuối QT_XA (không lưu)
- Blocked (TOOL): Lỗi khi chạy: locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#transition-list .cfg-action-row').filter({ hasText: '⋮⋮ Chỉnh sửa kết quả xử l' }).first().locator('.cfg-action-actions').getByText('Xóa').first(
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT69/QT69__loi.png`

### QT70 — Bấm xoá dòng nút có hỏi xác nhận không
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Xoá qua menu dòng: popup xác nhận «không có», số dòng 2 → 1. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT70/QT70__sau-bam-xoa.png`

### QT71 — Hai nút chuyển bước cùng nhãn và cùng bước đích
- Blocked (SPEC): [PENDING Q-MTTQ-131] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST trùng» → MTTQ xã tiếp nhận và phân loại; «QA-AUTOTEST trùng» → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: Gửi MTTQ phân loại→B2 | QA-AUTOTEST trùng→B2 | QA-AUTOTEST trùng→B2. Mở lại: Gửi MTTQ phân loại → MTTQ xã tiếp nhận và phân loại | QA-AUTOTEST trùng → MTTQ xã tiếp nhận và phân loại | QA-AUTOTEST trùng → MTTQ xã tiếp nhận và phân loại. Số nút «QA-AUTOTEST trùng» trên server: 2, mã: B1_B2_2, B1_B2_3. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT71/QT71__luu.png` · `results/quy-trinh/202610051757/evidence/QT71/QT71__mo-lai.png`

### QT74 — Để trống Nhãn nút rồi Lưu nháp
- Blocked (TOOL): Lỗi khi chạy: page.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#btn-save') - locator resolved to <button type="button" id="btn-save" class="btn btn-outline-primary btn-sm" title="Đã lưu bản nháp. Hồ sơ đang chạy
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT74/QT74__loi.png`

### QT75 — Nhãn nút chỉ gồm 5 khoảng trắng
- Blocked (TOOL): Lỗi khi chạy: page.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#btn-save') - locator resolved to <button type="button" id="btn-save" class="btn btn-outline-primary btn-sm" title="Đã lưu bản nháp. Hồ sơ đang chạy
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT75/QT75__loi.png`

### QT80 — Danh sách Bước đích gồm các bước của cùng quy trình
- Blocked (SPEC): [PENDING Q-MTTQ-131] Đã quan sát: Đến bước (12): Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn | MTTQ xã tiếp nhận và phân loại | MTTQ xã xử lý | HĐND xã phân loại | HĐND xã xử lý | UBND xã tiếp nhận xử lý | MTTQ tỉnh đánh giá kết quả | HĐND tỉnh đánh giá kết quả | UBND tỉnh đánh giá kết quả | Công khai kết quả tại MTTQ xã | Công khai kết quả tại HĐND xã | Công khai kết quả tại UBND xã. Bước của QT_TINH lọt vào: không. Thiếu bước QT_XA: không. Có chính B2 «MTTQ xã tiếp nhận và phân loại»=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT80/QT80__buoc-dich.png`

### QT81 — Nút chuyển bước không chọn Bước đích
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Ô «Đến bước» không có lựa chọn trống (12 bước, mặc định «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn») — không bỏ trống được đích qua giao diện. Không lưu. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT81/QT81__o-dich.png`

### QT84 — Ô «Yêu cầu nhập lý do» ở dòng nút mới có trạng thái mặc định
- Blocked (SPEC): [PENDING Q-MTTQ-130] Đã quan sát: Popup mới: «Yêu cầu nhập lý do» mặc định chưa tích. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT84/QT84__mac-dinh.png`

### QT94 — Tài khoản chỉ có quyền xem cấu hình không đổi được cờ «Hủy tiếp nhận»
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-admin-hdnd.

### QT98 — Bật «Kết quả/hoàn thành» ở bước thứ hai trong cùng quy trình
- Blocked (SPEC): [PENDING Q-MTTQ-132] Đã quan sát: Đang bật: B4, B3P, B2P. Bật thêm ở B2 «MTTQ xã tiếp nhận và phân loại» (false→true). Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Sau lưu 4 bước bật: B2P, B3P, B4, B2. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT98/QT98__luu.png`

### QT101 — Bật «Cho phép chuyển quy trình» mà không chọn đích
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Bước B2P «MTTQ xã xử lý»: bật «Cho phép chuyển quy trình» false→true, không thêm đích. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsCrossHandoff=true, số chuyển quy trình của bước 0. Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT101/QT101__luu.png`

### QT102 — Chọn đích chuyển quy trình là chính quy trình đang sửa
- Blocked (SPEC): [PENDING Q-MTTQ-131] Đã quan sát: Danh sách quy trình đích ở bước 2: QT_HUY — Quy trình Huy | QT_TINH — Quy trình cấp tỉnh. Có QT_XA (chính nó)=false → bước 4 của case (chọn QT_XA/B1, Lưu nháp) không thực hiện được. Không lưu. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT102/QT102__quy-trinh-dich.png`

### QT103 — Nhóm hành động đặc biệt có cờ «Giao đơn vị phối hợp» hay không
- Blocked (SPEC): [PENDING Q-MTTQ-120] Đã quan sát: B4 «Tiếp nhận và giao xử lý tại UBND tỉnh» có 7 cờ: Hủy tiếp nhận | Công khai hồ sơ Bật/tắt công | Công khai kết quả trả lời | Phân loại hồ sơ | Chỉnh sửa hồ sơ | Chuyển xử lý chính | Xử lý kết quả hồ sơ. Cờ «Giao đơn vị phối hợp»: không có. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT103/QT103__b4.png`

### QT106 — Bỏ tích «Áp dụng SLA» làm hai ô số bị khoá hoặc ẩn
- Blocked (DATA): QT_XA không có bước nào đang tích Áp dụng SLA.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT106/QT106__sla.png`

### QT107 — Tích lại «Áp dụng SLA» sau khi bỏ tích: giá trị cũ của hai ô số
- Blocked (DATA): QT_XA không có bước nào đang tích Áp dụng SLA.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT107/QT107__sla.png`

### QT109 — Ô Số ngày SLA hiển thị số đang cấu hình
- Blocked (DATA): Không có bước tích SLA.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT109/QT109__sla.png`

### QT110 — Nhập Số ngày SLA = 0
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"0"} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=1, cảnh báo=0. Mở lại: tích=true, số ngày "1", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT110/QT110__luu.png` · `results/quy-trinh/202610051757/evidence/QT110/QT110__mo-lai.png`

### QT114 — Nhập số thập phân 2.5 vào Số ngày SLA
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"2.5"} → ô nhận {"days":"2"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=2, cảnh báo=0. Mở lại: tích=true, số ngày "2", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT114/QT114__luu.png` · `results/quy-trinh/202610051757/evidence/QT114/QT114__mo-lai.png`

### QT116 — Để trống Số ngày SLA khi đang tích Áp dụng SLA
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":""} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=1, cảnh báo=0. Mở lại: tích=true, số ngày "1", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT116/QT116__luu.png` · `results/quy-trinh/202610051757/evidence/QT116/QT116__mo-lai.png`

### QT117 — Nhập «1e5», «+5», «007» vào Số ngày SLA
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: «1e5»: ô nhận "1", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 1, mở lại "1" · «+5»: ô nhận "5", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 5, mở lại "5" · «007»: ô nhận "7", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 7, mở lại "7". Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT117/QT117__luu-1.png` · `results/quy-trinh/202610051757/evidence/QT117/QT117__luu-2.png` · `results/quy-trinh/202610051757/evidence/QT117/QT117__luu-3.png`

### QT122 — Ô Cảnh báo trước hiển thị số đang cấu hình
- Blocked (DATA): Không có bước tích SLA.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT122/QT122__sla.png`

### QT123 — Cảnh báo trước = 0
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"0"} → ô nhận {"days":"5","warn":"0"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=0. Mở lại: tích=true, số ngày "5", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT123/QT123__luu.png` · `results/quy-trinh/202610051757/evidence/QT123/QT123__mo-lai.png`

### QT126 — Nhập số thập phân 1.5 vào Cảnh báo trước
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"1.5"} → ô nhận {"days":"5","warn":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=1. Mở lại: tích=true, số ngày "5", cảnh báo "1". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT126/QT126__luu.png` · `results/quy-trinh/202610051757/evidence/QT126/QT126__mo-lai.png`

### QT127 — Để trống Cảnh báo trước khi đang tích Áp dụng SLA
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":""} → ô nhận {"days":"5","warn":"0"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=0. Mở lại: tích=true, số ngày "5", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT127/QT127__luu.png` · `results/quy-trinh/202610051757/evidence/QT127/QT127__mo-lai.png`

### QT128 — Cảnh báo trước bằng Số ngày SLA (5 = 5)
- Blocked (SPEC): [PENDING Q-MTTQ-135] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"5"} → ô nhận {"days":"5","warn":"5"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=5. Mở lại: tích=true, số ngày "5", cảnh báo "5". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT128/QT128__luu.png` · `results/quy-trinh/202610051757/evidence/QT128/QT128__mo-lai.png`

### QT129 — Cảnh báo trước lớn hơn Số ngày SLA (6 > 5)
- Blocked (SPEC): [PENDING Q-MTTQ-135] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"6"} → ô nhận {"days":"5","warn":"5"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=5. Mở lại: tích=true, số ngày "5", cảnh báo "5". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT129/QT129__luu.png` · `results/quy-trinh/202610051757/evidence/QT129/QT129__mo-lai.png`

### QT130 — Bước đang có SLA 5 ngày, bỏ tích Áp dụng SLA rồi Lưu nháp: số cũ còn lưu không
- Blocked (SPEC): [PENDING Q-MTTQ-133] Đã quan sát: Tích 5/2 Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»; bỏ tích Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»; server sau bỏ tích: số ngày null, cảnh báo null. Mở lại, tích lại (không lưu): hai ô "1" / "0". Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT130/QT130__tich-lai.png`

### QT131 — Đổi Số ngày SLA từ 5 sang 6 rồi tìm nhật ký thay đổi SLA
- Blocked (SPEC): [PENDING Q-MTTQ-140] Đã quan sát: Đổi số ngày SLA bước 2: 5 (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.») → 6 (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», lúc 2026-10-05T11:42:06.006Z). Ô lý do trên màn: không thấy. Popup «Lịch sử thay đổi»: «Lịch sử thay đổi QT_XA — Quy trình cấp xã / phường Phiên bản v1 Khởi tạo Đã XB 28/09/2026 15:36 Hệ thống Initial seed (02-Workflow-Stage) Phiên bản 1 28/09/2026 15:36 Hệ thống Khởi tạo Ghi chú: Initial seed (02-Workflow-Stage) Khởi tạo quy trình khi triển khai dự án Đã thiết lập: 12 bước · 22 chuyển bước · 4 chuyển quy trình (handoff) · Đầu vào: Có (đầu vào) Cấu hình khởi tạo Khởi tạo Quy trình QT». /admin/AuditLogs: HTTP 200, chặn=true, trang «Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Thông báo Danh mục Cấu hình quy trình Hướng dẫn ». Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT131/QT131__lich-su.png` · `results/quy-trinh/202610051757/evidence/QT131/QT131__audit-logs.png`

### QT137 — Rời màn cấu hình khi chưa Lưu nháp
- Blocked (SPEC): [PENDING Q-MTTQ-136] Đã quan sát: Đổi tên B4 «HĐND xã phân loại» → «QA-AUTOTEST chưa lưu», bấm menu «Hồ sơ kiến nghị»: hộp thoại trình duyệt không; popup «không»; đã rời màn=true; request ghi bị chặn khi rời màn: không. Quay lại: tên B4 «HĐND xã phân loại» (giữ tên cũ=true). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT137/QT137__roi-man.png` · `results/quy-trinh/202610051757/evidence/QT137/QT137__quay-lai.png`

### QT138 — Hai tab cùng sửa bản nháp, tab sau Lưu nháp
- Blocked (SPEC): [PENDING Q-MTTQ-137] Đã quan sát: Tab A đổi bước 4 (B3): Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Tab B (chưa tải lại) đổi bước 3: Lưu nháp: HTTP 403, thông báo «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại. Vâng», lỗi server «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại.». Tab mới: bước 3 «MTTQ xã xử lý», bước 4 «QA-AUTOTEST tab A» (thay đổi tab A còn=true). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT138/QT138__tab-b.png` · `results/quy-trinh/202610051757/evidence/QT138/QT138__tab-moi.png`

### QT141 — Nút Xuất bản khi quy trình không có bản nháp
- Blocked (DATA): Tiên quyết: cần quy trình không có bản nháp. API danh sách: QT_HUY nháp v1.0, QT_TINH nháp v1.1, QT_XA nháp v1.1 → không có quy trình không nháp.

### QT146 — Xem lịch sử phiên bản và thời điểm hiệu lực của quy trình
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Link «Lịch sử thay đổi» ở dòng QT_TINH mở popup lịch sử: 1 phiên bản — v1 Khởi tạo Đã XB · 28/09/2026 15:36 · người XB [có tên]. Chi tiết: «Phiên bản 1 28/09/2026 15:36 Hệ thống Khởi tạo Ghi chú: Initial seed (02-Workflow-Stage)». Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT146/QT146__lich-su.png`

### QT147 — Nút «Khôi phục bản nháp mặc định» không dùng được vì không vai trò nào có quyền 57
- Blocked (SPEC): Nút «Khôi phục bản nháp mặc định»: không có. Menu «Thêm…» màn sửa: Lịch sử thay đổi | So sánh với bản XB | Xóa bản nháp. Màn danh sách: «Khôi phục QT tỉnh·xã» hiện=true, disabled=false (gọi restore-seed: ghi đè QT_TINH/QT_XA theo seed rồi xuất bản ngay). KHÔNG bấm nút nào. Nút cùng chức năng hiện và bấm được → báo QA (lệch A2: không vai trò nào có quyền 57).
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT147/QT147__menu-them.png` · `results/quy-trinh/202610051757/evidence/QT147/QT147__danh-sach.png`

### QT148 — Bản nháp chưa xuất bản không làm đổi tên giai đoạn của hồ sơ mới tạo
- Blocked (ACCOUNT): Không đăng nhập được QA-AT-mttq-xa-a (tài khoản QA-AT báo sai mật khẩu sau đợt deploy 05/10) — không tạo được hồ sơ để đọc «Giai đoạn».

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

### QT169 — Hết phiên khi đang sửa cấu hình rồi bấm Lưu nháp
- Blocked (TOOL): Lỗi khi chạy: page.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#btn-save') - waiting for "https://ubmattran-caobang.ddns.net/admin/WorkflowConfig/Edit/QT_XA" navigation to finish... - navigated to "https://ubmatt
- Bằng chứng: `results/quy-trinh/202610051757/evidence/QT169/QT169__loi.png`

## PASS (73)

- **QT02** Tiêu đề màn, breadcrumb, mục menu và tiêu đề tab của màn Cấu hình quy trình — Tab «Cấu hình quy trình xử lý | Lắng nghe dân nói». Tiêu đề màn «Cấu hình quy trình xử lý». Breadcrumb «Cấu hình quy trình xử lý». Menu [{"t":"Cấu hình quy trình","act":true}] · `results/quy-trinh/202610051757/evidence/QT02/QT02__tieu-de.png`
- **QT04** Zoom trình duyệt 50% đến 200% không làm vỡ lưới danh sách quy trình — Giả lập zoom bằng kích thước viewport CSS (50%=3200px, 200%=800px). 50%: nút Thêm trong khung=true, ô bị cắt chữ=0, nút Sửa với tới được=true, cuộn ngang=false, tiêu đề đè nút=false · 200%: nút Thêm trong khung=true, ô b… · `results/quy-trinh/202610051757/evidence/QT04/QT04__zoom-50.png`
- **QT08** Nhãn phiên bản phân biệt bản đã xuất bản và bản nháp — Nhãn hiện ở 2 cột «BẢN NHÁP» và «ĐÃ XB» (không còn dạng chữ «BẢN NHÁP v…»/«ĐÃ XUẤT BẢN v…»). QT_TINH: nháp v1.1, XB v1; QT_XA: nháp v1.1, XB v1. N0 = {"QT_HUY":"v1","QT_TINH":"v1.1","QT_XA":"v1.1"}. · `results/quy-trinh/202610051757/evidence/QT08/QT08__nhan-phien-ban.png`
- **QT09** Mở cấu hình QT_TINH thấy danh sách bước tải xong — QT_TINH 11 bước (baseline 6, lệch do D-09 — ghi nhận): B1 Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 Phân loại tại MTTQ tỉnh → MTTQ (MTTQ) · B3 Ph… · `results/quy-trinh/202610051757/evidence/QT09/QT09__danh-sach-buoc.png`
- **QT10** Mở cấu hình QT_XA thấy danh sách bước tải xong — QT_XA 12 bước (baseline 4): B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn → Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 MTTQ xã tiếp nhận và phân loại → MTTQ (MTTQ… · `results/quy-trinh/202610051757/evidence/QT10/QT10__danh-sach-buoc.png`
- **QT11** Chữ «Đang tải bước…» biến mất sau khi danh sách bước tải xong — Sau 10s: còn «Đang tải bước…»=false, 11 bước. Sau F5 10s: còn chữ=false, 11 bước. Lỗi Console: không. · `results/quy-trinh/202610051757/evidence/QT11/QT11__sau-f5.png`
- **QT12** Một bước có đủ các nhóm cấu hình: thông tin chung, nút chuyển bước, hành động đặc biệt, SLA, chuyển quy trình — Đủ 5 nhóm control. Cờ hiện có (7): Hủy tiếp nhận Cho phép | Công khai hồ sơ | Công khai kết quả trả | Phân loại hồ sơ Form | Chỉnh sửa hồ sơ Sửa | Chuyển xử lý chính | Xử lý kết quả hồ. Nút chuyển bước nhập qua popup «Th… · `results/quy-trinh/202610051757/evidence/QT12/QT12__b1-qt-xa.png`
- **QT14** Đổi tên bước B1 QT_TINH thành «QA-AUTOTEST Phân loại MTTQ tỉnh» rồi Lưu nháp — Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «QA-AUTOTEST Phân loại MTTQ tỉnh».… · `results/quy-trinh/202610051757/evidence/QT14/QT14__luu.png`
- **QT15** Ô Tên bước hiển thị tên hiện tại và sửa được — Rail «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn», ô Tên «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Gõ thêm → «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạnx», xoá → «Ban dân chủ MTTQ tỉnh tiếp nhận,… · `results/quy-trinh/202610051757/evidence/QT15/QT15__ten-buoc.png`
- **QT19** Tên bước tiếng Việt có dấu, chữ hoa thường và số «QA-AUTOTEST Bước Thẩm Định 2026» — Bước B4 «Tiếp nhận và giao xử lý tại UBND tỉnh». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại ô Tên "QA-AUTOTEST Bước Thẩm Định 2026", rail "… · `results/quy-trinh/202610051757/evidence/QT19/QT19__luu.png`
- **QT21** Tên bước chứa ký tự đặc biệt và cặp dễ gây lỗi — Bước B4. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại ô Tên "QA-AUTOTEST @#$%^*~/\\,|;:(){}[]+=?!_- -- /* {{ }} ${ }" (giống hệt=true). · `results/quy-trinh/202610051757/evidence/QT21/QT21__luu.png`
- **QT22** Tên bước chứa emoji «QA-AUTOTEST 😀» — Bước B4. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại ô Tên "QA-AUTOTEST 😀", rail "QA-AUTOTEST 😀". · `results/quy-trinh/202610051757/evidence/QT22/QT22__luu.png`
- **QT23** Tên bước «Thẩm định» dạng dựng sẵn NFC và dạng tổ hợp NFD — NFD: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», server lưu dạng NFD, mở lại «QA-AUTOTEST Thẩm định». NFC: Lưu nháp: HTTP 200, thông báo «Đã lưu… · `results/quy-trinh/202610051757/evidence/QT23/QT23__luu.png`
- **QT24** Dán Tên bước có ký tự xuống dòng và tab vào ô một dòng — Bước B4. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Ô sau khi dán "QA-AUTOTEST dòng 1 dòng 2\tcột"; server lưu "QA-AUTOTEST dòng 1 dòng 2\tcột"; m… · `results/quy-trinh/202610051757/evidence/QT24/QT24__luu.png`
- **QT26** Tên bước là chuỗi dễ hiểu nhầm «null», «undefined», «0», «O'Brien», «Anh-Tuấn» — «null»: HTTP 200, mở lại "null" · «undefined»: HTTP 200, mở lại "undefined" · «0»: HTTP 200, mở lại "0" · «O'Brien»: HTTP 200, mở lại "O'Brien" · «Anh-Tuấn»: HTTP 200, mở lại "Anh-Tuấn" · `results/quy-trinh/202610051757/evidence/QT26/QT26__gia-tri-1.png`
- **QT31** Thông báo lỗi của ô Tên bước bằng tiếng Việt, không phải thông báo mặc định của trình duyệt — Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình … · `results/quy-trinh/202610051757/evidence/QT31/QT31__luu.png`
- **QT32** Đổi Loại xử lý chính của bước Sở/ngành thẩm định (QT_TINH) sang UBND rồi Lưu nháp — Bước B5 «Sở ban ngành thẩm định, xử lý, gửi kết quả»: «Sở / ngành (SO_NGANH)» → chọn «UBND (UBND)». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở … · `results/quy-trinh/202610051757/evidence/QT32/QT32__luu.png`
- **QT33** Ô Loại xử lý chính mặc định bằng giá trị đang cấu hình của bước — B1 Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn: Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) · B2 Phân loại tại MTTQ tỉnh: MTTQ (MTTQ) · B3 Phân loại tại HĐND tỉnh: HĐND (HDND) · B4 Tiếp nhận và giao… · `results/quy-trinh/202610051757/evidence/QT33/QT33__b4.png`
- **QT37** Chọn Loại xử lý chính «MTTQ» cho B3 QT_TINH rồi Lưu nháp — Bước B3 «Phân loại tại HĐND tỉnh»: «HĐND (HDND)» → chọn «MTTQ (MTTQ)». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «MTTQ (MTTQ)». · `results/quy-trinh/202610051757/evidence/QT37/QT37__luu.png`
- **QT38** Chọn Loại xử lý chính «HĐND» cho B3 QT_TINH rồi Lưu nháp — Bước B3 «Phân loại tại HĐND tỉnh»: «HĐND (HDND)» → chọn «HĐND (HDND)» (giá trị gốc đã là giá trị này). Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». … · `results/quy-trinh/202610051757/evidence/QT38/QT38__luu.png`
- **QT39** Chọn Loại xử lý chính «Sở/ngành» cho B3 QT_TINH rồi Lưu nháp — Bước B3 «Phân loại tại HĐND tỉnh»: «HĐND (HDND)» → chọn «Sở / ngành (SO_NGANH)». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «Sở / ngành (S… · `results/quy-trinh/202610051757/evidence/QT39/QT39__luu.png`
- **QT40** Chọn Loại xử lý chính «Xử lý chính của bước trước» cho B3 QT_TINH rồi Lưu nháp — Bước B3 «Phân loại tại HĐND tỉnh»: «HĐND (HDND)» → chọn «Xử lý chính của bước trước». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «Xử lý ch… · `results/quy-trinh/202610051757/evidence/QT40/QT40__luu.png`
- **QT41** Ctrl+click và Shift+click trên danh sách Loại xử lý chính chỉ giữ một giá trị — Bước 3 «Phân loại tại HĐND tỉnh». Thuộc tính multiple=false. Sau HĐND/UBND/MTTQ ô giữ: HĐND (HDND) → UBND (UBND) → MTTQ (MTTQ). Popup native không nhận Ctrl/Shift+click khi không có multiple; đo bằng thuộc tính và select… · `results/quy-trinh/202610051757/evidence/QT41/QT41__chi-mot-gia-tri.png`
- **QT44** Đổi Trạng thái hồ sơ của B2 QT_XA sang «HĐND đã phân loại» rồi Lưu nháp — Bước B2 «MTTQ xã tiếp nhận và phân loại»: «NEW — Mới tiếp nhận» → chọn «CLASSIFIED_HDND — HĐND đã phân loại». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất … · `results/quy-trinh/202610051757/evidence/QT44/QT44__luu.png`
- **QT45** Ô Trạng thái hồ sơ mặc định bằng trạng thái đang gán cho bước — B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn: NEW — Mới tiếp nhận · B2 MTTQ xã tiếp nhận và phân loại: NEW — Mới tiếp nhận · B3 MTTQ xã xử lý: IN_PROGRESS — Đang xử lý · B4 HĐND xã ph… · `results/quy-trinh/202610051757/evidence/QT45/QT45__trang-thai.png`
- **QT46** Danh sách Trạng thái hồ sơ gồm 8 mã trạng thái và «— Không gán —» — 12 dòng: — Không gán — | NEW — Mới tiếp nhận | CLASSIFIED_MTTQ — MTTQ đã phân loại | CLASSIFIED_HDND — HĐND đã phân loại | ASSIGNED_UBND — UBND tiếp nhận/giao xử lý | IN_PROGRESS — Đang xử lý | AWAITING_EVALUATION — Đã x… · `results/quy-trinh/202610051757/evidence/QT46/QT46__ds-trang-thai.png`
- **QT47** Chọn «— Không gán —» cho Trạng thái hồ sơ của B3 QT_XA rồi Lưu nháp — Bước B2P «MTTQ xã xử lý»: «IN_PROGRESS — Đang xử lý» → chọn «— Không gán —». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «— Không gán —». · `results/quy-trinh/202610051757/evidence/QT47/QT47__luu.png`
- **QT50** Đổi Trạng thái sau khi hoàn thành sang «Đang xử lý» rồi Lưu nháp — Bước B2P «MTTQ xã xử lý»: «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá» → chọn «IN_PROGRESS — Đang xử lý». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuấ… · `results/quy-trinh/202610051757/evidence/QT50/QT50__luu.png`
- **QT52** Đổi Trạng thái sau khi lưu phân loại của B1 QT_XA rồi Lưu nháp — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn»: «— Không đổi trạng thái —» → chọn «CLASSIFIED_MTTQ — MTTQ đã phân loại». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đan… · `results/quy-trinh/202610051757/evidence/QT52/QT52__luu.png`
- **QT53** Ô Trạng thái sau khi lưu phân loại của B1 QT_XA hiển thị giá trị đang cấu hình — Ô = «— Không đổi trạng thái —» (hiện=true). Chú thích quanh ô: «Trạng thái sau khi lưu phân loại — Không đổi trạng thái — NEW — Mới tiếp nhận CLASSIFIED_MTTQ — MTTQ đã phân loại CLASSIFIED_HDND — HĐND đã phân loại ASSIGN… · `results/quy-trinh/202610051757/evidence/QT53/QT53__sau-phan-loai.png`
- **QT54** Thêm nút «QA-AUTOTEST Chuyển thử» ở B1 QT_XA, đích B3, rồi Lưu nháp — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST Chuyển thử» → MTTQ xã xử lý. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ s… · `results/quy-trinh/202610051757/evidence/QT54/QT54__luu.png`
- **QT55** Nút «+ Thêm» của danh sách nút chuyển bước hiển thị đúng — Nhãn «+ Thêm chuyển bước». Biểu tượng là ký tự «+» trong chữ. Bấm được=true. Màu trước/sau rê chuột: rgba(0, 0, 0, 0)|rgb(108, 93, 211)|rgb(108, 93, 211) → rgb(108, 93, 211)|rgb(255, 255, 255)|rgb(108, 93, 211). · `results/quy-trinh/202610051757/evidence/QT55/QT55__hover.png`
- **QT57** Thêm 5 dòng nút liên tiếp, mỗi dòng độc lập — Thêm qua popup (UI mới). Ban đầu 1 dòng, sau 5 lần 6. Lỗi thêm: không. Dòng 3: đã sửa qua popup. Cuối: ⋮⋮ QA-AUTOTEST n1 → MTTQ xã tiếp nhận và phân loại | ⋮⋮ QA-AUTOTEST n2 → MTTQ xã tiếp nhận và phân loại | ⋮⋮ QA-AUTOT… · `results/quy-trinh/202610051757/evidence/QT57/QT57__nam-dong.png`
- **QT58** Thêm nút ở bước cuối B4 QT_XA (chỉ có nút trả về bước trước) — Bước B3 «HĐND xã phân loại». Trước: Quay lại phân loại MTTQ→B2 | Xử lý ngay→B3P | Chuyển UBND→B4. Thêm: «QA-AUTOTEST từ B4» → MTTQ xã xử lý. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã… · `results/quy-trinh/202610051757/evidence/QT58/QT58__luu.png`
- **QT59** Thêm nút ở B2 QT_TINH đang có nhiều nút — Bước B2 «Phân loại tại MTTQ tỉnh». Trước: Quay lại Ban dân chủ→B1 | Chuyển HĐND tỉnh→B3 | Trả kết quả→B7M. Thêm: «QA-AUTOTEST B2 thêm» → Tiếp nhận và giao xử lý tại UBND tỉnh. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nh… · `results/quy-trinh/202610051757/evidence/QT59/QT59__luu.png`
- **QT60** Thêm, xoá rồi thêm lại dòng nút: dòng mới về mặc định — Thêm «QA-AUTOTEST tạm» + tích lý do: true. Xoá dòng: true. Mở thêm lại: tên «», lý do=false (mặc định=false). Không lưu. · `results/quy-trinh/202610051757/evidence/QT60/QT60__them-lai.png`
- **QT66** Hai nút mới thêm còn đủ sau Lưu nháp và F5 — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST a» → MTTQ xã tiếp nhận và phân loại; «QA-AUTOTEST b» → MTTQ xã xử lý. Lưu nháp: H… · `results/quy-trinh/202610051757/evidence/QT66/QT66__luu.png`
- **QT67** Xoá dòng ở giữa trong danh sách nút chuyển bước rồi Lưu nháp — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST a» → MTTQ xã tiếp nhận và phân loại; «QA-AUTOTEST b» → MTTQ xã xử lý; «QA-AUTOTES… · `results/quy-trinh/202610051757/evidence/QT67/QT67__luu.png`
- **QT68** Xoá dòng cuối trong danh sách nút chuyển bước rồi Lưu nháp — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST a» → MTTQ xã tiếp nhận và phân loại; «QA-AUTOTEST b» → MTTQ xã xử lý; «QA-AUTOTES… · `results/quy-trinh/202610051757/evidence/QT68/QT68__luu.png`
- **QT72** Ô Nhãn nút của dòng mới để trống, có placeholder hoặc không — UI mới: ô «Tên hiển thị» trong popup. Ban đầu «», placeholder «Nhãn nút trên hồ sơ», sửa được=true. · `results/quy-trinh/202610051757/evidence/QT72/QT72__o-nhan.png`
- **QT73** Nhãn nút tiếng Việt có dấu «QA-AUTOTEST Chuyển HĐND xã» — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST Chuyển HĐND xã» → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông báo «… · `results/quy-trinh/202610051757/evidence/QT73/QT73__luu.png`
- **QT76** Nhãn nút có ký tự đặc biệt và thẻ HTML «<b>đậm</b>» — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST @#$%&'" <b>đậm</b>» → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông b… · `results/quy-trinh/202610051757/evidence/QT76/QT76__luu.png`
- **QT77** Nhãn nút chứa emoji «QA-AUTOTEST Duyệt 😀» — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST Duyệt 😀» → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông báo «Đã lưu… · `results/quy-trinh/202610051757/evidence/QT77/QT77__luu.png`
- **QT79** Đổi bước đích của nút thử từ B3 sang B4 rồi Lưu nháp — Thêm «QA-AUTOTEST đích» → B2P: true. Lần 1 Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Menu «Sửa» mở popup=true, đổi đích → B3. Lần 2 Lưu nháp: HTT… · `results/quy-trinh/202610051757/evidence/QT79/QT79__mo-lai.png`
- **QT83** Tích «Yêu cầu nhập lý do», Lưu nháp, rồi bỏ tích, Lưu nháp — Thêm có tích lý do: true. Lần 1 Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»; server requiresNote=true; mở lại popup Sửa thấy tích=true. Bỏ tích, lần… · `results/quy-trinh/202610051757/evidence/QT83/QT83__da-tich.png`
- **QT85** Click ô «Yêu cầu nhập lý do» để tích rồi bỏ tích — Popup mới. Mặc định false → click true → click lần nữa false. · `results/quy-trinh/202610051757/evidence/QT85/QT85__click.png`
- **QT86** Click vào chữ «Yêu cầu nhập lý do» đổi trạng thái ô — Popup mới. Click chữ nhãn: false → true. · `results/quy-trinh/202610051757/evidence/QT86/QT86__label.png`
- **QT88** Kéo-thả đổi thứ tự hai nút chuyển bước rồi Lưu nháp — Sau kéo trên màn: QA-AUTOTEST thứ 2 → MTTQ xã xử lý | QA-AUTOTEST thứ 1 → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.… · `results/quy-trinh/202610051757/evidence/QT88/QT88__sau-keo.png`
- **QT89** Tắt cờ «Hủy tiếp nhận» ở B1 QT_TINH rồi Lưu nháp — Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn»: cờ Hủy tiếp nhận true → false. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: fal… · `results/quy-trinh/202610051757/evidence/QT89/QT89__luu.png`
- **QT91** Bật cờ «Hủy tiếp nhận» ở B2 QT_TINH (đang tắt) rồi Lưu nháp — Bước B2 «Phân loại tại MTTQ tỉnh»: cờ Hủy tiếp nhận Cho phép hủy hồ sơ tại bướ false → true. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: tr… · `results/quy-trinh/202610051757/evidence/QT91/QT91__luu.png`
- **QT92** Click vào chữ nhãn và bấm Space đổi trạng thái cờ «Hủy tiếp nhận» — Ban đầu true → click chữ «Hủy tiếp nhận» false → focus + Space true. Không lưu. · `results/quy-trinh/202610051757/evidence/QT92/QT92__co-huy.png`
- **QT93** Đổi cờ «Hủy tiếp nhận» rồi F5 khi chưa Lưu nháp — Đã lưu true → đổi false (không lưu) → F5 true → tải mới hoàn toàn true (headless không có Ctrl+F5; dùng tải lại từ about:blank). · `results/quy-trinh/202610051757/evidence/QT93/QT93__sau-tai-lai.png`
- **QT95** Đổi cờ «Công khai hồ sơ» của B4 QT_XA rồi Lưu nháp, sau đó đổi ngược lại — Bước B3: cờ f-action-public A=true. Đổi sang B: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», mở lại false. Đổi về A: Lưu nháp: HTTP 200, thông báo «… · `results/quy-trinh/202610051757/evidence/QT95/QT95__trang-thai-b.png`
- **QT96** Đổi cờ «Phân loại hồ sơ» của B1 QT_XA rồi Lưu nháp, sau đó đổi ngược lại — Bước B1: cờ f-action-classify A=true. Đổi sang B: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», mở lại false. Đổi về A: Lưu nháp: HTTP 200, thông báo… · `results/quy-trinh/202610051757/evidence/QT96/QT96__trang-thai-b.png`
- **QT99** Bật «Cho phép chuyển quy trình» từ trạng thái tắt ở B4 QT_XA, đích QT_TINH/B1, «Có lý do», rồi Lưu nháp — Bước B2P «MTTQ xã xử lý» (B4 đang bật nên dùng bước khác). Bật cờ false→true; popup quy trình đích: QT_HUY, QT_TINH; ô «Có lý do» có; popup đóng. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng b… · `results/quy-trinh/202610051757/evidence/QT99/QT99__luu.png`
- **QT100** Bước B4 QT_XA mặc định không có chuyển quy trình — Cờ «Cho phép chuyển quy trình (Move)»: B1 Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn: bật · B2 MTTQ xã tiếp nhận và phân loại: bật · B3 MTTQ xã xử lý: tắt · B4 HĐND xã phân loại: bật ·… · `results/quy-trinh/202610051757/evidence/QT100/QT100__chuyen-qt.png`
- **QT104** Tích «Áp dụng SLA» kèm số ngày 5, cảnh báo 2, Lưu nháp; rồi bỏ tích, Lưu nháp — Bước B2P. Tích 5/2: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»; mở lại tích=true, 5/2. Bỏ tích: Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ … · `results/quy-trinh/202610051757/evidence/QT104/QT104__da-tich.png`
- **QT105** Ô «Áp dụng SLA cho bước này» và hai ô số hiển thị đúng trạng thái đang cấu hình — QT_XA: B1: không áp dụng · B2: không áp dụng · B3: không áp dụng · B4: không áp dụng · B5: không áp dụng · B6: không áp dụng · B7: không áp dụng · B8: không áp dụng · B9: không áp dụng · B10: không áp dụng · B11: không á… · `results/quy-trinh/202610051757/evidence/QT105/QT105__sla.png`
- **QT108** Nhập Số ngày SLA = 5 cho B2 QT_XA rồi Lưu nháp — Tiên quyết «B2 đang tích Áp dụng SLA» chưa có trên UAT (QT105) nên tích trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5"} → ô nhận {"days":"5"}. Lưu nháp: HTTP 200, thông báo «Đã l… · `results/quy-trinh/202610051757/evidence/QT108/QT108__luu.png`
- **QT111** Nhập Số ngày SLA âm −1 — Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"-1"} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: a… · `results/quy-trinh/202610051757/evidence/QT111/QT111__luu.png`
- **QT112** Nhập chữ «abc» vào Số ngày SLA — Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"abc"} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: … · `results/quy-trinh/202610051757/evidence/QT112/QT112__luu.png`
- **QT113** Nhập ký tự đặc biệt «@#$%» vào Số ngày SLA — Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"@#$%"} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server:… · `results/quy-trinh/202610051757/evidence/QT113/QT113__luu.png`
- **QT118** Nhập Số ngày SLA 2147483648 vượt giới hạn số nguyên 32 bit — Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"2147483648"} → ô nhận {"days":"2147483648"}. Lưu nháp: HTTP 400, thông báo «Yêu cầu của bạn không hợp lệ! Các lỗi sau đây đã được phát hiện trong quá trìn… · `results/quy-trinh/202610051757/evidence/QT118/QT118__luu.png`
- **QT119** Nhập Số ngày SLA rất lớn 999999999999 — Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"999999999999"} → ô nhận {"days":"999999999999"}. Lưu nháp: HTTP 400, thông báo «Yêu cầu của bạn không hợp lệ! Các lỗi sau đây đã được phát hiện trong quá … · `results/quy-trinh/202610051757/evidence/QT119/QT119__luu.png`
- **QT121** Số ngày SLA 5, Cảnh báo trước 2 rồi Lưu nháp — Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"2"} → ô nhận {"days":"5","warn":"2"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nhá… · `results/quy-trinh/202610051757/evidence/QT121/QT121__luu.png`
- **QT124** Cảnh báo trước âm −1 — Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"-1"} → ô nhận {"days":"5","warn":"0"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nh… · `results/quy-trinh/202610051757/evidence/QT124/QT124__luu.png`
- **QT125** Nhập chữ «abc» vào Cảnh báo trước — Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"abc"} → ô nhận {"days":"5","warn":"0"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản n… · `results/quy-trinh/202610051757/evidence/QT125/QT125__luu.png`
- **QT132** Sửa một ô rồi Lưu nháp: thông báo thành công và danh sách có nhãn bản nháp — Bước 4 «HĐND xã phân loại». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»; sau khi lưu ở /admin/WorkflowConfig/Edit/QT_XA. Danh sách: nháp v1.1 → v1.1… · `results/quy-trinh/202610051757/evidence/QT132/QT132__sau-luu.png`
- **QT133** Bản nháp còn nguyên sau khi đăng xuất rồi đăng nhập lại — Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Đăng xuất (đã ra=true), đăng nhập lại=true. Bước 4 «QA-AUTOTEST vòng đời»; nhãn nháp v1.1. · `results/quy-trinh/202610051757/evidence/QT133/QT133__luu.png`
- **QT135** Bấm Back của trình duyệt sau khi Lưu nháp không gửi lại yêu cầu lưu — Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Back rồi Forward: request lưu mới 0, hộp thoại không. Nhãn nháp v1.1 → v1.1. · `results/quy-trinh/202610051757/evidence/QT135/QT135__back-forward.png`
- **QT136** Bấm Lưu nháp khi không đổi gì — Không sửa gì. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Nhãn nháp v1.1 → v1.1 (tăng số=false). · `results/quy-trinh/202610051757/evidence/QT136/QT136__luu-khong-doi.png`
- **QT159** Super admin vào màn cấu hình thấy nút Lưu nháp và Xuất bản — Lưu nháp: hiện=true, khoá=false · Xuất bản QT: hiện=true, khoá=false. Không bấm. · `results/quy-trinh/202610051757/evidence/QT159/QT159__nut.png`
- **QT160** Chưa đăng nhập mở /admin/WorkflowConfig bị chuyển về đăng nhập — Danh sách → /admin/Account/Login?ReturnUrl=%2Fadmin%2FWorkflowConfig. Cấu hình → /admin/Account/Login?ReturnUrl=%2Fadmin%2FWorkflowConfig%2FEdit%2FQT_TINH. Thấy dòng QT=0, thấy bước=0. · `results/quy-trinh/202610051757/evidence/QT160/QT160__danh-sach.png`

## Không chạy theo phạm vi (22)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): QT140, QT142, QT143, QT144, QT145, QT149, QT150, QT151, QT152, QT153, QT154, QT155, QT157
- Lane security (Not test): QT28, QT29, QT78, QT82, QT120, QT156, QT167, QT168, QT170

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 78 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT14 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT19 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT21 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT22 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT23 | QT_TINH | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT24 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT26 | QT_TINH | 5 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT27 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT31 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT32 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT37 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT38 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT39 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT40 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT44 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT47 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT50 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT52 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT54 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT58 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT59 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT66 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT67 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT68 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT73 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT76 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT77 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT79 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT83 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT88 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT89 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT91 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT95 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT96 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT99 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT104 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT108 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT111 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT112 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT113 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT115 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT118 | QT_XA | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT119 | QT_XA | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT121 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT124 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT125 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT132 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT133 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT134 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT135 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT136 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT139 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT169 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT16 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT17 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT18 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT25 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT42 | QT_TINH | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT43 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT71 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT74 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT75 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT81 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT98 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT101 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT102 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT110 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT114 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT116 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT117 | QT_XA | 3 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT123 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT126 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT127 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT128 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT129 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT130 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT131 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT138 | QT_XA | 2 | v1.1 → v1.1 | đã khôi phục | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_TINH, QT_XA; 155 lần PUT).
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
