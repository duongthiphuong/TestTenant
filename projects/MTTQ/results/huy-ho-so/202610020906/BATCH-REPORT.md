# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T09:06:03.218Z → 2026-10-02T09:11:05.142Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020906 | Môi trường: stag (UAT)
- Tiến độ: 12/12 · PASS 8 · FAIL 0 · BLOCKED 4 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 12 · Lane: ui 12 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL

## BLOCKED
### INT07_20 · SPEC — Ô Lý do chỉ chứa khoảng trắng đặc biệt (NBSP + zero-width)
- Thực tế: NBSP + zero-width: hồ sơ HỦY ĐƯỢC (trạng thái «Đã hủy tiếp nhận») — server không coi NBSP/zero-width là trống. Chờ Q-MTTQ-111.
- Quan sát: Popup còn mở: false; request hủy gửi đi: 1; thông báo: «(không có)» (thông báo kiểm tra của trình duyệt)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_20/INT07_20__sau-bam-xac-nhan.png`
### INT07_61 · SPEC — Tra cứu bằng mã hồ sơ đã hủy [api-friendly]
- Thực tế: Tra cứu mã của hồ sơ đã hủy: HTTP 200 (trước hủy 200); trường cá nhân có giá trị trước [senderDisplayName,categoryName,assignedOrganizationUnitName] sau []; có chữ lý do hủy: false — sàn đạt; hành vi chờ Q-MTTQ-115
### INT07_62 · SPEC — Hồ sơ đã hủy ở danh sách nội bộ: duyệt đủ hai chế độ xem, «Xem hồ sơ đã xóa» và lọc trạng thái
- Thực tế: Hồ sơ đã hủy (INT07_01) có mặt: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false} — sàn đạt (còn trong hệ thống); vị trí chờ Q-MTTQ-108
### INT07_63 · TOOL — Màn Tổng quan /admin/Home sau khi hủy một hồ sơ
- Thực tế: Không đọc được số trên /admin/Home (tổng, «Đã hủy tiếp nhận»). Đoạn quanh chữ «hủy»: «(không có chữ hủy)»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_63/INT07_63__tong-quan.png`

## PASS
### INT07_01 — MTTQ tỉnh hủy hồ sơ QT_TINH ở B1 với lý do «Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã»
- Thực tế: Ban DC tỉnh có nút «Hủy tiếp nhận» ở B1; hủy xong trạng thái «Đã hủy tiếp nhận», hồ sơ vẫn mở được, lịch sử có lý do nguyên văn.
- Quan sát: Nhãn nút xác nhận «Xác nhận hủy». Thông báo: «Lý do hủy: Nhập sai Cấp thụ lý, hồ sơ thuộc cấp xã». Sau hủy: Trạng thái «Đã hủy tiếp nhận», Giai đoạn «Đã hủy tiếp nhận», Đơn vị giữ «Ban dân chủ MTTQ tỉnh Cao Bằng». Có mặt trong danh sách: {"admin_Processing":true,"admin_Processing_daXoa":false,"admin_Following":false,"admin_Following_daXoa":false,"admin_All":true,"admin_All_daXoa":false,"ban_Processing":false,"ban_Processing_daXoa":false,"ban_Following":true,"ban_Following_daXoa":false,"ban_All":false,"ban_All_daXoa":false}
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_01/INT07_01__sau-huy.png`
### INT07_35 — Hồ sơ ở bước Sở/ngành xử lý (QT_TINH) không có nút Hủy
- Thực tế: MTTQ→HĐND: true · HĐND→UBND: true · UBND→Sở: true. «Sở ban ngành thẩm định, xử lý, gửi kết quả» do «Sở Công Thương» giữ: có nút Hủy = false
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_35/INT07_35__so-nganh.png`
### INT07_42 — Double-click nút xác nhận hủy: chỉ một lần hủy, nút bị khoá khi đang xử lý
- Thực tế: Double-click: 1 request hủy (302); lý do xuất hiện 3 lần trong lịch sử (case 01 một lần hủy: 3 lần)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_42/INT07_42__sau-huy.png`
### INT07_46 — Gửi lại request hủy bằng phiên HĐND tỉnh lên hồ sơ B1 QT_TINH: server từ chối [api-friendly]
- Thực tế: HĐND tỉnh mở chi tiết: HTTP 404 (bị chặn), có nút Hủy = false. Gửi request hủy: HTTP 404 → /admin/Error?httpStatusCode=404. Trạng thái sau: «Mới tiếp nhận»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_46/INT07_46__ke-tan-cong.png`
### INT07_47 — Đơn vị phối hợp ở B1 không có nút Hủy và không hủy được bằng request [api-friendly]
- Thực tế: UBND tỉnh (phối hợp): HTTP 200, có nút Hủy = false. Gửi request: HTTP 200 → /admin/Petitions/Detail/{id}?handler=Cancel. Trạng thái «Mới tiếp nhận»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_47/INT07_47__phoi-hop.png`
### INT07_49 — Đăng xuất ở tab khác rồi bấm xác nhận hủy
- Thực tế: Sau khi đăng xuất ở tab khác bấm xác nhận: URL /admin/Account/Login?ReturnUrl=%2Fadmin%2FPetitions%2FDetail%2F{id} (popup đã không còn để bấm); trạng thái «Mới tiếp nhận»
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_49/INT07_49__sau-xac-nhan.png`
### INT07_57 — Popup hủy ở zoom 200% và cửa sổ rộng 768px không vỡ giao diện
- Thực tế: zoom200: tiêu đề true, ô lý do true, nút xác nhận true, tràn ngang false · w768: tiêu đề true, ô lý do true, nút xác nhận true, tràn ngang false (zoom 200% mô phỏng bằng khung 683×450)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_57/INT07_57__w768.png`
### INT07_59 — Log hủy có người thao tác, đơn vị, thời điểm, lý do; lịch sử trước đó còn nguyên
- Thực tế: Lịch sử cũ còn nguyên (1 mục), có thêm dòng hủy với lý do nguyên văn.
- Quan sát: Đoạn lịch sử quanh dòng hủy: «». Có tên người hủy: false; giờ máy lúc xác nhận 16:10 [PENDING Q-MTTQ-112]
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020906/evidence/INT07_59/INT07_59__lich-su.png`

## Dọn dẹp
- Đã xóa sau từng case: 12 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 12
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0