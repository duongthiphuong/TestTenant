# Checklist headed — walkthrough trước khách (13 lỗi sếp 18/11/2026)

**Mục tiêu:** đo đúng lớp sếp soi (polish + happy path tạo phiên), không seed API thay form UI.  
**Target:** `account.md` → `BASE_URL` (`imeeting.ddns.net`) · Auth/API quan sát trên `hopkhonggiay.ddns.net`.  
**Alias:** `admin_A` (chính) · thêm `chu_tri` / `thanh_vien` nếu cần đối chứng.  
**Tiền tố data:** `QA-AUTOTEST CW18 <RUN_ID>` — dọn hết trước khi báo xong (`D-01`).  
**Bằng chứng mỗi bước:** ảnh full viewport (+ crop chỗ lỗi) · toast/DOM · HTTP nếu có. Không artifact → `BLOCKED`, không `PASS` (`E-03`).  
**CASE-LIST đề xuất:** [CASE-LIST-proposed-20261118-miss-bugs-boss.md](CASE-LIST-proposed-20261118-miss-bugs-boss.md).

> Cổng: đây là **đo / ghi nhận**. Chưa log ADO bug cho tới khi QA xác nhận (`H-02`).

---

## 0 · Cổng môi trường (bắt buộc)

| # | Việc | Pass khi | Fail / Blocked |
|---|---|---|---|
| 0.1 | Mở `BASE_URL` /auth/login → đăng nhập `admin_A` | Vào `/admin`, không trắng trang | Login lỗi / sai tenant → **dừng** |
| 0.2 | Ghi dấu vân tay đầu báo cáo | URL · bundle `app-*.js` · giờ · alias | Thiếu → không chấm batch |

---

## 1–3 · Trang chủ / menu / lối tắt (visual)

Viewport cố định: **1440×900** (ghi rõ nếu khác). Không zoom lệch 100%.

| # | Việc | Pass khi | Ghi nhận nếu lệch |
|---|---|---|---|
| 1 | Menu trái: đọc **toàn bộ** nhãn mục (mở nhóm Quản lý phiên họp · Quản lý phiếu) | Không mục nào bị `…` / cắt chữ khi sidebar mở đủ; chữ đọc được hết | Chụp sidebar + liệt kê mục bị cắt |
| 2 | Khối **Lối tắt** trên Trang chủ | Các ô thẳng hàng, không lệch baseline / chồng chữ / tràn khung | Chụp crop khối Lối tắt |
| 3 | Trang chủ sau load (không mở modal) | Nội dung chính **không** cần scroll dọc để thấy hết banner + thẻ thống kê + lối tắt + khối phiên hôm nay (ghi `scrollHeight` vs `clientHeight` nếu nghi) | Nếu design cho phép scroll → ghi `OBSERVED` + hỏi BA; đừng tự PASS |

---

## 4 · Khách mời — xem / sửa / lỗi hiển thị

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 4.1 | Menu → Khách mời → Thêm mới khách `QA-AUTOTEST CW18 <RUN_ID> KM` (đủ Họ tên; có ảnh nếu UI cho) → Lưu | Toast thành công; 1 dòng trên lưới | Lỗi hệ thống / nhân đôi |
| 4.2 | Click **Xem** (hoặc tương đương) đúng dòng vừa tạo | Mở chi tiết/readonly đúng dữ liệu; **không** màn lỗi / trắng / 5xx | Không mở được xem |
| 4.3 | Đóng xem → **Sửa** → đổi 1 trường (vd chức vụ) → Lưu | Lưới cập nhật; mở lại đúng | Sửa được nhưng xem lỗi → ghi cả hai vế |

---

## 5 · Card người tham gia trên form tạo phiên

| # | Việc | Pass khi | Ghi chú |
|---|---|---|---|
| 5.1 | `/admin/meetings/new` → chọn ≥2 người tham gia **trùng họ tên khác đơn vị/chức vụ** (hoặc 2 user QA khác đơn vị) | Mỗi card hiện đủ để phân biệt: **tên + chức vụ + đơn vị** (sau khi BA chốt Q-HKG-274) | Chưa chốt → chỉ **ghi nhận** layout, không PASS/FAIL cứng |
| 5.2 | Quan sát mật độ card | Card không chiếm nửa màn / khoảng trống lớn bất thường (theo mock Revamp / Q-HKG-274) | Chụp vùng Thành phần |

