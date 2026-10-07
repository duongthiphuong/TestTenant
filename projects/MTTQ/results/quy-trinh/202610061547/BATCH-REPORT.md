> ⚠ **Đã thay thế** bởi `202610061603`: cùng quan sát, nhưng chấm Blocked «nghi lỗi» trước khi QA chốt `D-18` (quyền chỉ xem không cần vào màn → QT94 Passed). Không trích trạng thái từ lượt này.

# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: e847079 · bundle ứng dụng `_v=639268682390379733` · checklistVersion 86f60274fd90
- Thời điểm: 2026-10-06T08:47:30.601Z → 2026-10-06T08:48:08.150Z
- Tài khoản (alias): admin_A, wf_xem (tạm)

- Run ID: 202610061547 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 0 · FAIL 0 · BLOCKED 1 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 1 case · Lane: ui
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

## BLOCKED — PENDING / khác (1)

### QT94 — Tài khoản chỉ có quyền xem cấu hình không đổi được cờ «Hủy tiếp nhận»
- Blocked (APP): Tiền điều kiện «vào được màn» không đạt. Vai trò QA-AUTOTEST-WF-XEM chỉ có CitizenVoice.Layouts, CitizenVoice.Layouts.Admin, CitizenVoice.Workflow («Vào layout quản trị» + «Cấu hình quy trình» quyền 38), không có ManageDefinitions/Publish (39/40). Server cấp cho phiên (application-configuration): đăng nhập=true, vai trò=QA-AUTOTEST-WF-XEM, quyền CitizenVoice=CitizenVoice.Layouts, CitizenVoice.Layouts.Admin, CitizenVoice.Workflow. URL danh sách sau điều hướng=/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig, cấu hình=/admin/Account/AccessDenied?ReturnUrl=%2Fadmin%2FWorkflowConfig%2FEdit%2FQT_TINH. Menu có mục=false. Danh sách: bị chặn. Màn cấu hình QT_TINH: bị chặn. Nghi lỗi sản phẩm (vai trò có quyền 38, không 39/40 bị từ chối truy cập, trái blueprint QT161) — chờ QA xác nhận, chưa log bug.
- Bằng chứng: `results/quy-trinh/202610061547/evidence/QT94/QT94__danh-sach.png` · `results/quy-trinh/202610061547/evidence/QT94/QT94__cau-hinh.png`

## PASS (0)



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
- Sweeper QA-AUTOTEST: QT94 · vai trò QA-AUTOTEST-WF-XEM + tài khoản QA-AUTOTEST-wfxem: xoá tài khoản HTTP 204, xoá vai trò HTTP 204; đọc lại: tài khoản còn 0, vai trò còn 0 → SẠCH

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
