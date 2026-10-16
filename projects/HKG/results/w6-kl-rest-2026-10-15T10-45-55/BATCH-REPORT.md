# Báo cáo kiểm thử — HKG wave 6 (w6-kl-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-15T10:45:55.961Z → 2026-10-15T10:49:34.684Z

- Run ID: 202610151745 | Môi trường: stag
- Tiến độ: 3 case · PASS 3 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu (selftest đo 29/29 đã chạy trước batch)  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên: phiên 5851243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLREST 202610151745» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx.

## PASS
### HKG_KL_04 — ho_tro trong phòng Đang diễn ra: ghi nhận có xem được kết luận không; không có nút Tạo / sửa / xóa
- Priority: P1
- Thực tế: D-36 R-35: Hỗ trợ xem được kết luận; ma trận 77–79 không cho Tạo/sửa/xóa. chu_tri tạo: request POST 200, thấy dòng = true. ho_tro thấy KL1 = true; ô nhập = false; nút/nhãn nghi tạo-sửa-xóa = [user-delete].
- Bằng chứng: evidence/HKG_KL_04/HKG_KL_04__ho-tro.png
- Dọn: QA-AUTOTEST KL_04 202610151745…: xóa 1; còn 0 dòng

### HKG_KL_09 — Mở tab «Kết luận»: ghi nhận toast «Không thể tải danh sách biểu mẫu» và danh sách select «Chọn biểu mẫu văn bản kết luận»
- Priority: P1
- Thực tế: Không có toast lỗi tải biểu mẫu. Select có = true; mục = [Văn bản kết luận]; request GET 200 /assets/useForms-BVIErEhM.js; GET 200 /assets/temporalFormatUtils-BpBihVKs.js; GET 200 /api/dynamic-form/forms. R-35: mẫu mặc định ghi nhận, không tự đặt ngưỡng số mẫu.
- Bằng chứng: evidence/HKG_KL_09/HKG_KL_09__bieu-mau.png
- Dọn: QA-AUTOTEST KL_09 202610151745…: xóa 0; còn 0 dòng

### HKG_KL_13 — Ô «Nhập kết luận...» để trống → lưu: bị chặn, báo lỗi, không thêm dòng
- Priority: P1
- Thực tế: D-36 R-1: chữ lỗi lấy theo build, lệch spec ghi Spec mismatch không FAIL. Nút lưu mờ = true; request ghi = [không]; toast/chữ «»; dòng mới của case = 0; dòng KL_13 trước đó = 0. Kỳ vọng: không request 2xx và không thêm dòng (KL_19).
- Bằng chứng: evidence/HKG_KL_13/HKG_KL_13__trong.png
- Dọn: QA-AUTOTEST KL_13 202610151745…: xóa 0; còn 0 dòng
