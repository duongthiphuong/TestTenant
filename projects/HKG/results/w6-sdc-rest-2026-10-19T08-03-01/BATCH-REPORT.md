# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-19T08:03:01.327Z → 2026-10-19T08:05:48.823Z

- Run ID: 202610191503 | Môi trường: stag
- Tiến độ: 6 case · PASS 1 · FAIL 0 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610191503 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610191503 Phòng»

## BLOCKED
### HKG_SDC_83 — Phòng chưa có sơ đồ → Lưu popup (ghi nhận)
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không dựng được phòng/phiên nền P2no.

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
### HKG_SDC_75 — Trong phòng: ảnh vừa khung, có icon đổi kích thước (toolbar)
- Priority: P2
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; canvas 1390×490 trong khung = true; toolbar (title): [Thay đổi sơ đồ phòng họp | Hiển thị kích thước gốc | Xoay dọc sơ đồ] — icon thật «Hiển thị kích thước gốc» (TC: «Hiển thị kích thước vừa màn hình», lệch nhãn ghi nhận); bấm đổi → [Thay đổi sơ đồ phòng họp | Hiển thị vừa với màn hình | Xoay dọc sơ đồ].
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png
- Dọn: phiên 5c65243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
