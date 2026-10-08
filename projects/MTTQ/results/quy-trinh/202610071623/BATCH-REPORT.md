# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: 4fa7482 · bundle ứng dụng `_v=639269611560091245` · checklistVersion 5fda9bcf535f
- Thời điểm: 2026-10-07T09:23:32.365Z → 2026-10-07T09:26:50.926Z
- Tài khoản (alias): admin_A

- Run ID: 202610071623 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 0 · FAIL 2 · BLOCKED 10 · NOT TEST 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 19/19 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 12 case · Lane: ui
- Phạm vi QA chọn 05/10: **được sửa bản nháp** (Q-MTTQ-121), khôi phục sau từng case; không xuất bản. 0 case chặn bởi Q-MTTQ-121, 0 case chặn bởi Q-MTTQ-122, 0 case lane security Not test.

## Giới hạn của phép đo này
- Phiên sửa chỉ được gửi PUT …/process-definition/draft; mọi POST/PUT/DELETE khác (xuất bản, xoá nháp, khôi phục seed) bị chặn ở trình duyệt. Phiên chỉ xem chặn mọi request ghi.
- Lưu nháp không tăng số nháp (đo 05/10: giữ v1.1). Khôi phục đưa **nội dung** về y hệt bản gốc, chỉ đổi concurrencyStamp — xem bảng khôi phục ở mục Dọn dẹp.

- Zoom (QT04) giả lập bằng kích thước viewport CSS, không phải Ctrl +/-.
- Droplist native (<select>) vẽ bởi hệ điều hành: không đo được trạng thái mở/đóng (QT36).
- Không có kết luận nào về luồng hồ sơ chạy theo cấu hình (case xuất bản, case hồ sơ bị chặn).
- Bộ case thiết kế theo khảo sát 08/2026. UI hiện tại đã đổi (popup thêm chuyển bước, 7 cờ hành động, tab SLA, nút «+ Bước», «Thêm quy trình», lịch sử phiên bản). Case lệch do đổi UI ghi Blocked (SPEC) kèm quan sát — nghi **Testcase Issue**, không phải bug.

## FAIL (2)

### QT115 — Nhập toàn khoảng trắng vào Số ngày SLA
- Failed: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":" "} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=1, cảnh báo=0. Mở lại: tích=true, số ngày "1", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. So với QT116: xem kết quả QT116 cùng lượt.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT115/QT115__luu.png` · `results/quy-trinh/202610071623/evidence/QT115/QT115__mo-lai.png`

### QT139 — Lưu nháp với dữ liệu sai giữ nguyên các thay đổi khác trên form
- Failed: Ô số ngày nhận "1". Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Ô SLA: thông báo «», viền lỗi=false. Server số ngày 1, tên "QA-AUTOTEST giữ form". Ô Tên trên form sau lỗi: «QA-AUTOTEST giữ form».
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT139/QT139__loi-sla.png`

## BLOCKED — lệch thiết kế (case cần cập nhật) (0)

_không có_

## BLOCKED — PENDING / khác (10)

### QT25 — Tên bước chỉ gồm NBSP và ký tự zero-width
- Blocked (SPEC): [PENDING Q-MTTQ-125] Đã quan sát: Bước B4 «Tiếp nhận và giao xử lý tại UBND tỉnh». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Ô Tên sau khi bấm lưu: "​", viền lỗi=false, focus=false. Bản nháp lưu tên "​". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT25/QT25__luu.png`

### QT43 — Chọn «Xử lý chính của bước trước» cho B1 là bước không có bước trước
- Blocked (SPEC): [PENDING Q-MTTQ-128] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn» (bước đầu, không có bước trước) chọn «Xử lý chính của bước trước». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server lưu loại xử lý "PREVIOUS_PRIMARY". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT43/QT43__luu.png`

### QT71 — Hai nút chuyển bước cùng nhãn và cùng bước đích
- Blocked (SPEC): [PENDING Q-MTTQ-131] Đã quan sát: Bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Trước: Gửi MTTQ phân loại→B2. Thêm: «QA-AUTOTEST trùng» → MTTQ xã tiếp nhận và phân loại; «QA-AUTOTEST trùng» → MTTQ xã tiếp nhận và phân loại. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: Gửi MTTQ phân loại→B2 | QA-AUTOTEST trùng→B2 | QA-AUTOTEST trùng→B2. Mở lại: Gửi MTTQ phân loại → MTTQ xã tiếp nhận và phân loại | QA-AUTOTEST trùng → MTTQ xã tiếp nhận và phân loại | QA-AUTOTEST trùng → MTTQ xã tiếp nhận và phân loại. Số nút «QA-AUTOTEST trùng» trên server: 2, mã: B1_B2_2, B1_B2_3. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT71/QT71__luu.png` · `results/quy-trinh/202610071623/evidence/QT71/QT71__mo-lai.png`

