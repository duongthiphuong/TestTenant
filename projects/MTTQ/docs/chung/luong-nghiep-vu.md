# Luồng nghiệp vụ và quy tắc đã chốt

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục §0.4 và §0.4b) để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

> **Đọc file này trước khi chạy bất kỳ case nào.** Quy trình đã đổi căn bản so với snapshot
> 2026-08-06 mà PART 1 dựa vào.
>
> ⚠ **UPDATE design Figma (2026-08-25) — Lắng nghe dân nói:** xem
> `docs/update/lang-nghe-dan-noi/` (`UPDATE.md` trước, rồi `LUONG-HE-THONG.md`). Baseline UAT trong
> file này **vẫn đúng cho đến khi BA chốt** các mục REVIEW; gen TC theo `K-06` (gia tăng, không xóa trắng).
>
> Quy tắc `R-01`…`R-16` bản đầy đủ nằm ở `../../phanquyen/tai-lieu/nghiep-vu.md` §1 —
> file này chỉ giữ `R-01`/`R-02` như lúc mới chốt, làm dấu vết nguồn gốc.

---

## 0.4 LUỒNG NGHIỆP VỤ ĐÃ ĐỔI — ĐỌC TRƯỚC KHI CHẠY BẤT KỲ CASE NÀO

Khảo sát UAT ngày **2026-08-10** (đăng nhập `admin`, đọc `/admin/WorkflowConfig`, `/admin/Petitions`,
`/admin/Identity/Roles`, `/admin/Reports`). Kết quả: **quy trình và mô hình phân quyền đã thay đổi căn
bản so với snapshot 2026-08-06** mà PART 1 dựa vào.

### Cái gì đã chết

| Trong PART 1 / v1 | Thực tế 2026-08-10 |
|---|---|
| `QT_XA` có **B1→B8 (+B10 Lưu trữ)** | `QT_XA` chỉ còn **4 bước** |
| `QT_TINH` "chưa dò được bao giờ" (`D-11`) | `QT_TINH` có **6 bước**, đang chạy thật trên hồ sơ production |
| Nút "Vào hàng xử lý", "Phân loại MTTQ → HĐND", "HĐND chuyển UBND", "UBND giao / tiếp nhận", "Bắt đầu", "Sẵn sàng nộp KQ", "Nộp kết quả", "Duyệt & công khai", "Lưu trữ" | **Không nút nào còn tồn tại.** Tên nút giờ do cấu hình quy trình sinh ra |
| Quyền theo **10 role code tĩnh** của `ROLE_PERMISSION_MATRIX_V4.md` | Quyền = **63 quyền chi tiết nhóm CitizenVoice**, gán cho **13 vai trò**, quản lý tại `/admin/Identity/Roles` |
| `PHÁT HIỆN-B` / `Q-MTTQ-29`: nghi quyền gắn theo "loại đơn vị kỹ thuật", dạng **checkbox nhiều lựa chọn** | **Đã đóng.** Mỗi bước có đúng **một** "Loại xử lý chính" (single-select): MTTQ · HĐND · UBND · Sở/ngành · *hoặc* "Xử lý chính của bước trước" |
| `Q-MTTQ-24`: "B9 không tồn tại" | Vô nghĩa — đánh số bước giờ do cấu hình, không cố định |
| `{linhVucLon}` = "QUY HOẠCH, ĐẦU TƯ…" (chữ hoa, 215 hồ sơ) | Danh mục lĩnh vực đã soạn lại: **16 lĩnh vực** + "Chưa phân loại" + "Khác" |
| "Chỉ có 1 tài khoản `admin`" → 25 case `BLOCKED-NO-ACCOUNT` | **Tài khoản theo vai trò đã tồn tại** (xem §0.6). Chỉ còn thiếu **mật khẩu** |

> **Hệ quả:** toàn bộ phân hệ `WF` trong mục lục PART 1 (41 case) phải viết lại từ đầu theo cấu hình
> quy trình động, **không** theo dãy bước cố định. PART 2 này không bao gồm `WF` — xem §0.7.

### QT_TINH — 6 bước (`Quy trình cấp tỉnh`, cấp đơn vị `TINH`)

