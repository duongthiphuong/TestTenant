# Báo cáo kiểm thử — HKG wave 6 (w6-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T14:56:13.280Z → 2026-10-12T15:00:03.487Z

- Run ID: 202610122156 | Môi trường: stag
- Tiến độ: 4 case · PASS 1 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — id 4 alias, phiên mẫu, 10 dòng phiên, 10 nút Sửa  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_51 — Tải lên .docx → «File chờ xác nhận (1)» → Xác nhận → dòng mới; Lưu phiên → còn
- Priority: P0 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Khối chờ: «» (icon Xem/Tải xuống/Xóa = false). Dòng bảng sau Xác nhận: «QA-AUTOTEST HKG_GME_51 202610122156 GM.docx». Toast Lưu: «Cập nhật phiên họp thành công». Request: POST MeetingInvitations/UploadFileTemp 200. Mở lại còn dòng = true.
- Bằng chứng: evidence/HKG_GME_51/HKG_GME_51__buoc3-file-cho-xac-nhan.png · evidence/HKG_GME_51/HKG_GME_51__buoc4-dong-giay-moi.png · evidence/HKG_GME_51/HKG_GME_51__buoc5-sau-luu.png · evidence/HKG_GME_51/HKG_GME_51__buoc6-mo-lai.png
- Dọn: phiên ca42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_51 202610122156» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_28 — Soạn giấy mời → «Lưu» → nhập tên → dòng mới; Lưu phiên → mở lại còn
- Priority: P0 · blockedCause: TOOL
- Thực tế: Sau «Lưu» ở trình soạn không thấy popup «Thông tin giấy mời». (không thấy popup Thông tin giấy mời)
- Bằng chứng: evidence/HKG_GME_28/HKG_GME_28__buoc3-trinh-soan.png · evidence/HKG_GME_28/HKG_GME_28__buoc4-da-go.png
- Dọn: phiên cb42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_28 202610122156» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_145 — [security] thanh_vien phát lại request Lưu phiên (xóa giấy mời) trên phiên không có quyền sửa
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy, không hỏi vòng vo.

## PASS
### HKG_GME_03 — thanh_vien ở màn chờ chỉ có «Xem giấy mời» · «Tải giấy mời», không sửa / xóa
- Priority: P0
- Thực tế: Lưu giấy mời: «Cập nhật phiên họp thành công». Màn chờ thanh_vien: có mục «Giấy mời» = true; «Xem giấy mời» = true; «Tải giấy mời» = true; nút sửa/xóa/tạo/tải lên = không có. Nút hiện: Trang chủ | Phiên họp | Lịch họp cá nhân | Thư viện tài liệu | Tải ứng dụng | Đăng xuất | Đóng menu | Thông báo | Previous | Next | 11 - 17 Tháng 10 2026 | Today | Day | Week.
- Bằng chứng: evidence/HKG_GME_03/HKG_GME_03__buoc2-man-cho-thanh_vien.png
- Dọn: phiên cc42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_03 202610122156» sau dọn (đọc lại OData)
