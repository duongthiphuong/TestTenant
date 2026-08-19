# Màn Tổng quan `/admin/Home` — những gì phải biết trước khi đo

Menu gọi màn này là **"Quản trị"**, tiêu đề trang là **"Tổng quan"**, mã case là **`TQ`**.
Ba tên gọi cùng một màn — nhắc ở đây để không ai đi tìm nhầm thư mục.

Xác nhận trên UAT `https://ubmattran-caobang.ddns.net/` ngày 2026-08-13, quét **18 tài khoản**.

---

## 1. Cấu trúc màn

| Khối | Nội dung | Ghi chú đo |
|---|---|---|
| 4 thẻ KPI | `Chờ xử lý` · `Đang xử lý` · `Quá hạn` · `Hoàn thành tháng này` | **Đặc tả không định nghĩa** → `Q-MTTQ-55` |
| Widget khẩn | `Hồ sơ quá hạn / sắp đến hạn` — cố định **4 dòng** | Nằm ở **ĐẦU mọi trang**, kể cả trang đã lọc |
| Biểu đồ cột | `Số hồ sơ tiếp nhận theo tháng` — 6 tháng gần nhất | Nhãn nói "tiếp nhận", bộ lọc đi theo **ngày tạo bản ghi** → `Q-MTTQ-58` |
| Biểu đồ ngang | `Theo lĩnh vực` — chỉ **top 8/17**, không ghi nhãn "top 8" | Tổng 8 cột ≠ tổng bảng, đúng theo thiết kế nhưng người đọc dễ hiểu nhầm |
| Bảng | 10 dòng/trang, pager chỉ hiện **số trang** | Không có ô "tổng số hồ sơ" |
| Bộ lọc | `Filter` `CategoryId` `AreaWardId` `Status` `AssignedOrganizationUnitId` `HandlingLevel` `FromDate` `ToDate` | `Status` nhiễm 107 option rác (`L-17`) |

**8 trạng thái hợp lệ của quy trình** (đọc từ `<select name="Status">`):
`NEW` · `CLASSIFIED_MTTQ` · `CLASSIFIED_HDND` · `ASSIGNED_UBND` · `IN_PROGRESS` · `PUBLIC_DONE` ·
`CANCELLED` · `CENTRAL_FOLLOWING`.
Bốn mã **giữa luồng** dùng để đối chiếu thẻ `Đang xử lý`:
`CLASSIFIED_MTTQ` · `CLASSIFIED_HDND` · `ASSIGNED_UBND` · `IN_PROGRESS`.

---

## 2. Màn này render ở SERVER — khác `/admin/Petitions`

Mọi con số (thẻ KPI, hai biểu đồ, bảng) **nằm sẵn trong HTML** server trả về. Đọc thẳng HTML ở đây
là **đúng**, không phải phép đo mù. Đã kiểm chứng 13/8: `admin` đọc ra 3.834, khớp `totalCount` của
`/api/app/petition`.

Ngược lại, `/admin/Petitions` đã chuyển sang JS: HTML server trả `<tbody>` rỗng, dữ liệu do trang tự
gọi API rồi đổ vào. Đọc HTML ở màn đó cho `tong=NaN` — đúng cái bẫy đã làm cả một lượt đo bị chẩn
đoán sai thành "UAT sập" (xem hộp đính chính ở `../../phanquyen/ket-qua/BUG-LIST.md`).

**Hệ quả:** đừng "sửa `lib/tong-quan.js` cho giống `danhSach()`". Hai màn khác cơ chế.

---

## 3. Sáu bẫy đo đã trả giá

