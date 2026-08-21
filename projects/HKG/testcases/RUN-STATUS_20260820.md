# Trạng thái chạy — HKG Smoke Shared

Ngày ghi: 2026-08-20 · cập nhật TC: 2026-08-21 (D-08/10/12/13 + meta Q-HKG-01 / D-17)

## Kết luận

**Chưa chạy được batch** trên web/mobile trong kho này.

| Cổng | Trạng thái |
|---|---|
| Bộ TC | Đã gen — `testcase_HKG_smoke_shared_20260820.xlsx` (**58 TC**) · khớp D-08/10/12/13 · QA review 2026-08-21 (SM_46–58) |
| Tài khoản Q-HKG-01 | **CHƯA CÓ** → mọi case thực thi = `Blocked` (QA sẽ tự tạo `account.md`) |
| Mục tiêu phase (dev) | `D-06` · scope APK `D-07` · checklist `CHECKLIST-APK-20260825.md` |
| App mobile URL/build | Chưa có — điền vào checklist khi nhận APK (mốc 25/8) |
| D-04 phiếu trong Meeting | Vẫn có thể Blocked cho HKG_SM_27 |
| D-17 «chưa ưu tiên» | Ngoài phạm vi — không có TC trong bộ này |

## Việc đã làm thay cho run

1. Xuất đủ artifact gen (blueprint, Excel, charter, questions, Jordan review).
2. Ghi rõ trong từng TC: thiếu tài khoản → Blocked.
3. 2026-08-21: cập nhật expected SM_03/08/24/35 theo D-13/08/10/12; PRE_ACC chờ `account.md`.

## Khi có tài khoản

```text
1. Điền alias vào account.md (không commit)
2. Chạy smoke theo thứ tự HKG_SM_01 → … ưu tiên High
3. HKG_SM_27: Blocked hợp lệ nếu D-04 chưa tích hợp
4. Evidence: ảnh/DOM; PASS phải có bằng chứng (E-03)
5. Ghi đúng text UI badge/phiếu vào evidence (đã chốt D-08 · D-10 · D-12)
```
