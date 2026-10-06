# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 915de38 · bundle ứng dụng `_v=639268682390379733` · checklistVersion 99b74cf213fe
- Thời điểm: 2026-10-06T07:25:57.939Z → 2026-10-06T07:27:34.483Z
- Tài khoản (alias): admin_A

- Run ID: 202610061425 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 11 · FAIL 0 · BLOCKED 0 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 11 case · Lane: ui
- Phạm vi QA chọn 05/10: **chỉ xem**. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Trình duyệt chặn mọi POST/PUT/DELETE (trừ đăng nhập, signalr). Nếu màn có tự lưu ngầm thì lượt này không thấy được — request bị chặn được liệt kê ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (0)

_không có_

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (0)

_không có_

## PASS (11)

- **QT01** Mở danh sách cấu hình quy trình bằng super admin thấy QT_TINH và QT_XA kèm nhãn phiên bản — QT_TINH, QT_XA đúng tên, cấp. 3 dòng. Nhãn: QT_HUY nháp v1 / XB —; QT_TINH nháp v1.1 / XB v1; QT_XA nháp v1.1 / XB v1. Dòng khác QT_TINH/QT_XA: QT_HUY (ghi nhận, Q-MTTQ-120) · `results/quy-trinh/202610061425/evidence/QT01/QT01__luoi.png`
- **QT06** Bấm F5 trên danh sách quy trình giữ nguyên dữ liệu — Trước: QT_HUY|Quy trình Huy|TINH|v1|— ; QT_TINH|Quy trình cấp tỉnh|TINH|v1.1|v1 ; QT_XA|Quy trình cấp xã / phường|XA|v1.1|v1. Sau F5 giống=true. Thông báo: «không». · `results/quy-trinh/202610061425/evidence/QT06/QT06__sau-f5.png`
- **QT07** Lưới danh sách quy trình hiển thị đủ cột — Cột: MÃ QUY TRÌNH | TÊN QUY TRÌNH | CẤP ĐƠN VỊ | BẢN NHÁP | ĐÃ XB | ĐẦU VÀO | ĐANG HOẠT ĐỘNG | HỆ THỐNG | THAO TÁC (chuẩn D-15: MÃ QUY TRÌNH | TÊN QUY TRÌNH | CẤP ĐƠN VỊ | BẢN NHÁP | ĐÃ XB | ĐẦU VÀO | ĐANG HOẠT ĐỘNG | HỆ… · `results/quy-trinh/202610061425/evidence/QT07/QT07__cot.png`
- **QT34** Danh sách Loại xử lý chính có đủ 6 giá trị, không trùng, không thừa — 6 giá trị: Xử lý chính của bước trước | Ban dân chủ giám sát và phản biện xã hội MTTQ (BAN_DAN_CHU) | MTTQ (MTTQ) | HĐND (HDND) | UBND (UBND) | Sở / ngành (SO_NGANH). Thiếu: không. Trùng: không. Thừa: không. · `results/quy-trinh/202610061425/evidence/QT34/QT34__loai-xu-ly.png`
- **QT56** Bấm «+ Thêm chuyển bước» mở popup có đủ control mặc định — Popup có: Tên hiển thị «» (placeholder «Nhãn nút trên hồ sơ»), Đến bước «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», Màu «#0d6efd», Yêu cầu nhập lý do=false. Hủy: số dòng 1 → 1. · `results/quy-trinh/202610061425/evidence/QT56/QT56__popup-them.png`
- **QT61** Popup thêm chuyển bước chặn thao tác phía sau và Hủy bỏ dữ liệu đang gõ — Nút «+ Thêm chuyển bước» phía sau bấm được khi popup mở=false. Hủy: số dòng 1 → 1. Mở lại: Tên hiển thị «». · `results/quy-trinh/202610061425/evidence/QT61/QT61__popup-dang-go.png`
- **QT64** Click «+ Thêm chuyển bước» nhanh 5 lần chỉ mở một popup — Click nhanh 5 lần: 1 popup đang mở, số dòng 1 → 1 (sau Hủy). · `results/quy-trinh/202610061425/evidence/QT64/QT64__click-nhanh.png`
- **QT65** Mở popup thêm chuyển bước bằng bàn phím Tab rồi Enter và Space — Enter trên nút mở popup=true; Space mở popup=true. · `results/quy-trinh/202610061425/evidence/QT65/QT65__enter.png`
- **QT69** Xoá dòng duy nhất còn lại trong danh sách nút của bước cuối QT_XA (không lưu) — Bước cuối QT_XA là B12 «Công khai kết quả tại UBND xã» (case ghi B4). Nút gốc: ⋮⋮ Chỉnh sửa kết quả xử lý → UBND xã tiếp nhận xử lý. Thêm «QA-AUTOTEST a»: được. Xoá hết → 0 dòng, chữ trạng thái rỗng «Chưa có chuyển bước.… · `results/quy-trinh/202610061425/evidence/QT69/QT69__rong.png`
- **QT90** Bảy cờ hành động đặc biệt của từng bước QT_TINH và QT_XA hiển thị trạng thái đang cấu hình — Mỗi cờ là checkbox. QT_TINH 7 cờ, QT_XA 7 cờ. Thiếu so với D-15: không. Chú thích: Hủy: «Hủy tiếp nhận Cho phép hủy hồ sơ tại bước này.» · CK hồ sơ: «Công khai hồ sơ» · CK kết quả: «Công khai kết quả trả lời» · Phân loại… · `results/quy-trinh/202610061425/evidence/QT90/QT90__qt-tinh.png`
- **QT103** Nhóm hành động đặc biệt có cờ «Giao đơn vị phối hợp» hay không — B4 «Tiếp nhận và giao xử lý tại UBND tỉnh» có 7 cờ: Hủy tiếp nhận | Công khai hồ sơ Bật/tắt công | Công khai kết quả trả lời | Phân loại hồ sơ | Chỉnh sửa hồ sơ | Chuyển xử lý chính | Xử lý kết quả hồ sơ. Cờ «Giao đơn vị… · `results/quy-trinh/202610061425/evidence/QT103/QT103__b4.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: **không** (mọi thêm/sửa chỉ nằm trong bộ nhớ trang, không lưu; request ghi bị chặn).
- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (không có; 0 lần PUT).
- Request ghi bị chặn ở trình duyệt (0): không
- Sweeper QA-AUTOTEST: không cần (không tạo bản ghi).

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | «+ Thêm chuyển bước» mở popup (Tên hiển thị, Đến bước, Màu, Yêu cầu nhập lý do, Lưu/Hủy); sửa/xoá qua menu dòng, xoá không hỏi xác nhận | viết lại nhóm QT55–QT88 theo popup | chưa |
| L2 | Có nút «+ Bước» và kéo-thả bước — UC-04 thêm/xoá/sắp xếp bước giờ test được | UC-04 (≈18 case, blueprint §13.6) | chưa |
| L3 | 7 cờ hành động: Hủy tiếp nhận, Công khai hồ sơ, Công khai kết quả trả lời, Phân loại hồ sơ, Chỉnh sửa hồ sơ, Chuyển xử lý chính, Xử lý kết quả hồ sơ | mở rộng QT89–QT98 | chưa |
| L4 | Danh sách có «Thêm quy trình», «Xóa» (quy trình không phải hệ thống), bộ lọc mã/tên + Xuất bản + Đầu vào + Đang hoạt động, phân trang 10 | nhóm UC-01 mới | chưa |
| L5 | «Khôi phục QT tỉnh·xã» (list) ghi đè seed và xuất bản ngay; «Xóa bản nháp» trong menu «Thêm…» | QT147 + case quyền | chưa |
| L6 | Popup «Lịch sử thay đổi»: phiên bản, thời điểm, người xuất bản, diff thêm/xoá/sửa; «So sánh với bản XB» | UC-10 | chưa |
| L7 | Quy trình QT_HUY («Quy trình Huy», nháp v1, chưa XB) đang tồn tại trên UAT — không thuộc bộ dữ liệu QA | hỏi QA ai tạo, có dọn không | chưa |
