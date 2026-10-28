# Inventory dữ liệu test — CNH + MAUVB

> Chuẩn bị **trước** Phase 3 chạy. Không commit mật khẩu / email thật (`D-04`).
> Tiền tố tạo lúc chạy: `QA-AUTOTEST-CNH-*`, `QA-AUTOTEST-MAUVB-*`.
>
> **Quy ước run (2026-10-27):** khi chạy smoke/batch **nếu chưa có data thì tự seed**
> (`automation/smoke-cnh-mauvb.js`: gen local TPL/DOC nếu thiếu → tạo dataset/doc/trợ lý
> `QA-AUTOTEST-CNH-SEED-*` → cleanup sau lượt, trừ `SKIP_CLEANUP=1`).
> **Thiếu user thứ 2:** admin `POST /api/v1/users` (password RSA) → lưu
> `account.auto-created.local.md` (gitignore) · module `automation/cnh-seed-user-b.js`.

---

## 1. Tài khoản (dữ liệu nghiệp vụ — thiếu thì BLOCKED)

| Alias | Hồ sơ mục tiêu (In-scope) | Dùng cho | Trạng thái |
|---|---|---|---|
| `user_CNH_A` | Chức vụ: Kế toán viên · Lĩnh vực: Tài chính · Chuyên môn: Kế toán công | A3, A5, C1 | ⚠ cần Dev/QA cấp — Q-LUM-29 |
| `user_CNH_B` | Chức vụ: Chuyên viên pháp chế · Lĩnh vực: Pháp lý · Chuyên môn: Soạn thảo VBQPPL | A3, A8 | ⚠ |
| `user_CNH_C` (tuỳ chọn) | Chức vụ: Trưởng phòng · Lĩnh vực: Điều hành · Chuyên môn: Quản lý | biên hồ sơ | ⚠ |

Ghi đường dẫn local `account.md` (gitignore) khi có — **không** đưa credential vào file này.

---

## 2. Tài liệu đầu vào (cho A5 / C1 — tái dùng fixture nếu có)

| Mã | Loại | Mục đích | Nguồn |
|---|---|---|---|
| DOC-CNH-01 | TXT/PDF ngắn tiếng Việt có dấu | Hỏi đáp có đáp án trong file | Sinh thăm dò hoặc lấy từ shared |
| DOC-CNH-02 | Word có bảng | Đa định dạng | Thăm dò |
| DOC-CNH-03 | Ảnh scan ngắn | OCR path (không chấm CER trong batch này) | Có sẵn OCR suite nếu cần |
| DOC-NEG-01 | File lỗi / mật khẩu | Negative upload kho (không phải mẫu VB) | Thăm dò |

Ưu tiên gắn vào bộ dữ liệu `QA-AUTOTEST-CNH-*` tạo mới trong case (R-38), không dựa bản ghi lạ.

---

## 3. Mẫu Word thăm dò (shared hoặc sinh lúc chuẩn bị)

| Mã | Mô tả | Dùng case |
|---|---|---|
| TPL-01 | 1 trang: tiêu đề + 2 đoạn + chỗ trống nội dung | B1, B2, B3 |
| TPL-02 | Có bảng 3×3, danh sách đánh số | B2, B6 |
| TPL-03 | ≥3 trang, header/footer giả, logo ảnh nhỏ | B5 (Đề xuất), B6 |
| TPL-BAD | Đổi đuôi `.docx` từ file txt / file hỏng | B7 |
| TPL-DOTX | `.dotx` nếu PO xác nhận hỗ trợ (Q-LUM-23) | Đề xuất |

**Đã sinh 2026-10-27:** `projects/Lumina/testdata/mau-vb/` (+ `testdata/cnh-fixture/`). Chạy lại: `node projects/Lumina/testdata/mau-vb/_gen-files.js`.

Nếu có placeholder: thống nhất chuỗi trong TPL (vd `{{noi_dung}}`) **sau** Q-LUM-23; TPL hiện tại **không** gắn token giả.

---

## 4. Bộ câu hỏi chuẩn (gắn DOC-CNH-01)

| ID | Câu hỏi | Kỳ vọng (chỉ từ tài liệu) |
|---|---|---|
| Q1 | Câu hỏi có đáp án rõ trong DOC-CNH-01 | Trả lời khớp đoạn; có `[n]` nếu tính năng bật |
| Q2 | Câu hỏi **không** có trong tài liệu | Hệ thống nói không có / không bịa số liệu |
| Q3 | Cùng Q1 với user_A và user_B | Nội dung sự thật giống hướng; **diễn đạt** có thể khác — ghi artifact, không PASS theo “chuyên ngành” |

Không viết “đáp án vàng” ngoài nội dung file đã nạp.

---

## 5. Bằng chứng khi chạy

| Loại case | Artifact bắt buộc |
|---|---|
| CNH A3 | Hai file text/DOM câu trả lời + alias hồ sơ |
| MAUVB B2/B3 | File `.docx` tải về + ảnh thư viện mẫu + mở bằng ≥1 app (ghi tên app) |
| Cleanup | Screenshot/list API sau xóa: 0 bản ghi `QA-AUTOTEST-MAUVB-*` |
