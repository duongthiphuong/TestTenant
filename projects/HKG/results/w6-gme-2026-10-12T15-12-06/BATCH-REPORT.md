# Báo cáo kiểm thử — HKG wave 6 (w6-gme)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, thanh_vien
- Thời điểm: 2026-10-12T15:12:06.017Z → 2026-10-12T15:17:26.105Z

- Run ID: 202610122212 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — id 4 alias, phiên mẫu, 10 dòng phiên, 10 nút Sửa  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_28 — Soạn giấy mời → «Lưu» → nhập tên → dòng mới; Lưu phiên → mở lại còn
- Priority: P0 · nhãn: Testcase Issue (nghi) — UI đã đổi so với KS 08/10; QA quyết sửa TC hay coi là Application Bug
- Thực tế: Popup tên: KHÔNG có popup «Thông tin giấy mời» (lệch TC bước 5–6); dòng mặc định sau Lưu: «QA-AUTOTEST HKG_GME_28 202610122212 QA-AUTOTEST-FIX-LOAI-W2 09:00 13/10/2026 11:00 13/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Công b. Đổi tên bằng bút chì = true. Dòng sau đặt tên: «KHÔNG THẤY». Toast Lưu: «». Mở lại còn dòng = false. Xem: (không bấm được Xem).
- Bằng chứng: evidence/HKG_GME_28/HKG_GME_28__buoc3-trinh-soan.png · evidence/HKG_GME_28/HKG_GME_28__buoc4-da-go.png · evidence/HKG_GME_28/HKG_GME_28__buoc5-sau-luu-trinh-soan.png · evidence/HKG_GME_28/HKG_GME_28__buoc6-dong-giay-moi.png · evidence/HKG_GME_28/HKG_GME_28__buoc8-mo-lai.png
- Dọn: phiên da42243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_28 202610122212» sau dọn (đọc lại OData)

## NOT-RUN
### HKG_GME_145 — [security] thanh_vien phát lại request Lưu phiên (xóa giấy mời) trên phiên không có quyền sửa
- Priority: P0 · blockedCause: GATE
- Thực tế: Lane `security` chưa được gọi tên trong lượt yêu cầu này (cổng cứng run-tc Phase 5.5, điều kiện 3) — không chạy, không hỏi vòng vo.

## PASS
### HKG_GME_51 — Tải lên .docx → «File chờ xác nhận (1)» → Xác nhận → dòng mới; Lưu phiên → còn
- Priority: P0
- Thực tế: Khối chờ: «File chờ xác nhận (1) QA-AUTOTEST HKG_GME_51 202610122212 GM.docx Hủy Xác nhận ⟦nút icon: 4⟧» (đủ 3 nút icon Xem/Tải xuống/Xóa = true). Dòng bảng sau Xác nhận: «QA-AUTOTEST HKG_GME_51 202610122212 GM.docx». Toast Lưu: «Cập nhật phiên họp thành công». Request: POST MeetingInvitations/UploadFileTemp 200. Mở lại còn dòng = true.
- Bằng chứng: evidence/HKG_GME_51/HKG_GME_51__buoc3-file-cho-xac-nhan.png · evidence/HKG_GME_51/HKG_GME_51__buoc4-dong-giay-moi.png · evidence/HKG_GME_51/HKG_GME_51__buoc5-sau-luu.png · evidence/HKG_GME_51/HKG_GME_51__buoc6-mo-lai.png
- Dọn: phiên d842243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST HKG_GME_51 202610122212» sau dọn (đọc lại OData)