Mô tả hệ thống: *"B1–B6 (B5 Chuyển Trung ương); Move xuống xã từ B1/B2/B3"*

| Bước | Tên |
|---|---|
| B1 | Tiếp nhận và phân loại tại MTTQ tỉnh |
| B2 | Phân loại tại HĐND tỉnh |
| B3 | Tiếp nhận và giao xử lý tại UBND tỉnh |
| B4 | Thẩm định, xử lý, gửi kết quả |
| B5 | Chuyển Trung ương |
| B6 | Công khai kết quả |

### QT_XA — 4 bước (`Quy trình cấp xã / phường`, cấp đơn vị `XA`)

Mô tả hệ thống: *"B1–B4; Move lên tỉnh từ B1/B2/B3"* · `CHUYỂN QT: 3`

| Bước | Tên |
|---|---|
| B1 | Tiếp nhận và phân loại tại MTTQ xã/phường |
| B2 | Phân loại tại HĐND xã/phường |
| B3 | Tiếp nhận và xử lý tại UBND xã/phường |
| B4 | Công khai kết quả |

### 8 mã trạng thái hồ sơ (nguồn: dropdown "Trạng thái hồ sơ" trong cấu hình bước)

`NEW` Mới tiếp nhận · `CLASSIFIED_MTTQ` MTTQ đã phân loại · `CLASSIFIED_HDND` HĐND đã phân loại ·
`ASSIGNED_UBND` UBND tiếp nhận/giao xử lý · `IN_PROGRESS` Đang xử lý · `PUBLIC_DONE` Đã xử lý ·
`CANCELLED` Đã hủy tiếp nhận · `CENTRAL_FOLLOWING` Theo dõi Trung ương

**Bước ≠ trạng thái.** Mỗi bước *có thể* gán một trạng thái (hoặc "— Không gán —"). Đây là hai trục
độc lập — mọi case khẳng định trạng thái phải đọc trạng thái, không suy từ tên bước.

### Khái niệm mới, chưa case nào phủ

| Khái niệm | Nơi thấy | Vì sao đáng test |
|---|---|---|
| **Đơn vị phối hợp trong bước** | Chi tiết hồ sơ · nút "Giao đơn vị phối hợp" | Đơn vị ngoài luồng chính được cấp quyền tạm — ranh giới quyền mới |
| **Cập nhật trong bước** | Chi tiết hồ sơ · nút "Tiếp nhận" | *"Tiếp nhận phần việc để chuyển sang Đang làm, sau đó mới cập nhật tiến độ"* — máy trạng thái con bên trong một bước |
| **Chuyển quy trình (Move)** | Chi tiết hồ sơ + cấu hình bước | Hồ sơ nhảy giữa `QT_XA` ↔ `QT_TINH`; `QT_XA` B1 có *"Chuyển lên MTTQ tỉnh → Quy trình cấp tỉnh / B1 · Có lý do"* |
| **Phiên bản quy trình** | `/admin/WorkflowConfig` | `ĐÃ XUẤT BẢN v1` vs `BẢN NHÁP v1.1` — hồ sơ đang chạy bám bản nào? |
| **SLA theo bước** | Tab "SLA" trong cấu hình bước | Sinh "Hạn xử lý"; danh sách có bộ đếm "Quá hạn 607" |
| **Hành động đặc biệt theo bước** | Cấu hình bước | 4 cờ bật/tắt: Hủy tiếp nhận · Công khai hồ sơ · Phân loại hồ sơ · Kết quả/hoàn thành |
| **Xóa mềm hồ sơ** | Danh sách · nút "Xem hồ sơ đã xóa" | Hồ sơ xóa vẫn còn — phải kiểm không lọt ra công khai |
| **Đăng ký tài khoản tự phục vụ** | `/admin/Account/Register` (có link ngay trang đăng nhập admin) | Cổng quản trị cho tự đăng ký → xem `PQ-05.6` |

## 0.4b QUY TẮC NGHIỆP VỤ ĐÃ CHỐT — người trả lời xác nhận 2026-08-10

