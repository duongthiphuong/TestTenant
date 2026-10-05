# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

> ⚠ **INVALIDATED** — cấu hình quy trình thay đổi trong lúc chạy; . CẤM trích số liệu từ lượt này (E-04).
>
> **Giải thích (05/10):** đây là lượt chạy thử 6 case. Cả 6 case khôi phục SẠCH; nội dung nháp QT_TINH và QT_XA trước/sau batch giống hệt. Phần khác là **QT_HUY** (quy trình lạ, ngoài bộ test): `isActive` true → false trong lúc chạy. Runner khi đó chưa ghi mã quy trình của từng PUT nên chưa chứng minh được phía test không chạm QT_HUY → giữ INVALIDATED. Runner đã bổ sung ghi mã quy trình của mọi PUT và tách «quy trình ngoài phạm vi bị người khác đổi» thành cảnh báo môi trường.

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 913a7d1 · bundle ứng dụng `_v=639267878960647538` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-05T10:52:48.308Z → 2026-10-05T10:55:33.416Z
- Tài khoản (alias): admin_A

- Run ID: 202610051752 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 6 · FAIL 0 · BLOCKED 0 · NOT TEST 0 · INVALIDATED 6
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 6 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Mỗi lần Lưu nháp server tăng số nháp (revision). Khôi phục đưa **nội dung** về y hệt bản gốc nhưng không đưa số nháp về được — xem bảng khôi phục ở mục Dọn dẹp.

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

## PASS (6)

- **QT14** Đổi tên bước B1 QT_TINH thành «QA-AUTOTEST Phân loại MTTQ tỉnh» rồi Lưu nháp — Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «QA-AUTOTEST Phân loại MTTQ tỉnh».… · `results/quy-trinh/202610051752/evidence/QT14/QT14__luu.png`
- **QT37** Chọn Loại xử lý chính «MTTQ» cho B3 QT_TINH rồi Lưu nháp — Bước B3 «Phân loại tại HĐND tỉnh»: «HĐND (HDND)» → chọn «MTTQ (MTTQ)». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: «MTTQ (MTTQ)». · `results/quy-trinh/202610051752/evidence/QT37/QT37__luu.png`
- **QT54** Thêm nút «QA-AUTOTEST Chuyển thử» ở B1 QT_XA, đích B3, rồi Lưu nháp — Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST Chuyển thử» → MTTQ xã xử lý. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ s… · `results/quy-trinh/202610051752/evidence/QT54/QT54__luu.png`
- **QT89** Tắt cờ «Hủy tiếp nhận» ở B1 QT_TINH rồi Lưu nháp — Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn»: cờ Hủy tiếp nhận true → false. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: fal… · `results/quy-trinh/202610051752/evidence/QT89/QT89__luu.png`
- **QT99** Bật «Cho phép chuyển quy trình» từ trạng thái tắt ở B4 QT_XA, đích QT_TINH/B1, «Có lý do», rồi Lưu nháp — Bước B2P «MTTQ xã xử lý» (B4 đang bật nên dùng bước khác). Bật cờ false→true; popup quy trình đích: QT_HUY, QT_TINH; ô «Có lý do» có; popup đóng. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng b… · `results/quy-trinh/202610051752/evidence/QT99/QT99__luu.png`
- **QT108** Nhập Số ngày SLA = 5 cho B2 QT_XA rồi Lưu nháp — Tiên quyết «B2 đang tích Áp dụng SLA» chưa có trên UAT (QT105) nên tích trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5"} → ô nhận {"days":"5"}. Lưu nháp: HTTP 200, thông báo «Đã l… · `results/quy-trinh/202610051752/evidence/QT108/QT108__luu.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 6 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT14 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT37 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT54 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT89 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT99 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT108 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): **KHÁC — CLEANUP_FAILED, báo QA ngay**
  - Trước: QT_HUY|d1.0|pnull.null|acttrue|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=265e955d0626f152, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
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
