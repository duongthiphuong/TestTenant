# Danh sách FAIL — SmartAttend (SATUI) để QA duyệt

- File TC: `projects/SmartAttend/testcases/testcase_SmartAttend.xlsx`
- Batch: SATUI waves 2026-12-15 (đã ghi vào Excel)
- Số FAIL: **25** — chưa tạo bug ticket (cổng QA)
- Ngày xuất: 2026-12-18

> Duyệt: trả lời `tất cả` / `#ID` / `trừ …` — AI phân loại E-05, không tự log bug.

---

## 01 Đăng nhập

### #1 · `SATUI_001` (P0)

**Tên:** Mở landing SmartAttend — hiện Đăng nhập và Đăng nhập VNeID

#### Điều kiện tiên quyết

- Trình duyệt sạch
- URL https://i-attendance.ddns.net/sgddtlangson

#### Bước tái hiện

1. Mở https://i-attendance.ddns.net/sgddtlangson
2. Quan sát header/hero

#### Test data

Không đăng nhập

#### Kết quả mong đợi

2. Có nút «Đăng nhập» và «Đăng nhập VNeID» (hoặc tương đương)
- Không lộ stack trace

#### Kết quả thực tế

Lỗi: landing has login=false

### #2 · `SATUI_002` (P0)

**Tên:** Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)

#### Điều kiện tiên quyết

- Mở https://i-attendance.ddns.net/sgddtlangson

#### Bước tái hiện

1. Bấm «Đăng nhập» (không bấm VNeID)
2. Quan sát form

#### Test data

SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID

#### Kết quả mong đợi

2. Form SSO có:
- Ô «Tên đăng nhập hoặc địa chỉ email»
- Ô mật khẩu
- Nút «Đăng nhập»
- Có mục «Đăng nhập bằng VNeID» tách riêng
- Action form trỏ authserver-qctech (quan sát DevTools nếu cần)

#### Kết quả thực tế

Lỗi: url=https://i-attendance.ddns.net/sgddtlangson/dashboard; ssoForm=false

### #3 · `SATUI_004` (P0)

**Tên:** SSO thất bại khi mật khẩu sai (username đúng admin_A)

#### Điều kiện tiên quyết

- Form SSO mở

#### Bước tái hiện

1. Nhập username admin_A, mật khẩu sai
2. Bấm Đăng nhập

#### Test data

Password sai: Qc@SAI#UI01

#### Kết quả mong đợi

2. Không vào dashboard
- Có thông báo lỗi (ghi nguyên văn)
- Không lộ stack

#### Kết quả thực tế

Lỗi: Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('#LoginInput_UserNameOrEmailAddress')

### #4 · `SATUI_008` (P2)

**Tên:** Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu

#### Điều kiện tiên quyết

- Form SSO mở

#### Bước tái hiện

1. Tìm «Ghi nhớ đăng nhập»
2. Tìm «Quên mật khẩu?»
3. Ghi nhận có/không

#### Test data

Chỉ quan sát

#### Kết quả mong đợi

1–3. Artifact presence
- ⚠ Không Pass phần nhãn/PENDING. [PENDING Q-UI-01 Quên MK] Luồng quên MK: ghi nhận; chưa chốt expected — ghi nhận hành vi thực tế; lệch spec đã chốt → mở câu hỏi, không tự chấm Failed.

#### Kết quả thực tế

Lỗi: presence=false

---

## 04 Thiết bị

### #5 · `SATUI_039` (P1)

**Tên:** Thiết bị — sửa bản ghi QA-AUTOTEST-TB-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-TB-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-TB-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-TB-01
2. Đổi tên/mô tả thành QA-AUTOTEST-TB-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-TB-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-TB-1797356988847 không có trên lưới

---

## 07 Học sinh

### #6 · `SATUI_064` (P1)

**Tên:** Học sinh (khai báo khuôn mặt) — sửa bản ghi QA-AUTOTEST-HS-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-HS-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-HS-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-HS-01
2. Đổi tên/mô tả thành QA-AUTOTEST-HS-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-HS-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-HS-1797356652667 không có trên lưới

---

## 08 Chưa ánh xạ

### #7 · `SATUI_077` (P3)

**Tên:** Định danh chưa ánh xạ — Back trình duyệt sau khi ở màn không gây 5xx

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đã mở Định danh chưa ánh xạ

#### Bước tái hiện

1. Bấm Back trình duyệt
2. Quan sát

#### Test data

Back

#### Kết quả mong đợi

2. Không 5xx trắng trang; điều hướng hợp lệ

#### Kết quả thực tế

Lỗi: h1=; ok=false; sample=

---

## 09 Nghỉ phép

### #8 · `SATUI_080` (P0)

