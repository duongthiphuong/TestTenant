# Báo cáo kiểm thử — HKG wave 6 (w6-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T15:08:54.035Z → 2026-10-12T15:11:25.309Z

- Run ID: 202610122208 | Môi trường: stag
- Tiến độ: 3 case · PASS 0 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — id 4 alias, phiên mẫu, 10 dòng phiên, 10 nút Sửa  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_51 — Tải lên .docx → «File chờ xác nhận (1)» → Xác nhận → dòng mới; Lưu phiên → còn
- Priority: P0 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Khối chờ: «KHÔNG KHỚP: Thêm giấy mời Kéo file từ máy vào. Xem giấy mời hoặc Xác nhận sẽ tải lên máy chủ một lần. Kéo file vào đây hoặc bấm để c» (icon Xem/Tải xuống/Xóa = false). Dòng bảng sau Xác nhận: «QA-AUTOTEST HKG_GME_51 202610122208 GM.docx». Toast Lưu: «Cập nhật phiên họp thành công». Request: POST MeetingInvitations/UploadFileTemp 200. Mở lại còn dòng = true.
- Bằng chứng: evidence/HKG_GME_51/HKG_GME_51__buoc3-file-cho-xac-nhan.png · evidence/HKG_GME_51/HKG_GME_51__buoc4-dong-giay-moi.png · evidence/HKG_GME_51/HKG_GME_51__buoc5-sau-luu.png · evidence/HKG_GME_51/HKG_GME_51__buoc6-mo-lai.png
- Dọn: phiên d642243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_51 202610122208» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_28 — Soạn giấy mời → «Lưu» → nhập tên → dòng mới; Lưu phiên → mở lại còn
- Priority: P0 · blockedCause: TOOL
- Thực tế: Sau «Lưu» ở trình soạn không thấy popup «Thông tin giấy mời». (không thấy popup Thông tin giấy mời)
- Bằng chứng: evidence/HKG_GME_28/HKG_GME_28__buoc3-trinh-soan.png · evidence/HKG_GME_28/HKG_GME_28__buoc4-da-go.png
- Dọn: phiên d742243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_28 202610122208» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_145 — [security] thanh_vien phát lại request Lưu phiên (xóa giấy mời) trên phiên không có quyền sửa
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy, không hỏi vòng vo.
