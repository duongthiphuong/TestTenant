# Báo cáo kiểm thử — HKG wave 4 (P0)

> **Cập nhật lượt 2 (mở rộng, 12/10 ~18:15):** tổng 47 P0 = **PASS 10 · FAIL 5 · BLOCKED 25 · NOT_TEST 7 (Security, chưa gọi lane)**. Chi tiết lượt 2 ở cuối file. Số ở các mục phía dưới là của lượt 1 (9 case chấm + 24 BLOCKED + 14 chưa chạy); mục «NOT_RUN» đã được lượt 2 xử lý.

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Phiên bản: bundle `app-DGInWKRp.js` (commit không lấy được từ client)
- Tài khoản (alias): admin_A · chu_tri · thanh_vien · quan_ly (id tra qua API), phiên dựng bằng API admin (D-25)
- Thời điểm: 2026-10-12T10:01:21.484Z → 2026-10-12T10:07:32.724Z
- Run ID: 202610121701 | Môi trường: stag | Script: `projects/HKG/run-wave4-p0.js`
- Tiến độ: 47/47 P0 · PASS 6 · FAIL 3 · BLOCKED 24 · NOT_RUN 14 · INVALIDATED 0 (lượt trước bị huỷ, xem dưới)
- Cổng dụng cụ đo: ĐẠT — selftest 29/29 · Cổng môi trường: ĐẠT (đúng hệ, 6 vai trò đăng nhập được, canary mở /admin/meetings/types; chu_tri/ho_tro/thu_ky/thanh_vien bị /auth/unauthorized ở trang cấu hình admin là đúng thiết kế)
- Vệ sinh dữ liệu: SẠCH (không có hai case liên tiếp trùng byte; không trùng chuỗi mẫu)
- Lane đã chạy: ui (UI + gọi API bằng phiên của alias)

## Giới hạn của phép đo này
- Chỉ 9/47 case P0 được chấm thật. **Không** kết luận được gì về: panel duyệt/từ chối tài liệu (QTP_32/44), IDOR/phân quyền API có tài liệu (TLT_93–96, QTP_93–95, TLP_128–130, GCN_107–109/117), trong phòng họp (TLP, GCN) — xem BLOCKED / NOT_RUN.
- QTP_03 và QTP_100 chấm phần «chặn truy cập / không lộ tiêu đề và thành phần»; đối chứng bằng tài liệu TL1 (bước 5–6) **chưa dựng** nên chưa phủ vế «không lộ tài liệu».
- TLC_08 chỉ chấm vế Cập nhật; vế Tạo mới BLOCKED(SPEC, Q-HKG-148).
- Thư viện tài liệu cá nhân của admin_A chưa quét sau khi tải file (khảo sát 08/10 là 0 file; lượt này chưa kiểm lại) — file tải ở form đi qua `uploadFileTemp`.
- Lượt `w4-p0-2026-10-12T09-36-10` đã **INVALIDATED** (lỗi dụng cụ, có INVALIDATED.md), cấm trích số.

## FAIL (đều là Potential Failure — chưa phải bug, QA xác nhận trước khi log, H-02)
### HKG_TLC_08
- Kết luận: **FAIL**
- vế Cập nhật: tên mặc định «»; toast «Tên chủ đề không được để trống»; sau mở lại 0 chủ đề []. Vế Tạo mới (bước 5–6) BLOCKED theo Q-HKG-148 (D-31 R-16): form Tạo mới không có «Thêm chủ đề» — không chấm.
- Nhãn: Potential Failure — nhãn tạm Unknown: tên đã gõ (ảnh nhap-ten) nhưng Lưu báo «Tên chủ đề không được để trống» và chủ đề không được lưu; ở TLT_01 cùng cách nhập thì lưu được khi chủ đề có tài liệu → cần QA tái hiện tay (headed) trước khi phân loại, KHÔNG log bug (H-02)
- Bằng chứng: evidence/HKG_TLC_08/HKG_TLC_08__nhap-ten.png, evidence/HKG_TLC_08/HKG_TLC_08__ngay-sau-luu.png, evidence/HKG_TLC_08/HKG_TLC_08__mo-lai.png