**Tên:** Nghỉ phép, bỏ tiết — thêm QA-AUTOTEST-NP-01 thành công

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NP-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm «Thêm đơn»
2. Điền field bắt buộc với QA-AUTOTEST-NP-01 và dữ liệu thăm dò hợp lệ trên form
3. Lưu
4. Tìm lại trên lưới

#### Test data

Tạo mới trong case, tiền tố QA-AUTOTEST-NP, không dùng bản ghi có sẵn. Mã/tên: QA-AUTOTEST-NP-01

#### Kết quả mong đợi

3–4. Có bản ghi QA-AUTOTEST-NP-01
- Form không mở được → Blocked ghi nút thực tế

#### Kết quả thực tế

Lỗi: Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356751483")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

### #9 · `SATUI_082` (P1)

**Tên:** Nghỉ phép, bỏ tiết — sửa bản ghi QA-AUTOTEST-NP-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-NP-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NP-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-NP-01
2. Đổi tên/mô tả thành QA-AUTOTEST-NP-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-NP-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356788661")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

### #10 · `SATUI_083` (P1)

**Tên:** Nghỉ phép, bỏ tiết — xóa bản ghi QA-AUTOTEST-NP tạo trong case (+ confirm)

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Tạo QA-AUTOTEST-NP-DEL trong case nếu cần
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NP-DEL tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Tạo bản ghi xóa thử nếu chưa có
2. Xóa
3. Confirm nếu có popup
4. Verify không còn trên lưới (+ đã xóa nếu có cờ)

#### Test data

QA-AUTOTEST-NP-DEL

#### Kết quả mong đợi

3. ⚠ Không Pass phần nhãn/PENDING. [PENDING confirm xóa] Có/không confirm: ghi nhận — ghi nhận hành vi thực tế; lệch spec đã chốt → mở câu hỏi, không tự chấm Failed.
4. Đã mất — D-02

#### Kết quả thực tế

Lỗi: Exception: locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('.ant-modal:visible, [role=dialog]').last().locator('input:not([disabled]):not([type=checkbox]):not([type=radio]):not([type=hidden])').first()
    - locator resolved to <input readonly value="" type="search" id="studentIds" role="combobox" unselectable="on" autocomplete="off" aria-required="true" aria-expanded="false" aria-haspopup="listbox" aria-autocomplete="list" aria-owns="studentIds_list" aria-controls="studentIds_list" class="ant-select-selection-search-input"/>
    - fill("QA-AUTOTEST-NP-1797356821023")
  - attempting fill action
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and editable
      - element is not editable
    - retrying fill action
      - waiting 100ms
    59 × waiting for element to be visible, enabled and editable
       - element is not editable
     - retrying fill action
       - waiting 500ms

---

## 14 Lịch sử điểm danh

### #11 · `SATUI_106` (P1)

**Tên:** Lịch sử điểm danh — Xóa lọc trả lại danh sách không lọc

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đã áp một bộ lọc

#### Bước tái hiện

1. Bấm Xóa lọc
2. Quan sát

#### Test data

Xóa lọc

#### Kết quả mong đợi

2. Bộ lọc reset; danh sách tải lại không 5xx
- Không có nút → Not test

#### Kết quả thực tế

Lỗi: Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

---

## 18 Sao lưu

### #12 · `SATUI_195` (P0)

**Tên:** Mở Sao lưu, khôi phục — đủ nút tải/chọn file

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)

#### Bước tái hiện

1. Mở https://i-attendance.ddns.net/sgddtlangson/quan-ly/sao-luu
2. Liệt kê nút

#### Test data

https://i-attendance.ddns.net/sgddtlangson/quan-ly/sao-luu

#### Kết quả mong đợi

2. Có «Tải bản sao lưu», «Chọn file khôi phục», chọn thư mục/ảnh/zip (theo probe)

#### Kết quả thực tế

Lỗi: Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

---

## 22 Năm học · Khối · Lớp

### #13 · `SATUI_130` (P0)

**Tên:** Năm học, khối, lớp — thêm QA-AUTOTEST-NH-01 thành công

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NH-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm «Thêm năm học»
2. Điền field bắt buộc với QA-AUTOTEST-NH-01 và dữ liệu thăm dò hợp lệ trên form
3. Lưu
4. Tìm lại trên lưới

#### Test data

Tạo mới trong case, tiền tố QA-AUTOTEST-NH, không dùng bản ghi có sẵn. Mã/tên: QA-AUTOTEST-NH-01

#### Kết quả mong đợi

3–4. Có bản ghi QA-AUTOTEST-NH-01
- Form không mở được → Blocked ghi nút thực tế

#### Kết quả thực tế

