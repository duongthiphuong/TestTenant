# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-13T06:52:05.254Z → 2026-10-13T07:13:13.237Z

- Run ID: 202610131352 | Môi trường: stag
- Tiến độ: 8 case · PASS 1 · FAIL 6 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_KL_28 — chu_tri sửa kết luận → lưu → nội dung mới, còn sau F5
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ô sửa điền sẵn = «»; request: POST 200; hiện nội dung mới = true; sau F5 còn bản mới = true; còn bản cũ riêng = true.
- Bằng chứng: evidence/HKG_KL_28/HKG_KL_28__buoc-sua.png · evidence/HKG_KL_28/HKG_KL_28__sau-sua.png
- Dọn: QA-AUTOTEST KL_28 202610131352…: xóa 2; còn 0 dòng

### HKG_KL_29 — Sửa, xóa trống → lưu bị chặn, giữ nội dung cũ
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request ghi: không có; toast «»; nội dung cũ còn = false.
- Bằng chứng: evidence/HKG_KL_29/HKG_KL_29__sau-gui-trong.png
- Dọn: QA-AUTOTEST KL_29 202610131352…: không có; còn 0 dòng

### HKG_KL_33 — chu_tri xóa kết luận → dòng mất, F5 không còn; đối chứng còn
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Xóa KL1: đã xóa; mất ngay = true; sau F5 còn KL1 = 0; KL2 (đối chứng) còn = false.
- Bằng chứng: evidence/HKG_KL_33/HKG_KL_33__sau-xoa.png
- Dọn: QA-AUTOTEST KL_33 202610131352…: không có; còn 0 dòng

### HKG_KL_35 — Sau khi chu_tri xóa, thanh_vien không còn thấy kết luận
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: thanh_vien thấy trước xóa: KL1=false, KL2=false; sau xóa (tải lại phòng): KL1=false, KL2=true.
- Bằng chứng: evidence/HKG_KL_35/HKG_KL_35__thanh_vien-sau-xoa.png
- Dọn: QA-AUTOTEST KL_35 202610131352…: xóa 1; còn 0 dòng

### HKG_KL_12 — Chọn Nội dung = ND1 rồi tạo → kết luận thuộc ND1
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chọn ND1 được = false; select hiện ND1 = false; request: ; nhóm chứa dòng: «QA-AUTOTEST KL_12 202610131352 ND1». [Ghi nhận hiển thị khi chọn lại phiên: xem ảnh.]
- Bằng chứng: evidence/HKG_KL_12/HKG_KL_12__sau-tao-nd1.png
- Dọn: QA-AUTOTEST KL_12 202610131352…: xóa 2; còn 0 dòng

### HKG_KL_50 — Chọn Nội dung = ND1 → chỉ kết luận của ND1
- Priority: P1 · nhãn: Potential Failure — chưa phân loại (có thể Requirement Unclear: select Nội dung có lọc danh sách không?)
- Thực tế: Sau chọn ND1: kết luận ND1 hiện = true; kết luận ND2 hiện = true. (Nếu select «Nội dung» chỉ dùng để tạo chứ không lọc danh sách thì đây là Spec mismatch — QA quyết.)
- Bằng chứng: evidence/HKG_KL_50/HKG_KL_50__chon-nd1.png
- Dọn: QA-AUTOTEST KL_50 202610131352…: xóa 2; còn 0 dòng

## BLOCKED
### HKG_KL_39 — Tìm KẾT LUẬN ALPHA / kết luận alpha → cùng kết quả
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: QA-AUTOTEST KL_39 202610131352…: không có; còn 0 dòng

## PASS
### HKG_KL_38 — Tìm «ngân sách» → chỉ kết luận chứa từ khóa
- Priority: P1
- Thực tế: Tìm «ngân sách»: Alpha(ngân sách) hiện = true; Beta(nhân sự) hiện = false.
- Bằng chứng: evidence/HKG_KL_38/HKG_KL_38__ket-qua-tim.png
- Dọn: QA-AUTOTEST KL_38 202610131352…: xóa 3; còn 0 dòng
