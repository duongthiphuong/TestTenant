> ℹ **Đính chính dòng «KHÁC — CLEANUP_FAILED» ở mục Dọn dẹp:** báo động giả của runner — phép so cuối batch tính cả số phiên bản (`QT_XA p1.0 → p2.0`), mà xuất bản thì số phiên bản tăng là tất yếu. Hash nội dung nháp trước/sau của cả ba quy trình trùng nhau (cùng mục), bảng xuất bản ghi compare-with-published = 0 và «ĐÃ VỀ NỘI DUNG CŨ». Runner đã sửa: quy trình xuất bản thử chỉ so nội dung. Runner tự gắn cờ INVALIDATED trong `results.json` nên **không ghi sheet từ lượt này** — đã chạy lại ở `202610061617` (lượt dùng cho sheet). Không trích số.

# Báo cáo kiểm thử — MTTQ · Cấu hình quy trình (WFCFG)

> ⚠ **INVALIDATED** — cấu hình quy trình thay đổi trong lúc chạy; . CẤM trích số liệu từ lượt này (E-04).

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Commit kho test: e847079 · bundle ứng dụng `_v=639268682390379733` · checklistVersion 86f60274fd90
- Thời điểm: 2026-10-06T09:11:57.422Z → 2026-10-06T09:12:52.499Z
- Tài khoản (alias): admin_A, admin#xb

- Run ID: 202610061611 · Môi trường: UAT (stag) · Nguồn: `tc-data/*.mjs` (170 case, sheet «Quy trình»)
- Kết quả: PASS 1 · FAIL 0 · BLOCKED 1 · NOT TEST 0 · INVALIDATED 2
- Cổng dụng cụ đo: ĐẠT — self-test 19/19 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (node + Playwright headless) 2 case · Lane: ui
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

### QT144 — Sau khi xuất bản, bản nháp còn hay mất và màn cấu hình sửa bản nào
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Ngay sau xuất bản QT140 (trước hoàn nguyên): danh sách nháp «v2.1», XB «v2»; màn sửa «Đã XB v2 · Nháp v2.1»; màn sửa đang hiện tên B4 «QA-AUTOTEST xuất bản» (= nội dung vừa xuất bản). Lịch sử 2 dòng đầu: v2 PUBLISHED, v1 ARCHIVED. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610061611/evidence/QT140/QT140__man-sua-sau-xb.png`

## PASS (1)

- **QT140** Xuất bản bản nháp làm tăng phiên bản đã xuất bản — B4 «HĐND xã phân loại» → «QA-AUTOTEST xuất bản». Lưu nháp: HTTP 200, thông báo «Đã lưu bản nháp. Hồ sơ đang chạy vẫn dùng bản đã xuất bản cho đến khi bạn xuất bản.». Hộp «Xuất bản QT» hiện=true, dòng nhắc «XB QT_XA · hiệ… · `results/quy-trinh/202610061611/evidence/QT140/QT140__hop-xac-nhan.png`

## Không chạy theo phạm vi (0)

- Q-MTTQ-121 (sửa bản nháp): 
- Q-MTTQ-122 (xuất bản): 
- Lane security (Not test): 

## Dọn dẹp
- **Xuất bản (D-16 mục 3):** 1 case. Mỗi case: tiền kiểm bản nháp trùng bản XB (compare-with-published = 0), chụp nháp + lịch sử, chạy, trả nháp về ảnh chụp, xuất bản lại, đọc lại (compare = 0 và nội dung nháp trùng ảnh chụp).

| Case | Quy trình | XB trước | XB thử | Xuất bản lại | XB sau | Phiên bản mới trong lịch sử | Kết quả |
|---|---|---|---|---|---|---|---|
| QT140 | QT_XA | v1.0 | 1 | có (bump None) | v2.0 | v2 (QA-AUTOTEST QT140 202610061611); v2 (QA-AUTOTEST hoàn nguyên sau QT140 — nội dung về v1.0) | ĐÃ VỀ NỘI DUNG CŨ |

- Dữ liệu tạo trong lượt: **không** (mọi thêm/sửa chỉ nằm trong bộ nhớ trang, không lưu; request ghi bị chặn).
- Nội dung bản nháp trước/sau batch (API GET, bỏ version/revision/stamp): **KHÁC — CLEANUP_FAILED, báo QA ngay**
  - Trước: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d1.1|p1.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Sau: QT_HUY|d1.0|pnull.null|actfalse|entryfalse · QT_TINH|d1.1|p1.0|acttrue|entrytrue · QT_XA|d2.1|p2.0|acttrue|entrytrue · hash QT_HUY=6a671802d6ad63ea, QT_TINH=16e4964a92e2b33f, QT_XA=b7e990aa6fa665a6
  - Phạm vi so bắt buộc giống hệt: quy trình đang test (QT_TINH, QT_XA) và mọi quy trình phiên này đã gửi PUT (QT_XA; 3 lần PUT).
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
