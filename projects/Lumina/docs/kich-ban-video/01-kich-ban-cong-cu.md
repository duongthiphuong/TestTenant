# Kịch bản quay video — Chức năng Công cụ

> Nguồn UI: UAT `https://lumina-qctechnology.ddns.me` · đối chiếu 2026-11-12  
> Menu: **Công cụ** → `/cong-cu` *(khác **AI Studio** `/ai-studio` — xem file 02)*  
> Bộ demo quay (**2 công cụ nhỏ**):  
> 1. **Soạn thảo công văn**  
> 2. **Phân tích dữ liệu & tạo báo cáo**  
> Data: thư mục [`data/`](./data/)  
> Thời lượng gợi ý: 5–8 phút

---

## Chuẩn bị trước khi quay

| Demo | File kéo thả | File txt (dán form) |
|---|---|---|
| Soạn thảo công văn | `01-To-trinh-de-nghi-trien-khai-ke-hoach-Q4-2026.docx` | `01-Noi-dung-yeu-cau-soan-cong-van.txt` |
| Phân tích dữ liệu & tạo báo cáo | `04-Bang-so-lieu-KTXH-xa-Minh-Phu-9T-2026.xlsx` | `04-Yeu-cau-phan-tich.txt` |

1. Đăng nhập **Admin** · chuột chậm · **chờ file quét xong** mới bấm CTA  
2. Ngữ cảnh: cán bộ Văn phòng **UBND xã Minh Phú**  
3. Đầu clip: warmup trang ổn định (tránh giật)

---

## Phần A — Mở chức năng Công cụ

### Cảnh A1 · Mở đầu

**Hình:** Đã login Admin, pan nhẹ menu trái.

**Lời thoại:**

> Sau đây là video hướng dẫn người dùng sử dụng chức năng **Công cụ** trên hệ thống Lumina. Chức năng này có nhiều công cụ nhỏ hỗ trợ nghiệp vụ. Trong video này, chúng ta minh họa hai công cụ: **Soạn thảo công văn** và **Phân tích dữ liệu và tạo báo cáo**.

---

### Cảnh A2 · Vào menu Công cụ

**Hình:** Menu trái → click **Công cụ** *(không click **AI Studio HOT**)*.

**Lời thoại:**

> Đầu tiên, tại menu bên trái, người dùng nhấn vào mục **Công cụ**.

**Sau click:** URL `/cong-cu`, lưới thẻ.

**Lời thoại tiếp:**

> Màn hình hiện danh sách các công cụ. Người dùng có thể tìm nhanh bằng ô **Tìm công cụ**.

---

## Phần B — Demo 1: Soạn thảo công văn

### Cảnh B1 · Mở công cụ

**Hình:** Ô tìm `soạn thảo công văn` → click thẻ **Soạn thảo công văn**.

**Lời thoại:**

> Trường hợp thứ nhất: cán bộ cần soạn công văn đôn đốc. Người dùng tìm và mở công cụ **Soạn thảo công văn**.

---

### Cảnh B2 · Đưa tài liệu tham chiếu

**Hình:** Kéo tờ trình vào **Tài liệu tham chiếu** → chờ quét. Chưa nhập / cấu hình / CTA.

**Lời thoại:**

> Tại phần **Tài liệu tham chiếu**, người dùng tải tờ trình đề nghị đã soạn sẵn, rồi chờ hệ thống quét file xong.

---

### Cảnh B3a · Nhập yêu cầu (không đọc dài)

**Hình:** Dán ô **Nội dung / yêu cầu**. Chỉ nhập.

**Lời thoại:**

> Tiếp theo, tại ô **Nội dung yêu cầu**, người dùng nhập nội dung cần soạn.

---

### Cảnh B3b · Cấu hình

**Hình:** **Loại công văn = Đôn đốc** · **Phong cách = Trang trọng** · **Độ dài = Vừa**

