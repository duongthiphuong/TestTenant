# HKG — Họp không giấy (eCabinet)

> **Hiện trạng cập nhật tới 2026-11-04.** **Tra cứu kết quả:** `results/RUN-STATUS.json` / `RUN-STATUS.csv`
> (sau mỗi nhóm chạy: `node projects/HKG/sync-run-status.js`, `--dry-run` xem trước).
> Đã đối soát chốt QA 27/10 (`qa-status-reconcile-20261027/`, `QA-DECISIONS.json`) và retire case 28/10.
> Sau 28/10: wave5 phiếu PLP 29/10 (vd `ready-wave5-2026-10-29T06-28-33/` — 3/3 **BLOCKED**, không FAIL);
> recheck N6 30/10 (`recheck-n6-2026-10-30T04-25-06/`). `EXECUTION-REGISTRY.json` giữ nguồn/bằng chứng.
> Bộ đồng bộ loại INVALIDATED / JSON rỗng / thiếu fingerprint và giữ chốt QA khi chưa có phép đo mới hơn.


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
| **Chủ trì** | người chủ tọa phiên họp | điều hành: bắt đầu/kết thúc họp, bắt đầu/kết thúc nội dung, duyệt & chỉ định phát biểu, chạy phiếu, ghi kết luận | `chu_tri` |
| **Thư ký** | thư ký cuộc họp; không bắt buộc, phải khác Chủ trì (D-64) | gần như bằng Chủ trì: điểm danh hộ, thêm/duyệt tài liệu, thêm diễn biến, ghi kết luận; thấy tất cả kết luận của phiên (D-67) | `thu_ky` |
| **Người quản trị cuộc họp** | admin của phiên họp | **làm được tất cả thao tác** — `UpdateSuper`, sửa mọi tài liệu, chỉnh trạng thái người tham gia. Trên hệ = role «Quản trị phiên họp» (`D-36` R-33) | `quan_tri` |
| **Người duyệt tài liệu** | người thuộc thành phần phiên và được giao duyệt tài liệu (D-42) | duyệt / từ chối duyệt tài liệu gửi lên phiên họp | `nguoi_duyet_tl` |
| **Người chuẩn bị tài liệu** | cán bộ soạn tài liệu | thêm tài liệu, gửi duyệt, thu hồi | `nguoi_chuan_bi_tl` |
| **Hỗ trợ** | kỹ thuật viên trực phiên họp | xem mọi thứ + **thực hiện hỗ trợ**; **không** thêm/sửa tài liệu cuộc họp | `ho_tro` |
| **Cá nhân / Đơn vị / Nhóm tham gia** | người được mời | xác nhận tham dự · báo vắng · ủy quyền · biểu quyết · ghi chú cá nhân | `thanh_vien` |
| **Khách mời** | người ngoài đơn vị | như người tham gia nhưng **điểm danh cá nhân**, không có quyền đơn vị | `khach_moi` — user đăng nhập được, **không** gắn đơn vị (2026-10-14) |
| **Người đại diện đơn vị** | người quản lý lịch của đơn vị | thay mặt đơn vị: xác nhận tham dự · báo vắng · **ủy quyền thành viên trong đơn vị đi thay** | `quan_ly` — được duyệt/từ chối/công bố khi có quyền Duyệt phiên họp (`D-24`, `D-31` R-16); xác minh thực tế qua HKG_VDP_08 |
| **Người được ủy quyền** | người đi họp thay | **đồng ý** hoặc **từ chối** ủy quyền; đồng ý rồi mới có quyền như người tham dự | `nguoi_uy_quyen` |

Mật khẩu và tên đăng nhập nằm trong `account.md` (gitignore). Ngoài 10 vai trò còn `admin_A` — admin hệ thống, dùng để dựng dữ liệu test.

> Vai **trong một phiên** (ai là chủ trì, thư ký, người duyệt, người chuẩn bị…) được **gán lúc tạo phiên**, không phải role hệ thống (`D-22`). Role hệ thống chỉ quyết định user đăng nhập được và thấy menu nào.
>
> Ngoài vai trò *trong phiên họp*, còn quyền ở cấp hệ thống: **Quyền quản lý lịch của đơn vị** —
> đây là người **duyệt / từ chối / hủy phiên họp**, khác với Chủ trì. Trên bộ test, đó là `quan_ly`. Đừng nhầm hai thứ.
> ✅ Đã đủ 10 vai trò + Đơn vị thứ hai (`Phòng Hành chính - Tổ chức`, user `dv2_user`) — **Q-HKG-01 ĐÃ ĐÓNG** (`D-38`).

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
| Tham gia phiên họp | điểm danh · diễn biến · phát biểu · tài liệu · biểu quyết · kết luận · ghi chú cá nhân · chat · hỗ trợ | ✓ | có test report · **mobile APK mốc 25/8:** xem phạm vi dưới |
| Quản trị phiên họp | quản trị tài liệu · thành phần tham dự · phiếu biểu quyết | ✓ | có test report |
| Phiếu biểu quyết | quản lý mẫu phiếu · quản lý phiếu · chạy phiếu · công bố kết quả | ✓ | 2 test report · tích hợp Meeting: `D-04` |
| Quản lý lịch cá nhân | xem lịch theo vai trò (tham dự / chuẩn bị-duyệt tài liệu / nhận ủy quyền) | ✓ | |
| Quản lý lịch đơn vị | xem lịch họp của đơn vị | ✓ | |
| *(chức năng)* Thư viện tài liệu | chọn từ thư viện dùng chung/cá nhân · thêm/xoá/tải tài liệu trong phiên | ✓ | không phải sheet riêng — `D-15` · Figma mobile + desktop |
| *(thư mục Test rỗng)* Đơn vị tổ chức | — | ✗ ngoài phạm vi | không có màn Figma riêng — `D-15` |

**Phạm vi app mobile (APK Android) — đã chốt `D-07` (đóng Q-HKG-13):** trong APK đợt
2026-08-25 gồm đăng nhập · lịch · trong phiên (điểm danh, diễn biến/phát biểu, tài liệu, phiếu,
ghi chú). **Không** bắt buộc trên APK: ủy quyền · báo vắng/màn chờ · CRUD phiên/mẫu phiếu · khách
mời · sơ đồ chỗ ngồi · kết luận · chat (vẫn test trên web nếu cần). Checklist nghiệm thu:
`testcases/CHECKLIST-APK-20260825.md` · roadmap phase: `decisions.md` **D-06**.

**Mục «chưa ưu tiên»** (sheet `Tham gia phiên họp`, không phải Danh mục) — **ngoài phạm vi test
phase này** (`D-17`): điểm danh theo tọa độ · Kết luận tạo CV/VB · Kết luận giao việc · Chat emoji
(và dòng tương tự). Không gen TC / không Fail vì thiếu.

**Nguồn:** `Module Họp Không Giấy.xlsx` — bản duy nhất, không có bản danh sách chức năng nào khác
trong thư mục tài liệu.

---

## 4. Luồng nghiệp vụ chính

Đi một vòng, theo đúng một phiên họp. Mỗi bước ghi alias đang dùng trên bộ test.

