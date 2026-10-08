# Kiểm phân quyền MTTQ Cao Bằng — Hướng dẫn

**Mục tiêu:** trả lời 3 câu — *ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì* — trên cả luồng
xã và luồng tỉnh.

**Cách đọc file này:** đọc theo thứ tự từ trên xuống, đừng nhảy cóc. Mục 1 là luật chơi, mục 2 là
dữ liệu cần có trước khi chạy, mục 3 là cách chạy, mục 4 là cách chấm điểm.

Chạy bằng `../script/` (HTTP thuần, không cần browser, không phụ thuộc gói ngoài). Case đã hiện
thực nằm ở `../script/cases/`. **Không phải mọi case dưới đây đã có code** — xem bảng coverage
ở mục 5.

> ⚠️ **Luật số một:** bảng kỳ vọng ở mục 2.2/2.3 là do **khách chốt**, không phải suy ra từ quan
> sát hệ thống. Quan sát hệ thống chỉ dùng để **so** với bảng đó. Lấy hiện trạng làm kỳ vọng thì
> bộ kiểm thử luôn PASS và vô dụng — xem ví dụ thật đã xảy ra ở mục 6.

---

## 1. Quy tắc nghiệp vụ đã chốt (khách xác nhận 2026-08-10)

Mỗi quy tắc có mã `R-xx` để trace ngược vào case. Đọc mã là để tìm lại nguồn gốc, không cần nhớ
mã — đọc câu mô tả là đủ.

**Nhóm A — Ai xem được gì (phạm vi)**

| Mã | Quy tắc |
|---|---|
| R-01 | Đơn vị **đã chuyển hồ sơ đi** vẫn xem được toàn bộ vòng đời, chỉ mất quyền xử lý. Hiện thực bằng bộ lọc "Chế độ xem": `Đang xử lý` (đang giữ) / `Theo dõi` (đã chuyển đi) |
| R-08 | "Theo dõi" chỉ gom hồ sơ đơn vị **đã từng xử lý** — không gom hồ sơ chưa tới lượt |
| R-09 | Đơn vị thấy hồ sơ **đã từng được gửi tới mình**, không hơn. Cấp xã/tỉnh **không** phải tiêu chí — chỉ quyết định hồ sơ đi theo quy trình nào |
| R-10 | `VIEWER_TINH` **xem toàn tỉnh** (mọi hồ sơ, kể cả chưa từng gửi tới đơn vị được gán); `VIEWER_DON_VI` xem theo đơn vị được gán. Cả hai xem được màn Báo cáo, **không** tự lập báo cáo. *Sửa 2026-10-07 theo BA (`decisions.md` D-28, Q-MTTQ-146, Q-MTTQ-153). Bản 11/08 ghi «cùng quyền, cùng phạm vi» — hết hiệu lực.* |
| R-17 | `ADMIN_HDND` xem và xử lý hồ sơ **đang ở hoặc đã từng qua** đơn vị thuộc khối HĐND; `ADMIN_UBND` tương tự với khối UBND. Xử lý (tiếp nhận, cập nhật tiến độ) khi hồ sơ đang ở bước của đơn vị khối mình. Hồ sơ chưa từng qua khối thì không xem. *Chốt 2026-10-07 (D-28, Q-MTTQ-147; QA chốt cách hiểu «liên quan»).* |

**Nhóm B — Ai làm được gì (hành động)**