Hai câu hỏi lớn nhất của PART 2 **đã có câu trả lời chính thức**. Đây là **kỳ vọng chuẩn** — mọi case
liên quan phải chấm theo mục này, không chấm theo hiện trạng quan sát được.

### R-01 · Phạm vi xem ≠ phạm vi xử lý (trả lời `Q-MTTQ-51`)

> *"Vẫn cho phép xem hồ sơ từ đầu đến cuối nhưng không được xử lý."*

Đơn vị đã từng tham gia hồ sơ **phải xem được hồ sơ suốt vòng đời**, kể cả sau khi đã chuyển đi.
Chỉ **quyền thao tác** mới mất theo bước.

**⇒ Hiện trạng ĐẠT.** Khả năng này nằm ở bộ lọc **"Chế độ xem"** của màn Hồ sơ kiến nghị, hai giá trị:

| Giá trị | Tham số | Hiện gì |
|---|---|---|
| `Đang xử lý` | `AccessMode=Processing` | hồ sơ đơn vị **đang giữ** — đây là **mặc định** |
| `Theo dõi` | `AccessMode=Following` | hồ sơ đơn vị **đã xử lý rồi chuyển đi** |

Đo 2026-08-10 (`09-check-viewmode.js`): `QA-AT-ubnd-tinh` 1 → **3**; `QA-AT-mttq-tinh` 2 → **7**.
Câu hỏi `Q-MTTQ-34` **đóng** tại đây.

> **Bẫy đã sập một lần:** phép đo đầu tiên chỉ đọc chế độ mặc định rồi kết luận *"đơn vị mất quyền
> xem"* — sai, và suýt log thành bug mức Cao. **Mọi case đo phạm vi dữ liệu phải duyệt hết cả hai
> chế độ xem**, không được dừng ở mặc định.

Ghi chú UX còn lại (không phải lỗi): thẻ thống kê ghi **"Tổng hồ sơ"** nhưng chỉ đếm trong chế độ xem
đang chọn — nhãn dễ gây hiểu nhầm là toàn bộ hồ sơ của đơn vị.

### R-02 · Quyền thao tác gắn với người được giao xử lý (trả lời `Q-MTTQ-44`)

> *"Người được giao xử lý thì được thực hiện tất cả các thao tác xử lý, nhưng chỉ từ bước hồ sơ được
> tiếp nhận và xử lý, đồng thời không được sửa phần kết quả xử lý của người khác trên cùng một hồ sơ.
> Trường hợp đồng xử lý thì có thể cập nhật nội dung trong tiến độ và thêm file đính kèm."*

Tách thành ba luật kiểm được:

| Mã | Luật | Case |
|---|---|---|
| **R-02a** | Người được giao xử lý làm được **mọi** thao tác xử lý — **nhưng chỉ từ bước mình được giao trở đi**, không thao tác ngược vào bước trước đó | `PQ-06.1` |
| **R-02b** | **Không** được sửa phần kết quả xử lý **của người khác** trên cùng một hồ sơ | `PQ-06.2` |
| **R-02c** | Đơn vị **đồng xử lý** (phối hợp) chỉ được **cập nhật nội dung tiến độ** và **thêm file đính kèm** — không hơn | `PQ-06.3` |

**⇒ Phát hiện "quyền thao tác do bước quyết định, không do 63 quyền CitizenVoice" là ĐÚNG THIẾT KẾ**,
không phải lỗi. Nhưng kéo theo hai hệ quả vẫn phải xử lý:

1. **Tài liệu phân quyền phải ghi rõ điều này.** Đọc màn `/admin/Identity/Roles` không suy ra được
   người dùng làm được gì trên hồ sơ — đây là cái bẫy cho cả người vận hành lẫn người kiểm thử.
2. **Quyền 36 `Quản lý tệp đính kèm` có thể là quyền thừa.** Vai trò `SO_NGANH_UBND_TINH` **không**
   được cấp quyền 36 nhưng vẫn tải file lên được (đúng R-02a). Vậy quyền 36 đang chi phối cái gì?
   Nếu không chi phối gì thì nên gỡ khỏi màn Vai trò để khỏi gây hiểu nhầm. → `Q-MTTQ-52`
