# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 32ffb85 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-26T10:28:37.510Z → 2026-10-26T10:33:03.458Z

- Run ID: 202610261728 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên ee89243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 202610261728» sau dọn (đọc lại OData) · phiên ee89243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 B 202610261728» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx nào.

## PASS
### HKG_KL_26 — Bấm lưu 2 lần nhanh → chỉ 1 kết luận
- Priority: P2
- Thực tế: Request ghi: POST 200; số dòng ngay sau = 1; sau F5 = 1.
- Bằng chứng: evidence/HKG_KL_26/HKG_KL_26__sau-bam.png
- Dọn: QA-AUTOTEST KL_26 202610261728…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)