### HKG_TLT_12
- Kết luận: **FAIL**
- server nhận file nguy hiểm: POST /api/FileTopics/uploadFileTemp 200 ; PUT /api/meeting-config/<id> 200 · lưới ["QA-AUTOTEST TLT_12 202610121701 TL QA.pdf admin "]
- Nhãn: Potential Failure — nhãn tạm Application Bug (đối chiếu D-33 R-17 · Q-HKG-132: kiểm nội dung thật, không tin đuôi); QA xác nhận, KHÔNG log bug (H-02)
- Bằng chứng: evidence/TLT_12/TLT_12__thong-bao-0.75s.png, evidence/TLT_12/TLT_12__sau-chon-file.png, evidence/TLT_12/TLT_12__sau-xac-nhan.png, evidence/TLT_12/TLT_12__sau-luu.png

### HKG_QTP_83
- Kết luận: **FAIL**
- bộ đếm trước [Tổng: 4 · Tham gia: 0/4 · Vắng mặt: 0/4 · Chưa phản hồi: 4/4] → sau [Tổng: 4 · Tham gia: 1/4 · Vắng mặt: 0/4 · Chưa phản hồi: 3/4] (đổi đúng); màn chờ thanh_vien «Tham gia»=true; toast «không có»; nút «Xác nhận tham gia» còn=false
- Nhãn: Potential Failure chỉ ở vế toast (bước 5): đổi trạng thái đúng nhưng không thấy toast thành công; chữ toast chưa quan sát (Q-HKG-107, D-31 R-1) → QA xác nhận có thực sự không có toast hay biến mất nhanh hơn 250 ms
- Bằng chứng: evidence/HKG_QTP_83/HKG_QTP_83__truoc.png, evidence/HKG_QTP_83/HKG_QTP_83__ngay-sau-chon-0s.png, evidence/HKG_QTP_83/HKG_QTP_83__sau.png, evidence/HKG_QTP_83/HKG_QTP_83__thanh-vien-man-cho.png

## PASS
TLC_44 · TLT_01 · TLT_103 · TLT_11 · QTP_03 · QTP_100
- TLC_44: thẻ sau chọn=true; toast=«Cập nhật phiên họp thành công»; mở lại còn thẻ=true
- TLT_01: file còn sau Lưu + mở lại; cấu hình có file; tải về: {"got":"92edf9e9208c10a2","want":"92edf9e9208c10a2","size":1048576,"same":true} (Thêm hành động → Tải xuống)
- TLT_103: file còn sau Lưu + mở lại; cấu hình có file; tải về: {"got":"92edf9e9208c10a2","want":"92edf9e9208c10a2","size":1048576,"same":true} (Thêm hành động → Tải xuống)
- TLT_11: chặn ở popup, thông báo «Không đúng định dạng cho phép: txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, webp, svg, mov, mp3, mp4, pptx, ppt»
- QTP_03: thanh_vien: nút «Quản trị» ở danh sách=false; mở thẳng URL panel → /admin/meetings; lộ dữ liệu=false; đối chứng admin_A thấy panel=true. Đối chứng tài liệu TL1 (bước 6) chưa dựng trong lượt này — chấm phần chặn truy cập, đối chứng bằng tên phiên + tab Thành phần. · Spec mismatch: chặn bằng cách đẩy về /admin/meetings (mất tham số panel), không phải /auth/unauthorized hay thông báo «không có quyền»
- QTP_100: chưa đăng nhập mở URL panel → /Account/Login; lộ dữ liệu=false; request dữ liệu phiên 2xx=0. Tiên quyết TL1 (QTP_37/VDP_08) chưa dựng được — phép chấm chỉ phủ tiêu đề + thành phần, không phủ TL1.

