# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T06:20:24.888Z → 2026-10-22T06:22:41.017Z

- Run ID: 202610221320 | Môi trường: stag
- Tiến độ: 5 case · PASS 4 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 1
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## NOT-RUN
### HKG_GME_111 —
- Priority: P3 · blockedCause: GATE
- Thực tế: Case yêu cầu «Lưu» phiên khi «Gửi Email» Bật — chưa biết Lưu có gửi mail thật tới thành phần phiên không (Q-HKG-25 chưa chốt); không bật gửi mail trên hệ chung → không chạy. (GME_103/104/111 còn kèm kỳ vọng PENDING Q-HKG-196.) Cần: hộp thư test hoặc xác nhận QA cho phép Lưu.

## PASS
### HKG_GME_101 — Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste
- Priority: P2
- Thực tế: Gõ: ô hiện đúng nguyên văn = true; sau Ctrl+A/C, xóa, Ctrl+V: đúng nguyên văn = true («QA-AUTOTEST GME_101 202610221320 Thư mời họp số 01/2026 — Kinh gui: Ông/Bà <A&B>»).
- Bằng chứng: evidence/HKG_GME_101/HKG_GME_101__buoc4-go.png · evidence/HKG_GME_101/HKG_GME_101__buoc5-dan.png
- Dọn: phiên 7174243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_101 202610221320» sau dọn (đọc lại OData)

### HKG_GME_106 — Emoji ở Tiêu đề email và nội dung email — ghi nhận (PENDING Q-HKG-85)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-85): tiêu đề giữ emoji = true; nội dung giữ emoji = true. Sàn: không lỗi hệ thống, không treo.
- Bằng chứng: evidence/HKG_GME_106/HKG_GME_106__buoc4-emoji.png
- Dọn: phiên 7174243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_106 202610221320» sau dọn (đọc lại OData)

### HKG_GME_107 — Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu
- Priority: P2
- Thực tế: Độ dài ô sau nhập = 1000 (kỳ vọng 1000); thuộc tính maxlength = không có. (Spec CHGES_20 «không giới hạn».)
- Bằng chứng: evidence/HKG_GME_107/HKG_GME_107__buoc4-1000.png
- Dọn: phiên 7274243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_107 202610221320» sau dọn (đọc lại OData)

### HKG_GME_110 — Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt
- Priority: P2
- Thực tế: Mở lại: công tắc Tắt; bật lên: tiêu đề «», nội dung «» — không lưu ngầm.
- Bằng chứng: evidence/HKG_GME_110/HKG_GME_110__buoc5-da-nhap.png · evidence/HKG_GME_110/HKG_GME_110__buoc7-mo-lai.png
- Dọn: phiên 7274243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_110 202610221320» sau dọn (đọc lại OData)
