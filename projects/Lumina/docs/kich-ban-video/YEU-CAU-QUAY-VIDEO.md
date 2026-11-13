# Yêu cầu khi quay video hướng dẫn Lumina

Tổng hợp các yêu cầu đã chốt với QA (2026-11-12, cập nhật cùng ngày). Mọi script quay phải tuân theo.

## 1. Tách sản phẩm video

| # | Video | Menu UI | Route | Nội dung demo |
|---|---|---|---|---|
| 1 | **Công cụ** | **Công cụ** | `/cong-cu` | **Soạn thảo công văn** + **Phân tích dữ liệu & tạo báo cáo** |
| 2 | **AI Studio** | **AI Studio HOT** | `/ai-studio` | Tạo ảnh (chính: sửa chỗ bôi vàng → gen → giới thiệu ảnh) → Tạo slide (demo phụ) → HDSD Tạo video · HDSD Tạo nhạc (vào trang, không gen kết quả) |

- Làm **riêng** Công cụ và AI Studio — không gộp một clip.
- Quay **Công cụ trước**, AI Studio sau.
- Không nhầm menu: **Công cụ ≠ AI Studio HOT**.

## 2. Phạm vi demo Công cụ (đã chốt)

- **Có (2 demo):** **Soạn thảo công văn** · **Phân tích dữ liệu & tạo báo cáo**
- **Không còn trong clip hiện tại:** Lập phương án KT-XH · Viết biên bản họp
- Cấu hình demo:
  - Soạn thảo: **Loại = Đôn đốc** · Phong cách Trang trọng · Độ dài Vừa
  - Phân tích DL: **Định dạng kết quả = Bảng** · **Mô tả biểu đồ = Có**

## 3. Tài khoản khi quay

- Luôn đăng nhập bằng **Admin** trong `projects/Lumina/account.md`.
- Không dùng tài khoản User trên hình quay.
- Phần login **không** đưa vào video (login trước → bắt đầu quay từ trang đã vào hệ thống).

## 4. Chuột trên video

- Phải có **icon chuột** nhìn rõ để người xem biết chuột đang trỏ / click ở đâu.
- Click phải có phản hồi nhìn thấy được (vòng nhấn).
- Playwright không ghi cursor OS → dùng overlay (`record-helpers.js`).

## 5. Lời thoại & đồng bộ (QUAN TRỌNG)

- Giọng: **Thùy Trang** — nữ, miền Bắc (EverAI). Không dùng giọng khác (vd Lê Đức).
- Cấu trúc mở đầu dạng: *«Sau đây là video hướng dẫn người dùng sử dụng chức năng …»*.
- **Nói và thao tác cùng lúc** (không để nói xong một lúc rồi mới làm). Chuột tới → click ngay khi câu thoại nhắc tới hành động.
- Mỗi đoạn thoại chỉ gắn **một nhóm thao tác** của đúng đoạn đó. Xong thao tác thì **giữ màn hình** cho hết audio đoạn; **cấm** bấm sẵn CTA / chuyển tool sớm để “tranh thủ”.
- Khi chờ quét file / chờ AI (video dài hơn thoại đoạn đó): **chèn silence vào audio đúng chỗ chờ** — không dồn silence cuối file (tránh lời chạy trước hình).
- **Không đọc dài** nội dung đang dán vào ô. Lời thoại chỉ nói *đang nhập / đã nhập yêu cầu*.

## 6. Sau khi có kết quả

- Trên UI: rê chuột chỉ **Sao chép** / **Word** (hoặc nút tải tương đương).
- Lời thoại: người dùng **có thể sao chép hoặc tải file** về máy.
- **Không** thực sự tải / **không** mở file Word trong video (đã bỏ bước mở file đối chiếu).

## 7. Dữ liệu trên hình

- Ngữ cảnh hành chính thật (UBND xã Minh Phú…), **không** tiền tố `QA-AUTOTEST` / tên file test.
- Data kéo thả nằm trong `data/`.
- Sau upload: **chờ quét file xong** mới bấm CTA chạy AI.

## 8. Chống giật / lag đầu video

- Login **trước** khi quay; không đưa màn login vào clip.
- **Warmup:** vào trang chủ, chờ menu ổn định, đặt chuột giữa màn, giữ tĩnh 1–2 giây **trước** cảnh thoại đầu.
- Overlay chuột: **không** CSS transition trên `transform` (tránh giật chồng với `mouse.move` từng bước).
- Khi mux: cắt phần warmup đầu clip (`trimStartSec`) để audio khớp từ câu mở đầu.

## 9. File kết quả mong đợi

| Video | File xuất |
|---|---|
| Công cụ | `output/Huong-dan-Cong-cu.mp4` |
| AI Studio | `output/Huong-dan-AI-Studio.mp4` |

Kịch bản chi tiết: `01-kich-ban-cong-cu.md`, `02-kich-ban-ai-studio.md`.
