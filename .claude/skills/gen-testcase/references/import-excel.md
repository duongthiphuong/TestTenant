# Import Excel / CSV — khung thiết kế (tái sử dụng)

Đọc khi chức năng có **Nhập file / Import**. Nguồn: đợt MTTQ Import Excel 2026-12-11…15
(`projects/MTTQ/testcases/import-excel/`, kết quả `results/import-excel/`) — đợt chạy ổn
nhờ pipeline 5 phần + wave + một-dòng-một-file. Áp dụng cho mọi dự án; số cột/sheet của MTTQ
là ví dụ, không copy cứng.

Checklist control mục **13.7** vẫn bắt buộc giữ đủ case. File này bổ sung **cách tổ chức
oracle + testdata + wave** để đợt lớn không sập.

---

## 1. Pipeline thiết kế (5 phần — cổng QA giữa các phần)

Không nhảy thẳng sang hàng trăm TC. Làm lần lượt, mỗi phần một file riêng trong
`projects/<DuAn>/testcases/<module-import>/`:

| Phần | Nội dung | Cổng |
|---|---|---|
| **1 · Trả lời câu hỏi** | Mỗi chỗ mơ hồ trong mẫu/spec → một câu. Gắn nhãn oracle (dưới). | QA duyệt trước khi viết kịch bản |
| **2 · Kịch bản** | Nhóm A mẫu · B cấu trúc file · C bắt buộc · D validate ô · E ngày · F danh mục · G đa giá trị · H quy tắc theo trạng thái · I kết quả sau import · L quy mô · M phân quyền/bảo mật · N UI | QA duyệt phạm vi (K-05) |
| **3 · Testcase** | Case chi tiết; Expected trỏ «theo đề xuất câu *n*» / `[CHỐT]` / «quan sát» / «chờ BA» | Jordan + QA chọn sửa |
| **4 · Testdata** | Dòng nền + danh sách file; case chỉ đổi vài cột thì clone dòng nền rồi sửa đúng cột | — |
| **5 · Ma trận phủ** | Spec/cột/tình trạng → TC IDs · Covered/Partial/Gap | — |

### Nhãn oracle (bắt buộc trên Phần 1)

| Nhãn | Ý nghĩa khi chấm |
|---|---|
| **đề xuất** | Oracle tạm của QA. Expected ghi «theo đề xuất câu *n*». Đổi đề xuất → đổi cả nhóm case gắn câu đó. |
| **`[CHỐT]`** | Chỉ ghi nhận hành vi thực tế lúc chạy; **chưa** chấm đạt/không đạt. |
| **quan sát** | Chỉ ghi nhận; không chấm. |
| **chờ BA** | Thiếu bảng/luật nghiệp vụ → expected để trống phần đó, không bịa. |

**Không** biến đề xuất thành expected cứng rồi FAIL hàng loạt khi BA chưa chốt (R-07, R-32).

---

## 2. Wave chạy (gắn với run-tc)

Mỗi case thuộc đúng một wave. Wave sau chỉ chạy khi wave trước đã có kết quả hoặc BLOCKED.

Thứ tự khuyến nghị:

1. **W0** — Tải mẫu + đối chiếu cấu trúc header/sheet/named range — **không tạo bản ghi**
2. Smoke nhỏ (đuôi sai, sheet trống, 1–2 happy path, 1 file lẫn lỗi, 1 biên dòng)
3. Cấu trúc file / định dạng / dòng trống
4. Trường bắt buộc (từng cột một + tổ hợp)
5. Validate từng trường / kiểu ô
6. Ngày tháng (định dạng, quan hệ ngày, tương lai)
7. Danh mục / map mã / bẫy gần đúng
8. Quy tắc theo trạng thái (bảng quyết định field điều kiện)
9. Kết quả sau import (bước workflow, đơn vị giữ, công khai…)
10. Trùng lặp — chỉ ghi nhận nếu khóa trùng chưa chốt
11. Quy mô / dung lượng — **cuối**, dọn đủ
12. Phân quyền / bảo mật — **chờ** user gọi lane `security`

Case `[CHỐT]` / quan sát / chờ BA: **chạy để ghi nhận**, không chấm Pass/Fail phần oracle chưa chốt.

---

## 3. Quy tắc gen bắt buộc khi có Import

### 3.1 Một điều kiện = một dòng dữ liệu trong file

Case mô tả **một** dòng / **một** tình trạng / **một** cột trống → file tải lên chỉ được
có đúng một dòng dữ liệu của case đó.

File dùng chung nhiều tình trạng (`Valid_3status`, `Valid_5status`…) chỉ cho case **cố ý**
kiểm nhiều dòng. Case một điều kiện mà dùng file nhiều dòng → lúc chạy phải `BLOCKED` /
`INVALIDATED` (dữ liệu không đúng case), không chấm theo quan sát của file dùng chung.

### 3.2 Dòng nền + chỉ đổi cột cần test

