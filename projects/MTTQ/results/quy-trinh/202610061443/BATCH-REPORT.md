# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: e847079 · bundle ứng dụng `_v=639268682390379733` · checklistVersion 86f60274fd90
- Thời điểm: 2026-10-06T07:43:18.505Z → 2026-10-06T07:46:18.118Z
- Tài khoản (alias): admin_A

- Run ID: 202610061443 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 6 · FAIL 0 · BLOCKED 0 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 17/17 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 6 case · Lane: ui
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

## BLOCKED — PENDING / khác (0)

_không có_

## PASS (6)

- **QT97** Chuyển cờ «Xử lý kết quả hồ sơ» từ B4 sang B3 QT_XA rồi Lưu nháp — Đang bật: B2P, B3P, B4. B4: true→false; B3: false→true. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Mở lại: B3 bật=true, B4 bật=false. Server sau l… · `results/quy-trinh/202610061443/evidence/QT97/QT97__luu.png`
- **QT98** Bật «Xử lý kết quả hồ sơ» ở thêm một bước trong cùng quy trình — Đang bật: B2P, B3P, B4. Bật thêm ở B2 «MTTQ xã tiếp nhận và phân loại» (false→true). Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Sau lưu 4 bước bật… · `results/quy-trinh/202610061443/evidence/QT98/QT98__luu.png`
- **QT106** Bỏ tích «Áp dụng SLA» làm hai ô số bị khoá hoặc ẩn — SLA mẫu trong bản nháp: B2 «MTTQ xã tiếp nhận và phân loại» 5 ngày, cảnh báo 2 (khôi phục sau case). B2: trước 5/2. Bỏ tích → ô Số ngày disabled=false, còn hiện=false, giá trị ""/"", gõ được=false (D-12 mục 7). Không lưu · `results/quy-trinh/202610061443/evidence/QT106/QT106__dat-sla-mau.png`
- **QT107** Tích lại «Áp dụng SLA» sau khi bỏ tích: giá trị cũ của hai ô số — SLA mẫu trong bản nháp: B2 «MTTQ xã tiếp nhận và phân loại» 5 ngày, cảnh báo 2 (khôi phục sau case). B2: trước 5/2 → bỏ tích rồi tích lại "1"/"0" (D-12 mục 7: giá trị cũ bị xoá). Không lưu · `results/quy-trinh/202610061443/evidence/QT107/QT107__dat-sla-mau.png`
- **QT109** Ô Số ngày SLA hiển thị số đang cấu hình — SLA mẫu trong bản nháp: B2 «MTTQ xã tiếp nhận và phân loại» 5 ngày, cảnh báo 2 (khôi phục sau case). Số ngày SLA: B2=5. · `results/quy-trinh/202610061443/evidence/QT109/QT109__dat-sla-mau.png`
- **QT122** Ô Cảnh báo trước hiển thị số đang cấu hình — SLA mẫu trong bản nháp: B2 «MTTQ xã tiếp nhận và phân loại» 5 ngày, cảnh báo 2 (khôi phục sau case). Cảnh báo trước: B2=2. · `results/quy-trinh/202610061443/evidence/QT122/QT122__dat-sla-mau.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 6 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT97 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT98 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT106 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT107 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT109 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT122 | QT_XA | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_XA; 12 lần PUT).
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
