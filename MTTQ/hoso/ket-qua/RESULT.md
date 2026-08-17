# Kết quả chạy case — Hồ sơ kiến nghị

Ngày: 2026-08-17 08:01 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../testcase/testcase.md` · Chạy bởi: `MTTQ/qa/engine/run-cases.js` (chỉ đọc)


> File này **chỉ chứa nhóm này**, do runner sinh và **ghi đè mỗi lượt chạy**. Các nhóm khác
> của cùng runner nằm ở `MTTQ/tongquan/` · `MTTQ/hoso/` · `MTTQ/baocao/`; nhóm `PQ` có bộ riêng
> ở `MTTQ/phanquyen/`. Muốn giữ một lượt làm bằng chứng thì chép sang `RESULT-<ngày>.md`.

**PASS 1 · FAIL 0 · BLOCKED 2** trên tổng 3 case

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `INT-03.2` | P0 | Functional | "Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi | ✓ PASS |
| `INT-03.3` | P0 | Data | "Theo dõi" chỉ gom hồ sơ đơn vị ĐÃ TỪNG xử lý, không gom hồ sơ chưa tới lượt | · BLOCKED |
| `INT-05.2` | P0 | Data | Tra cứu bằng mã LUÔN ra; hồ sơ chưa công khai KHÔNG lên trang công khai | · BLOCKED |

## Case BLOCKED — thiếu tiền điều kiện, KHÔNG kết luận

| Case | Lý do |
|---|---|
| `INT-03.3` | không đơn vị nào có hồ sơ ở chế độ Theo dõi để kiểm |
| `INT-05.2` | chưa có hồ sơ test kèm mã tra cứu — chạy fixture-petitions.js |

> `BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

## Case PASS — kèm bằng chứng

| Case | Thực tế | Bằng chứng |
|---|---|---|
| `INT-03.2` | hai tập tách bạch | `Processing=NaN · Following=NaN · giao nhau=0` |