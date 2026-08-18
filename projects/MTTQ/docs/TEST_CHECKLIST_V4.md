# Checklist kiểm thử trước bàn giao V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Hướng dẫn sử dụng checklist

- Mỗi mục là một test case cụ thể.
- Đánh dấu `[x]` khi pass, `[-]` khi skip, ghi chú lỗi nếu fail.
- Chạy theo thứ tự từ trên xuống (một số bước phụ thuộc bước trước).
- Cần ít nhất 2 tài khoản test: 1 MTTQ tỉnh, 1 HĐND tỉnh.

---

## Nhóm 1 — MobileForm (Form gửi hồ sơ)

### 1.1 Hiển thị trên điện thoại
```
□ Mở MobileForm trên điện thoại (Chrome mobile hoặc Safari mobile)
□ Form hiển thị đúng, không tràn ngang
□ Dropdown chọn cấp thụ lý hoạt động
□ Dropdown xã/phường hiển thị đúng khi chọn cấp xã
□ Nút gửi hiển thị rõ, dễ bấm trên mobile
```

### 1.2 Gửi hồ sơ cấp tỉnh
```
□ Chọn "Cấp tỉnh"
□ Điền đầy đủ thông tin (tên, địa chỉ, nội dung)
□ Bấm Gửi → nhận mã tra cứu (dạng CUV-XXXXXXXX)
□ Mã tra cứu hiển thị rõ trên màn hình
```

### 1.3 Gửi hồ sơ cấp xã/phường
```
□ Chọn "Cấp xã/phường"
□ Chọn xã/phường cụ thể từ dropdown
□ Gửi → nhận mã tra cứu
□ Kiểm tra Admin: hồ sơ vào đúng đơn vị MTTQ xã được chọn
```

### 1.4 Hồ sơ ẩn danh
```
□ Tick checkbox "Gửi ẩn danh"
□ Gửi → nhận mã tra cứu
□ Dashboard: tên, điện thoại, email KHÔNG hiển thị
□ Admin: thấy thông tin đầy đủ (có quyền admin)
```

### 1.5 Upload file đính kèm
```
□ Bấm Thêm file, chọn ảnh (JPG/PNG ≤ 5MB)
□ File hiển thị trong danh sách đính kèm
□ Gửi hồ sơ thành công với file đính kèm
□ Admin: xem chi tiết hồ sơ thấy link file đính kèm
□ Bấm link → mở được file trên Google Drive
```

### 1.6 Chống gửi trùng
```
□ Gửi 1 hồ sơ → nhận mã tra cứu
□ Bấm Gửi lại ngay (hoặc reload và gửi y chang) → hệ thống trả cùng 1 mã tra cứu
□ Không tạo hồ sơ trùng trong Admin
```

### 1.7 Tra cứu hồ sơ trên MobileForm
```
□ Mở tab "Tra cứu" trên MobileForm
□ Nhập mã tra cứu đã gửi → thấy trạng thái hồ sơ
□ Nhập mã sai → thông báo không tìm thấy
```

---

## Nhóm 2 — Dashboard công khai

### 2.1 Hiển thị hồ sơ đúng quy tắc
```
□ Hồ sơ mới vừa gửi (chưa qua MTTQ B1) → KHÔNG hiển thị trên Dashboard
□ Hồ sơ đã qua B1 (MTTQ đã phân loại) → HIỂN THỊ trên Dashboard
□ Hồ sơ đã hủy tiếp nhận → KHÔNG hiển thị
```

### 2.2 Hiển thị thông tin đúng
```
□ Trạng thái hiển thị bằng tiếng Việt (không hiển thị code)
□ Hồ sơ ẩn danh: tên người gửi hiển thị "Ẩn danh" hoặc không hiển thị
□ Hồ sơ ẩn danh: số điện thoại/email KHÔNG hiển thị
□ Không hiển thị internal_note, password, hay thông tin nội bộ
```

### 2.3 Tìm kiếm và lọc
```
□ Lọc theo lĩnh vực → danh sách đúng
□ Lọc theo trạng thái → danh sách đúng
□ Tra cứu theo mã hồ sơ → ra đúng hồ sơ
□ Tra cứu mã không tồn tại → thông báo rõ ràng
```

### 2.4 Hiển thị trên mobile
```
□ Card hồ sơ không tràn ngang trên điện thoại
□ Nội dung đủ đọc được, không bị cắt xấu
```

---

## Nhóm 3 — Admin / Workflow V4

### 3.1 Đăng nhập
```
□ Đăng nhập tài khoản MTTQ tỉnh → thành công
□ Đăng nhập tài khoản HĐND tỉnh → thành công
□ Đăng nhập sai mật khẩu → thông báo lỗi rõ ràng
□ Tài khoản mới (must_change_password=TRUE) → buộc đổi mật khẩu
□ Sau đổi mật khẩu → đăng nhập với mật khẩu mới thành công
```

### 3.2 Xem hồ sơ
```
□ Danh sách hồ sơ tải được, có phân trang
□ Bộ lọc theo trạng thái hoạt động
□ Bộ lọc theo đơn vị hoạt động (ADMIN_SUPER)
□ Click xem chi tiết hồ sơ → mở panel chi tiết
□ Lịch sử luân chuyển hiển thị đúng
```

