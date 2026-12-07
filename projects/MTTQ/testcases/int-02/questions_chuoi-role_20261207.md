# Câu hỏi — chuỗi role INT02_391+ (2026-12-07)

Bám sổ `pending/README.md`. Không tạo mã mới trùng.

| Mã | Cần chốt | Quan sát 07/12 | Ảnh hưởng TC |
|---|---|---|---|
| **Q-MTTQ-119** | Người tạo có «đã tham gia» khi HS ở Ban? | Holder sau CreateManual = **Ủy ban MTTQ tỉnh** (không còn Ban); người tạo **thấy** Processing+detail 200 | 391–392: hành vi cũ 404 **không tái hiện** |
| **Q-MTTQ-165** | Ban tỉnh/xã thấy HS nào; Ban tạo vào bước nào | Ban tỉnh login OK; thấy HS holder MTTQ tỉnh; Ban tạo được, holder cùng MTTQ tỉnh | 394–396 ghi nhận; chờ BA để Pass/Fail cứng |
| **Q-MTTQ-182** | Ban xã còn/bỏ/gộp | `QA-AUTOTEST-ban-xa` **login FAIL** | 398–400 Blocked ACCOUNT |

Ngoài sổ: `QA-AT-mttq-xa-b` login FAIL (ảnh hưởng 404/408 fallback).
