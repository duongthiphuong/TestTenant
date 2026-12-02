# Thông số quay & xử lý lỗi (mặc định kho)

YEU-CAU dự án **ghi đè** mọi hàng dưới. Đã chốt QA 2026-12-02; bổ sung chuột/gõ 2026-12-02.

## Thông số mặc định

| Hạng mục | Mặc định kho | Ghi chú |
|---|---|---|
| Độ phân giải | **1920×1080** | |
| FPS | **30** | |
| Container / codec | **mp4** · H.264 + AAC | |
| Overlay chuột | **Bắt buộc** — icon rõ (trắng + viền đậm), ripple khi click (`K-09`) | Không dựa chuột OS ẩn của Playwright |
| Di chuyển chuột tới đích | **~450–700 ms**/chặng (nội suy `mouse.move` · **steps ≈ 12–18**) | **Từ từ, nhìn theo được** — không teleport; **không** kéo lê quá chậm (>1 s/chặng trừ khi YEU-CAU nói) (`K-22`) |
| Dừng sau khi tới đích (trước click) | **250–350 ms** | Người xem kịp thấy điểm đang giới thiệu |
| Dừng sau click quan trọng | **400 ms** | UI + ripple |
| Gõ vào textbox | **Gõ từng ký tự** (`keyboard.type`, delay **45–70 ms**/ký tự) — **cấm** `fill()` / dán cả khối cho ô đang demo trên hình (`K-23`) | Mật khẩu: gõ nhưng không zoom/ô hiện rõ nếu tránh được |
| Chuột ↔ lời thoại | Khi thoại nhắc control nào → chuột **đang đi tới / đang chỉ** control đó (`K-07` + `K-22`) | Không nói A mà chuột còn ở B |
| Padding audio ↔ hành động | Không thao tác **trước** thoại đoạn; **giữ màn** đến hết audio đoạn (`K-07`) | Silence chờ AI/upload chèn **đúng chỗ** (`K-10`) |
| UI trình duyệt khi quay | Ẩn thông báo hệ thống, đóng tab thừa, ẩn thanh bookmark; **zoom cố định 100%** | Warmup trước cảnh đầu |
| Timeout chờ selector | **N = 15 s** | Một lần retry sau timeout |
| Ngưỡng chờ AI / upload | **180 s** | Quá ngưỡng → dừng clip, không tự cắt silence |
| Ngưỡng lệch duration video vs tổng mp3 | **±8%** hoặc **±2 s** (lấy cái lớn hơn) | Dùng ở verify đầu ra |
| Trích khung mẫu | **mỗi 5 s** | `verify-output.js` |

## Chuột & gõ — checklist take

- [ ] Overlay chuột luôn thấy trên hình (không biến mất giữa cảnh)
- [ ] Mỗi lần giới thiệu nút/ô: chuột **đi tới** đó trước hoặc cùng lúc thoại, tốc độ trong khoảng trên
- [ ] Click có ripple / phản hồi nhìn thấy
- [ ] Ô text đang demo: thấy **từng chữ hiện** khi gõ — không nhảy đầy ô một phát
- [ ] Không gõ/đọc mật khẩu thành tiếng; không hiện mk rõ trên hình nếu tránh được

## Xử lý lỗi khi quay

| Triệu chứng | Hành động |
|---|---|
| Selector không thấy | Chờ tối đa **N** giây → **retry 1 lần**. Vẫn lỗi → **DỪNG clip đó**, báo **cảnh / bước nào**, **không** tự bỏ cảnh |
| AI / upload chờ quá lâu | Quá ngưỡng → **dừng**, báo thời gian đã chờ + bước; **không** tự cắt / rút silence |
| Mất phiên đăng nhập giữa chừng | **Dừng** → đăng nhập lại đúng vai → **quay lại từ đầu clip** (không nối đuôi take lỗi) |
| Overlay chuột / zoom lệch / chuột teleport hoặc quá chậm | Dừng, chỉnh về mặc định bảng trên (hoặc YEU-CAU), quay lại từ đầu clip nếu đã vào thoại |
| `fill()` nhầm ô demo | Take **FAIL chất lượng** — sửa helper sang `type`, quay lại cảnh/clip |
