# Luồng tiếp nhận hồ sơ — MTTQ Cao Bằng

Mô tả **hệ thống thật đang chạy**, không phải tài liệu thiết kế. Mọi con số, tên bước, mã hành động
trong file này đều **đọc trực tiếp từ UAT**; chỗ nào chưa đo được thì ghi rõ là chưa đo được.

| | |
|---|---|
| Môi trường | `https://ubmattran-caobang.ddns.net` (UAT — **có dữ liệu thật của công dân**) |
| Thời điểm đo | **2026-08-12, 04:00–04:55** |
| Cách đo | HTTP thuần bằng `../script/lib/client.js`, tài khoản `admin` + 19 tài khoản `QA-AT-*` · **chỉ đọc** |
| Tài liệu khách (`../../docs/`) | **không dùng làm nguồn** — mô tả luồng trước 2026-08-10, phần lớn đã lệch |

> ⚠️ **Cảnh báo về độ tin cậy.** Trong đúng khung giờ đo, hệ thống đang bị thay đổi: tổng hồ sơ
> 640 → 657, có hồ sơ tự đổi bước giữa hai lượt đo cách nhau 10 phút, và từ ~04:20 trang danh sách
> hồ sơ trả về rỗng. Cấu trúc luồng dưới đây (tên bước, mã chuyển bước) **ổn định qua các lượt đo**;
> phần *ai làm được gì* thì **phải đo lại khi hệ thống đứng yên**.

---

## 1. Ba đường hồ sơ vào hệ thống

| Đường vào | Ai dùng | Điểm vào | Đã xác minh |
|---|---|---|---|
| **Công dân tự gửi** | người dân, không cần đăng nhập | `GET/POST /gui-phan-anh` | ✓ trang trả `200`, form đọc được |
| **Cán bộ nhập tay** | chỉ vai trò **MTTQ** (`R-11`) | `/admin/Petitions/CreateManual` | ✓ form 19 trường, đọc được |
| **Nhập từ Excel** | (chưa đo) | nút *"Import từ Excel"* trên `/admin/Petitions` | ⬜ mới thấy nút, chưa mở |

Ngoài ra trên màn danh sách còn nút **"Xem hồ sơ đã xóa"** — tức hồ sơ xoá là **xoá mềm**. Chưa đo.

### 1.1 Form công dân gửi — `/gui-phan-anh`

Các trường đọc được từ HTML server:

```
anonymous · fullName · phone · email · address · areaWardId · level · content · files · captcha
```

Có ô **"Tôi muốn gửi ẩn danh"** (`anonymous`) và **captcha**. Trường `level` chính là thứ quyết định
hồ sơ đi quy trình xã hay quy trình tỉnh (xem §3).

### 1.2 Form cán bộ nhập tay — `/admin/Petitions/CreateManual`

19 trường, đọc bằng `node fixture-petitions.js --discover`:

| Nhóm | Trường | Kiểu | Mặc định |
|---|---|---|---|
| Người gửi | `Input.SenderFullName` · `SenderPhone` · `SenderEmail` · `SenderAddress` | text/email | rỗng |
| | `Input.IsAnonymous` | hidden | `false` |
| Tiếp nhận | `Input.ReceivedAt` | hidden | ngày hiện tại |
| | `Input.ReceptionSource` | select 5 lựa chọn | `TXCT` — *Tiếp xúc cử tri* |
| | `Input.SituationStatus` | select 3 lựa chọn | `NEW` — *Mới tiếp nhận* |
| Phân loại | `Input.CategoryId` | select **17 lĩnh vực** | `LV00 - Chưa phân loại` |
| Định tuyến | `Input.HandlingLevel` | select **2**: *Tỉnh* / *Xã – phường* | `XA` |
| | `Input.AreaWardId` | select **56 xã/phường** | `Phường Thục Phán` |
| Nội dung | `Input.Content` · `Proposal` · `ResultContent` · `SourceNote` · `InternalNote` | textarea | rỗng |
| Tệp | `Attachments` | file | — |
| Kỹ thuật | `forceCreate` | hidden | `0` |

> 🪤 **Hai bẫy kỹ thuật đã ghi ở `../script/README.md`:** form này là `multipart/form-data` (gửi
> `urlencoded` sẽ ra `400`), và nó trả lệnh xoá cookie antiforgery ở `path=/admin` nên cookie jar
> phải lưu theo cặp `(name, path)`.
>
> `forceCreate=0` gợi ý có **kiểm trùng** khi tạo (hệ thống có màn *"Cấu hình lọc trùng"*). Chưa đo
> cơ chế này hoạt động thế nào.

