> Cảnh báo E-04 · QA578-INVALIDATED: HKG_LH_34, HKG_LH_45 bị hủy kết luận FAIL do lỗi dụng cụ; không trích FAIL hoặc tổng cũ chứa hai case này. Các case khác giữ nguyên. Đối chứng mới: results/recheck-qa578-2026-10-20T08-57-20/BATCH-REPORT.md.

# Báo cáo wave 7 · Lịch họp (lượt bổ sung)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · Run ID 202610191731 · 2026-10-19T10:31:42.178Z → 2026-10-19T10:47:30.322Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 62 case · PASS 15 · FAIL 6 · RECORDED 19 · BLOCKED 13 · NOT_RUN 9
- Dọn: QA-AUTOTEST LH_47 <RUN_ID>: sạch; QA-AUTOTEST LH_08 Phiên C <RUN_ID>: sạch; QA-AUTOTEST LH_08 <RUN_ID> Phiên Chờ duyệt: sạch; QA-AUTOTEST LH_10 <RUN_ID>: sạch; QA-AUTOTEST LH_11 <RUN_ID>: sạch; QA-AUTOTEST LH_12 <RUN_ID>: sạch; QA-AUTOTEST LH_14 Phiên A <RUN_ID>: sạch; QA-AUTOTEST LH_14 Phiên B <RUN_ID>: sạch; QA-AUTOTEST LH_15 Phiên A <RUN_ID>: sạch; QA-AUTOTEST LH_15 Phiên B <RUN_ID>: sạch; QA-AUTOTEST LH_16 Phiên <RUN_ID>: sạch; QA-AUTOTEST LH_16 Phiên B <RUN_ID>: sạch; QA-AUTOTEST LH_17 <RUN_ID>: sạch; QA-AUTOTEST LH_18 Phiên A <RUN_ID>: sạch; QA-AUTOTEST LH_18 Phiên B <RUN_ID>: sạch; QA-AUTOTEST LH_26 <RUN_ID>: sạch; QA-AUTOTEST LH_28 <RUN_ID>: sạch; QA-AUTOTEST LH_29 <RUN_ID>: sạch; QA-AUTOTEST LH_30 <RUN_ID>: sạch; QA-AUTOTEST LH_31 <RUN_ID>: sạch; QA-AUTOTEST LH_33 Phiên A <RUN_ID>: sạch; QA-AUTOTEST LH_33 Phiên B <RUN_ID>: sạch; QA-AUTOTEST LH_33 Phiên C <RUN_ID>: sạch; QA-AUTOTEST LH_34 Phiên 1 <RUN_ID>: sạch; QA-AUTOTEST LH_34 Phiên 2 <RUN_ID>: sạch; QA-AUTOTEST LH_34 Phiên 3 <RUN_ID>: sạch; QA-AUTOTEST LH_34 Phiên 4 <RUN_ID>: sạch; QA-AUTOTEST LH_45 <RUN_ID>: sạch; QA-AUTOTEST LH_46 <RUN_ID>: sạch; QA-AUTOTEST LH_50 <RUN_ID>: sạch; QA-AUTOTEST LH_51 <RUN_ID>: sạch; QA-AUTOTEST LH_53 <RUN_ID>: sạch; QA-AUTOTEST LH_54 <RUN_ID>: sạch; QA-AUTOTEST LH_57 <RUN_ID>: sạch; QA-AUTOTEST LH_42 <RUN_ID>: sạch; QA-AUTOTEST LH_43 <RUN_ID>: sạch

## FAIL
### HKG_LH_12
- API cho tạo phiên với chu_tri ở cả vai Chủ trì và Người tham gia; số sự kiện trên lịch chu_tri = 2 (kỳ vọng 1)
- Bằng chứng: evidence/HKG_LH_12/HKG_LH_12__lich-chu-tri.png

### HKG_LH_21
- gốc «18 - 24 Tháng 10 2026» → Next «25 - 31 Tháng 10 2026» → Previous×2 «11 - 17 Tháng 10 2026» → Today «18 - 24 Tháng 10 2026»; ô hôm nay nổi bật=0 (độ rộng đúng 7 ngày chỉ đọc bằng mắt qua tiêu đề)
- Bằng chứng: evidence/HKG_LH_21/HKG_LH_21__sau-today.png

