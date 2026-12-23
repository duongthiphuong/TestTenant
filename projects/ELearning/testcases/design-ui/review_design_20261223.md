# Review test case UI theo design — ELearning (23/12/2026)

## Tóm tắt

- Reviewer: Jordan (QA Lead). Chỉ tìm lỗi, **không sửa file test case** (`H-01`).
- File: `tc-data/{web-1,web-2,web-3,mbdan,mbtt,mbsoxa}.mjs`, **1277 case** (web 353 · mbdan 449 · mbtt 291 · mbsoxa 184). P0 151 · P1 484 · P2 492 · P3 150.
- Đối chiếu: `docs/ui-prototype-claude-20261223/` (`text/*.txt`, thêm `project/*.dc.html` cho nhãn ẩn), `decisions.md`, `pending/README.md`, `learnings.md`.
- Đã đọc:
  - **160 case đọc kỹ**, lấy rải đều (cứ 8 case lấy 1, bắt đầu từ case thứ 4).
  - Khoảng 35 case đọc thêm có chủ đích để xác minh phát hiện.
  - 1277 case quét bằng script: trùng ID, tên, nội dung; nhãn «…»; câu expected mơ hồ; dọn dữ liệu; mã D/Q.
- Script: **không trùng ID**. Trùng nội dung chủ yếu là case tham số hoá (khác giá trị), không báo lỗi.
- Phạm vi chưa làm: không đối chiếu từng nhánh blueprint với case. Phần mã D/Q chỉ kiểm mã đã đóng, mã tạm và các case đã đọc.

## Điểm: 7/10

| Mức | Số phát hiện |
|---|---|
| Critical | 2 |
| Major | 8 |
| Minor | 8 |

Điểm mạnh: ID sạch, lệch design ↔ D phần lớn được gắn PENDING đúng quy ước, mức gọn được giữ, đa số case lane security có tiên quyết.

---

## Critical

### #1 · UITKS_29 mâu thuẫn UIDKS_19 và D-31 (Q-EL-72)
- Cùng một tình huống (người thứ hai cùng hộ gửi phiếu):
  - `UIDKS_19` ghi PENDING, không chấm.
  - `UITKS_29` chấm cứng «Bị chặn hoặc ghi đè; phiếu vẫn 1».
- D-31 Q-EL-72 chỉ cho chấm sàn. Kết quả: cùng một hành vi, một case Failed, một case không chấm.
- **Thay expected bước 2 của UITKS_29:** `[PENDING Q-NEW-DD-12] ghi nhận bị chặn / ghi đè / thêm phiếu, không chấm (D-31 Q-EL-72). Vẫn chấm: không lỗi máy chủ; số phiếu tổng hợp bằng số phiếu hệ thống đang lưu.`
- Đổi tên case: `Mỗi hộ 1 phiếu: ghi nhận khi người thứ hai cùng hộ gửi`.

### #2 · UIWAC_01–09: nhãn PENDING gắn ngay sau kỳ vọng, làm vô hiệu cả case bảo mật
- Ví dụ `UIWAC_09` (P0 AUTHZ): «Bị chặn, không hiện dữ liệu nhánh; …; [PENDING Q-NEW-DW-8] ghi nhận, không chấm».
- `UIWAC_05` (lộ connection string, mật khẩu, stack trace) cũng vậy. Tester sẽ không Failed dù có lỗ hổng. Trái R-58.
- **Thay:**
  - Bỏ cụm `[PENDING Q-NEW-DW-8] …` khỏi expected của cả 8 case.
  - Chỉ giữ ở tiên quyết: `Phạm vi AdminCenter chờ Q (chưa có domain/tài khoản → Blocked). Khi mở được thì chấm bình thường các kỳ vọng dưới đây.`
  - Riêng `UIWAC_05` và `UIWAC_09` chấm cứng.

## Major

### #3 · 159 case dùng 73 mã tạm `Q-NEW-*` chưa có trong `pending/` (`K-03`)
- DW 23 · DD 17 · DT 20 · DS 13 mã. Mã có trong blueprint nhưng không có trong `pending/README.md`.
- **Thay:** cấp mã `Q-EL-159…` (gộp câu trùng), ghi vào `pending/`, đổi trong `tc-data`.
- Mã nào đã có đáp án (vd `Q-NEW-DW-2` = lệch D-17) thì đổi thành `[PENDING D-17]`, không mở câu hỏi mới.