---

## 6 · Thanh khung giờ trong ngày

| # | Việc | Pass khi | Ghi chú |
|---|---|---|---|
| 6.1 | Chọn **Phòng họp** đã có phiên trùng ngày (dựng trước 1 phiên nền `… ROOM` cùng phòng, khung 09:00–11:00 ngày mai) | Thanh hiện khoảng **đã dùng** khác màu khoảng trống (đỏ / xám theo design) | Ý tưởng gốc sếp |
| 6.2 | Thử kéo chọn khoảng trống | Kéo được → giờ form khớp; **không kéo được** → UI chỉ còn **1 dòng text** giờ (không để control giả kéo) — chờ Q-HKG-275 | Đừng PASS control nửa vời |

---

## 7 · Thêm nội dung phiên họp (chỉ UI)

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 7.1 | Tab **Nội dung phiên họp** → **Thêm nội dung** | Khối ND hiện (tiêu đề*, giờ*) | Nút không chạy / không thêm khối |
| 7.2 | Điền ND hợp lệ trong khung giờ phiên → **Lưu nháp** (hoặc Lưu) | Lưu OK; mở lại / Sửa thấy ND | Không lưu được ND |

> Cấm seed ND bằng API trong checklist này.

---

## 8 · Thêm người duyệt tài liệu

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 8.1 | Tab **Tài liệu** (hoặc Cấu hình TL) → chọn / thêm **Người duyệt tài liệu** (`nguoi_duyet_tl` hoặc user có trong thành phần — D-42) | Chọn được; lưu phiên; mở lại vẫn còn | Không chọn/lưu được |

---

## 9 · Phiếu lấy ý kiến → tab Xem trước

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 9.1 | Tab Phiếu → tạo phiếu `QA-AUTOTEST CW18 <RUN_ID> PLQ` (đủ field tối thiểu) → Hoàn thành/Lưu trong form phiên | Phiếu nằm trong danh sách tab Phiếu | Tạo được nhưng biến mất |
| 9.2 | Chuyển tab **Xem trước** | Thấy phiếu vừa tạo (tên/trạng thái) | Có ở tab Phiếu, **không** ở Xem trước |

---

## 10 · Khách mời — avatar + xóa

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 10.1 | Khách có ảnh (bước 4) trên lưới / form chọn khách trong phiên | Hiện avatar ảnh (không ảnh → chữ viết tắt, không vỡ) | Không hiện / lỗi ảnh |
| 10.2 | Khách mời → Xóa khách `… KM` (chưa gắn ràng buộc) → Đồng ý | Toast xóa thành công; tìm lại 0 dòng | Không xóa được / còn dòng |

---

## 11 · Orphan biểu quyết khi phiên chưa lưu

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 11.1 | Mở **Tạo mới phiên** → **không Lưu** phiên → trong form tạo **biểu quyết / phiếu** đủ field → lưu phiếu | Ghi nhận: phiếu có được tạo độc lập không | — |
| 11.2 | Đóng / thoát form phiên **không lưu** → vào **Danh sách biểu quyết / phiếu** | Nếu phiếu vẫn tồn tại: xóa được, **không** 5xx / trắng trang | Xóa lỗi; click thông báo lỗi |
| 11.3 | Click thông báo liên quan phiếu/phiên vừa thao tác | Mở màn hợp lệ, không crash | Lỗi như sếp mô tả |

> Kỳ vọng đề xuất (chờ QA): hoặc **chặn** tạo phiếu khi phiên chưa có id; hoặc tạo được thì xóa/thông báo **không gãy**. Không để trạng thái nửa vời.

---

## 12 · Kéo PDF vào gốc Thư viện dùng chung

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 12.1 | Thư viện tài liệu → **Thư viện dùng chung** đứng ở **thư mục gốc** dùng chung | Đúng context gốc (không nhầm Văn bản / cá nhân) | Sai thư viện |
| 12.2 | Kéo thả 1 PDF nhỏ `QA-AUTOTEST CW18 <RUN_ID>.pdf` vào lưới | Có hỗ trợ → file lên đúng gốc (hoặc thông báo chặn rõ nếu gốc cấm upload); **không** lỗi hệ thống / request 5xx im lặng | Lỗi như sếp mô tả |

