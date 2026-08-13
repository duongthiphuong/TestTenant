# Lỗi còn tồn tại — MTTQ Cao Bằng

Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT)
Kiểm lần cuối: **2026-08-13**

| Nhóm | Script | Kết quả |
|---|---|---|
| `PQ` — phân quyền | `MTTQ/phanquyen/script/` | `RESULT.md` (cùng thư mục) |
| `TQ` · `INT` · `RPT` | `MTTQ/qa/engine/` | `MTTQ/results/caobang/RESULT.md` |

**13 lỗi đã xác minh còn** — trong đó **10 cần sửa đợt này**, **3 tạm hoãn** (tầng API) ·
**3 câu hỏi chờ khách** (mục E) **+ 4 câu hỏi mới của nhóm TQ** (`Q-MTTQ-55`…`58`, xem
`MTTQ/testcase/CASE-LIST-pub-int-rpt.md` Phụ lục C) · **2 hạng mục chưa đo được**

Hai lượt kiểm cuối đều chạy **đủ bộ**, không chạy lẻ:
`PQ` **21/21** (`PASS 15 · FAIL 4 · BLOCKED 2`) · `TQ+INT` **9/9** (`PASS 2 · FAIL 5 · BLOCKED 2`).
Chạy lẻ trả lời được "lỗi này hết chưa" nhưng không trả lời được "fix có làm hỏng chỗ khác không".

> **Mới 2026-08-13 — `L-15` `L-16` `L-17`:** ba lỗi đúng đắn số liệu trên màn **Tổng quan**
> (`/admin/Home`, menu gọi là "Quản trị"), phát hiện khi quét **toàn bộ 18 tài khoản**.
> `L-15` **vô hình nếu chỉ chạy `admin`** — xem phần "Vì sao chưa ai phát hiện" trong mục đó.

> ### ✅ 2026-08-13 — `L-10` ĐÃ VÁ, đã xoá khỏi danh sách
>
> Đo trên **9 hồ sơ**, gồm **4 hồ sơ GỐC của chính bảng đo 11/8** (`84FE608F`, `6386E0B7`,
> `665A1052`, `25CE1151` — hai trong số đó trước ghi *"KHÔNG có toggle"* ở cả luật B lẫn C) cộng
> 5 hồ sơ tạo mới phủ 4 trạng thái × 2 cấp × 6 đơn vị giữ. **Luật B đạt 8/8 · luật C đạt 9/9.**
> Chi tiết bảng đo nằm trong `RESULT.md`. Vi phạm còn lại thuộc **luật A** và đã tách thành `L-13`.

> ### ⚠ 2026-08-13 — Đính chính: "UAT sập ngày 12/8" là CHẨN ĐOÁN SAI
>
> Bản trước ghi *"UAT không ổn định 04:00–04:40 ngày 12/8, `/admin/Petitions` trả `200` nhưng
> không còn hồ sơ nào, ô Tổng hồ sơ hiện `—`"* và vì thế đã **treo `BLOCKED` cho cả lượt đo**.
> **Môi trường không sập.** Màn danh sách đã chuyển sang **render bằng JS**: HTML server trả về
> `<tbody id="cvPetitionListBody"></tbody>` rỗng và ô đếm là placeholder `—`, còn dữ liệu do
> trang tự gọi `/api/app/petition` rồi đổ vào. Mở bằng trình duyệt thật ngày 13/8 thấy đủ
> **3.841 hồ sơ**.
>
> Thứ hỏng là **phép đo của chúng ta**: `lib/dom.js · danhSach()` regex trên HTML server nên trả
> `tong=NaN`, `ids=[]` cho **mọi** tài khoản — kể cả `admin`. Đây đúng cái bẫy `README §Bẫy đã sập
> hai lần` mô tả ở `INT-05.2`, lần này sập ở màn danh sách. Đã sửa sang đọc API 13/8.
>
> **Bài học:** phép đo trả về "không thấy gì" phải bị nghi ngờ trước, không được đọc thành
> "sản phẩm hỏng". Cách rẻ nhất để phân biệt: mở đúng trang đó bằng trình duyệt thật.

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã được vá thì xoá khỏi đây, không giữ lại lịch sử —
> muốn tra dấu vết thì xem `git log` của chính file này.