Lỗi: không thấy QA-AUTOTEST-NH-1797356358120 sau Lưu

### #14 · `SATUI_132` (P1)

**Tên:** Năm học, khối, lớp — sửa bản ghi QA-AUTOTEST-NH-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-NH-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NH-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-NH-01
2. Đổi tên/mô tả thành QA-AUTOTEST-NH-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-NH-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-NH-1797356376402 không có trên lưới

### #15 · `SATUI_140` (P1)

**Tên:** Năm học, khối, lớp — tab «Khối»: thêm QA-AUTOTEST-KHOI-01 nếu có nút Thêm

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đang ở Năm học, khối, lớp
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-KHOI-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm tab «Khối»
2. Tìm nút Thêm / Thêm Khối (hoặc tương đương)
3. Nếu không có nút → dừng Not test
4. Nếu có: tạo QA-AUTOTEST-KHOI-01, Lưu, tìm lại
5. ★ Xóa QA-AUTOTEST-KHOI-* + verify

#### Test data

QA-AUTOTEST-KHOI-01

#### Kết quả mong đợi

3. Không có nút → Not test (không Failed)
4. Có bản ghi QA-AUTOTEST-KHOI-01 trên lưới tab «Khối»
5. Đã dọn — D-02

#### Kết quả thực tế

Lỗi: không thấy QA-AUTOTEST-NH-1797356458472 sau Lưu

### #16 · `SATUI_141` (P1)

**Tên:** Năm học, khối, lớp — tab «Lớp»: thêm QA-AUTOTEST-LOP-01 nếu có nút Thêm

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đang ở Năm học, khối, lớp
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-LOP-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm tab «Lớp»
2. Tìm nút Thêm / Thêm Lớp (hoặc tương đương)
3. Nếu không có nút → dừng Not test
4. Nếu có: tạo QA-AUTOTEST-LOP-01, Lưu, tìm lại
5. ★ Xóa QA-AUTOTEST-LOP-* + verify

#### Test data

QA-AUTOTEST-LOP-01

#### Kết quả mong đợi

3. Không có nút → Not test (không Failed)
4. Có bản ghi QA-AUTOTEST-LOP-01 trên lưới tab «Lớp»
5. Đã dọn — D-02

#### Kết quả thực tế

Lỗi: không thấy QA-AUTOTEST-NH-1797356471854 sau Lưu

---

## 23 Thời gian điểm danh

### #17 · `SATUI_145` (P0)

**Tên:** Thời gian điểm danh — thêm QA-AUTOTEST-CA-01 thành công

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-CA-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm «Thêm mới»
2. Điền field bắt buộc với QA-AUTOTEST-CA-01 và dữ liệu thăm dò hợp lệ trên form
3. Lưu
4. Tìm lại trên lưới

#### Test data

Tạo mới trong case, tiền tố QA-AUTOTEST-CA, không dùng bản ghi có sẵn. Mã/tên: QA-AUTOTEST-CA-01

#### Kết quả mong đợi

3–4. Có bản ghi QA-AUTOTEST-CA-01
- Form không mở được → Blocked ghi nút thực tế

#### Kết quả thực tế

Lỗi: không thấy QA-AUTOTEST-CA-1797356520362 sau Lưu

### #18 · `SATUI_147` (P1)

**Tên:** Thời gian điểm danh — sửa bản ghi QA-AUTOTEST-CA-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-CA-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-CA-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-CA-01
2. Đổi tên/mô tả thành QA-AUTOTEST-CA-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-CA-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-CA-1797356538716 không có trên lưới

---

## 24 Lịch học

### #19 · `SATUI_156` (P0)

**Tên:** Lịch học, ngày nghỉ — thêm QA-AUTOTEST-LH-01 thành công

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-LH-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Bấm «Thêm ngày nghỉ»
2. Điền field bắt buộc với QA-AUTOTEST-LH-01 và dữ liệu thăm dò hợp lệ trên form
3. Lưu
4. Tìm lại trên lưới

#### Test data

Tạo mới trong case, tiền tố QA-AUTOTEST-LH, không dùng bản ghi có sẵn. Mã/tên: QA-AUTOTEST-LH-01

#### Kết quả mong đợi

3–4. Có bản ghi QA-AUTOTEST-LH-01
- Form không mở được → Blocked ghi nút thực tế

#### Kết quả thực tế

Lỗi: không thấy QA-AUTOTEST-LH-1797356590846 sau Lưu

### #20 · `SATUI_158` (P1)

**Tên:** Lịch học, ngày nghỉ — sửa bản ghi QA-AUTOTEST-LH-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-LH-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-LH-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-LH-01
2. Đổi tên/mô tả thành QA-AUTOTEST-LH-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-LH-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-LH-1797356609101 không có trên lưới

