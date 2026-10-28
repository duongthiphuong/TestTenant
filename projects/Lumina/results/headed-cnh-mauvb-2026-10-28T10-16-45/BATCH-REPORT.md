# Báo cáo kiểm thử — Lumina CNH/MAUVB (headed UI)

## Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Commit / phiên bản: (local working tree)
- Tài khoản: admin (alias)
- Thời điểm: 2026-10-28T10-16-45
- Run ID: headed-cnh-mauvb-2026-10-28T10-16-45
- SKIP_CLEANUP: true (theo yêu cầu user)

## ⚠ INVALIDATED một phần (`E-01b` / `E-04`)
Sau khi soi ảnh bằng chứng:
- `07_cnh_chat_reply.png` và `12_mau_generate.png` **không phải** màn chat — lạc sang **Công cụ › Báo cáo tình hình kinh doanh**.
- Nguyên nhân dụng cụ: click nhầm suggestion «Báo cáo tình hình kinh doanh» / navigate lệch sau bước chat.
- **Cấm trích PASS của CNH_40, MAUVB_24, MAUVB_27** từ lượt này.

## Tiến độ (đã hiệu chỉnh sau soi ảnh)
PASS 6 · FAIL 0 · BLOCKED 3 · INVALIDATED 3 · SKIP 1

| ID | Status (hiệu chỉnh) | Ghi chú |
|---|---|---|
| GATE_ENV | PASS | Đúng host UAT |
| GATE_LOGIN | PASS | Có token |
| CNH_UI_OPEN | PASS | Modal «Hồ sơ cá nhân hóa» — ảnh `02_profile_modal.png` |
| CNH_01 | PASS | 2 công tắc Bật — ảnh `03_toggles_on.png` |
| CNH_07 | BLOCKED | Chức vụ là **tag/select**, không phải input placeholder — cần sửa selector |
| CNH_SAVE | PASS | Đã bấm Lưu — ảnh `04_after_save.png` |
| CNH_40 | **INVALIDATED** | Ảnh assert không phải chat |
| MAUVB_01 | PASS | Kho 14 mẫu Word — ảnh `08_mau_word_list.png` |
| MAUVB_03 | BLOCKED | Upload qua nút **«+ Thêm mẫu»**, không có `input[type=file]` lộ sẵn |
| MAUVB_17 | PASS | `/` → Lệnh nhanh có `/mau` — ảnh `10_slash_menu.png` |
| MAUVB_21 | PASS* | `/mau` gợi ý loại VB (Biên bản, Công văn…) — ảnh `11_chip.png` · *chưa chứng minh Chip đính kèm sau chọn* |
| MAUVB_24 | **INVALIDATED** | Ảnh assert sai màn |
| MAUVB_27 | **INVALIDATED** | Phụ thuộc MAUVB_24 |
| CLEANUP | SKIP | User SKIP_CLEANUP |

## Giới hạn phép đo
- Chỉ subset P0 headed, không phải đủ 75 case.
- Cột «Passed 100%» trong Excel **không** được dùng làm căn cứ lượt này.
- Case AI / NĐ 30 cần mắt người + tiêu chí chấm (Q-LUM-27, legal_refs).

## Dọn dẹp
- Đã bỏ qua theo SKIP_CLEANUP.

## Bài học UI / TC đề xuất
Xem `LESSONS.md` cùng thư mục.