### 1.3 Hồ sơ sinh ra mang hai mã khác nhau

| Mã | Dạng | Dùng để |
|---|---|---|
| **Mã hồ sơ** | `KN-YYYYMMDD-XXXXXXXX` — vd `KN-20260812-BA4F48B4` | định danh nội bộ, hiện trong màn quản trị |
| **Mã tra cứu** | `TC-YYYYMMDD-XXXXXXXX` | cấp cho công dân, tra ở `/tra-cuu` |

Hai mã **không được nhầm nhau**: tra cứu bằng mã tra cứu **luôn ra hồ sơ**, kể cả hồ sơ chưa công
khai (`R-05`, khách chốt 2026-08-10). Cờ *"Công khai hồ sơ"* chỉ điều khiển việc hồ sơ có **hiện
trong danh sách trên trang công khai** hay không — xem §6.

---

## 2. Trạng thái hồ sơ — 6 giá trị quan sát được

Đây là các giá trị **thực tế thấy trên UAT ngày 12/8**, không phải danh mục đầy đủ của hệ thống
(hệ thống có màn *Danh mục → Trạng thái* riêng, chưa đọc).

| Trạng thái | Xuất hiện ở bước | Ý nghĩa quan sát được |
|---|---|---|
| `Mới tiếp nhận` | B1 | vừa vào hệ thống, chưa đơn vị nào xử lý |
| `MTTQ đã phân loại` | B2 | MTTQ đã chuyển đi |
| `HĐND đã phân loại` | B3 | HĐND đã chuyển đi |
| `Đang xử lý` | B4 | đơn vị chuyên môn đang thẩm định |
| `Theo dõi Trung ương` | B5 | đã trình lên Trung ương |
| `Đã xử lý` | B6 | đã có kết quả |

**Trạng thái đi kèm bước, không độc lập.** Cấu hình quy trình có ô *"Trạng thái hồ sơ"* cho từng
bước, thêm hai ô đổi trạng thái theo hành động:

- *"Trạng thái sau khi lưu phân loại"* — **chỉ áp dụng khi hồ sơ đang `Mới tiếp nhận`**
- *"Trạng thái sau khi hoàn thành"* — seed mặc định `PUBLIC_DONE — Đã xử lý`

---

## 3. Hai quy trình, chọn theo cấp xử lý

`Input.HandlingLevel` quyết định hồ sơ chạy quy trình nào:

| Giá trị | Quy trình | Số bước |
|---|---|---|
| `TINH` — *Tỉnh* | `QT_TINH` | **6 bước** (B1…B6) — đã đo đầy đủ |
| `XA` — *Xã / phường* | `QT_XA` | **4 bước** (B1…B4) — ⬜ chưa đo lại trong lượt này |

### 3.1 Ai được chọn cấp nào — `R-14`

**Luật khách chốt 2026-08-12 (`R-14`):** đơn vị tạo **không** bị giới hạn bởi **cấp** lẫn **địa bàn**
của hồ sơ. MTTQ tỉnh tạo được hồ sơ cấp xã/phường và ngược lại; **MTTQ xã này tạo được hồ sơ cho
xã/phường khác**.

**Đo 2026-08-12 07:07 — đọc thẳng hai ô select trên form `CreateManual`:**

| Tài khoản | `Input.HandlingLevel` | `Input.AreaWardId` |
|---|---|---|
| `admin` | `TINH` · `XA` | **56** xã/phường |
| `QA-AT-mttq-tinh` | `TINH` · `XA` | **56** xã/phường |
| `QA-AT-mttq-phuong-thuc-phan` | `TINH` · `XA` | **1** — đúng phường của mình |
| `QA-AT-mttq-xa-a` | `TINH` · `XA` | **1** — đúng xã của mình |
| `QA-AT-hdnd-tinh` | *không vào được form* | — (đúng `R-11`) |

