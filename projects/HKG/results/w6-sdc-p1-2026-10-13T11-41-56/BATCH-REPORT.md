# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-13T11:41:56.101Z → 2026-10-13T12:07:11.724Z

- Run ID: 202610131841 | Môi trường: stag
- Tiến độ: 16 case · PASS 12 · FAIL 1 · BLOCKED 3 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 3f47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 3f47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P1ui 202610131841 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1ui 202610131841 Phòng» · phòng QA-AUTOTEST SDC_P1no 202610131841 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1no 202610131841 Phòng» · phòng QA-AUTOTEST SDC_P1sv 202610131841 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1sv 202610131841 Phòng»

## FAIL
### HKG_SDC_57 — Lọc vai trò (chưa xếp): mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Giá trị mặc định «Lọc theo vai trò»; các mục: Chủ trì | Thư kí | Khách mời | Đơn vị | Cá nhân tham gia | Người hỗ trợ. (Spec SDCN-TD_105: Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ — chênh lệch ghi nhận, không kết luận bug.)
- Bằng chứng: evidence/HKG_SDC_57/HKG_SDC_57__danh-sach-vai-tro.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## BLOCKED
### HKG_SDC_69 — Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.fill: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_72 — Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_73 — Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## PASS
### HKG_SDC_14 — Mặc định popup Sắp xếp: thống kê, chưa có sơ đồ, hai danh sách, tìm, lọc, Lưu/Hủy
- Priority: P1
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; kiểm: {"chưa có sơ đồ":true,"Chọn sơ đồ phòng họp":true,"Danh sách chưa xếp chỗ":true,"Chọn tất cả":true,"Danh sách đã xếp chỗ":true,"Bỏ chọn tất cả":true,"Tìm kiếm theo tên":true,"Lọc theo vai trò":true}.
- Bằng chứng: evidence/HKG_SDC_14/HKG_SDC_14__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_45 — Thêm 2 cá nhân → 2 avatar, thống kê 2/4
- Priority: P1
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 2/4|Chưa xếp chỗ: 2/4» (thêm Thư ký + Thành viên bằng nút «+» trên thẻ — UI thật, không có ô tick).
- Bằng chứng: evidence/HKG_SDC_45/HKG_SDC_45__sau-them-2.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_46 — Chọn tất cả → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống
- Priority: P1
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; nút «Chọn tất cả» còn hiện = true · enabled=false (TC: ẩn).
- Bằng chứng: evidence/HKG_SDC_46/HKG_SDC_46__sau-them-4.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_58 — Lọc «Chủ trì» → chỉ chu_tri
- Priority: P1
- Thực tế: Chọn được «Chủ trì» = true; hiện Chủ trì = true, Thư ký = false, Hỗ trợ = false.
- Bằng chứng: evidence/HKG_SDC_58/HKG_SDC_58__loc-chu-tri.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_65 — Bỏ chọn 1 người đã xếp → avatar mất, về chưa xếp
- Priority: P1
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4» (bỏ bằng nút «−» đỏ trên thẻ ở «Danh sách đã xếp chỗ» — UI thật không có ô tick + «Bỏ chọn khỏi sơ đồ phòng họp»).
- Bằng chứng: evidence/HKG_SDC_65/HKG_SDC_65__sau-bo-1.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_66 — Bỏ chọn tất cả → mọi người về chưa xếp
- Priority: P1
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4».
- Bằng chứng: evidence/HKG_SDC_66/HKG_SDC_66__sau-bo-tat-ca.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_67 — Icon X trên avatar → người đó về chưa xếp
- Priority: P1
- Thực tế: Thống kê sau bấm X: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4».
- Bằng chứng: evidence/HKG_SDC_67/HKG_SDC_67__truoc-x.png · evidence/HKG_SDC_67/HKG_SDC_67__sau-x.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_81 — Chọn sơ đồ, không xếp ai → Lưu → mở lại có sơ đồ, 0/4
- Priority: P1
- Thực tế: Toast Lưu popup «Lưu sơ đồ chỗ ngồi thành công»; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», còn chữ «Chưa có sơ đồ…» = false.
- Bằng chứng: evidence/HKG_SDC_81/HKG_SDC_81__mo-lai.png
- Dọn: phiên 4b47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_85 — Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ
- Priority: P1
- Thực tế: Trước Hủy: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_85/HKG_SDC_85__mo-lai.png
- Dọn: phiên 4d47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_88 — Xếp chỗ → Lưu popup → Đóng form (không Lưu phiên) → mở lại không có sơ đồ
- Priority: P1
- Thực tế: Toast Lưu popup «Lưu sơ đồ chỗ ngồi thành công»; hộp khi Đóng form «»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_88/HKG_SDC_88__mo-lai.png
- Dọn: phiên 4f47243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_92 — Bỏ 1 người bằng X → Lưu → mở lại người đó ở chưa xếp
- Priority: P1
- Thực tế: Trước Lưu: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4»; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 3/4|Chưa xếp chỗ: 1/4».
- Bằng chứng: evidence/HKG_SDC_92/HKG_SDC_92__mo-lai.png
- Dọn: phiên 5047243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_122 — Hai phiên cùng phòng: sơ đồ phiên A không ghi sang phiên B
- Priority: P1
- Thực tế: Phiên A: «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; phiên B: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_122/HKG_SDC_122__phien-B.png · evidence/HKG_SDC_122/HKG_SDC_122__phien-A.png
- Dọn: A phiên 5247243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · B phiên 5247243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