**Bảng tra nhanh**

| # | Lỗi | Mức | Sửa ở đâu | Case |
|---|---|---|---|---|
| L-15 | Màn Tổng quan: thẻ KPI + 2 biểu đồ đếm phạm vi rộng hơn bảng ngay dưới nó | Cao | Backend | `TQ-01.1` `TQ-01.5` `TQ-01.6` |
| L-13 | Vai trò VIEWER ghi được trên hồ sơ do chính đơn vị mình đang giữ | Cao | Backend | `PQ-06.10` |
| L-16 | Thẻ "Hoàn thành tháng này" luôn bằng 0 | Trung bình | Backend | `TQ-01.2` |
| L-17 | Danh mục Trạng thái nhiễm 139/147 mục rác, đổ ra bộ lọc của 2 màn | Trung bình | Dữ liệu + Backend | `TQ-01.3` |
| L-01 | `ADMIN_SUPER` không hủy được hồ sơ | Cao | Màn Vai trò | `PQ-01.2` |
| L-14 | MTTQ cấp xã chỉ tạo được hồ sơ cho đúng địa bàn của mình | Trung bình | Backend | — |
| L-11 | "Tiếp nhận" trả `200` nhưng trạng thái không đổi | Trung bình | Backend | — |
| L-12 | Quyền "Công khai hồ sơ" không chi phối gì | Trung bình | Màn Vai trò | `PQ-06.10` |
| L-03 | Hai vai trò VIEWER khác phạm vi | Trung bình | Chốt nghiệp vụ | `PQ-03.4` |
| L-04 | Bộ lọc "Đơn vị xử lý" lộ toàn bộ 186 đơn vị | Thấp | Backend | `PQ-03.2` |
| ⏸ L-09 | Giao đơn vị phối hợp quá hạn bị từ chối im lặng | Trung bình | Backend | — |
| ⏸ L-05 | API từ chối bằng `200` thay vì `403` | Trung bình | Backend | — |
| ⏸ L-06 | Một API trả mảng thuần thay vì `{items, totalCount}` | Thấp | Backend | — |

**⏸ = tạm hoãn theo yêu cầu 2026-08-12** — ba lỗi tầng API, **không sửa đợt này**. Vẫn giữ trong
danh sách vì chưa được vá; xoá khỏi đây chỉ dành cho lỗi đã fix và đã verify.

---

## Quan sát về dữ liệu UAT — cần chủ dự án xác nhận (không phải lỗi sản phẩm)

Tổng hồ sơ nhảy **657 → 3.841** giữa 12/8 và 13/8. Trong **3.189 hồ sơ tạo ngày 12/8**, chỉ **7**
mang tiền tố `QA-AUTOTEST` của đội QA. Phần còn lại có dấu hiệu của một lượt nạp/quét tự động:

| Tiêu đề lặp | Số bản ghi |
|---|---|
| `555` | 2.449 |
| `../../../../../../../../../../` | 28 |
| `*1` | 26 |
| `;assert(base64_decode('cHJpbnQ…` | 9 |

Hàng nghìn bản ghi mang **cùng một dấu thời gian tới từng giây**. Các chuỗi trên là payload dò
đường dẫn và chèn mã quen thuộc của công cụ quét tự động.

**Chưa kết luận gì** — có thể là dev thử chức năng *Import từ Excel*, có thể là một lượt quét bảo
mật của bên khác. Hệ thống **lưu chúng như văn bản thuần**, chưa quan sát thấy dấu hiệu bị thực
thi. Cần hỏi: **ai tạo, có được phép không, và có dọn không** — 83% dữ liệu hiện tại của UAT là
rác thì mọi phép đo trên số lượng hồ sơ về sau đều lệch.

---

## A. Mức CAO

### L-15 · Màn Tổng quan: thẻ KPI và biểu đồ đếm phạm vi rộng hơn bảng ngay dưới nó

**Đo 2026-08-13**, lượt quét **toàn bộ 18 tài khoản** mở được `/admin/Home` (`qa/engine/cases-tq.js`).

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

### L-13 · Vai trò VIEWER có đủ quyền ghi trên hồ sơ do chính đơn vị mình đang giữ

