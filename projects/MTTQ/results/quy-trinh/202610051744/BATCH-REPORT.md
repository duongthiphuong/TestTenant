# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

> ⚠ **INVALIDATED** — cấu hình quy trình thay đổi trong lúc chạy; . CẤM trích số liệu từ lượt này (E-04).
>
> **Nguyên nhân (lỗi dụng cụ đo, ghi 05/10 17:50):**
> 1. Bộ so nội dung bản nháp so `stepActions` theo thứ tự, trong khi server trả mảng này theo thứ tự ngẫu nhiên (mọi dòng `sortOrder: 0`). Đo lại bằng một lần lưu không đổi nội dung: cùng 28 dòng, cùng nội dung, chỉ khác thứ tự; `steps`, `transitions`, `handoffsFrom` giữ nguyên thứ tự. «CLEANUP_FAILED» và «KHÁC» ở dưới là báo động giả: PUT khôi phục trả 200 với đúng nội dung bản chụp, tên bước 4 đọc lại là «HĐND xã phân loại». Lượt này chưa ghi bản chụp ra đĩa nên không đối chiếu từng byte được — đã sửa (thư mục `drafts/` từ lượt 202610051747).
> 2. QT132 FAIL do bộ đọc thông báo không bắt được toast «Đã lưu bản nháp…» (ảnh `QT132__sau-luu.png` có toast). Chạy lại ở lượt 202610051747: Passed, khôi phục SẠCH.

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 913a7d1 · bundle ứng dụng `_v=639267878960647538` · checklistVersion c9913365e7cb
- Thời điểm: 2026-10-05T10:44:45.203Z → 2026-10-05T10:45:40.061Z
- Tài khoản (alias): admin_A

- Run ID: 202610051744 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 0 · FAIL 1 · BLOCKED 0 · NOT TEST 0 · INVALIDATED 1
- Cổng dụng cụ đo: ĐẠT — self-test 15/15 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 1 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Mỗi lần Lưu nháp server tăng số nháp (revision). Khôi phục đưa **nội dung** về y hệt bản gốc nhưng không đưa số nháp về được — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (1)

### QT132 — Sửa một ô rồi Lưu nháp: thông báo thành công và danh sách có nhãn bản nháp
- Failed: Bước 4 «HĐND xã phân loại». Lưu nháp: HTTP 200; sau khi lưu ở /admin/WorkflowConfig/Edit/QT_XA. Danh sách: nháp v1.1 → v1.1, XB v1 → v1. Mở lại bước 4: «QA-AUTOTEST lưu nháp». · CLEANUP_FAILED: đọc lại sau khôi phục vẫn khác bản gốc
- Bằng chứng: `results/quy-trinh/202610051744/evidence/QT132/QT132__sau-luu.png` · `results/quy-trinh/202610051744/evidence/QT132/QT132__danh-sach.png` · `results/quy-trinh/202610051744/evidence/QT132/QT132__mo-lai.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (0)

_không có_

## PASS (0)



## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 1 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung — **CLEANUP_FAILED: QT132: đọc lại sau khôi phục vẫn khác bản gốc**.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT132 | QT_XA | 1 | v1.1 → v? | không đổi nội dung | **CLEANUP_FAILED** đọc lại sau khôi phục vẫn khác bản gốc |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): **KHÁC — CLEANUP_FAILED, báo QA ngay**
  - Trước: QT_HUY|d1.0|pnull.null|acttrue|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=265e955d0626f152, QT_TINH=4e3b3d574a6cfb78, QT_XA=2c323a4de802aeca
  - Sau: QT_HUY|d1.0|pnull.null|acttrue|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=265e955d0626f152, QT_TINH=4e3b3d574a6cfb78, QT_XA=5e35fa0f6c7cd480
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
