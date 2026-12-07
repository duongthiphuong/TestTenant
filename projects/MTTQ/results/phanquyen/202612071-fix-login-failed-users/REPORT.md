# Thử tạo lại / reset mk tài khoản login fail — 202612071

| User | Tồn tại | Roles | Reset mk HTTP | Login | Ghi chú |
|---|---|---|---|---|---|
| QA-AT-mttq-xa-b | true | MTTQ_XA_PHUONG | 204 | true |  |
| QA-AUTOTEST-ban-xa | true | — | 204 | true |  |

## Hệ thống
- Role `BAN_DAN_CHU_XA_PHUONG`: **không còn** (chỉ còn `BAN_DAN_CHU_TINH`).
- OU Ban xã Đình Phong: vẫn còn.
- `QA-AUTOTEST-ban-xa`: user còn, OU đúng, nhưng **roles rỗng** → không gán lại được vì thiếu role xã.