**Luật:** `R-10` — `VIEWER_TINH` và `VIEWER_DON_VI` là vai trò **chỉ xem**.

**Thực tế — đo lại 2026-08-13 trong lượt ĐỦ BỘ, trên hồ sơ tạo mới, có đối chứng.**
`QA-AT-viewer-tinh` (vai trò `VIEWER_TINH`, thuộc *Ủy ban MTTQ Việt Nam tỉnh Cao Bằng*):

| Hồ sơ | Trạng thái | Đơn vị đang giữ | `viewer-tinh` đọc được gì |
|---|---|---|---|
| `KN-20260813-0C616299` | Mới tiếp nhận | **MTTQ tỉnh** — *đơn vị của chính viewer* | **tiến-độ · CÔNG-KHAI · HỦY · giao-PH · CHUYỂN-QT** |
| `KN-20260810-6386E0B7` | MTTQ đã phân loại | HĐND tỉnh | chỉ đọc |
| 7 hồ sơ cấp xã còn lại | nhiều trạng thái | các đơn vị xã/phường | **không mở được** |

Hai hàng dưới là **đối chứng nằm ngay trong cùng một tài khoản**: đổi đúng một biến — đơn vị đang
giữ — thì quyền ghi biến mất hoàn toàn. Điều kiện cấp quyền là **đơn vị đang giữ**, **vai trò bị bỏ
qua sạch**. Trong lượt đủ bộ, đây là **vi phạm duy nhất còn lại** của `PQ-06.10` (luật A).

**Vì sao mức Cao:** `VIEWER` cấp cho người chỉ theo dõi. Trong tình trạng này họ **hủy được hồ sơ
của công dân** và **công khai** hồ sơ lên cổng công khai thật.

**Bằng chứng đo bằng handler**, không phải bằng nút nhìn thấy (`lib/dom.js` · `khaNangGhi()` —
ghi chú trong file đó đã kiểm chứng bằng trình duyệt 2026-08-11: vắng handler ⇒ vắng control).
**Không bấm thử** — bấm *Hủy* trên hồ sơ thật là thao tác phá dữ liệu.

**Chưa đo được — `VIEWER_DON_VI`:** `QA-AT-viewer-dv` thuộc *UBND Xã Đình Phong*, đơn vị đó không
giữ hồ sơ nào trong tập quan sát nên tài khoản không mở được hồ sơ nào ⇒ `BLOCKED`. **Không** suy
ra từ `VIEWER_TINH`.

**Nhiều khả năng là hồi quy do bản vá `L-10` — nay đã có cơ sở, vẫn chưa phải bằng chứng trực tiếp.**
Lượt 11/8 luật A đạt sạch. Bản vá `L-10` chuyển điều kiện hiện toggle **từ trạng thái hồ sơ sang
"đơn vị nào đang giữ"** — chính là cái cổng mà `L-13` cho thấy đang bỏ qua vai trò. Lượt 13/8 xác
nhận điều đó theo cả hai chiều: luật B/C (theo đơn vị) nay **đạt sạch**, còn luật A (theo vai trò)
**hỏng đúng một chỗ**. Hai hiện tượng cùng một nguyên nhân: cổng chỉ xét đơn vị. Chưa chứng minh
được ở mức mã nguồn vì dữ liệu thô lượt 11/8 nằm trong `script/results/` (đã `.gitignore`).

**Hướng sửa:** giữ điều kiện "đơn vị đang giữ", nhưng **AND thêm điều kiện vai trò có quyền ghi**.
Sửa một mình điều kiện đơn vị sẽ làm `L-10` tái phát.

**Case:** `PQ-06.10` — luật A của case này bắt được đúng lỗi, không cần sửa case.
`PQ-03.4` chỉ chấm VIEWER ở mức danh sách nên không phủ được tình huống này.

---

### L-01 · `ADMIN_SUPER` không hủy được hồ sơ

**Luật:** `R-06` — super admin thao tác được **mọi** hành động nghiệp vụ trên **mọi** hồ sơ.

**Thực tế:** vai trò `ADMIN_SUPER` **không** được tick 3 quyền — *Hủy hồ sơ* · *Công khai hồ sơ* ·
*Chuyển quy trình*. Kiểm UI có đối chứng, cùng hồ sơ `KN-20260811-3FA1374F`:

