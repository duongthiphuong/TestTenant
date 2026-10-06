# Đề xuất sửa case Cấu hình quy trình theo UI hiện tại (`Q-MTTQ-120`) — QA đã chọn «tất cả» (`D-15`)

- **Ngày:** 2026-10-06 · **Luật:** `K-06` (chỉ sửa case bị ảnh hưởng, không sinh lại) · `H-01` (đề xuất đánh số, QA chọn rồi mới sửa)
- **Căn cứ quan sát:** lượt `results/quy-trinh/202610051757` (admin, chỉ xem) và chấm lại `202610061030-cham-lai` theo `D-12`
- **Đã áp dụng 2026-10-06:** sửa `tc-data/*.mjs` (ID trong `tc-data`: QT34 sheet = QT33, QT90 sheet = QT89), ghi nội dung lên sheet «Quy trình» bằng `sua-noi-dung-d15.mjs`, chạy lại 11 case ở `results/quy-trinh/202610061425` (11 Passed). `testcase_MTTQ.xlsx` không sửa
- **Cách chọn:** `tất cả` / `#1,#3` / `trừ #2` / `bỏ qua`

> Đề xuất lấy **UI đo được ngày 05/10** làm kỳ vọng. Đó là hiện trạng, không phải đặc tả — chọn mục nào nghĩa là
> QA xác nhận hiện trạng đó đúng nghiệp vụ. Mục đánh dấu ⚠ đụng tới câu hỏi nghiệp vụ còn mở.

