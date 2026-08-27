# Trạng thái chạy — HKG Smoke Shared

Ngày ghi: 2026-08-20 · cập nhật TC: 2026-08-21 · **lượt chạy: 2026-08-27**

## Kết luận lượt 2026-08-27 — phần không cần vai trò phiên họp

Target: `https://hopkhonggiay.ddns.net` · tài khoản: `admin_A`  
Script: `run-no-account-batch.js` · evidence: `results/no-account-2026-08-27T04-51-56/`  
Bổ sung SM_53/54: `results/sm53-54-2026-08-27T04-59-36/`

### Đã chạy xong (không cần Q-HKG-01)

| Kết quả | ID | Ghi chú |
|---|---|---|
| PASS | `HKG_SM_01` | Lượt đầu `high-P0-2026-08-27T04-02-02` |
| PASS | `HKG_SM_02` | Sai MK → «Tên người dùng hoặc mật khẩu không hợp lệ!» |
| PASS | `HKG_SM_04` | admin_A thấy list (caveat: admin ≠ «được mời») |
| PASS | `HKG_SM_05` | Nút **Chỉnh sửa** → modal sửa (`meetingId=` trên URL) |
| PASS | `HKG_SM_46` · `47` | Email sai / không tồn tại — không vào hệ |
| PASS | `HKG_SM_48` · `49` | Quên MK: validation email + email không tồn tại |
| PASS | `HKG_SM_53` | Sao chép phiên + đổi tiêu đề/lịch → thấy trên list |
| FAIL | `HKG_SM_54` | Có tiêu đề trên list; regex 09:00/11:00 không khớp cột thời gian grid — cần mở sửa/chi tiết đối chiếu tay |
| PASS | `HKG_SM_55` · `56` · `57` | Validation giờ/ngày/field bắt buộc — modal không đóng |
| PASS | `HKG_SM_58` | **Hệ cho phép lưu thời gian quá khứ** (Q9 chưa chốt — ghi nhận, không Fail oan) |

### INVALIDATED — cấm trích số

| ID | Lý do |
|---|---|
| `HKG_SM_05` | Lượt `high-P0-2026-08-27T04-02-02` — PASS oan, vẫn ở list |
| `HKG_SM_55` · `56` | Cùng lượt — chưa điền field bắt buộc, đo nhầm validation |

### Vẫn BLOCKED — chờ account / APK / D-04

~24 case **High** còn lại: điểm danh, phát biểu, biểu quyết, phiếu gắn phiên, ghi chú, ủy quyền… → **Q-HKG-01** (10 vai trò).  
`HKG_SM_27` → **D-04** (chưa tích hợp phiếu trong phiên).  
Case `[Mobile]` → chưa có APK.

### Bài học automation (E-01 / D-01)

1. Form **Tạo mới** từ đầu: dropdown **Loại phiên họp** = «Không có dữ liệu» trên UAT → dùng **Sao chép** phiên có sẵn cho SM_53…58.
2. DevExtreme EJ2: click wrapper `.e-input-group`, không click `input[readonly]`; giờ/ngày scope trong `.modal-dialog.modal-fullscreen`.
3. Grid hành động: **Chỉnh sửa** / **Sao chép** / **Xóa** — `button[title=…]`, không phải link tiêu đề.
4. Dọn `QA-AUTOTEST*` sau batch (đã chạy sweeper cuối script).

### Cổng môi trường

- `hopkhonggiay.ddns.net` — HTTP 200, login `admin_A` → `/meetings` OK
- URL TC cũ `qctech.ddns.net:44383` — DNS không resolve

### Chặn tiếp

1. **Permission:** user QA thấy `QA_Qc` trên trang chủ nhưng **AccessDenied** khi mở `/scheduler` — thiếu `MeetingManage.MANAGER_PERSONAL_SCHEDULE` (hoặc role tham gia). Cấp quyền rồi chạy `HKG_SM_08`…
2. Recheck `HKG_SM_54`: mở modal sửa phiên vừa tạo, chụp ngày/giờ thật
3. APK smoke theo `CHECKLIST-APK-20260825.md`
4. Q-HKG-01 còn thiếu: ủy quyền · khách mời · duyệt/chuẩn bị tài liệu

### Lượt 2026-08-27 chiều — fixture QA_Qc

- Thành phần: OK (QA xác nhận QA hỗ trợ cố ý ở Người tham gia)
- **BLOCKED** toàn bộ case trong phiên: `chu_tri` → AccessDenied `/scheduler` — xem `results/high-roles-QA_Qc-2026-08-27/RESULT.md`

## Việc đã làm thay cho full batch (trước 27/08)

1. Xuất đủ artifact gen (blueprint, Excel, charter, questions, Jordan review).
2. Ghi rõ trong từng TC: thiếu tài khoản → Blocked.
3. 2026-08-21: cập nhật expected SM_03/08/24/35 theo D-13/08/10/12; PRE_ACC chờ `account.md`.