1. **Tạo phiên (Bản nháp).** Người tạo nhập tiêu đề, giờ, phòng, loại phiên, giấy mời, rồi gán thành phần: `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, có thể thêm `khach_moi`, `nguoi_duyet_tl`, `nguoi_chuan_bi_tl`, `quan_tri`. Trên bộ test, `admin_A` thường dựng phiên hộ.
2. **Gửi duyệt → Chờ duyệt.** Người tạo bấm Gửi duyệt. Người có quyền duyệt phiên nhận thông báo.
3. **Duyệt → Công bố.** `quan_ly` (quyền Duyệt phiên họp) duyệt. Hệ thống gửi lời mời tới mọi thành phần. `admin_A` có nút Công bố thẳng, không qua duyệt (`D-25`).
4. **Người được mời phản hồi** trên màn hình chờ, trước giờ họp: `thanh_vien` xác nhận tham dự, hoặc báo vắng, hoặc ủy quyền cho `nguoi_uy_quyen`. `nguoi_uy_quyen` phải **Đồng ý** thì mới được vào họp như người dự; Từ chối thì phiên biến mất khỏi lịch của họ. Nếu mời cả đơn vị, `quan_ly` ủy quyền cho một thành viên trong đơn vị.
5. **Chuẩn bị tài liệu**, có thể song song với bước 2–4. `chu_tri` / `thu_ky` thêm tài liệu thì tài liệu **đã duyệt** ngay. `nguoi_chuan_bi_tl` hoặc thành viên khác thêm thì tài liệu **chờ duyệt**. `nguoi_duyet_tl` duyệt hoặc từ chối **theo chủ đề** được gán, không phải duyệt chung mọi tài liệu.
6. **Tới giờ, vào phòng.** `chu_tri` hoặc `thu_ky` bấm Bắt đầu → phiên **Đang diễn ra**. Điểm danh (tự bấm, hoặc chủ trì/thư ký/quản trị điểm danh hộ). Rồi Bắt đầu từng nội dung: phát biểu, biểu quyết, ghi diễn biến, ghi kết luận. `ho_tro` xử lý yêu cầu hỗ trợ, không thêm tài liệu cuộc họp. `khach_moi` điểm danh cá nhân, không mang quyền đơn vị.
7. **Kết thúc hoặc hủy.** `chu_tri` / `thu_ky` bấm Kết thúc → **Đã kết thúc**, không sửa, không khôi phục. Người tạo hoặc `quan_ly` hủy phiên **Công bố** → **Đã hủy**; được sửa, Lưu và Gửi duyệt (D-51, QA chốt 19/10/2026).

Từ chối ở bước 3 đưa phiên về Bản nháp để sửa rồi gửi duyệt lại. Sửa phiên đã Công bố mà đụng thời gian hoặc địa điểm thì phải duyệt lại (`D-36` R-28).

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
  [Đã hủy] ──sửa · Lưu · Gửi duyệt (D-51)──► [Chờ duyệt]
```

| Trạng thái | Ai đưa vào được | Ghi chú |
|---|---|---|
| `Bản nháp` | người tạo | mặc định khi thêm mới |
| `Chờ duyệt` | người tạo (nút **Gửi duyệt**) | người duyệt nhận thông báo; quản lý mở phiên có nút **Lưu** (D-65) |
| `Đã công bố` | người có **quyền Duyệt phiên họp** (`D-24`) | công bố → gửi thông báo tới **mọi** thành phần: cá nhân, nhóm người dùng, khách mời, người hỗ trợ, người đại diện đơn vị |
| `Đang diễn ra` | chủ trì / thư ký (**Bắt đầu phiên họp**) | **Chuỗi UI đã chốt:** `Đang diễn ra` (`D-08`). Bộ badge Figma: `Bản nháp` · `Công bố` · `Chờ duyệt` · `Đã hủy` · `Bị từ chối` · `Đã diễn ra` · `Đang diễn ra` |
| `Đã kết thúc` | chủ trì / thư ký (**Kết thúc phiên họp**) | **Không sửa · không khôi phục** (`D-09`) |
| `Đã hủy` | người tạo hoặc QL lịch đơn vị | **Được sửa, Lưu và Gửi duyệt** (D-51; QA chốt 19/10/2026, thay phần cũ của D-09) |

**Nhánh rẽ:** *Từ chối* → quay về `Bản nháp` để sửa rồi gửi duyệt lại · *Hủy* → `Đã hủy`, cần gửi
thông báo (tài liệu ghi «Cần gửi thông báo khi hủy, duyệt, từ chối phiên họp» — tức **đang thiếu**).

**Điểm không quay lui:** Đã kết thúc không sửa / không khôi phục (D-09). Đã hủy được sửa, Lưu và Gửi duyệt (D-51, QA chốt 19/10/2026). `Đang diễn ra` còn sửa hoặc hủy được không — **chưa nêu**, không tự suy.

**Toggle «Công bố»** (cấu hình phiên họp) đổi hẳn luật chuẩn bị tài liệu:
`off` → người chuẩn bị tài liệu làm được **trước và sau** khi công bố · `on` → **chỉ sau** khi công bố.

**Nguồn:** `[Test report - Meeting] Cấu hình phiên họp.xlsx` · `UC Cấu hình phiên họp.docx`

---

### 4.2 Vòng đời tài liệu phiên họp

> **Tài liệu theo nhóm (chốt 18/11/2026 · D-102, đóng Q-HKG-274…278):** cây **Nhóm → File**, nhóm gốc **Tài liệu chung**, **Tự động duyệt** cấp phiên; bỏ chủ đề / hạn / công khai / chuẩn bị sau công bố (file 22/10 + D-78). **Còn đủ** trên nghiệp vụ: người duyệt chung · chuẩn bị chung · đồng bộ / người truy cập / chuẩn bị theo nhóm (`Q-HKG-274…276`) — UI form tạo mặc định chưa thấy hết → tìm đúng chỗ cấu hình trước khi chấm thiếu; chưa log bug. Nút thêm nhóm chỉ cần **«+»** (`Q-HKG-277`). Tài liệu **cấp nội dung** đúng spec (`Q-HKG-278`). Đoạn «duyệt theo chủ đề» bên dưới là **bản cũ** — không dùng TC mới.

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

**Ủy quyền cho người nhận chưa/đã xác nhận (D-40 N5.2, QA tái xác nhận 19/10/2026):** A và C có thể cùng ủy quyền cho B, không cần cảnh báo nếu B chưa xác nhận tham gia ở đâu; B được chọn đi hộ bên nào. Nếu B đã xác nhận thay A rồi, khi C ủy quyền cho B phải hiển thị cảnh báo B đang bận ở một cuộc họp khác. Quy tắc này không tự kết luận việc hủy các ủy quyền còn lại trong cùng một phiên.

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

**Trạng thái phiếu — bộ assert chung Web + Mobile (`D-10`):**
`Bản nháp` · `Đang biểu quyết` · `Kết thúc` / `Đã kết thúc` · `Công bố` · `Hoạt động`

Tài liệu test cũ từng dùng bộ khác (`Lưu nháp` · `Kết thúc biểu quyết`…) — **không** dùng để assert
mới. List mobile có thể hiện thêm lớp «Chưa/Đã tham gia» / chữ «Công khai kết quả» — đó là UI kèm
trạng thái cá nhân, không thay bộ 5 trên.

**Thuật ngữ:** **Phiếu biểu quyết** (`D-14`). Frame Figma «Phiếu bầu» = nhầm tên, không dùng.

**Công bố kết quả phiếu:** mobile «Công khai kết quả» và desktop «Công bố» = **cùng nghĩa** (`D-12`);
khi chạy ghi đúng text UI vào evidence.

Luồng chạy phiếu: `Tạo phiếu / chọn từ danh sách mẫu` → `Khởi chạy` → người dự `Thực hiện biểu quyết`
→ `Kết thúc` (tự động khi tới giờ, hoặc **dừng và công bố thủ công**) → `Công bố` / `Công khai kết quả`.

**Hạn chế đã ghi trong tài liệu test:** *«Chưa tích hợp với Tham gia phiên họp nên chưa khởi chạy
được phiếu từ nơi sử dụng (Phiên họp)»*.

Đã tích hợp phiếu vào phiên từ 2026-10-08 (`D-27`). Case chạy phiếu trong phiên **chấm Pass/Fail**, không còn Blocked mặc định. Vẫn phải xác nhận tham gia hoặc đồng ý ủy quyền rồi mới được khởi chạy phiếu, biểu quyết, xem kết quả (`D-04` mục 3). Phiên đã Công bố cho phép chạy phiếu trước; khi phiên kết thúc thì phiếu vẫn tiếp tục chạy, người dùng vào chính phiếu đó để kết thúc thủ công. Khi **hủy phiên họp** mà phiếu vẫn đang chạy, hệ thống phải **hiển thị cảnh báo** với 2 hướng xử lý: (1) Bỏ qua để chỉ hủy phiên họp, phiếu vẫn chạy độc lập; (2) Đi đến màn phiếu để người dùng chọn dừng phiếu (**`D-39`**, đóng `Q-HKG-182`).

