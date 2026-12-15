# Luồng thiết kế — GGOV (Figma) → DiGo

> **Phạm vi:** trang Figma **GGOV** trong file [Thiết kế công việc](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo/Thiết-kế-công-việc).  
> **Dự án kho:** `projects/DiGo/`  
> **Không gộp:** *Lắng nghe dân nói* → MTTQ `projects/MTTQ/docs/update/lang-nghe-dan-noi/` · *Portal Khánh Hòa* → Portal.  
> **Snapshot thô (trích trang):** [`snapshot-ggov.md`](./snapshot-ggov.md) · raw cả file: `shared/figma/thiet-ke-cong-viec/thiet-ke-cong-viec.md`  
> **Lần sửa design trên Figma:** 2026-08-25 · kéo 2026-08-26  
> Hỏi BA: [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md)  
> Tóm tắt từ design — không suy diễn ngoài Figma (`K-01`).

⚠ README DiGo hiện dựa tờ trình «Thôn bản số» Lạng Sơn. Trang GGOV trên Figma là **mobile công khai người dân** (tin tức, tin khẩn, kiến nghị, đóng góp). Cùng dự án theo phân công QA; map chi tiết với module DiGo → hỏi BA (G-01…).

---

## 1. Hệ thống trên design làm gì

App / trang **công khai mobile** cho người dân: xem tin, nhận tin khẩn, gửi/tra cứu kiến nghị, xem danh sách đóng góp; khi có tin khẩn thêm phản ánh nhanh hiện trường.

---

## 2. Trạng thái thường (`291-230`)

Điều hướng / chức năng ghi trên design:

- Tin tức  
- Tin khẩn  
- Gửi kiến nghị  
- Tra cứu kiến nghị  
- Danh sách đóng góp  
- Tìm kiếm  
- Icon thông báo / home / …  

Hiển thị: danh sách tin tức + danh sách đóng góp (ví dụ người + số tiền + “Chi tiết →”).

---

## 3. Khi có tin khẩn (`293-91`)

Giống trang thường, thêm:

- Mục **Phản ánh nhanh hiện trường**  
- Overlay / banner **Thông báo khẩn !!!** (vd sơ tán do lũ quét / sạt lở) + nút **Đã hiểu**

---

## 4. Chỉ mục frame

| Node | Tên |
|---|---|
| `291-230` | Trang công khai người dân |
| `293-91` | Trang công khai khi có tin khẩn |
