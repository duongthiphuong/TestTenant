# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T08:12:01.772Z → 2026-10-21T08:30:07.556Z

- Run ID: 202610211512 | Môi trường: stag
- Tiến độ: 10 case · PASS 6 · FAIL 0 · BLOCKED 4 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên b16f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2two 202610211512 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2two 202610211512 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610211512 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211512 Phòng» · phòng QA-AUTOTEST SDC_P2drag 202610211512 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2drag 202610211512 Phòng» · phòng QA-AUTOTEST SDC_P2duyet 202610211512 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2duyet 202610211512 Phòng» · phòng QA-AUTOTEST SDC_P2swap 202610211512 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2swap 202610211512 Phòng»

## BLOCKED
### HKG_SDC_83 — Phòng chưa có sơ đồ → Lưu popup (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không dựng được phòng/phiên nền P2no.

### HKG_SDC_90 — Kéo avatar đã lưu sang vị trí khác → Lưu → mở lại
- Priority: P1 · blockedCause: TOOL
- Thực tế: Đã kéo trên canvas và lưu (toast «Lưu sơ đồ chỗ ngồi thành công»; mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»). Sơ đồ Fabric không lộ tọa độ avatar nên không chứng minh được «đúng điểm thả» (E-01). Không ghi PASS.
- Bằng chứng: evidence/HKG_SDC_90/HKG_SDC_90__truoc-keo.png · evidence/HKG_SDC_90/HKG_SDC_90__mo-lai.png
- Dọn: phiên bb6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_91 — Thêm nguoi_duyet_tl vào phiên → xếp → Lưu → mở lại có người đó
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa đo đúng luồng 4 người đã lưu rồi thêm người thứ 5: runner dựng sẵn 5 người; BLOCKED Automation Issue. Quan sát nền — mở lại sơ đồ: «Tổng: 5|Đã xếp chỗ: 5/5|Chưa xếp chỗ: 0/5»; thấy «Người duyệt TL» = true.
- Bằng chứng: evidence/HKG_SDC_91/HKG_SDC_91__mo-lai.png
- Dọn: phiên be6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_93 — Đổi sang ảnh sơ đồ khác khi đã xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: Cannot read properties of null (reading 'click')
- Dọn: phiên bf6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## PASS
### HKG_SDC_84 — Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng 4
- Priority: P3
- Thực tế: Double-click Lưu popup: toast «Lưu sơ đồ chỗ ngồi thành công» (số toast «Lưu sơ đồ» = 1); Lưu phiên «Lưu sơ đồ chỗ ngồi thành công | Lưu sơ đồ chỗ ngồi thành công | Cập nhật phiên họp thành công»; mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4», số người ở khu đã xếp = 4; 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_84/HKG_SDC_84__mo-lai.png
- Dọn: phiên b26f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_86 — Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Trước X: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; popup đóng sau X = true; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_86/HKG_SDC_86__mo-lai.png
- Dọn: phiên b36f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_87 — Xếp chỗ → F5 → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Trước F5: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; sau F5 form còn mở = true, URL «/admin/meetings?meetingId=b46f243a-6fef-d799-739f-841eac673521» (chỉ ghi nhận); mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_87/HKG_SDC_87__sau-f5.png · evidence/HKG_SDC_87/HKG_SDC_87__mo-lai.png
- Dọn: phiên b46f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_89 — Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ
- Priority: P2
- Thực tế: Toast Lưu popup «Lưu sơ đồ chỗ ngồi thành công»; X form: hộp xác nhận «», form đóng = true; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_89/HKG_SDC_89__mo-lai.png
- Dọn: phiên b66f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_94 — Bỏ 1 người → Hủy / X popup → mở lại giữ bản cũ
- Priority: P2
- Thực tế: Mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Hủy → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → X → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4».
- Bằng chứng: evidence/HKG_SDC_94/HKG_SDC_94__mo-lai-lan-2.png
- Dọn: phiên b76f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_95 — Bỏ 1 người → Lưu popup → Đóng form không Lưu → mở lại giữ bản cũ
- Priority: P2
- Thực tế: Mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» → bỏ Thư ký «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» → Lưu popup (toast «Lưu sơ đồ chỗ ngồi thành công») → Đóng form (hộp «») → mở lại «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4» (kỳ vọng giữ 4/4).
- Bằng chứng: evidence/HKG_SDC_95/HKG_SDC_95__mo-lai.png
- Dọn: phiên b96f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