### HKG_LH_34
- Month: số sự kiện hiện [0,0,0,0]; chỉ báo «+n»: «+2 more»; sau bấm liệt kê đủ 0/4
- Bằng chứng: evidence/HKG_LH_34/HKG_LH_34__month.png

### HKG_LH_45
- X: mở=true, sau đóng còn=1; Esc: mở=false, sau đóng còn=0; ngoài: mở=true, sau đóng còn=0; khoảng ngày giữ nguyên=true
- Bằng chứng: evidence/HKG_LH_45/HKG_LH_45__cuoi.png

### HKG_LH_46
- Week: meetingId khớp; Month: không thấy; Agenda: meetingId khớp

### HKG_LH_84
- Month: ô hôm nay=1, sau Next×2 rồi Today=1; Day: ô hôm nay=0, sau Next×2 rồi Today=0; Week: ô hôm nay=0, sau Next×2 rồi Today=0 (đếm lớp .e-current-date; Week có thể nhiều ô cùng ngày theo giờ)

## BLOCKED
### HKG_LH_16 · DATA
- Month «Tháng 10 2026»: phiên A có=0, nằm ở ô null (ngày mai Tue Oct 20 2026); phiên B (ngày mai+2) có trong tháng=0; ô ngày mai+1 không có sự kiện QA (không có phiên nào ở ngày đó)
- Bằng chứng: evidence/HKG_LH_16/HKG_LH_16__month.png

### HKG_LH_35 · DATA
- form/API không nhận tiêu đề ~230 ký tự (chép nguyên văn): Không dựng được phiên QA-AUTOTEST LH_35 Tiêu đề rất dài Tiêu đề rất dài Tiêu đề rất dài Tiêu đề rất dài Tiêu đề rất dài Tiêu đề rất dài Tiêu đề rất dài Tiêu đề 

### HKG_LH_36 · TOOL
- lỗi dụng cụ: Không dựng được phiên QA-AUTOTEST LH_36 <b>đậm</b> & "q" 'x' 202610191731: 200 {"id":"ec65243a-eff6-766e-d73e-1316d3c330fd"}

### HKG_LH_69 · FEATURE
- không có nút «Thêm người quản lý» trên màn QL lịch đơn vị

### HKG_LH_67 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_68 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_70 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_71 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_72 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_73 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_74 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_75 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

### HKG_LH_83 · ENV
- cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)

## RECORDED
### HKG_LH_03
- chữ trang: « QA-AUTOTEST Thành viên <email> 99+ Quản lý lịch cá nhân Theo dõi và quản lý các cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền CHÚ THÍCH: Tham gia Chưa phản hồi Vắng mặt Được ủy quyền 18 - 24 Tháng 10 2026 Today D»; tràn ngang ở 80%/200%: {"80%":false,"200%":false} — chính tả đọc bằng người
- Bằng chứng: evidence/HKG_LH_03/HKG_LH_03__80pct.png · evidence/HKG_LH_03/HKG_LH_03__200pct.png

### HKG_LH_04
- tiêu đề tiếng Việt=true; nhãn thanh công cụ: Previous / Next / 18 - 24 Tháng 10 2026 / Today / Day / Week / Month / Year / Agenda; tên thứ: CN,T2,T3,T4,T5,T6,T7 — chữ chuẩn cho nút (Q-HKG-242) chưa chấm
- Bằng chứng: evidence/HKG_LH_04/HKG_LH_04__thanh-cong-cu.png

### HKG_LH_08
- đối chứng phiên Công bố hiện trên lịch thanh_vien=0; phiên «Chờ duyệt» (Status undefined, HTTP 200) hiện=0; vế «Bản nháp» và «Từ chối duyệt» chưa dựng được (không có endpoint đã xác nhận cho nháp/từ chối) — Q-HKG-243 chưa chấm
- Bằng chứng: evidence/HKG_LH_08/HKG_LH_08__lich.png