---

## 13 · Thiết kế biểu mẫu — không trắng trang

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| 13.1 | **Quản trị hệ thống › Biểu mẫu** → `/admin/identity/dynamic-forms` (Danh sách mẫu) | Danh sách mẫu load; không Not found / không trắng | Không vào được list |
| 13.2 | Từ list: bấm **Thiết kế** / Sửa / Thêm mới (đúng nút sếp gọi) | Màn thiết kế có UI; **không** trắng tinh | Trắng sau click (miss #13) |

---

## Dọn dữ liệu (bắt buộc)

1. Hủy/xóa mọi phiên `QA-AUTOTEST CW18 <RUN_ID>*` (kể cả phiên nền ROOM).  
2. Xóa phiếu/biểu quyết cùng tiền tố; khách mời cùng tiền tố; file/thư mục TVT cùng tiền tố.  
3. Tick «đã xóa/thu hồi» + Lọc nếu UI có → đọc lại **0**.  
4. `CLEANUP_FAILED` nếu còn sót — ghi vào báo cáo, không nuốt.

---

## B · Cùng lớp — bắt thêm trước khi đưa khách

> **Hiệu đính 18/11 (QA):** B1/B2 probe đầu = **lỗi phép đo**, không ghi bug sản phẩm.  
> B1: tay click dropdown vẫn có list — automation đếm option sai.  
> B2: URL đúng là `/admin/identity/dynamic-forms` (Quản trị hệ thống › Biểu mẫu › Danh sách mẫu), không phải `/admin/dynamic-forms`.

| # | Việc | Pass khi | Fail |
|---|---|---|---|
| B1 | `/admin/meetings/new` → **tay** mở dropdown Loại / Phòng | List hiện option (chỉ ghi OBSERVED nếu automation lệch) | Tay click vẫn trống list → mới FAIL |
| B2 | Menu **Quản trị hệ thống › Biểu mẫu** → `/admin/identity/dynamic-forms` | Danh sách mẫu load; rồi bấm Thiết kế/Sửa — không trắng | Danh sách OK nhưng màn thiết kế trắng (miss #13) |
| B3 | Form tạo: thêm ND + TL + phiếu + thành phần → tab **Xem trước** | Xem trước đủ các khối vừa nhập (không chỉ phiếu) | Thiếu khối đã nhập |
| B4 | Tạo giấy mời / TL / sơ đồ khi **chưa Lưu** phiên → thoát | Chặn hoặc dọn được, không orphan lỗi | Orphan + crash như #11 |
| B5 | Card Chủ trì / Thư ký / Hỗ trợ / Khách mời | Cùng tiêu chí #5 (sau Q-HKG-274) | Chỉ Người tham gia đẹp, vai khác vẫn trống |
| B6 | Mở `/admin/meetings/{id}` (không `/config`) với id phiên có thật | Redirect hợp lệ hoặc trang sửa; không Not found trống | Trắng / Not found |
| B7 | Chuông `99+`: Đánh dấu tất cả đã đọc (nếu có) | Số giảm / về 0 | Đứng im `99+` |
| B8 | Mở từng mục dưới «Quản trị hệ thống» (nếu có) | Không trắng / 5xx | Blank |
| B9 | Tab Sơ đồ chỗ ngồi trên form tạo | Có UI xếp chỗ hoặc empty rõ; không treo | Vỡ / trắng |
| B10 | Lưới Phiên họp: tiêu đề dài | Đọc được hoặc tooltip đủ nghĩa | Cắt `…` mất nghĩa không tooltip |

---

## Cách chấm nhanh

| Kết quả bước | Khi nào |
|---|---|
| `PASS` | Đủ bằng chứng khớp cột Pass |
| `FAIL` | Đo được, lệch Pass (Potential Failure → QA phân loại) |
| `BLOCKED` | Không vào được bước / thiếu quyền / Q-HKG chưa chốt mà bước đòi expected cứng |
| `OBSERVED` | Chỉ ghi nhận (mục 5–6 khi chưa có Q-HKG-274/275) |

**Probe tự động cùng ngày:** `results/probe-customer-risk-2026-11-18T09-35-01/` — ứng viên: dropdown `/new` = 0 option · `/admin/dynamic-forms` = Not found.
