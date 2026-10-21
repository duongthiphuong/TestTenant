# Báo cáo kiểm thử — HKG Quản trị phiên (nửa sau)

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://hopkhonggiay.ddns.net`
- **Commit:** `2382e76` (nhánh `main`) — ⚠ **cây làm việc BẨN**, mã đang chạy khác mã đã commit
- **Thời điểm:** 2026-10-21T06:01:58.676Z
- **Tài khoản:** adm***
- **Run ID:** `202610211254`
- **Ghi chú:** bundle https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl
- Thời điểm chạy: 2026-10-21T05:54:30.390Z → 2026-10-21T06:01:58.676Z
- Run ID: 202610211254 | Môi trường: stag | Script: projects/HKG/run-w4-qtp-b.js
- Tiến độ: 11 dòng · PASS 3 · FAIL 1 · BLOCKED 7 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity (29 đạt), alias + fixture + BASE
- Cổng môi trường: ĐẠT — admin_A vào được Trang chủ, API by-username 200
- Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (4 mẫu)
- Phân tầng: T2 (Playwright, logic cố định). T1: 0. T3: 0.
- Lane: ui. Không chạy security, không chạy perf, không chạy et.

## Giới hạn của phép đo này

- Chỉ HKG_QTP_56–106, trừ case đã có kết quả đo và trừ 93–99 cùng mọi case [security]/XSS/IDOR.
- Không đụng QTP_01–55. Không bấm «Bắt đầu phiên». Không đổi vai trò tài khoản.
- Không tạo bug ticket. FAIL là Potential Failure.

## FAIL

### HKG_QTP_58 — Lọc «Chờ duyệt» rồi tick ô chọn tất cả ở header → chỉ chọn các dòng đang hiển thị
- Sau lọc Chờ duyệt, dòng đang tick: (không đọc được). Bỏ lọc, ô TL1 đang tick=false.
- Thực tế: tick khi lọc: []; TL1 còn tick sau Tổng=false
- Bằng chứng: evidence/HKG_QTP_58/HKG_QTP_58__loc-chon-tat.png, evidence/HKG_QTP_58/HKG_QTP_58__bo-loc.png
- Nhãn: Potential Failure — QA xác nhận; KHÔNG log bug (H-02)

## BLOCKED

### HKG_QTP_61 — [Spec UI cũ] Duyệt cả nội dung ND1 QA (2 tài liệu) → chỉ tài liệu ND1 «Đã duyệt», tài liệu ND2 QA giữ Chờ duyệt
- Thấy nhánh hoặc nút nhưng không có control «Duyệt cả nội dung» để bấm — không suy ra PASS. Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610211254 QA-AUTOTEST QTP_61 202610211254 CĐ1 QA-AUTOTEST QTP_61 202610211254 TL2.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610211254 TL1.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].
- Thực tế: Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610211254 QA-AUTOTEST QTP_61 202610211254 CĐ1 QA-AUTOTEST QTP_61 202610211254 TL2.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610211254 TL1.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].
- Bằng chứng: evidence/HKG_QTP_61/HKG_QTP_61__cay.png
- blockedCause: SPEC

### HKG_QTP_62 — Từ chối tất cả rồi Duyệt tất cả tài liệu của phiên — có nút không; có thì mọi tài liệu Chờ duyệt đổi trạng thái — ghi nhận
- Không có nút «Duyệt tất cả» / «Từ chối tất cả» (Q-HKG-149). Không bấm Duyệt thường để khỏi đo nhầm.
- Thực tế: Nút trên panel: Trang chủ | Quản lý phiên họp | Phiên họp | Khách mời | Lịch họp cá nhân | Lịch họp đơn vị | Quản lý phiếu | Thư viện tài liệu | Biểu mẫu | Tải ứng dụng | Đóng menu | Thông báo | Làm mới | Thêm mới | Tìm kiếm nâng cao | Quản trị | Sao chép | Sửa | Xóa | Đóng | Bắt đầu phiên họp | Tài liệu | Phiếu biểu quyết | Thành phần tham dự | Tổng: 2
- Bằng chứng: evidence/HKG_QTP_62/HKG_QTP_62__thanh-cong-cu.png
- blockedCause: SPEC

