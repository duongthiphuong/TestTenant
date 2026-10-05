# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T09:36:12.501Z → 2026-10-02T09:40:00.545Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020936 | Môi trường: stag (UAT)
- Tiến độ: 9/9 · PASS 6 · FAIL 0 · BLOCKED 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 9 · Lane: ui 9 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL

## BLOCKED
### INT07_04 · DATA — Hủy hồ sơ QT_TINH ở B1 có nguồn Import Excel
- Thực tế: Xem trước import không cho lưu: «Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Thông báo Danh mục Cấu hình quy trình Hướng dẫn sử dụng Quản trị Tin bài Nhập hồ sơ từ Excel Tải file mẫu V4, kiểm tra xem trước»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_04/INT07_04__xem-truoc.png`
### INT07_05 · TOOL — Hủy hồ sơ QT_TINH ở B1 do người dân gửi qua web /gui-phan-anh
- Thực tế: Đăng nhập citizen_A: được. Form /gui-phan-anh có ô «Mã xác minh» bắt buộc: true. Runner không vượt CAPTCHA — cần người nhập mã (chạy tay). Lưu ý: D-06 ghi cổng «Lắng nghe dân nói» không còn CAPTCHA, form hiện tại vẫn có.
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_05/INT07_05__form-dan.png`
### INT07_63 · SPEC — Màn Tổng quan /admin/Home sau khi hủy một hồ sơ
- Thực tế: Tổng quan Ban DC tỉnh trước → sau hủy: Chờ xử lý 31→30 · Đang xử lý 0→0 · Quá hạn 0→0 · Hoàn thành tháng này 0→0; màn có thẻ/chữ «hủy»: false — chờ Q-MTTQ-108 (hồ sơ đã hủy có được đếm không). Lưu ý: số liệu dùng chung với người khác đang thao tác, chênh ±1 cần đối chiếu (E-04) · hồ sơ KN-20261002-571F5B4A
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_63/INT07_63__tong-quan.png`

## PASS
### INT07_09 — Hủy với lý do chứa ký tự đặc biệt: «Nhập sai @ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ }»
- Thực tế: Hủy thành công («Đã hủy tiếp nhận»); sau F5 lịch sử vẫn hiện: «yết Ghi chú nội bộ Lý do hủy: Nhập sai @ # $ % ^ * ~ / \ , | ; : ( ) { } [ ] + = ? ! _ - -- /* {{ }} ${ } Ghi chú bước trước » · hồ sơ KN-20261002-D95DA52E
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_09/INT07_09__sau-huy.png`
### INT07_10 — Hủy với lý do tiếng Việt có dấu, chữ HOA/thường và số: «Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH»
- Thực tế: Hủy thành công («Đã hủy tiếp nhận»); sau F5 lịch sử vẫn hiện: «yết Ghi chú nội bộ Lý do hủy: Hồ sơ NHẬP SAI lần 2 — trùng KN số 15 ƯỚC TÍNH Ghi chú bước trước » · hồ sơ KN-20261002-DE8D23D7
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_10/INT07_10__sau-huy.png`
### INT07_12 — Hủy với lý do gõ bằng bộ gõ Telex «Nhaapj sai ddiaj baanf»
- Thực tế: Ô sau khi soạn bằng IME (giả lập CDP): «Nhập sai địa bàn»; trạng thái «Đã hủy tiếp nhận»; lịch sử có «Nhập sai địa bàn»: true · hồ sơ KN-20261002-E2F672A9
- Quan sát: Giả lập sự kiện soạn thảo IME qua DevTools protocol; Unikey/EVKey thật vẫn nên thử tay
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_12/INT07_12__sau-huy.png`
### INT07_33 — Hồ sơ Ban dân chủ tỉnh «Giao xuống MTTQ xã» (sang QT_XA B2): không còn nút Hủy ở đơn vị nào
- Thực tế: Sau «Giao xuống MTTQ xã»: «MTTQ xã tiếp nhận và phân loại» (B2) do «Ủy ban MTTQ Việt Nam Xã Đình Phong» giữ. MTTQ xã A: HTTP 200, nút Hủy false. Ban DC tỉnh: HTTP 200, nút Hủy false · hồ sơ KN-20261002-DEFF16A7
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_33/INT07_33__mttq-xa.png`
### INT07_36 — Hồ sơ trạng thái «Đã xử lý» (PUBLIC_DONE) không có nút Hủy với Ban dân chủ và Ủy ban MTTQ tỉnh
- Thực tế: Sau nhập kết quả: «Công khai kết quả tại MTTQ tỉnh» (B7M), trạng thái «Đã xử lý, chờ công khai» (PUBLIC_DONE). Ban DC nút Hủy = false; MTTQ tỉnh nút Hủy = false · hồ sơ KN-20261002-30BD7879
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020936/evidence/INT07_36/INT07_36__sau-nhap-kq.png`
### INT07_60 — Hồ sơ đã hủy không xuất hiện trên danh sách công khai
- Thực tế: API danh sách công khai (HTTP 200, 4 lần quét): trước hủy có KN-20261002-11DDEEB8 = false; sau hủy = false; trạng thái «Đã hủy tiếp nhận» · hồ sơ KN-20261002-11DDEEB8
- Quan sát: Hồ sơ ở B1 vốn chưa công khai (B1 không có toggle) — case chỉ chứng minh chiều «đã hủy thì không lên»

## Dọn dẹp
- Đã xóa sau từng case: 9 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 9
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0