| Điều khiển | `admin` (đủ 3 quyền) | `QA-AT-admin-super` (thiếu 3) | Kết luận |
|---|---|---|---|
| Nút **Hủy tiếp nhận** | hiện | **không hiện** | **LỖI** — quyền được thực thi, nên super admin thật sự không hủy được |
| Nút **Chuyển quy trình** | không hiện | không hiện | bước này không có nút — **chưa đo được** |
| Toggle **Công khai hồ sơ** | hiện | hiện | quyền **không** được thực thi → tách thành `L-12` |

**Sửa:** tick quyền *Hủy hồ sơ* cho `ADMIN_SUPER` ở màn Vai trò.
Tick quyền *Công khai hồ sơ* thì **vô tác dụng** — xem `L-12`.

> **Đính chính.** Bản trước ghi *"nút vẫn hiện, bấm không có gì xảy ra"* — **sai**. Nút *Hủy tiếp nhận*
> được ẩn **đúng** theo quyền. Câu đó viết theo suy đoán từ ma trận quyền, chưa mở trình duyệt kiểm.

**Case:** `PQ-01.2` (ma trận quyền). Phần UI kiểm thủ công, chưa có case tự động.

> **Xác nhận lại 2026-08-13 (lượt đủ bộ):** `PQ-01.2` vẫn `FAIL` — `ADMIN_SUPER` thiếu **cả 3/3**
> quyền. Chưa được vá.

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

**Cùng nguồn với "Quan sát về dữ liệu UAT" ở đầu file này** — cùng bộ payload, cùng dấu vết công cụ
quét đã tạo ra 3.189 hồ sơ ngày 12/8. Khác nhau ở chỗ: hồ sơ rác chỉ là dữ liệu nghiệp vụ, còn 139
mục này nằm trong **danh mục cấu hình** và hiện ra trên UI của mọi người dùng.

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

---

### L-14 · MTTQ cấp xã chỉ tạo được hồ sơ cho đúng địa bàn của chính mình

**Luật:** `R-14` (chốt 2026-08-12) — đơn vị tạo **không** bị giới hạn bởi cấp lẫn địa bàn: MTTQ tỉnh
tạo được hồ sơ cấp xã và ngược lại, và **MTTQ xã này tạo được hồ sơ cho xã/phường khác**.

**Đo 2026-08-12 07:07 — đọc hai ô select của `/admin/Petitions/CreateManual`:**

| Tài khoản | `Input.HandlingLevel` | `Input.AreaWardId` |
|---|---|---|
| `admin` | `TINH` · `XA` | **56** xã/phường |
| `QA-AT-mttq-tinh` | `TINH` · `XA` | **56** xã/phường |
| `QA-AT-mttq-phuong-thuc-phan` | `TINH` · `XA` | **1** — chỉ *Phường Thục Phán* |
| `QA-AT-mttq-xa-a` | `TINH` · `XA` | **1** — chỉ *Xã Đình Phong* |
| `QA-AT-hdnd-tinh` | *không vào được form* | — *(đúng `R-11`)* |

**Phần ĐẠT:** ô **cấp** đúng cả hai chiều — tài khoản xã chọn được `TINH`, tài khoản tỉnh chọn được
`XA`. Không có vi phạm ở đây.

**Phần SAI:** ô **địa bàn** của tài khoản cấp xã chỉ có **đúng một** lựa chọn là xã của chính nó ⇒
không tạo chéo cho xã khác được, trái `R-14`.

**Đã loại trừ khả năng đo nhầm:** thẻ `<select name="Input.AreaWardId">` được **server render sẵn**
đủ option — 56 với tài khoản tỉnh, 1 với tài khoản xã, trên **cùng một trang**. Trong HTML không có
URL nào nạp địa bàn động, nên đây **không** phải danh sách do JS lọc lại theo cấp. Tài khoản tỉnh
chính là **đối chứng**: cùng ô đó chứa được 56 option.

**Mức Trung bình, không phải Cao** — vì có đường vòng: nhờ MTTQ tỉnh tạo hộ. Nếu nghiệp vụ thực tế
cần xã tạo chéo thường xuyên thì nâng lên Cao.

