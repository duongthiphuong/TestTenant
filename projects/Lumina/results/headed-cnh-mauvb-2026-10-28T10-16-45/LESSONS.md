# Bài học UI — headed CNH/MAUVB 2026-10-28

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Banner «Phát hành bản 2.0.1… hồ sơ cá nhân hóa» chứa chữ «hồ sơ» → locator `text=Hồ sơ` click nhầm banner; overlay che pointer | TC setup: dismiss banner trước mọi click menu | chưa |
| L2 | Ô Chức vụ có thể là Select/Tag chứ không phải `input[placeholder*=chức vụ]` — script headed không điền được | CNH_07 bổ sung bước probe control thật (Select vs Input) | chưa |
| L3 | Trang `/danh-muc/mau-word` không thấy control upload rõ (có thể chỉ admin/role khác hoặc nút ẩn) | MAUVB_03 — xác nhận quyền upload trên UI | chưa |
| L4 | Slash `/` + xuất mẫu Word có dấu hiệu tải file trên chat — cần mắt người xác nhận NĐ 30 | MAUVB_24 giữ BLOCKED/chờ mắt người nếu không mở được file | chưa |
