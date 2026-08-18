# Lỗi còn tồn tại — màn Tổng quan `/admin/Home` (nhóm TQ)

Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT) · Kiểm lần cuối: **2026-08-13**
Chuyển ra từ `../../phanquyen/ket-qua/BUG-LIST.md` ngày 2026-08-13 — bên đó giữ **bảng tra nhanh
toàn dự án** và trỏ về đây cho phần chi tiết.

**3 lỗi đã xác minh còn** · **4 câu hỏi chờ khách** (`Q-MTTQ-55`…`58`, xem
`../tai-lieu/man-hinh-tong-quan.md` §5)

| # | Lỗi | Mức | Sửa ở đâu | Case |
|---|---|---|---|---|
| L-15 | Thẻ KPI + 2 biểu đồ đếm phạm vi rộng hơn bảng ngay dưới nó | Cao | Backend | `TQ-01.1` `TQ-01.5` `TQ-01.6` |
| L-16 | Thẻ "Hoàn thành tháng này" luôn bằng 0 | Trung bình | Backend | `TQ-01.2` |
| L-17 | Danh mục Trạng thái nhiễm 139/147 mục rác, đổ ra bộ lọc của 2 màn | Trung bình | Dữ liệu + Backend | `TQ-01.3` |

> Mã lỗi `L-xx` **liên tục toàn dự án MTTQ**, không đánh lại theo thư mục — `L-15` ở đây và `L-15`
> trong bảng tra nhanh của `phanquyen/ket-qua/BUG-LIST.md` là **một lỗi**.

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã được vá thì xoá khỏi đây, không giữ lịch sử — muốn tra
> dấu vết thì xem `git log` của chính file này.

---

## A. Mức CAO

### L-15 · Màn Tổng quan: thẻ KPI và biểu đồ đếm phạm vi rộng hơn bảng ngay dưới nó

**Đo 2026-08-13**, lượt quét **toàn bộ 18 tài khoản** mở được `/admin/Home` (`../../qa/engine/cases-tq.js`).

**Một nguyên nhân gốc, ba case cùng bắt được** — không phải ba lỗi:

> 4 thẻ KPI và 2 biểu đồ tính trên **`Processing ∪ Following`** (mọi hồ sơ đơn vị **từng chạm**);
> bảng và toàn bộ bộ lọc ngay dưới tính trên **`Processing`** (hồ sơ đơn vị **đang giữ**).

| Tài khoản | bảng | Processing | Following | P+F | SUM biểu đồ tháng | thẻ Quá hạn | API overdue(P+F) |
|---|---|---|---|---|---|---|---|
| `QA-AT-mttq-xa-b` | 0 | 0 | 35 | 35 | **35** | **35** | **35** |
| `QA-AT-mttq-tinh` | 507 | 507 | 14 | 521 | **521** | **5** | **5** |
| `QA-AT-hdnd-tinh` | 293 | 293 | 7 | 300 | **300** | **292** | **292** |
| `QA-AT-ubnd-tinh` | 4 | 4 | 5 | 9 | **9** | **1** | **1** |
| `QA-AT-hdnd-phuong-thuc-phan` | 1 | 1 | 17 | 18 | **18** | **17** | **17** |
| `admin` | 3834 | 3834 | 0 | 3834 | **3834** | **613** | **613** |

`SUM biểu đồ tháng` = `P+F` ở **cả 6**; `bảng` = `Processing` ở **cả 6**; thẻ `Quá hạn` = overdue
của `P+F` ở **cả 6**. Khớp tuyệt đối từng con số ⇒ không phải sai số, là **hai truy vấn khác phạm vi**.

**Vì sao mức Cao — hậu quả nhìn thấy được:** `QA-AT-mttq-xa-b` mở màn Tổng quan thấy
**"Quá hạn 35"** và biểu đồ 35 hồ sơ, trong khi bảng ngay bên dưới **rỗng** và mọi bộ lọc đều trả 0.
Người dùng **không có đường nào** mở ra được hồ sơ nào trong 35 hồ sơ đó từ màn này. Với
`QA-AT-mttq-tinh`, hai thẻ cộng lại là 519 trong khi màn chỉ liệt kê 507.

