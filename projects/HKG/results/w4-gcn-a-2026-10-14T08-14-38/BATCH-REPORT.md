# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_01–60)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js
- Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-14T08:14:38.816Z → 2026-10-14T08:38:14.134Z
- Run ID: 202610141514 | Môi trường: stag
- Tiến độ: 46 case · PASS 4 · FAIL 1 · BLOCKED 41 · NOT-RUN 0 · OBSERVED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity + vệ sinh 1/1 bắt trùng, fixture, 4 alias · Vệ sinh dữ liệu: chưa chấm
- Cổng môi trường: ĐẠT — canary «Tài liệu cá nhân» thấy chủ đề (evidence/CANARY/CANARY__tai-lieu-ca-nhan.png)
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy (không được gọi tên).

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên», không đổi vai trò, không đụng GCN_61 trở đi, không đụng dữ liệu agent Thư viện.
- Case trong phòng của `thanh_vien` cần phiên «Đang diễn ra». Lượt này không bắt đầu phiên (phiên đã bắt đầu khó xóa sạch — Q-HKG-106).
- Q-HKG-26 chưa chốt [MAX_SIZE] → HKG_GCN_16 không sinh file, không tự đặt ngưỡng.
- Nhãn lệch spec UI cũ ghi «Spec mismatch», không kết luận bug và không tạo ticket.

## FAIL
### HKG_GCN_08 — Màn chờ: 4 tài liệu chưa gửi / Chờ duyệt / Đã duyệt / Bị từ chối → mỗi bộ lọc ra đúng 1 dòng, bộ lọc đang chọn nổi bật, Tổng = 4
- Ưu tiên: P1
- Thực tế: HKG_GCN_08: vừa mở «Tổng: 4 · Đã duyệt: 0/4 · Từ chối: 0/4 · Chờ duyệt: 3/4» đoạn «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST»; Đã duyệt có CN3=false CN1=false; Từ chối CN4=false; Chờ CN2=true; Tổng đủ 4=true.
- Bằng chứng: evidence/HKG_GCN_08/HKG_GCN_08__mo-tai-lieu.png · evidence/HKG_GCN_08/HKG_GCN_08__vua-mo.png · evidence/HKG_GCN_08/HKG_GCN_08__loc-da-duyet.png · evidence/HKG_GCN_08/HKG_GCN_08__loc-tu-choi.png · evidence/HKG_GCN_08/HKG_GCN_08__loc-cho.png · evidence/HKG_GCN_08/HKG_GCN_08__loc-tong.png
- Dọn: file còn 2; phiên còn 0