**Chưa chứng minh được ở mức ghi:** đây là đo **form**, theo luật chấm số 5 (`nghiep-vu.md` §4)
*thấy nút ≠ bấm được*. Chưa thử POST thẳng một `AreaWardId` của xã khác để xem backend có chặn
không — thao tác ghi trên UAT có dữ liệu công dân thật, phải chạy có kiểm soát.

**Case:** chưa có. `PQ-01.6` chỉ chấm *ai* được tạo, không chấm *tạo được cho cấp/địa bàn nào*.

---

### L-11 · "Tiếp nhận" (`StartAssignment`) trả `200` nhưng trạng thái không đổi

Gọi `?handler=StartAssignment` trên `KN-20260811-3FA1374F` → `200`, không báo lỗi, trạng thái vẫn
nguyên *"Mới tiếp nhận"*.

**Ảnh hưởng kép:** người dùng tưởng đã tiếp nhận; và không dựng được hồ sơ ở trạng thái sau tiếp nhận,
nên 2 case đang `BLOCKED` (mục D).

**Xác minh lại 2026-08-12 trên hồ sơ SẠCH — tái hiện, và nặng hơn bản ghi cũ.**

| | |
|---|---|
| Hồ sơ | `KN-20260812-D67D5CE0` — vừa tạo, `Mới tiếp nhận`, cấp xã |
| Ai bấm | `QA-AT-mttq-phuong-thuc-phan` — **đúng đơn vị đang giữ** |
| Kết quả | `200` · redirect **sạch** về `/admin/Petitions/Detail/{id}` = dấu hiệu **thành công** theo luật chấm 5 |
| Trạng thái sau | **`Mới tiếp nhận`** — không đổi |
| Mốc lịch sử | **0** — không ghi mốc nào |
| Nút *Tiếp nhận* | **BIẾN MẤT** khỏi trang sau khi bấm |

Nút biến mất là phần **mới**, chưa có trong bản ghi trước: người dùng không bấm lại được, hồ sơ kẹt
vĩnh viễn ở `Mới tiếp nhận`.

> **Tái hiện lần thứ ba — 2026-08-13, hồ sơ `KN-20260813-186AB5A4` tạo mới hoàn toàn trong ngày.**
> Bấm bởi `QA-AT-mttq-phuong-thuc-phan` (đúng đơn vị đang giữ). Đọc trọn form trước khi gửi: đúng
> hai trường `AssignmentId` + `__RequestVerificationToken`, gửi đủ cả hai.
>
> | | Trước | Sau |
> |---|---|---|
> | Trạng thái | `Mới tiếp nhận` | `Mới tiếp nhận` — **không đổi** |
> | Mốc lịch sử | 0 | **0** — không ghi mốc nào |
> | Nút *Tiếp nhận* | có | **biến mất** |
>
> Response `200`, redirect **sạch** về `/admin/Petitions/Detail/{id}` (không còn `?handler=`) —
> theo luật chấm 5 đó là **dấu hiệu thành công**, nên người dùng không có cách nào biết là hỏng.
>
> **Đây là lỗi chặn:** nó giữ `PQ-06.8` ở `BLOCKED` suốt ba lượt chạy, vì không dựng nổi hồ sơ ở
> trạng thái sau-tiếp-nhận. Vá `L-11` sẽ mở khoá luôn case đó.

**Đã loại trừ "gửi thiếu trường".** Đọc trọn thẻ `<form>` trên hồ sơ chưa đụng tới: nó chỉ chứa
`AssignmentId` + `__RequestVerificationToken` — đúng hai trường tôi đã gửi. Nhãn nút đọc được nguyên
văn là **"Tiếp nhận"** (icon `fa-handshake`), nên đây đúng là nút Tiếp nhận chứ không phải nút cập
nhật tiến độ.

---

### ⏸ L-09 · `AddCoordinator` từ chối **im lặng** khi hạn vượt hạn xử lý của bước

> **Tạm hoãn 2026-08-12** — lỗi tầng API, không sửa đợt này. Người dùng trên trình duyệt gần như
> không gặp vì ô chọn ngày đã chặn sẵn ở client.

