# Báo cáo lane còn lại (sau Mẫu Word D-05) — 2026-11-10

**URL:** `https://lumina-qctechnology.ddns.me` · alias admin · UI 2.0.11  
**Runs:** `ai-rest-2026-11-10T09-08-33` · recheck `ai-rest-recheck-2026-11-10T09-13-24`

## Kết quả đã chốt (sau recheck đo sai)

| ID | Kết quả | Ghi chú |
|---|---|---|
| **WEB-REQ** | **PASS** | Internet ON + user yêu cầu tìm ngoài → có đáp án + nguồn |
| **MW-E** | **PASS** | Internet ON + bộ nội bộ → bám oracle kho, không tự web (lần 1 FAIL do chưa kịp reply) |
| **MW-H** | **PASS** | Sửa địa điểm trong VB; không tuyên bố sửa mẫu gốc |
| **STUDIO-MAP** | **PASS** | Home AI Studio đủ 4 card |
| **IMG** | **PASS** | `/ai-studio/tao-anh` sinh ảnh thật (vd 3016×575) |
| **VID** | **FAIL** | UI: **"Tạo video không thành công."** → ghi **L-04** |
| **MUS** | **BLOCKED** | Vào được form/phiên nhạc; chưa thấy audio/output trong thời gian chờ |
| **SLD** | **FAIL** | `/ai-studio/tao-slide` → **404** → ghi **L-05** (card vẫn hiện trên home) |
| **CLEANUP** | **PASS** | Prefix REST đã dọn |

## Đã có từ batch Mẫu Word (nhắc lại)

| ID | Kết quả |
|---|---|
| MW-A/C/C2/D/B/G/F | PASS (F sau recheck đúng file) |
| MW-PICKER | **FAIL** → **L-03** (thiếu 6/14 trong `/mau`) |

## Bug đã ghi `defects/BUG-LIST.md`

- **L-03** `/mau` thiếu 6 mẫu  
- **L-04** Tạo video thất bại  
- **L-05** Route tạo slide 404  

Chưa log ADO (cổng H-02).