### 3.3 MTTQ phân loại B1
```
Dùng tài khoản MTTQ tỉnh:
□ Thấy hồ sơ mới ở stage MTTQ_CHO_PHAN_LOAI_B1
□ Bấm "Phân loại B1" → form hiện ra
□ Chọn lĩnh vực, điền ghi chú
□ Xác nhận → hồ sơ chuyển sang HĐND
□ Kiểm tra: hồ sơ hiển thị trên Dashboard sau bước này
```

### 3.4 HĐND phân loại B2
```
Dùng tài khoản HĐND tỉnh:
□ Thấy hồ sơ ở stage HDND_CHO_PHAN_LOAI_B2
□ Bấm "Phân loại B2" → form hiện ra
□ Chọn đơn vị UBND xử lý
□ Xác nhận → hồ sơ chuyển sang UBND
```

### 3.5 UBND tiếp nhận và xử lý
```
Dùng tài khoản UBND tỉnh:
□ Thấy hồ sơ ở stage UBND_TIEP_NHAN
□ Bấm "Tiếp nhận" → xác nhận
□ Giao sở/ngành → chọn sở/ngành cụ thể
□ Sở/ngành: cập nhật tiến độ
□ Sở/ngành: nộp kết quả + nội dung trả lời
```

### 3.6 HĐND phê duyệt và công khai
```
Dùng tài khoản HĐND tỉnh:
□ Thấy hồ sơ ở stage HDND_CHO_DUYET_TRA_LOI
□ Xem nội dung kết quả xử lý
□ Bấm "Phê duyệt + Công khai"
□ Hồ sơ chuyển sang DA_GIAI_QUYET
□ Dashboard: hồ sơ hiển thị trạng thái "Đã giải quyết"
□ Dashboard: có nội dung trả lời
```

### 3.7 Hủy tiếp nhận
```
Dùng tài khoản MTTQ:
□ Hồ sơ ở stage B1 → bấm "Hủy tiếp nhận"
□ Nhập lý do hủy → xác nhận
□ Hồ sơ chuyển trạng thái HUY_TIEP_NHAN
□ Dashboard: hồ sơ KHÔNG hiển thị
```

### 3.8 Chuyển cấp trên
```
Dùng tài khoản HĐND tỉnh:
□ Hồ sơ ở stage B2 → bấm "Chuyển Trung ương"
□ Hồ sơ chuyển sang TRUNG_UONG_THEO_DOI
□ Status hiển thị "Đã chuyển cơ quan có thẩm quyền"
```

---

## Nhóm 4 — Import Excel/CSV

### 4.1 Tải template mẫu
```
□ Vào tab Import → tải template Excel V4
□ File tải về mở được bằng Excel/LibreOffice
□ Header đúng, có sheet hướng dẫn
```

### 4.2 Validate trước import
```
□ Upload file Excel có 5-10 dòng test
□ Hệ thống hiển thị danh sách dòng hợp lệ / không hợp lệ
□ Dòng hợp lệ: xanh
□ Dòng lỗi: đỏ, có thông báo lỗi cụ thể
□ Có thể tải file lỗi để xem
```

### 4.3 Xác nhận import
```
□ Bấm "Xác nhận import" với các dòng hợp lệ
□ Hồ sơ xuất hiện trong danh sách Admin
□ Kiểm tra: nội dung kiến nghị không bị thay đổi
□ Kiểm tra: đề xuất/kiến nghị tách đúng field proposal_content
□ Kiểm tra: lịch sử routing history có dòng ghi nhận import
□ Nếu có reply_content trong file → hồ sơ có status DA_GIAI_QUYET
```

### 4.4 Không đổi nội dung
```
□ Import hồ sơ có nội dung tiếng Việt có dấu → nội dung giữ nguyên
□ Import hồ sơ có nội dung dài (>500 ký tự) → không bị cắt bớt
```

---

## Nhóm 5 — Module Báo cáo

### 5.1 Tự lập báo cáo
```
□ Vào tab Báo cáo → tab Tự lập
□ Chọn mẫu MTTQ_TINH (hoặc phù hợp với role)
□ Chọn kỳ báo cáo (có hồ sơ trong kỳ)
□ Bấm "Tạo dự thảo" → nội dung tự động xuất hiện
□ Nội dung có đủ các mục: tổng quan, số liệu, kết quả
```

### 5.2 Lưu nháp
```
□ Sau khi tạo dự thảo → bấm "Lưu nháp"
□ Báo cáo xuất hiện trong danh sách "Báo cáo của tôi" với status DRAFT
□ Mở lại báo cáo đã lưu → nội dung đúng
```

### 5.3 Hoàn tất nội bộ
```
□ Bấm "✅ Hoàn tất (nội bộ)"
□ Status chuyển sang COMPLETED
□ Báo cáo vẫn trong Tự lập, chưa gửi
```