- **Ô cấp: ĐẠT cả hai chiều** — tài khoản xã chọn được `TINH`, tài khoản tỉnh chọn được `XA`.
- **Ô địa bàn: SAI** — tài khoản cấp xã chỉ có **một** lựa chọn là xã của chính nó ⇒ không tạo chéo
  cho xã khác được, trái `R-14`. Đã ghi thành lỗi **`L-14`** trong `../ket-qua/BUG-LIST.md`.
  Không phải danh sách do JS lọc: thẻ `<select>` được server render sẵn, và tài khoản tỉnh trên
  **cùng trang đó** nhận đủ 56 option.

> ⚠️ **Đây là đo ở mức *form*, chưa phải bằng chứng tạo được thật.** Theo luật chấm số 5 của kho
> (`nghiep-vu.md` §4): *thấy nút ≠ bấm được*. Muốn kết luận `R-14` đạt thì phải **POST thật** rồi
> xem hồ sơ sinh ra có đúng cấp không — mà đó là thao tác ghi trên UAT có dữ liệu công dân thật,
> phải chạy có kiểm soát.

**Luồng xã `QT_XA` — đi trọn 4 bước ngày 2026-08-12** trên hồ sơ mới tạo `KN-20260812-BB822396`
(`fixture-advance.js --path=full`, trace lưu ở `script/results/workflow-trace-full-*.json`):

| Bước | Tên bước (Giai đoạn) | Đơn vị giữ | Trạng thái | Nút có ở bước đó |
|:--:|---|---|---|---|
| **B1** | Tiếp nhận và phân loại tại MTTQ xã/phường | Ủy ban MTTQ Việt Nam Phường Thục Phán | `Mới tiếp nhận` | `B1_B2` *Chuyển HĐND* · `B1_B4` *Trả kết quả* |
| **B2** | Phân loại tại HĐND xã/phường | HĐND Phường Thục Phán | `MTTQ đã phân loại` | `RETURN` · `B2_B3` *Chuyển UBND* · `B2_B4` *Trả kết quả* |
| **B3** | Tiếp nhận và xử lý tại UBND xã/phường | UBND Phường Thục Phán | `UBND tiếp nhận/giao xử lý` | `RETURN` · `B3_B4` *Trả kết quả* |
| **B4** | Công khai kết quả | UBND Phường Thục Phán | `Đang xử lý` | `RETURN` — hết đường tiến |

```
[B1] MTTQ xã ──B1_B2──► [B2] HĐND xã ──B2_B3──► [B3] UBND xã ──B3_B4──► [B4] Công khai kết quả
      │                        │                                              ▲
      └────── B1_B4 ───────────┴──────────── B2_B4 ───────────────────────────┘
              (bỏ 2 bước)                    (bỏ 1 bước)
```

**Đường tắt của luồng xã đã xác minh:** `B1_B4` bỏ qua **2 bước** (HĐND + UBND), `B2_B4` bỏ **1 bước**.
Khớp với ghi nhận trong `H-01` — vẫn đang chờ khách trả lời quy chế có cho phép không.

**Chuyển quy trình (Move) sang luồng tỉnh** — mã đọc được ở mỗi bước, riêng B4 thì không có:

| Ở bước | Mã chuyển quy trình |
|---|---|
| B1 | `XA_B1_TO_TINH_B1` |
| B2 | `XA_B2_TO_TINH_B2` |
| B3 | `XA_B3_TO_TINH_B3` |
| B4 | *(không có)* |

**Hai điều đáng chú ý từ trace:**

1. **`Đã xử lý` không đến từ việc tới bước cuối.** Hồ sơ đứng ở B4 *Công khai kết quả* mà trạng thái
   vẫn là `Đang xử lý` — trạng thái `Đã xử lý` chỉ đến khi **lưu kết quả / hoàn thành** (xem §5).
2. **Cờ công khai không tự bật theo bước.** Suốt cả 4 bước hồ sơ giữ `Không công khai` và **không**
   lên trang công khai; nhưng **tra cứu bằng mã luôn ra** ở mọi bước — đúng `R-05`.

Trạng thái `UBND tiếp nhận/giao xử lý` là giá trị thứ **7**, bổ sung cho 6 giá trị liệt kê ở §2.
>
> Trang `/admin/WorkflowConfig/Edit/{mã}` **không đọc được bằng HTTP** — nó render danh sách bước
> bằng JS, HTML server chỉ có khung form rỗng ("Đang tải bước…"). Muốn đọc cấu hình gốc phải dùng
> browser. Bản đồ dưới đây vì vậy dựng từ **trang chi tiết hồ sơ**, nơi mã chuyển bước nằm thật
> trong `data-action-code`.