| # | Bẫy | Cách tránh |
|---|---|---|
| B1 | **Chạy trên `admin` là mù** — `admin` có `Following=0` nên hai phạm vi trùng nhau, lỗi `TQ-01.1` biến mất sạch | Quét **mọi tài khoản vai trò**, không lấy `admin` làm đại diện |
| B2 | Thiếu đặc tả ⇒ tưởng phải `BLOCKED` | Chấm bằng **nhất quán nội bộ** + **bất biến logic** vẫn ra `FAIL` chắc chắn |
| B3 | **Dữ liệu UAT trôi giữa hai request** — một lượt đo tổng tụt 3.841 → 3.834 | Đọc lại thẻ KPI sau khi đo; đổi thì `BLOCKED`, không `FAIL` |
| B4 | Regex quét mã hồ sơ trên cả trang bắt nhầm **4 dòng widget khẩn** thay vì dòng bảng | Cắt đúng `<tbody>` |
| B5 | Nhầm cơ chế render với `/admin/Petitions` | Xem §2 |
| B6 | **Pager chỉ cho số TRANG** — lấy `soTrang × 10` dôi tối đa 9 hồ sơ | `tongBang()` luôn tải thêm trang cuối để đếm phần dư |

Bản đầy đủ kèm bằng chứng: `../ket-qua/LESSONS.md`.

---

## 4. Nguyên nhân gốc của 3 lỗi đang mở

> 4 thẻ KPI và 2 biểu đồ tính trên **`Processing ∪ Following`** (hồ sơ đơn vị **từng chạm**);
> bảng và toàn bộ bộ lọc ngay dưới tính trên **`Processing`** (hồ sơ đơn vị **đang giữ**).

`TQ-01.1` + `TQ-01.5` + `TQ-01.6` là **một lỗi** (`L-15`), bắt được ở ba chỗ khác nhau trên màn.
Ba case vẫn giữ riêng vì vá đúng một chỗ thì hai case kia còn đỏ.

Chi tiết số đo: `../ket-qua/BUG-LIST.md`.

---

## 5. Bốn câu hỏi mở đang chặn

Trích từ `../../testcase/CASE-LIST-pub-int-rpt.md` **Phụ lục C** — sổ câu hỏi chung của dự án vẫn
là nguồn chuẩn, sửa thì sửa bên đó.

| Mã | Câu hỏi | Chặn case |
|---|---|---|
| `Q-MTTQ-55` | **4 thẻ KPI định nghĩa thế nào?** Phạm vi mỗi thẻ là hồ sơ **đang giữ** (`Processing`) hay **đã từng chạm** (`Processing ∪ Following`)? Cần chốt bên nào đúng để biết sửa bảng hay sửa thẻ | `TQ-01.1` `TQ-01.5` `TQ-01.6` |
| `Q-MTTQ-56` | "Hoàn thành tháng này" tính theo mốc nào — ngày chuyển `PUBLIC_DONE`, ngày công khai kết quả, hay ngày duyệt? Hệ thống **không** hiển thị mốc hoàn thành ở đâu nên chỉ chặn được cận dưới | `TQ-01.2` |
| `Q-MTTQ-57` | Danh mục trạng thái (`/admin/Catalog/StatusConfigs`) có **147 mục**, phần lớn là chuỗi rác của công cụ quét. Ai được thêm trạng thái, và có được xoá sạch mục rác trên UAT không? | `TQ-01.3` |
| `Q-MTTQ-58` | Biểu đồ ghi "Số hồ sơ **tiếp nhận** theo tháng" nhưng khoảng ngày lọc theo **ngày tạo bản ghi** — với hồ sơ nhập liệu lịch sử (tiếp nhận 5/2026, nhập 8/2026) thì cột nào mới đúng? | `TQ-01.9` (chưa viết code) |

---

## 6. Màn liên quan — đo TQ hay đụng sang

| Màn | Vì sao liên quan |
|---|---|
| `/admin/Petitions` | Dùng **cùng dropdown `Trạng thái`** đã nhiễm rác (`L-17`). Cơ chế render **khác** (JS) — xem §2 |
| `/admin/Catalog/StatusConfigs` | Nguồn của dropdown trạng thái. Ô `Màu` đổ thẳng vào `style="background:…"` → TC đề xuất `TQ-01.10` |
| `/api/app/petition` | Nguồn đối chiếu **độc lập** với HTML: `accessMode=Processing` và `Following` cho `totalCount` — chính là cách chứng minh `L-15` |
