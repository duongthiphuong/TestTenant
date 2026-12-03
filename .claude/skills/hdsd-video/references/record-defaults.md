# Thông số quay & xử lý lỗi (mặc định kho)

YEU-CAU dự án **ghi đè** mọi hàng dưới. Đã chốt QA 2026-12-02; bổ sung chuột/gõ 2026-12-02; độ sâu + nhịp + chuột nhìn thấy 2026-12-03.

## Thông số mặc định

| Hạng mục | Mặc định kho | Ghi chú |
|---|---|---|
| Độ phân giải | **1920×1080** | |
| FPS | **30** | |
| Container / codec | **mp4** · H.264 + AAC | |
| Overlay chuột | **Bắt buộc** — icon rõ **đủ lớn** (trắng + viền đậm), ripple khi click; CSS **ẩn cursor OS** trên page (`cursor: none` vùng quay) (`K-09`) | Không dựa chuột mặc định Playwright; smoke 1 khung trước take |
| Di chuyển chuột tới đích | **~450–700 ms**/chặng (nội suy `mouse.move` · **steps ≈ 12–18**) | **Từ từ, nhìn theo được** — không teleport; **không** kéo lê quá chậm (>1 s/chặng trừ khi YEU-CAU nói) (`K-22`) |
| Dừng sau khi tới đích (trước click) | **250–350 ms** | Người xem kịp thấy điểm đang giới thiệu |
| Dừng sau click quan trọng | **400–600 ms** | UI + ripple; ưu tiên mép trên nếu thoại vừa hết |
| `pauseAfterMs` giữa cảnh | Theo segments; thường **600–1000 ms**; **không** 0 hàng loạt; **cấm** để thao tác kéo dài tạo im lặng > ~1,5 s sau hết thoại | Thoại ≈ thao tác (`K-24`); gõ delay ~35–45 ms/ký tự khi đoạn thoại ngắn |
| Pad silence sau audio | Chỉ bù khi thao tác dài hơn thoại; nếu thường xuyên >2 s → **chia cảnh / dài lời / rút thao tác** — không chấp nhận khoảng đứng im | Feedback MTTQ 2026-12-03 lần 5 |
| Gõ vào textbox | **Gõ từng ký tự** (`keyboard.type`, delay **45–70 ms**/ký tự) — **cấm** `fill()` / dán cả khối cho ô đang demo trên hình (`K-23`) | Mật khẩu: gõ nhưng không zoom/ô hiện rõ nếu tránh được |
| Chuột ↔ lời thoại | **Tới đích trước** khi bắt đầu thoại về control đó; rồi mới click/gõ (`K-07` + `K-22`) | Không nói A mà chuột còn ở B; không click rồi mới giới thiệu |
| Scroll / vị trí khung | Trước giới thiệu: `scrollIntoView({ block: 'center' })` (hoặc tương đương) để control **gần giữa màn** (`K-26`) | Không giới thiệu control sát mép / ngoài khung |
| Thứ tự form | Trên→dưới; cùng hàng trái→phải; nêu giá trị vừa đặt trên ô (`K-26`, `S-08`) | Trường bắt buộc: thoại dài hơn, pause dài hơn |
| Padding audio ↔ hành động | Chuột/scroll xong → thoại → hành động; **giữ màn** hết audio (`K-07`, `K-24`) | Silence AI/upload đúng chỗ (`K-10`); cấm tăng tốc; **clip dài OK** |
| UI trình duyệt khi quay | Ẩn thông báo hệ thống, đóng tab thừa, ẩn thanh bookmark; **zoom cố định 100%** | Warmup trước cảnh đầu |
| Timeout chờ selector | **N = 15 s** | Một lần retry sau timeout |
| Ngưỡng chờ AI / upload | **180 s** | Quá ngưỡng → dừng clip, không tự cắt silence |
| Ngưỡng lệch duration video vs tổng mp3 | **±8%** hoặc **±2 s** (lấy cái lớn hơn) | Dùng ở verify đầu ra |
| Trích khung mẫu | **mỗi 5 s** | `verify-output.js` |

## Chuột · gõ · nhịp — checklist take

- [ ] Overlay chuột luôn thấy trên hình (không biến mất giữa cảnh); cursor OS đã ẩn (`K-09`)
- [ ] Mỗi lần giới thiệu: **scroll giữa** → chuột **tới** → rồi thoại → rồi click/gõ (`K-07` · `K-26`)
- [ ] Click có ripple / phản hồi nhìn thấy
- [ ] Ô text đang demo: thấy **từng chữ hiện** khi gõ — không nhảy đầy ô một phát; giá trị còn nhìn thấy trước cảnh sau
- [ ] Không tua nhanh / cắt `pauseAfterMs` / cắt chờ UI / giới thiệu qua loa (`K-24`)
- [ ] Không gõ/đọc mật khẩu thành tiếng; không hiện mk rõ trên hình nếu tránh được
- [ ] Trước take: kịch bản đã duyệt + độ sâu `S-07`/`S-08` PASS (`K-25`)

## Xử lý lỗi khi quay

| Triệu chứng | Hành động |
|---|---|
| Selector không thấy | Chờ tối đa **N** giây → **retry 1 lần**. Vẫn lỗi → **DỪNG clip đó**, báo **cảnh / bước nào**, **không** tự bỏ cảnh |
| AI / upload chờ quá lâu | Quá ngưỡng → **dừng**, báo thời gian đã chờ + bước; **không** tự cắt / rút silence |
| Mất phiên đăng nhập giữa chừng | **Dừng** → đăng nhập lại đúng vai → **quay lại từ đầu clip** (không nối đuôi take lỗi) |
| Overlay chuột / zoom lệch / chuột teleport hoặc quá chậm | Dừng, chỉnh về mặc định bảng trên (hoặc YEU-CAU), quay lại từ đầu clip nếu đã vào thoại |
| `fill()` nhầm ô demo | Take **FAIL chất lượng** — sửa helper sang `type`, quay lại cảnh/clip |
