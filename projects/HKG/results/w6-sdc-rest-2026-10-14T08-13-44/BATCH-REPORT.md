# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-14T08:13:44.615Z → 2026-10-14T08:37:56.094Z

- Run ID: 202610141513 | Môi trường: stag
- Tiến độ: 20 case · PASS 11 · FAIL 2 · BLOCKED 7 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: —

## FAIL
### HKG_SDC_56 — Tìm `</td>` → không lỗi, «Không có dữ liệu phù hợp», ô giữ nguyên văn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Danh sách: «Danh sách chưa xếp chỗ Chọn tất cả Không có kết quả phù hợp »; ô tìm còn «</td>»; lỗi Console mới = 0.
- Bằng chứng: evidence/HKG_SDC_56/HKG_SDC_56__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_71 — Vệ sinh ô tìm danh sách đã xếp: khoảng trắng, chữ thường, `</td>`
- Priority: P3 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Khoảng trắng: chỉ Thư ký = true; chữ thường: chỉ Thư ký = true; `</td>`: «Không có dữ liệu phù hợp» = false; lỗi Console mới = 0.
- Bằng chứng: evidence/HKG_SDC_71/HKG_SDC_71__td.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

## BLOCKED
### HKG_SDC_44 — «Thêm vào sơ đồ phòng họp» chỉ hiện khi tick ≥ 1 cá nhân
- Priority: P2 · blockedCause: SPEC
- Thực tế: Spec mismatch (R-75): popup thật không có ô tick trên thẻ người (role=checkbox = 0, input/wrapper checkbox = 0) và không có nút «Thêm vào sơ đồ phòng họp» (xuất hiện trong chữ popup = false); mỗi thẻ có nút «+». Không thể chấm hành vi «hiện khi tick ≥ 1» — cần BA/dev xác nhận thiết kế hiện hành (SĐCN-CH_73 vs UI mới).
- Bằng chứng: evidence/HKG_SDC_44/HKG_SDC_44__sau-chon-so-do.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_59 — Lọc nhiều vai trò Chủ trì + Hỗ trợ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_61 — Tìm «QA-AUTOTEST» + lọc Thư ký → chỉ thu_ky; bỏ lọc → đủ 4
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 20000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_64 — Xếp 2 người → danh sách đã xếp đúng 2 người + «Bỏ chọn tất cả»
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở được form Sửa.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_68 — Tìm tên trong danh sách đã xếp → chỉ người đó
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở được form Sửa.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_70 — Danh sách đã xếp: tìm theo đơn vị / vai trò (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở được form Sửa.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_74 — Danh sách đã xếp: lọc nhiều vai trò Thư ký + Hỗ trợ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

## PASS
### HKG_SDC_17 — Zoom 80% / 200%: popup không vỡ, Lưu/Hủy bấm được
- Priority: P3
- Thực tế: (mô phỏng zoom bằng viewport) 80%: Lưu bấm được = true, Hủy = true, hai danh sách hiện đủ = true, chồng nhau = false; 200%: Lưu = true, Hủy = true, hai danh sách hiện = true, chồng = false (bố cục 200% chỉ ghi nhận, xem ảnh).
- Bằng chứng: evidence/HKG_SDC_17/HKG_SDC_17__zoom-80.png · evidence/HKG_SDC_17/HKG_SDC_17__zoom-200.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_18 — Tab / Shift+Tab không lọt ra form sau; Esc / bấm ngoài khi xếp dở (ghi nhận)
- Priority: P3
- Thực tế: Tab×20 + Shift+Tab×5 → tiêu điểm [SSSSSSSSSoSSSSSSSSSSsssss] (S/s = trong popup, F/f = lọt ra form phía sau, o = khác), lọt ra form = 0; thêm Thư ký bằng «+»: «Tổng: 4|Đã xếp chỗ: 1/4|Chưa xếp chỗ: 3/4»; Esc khi xếp dở → popup đóng; bấm ngoài → không thử (popup đã đóng sau Esc) (hai vế này chỉ ghi nhận).
- Bằng chứng: evidence/HKG_SDC_18/HKG_SDC_18__sau-them-1.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_23 — Phòng 2 ảnh: bấm ảnh 1 rồi ảnh 2 → chỉ ảnh 2 được áp
- Priority: P2
- Thực tế: Tick sau khi bấm ảnh 1 rồi ảnh 2 = [false,true] (chỉ ảnh 2 còn tick); pixel giữa canvas [220,30,30] (ảnh 2 là PNG đỏ tổng hợp thay JPG: fixture PNG/JPG cùng xám); còn «Chưa có sơ đồ…» = false.
- Bằng chứng: evidence/HKG_SDC_23/HKG_SDC_23__drawer.png · evidence/HKG_SDC_23/HKG_SDC_23__da-bam-2-anh.png · evidence/HKG_SDC_23/HKG_SDC_23__sau-xac-nhan.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_24 — Phòng chưa có sơ đồ → «Xác nhận» (ghi nhận)
- Priority: P3
- Thực tế: Chữ drawer: «Chọn sơ đồ phòng họp Phòng họp chưa được cấu hình sơ đồ Quản lý phòng họp Xác nhận»; sau «Xác nhận»: drawer đóng, toast «» (hành vi này chỉ ghi nhận); 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_24/HKG_SDC_24__sau-xac-nhan.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_25 — Phòng có ảnh → «Xác nhận» khi chưa bấm ảnh (ghi nhận)
- Priority: P3
- Thực tế: Drawer có 1 ảnh; bấm «Xác nhận» khi chưa chọn: drawer đóng, toast «», popup sơ đồ «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», còn «Chưa có sơ đồ…» = true (chỉ ghi nhận); 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_25/HKG_SDC_25__sau-xac-nhan.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_47 — Kéo thả một cá nhân lên ảnh sơ đồ (ghi nhận)
- Priority: P2
- Thực tế: Kéo thẻ «Thành viên» thả giữa ảnh: thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4», Thành viên ở danh sách đã xếp = false (ghi nhận kéo-thả có tạo avatar hay không; UI thêm bằng nút «+»); 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_47/HKG_SDC_47__truoc-keo.png · evidence/HKG_SDC_47/HKG_SDC_47__sau-tha.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_48 — Phòng chưa cấu hình sơ đồ → thêm cá nhân (ghi nhận)
- Priority: P2
- Thực tế: Phòng không ảnh: nút «+» trên thẻ Thư ký enabled = false; «Chọn tất cả» enabled = false; thống kê «Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4»; Thư ký ở đã xếp = false (chỉ ghi nhận); 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_48/HKG_SDC_48__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_51 — Tìm từ cuối «Hỗ trợ» (bấm icon tìm) → ra Hỗ trợ
- Priority: P2
- Thực tế: Sau icon tìm «Hỗ trợ»: Hỗ trợ = true, Chủ trì/Thư ký/Thành viên = false/false/false.
- Bằng chứng: evidence/HKG_SDC_51/HKG_SDC_51__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_53 — Tìm theo tên đơn vị (ghi nhận phạm vi ô tìm)
- Priority: P2
- Thực tế: Tìm «Phòng Công nghệ thông tin» ở danh sách chưa xếp: còn hiện [không ai] → ô tìm chỉ tìm theo tên (SĐCN-CH_82 vs TD_98: ghi nhận, chưa chấm); 5xx mới = 0.
- Bằng chứng: evidence/HKG_SDC_53/HKG_SDC_53__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_54 — Tìm có khoảng trắng đầu/cuối → cắt khoảng trắng
- Priority: P2
- Thực tế: Tìm «  QA-AUTOTEST Thư ký  »: Thư ký = true, người khác = không.
- Bằng chứng: evidence/HKG_SDC_54/HKG_SDC_54__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»

### HKG_SDC_55 — Tìm chữ thường cùng kết quả; không dấu (ghi nhận)
- Priority: P2
- Thực tế: Chữ thường «qa-autotest thư ký»: Thư ký = true, người khác = không; không dấu «QA-AUTOTEST Thu ky» (chỉ ghi nhận): ra Thư ký.
- Bằng chứng: evidence/HKG_SDC_55/HKG_SDC_55__chu-thuong.png · evidence/HKG_SDC_55/HKG_SDC_55__khong-dau.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «»