### HKG_LH_10
- admin_A tạo phiên nhưng không trong thành phần: sự kiện trên lịch cá nhân admin_A = 0 (Q-HKG-241 chưa chấm)
- Bằng chứng: evidence/HKG_LH_10/HKG_LH_10__lich-admin.png

### HKG_LH_11
- thanh_vien được mời cá nhân + đơn vị Phòng CNTT: số sự kiện của phiên trên lịch cá nhân = 1 (Q-HKG-241 chưa chấm)
- Bằng chứng: evidence/HKG_LH_11/HKG_LH_11__lich.png

### HKG_LH_17
- Year: {"appts":75,"cells":504,"withEvent":7}; bấm ô ngày mai → chế độ «(không đổi / không bấm được)» (Q-HKG-242 chưa chấm)
- Bằng chứng: evidence/HKG_LH_17/HKG_LH_17__year.png

### HKG_LH_19
- 19 - 25 Tháng 10 2026: sự kiện=54; 20 - 26 Tháng 10 2026: sự kiện=54; 21 - 27 Tháng 10 2026: sự kiện=34; 22 - 28 Tháng 10 2026: sự kiện=30 (chữ trạng thái rỗng — Q-HKG-242 chưa chấm; không trắng trang/5xx=true)
- Bằng chứng: evidence/HKG_LH_19/HKG_LH_19__agenda-rong.png

### HKG_LH_20
- chế độ mặc định «»; tiêu đề khoảng «18 - 24 Tháng 10 2026»; tiêu đề cột:  | CN 18 | T2 19 | T3 20 | T4 21 | T5 22 | T6 23; mẫu giờ: 17:37 ,00:00 ,01:00 
- Bằng chứng: evidence/HKG_LH_20/HKG_LH_20__mac-dinh.png

### HKG_LH_22
- Day: 19 Tháng 10, 2026 → 20 Tháng 10, 2026 → 21 Tháng 10, 2026 → 19 Tháng 10, 2026 → 18 Tháng 10, 2026 (tiến/lùi đúng chiều, quay về gốc); Month: Tháng 10 2026 → Tháng 11 2026 → Tháng 12 2026 → Tháng 10 2026 → Tháng 9 2026 (tiến/lùi đúng chiều, quay về gốc); Year: 2026 → 2027 → 2028 → 2026 → 2025 (tiến/lùi đúng chiều, quay về gốc) — bước đúng 1 ngày/tháng/năm đọc bằng mắt qua tiêu đề, không tự phân tích số

### HKG_LH_23
- Month tháng sau «Tháng 11 2026» → bấm Day → hiển thị «19 Tháng 11, 2026» (giữ ngữ cảnh=true)
- Bằng chứng: evidence/HKG_LH_23/HKG_LH_23__day.png

### HKG_LH_24
- bấm tiêu đề khoảng «18 - 24 Tháng 10 2026» → bảng chọn ngày hiện=true
- Bằng chứng: evidence/HKG_LH_24/HKG_LH_24__bang-chon-ngay.png

### HKG_LH_25
- Month + Next «Tháng 11 2026» rồi F5 → chế độ «», khoảng «18 - 24 Tháng 10 2026» (về mặc định)
- Bằng chứng: evidence/HKG_LH_25/HKG_LH_25__sau-F5.png

### HKG_LH_29
- giờ phiên 09:00–11:00 (giờ VN) hiển thị theo múi giờ máy: Asia/Ho_Chi_Minh: 09:00-11:00; UTC: 02:00-04:00

### HKG_LH_30
- phiên 22:00→01:00 hôm sau: Week: 2 khối «22:00-01:00»; Month: 0 khối; Agenda: 2 khối «22:00-01:00»

### HKG_LH_31
- phiên 09:00 ngày mai → 11:00 ngày mai+2: Week: 1 khối; Month: 0 khối

### HKG_LH_48
- double-click ô trống ở Week: hộp hiện 0 → 0 (đã đóng bằng Esc, không lưu)
- Bằng chứng: evidence/HKG_LH_48/HKG_LH_48__sau-dblclick.png

### HKG_LH_54
- phiên chỉ mời cá nhân thanh_vien (không mời đơn vị): hiện trên lịch đơn vị của quan_ly = 0 (Q-HKG-244 chưa chấm)
- Bằng chứng: evidence/HKG_LH_54/HKG_LH_54__lich-don-vi.png

