# Full TL D-102 — 2026-11-18T11-32-48

- UI: `https://imeeting.ddns.net`
- API: `https://hopkhonggiay.ddns.net`
- Alias: `admin_A` (docs/account.md)
- Bundle: `https://imeeting.ddns.net/assets/app-DAPLf2jC.js`
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Commit: xem `RESULT.json` → fingerprint.repoCommit
- **Lượt bị cắt:** sau ~T+35 phút môi trường `imeeting`/`hopkhonggiay` mất kết nối (`ERR_QUIC_PROTOCOL_ERROR` / `ERR_CONNECTION_TIMED_OUT`). Các case từ `HKG_TLT_135` trở đi ghi `BLOCKED` vì ENV, không phải kết luận sản phẩm.
- **Không dùng số PASS/FAIL của nửa sau làm báo cáo chính thức cho toàn sheet** (E-04). Nửa trước (trước mất mạng) còn giá trị đo.

## Tổng (file RESULT lúc dừng)

| Status | Số |
|---|---|
| PASS | 10 |
| FAIL | 2 |
| BLOCKED | 23 (gồm ENV + tool) |
| Đã chạy | 35 / 48 |
| Chưa chạy | 13 (TLT_117…134 còn lại sau khi kill) |

## Kết quả từng case

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | PASS | Có Tài liệu chung, không chủ đề (+ Đồng bộ qua Cấu hình) |
| HKG_TLC_115 | BLOCKED | Không thấy Thêm tài liệu / input file |
| HKG_TLC_117 | BLOCKED | Timeout công tắc Tự động duyệt (tool; đã sửa helper sau lượt) |
| HKG_TLC_118 | BLOCKED | Không thấy Thêm tài liệu |
| HKG_TLC_119 | BLOCKED | Không có tab Nội dung (regex tab; đã sửa helper sau lượt) |
| HKG_TLC_121 | PASS | Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB |
| HKG_TLC_138 | PASS | Cấu hình nhóm; Đồng bộ từ phiên họp có |
| HKG_TLT_108 | BLOCKED | Không thấy Thêm tài liệu |
| HKG_TLT_109 | BLOCKED | Không lưu/mở lại |
| HKG_TLT_110 | PASS | Không có nút xóa trên nhóm gốc |
| HKG_TLT_111 | FAIL | Không thấy nhóm mới sau Thêm nhóm |
| HKG_TLT_112 | BLOCKED | Timeout click Thêm nhóm |
| HKG_TLT_113 | PASS | ⚠ đo độ dài tên lệch (scrape DOM quá rộng) — cần remeasure |
| HKG_TLT_114 | PASS | Không lưu 257 (len quan sát ≤256) |
| HKG_TLT_115 | PASS | Không lưu tên trắng |
| HKG_TLT_116 | FAIL | Trim tên nhóm chưa đúng kỳ vọng |
| HKG_TLT_119 | PASS | Xóa nhóm kèm file |
| HKG_TLT_120 | BLOCKED | Timeout click Thêm nhóm |
| HKG_TLT_122 | PASS | XSS tên nhóm không vào title trang |
| HKG_TLT_126 | PASS | Đồng bộ mặc định Bật |
| HKG_TLT_128 | BLOCKED | Tab Nội dung |
| HKG_TLT_135+ | BLOCKED | ENV mất mạng |

## FAIL nghi sản phẩm (cổng QA — chưa log bug)

1. **HKG_TLT_111** — Thêm nhóm bằng «+»/Thêm nhóm không thấy nhóm mới sau thao tác (có ảnh evidence).
2. **HKG_TLT_116** — Tên có khoảng trắng đầu/cuối: giá trị đọc lại chưa trim như kỳ vọng.

## Việc còn lại khi site lên lại

1. Remeasure: TLC_115/117/118/119, TLT_108/109/111/112/113/116/120/128/135 + các case đa vai còn lại.
2. Cleanup residual `QA-AUTOTEST` theo RUN `202611181132` (D-01).
3. Runner: `node --use-system-ca projects/HKG/run-full-tl-d102.cjs` (đã vá helper Cấu hình / Thêm nhóm / upload / tab Nội dung).
