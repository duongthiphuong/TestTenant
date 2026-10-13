# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-13T08:38:12.687Z → 2026-10-13T09:16:13.646Z

- Run ID: 202610131538 | Môi trường: stag
- Tiến độ: 41 case · PASS 5 · FAIL 6 · BLOCKED 11 · INVALIDATED 0 · NOT-RUN 19
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 9746243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 9746243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P1ui 202610131538 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1ui 202610131538 Phòng» · phòng QA-AUTOTEST SDC_P1no 202610131538 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1no 202610131538 Phòng» · phòng QA-AUTOTEST SDC_P1sv 202610131538 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1sv 202610131538 Phòng»

## FAIL
### HKG_SDC_14 — Mặc định popup Sắp xếp: thống kê, chưa có sơ đồ, hai danh sách, tìm, lọc, Lưu/Hủy
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; kiểm: {"chưa có sơ đồ":true,"Chọn sơ đồ phòng họp":true,"Danh sách chưa xếp chỗ":true,"Chọn tất cả":true,"Danh sách đã xếp chỗ":true,"Bỏ chọn tất cả":true,"Tìm kiếm theo tên":true,"Lọc theo vai trò":false}.
- Bằng chứng: evidence/HKG_SDC_14/HKG_SDC_14__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_45 — Thêm 2 cá nhân → 2 avatar, thống kê 2/4
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4» (thêm Thư ký + Thành viên bằng nút «+» trên thẻ — UI thật, không có ô tick).
- Bằng chứng: evidence/HKG_SDC_45/HKG_SDC_45__sau-them-2.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_52 — Tìm tên không có → «Không có dữ liệu phù hợp»
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chữ hiện: «Danh sách chưa xếp chỗ Chọn tất cả Không có kết quả phù hợp Danh sách đã xếp chỗ Bỏ chọn tất cả Tất cả các thành phần tham gia chưa được xếp chỗ Lưu Hủy».
- Bằng chứng: evidence/HKG_SDC_52/HKG_SDC_52__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_57 — Lọc vai trò (chưa xếp): mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Giá trị mặc định «»; các mục: . (Spec SDCN-TD_105: Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ — chênh lệch ghi nhận, không kết luận bug.)
- Bằng chứng: evidence/HKG_SDC_57/HKG_SDC_57__danh-sach-vai-tro.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_58 — Lọc «Chủ trì» → chỉ chu_tri
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Chọn được «Chủ trì» = false; hiện Chủ trì = true, Thư ký = true, Hỗ trợ = true.
- Bằng chứng: evidence/HKG_SDC_58/HKG_SDC_58__loc-chu-tri.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_81 — Chọn sơ đồ, không xếp ai → Lưu → mở lại có sơ đồ, 0/4
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Toast Lưu popup «Lưu sơ đồ chỗ ngồi thành công»; Lưu phiên «Cập nhật phiên họp thành công»; mở lại: «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», còn chữ «Chưa có sơ đồ…» = true.
- Bằng chứng: evidence/HKG_SDC_81/HKG_SDC_81__mo-lai.png
- Dọn: phiên af46243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## BLOCKED
### HKG_SDC_46 — Chọn tất cả → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_65 — Bỏ chọn 1 người đã xếp → avatar mất, về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_66 — Bỏ chọn tất cả → mọi người về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_67 — Icon X trên avatar → người đó về chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_69 — Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_72 — Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_73 — Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_85 — Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: phiên b146243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_88 — Xếp chỗ → Lưu popup → Đóng form (không Lưu phiên) → mở lại không có sơ đồ
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: phiên b346243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_92 — Bỏ 1 người bằng X → Lưu → mở lại người đó ở chưa xếp
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: phiên b546243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_122 — Hai phiên cùng phòng: sơ đồ phiên A không ghi sang phiên B
- Priority: P1 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 30000ms exceeded.
- Dọn: A phiên b646243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · B phiên b646243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

## NOT-RUN
### HKG_SDC_09 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] — K-01, chưa chấm; chưa thao tác UI.

### HKG_SDC_26 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] — K-01, chưa chấm; chưa thao tác UI.

### HKG_SDC_27 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] — K-01, chưa chấm; chưa thao tác UI.

### HKG_SDC_90 — 
- Priority: P1 · blockedCause: SPEC
- Thực tế: Kỳ vọng còn [PENDING Q-HKG] — K-01, chưa chấm; chưa thao tác UI.

