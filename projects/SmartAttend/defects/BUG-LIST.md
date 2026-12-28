# Lỗi còn tồn tại — SmartAttend (Điểm danh thông minh)

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO: đang log board **Portal** (Q-SA-05 chưa chốt project riêng cho SmartAttend).

## SA-001 · Không lưu được ngày nghỉ — API 403 (Toàn Sở)

- **ADO:** [#9286](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Portal/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9286)
- **Tiêu đề ADO:** `[Điểm danh thông minh][Ngày nghỉ, nghỉ phép] Lỗi ko lưu được ngày nghỉ`
- **Trạng thái ADO:** To Do · **Ưu tiên:** 2 · **Giao:** Chu Quang Huy · **Tạo:** Trang Ly (2026-12-16)
- **Tóm tắt:** Thêm ngày nghỉ (QA: hay gặp khi Phạm vi **Toàn Sở**) → Lưu im · F12 **403**.
- **Recheck `admin_A` 16/12:** vài lần Lưu Toàn Sở **200** — QA xác nhận **vẫn còn lỗi** trên tay. Giữ ticket; cần thêm bước/tài khoản cụ thể nếu lệch.

## SA-002 · Nghỉ phép trùng khoảng ngày — API báo lỗi nhưng UI im

- **ADO:** [#9292](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9292)
- **Tiêu đề ADO:** `[Điểm danh thông minh][Nghỉ phép] Trùng khoảng nghỉ — API 403 có message nhưng UI không hiện`
- **Trạng thái ADO:** To Do (vừa tạo) · Iteration Sprint 34 · board Portal
- **Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · `admin_A`
- **Tái hiện 2026-12-16** (`results/repro-np-toanso-2026-12-16T09-24-55/`):
  1. Chọn 1 trường → Nghỉ phép → Thêm đơn → chọn HS + khoảng ngày → Lưu OK
  2. Thêm đơn nữa: **cùng HS**, khoảng ngày **chồng** → Lưu
- **Thực tế:** Modal vẫn mở, **không toast / không chữ đỏ**. F12: `POST /api/app/student-leave` → **403**  
  body: `Attendance:LeaveOverlap` — *«Học sinh đã có đơn nghỉ trùng khoảng thời gian này.»*
- **Mong muốn:** Hiện đúng câu API trên UI, không im lặng.
- **Evidence:** `A2-after-overlap.png` (đã đính kèm ADO)
---

Môi trường: `https://i-attendance.ddns.net/sgddtlangson` (Staging · giả lập)
Kiểm lần cuối: **2026-12-24** · Nguồn: `run-tc` R-97 · ADO: Portal / Portal Team

### L-01 · [Điểm danh thông minh] [Học sinh] File mẫu import: cột «Mã trường» bắt buộc nhưng chưa bôi vàng — **Trung bình**

**Luật:** —

**Tái hiện:** Mở màn Học sinh → Nhập Excel / tải file mẫu → mở file mẫu, kiểm tra cột «Mã trường»

**Mong đợi:** Cột bắt buộc «Mã trường» trong file mẫu được bôi vàng

**Thực tế:** Cột «Mã trường» vẫn bắt buộc khi import nhưng chưa bôi vàng trong file mẫu

**Case:** `MANUAL-IMPORT-HS` · **Chạy lại:** `manual`

**ADO:** #9298 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9298

---

### L-02 · [Điểm danh thông minh] [Import] Một dòng nhiều lỗi chỉ báo 1 lỗi — cần báo đủ để sửa cùng lúc — **Trung bình**

**Luật:** —

**Tái hiện:** Import Excel Học sinh với 1 dòng có >1 lỗi → đọc thông báo lỗi của dòng đó

**Mong đợi:** Báo đủ mọi lỗi trên dòng để sửa một lần

**Thực tế:** Chỉ báo 1 lỗi trước; phải sửa rồi import lại mới thấy lỗi tiếp

**Case:** `MANUAL-IMPORT-MULTI-ERR` · **Chạy lại:** `manual`

**ADO:** #9299 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9299

---

### L-03 · [Điểm danh thông minh] [Học sinh] Field trường chỉ hiện tên — cần «Mã trường - Tên trường» — **Trung bình**

**Luật:** —

**Tái hiện:** Mở Học sinh → xem field Trường; đối chiếu với import chỉ cần mã trường

**Mong đợi:** Hiển thị «Mã trường - Tên trường»

**Thực tế:** Chỉ hiển thị tên trường

**Case:** `MANUAL-HS-MA-TRUONG` · **Chạy lại:** `manual`

**ADO:** #9302 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9302

---

### L-04 · [Điểm danh thông minh] [Lọc] Enter trên ô nhập lọc không tự tìm — phải click Lọc — **Trung bình**

**Luật:** —

**Tái hiện:** Ô nhập lọc → Enter không tìm; phải click Lọc. FAIL: M03,M04,M07,M11,M14,M15,M25. PASS: M10

**Mong đợi:** Enter tự áp dụng lọc như nút Lọc

**Thực tế:** Enter không kích hoạt; chỉ nút Lọc/Tìm mới lọc

**Case:** `MANUAL-FILTER-ENTER` · **Chạy lại:** `node projects/SmartAttend/testcases/smartattend/_check-filter-enter.mjs`

**ADO:** #9316 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9316

---

### L-05 · [Điểm danh thông minh] [Trường học / Thiết bị] Filter trạng thái thiếu «Tất cả» — **Trung bình**

**Luật:** —

**Tái hiện:** M03/M04 mở filter Trạng thái → thiếu «Tất cả» (M07/M25 đã có)

**Mong đợi:** Dropdown filter trạng thái có lựa chọn «Tất cả» (hoặc tương đương) để nhìn danh sách tổng quát, thống nhất với các màn Học sinh / Nhân viên.

**Thực tế:** Chỉ Hoạt động/Vô hiệu; thiếu Tất cả (M03+M04)

**Case:** `MANUAL-TRUONG-STATUS-TATCA` · **Chạy lại:** `manual`

**ADO:** #9319 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9319

---

### L-07 · [Điểm danh thông minh] [Trường học] File Xuất Excel thiếu cột Trạng thái — **Trung bình**

**Luật:** —

**Tái hiện:** Xuất Excel Trường học → thiếu cột Trạng thái

**Mong đợi:** File Excel export có đủ cột Trạng thái như trên giao diện danh sách.

**Thực tế:** File export thiếu cột Trạng thái (UI có)

**Case:** `MANUAL-TRUONG-EXPORT-STATUS-COL` · **Chạy lại:** `manual`

**ADO:** #9321 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9321

---

### L-08 · [Điểm danh thông minh] [Trường học] Mô tả dài báo lỗi nội bộ — cần giới hạn ký tự và cho xuống dòng — **Trung bình**

**Luật:** —

**Tái hiện:** Nhập Mô tả dài → lỗi nội bộ; 1 dòng scroll ngang

**Mong đợi:** Hiển thị bộ đếm / giới hạn số ký tự và chặn khi vượt quá số cho phép (không lỗi nội bộ). Mô tả dài được xuống dòng, không bắt buộc 1 dòng phải scroll ngang.

**Thực tế:** Mô tả dài → lỗi nội bộ; thiếu đếm ký tự + xuống dòng

**Case:** `MANUAL-TRUONG-MOTA-LONG` · **Chạy lại:** `manual`

**ADO:** #9322 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9322

---

### L-09 · [Điểm danh thông minh] [Khối] Thứ tự quá lớn báo lỗi không đúng — cần validate giới hạn rõ — **Trung bình**

**Luật:** —

**Tái hiện:** Thêm khối + Thứ tự rất lớn → lỗi «The input field is required.»

**Mong đợi:** Validate field Thứ tự theo giới hạn cho phép; báo lỗi tiếng Việt rõ ràng về giới hạn số / độ lớn được chấp nhận (không báo «input field is required»).

**Thực tế:** Thứ tự quá lớn → lỗi required tiếng Anh; thiếu validate giới hạn rõ

**Case:** `MANUAL-KHOI-THUTU` · **Chạy lại:** `manual`

**ADO:** #9325 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9325

---

### L-10 · [Điểm danh thông minh] [Khối] Vẫn tạo được khối trùng tên — **Trung bình**

**Luật:** —

**Tái hiện:** Thêm khối trùng tên → vẫn lưu được

**Mong đợi:** Chặn tạo khối trùng; hiển thị thông báo lỗi rõ ràng, không tạo bản ghi mới.

**Thực tế:** Tạo khối trùng vẫn thành công

**Case:** `MANUAL-KHOI-TRUNG` · **Chạy lại:** `manual`

**ADO:** #9326 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9326

---

### L-11 · [Điểm danh thông minh] [Lớp] File Xuất Excel thiếu cột Sĩ số — **Trung bình**

**Luật:** —

**Tái hiện:** Tab Lớp → Xuất Excel → thiếu cột Sĩ số (UI có)

**Mong đợi:** File Excel export Lớp có đủ cột Sĩ số như trên giao diện.

**Thực tế:** Export Lớp thiếu cột Sĩ số

**Case:** `MANUAL-LOP-EXPORT-SISO` · **Chạy lại:** `manual`

**ADO:** #9327 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9327

---

### L-12 · [Điểm danh thông minh] [Năm học] Popup Thêm năm học thừa nút toggle «Năm hiện tại» — **Trung bình**

**Luật:** —

**Tái hiện:** Thêm năm học → có toggle Năm hiện tại thừa

**Mong đợi:** Chỉ cần chọn khoảng ngày (Từ ngày - đến ngày); bỏ nút toggle «Năm hiện tại».

**Thực tế:** Popup Thêm năm học còn toggle Năm hiện tại — nên bỏ

**Case:** `MANUAL-NAMHOC-TOGGLE` · **Chạy lại:** `manual`

**ADO:** #9328 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9328

---

### L-13 · [Điểm danh thông minh] [Ngày nghỉ] Import/Export thiếu cột Phạm vi — **Trung bình**

**Luật:** —

**Tái hiện:** Ngày nghỉ → Import/Export → thiếu cột Phạm vi (UI có)

**Mong đợi:** File mẫu import và file Xuất Excel có cột Phạm vi, thống nhất với cột trên giao diện.

**Thực tế:** Import/Export thiếu cột Phạm vi

**Case:** `MANUAL-LICHHOC-PHAMVI` · **Chạy lại:** `manual`

**ADO:** #9333 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9333

---

### L-14 · [Điểm danh thông minh] [Ngày nghỉ] Import: cột Buổi nên chọn giá trị, không nhập tay — **Trung bình**

**Luật:** —

**Tái hiện:** Import Ngày nghỉ → Buổi nhập tay thay vì chọn giá trị

**Mong đợi:** Cột Buổi trên file import / luồng nhập nên dạng chọn giá trị hợp lệ (không nhập tay tùy ý), tránh sai giá trị buổi.

**Thực tế:** Import Buổi nhập tay — expect chọn giá trị

**Case:** `MANUAL-LICHHOC-BUOI-IMPORT` · **Chạy lại:** `manual`

**ADO:** #9334 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9334

---

### L-15 · [Điểm danh thông minh] [Ngày nghỉ] Export phạm vi toàn sở không hiển thị mã trường — **Trung bình**

**Luật:** —

**Tái hiện:** Export Ngày nghỉ phạm vi toàn sở → thiếu mã trường

**Mong đợi:** Vẫn phải hiển thị mã trường trên export. Phạm vi toàn sở là áp dụng chung nhưng vẫn bao gồm / gắn với trường — cần thấy mã trường để đối chiếu.

**Thực tế:** Export toàn sở không hiện mã trường — vẫn phải hiện

**Case:** `MANUAL-LICHHOC-EXPORT-TOANSO` · **Chạy lại:** `manual`

**ADO:** #9335 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9335

---

### L-16 · [Điểm danh thông minh] [Nghỉ phép] Chưa bắt buộc nhập Lí do — **Trung bình**

**Luật:** —

**Tái hiện:** Thêm nghỉ phép bỏ trống Lí do → vẫn lưu được

**Mong đợi:** Lí do là bắt buộc; không lưu được khi trống và hiển thị validation rõ ràng.

**Thực tế:** Lí do chưa bắt buộc

**Case:** `MANUAL-NGHIPHEP-LYDO-REQUIRED` · **Chạy lại:** `manual`

**ADO:** #9337 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9337

---

### L-18 · [Điểm danh thông minh] [Nghỉ phép] Lí do dài bị tràn — cần xuống dòng và bộ đếm giới hạn — **Trung bình**

**Luật:** —

**Tái hiện:** Lí do dài → tràn UI; thiếu xuống dòng + đếm ký tự

**Mong đợi:** Cho phép xuống dòng khi lí do dài; hiển thị bộ đếm giới hạn ký tự và chặn khi vượt quá số cho phép.

**Thực tế:** Lí do dài tràn; expect xuống dòng + bộ đếm giới hạn

**Case:** `MANUAL-NGHIPHEP-LYDO-LONG` · **Chạy lại:** `manual`

**ADO:** #9339 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9339

---

### L-19 · [Điểm danh thông minh][Nghỉ phép] Trùng khoảng nghỉ — API 403 có message nhưng UI không hiện — **Trung bình**

**Luật:** —

**Tái hiện:** Đã có phiếu nghỉ phép HS ngày A → tạo phiếu tương tự → API 403, UI không báo (QA 2026-12-17 xác nhận dùng bug hiện có)

**Mong đợi:** UI hiển thị message lỗi rõ khi trùng khoảng / phiếu nghỉ

**Thực tế:** 403 + không msg UI — gắn #9292 có sẵn

**Case:** `MANUAL-NGHIPHEP-TRUNG-403` · **Chạy lại:** `manual`

**ADO:** #9292 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9292

---

### L-20 · [Điểm danh thông minh] [Học sinh] Họ tên >256 ký tự chỉ báo msg, không chặn nhập tiếp — **Trung bình**

**Luật:** —

**Tái hiện:** Họ tên >256 ký tự → chỉ msg, vẫn gõ tiếp được

**Mong đợi:** Chặn không cho nhập vượt quá giới hạn 256 ký tự (kết hợp bộ đếm nếu có); không chỉ báo message mà vẫn cho gõ tiếp.

**Thực tế:** Họ tên >256 chỉ báo msg, không chặn nhập

**Case:** `MANUAL-HS-HOTEN-256` · **Chạy lại:** `manual`

**ADO:** #9343 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9343

---

### L-21 · [Điểm danh thông minh] [Học sinh] Import/Export thừa cột Mã thẻ — **Trung bình**

**Luật:** —

**Tái hiện:** Import/Export Học sinh → thừa cột Mã thẻ

**Mong đợi:** Bỏ cột Mã thẻ khỏi file mẫu import và file Xuất Excel Học sinh.

**Thực tế:** Import/Export thừa cột Mã thẻ

**Case:** `MANUAL-HS-EXPORT-MATHE` · **Chạy lại:** `manual`

**ADO:** #9344 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9344

---

### L-22 · [Điểm danh thông minh][Lớp][Import] File mẫu ghi Mã lớp «Không bắt buộc», không tô vàng — form Thêm lớp bắt buộc Mã lớp — **Trung bình**

**Luật:** —

**Tái hiện:** Năm học, khối, lớp → tab Lớp → Thêm lớp (Mã lớp có dấu *) → Nhập Excel → Tải file mẫu → mở sheet Lớp và Hướng dẫn

**Mong đợi:** Mã lớp bắt buộc thống nhất giữa form và file import: cột Mã lớp tô vàng, Hướng dẫn ghi «Có», import bỏ trống Mã lớp bị báo lỗi

**Thực tế:** Chỉ Tên lớp tô vàng; Hướng dẫn ghi Mã lớp «Bắt buộc: Không». Danh sách đang có lớp «Lớp 12D2» không có mã

**Case:** `SATIMP_06` · **Chạy lại:** `node projects/SmartAttend/testcases/import-excel/recheck-satimp.mjs`

**ADO:** #9405 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9405

---

### L-23 · [Điểm danh thông minh][Giáo viên/ nhân viên][Import] File mẫu thiếu Email, Số điện thoại, thừa Mã thẻ; Phòng ban, tổ bộ môn nhập nhưng không hiển thị sau import — **Trung bình**

**Luật:** —

**Tái hiện:** Giáo viên/ nhân viên → Nhập Excel → Tải file mẫu, đối chiếu form Thêm mới; điền dòng có Phòng ban, tổ bộ môn → nhập → xem nhân viên vừa tạo

**Mong đợi:** File mẫu có cột Email, Số điện thoại như form; bỏ cột Mã thẻ (form không có); Phòng ban, tổ bộ môn trong file được gán và hiển thị sau import

**Thực tế:** Mẫu thiếu Email, Số điện thoại; thừa Mã thẻ; import xong nhân viên không hiển thị phòng ban, tổ bộ môn nào. Thiếu cột Trạng thái **không** tính lỗi (mặc định Hoạt động — xem `not-a-bug.md`)

**Case:** `SATIMP_09` · **Chạy lại:** `manual`

**ADO:** #9406 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9406

---

### L-24 · [Điểm danh thông minh][Học sinh][Import] Trống mã + họ tên + lớp chỉ báo thiếu mã và họ tên, không báo thiếu lớp — **Trung bình**

**Luật:** —

**Tái hiện:** Import Học sinh 1 dòng trống Mã học sinh, Họ tên, Lớp (Mã trường có) → đọc Lý do ở màn xem trước

**Mong đợi:** Báo đủ «Thiếu mã học sinh; Thiếu họ tên; Thiếu tên lớp»

**Thực tế:** Chỉ báo «Thiếu mã học sinh; Thiếu họ tên». Trùng phạm vi ticket có sẵn #9402 (thiếu validate trường bắt buộc khi import Học sinh) — không tạo ticket mới

**Case:** `SATIMP_13` · **Chạy lại:** `node projects/SmartAttend/testcases/import-excel/run-satimp.mjs`

**ADO:** #9402 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9402

---

### L-25 · [Điểm danh thông minh][Học sinh][Import] Khối không khớp lớp đã có vẫn được nhận hợp lệ — **Trung bình**

**Luật:** —

**Tái hiện:** Lớp 12D2 (2026-2027) không gắn khối; import Học sinh với Lớp 12D2, Khối «Khối 99» → xem trước

**Mong đợi:** Dòng lỗi «Khối không khớp khối của lớp / không tồn tại», không cho nhập dòng

**Thực tế:** Xem trước Thêm mới 1, Lỗi 0, nút «Nhập 1 dòng hợp lệ» bấm được

**Case:** `SATIMP_19` · **Chạy lại:** `node projects/SmartAttend/testcases/import-excel/run-satimp.mjs`

**ADO:** #9407 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9407

---

### L-26 · [Điểm danh thông minh][Năm học][Import] Ngày kết thúc trước ngày bắt đầu báo sai lý do «Mã học sinh và họ tên là bắt buộc…» — **Trung bình**

**Luật:** —

**Tái hiện:** Import Năm học: Ngày bắt đầu 31/05/2099, Ngày kết thúc 01/09/2098 → xem trước

**Mong đợi:** Lý do nói đúng lỗi: ngày kết thúc phải sau ngày bắt đầu

**Thực tế:** Dòng bị chặn nhưng lý do «Mã học sinh và họ tên là bắt buộc, nằm trong độ dài cho phép.»

**Case:** `SATIMP_24` · **Chạy lại:** `node projects/SmartAttend/testcases/import-excel/run-satimp.mjs`

**ADO:** #9408 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9408

---

### L-27 · [Điểm danh thông minh][Giáo viên/ nhân viên][Import] Năm sinh «abc» không báo lỗi ở màn xem trước, vẫn nhập được, Năm sinh hiển thị rỗng — **Trung bình**

**Luật:** —

**Tái hiện:** Import nhân viên Năm sinh = abc → xem trước → Nhập 1 dòng hợp lệ → xem danh sách

**Mong đợi:** Màn xem trước báo lỗi «Năm sinh abc không hợp lệ (năm 4 chữ số)» như import Học sinh; dòng lỗi không được nhập

**Thực tế:** Xem trước Lỗi 0, Thêm mới 1; bấm nhập thành công, nhân viên được tạo với Năm sinh rỗng

**Case:** `SATIMP_37` · **Chạy lại:** `node projects/SmartAttend/testcases/import-excel/run-satimp.mjs`

**ADO:** #9409 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9409

---

### L-28 · [Điểm danh thông minh][Import][Xem trước] Lý do lỗi hiển thị chữ đen — cần đổi màu đỏ trên tất cả màn import — **Trung bình**

**Luật:** —

**Tái hiện:** Import file có dòng lỗi ở bất kỳ màn nào → bảng DÒNG / MÃ / LÝ DO

**Mong đợi:** Nội dung Lý do lỗi màu đỏ trên mọi màn import (Trường học, Khu vực, Học sinh, Năm học, Khối, Lớp, Thời gian điểm danh, Ngày nghỉ, Giáo viên/ nhân viên)

**Thực tế:** Lý do lỗi màu đen như dữ liệu thường, chỉ số đếm «Lỗi» màu đỏ

**Case:** `SATIMP_12..40 (preview lỗi)` · **Chạy lại:** `manual`

**ADO:** #9410 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9410

---

### L-29 · [Điểm danh thông minh][Xuất Excel] File xuất thiếu cột so với danh sách (Trường, Học sinh, Thời gian điểm danh, Nhân viên) — **Trung bình**

**Luật:** D-05 (file Xuất Excel phải đủ mọi cột dữ liệu trên danh sách)

**Tái hiện:** Ở từng màn → Xuất Excel → đối chiếu cột file với cột danh sách

**Mong đợi:** File xuất có đủ mọi cột dữ liệu đang có trên danh sách

**Thực tế:** Trường học thiếu Cập nhật · Học sinh thiếu PIN trên máy, Họ tên trên máy, Thẻ trên máy, Trạng thái, Máy đồng bộ · Thời gian điểm danh thiếu Trạng thái · Giáo viên/ nhân viên thiếu PIN trên máy, Họ tên trên máy, Thẻ trên máy, Email, Điện thoại, Trạng thái, Máy đồng bộ và thừa cột Mã thẻ (liên quan #9406)

**Case:** `SATEXP_01, SATEXP_03, SATEXP_07, SATEXP_09` · **Chạy lại:** `node testcases/import-excel/run-satexp.mjs`

**ADO:** #9411 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9411

---

### L-30 · [Điểm danh thông minh][Học sinh][Giáo viên/ nhân viên][Import] Nhập lại file vừa xuất (không sửa) báo toàn bộ «Cập nhật» thay vì «Không đổi» — **Trung bình**

**Luật:** D-06 (trùng mã + giống hết → Không đổi)

**Tái hiện:** Học sinh / Giáo viên/ nhân viên → Xuất Excel → không sửa file → Nhập Excel chính file đó → xem trước

**Mong đợi:** Toàn bộ dòng «Không đổi», Cập nhật 0 (như 7 màn còn lại)

**Thực tế:** Học sinh: Tổng 13 · Cập nhật 13 · Không đổi 0 · Nhân viên: Tổng 12 · Cập nhật 12 · Không đổi 0

**Case:** `SATEXP_12, SATEXP_18` · **Chạy lại:** `node testcases/import-excel/run-satexp.mjs`

**ADO:** #9412 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9412

---

### L-31 · [Điểm danh thông minh][Đồng bộ giữa thiết bị] Chuyển dữ liệu sang máy khác: học sinh và khuôn mặt không tới máy nhận, lô nằm ở «Đang chờ» — **Cao**

**Luật:** —

**Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · UI v1.1.2.2 · commit `884ca69` · 2026-12-23 · trường `00000000` · `admin_A` · máy giả lập, chưa đo trên máy thật

**Tái hiện:** Đồng bộ giữa thiết bị → nguồn: Máy chấm công cổng phía Bắc (4 học sinh) → nhận: cổng phía Đông → Chuyển dữ liệu → mở người dùng trên máy nhận và Lịch sử đồng bộ học sinh. Lặp lại với cổng phía Tây.

**Mong đợi:** Học sinh được phép điểm danh trên máy nhận có tên và khuôn mặt trên máy đó (màn hình ghi «Chuyển khuôn mặt, thẻ, vân tay sang máy khác cùng trường»). Spec không ghi thời gian tối đa (Q-SA-20).

**Thực tế:** Web báo đã xếp lịch 4 học sinh, máy nhận chỉ nhận 2 mẫu vân tay, không có lệnh ghi người dùng / khuôn mặt. Lô 15:50 (cổng Đông) và 16:05 (cổng Tây): tổng 4, thành công 0, lỗi 0, đang chờ 4 (đọc lại 16:33). Không có thông báo lỗi.

**Bằng chứng:** `results/cl-w4-chuyen-2026-12-23T08-49-25/` · `results/cl-w4-tay-2026-12-23T09-04-23/` · `results/cl-w4-lai-2026-12-23T09-33-27/`

**Case:** `CHECKLAI-W4` · **Chạy lại:** `manual`

**ADO:** #9424 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9424

---

### L-32 · [Điểm danh thông minh][Người dùng] «Gán vai trò / trường» với email đã có trong danh sách báo sai nội dung «Tên đăng nhập không hợp lệ» — **Thấp (mức 4)**

**Luật:** —

**Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · UI v1.1.2.2 · commit `884ca69` · 2026-12-23 · `admin_A` · đo 1 lần

**Tái hiện:** Quản trị → Người dùng → Vai trò và phạm vi trường → «Gán vai trò / trường» → nhập email của tài khoản đã đăng nhập, đã có trong danh sách → vai trò Quản lý, trường khác trường đang gán, mật khẩu tạm → Lưu.

**Mong đợi:** Thông báo cho biết tài khoản đã có trong danh sách và cần dùng nút «Sửa»; không báo lỗi về tên đăng nhập hợp lệ đang dùng được.

**Thực tế:** Hộp thoại không đóng, báo «Không thực hiện được với tài khoản này: Email này đã được dùng; Tên đăng nhập không hợp lệ». API trả 403 `Attendance:EmailLocked` («Không đổi được email sau khi tài khoản đã đăng nhập») dù người dùng không đổi email. Gán bằng nút «Sửa» vẫn được.

**Bằng chứng:** `results/cl-w1-gan-2026-12-23T04-27-16/evidence/S4-sau-luu.png` · `results/cl-w1-gan-2026-12-23T04-27-16/RESULT.json`

**Case:** `CHECKLAI-W1` · **Chạy lại:** `manual`

**ADO:** #9425 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9425

---

### L-33 · [Điểm danh thông minh][Người dùng] «Xóa tài khoản?» ở tab Vai trò và phạm vi trường không xóa tài khoản đăng nhập — **Trung bình (mức 3)**

**Luật:** —

**Môi trường:** https://i-attendance.ddns.net/sgddtlangson · UI v1.1.2.2 · commit 884ca69 · 23/12/2026 · tài khoản admin_A · đo 2 lần

**Tái hiện:** Vào Quản trị → Người dùng → tab Vai trò và phạm vi trường → Chọn tài khoản đã được gán trường và đăng nhập được, bấm biểu tượng xóa → Ở hộp «Xóa tài khoản?» bấm Xóa → Mở tab Tài khoản đăng nhập, tìm tài khoản đó → Đăng nhập bằng tài khoản vừa xóa.

**Mong đợi:** Hộp xác nhận ghi «Xóa tài khoản?» thì tài khoản phải bị xóa, không đăng nhập được nữa. Nếu chủ đích chỉ là gỡ vai trò / phạm vi trường thì hộp xác nhận phải ghi đúng như vậy và người dùng đăng nhập phải thấy thông báo mình chưa được phân quyền. Cần PO / Dev chốt hướng.

**Thực tế:** Dòng biến mất khỏi tab Vai trò và phạm vi trường (DELETE api/app/attendance-account trả 204), nhưng tài khoản vẫn còn ở tab Tài khoản đăng nhập. Đăng nhập lại qua được bước mật khẩu rồi dừng ở «Không tải được phiên làm việc» (Thử lại / Đăng xuất). Đo 2 lần, kết quả giống nhau.

**Bằng chứng:** `results/cl-w1-xoavaitro-2026-12-23T10-58-02/` · `results/cl-w1-dolai-2026-12-23T04-36-04/`

**Case:** `CHECKLAI-W1` · **Chạy lại:** `manual`

**ADO:** #9426 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9426

---

### L-34 · [Điểm danh thông minh][Lịch sử điểm danh] File xuất thiếu cột Phương thức so với danh sách — **Thấp (mức 4)**

**Luật:** D-11

**Môi trường:** prod `https://diemdanhqc.langson.edu.vn/sgddtlangson` · đối chiếu UAT `https://i-attendance.ddns.net/sgddtlangson` · v1.1.2.2 · 23–24/12/2026

**Tái hiện:** Báo cáo → Lịch sử điểm danh → đọc cột danh sách → Xuất báo cáo → mở file

**Mong đợi:** File xuất có đủ cột dữ liệu trên danh sách, kể cả Phương thức

**Thực tế:** Danh sách có Phương thức. File không có Phương thức; file có cột Đồng bộ mà danh sách không hiện. UAT 24/12 cùng lệch.

**Case:** `SATUI_236` · **Chạy lại:** `manual`

**ADO:** #9436 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9436

---

### L-35 · [Điểm danh thông minh][Hoạt động thiết bị] File xuất thiếu cột so với danh sách — **Thấp (mức 4)**

**Luật:** D-11

**Môi trường:** prod + UAT · v1.1.2.2 · 23–24/12/2026

**Tái hiện:** Báo cáo → Hoạt động thiết bị → Xuất báo cáo → đối chiếu cột sheet đầu với danh sách

**Mong đợi:** File xuất có đủ cột dữ liệu trên danh sách

**Thực tế:** Sheet đầu chỉ có Thiết bị, Serial, Đổi trạng thái, Lệnh, Lượt điểm danh. Thiếu Trường, Kết nối hiện tại, Kết nối gần nhất, Mất kết nối, Lượt gần nhất. UAT 24/12 cùng lệch.

**Case:** `SATUI_240` · **Chạy lại:** `manual`

**ADO:** #9437 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9437

---

### L-36 · [Điểm danh thông minh][Nghỉ phép, bỏ tiết] Danh sách không có cột Buổi, đang ghi Phạm vi — **Thấp (mức 4)**

**Luật:** —

**Môi trường:** prod + UAT · v1.1.2.2 · 23–24/12/2026

**Tái hiện:** Học sinh → Nghỉ phép, bỏ tiết → đọc tiêu đề cột danh sách

**Mong đợi:** Danh sách có cột Buổi

**Thực tế:** Cột: Mã, Họ tên, Lớp, Từ ngày, Đến ngày, Phạm vi, Lý do. Không có cột Buổi. SATUI_078 và SATUI_222 cùng một điểm. UAT 24/12 cùng bộ cột.

**Case:** `SATUI_078, SATUI_222` · **Chạy lại:** `manual`

**ADO:** #9438 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9438

---

### L-37 · [Điểm danh thông minh][Năm học, khối, lớp] Danh sách Năm học không có cột Đang dùng — **Thấp (mức 4)**

**Luật:** —

**Môi trường:** prod + UAT · v1.1.2.2 · 23–24/12/2026

**Tái hiện:** Danh mục nhà trường → Năm học, khối, lớp → tab Năm học → đọc tiêu đề cột

**Mong đợi:** Danh sách Năm học có cột Đang dùng

**Thực tế:** Chỉ có Tên, Từ, Đến. Không có cột Đang dùng. UAT 24/12 cùng thiếu.

**Case:** `SATUI_128` · **Chạy lại:** `manual`

**ADO:** #9439 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9439

---

### L-38 · [Điểm danh thông minh][Danh sách] Lọc/tìm kiếm không reset khi rời màn rồi quay lại — **chỉnh trên ADO**

**Luật:** R-97 / checklist 13.2 #16 — lọc search ở A → sang B → về A thì phải reset bộ lọc của A về ban đầu

**Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · UI v1.1.2.2 · commit `ae0aa543` (cây làm việc bẩn) · 2026-12-24 · `admin_A`

**Tái hiện:** Mở màn danh sách A bằng menu → lọc/search trên A → menu sang Thống kê → menu về A → xem ô tìm / dropdown.

**Mong đợi:** Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1.

**Thực tế:** 11 màn giữ bộ lọc cũ. Giữ từ khóa `R97KHONGCO`: Trường học, Học sinh, Giáo viên / nhân viên, Thiết bị, Giám sát thiết bị, Điểm danh theo buổi. Giữ dropdown trường học: Lịch học, ngày nghỉ; Hoạt động thiết bị; Báo cáo đã lưu; Lập lịch báo cáo; Nhật ký đồng bộ.

**Bằng chứng:** `results/r97-filter-reset-v3-2026-12-24T08-46-53/evidence/` (ảnh `4-ve-A` của 11 màn FAIL)

**Case:** `R97_M03, R97_M07, R97_M25, R97_M04, R97_M11, R97_M15, R97_M24, R97_M16, R97_M17, R97_M06, R97_M29` · **Chạy lại:** `node projects/SmartAttend/automation/run-r97-filter-reset-v3.mjs`

**ADO:** #9441 — https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9441

---
