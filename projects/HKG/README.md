# HKG — Họp không giấy (eCabinet)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau ở dự án khác trong kho**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết
> test**, còn chênh lệch đó phải thành câu hỏi gửi khách; đừng lặng lẽ sửa README theo hệ thống.

---

## 1. Hệ thống này làm gì

Thay thế cuộc họp giấy bằng cuộc họp điện tử. Thay vì in tài liệu phát cho từng người, mọi thứ của
một phiên họp — giấy mời, tài liệu, sơ đồ chỗ ngồi, phiếu biểu quyết, biên bản kết luận — nằm trên hệ
thống và người dự truy cập bằng thiết bị của mình.

Vòng đời một phiên họp: người tổ chức tạo phiên họp ở dạng nháp → cấu hình thành phần tham dự, nội
dung, tài liệu, chỗ ngồi → gửi duyệt → được công bố thì hệ thống gửi thông báo mời tới người dự →
người dự xác nhận tham dự hoặc báo vắng hoặc **ủy quyền cho người khác đi thay** → tới giờ, chủ trì
bắt đầu phiên họp, điểm danh, chạy từng nội dung, cho đăng ký phát biểu, mở phiếu biểu quyết, ghi kết
luận → kết thúc.

**Nguồn:** `Phân tích nghiệp vụ tham gia cuộc họp.docx` · `Module Họp Không Giấy.xlsx` ·
`ecabinet_hdsd_nguoi-dung_v2.4.pdf`

---

## 2. Vai trò

Tài liệu phân biệt **10 vai trò**. Điểm dễ nhầm: một người có thể mang **nhiều vai trò cùng lúc** —
ví dụ vừa là thành phần tham dự vừa là người nhận ủy quyền của người khác.

| Vai trò | Là ai ngoài đời | Làm được gì (khác biệt chính) | Tài khoản test |
|---|---|---|---|
| **Chủ trì** | người chủ tọa phiên họp | điều hành: bắt đầu/kết thúc họp, bắt đầu/kết thúc nội dung, duyệt & chỉ định phát biểu, chạy phiếu, ghi kết luận | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Thư ký** | thư ký cuộc họp | gần như bằng Chủ trì: điểm danh hộ, thêm/duyệt tài liệu, thêm diễn biến, ghi kết luận | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Người quản trị cuộc họp** | admin của phiên họp | **làm được tất cả thao tác** — `UpdateSuper`, sửa mọi tài liệu, chỉnh trạng thái người tham gia | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Người duyệt tài liệu** | người có quyền duyệt theo chủ đề | duyệt / từ chối duyệt tài liệu gửi lên phiên họp | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Người chuẩn bị tài liệu** | cán bộ soạn tài liệu | thêm tài liệu, gửi duyệt, thu hồi | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Hỗ trợ** | kỹ thuật viên trực phiên họp | xem mọi thứ + **thực hiện hỗ trợ**; **không** thêm/sửa tài liệu cuộc họp | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Cá nhân / Đơn vị / Nhóm tham gia** | người được mời | xác nhận tham dự · báo vắng · ủy quyền · biểu quyết · ghi chú cá nhân | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Khách mời** | người ngoài đơn vị | như người tham gia nhưng **điểm danh cá nhân**, không có quyền đơn vị | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Người đại diện đơn vị** | người quản lý lịch của đơn vị | thay mặt đơn vị: xác nhận tham dự · báo vắng · **ủy quyền thành viên trong đơn vị đi thay** | ⚠ CHƯA CÓ — Q-HKG-01 |
| **Người được ủy quyền** | người đi họp thay | **đồng ý** hoặc **từ chối** ủy quyền; đồng ý rồi mới có quyền như người tham dự | ⚠ CHƯA CÓ — Q-HKG-01 |

> Ngoài vai trò *trong phiên họp*, còn quyền ở cấp hệ thống: **Quyền quản lý lịch của đơn vị** —
> đây là người **duyệt / từ chối / hủy phiên họp**, khác với Chủ trì. Đừng nhầm hai thứ.

**Nguồn:** `Thao tác cho từng thành phần tham gia.xlsx` (4 sheet: màn hình chờ · màn quản trị ·
màn tham gia · phân tích ủy quyền) · `Phân tích nghiệp vụ tham gia cuộc họp.docx`

---

## 3. Module trong phạm vi

`Module Họp Không Giấy.xlsx` liệt kê **9 module, ~180 use case**, mỗi module một sheet riêng kèm
điểm độ phức tạp và người thực hiện.