### #4 · 32 case ghi PENDING theo câu Q-EL đã đóng
- Case: UIDTC_22, UIDHT_01/37/44, UIM_31, UITKH_07/10/44, UITLH_06/11/28, UITBH_14, UITDD_12, UITDK_12/13, UITHV_08/15/28/31, UISXA_20/21/26, UISLL_16, UISTAO_12, UISCD_14, UISXTQ_14, UISXCS_20–23/26, UISDQL_22.
- Người chạy sẽ tưởng câu còn treo.
- **Thay mã:**

| Q-EL | 04 | 11 | 26 | 39 | 40 | 43 | 48 | 49 | 51 |
|---|---|---|---|---|---|---|---|---|---|
| D | D-32 | D-33 | D-16 | D-19 | D-20 | D-18 | D-25 | D-26 | D-27 |

| Q-EL | 65 | 82 | 87 | 90 | 94 | 114 | 122 |
|---|---|---|---|---|---|---|---|
| D | D-35 | D-33 | D-32 | D-30 | D-33 | D-33 | D-32 |

- Cách viết: `[PENDING D-xx] ghi Spec mismatch, không chấm: design …; D-xx …`.
- Q-EL-35 và Q-EL-75 (D-31): viết `ghi nhận, không chấm (D-31)`, bỏ chữ PENDING.

### #5 · Điểm danh không chờ qua giờ bắt đầu (lặp lại bài học ELearning 23/12, R-56)
- Case: UIWL_03, UIWCL_20, UIWHV_08, UIDTC_09, UIDTC_10, UIDTC_15, UIDHT_08, UIDHT_52. Cùng cần sửa: UIWCL_21, UIWHV_07.
- `UIDTC_09/10` yêu cầu 3 buổi «hôm nay» và điểm danh cả 3 mà không nêu giờ.
- **Chèn vào tiên quyết hoặc bước dựng:** `Giờ bắt đầu mỗi buổi = hiện tại + 10 phút (các buổi nối tiếp, không trùng); chờ qua giờ bắt đầu rồi mới điểm danh.`
- `UIWL_03` thêm: `tạo 1 hồ sơ học viên QA-AUTOTEST, ghi danh, tạo 1 buổi` (hiện chưa có học viên).

### #6 · Case chấm ngược quy ước «design lệch D-xx → PENDING»
- `UIWHV_07` bước 2 chấm cứng «1 đã khóa · 1 chờ xác nhận», là cách chia của design. Bước 3 lại PENDING đúng chỗ đó (lệch D-17).
  - **Thay bước 2:** `2 lượt (D-18, D-17)`; phần tách «đã khóa / chờ xác nhận» chuyển hẳn sang bước 3.
- `UIWL_03` bước 1 và tên case cũng chấm cách chia này.
  - **Thay tên:** `KPI «LƯỢT NGƯỜI HỌC» tăng ngay khi có mặt, chưa cần khóa`. Bước 1 chỉ ghi số.
- `UITLH_23`: «design chỉ kiểm giáo viên và điểm: lưu được là Failed».
  - **Thay:** `[PENDING D-26] design không kiểm trùng học viên; hệ lưu được → ghi Spec mismatch kèm hai buổi chồng giờ`.
  - Nếu QA muốn chấm Failed theo D-26 thì ghi rõ ngoại lệ so với quy ước.

### #7 · 14 case tạo dữ liệu nhưng không có bước «Sau case» (`D-01`)
- Case: UITLH_16, UITBH_11, UITBH_12, UITBH_13, UITBH_14, UITBH_15, UITBH_16, UITBH_22, UITDD_04, UITDD_07, UITDD_22, UITDK_04, UITKQ_18, UITKQ_21.
- Tiên quyết tạo lớp, khoá, học viên `QA-AUTOTEST`, nhưng hàm `c()` chỉ thêm bước dọn khi có `o.d`.
- **Thay:** thêm `{ d: true }` cho 14 case trong `mbtt-*.mjs`. Nếu cố ý dùng chung fixture thì đăng ký đủ 4 mục của `D-01` và ghi case cuối dọn (R-34).

