# Báo cáo · PQ room (18–22, 34–35)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610271121 · 2026-10-27T04:21:29.202Z → 2026-10-27T04:32:49.360Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, ho_tro, thanh_vien, quan_tri
- Tiến độ: 7 · PASS 1 · FAIL 0 · RECORDED 6 · BLOCKED 0
- Dọn: QA-AUTOTEST PQ_18 <RUN_ID>: sạch; QA-AUTOTEST PQ_19 <RUN_ID>: sạch; QA-AUTOTEST PQ_20 <RUN_ID>: sạch; QA-AUTOTEST PQ_21 <RUN_ID>: sạch; QA-AUTOTEST PQ_34 <RUN_ID>: sạch; QA-AUTOTEST PQ_35 <RUN_ID>: sạch

## RECORDED
### HKG_PQ_22
- Alias quan_tri có trong account.md; role API: Quản trị phiên họp; /admin/meetings dòng=0, Thêm=1; nút thanh [Làm mới | Thêm mới | Tìm kiếm nâng cao]; nút dòng đầu []; chữ «iMeeting Trang chủ Quản lý phiên họp Phiên họp Khách mời Lịch họp của tôi Quản lý phiếu Thư viện tài». Ma trận dòng 15–28 cột Người quản trị cuộc họp vẫn trống (đã ghi nhận).
- Bằng chứng: evidence/HKG_PQ_22/HKG_PQ_22__danh-sach.png

### HKG_PQ_18
- màn chờ ho_tro nút [Tham gia phiên họp | Ủy quyền thay mặt | Báo vắng] || chu_tri vào phòng=true; bắt đầu status=2 toast«» || ho_tro vào phòng=true; icon đáy [QA-AUTOTEST Hỗ trợ<email>,send,Điểm danh,Báo vắng,profile,file-text,folder,form,inbox,team,customer-service,logout]; có khối Điểm danh; nút [Điểm danh | Đã điểm danh: 0/5 | Chưa điểm danh: 5/5]
- Bằng chứng: evidence/HKG_PQ_18/HKG_PQ_18__man-cho.png · evidence/HKG_PQ_18/HKG_PQ_18__sau-bat-dau.png · evidence/HKG_PQ_18/HKG_PQ_18__trong-phong.png

### HKG_PQ_19
- ho_tro trong phòng Đang diễn ra; icon đáy [QA-AUTOTEST Hỗ trợ<email>,send,send,profile,file-text,folder,form,inbox,team,customer-service,logout]; phát biểu: có ô, sau gửi chưa thấy dòng (chép màn); Biểu quyết: «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp của tôi Quản lý phiếu Thư viện tài liệu Tải »
- Bằng chứng: evidence/HKG_PQ_19/HKG_PQ_19__trong-phong.png

### HKG_PQ_20
- icon đáy [QA-AUTOTEST Hỗ trợ<email>,send,Điểm danh,Báo vắng,profile,file-text,folder,form,inbox,team,customer-service,logout]; Ghi chú panel «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp của tôi Quản lý phiếu Th» nútThêm=0; Tài liệu «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp của tôi Quản lý phiếu Th»
- Bằng chứng: evidence/HKG_PQ_20/HKG_PQ_20__trong-phong.png

### HKG_PQ_21
- chu_tri: [QA-AUTOTEST Chủ trì<email>,plus-circle,send,stop,profile,file-text,solution,folder,form,inbox,team,customer-service,logout] || thu_ky: [QA-AUTOTEST Thư ký<email>,plus-circle,send,stop,profile,file-text,solution,folder,form,inbox,team,customer-service,logout] || thanh_vien: [QA-AUTOTEST Thành viê<email>,send,Điểm danh,Báo vắng,profile,file-text,folder,form,inbox,team,customer-service,logout] || ho_tro: [QA-AUTOTEST Hỗ trợ<email>,send,Điểm danh,Báo vắng,profile,file-text,folder,form,inbox,team,customer-service,logout]
- Bằng chứng: evidence/HKG_PQ_21/HKG_PQ_21__chu_tri.png · evidence/HKG_PQ_21/HKG_PQ_21__thu_ky.png · evidence/HKG_PQ_21/HKG_PQ_21__thanh_vien.png · evidence/HKG_PQ_21/HKG_PQ_21__ho_tro.png

### HKG_PQ_34
- thu_ky panel Điều hành; nút trước [Bắt đầu | Kết thúc phiên họp]; Bắt đầu ND được; sau đó không thấy nút «Kết thúc nội dung» và «Kết thúc điểm danh» trên màn (chưa đủ 3 bước của case).
- Bằng chứng: evidence/HKG_PQ_34/HKG_PQ_34__sau.png

## PASS
### HKG_PQ_35
- thu_ky có «Kết thúc phiên họp»=true; status API sau=3; chu_tri sau F5 «iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp của tôi Quản lý phiếu Thư viện tài liệu Tải »
- Bằng chứng: evidence/HKG_PQ_35/HKG_PQ_35__sau.png · evidence/HKG_PQ_35/HKG_PQ_35__chu-tri.png
