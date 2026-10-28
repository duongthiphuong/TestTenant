# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 32ffb85 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-26T10:15:00.236Z → 2026-10-26T10:19:25.333Z

- Run ID: 202610261715 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên e189243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 202610261715» sau dọn (đọc lại OData) · phiên e189243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 B 202610261715» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx nào.

## PASS
### HKG_KL_15 — Có dấu + không dấu → hiện đúng nguyên văn
- Priority: P2
- Thực tế: Request POST 200; hiện = «QA-AUTOTEST KL_15 202610261715 Kết luận phiên họp — ket luan»; sau F5 = «QA-AUTOTEST KL_15 202610261715 Kết luận phiên họp — ket luan».
- Bằng chứng: evidence/HKG_KL_15/HKG_KL_15__sau-tao.png
- Dọn: QA-AUTOTEST KL_15 202610261715…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)
