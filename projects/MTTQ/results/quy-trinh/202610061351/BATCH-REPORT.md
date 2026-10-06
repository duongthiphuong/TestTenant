# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 915de38 · bundle ứng dụng `_v=639268596913313987` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-06T06:51:44.240Z → 2026-10-06T06:54:21.364Z
- Tài khoản (alias): admin_A, admin_hdnd, admin_ubnd, viewer_tinh, mttq_xa_a, ubnd_xa_a, mttq_tinh

- Run ID: 202610061351 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 2 · FAIL 1 · BLOCKED 6 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 8 case · Lane: ui
- Phạm vi QA chọn 05/10: **chỉ xem**. 1 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Trình duyệt chặn mọi POST/PUT/DELETE (trừ đăng nhập, signalr). Nếu màn có tự lưu ngầm thì lượt này không thấy được — request bị chặn được liệt kê ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (1)

### QT161 — ADMIN_HDND xem được cấu hình nhưng không có Lưu nháp và Xuất bản
- Failed: Menu có mục=false. Danh sách: HTTP 200, 0 dòng, chặn=true. Cấu hình: 0 bước, chặn=true.
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT161/QT161__danh-sach.png` · `results/quy-trinh/202610061351/evidence/QT161/QT161__cau-hinh.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (5)

### QT69 — Xoá dòng duy nhất còn lại trong danh sách nút của bước cuối QT_XA (không lưu)
- Blocked (TOOL): Lỗi khi chạy: locator.click: Timeout 30000ms exceeded. Call log: - waiting for locator('#transition-list .cfg-action-row').filter({ hasText: '⋮⋮ Chỉnh sửa kết quả xử l' }).first().locator('.cfg-action-actions').getByText('Xóa').first(
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT69/QT69__loi.png`

### QT94 — Tài khoản chỉ có quyền xem cấu hình không đổi được cờ «Hủy tiếp nhận»
- Blocked (ACCOUNT): ADMIN_HDND không vào được màn cấu hình (QT161), danh sách {"status":200,"url":"/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig","denied":true,"rows":0,"stepsN":0,"body":"Lắng nghe dân nói Từ chối truy cập Bạn không có quyền truy cập trang này. Đi tới trang chủ Quay lại đăng nhập"}.
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT94/QT94__danh-sach.png` · `results/quy-trinh/202610061351/evidence/QT94/QT94__cau-hinh.png`

### QT162 — Tài khoản MTTQ xã xem được cấu hình quy trình toàn hệ thống
- Blocked (SPEC): [PENDING Q-MTTQ-45] Đã quan sát: Menu có mục=false. Danh sách: HTTP 200, 0 dòng, chặn=true. Cấu hình QT_TINH: 0 bước, chặn=true. . Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT162/QT162__danh-sach.png` · `results/quy-trinh/202610061351/evidence/QT162/QT162__cau-hinh.png`

### QT163 — Tài khoản UBND xã chỉ xem được cấu hình, không có Lưu nháp và Xuất bản
- Blocked (SPEC): [PENDING Q-MTTQ-45] Đã quan sát: Menu có mục=false. Danh sách: HTTP 200, 0 dòng, chặn=true. Cấu hình QT_XA: 0 bước, chặn=true. . Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT163/QT163__danh-sach.png` · `results/quy-trinh/202610061351/evidence/QT163/QT163__cau-hinh.png`

### QT164 — Tài khoản MTTQ tỉnh mở nhóm SLA: ô khoá hay sửa được
- Blocked (SPEC): [PENDING Q-MTTQ-141] Đã quan sát: Menu có mục=false. Danh sách: HTTP 200, 0 dòng, chặn=true. Cấu hình QT_TINH: 0 bước, chặn=true. . Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610061351/evidence/QT164/QT164__danh-sach.png` · `results/quy-trinh/202610061351/evidence/QT164/QT164__cau-hinh.png`

## PASS (2)

- **QT165** ADMIN_UBND không có quyền 38 bị chặn khỏi màn cấu hình — Menu có mục=false. Danh sách: HTTP 200 → /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig, chặn=true, 0 dòng, trang «Lắng nghe dân nói Từ chối truy cập Bạn không có quyền truy cập trang này. Đi tới». Cấu h… · `results/quy-trinh/202610061351/evidence/QT165/QT165__danh-sach.png`
- **QT166** VIEWER_TINH bị chặn khỏi màn cấu hình — Menu có mục=false. Danh sách: HTTP 200 → /admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig, chặn=true, 0 dòng, trang «Lắng nghe dân nói Từ chối truy cập Bạn không có quyền truy cập trang này. Đi tới». API d… · `results/quy-trinh/202610061351/evidence/QT166/QT166__danh-sach.png`

## Không chạy theo phạm vi (1)

- Q-MTTQ-121 (sửa bản nháp): QT148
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
