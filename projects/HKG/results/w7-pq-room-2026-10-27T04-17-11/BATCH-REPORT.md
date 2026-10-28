# Báo cáo · PQ room (18–22, 34–35)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610271117 · 2026-10-27T04:17:11.682Z → 2026-10-27T04:20:23.102Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_tri
- Tiến độ: 7 · PASS 0 · FAIL 0 · RECORDED 1 · BLOCKED 6
- Dọn: QA-AUTOTEST PQ_18 <RUN_ID>: sạch; QA-AUTOTEST PQ_19 <RUN_ID>: sạch; QA-AUTOTEST PQ_20 <RUN_ID>: sạch; QA-AUTOTEST PQ_21 <RUN_ID>: sạch; QA-AUTOTEST PQ_34 <RUN_ID>: sạch; QA-AUTOTEST PQ_35 <RUN_ID>: sạch

## BLOCKED
### HKG_PQ_18 · ENV
- màn chờ ho_tro nút [Tham gia phiên họp | Ủy quyền thay mặt | Báo vắng] || chu_tri vào phòng=false; bắt đầu status=null toast«chu_tri chưa vào phòng» || vế trong phòng không chạy vì phiên chưa Đang diễn ra
- Bằng chứng: evidence/HKG_PQ_18/HKG_PQ_18__man-cho.png · evidence/HKG_PQ_18/HKG_PQ_18__sau-bat-dau.png

### HKG_PQ_19 · ENV
- chu_tri không vào được phòng
- Bằng chứng: evidence/HKG_PQ_19/HKG_PQ_19__chan.png

### HKG_PQ_20 · ENV
- chu_tri không vào được phòng

### HKG_PQ_21 · ENV
- chu_tri không vào được phòng

### HKG_PQ_34 · ENV
- chu_tri không vào được phòng

### HKG_PQ_35 · ENV
- chu_tri không vào được phòng

## RECORDED
### HKG_PQ_22
- Alias quan_tri có trong account.md; role API: Quản trị phiên họp; /admin/meetings dòng=0, Thêm=1; nút thanh [Làm mới | Thêm mới | Tìm kiếm nâng cao]; nút dòng đầu []; chữ «iMeeting Trang chủ Quản lý phiên họp Phiên họp Khách mời Lịch họp của tôi Quản lý phiếu Thư viện tài». Ma trận dòng 15–28 cột Người quản trị cuộc họp vẫn trống (đã ghi nhận).
- Bằng chứng: evidence/HKG_PQ_22/HKG_PQ_22__danh-sach.png