### HKG_LH_58
- admin_A: menu «Lịch họp đơn vị»=true; mở URL → /admin/meetings/scheduler-organization; chữ: « admin <email> 99+ Lịch họp của đơn vị Theo dõi và quản lý các cuộc họp được phân công cho các phòng ban, đơn vị CHÚ THÍCH: Lịch đơn vị Tham gia Chưa phản hồi Vắng mặt Được ủy quyền 18 - 24 Tháng 10 2»
- Bằng chứng: evidence/HKG_LH_58/HKG_LH_58__don-vi.png

### HKG_LH_63
- cây đơn vị: 22 nút mở/thu; thu gọn 2 → sau bấm 1 nút còn 1; chữ: « admin <email> 99+ Người quản lý lịch đơn vị Đơn vị UBND xã Đông Anh UBND phường Tây Hồ UBND phường Cầu Giấy UBND phường Ba Đình UBND phường Hoàn Kiếm Sở Văn hóa và Thể thao Hà Nội Sở Y tế Hà Nội Sở G» (chọn đơn vị chưa có người QL: chép chữ rỗng ở bước đó — chính tả đọc bằng người)
- Bằng chứng: evidence/HKG_LH_63/HKG_LH_63__cay.png

## NOT_RUN
### HKG_LH_39
- chưa viết kịch bản: cần luồng ủy quyền / xác nhận đơn vị qua UI nhiều bước (w3-kit k.delegateTo + người nhận Đồng ý) — chưa gắn vào runner lượt này

### HKG_LH_40
- chưa viết kịch bản: cần luồng ủy quyền / xác nhận đơn vị qua UI nhiều bước (w3-kit k.delegateTo + người nhận Đồng ý) — chưa gắn vào runner lượt này

### HKG_LH_41
- chưa viết kịch bản: cần luồng ủy quyền / xác nhận đơn vị qua UI nhiều bước (w3-kit k.delegateTo + người nhận Đồng ý) — chưa gắn vào runner lượt này

### HKG_LH_56
- chưa viết kịch bản: cần luồng ủy quyền / xác nhận đơn vị qua UI nhiều bước (w3-kit k.delegateTo + người nhận Đồng ý) — chưa gắn vào runner lượt này

### HKG_LH_61
- [security-like] phát lại request lịch đơn vị bằng token thanh_vien: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_LH_78
- [security-like] phát lại request thêm người QL bằng token thanh_vien: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_LH_79
- [security-like] phát lại request gỡ người QL bằng token thanh_vien: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_LH_80
- [security-like] XSS ở tiêu đề phiên: lane security chưa được gọi tên trong lượt này — không chạy

### HKG_LH_81
- [security-like] sửa tham số request lịch cá nhân: lane security chưa được gọi tên trong lượt này — không chạy

## PASS
### HKG_LH_02
- chu_tri: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); thu_ky: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); ho_tro: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); quan_ly: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); nguoi_duyet_tl: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); nguoi_uy_quyen: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7); admin_A: đủ (menu=true, tiêu đề=true, chú thích=4, nút=7)
- Bằng chứng: evidence/HKG_LH_02/HKG_LH_02__admin_A.png

### HKG_LH_05
- thứ tự Tab: div:QA-AUTOTEST-FI → div:QA-AUTOTEST-FI → div: → body:iMeeting

Tran → ul:Trang chủ
Quản → a:Trang chủ → a:Phiên họp → a:Lịch họp cá nh → a:Thư viện tài l → a:Tải ứng dụng → button:Đăng xuất → button:Đóng menu; Enter trên «Month» → chế độ đang chọn «Month»
- Bằng chứng: evidence/HKG_LH_05/HKG_LH_05__sau-enter.png

### HKG_LH_14
- Week: phiên A (ngày mai)=1, giờ 09:00-11:00; phiên B (ngày mai+1)=1, giờ 09:00-11:00, khác cột=true
- Bằng chứng: evidence/HKG_LH_14/HKG_LH_14__week.png