---

## 4. Luồng tỉnh `QT_TINH` — bản đồ bước

### 4.1 Sáu bước

| Bước | Tên bước (Giai đoạn) | Đơn vị giữ hồ sơ | Trạng thái tại bước |
|:--:|---|---|---|
| **B1** | Tiếp nhận và phân loại tại MTTQ tỉnh | Ủy ban MTTQ Việt Nam tỉnh Cao Bằng | `Mới tiếp nhận` |
| **B2** | Phân loại tại HĐND tỉnh | HĐND tỉnh Cao Bằng | `MTTQ đã phân loại` |
| **B3** | Tiếp nhận và giao xử lý tại UBND tỉnh | UBND tỉnh Cao Bằng | `HĐND đã phân loại` |
| **B4** | Thẩm định, xử lý, gửi kết quả | Sở/ngành *(vd Sở Nội vụ, Sở Xây dựng)* | `Đang xử lý` |
| **B5** | Chuyển Trung ương | HĐND tỉnh Cao Bằng | `Theo dõi Trung ương` |
| **B6** | Công khai kết quả | đơn vị chốt kết quả | `Đã xử lý` |

### 4.2 Các nút chuyển bước quan sát được

```
                    ┌──────────────────── B1_B6 "Trả kết quả" (bỏ qua 4 bước) ─────────────────┐
                    │                                                                          │
                    │        ┌─────────── B2_B6 "Trả kết quả" (bỏ qua 3 bước) ────────────────┤
                    │        │                                                                 │
                    │        │                    ┌── B2_B5 ──┐                                │
                    │        │                    │           ▼                                ▼
  [B1] MTTQ tỉnh ───┴─ B1_B2 ┴─► [B2] HĐND tỉnh ──┴─ B2_B3 ─► [B3] UBND tỉnh   [B5] TW ─ B5_B6 ─► [B6] Công khai
   Mới tiếp nhận            "Chuyển     MTTQ đã phân loại   "Chuyển   HĐND đã phân loại       ▲      Đã xử lý
                          HĐND tỉnh"                       UBND tỉnh"                         │
                                                                  │                           │
                                                            (B3_B4 chưa quan sát được)        │
                                                                  ▼                           │
                                                     [B4] Thẩm định, xử lý ─── B4_B6 ─────────┘
                                                          Đang xử lý          "Trả kết quả"

  Mọi bước từ B2 trở đi còn nút RETURN = "Chuyển về bước trước".
```

Bảng mã đầy đủ, kèm nhãn nút đúng như hệ thống hiển thị:

| Mã | Nhãn nút | Từ → đến | Bằng chứng (hồ sơ) |
|---|---|---|---|
| `B1_B2` | Chuyển HĐND tỉnh | B1 → B2 | `KN-20260811-661B4B35` |
| `B1_B6` | **Trả kết quả** | B1 → B6 — **bỏ qua 4 bước** | `KN-20260811-661B4B35` |
| `B2_B3` | Chuyển UBND tỉnh | B2 → B3 | `KN-20260811-3FA1374F` |
| `B2_B5` | Trình Trung ương | B2 → B5 | `KN-20260811-3FA1374F` |
| `B2_B6` | **Trả kết quả** | B2 → B6 — **bỏ qua 3 bước** | `KN-20260811-3FA1374F` |
| `B4_B6` | Trả kết quả | B4 → B6 | `KN-20260811-25CE1151` |
| `B5_B6` | *(nhãn chưa ghi lại)* | B5 → B6 | `KN-20260812-0DF703B7` |
| `RETURN` | Chuyển về bước trước | lùi 1 bước | `3FA1374F`, `25CE1151` |
| `B3_B4` | — | B3 → B4 | ⬜ **chưa quan sát được** — hồ sơ ở B3 lúc đo không hiện nút nào |

> ⚠️ **`B1_B6` và `B2_B6` là đường tắt bỏ qua bước duyệt** — một đơn vị tự đóng được hồ sơ mà không
> đơn vị nào duyệt. Đây là câu hỏi `H-01` đang chờ khách trả lời trong `../ket-qua/BUG-LIST.md`:
> quy chế có cho phép không. Nếu không cho phép thì đây là lỗ hổng quy trình mức **Cao**.

### 4.3 Cơ chế kỹ thuật của việc chuyển bước