### HKG_SDC_12 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_SDC_117 — 
- Priority: P1 · blockedCause: GATE
- Thực tế: [security] — lane `security` chưa được gọi tên trong lượt yêu cầu này.

### HKG_SDC_91 — 
- Priority: P1 · blockedCause: ACCOUNT
- Thực tế: Cần tài khoản `nguoi_duyet_tl` (Q-HKG-01 chưa cấp) — không bịa tài khoản.

### HKG_SDC_02 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_03 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_04 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_106 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_107 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_108 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_102 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Case trong phòng họp (chu_tri/thu_ky/thanh_vien vào phòng + popup sơ đồ trong phòng): chưa viết runner ở lượt này — làm ở lượt kế (cần dựng phiên đã bắt đầu).

### HKG_SDC_07 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa chạy trong lượt này (thanh_vien không có lối vào form phiên): cần login thanh_vien kiểm /admin/meetings — làm ở lượt kế.

### HKG_SDC_29 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa dựng runner: cần sửa phòng thêm ảnh JPG / đổi sang ảnh khác / «Đồng bộ từ phiên họp» ở ND / Sao chép phiên — control chưa khảo sát.

### HKG_SDC_93 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa dựng runner: cần sửa phòng thêm ảnh JPG / đổi sang ảnh khác / «Đồng bộ từ phiên họp» ở ND / Sao chép phiên — control chưa khảo sát.

### HKG_SDC_98 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa dựng runner: cần sửa phòng thêm ảnh JPG / đổi sang ảnh khác / «Đồng bộ từ phiên họp» ở ND / Sao chép phiên — control chưa khảo sát.

### HKG_SDC_104 — 
- Priority: P1 · blockedCause: TOOL
- Thực tế: Chưa dựng runner: cần sửa phòng thêm ảnh JPG / đổi sang ảnh khác / «Đồng bộ từ phiên họp» ở ND / Sao chép phiên — control chưa khảo sát.

## PASS
### HKG_SDC_01 — admin_A: tab Sơ đồ → popup Sắp xếp có Lưu · Hủy bấm được
- Priority: P1
- Thực tế: Nút ở tab = true; thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; Lưu bấm được = true; Hủy bấm được = true.
- Bằng chứng: evidence/HKG_SDC_01/HKG_SDC_01__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_19 — Phòng chưa có ảnh sơ đồ → popup «Phòng họp chưa được cấu hình sơ đồ» + Quản lý phòng họp + Xác nhận
- Priority: P1
- Thực tế: Chữ popup: «Chọn sơ đồ phòng họp Phòng họp chưa được cấu hình sơ đồ Quản lý phòng họp Xác nhận»; «Quản lý phòng họp» = true; «Xác nhận» = true.
- Bằng chứng: evidence/HKG_SDC_19/HKG_SDC_19__popup-chon.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_41 — Danh sách chưa xếp: 4 thành phần kèm vai trò, nút Chọn tất cả
- Priority: P1
- Thực tế: Người: {"QA-AUTOTEST Chủ trì":true,"QA-AUTOTEST Thư ký":true,"QA-AUTOTEST Thành viên":true,"QA-AUTOTEST Hỗ trợ":true}; nhãn vai trò: {"Chủ trì":true,"Thư k[ýí]":true,"Cá nhân tham gia":true,"Người hỗ trợ":true}; nhãn thư ký hiện = «Thư ký/Thư kí» (chính tả chấm ở SDC_15).
- Bằng chứng: evidence/HKG_SDC_41/HKG_SDC_41__danh-sach.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_08 — admin_A có quyền quản lý phòng → popup chọn sơ đồ có «Quản lý phòng họp»
- Priority: P1
- Thực tế: Nút «Quản lý phòng họp» trong popup chọn sơ đồ = true (admin_A).
- Bằng chứng: evidence/HKG_SDC_08/HKG_SDC_08__popup-chon.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_49 — Tìm tên đầy đủ «QA-AUTOTEST Thư ký» → chỉ thu_ky
- Priority: P1
- Thực tế: Thư ký hiện = true; Chủ trì/Thành viên/Hỗ trợ hiện = false/false/false.
- Bằng chứng: evidence/HKG_SDC_49/HKG_SDC_49__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt
