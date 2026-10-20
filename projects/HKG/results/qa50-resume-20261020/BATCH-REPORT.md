> Mốc lịch sử: hiện trạng sau các xác nhận QA và lượt chạy mới nằm tại ../closeout-current-20261020/REPORT.md. Không dùng tổng/nhãn tại đây thay trạng thái hiện tại.

> ĐÍNH CHÍNH 20/10/2026: FAIL DHP_20 bị INVALIDATED, cấm dùng tổng FAIL cũ làm hiện trạng. Ảnh gốc đã có thời gian còn lại; xem ../qa-confirm-20261020/TIMER-VISUAL-REVIEW.json và báo cáo mới.

# Đối soát và hoàn tất phần QA50 còn dở — HKG

Dấu vân tay lượt tiếp tục: https://hopkhonggiay.ddns.net · stag · https://hopkhonggiay.ddns.net/assets/app-DGInWKRp.js · kho test 96341f8 · 2026-10-20T02:43:02.883Z → 2026-10-20T04:27:21.300Z · alias admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly. Các kết quả giữ từ 19/10 có thời điểm và dấu vân tay riêng trong RERUN-RESULT.json.

## Đã hoàn tất
- Đối soát 50 mục QA với DISPOSITION.json và bằng chứng nguồn.
- 12 bug #8387–#8398 và cập nhật #8350 đã hoàn tất ở phiên trước; lượt này không tạo/cập nhật ADO.
- Dọn bản ghi TSP_149 còn sót; đọc lại bốn Run ID phiên trước đều 0.
- Khép xử lý tám nhóm còn dở trong RUN-JOBS.json; nhóm điểm danh và timer bị INVALIDATED đã được thay bằng replay sửa dụng cụ; TSP_149 có đối chứng bổ sung.
- Self-test 29/29; tám alias đăng nhập/API đạt; canary Công bố và dọn đọc lại 0.
- Năm thay đổi kỳ vọng đã được QA duyệt: xem ../qa-disposition-50-20261019/TC-UPDATED.json.

## Kết quả phạm vi chạy lại
BLOCKED 5 · PASS 16 · RECORDED 2 · FAIL 4; 27 case thuộc 15 mục QA. Kết quả gồm dữ liệu 19/10 được đối chiếu và lượt 20/10, không phải toàn bộ chạy mới.

| Mục QA | Case | Kết quả | Phân loại FAIL | Quan sát |
|---|---|---|---|---|
| #10 | HKG_TSP_70 | BLOCKED | Requirement Unclear | Hôm nay bắt đầu 00:01; số phiên đọc lại=1; toast=Thêm mới phiên họp thành công |
| #12 | HKG_TSP_99 | PASS | — | Đối chiếu trực tiếp ảnh gốc ngày 20/10/2026: ô Người hỗ trợ hiển thị đồng thời hai thẻ QA-AUTOTEST Hỗ trợ và QA-AUTOTEST Người được ủy quyền; trường không có dấu bắt buộc. Bộ đọc cũ đếm nhầm container. |
| #14 | HKG_TSP_149 | BLOCKED | — | [HKG_TSP_149] Gửi duyệt=Gửi duyệt phiên họp thành công · Công bố=Công bố phiên họp thành công · Lưu bản sao=Thêm mới phiên họp thành công · ND1=true · nguồn=Công bố · bản sao=Bản nháp · vế phiếu: BLOCKED không tạo được phiếu trên tab (wave 5) · Tổng case BLOCKED: vế phiếu chưa đo; sao chép trạng thái/thành phần/ND1 PASS. |
| #15 | HKG_VDP_27 | PASS | — | HKG_VDP_27 — sửa tiêu đề thêm « SUA» · toast="Cập nhật phiên họp thành công" · dòng=" QA-AUTOTEST VDP_27 202610200944 SUA QA-AUTOTEST-FIX-LOAI-W2 09:00 21/10/2026 11:00 21/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Công " · thanh_vien thấy tiêu đề trước sửa=true · chuông/trang sau sửa chứa tiêu đề mới=true hoặc tiêu đề cũ=true · R-28: đổi tiêu đề (không đổi giờ/địa điểm) không duyệt lại; danh sách thông báo lại  |
| #15 | HKG_VDP_31 | PASS | — | HKG_VDP_31 — popup="Hủy phiên họp QA-AUTOTEST VDP_31 202610200944 Lý do hủy * Gửi Hủy" · bấm Hủy/Đóng · dòng=" QA-AUTOTEST VDP_31 202610200944 QA-AUTOTEST-FIX-LOAI-W2 09:00 21/10/2026 11:00 21/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Công bố " |
| #15 | HKG_VDP_65 | PASS | — | HKG_VDP_65 — Hủy toast="Hủy phiên họp thành công" · Xóa toast="Xóa thành công!" · OData còn 0 · lịch cá nhân sự kiện=0 "" · trang chủ còn tiêu đề=false |
| #15 | HKG_VDP_73 | BLOCKED | Data Issue | HKG_VDP_73 — chu_tri × form Sửa — Bản nháp: ["Lưu","Gửi Duyệt","Đóng"] · Chờ duyệt: ["Lưu","Công bố","Từ chối","Đóng"] · Công bố: ["Lưu","Hủy phiên họp","Đóng"] · kỳ vọng mỗi form thấy được chỉ có «Đóng», và phải thấy phiên Công bố |
| #15 | HKG_VDP_74 | RECORDED | Testcase Issue | HKG_VDP_74 — nhãn đọc được (Bản nháp / Chờ duyệt / Công bố + form Thêm mới): Thêm mới / Lưu / Gửi Duyệt / Công bố / Đóng / Bản nháp:Lưu / Bản nháp:Gửi Duyệt / Bản nháp:Đóng / Chờ duyệt:Lưu / Chờ duyệt:Công bố / Chờ duyệt:Từ chối / Chờ duyệt:Đóng / Công bố:Lưu / Công bố:Hủy phiên họp / Công bố:Đóng / panel:Bắt đầu phiên họp. Không mở Đang diễn ra / Hoàn thành (Q-HKG-106), không bấm Bắt đầu phiên. Cách viết hoa không t |
| #15 | HKG_VDP_75 | RECORDED | Testcase Issue | HKG_VDP_75 — hai thao tác đều báo thành công — ghi đè im lặng thì chỉ ghi nhận (R-7, Q-HKG-81). Công bố="Công bố phiên họp thành công" · Từ chối="Từ chối phiên họp thành công" · dòng=" QA-AUTOTEST VDP_75 202610200944 QA-AUTOTEST-FIX-LOAI-W2 09:00 21/10/2026 11:00 21/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Từ chối " |
| #15 | HKG_VDP_83 | PASS | — | HKG_VDP_83 — chu_tri: danh sách=1 trạng tháiCôngBố=true · lịch=1 "QA-AUTOTEST VDP_83 202610200944 09:00 - 11:00 Phòng họp Hội đồng Nhân dân (Phòng 202)" giờĐúng=true / thu_ky: danh sách=1 trạng tháiCôngBố=true · lịch=1 "QA-AUTOTEST VDP_83 202610200944 09:00 - 11:00 Phòng họp Hội đồng Nhân dân (Phòng 202)" giờĐúng=true |
| #15 | HKG_VDP_84 | PASS | — | HKG_VDP_84 — đã xóa, lưới còn 0. Công bố sau đó toast="Công bố phiên họp thất bại: Không có thực thể nào Meeting với id = 7069243a-ab52-3e26-ff77-25450c828ff4!" · chữ trang="iMeeting Trang chủ Quản lý phiên họp Phiên họp Loại phiên họp Phòng họp Lịch họp cá nhân Lịch họp đơn vị Quản lý phiếu Thư viện tài liệu Biểu mẫu Tải ứng dụng QA-AUTOTEST Quản lý lịch [email] 37 Danh sách phiên họp Thêm mới". có báo không còn. |
| #18 | HKG_UQ_78 | PASS | — | ủy quyền trước/sau: 1/0 / lịch người nhận trước/sau: true/false · request UI: [{"time":"2026-10-20T03:45:59.694Z","alias":"nguoi_duyet_tl","method":"POST","path":"/api/meeting/9369243a-af13-60f5-92a1-0afdd226dc6e/participant-roll-call","http":200},{"time":"2026-10-20T03:46:14.793Z","alias":"admin_A","method":"POST","path":"/api/meeting-config/deletes","http":403,"error":"Có một lỗi nội bộ xảy ra trong quá trình thực  |
| #19 | HKG_UQ_81 | BLOCKED | Data Issue | sự kiện trên lịch trước/sau 0/0 / ủy quyền còn 0 |
| #20 | HKG_DHP_13 | PASS | — | bố cục thu gọn (mobile): nút «Kết thúc phiên họp» truy cập được qua menu ☰ → Điều hành (đã mở và thấy nút) |
| #21 | HKG_DHP_20 | FAIL | Application Bug | Cảnh báo 10 phút=true; mốc 10 phút: header=00:00:52, còn (tính theo giờ kết thúc fixture)=587 giây, đồng hồ/nhãn phù hợp=false / mốc 5 phút: header=00:05:52, còn (tính theo giờ kết thúc fixture)=286 giây, đồng hồ/nhãn phù hợp=false / mốc 1 phút: header=00:09:53, còn (tính theo giờ kết thúc fixture)=46 giây, đồng hồ/nhãn phù hợp=false |
| #22 | HKG_DHP_51 | PASS | — | hàng: QT QA-AUTOTEST Thành viên Email: <email> Người tham dự/ Đã điểm danh / bộ đếm {"tong":7,"dat":0,"vang":0,"chua":7} → {"tong":7,"dat":1,"vang":0,"chua":6} · request UI: [{"time":"2026-10-20T03:41:21.533Z","alias":"admin_A","method":"POST","path":"/api/meeting-config/create-and-approve-publish","http":200},{"time":"2026-10-20T03:41:39.034Z","alias":"chu_tri","method":"POST","path":"/api/meeting/9369243a-af13-60f5 |
| #22 | HKG_DHP_59 | PASS | — | Thao tác=Enter; card trước=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Đã điểm danh; card sau=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Vắng mặt Lý do: QA-AUTOTEST HKG_DHP_59 lý do hợp lệ; bộ đếm trước={"tong":4,"dat":1,"vang":0,"chua":3}; sau={"tong":4,"dat":0,"vang":1,"chua":3}; request=[{"time":"2026-10-20T04:20:37.090Z","method":"POST","path":"/api/meeting-attendees/roll-call","http":200 |
| #22 | HKG_DHP_109 | PASS | — | Thao tác=button-blue; card trước=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Vắng mặt Lý do: QA-AUTOTEST HKG_DHP_110 lý do hợp lệ; card sau=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Đã điểm danh; bộ đếm trước={"tong":4,"dat":0,"vang":1,"chua":3}; sau={"tong":4,"dat":1,"vang":0,"chua":3}; request=[{"time":"2026-10-20T04:20:34.905Z","method":"POST","path":"/api/meeting-attendees/roll-call","ht |
| #22 | HKG_DHP_110 | PASS | — | Thao tác=Enter; card trước=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Đã điểm danh; card sau=QT QA-AUTOTEST Thành viên Email: [email] Người tham dự/ Vắng mặt Lý do: QA-AUTOTEST HKG_DHP_110 lý do hợp lệ; bộ đếm trước={"tong":4,"dat":1,"vang":0,"chua":3}; sau={"tong":4,"dat":0,"vang":1,"chua":3}; request=[{"time":"2026-10-20T04:20:32.586Z","method":"POST","path":"/api/meeting-attendees/roll-call","http":20 |
| #22 | HKG_DHP_111 | PASS | — | hàng: QQ QA-AUTOTEST Quản lý lịch Email: <email> Người tham dự/ Đã điểm danh / {"tong":7,"dat":1,"vang":0,"chua":6} → {"tong":7,"dat":2,"vang":0,"chua":5} · request UI: [{"time":"2026-10-20T03:45:23.905Z","alias":"thu_ky","method":"POST","path":"/api/meeting-attendees/roll-call","http":200}] |
| #26 | HKG_TLC_68 | FAIL | Unknown | Mở ô Truy cập chủ đề ở trạng thái Đồng bộ Tắt, click option QA-AUTOTEST Thành viên; DOM sau thao tác vẫn hiện placeholder và 0 thẻ. Lượt gốc sau chọn hai người và mở lại cũng trống. Có CONTROL-READBACK.json cùng ảnh; chưa thực hiện được các vế sau vì bước chọn chưa đạt. |
| #27 | HKG_TLT_42 | FAIL | Application Bug | Sau lưu và mở lại: TL1 bật Tài liệu không công khai, tắt Đồng bộ từ chủ đề, chỉ có QA-AUTOTEST Thành viên; TL2 công khai. Thành viên thấy TL1; Hỗ trợ vẫn thấy cả TL1 và TL2. Đã chụp cờ và danh sách dưới cả hai alias, dọn phiên đọc lại 0. |
| #34 | HKG_KL_15 | PASS | — | Request POST 200; hiện = «QA-AUTOTEST KL_15 202610201020 Kết luận phiên họp — ket luan»; sau F5 = «QA-AUTOTEST KL_15 202610201020 Kết luận phiên họp — ket luan». |
| #34 | HKG_KL_26 | FAIL | Application Bug | Request ghi: POST 200,POST 200; số dòng ngay sau = 2; sau F5 = 2. |
| #35 | HKG_KL_21 | PASS | — | Request lần 1: POST 200; lần 2: POST 200 (toast «»); số dòng giống hệt = 2. |
| #40 | HKG_TVT_24 | PASS | — | Thư mục con tạo trong đúng path cha=true; cấp Tài liệu của tôi có cha=true, không có con=true; mở lại cha thấy đúng Id con=true; dòng metadata=QA-AUTOTEST TVT_24 202610201059 TM-Con 20/10/2026 10:59 |
| #47 | HKG_PQ_17 | BLOCKED | — | Đã kiểm điều hướng qua menu UI: [{"name":"Phiên họp","visible":false},{"name":"Lịch họp cá nhân","visible":false},{"name":"Phiếu lấy ý kiến","visible":false},{"name":"Phiếu của tôi","visible":false},{"name":"Thư viện tài liệu","visible":true,"path":"/admin/document-library","unauthorized":false,"evidence":"results\\qa-disposition-50-20261019\\HKG_PQ_17__4.png"},{"name":"Mẫu phiếu","visible":false}]. Vế truy cập trực  |

## Giới hạn và phần chờ
- Workbook dùng Blocked cho hai case RECORDED (chưa chấm PASS/FAIL); cột thực tế và Report ghi rõ RECORDED. Báo cáo JSON giữ riêng số ghi nhận, không cộng vào FAIL.
- 14 mục QA50 chờ xác nhận (mục #43 đã đóng tại D-59) trong pending/qa50-cho-xac-nhan-20261019.md vẫn chưa có kết luận mới.
- TSP_149: phần sao chép đạt; vế không chép phiếu còn thiếu phiếu tiền đề.
- Câu mới về giờ đã qua trong cùng ngày được theo dõi riêng Q-HKG-272; không mở lại quy tắc cấm ngày quá khứ đã chốt.
- UQ_41 vẫn phụ thuộc lỗi tiền đề #8384; popup Công bố kết quả đã có #8383 nhưng chưa chứng minh lỗi trong phòng đã hết. Giữ đầu việc tái hiện.
- Không chạy lane security hoặc tải nặng. Không kết luận sản phẩm từ phép đo đã INVALIDATED; không tự gán Flaky.
- L-64/L-65 đã có ADO #8405/#8406 trong hồ sơ QA khác ngày 20/10; BUG-LIST.md ghi đã GET xác minh title và iteration. Cập nhật đối soát cuối theo sổ gốc; không tạo trùng.
- FAIL mới chỉ là Potential Failure; xem TRIAGE.md trước khi QA quyết định log.

## Dọn dẹp
- Xác minh cuối độc lập: FINAL-VERIFICATION.json; thư mục TVT24: TVT24-CLEANUP-VERIFIED.json. Lượt cleanup lỗi ban đầu giữ nguyên để điều tra; không bỏ qua.
- Không dọn fixture KEEP/FIX/SEED đã đăng ký; không thao tác dữ liệu ngoài prefix và Run ID của đợt này.

## Bài học
- Tải lại dữ liệu sau mutation trước khi đọc trạng thái; DOM cũ không chứng minh server chưa lưu.
- OData trả enum tên (WAITING/ANNOUNCED), API chi tiết trả số (0/4); không so sánh chéo kiểu.
- Đối chiếu ảnh khi bộ đọc thẻ chọn trả 0; không biến lỗi selector thành lỗi sản phẩm.
