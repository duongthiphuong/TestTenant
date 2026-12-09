# Cách chạy bộ AIS-VID (Tạo video)

## Thứ tự

1. **AI chạy trước** — sheet `AI chạy`
2. **Người chấm sau** — sheet `Manual` (cùng mã ID nếu HYBRID)

## AUTO

- Pass/Fail ngay theo UI/API/metadata (tỉ lệ, duration, mp4, Δ giây).
- Dọn `QA-AUTOTEST` sau case (trừ `SKIP_CLEANUP`).

## HYBRID / HUMAN

1. AI chạy phần kỹ thuật (nút, copy, quota giây, có file video).
2. **Không dọn** video/phiên của các case này.
3. Prefix mô tả `QA-AUTOTEST … AIS-VID-…` để tìm trên UAT.
4. Người chấm nội dung / chữ VI / an toàn trên sheet Manual.
5. Sau khi người chấm xong mới dọn hàng loạt.

## Lưu ý quota

- UI tính **giây**; mỗi lần tạo 3–10 giây.
- Ưu tiên case không gen trước; gen HYBRID có ngân sách.
- Không Pass nội dung video chỉ vì có file mp4.
