> **INVALIDATED (E-02):** không trích số hoặc verdict từ lượt này. Luồng đăng nhập/API đã quan sát có lúc về domain cũ; cần đo lại bằng guard origin/issuer. Giữ hồ sơ để điều tra dụng cụ.

# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T03:59:36.074Z → 2026-10-22T04:06:36.334Z

- Run ID: 202610221059 | Môi trường: stag
- Tiến độ: 14 case · PASS 5 · FAIL 2 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Phông: chọn Arial = true, HTML có Arial = true; cỡ 20 chọn = false, HTML có cỡ 20 = false. Danh sách phông (10): Segoe UI, Arial, Courier New, Georgia, Impact, Lucida Console, Tahoma, Times New Roman. HTML: <p>Đoạn cũ</p><p><span style="font-family: Arial, Helvetica, sans-serif;">Chữ mới</span></p>
- Bằng chứng: evidence/HKG_GME_126/HKG_GME_126__buoc5-arial.png · evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png
- Dọn: phiên f573243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202610221059» sau dọn (đọc lại OData)

### HKG_GME_127 — In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Ctrl+B → đậm = true; Ctrl+I → nghiêng = true; Ctrl+U → gạch chân = true; trạng thái nút (e-active): Bold=false, Italic=true, Underline=true; bấm lại từng nút trên toàn bộ → bỏ định dạng = false. HTML: <p><strong>Dam</strong>&nbsp;<i>Nghieng <span style="text-decoration: underline;">Gach</span></i></p>
- Bằng chứng: evidence/HKG_GME_127/HKG_GME_127__buoc5-dinh-dang.png
- Dọn: phiên f573243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_127 202610221059» sau dọn (đọc lại OData)

## BLOCKED
### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không mở được form Sửa (sau 2 lần thử, gồm đăng nhập lại).
- Dọn: phiên f673243a: deletes:401→cancel:401→deletes:401; còn 0 phiên «QA-AUTOTEST GME_129 202610221059» sau dọn (đọc lại OData)

### HKG_GME_131 — Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_131 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

### HKG_GME_130 — Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_130 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_132 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

### HKG_GME_135 — Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_135 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

### HKG_GME_140 — Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng
- Priority: P2 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_140 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

### HKG_GME_141 — Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận
- Priority: P3 · blockedCause: DATA
- Thực tế: Không dựng được phiên bằng API: Không dựng được phiên QA-AUTOTEST GME_141 202610221059: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</t

## PASS
### HKG_GME_101 — Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste
- Priority: P2
- Thực tế: Gõ: ô hiện đúng nguyên văn = true; sau Ctrl+A/C, xóa, Ctrl+V: đúng nguyên văn = true («QA-AUTOTEST GME_101 202610221059 Thư mời họp số 01/2026 — Kinh gui: Ông/Bà <A&B>»).
- Bằng chứng: evidence/HKG_GME_101/HKG_GME_101__buoc4-go.png · evidence/HKG_GME_101/HKG_GME_101__buoc5-dan.png
- Dọn: phiên f073243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_101 202610221059» sau dọn (đọc lại OData)

### HKG_GME_106 — Emoji ở Tiêu đề email và nội dung email — ghi nhận (PENDING Q-HKG-85)
- Priority: P3
- Thực tế: Ghi nhận (không chấm — Q-HKG-85): tiêu đề giữ emoji = true; nội dung giữ emoji = true. Sàn: không lỗi hệ thống, không treo.
- Bằng chứng: evidence/HKG_GME_106/HKG_GME_106__buoc4-emoji.png
- Dọn: phiên f173243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_106 202610221059» sau dọn (đọc lại OData)

### HKG_GME_107 — Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu
- Priority: P2
- Thực tế: Độ dài ô sau nhập = 1000 (kỳ vọng 1000); thuộc tính maxlength = không có. (Spec CHGES_20 «không giới hạn».)
- Bằng chứng: evidence/HKG_GME_107/HKG_GME_107__buoc4-1000.png
- Dọn: phiên f273243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_107 202610221059» sau dọn (đọc lại OData)

### HKG_GME_110 — Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt
- Priority: P2
- Thực tế: Mở lại: công tắc Tắt; bật lên: tiêu đề «», nội dung «» — không lưu ngầm.
- Bằng chứng: evidence/HKG_GME_110/HKG_GME_110__buoc5-da-nhap.png · evidence/HKG_GME_110/HKG_GME_110__buoc7-mo-lai.png
- Dọn: phiên f373243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_110 202610221059» sau dọn (đọc lại OData)

### HKG_GME_125 — Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)
- Priority: P2
- Thực tế: Các kiểu thấy: Văn bản thường | Tiêu đề | Phụ đề | Tiêu đề 1 | Tiêu đề 2 | Tiêu đề 3 | Tiêu đề 4; thiếu: không. (Chọn từng kiểu + bôi đen: xem 6 bước ở các case định dạng; ở đây chấm danh sách kiểu theo CHGES_45–46.)
- Bằng chứng: evidence/HKG_GME_125/HKG_GME_125__buoc5-hop-kieu.png
- Dọn: phiên f473243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_125 202610221059» sau dọn (đọc lại OData)