| Module | Chức năng chính | Trong phạm vi | Ghi chú |
|---|---|---|---|
| Quản lý phòng họp | CRUD phòng, cấu hình phòng, upload từ thư viện | ✓ | có test report |
| Quản lý loại phiên họp | CRUD loại phiên họp | ✓ | có test report |
| Quản lý phiên họp | tạo/sửa/xoá · gửi duyệt · công bố · từ chối · hủy · sao chép · cấu hình (thành phần, nội dung, tài liệu, chỗ ngồi, mail-SMS, phiếu, giấy mời) | ✓ | lớn nhất |
| Màn hình chờ | xem thông tin phiên họp · xác nhận tham dự · báo vắng · ủy quyền · tài liệu cá nhân · sơ đồ chỗ ngồi · giấy mời | ✓ | có test report |
| Tham gia phiên họp | điểm danh · diễn biến · phát biểu · tài liệu · biểu quyết · kết luận · ghi chú cá nhân · chat · hỗ trợ | ✓ | có test report |
| Quản trị phiên họp | quản trị tài liệu · thành phần tham dự · phiếu biểu quyết | ✓ | có test report |
| Phiếu biểu quyết | quản lý mẫu phiếu · quản lý phiếu · chạy phiếu · công bố kết quả | ✓ | 2 test report |
| Quản lý lịch cá nhân | xem lịch theo vai trò (tham dự / chuẩn bị-duyệt tài liệu / nhận ủy quyền) | ✓ | |
| Quản lý lịch đơn vị | xem lịch họp của đơn vị | ✓ | |

**Có 5 mục tài liệu ghi rõ «chưa ưu tiên»** — cần chốt còn trong phạm vi test hay không:
điểm danh theo tọa độ · Kết luận → tạo công việc/văn bản đến/văn bản đi · Kết luận → giao việc ·
Chat → gửi biểu tượng cảm xúc.
⚠ CHƯA CÓ — Q-HKG-02 · cần hỏi PO

**Hai module có thư mục Test nhưng KHÔNG có trong danh sách 9 module:** `Thư viện tài liệu` và
`Đơn vị tổ chức` — cả hai thư mục đều **rỗng**, chưa rõ trong hay ngoài phạm vi.
⚠ CHƯA CÓ — Q-HKG-08 · cần hỏi PO/BA

**Nguồn:** `Module Họp Không Giấy.xlsx` — bản duy nhất, không có bản danh sách chức năng nào khác
trong thư mục tài liệu.

---

## 4. Luồng nghiệp vụ chính

### 4.1 Vòng đời phiên họp

```
  [Bản nháp] ──gửi duyệt(người tạo)──► [Chờ duyệt] ──duyệt(QL lịch đơn vị)──► [Đã công bố]
       ▲                                    │                                      │
       │                                    │                                bắt đầu(chủ trì)
       └──────từ chối(QL lịch đơn vị)───────┘                                      ▼
                                                                          [Đang diễn ra]
       [Đã công bố] ──chỉnh sửa──► phải DUYỆT LẠI bởi QL lịch đơn vị               │
                                                                        kết thúc(chủ trì)
       bất kỳ lúc nào ──hủy(người tạo / QL lịch đơn vị)──► [Đã hủy]                ▼
                                                                          [Đã kết thúc]
```

| Trạng thái | Ai đưa vào được | Ghi chú |
|---|---|---|
| `Bản nháp` | người tạo | mặc định khi thêm mới |
| `Chờ duyệt` | người tạo (nút **Gửi duyệt**) | người duyệt nhận thông báo |
| `Đã công bố` | người có **quyền quản lý lịch đơn vị** | công bố → gửi thông báo tới **mọi** thành phần: cá nhân, nhóm người dùng, khách mời, người hỗ trợ, người đại diện đơn vị |
| `Đang diễn ra` | chủ trì / thư ký (**Bắt đầu phiên họp**) | ⚠ CHƯA CÓ — Q-HKG-03 · tên hiển thị chính xác của trạng thái này |
| `Đã kết thúc` | chủ trì / thư ký (**Kết thúc phiên họp**) | |
| `Đã hủy` | người tạo hoặc QL lịch đơn vị | |

**Nhánh rẽ:** *Từ chối* → quay về `Bản nháp` để sửa rồi gửi duyệt lại · *Hủy* → `Đã hủy`, cần gửi
thông báo (tài liệu ghi «Cần gửi thông báo khi hủy, duyệt, từ chối phiên họp» — tức **đang thiếu**).

