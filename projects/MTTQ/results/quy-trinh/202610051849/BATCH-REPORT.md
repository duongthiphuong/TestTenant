# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 913a7d1 · bundle ứng dụng `_v=639267878960647538` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-05T11:49:11.892Z → 2026-10-05T11:50:09.089Z
- Tài khoản (alias): admin_A

- Run ID: 202610051849 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 1 · FAIL 0 · BLOCKED 2 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 3 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (0)

_không có_

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (2)

### QT74 — Để trống Nhãn nút rồi Lưu nháp
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «» popup không nhận: «! Nhập tên hiển thị. Vâng». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: Gửi MTTQ phân loại→B2. Mở lại: Gửi MTTQ phân loại → MTTQ xã tiếp nhận và phân loại. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051849/evidence/QT74/QT74__luu.png` · `results/quy-trinh/202610051849/evidence/QT74/QT74__mo-lai.png`

### QT75 — Nhãn nút chỉ gồm 5 khoảng trắng
- Blocked (SPEC): [PENDING Q-MTTQ-125] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: « » popup không nhận: «! Nhập tên hiển thị. Vâng». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: Gửi MTTQ phân loại→B2. Mở lại: Gửi MTTQ phân loại → MTTQ xã tiếp nhận và phân loại. Nhãn lưu trên server: (không có nút mới). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610051849/evidence/QT75/QT75__luu.png` · `results/quy-trinh/202610051849/evidence/QT75/QT75__mo-lai.png`

## PASS (1)

- **QT169** Hết phiên khi đang sửa cấu hình rồi bấm Lưu nháp — Tab B đăng xuất, tab A tự chuyển về trang đăng nhập trước khi bấm được Lưu nháp (thay đổi chưa lưu bị bỏ), URL sau đó /admin/Account/Login?ReturnUrl=%2Fadmin%2FWorkflowConfig%2FEdit%2FQT_XA. Đăng nhập lại: tên bước 4 trê… · `results/quy-trinh/202610051849/evidence/QT169/QT169__luu-het-phien.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 3 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT169 | QT_XA | 0 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT74 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT75 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_XA; 4 lần PUT).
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
