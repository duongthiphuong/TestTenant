# Báo cáo kiểm thử — HKG wave 6 (w6-kl-confirm)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-20T05:02:55.092Z → 2026-10-20T05:08:50.727Z

- Run ID: 202610201202 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên dd69243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 202610201202» sau dọn (đọc lại OData) · phiên dd69243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 B 202610201202» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx nào.

## PASS
### HKG_KL_36 — thu_ky xóa kết luận do chu_tri tạo
- Priority: P2
- Thực tế: thu_ky thấy dòng CT = true; nút trên dòng = [Sửa,edit,Xóa,delete]; thu_ky xóa: đã xóa; toast «»; chu_tri sau F5: dòng CT còn = false, dòng đã sửa = false; không 5xx. [PENDING Q-HKG-208 — chỉ ghi nhận, chưa chấm]: thu_ky có/không được sửa-xóa kết luận của chu_tri (kết quả ở trên)
- Bằng chứng: evidence/HKG_KL_36/HKG_KL_36__thu_ky.png
- Dọn: QA-AUTOTEST KL_36 202610201202…: không có; còn 0 dòng (đọc lại sau dọn)