### #21 · `SATUI_165` (P1)

**Tên:** Lịch học, ngày nghỉ — tab «Lịch học trong tuần»: sửa 1 ô thăm dò rồi hoàn tác

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đang ở Lịch học, ngày nghỉ
- ★ Hoàn tác mọi thay đổi lịch tuần sau case

#### Bước tái hiện

1. Bấm tab «Lịch học trong tuần»
2. Ghi nhận control thấy được (checkbox/ô giờ/…)
3. Nếu có Lưu: đổi 1 ô thăm dò → Lưu → ★ hoàn tác về trạng thái bước 2
4. Không có Lưu/không sửa được → Not test + ghi control

#### Test data

1 ô lịch tuần thăm dò

#### Kết quả mong đợi

2–4. Artifact control
- Có Lưu: thay đổi rồi hoàn tác thành công
- Không Lưu → Not test (không Failed)
- Không 5xx

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-LH-1797356629230 không có trên lưới

---

## 25 Nhân viên

### #22 · `SATUI_167` (P0)

**Tên:** Mở Nhân viên — H1 «Nhân viên» và lưới/empty

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)

#### Bước tái hiện

1. Mở https://i-attendance.ddns.net/sgddtlangson/khai-bao/nhan-vien
2. Đọc H1 và bảng

#### Test data

https://i-attendance.ddns.net/sgddtlangson/khai-bao/nhan-vien

#### Kết quả mong đợi

2. H1 chứa «Nhân viên» (hoặc tương đương)
- Có lưới cột: Mã nhân viên, Họ tên, Email, Điện thoại, Năm sinh, Phòng ban…
- Hoặc empty state rõ; không 5xx

#### Kết quả thực tế

Lỗi: Exception: page.waitForURL: Timeout 30000ms exceeded.
=========================== logs ===========================
waiting for navigation until "load"
============================================================

### #23 · `SATUI_173` (P1)

**Tên:** Nhân viên — sửa bản ghi QA-AUTOTEST-NV-01

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Có QA-AUTOTEST-NV-01 (case thêm) — Failed/Blocked → Blocked
★ Sau case: xóa/thu hồi bản ghi QA-AUTOTEST-NV-* tiền tố QA-AUTOTEST trên server → mở lại danh sách (tick «đã xóa/thu hồi» + Lọc nếu UI có) → xác nhận đã mất (D-01/D-02). Không đụng máy vật lý.

#### Bước tái hiện

1. Mở sửa QA-AUTOTEST-NV-01
2. Đổi tên/mô tả thành QA-AUTOTEST-NV-01-S
3. Lưu
4. Tìm lại

#### Test data

QA-AUTOTEST-NV-01-S

#### Kết quả mong đợi

3–4. Lưới phản ánh giá trị mới

#### Kết quả thực tế

Lỗi: pre QA-AUTOTEST-NV-1797356955716 không có trên lưới

### #24 · `SATUI_181` (P3)

**Tên:** Nhân viên — Back trình duyệt sau khi ở màn không gây 5xx

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Đã mở Nhân viên

#### Bước tái hiện

1. Bấm Back trình duyệt
2. Quan sát

#### Test data

Back

#### Kết quả mong đợi

2. Không 5xx trắng trang; điều hướng hợp lệ

#### Kết quả thực tế

Lỗi: h1=; ok=false; sample=

---

## 26 Kết nối

### #25 · `SATUI_185` (P1)

**Tên:** Các kết nối — thêm thất bại khi bỏ trống field bắt buộc đầu tiên

#### Điều kiện tiên quyết

- Đăng nhập bằng alias `admin_A` (xem `account.md`, không ghi mật khẩu vào báo cáo)
- BASE_URL: `https://i-attendance.ddns.net/sgddtlangson` (môi trường giả lập — D-02)
- Đăng nhập qua SSO local authserver-qctech (form «Tên đăng nhập hoặc email» + mật khẩu) — không bấm VNeID
- Đã vào app (URL chứa https://i-attendance.ddns.net/sgddtlangson/…)
- Chỉ tạo kết nối tên QA-AUTOTEST-KN-*; ★ xóa + verify D-02; không sửa kết nối có sẵn; không bật đồng bộ hàng loạt

#### Bước tái hiện

1. Bấm Thêm kết nối
2. Để trống đúng 1 field bắt buộc; điền các field khác nếu cần
3. Lưu

#### Test data

Một field * để trống

#### Kết quả mong đợi

3. Không tạo bản ghi; validation (ghi nguyên văn / field)

#### Kết quả thực tế

Lỗi: validation errs=[]

---

*Hết danh sách FAIL.*