### QT101 — Bật «Cho phép chuyển quy trình» mà không chọn đích
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Bước B2P «MTTQ xã xử lý»: bật «Cho phép chuyển quy trình» false→true, không thêm đích. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsCrossHandoff=true, số chuyển quy trình của bước 0. Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT101/QT101__luu.png`

### QT114 — Nhập số thập phân 2.5 vào Số ngày SLA
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"2.5"} → ô nhận {"days":"2"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=2, cảnh báo=0. Mở lại: tích=true, số ngày "2", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT114/QT114__luu.png` · `results/quy-trinh/202610071623/evidence/QT114/QT114__mo-lai.png`

### QT116 — Để trống Số ngày SLA khi đang tích Áp dụng SLA
- Blocked (SPEC): [PENDING Q-MTTQ-124] Đã quan sát: Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":""} → ô nhận {"days":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=1, cảnh báo=0. Mở lại: tích=true, số ngày "1", cảnh báo "0". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT116/QT116__luu.png` · `results/quy-trinh/202610071623/evidence/QT116/QT116__mo-lai.png`

### QT117 — Nhập «1e5», «+5», «007» vào Số ngày SLA
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: «1e5»: ô nhận "1", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 1, mở lại "1" · «+5»: ô nhận "5", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 5, mở lại "5" · «007»: ô nhận "7", HTTP 200 «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất b», server 7, mở lại "7". Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT117/QT117__luu-1.png` · `results/quy-trinh/202610071623/evidence/QT117/QT117__luu-2.png` · `results/quy-trinh/202610071623/evidence/QT117/QT117__luu-3.png`

### QT126 — Nhập số thập phân 1.5 vào Cảnh báo trước
- Blocked (SPEC): [PENDING Q-MTTQ-134] Đã quan sát: Tiên quyết «B2 tích SLA, số ngày 5» đặt trong cùng lần sửa. Bước B2 «MTTQ xã tiếp nhận và phân loại». Nhập {"on":true,"days":"5","warn":"1.5"} → ô nhận {"days":"5","warn":"1"}. Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Server: allowsSla=true, số ngày=5, cảnh báo=1. Mở lại: tích=true, số ngày "5", cảnh báo "1". Sàn: 5xx=false, stack=false, bước khác giữ nguyên=true. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT126/QT126__luu.png` · `results/quy-trinh/202610071623/evidence/QT126/QT126__mo-lai.png`

### QT131 — Đổi Số ngày SLA từ 5 sang 6 rồi tìm nhật ký thay đổi SLA
- Blocked (SPEC): [PENDING Q-MTTQ-140] Đã quan sát: Đổi số ngày SLA bước 2: 5 (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.») → 6 (Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.», lúc 2026-10-07T09:26:29.836Z). Ô lý do trên màn: không thấy. Popup «Lịch sử thay đổi»: «Lịch sử thay đổi QT_XA — Quy trình cấp xã / phường Phiên bản v6 Đã XB 07/10/2026 16:21 admin QA-AUTOTEST hoàn nguyên sau QT143 — nội dung về v5.0 v6 Lưu trữ 07/10/2026 16:21 admin QA-AUTOTEST QT143 202610071620 v5 Lưu trữ 06/10/2026 16:17 admin QA-AUTOTEST QT140 202610061617 v5 Lưu trữ 06/10/2026 16:18 admin QA-AUTOTEST hoàn nguyên sau QT140 — nội dung về v4.0 v4 Lưu trữ 06/10/2026 16:16 admin QA-». /admin/AuditLogs: HTTP 200, chặn=true, trang «Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Thông báo Danh mục Cấu hình quy trình Hướng dẫn ». Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT131/QT131__lich-su.png` · `results/quy-trinh/202610071623/evidence/QT131/QT131__audit-logs.png`

### QT137 — Rời màn cấu hình khi chưa Lưu nháp
- Blocked (SPEC): [PENDING Q-MTTQ-136] Đã quan sát: Đổi tên B4 «HĐND xã phân loại» → «QA-AUTOTEST chưa lưu», bấm menu «Hồ sơ kiến nghị»: hộp thoại trình duyệt không; popup «không»; đã rời màn=true; request ghi bị chặn khi rời màn: không. Quay lại: tên B4 «HĐND xã phân loại» (giữ tên cũ=true). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071623/evidence/QT137/QT137__roi-man.png` · `results/quy-trinh/202610071623/evidence/QT137/QT137__quay-lai.png`

## PASS (0)



## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- Dữ liệu tạo trong lượt: sửa bản nháp trong 11 case, mỗi case chụp bản nháp trước, khôi phục bằng PUT rồi đọc lại so nội dung.

| Case | Quy trình | Số lần lưu | Số nháp | Khôi phục | Kết quả |
|---|---|---|---|---|---|
| QT115 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT139 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT25 | QT_TINH | 1 | v1.1 → v1.1 | đã khôi phục | SẠCH |
| QT43 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT71 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT101 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT114 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT116 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT117 | QT_XA | 3 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT126 | QT_XA | 1 | v6.1 → v6.1 | đã khôi phục | SẠCH |
| QT131 | QT_XA | 2 | v6.1 → v6.1 | đã khôi phục | SẠCH |

- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): GIỐNG HỆT
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d6.1|p6.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d6.1|p6.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_XA, QT_TINH; 25 lần PUT).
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
