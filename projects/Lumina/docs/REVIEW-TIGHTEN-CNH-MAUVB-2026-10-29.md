# Review siết TC CNH/MAUVB — 2026-10-29

User yêu cầu: review chặt + bổ sung rồi run lại (ủy quyền sửa trong cùng lượt).

> **2026-10-30:** Nội dung siết đã gộp vào nguồn chính `testcases/testcase_Lumina.xlsx`. Bản `.tightened.xlsx` đã bỏ — không còn hai workbook song song.

## Phát hiện đã sửa vào Excel

| # | Mức | Vấn đề | Sửa |
|---|---|---|---|
| 1 | Critical | 75/75 cột K = Passed (Pass giả) | Reset K/L trống toàn bộ CNH/MAUVB/CROSS |
| 2 | Major | MAUVB_10 tự ngưỡng 50MB | Expected Blocked đến Q-LUM-23 |
| 3 | Major | MAUVB_03 tự «< 10MB» | Đổi thành file thăm dò; upload qua «+ Thêm mẫu» |
| 4 | Major | MAUVB_24/27 assert NĐ 30 không legal_refs | Bỏ Pass pháp lý; PENDING |
| 5 | Major | CNH_15 BVA 1000–2000 không spec | EP + Blocked đến Q-LUM-26 |
| 6 | Major | CNH_40/41/43 expected «đủ nghề» | Artifact + Q-LUM-27; pre: trợ lý personal |
| 7 | Major | MAUVB_17/21 lệch UI thật (/ → /mau) | Sửa steps/expected theo UI |
| 8 | Gap | Thiếu CROSS_01/02, Tag chức vụ, nút Thêm mẫu, bot personal vs team | Thêm CNH_46/47, MAUVB_31/32, CROSS_01/02 |

## Reset
- CNH K/L: 45 dòng
- MAUVB K/L: 30 dòng
- Fixes áp: CNH 4 · MAUVB 6

## Case mới
- CNH_46, CNH_47
- MAUVB_31, MAUVB_32, CROSS_01, CROSS_02

## Chưa mở rộng (đúng blueprint Đề xuất)
A6–A7, B4–B5, B8–B10 vẫn Not test / treo Q-LUM.