**Vì sao chưa ai phát hiện:** `admin` có `Following = 0` nên hai phạm vi **trùng nhau** và lỗi biến
mất sạch — dòng `admin` trong bảng trên là bằng chứng. Chỉ 7/18 tài khoản vai trò thật lộ ra.
Đây cũng là lý do bộ case TQ **bắt buộc quét mọi tài khoản**, không lấy `admin` làm đại diện.

**Không phải lỗi rò rỉ phạm vi.** `TQ-01.4` chạy cùng lượt và **PASS** 18/18: bảng luôn đúng bằng
`Processing`, không thẻ nào vượt `Processing + Following`. Tài khoản không thấy dữ liệu ngoài quyền
của mình — nó chỉ thấy **hai phạm vi khác nhau trên cùng một màn**.

**Cần chốt trước khi sửa (`Q-MTTQ-55`):** phạm vi nào mới đúng cho màn này? Sửa bảng cho rộng ra
hay sửa thẻ/biểu đồ cho hẹp lại là **hai sản phẩm khác nhau**, đội test không tự quyết.
`R-01` (đơn vị đã chuyển đi vẫn xem được suốt vòng đời) nghiêng về phương án giữ `P ∪ F` và **sửa
bảng**, nhưng đó là suy luận, chưa phải câu trả lời của khách.

**Case:** `TQ-01.1` (thẻ ↔ bảng) · `TQ-01.5` (biểu đồ lĩnh vực ↔ bảng) · `TQ-01.6` (biểu đồ tháng ↔ bảng).
Ba case giữ riêng vì chúng đo ba chỗ khác nhau trên màn — vá đúng một chỗ thì hai case kia vẫn đỏ.

**Đã tái hiện 2 lượt chạy đủ bộ liên tiếp** (04:29 và 04:36 ngày 13/8), cùng kết luận trên cùng tập
tài khoản — dù dữ liệu UAT **đang tăng nhanh** giữa hai lượt (`mttq-tinh` 507 → 617,
`mttq-phuong-thuc-phan` 2.676 → 4.888). Hiệu số `SUM biểu đồ − bảng` **luôn đúng bằng `Following`**
ở cả hai lượt ⇒ lỗi không phụ thuộc khối lượng dữ liệu.

**Ghi chú độ tin cậy:** lượt 1 báo 7/18 tài khoản, lượt 2 báo 6/18. Chênh lệch là
`QA-AT-mttq-phuong-thuc-phan` — lượt 1 lệch **đúng 1** ở thẻ "Chờ xử lý" (2674 vs 2673), lượt 2
không còn lệch. **Xác nhận đó là dữ liệu trôi giữa hai request, không phải lỗi** — đúng như case
đã phòng bằng bước đọc lại thẻ KPI. 6 tài khoản còn lại lệch **giống hệt nhau ở cả hai lượt**.

---

## B. Mức TRUNG BÌNH

### L-16 · Thẻ "Hoàn thành tháng này" luôn bằng 0

**Đo 2026-08-13** trên toàn bộ 18 tài khoản: thẻ = `0` ở **mọi** tài khoản, kể cả tài khoản có hồ sơ
đã hoàn thành trong tháng.

**Bằng chứng — không cần đặc tả, chỉ cần logic.** Hồ sơ tiếp nhận **trong tháng này** mà nay đã ở
trạng thái `PUBLIC_DONE` thì thời điểm hoàn thành nằm giữa ngày tiếp nhận và hôm nay — tức **trong
tháng này**. Vậy số đó là **cận dưới** của thẻ:

| Tài khoản | thẻ "Hoàn thành tháng này" | hồ sơ tiếp nhận từ 01/08 và đã "Đã xử lý" |
|---|---|---|
| `admin` | **0** | 4 |
| `QA-AT-admin-super` | **0** | 4 |
| `QA-AT-mttq-phuong-thuc-phan` | **0** | 3 |
| `QA-AT-hdnd-tinh` | **0** | 1 |