## BLOCKED
### HKG_GCN_02 — Trong phòng: thanh_vien mở panel Tài liệu → tab «Cá nhân» có đủ control Tài liệu cá nhân như TLCN_2; không có tab thì ghi đường mở thật
- Ưu tiên: P0 · nguyên nhân: ENV
- Thực tế: HKG_GCN_02: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_03 — Trong phòng: tab «Cá nhân» liệt kê cả tài liệu đã gửi lên phiên (kèm trạng thái Chờ duyệt) và tài liệu chưa gửi của chính thanh_vien
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_03: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_04 — Tài liệu cá nhân thêm ở màn chờ hiện trong phòng và tài liệu thêm trong phòng hiện ở màn chờ (cùng một kho)
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_04: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_06 — Trong phòng: gõ «CN1» vào ô tìm tab «Cá nhân» → chỉ ra CN1 kèm đường dẫn chủ đề
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_06: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_07 — Trong phòng: gõ `</table>` vào ô tìm tab «Cá nhân» → hiển thị dạng chữ, không thực thi, không vỡ panel
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_07: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_10 — Trong phòng: lọc «Chờ duyệt» + từ khóa «CNx» → chỉ ra tài liệu thỏa cả hai điều kiện
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_10: thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_12 — Trong phòng: thanh_vien thêm CN2.docx vào CĐ1 ở tab «Cá nhân» → có trong Tài liệu cá nhân, chưa gửi
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_12: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_13 — Trong phòng: chọn TV.pdf từ Thư viện cá nhân → có trong Tài liệu cá nhân
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_13: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_20 — Trong phòng: Thêm nhóm tài liệu → tự tạo «Nhóm tài liệu mới», lần 2 «Nhóm tài liệu mới (1)», không popup — ghi nhận khác màn chờ
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_20: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_21 — Trong phòng: thêm 2 file (CN1.pdf, CN2.docx) vào một nhóm tài liệu cá nhân → nhóm có đủ 2 file
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_21: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_22 — Trong phòng: sửa tên tài liệu cá nhân dài 255 ký tự → lưu đủ 255
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_22: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_23 — Trong phòng: sửa tên tài liệu cá nhân dài 256 ký tự → ghi nhận lưu đủ hay bị cắt
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_23: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_24 — Trong phòng: nhập tên tài liệu cá nhân 257 ký tự → không giữ đủ 257, không báo lỗi
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_24: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_25 — Trong phòng: tên nhóm tài liệu cá nhân nhập 257 ký tự và dán 300 ký tự → đều không giữ đủ
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_25: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_26 — Trong phòng: sửa tên CN1 thành «… Báo cáo đã sửa» → Lưu → F5 vẫn tên mới
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_26: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_27 — Trong phòng: tên tài liệu cá nhân để trống → «Tên của tài liệu không được để trống»
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_27: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_28 — Trong phòng: tên tài liệu cá nhân toàn khoảng trắng → «Tên của tài liệu không được để trống»
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_28: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_29 — Trong phòng: tên nhóm tài liệu cá nhân toàn khoảng trắng → «Tên của nhóm tài liệu không được để trống»
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_29: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_30 — Trong phòng: tên «  … CN trim  » có khoảng trắng đầu/cuối → lưu đã cắt
- Ưu tiên: P3 · nguyên nhân: ENV
- Thực tế: HKG_GCN_30: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_31 — Trong phòng: tên tài liệu cá nhân chứa `</table><b>x</b>` → hiển thị dạng chữ, không vỡ cây
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_31: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_32 — Trong phòng: đổi tên nhóm trùng tên nhóm khác → «Không thể cập nhật trùng tên nhóm tài liệu»
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_32: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_33 — Trong phòng: popup Sửa tài liệu cá nhân → Đóng / X / F5 không lưu → tên không đổi
- Ưu tiên: P3 · nguyên nhân: ENV
- Thực tế: HKG_GCN_33: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_40 — Trong phòng: sửa CN1 — Hạn truy cập ngày hôm qua bị vô hiệu, chọn ngày mai → lưu
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_40: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_42 — Trong phòng: chưa chọn tài liệu thì không có nút Gửi duyệt; chọn CN2 → Gửi duyệt → «Chờ duyệt»
- Ưu tiên: P0 · nguyên nhân: ENV
- Thực tế: HKG_GCN_42: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_43 — Trong phòng: Gửi duyệt 1 file trong nhóm 2 file → chỉ file đó «Chờ duyệt»
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_43: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_44 — Trong phòng: Gửi duyệt cả nhóm → mọi file trong nhóm «Chờ duyệt»
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_44: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_45 — Trong phòng: thêm file thứ 3 vào nhóm đã gửi duyệt → file mới cũng «Chờ duyệt»
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_45: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_49 — Trong phòng: CN1 Bị từ chối → Thu hồi → về chưa gửi; ghi nhận nút Gửi duyệt sau thu hồi
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_49: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_50 — Trong phòng: CN1 Đã duyệt → Thu hồi → chờ chu_tri / thu_ky đồng ý; chu_tri đồng ý → CN1 rời phiên
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_50: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_51 — Trong phòng: CN1 Đã duyệt → Thu hồi → chu_tri từ chối thu hồi → CN1 giữ «Đã duyệt» trong phiên
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_51: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_57 — Phiên Đã kết thúc → thanh_vien Gửi Duyệt tài liệu cá nhân → ghi nhận
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_57: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_59 — Trong phòng: xóa CN1 đang Chờ duyệt → spec: mất khỏi Tài liệu cá nhân, CÒN ở panel phiên — đối chiếu README «phải thu hồi trước»
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_59: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_60 — Trong phòng: xóa CN1 Đã duyệt → spec: mất khỏi Tài liệu cá nhân, còn ở phiên
- Ưu tiên: P1 · nguyên nhân: ENV
- Thực tế: HKG_GCN_60: cùng thăm dò phòng — thanh_vien bấm Tham gia=false; URL /admin/meetings/scheduler?meetingId=aa4b243a-2722-d871-2571-ff31a8c9c4da; status API=4; không bấm «Bắt đầu phiên». Nút thấy: Tài liệu phiên họp / Tài liệu cá nhân / Tham gia phiên họp. Hàng chủ đề «QA-AUTOTEST GCN_ROOM 202610141514 CĐ1».
- Bằng chứng: evidence/HKG_GCN_ROOM/HKG_GCN_ROOM__tham-gia-khong-bat-dau.png

