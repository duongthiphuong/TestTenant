# Review Summary — Manual TC

- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/MTTQ/testcases/huy-ho-so/.draft_huy-ho-so.json` (nguồn `tc-data/cases.mjs`, khớp 61/61 ID)
- Blueprint: `blueprint_huy-ho-so_20261002.md` (duyệt 2026-10-02)
- Total TCs: 61 · Date: 2026-10-02
- Overall: **6/10** · 1 Critical · 18 Major · 23 Minor
- Chưa sửa test case. Chờ QA chọn mục (H-01).

Nhánh UC-01…UC-06 khớp blueprint (số lượng, ID, priority). Nhánh ⚠0 (BVA MIN/MAX — Q-MTTQ-111) không sinh TC. Thiếu charter ET-01.

| Dimension | Score | Nhận xét |
|---|---|---|
| Technique Correctness | 7/10 | ST/AUTHZ/CL đúng, có chuyển ✗; một ngưỡng tự đặt (#10) |
| Coverage | 7/10 | Happy path đủ vai trò × nguồn × vòng đời; chưa ghi nhận «đi đâu sau hủy» (#4); thiếu charter |
| Clarity | 6/10 | Tiền điều kiện tạo hồ sơ mơ hồ (#1); #16, #17 không rõ tài khoản/đường dựng |
| Completeness | 6/10 | Thiếu expected cho «mặc định» của nút Hủy (#5); vài case ghi nhận chưa có sàn |
| Effectiveness | 6/10 | Nhiều expected cứng cho điều còn mở (#4, #6, #7, #9) → dễ Failed oan |
| Independence | 5/10 | Case phụ thuộc nhưng nguồn đã dọn ngay (#18); dọn dẹp không chứng minh được (#2) |
| **Overall** | **6/10** | Khung tốt, khớp blueprint; hỏng ở tính khả thi trên UAT và dọn dẹp |

## Danh sách phát hiện

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa thành |
|---|---|---|---|---|---|
| 1 | Critical | Mọi case dùng `HS_TINH`/`HS_XA`/`NOI_DUNG` (trừ 04, 05) | — | Tiền điều kiện «tạo qua CreateManual» thiếu các trường bắt buộc (Đối tượng, Địa bàn, Lĩnh vực, Nguồn… — `run-int06.mjs`); mọi hồ sơ cùng Nội dung + Người gửi + Ngày → từ hồ sơ thứ 2 bật popup nghi trùng INT-06 (D-08); «Vẫn tạo hồ sơ này» có lưu không còn Q-MTTQ-102 | Bộ trường cố định đủ: Họ tên «QA-AUTOTEST Nguyễn Thị Hoà <TC_ID>» · SĐT 0900000000 · Email qa-autotest-int07-<TC_ID>-<RUN_ID>@example.com · Địa chỉ «QA-AUTOTEST địa chỉ kiểm thử» · Nguồn «Tiếp xúc cử tri» · Lĩnh vực «LV00 - Chưa phân loại» · Đối tượng «Nông dân» · Cấp thụ lý · Địa bàn · Ngày 01/10/2026 · Nội dung «QA-AUTOTEST INT07 <TC_ID> <RUN_ID>» · Đề xuất. Thêm: popup nghi trùng → chép nguyên văn, bấm «Vẫn tạo hồ sơ này»; không tạo được → Blocked (Q-MTTQ-102) |
| 2 | Major | `SAU_CASE` | — | Xác minh dọn chỉ ở chế độ xem mặc định; hồ sơ đã hủy có thể vốn không hiện ở đó → xác minh rỗng (D-02, R-25, README §4.3) | Xóa <MA>; tick «Xem hồ sơ đã xóa» + Lọc → phải thấy; bỏ tick, tìm ở cả «Đang xử lý» và «Theo dõi» → không thấy; sai một trong hai → CLEANUP_FAILED + cảnh báo môi trường |
| 3 | Major | `SAU_CASE` | — | Dọn bằng `QA-AT-admin-super` chưa xác minh có quyền xóa (L-30); INT-06 dọn bằng `admin`; chưa ai chứng minh xóa được hồ sơ đã hủy | Dọn bằng `admin` (alias admin_A). Không có nút Xóa trên hồ sơ đã hủy → CLEANUP_FAILED, ghi <MA>, báo QA |
| 4 | Major | 01–03, 06, 08–15, 21–25, 29, 30, 53, 57 | EP/ST | Chấm cứng «Đã hủy tiếp nhận» trong khi trạng thái/đơn vị sau hủy chưa chốt (nghiep-vu §2.1, §7) | 01 bước 5: «Đã hủy tiếp nhận» (README §4.2); khác → chép, Blocked, Q-MTTQ-108; ghi nhận thêm «Đơn vị đang giữ», «Giai đoạn» [PENDING Q-MTTQ-108]. Case khác trỏ «như INT07_01 bước 5» |
| 5 | Major | 01, 02 | EP/CL | Ô «Mặc định» của nút Hủy không có expected ở bước 2 (R-23) | «2. Nút «Hủy tiếp nhận» hiển thị, enable, nhãn đúng chính tả (chép); bấm mở popup có ô Lý do» |
| 6 | Major | 01, 02, 08–15, 21–28 | CL | Nơi hiện lý do còn mở (Q-MTTQ-112) nhưng ~20 case chấm cứng «lịch sử hiện nguyên văn» | Không tìm thấy lý do ở khối lịch sử nào và ở Nhật ký SYS-02 → Blocked cả nhóm, Q-MTTQ-112 |
| 7 | Major | 03 | EP | Bước 6 chấm cứng người thao tác, mâu thuẫn 56 [PENDING Q-MTTQ-112] | «[PENDING Q-MTTQ-112] dòng hủy có ghi người thao tác không; nếu có phải là super admin» |
| 8 | Major | 14 | CL | Ctrl+V sau Ctrl+Z nối chuỗi → expected sai | Bước 6: «Ctrl+A, Ctrl+V, bấm xác nhận» |
| 9 | Major | 61 | CROSS | «Tạo được <MA2>» khẳng định điều Q-MTTQ-102 còn mở | Bước 4 bấm «Vẫn tạo hồ sơ này»; expected 5 [PENDING Q-MTTQ-102], sàn: <MA> vẫn đã hủy, không 5xx; ref D-08 |
| 10 | Major | 56 | CROSS | Ngưỡng «lệch ≤ 1 phút» tự đặt (R-01) | Ghi giờ dòng hủy và giờ máy, báo số phút chênh, không chấm |
| 11 | Major | 05 | EP | Hồ sơ dân gửi vào hàng Ban DC trước (Q-MTTQ-97), thiếu bước chuyển; không có tài khoản Ban DC | Thêm bước Ban DC chuyển sang MTTQ tỉnh; không có tài khoản / không tới B1 → Blocked (Q-MTTQ-97, 114) |
| 12 | Major | 04 | EP | Import vào bước nào còn mở (Q-MTTQ-98) | Sau import đọc Giai đoạn/Đơn vị giữ; không phải B1 MTTQ tỉnh → Blocked (Q-MTTQ-98, 114) |
| 13 | Major | 38 | ST | Tab B dùng super admin (L-30) → Blocked vì lý do khác | Tab A, B đều QA-AT-mttq-tinh (thường + ẩn danh) |
| 14 | Major | 45 | AUTHZ | Xoá cả Cookie mất cookie antiforgery → 400 trước lớp xác thực (E-01) | Chỉ xoá cookie đăng nhập `.AspNetCore.Identity.Application`; 400 antiforgery → Blocked |
| 15 | Major | 19, 34, 40, 41, 43–45, 47, 48 | AUTHZ | Sửa tay id trên UAT có 638 hồ sơ thật — gõ nhầm có thể hủy hồ sơ thật | Trước cURL: mở <ID>, xác nhận Nội dung bắt đầu «QA-AUTOTEST INT07»; không khớp → dừng |
| 16 | Major | 32 | ST | Tới B4 cần nút B3_B4 chưa quan sát được (luong-tiep-nhan §8 #2) | Dựng B1→B2→B3, UBND giao Sở Công Thương; không có nút → Blocked |
| 17 | Major | 33 | ST | Không rõ đường dựng «Đã xử lý» và tài khoản giữ bước cuối | Dựng bằng «Trả kết quả» (B1_B6) → hoàn thành; đọc Đơn vị giữ, dùng QA-AT-* tương ứng; không có → Blocked |
| 18 | Major | 26, 58, 59 (01, 21) | CROSS | Case dùng lại hồ sơ của 01/21 nhưng 01/21 dọn ngay | 21 hoãn dọn tới cuối 26; 01 hoãn tới cuối 58, 59; 26/58/59 ghi «Đã chạy INT07_xx» và tự dọn |
| 19 | Major | — | ET | Thiếu charter ET-01 | Sinh `charters_huy-ho-so_20261002.md` (45 phút, Q-MTTQ-108, 109, 113, 115) |
| 20 | Minor | 31, 32 | ST | Ghi FIX-19 rồi xóa → phá fixture chung (D-03) | «Dựng mới theo khuôn FIX-19, không dùng fixture chung» |
| 21 | Minor | 26 | CL | Lẫn mã KN- với mã tra cứu; giả định có nút xuất Excel | Tra cứu bằng <MA_TC>; «nếu có nút xuất Excel… không có → bỏ bước» |
| 22 | Minor | 28 | CL | «hoặc thông báo nghiệp vụ» ngược checklist #1 ✅ | «Hủy thành công; không lộ lỗi SQL…» |
| 23 | Minor | 07 | CL | «Nhãn có dấu *» là quy ước UI (R-07) | [ASSUMPTION — checklist 2.1], không chấm Failed riêng |
| 24 | Minor | 10 | CL | Enter gửi form thì bước 4–5 vô nghĩa | «Nếu Enter gửi form: dừng, ghi nhận lý do đã lưu» |
| 25 | Minor | 04, 05 | EP | Không có nút vẫn chạy tiếp | «Không có nút → dừng sau bước 2» |
| 26 | Minor | 12 | CL | NFD nhìn giống NFC → case luôn đạt | Kiểm `x === x.normalize('NFC')` trên giá trị trả về; [PENDING Q-MTTQ-111] |
| 27 | Minor | 60 | CROSS | Thiếu sàn (R-28) | «Sàn: không 5xx; Tổng hồ sơ không tăng do hủy» |
| 28 | Minor | 44 | AUTHZ | Expected thừa (tiến độ/file); thiếu cách thay cookie/token | «KHÔNG có nút Hủy (R-02c)»; bước 2 thay cookie + token của QA-AT-ubnd-tinh |
| 29 | Minor | 48 | AUTHZ | Tạo <ID2> thừa | Bỏ dòng mẫu cURL và «dọn cả <ID2>» |
| 30 | Minor | 47, 48 vs 43, 45 | AUTHZ | FLAG security không nhất quán, blueprint chỉ gắn 21–28 | Bỏ SEC ở 47, 48 hoặc gắn cả 43, 45 — chọn một |
| 31 | Minor | 34 | ST | «Server từ chối» chưa có nguồn | «Chép mã; không 5xx. Sàn: không thêm dòng hủy, lý do cũ không bị ghi đè» |
| 32 | Minor | 58 | CROSS | Sàn không có mốc so | Lưu response tra cứu trước khi hủy làm mốc |
| 33 | Minor | 36 | ST | Hoàn nguyên cấu hình ở bước 4, dừng giữa chừng thì cờ bật mãi | Đưa hoàn nguyên vào Sau case, chạy bất kể kết quả |
| 34 | Minor | 57 | CROSS | Hồ sơ test có thể kẹt công khai | Sau case: tắt toggle công khai trước khi xóa |
| 35 | Minor | 03 | EP | Coverage «Permission» trong nhóm happy path | Coverage = «Happy path» |
| 36 | Minor | 22 | CL | Payload lần 2 chưa đủ | `%253Cscript%253Edocument.title%253D'XSS'%253C%252Fscript%253E` |
| 37 | Minor | Toàn file | — | File questions chưa tồn tại, blueprint chưa ghi nội dung Q1–Q10 | Sinh questions file + ghi `pending/README.md` ở Phase 7 |
| 38 | Minor | 09 | CL | Emoji gộp với chữ/số, lỗi emoji che phần còn lại | Tách emoji ra case riêng (TC phát sinh) |
| 39 | Minor | Blueprint ma trận | — | Nút Xác nhận · Biến thể «–» thiếu lý do (53 phủ Enter); thiếu dòng nút Đóng/Hủy popup; thiếu dòng đếm §6c luật 5 | Biến thể = 53; thêm dòng nút Đóng (49 · 50 · 51, 52 · –); đếm happy 9 · mặc định 3 · hợp lệ khác 14 · không hợp lệ 35 |
| 40 | Minor | 01 | EP | Bước 8 không nói thấy/không thấy nghĩa là gì | [PENDING Q-MTTQ-108] + sàn thấy ở ít nhất một nơi |
| 41 | Minor | TC phát sinh | EP | Thiếu lớp: hồ sơ B1 có đơn vị phối hợp bị hủy | INT07_62 P2 — [PENDING Q-MTTQ-113] UBND tỉnh còn thao tác phối hợp không |
| 42 | Minor | TC phát sinh | EP | 19 chỉ thử lý do rỗng, chưa thử thiếu hẳn trường | INT07_63 P2 [api-friendly] — xoá hẳn trường lý do khỏi body, server từ chối |

## Thiếu so với blueprint

- #19 — Charter ET-01 chưa sinh. Các nhánh còn lại đủ 61 TC.

## TC phát sinh

- #41, #42 — chỉ thêm khi QA duyệt (Cổng 2).
