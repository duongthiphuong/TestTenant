# Jordan review — PQ-09 Ban DC (2026-09-18)

> QA chốt: **sửa tất cả #1–#7** (lượt «sửa đi»). Đã áp vào `testcase.md`. Runner: `_run-pq09-ban.mjs`.
> Kết quả chạy: `results/phanquyen/2026-09-18-pq09-ban/REPORT.md` — **PASS 7/7**.


**Score: 7.5 / 10** — khớp blueprint đã duyệt, bỏ đúng nhánh ⚠0 Create; còn vài chỗ assertion / ST / fixture yếu.

---

## Phát hiện (một dãy số)

### #1 · 🟡 Major · PQ-09.5 — [ST] thiếu chuyển ✗
- **Vấn đề:** Nhóm ST chỉ có 3 chuyển hợp lệ (09.3/09.4 vào Ban; 09.5 Ban→MTTQ). Checklist yêu cầu vòng đời ST có chuyển không hợp lệ (vd MTTQ thao tác «Gửi MTTQ» khi HS còn Ban; hoặc Ban gửi lần 2 sau khi đã chuyển).
- **Đề xuất thay thế:** Thêm bước vào **PQ-09.5** (không đổi ID): sau bước 6, thêm bước 6b — đăng nhập Ban, thử phát lại / bấm lại «Gửi MTTQ phân loại» nếu còn control → VERIFY bị chặn hoặc không còn control; **hoặc** thêm case mới **PQ-09.8** [P1 · Negative]: MTTQ xã gọi thẳng API/UI tiếp nhận khi HS còn holding Ban → VERIFY từ chối / 404. Ưu tiên mở rộng 09.5 nếu muốn giữ đúng 7 TC blueprint.

### #2 · 🟡 Major · PQ-09.6 — TĐK có thể BLOCKED vĩnh viễn
- **Vấn đề:** Case phụ thuộc «OU Ban xã khác + HS đang giữ ở đó». Fixture hiện chỉ chắc `QA-AUTOTEST-ban-xa` (Đình Phong). Không có tài khoản/OU Ban xã thứ hai trong `tai-khoan.json` → lượt chạy đầu gần như chắc `BLOCKED`, không đo được gì.
- **Đề xuất thay thế:** Đổi TĐK thành: (a) dùng `admin` CreateManual HS cấp xã địa bàn **khác Đình Phong** (vd Phường Thục Phán) rồi VERIFY Ban Đình Phong 404 — **không** cần tài khoản Ban xã kia nếu holding vẫn là OU Ban của xã đó; **hoặc** (b) ghi rõ trong TĐK: «Nếu không tạo được HS holding Ban xã khác trong ≤5 phút → BLOCKED + mở fixture `QA-AUTOTEST-ban-xa-b`» và hạ priority chạy sau khi có fixture. Chọn (a) nếu CreateManual cấp xã khác tự gán Ban đúng OU.

### #3 · 🟡 Major · PQ-09.3 / 09.4 — Expected «404» chưa khóa tín hiệu đo
- **Vấn đề:** Kỳ vọng viết «404 (hoặc tương đương…)». Automation/tay dễ PASS oan nếu trang lỗi chung / redirect login. Bộ học MyMeeting: cấm assert mã trần không kèm tín hiệu.
- **Đề xuất thay thế:** Kỳ vọng bước 5 (09.3) và bước 3 (09.4) sửa thành: «URL hoặc thân trang khớp một trong: `httpStatusCode=404` · chữ «không tồn tại» · status HTTP 404; **và** Ban ở bước 2/2 đã mở được cùng id — đối chứng dương bắt buộc trong cùng case». Ghi `bangChung`: `banOk=… · mttqSignal=…`.

### #4 · 🟢 Minor · PQ-09.7 — trùng gần với mở rộng PQ-05.11
- **Vấn đề:** Cùng phép đo 7 URL như `PQ-05.11`, chỉ thêm Ban. Dễ lệch khi sửa danh sách màn ở một chỗ quên chỗ kia.
- **Đề xuất thay thế:** Giữ PQ-09.7 độc lập (blueprint đã duyệt) nhưng thêm 1 dòng FLAG: «Danh sách 7 URL **phải** khớp `PQ-05.11`; đổi một bên thì đổi cả hai.» Không gộp ID.

### #5 · 🟢 Minor · Header file + PQ-08.5 còn nói «13 vai trò»
- **Vấn đề:** Đã sửa `PQ-05.1` → 16, nhưng `PQ-08.5` (và có thể chỗ khác) vẫn «đủ 13». Người chạy sẽ chấm FAIL oan khi Identity đã 16.
- **Đề xuất thay thế:** Trong `PQ-08.5`, đổi kỳ vọng đếm role gán được thành «đủ danh sách Identity hiện tại (đo được ≥16, gồm 2 Ban)» — không hardcode 13. (Ngoài phạm vi PQ-09 thuần nhưng cùng lượt cập nhật Ban — QA quyết có áp không.)

### #6 · 🟢 Minor · Thiếu dòng dọn ★ thống nhất cho chuỗi 09.3→09.5
- **Vấn đề:** 09.5 nói «tái dùng HS của 09.3» nhưng cả hai đều ★ dọn. Nếu chạy tuần tự và 09.3 dọn trước thì 09.5 mất fixture.
- **Đề xuất thay thế:** Thêm vào đầu nhóm 09.3–09.5: «Chuỗi fixture trong-batch: HS_XA dùng chung `PQ-09.3`→`PQ-09.5`; **chỉ dọn ở cuối 09.5** (hoặc sweeper cuối batch). `PQ-09.3` bỏ ★ dọn khi chạy liền 09.5; chạy lẻ thì vẫn ★ dọn.»

### #7 · 🟢 Minor · PQ-09.1 trùng một phần PQ-05.1 bước 3
- **Vấn đề:** 05.1 đã VERIFY có 2 Ban; 09.1 lặp. Chấp nhận được vì 09.1 là P0 smoke riêng cho nhóm Ban.
- **Đề xuất thay thế:** Giữ nguyên **hoặc** thêm FLAG «Chạy 09.1 trước mọi PQ-09.*; nếu 05.1 cùng batch đã PASS cùng ngày có thể SKIP có ghi chú» — không bắt buộc.

### Missing / Blueprint
- Nhánh ⚠0 Create: **không** sinh TC — đúng.
- 7 TC blueprint ↔ 7 TC file: khớp ID 09.1–09.7.
- Không phát hiện Critical tiếng Việt không dấu.

### Duplicated
- #4 và #7 ở trên — không mở ID mới trùng tên.

---

## Chờ QA

Trả lời một trong: `tất cả` · `#1,#2,#3` · `trừ #5` · `bỏ qua` — rồi Morgan mới sửa và chạy PQ-09.
