# Kịch bản quay — Hồ sơ kiến nghị · phần 2 (chi tiết → chuyển → KQ → CK)

- **Dự án:** MTTQ — Lắng nghe dân nói (Cao Bằng)
- **Route:** `/admin/Petitions/Detail/{id}` (seed hồ sơ *Mới tiếp nhận* trước trim)
- **File xuất:** `Huong-dan-ho-so-kien-nghi-phan-2.mp4`
- **Alias:** `admin`
- **YEU-CAU:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md` §1 mục 1b
- **Skill luật:** `.claude/skills/hdsd-kich-ban/references/learnings.md` + `do-sau-gioi-thieu.md`
- **Trạng thái:** user yêu cầu làm phần 2 (2026-12-04) — TTS/quay
- **Segments:** `segments-ho-so-kien-nghi-phan-2.json` (cảnh 01–15)
- **Map thoại cũ:** 02←30 · 03←31 · … · 15←43 (reuse EverAI theo textHash)

---

## Thông tin chung

| Mục | Nội dung |
|---|---|
| Mục đích | Xử lý hồ sơ trên trang chi tiết tới kết quả và công khai |
| Mục tiêu người xem | Làm được: sửa / phối hợp / chuyển đơn vị / nhập KQ / bật CK hồ sơ + CK kết quả |
| Vai | `admin` |
| Tiền điều kiện | Hồ sơ demo *Mới tiếp nhận* đã tạo (seed im, trim khỏi clip) |
| Luồng chính | Chi tiết → Sửa → Hủy tiếp nhận (chỉ trỏ) → Phối hợp → MTTQ → HĐND → UBND → giao sở → tiếp nhận/đánh giá → nhập KQ → Phân loại → CK hồ sơ → CK kết quả |
| Kết quả cuối | Công tắc công khai hồ sơ + công khai kết quả đã bật |
| Không demo | Form tạo mới (phần 1); xóa hàng loạt |

---

## Luật QA đã chốt (áp dụng P2)

| # | Luật |
|---|---|
| L6 | Thoại cho khách — không meta; mở Sửa rồi Hủy / chỉ trỏ Hủy tiếp nhận = im trên thao tác phụ |
| L7 | Không im > 3s; pad silence đủ overrun A/V |
| L8 | CK = công tắc `#VisibilityPublicToggle` / `#PetitionResultIsPublicToggle`; rê ≥0,6s; hồ sơ trước kết quả (`D-35`) |
| L10 | Đọc đủ Mặt trận Tổ quốc / Hội đồng nhân dân / Ủy ban nhân dân |

---

## Bảng cảnh 01–15

| Cảnh | THOẠI | THAO TÁC | Chờ | Data |
|---|---|---|---|---|
| 01 | Phần hai hướng dẫn xử lý hồ sơ kiến nghị trên trang chi tiết. Từ chỉnh sửa và phối hợp, chuyển đúng đơn vị, nhập kết quả, đến công khai hồ sơ và công khai kết quả. | Warmup trên trang chi tiết · rê thông tin | 900 | mã HS seed |
| 02 | Chỉnh sửa hồ sơ dùng để sửa thông tin đã lưu. | Scroll Sửa giữa khung → chuột tới → thoại → mở · Hủy **im** | 800 | — |
| 03 | Hủy tiếp nhận dùng khi cần dừng tiếp nhận hồ sơ. | Chuột tới nút · giữ (không xác nhận) | 700 | — |
| 04 | Giao đơn vị phối hợp để thêm đơn vị hỗ trợ trên hồ sơ đang xử lý. | Mở modal · đóng im | 800 | — |
| 05 | Bắt đầu chuyển xử lý. Đang bấm gửi Mặt trận Tổ quốc phân loại để hồ sơ sang bước phân loại của Mặt trận Tổ quốc. Chờ trang chi tiết cập nhật đơn vị và trạng thái. | Chuột tới → thoại → click · xác nhận · chờ | 1000 | — |
| 06 | Hồ sơ đã chuyển. Đơn vị hoặc trạng thái trên trang chi tiết đã đổi. | Point trạng thái/đơn vị | 700 | — |
| 07 | Tiếp tục chuyển sang Hội đồng nhân dân tỉnh. Đang bấm nút chuyển và chờ cập nhật. | Click · xác nhận | 1000 | — |
| 08 | Chuyển tiếp sang Ủy ban nhân dân tỉnh để giao việc xử lý. Đang bấm nút chuyển và chờ cập nhật. | Click · xác nhận | 1000 | — |
| 09 | Ủy ban nhân dân giao sở ngành hoặc đơn vị chuyên môn xử lý. Đang bấm nút giao và chờ trang cập nhật. | Click giao | 1000 | — |
| 10 | Tại đơn vị xử lý: tiếp nhận hồ sơ, rồi gửi đánh giá kết quả về cấp trên. Đang thao tác tiếp nhận và gửi đánh giá. | Tiếp nhận · Gửi đánh giá | 1000 | — |
| 11 | Nhập kết quả giải quyết. Đang mở ô kết quả, gõ nội dung ngắn rồi lưu. | Mở · gõ từng ký tự · Lưu | 1000 | kết quả demo |
| 12 | Phân loại hồ sơ để gắn đúng nhóm trước khi công khai. Đang bấm Phân loại. | Click Phân loại giữa khung | 1000 | — |
| 13 | Công khai hồ sơ trên kênh công khai để người dân xem được. Đang bật công tắc Công khai hồ sơ trên trang chi tiết. | Scroll `#VisibilityPublicToggle` giữa khung → rê ≥0,6s → bật | 1200 | — |
| 14 | Công khai kết quả sau khi đã có kết quả giải quyết. Đang bật công tắc Công khai kết quả. | Scroll `#PetitionResultIsPublicToggle` → rê ≥0,6s → bật | 1200 | — |
| 15 | Đã đi từ tiếp nhận, chuyển qua Mặt trận Tổ quốc, Hội đồng nhân dân, Ủy ban nhân dân, đến kết quả và công khai. Xin cảm ơn quý vị đã lắng nghe. | Pan lịch sử / chi tiết · giữ màn hết audio | 1000 | — |

---

## Checklist độ sâu (`S-07` / `S-08`) — P2

- [x] Mở đầu: mục đích + kết quả sau clip (cảnh 01)
- [x] Chi tiết: sửa · hủy tiếp nhận · phối hợp · chuyển · KQ · phân loại · CK (không gộp một câu)
- [x] Luồng: *Mới tiếp nhận* → … → CK kết quả nhìn thấy
- [x] Chuột tới → thoại → thao tác; CK giữa khung
- [x] Không meta; đọc đủ tên đơn vị

**S-06:** user yêu cầu làm phần 2 trong lượt này → giao quay.