### HKG_QTP_63 — nguoi_duyet_tl chỉ được gán duyệt chủ đề thuộc ND1 tick tài liệu cả ND1 và ND2 → Duyệt: chỉ ND1 đổi, ND2 bị chặn
- Chưa gắn được hai nội dung với hai người duyệt khác nhau trong form (ô theo nội dung chưa chốt — Q-HKG-49). Không chấm phân quyền ND1/ND2 bằng một chủ đề.
- Thực tế: HKG_QTP_63 chưa có hai chủ đề hai người duyệt.
- Bằng chứng: evidence/HKG_QTP_63/HKG_QTP_63__chua-du-du-lieu.png
- blockedCause: DATA

### HKG_QTP_64 — Tài liệu Chờ duyệt: người tải và chu_tri thấy; ho_tro (không phải người chuẩn bị) không thấy ở màn chờ
- Tiên quyết «thanh_vien tải TL1» chưa dựng (menu «Thêm tài liệu Thêm nhóm tài liệu»). Quan sát thêm, không chấm: chu_tri thấy file admin tải=true; thanh_vien thấy=false; ho_tro thấy=false.
- Thực tế: chu_tri=true; thanh_vien=false; ho_tro=false
- Bằng chứng: evidence/HKG_QTP_64/HKG_QTP_64__chu-tri.png, evidence/HKG_QTP_64/HKG_QTP_64__tv-tai-lieu.png, evidence/HKG_QTP_64/HKG_QTP_64__ho-tro.png
- blockedCause: DATA

### HKG_QTP_65 — Tài liệu Bị từ chối: thành phần khác (ho_tro) có thấy không — ghi nhận
- Q-HKG-150 ghi nhận: sau Từ chối, thanh_vien thấy TL1 ở tài liệu cá nhân=false; ho_tro thấy=false. File do admin_A tải, không phải thanh_vien.
- Thực tế: API REJECTED; ho_tro thấy=false
- Bằng chứng: evidence/HKG_QTP_65/HKG_QTP_65__tv-tai-lieu.png, evidence/HKG_QTP_65/HKG_QTP_65__ho-tro.png
- blockedCause: SPEC

### HKG_QTP_66 — Tài liệu Đã duyệt với «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu» chỉ thanh_vien → thanh_vien thấy, ho_tro không thấy
- Cấu hình truy cập không giữ đúng một mình thanh_vien (đồng bộ tắt=true, chọn=true, thẻ mở lại=trống, toast «Cập nhật phiên họp thành công»). Không chấm vế ai được thấy.
- Thực tế: chips=; syncOff=true
- Bằng chứng: evidence/HKG_QTP_66/HKG_QTP_66__mo-lai.png
- blockedCause: DATA

### HKG_QTP_67 — Tài liệu có Hạn truy cập đã qua: người có quyền sửa vẫn thấy ở panel, thành phần khác không thấy — ghi nhận (kể cả đặt được ngày quá khứ không)
- Q-HKG-133: mở form sửa hạn=false. Chưa gõ ngày quá khứ nếu không thấy ô Hạn truy cập. Dialog: «QA-AUTOTEST QTP_67 202610211254
 22/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph».
- Thực tế: opened=false; dialog=QA-AUTOTEST QTP_67 202610211254
 22/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph
- Bằng chứng: evidence/HKG_QTP_67/HKG_QTP_67__sua.png
- blockedCause: SPEC

## PASS

HKG_QTP_56, HKG_QTP_57, HKG_QTP_105

## NOT-RUN

(không có)

## Dọn dẹp

