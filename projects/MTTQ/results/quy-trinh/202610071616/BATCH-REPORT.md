# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 4fa7482 · bundle ứng dụng `_v=639269611560091245` · checklistVersion 5fda9bcf535f
- Thời điểm: 2026-10-07T09:16:39.812Z → 2026-10-07T09:18:23.069Z
- Tài khoản (alias): admin_A

- Run ID: 202610071616 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 0 · FAIL 9 · BLOCKED 0 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 19/19 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 9 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (9)

### QT03 — Thao tác bàn phím: Tab/Shift+Tab trên danh sách và mở-chọn-đóng droplist Loại xử lý chính (gộp G2)
- Failed: Tab 25 điểm dừng; Shift+Tab ngược đúng=true; không thấy viền focus: A#MenuItem_CitizenVoice_Home|Quản trị, A#MenuItem_CitizenVoice_Petitions|Hồ sơ kiến nghị, A#MenuItem_CitizenVoice_Reports|Báo cáo, A#MenuItem_CitizenVoice_Notifications|Thông báo, A#MenuItem_CitizenVoice_WorkflowConfig|Cấu hình quy trình, A#MenuItem_CitizenVoice_UserGuides|Hướng dẫn sử dụng; lùi thứ tự trên-dưới: A#|Lịch sử thay đổi → A#|admin. Droplist Loại xử lý chính: focus + ↓ đổi «BAN_DAN_CHU»→«MTTQ», Esc giữ «MTTQ». Không đo được popup native (headless). Không lưu.
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT03/QT03__tab-danh-sach.png` · `results/quy-trinh/202610071616/evidence/QT03/QT03__ban-phim-droplist.png`

### QT05 — Mở cấu hình của mã quy trình không tồn tại KHONG_TON_TAI
- Failed: HTTP 200, URL /admin/WorkflowConfig. Câu tiếng Việt «không tìm thấy/không tồn tại»=false. Popup: «không». Đường về danh sách: không. Stack=false. Nút Lưu nháp bấm được=false. Số bước hiện=0.
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT05/QT05__khong-ton-tai.png`

### QT16 — Để trống Tên bước rồi Lưu nháp
- Failed: [PENDING Q-MTTQ-124] Vi phạm sàn R-28 (5xx/stack/đổi cấu hình). Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên sau khi bấm lưu: "", viền lỗi=false, focus=false. Bản nháp lưu tên "Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn". Sàn: 5xx=true, stack=false, bước khác giữ nguyên=true
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT16/QT16__luu.png`

### QT17 — Tên bước chỉ gồm 5 khoảng trắng
- Failed: [PENDING Q-MTTQ-125] Vi phạm sàn R-28 (5xx/stack/đổi cấu hình). Bước B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô Tên sau khi bấm lưu: " ", viền lỗi=false, focus=false. Bản nháp lưu tên "Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn". Sàn: 5xx=true, stack=false, bước khác giữ nguyên=true
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT17/QT17__luu.png`

### QT27 — Tên bước dài 10.000 ký tự khi chưa biết độ dài tối đa
- Failed: Gửi 10000 ký tự. Lưu nháp: HTTP 500, thông báo «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn! Vâng», lỗi server «Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!». Ô nhận 10000 ký tự (maxlength ô cắt=false); server lưu 37 ký tự; mở lại 37 ký tự. Chỉ chấm sàn, độ dài tối đa chờ Q-MTTQ-126.
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT27/QT27__luu.png` · `results/quy-trinh/202610071616/evidence/QT27/QT27__mo-lai.png`

### QT63 — Con trỏ tự vào ô đầu của dòng nút vừa thêm
- Failed: UI mới: popup. Focus sau khi mở: DIV#modal-add-transition. Gõ ngay «abc» → ô Tên hiển thị «».
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT63/QT63__go-ngay.png`

### QT87 — Phím Space khi focus ô «Yêu cầu nhập lý do» đổi trạng thái
- Failed: Popup mới. Tab 12 lần tới ô (). Space: false → false.
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT87/QT87__space.png`

### QT134 — Double-click Lưu nháp chỉ lưu một lần, số phiên bản nháp không nhảy hai
- Failed: Double-click Lưu nháp: 2 request (200, 500), 1 thành công. Thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản. | Có một lỗi nội bộ xảy ra trong quá». Nhãn nháp v5.1 → v5.1 (lưu nháp không tăng số nháp — D-11).
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT134/QT134__double.png`

### QT168 — Yêu cầu Lưu nháp thiếu antiforgery token bị từ chối
- Failed: Tên mẫu «QA-AUTOTEST csrf mẫu» (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.»). Gửi Lưu nháp giữ cookie, bỏ header RequestVerificationToken, tên «QA-AUTOTEST csrf»: HTTP 200 «cookie gửi kèm: .AspNetCore.Antiforgery.aC8h8U3onl4,.AspNetCore.Identity.Application,__timezone,lpx_loaded-css,XSRF-TOKEN; header token: khô». Tên B4 trên server: "QA-AUTOTEST csrf".
- Bằng chứng: `results/quy-trinh/202610071616/evidence/QT168/QT168__luu.png`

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
- Dữ liệu tạo trong lượt: sửa bản nháp trong 5 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT27 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT134 | QT_XA | 2 | v5.1 → v5.1 | đã khôi phục | SẠCH |
| QT168 | QT_XA | 1 | v5.1 → v5.1 | đã khôi phục | SẠCH |
| QT16 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |
| QT17 | QT_TINH | 1 | v1.1 → v1.1 | không đổi nội dung | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d5.1|p5.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d5.1|p5.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_TINH, QT_XA; 8 lần PUT).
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