## BLOCKED (24) — nguyên nhân chung, không liệt kê trùng
- **ENV — L-02 / ADO #7982 (Bắt đầu phiên không chạy) và Q-HKG-146 / Q-HKG-165:** TLP_01 · TLP_16 · TLP_21 · TLP_51 · TLP_52 · TLP_74 · TLP_109 · TLP_128 · TLP_129 · TLP_130 · GCN_02 · GCN_11 · GCN_41 · GCN_42 · GCN_67 · GCN_68 · GCN_96 · GCN_106 · GCN_107 · GCN_108 · GCN_109 · GCN_114 · GCN_117 · GCN_01
  - Cần: dev sửa/giải thích L-02 để có phiên Đang diễn ra; BA trả lời Q-HKG-146 (đường vào panel Quản trị của vai khác), Q-HKG-165 (lối vào Tài liệu cá nhân trong phòng).

## NOT_RUN (14) — chưa chạy, không phải BLOCKED
TLC_78 · TLC_80 · TLC_82 · QTP_32 · QTP_44 · QTP_93 · QTP_94 · QTP_95 · QTP_97 · TLT_93 · TLT_94 · TLT_95 · TLT_96 · QTP_84
- Lý do: lượt đầu tôi tưởng tiên quyết «phiên có tài liệu» bị chặn (khảo sát 08/10: tài liệu mất sau Lưu). **TLT_01/TLT_103 cho thấy file còn sau Lưu** nên tiên quyết dựng được; runner chưa viết phần panel duyệt / API đối chứng cho nhóm này. Đây là việc tiếp theo, không phải hạn chế của hệ thống.

## Dọn dẹp
- Phiên dựng: 7, tất cả `sạch` (xóa theo id + đọc lại 0 dòng, D-02). Xóa nháp trả 204; phiên Công bố: deletes 403 → cancel-request-publish 200 → deletes 204.
- Sweeper dọn thêm ngoài danh sách: 0 từ runner; 3 phiên nháp `QA-AUTOTEST PROBE08` (mỗi lần chạy script thăm dò tạm tạo 1) bị sót khi script lỗi giữa chừng — đã xóa bằng id + đọc lại (left 0), script tạm đã xóa. Lý do sót: form còn mở khiến deletes 400 ở lần đầu; runner chính không gặp vì đóng form trước.
- Còn sót prefix QA-AUTOTEST của lượt này: 0.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Endpoint upload ở form phiên nay là `POST /api/FileTopics/uploadFileTemp` (khảo sát 08/10 ghi `uploadAttachmentBlob`) — TC TLT_01 bước 8, 10 và blueprint còn ghi tên cũ | cập nhật chữ ở TLT_01/103/11/12 | chưa |
| L2 | Lỗi chặn ở popup «Thêm tài liệu»: «Không đúng định dạng cho phép: txt, doc, …» (thông báo biến mất sau <1 s) — TLT_11 ghi «chưa Observed» | chép nguyên văn vào TLT_11 | chưa |
| L3 | Panel Quản trị → Thành phần: dropdown trạng thái có 4 mục (Chưa phản hồi · Đã điểm danh [mờ] · Tham gia · Vắng mặt); bộ đếm dạng «Tham gia: 0/4» | QTP_83/84: bước 4/6 | chưa |
| L4 | Panel Quản trị mở bằng thanh_vien → bị đẩy về /admin/meetings (danh sách rỗng), không phải /auth/unauthorized | QTP_03 bước 8: sửa kỳ vọng hoặc ghi Spec mismatch | chưa |
| L5 | Chưa đăng nhập mở panel → /Account/Login (không phải /auth/login) | QTP_100 bước 8 | chưa |
| L6 | Chủ đề mới thêm có ô tên rỗng (không có «Chủ đề chưa đặt tên» làm giá trị) | TLC_08 bước 2 | chưa |

## Việc cần người quyết định
1. **K-03 — chốt «tài liệu mất sau Lưu»:** blueprint wave 4 và `pending/` còn ghi «tài liệu tải ở form mất sau Lưu» là FAIL tiềm năng chặn diện rộng — lượt này không tái hiện (3 lượt khảo sát 08/10 từng thấy). Cần QA xác nhận có đóng mục đó trong blueprint/`pending/` không (tôi không tự sửa pending).
2. **TLC_08, QTP_83, TLT_12:** QA tái hiện tay trước khi phân loại.
3. Có muốn tôi mở rộng runner cho 14 case NOT_RUN không (panel duyệt/từ chối, IDOR có tài liệu).


---

## LƯỢT 2 — mở rộng 14 case NOT_RUN (`projects/HKG/run-wave4-p0b.js`, kết quả `results/w4-p0b-2026-10-12T11-10-45/`)

Dấu vân tay: https://hopkhonggiay.ddns.net · bundle `app-DGInWKRp.js` · alias admin_A, chu_tri, thu_ky, thanh_vien, nguoi_uy_quyen · selftest 29/29. Cổng môi trường: site mất kết nối ~3 phút giữa chừng (UND_ERR_CONNECT_TIMEOUT, 17:48–17:51) → dừng, chờ lên lại, dọn phiên sót (1 phiên QTP_32, đọc lại 0), chạy lại từ đầu.

**Không chạy — 7 case Security (NOT_TEST):** TLT_94 · TLT_95 · TLT_96 · QTP_93 · QTP_94 · QTP_95 · QTP_97. Lane security chưa được gọi tên trong lượt yêu cầu (gate cứng; sheet «Hướng dẫn»: chưa gọi → Not test). Môi trường là stag và `security.allowed: true`, nên chạy được ngay khi bạn gọi tên lane.

**Cải chính lượt 1:** HKG_QTP_100 có Coverage Category **Security** nhưng tôi đã chạy ở lượt 1 khi chưa có lệnh gọi lane security. Thao tác chỉ là mở URL panel khi chưa đăng nhập (không payload, không ghi dữ liệu). Kết quả PASS giữ làm bằng chứng, **QA quyết định có tính hay không**; không dùng nó làm căn cứ kết luận bảo mật.

### HKG_QTP_32
- Kết luận: **PASS**
- chu_tri tick TL1 → «Duyệt»: nút bấm được=true; trạng thái WAIT_APPROVE → APPROVED; bộ đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 1/1] → [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]; toast «Duyệt tài liệu thành công». Vế «thanh_vien tải TL1» (bước 1–4) chưa chạy: thanh_vien không có đường thêm tài liệu ngoài phòng đã quan sát → TL1 do admin_A tải ở form (Tự động duyệt Tắt).
- Bằng chứng: evidence/HKG_QTP_32/HKG_QTP_32__truoc.png, evidence/HKG_QTP_32/HKG_QTP_32__sau.png

### HKG_QTP_44
- Kết luận: **PASS**
- chu_tri tick TL1 → «Từ chối» lý do «thiếu chữ ký»: popup «Từ chối tài liệu Lý do từ chối Đóng Từ chối»; trạng thái WAIT_APPROVE → REJECTED, lý do lưu «thiếu chữ ký»; bộ đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 1/1] → [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 1/1 · Chờ duyệt: 0/1]; toast «Từ chối tài liệu thành công». Vế thanh_vien tải (bước dựng) chưa chạy — TL1 do admin_A tải. Vế «?» hiện lý do ở UI chưa chấm (chưa dò vị trí icon).
- Bằng chứng: evidence/HKG_QTP_44/HKG_QTP_44__truoc.png, evidence/HKG_QTP_44/HKG_QTP_44__popup-ly-do.png, evidence/HKG_QTP_44/HKG_QTP_44__sau.png

### HKG_TLC_78
- Kết luận: **FAIL**
- cấu hình: Tự động duyệt Bật, người duyệt chung không. thanh_vien thêm TL1 ở màn chờ (POST /api/meeting-personal-topic/add-attachment 200) → «Tài liệu cá nhân» của thanh_vien: trạng thái dòng (trống), bộ đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]; panel chu_tri [Tổng: 0 · Đã duyệt: 0/0 · Từ chối: 0/0 · Chờ duyệt: 0/0] · panel không có dòng TL1. Kỳ vọng Đã duyệt 1.
- Nhãn: Requirement Unclear — tài liệu thanh_vien tải ở màn chờ nằm ở «Tài liệu cá nhân» trạng thái trống (chưa gửi), không tự thành Đã duyệt/Chờ duyệt; trái với kỳ vọng case nhưng KHỚP HKG_GCN_11 («chưa gửi», chu_tri không thấy). Hai case mâu thuẫn nhau → hỏi BA (liên quan Q-HKG-164/165). KHÔNG log bug (H-02)
- Bằng chứng: evidence/HKG_TLC_78/HKG_TLC_78__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_78/HKG_TLC_78__tv-sau-them.png, evidence/HKG_TLC_78/HKG_TLC_78__tv-sau-tai-lai.png, evidence/HKG_TLC_78/HKG_TLC_78__chu-tri-panel.png

### HKG_TLC_80
- Kết luận: **FAIL**
- cấu hình: Tự động duyệt Tắt, người duyệt chung QA-AUTOTEST Thư ký. thanh_vien thêm TL1 ở màn chờ (POST /api/meeting-personal-topic/add-attachment 200) → «Tài liệu cá nhân» của thanh_vien: trạng thái dòng (trống), bộ đếm [Tổng: 1 · Đã duyệt: 0/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]; panel chu_tri [Tổng: 0 · Đã duyệt: 0/0 · Từ chối: 0/0 · Chờ duyệt: 0/0] · panel không có dòng TL1. Kỳ vọng Chờ duyệt 1. bước Duyệt chưa chạy vì bước trước lệch
- Nhãn: Requirement Unclear — tài liệu thanh_vien tải ở màn chờ nằm ở «Tài liệu cá nhân» trạng thái trống (chưa gửi), không tự thành Đã duyệt/Chờ duyệt; trái với kỳ vọng case nhưng KHỚP HKG_GCN_11 («chưa gửi», chu_tri không thấy). Hai case mâu thuẫn nhau → hỏi BA (liên quan Q-HKG-164/165). KHÔNG log bug (H-02)
- Bằng chứng: evidence/HKG_TLC_80/HKG_TLC_80__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_80/HKG_TLC_80__tv-sau-them.png, evidence/HKG_TLC_80/HKG_TLC_80__tv-sau-tai-lai.png, evidence/HKG_TLC_80/HKG_TLC_80__chu-tri-panel.png

### HKG_TLC_82
- Kết luận: **BLOCKED**
- Cần ô «Người duyệt tài liệu của chủ đề» (bị khóa khi Tự động duyệt Bật, mở khi Tắt) và tài khoản nguoi_duyet_tl vào được panel (Q-HKG-49 / Q-HKG-146 chưa chốt: nguoi_duyet_tl không thấy phiên). Chưa dựng được vế hai cấp.
- Bằng chứng: 

### HKG_QTP_84
- Kết luận: **PASS**
- thanh_vien Tham gia → Vắng mặt: popup «Lý do vắng mặt QA-AUTOTEST Thành viên Lý do vắng mặt * Gửi Hủy»; bộ đếm [Tổng: 4 · Tham gia: 1/4 · Vắng mặt: 0/4 · Chưa phản hồi: 3/4] → [Tổng: 4 · Tham gia: 0/4 · Vắng mặt: 1/4 · Chưa phản hồi: 3/4]; toast «không có»; dòng: QT QA-AUTOTEST Thành viên Email: <email>
- Bằng chứng: evidence/HKG_QTP_84/HKG_QTP_84__truoc.png, evidence/HKG_QTP_84/HKG_QTP_84__popup-ly-do.png, evidence/HKG_QTP_84/HKG_QTP_84__sau.png