**Điểm không quay lui:** chưa xác định được từ tài liệu — `Đang diễn ra` và `Đã kết thúc` có sửa
được không, hủy được không?
⚠ CHƯA CÓ — Q-HKG-04 · cần hỏi BA

**Toggle «Công bố»** (cấu hình phiên họp) đổi hẳn luật chuẩn bị tài liệu:
`off` → người chuẩn bị tài liệu làm được **trước và sau** khi công bố · `on` → **chỉ sau** khi công bố.

**Nguồn:** `[Test report - Meeting] Cấu hình phiên họp.xlsx` · `UC Cấu hình phiên họp.docx`

---

### 4.2 Vòng đời tài liệu phiên họp

```
  [Bản nháp] ──gửi duyệt──► [Chờ duyệt] ──duyệt──► [Đã duyệt] ──► hiện cho người dự
                                 │
                                 ├──từ chối duyệt(+nhập lý do)──► [Từ chối duyệt] ──► xoá được
                                 │
                                 └──thu hồi(người gửi)──► [Thu hồi] ──► sửa/xoá được
```

**Luật quan trọng, dễ viết sai test case:** ai thêm tài liệu quyết định trạng thái ban đầu —
> *Chủ trì / thư ký thêm tài liệu cuộc họp thì **mặc định đã duyệt**; thành phần khác thêm thì
> **mặc định chờ duyệt**.*

**Ai duyệt:** tài liệu gửi tới **người được gán quyền duyệt theo chủ đề tài liệu đó**, không phải
một người duyệt chung.

**Ai thấy gì** — khác nhau theo vai trò, đây là nguồn case phân quyền lớn nhất:

| Vai trò | Danh sách tài liệu thấy được |
|---|---|
| Người tham dự thường | tài liệu phiên họp **đã duyệt** + tài liệu **của chính mình** đã gửi duyệt |
| Người đại diện đơn vị | tài liệu đã duyệt + tài liệu **của mọi người trong đơn vị đó** gửi lên |
| Người duyệt tài liệu | tài liệu phiên họp + **tất cả** tài liệu gửi duyệt thuộc chủ đề mình phụ trách |
| Quản trị / chủ trì / thư ký | tất cả |

**Xoá được khi nào:** chưa gửi duyệt · đã thu hồi · bị từ chối duyệt. Đã gửi duyệt mà chưa duyệt
thì phải **thu hồi trước**.

**Nguồn:** `Phân tích nghiệp vụ tham gia cuộc họp.docx` · các `Test report` module Họp không giấy

---

### 4.3 Ủy quyền — luồng phức tạp nhất, đọc kỹ

Hai kiểu ủy quyền, **khác nhau về người thực hiện**:

```
KIỂU 1 — cá nhân ủy quyền
  [Được mời] ──ủy quyền cho cá nhân/đơn vị──► [Chờ người nhận phản hồi]
                                                  │
                        ┌─────────────────────────┴──────────────────────┐
                   đồng ý ủy quyền                                  từ chối ủy quyền
                        │                                                │
                        ▼                                                ▼
        người nhận có quyền như người dự              phiên họp KHÔNG hiện trên lịch
        + hiện tên cả hai trên danh sách              cá nhân người từ chối

KIỂU 2 — đơn vị ủy quyền
  [Đơn vị được mời] ──người QL lịch đơn vị ủy quyền cho thành viên──► như trên
```

**Luật chặn dễ bỏ sót — nguồn case negative tốt:**

```
· Phải XÁC NHẬN THAM GIA hoặc ĐỒNG Ý ỦY QUYỀN thì mới được:
    - biểu quyết                 (không thì hiện cảnh báo)
    - khởi chạy phiếu
    - bấm icon Xem kết quả       (với phiếu gán vào phiên họp)
· Một người nhận ủy quyền từ NHIỀU nguồn trong CÙNG một phiên họp:
    đồng ý một cái → những ủy quyền khác TỰ ĐỘNG BỊ HỦY, không còn trên lịch cá nhân
· Hủy ủy quyền → người bị hủy nhận thông báo, phiên họp biến mất khỏi lịch của họ
```

**8 tổ hợp ủy quyền tài liệu đã liệt kê sẵn** (`Thao tác cho từng thành phần tham gia.xlsx`, sheet
*Phân tích ủy quyền*) — ủy quyền cho người đã/chưa được mời, cho đơn vị đã/chưa được mời, người quản
lý lịch của hai đơn vị cùng được mời, nhận ủy quyền từ nhiều người + nhiều đơn vị… Dùng thẳng làm
danh sách case.

