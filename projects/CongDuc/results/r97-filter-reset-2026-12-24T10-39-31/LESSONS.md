# LESSONS — R-97 CongDuc

- Menu quản trị là `nav#left-nav`; điều hướng R-97 phải click menu, không `page.goto`.
- Nhóm accordion `button[data-bs-toggle=collapse]` phải mở trước khi click leaf ẩn; nhóm lồng nhau mở từ ngoài vào trong.
- CMS nằm sau nút `button.merit-domain__btn` «Cổng thông tin» (`data-merit-domain=portal`); Di tích / CMS phải đổi domain trước khi click leaf.
- Màn cài đặt / form tạo không đưa vào bộ case danh sách.
- Một số list Orchard dùng `input[type=search]` + `submit.Filter`. Nút `#submitFilter` thường `visually-hidden`; áp lọc bằng Enter hoặc nút Lọc hiện.
- `#search-box` trên Loại/Phần Nội dung là lọc live; Enter sẽ rời list sang trang tạo — không được Enter.
- List công đức dùng hàng tùy biến, không phải `<table>`.
- Search Cộng tác viên từng trả trang 500; phải phục hồi phiên rồi mới đo màn sau.
- Đổi `periodFilter` trên Báo cáo tài chính điều hướng chậm; chờ select/URL đổi rồi mới kết luận đã áp lọc.