**Nguồn:** `Test report Quản lý phiếu biểu quyết.xlsx` · `Test Report Quản lý mẫu phiếu biểu quyết.xlsx` · `D-10` · `D-12` · `D-14`

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Phiên họp** | một cuộc họp cụ thể, có ngày giờ | *Loại phiên họp* — danh mục phân loại, không phải cuộc họp |
| **Nội dung** | một mục trong chương trình phiên họp; một phiên có nhiều nội dung, mỗi nội dung có tài liệu và chỗ ngồi riêng | *tài liệu* |
| **Công bố** | (1) duyệt phiên xong và phát thông báo mời · (2) badge trạng thái phiên trên Figma · (3) công bố kết quả phiếu (= «Công khai kết quả» trên mobile, `D-12`) | *Gửi duyệt* — mới xin duyệt; đừng nhầm ba nghĩa — ghi rõ ngữ cảnh khi assert |
| **Phiếu biểu quyết** | phiếu lấy ý kiến / biểu quyết trong hoặc ngoài phiên | Frame Figma «Phiếu bầu» — **không dùng** (`D-14`) |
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
| **BASE_URL** | `https://imeeting.ddns.net/` — **test/dev** (cũng ghi trong `account.md`) |
| Đăng nhập | **Từ 2026-10 (FE «iMeeting»):** landing `/` → `/auth/login` (OIDC) → app dưới `/admin/…` (`/admin/meetings`, `/admin/scheduler`…). Route cũ `/meetings`, `/scheduler`… → 404. Đối chiếu đầy đủ: `testcases/IMPACT-iMeeting-20261006.md` |
| **Reset DB 2026-10** | Hệ đã reset dữ liệu cùng đợt deploy FE mới: mất toàn bộ user test, `QA_Qc`, `QA_QC2`, phiên `QA-AUTOTEST-*`. Đã seed lại 2026-10-06 — xem §7 · `D-21` · `D-22` |
| **APK Android** | ⚠ CHƯA CÓ đường nhận / version — điền vào `testcases/CHECKLIST-APK-20260825.md` khi có file (mốc 2026-08-25 · `D-06`) |
| **Hệ khác cùng tồn tại** | Không có — chỉ một hệ (QA xác nhận 2026-08-19) |
| Tài khoản | `account.md` (gitignore) — `admin_A` · `chu_tri` · `thu_ky` · `quan_tri` · `nguoi_duyet_tl` · `nguoi_chuan_bi_tl` · `ho_tro` · `thanh_vien` · `khach_moi` · `quan_ly` · `nguoi_uy_quyen` · `dv2_user`. Đủ 10 vai trò tài liệu + Đơn vị thứ hai (`Phòng Hành chính - Tổ chức`). **Q-HKG-01 ĐÃ ĐÓNG** (`D-38`). Tạo lại: `node projects/HKG/seed-users-imeeting.js` và `node projects/HKG/seed-don-vi-thu-hai.js` |
| **Được mutate dữ liệu** | **CÓ — tự do** |
| **Có dữ liệu thật của người dùng** | **KHÔNG** — dữ liệu giả |

Vì là môi trường test dữ liệu giả: **được** chạy lane `security` và case tải nặng. Vẫn phải dọn dữ
liệu sau mỗi case (`D-01`) và đặt tiền tố `QA-AUTOTEST` cho mọi đối tượng tạo ra.

---

## 7. Fixture giữ lâu (`D-01`)

Ngoài các mục dưới đây, mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.
Mỗi fixture phải đủ 4 thứ: tên có tiền tố · giữ để làm gì · ai chịu trách nhiệm · cờ dọn riêng — và
có lịch quét.

| Tên | Giữ để làm gì | Chịu trách nhiệm | Cờ dọn |
|---|---|---|---|
| `QA-AUTOTEST-FIX-QC` — phiên **Công bố**, 6 thành phần (chủ trì · thư ký · 2 thành viên · hỗ trợ · người duyệt TL) | thay `QA_Qc` — **chỉ đọc**: Quản trị phiên / thành phần (SM_73/74, REG_139–160). **Không** Bắt đầu / sửa | QA (Phuong) | `node projects/HKG/seed-fixtures-imeeting.js --purge` |
| `QA-AUTOTEST-FIX-QC2` — phiên **Công bố**, cùng 6 thành phần | thay `QA_QC2` — **tiêu hao**: Bắt đầu phiên, tài liệu (SM_08, recheck L-01/L-02). Dùng xong → `--reset-qc2` để tạo lại | QA (Phuong) | `--purge` · `--reset-qc2` |
| `QA-AUTOTEST-SEED-KEEP-SOURCE` — phiên **Bản nháp** | nguồn Sao chép ổn định (SM_85, REG_010) | QA (Phuong) | `--purge` |
| `QA-AUTOTEST-FIX-LOAI-W2` — Loại phiên họp **Hoạt động** (seed 2026-10-12) | thay «Phiên họp Thường kỳ UBND» (đang **Không hoạt động**, không đảo được từ phía QA) làm Loại cho mọi phiên QA-AUTOTEST wave 2+ | QA (Phuong) | ⚠ **chưa có cờ dọn trong script** — dọn tay ở `/admin/meetings/types`; chưa có lịch quét |
| `QA-AUTOTEST GATE-TPL TYPE` / `ROOM` và `QA-AUTOTEST U247_KEEP Loại` / `Phòng` | loại + phòng mẫu khi tenant không còn phiên để copy typeId/locationId; tên U247_KEEP là chuỗi runner wave 2 đang chọn | QA (Phuong) | `node --use-system-ca projects/HKG/seed-gate-catalog.cjs --purge` |
| 10 user `QA-AUTOTEST <vai trò>` (alias trong `account.md`, trừ `admin_A`) | tài khoản test các vai trò — DB reset làm mất (`D-22`) | QA (Phuong) | `node projects/HKG/seed-users-imeeting.js --purge` |

**Lịch quét:** đầu mỗi đợt test chạy `seed-users-imeeting.js` rồi `seed-fixtures-imeeting.js` (idempotent —
chỉ tạo cái còn thiếu, in trạng thái hiện tại). Danh mục GATE-TPL: đầu mỗi đợt chạy `seed-gate-catalog.cjs` nếu OData loại/phòng trống; dọn bằng `--purge` khi kết thúc đợt. Fixture lệch trạng thái (vd FIX-QC không còn Công bố) →
báo môi trường trước khi chạy batch, không chạy trên fixture bẩn.
Thời gian 2 phiên FIX: 08:00 06/10/2026 → 17:00 05/12/2026 — **hết hạn sau 05/12/2026**, phải tạo lại.

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ/kỹ thuật đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | danh sách câu cần xác nhận; các câu đợt này đã chốt tại D-42–D-45 |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/HKG_doc/` | tài liệu nguồn khách gửi, giữ nguyên cấu trúc |
| `docs/figma/` | snapshot Figma (`.md`) + `REVIEW-mobile-vs-desktop.md` — đọc trước khi gen TC UI |

**Tài liệu nguồn đáng đọc nhất**, theo thứ tự:

1. `Thao tác cho từng thành phần tham gia.xlsx` — ma trận vai trò × thao tác, 4 sheet
2. `Phân tích nghiệp vụ tham gia cuộc họp.docx` — quyền theo vai trò + story telling một phiên họp
3. `Module Họp Không Giấy.xlsx` — 9 module, ~180 use case, có điểm độ phức tạp
4. `ecabinet_hdsd_nguoi-dung_v2.4.pdf` / `ecabinet_hdsd_quan-tri_v2.4_dang.pdf` — hướng dẫn sử dụng
5. `1. Tài liệu dự án/Tài liệu Test/` — **9 test report đã có sẵn**, dùng lại được làm cơ sở case

**12 file `.mp4` / `.m4a`** và **4 file `.vsdx` / `.mdj`:** coi **thừa** cho nghiệp vụ HKG (`D-11`).
mp4 thuộc VBĐH (sản phẩm khác). Không bắt buộc đọc khi gen/chạy TC.

### Thiết kế Figma

`Danh sách liên kết thiết kế.xlsx` §Meeting — **13 tính năng**; một số dòng thiếu link trong xlsx —
QA chọn phương án A ngày 16/10/2026 (D-45): tiếp tục dùng snapshot hiện có cùng decisions.md; bổ sung link còn thiếu sau, không chặn kiểm thử chức năng.

| # | Tính năng | Trạng thái TK | Figma |
|---|---|---|---|
| 1 | Sơ đồ chỗ ngồi | Đã Duyệt | [`2NdPgNko…`](https://www.figma.com/design/2NdPgNkoI9YUfXRnopWuB4/) |
| 4 | Cuộc họp nhiều nội dung | Đã Duyệt | [`sj0hC3og…`](https://www.figma.com/design/sj0hC3og66I9uLN7fThxgK/) |
| 7 | Màn hình chờ | Đã Duyệt | [`vwzdcoTK…/Meeting`](https://www.figma.com/design/vwzdcoTKWnoD00ivYwg7dK/Meeting?node-id=180-4202) |
| 9 | Quản lý phòng họp | Đã Duyệt | [`VLzJ7VR7…`](https://www.figma.com/design/VLzJ7VR7hNks9dQmJHwwwY/) |
| 12 | Quản lý lịch họp | Đã Duyệt | [`Nllv3L13…`](https://www.figma.com/design/Nllv3L13UHK2mq9udoI1X7/) |
| 13 | **Tham gia họp** | **Chờ Duyệt** | *(không có link trong xlsx)* |
| — | **App mobile (Họp không giấy)** | Nguồn UI mobile hiện tại (`D-16`) | [`WtuE9…`](https://www.figma.com/design/WtuE9ORJoVtuDoteTgj8pW/Hop-khong-giay?node-id=4-931) · snapshot `docs/figma/hop-khong-giay-mobile.md` |
| 2·3·5·6·8·10·11 | Cấu hình quản lý đơn vị · Loại phiên họp · Phiếu biểu quyết · Quản lý khách mời · Quản trị phiên họp · Quản lý nhóm tổng hợp · Cấu hình trưởng đơn vị | Đã Duyệt | *(thiếu link xlsx — bổ sung sau theo D-45; phiếu/khách mời có trong snapshot `sj0hC3og…`)* |

**File đã kéo về repo** (`docs/figma/`, 2026-08-20 · `decisions.md` D-05):

| Snapshot | File key | Vai trò khi gen TC |
|---|---|---|
| `hop-khong-giay-mobile.md` | `WtuE9ORJoVtuDoteTgj8pW` | Lane **mobile** (auth, lịch, diễn biến, phiếu, tài liệu trong phiên) |
| `cuoc-hop-nhieu-noi-dung.md` | `sj0hC3og66I9uLN7fThxgK` | Lane **web** CRUD phiên / phiếu / khách mời |
| `meeting.md` | `vwzdcoTKWnoD00ivYwg7dK` | Lane **web** màn chờ + quản trị phiên |
| `REVIEW-mobile-vs-desktop.md` | — | So sánh lệch chữ / phạm vi — đọc trước blueprint |

**File Figma gốc của Meeting (web):** `https://www.figma.com/design/vwzdcoTKWnoD00ivYwg7dK/Meeting`
(QA cung cấp 2026-08-19). Node `180-4202` là màn hình chờ.

