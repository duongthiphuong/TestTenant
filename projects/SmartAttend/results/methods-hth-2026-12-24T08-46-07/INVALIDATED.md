# INVALIDATED — methods-hth-2026-12-24T08-46-07

Lượt này **không được trích số PASS/FAIL phương thức** (`E-04`).

## Dụng cụ đo hỏng
- Bộ đọc toast trả về chuỗi rỗng (`toast=(trống)`).
- Regex từ chối khớp nhãn form «Từ chối mọi lệnh từ server», nên **mọi** punch bị gắn `rejected=true`.
- Hệ quả: MF01/MF02/MV02/MF03 bị FAIL oan; MV01/MP01 PASS không dựa trên toast thật.

## Bằng chứng vẫn giữ
Ảnh punch + lịch sử trong `evidence/` vẫn dùng được để đọc lại. Lượt chấm lại: `methods-hth-rescore-*`.

## Đối chứng
Đọc lại ma trận (RV-*) là đọc UI lịch sử, không đi qua bộ đọc toast — phần đó không bị hủy theo cùng nguyên nhân.
