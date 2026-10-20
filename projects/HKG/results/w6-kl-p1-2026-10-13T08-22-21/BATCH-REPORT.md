> Cảnh báo E-04 · QA578-INVALIDATED: HKG_KL_50, HKG_KL_53 bị hủy kết luận FAIL do lỗi dụng cụ. Không trích FAIL hoặc tổng cũ có chứa các case này. Giữ nội dung dưới làm lịch sử; kết quả đo mới tại results/recheck-qa578-2026-10-20T08-57-20/BATCH-REPORT.md. Các case khác không bị hủy bởi cảnh báo này.

# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T08:22:21.727Z → 2026-10-13T08:38:12.010Z

- Run ID: 202610131522 | Môi trường: stag
- Tiến độ: 28 case · PASS 11 · FAIL 5 · BLOCKED 4 · INVALIDATED 0 · NOT-RUN 8
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 202610131522» sau dọn (đọc lại OData) · phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 B 202610131522» sau dọn (đọc lại OData)

## FAIL
### HKG_KL_28 — chu_tri sửa kết luận → lưu → nội dung mới, còn sau F5
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ô sửa điền sẵn = «»; request: POST 200; hiện nội dung mới = true; sau F5 còn bản mới = true; còn bản cũ riêng = true.
- Bằng chứng: evidence/HKG_KL_28/HKG_KL_28__buoc-sua.png · evidence/HKG_KL_28/HKG_KL_28__sau-sua.png
- Dọn: QA-AUTOTEST KL_28 202610131522…: xóa 3; còn 0 dòng

### HKG_KL_29 — Sửa, xóa trống → lưu bị chặn, giữ nội dung cũ
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request ghi: không có; toast «»; nội dung cũ còn = false.
- Bằng chứng: evidence/HKG_KL_29/HKG_KL_29__sau-gui-trong.png
- Dọn: QA-AUTOTEST KL_29 202610131522…: không có; còn 0 dòng

### HKG_KL_50 — Chọn Nội dung = ND1 → chỉ kết luận của ND1
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không?)
- Thực tế: Sau chọn ND1: kết luận ND1 hiện = true; kết luận ND2 hiện = true. (Nếu select «Nội dung» chỉ dùng để tạo chứ không lọc danh sách thì đây là Spec mismatch — QA quyết.)
- Bằng chứng: evidence/HKG_KL_50/HKG_KL_50__chon-nd1.png
- Dọn: QA-AUTOTEST KL_50 202610131522…: xóa 2; còn 0 dòng

### HKG_KL_53 — Chọn ND1 + từ khóa Alpha → chỉ kết luận ND1 chứa từ khóa
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (có thể Requirement Unclear như KL_50)
- Thực tế: ND1+Alpha: ND1 Alpha=true, ND1 Beta=false, ND2 Alpha=true.
- Bằng chứng: evidence/HKG_KL_53/HKG_KL_53__nd1-alpha.png
- Dọn: QA-AUTOTEST KL_53 202610131522…: xóa 3; còn 0 dòng

### HKG_KL_98 — thu_ky sửa và xóa kết luận của chính mình
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Sửa thành công = true; xóa = đã xóa; sau F5 còn TK sửa/TK1 = 0; dòng đối chứng còn = false.
- Bằng chứng: evidence/HKG_KL_98/HKG_KL_98__sau-F5.png
- Dọn: QA-AUTOTEST KL_98 202610131522…: xóa 2; còn 0 dòng

## BLOCKED
### HKG_KL_56 — Văn bản kết luận
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Khảo sát: select biểu mẫu văn bản = «Chọn biểu mẫu văn bản kết luận»; bấm nút «Tạo văn bản kết luận» → QA-AUTOTEST KLP1 202610131522 13/10/2026 08:25 - 16:54 07:12:23 Đang diễn ra QA-AUTOTEST ND2 KLP1 Kết luận Chọn biểu mẫu văn bản kết luận QA-AUTOTEST KLP1 202610131522 QA-AUTOTEST KL_29 202610131522 KL1 Nội dung: QA-AUTO. Popup mở nhưng luồng soạn/lưu/đặt tên văn bản chưa được dựng trong runner (chưa quan sát) — cần khảo sát thêm.
- Bằng chứng: evidence/KL_56/KL_56__popup-van-ban.png
- Dọn: xem Dọn chung: phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 202610131522» sau dọn (đọc lại OData) 