**Nguồn:** `Thao tác cho từng thành phần tham gia.xlsx` §Phân tích ủy quyền ·
`Note Ủy quyền 18.09.2024.docx` · `Màn hình chờ - Ủy quyền.docx`

---

### 4.4 Điểm danh và điều hành trong phiên họp

```
  [Chưa điểm danh] ──xác nhận──► [Đã xác nhận]     hiển thị: ✓ tích xanh
        ? xám       ──báo vắng──► [Báo vắng]       hiển thị: ✗ dấu X đỏ
```

Điểm danh có 3 cách: **thủ công** (tự bấm) · **điểm danh hộ** (chủ trì/thư ký/quản trị bấm thay) ·
**tự động** (bật toggle; tài liệu nhắc tới điểm danh theo kinh độ/vĩ độ phòng họp nhưng ghi *«chưa ưu tiên»*).

Điều hành: `Bắt đầu phiên họp` → `Bắt đầu nội dung` → (phát biểu, biểu quyết) → `Kết thúc nội dung` →
`Kết thúc điểm danh` → `Kết thúc phiên họp`.

Phát biểu: `Đăng ký phát biểu` → chủ trì `Duyệt` hoặc `Từ chối` → `Thực hiện phát biểu` →
`Kết thúc phát biểu`. Chủ trì cũng **chỉ định phát biểu** trực tiếp (từ danh sách tham dự hoặc từ
sơ đồ chỗ ngồi).

**Nguồn:** `Phân tích nghiệp vụ tham gia cuộc họp.docx` · `[Test Report - Meeting] Màn hình tham dự phiên họp.xlsx`

---

### 4.5 Phiếu biểu quyết

Tài liệu dùng **hai bộ tên trạng thái** cho phiếu và chưa nói rõ quan hệ:

```
bộ A (mẫu phiếu?):    Bản nháp · Lưu nháp · Hoạt động
bộ B (phiếu đang chạy?): Đang biểu quyết · Kết thúc biểu quyết
```

⚠ CHƯA CÓ — Q-HKG-05 · cần hỏi BA: hai bộ này là hai thực thể khác nhau (mẫu phiếu vs phiếu trong
phiên họp) hay hai cách gọi của một thứ?

Luồng chạy phiếu: `Tạo phiếu / chọn từ danh sách mẫu` → `Khởi chạy` → người dự `Thực hiện biểu quyết`
→ `Kết thúc` (tự động khi tới giờ, hoặc **dừng và công bố thủ công**) → `Công bố kết quả`.

**Hạn chế đã ghi trong tài liệu test:** *«Chưa tích hợp với Tham gia phiên họp nên chưa khởi chạy
được phiếu từ nơi sử dụng (Phiên họp)»*.

> 🔨 **Đang được gỡ.** QA thông báo 2026-08-19: **sắp tích hợp Phiếu biểu quyết vào module Meeting**
> (xem `decisions.md` D-04). Ba hệ quả:
>
> - Case chạy phiếu **từ trong phiên họp** hiện là **`BLOCKED`, không phải `FAIL`** — chưa có chức
>   năng thì không có gì để hỏng (`E-05`)
> - **Soạn case trước đi.** Luồng đã biết đủ; dev xong là chạy được ngay, không mất một vòng chờ
> - **Kiểm lại tên trạng thái SAU khi tích hợp xong.** Hai bộ tên ở trên rất có thể được thống nhất
>   trong chính lần tích hợp này — đừng chốt `Q-HKG-05` theo tài liệu cũ