### 5.4 Gửi báo cáo
```
□ Bấm "Gửi báo cáo"
□ Modal hiện ra: chọn người nhận (đơn vị hoặc cá nhân)
□ Điền ghi chú (tùy chọn) → Gửi
□ Status chuyển sang SENT
□ Báo cáo hiện trong tab Báo cáo đi
```

### 5.5 Nhận báo cáo
```
Dùng tài khoản được gửi báo cáo đến:
□ Tab Báo cáo đến: có badge số mới
□ Báo cáo chưa đọc hiển thị chữ đậm
□ Bấm Xem → badge mất (đã đánh dấu đọc)
□ Bấm Hoàn thành → ẩn khỏi tab Báo cáo đến
□ Tab Tra cứu → vẫn tìm thấy báo cáo đó
```

### 5.6 Xem báo cáo
```
□ Tab Chỉnh sửa ↔ Xem trước (toggle hoạt động)
□ Bấm "🔍 Xem đầy đủ" → modal A4 mở ra
□ Nội dung hiển thị đúng, không lỗi markdown
□ Phụ lục: thanh phụ lục hiển thị số hồ sơ
□ Bấm xem phụ lục → bảng danh sách hồ sơ hiển thị
```

### 5.7 Tải Word
```
□ Bấm "Tải Word (.docx)"
□ File DOCX tải về
□ Mở bằng Word/LibreOffice → nội dung đúng, có định dạng
□ Tiếng Việt có dấu hiển thị đúng
```

### 5.8 Tải Excel phụ lục
```
□ Bấm "Tải Excel phụ lục"
□ File XLSX tải về
□ Mở bằng Excel → có bảng danh sách hồ sơ
□ Dữ liệu đầy đủ: mã, tên, lĩnh vực, trạng thái
```

### 5.9 Copy dữ liệu
```
□ "Copy Prompt AI" → clipboard có nội dung dạng text
□ "Copy nội dung báo cáo" → clipboard có nội dung báo cáo
□ "Copy phụ lục (TSV)" → dán vào Excel được bảng dữ liệu
```

---

## Nhóm 6 — Phân quyền

### 6.1 Admin SUPER
```
□ ADMIN_SUPER thấy toàn bộ hồ sơ
□ ADMIN_SUPER thực hiện được mọi bước workflow
□ ADMIN_SUPER vào được tab Quản lý người dùng
```

### 6.2 MTTQ
```
□ MTTQ tỉnh thấy TOÀN BỘ hồ sơ (có trong _ADMIN_ROLES — để giám sát và lập báo cáo tổng hợp)
□ MTTQ tỉnh chỉ thấy tab phân loại B1
□ MTTQ tỉnh KHÔNG thấy nút phân loại B2
□ MTTQ tỉnh KHÔNG vào được tab Quản lý người dùng
□ MTTQ xã/phường CHỈ thấy hồ sơ liên quan đến đơn vị mình (intake_mttq_unit_id hoặc current_owner_unit_id)
```

### 6.3 HĐND
```
□ HĐND thấy nút Phân loại B2
□ HĐND KHÔNG thấy nút Phân loại B1
□ HĐND thấy nút Phê duyệt + Công khai khi hồ sơ ở stage đúng
□ HĐND tỉnh thấy nút Chuyển Trung ương
```

### 6.4 UBND / Sở ngành
```
□ UBND tỉnh thấy nút Tiếp nhận và Giao sở/ngành
□ Sở/ngành thấy nút Cập nhật tiến độ và Nộp kết quả
□ UBND xã KHÔNG thấy nút Giao sở/ngành
```

### 6.5 Viewer
```
□ VIEWER_TINH đăng nhập → thấy danh sách hồ sơ toàn tỉnh
□ VIEWER_TINH KHÔNG thấy nút phân loại/xử lý/import
□ VIEWER_TINH KHÔNG thấy tab Báo cáo (tự lập/gửi)
□ Thử gọi API workflow với token VIEWER → backend trả lỗi "không có quyền"
□ VIEWER_DON_VI chỉ thấy hồ sơ của đơn vị mình
```

### 6.6 Backend chặn cứng
```
□ Dùng DevTools (F12) → Network → copy sessionToken của VIEWER
□ Thử gọi thủ công google.script.run.classifyPetitionMTTQ với token đó
□ Kết quả: backend trả lỗi, không thực hiện được hành động
(Test này xác nhận backend không chỉ ẩn nút frontend mà còn chặn backend)
```

---

## Tổng hợp kết quả kiểm thử

| Nhóm | Tổng test | Pass | Fail | Skip | Ghi chú |
|------|-----------|------|------|------|---------|
| 1. MobileForm | 12 | | | | |
| 2. Dashboard | 8 | | | | |
| 3. Workflow | 15 | | | | |
| 4. Import | 9 | | | | |
| 5. Báo cáo | 15 | | | | |
| 6. Phân quyền | 14 | | | | |
| **Tổng** | **73** | | | | |

**Người kiểm thử:** ___________________  
**Ngày kiểm thử:** ___________________  
**Phiên bản deploy:** ___________________  
**Kết quả tổng thể:** □ Đạt / □ Không đạt / □ Cần sửa trước bàn giao