### HKG_KL_57 — Văn bản kết luận
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Khảo sát: select biểu mẫu văn bản = «Chọn biểu mẫu văn bản kết luận»; bấm nút «Tạo văn bản kết luận» → QA-AUTOTEST KLP1 202610131522 13/10/2026 08:25 - 16:54 07:12:23 Đang diễn ra QA-AUTOTEST ND2 KLP1 Kết luận Chọn biểu mẫu văn bản kết luận QA-AUTOTEST KLP1 202610131522 QA-AUTOTEST KL_29 202610131522 KL1 Nội dung: QA-AUTO. Popup mở nhưng luồng soạn/lưu/đặt tên văn bản chưa được dựng trong runner (chưa quan sát) — cần khảo sát thêm.
- Bằng chứng: evidence/KL_56/KL_56__popup-van-ban.png
- Dọn: xem Dọn chung: phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 202610131522» sau dọn (đọc lại OData) 

### HKG_KL_65 — Văn bản kết luận
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Khảo sát: select biểu mẫu văn bản = «Chọn biểu mẫu văn bản kết luận»; bấm nút «Tạo văn bản kết luận» → QA-AUTOTEST KLP1 202610131522 13/10/2026 08:25 - 16:54 07:12:23 Đang diễn ra QA-AUTOTEST ND2 KLP1 Kết luận Chọn biểu mẫu văn bản kết luận QA-AUTOTEST KLP1 202610131522 QA-AUTOTEST KL_29 202610131522 KL1 Nội dung: QA-AUTO. Popup mở nhưng luồng soạn/lưu/đặt tên văn bản chưa được dựng trong runner (chưa quan sát) — cần khảo sát thêm.
- Bằng chứng: evidence/KL_56/KL_56__popup-van-ban.png
- Dọn: xem Dọn chung: phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 202610131522» sau dọn (đọc lại OData) 

### HKG_KL_70 — Văn bản kết luận
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Khảo sát: select biểu mẫu văn bản = «Chọn biểu mẫu văn bản kết luận»; bấm nút «Tạo văn bản kết luận» → QA-AUTOTEST KLP1 202610131522 13/10/2026 08:25 - 16:54 07:12:23 Đang diễn ra QA-AUTOTEST ND2 KLP1 Kết luận Chọn biểu mẫu văn bản kết luận QA-AUTOTEST KLP1 202610131522 QA-AUTOTEST KL_29 202610131522 KL1 Nội dung: QA-AUTO. Popup mở nhưng luồng soạn/lưu/đặt tên văn bản chưa được dựng trong runner (chưa quan sát) — cần khảo sát thêm.
- Bằng chứng: evidence/KL_56/KL_56__popup-van-ban.png
- Dọn: xem Dọn chung: phiên 8846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP1 202610131522» sau dọn (đọc lại OData) 

## NOT-RUN
### HKG_KL_04 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (ho_tro xem kết luận?)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_09 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (toast «Không thể tải danh sách biểu mẫu»)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_13 — (TC dính câu hỏi chưa chốt)
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG (lưu kết luận trống)] — K-01, chưa chấm; chưa thao tác UI.

### HKG_KL_90 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_92 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_94 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_96 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_KL_102 — [security]
- Priority: P1 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này.

## PASS
### HKG_KL_01 — chu_tri: tab «Kết luận» đủ nút/ô theo spec
- Priority: P1
- Thực tế: Control thấy (UI 13/10: «Lọc kết luận» và «Tạo văn bản kết luận» là nút icon, không chữ): {"Lọc kết luận":true,"Tạo văn bản kết luận":true,"Tạo kết luận":true,"Chọn biểu mẫu văn bản kết luận":true,"Tìm kiếm kết luận":true,"Nhập kết luận...":true,"Nội dung:":true}.
- Bằng chứng: evidence/HKG_KL_01/HKG_KL_01__tab-ket-luan.png
- Dọn: QA-AUTOTEST KL_01 202610131522…: không có; còn 0 dòng

### HKG_KL_14 — 5 khoảng trắng → bị chặn như trống
- Priority: P1
- Thực tế: Nút gửi disabled = true; toast «»; request ghi: không có; dòng mới chứa khoảng trắng: không kiểm được bằng chữ (không có chữ) — dựa vào request.
- Bằng chứng: evidence/HKG_KL_14/HKG_KL_14__sau-gui.png
- Dọn: QA-AUTOTEST KL_14 202610131522…: không có; còn 0 dòng