**Tái hiện — có đối chứng.** Cùng hồ sơ `KN-20260810-6386E0B7` ở bước *"Phân loại tại HĐND tỉnh"*,
cùng đơn vị *Sở Giáo dục và Đào tạo*, **chỉ khác ngày**:

| | `CoordinatorDueAt` | Kết quả |
|---|---|---|
| A | `2026-12-31` (vượt `max=2026-08-13`) | `200` · **không giao gì** · không báo lỗi |
| B | `2026-08-13` (bằng `max`) | `200` · ✓ giao thành công |

Trên trình duyệt, thuộc tính `max` của ô ngày chặn từ phía client nên người dùng ít gặp; lộ ra khi gọi API.

**Chạy lại:**
```bash
MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --code=<mã> --assign=<tk> --due=2026-12-31
MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --code=<mã> --assign=<tk>   # đối chứng
```

> **Bẫy khi tái hiện:** lần đầu thử trên hồ sơ ở bước *"Tiếp nhận và phân loại tại MTTQ tỉnh"* — cả hai
> lần đều thất bại nên tưởng đã tái hiện được. Thực ra **bước đó không cho giao phối hợp**, không liên
> quan gì tới ngày. **Luôn chạy đối chứng** trước khi quy nguyên nhân.

---

### L-12 · Quyền "Công khai hồ sơ" không chi phối gì

**Ai được tick quyền này:** chỉ `HDND_TINH`, `HDND_XA_PHUONG`, `admin`.
**Không** được tick: `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `UBND_TINH`, `UBND_XA_PHUONG`, `ADMIN_SUPER`.

**Nhưng thực tế công khai được hay không do *đơn vị đang giữ hồ sơ* quyết định, không do quyền:**

- `QA-AT-ubnd-phuong-thuc-phan` (`UBND_XA_PHUONG`, **không** có quyền) vẫn có toggle bật được trên
  2 hồ sơ nó đang giữ.
- `QA-AT-admin-super` (**không** có quyền) bấm và **công khai thành công** — kiểm trực tiếp trên UAT
  ngày 2026-08-11, đã tắt lại ngay.

**Vì sao là lỗi:** hành vi **đúng nghiệp vụ** (theo luật A/B/C ở `L-10`), nhưng màn Vai trò bày ra một
ô tick **không điều khiển gì**. Người quản trị bỏ tick sẽ tin là đã chặn được việc công khai — thực tế
không chặn gì.

**Hướng xử lý:** hoặc thực thi đúng quyền, hoặc **gỡ khỏi màn Vai trò** và ghi rõ luật là
"đơn vị đang giữ hồ sơ + super admin". Cùng loại với `H-02`.

**Đối chiếu:** quyền *Hủy hồ sơ* thì **được thực thi đúng** (xem `L-01`) — nên không phải mọi quyền
đều bị bỏ qua, chỉ quyền này.

---

### L-03 · Hai vai trò VIEWER khác phạm vi

**Luật:** `R-10` — `VIEWER_TINH` và `VIEWER_DON_VI` **như nhau**, cùng quyền cùng phạm vi.

**Thực tế — đo lại 2026-08-13 qua API danh sách:** `VIEWER_TINH` thấy **508 hồ sơ**,
`VIEWER_DON_VI` thấy **0**. Nếu hai vai trò như nhau thì một trong hai **thừa**; nếu khác nhau thì
`R-10` cần sửa.

> **Số cũ ghi "4 hồ sơ" là do phép đo mù**, không phải hệ thống đổi — xem hộp đính chính ở đầu file.
> Chênh lệch thật lớn hơn nhiều so với bản ghi trước: 508 so với 0, không phải 4 so với 0.

**Đúng phần nào:** cả hai đều **không** có nút ghi *trên màn danh sách*. Nhưng xem `L-13` — trên
**trang chi tiết** thì `VIEWER_TINH` lại có đủ quyền ghi khi đơn vị của nó đang giữ hồ sơ.

**Case:** `PQ-03.4` (FAIL, lượt đủ bộ 13/8)

---

### ⏸ L-05 · API từ chối bằng `200` + HTML thay vì `401`/`403`

> **Tạm hoãn 2026-08-12** — lỗi tầng API, không sửa đợt này. Thao tác **vẫn bị chặn đúng**, chỉ mã
> trạng thái trả về là sai.

**Tái hiện:** đăng nhập vai trò không có quyền quản lý danh tính → `POST /api/identity/users`.

**Thực tế:** trả **`200`** kèm HTML trang AccessDenied. Thao tác **có** bị chặn đúng, nhưng mã trạng
thái nói ngược lại. Dấu hiệu phân biệt: response **không có trường `id`**, URL cuối là
`/admin/Account/AccessDenied?ReturnUrl=…`.

**Ảnh hưởng:** client REST chỉ kiểm status code sẽ hiểu nhầm là **đã tạo thành công**.

---

## C. Mức THẤP

### L-04 · Bộ lọc "Đơn vị xử lý" lộ toàn bộ cơ cấu tổ chức

Tài khoản cấp xã (thấy 0 hồ sơ) → `/admin/Petitions` → "Bộ lọc hồ sơ" → dropdown "Đơn vị xử lý"
liệt kê **186 đơn vị**, khớp `totalCount` của `/api/identity/organization-units`. Không lọc theo phạm vi.

Không rò rỉ hồ sơ, chỉ lộ cơ cấu tổ chức. **Case:** `PQ-03.2`

---

### ⏸ L-06 · `GET /api/identity/users/{id}/organization-units` trả mảng thuần

> **Tạm hoãn 2026-08-12** — lỗi tầng API, không sửa đợt này. Không ảnh hưởng người dùng cuối.

**Mong đợi:** `{ "items": [...], "totalCount": n }` như các endpoint danh sách khác.
**Thực tế:** trả mảng JSON thuần. Client viết theo mẫu chung đọc `.items` sẽ nhận `undefined` — lỗi im lặng.

---

## D. Chưa đo được — cần fixture ở đúng trạng thái

| Case | Thiếu gì | Vướng ở đâu |
|---|---|---|
| `PQ-06.8` | hồ sơ đã **tiếp nhận** để kiểm đủ nút Hủy · Giao phối hợp · Chuyển quy trình | chính `L-11` — bấm Tiếp nhận không ăn. Đã thử lại trên hồ sơ mới 13/8, vẫn hỏng ⇒ case này chỉ mở khoá được sau khi `L-11` được vá |
| `PQ-06.5` | khách chốt `B2_B5` *"Trình Trung ương"* có hợp lệ không | **case đã viết lại 13/8** theo `R-15`. Nay không còn FAIL oan; chuyển sang `BLOCKED` chờ câu trả lời `H-03` |

`BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