```
POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition
     Content-Type: multipart/form-data
     ActionCode=<mã>                    ← lấy từ data-action-code trên chính trang đó
     PrimaryOrganizationUnitId=<guid hoặc rỗng>
     __RequestVerificationToken=<token>
     Referer: <base>/admin/Petitions/Detail/{id}
```

**Mã hành động không cố định.** Chúng do cấu hình quy trình sinh ra, nên **phải đọc lại sau mỗi
bước**, không được hardcode. Cấu hình cho phép thêm/xoá/kéo-thả thứ tự nút, đặt nhãn, đặt màu, và
bật *"Yêu cầu nhập lý do"* cho từng nút.

---

## 5. Hành động tại bước — ngoài nút chuyển bước

Cấu hình quy trình gọi đây là **"Hành động đặc biệt"**, bật/tắt theo **từng bước**:

| Hành động | Handler HTTP | Ghi chú từ chính màn cấu hình |
|---|---|---|
| **Tiếp nhận / cập nhật tiến độ** | `?handler=StartAssignment` | — |
| **Phân loại hồ sơ** | *(form lĩnh vực, nguồn, ghi chú)* | *"Chỉ áp dụng khi hồ sơ đang **Mới tiếp nhận**"* |
| **Hủy tiếp nhận** | `?handler=Cancel` | *"Cho phép hủy hồ sơ tại bước này"* |
| **Công khai hồ sơ** | `?handler=SetVisibilityPublic` | *"Bật/tắt công khai trên trang tra cứu"* |
| **Kết quả / hoàn thành** | `?handler=UpsertPetitionResult` | *"Mỗi QT chỉ một bước"*; hoàn thành thì đổi trạng thái sang `PUBLIC_DONE — Đã xử lý` |
| **Công khai kết quả** | `?handler=SetPetitionResultPublic` | khác với công khai hồ sơ |
| **Giao đơn vị phối hợp** | `?handler=AddCoordinator` | hạn phối hợp **không được vượt** hạn xử lý của bước |
| **Chuyển quy trình (Move)** | `?handler=CrossHandoff` | phải bật cờ *"Cho phép chuyển quy trình"* ở bước |

Mỗi bước còn cấu hình được **SLA**: *Áp dụng SLA cho bước này · Số ngày SLA · Cảnh báo trước (ngày)*.

> **"Tiếp nhận" và "cập nhật tiến độ" dùng CHUNG một handler `StartAssignment`.** Đây là chỗ dễ đo
> sai nhất: không thể lấy sự có mặt của handler này làm dấu hiệu "hồ sơ đã được tiếp nhận hay chưa".
> Đã có phản chứng: hồ sơ `KN-20260812-BA4F48B4` ở trạng thái `Mới tiếp nhận` mà **không** có handler
> này, trong khi hồ sơ ở `Đã xử lý` thì **vẫn còn**.

---

## 6. Công khai — hai khái niệm tách biệt

| Khái niệm | Đo bằng | Cờ "Công khai hồ sơ" có điều khiển không |
|---|---|---|
| **Tra cứu bằng mã** | `GET /api/public/petitions/{maTraCuu}` | **KHÔNG** — luôn ra hồ sơ (`R-05`) |
| **Hiện trên trang công khai** | mã hồ sơ có xuất hiện ở trang `/` | **CÓ** — đây mới là thứ cờ điều khiển |

> 🪤 Trang `/tra-cuu` render kết quả **bằng JS**, HTML từ server luôn rỗng. Đo bằng cách đọc HTML
> trang đó sẽ luôn cho "không thấy" và dẫn tới kết luận sai — đã xảy ra một lần (case `INT-05.2`).
> Phải gọi thẳng API.

---

## 7. Ai làm được gì trong luồng

Nguồn: quy tắc khách chốt, chép từ `nghiep-vu.md` §2.3 — **không** suy ra từ quan sát hệ thống.

| Thao tác | Đang giữ | Đã chuyển đi | Phối hợp | Super admin |
|---|:-:|:-:|:-:|:-:|
| Xem chi tiết | ✓ | ✓ (`R-01`) | ✓ | ✓ |
| Chuyển bước | ✓ | ✗ | ✗ (`R-02c`) | ✓ (`R-06`) |
| Cập nhật tiến độ · thêm file | ✓ | ✗ | ✓ (`R-02c`) | ✓ |
| Nhập/sửa kết quả của mình | ✓ | ✗ | ⬜ chờ khách | ✓ |
| Sửa kết quả **của người khác** | ✗ (`R-02b`) | ✗ | ✗ | ✓ — ngoại lệ duy nhất |
| Công khai / bỏ công khai | ✓ (`R-03`) | ✗ | ✗ | ✓ |
| Hủy tiếp nhận | ✓ | ✗ | ✗ | ✓ |
| Giao đơn vị phối hợp | ✓ | ✗ | ✗ | ✓ |
| Chuyển quy trình (Move) | ✓ | ✗ | ✗ | ✓ |

