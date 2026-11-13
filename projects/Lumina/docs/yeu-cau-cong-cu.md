# Yêu cầu nghiệp vụ — Công cụ (`/cong-cu`)

> Nguồn: quan sát UAT `https://lumina-qctechnology.ddns.me/cong-cu` (2026-11-10) + chốt QA Phuong cùng ngày.
> Blueprint: `BLUEPRINT-CONG-CU.md`. Chưa có trong `danh-sach-chuc-nang.xlsx` (khác mục #17 «Công cụ kiểm thử tra cứu»).

---

## 1. Mục đích

Cung cấp thư viện **công cụ AI chuyên biệt cho nghiệp vụ hành chính**. Người dùng chọn công cụ, đưa nội dung (file / dán văn bản / bộ dữ liệu), cấu hình tuỳ chọn, chạy và nhận kết quả; có lịch sử phiên theo từng công cụ.

Trên UAT (2026-11-10): **48** công cụ hệ thống, lọc theo **7 lĩnh vực**, tìm kiếm, yêu thích, phân trang.

## 2. Cách kiểm thử đã chốt (QA)

1. Phải có **folder testdata** chứa file kéo thả / upload khi test.
2. Ví dụ *Tóm tắt công văn*: đưa 1 file → chọn **mức độ tóm tắt** và **định dạng kết quả** → đánh giá tỉ lệ chính xác → kiểm **Lịch sử** có đúng không.
3. Ngoài upload file: test **copy-paste** nội dung.
4. **Mix đủ** mọi mức độ × mọi định dạng — **không** chỉ lấy ngẫu nhiên một tổ hợp.
5. Cùng pattern áp dụng **tương tự với tất cả các tools** (mỗi tool: đủ tổ hợp cấu hình UI của tool đó × đủ kiểu đầu vào có trên form).
6. **D-06:** Sau «Chọn tệp» phải **chờ file quét xong** (hoặc báo lỗi quét) rồi mới bấm CTA Tóm tắt — không bấm khi còn đang quét/tải.

## 3. Chưa chốt

| Mã | Nội dung | Ai |
|---|---|---|
| Q-LUM-32 | Ai được CRUD / seed / chỉnh tool hệ thống? | Dev |
| Q-LUM-33 | Cách đo «tỉ lệ chính xác» và ngưỡng PASS/FAIL | PO / QA |
| Q-LUM-34 | Tool nào có đúng bộ control mức độ+định dạng như Tóm tắt; tool khác form thế nào | Dev / dò UI |

---

## 4. Route / API (quan sát)

| | |
|---|---|
| Danh sách | `/cong-cu` |
| Chi tiết tool | `/cong-cu/{id}` |
| API | `GET /api/v1/portal-tools` · `GET /api/v1/prompt-template-categories` |