> **`PQ-06.5` đã sửa 2026-08-13.** Bản cũ chấm *"mọi đường tắt đều là lỗi"* nên FAIL oan sau khi
> khách chốt `R-15`. Bản mới chia ba: đi 1 bước → bình thường · nhảy bước mang nhãn *"Trả kết quả"*
> → hợp lệ theo `R-15` · nhảy bước mang **nhãn khác** → không có quy tắc nào phủ nên **không tự
> chấm**, trả `BLOCKED` kèm câu hỏi. Lượt 13/8: quan sát 11 chuyển bước, 4 cú nhảy *"Trả kết quả"*
> đều hợp lệ, đúng **một** cú nhảy ngoài quy tắc là `B2_B5`.

---

## E. Chờ khách chốt

| # | Câu hỏi | Vì sao cần |
|---|---|---|
| H-02 | Quyền **"Quản lý tệp đính kèm"** chi phối cái gì? Vai trò không được cấp vẫn tải file lên được | nếu không chi phối gì thì nên gỡ khỏi màn Vai trò. Cùng loại với `L-12` |
| H-03 | Nút **`B2_B5` "Trình Trung ương"** ở bước *Phân loại tại HĐND tỉnh* nhảy thẳng B2 → B5, bỏ qua B3 (UBND tỉnh) và B4. Có hợp lệ không? | `R-15` mới chỉ hợp thức hoá đúng nút *"Trả kết quả"*, không nói gì về nút này. Chưa chốt thì `PQ-06.5` phải nằm `BLOCKED` — không được suy diễn thành lỗi, cũng không được coi là hợp lệ |
| H-04 | **3.189 hồ sơ tạo ngày 12/8** (2.449 bản tiêu đề `555`, kèm payload dò đường dẫn và chèn mã) — ai tạo, có được phép, có dọn không? | 83% dữ liệu UAT hiện là rác ⇒ mọi phép đo theo số lượng hồ sơ về sau đều lệch. Chi tiết ở mục đầu file |