> Assert badge phiên / trạng thái phiếu / thuật ngữ theo `D-08` · `D-10` · `D-12` · `D-14` · `D-16`.
> OTP: có mã là đủ (`D-13`). Roadmap phase Meeting: **D-06**.
>
> Và lưu ý: **thiết kế ≠ hệ thống thật**. Figma nói cái gì *được vẽ ra*, không nói cái gì *đã dựng đúng*.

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
node projects/HKG/seed-batch-data.js             # seed thư viện TL + phiên (hoặc tự chạy trong run-all-real)
node projects/HKG/run-all-real.js                # batch full — seed trước, cleanup sau
```

**Seed bắt buộc trước assert thư viện / lifecycle** (`D-01` · `K-02`): không PASS khi
`DocumentLibrary` còn «No records» hoặc lưới phiên không có nguồn Sao chép. Script
`seed-batch-data.js` tạo PDF `QA-AUTOTEST-SEED-*` vào Thư viện cá nhân → Tài liệu của tôi,
và phiên Bản nháp / Chờ duyệt / Công bố (cố gắng).

**File seed / demo / Biểu mẫu** (`D-106`): nguồn chuẩn `shared/seed-documents/hanh-chinh/`
(`bieu-mau/` · `tai-lieu-phien/` · `so-do/`). Nội dung phải là văn bản hành chính nguyên chất —
không stub «QA-AUTOTEST» trong tệp; `upload-fixtures` chỉ cho case biên.

**Fixture giữ lâu:** xem §7 (đăng ký lại 2026-10-06 sau reset DB). `seed-batch-data.js` và một số
script cũ còn dùng route + selector hệ cũ; dùng các runner iMeeting `run-w*` / `run-wave*` sau khi qua cổng môi trường.

**Bộ TC đang dùng (iMeeting, từ 2026-10-06):** `testcases/testcase_HKG.xlsx` — một sheet một chức năng,
sinh bằng `gen-testcase` mode manual, tài liệu ở `testcases/imeeting/` (kế hoạch phạm vi · blueprint · Jordan review ·
charter · câu hỏi · `MAP-cu-moi.md`). Xuất lại: `node testcases/imeeting/xuat-testcase-excel.js` (giữ kết quả đã chạy theo ID).
- **Wave 1 (đã có):** Loại phiên họp 157 · Phòng họp 152 · Khách mời 152 = **461 TC** (`HKG_LPH_` · `HKG_PH_` · `HKG_KM_`).
- **Wave 2 (đã có):** Phiên họp - Danh sách 92 · Tạo sửa 164 · Vòng đời 84 = **340 TC** (`HKG_DSP_` · `HKG_TSP_` · `HKG_VDP_`).
- **Wave 3 (đã có, 2026-10-07):** Màn chờ 104 · Ủy quyền 87 · Trong phiên - Điều hành 112 · Trong phiên - Diễn biến 100 = **403 TC**
  (`HKG_MC_` · `HKG_UQ_` · `HKG_DHP_` · `HKG_DBP_`). Trước lượt chạy đầu: gán `quan_ly` làm QL lịch Phòng Công nghệ thông tin (D-26).
- **Wave 4–7 (đã sinh):** các màn tài liệu, quản trị phiên, phiếu, thư viện, đăng nhập, trang chủ, lịch,
  nhắn tin/hỗ trợ và phân quyền tổng đã có trong cùng workbook.
- **2026-11-26 (D-105):** sheet `Đơn vị` (`HKG_DV_*` 38) · `Nhóm tổng hợp` (`HKG_NTG_*` 41, ≠ `HKG_NTH_` Nhắn tin) · `Mời ĐV-Nhóm` (`HKG_MOI_*` 29); hồi quy `HKG_UQ_88…92` · `HKG_PLB_80…82` + siết `PLB_68`/`UQ_52–53`. Jordan «tất cả» đã áp. Blueprint + Jordan: `testcases/imeeting/blueprint_DonVi_NhomTongHop_20261126.md`.
- **2026-11-27 (D-106):** **Cấm PASS giả / test nông** khi chạy HKG — PASS chỉ khi đo đúng bước TC đúng lớp (UI≠API); cấm map sai ID; bug đã biết → FAIL/BLOCKED FEATURE không vòng PASS; lượt nông → INVALIDATED. Chi tiết `decisions.md` D-106. Runner `run-d105-full.js` đã siết.

**Bàn giao lượt chạy 15/10/2026:** hồ sơ sheet đã gỡ khỏi workbook ngày 22/10/2026, lưu tại
[workbook-archive-20261022](results/workbook-archive-20261022/README.md).
`results/PHAN-LO-20261015.md` tóm tắt lô ưu tiên. Nhiều JSON/ảnh cũ bị Git bỏ qua nên các verdict
chỉ còn trong Markdown được ghi là **lịch sử**, chưa tự nhập PASS/FAIL vào cột K. Hai batch
`INVALIDATED` không được trích kết quả. Các case còn `PENDING/⚠` và lane security không nằm trong lô chạy.
Mỗi tester dùng RUN_ID riêng, dọn và đọc lại sau từng case; ghi kết quả có bằng chứng vào cột K/L của sheet chức năng.

**Bộ TC cũ (UI trước iMeeting) — đã chuyển vào lưu trữ 2026-10-06:** `testcases/_luu-tru-UI-cu/` —
`testcase_HKG_shared_20260828.xlsx` (427 TC `HKG_SM_*` · `HKG_REG_*`, đã áp #1–#10 của `IMPACT-iMeeting-20261006.md`)
kèm script sinh, `tc-data/`, blueprint, charter, Jordan review, câu hỏi Q-22…40, RUN-STATUS, phân công 2 QA.
Chỉ để đối chiếu và truy vết (BUG-LIST còn trỏ `HKG_SM_08`, `HKG_REG_220`), **không sửa thêm, không chạy**.

**Mốc APK Android 2026-08-25** (đủ tính năng / chạy được, chưa săn lỗi):
`testcases/CHECKLIST-APK-20260825.md` · phạm vi `D-07` · phase `D-06`.

**Phân công 2 QA (Web + App, bộ cũ):** `testcases/_luu-tru-UI-cu/PHAN-CONG-2QA-20260828.md` — chia 13 nhóm MOD + APK
checklist theo miền nghiệp vụ (QA-1 vòng đời phiên & chuẩn bị · QA-2 trong phiên & phiếu).

Đã có các runner iMeeting `run-w*.js` / `run-wave*.js` cho một phần case; trước khi dùng cần qua cổng
`run-tc` và so rule mới D-38/D-39. 9 test report của khách (baseline web) nằm ở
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
- **Mục «chưa ưu tiên»** trong sheet `Tham gia phiên họp`: **không test** phase này (`D-17`).
- **Nhắn tin** (icon «Trò chuyện») chưa làm, để phase sau (`D-88`). Không chạy case nhắn tin trong đợt này. Hỗ trợ không nằm trong câu này.
- Tài liệu test cũ ghi *«chưa tích hợp Tham gia phiên họp»* cho phiếu biểu quyết — **kiểm lại trước
  khi viết case**; nếu còn đúng thì đó là `BLOCKED`, không phải `FAIL`.

### Mốc chạy tiếp 15/10/2026
Lô gần nhất bị ngắt: Wave 6 Sơ đồ chỗ ngồi. Đã chạy tiếp SDC_91 và SDC_93, cả hai BLOCKED do dụng cụ; đã dọn dữ liệu của lượt mới và phần tồn đã xác định. Chi tiết và việc tiếp theo: [mốc tiếp tục](results/RESUME-20261015.md).


Chạy tiếp chiều 15/10: TSP_11/13/40 đạt; SDC_98/104 BLOCKED do luồng automation chưa đủ. Đã dọn dữ liệu và cập nhật workbook. Xem [báo cáo chạy tiếp](results/CONTINUE-20261015.md).


### Fixture chuẩn bị lô 334 case — 15/10/2026

- Tiền tố: `QA-AUTOTEST-READY-KEEP`; pool tối đa 15 user cùng đơn vị CNTT và 3 user/role chỉ quyền mẫu phiếu (thiếu Create/Edit/Delete tương ứng). Mục đích: TSP_104, MP_04/05/06 và kiểm quyền bằng tài khoản cô lập; không đổi quyền user dùng chung.
- Chịu trách nhiệm: người vận hành QA HKG của lô chạy hiện tại. Credential chỉ lưu cục bộ tại `.env.readiness.local` (gitignore); báo cáo dùng alias.
- Dựng/kiểm lại: `node --use-system-ca projects/HKG/prepare-readiness-20261015.js --prepare`.
- Cờ dọn riêng: `node --use-system-ca projects/HKG/prepare-readiness-20261015.js --purge`; xóa theo ledger ID và tiền tố, đọc lại 404 mới xác nhận sạch. Không đụng alias chuẩn của dự án.
- Lịch quét: đầu mỗi batch chạy cùng script với `--purge-expired`; hạn fixture 22/10/2026 00:00 UTC+7; kết thúc đợt chạy dùng `--purge` ngay, không chờ hết hạn. Seeder không tự làm mới ngày hết hạn.

Fixture READY-KEEP mở rộng: 1 user riêng ở đơn vị thứ hai (alias ready_unit2) và 1 nhóm QA có 2 thành viên, phục vụ TSP_162/PLQ_69/PLB_71. Dựng bằng readiness-extra-fixtures.js; dùng cùng ledger, chủ quản, hạn và cờ dọn --purge ở trên (nhóm được xóa trước user).


Fixture READY-KEEP thư viện: 1 thư mục cá nhân admin_A tên cùng tiền tố, 2 PDF nhỏ tổng hợp QA-TL1/QA-TL2 để chuẩn bị các case trùng tên/chia sẻ. Seed: readiness-library-fixtures.js. Cùng trách nhiệm, hạn 22/10, lịch quét đầu batch và --purge ở trên; thư mục được dọn trước user. Không lưu file nghiệp vụ thật.


Fixture hết hạn TLT_52 (ngoại lệ giữ lâu đã đăng ký): tên `QA-AUTOTEST READY_KEEP_TLT52 <RUN_ID>`, dùng 2 file tổng hợp TL1 có hạn và TL2 không hạn làm đối chứng. Dựng ngày 15/10/2026, hạn 16/10, kiểm từ 17/10 (D+2), phiên ngày 18/10 (D+3). Người vận hành QA HKG chịu trách nhiệm. Ledger `.env.readiness.local` ghi ID và ngày kiểm sau khi xác minh seed. Cờ dọn: prepare-readiness-20261015.js --purge; dọn ngay sau kiểm ngày 17/10, quét quá hạn đầu mỗi batch và mốc cứng 22/10. Không xóa fixture này bằng sweeper trong thời gian chờ; nếu seed thất bại thì script dọn ngay và không đăng ký ID giữ lại. Không thay đổi bước/expected testcase.

### Rà soát điều kiện 334/493 — 15/10/2026
Báo cáo [điều kiện, seed và nguyên nhân thiếu trạng thái](results/readiness-20261015/READINESS-REPORT.md); danh sách từng ID trong hai CSV và hai sheet hỗ trợ workbook. 451 NOT_RUN trừ 117 security còn 334; có thêm 4 case security thiếu nhãn cần giữ ngoài lô chức năng. Seed không phải verdict testcase.

GME_109 — QA xác nhận ngày 16/10/2026 chưa có hộp thư test/mail sink có quyền đọc (D-44). Giữ BLOCKED phần kiểm email thực nhận; các bước còn đủ điều kiện được kiểm riêng. Đầu việc gỡ chặn: QA/người quản trị cấp kênh nhận email và cấu hình cục bộ; toast gửi thành công chưa đủ PASS.

TLT_52 chưa seed thành công: đọc lại hạn tài liệu vẫn null; phiên thử đã dọn, left=0. Đăng ký fixture ở trên chỉ áp dụng khi seed/readback thành công, hiện không có phiên hết hạn được giữ lại. Thư mục READY-KEEP nằm trong Thư viện cá nhân → Tài liệu của tôi.

### Fixture tạm trong lô DSP 493 — 15/10/2026
- Tiền tố nhận diện: `QA-AUTOTEST <RUN_ID>-P<PID>`; lượt hiện tại `202610151810-P26184`. Phiên phân trang/tìm kiếm và danh mục QA được dùng chung giữa các check để đối chiếu cùng bộ dữ liệu; không phải dữ liệu nghiệp vụ thật.
- Chủ quản: người vận hành QA HKG của lô hiện tại. Chỉ giữ trong khi tiến trình lô DSP còn chạy.
- Dọn riêng: finally của `run-ready-dsp-20261015.js`; khôi phục khi runner đã dừng: `node --use-system-ca projects/HKG/cleanup-ready-dsp-token.js --purge-token <RUN_ID>-P<PID>`. Guard từ chối dọn khi PID còn sống; dọn đúng tiền tố và đọc lại phiên/phòng/loại.
- Lịch quét: ngay khi DSP đóng lô và đầu mỗi lô kế tiếp; nếu runner chết thì dọn bằng cờ trên trước khi tiếp tục. Không dọn các fixture READY-KEEP bằng sweeper này.

### Fixture tạm lô SDC bổ sung — 15/10/2026
- Tiền tố `QA-AUTOTEST SDC_<tag> <RUN_ID>`: phòng có ảnh/phòng không ảnh và phiên nền dùng chung để kiểm popup, lọc, xếp chỗ. `SDC_P2run` dành cho SDC_96 với giờ bắt đầu trước hiện tại 5 phút; phải xác nhận trạng thái thật rồi kết thúc trước dọn.
- Chủ quản: người vận hành QA HKG của lô hiện tại; chỉ giữ khi runner còn chạy.
- Dọn: cuối `run-ready-sdc-20261015.js` (phiên trước, phòng sau); khôi phục có cờ `node --use-system-ca projects/HKG/cleanup-ready-sdc-run.js --purge-run <RUN_ID>`. Guard PID không dọn lượt đang chạy; chỉ xóa đúng tiền tố/run ID và đọc lại.
- Lịch quét: ngay khi lô SDC đóng, đầu lô kế tiếp; nếu runner chết phải gọi cờ dọn trước khi tiếp tục. File ảnh tạm chỉ xóa khi realpath xác nhận đúng thư mục `qa-sdcp2-*` con trực tiếp của thư mục tạm hệ thống.

### Fixture tạm các nhóm QTP đo lại — 15/10/2026
- Tiền tố `QA-AUTOTEST QTP… <RUN_ID>`: phiên/tài liệu dùng chung trong nhóm kiểm lưới và quyền; chủ quản người vận hành QA HKG lô hiện tại. Chỉ giữ trong lượt QTP đang chạy; ID và bằng chứng cleanup nằm trong RESULT.json.
- Dọn riêng: `cleanupAll()`/sweeper của run-ready-qtp-a/b-20261015.js. Khôi phục sau khi hàng đợi QTP dừng: `node --use-system-ca projects/HKG/cleanup-ready-qtp-run.js --purge-run <RUN_ID>`; từ chối khi lô QTP còn RUNNING; chỉ xóa đúng tiền tố/run và đọc lại.
- Lịch quét: ngay khi từng lô QTP kết thúc, đầu lô kế tiếp; sau crash phải dọn trước khi đóng đợt test. Không chạm fixture READY-KEEP.

### Dừng đợt chạy 16/10/2026 theo yêu cầu QA
Đã hoàn tất case đang dở, ghi kết quả và dọn dữ liệu; các case còn lại giữ để chạy sau. Xem [báo cáo chốt lượt](results/resume-20261016/BATCH-REPORT.md). Không có bug ticket mới.

### Điều kiện người duyệt tài liệu — chốt 16/10/2026
Người được giao duyệt tài liệu phải được thêm vào thành phần phiên thì mới được duyệt; chỉ gán trường Người duyệt tài liệu chưa đủ. QA xác nhận tại [D-42](decisions.md). Áp dụng khi dựng tiền đề TLC_82 và các case tương ứng.

### Đổi thời gian phiên — chốt 16/10/2026
Đổi giờ bắt đầu không tự dời giờ kết thúc. Nếu kết thúc không sau bắt đầu thì chặn Lưu, yêu cầu sửa. Ví dụ 09:00–11:00 → đổi bắt đầu 14:00: kết thúc vẫn 11:00, chưa được Lưu. QA chọn phương án B tại [D-43](decisions.md); ảnh hưởng TSP_135 và các case đổi thời gian liên quan.



### Nguồn tra cứu trạng thái chạy thống nhất
Khi hỏi còn case nào chưa run, đọc [sổ trạng thái hiện tại](results/RUN-STATUS.md) hoặc [danh sách từng ID](results/RUN-STATUS.csv). Đây là nơi đối chiếu đủ 2.940 ID; phân biệt có kết quả, chỉ có lịch sử, chưa có kết quả, chưa xác minh và INVALIDATED. Các note ngày 14–16/10 giữ làm lịch sử, không dùng tổng cũ để trả lời hiện trạng. Sau khi ghi kết quả mới, đồng bộ bằng `node projects/HKG/sync-run-status.js`.

### Chạy lại QTP_51 và N6 — 16/10/2026
QA cho phép log nếu còn FAIL. Cả hai còn tái hiện: QTP_51 không trim lý do từ chối (L-06), N6 lấy ứng viên quản lý lịch trả HTTP 500 (L-07). Đã ghi sổ bug, QTP_51 cleanup còn 0; N6 chỉ đọc. Đã log [ADO #8312](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8312) và [ADO #8313](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8313), có ảnh bằng chứng. Xem [báo cáo và bằng chứng](results/recheck-two-20261016/BATCH-REPORT.md).

### Căn cứ đối chiếu UI — QA chốt 16/10/2026
Theo yêu cầu QA: các case UI lấy giao diện hệ thống hiện tại làm căn cứ đối chiếu (bố cục, font, màu, nhãn, vị trí control); không tự đặt ngưỡng pixel hoặc kết luận lỗi chỉ vì khác ảnh/thiết kế cũ. Khi hệ thống đổi, ghi rõ quan sát và bằng chứng tại thời điểm chạy. Chỉ dẫn này không đổi kỳ vọng logic: validation bắt buộc, trùng dữ liệu, quyền, trạng thái, lưu/xóa và vòng đời vẫn theo spec cùng decisions.md. Không tự đổi verdict lịch sử thành PASS; case hỗn hợp ghi kết quả riêng từng phần đã kiểm.

Ủy quyền (QA chốt 16/10/2026, D-46): vẫn hiển thị chính người thao tác trong danh sách, nhưng không cho tick chọn chính mình. Xem [quyết định D-46](decisions.md#d-46--ủy-quyền-hiển-thị-chính-mình-nhưng-không-cho-chọn-2026-10-16).

**Đầu việc kiểm tra còn treo (19/10/2026):** [UQ_41 — kiểm hai nhánh cảnh báo bận](pending/uq41-kiem-tra-them.md), đang BLOCKED ở bước lưu ủy quyền tiền đề HTTP 500; nghiệp vụ đã chốt D-40. Lỗi chặn đã log [ADO #8384](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8384), QA yêu cầu Priority 1.

**QA chốt danh sách 10 FAIL ngày 19/10/2026:** duyệt log LPH_51, LPH_54, TLC_18, DHP_38, TCH_35, LH_12, PLQ_94 (D-53); TCH_21 và MP_38 kiểm tay đúng kỳ vọng, không log; PLB_58 chấp nhận toast hiện tại (D-54). Xem [hồ sơ đối chiếu](results/qa-log-next10-20261019/TRIAGE-REPORT.md) và [các mục không log](not-a-bug.md). Không đổi verdict lịch sử.

**QA chốt danh sách tiếp theo ngày 19/10/2026:** chín lỗi lịch sử theo D-55; KM_116 đo lại hash ảnh PASS và loại khỏi log do bộ chấm cũ sai (D-56). Xem [hồ sơ xử lý](results/qa-log-third10-20261019/TRIAGE-REPORT.md). Không sửa testcase hoặc verdict lịch sử.

**Ngày sinh khách mời (D-57, QA chốt 19/10/2026):** HKG_KM_94 nhập ngày không tồn tại 32/04/2009 rồi chuyển focus được xóa trống ô, không bắt buộc báo lỗi. Đã cập nhật kỳ vọng; giữ kết quả chạy lịch sử.

**PLB_26 kiểm lại 19/10/2026:** seed mới đọc lại đủ hai phương án; UI chọn 1 rồi 2 chỉ còn 2 được chọn, PASS; dọn còn 0. [Bằng chứng](results/plb26-fresh-1792404740772/RESULT.json).

**Xử lý danh sách 50 mục ngày 19/10/2026:** [kế hoạch và kết quả](results/qa-disposition-50-20261019/REPORT.md). ⚠ CHƯA CHỐT: [nhóm chờ xác nhận QA50](pending/qa50-cho-xac-nhan-20261019.md). Các số thứ tự là tham chiếu hội thoại, không tái sử dụng mã Q-HKG.

**Fixture tạm QA50 tiếp tục 20/10/2026:** các phiên `QA-AUTOTEST DH_T1 <RUN_ID>`, `DH_T2P`, `DH_A`, `UNIT_U8`, `KLP2` chỉ dùng chung trong chuỗi case điểm danh/ủy quyền/kết luận cần cùng trạng thái tiền đề; không giữ qua đợt chạy. Người vận hành QA HKG chịu trách nhiệm. Cờ dọn riêng: `node --use-system-ca projects/HKG/qa50-cleanup-run-20261020.cjs <RUN_ID>` (không chạm KEEP/FIX/SEED, đọc lại theo Id). Lịch quét: ngay sau từng nhóm trong `resume-qa50-20261020.cjs`, quét cuối trước bàn giao; nếu bị ngắt thì dọn các Run ID trong `results/qa50-resume-20261020/RUN-JOBS.json` trước lượt tiếp theo. Các bản ghi nghiệp vụ riêng của case vẫn phải dọn ngay sau case.


### QA chốt hai lỗi ngày 20/10/2026
- Khi tạo phiên, **giấy mời không bắt buộc**; chặn Lưu chỉ vì thiếu giấy mời là lỗi (D-58, thay phần cũ D-36 R-27).
- Phải có lối vào **Thông tin tài khoản** và trang truy cập được; /Account/Manage trả HTTP 500 cùng việc thiếu mục UI là lỗi cần sửa (D-59; đóng QA50 #43 về phạm vi). Chưa chốt trường dữ liệu hay quyền chỉnh sửa.
- Sổ gốc: [L-64 và L-65](defects/BUG-LIST.md). Chưa chạy lại trong lượt log; chưa sửa testcase hoặc verdict lịch sử.

Fixture tạm bổ sung: `QA-AUTOTEST QA50_ABSENCE_DIRECT <RUN_ID>` dùng chung trong chuỗi DHP_110 → DHP_109 → DHP_59 để đối chiếu chuyển trạng thái và bộ đếm. QA HKG vận hành chịu trách nhiệm; không giữ ngoài lượt chạy. Dọn riêng theo Run ID bằng `qa50-cleanup-run-20261020.cjs <RUN_ID>`; `qa50-absence-direct-20261020.cjs` dọn trong finally, quét xác minh lại ở cuối đợt và trước lượt tiếp theo nếu bị ngắt.

**QA50 tiếp tục ngày 20/10/2026:** đã khép lịch tám nhóm còn dở, đối soát bằng chứng và đồng bộ kết quả workbook; [báo cáo](results/qa50-resume-20261020/BATCH-REPORT.md). Năm kỳ vọng QA đã chấp nhận được cập nhật gia tăng; kết quả lịch sử của năm case giữ nguyên. ⚠ Còn chờ QA: [các mục còn cần đối chứng](pending/qa50-cho-xac-nhan-20261019.md) và [các vế thực thi chưa đủ điều kiện](pending/qa50-tiep-tuc-20261020.md).

Giờ bắt đầu đã qua trong hôm nay: phải chặn Lưu, không tạo phiên (D-70, QA chốt 20/10/2026; đóng Q-HKG-272).

**QA50 đã chốt hồ sơ thực thi 20/10/2026:** BLOCKED 5 · PASS 16 · RECORDED 2 · FAIL 4 / 27 case. Cleanup đã kiểm độc lập: meeting và thư mục/canary của đợt còn 0; [báo cáo](results/qa50-resume-20261020/BATCH-REPORT.md). Danh sách QA50 đã cập nhật sau D-69; Q-HKG-272 đã chốt D-70; các đầu việc đối chứng còn lại ghi trong pending. Các FAIL chưa tự log ADO.

### QA xác nhận bổ sung 20/10/2026
- D-64: Chủ trì và Thư ký phải khác người; được để trống Thư ký.
- D-65: quản lý mở Chờ duyệt có Lưu.
- D-66: xóa thành viên phải đưa khỏi phòng và thu hồi quyền vào phiên.
- D-67: Chủ trì/Thư ký thấy mọi kết luận; người tham gia thấy theo phạm vi phiên/nội dung. Quyền sửa/xóa mọi kết luận của Chủ trì/Thư ký theo D-36 R-35, không còn chờ Q-HKG-208.
- D-68: tắt Tự động duyệt mở ô Người duyệt; không nhầm với ô Truy cập tài liệu.
- D-59: Thông tin tài khoản thuộc phạm vi, thiếu UI/HTTP 500 là lỗi đã log #8406.
- QA50 #31 đã chốt D-69: đổi tiêu đề bằng icon bút sau upload trước Lưu phiên, không bắt buộc ở File chờ xác nhận.

**Chạy tiếp theo xác nhận QA 20/10/2026:** [báo cáo kết quả và bằng chứng](results/qa-confirm-20261020/BATCH-REPORT.md). Đã cập nhật testcase theo D-64–D-68 và chạy lại các case bị ảnh hưởng. HKG_TSP_87 đang BLOCKED chờ triển khai D-64; HKG_DHP_89 tái hiện sau ticket #5502 (Done), đã log lại #8418; HKG_DHP_20 được INVALIDATED do bộ đọc bỏ sót đếm ngược m:ss; TLC_68 chưa kết luận. Ticket cũ HKG_TCH_16 #8406 đã tái hiện, không tạo trùng.


### QA50 — chốt D-69 ngày 20/10/2026
Popup sơ đồ chỉ hiện ảnh; chọn ảnh qua hộp file là đủ; tên loại phiên chặn Tab/xuống dòng. Bộ lọc Kết luận lọc theo nội dung phiên, khác dropdown cạnh ô tạo. Menu Thư ký theo quyền cấp thực tế. Đổi tên giấy mời bằng icon bút sau upload, trước Lưu phiên; không yêu cầu tại hộp chờ. LH_46 QA không thấy mất sự kiện.
Đã chốt nghiệp vụ tại [D-69](decisions.md); [đầu việc đối chứng](pending/qa50-tiep-tuc-20261020.md). Q-HKG-272 đã đóng: chặn giờ đã qua trong hôm nay theo D-70.

Đối chiếu D-69: PH_101 đã log #8419 (L-69), LPH_72 đã log #8420 (L-70). LPH_91 là Automation Issue; Thư ký có quyền cấp thực tế, không log TCH_13 theo giả định cấm menu. [Hồ sơ](results/qa-followup-confirm-20261020/REPORT.md).

Bổ sung D-71: khi xem chi tiết phiên, bấm X mở popup xác nhận rời phiên. Không chấm lỗi chỉ vì màn chưa đóng khi chưa xử lý xác nhận.

D-70: TSP_70 đã log [#8421](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8421); Q-HKG-272 đã đóng. D-71: X mở xác nhận rời phiên, không log LH_45 theo phép đo đóng ngay.


### Chạy lại QA #5/#7/#8 ngày 20/10/2026
KL_50, KL_53, LH_34, LH_45 đều PASS trong phạm vi đã đo; không log bug. Đã xác minh đúng bộ lọc checkbox ND1/Áp dụng, đúng +4 more ngày 21/10 và luồng X → Hủy/Xác nhận rời phòng. [Báo cáo và bằng chứng](results/recheck-qa578-2026-10-20T08-57-20/BATCH-REPORT.md). Tất cả dữ liệu của lượt đã dọn, sweeper HTTP200 còn 0.
Lượt có đổi bundle app-DGInWKRp.js → app-CpUiujqk.js; ba case đầu đo bản trước, nhánh trong phòng LH_45 đo bản sau. Không gọi đây là nghiệm thu cùng một build hay dev đã fix. Các kết quả FAIL cũ thuộc lỗi dụng cụ đã đối chứng, không dùng log bug. Không còn câu hỏi QA50 #5/#7/#8 cần QA trả lời.


### Sổ kết quả hiện tại — chốt D-72 / D-104
Một Chủ trì (D-72); Thư ký **được chọn nhiều** (D-104, thay «tối đa 1» cũ); Chủ trì và từng Thư ký khác người; Thư ký vẫn được để trống (D-64). Không còn câu nghiệp vụ cần confirm trong phần đã rà. [Kết quả tổng hợp và backlog](results/closeout-current-20261020/REPORT.md) · [JSON](results/closeout-current-20261020/CURRENT-RESULTS.json). Excel đã đồng bộ các quyết định QA, nguồn chạy mới nhất và link ticket. Các batch cũ là lịch sử, không dùng số cũ thay hiện trạng.

Validation sớm 20/10/2026: quy tắc QA tại D-73; [báo cáo kiểm mở rộng](results/early-validation-1792489948743/BATCH-REPORT.md). Chờ duyệt blueprint bổ sung testcase và iteration log bug phiếu.

### Fixture TLT_52 — chuẩn bị ngày 21/10/2026
- Prefix: `QA-AUTOTEST READY_KEEP_TLT52 <RUN_ID>`; giữ để kiểm hạn thật ngày D+2, không đổi đồng hồ. Chỉ giữ khi readback hạn thành công.
- Chủ quản: QA HKG vận hành đợt gỡ chặn 21/10; ID, hạn và checkAfter trong `.env.expiry-20261021.local` (gitignore).
- Dọn riêng: `node --use-system-ca projects/HKG/cleanup-expiry-20261021.cjs --purge`; chỉ dọn đúng ID/prefix đăng ký và đọc lại còn 0.
- Lịch quét: đầu mỗi lượt HKG, sau lần kiểm D+2 (dự kiến 23/10), và hạn dọn cuối 24/10/2026. Kết quả chuẩn bị: `results/unblock-20261021/expiry-fixture.json`; seed không phải PASS testcase.


### Chạy lại QA #56/#66/#85 — 21/10/2026
TLT_41 PASS (maxlength256), TLT_62 PASS (có lỗi inline), TVT_20 FAIL riêng bố cục lưới; menu tràn/zoom/dialog vẫn hoạt động. [Kết quả và bằng chứng](results/qa3-closeout-20261021/REPORT.md). TLC_16 được xóa chủ đề có tài liệu theo D-74; không log theo kỳ vọng chặn cũ. L-75 đã log [#8441](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8441).

L-75 đã có ticket #8441. Excel gốc đang mở; bản cập nhật riêng: results/qa3-closeout-20261021/testcase_HKG-qa3-20261021.xlsx.


### PLP50 — kiểm handler và chạy lại
- Ngày 21/10/2026: [báo cáo đủ 50 ID](results/plp50-check-20261021/BATCH-REPORT.md) và [việc cần chạy tiếp](pending/plp50-chay-tiep-20261021.md). Báo cáo phân biệt kết quả hợp lệ, handler thiếu bước và lượt INVALIDATED; không dùng note readiness cũ để khẳng định đã chạy đủ.
- Theo chỉ đạo QA ngày 22/10/2026, target tạm quay về `https://hopkhonggiay.ddns.net` và tenant `imeeting`; cổng đăng nhập domain đang BLOCKED vì hiển thị “Địa chỉ chưa được đăng ký”. Không chạy tiếp cho tới khi domain được đăng ký lại hoặc QA chỉ định target khác. Các lượt trước giữ fingerprint theo target thực tế lúc chạy.
- ⚠ **Q-HKG-273:** sau khi gắn phiếu vào ND1 trong phiên, `Nơi sử dụng` phải là `Phiên họp: <tên phiên>` hay vẫn `Độc lập`? [Câu hỏi và căn cứ trong pending](pending/README.md#q-hkg-273).
- Các lượt bù `10-11-35` và `10-34-19` bị INVALIDATED do phép kiểm vệ sinh; không nhập verdict. [Báo cáo gộp và lịch sử lượt chạy](results/plp50-check-20261021/BATCH-REPORT.md). Lượt `09-39-18` dừng ở cổng đăng nhập, không có verdict.


Fixture khôi phục domain 22/10/2026: đơn vị `QA-AUTOTEST Đơn vị test HKG` và 10 tài khoản vai trò trong `account.md` (trừ admin_A). Giữ phục vụ chạy HKG; QA HKG chịu trách nhiệm. Quét tồn tại/quyền đầu mỗi đợt bằng `seed-users-imeeting.js`; dọn tài khoản bằng `--purge`. Đơn vị được giữ cùng các tài khoản; cờ dọn riêng `--purge-unit` dọn tài khoản trước rồi xóa đơn vị và đọc lại. Quét đầu mỗi đợt và khi kết thúc chu kỳ; không xóa khi còn phiên phụ thuộc.

Trạng thái 22/10/2026: đã khôi phục 10/10 tài khoản trên authserver tenant imeeting, đơn vị Họp thông minh; tất cả đăng nhập iMeeting /admin và đúng quyền hệ thống. Tạo lại theo D-75 bằng auth-restore-users.cjs <alias...>, credential lấy từ account.md. [Bằng chứng](results/AUTH-RESTORE-20261022.md). Chỉ còn [cấu hình dv2_user](pending/account-restore-20261022.md) chưa có trong account.md.

Fixture xác thực D-75: 10 người dùng có tên QA-AUTOTEST trên authserver, giữ phục vụ test HKG; QA HKG chịu trách nhiệm. Lịch quét: trước mỗi đợt và cuối chu kỳ. Cờ dọn riêng: `node --use-system-ca projects/HKG/auth-restore-users.cjs --purge <alias...>`; giới hạn 10 alias, kiểm prefix, xóa rồi đọc lại. Không xóa khi phiên/fixture đang cần tài khoản.

Fixture tạm U247 22/10/2026 (`QA-AUTOTEST U247_KEEP`: phòng/loại/phiên mẫu) đã được dọn sau lượt chạy; đọc lại lúc 06:36 UTC xác nhận còn 0. Bằng chứng cleanup tại `results/u247-20261022/DIRECT-LOGIN-CLEANUP.json`. Chiều 22/10 dựng lại loại và phòng (không giữ phiên mẫu) bằng `seed-gate-catalog.cjs` để runner wave 2 chọn đúng tên; dọn bằng `--purge`, thứ tự phiên → loại → phòng.


## Xử lý catalog và tồn đọng — 23/10/2026

QA duyệt dọn hồ sơ: [kết quả xử lý](results/catalog-disposition-20261023/REPORT.md), [ánh xạ ID](results/catalog-disposition-20261023/ID-MAPPING.json), [302 đầu việc](results/catalog-disposition-20261023/DISPOSITION.csv). Hai case phát sinh trùng gộp về DSP_58/DSP_60 và DSP_70; hai case còn lại đổi thành TSP_164 và UQ_87. Bốn TLC lịch sử vẫn thuộc phạm vi người duyệt chung, cần đo lại vì lượt PASS thiếu artifact. RECORDED không mặc định là chưa chạy hoặc PASS. Đầu việc chỉ đóng khi đủ điều kiện ghi trong DISPOSITION.json. Đối chiếu điều kiện đóng cùng ngày: đóng 2 đầu việc hồ sơ (giữ RECORDED), còn mở 300. Chi tiết: [QUEUE-CLOSURE.json](results/catalog-disposition-20261023/QUEUE-CLOSURE.json).

### QA D-94 — 27/10/2026
- Quy tắc mới áp mọi case cùng hành vi: phát biểu chỉ gửi, không Sửa/Thu hồi; nội dung bắt buộc; sau kết thúc điểm danh không điểm danh hộ; chỉ định chỉ chọn người. Lịch mặc định Tuần, F5 về mặc định, hiển thị theo múi giờ máy; qua đêm đủ hai ngày, nhiều ngày thành dải. Chi tiết [D-94](decisions.md#d-94).
- DHP_75/76 đã đo PASS; DHP_84 đã đo, mặc định chọn Phiên và có Phiên/ND1/ND2, giữ RECORDED. [Kết quả và bằng chứng](results/qa-confirm-20261027/REPORT.md).
- Khi lên danh sách confirm phải đối chiếu decisions.md và QA-DECISIONS.json; không lọc riêng BLOCKED/RECORDED. Telex theo D-80 và kinh/vĩ độ theo D-81 không đưa lại danh sách hỏi.

### Đối soát trạng thái QA — 27/10/2026
- Chốt có đủ quan sát/bằng chứng được chuyển PASS/FAIL ngay, không chỉ gắn askAgain=false. Quyết định và lần đo được lưu riêng; không tự tạo PASS cho case chưa đo. [Kết quả đối soát](results/qa-status-reconcile-20261027/REPORT.md).
- Đã xác nhận nghiệp vụ nhưng còn thiếu phép đo: [10 việc cần đo](pending/d94-can-do-lai.md). [Ba Potential Failure theo D-94 cần xét](pending/d94-potential-failures.md); không tạo ticket tự động.
- Telex, kinh/vĩ độ và nhắn tin phase sau được đánh scope EXCLUDED, Not test; không tiếp tục để BLOCKED. Tổng catalog hiện tại tính từ số ID thực tế.

### Xóa case đã bỏ — 28/10/2026
- D-95: xóa 29 case Telex và kinh/vĩ độ khỏi testcase nguồn và Excel; ID không dùng lại, kết quả cũ giữ trong lịch sử. Nhắn tin phase sau vẫn giữ. [Danh sách và đối soát](results/retire-cases-20261028/REPORT.md).

### QA D-96 — 28/10/2026
- Tám case QA manual đã chuyển PASS; xóa hàng loạt mẫu chỉ hiện sau chọn, nhãn theo số dòng; giới hạn tiêu đề chặn 257 đúng.
- Mọi case xung đột hai tab/phiên phải yêu cầu tải lại trang, áp mọi màn. [Chốt D-96](decisions.md#d-96).
- Dựng quyền/dữ liệu và chạy lại các case phiếu; kết quả tại results/qa-confirm-20261028/.

Kết quả xử lý batch QA D-96 ngày 28/10: 15/20 PASS (7 QA manual + 8 đo lại), MP15/MP66/MP77 FAIL, PLQ04/PLQ13 BLOCKED kỹ thuật. Không hỏi lại quy tắc hai tab; lỗi toast L-110 đã tạo ADO [#8512](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8512) vào Sprint 34 QA xác nhận. Chi tiết results/confirm-phiếu-20261028-2026-10-28T05-05-22-908Z/BATCH-REPORT.md. Dữ liệu tạo đã xóa, đọc lại sạch.

### QA D-97 — confirm phiếu B/R lượt 2 · 28/10/2026
- Chốt Esc phải cảnh báo, chặn xóa mẫu đã dùng, emoji lưu như nhập, chặn mp4, 0 byte không upload, bỏ kéo thả PLQ_75, trình xem không bắt buộc `< >`. Chi tiết [D-97](decisions.md#d-97).
- Catalog 2575 → 2574 sau nghỉ PLQ_75. Lượt confirm 20 case đã chốt xong (MP_62 nháp; `.exe`.pdf không nhận; PLB_31/32/35/38).