### HKG_LH_15
- Day: hôm nay «19 Tháng 10, 2026» → Next «20 Tháng 10, 2026»; phiên A có=1, giờ 09:00-11:00; phiên B (ngày khác) trong ngày này=0
- Bằng chứng: evidence/HKG_LH_15/HKG_LH_15__day.png

### HKG_LH_18
- Agenda «19 - 25 Tháng 10 2026»: vị trí phiên 09:00 (B)=1169, phiên 14:00 (A)=1589 (kỳ vọng B trước A, tăng dần theo giờ)
- Bằng chứng: evidence/HKG_LH_18/HKG_LH_18__agenda.png

### HKG_LH_26
- trước điều hướng=1; sau Next rồi Previous=1; khoảng «18 - 24 Tháng 10 2026»
- Bằng chứng: evidence/HKG_LH_26/HKG_LH_26__sau-prev.png

### HKG_LH_28
- Day hôm nay: 1 sự kiện, giờ 17:49-18:49 (kỳ vọng 17:49-18:49); vạch giờ hiện tại=2
- Bằng chứng: evidence/HKG_LH_28/HKG_LH_28__day.png

### HKG_LH_33
- Day ngày mai: giờ các khối 09:00-11:00, 10:00-12:00, 10:30-11:30; 3 khối cạnh nhau không đè=true
- Bằng chứng: evidence/HKG_LH_33/HKG_LH_33__day.png

### HKG_LH_47
- trước xóa=1; phiên đã hủy+xóa (đọc lại còn 0); bấm sự kiện cũ → URL /admin/meetings/scheduler, không trắng trang/5xx=true []; sau F5 còn=0
- Bằng chứng: evidence/HKG_LH_47/HKG_LH_47__bam-su-kien-cu.png

### HKG_LH_50
- giờ phiên trên form trước 2026-10-20T02:00:00Z→2026-10-20T04:00:00Z, sau 2026-10-20T02:00:00Z→2026-10-20T04:00:00Z (không đổi=true); sự kiện sau F5 09:00-11:00; request ghi=0 ; tay kéo không có cạnh dưới
- Bằng chứng: evidence/HKG_LH_50/HKG_LH_50__sau-keo.png

### HKG_LH_51
- sau Delete: phiên còn ([{"status":"ANNOUNCED"}]), sự kiện sau F5=1; request ghi=0 
- Bằng chứng: evidence/HKG_LH_51/HKG_LH_51__sau-delete.png

### HKG_LH_53
- Day: sự kiện=1 09:00-11:00; Next «20 Tháng 10, 2026»→«21 Tháng 10, 2026», Previous về «20 Tháng 10, 2026»; Month: sự kiện=1 ; Next «Tháng 10 2026»→«Tháng 11 2026», Previous về «Tháng 10 2026»; Agenda: sự kiện=1 09:00-11:00; Next «19 - 25 Tháng 10 2026»→«20 - 26 Tháng 10 2026», Previous về «19 - 25 Tháng 10 2026»
- Bằng chứng: evidence/HKG_LH_53/HKG_LH_53__agenda.png

### HKG_LH_57
- bấm sự kiện lịch đơn vị → /admin/meetings/scheduler-organization?meetingId=<id>&organizationUnitParticipantId=ac07243a-cc97-6f9c-0248-01d4527ff5a7; meetingId khớp=true
- Bằng chứng: evidence/HKG_LH_57/HKG_LH_57__sau-bam.png

### HKG_LH_42
- trước cal-custom-appointment,cal-event-personal,cal-status-unknown → sau Xác nhận + Back (không F5) cal-custom-appointment,cal-event-personal,cal-status-attend (đổi ngay=true) → sau F5 cal-custom-appointment,cal-event-personal,cal-status-attend (kỳ vọng cal-status-attend)
- Bằng chứng: evidence/HKG_LH_42/HKG_LH_42__sau-F5.png

### HKG_LH_43
- sau Báo vắng: cal-custom-appointment,cal-event-personal,cal-status-absent; nút «Xác nhận tham gia» còn=true; sau xác nhận lại: cal-custom-appointment,cal-event-personal,cal-status-attend
- Bằng chứng: evidence/HKG_LH_43/HKG_LH_43__cuoi.png