Khai báo một **dòng nền** hợp lệ (tiền tố `QA-AUTOTEST`). Case chỉ đổi đúng cột ghi trong
testcase. Phần 4 liệt kê file ↔ danh sách TC dùng file đó.

### 3.3 Ô trống = trống thật

Không ghi chữ «trống», «(trống)», «null» vào ô Excel khi case yêu cầu để trống — để **ô rỗng**.
Chuỗi placeholder làm hệ thống coi là giá trị sai danh mục / không tìm thấy đơn vị.

### 3.4 Danh mục từ hệ thống, không từ sheet phụ trong file

Nguồn đúng là danh mục đang sống trên môi trường chạy. Sheet `DanhMuc` trong mẫu chỉ hỗ trợ
người điền. Case:

- giá trị có trên hệ thống nhưng không có trên sheet file;
- sửa sheet file thêm giá trị giả rồi import → phải từ chối;
- tên đơn vị / lĩnh vực phải khớp **mẫu đang tải trên đúng môi trường** (UAT ≠ Prod).

Không dùng giá trị rác môi trường test (vd «a - a») làm dữ liệu Pass trong báo cáo phát hành.

### 3.5 Bảng quyết định theo trạng thái / loại dòng

Khi field bắt buộc **phụ thuộc** trạng thái (hoặc loại dòng): thiếu từng cột · thiếu từng cặp ·
thiếu cả nhóm · case ngược (trạng thái không yêu cầu nhưng vẫn điền). Mỗi nhánh một case hoặc
một dòng một file (3.1).

Luật đã chốt trên form tạo tay (CreateManual / Create) phải có **case đối chứng** cùng luật trên
import — và ngược lại khi import phát hiện luật mới.

### 3.6 Ngưỡng chưa chốt → đo, không chọn một cách hiểu để chấm

Ví dụ dung lượng «200 MB»: test quanh **cả** 200×1024² và 200.000.000 byte (nhỏ hơn 1 / đúng /
lớn hơn 1). Độ dài ô chưa công bố: ghi số đo được, không Pass/Fail theo mốc tự đặt (`K-01`).

### 3.7 Sau import phải có bước đối chiếu + Sau case

Happy path / case tạo bản ghi: đọc lại mã bản ghi, trạng thái/bước, đơn vị đang giữ (theo bảng
BA nếu có; chưa có → `[CHỐT]` / chờ BA). «Sau case»: dọn theo tiền tố + verify remain=0
(hai chế độ xem nếu hệ có «đã xóa»).

### 3.8 Lưới xem trước

Nếu UI có bước «Kiểm tra xem trước» trước khi lưu: case sửa ô trên lưới rồi lưu; xóa dòng trên
lưới rồi lưu; lưu hai lần. Kỳ vọng gắn đề xuất / `[CHỐT]` tương ứng.

---

## 4. Nhóm kịch bản tối thiểu (map checklist 13.7)

Giữ đủ mục 13.7; khi gen blueprint Import, nhóm như sau để wave và ma trận đọc được:

| Nhóm | Phủ chính |
|---|---|
| A | Tải mẫu, header từng ký tự, sheet, named range, tải lại cùng ngày |
| B | Đuôi/MIME giả, file hỏng/0 byte/mật khẩu, sheet/cột/header lệch, merge/ẩn/filter/table, công thức, dung lượng |
| C | Từng cột bắt buộc trống + tổ hợp + chỉ whitespace/NBSP |
| D | Độ dài, kiểu ô, SĐT mất 0 đầu, email, Unicode/emoji, injection (lane security), công thức dạng text |
| E | Định dạng ngày, ngày không tồn tại, quan hệ hai cột ngày, tương lai, múi giờ/serial |
| F | EP từng danh mục, sai hoa/thường/trim, thiếu dấu, gần đúng, mã thay tên, sửa DanhMuc trong file |
| G | Phân tách đa giá trị (`;` `,` `\|`), trim quanh dấu, một đúng một sai trong cùng ô |
| H | Happy path từng trạng thái/loại dòng + bảng quyết định field điều kiện |
| I | Kết quả sau lưu, sửa trên lưới xem trước, import lặp, log |
| L | Đúng/vượt max dòng; cấm bỏ dòng im lặng |
| M | Không quyền / chưa đăng nhập / API thẳng |
| N | UI trình duyệt / tương thích — thiếu trình duyệt → BLOCKED |

---

## 5. Việc không được làm

- Regenerate toàn bộ TC import khi chỉ đổi một đề xuất — sửa gia tăng nhóm gắn câu đó (`K-06`)
- Chấm Pass/Fail phần oracle `[CHỐT]` / quan sát / chờ BA
- Dùng file nhiều dòng cho case một điều kiện rồi báo kết quả như đã đo đúng case
- Bịa ngưỡng dòng / MB / độ dài khi spec chưa ghi
- Coi sheet danh mục trong file = nguồn sự thật của hệ thống
- Bỏ W0 (đối chiếu mẫu) rồi chạy thẳng validate dòng — lệch mẫu làm FAIL oan cả batch
