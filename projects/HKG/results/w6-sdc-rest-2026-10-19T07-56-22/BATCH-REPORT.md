# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-19T07:56:22.012Z → 2026-10-19T08:00:41.052Z

- Run ID: 202610191456 | Môi trường: stag
- Tiến độ: 5 case · PASS 1 · FAIL 0 · BLOCKED 4 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phòng QA-AUTOTEST SDC_P2sv 202610191456 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610191456 Phòng»

## BLOCKED
### HKG_SDC_05 — ho_tro chỉ xem sơ đồ trong phòng, không có nút sắp xếp
- Priority: P2 · blockedCause: ENV
- Thực tế: ho_tro không vào được phòng (L-02). ho_tro: URL «/admin/meetings/scheduler?meetingId=5665243a-f8b7-7bdf-e79a-f69ce50d821c»; màn hình: «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST Hỗ trợ <email> 99+ Quản lý lịch cá nhân Theo dõi và quản lý các cuộc họp cá nhân»
- Dọn: phiên 5665243a: deletes:403→cancel:200→deletes:204; còn 0 phiên

### HKG_SDC_76 — Trong phòng: phóng to / full màn hình → avatar giữ đúng vị trí tương đối
- Priority: P2 · blockedCause: TOOL
- Thực tế: Không đo được «avatar giữ đúng vị trí tương đối» (phóng to / full màn hình): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png

### HKG_SDC_06 — Khách mời chỉ xem sơ đồ — cần tài khoản khách mời đăng nhập được
- Priority: P2 · blockedCause: ACCOUNT
- Thực tế: Chưa có tài khoản khách mời đăng nhập được (Q-HKG-01) — Blocked ngay, không tạo dữ liệu. Không bịa tài khoản.

### HKG_SDC_10 — Tài khoản chỉ có quyền Quản lý phòng họp: vào được Phòng họp, không có lối vào sơ đồ của phiên
- Priority: P2 · blockedCause: ACCOUNT
- Thực tế: Chưa có tài khoản chỉ có quyền Quản lý phòng họp (Q-HKG-167 đã đóng theo R-34 nhưng tài khoản chia quyền lẻ vẫn chưa có trong account.md). Blocked ACCOUNT, không tạo dữ liệu.

## PASS
### HKG_SDC_75 — Trong phòng: ảnh vừa khung, có icon đổi kích thước (toolbar)
- Priority: P2
- Thực tế: Thống kê «Tổng: 4|Đã xếp chỗ: 4/4|Chưa xếp chỗ: 0/4»; canvas 1390×490 trong khung = true; toolbar (title): [Thay đổi sơ đồ phòng họp | Hiển thị kích thước gốc | Xoay dọc sơ đồ] — icon thật «Hiển thị kích thước gốc» (TC: «Hiển thị kích thước vừa màn hình», lệch nhãn ghi nhận); bấm đổi → [Thay đổi sơ đồ phòng họp | Hiển thị vừa với màn hình | Xoay dọc sơ đồ].
- Bằng chứng: evidence/HKG_SDC_75/HKG_SDC_75__mac-dinh.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-doi-kich-thuoc.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-1.png · evidence/HKG_SDC_75/HKG_SDC_75__sau-xoay-2.png
- Dọn: phiên 5865243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