### HKG_KL_18 — Thẻ HTML hiện nguyên văn, không in đậm
- Priority: P1
- Thực tế: Dòng hiển thị: «QA-AUTOTEST KL_18 202610131522 <b>đậm</b> <i>nghiêng</i>»; có thẻ b/i thật trong DOM = false; request: POST 200.
- Bằng chứng: evidence/HKG_KL_18/HKG_KL_18__sau-tao.png
- Dọn: QA-AUTOTEST KL_18 202610131522…: xóa 1; còn 0 dòng

### HKG_KL_33 — chu_tri xóa kết luận → dòng mất, F5 không còn; đối chứng còn
- Priority: P1
- Thực tế: Xóa KL1: đã xóa; mất ngay = true; sau F5 còn KL1 = 0; KL2 (đối chứng) còn = true.
- Bằng chứng: evidence/HKG_KL_33/HKG_KL_33__sau-xoa.png
- Dọn: QA-AUTOTEST KL_33 202610131522…: xóa 1; còn 0 dòng

### HKG_KL_35 — Sau khi chu_tri xóa, thanh_vien không còn thấy kết luận
- Priority: P1
- Thực tế: thanh_vien thấy trước xóa: KL1=true, KL2=true; sau xóa (tải lại phòng): KL1=false, KL2=true.
- Bằng chứng: evidence/HKG_KL_35/HKG_KL_35__thanh_vien-sau-xoa.png
- Dọn: QA-AUTOTEST KL_35 202610131522…: xóa 1; còn 0 dòng

### HKG_KL_38 — Tìm «ngân sách» → chỉ kết luận chứa từ khóa
- Priority: P1
- Thực tế: Tìm «ngân sách»: Alpha(ngân sách) hiện = true; Beta(nhân sự) hiện = false.
- Bằng chứng: evidence/HKG_KL_38/HKG_KL_38__ket-qua-tim.png
- Dọn: QA-AUTOTEST KL_38 202610131522…: xóa 2; còn 0 dòng

### HKG_KL_39 — Tìm KẾT LUẬN ALPHA / kết luận alpha → cùng kết quả
- Priority: P1
- Thực tế: Tìm HOA: true; tìm thường: true.
- Bằng chứng: evidence/HKG_KL_39/HKG_KL_39__tim-hoa.png
- Dọn: QA-AUTOTEST KL_39 202610131522…: xóa 1; còn 0 dòng

### HKG_KL_12 — Chọn Nội dung = ND1 rồi tạo → kết luận thuộc ND1
- Priority: P1
- Thực tế: Chọn ND1 được = true; select hiện ND1 = true; request: POST 200; nhóm chứa dòng: «QA-AUTOTEST KL_12 202610131522 ND1». [Ghi nhận hiển thị khi chọn lại phiên: xem ảnh.]
- Bằng chứng: evidence/HKG_KL_12/HKG_KL_12__sau-tao-nd1.png
- Dọn: QA-AUTOTEST KL_12 202610131522…: xóa 1; còn 0 dòng

### HKG_KL_88 — Đang diễn ra: chu_tri tạo kết luận → thanh_vien thấy
- Priority: P1
- Thực tế: thanh_vien thấy «Chạy 1» = true; «Chạy 2» tự cập nhật không tải lại = true; sau tải lại = true.
- Bằng chứng: evidence/HKG_KL_88/HKG_KL_88__thanh_vien.png
- Dọn: QA-AUTOTEST KL_88 202610131522…: xóa 2; còn 0 dòng

### HKG_KL_02 — thu_ky vào phòng: tạo được kết luận
- Priority: P1
- Thực tế: Ô nhập hiện = true; dòng TK1 hiện = true; request: POST 200; thấy «Tạo văn bản kết luận» = false. (thu_ky dọn 1)
- Bằng chứng: evidence/HKG_KL_02/HKG_KL_02__thu_ky.png
- Dọn: QA-AUTOTEST KL_02 202610131522…: không có; còn 0 dòng

### HKG_KL_97 — Kết luận tạo ở phiên A không hiện ở phiên B
- Priority: P1
- Thực tế: A1 hiện ở phiên A = true; hiện ở phòng phiên B = false.
- Bằng chứng: evidence/HKG_KL_97/HKG_KL_97__phong-B.png
- Dọn: QA-AUTOTEST KL_97 202610131522…: xóa 1; còn 0 dòng
