# Luồng thiết kế — Portal Khánh Hòa (Figma)

> **Phạm vi:** trang Figma **Portal Khánh Hòa** trong file [Thiết kế công việc](https://www.figma.com/design/hBXv5uM5GD39VrBqqsOVWo/Thiết-kế-công-việc).  
> **Dự án kho:** `projects/Portal/`  
> **Không gộp:** *Lắng nghe dân nói* → MTTQ `projects/MTTQ/docs/update/lang-nghe-dan-noi/` · *GGOV* → DiGo `projects/DiGo/docs/figma/ggov/`.  
> **Snapshot thô (trích trang):** [`snapshot-portal-khanh-hoa.md`](./snapshot-portal-khanh-hoa.md) · raw cả file: `shared/figma/thiet-ke-cong-viec/thiet-ke-cong-viec.md`  
> **Lần sửa design trên Figma:** 2026-08-25 · kéo snapshot 2026-08-26  
> Hỏi BA: [`REVIEW-BA-CONFIRM.md`](./REVIEW-BA-CONFIRM.md)  
> Tóm tắt từ design — không suy diễn ngoài Figma (`K-01`).

⚠ **Khác hệ đang test trong README Portal:** README hiện mô tả cổng GDĐT Lạng Sơn (ETP, đa tenant trường học). Bản Figma này là **Portal Sở / HĐND Khánh Hòa** (cử tri, kiến nghị, tiếp công dân, hỏi đại biểu, CMS). Cùng thư mục dự án theo phân công QA; **chưa** khẳng định cùng codebase — ghi pending nếu cần nối quan hệ.

---

## 1. Hệ thống trên design làm gì

Cổng thông tin công khai (layout Sở / HĐND Khánh Hòa) + góc cử tri (gửi kiến nghị, tra cứu, đăng ký tiếp công dân, hỏi đại biểu) + admin xử lý ba loại hồ sơ + CMS nội dung.

---

## 2. Cấu trúc trang công khai

### 2.1 Layout Sở Khánh Hòa (`237-56`)

Menu / khối nổi bật:

- Tin nổi bật · Kỳ họp HĐND · Hoạt động đoàn ĐBQH · Giám sát chuyên đề · Tiếp xúc cử tri · Quyết định/nghị quyết mới  
- **Góc dành cho cử tri:** Gửi kiến nghị · Tra cứu kết quả · Đăng ký tiếp công dân · Lịch tiếp xúc cử tri · Hỏi đáp với đại biểu  
- Multimedia: Podcast · Video · Ảnh · Infographic · Tổ đại biểu  

Menu chữ trên canvas: Đại biểu · Kỳ họp · Giám sát · Tiếp xúc cử tri · Tiếp công dân · Văn bản · Lấy ý kiến nhân dân · Hỏi–Đáp · Liên hệ · Góc cử tri.

### 2.2 CMS / quản trị (`225-73`)

| Mảng | Việc trên design |
|---|---|
| Nội dung | Quản lý bài viết, thêm tin, tin đã xuất bản hiển thị ở đâu |
| Tương tác | Duyệt/từ chối bình luận, trả lời bình luận |
| Hỏi đáp CMS | Trả lời, chuyển trạng thái, bật/tắt công khai; xem danh sách nguồn |
| Hệ thống | Tài khoản, đổi MK, tin thư, quy trình biên tập, cấu hình menu/giao diện, xuất Excel, đồng bộ |

---

## 3. Form phía cử tri / người dân

### 3.1 Gửi kiến nghị / phản ánh (`270-272`)

| Nhóm | Trường | Ghi chú |
|---|---|---|
| Người gửi | *Họ và tên, *Số điện thoại, Email, Địa chỉ chi tiết | Email: “nếu muốn nhận thông báo” |
| Nội dung | *Nội dung phản ánh, kiến nghị | Ghi rõ nội dung, địa điểm, thời gian, kiến nghị xử lý |
| Đính kèm | Ảnh / video / PDF / tài liệu | Tối đa **20MB tổng**; lưu Drive hệ thống |
| CTA | Gửi kiến nghị · Huỷ bỏ | |

### 3.2 Đăng ký tiếp công dân (`276-54`)

| Nhóm | Trường |
|---|---|
| Người gửi | *Họ tên, *SĐT, Email, Địa chỉ chi tiết |
| Người khiếu nại | Radio: Cá nhân / Đông người |
| Địa phương xảy ra sự việc | Chọn xã/phường |
| Nội dung | *Nội dung trình bày |
| Đính kèm | Cùng quy tắc 20MB |
| CTA | Đăng ký · Huỷ bỏ |

### 3.3 Đặt câu hỏi với đại biểu (`276-312`)

| Nhóm | Trường |
|---|---|
| Người gửi | *Họ tên, *SĐT, Email, Địa chỉ chi tiết |
| Đối tượng | Radio: Đại biểu cụ thể · Tổ đại biểu · Thường trực HĐND tỉnh Khánh Hòa |
| Chọn đại biểu | Dropdown (khi chọn đại biểu cụ thể) |
| Nội dung | *Nội dung câu hỏi |
| Đính kèm | Cùng quy tắc 20MB |
| CTA | Gửi câu hỏi · Huỷ bỏ |

---

## 4. Tra cứu / danh sách kết quả (`270-2`, `278-378`)

**Bộ lọc:** tìm theo người gửi/nội dung · trạng thái · cán bộ xử lý · cấp giải quyết · từ ngày–đến ngày · Lọc / Xoá bộ lọc.

**Cột:** Ngày tiếp nhận · Người gửi · Cán bộ xử lý · Trạng thái.

**Chi tiết:** thông tin người gửi, nội dung kiến nghị, file đính kèm phía dân + phía cơ quan, khối “Kết quả giải quyết” + văn bản giải quyết.

---

## 5. Máy trạng thái (nhãn trên design)

| Loại hồ sơ | Trạng thái |
|---|---|
| **Kiến nghị** | Mới tiếp nhận → Đang xử lý → Từ chối · Đã trả lời · Đã giải quyết |
| **Câu hỏi cho đại biểu** | Mới tiếp nhận → Đang xử lý → Từ chối · Đã trả lời |
| **Đăng ký tiếp công dân** | Mới tiếp nhận → Đang xử lý → Đã trả lời · Từ chối |

Design **không** mô tả ma trận chuyển trạng thái (ai được đổi sang trạng thái nào).

---

## 6. Admin xử lý hồ sơ

Pattern chung: xem thông tin + file → nhập trả lời / cập nhật trạng thái → Lưu / Huỷ · tùy chọn **Gửi kết quả qua Zalo**.

### 6.1 Xử lý kiến nghị (`278-593`)

- Xem thông tin + file người gửi / liên quan  
- *Nhập nội dung trả lời · thêm tệp  
- **Công khai hồ sơ** (Công khai)  
- Cán bộ xử lý · Trạng thái  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

### 6.2 Xử lý đăng ký tiếp công dân (`282-302`)

- Thông tin đăng ký (người gửi, loại khiếu nại, địa phương, nội dung)  
- *Thời gian tiếp · Cán bộ tiếp · Trạng thái · Hình thức · *Địa điểm · Ghi chú  
- Nội dung trả lời + tệp  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

### 6.3 Xử lý câu hỏi đại biểu (`282-579`)

- Thông tin câu hỏi · đại biểu được hỏi  
- Nhập trả lời · tệp · cán bộ xử lý · trạng thái  
- Lưu / Huỷ · Gửi kết quả qua Zalo  

---

## 7. Chỉ mục frame

| Node | Tên |
|---|---|
| `225-73` | Frame 3 — CMS / quản trị |
| `230-2` | Sở Khánh Hòa |
| `237-56` | Layout Sở Khánh Hòa |
| `270-2` | Danh sách kết quả kiến nghị |
| `270-272` | Form gửi kiến nghị |
| `276-54` | Form đăng ký tiếp công dân |
| `276-312` | Form hỏi đại biểu |
| `278-378` | Chi tiết kết quả |
| `278-593` | Admin xử lý kiến nghị |
| `282-302` | Admin xử lý tiếp công dân |
| `282-579` | Admin xử lý hỏi đại biểu |