Hồ sơ cụ thể: `KN-20260812-E96541F5` (mã tra cứu `TC-20260812-18AD0CF775`) — *Ngày tiếp nhận*
**12/08/2026**, *Trạng thái* **Đã xử lý**, *Giai đoạn* **Công khai kết quả**, mọi mốc thời gian trên
trang chi tiết đều là **12/08/2026** (10:15 · 10:16 · 10:27). Không có tháng nào khác để nó rơi vào.

**Chưa xác định được nguyên nhân** — thẻ có thể đọc sai mốc thời gian (dùng trường chưa được ghi),
hoặc đếm theo trạng thái khác `PUBLIC_DONE`. Cần dev xác nhận công thức (`Q-MTTQ-56`): hệ thống
**không hiển thị mốc "hoàn thành" ở bất kỳ đâu** nên đội test chỉ chặn được cận dưới, không dựng
lại được con số đúng.

**Case:** `TQ-01.2`.

---

### L-17 · Danh mục Trạng thái nhiễm 139/147 mục rác, đổ thẳng ra bộ lọc của 2 màn

**Đo 2026-08-13.** `/admin/Catalog/StatusConfigs` có **147 mục**, trong khi quy trình chỉ dùng **8**
(`NEW` `CLASSIFIED_MTTQ` `CLASSIFIED_HDND` `ASSIGNED_UBND` `IN_PROGRESS` `PUBLIC_DONE` `CANCELLED`
`CENTRAL_FOLLOWING`). Phần dư là chuỗi dò của công cụ quét, đã được **lưu thành bản ghi danh mục**:

| Mã trạng thái | Nhãn công khai | Nhãn nội bộ | Màu | Trạng thái |
|---|---|---|---|---|
| `!(()&&!\|*\|*\|` | `1` | `1` | `1` | Đang dùng |
| `"+response.write(9004987*9620313)+"` | `1` | `1` | `1` | Đang dùng |
| `${@print(md5(31337))}` | `1` | `1` | `1` | Đang dùng |
| `../../../../../../../../../../../../../../etc/passwd` | `1` | `1` | `1` | Đang dùng |

**Hậu quả nhìn thấy:** bộ lọc `Trạng thái` của **cả `/admin/Home` lẫn `/admin/Petitions`** hiện
**115 option** — 8 thật + **107 rác**, và mọi option rác đều hiển thị nhãn `1`. Đo trên **18/18 tài
khoản**, số option **không phụ thuộc vai trò**. Lọc theo bất kỳ option rác nào đều trả **0 hồ sơ**
(đã thử cả `includeDeleted=true`) — chúng chỉ làm hỏng dropdown, không gắn với hồ sơ nào.

**Cùng nguồn với "Quan sát về dữ liệu UAT"** ở `../../phanquyen/ket-qua/BUG-LIST.md` — cùng bộ
payload, cùng dấu vết công cụ quét đã tạo ra 3.189 hồ sơ ngày 12/8. Khác nhau ở chỗ: hồ sơ rác chỉ
là dữ liệu nghiệp vụ, còn 139 mục này nằm trong **danh mục cấu hình** và hiện ra trên UI của mọi
người dùng.

**Đã kiểm — KHÔNG phải XSS đang hoạt động:** các payload được render **đã escape** (`!(()&amp;&amp;…`)
ở cả ô `<option value>` lẫn ô bảng danh mục. Chỉ kiểm trang 1/15 và dropdown, **chưa quét đủ 147 mục**.
Đội test **không** chạy lane `security` trong lượt này (chưa được gọi tên) nên đây là **quan sát**,
không phải kết luận bảo mật.

**Đáng chú ý:** ô `Màu` được đổ thẳng vào thuộc tính style — `style="background:1"` — không qua kiểm
giá trị. Đã ghi thành TC đề xuất `TQ-01.10`.

**Cần chốt (`Q-MTTQ-57`):** ai được thêm trạng thái, và có được xoá sạch 139 mục rác trên UAT không.
**Đội test không tự xoá** — đây là danh mục cấu hình của hệ thống, không phải dữ liệu `QA-AUTOTEST`
do đội tạo ra.

**Case:** `TQ-01.3`.