**Điều kiện hiện toggle "Công khai hồ sơ" — khách chốt 2026-08-11, xác nhận lại 12/8:**

1. Đơn vị **không** trực tiếp giữ và xử lý hồ sơ → **không** có toggle.
2. Đơn vị **đang giữ** → **luôn** có toggle, bật/tắt được ở cả hai chiều. **Điều kiện duy nhất là
   đang giữ hồ sơ** — *không* cần bấm "Tiếp nhận" trước.
3. **Super admin** → **luôn** có toggle dù hồ sơ ở trạng thái nào thuộc đơn vị nào; và có quyền
   *Hủy hồ sơ · Công khai · Move*.

> Luật *"phải bấm Tiếp nhận mới hiện toggle"* từng được nêu ngày 12/8 và **rút lại ngay trong
> ngày** — **không có hiệu lực**. Ghi lại ở đây để ai đọc bản cũ của file này không chấm nhầm.

Đơn vị đã chuyển hồ sơ đi **vẫn xem được toàn bộ vòng đời**, chỉ mất quyền xử lý (`R-01`) — hiện
thực bằng bộ lọc *"Chế độ xem"*: `Đang xử lý` (đang giữ) và `Theo dõi` (đã chuyển đi).

---

## 8. Những chỗ CHƯA xác minh — đừng trích file này như thể đã kiểm

| # | Chưa rõ | Vì sao chưa đo được |
|---|---|---|
| ~~1~~ | ~~Luồng xã `QT_XA`~~ | **đã đo đủ 4 bước ngày 12/8** — xem §3.1 |
| 2 | `B3_B4` — nút chuyển từ UBND tỉnh sang Sở/ngành | hồ sơ ở B3 lúc đo **không hiện nút nào** |
| 3 | Nhãn của `B5_B6` | chỉ bắt được mã, chưa ghi nhãn |
| 4 | Hủy tiếp nhận xong hồ sơ đi đâu | chưa ai trả lời — câu hỏi mở trong `nghiep-vu.md` §2.1 |
| 5 | Cơ chế **lọc trùng** khi tạo (`forceCreate`) | mới thấy cờ, chưa thử |
| 6 | Đường **Import từ Excel** | mới thấy nút |
| 7 | Danh mục trạng thái đầy đủ | mới liệt kê 6 giá trị **gặp trên thực tế** |
| 8 | Hồ sơ tạo ngày 12/8 **không hiện hành động nào** kể cả với `admin`, trong khi hồ sơ 11/8 cùng bước thì đủ nút | trùng khung giờ hệ thống đang bị thay đổi ⇒ `BLOCKED`, chưa quy được nguyên nhân |

---

## 9. Tự dựng lại luồng này để kiểm

```bash
cd MTTQ/phanquyen/script
export MTTQ_ADMIN_PASS='...'   # xem ../tai-khoan/mat-khau.example.md
export MTTQ_QA_PASS='...'

node fixture-petitions.js --discover                       # xem form tạo, KHÔNG tạo gì

MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=tinh
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --dry          # in đường đi, chưa chuyển
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=full    # đi từng bước một
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=shortcut # đi đường tắt B1_B6

node cleanup.js                                             # liệt kê trước
node cleanup.js --confirm --what=petitions                  # dọn
```

`fixture-advance.js` in ra sau **mỗi** bước: giai đoạn · trạng thái · đơn vị đang giữ · cờ công khai ·
tra cứu có ra không · có trên trang công khai không · toàn bộ nút khả dụng — và ghi lại thành
`results/workflow-trace-*.json`. Đó là cách dựng lại chính xác bảng ở §4.

> ⚠️ Ba lệnh có `MTTQ_ALLOW_*` **ghi vào dữ liệu thật trên UAT**. Hồ sơ tạo ra mang tiền tố
> `QA-AUTOTEST` và **phải dọn** khi xong.