**Lời thoại:**

> Ở phần cấu hình, chọn **Loại công văn** là **Đôn đốc**, **Phong cách** **Trang trọng**, và **Độ dài** **Vừa**.

---

### Cảnh B4 · Chạy + xem kết quả

**Hình:** Click **Soạn thảo** → chờ → rê xem kết quả · chỉ **chỉ** nút Sao chép / Word (không tải, không mở file).

**Lời thoại:**

> Người dùng nhấn nút **Soạn thảo**, rồi chờ hệ thống trả kết quả.  
> Khi đã có kết quả, người dùng có thể xem nội dung công văn, **sao chép** hoặc **tải file** về máy.

---

## Phần C — Demo 2: Phân tích dữ liệu & tạo báo cáo

### Form đúng UI (đã probe)

| Khối | Control |
|---|---|
| **DỮ LIỆU** | Kéo thả · `.xlsx, .csv, .pdf` · Chọn từ bộ dữ liệu |
| **CẤU HÌNH** | **Yêu cầu phân tích** |
| | **Định dạng kết quả:** Tự động · Danh sách · **Bảng** · Đoạn văn |
| | **Mô tả biểu đồ:** Tự động · **Có** · Không |
| CTA | **Phân tích** |

### Cảnh C1 · Mở công cụ

**Hình:** Về `/cong-cu` → tìm `phân tích dữ liệu` → mở thẻ.

**Lời thoại:**

> Trường hợp thứ hai: đơn vị cần phân tích bảng chỉ tiêu kinh tế xã hội. Người dùng tìm và mở công cụ **Phân tích dữ liệu và tạo báo cáo**.

---

### Cảnh C2 · Tải dữ liệu

**Hình:** Upload xlsx vào **DỮ LIỆU** → chờ quét. Chưa cấu hình / CTA.

**Lời thoại:**

> Tại phần **Dữ liệu**, người dùng tải bảng số liệu chỉ tiêu chín tháng của xã, rồi chờ hệ thống quét xong.

---

### Cảnh C3a · Nhập yêu cầu (không đọc dài)

**Hình:** Dán ô **Yêu cầu phân tích**. Chỉ nhập.

**Lời thoại:**

> Tiếp theo, tại ô **Yêu cầu phân tích**, người dùng nhập nội dung cần phân tích.

---

### Cảnh C3b · Cấu hình

**Hình:** **Định dạng kết quả = Bảng** · **Mô tả biểu đồ = Có**

**Lời thoại:**

> Ở phần cấu hình, chọn **Định dạng kết quả** là **Bảng**, và **Mô tả biểu đồ** là **Có**.

---

### Cảnh C4 · Chạy + xem kết quả

**Hình:** Click **Phân tích** → chờ → xem panel kết quả · chỉ **chỉ** nút Sao chép / Word (không tải, không mở file).

**Lời thoại:**

> Người dùng nhấn nút **Phân tích**, rồi chờ hệ thống trả kết quả.  
> Khi đã có kết quả, người dùng có thể xem báo cáo, **sao chép** hoặc **tải file** về máy.

---

## Phần D — Kết thúc

**Hình:** Quay về `/cong-cu`.

**Lời thoại:**

> Đó là hướng dẫn chức năng **Công cụ** trên Lumina với hai công cụ minh họa. Xin cảm ơn quý vị đã theo dõi.

---

## Shotlist nhanh

| # | Shot | Action UI |
|---|---|---|
| A1–A2 | Intro + menu | Vào `/cong-cu` |
| B1–B4 | Demo 1 | Soạn thảo CV · sync · nhắc sao chép/tải (không mở file) |
| C1–C4 | Demo 2 | Phân tích DL · sync · nhắc sao chép/tải (không mở file) |
| D | Outro | Catalog |

> Luật: nói đến đâu thao tác đến đó · không đọc dài nội dung dán · chống giật đầu clip.