| # | Case | Vấn đề | Đề xuất thay | Sau khi sửa |
|---|---|---|---|---|
| #1 | `QT01` | Chờ đúng 2 dòng; UI có 3 dòng (thêm `QT_HUY`) và nút «Thêm quy trình». Nhãn phiên bản cứng theo baseline 10/08 | **Kỳ vọng 2:** Lưới có `QT_TINH` (cấp tỉnh) và `QT_XA` (cấp xã) đúng tên, đúng cấp; mỗi dòng có nhãn bản nháp và bản đã xuất bản. Chép nguyên văn mọi dòng (05/10: `QT_HUY` nháp v1/XB —, `QT_TINH` nháp v1.1/XB v1, `QT_XA` nháp v1.1/XB v1). ⚠ `QT_HUY` là quy trình hợp lệ hay rác: ghi nhận, không chấm | Chạy được, Passed theo 05/10 |
| #2 | `QT06` | Chờ «vẫn 2 dòng» | **Kỳ vọng 2:** Số dòng và nhãn phiên bản giống hệt bước 1, không báo lỗi (bỏ con số cố định) | Chạy được, Passed theo 05/10 |
| #3 | `QT07` ⚠ | Bộ cột chưa có tài liệu | **Kỳ vọng 2:** 9 cột theo thứ tự `MÃ QUY TRÌNH · TÊN QUY TRÌNH · CẤP ĐƠN VỊ · BẢN NHÁP · ĐÃ XB · ĐẦU VÀO · ĐANG HOẠT ĐỘNG · HỆ THỐNG · THAO TÁC`. Chọn mục này = QA chốt bộ cột → ghi `decisions.md`, lấp ⚠ Q-MTTQ-120 phần «cột lưới» | Passed theo 05/10 |
| #4 | `QT34` | Test Data 5 giá trị; UI 6 giá trị, thừa Ban dân chủ — khớp `D-09` (Ban dân chủ giữ B1) | **Test Data / Kỳ vọng 3:** 6 giá trị: Xử lý chính của bước trước · Ban dân chủ giám sát và phản biện xã hội MTTQ · MTTQ · HĐND · UBND · Sở/ngành; mỗi giá trị một lần | Passed theo 05/10 |
| #5 | `QT56` | «+ Thêm» không còn thêm dòng ngay, mà mở popup | **Tên:** Bấm «+ Thêm chuyển bước» mở popup có đủ control mặc định. **Bước 3:** bấm «+ Thêm chuyển bước» một lần. **Bước 4:** bấm Hủy. **Kỳ vọng 3:** popup có Tên hiển thị (trống, placeholder «Nhãn nút trên hồ sơ»), Đến bước, Màu, «Yêu cầu nhập lý do» chưa tích (`D-12` mục 6); chép nguyên văn giá trị mặc định Đến bước và Màu (05/10: bước Ban dân chủ tỉnh, `#0d6efd`). **Kỳ vọng 4:** Hủy không thêm dòng | Passed theo 05/10 |
| #6 | `QT61` | Popup che nút phía sau → kịch bản «thêm dòng khi dòng khác đang nhập dở» không còn | **Tên:** Popup thêm chuyển bước chặn thao tác phía sau và Hủy bỏ dữ liệu đang gõ. **Bước:** mở popup, gõ «QA-AUTOTEST đang gõ», thử bấm «+ Thêm chuyển bước» phía sau, bấm Hủy, mở lại popup. **Kỳ vọng:** nút phía sau không bấm được khi popup mở; Hủy không thêm dòng; mở lại popup ô Tên hiển thị trống | Chạy được |
| #7 | `QT64` | Không còn «mỗi click một dòng» | **Tên:** Click «+ Thêm chuyển bước» nhanh 5 lần chỉ mở một popup. **Kỳ vọng 4:** đúng 1 popup; số dòng nút không đổi (N) cho tới khi lưu popup | Passed theo 05/10 |
| #8 | `QT65` | Chờ thêm dòng trực tiếp | **Kỳ vọng 3:** Enter trên nút mở popup; **4:** Space trên nút mở popup (bấm Hủy giữa hai lần) | Passed theo 05/10 |
| #9 | `QT69` | Nút Xóa nằm ở menu của dòng, runner tìm sai chỗ → hết thời gian chờ | **Bước 3:** thêm nút «QA-AUTOTEST a» qua popup, rồi xoá «QA-AUTOTEST a» và RETURN bằng menu của từng dòng → Xóa. Giữ kỳ vọng cũ. Kèm sửa selector runner | Chạy lại được |
| #10 | `QT90` | Chờ 4 cờ và «mỗi QT đúng 1 bước Kết quả»; UI có 7 cờ, cờ đổi tên «Xử lý kết quả hồ sơ», ràng buộc một bước đã bỏ (`D-12`) | **Tên:** Bảy cờ hành động đặc biệt của từng bước hiển thị trạng thái đang cấu hình. **Kỳ vọng 2:** mỗi cờ là checkbox bật/tắt rõ; đủ 7 cờ: Hủy tiếp nhận · Công khai hồ sơ · Công khai kết quả trả lời · Phân loại hồ sơ · Chỉnh sửa hồ sơ · Chuyển xử lý chính · Xử lý kết quả hồ sơ; chép bảng bước × cờ vào báo cáo. Bỏ dòng «mỗi quy trình đúng 1 bước» | Passed theo 05/10 |
| #11 | `QT97` | Tên cờ cũ; kỳ vọng «chỉ một bước bật» trái `D-12` | Đổi «Kết quả/hoàn thành» → «Xử lý kết quả hồ sơ» ở tên, bước, kỳ vọng. **Kỳ vọng 4:** Lưu nháp thành công; B3 bật, B4 tắt (bỏ «chỉ một bước của QT_XA đang bật») | Vẫn Blocked: cần sửa bản nháp (`Q-MTTQ-121`) |
| #12 | `QT98` | `D-12` đã chốt: ràng buộc một bước đã bỏ → case thành Testcase Issue | **Tên:** Bật «Xử lý kết quả hồ sơ» ở thêm một bước trong cùng quy trình. **Kỳ vọng 3:** Lưu nháp thành công, thông báo «Đã lưu bản nháp…»; **4:** mọi bước đã bật vẫn bật (05/10: B2P, B3P, B4 + B2). Bỏ `PENDING Q-MTTQ-132` | Vẫn Blocked: cần sửa bản nháp (`Q-MTTQ-121`) |
| #13 | `QT103` ⚠ | Hỏi có cờ «Giao đơn vị phối hợp» không | **Kỳ vọng 3:** ghi nhận danh sách cờ của B4 QT_TINH (05/10: 7 cờ như #10, **không** có «Giao đơn vị phối hợp»). Chọn mục này = QA chốt «màn cấu hình không có cờ Giao đơn vị phối hợp» → ghi `decisions.md`, lấp ⚠ Q-MTTQ-120 phần «cờ phối hợp». Không chọn thì giữ PENDING | Passed theo 05/10 |

## Ngoài phạm vi đợt này

- Câu hỏi UC-04 trong `Q-MTTQ-120` (có nút thêm/xoá/sắp xếp **bước** không, ≈18 case chưa viết) cần một lượt dò riêng — không có trong quan sát 05/10.
- `QT145` cũng là Testcase Issue theo `D-12` nhưng thuộc nhóm Xuất bản (`Q-MTTQ-122`), sửa cùng lúc nếu QA muốn.

## Sau khi QA chọn

1. Sửa đúng mục được chọn trong `tc-data/*.mjs`, xuất lại sheet «Quy trình» bằng `suaNoiDung` (chỉ ghi giá trị).
2. Chạy lại các case «Chạy được» bằng `chay-wfcfg.mjs --tc …` (chỉ xem), đẩy kết quả bằng `--ghi-sheet`.
3. Mục #3, #13 được chọn → `decisions.md` + lấp ⚠ README + rút phần tương ứng khỏi `Q-MTTQ-120`.
4. Ghi bài học vào `references/learnings.md` của gen-testcase.
