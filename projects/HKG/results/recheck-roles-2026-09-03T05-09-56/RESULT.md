# Recheck phân quyền + SM_08/09 — 2026-09-03T05-09-56

- URL: `https://hopkhonggiay.ddns.net`
- Phiên: `QA_QC2`
- permissionOkForSm08: **true**

## Permission gate
| Alias | Gate | /scheduler denied | /meetings denied | Home có QA_QC2 |
|---|---|---|---|---|
| chu_tri | OK | false | false | true |
| thu_ky | OK | false | false | true |
| ho_tro | OK | false | false | true |
| thanh_vien | OK | false | false | true |
| quan_ly | OK | true | false | false |
| admin_A | OK | false | false | true |

## Results
PASS 0 · FAIL 0 · BLOCKED 2
- **HKG_SM_08** BLOCKED — Vào được phiên nhưng không thấy nút Bắt đầu phiên họp — có thể đã bắt đầu hoặc UI khác
- **HKG_SM_09** BLOCKED — Chưa vào được trạng thái đang diễn ra / không thấy Điểm danh