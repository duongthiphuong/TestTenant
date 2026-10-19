# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-19T08:13:07.128Z → 2026-10-19T08:24:18.029Z

- Run ID: 202610191513 | Môi trường: stag
- Tiến độ: 6 case · PASS 6 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610191513 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610191513 Phòng»

## PASS
### HKG_SDC_84 — Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng 4
- Priority: P3
- Thực tế: Double-click Lưu popup: toast «Lưu sơ đồ chỗ ngồi thành công» (số toast «Lưu sơ đồ» = 1); Lưu phiên «Lưu sơ đồ chỗ ngồi thành công | Lưu sơ đồ chỗ ngồi thành công | Cập nhật phiên họp thành công»; mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4», số người ở khu đã xếp = 4; 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_84/HKG_SDC_84__mo-lai.png
- Dọn: phiên 6665243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_86 — Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Trước X: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; popup đóng sau X = true; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_86/HKG_SDC_86__mo-lai.png
- Dọn: phiên 6765243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_87 — Xếp chỗ → F5 → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Trước F5: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; sau F5 form còn mở = true, URL «/admin/meetings?meetingId=6965243a-2c0a-7a5d-1bee-2bb4301715c2» (chỉ ghi nhận); mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_87/HKG_SDC_87__sau-f5.png · evidence/HKG_SDC_87/HKG_SDC_87__mo-lai.png
- Dọn: phiên 6965243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_89 — Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Toast Lưu popup «Lưu sơ đồ chỗ ngồi thành công»; X form: hộp xác nhận «», form đóng = true; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_89/HKG_SDC_89__mo-lai.png
- Dọn: phiên 6a65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_94 — Bỏ 1 người → Hủy / X popup → mở lại giữ bản cũ
- Priority: P2
- Thực tế: Mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Hủy → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → X → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_94/HKG_SDC_94__mo-lai-lan-2.png
- Dọn: phiên 6b65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_95 — Bỏ 1 người → Lưu popup → Đóng form không Lưu → mở lại giữ bản cũ
- Priority: P2
- Thực tế: Mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Lưu popup (toast «Lưu sơ đồ chỗ ngồi thành công») → Đóng form (hộp «») → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» (kỳ vọng giữ 4/4).
- Bằng chứng: evidence/HKG_SDC_95/HKG_SDC_95__mo-lai.png
- Dọn: phiên 6d65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
