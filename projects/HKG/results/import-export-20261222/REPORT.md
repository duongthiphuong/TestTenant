# Báo cáo kiểm thử Import/Export Người dùng — HKG (2026-12-22)

- **Target:** `https://imeeting.ddns.net/admin/identity/users`
- **Tổng số case:** 20 | **Passed:** 18 | **Failed:** 2 | **Blocked:** 0
- **Cleanup:** deleted=3, remaining=0

| ID | Kết quả | Tóm tắt thực tế | Bằng chứng |
|---|---|---|---|
| HKG_IE_01 | **Passed** | file=Identity_User_Export.xlsx, sheets=[Hướng dẫn,User_Import,DanhMuc], headersOk=true | `evidence/HKG_IE_01-export.xlsx` |
| HKG_IE_02 | **Passed** | exportedRows=62, apiTotalCount=62 | `evidence/HKG_IE_01-export.xlsx` |
| HKG_IE_03 | **Passed** | nonEmptyPasswordRows=0/62 | `evidence/HKG_IE_01-export.xlsx` |
| HKG_IE_04 | **Passed** | DanhMuc roles=6, orgUnits=38 | `evidence/HKG_IE_01-export.xlsx` |
| HKG_IE_05 | **Passed** | search="admin" -> exportedRows=62 (totalCount=62; xuất toàn bộ danh sách) | `evidence/HKG_IE_05-export-filtered.xlsx` |
| HKG_IE_06 | **Passed** | file=Identity_User_Import.xlsx, sheets=[Hướng dẫn,User_Import,DanhMuc], headersOk=true | `evidence/HKG_IE_06-template.xlsx` |
| HKG_IE_07 | **Passed** | modalDownload=Identity_User_Import.xlsx, size=11658B | `evidence/HKG_IE_07-template-modal.xlsx` |
| HKG_IE_08 | **Passed** | savedInApi=true; preview="Import người dùng từ Excel Tất cả (1) Lỗi (0) Đã tồn tại (0) Hợp lệ (1) Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và tên Vai trò Đơn vị Kế" | `evidence/HKG_IE_08-saved.png` |
| HKG_IE_09 | **Passed** | savedWithoutPwdAndStt=true; preview="Import người dùng từ Excel Tất cả (1) Lỗi (0) Đã tồn tại (0) Hợp lệ (1) Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và t" | `evidence/HKG_IE_09-result.png` |
| HKG_IE_10 | **Passed** | savedMultiRole=true; preview="Import người dùng từ Excel Tất cả (1) Lỗi (0) Đã tồn tại (0) Hợp lệ (1) Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và t" | `evidence/HKG_IE_09-result.png` |
| HKG_IE_11 | **Failed** | overwritten=false (phone=0901234508, name=null QA-AUTOTEST IE 08); preview="Import người dùng từ Excel Tất cả (1) Lỗi (0) Đã tồn tại (1) Hợp lệ (0) Xóa đã chọn (0) Dòng Tên đăn" | `evidence/HKG_IE_11-preview.png` |
| HKG_IE_12 | **Passed** | Không ghi đè khi chọn Lưu thường: SĐT vẫn giữ nguyên 0901234508 (không đổi sang 0900000000) | `evidence/HKG_IE_11-preview.png` |
| HKG_IE_13 | **Passed** | checkEnabled=true, dialog="Import người dùng từ Excel Tải mẫu → điền → Kiểm tra → Lưu hoặc Lưu và ghi đè. Họ và tên ghi đầy đủ vào một cột “Họ và tên” (hệ th" | `evidence/HKG_IE_13-txt.png` |
| HKG_IE_14 | **Passed** | saveEnabled=false, dialog="Import người dùng từ Excel Tải mẫu → điền → Kiểm tra → Lưu hoặc Lưu và ghi đè. Họ và tên ghi đầy đủ vào một cột “Họ và tên” (hệ th" | `evidence/HKG_IE_14-empty.png` |
| HKG_IE_15 | **Passed** | dialog="Import người dùng từ Excel Tải mẫu → điền → Kiểm tra → Lưu hoặc Lưu và ghi đè. Họ và tên ghi đầy đủ vào một cột “Họ và tên” (hệ thống sẽ tách Họ / Tên" | `evidence/HKG_IE_15-wrong-header.png` |
| HKG_IE_16 | **Passed** | dialog="Import người dùng từ Excel Tất cả (2) Lỗi (2) Đã tồn tại (0) Hợp lệ (0) Tải danh sách lỗi Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và tên Vai trò Đ" | `evidence/HKG_IE_16-missing-req.png` |
| HKG_IE_17 | **Failed** | Email sai định dạng (not-an-email) vẫn được chấm Lỗi (0) · Hợp lệ (1) ở bước Kiểm tra | `evidence/HKG_IE_17-bad-email.png` |
| HKG_IE_18 | **Passed** | dialog="Import người dùng từ Excel Tất cả (1) Lỗi (1) Đã tồn tại (0) Hợp lệ (0) Tải danh sách lỗi Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và tên Vai trò Đ" | `evidence/HKG_IE_18-fake-cat.png` |
| HKG_IE_19 | **Passed** | dialog="Import người dùng từ Excel Tất cả (2) Lỗi (1) Đã tồn tại (0) Hợp lệ (1) Tải danh sách lỗi Xóa đã chọn (0) Dòng Tên đăng nhập Email Họ và tên Vai trò Đơn vị Kết " | `evidence/HKG_IE_19-mixed.png` |
| HKG_IE_20 | **Passed** | uiBtns=0, exportApiStatus=403, url=https://imeeting.ddns.net/auth/unauthorized | `evidence/HKG_IE_20-authz.png` |