### #8 · UIWCH_54 chấm định dạng SĐT không có trong spec (`K-01`)
- «912-345.678» → «Báo không hợp lệ». Trong khi `UIWCH_55` («912 345 678») cho phép chuẩn hoá.
- **Thay:** `Báo lỗi hoặc tự bỏ ký tự phân cách; không lưu số còn chứa «-», «.»; ghi cách xử lý.`

### #9 · Tự đặt ngưỡng pixel (`K-01`, D-31)
- `UIWCH_21` chấm ≥24px, `UIWCH_22` chấm ≥12px, `UIWKH_12` chấm ≥24px. Design và decisions không nêu ngưỡng.
- `UIM_23`, `UIM_24` cùng nội dung lại chỉ ghi nhận.
- **Thay:** `Đo và ghi px; phần tử dưới 24px / chữ dưới 12px → ghi phát hiện [ASSUMPTION], không Failed.`
- Nếu QA muốn lấy ngưỡng WCAG 2.2 (24px) làm chuẩn chấm thì ghi vào `decisions.md` trước.

### #10 · Trạng thái chuyển bằng vai chưa được dựng (`GV_A`)
- `UIDTC_15`, `UIDHT_08`, `UITKQ_01` bảo «GV_A kết thúc lớp» nhưng không có bước phân công GV_A.
- **Chèn vào tiên quyết:** `GV_A (giáo viên Trung tâm) được gán làm giáo viên của lớp; chưa có tài khoản → Blocked (Q-EL-01).`

## Minor

### #11 · Trùng tên case (`tc-format`: tên phải duy nhất)
- UIWDN_16/UIDDN_19, UIWDN_17/UIDDN_21, UIWDN_18/UIDDN_22, UIDDK_14/UITHV_27.
- **Thay:** thêm tiền tố `[Portal]`, `[App dân]`, `[App cán bộ]`.

### #12 · Câu «hoặc nút khóa khi trống» chép nhầm vào case không để trống
- UIDDN_19, 20, 21, 22.
- **Thay:** `Không đăng nhập; có thông báo tiếng Việt (chép nguyên văn).`

### #13 · Expected mơ hồ
- `UIDDK_02` «Thành công» → `Hiện màn «Tạo tài khoản thành công»` (đối chiếu đúng chữ trên MB-ThanhCong).
- `UITDD_05`, `UITDD_11` «Thành công / nhận thành công» → `DAN_A có trạng thái «Có mặt» trong danh sách của buổi.`
- `UIWCH_34`, `UIWCH_42`, `UIWCH_82` «hiển thị đúng» → `chuỗi hiển thị trùng chuỗi đã nhập, đủ dấu`.

### #14 · UIWDK_07: tên case khẳng định luật chưa chốt
- Tên ghi «Quá «Hạn đăng ký» không gửi được» trong khi expected toàn PENDING, lại xếp P0.
- **Thay tên:** `Quá «Hạn đăng ký»: ghi nhận có chặn gửi phiếu và mở URL trực tiếp không`; hạ P1.

### #15 · Tiên quyết ghi «(chỉ đọc)» nhưng bước lại tạo và sửa dữ liệu
- UIWCL_08/16/20/21/24 và các case cùng tiên quyết chung.
- **Thay:** `màn chi tiết lớp QA-AUTOTEST do case tạo`.

### #16 · Kỳ vọng «401» cứng (R-60)
- UIDKC_15, UIDKC_18.
- **Thay:** `4xx (kỳ vọng 401), KHÔNG 2xx, không trả dữ liệu`.

### #17 · UITKQ_21 và UITKS_18 dựa vào dữ liệu mẫu có sẵn của design
- Test Data ghi «3 → 4 → 2 câu», «3 câu A, B, C», nhưng bước không tạo 3 câu. Form mới trên hệ thật có thể trống.
- **Chèn bước 0:** `Thêm đủ 3 câu (A, B, C)`.

### #18 · UITKS_18, UITKS_19 và các case chỉ thao tác form: Test Data không nói rõ là chưa lưu
- Tiên quyết đặt tên đợt `QA-AUTOTEST` nhưng không có bước dọn.
- **Chèn bước cuối:** `Rời form, chọn không lưu; tìm tên đợt => 0 dòng.`