**Nguồn:** `Test report Quản lý phiếu biểu quyết.xlsx` · `Test Report Quản lý mẫu phiếu biểu quyết.xlsx`

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Phiên họp** | một cuộc họp cụ thể, có ngày giờ | *Loại phiên họp* — danh mục phân loại, không phải cuộc họp |
| **Nội dung** | một mục trong chương trình phiên họp; một phiên có nhiều nội dung, mỗi nội dung có tài liệu và chỗ ngồi riêng | *tài liệu* |
| **Công bố** | duyệt xong và phát thông báo mời | *Gửi duyệt* — mới là xin duyệt, chưa ai thấy |
| **Thu hồi** (tài liệu) | rút lại tài liệu **đã gửi duyệt** để sửa; tài liệu vẫn còn | *Xoá* — mất hẳn |
| **Ủy quyền** | nhờ người khác đi họp thay; **người nhận phải đồng ý** mới có hiệu lực | *Báo vắng* — vắng luôn, không ai đi thay |
| **Người đại diện đơn vị** | người quản lý lịch của đơn vị, ủy quyền thay mặt cả đơn vị | *Người được ủy quyền* — người đi thay |
| **Quyền quản lý lịch đơn vị** | quyền **duyệt/từ chối/hủy phiên họp** | *Chủ trì* — điều hành lúc họp, không duyệt phiên họp |
| **Màn hình chờ** | màn người dự thấy **trước khi** phiên họp bắt đầu | *Màn tham dự* — lúc đang họp |
| **Diễn biến** | nhật ký sự kiện trong phiên họp | *Kết luận* — văn bản chốt cuối |
| **Ghi chú cá nhân** | ghi chú riêng, chỉ mình thấy; đồng bộ được lên chú thích tài liệu | *Chú thích tài liệu* |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `https://qctech.ddns.net:44383/` — **test/dev** |
| Đăng nhập | `/Account/Login?ReturnUrl=%2Fmeetings` |
| **Hệ khác cùng tồn tại** | Không có — chỉ một hệ (QA xác nhận 2026-08-19) |
| Tài khoản | ⚠ CHƯA CÓ — Q-HKG-01 · cần hỏi Dev/PO |
| **Được mutate dữ liệu** | **CÓ — tự do** |
| **Có dữ liệu thật của người dùng** | **KHÔNG** — dữ liệu giả |

Vì là môi trường test dữ liệu giả: **được** chạy lane `security` và case tải nặng. Vẫn phải dọn dữ
liệu sau mỗi case (`D-01`) và đặt tiền tố `QA-AUTOTEST` cho mọi đối tượng tạo ra.

---

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.

Nếu về sau cần giữ (ví dụ một phiên họp mẫu đã cấu hình đủ 10 vai trò, dựng lại tốn công), phải đăng
ký đủ 4 thứ vào bảng này: tên có tiền tố · giữ để làm gì · ai chịu trách nhiệm · cờ dọn riêng.

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ/kỹ thuật đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt — **5 câu đang treo** |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/HKG_doc/` | tài liệu nguồn khách gửi, giữ nguyên cấu trúc |

**Tài liệu nguồn đáng đọc nhất**, theo thứ tự:

1. `Thao tác cho từng thành phần tham gia.xlsx` — ma trận vai trò × thao tác, 4 sheet
2. `Phân tích nghiệp vụ tham gia cuộc họp.docx` — quyền theo vai trò + story telling một phiên họp
3. `Module Họp Không Giấy.xlsx` — 9 module, ~180 use case, có điểm độ phức tạp
4. `ecabinet_hdsd_nguoi-dung_v2.4.pdf` / `ecabinet_hdsd_quan-tri_v2.4_dang.pdf` — hướng dẫn sử dụng
5. `1. Tài liệu dự án/Tài liệu Test/` — **9 test report đã có sẵn**, dùng lại được làm cơ sở case

**12 file `.mp4` / `.m4a`** (hướng dẫn sử dụng Văn phòng số, ghi âm họp tổng kết) và **4 file
`.vsdx` / `.mdj`** (Activity Diagram, UseCase diagram) — định dạng nhị phân, agent không đọc được.

> **Phần Văn phòng số đã sáng tỏ:** `Danh sách liên kết thiết kế.xlsx` có **hai sheet** —
> `Meeting` và **`VBĐH` (Văn bản điều hành)**. VBĐH là **sản phẩm riêng**, không phải Họp không giấy.
> Đó là lý do có 12 file `.mp4` về văn bản đến/đi lẫn trong thư mục này.
> Còn lại cần người xem: **ghi âm họp tổng kết** và **4 sơ đồ `.vsdx`/`.mdj`**.
> ⚠ CHƯA CÓ — Q-HKG-06 · cần hỏi QA/BA

### Thiết kế Figma

`Danh sách liên kết thiết kế.xlsx` §Meeting — **13 tính năng, 12 «Đã Duyệt», 1 «Chờ Duyệt»**.
Chỉ 5 tính năng có link Figma; 8 tính năng còn lại **không có link trong file**.

| # | Tính năng | Trạng thái TK | Figma |
|---|---|---|---|
| 1 | Sơ đồ chỗ ngồi | Đã Duyệt | [`2NdPgNko…`](https://www.figma.com/design/2NdPgNkoI9YUfXRnopWuB4/) |
| 4 | Cuộc họp nhiều nội dung | Đã Duyệt | [`sj0hC3og…`](https://www.figma.com/design/sj0hC3og66I9uLN7fThxgK/) |
| 7 | Màn hình chờ | Đã Duyệt | [`vwzdcoTK…/Meeting`](https://www.figma.com/design/vwzdcoTKWnoD00ivYwg7dK/Meeting?node-id=180-4202) |
| 9 | Quản lý phòng họp | Đã Duyệt | [`VLzJ7VR7…`](https://www.figma.com/design/VLzJ7VR7hNks9dQmJHwwwY/) |
| 12 | Quản lý lịch họp | Đã Duyệt | [`Nllv3L13…`](https://www.figma.com/design/Nllv3L13UHK2mq9udoI1X7/) |
| 13 | **Tham gia họp** | **Chờ Duyệt** | *(không có link)* |
| 2·3·5·6·8·10·11 | Cấu hình quản lý đơn vị · Loại phiên họp · Phiếu biểu quyết · Quản lý khách mời · Quản trị phiên họp · Quản lý nhóm tổng hợp · Cấu hình trưởng đơn vị | Đã Duyệt | *(không có link)* |

**File Figma gốc của Meeting:** `https://www.figma.com/design/vwzdcoTKWnoD00ivYwg7dK/Meeting`
(QA cung cấp 2026-08-19). Node `180-4202` là màn hình chờ.