- Đã xóa theo id đã tạo: 10 sạch / 0 lỗi
- Sweeper dọn thêm: 0
- Đọc lại phiên QA-AUTOTEST đúng RUN_ID của runner này (không tính QTP_01–55): còn 0

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài các tab đã có trong case | — | chưa |

## Sổ câu hỏi

### Q-run-1 — Nút khi chưa chọn
- Phát sinh ở: HKG_QTP_57
- Vấn đề: Q-HKG-149: Duyệt=disabled; Từ chối=disabled.

### Q-run-2 — [Spec UI cũ] Duyệt cả nội dung ND1 QA (2 tài liệu) → chỉ tài liệu ND1 «Đã duyệt», tài liệu ND2 QA giữ Chờ duyệt
- Phát sinh ở: HKG_QTP_61
- Vấn đề: Thấy nhánh hoặc nút nhưng không có control «Duyệt cả nội dung» để bấm — không suy ra PASS. Cây: « Tiêu đề Thành phần chuẩn bị Hạn truy cập Trạng thái Hành động QA-AUTOTEST QTP_61 202610211254 QA-AUTOTEST QTP_61 202610211254 CĐ1 QA-AUTOTEST QTP_61 202610211254 TL2.pdf admin Chờ duyệt QA-AUTOTEST QTP_61 202610211254 TL1.pdf admin Chờ duyệt QA-AUTOTEST ND1 QTP_61 QA-AUTOTEST ND2 QTP_61 ». Nút liên quan: Đã duyệt: 0/2 | Từ chối: 0/2 | Chờ duyệt: 2/2 | Duyệt | Từ chối | Từ chối duyệt. File: ["WAIT_APPROVE","WAIT_APPROVE"].

### Q-run-3 — Duyệt tất cả
- Phát sinh ở: HKG_QTP_62
- Vấn đề: Nút thấy: không có Duyệt tất cả / Từ chối tất cả

### Q-run-4 — Từ chối tất cả rồi Duyệt tất cả tài liệu của phiên — có nút không; có thì mọi tài liệu Chờ duyệt đổi trạng thái — ghi nhận
- Phát sinh ở: HKG_QTP_62
- Vấn đề: Không có nút «Duyệt tất cả» / «Từ chối tất cả» (Q-HKG-149). Không bấm Duyệt thường để khỏi đo nhầm.

### Q-run-5 — ho_tro thấy tài liệu từ chối
- Phát sinh ở: HKG_QTP_65
- Vấn đề: ho_tro thấy TL1=false

### Q-run-6 — Tài liệu Bị từ chối: thành phần khác (ho_tro) có thấy không — ghi nhận
- Phát sinh ở: HKG_QTP_65
- Vấn đề: Q-HKG-150 ghi nhận: sau Từ chối, thanh_vien thấy TL1 ở tài liệu cá nhân=false; ho_tro thấy=false. File do admin_A tải, không phải thanh_vien.

### Q-run-7 — Hạn truy cập quá khứ
- Phát sinh ở: HKG_QTP_67
- Vấn đề: Mở sửa=false; dialog «QA-AUTOTEST QTP_67 202610211254
 22/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph»

### Q-run-8 — Tài liệu có Hạn truy cập đã qua: người có quyền sửa vẫn thấy ở panel, thành phần khác không thấy — ghi nhận (kể cả đặt được ngày quá khứ không)
- Phát sinh ở: HKG_QTP_67
- Vấn đề: Q-HKG-133: mở form sửa hạn=false. Chưa gõ ngày quá khứ nếu không thấy ô Hạn truy cập. Dialog: «QA-AUTOTEST QTP_67 202610211254
 22/10/2026
 09:00 - 11:00
Công bố
Bắt đầu phiên họp
Tài liệu
Phiếu biểu quyết
Thành phần tham dự
Lọc theo thành phần chuẩn bị
Tổng: 1
Đã duyệt: 1/1
Từ chối: 0/1
Chờ duyệt: 0/1
Duyệt
Từ chối
	Tiêu đề	Thành ph».