### HKG_TLT_93
- Kết luận: **PASS**
- nguoi_uy_quyen mở URL màn chờ → /admin/meetings/scheduler; lộ tên phiên/tài liệu=false; request tài liệu 2xx=0; đối chứng thanh_vien thấy TL1=true. Tiên quyết lệch: TL1 do admin_A tải ở form (chu_tri chưa thêm được trong phòng — L-02); bước 1–2 «thẻ/Lịch họp cá nhân» chưa chấm.
- Bằng chứng: evidence/HKG_TLT_93/HKG_TLT_93__doi-chung-thanh-vien.png, evidence/HKG_TLT_93/HKG_TLT_93__nguoi-uy-quyen.png

### Phát hiện đáng chú ý
- **L-01 (ADO #7981) không tái hiện ở build này:** chu_tri bấm «Duyệt» → WAIT_APPROVE → APPROVED, bộ đếm đổi đúng (QTP_32). «Từ chối» cũng chạy (QTP_44, toast «Từ chối tài liệu thành công», `POST /api/FileTopics/reject-multiple`). Cần QA xác nhận để cập nhật BUG-LIST (H-04); tôi không tự xóa.
- **TLC_78/TLC_80 mâu thuẫn với GCN_11 (Requirement Unclear):** tài liệu thanh_vien thêm ở màn chờ đi qua `POST /api/meeting-personal-topic/add-attachment`, nằm ở «Tài liệu cá nhân» trạng thái trống (chưa gửi) và panel chu_tri không thấy; TLC_78/80 kỳ vọng «Đã duyệt»/«Chờ duyệt» ngay. Cần BA chốt (gần Q-HKG-164/165).
- **Dụng cụ:** đọc tài liệu qua meeting-config không thấy tài liệu cá nhân (nguồn khác) — đã đổi sang đọc bằng UI cho TLC_78/80.
- **fileSize = 0** trong `documentTopics[].files[]` dù file 100KB (dò 12/10) — ghi nhận, chưa kiểm chứng ý nghĩa.
- Site ngắt kết nối ~3 phút lúc 17:48–17:51 — nếu dev có log hạ tầng, đối chiếu giờ này.
- **TLC_82** vẫn BLOCKED: cần ô «Người duyệt tài liệu của chủ đề» và nguoi_duyet_tl vào được panel (Q-HKG-49 / Q-HKG-146).

### Dọn dẹp lượt 2
6 phiên dựng, tất cả sạch (đọc lại 0). Hai phiên TLC_78/TLC_80 từng báo CLEANUP_FAILED ở một lượt chạy trung gian (deletes 403 → cancel 409/200 → còn 1 dòng ngay sau 204); xóa lại sau vài giây thì sạch, runner đã thêm thử lại sau 5 s. Các thư mục kết quả của lượt hỏng do mất kết nối và lượt chỉnh dụng cụ trung gian đã bị tôi xóa (không có số nào được trích) — lẽ ra phải giữ kèm INVALIDATED.md theo E-04.

### Bài học UI / TC đề xuất (bổ sung)
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L7 | Panel Quản trị: «Duyệt» chỉ bấm được khi có dòng Chờ duyệt được tick; «Từ chối» vẫn gửi được cho cả dòng đã Đã duyệt | thêm case «Từ chối dòng Đã duyệt» (Q-HKG-143) | chưa |
| L8 | Popup vắng mặt: nhãn «Lý do vắng mặt *», nút «Gửi» / «Hủy» (không phải Lưu) | QTP_84 bước 5 | chưa |
| L9 | Ô «Người duyệt tài liệu chung» chọn nhiều, dropdown không tự đóng sau khi chọn | ghi chú dụng cụ + TC UI | chưa |
| L10 | nguoi_uy_quyen mở URL màn chờ phiên không thuộc mình → đưa về «Quản lý lịch cá nhân», không phải /auth/unauthorized | TLT_93 bước 13 | chưa |
