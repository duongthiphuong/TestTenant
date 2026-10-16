# INVALIDATED
Helper quay về gốc và mở thư mục không xác minh đích; có ảnh chứng minh case nằm trong thư mục canary trước đó. Cleanup cũ không đủ tin cậy. Dọn có kiểm và chạy lại.
Không trích verdict của lượt này. Giữ hồ sơ cho lỗi dụng cụ.

# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-15T11:54:45.706Z → 2026-10-15T12:13:02.463Z

- Run ID: 202610151854 | Môi trường: stag
- Tiến độ: 7 case · PASS 1 · FAIL 2 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_03 — thanh_vien (Cán bộ) mở màn: thanh công cụ giống admin_A, kể cả «Duyệt» · «Hủy duyệt» — ghi nhận quyền
- Priority: P1
- Thực tế: Màn thư viện mở được; thanh công cụ=[{"t":"Thư mục mới","dis":false},{"t":"Tải lên","dis":false},{"t":"Làm mới","dis":false},{"t":"Đưa vào thư viện chung","dis":false},{"t":"Duyệt","dis":false},{"t":"Hủy duyệt","dis":false},{"t":"Chia sẻ tài liệu","dis":false}]; quyền thư viện chứa approve đang cấp=. D-36 R-36: nút duyệt hiện cho vai không quyền là Potential Failure, chưa tự log bug.
- Bằng chứng: evidence/HKG_TVT_03/HKG_TVT_03__thanh-vien-thanh-cong-cu.png
- Dọn: Chỉ đọc thanh công cụ; không tạo/sửa dữ liệu

### HKG_TVT_33 — Tạo thư mục trùng tên thư mục đã có cùng cấp → ghi nhận chặn / tự đổi tên / gộp; tệp trong thư mục cũ không mất
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thử tạo cùng tên: toast «», dialog «»; số thư mục theo tiền tố=2; tệp cũ tải về đúng nội dung=false.
- Bằng chứng: evidence/HKG_TVT_33/HKG_TVT_33__trung-thu-muc.png · evidence/HKG_TVT_33/HKG_TVT_33__tep-cu-con-nguyen.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_33 202610151854…» sau dọn (đọc lại bằng duyệt lưới)

## BLOCKED
### HKG_TVT_69 — Xóa 1 tệp → hộp xác nhận nêu đúng tên → xác nhận → tệp mất; F5 và tìm lại vẫn không có; tệp khác còn
- Priority: P1 · blockedCause: DATA
- Thực tế: Thư mục chứa biến mất sau xóa một tệp
- Bằng chứng: evidence/HKG_TVT_69/HKG_TVT_69__xac-nhan-dung-ten.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_69 202610151854…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_65 — Đổi tên trùng tệp khác cùng thư mục → ghi nhận chặn / tự đổi; không tệp nào biến mất
- Priority: P1
- Thực tế: Đổi B thành tên A: dialog «»; sau làm mới=[{"name":"QA-AUTOTEST TVT_65 202610151854 A.pdf","size":102400,"isFile":true},{"name":"QA-AUTOTEST TVT_65 202610151854 A.pdf","size":1048576,"isFile":true}]; hai kích thước gốc=[102400,1048576]
- Bằng chứng: evidence/HKG_TVT_65/HKG_TVT_65__doi-trung.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_65 202610151854…» sau dọn (đọc lại bằng duyệt lưới)