| Mã | Quy tắc |
|---|---|
| R-02a | Người được giao xử lý làm được **mọi thao tác xử lý**, nhưng **chỉ từ bước mình được giao trở đi** |
| R-02b | **Không** được sửa kết quả xử lý **của người khác** trên cùng hồ sơ |
| R-02c | Đơn vị **phối hợp**: **cập nhật tiến độ** — qua nút «Cập nhật tiến độ» nhập **kết quả phối hợp** của mình (phần riêng, không phải kết quả giải quyết chính) kèm file. **KHÔNG** công khai, **KHÔNG** hủy, **KHÔNG** chuyển quy trình, **không** tiếp nhận cuối cùng. *Chốt 2026-08-11; bổ sung 2026-10-07 (D-28, Q-MTTQ-159).* |
| R-02d | **File đính kèm vào hồ sơ kiến nghị:** chỉ người gửi kiến nghị, người tạo hồ sơ, `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND` và vai Ban dân chủ. HĐND, UBND, Sở/ngành đang giữ hồ sơ **không** thêm file vào hồ sơ. **File đính kèm câu trả lời:** đơn vị trả lời đính kèm, cộng `ADMIN_SUPER`. *Chốt 2026-10-07 (D-28, Q-MTTQ-148).* |
| R-02e | **Nhập kết quả giải quyết:** đơn vị bấm giải quyết ngay («Trả kết quả» ở luồng tỉnh, «Xử lý ngay» ở luồng xã) thì chính đơn vị đó nhập và sửa kết quả; nếu đã chuyển cho UBND xã thì UBND xã nhập; nếu tới UBND tỉnh thì Sở/ngành được UBND tỉnh giao xử lý chính nhập. *Chốt 2026-10-07 (D-28, Q-MTTQ-162; QA chốt «Trả kết quả» ở tỉnh = giải quyết ngay). Ghi đè kết quả của đơn vị trước: D-26.* |
| R-03 | Công khai / bỏ công khai hồ sơ: chỉ **đơn vị đang giữ trực tiếp** + `ADMIN_SUPER`. Đơn vị theo dõi **không** có quyền này. **Công khai kết quả trả lời** là việc của đơn vị xử lý chính + `ADMIN_SUPER`. *Bổ sung 2026-10-07 (D-28, Q-MTTQ-150) — WF-06 «chỉ HĐND công khai» không áp dụng.* |
| R-05 | Công khai hồ sơ = hiện trên trang công khai. **Tra cứu bằng mã luôn ra**, bất kể cờ công khai |
| R-06 | Super admin thao tác được **mọi** hành động nghiệp vụ trên **mọi** hồ sơ, không giới hạn theo bước/đơn vị đang giữ: hủy, công khai, chuyển quy trình, chuyển bước, cập nhật tiến độ, thêm file đính kèm, nhập/sửa kết quả (kể cả **của người khác** — ngoại lệ duy nhất với R-02b), giao đơn vị phối hợp. Xác nhận 2026-08-11. |
| R-11 | Tạo hồ sơ kiến nghị thủ công / import Excel: **MTTQ, Ban dân chủ, `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND`** — Sở/ngành · HĐND · UBND **không** tạo được. **Tự lập báo cáo:** `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `HDND_TINH`, `HDND_XA_PHUONG`, `UBND_TINH`, `UBND_XA_PHUONG`, `SO_NGANH_UBND_TINH`, `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND` (Viewer không). *Chốt 2026-08-11; sửa 2026-10-07 theo BA (D-28, Q-MTTQ-151, Q-MTTQ-96, Q-MTTQ-149) — bản cũ «CHỈ MTTQ tạo» hết hiệu lực.* |
| R-18 | **Xóa hồ sơ:** chỉ **người tạo hồ sơ (đúng tài khoản đã tạo)** và `ADMIN_SUPER`. Đồng nghiệp cùng đơn vị không xóa được. *Chốt 2026-10-07 (D-28, Q-MTTQ-152; QA chốt «người tạo» = tài khoản).* |
| R-19 | **Hủy tiếp nhận:** chỉ ở bước Ban dân chủ (B1, sau khi MTTQ tiếp nhận). Hủy xong hồ sơ ở trạng thái «Hủy tiếp nhận», vẫn cho tiếp nhận lại. *Chốt 2026-10-07 (D-28, Q-MTTQ-160; QA chốt «bước 2» trong câu BA = B1 Ban dân chủ, hiện trạng UAT đúng).* |
| R-20 | **Chuyển quy trình:** Sở/ngành đang giữ (B5) **không** chuyển quy trình. **Trả lại / mở lại hồ sơ:** theo cấu hình quy trình đã xuất bản — có transition thì vai ở bước đó có nút, không có thì không. *Chốt 2026-10-07 (D-28, Q-MTTQ-161, Q-MTTQ-157).* |
| R-14 | **Đơn vị tạo không bị giới hạn bởi cấp lẫn địa bàn của hồ sơ.** MTTQ **cấp tỉnh** tạo được hồ sơ **cấp xã/phường** và ngược lại; **MTTQ xã này tạo được hồ sơ cho xã/phường khác**. *Chốt 2026-08-12.* |
| R-15 | **Đi tắt các bước là ĐƯỢC PHÉP.** Nút *"Trả kết quả"* nhảy thẳng tới bước Công khai, bỏ qua các bước duyệt trung gian — luồng xã `B1_B4`/`B2_B4`, luồng tỉnh `B1_B6`/`B2_B6` — là hành vi hợp lệ, **không** phải lỗ hổng quy trình. *Chốt 2026-08-12, đóng câu hỏi `H-01`.* |

**Nhóm C — Ai quản trị được gì**

| Mã | Quy tắc |
|---|---|
| R-04 | Cấu hình quy trình: **chỉ** super admin |
| R-07 | **Sửa 2026-10-07 theo BA (D-28, Q-MTTQ-143, Q-MTTQ-154):** `ADMIN_HDND` chỉ quản trị (tạo/sửa) tài khoản mang vai thuộc **khối HĐND**, `ADMIN_UBND` chỉ khối **UBND**. **Không** tạo/gán được `ADMIN_SUPER`. **Không** vào màn Vai trò (`/admin/Identity/Roles`) (QA chốt). Danh mục: chỉ `ADMIN_SUPER`. Tin tức/CMS: cả 3 vai quản trị. Bản 17/08 dưới đây **hết hiệu lực**, giữ để truy vết. ~~`ADMIN_HDND` và `ADMIN_UBND` **ĐƯỢC tạo/sửa/xoá tài khoản bình thường, KHÔNG giới hạn phạm vi**: mọi đơn vị trong hệ thống — **kể cả đơn vị cha, đơn vị con, và đơn vị khác khối** — và **mọi vai trò, kể cả `ADMIN_SUPER`**. Đây là hành vi **đúng thiết kế**, không chấm FAIL. Cả hai vẫn **không** cấu hình quy trình (`R-04`). *Sửa 2026-08-17 theo khách. Hai bản trước đều sai: bản 11/8 ghi "KHÔNG được tạo tài khoản"; bản đầu 17/8 ghi "chỉ trong nhánh của mình". Lỗi `L-18` mở theo bản giữa đã được **gỡ**, chuyển sang mục F của `ket-qua/BUG-LIST.md`.*~~ |
| R-07b | **Hết hiệu lực 2026-10-07** (R-07 mới cấm gán `ADMIN_SUPER` → không còn đường vòng; nếu UAT vẫn gán được là lỗi). Bản cũ: ~~Hệ quả cần biết khi chấm `R-04`: vì `R-07` cho gán `ADMIN_SUPER`, một tài khoản `ADMIN_HDND`/`ADMIN_UBND` **có đường vòng** để đạt quyền cấu hình quy trình (tự tạo một super admin rồi dùng nó). `R-04` vì vậy chỉ còn hiệu lực ở mức **trực tiếp** — không phải bất biến của hệ thống. Ghi lại để lần sau không chấm nhầm là lỗ hổng. *Ghi nhận 2026-08-17.*~~ |
| R-16 | `ADMIN_HDND` và `ADMIN_UBND` **chỉ khác nhau đúng 1 quyền**: `CitizenVoice.Petitions.TransferToCentral` (Trình hồ sơ lên Trung ương) — HĐND có, UBND không. 43/44 quyền còn lại y hệt. Mọi khác biệt hành vi khác giữa hai vai trò **phải** đến từ đơn vị được gán, không phải từ tên vai trò. Cùng dạng với `R-10` (hai vai trò VIEWER). *Đo 2026-08-17 trên cả 137 quyền khai báo.* |
| R-12 | Màn hình **không phân biệt cấp** — xã và tỉnh thấy cùng bộ màn. Khác biệt: **admin** vs **nghiệp vụ**, và **màn tạo hồ sơ** chỉ MTTQ, Ban dân chủ và 3 vai quản trị có (R-11, sửa 2026-10-07 theo D-28) |
| R-13 | **Danh mục** (Lĩnh vực · Địa bàn · Trạng thái…): chỉ `ADMIN_SUPER`. **Nhật ký kiểm tra** thuộc nhóm quản trị. **Tin tức/CMS**: 3 vai quản trị `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND`; vai nghiệp vụ và Viewer **không** vào. *Sửa 2026-10-07 theo BA (D-28, Q-MTTQ-144, Q-MTTQ-145) — bản 11/08 «CMS = nghiệp vụ» hết hiệu lực.* |
| R-21 | Tài khoản mang nhiều vai: quyền là **hợp** quyền các vai. Gỡ vai / khóa tài khoản khi đang đăng nhập có hiệu lực **ngay** ở request kế tiếp. *Chốt 2026-10-07 (D-28, Q-MTTQ-155, Q-MTTQ-156).* |
| R-22 | Vai chính thức: 12 vai trong tài liệu HS-04 Phân quyền. Hai vai Ban dân chủ là vai bổ sung hợp lệ; vai `admin`, `QA` ngoài HS-04 chỉ ghi chú. *Chốt 2026-10-07 (D-28, Q-MTTQ-158; QA chốt cách chấm).* |

---

## 2. Trước khi chạy — 3 việc bắt buộc

### 2.1 Điền bảng kỳ vọng — nếu chưa điền, case liên quan PHẢI ghi `BLOCKED`

**Chưa chốt — cần khách xác nhận:**

| Câu hỏi mở | Chặn case nào |
|---|---|
| *(Hai câu cũ — phối hợp nhập kết quả, trạng thái sau Hủy tiếp nhận — đã chốt 2026-10-07: R-02c, R-19)* | — |

> ✅ **Đã chốt 2026-08-11:**
> - ~~(R-13) Danh mục + Nhật ký kiểm tra = quản trị · Tin tức/CMS = nghiệp vụ.~~ Hết hiệu lực 2026-10-07 — Tin tức/CMS = 3 vai quản trị (R-13 mới, D-28). `PQ-05.11` hết bị chặn.
> - Bảng 2.2 và 2.3 dưới đây đã điền đầy đủ, trừ ô phối hợp/nhập kết quả (còn ⬜, xem câu hỏi ở trên).

**Hai bất biến kiểm được ngay, không cần khách điền thêm** (theo R-12):
1. Mọi vai trò nghiệp vụ phải có bộ màn **giống hệt nhau** — MTTQ xã, MTTQ tỉnh, Sở/ngành thấy như
   nhau. Khác một màn là sai.
2. Menu phải khớp thứ thực sự vào được. Vào được mà không có trong menu = người dùng lạc lối; có
   trong menu mà bị chặn = menu lừa người dùng. Cả hai đều sai.

#### 2.2 Phạm vi hồ sơ theo vai trò × chế độ xem — ✅ đã chốt 2026-08-11

| Vai trò | "Đang xử lý" thấy gì | "Theo dõi" thấy gì |
|---|---|---|
| SUPER_ADMIN | **Toàn bộ hồ sơ, mọi đơn vị** — không giới hạn theo "đang giữ" | **Toàn bộ hồ sơ, mọi đơn vị** — kể cả nút thao tác vẫn còn (super admin không mất quyền xử lý như R-01 áp dụng cho đơn vị thường; hai chế độ xem gần như không phân biệt với super admin) |
| MTTQ / HĐND / UBND tỉnh | Đơn vị đang giữ hồ sơ ở bước hiện tại (công thức chung R-01/R-08/R-09) | Đơn vị đã từng xử lý xong rồi chuyển đi (công thức chung R-01/R-08/R-09) |
| Sở/ngành | như trên — cùng công thức chung, không có ngoại lệ | như trên |
| MTTQ / HĐND / UBND xã | như trên — cùng công thức chung, không có ngoại lệ | như trên |
| VIEWER_TINH | **Toàn tỉnh** (R-10 sửa 2026-10-07) | như trên |
| VIEWER_DON_VI | Phạm vi = **đơn vị được gán** cho chính tài khoản đó | như trên, theo đơn vị được gán |
| ADMIN_HDND / ADMIN_UBND | Hồ sơ đang ở hoặc đã từng qua đơn vị khối mình (R-17) | như trên |

#### 2.3 Thao tác trên hồ sơ theo quan hệ với hồ sơ

✓ = được · ✗ = không được · ⬜ = chờ khách chốt

| Thao tác | Đang giữ | Đã chuyển đi | Phối hợp | Super admin | Ngoài luồng |
|---|:-:|:-:|:-:|:-:|:-:|
| Xem chi tiết | ✓ | ✓ (R-01) | ✓ | ✓ | ✗ |
| Chuyển bước | ✓ | ✗ | ✗ (R-02c) | ✓ (R-06) | ✗ |
| Cập nhật tiến độ | ✓ | ✗ | ✓ (R-02c) | ✓ (R-06) | ✗ |
| Thêm file đính kèm **vào hồ sơ** | ✗ với HĐND/UBND/Sở; ✓ với người tạo, Ban dân chủ, 3 vai quản trị (R-02d) | ✗ | ✗ — file câu trả lời qua «Cập nhật tiến độ» (R-02c) | ✓ (R-06) | ✗ |
| Nhập/sửa kết quả giải quyết | ✓ khi đơn vị đã bấm giải quyết ngay, hoặc là UBND xã B4 / Sở được giao B5 (R-02e) | ✗ | Kết quả phối hợp ở phần riêng (R-02c) | ✓ (R-06) | ✗ |
| Sửa kết quả **của người khác** | ✗ (R-02b) | ✗ | ✗ | ✓ (R-06 — **ngoại lệ duy nhất** so với R-02b) | ✗ |
| Công khai / bỏ công khai | ✓ (R-03) | ✗ (R-03) | ✗ | ✓ (R-03, R-06) | ✗ |
| Hủy tiếp nhận | ✓ chỉ ở B1 Ban dân chủ; sau hủy trạng thái «Hủy tiếp nhận», tiếp nhận lại được (R-19) | ✗ | ✗ | ✓ (R-06) | ✗ |
| Giao đơn vị phối hợp | ✓ | ✗ | ✗ | ✓ (R-06) | ✗ |
| Chuyển quy trình (Move) | ✓ trừ Sở/ngành B5 (R-20) | ✗ | ✗ | ✓ (R-06) | ✗ |
| Xóa hồ sơ | ✗ — chỉ đúng tài khoản tạo + `ADMIN_SUPER` (R-18) | ✗ | ✗ | ✓ | ✗ |

### 2.2 Dựng tài khoản fixture

Cần một tài khoản cho mỗi ô của bảng 2.2, cộng đối chứng âm để bắt lỗi fail-open:

| Nhóm | Tài khoản | Dùng để |
|---|---|---|
| Luồng tỉnh | `QA-AT-mttq-tinh` · `QA-AT-hdnd-tinh` · `QA-AT-ubnd-tinh` · `QA-AT-songanh` | đi hết chuỗi MTTQ→HĐND→UBND→Sở |
| Luồng xã | `QA-AT-mttq-<xã>` · `QA-AT-hdnd-<xã>` · `QA-AT-ubnd-<xã>` | **phải cùng địa bàn với hồ sơ test** |
| Đối chứng âm | `QA-AT-mttq-xa-b` (khác địa bàn) · `QA-AT-norole` (không vai trò) | kiểm chặn — nếu không chặn là fail-open |
| Viewer | `QA-AT-viewer-tinh` · `QA-AT-viewer-dv` | R-10: VIEWER_TINH xem toàn tỉnh, VIEWER_DON_VI theo đơn vị được gán (sửa 2026-10-07, D-28) |
| Quản trị | `QA-AT-admin-super` · `QA-AT-admin-hdnd` · `QA-AT-admin-ubnd` | R-04, R-07 |

```bash
MTTQ_ALLOW_CREATE=1 node fixture-accounts.js --ward="<xã của hồ sơ test>"
```

> 🪤 **Bẫy đã gặp:** tài khoản xã đặt ở *Xã Đình Phong* trong khi hồ sơ test rơi vào *Phường Thục
> Phán* → toàn bộ trả 404, tưởng là lỗi phân quyền. Địa bàn tài khoản phải khớp địa bàn hồ sơ.
>
> 🪤 **Bẫy về tập rỗng:** hai tài khoản cùng thấy **0 hồ sơ** không chứng minh được "phạm vi tách
> biệt đúng" — có thể cả hai đều đang bị lỗi khác (sai địa bàn, fixture chưa xong). Case phải trả
> `BLOCKED` trong trường hợp này, không được trả PASS vì "giao nhau = 0".

### 2.3 Dựng hồ sơ fixture

Cần hồ sơ ở **nhiều bước khác nhau** — hồ sơ ở bước cuối không có gì để xét chuyển bước.

```bash
MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=xa
MTTQ_ALLOW_CREATE=1  node fixture-petitions.js --count=1 --level=tinh
MTTQ_ALLOW_ADVANCE=1 node fixture-advance.js --path=full     # đẩy tới bước cần thiết
```

---

## 3. Chạy

```bash
node run-cases.js                 # toàn bộ, chỉ đọc, an toàn
node run-cases.js --id=PQ-05      # riêng một nhóm
```

Chạy từ thư mục `../script/`. Báo cáo ghi vào `../ket-qua/RESULT.md` (được commit); dữ liệu thô
vào `../script/results/RESULT-<ts>.json` (đã `.gitignore`).

---

## 4. Luật chấm điểm

| # | Luật | Vì sao |
|---|---|---|
| 1 | `PASS` phải có bằng chứng cụ thể (status code, số đo, danh sách ID) | không bằng chứng = không kết luận |
| 2 | Ô ⬜ ở mục 2.1 chưa điền ⇒ case liên quan ghi `BLOCKED` | không đoán theo hiện trạng |
| 3 | Đo ra kết quả **mơ hồ** (vd. cả hai bên cùng 0) ⇒ `BLOCKED`, không phải PASS | đã sập bẫy này — xem mục 6 |
| 4 | Lỗi kỹ thuật của script ⇒ `BLOCKED`, không phải `FAIL` | `FAIL` chỉ dành cho sản phẩm sai |
| 5 | Thấy nút ≠ bấm được. Phân định: thành công → redirect sạch về `/admin/Petitions/Detail/{id}`; bị từ chối → URL giữ `?handler=…`, trạng thái không đổi | ghi rõ là *lỗi giao diện* hay *lỗ hổng bảo mật* — hai mức khác hẳn nhau |
| 6 | Đo phạm vi hồ sơ phải duyệt **cả hai** chế độ xem (`Processing` và `Following`) | chỉ đọc mặc định sẽ kết luận sai |

---

## 5. Coverage — case nào đã tự động, case nào còn thủ công

Đối chiếu với `../testcase/testcase.md`. Cột "Tự động" trống nghĩa là **chưa có code**,
phải chạy tay theo bước mô tả trong file đó.

> **41 case có kịch bản · 21 đã có code · 20 phải chạy tay.** Không còn case nào có code mà thiếu
> kịch bản (dựng đủ 2026-08-11). Đối chiếu **từng ID** ở sheet **"Doi chieu code"** của
> `../testcase/PQ-testcase.xlsx` (sinh bằng `node ../testcase/xuat-testcase-excel.js`).

| Nhóm | Việc kiểm | Đã có code | Còn chạy tay |
|---|---|---|---|
| `PQ-01` | Đối chiếu ma trận quyền thật vs `ma-tran-quyen.md` | `.2` `.6` `.7` | `.1` `.3` `.4` `.5` `.8` `.9` |
| `PQ-02` | Hiệu lực quyền ở backend (gọi thẳng API, đổi quyền có hiệu lực ngay, khoá tài khoản) | ❌ **không có case nào** | `.1` `.2` `.3` |
| `PQ-03` | Phạm vi dữ liệu theo đơn vị | `.1` `.2` `.4` `.5` | `.3` |
| `PQ-04` | Tổ hợp nhiều vai trò / nhiều đơn vị | `.3` (tài khoản trắng) | `.1` `.2` |
| `PQ-05` | Quản trị vai trò, menu, màn hình | `.5` `.6` `.7` `.8` `.9` `.11` `.12` | `.1` `.2` `.3` `.4` |
| `PQ-06` | Ranh giới người được giao xử lý (R-02) | `.4` `.5` `.7` `.8` `.9` `.10` | `.1` `.2` `.3` `.6` |

**Hai chỗ hổng lớn nhất, dù bảng trên trông đã phủ nhiều:**
- `PQ-02` **trống hoàn toàn** — đây là nhóm lõi: quyền có được backend thực thi không, hay chỉ ẩn
  nút ở UI. Không có nó thì mọi case khác chỉ chứng minh được "giao diện trông đúng".
- `PQ-01.2` tuy có code nhưng chỉ đọc được **3/9** khả năng của `ADMIN_SUPER` theo `R-06`. Sáu khả
  năng còn lại không tồn tại như mục riêng trong ma trận 63 quyền (chúng đi theo cơ chế "người
  được giao xử lý bước"), nên **không thể** kiểm bằng cách đọc ma trận — cần case hành vi riêng,
  chưa viết.

**Ưu tiên viết tiếp theo thứ tự:** `PQ-01.1` → `PQ-02.1` (gọi thẳng handler ghi bằng tài khoản
thiếu quyền) → `PQ-06.1`/`.2` (ranh giới người xử lý — case quan trọng nhất nhóm PQ-06, theo ghi
chú trong `CASE-LIST-pub-int-rpt.md`).

---

## 6. Bài học đã trả giá — đừng lặp lại

- **Tập rỗng cả hai bên không chứng minh được gì.** Hai đơn vị cùng thấy 0 hồ sơ ở "Đang xử lý"
  từng bị chấm PASS ("giao nhau = 0 nên phạm vi tách biệt đúng") — sai, vì có thể cả hai đều bị
  lỗi fixture, không phải vì cơ chế lọc đúng. Đã sửa: mọi case so sánh tập hợp phải kiểm tra có
  ít nhất một bên khác rỗng trước khi kết luận PASS.
- **Menu do JS dựng, HTML server không phản ánh đúng.** Bản case cũ đọc mọi link `/admin/...`
  trên trang (kể cả breadcrumb, nội dung) rồi coi là "menu" → PASS giả, trong khi khảo sát bằng
  browser thật thấy sidebar thiếu hẳn mục "Hồ sơ kiến nghị". Case liên quan đến menu bắt buộc đọc
  đúng khối sidebar, và nếu không đọc được từ HTML server thì phải `BLOCKED`, không suy diễn.
- **Không suy ra kỳ vọng từ hiện trạng.** Lấy cái hệ thống đang làm làm chuẩn để so sánh với chính
  nó thì test luôn PASS. Kỳ vọng phải đến từ khách chốt (mục 1) hoặc bất biến logic (vd. R-09,
  R-10), không phải từ quan sát.

---

## 7. Ngoài phạm vi bộ tự động — cần thao tác ghi, chạy tay có kiểm soát

- `R-02a` — thao tác ngược vào bước trước mình
- `R-02b` — sửa kết quả của người khác
- `R-02c` — đơn vị phối hợp (cần giao phối hợp trước; hạn phối hợp không được vượt hạn xử lý bước)
- Đổi quyền vai trò / khóa tài khoản có hiệu lực ngay không
- **Hủy tiếp nhận rồi hồ sơ đi đâu — case mới, chưa viết.** Đã chốt đơn vị đang giữ **được phép** hủy
  (2026-08-11), nhưng chưa biết trạng thái/đơn vị của hồ sơ sau đó (xoá khỏi hàng đợi? trả về đơn vị
  gửi? đứng yên chờ nhận lại?). Cần hỏi trước khi viết case — thao tác ghi, phải chạy có kiểm soát.

**Bốn câu hỏi khách hay hỏi — case nào trả lời:**

| Câu hỏi | Case | Cách đo |
|---|---|---|
| Super admin có quyền gì, thấy màn gì? | `PQ-05.7` + mục 2.1 cột SUPER_ADMIN | quét toàn bộ đường dẫn |
| Tài khoản cấp xã/tỉnh thấy màn gì? | mục 2.1 các cột còn lại | so với bảng kỳ vọng |
| Hồ sơ hiển thị đúng không? | `PQ-03.1` · `PQ-03.4` · `INT-03.2` · `PQ-06.4` | đếm hồ sơ cả hai chế độ xem, kiểm giao nhau |
| Quyền có đúng không? | `PQ-06.7` · `PQ-05.5` · `PQ-05.8` · `PQ-04.3` | liệt kê form trên trang chi tiết, so mục 2.3 |
