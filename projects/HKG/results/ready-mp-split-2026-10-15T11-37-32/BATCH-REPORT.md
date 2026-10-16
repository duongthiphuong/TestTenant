# Báo cáo kiểm thử — HKG wave 6 (ready-mp-split)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e   | Tài khoản: admin_A, ready_no_create, ready_no_edit, ready_no_delete
- Thời điểm: 2026-10-15T11:37:32.231Z → 2026-10-15T11:38:37.631Z

- Run ID: 202610151837 | Môi trường: stag
- Tiến độ: 3 case · PASS 3 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 29/29; 3 alias quyền lẻ trong ledger  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_MP_04 — Kiểm UI mẫu phiếu khi thiếu riêng quyền Create
- Priority: P2
- Thực tế: Alias ready_no_create xác nhận Voting=true, Voting.Create=false; admin tạo mẫu bằng UI thành công; có dòng đối chứng; điều kiện ẩn nút=true; action trên dòng=[Sửa | Xóa]; Sao chép chỉ ghi nhận.
- Bằng chứng: evidence/HKG_MP_04/HKG_MP_04__quyen-create.png
- Dọn: Đã dọn mẫu và đọc lại còn 0

### HKG_MP_05 — Kiểm UI mẫu phiếu khi thiếu riêng quyền Edit
- Priority: P2
- Thực tế: Alias ready_no_edit xác nhận Voting=true, Voting.Edit=false; admin tạo mẫu bằng UI thành công; có dòng đối chứng; điều kiện ẩn nút=true; action trên dòng=[Sao chép | Xóa]; Sao chép chỉ ghi nhận.
- Bằng chứng: evidence/HKG_MP_05/HKG_MP_05__quyen-edit.png
- Dọn: Đã dọn mẫu và đọc lại còn 0

### HKG_MP_06 — Kiểm UI mẫu phiếu khi thiếu riêng quyền Delete
- Priority: P2
- Thực tế: Alias ready_no_delete xác nhận Voting=true, Voting.Delete=false; admin tạo mẫu bằng UI thành công; có dòng đối chứng; điều kiện ẩn nút=true; action trên dòng=[Sao chép | Sửa]; Sao chép chỉ ghi nhận.
- Bằng chứng: evidence/HKG_MP_06/HKG_MP_06__quyen-delete.png
- Dọn: Đã dọn mẫu và đọc lại còn 0
