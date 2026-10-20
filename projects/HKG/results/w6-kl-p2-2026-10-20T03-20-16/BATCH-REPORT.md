# Báo cáo kiểm thử — HKG wave 6 (w6-kl-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien
- Thời điểm: 2026-10-20T03:20:16.130Z → 2026-10-20T03:25:50.257Z

- Run ID: 202610201020 | Môi trường: stag
- Tiến độ: 3 case · PASS 2 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu  ·  Vệ sinh dữ liệu: SẠCH

- Dọn phiên chung (A+B): phiên 7f69243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 202610201020» sau dọn (đọc lại OData) · phiên 7f69243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST KLP2 B 202610201020» sau dọn (đọc lại OData)
- Không thấy phản hồi 5xx nào.

## FAIL
### HKG_KL_26 — Bấm lưu 2 lần nhanh → chỉ 1 kết luận
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Request ghi: POST 200,POST 200; số dòng ngay sau = 2; sau F5 = 2.
- Bằng chứng: evidence/HKG_KL_26/HKG_KL_26__sau-bam.png
- Dọn: QA-AUTOTEST KL_26 202610201020…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)

## PASS
### HKG_KL_15 — Có dấu + không dấu → hiện đúng nguyên văn
- Priority: P2
- Thực tế: Request POST 200; hiện = «QA-AUTOTEST KL_15 202610201020 Kết luận phiên họp — ket luan»; sau F5 = «QA-AUTOTEST KL_15 202610201020 Kết luận phiên họp — ket luan».
- Bằng chứng: evidence/HKG_KL_15/HKG_KL_15__sau-tao.png
- Dọn: QA-AUTOTEST KL_15 202610201020…: xóa 1 lần; còn 0 dòng (đọc lại sau dọn)

### HKG_KL_21 — Nội dung trùng → vẫn tạo, 2 dòng giống nhau
- Priority: P2
- Thực tế: Request lần 1: POST 200; lần 2: POST 200 (toast «»); số dòng giống hệt = 2.
- Bằng chứng: evidence/HKG_KL_21/HKG_KL_21__hai-dong.png
- Dọn: QA-AUTOTEST KL_21 202610201020…: xóa 2 lần; còn 0 dòng (đọc lại sau dọn)
