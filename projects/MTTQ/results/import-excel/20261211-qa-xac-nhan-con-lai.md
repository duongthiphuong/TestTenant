# Case còn cần xác nhận — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày đưa QA: 11/12/2026
- Tài khoản: admin
- Phạm vi: case chưa có quyết định QA. Case đã confirm không đưa lại.

Cập nhật 14/12/2026: QA đã chốt PASS `TC_IMP_657`, `658`, `659`, `660`, `662`, `176`, `226`, `830` tại `20261214-qa-xac-nhan-dot-7.md`. `TC_IMP_700`: QA chốt PASS ngày 14/12/2026. `TC_IMP_701` lúc đó kết luận sai và log L-94.

Cập nhật 15/12/2026: QA chốt PASS các case đợt 8 gồm `TC_IMP_703`, `704`, `705`, `707`, `361`, `362`, `364`, `365`, `366`, `367` tại `20261215-qa-xac-nhan-dot-8.md`. Cùng ngày QA chốt D-37; L-81 và L-94 gỡ khỏi sổ, ghi `not-a-bug.md`. Đợt 9: QA trả lời «ok», PASS `TC_IMP_368` và `TC_IMP_765` tại `20261215-qa-xac-nhan-dot-9.md`.

Cập nhật 15/12/2026 chiều: QA nói không cần case 100000 dòng, test biên đã đủ; đo lại các case còn lại bằng file một dòng. `TC_IMP_800` ghi nhận bỏ theo quyết định này, chưa ghi PASS. Số đo nằm ở `20261215-mot-dong-con-lai/` và `20261215-mot-dong-con-lai-lan2/`.

Cập nhật 15/12/2026 (đợt 10): QA chốt PASS toàn bộ case đã đo còn lại trừ `TC_IMP_348` (BUG → L-95). Chi tiết `20261215-qa-xac-nhan-dot-10.md`. Danh sách «Đã đo, chờ quyết định» đã hết.

## Đã đo, chờ quyết định

*(trống)*

## Bỏ theo quyết định QA

| Case | Ghi nhận |
|---|---|
| TC_IMP_800 | QA 15/12/2026: không cần test 100000 dòng; test biên đã đủ. Không chạy file 100000 dòng. |

## BLOCKED

| Case | Ghi nhận |
|---|---|
| TC_IMP_059 | Chưa dựng được Excel Table trong file. |
| TC_IMP_100 | File 16384 cột chưa dựng. |
| TC_IMP_812 | Đăng nhập `QA-AT-norole` lần trước không thành. |
| TC_IMP_831 | Máy không có Mozilla Firefox. |
| TC_IMP_832 | Máy Windows không có Safari. |
