# Báo cáo kiểm thử — HKG wave 6 (w6-kl)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-13T06:15:57.018Z → 2026-10-13T06:24:21.174Z

- Run ID: 202610131315 | Môi trường: stag
- Tiến độ: 4 case · PASS 1 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 2
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, chu_tri đăng nhập (/admin)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_KL_03 — thanh_vien trong phòng Đang diễn ra thấy kết luận chu_tri và ô tìm; không có Tạo/sửa/xóa
- Priority: P0 · nhãn: Potential Failure — chưa phân loại
- Thực tế: thanh_vien: thấy kết luận của chu_tri = ["QA-AUTOTEST KL_03 202610131315 KL1"]; ô «Tìm kiếm kết luận» = true; nút/ô bị cấm đang hiện = icon form. Toast khi mở tab: «». 
- Bằng chứng: evidence/HKG_KL_03/HKG_KL_03__man-cho-sau-xac-nhan.png · evidence/HKG_KL_03/HKG_KL_03__buoc3-sau-bat-dau.png · evidence/HKG_KL_03/HKG_KL_03__buoc4-tab-ket-luan.png · evidence/HKG_KL_03/HKG_KL_03__buoc4-sau-tao.png · evidence/HKG_KL_03/HKG_KL_03__buoc5-thanh_vien-phong.png · evidence/HKG_KL_03/HKG_KL_03__buoc5-thanh_vien-ket-luan.png
- Dọn: kết thúc phiên · phiên 1846243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_KL_03 202610131315» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_KL_93 — [security] thanh_vien phát lại request Tạo kết luận bằng token của mình → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

### HKG_KL_95 — [security] thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy.

## PASS
### HKG_KL_11 — chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách và còn sau F5
- Priority: P0
- Thực tế: Phiên «Công bố»=status=4. Tab «Kết luận» mở (toast khi mở: «»). Nút cạnh ô nhập: ["Tạo kết luận"]. Sau lưu: toast «»; request ghi: POST /api/meeting-conclusion 200; dòng ở danh sách = ["QA-AUTOTEST KL_11 202610131315 KL1"]. Sau F5 còn = ["QA-AUTOTEST KL_11 202610131315 KL1"]. [Q-HKG-206: chép nguyên văn kết quả tạo khi phiên còn Công bố, không chấm vế này.]
- Bằng chứng: evidence/HKG_KL_11/HKG_KL_11__man-cho-sau-xac-nhan.png · evidence/HKG_KL_11/HKG_KL_11__buoc2-phong.png · evidence/HKG_KL_11/HKG_KL_11__buoc2-tab-ket-luan.png · evidence/HKG_KL_11/HKG_KL_11__buoc3-sau-tao.png · evidence/HKG_KL_11/HKG_KL_11__buoc5-sau-F5.png
- Dọn: phiên 1446243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_KL_11 202610131315» sau dọn (đọc lại OData)