---

## F. Đã kiểm và ĐẠT

| Hạng mục | Bằng chứng |
|---|---|
| Cấu hình quy trình chỉ super admin | 18/18 tài khoản khác đều bị chặn (`PQ-05.7`) |
| Quản lý người dùng chỉ super admin | 18/18 bị chặn (`PQ-05.9`) |
| Trang Cài đặt hệ thống chỉ super admin | 18/18 bị chặn **và menu cũng không hiện** (`PQ-05.8`) |
| Không cho đăng ký tài khoản tự phục vụ | trang hiện *"Hệ thống hiện không cho phép tự đăng ký"* (`PQ-05.6`) |
| Tài khoản thiếu vai trò | fail-closed, chặn sạch (`PQ-04.3`) |
| Menu khớp quyền truy cập | (`PQ-05.12`) |
| Mọi vai trò nghiệp vụ cùng bộ màn | (`PQ-05.11`) |
| Chỉ MTTQ tạo được hồ sơ | HĐND · UBND · Sở/ngành đều bị chặn (`PQ-01.6`) |
| **Sở/ngành lập được báo cáo** — đã fix, verify 2026-08-12 | 3/3 tài khoản Sở có đủ 4 tab; ma trận `SO_NGANH_UBND_TINH` tick đủ *Lập/sinh · Gửi · Thu hồi*, khớp đối chứng `MTTQ_TINH` (`PQ-01.7`) |
| Cùng vai trò, khác đơn vị → hồ sơ không giao nhau | (`PQ-03.1`) |
| Sở/ngành xem được hồ sơ giao cho mình | (`PQ-03.5`) |
| ⚠ "Theo dõi" chỉ gom hồ sơ đã từng xử lý | 8/8 hồ sơ đều có mốc của đơn vị (`INT-03.3`) — **cần chạy lại**, xem ghi chú dưới |
| ⚠ Hai chế độ xem tách bạch | (`INT-03.2`) — **cần chạy lại**, xem ghi chú dưới |
| Đơn vị đã chuyển đi vẫn xem được | (`PQ-06.4`) |
| Đơn vị **chỉ theo dõi** không còn chức năng ghi nào | (`PQ-06.7`) |
| Đơn vị **phối hợp** chỉ cập nhật tiến độ, không công khai/hủy/chuyển quy trình | (`PQ-06.9`) |
| **Luật B + C của toggle công khai — `L-10` ĐÃ VÁ**, verify lượt đủ bộ 2026-08-13 | B đạt **8/8**, C đạt **9/9**, trên 9 hồ sơ gồm **4 hồ sơ gốc của bảng đo 11/8** × 4 trạng thái × 2 cấp × 6 đơn vị giữ (`PQ-06.10`) |
| Tra cứu bằng mã luôn ra · không lộ dữ liệu cá nhân · chưa công khai thì không lên trang công khai | (`INT-05.2`) |
| Endpoint đọc ma trận quyền được bảo vệ | (`PQ-05.5`) |

> ⚠ **Hai dòng `INT-03.2` / `INT-03.3` chưa đáng tin — phải chạy lại.** Chúng do bộ
> `MTTQ/qa/engine/` chấm, mà bộ đó dùng **bản sao riêng** của `lib/dom.js` — bản sao này **chưa
> được sửa** lỗi đo mù mô tả ở đầu file, nên `danhSach()` bên đó vẫn đọc HTML server và vẫn trả
> `tong=NaN`, `ids=[]` cho mọi tài khoản. Cả hai case đều kết luận dựa trên số hồ sơ đếm được.
>
> Lượt 13/8 **chỉ sửa bản trong `MTTQ/phanquyen/script/lib/`** (đúng phạm vi được giao). Việc còn
> lại: chuyển `qa/engine` sang dùng chung một bản `lib/`, rồi chạy lại nhóm `INT`. Đây chính là
> tình huống mà `script/README.md` cảnh báo — *một phép đo, một bản* — hai bản đã trôi khỏi nhau.
