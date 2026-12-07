# Jordan review — INT02_391–412 chuỗi role (2026-12-07)

Chấm trên `tc-data/chuoi-role-20261207.mjs` + blueprint + lượt chạy `202612071209-chuoi-role`.
**Không tự sửa** — QA chọn `#…` rồi mới chỉnh (H-01).

## Điểm tổng: 7.5 / 10

Phủ đúng gap Q-119/165/182 + chuỗi đúng vai; gắn R-38/cleanup; runner có bằng chứng.
Trừ điểm vì một số case còn phụ thuộc quan sát / PENDING, và chưa đẩy vào Excel sheet.

## Phát hiện

| # | Mức | Vấn đề | Đề xuất sửa |
|---|---|---|---|
| **#1** | Major | `INT02_394` luôn Passed khi Ban thấy HS — trong khi Q-165 chưa chốt kỳ vọng hẹp | Đổi status thành `Blocked`/`Passed (ghi nhận)` rõ hơn, hoặc tách: sàn Passed + vế phạm vi `[PENDING Q-165]` không map sang cột Passed sheet |
| **#2** | Major | Chưa xuất vào `testcase_MTTQ.xlsx` / Google Sheet «phân quyền» | Chạy script xuất/`themCase` khi QA đồng ý |
| **#3** | Minor | `INT02_404` dùng `mttq-xa-a` thay `mttq-xa-b` khi xa-b login fail | Ghi tiên quyết: ưu tiên xa-b; fallback phải cùng tiêu chí «ngoài luồng tỉnh» |
| **#4** | Minor | `INT02_411` Not test cả lượt — UI «không nút» đã phủ 393/397 nhưng case vẫn chiếm slot | Gộp UI vào 397; giữ 411 chỉ API security, hoặc đánh Skipped khi không gọi lane |
| **#5** | Minor | Holder thực tế «Ủy ban MTTQ tỉnh» vs tên bước «Ban dân chủ» dễ Fail oan nếu ai đó chấm theo chữ Ban | Thêm 1 dòng expected: chấm theo **đơn vị đang giữ API**, không theo nhãn cấu hình bước |
| **#6** | Minor | `INT02_401` G3 một case dài — Fail khó tái lập đúng chặng nếu runner gộp | Bảng chặng trong bangChung đã có; OK giữ G3 hoặc tách 401a–d nếu QA muốn |
| **#7** | Info | Login `BAN_XA` / `MTTQ_XA_B` fail → 398–400, 408 Blocked ACCOUNT | Đúng K-01; cần BA Q-182 + reset MK/OU tài khoản |

## Lượt chạy (bằng chứng)

`results/phanquyen/202612071209-chuoi-role/REPORT.md`

**Passed 17 · Failed 0 · Blocked 4 · Not test 1**

Blocked: 398–400 (Ban xã login), 408 (xa-b login). Not test: 411 (R-43).

## Câu hỏi cho QA (quyết đúng/sai)

Từ đo `202612071207-do-chuoi-role` + chạy trên:

1. **Q-119:** Hiện CreateManual → holder MTTQ tỉnh, người tạo **thấy** HS. Câu «không thấy khi ở Ban» còn đúng không, hay đóng Q-119 = hành vi hiện tại OK?
2. **Q-165:** Ban tỉnh thấy HS đang holder «Ủy ban MTTQ tỉnh» — chấp nhận (quyền trùng MTTQ) hay bắt buộc chỉ khi «đã gửi tới Ban»?
3. **Q-182:** Ban xã không login được — bỏ role / gộp / sửa seed+MK?

Trả lời dạng: `sửa #1,#2` / `giữ nguyên` / chốt Q-…

---

## Đã sửa theo QA «sửa đi» (2026-12-07)

| # | Việc đã làm |
|---|---|
| #1 | `INT02_394` → expected + runner ghi **Blocked PENDING Q-165** (sàn đo trong bangChung, không Passed) |
| #2 | `xuat-chuoi-role-20261207.mjs` + `day-chuoi-role-20261207.mjs` |
| #3 | `INT02_404` tiên quyết/bước: ưu tiên xa-b, fallback xa-a ngoài luồng tỉnh |
| #4 | `INT02_411` chỉ API R-43; UI gộp vào `INT02_397` |
| #5 | Thêm `CHAM_HOLDER` vào expected 391/394/396/397/401/406 |
| #6 | Giữ G3 (không tách) |
| #7 | Info — không sửa code |