> **Thiết kế là nguồn tốt nhất để chốt `Q-HKG-03`** (tên hiển thị chính xác của trạng thái phiên
> họp) — assert theo chuỗi hiển thị, sai một chữ là FAIL oan.
>
> ⚠ **Figma MCP đã khai báo trong `.mcp.json` nhưng chưa dùng được** — server `http` tới
> `mcp.figma.com` cần OAuth, phiên hiện tại chưa có tool nào của nó. Xem `pending/` Q-HKG-09.
>
> Và lưu ý: **thiết kế ≠ hệ thống thật**, giống như tài liệu ≠ hệ thống thật. Figma nói cái gì
> *được vẽ ra*, không nói cái gì *đã dựng đúng*. Vẫn phải xác minh trên UI.

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** Azure DevOps: org `bpn25106`, project **`eCabinet`**, team
**`eCabinet Team`** (lấy từ link trong test report — `.../eCabinet%20Team/eCabinet/Sprint%2020`).

Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

> Sprint path phải **lấy từ API `classificationnodes`**, không tự đặt tên theo mẫu đoán ra — tự đặt
> gây `TF401347 Invalid tree name`. Đã dính một lần ở dự án khác trong kho.

Dự án có sẵn `Tài liệu hướng dẫn đánh giá Severity.docx` — đọc trước khi đánh mức severity.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
```

Chưa có automation. Chưa có test case trong `testcases/` — 9 test report của khách nằm ở
`docs/HKG_doc/14. Họp không giấy/1. Tài liệu dự án/Tài liệu Test/`.

---

## 11. Ràng buộc riêng

- **Một người mang nhiều vai trò cùng lúc là chuyện bình thường** ở đây (vừa tham dự vừa nhận ủy
  quyền của người khác). Case phân quyền phải tính tới tổ hợp, không chỉ từng vai trò đơn lẻ.
- **Đừng nhầm «Chủ trì» với «quyền quản lý lịch đơn vị».** Chủ trì điều hành lúc họp; quản lý lịch
  đơn vị mới là người duyệt/từ chối/hủy phiên họp.
- **Trạng thái tài liệu phụ thuộc người thêm nó** — chủ trì/thư ký thêm thì mặc định *đã duyệt*,
  người khác thêm thì *chờ duyệt*. Viết case mà quên luật này sẽ ra kỳ vọng sai.
- **Toggle «Công bố»** đổi hẳn luật chuẩn bị tài liệu — kiểm cả hai trạng thái toggle.
- **5 mục ghi «chưa ưu tiên»** trong danh sách chức năng: chưa chốt có test hay không (Q-HKG-02).
  Không tự quyết định bỏ hay giữ.
- Tài liệu test cũ ghi *«chưa tích hợp Tham gia phiên họp»* cho phiếu biểu quyết — **kiểm lại trước
  khi viết case**; nếu còn đúng thì đó là `BLOCKED`, không phải `FAIL`.