### HKG_GCN_14 — Màn chờ: thêm tài liệu cá nhân `.exe` → bị chặn, báo lỗi rõ
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_14: locator.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_14/HKG_GCN_14__loi.png
- Dọn: file còn -1; phiên còn -1; page.evaluate: Target crashed 

### HKG_GCN_15 — Màn chờ: lô gồm file 0 byte và 1 file hợp lệ → file 0 byte bị chặn với thông báo, file hợp lệ vẫn lên
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_15: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_15/HKG_GCN_15__loi.png

### HKG_GCN_16 — Màn chờ: tài liệu cá nhân [MAX_SIZE] + 1 byte bị chặn (ngưỡng chờ Q-HKG-26)
- Ưu tiên: P1 · nguyên nhân: SPEC
- Thực tế: HKG_GCN_16: Q-HKG-26 chưa chốt [MAX_SIZE] và đơn vị. Không sinh file vượt ngưỡng, không tự chọn số (K-01).

### HKG_GCN_17 — Màn chờ: Thêm nhóm tài liệu → popup nhập tên «… NhómCN» → Lưu → nhóm hiện dưới CĐ1
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_17: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_17/HKG_GCN_17__loi.png

### HKG_GCN_18 — Màn chờ: tên nhóm tài liệu để trống → «Tên của nhóm tài liệu không được để trống»
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_18: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_18/HKG_GCN_18__loi.png

### HKG_GCN_19 — Màn chờ: popup Thêm nhóm tài liệu → Hủy / X → không tạo nhóm
- Ưu tiên: P3 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_19: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_19/HKG_GCN_19__loi.png

### HKG_GCN_34 — Màn chờ: đổi tên inline CN1 → tích V → tên mới, giữ đuôi .pdf
- Ưu tiên: P1 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_34: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_34/HKG_GCN_34__loi.png

### HKG_GCN_35 — Màn chờ: đổi tên inline → X → về tên cũ
- Ưu tiên: P2 · nguyên nhân: TOOL
- Thực tế: HKG_GCN_35: page.evaluate: Target crashed 
- Bằng chứng: evidence/HKG_GCN_35/HKG_GCN_35__loi.png

## PASS
GCN_01 · GCN_05 · GCN_09 · GCN_11

## Dọn dẹp
- Đã dọn 7 phiên mang `QA-AUTOTEST GCN_` + `202610141514`.
- Phiên còn sót (API đọc lại): 0. File/nhóm cá nhân còn sót sau khi đọc lại: 1.
- CLEANUP_FAILED file: QA-AUTOTEST GCN_08 <RUN_ID>=2
- Sweeper cuối: chưa

## Bài học UI / TC đề xuất
| L1 | Màn chờ «Tài liệu cá nhân»: nút Tổng: 0 / Đã duyệt: 0/0 / Từ chối: 0/0 / Chờ duyệt: 0/0 / Thêm hành động | đối chiếu TLCNc_2 nếu nhãn lệch | chưa (ngoài file được phép sửa) |

## Sổ câu hỏi
### Q-HKG-26 — Ngưỡng dung lượng file [MAX_SIZE]
- Vấn đề: Case HKG_GCN_16 cần số và đơn vị. Chưa có trong spec đã chốt nên không sinh file.
- Ảnh hưởng: HKG_GCN_16

### Q-HKG-106 — Phiên đã bắt đầu có xóa sạch được không
- Vấn đề: Lượt này không bấm Bắt đầu phiên. thanh_vien không vào phòng khi phiên còn Công bố.
- Ảnh hưởng: mọi HKG_GCN trong phòng (02–04, 06–07, 10, 12–13, 20–33, 40, 42–45, 49–51, 57, 59–60)
