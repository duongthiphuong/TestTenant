# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T08:04:14.523Z → 2026-10-21T08:11:49.341Z

- Run ID: 202610211504 | Môi trường: stag
- Tiến độ: 10 case · PASS 4 · FAIL 0 · BLOCKED 6 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên aa6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên aa6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610211504 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610211504 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610211504 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202610211504 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610211504 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211504 Phòng»

## BLOCKED
### HKG_SDC_74 — Danh sách đã xếp: lọc nhiều vai trò Thư ký + Hỗ trợ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_76 — Trong phòng: phóng to / full màn hình → avatar giữ đúng vị trí tương đối
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không đo được «avatar giữ đúng vị trí tương đối» (phóng to / full màn hình): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png

### HKG_SDC_77 — Trong phòng: từ full màn hình về kích thước mặc định → avatar không lệch
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không đo được «avatar giữ đúng vị trí tương đối» (từ full màn hình về mặc định): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png

### HKG_SDC_78 — Trong phòng: xoay 180° → avatar không lệch khỏi ảnh
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không đo được «avatar giữ đúng vị trí tương đối» (xoay 180°): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png

### HKG_SDC_79 — Trong phòng: phóng to kết hợp xoay 180° → avatar không lệch
- Priority: P3 · blockedCause: TOOL
- Thực tế: Không đo được «avatar giữ đúng vị trí tương đối» (phóng to + xoay 180°): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png

### HKG_SDC_82 — Phiên Bản nháp: xếp 2 người → Lưu popup → Lưu phiên → «Gửi Duyệt» → mở lại giữ sơ đồ
- Priority: P2 · blockedCause: DATA
- Thực tế: Cần phiên Bản nháp. API dựng hiện có chỉ Công bố hoặc Chờ duyệt. Không bịa trạng thái nháp.

## PASS
### HKG_SDC_63 — Chưa xếp ai: danh sách đã xếp hiện chữ rỗng
- Priority: P2
- Thực tế: Khu «Danh sách đã xếp chỗ»: «Danh sách đã xếp chỗ Bỏ chọn tất cả Tất cả các thành phần tham gia chưa được xếp chỗ Lưu Hủy» (spec SĐCN-CH_87 «Chưa có vị…» — lệch spec, ghi nhận).
- Bằng chứng: evidence/HKG_SDC_63/HKG_SDC_63__popup.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_64 — Xếp 2 người → danh sách đã xếp đúng 2 người + «Bỏ chọn tất cả»
- Priority: P2
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 2/4|Chưa xếp chỗ: 2/4»; khu đã xếp: Chủ trì = true, Thành viên = true, Thư ký/Hỗ trợ = false/false; «Bỏ chọn tất cả» enabled = true (xếp bằng nút «+» trên thẻ).
- Bằng chứng: evidence/HKG_SDC_64/HKG_SDC_64__sau-xep-2.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_68 — Tìm tên trong danh sách đã xếp → chỉ người đó
- Priority: P2
- Thực tế: Đã xếp sau tìm «QA-AUTOTEST Chủ trì»: Chủ trì = true, người khác = không.
- Bằng chứng: evidence/HKG_SDC_68/HKG_SDC_68__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_75 — Trong phòng: ảnh vừa khung, có icon đổi kích thước (toolbar)
- Priority: P2
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; canvas 1390×490 trong khung = true; toolbar (title): [Thay đổi sơ đồ phòng họp | Hiển thị kích thước gốc | Xoay dọc sơ đồ] — icon thật «Hiển thị kích thước gốc» (TC: «Hiển thị kích thước vừa màn hình», lệch nhãn ghi nhận); bấm đổi → [Thay đổi sơ đồ phòng họp | Hiển thị vừa với màn hình | Xoay dọc sơ đồ].
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png
- Dọn: phiên ae6f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
