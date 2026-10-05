# MTTQ — Hệ thống tiếp nhận và xử lý kiến nghị cử tri (Cao Bằng)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu + khảo sát UAT ngày 2026-08-10**. Với dự án này, tài liệu và
> hệ thống thật **đã lệch nhau nghiêm trọng một lần** — bộ `*_V4.md` mô tả một mô hình quy trình
> **không còn tồn tại**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn
> chênh lệch đó phải thành câu hỏi gửi khách. Xem `decisions.md` D-01.

---

## 1. Hệ thống này làm gì

Cử tri gửi kiến nghị lên chính quyền. Hệ thống theo dõi mỗi kiến nghị từ lúc nhận tới lúc công khai
kết quả trả lời, đi qua tay nhiều cơ quan: **MTTQ** tiếp nhận và phân loại → **HĐND** phân loại tiếp
→ **UBND** giao cho sở/ngành xử lý → trả kết quả → **công khai** cho dân xem.

Chạy ở **hai cấp**: tỉnh và xã/phường, mỗi cấp một quy trình riêng, và hồ sơ **chuyển được giữa hai
cấp** khi vượt thẩm quyền.

Ngoài luồng hồ sơ còn có phân hệ **báo cáo** (tổng hợp kiến nghị gửi lên cấp trên) và **trang công
khai** cho người dân tra cứu.

**Nguồn:** `docs/chung/luong-nghiep-vu.md` · `docs/ARCHITECTURE_V4.md` · `docs/REPORT_MODULE_V4.md`

> ⛔ **UAT chứa dữ liệu thật của công dân.** Xem §6 trước khi chạy bất cứ thứ gì.

---

## 2. Vai trò

⚠ **Mô hình phân quyền đã đổi căn bản.** Tài liệu `ROLE_PERMISSION_MATRIX_V4.md` mô tả **10 role
code tĩnh**; hệ thống thật (khảo sát 2026-08-10) dùng **63 quyền chi tiết nhóm CitizenVoice gán cho
13 vai trò**, quản lý tại `/admin/Identity/Roles`.

**10 role code trong tài liệu V4** — dùng để hiểu *ý đồ thiết kế*, **không** dùng làm kỳ vọng test:

| Role code | Cấp | Là ai |
|---|---|---|
| `ADMIN_SUPER` | — | admin tối cao, qua mọi kiểm tra quyền |
| `MTTQ_TINH` / `MTTQ_XA_PHUONG` | tỉnh / xã | Ủy ban MTTQ — tiếp nhận, phân loại đầu tiên |
| `HDND_TINH` / `HDND_XA_PHUONG` | tỉnh / xã | HĐND — phân loại bước 2 |
| `UBND_TINH` / `UBND_XA_PHUONG` | tỉnh / xã | UBND — tiếp nhận, giao xử lý |
| `SO_NGANH_UBND_TINH` | tỉnh | sở/ngành trực thuộc UBND — đơn vị xử lý thật |
| `VIEWER_TINH` | tỉnh | xem toàn tỉnh, **không thao tác** |
| `VIEWER_DON_VI` | — | xem đơn vị mình, **không thao tác** |

**Luật quan trọng nhất về quyền — và là cái bẫy lớn nhất của dự án này:**

> **Quyền thao tác do BƯỚC quy trình quyết định, không do 63 quyền CitizenVoice.** Đọc màn
> `/admin/Identity/Roles` **không suy ra được** người dùng làm được gì trên hồ sơ.

Đây là **đúng thiết kế**, không phải lỗi (`R-02`, người trả lời xác nhận 2026-08-10). Ba luật con:

| Mã | Luật |
|---|---|
| `R-02a` | Người được giao xử lý làm được **mọi** thao tác — nhưng **chỉ từ bước mình được giao trở đi** |
| `R-02b` | **Không** sửa được phần kết quả xử lý **của người khác** trên cùng hồ sơ |
| `R-02c` | Đơn vị **đồng xử lý** (phối hợp) chỉ **cập nhật tiến độ** và **thêm file** — không hơn. Hết hiệu lực khi **chuyển bước** (`INT-04.6`). **Không** bắt khóa thao tác khi hết hạn ngày (`D-07` · `Q-MTTQ-36`, chốt Phuong 2026-09-22) |

**Tài khoản test:** 19 tài khoản `QA-AT-*` đã tồn tại (`QA-AT-mttq-tinh`, `QA-AT-hdnd-xa`,
`QA-AT-ubnd-tinh`, `QA-AT-ubnd-xa`, `QA-AT-mttq-xa`…). Mật khẩu ở `automation/tai-khoan/` và
`account.md` (đã `.gitignore`, root dự án).

⚠ Danh sách **13 vai trò thật** trên `/admin/Identity/Roles` chưa được chép vào tài liệu nào.
⚠ CHƯA CÓ — Q-MTTQ-60 · cần dò lại trên UAT

**Nguồn:** `docs/ROLE_PERMISSION_MATRIX_V4.md` (đã lỗi thời) · `docs/chung/luong-nghiep-vu.md` §0.4b

---

## 3. Module trong phạm vi

| Phân hệ | Mã case | Nội dung | Trạng thái |
|---|---|---|---|
| **Phân quyền** | `PQ-xx` | ranh giới quyền theo vai trò × bước × cấp | 30 case kịch bản, 21 có code |
| **Tổng quan** | `TQ-xx` | màn `/admin/Home` — thẻ thống kê, bộ lọc | có kết quả |
| **Hồ sơ nội bộ** | `INT-xx` | danh sách + chi tiết hồ sơ trong admin | 3 case có code · INT-06 đạt khi popup có «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» kèm hồ sơ trùng (chốt 2026-10-02 · Phuong). ⚠ còn Q-MTTQ-102 phần «Vẫn tạo hồ sơ này», Q-MTTQ-103…107 và Q-MTTQ-38 · INT-07 Hủy hồ sơ nhập sai: 64 case kịch bản (`testcases/huy-ho-so/`), ⚠ còn Q-MTTQ-108…117 |
| **Báo cáo** | `RPT-xx` | tạo, gửi, thu hồi báo cáo tổng hợp | có kết quả |
| **Công khai** | `PUB-xx` | trang tra cứu cho người dân | có kết quả — ⚠ **đã xoá 19 case 26/08**, xem dưới |
| **Quy trình (`WF`)** | `WF-xx` · `QT01–QT170` | cấu hình quy trình động | ⚠ **41 case luồng WF phải viết lại từ đầu** — xem dưới · Màn cấu hình `/admin/WorkflowConfig`: 170 case sheet «Quy trình» trong `Testcase_MTTQ.xlsx` (`testcases/quy-trinh/`, 2026-10-05), lượt chỉ xem 05/10: `results/quy-trinh/202610051604/`. Sửa bản nháp: **được**, khôi phục sau từng case (D-11, chạy `chay-wfcfg.mjs --sua`). ⚠ CHƯA CÓ — Q-MTTQ-120, Q-MTTQ-122…141 · Q-122 (xuất bản) chặn 14 case |
| **Lắng nghe dân nói** | `LN_xx` | cổng người dân **có tài khoản** + cổng tiếp nhận hai lớp Ban → MTTQ | 170 case kịch bản (150 gốc + 20 bổ sung review 27/08), chưa có code |

> **Toàn bộ phân hệ `WF` (41 case) đã chết** cùng mô hình quy trình cũ. Chúng được viết theo **dãy
> bước cố định B1→B8**; hệ thống thật giờ dùng **cấu hình quy trình động**, tên bước và số bước do
> cấu hình sinh ra. Phải viết lại theo cấu hình, không theo dãy bước.

> **«Lắng nghe dân nói» thay cách người dân gửi kiến nghị** (Figma 25/08, BA chốt `decisions.md`
> D-06): **phải đăng ký tài khoản và đăng nhập** mới gửi được · **không còn CAPTCHA** · **không còn
> gửi ẩn danh**. Vì thế **22 case cũ đã bị xoá 2026-08-26** — `PUB-01.5`, `PUB-02.*`, `PUB-03.*`
> (`testcases/congkhai/`), `INT-04.9`, `INT-04.11` (`testcases/hoso/`), `PQ-06.5`
> (`testcases/phanquyen/`). Mỗi chỗ xoá đều để lại vết tại chỗ kèm lý do và TC thay thế.
>
> ⚠ **Kéo theo, chưa xử lý xong:** fixture `FIX-09` (hồ sơ ẩn danh) mất nguồn tạo → `PUB-06.3`,
> `SEC-03`, `SEC-04` sẽ `BLOCKED`. `PUB-04`/`PUB-05` **cố ý giữ** vì chưa ai xác nhận form cũ
> `/gui-phan-anh` đã tắt.
> - Chờ: **Q-MTTQ-77** — phải trả lời **trước lượt chạy đầu tiên**
> - Điền vào: README §3 (khối này) và §6 danh sách hệ

> **Dashboard công khai `PUB-01`** (`https://ubmattran-caobang.ddns.net/`, khách không đăng nhập), QA chốt 2026-10-02 (`decisions.md` D-08, D-09):
> F5 **không** giữ bộ lọc · Năm 2022 đến 2026 (mặc định 2026) · Tháng «Cả năm» rồi đủ 12 tháng · 10 dòng mỗi trang · ô «Từ ngày»/«Đến ngày» không chặn theo khoảng năm.
> - Điền vào: README §3 (khối này)
**Nguồn:** `docs/chung/luong-nghiep-vu.md` §0.4 · `testcases/<phân hệ>/` ·
`testcases/lang-nghe/blueprint_lang-nghe_20260826.md`

---

## 4. Luồng nghiệp vụ chính

### 4.1 Hai quy trình, hai cấp — và hồ sơ nhảy được giữa chúng

```
QUY TRÌNH CẤP TỈNH (QT_TINH) — 6 bước

  [B1] Tiếp nhận & phân loại tại MTTQ tỉnh
        │
        ▼
  [B2] Phân loại tại HĐND tỉnh
        │
        ▼
  [B3] Tiếp nhận & giao xử lý tại UBND tỉnh
        │
        ▼
  [B4] Thẩm định, xử lý, gửi kết quả  ──► [B5] Chuyển Trung ương
        │
        ▼
  [B6] Công khai kết quả


QUY TRÌNH CẤP XÃ/PHƯỜNG (QT_XA) — 4 bước

  [B1] Tiếp nhận & phân loại tại MTTQ xã/phường
        │
        ▼
  [B2] Phân loại tại HĐND xã/phường
        │
        ▼
  [B3] Tiếp nhận & xử lý tại UBND xã/phường
        │
        ▼
  [B4] Công khai kết quả


CHUYỂN QUY TRÌNH (Move) — hồ sơ nhảy giữa hai cấp
  QT_XA  B1/B2/B3 ──"Chuyển lên MTTQ tỉnh"(có lý do)──► QT_TINH B1
  QT_TINH B1/B2/B3 ──"Move xuống xã"───────────────────► QT_XA
```

### 4.2 Bước ≠ Trạng thái — hai trục độc lập

Đây là chỗ **rất dễ viết sai case**. Hồ sơ có **bước** (vị trí trong quy trình) và **trạng thái**
(mã trạng thái), là **hai thứ khác nhau**. Mỗi bước *có thể* gán một trạng thái, hoặc «— Không gán —».

**8 mã trạng thái hồ sơ:**

| Mã | Nghĩa |
|---|---|
| `NEW` | Mới tiếp nhận |
| `CLASSIFIED_MTTQ` | MTTQ đã phân loại |
| `CLASSIFIED_HDND` | HĐND đã phân loại |
| `ASSIGNED_UBND` | UBND tiếp nhận / giao xử lý |
| `IN_PROGRESS` | Đang xử lý |
| `PUBLIC_DONE` | Đã xử lý |
| `CANCELLED` | Đã hủy tiếp nhận |
| `CENTRAL_FOLLOWING` | Theo dõi Trung ương |

> **Mọi case khẳng định trạng thái phải ĐỌC trạng thái, không suy từ tên bước.**

### 4.3 Phạm vi xem ≠ phạm vi xử lý (`R-01`)

Quy tắc đã được người trả lời chốt 2026-08-10:

> *"Vẫn cho phép xem hồ sơ từ đầu đến cuối nhưng không được xử lý."*

Đơn vị đã từng tham gia hồ sơ **xem được suốt vòng đời**, kể cả sau khi đã chuyển đi. Chỉ **quyền
thao tác** mới mất theo bước.

> ⚠ CHƯA CÓ — Q-MTTQ-119 · người nhập hồ sơ (Ủy ban MTTQ tỉnh) không xem được hồ sơ mình vừa nhập khi hồ sơ
> ở B1 Ban dân chủ (quan sát 2026-10-02).

Thực hiện bằng bộ lọc **«Chế độ xem»** trên màn Hồ sơ kiến nghị:

| Giá trị | Tham số | Hiện gì |
|---|---|---|
| `Đang xử lý` | `AccessMode=Processing` | hồ sơ đơn vị **đang giữ** — **mặc định** |
| `Theo dõi` | `AccessMode=Following` | hồ sơ đơn vị **đã xử lý rồi chuyển đi** |

> ⚠ **Bẫy đã sập một lần:** phép đo đầu chỉ đọc chế độ **mặc định** rồi kết luận *"đơn vị mất quyền
> xem"* — sai, và suýt log thành bug mức Cao. **Mọi case đo phạm vi dữ liệu phải duyệt cả hai chế độ
> xem**, không dừng ở mặc định.

### 4.4 Luồng báo cáo

`Gửi → chọn Đơn vị nhận → click ngoài dropdown → Gửi → **Đồng ý**`

Step trong TC là **danh sách kiểm tối thiểu**, không phải kịch bản đầy đủ. Thấy nút liên quan luồng
(Xem phụ lục, Danh sách đơn vị đã gửi, multi-select) thì phải thao tác hoặc ghi nhận. Xem
`decisions.md` D-04.

Đăng báo cáo **cần HĐND phê duyệt** — không phải publish-on-submit (`decisions.md` D-02).

### 4.5 Khái niệm chưa case nào phủ

| Khái niệm | Vì sao đáng test |
|---|---|
| **Đơn vị phối hợp trong bước** | đơn vị ngoài luồng chính được cấp quyền tạm — ranh giới quyền mới |
| **Cập nhật trong bước** | máy trạng thái **con** bên trong một bước (Tiếp nhận → Đang làm → cập nhật tiến độ) |
| **Phiên bản quy trình** | `ĐÃ XUẤT BẢN v1` vs `BẢN NHÁP v1.1` — hồ sơ đang chạy bám bản nào? |
| **SLA theo bước** | sinh "Hạn xử lý"; danh sách có bộ đếm "Quá hạn 633" |
| **Hành động đặc biệt theo bước** | 4 cờ bật/tắt: Hủy tiếp nhận · Công khai · Phân loại · Kết quả/hoàn thành |
| **Xóa mềm hồ sơ** | hồ sơ xóa vẫn còn — phải kiểm **không lọt ra trang công khai** |
| **Đăng ký tài khoản tự phục vụ** | `/admin/Account/Register` có link ngay trang đăng nhập admin |
| **Đổi mật khẩu** | Web dân (modal) · Web cán bộ (`/admin/Account/Manage`) · App MuMu — bộ TC `testcases/doi-mat-khau/` (`DMK_*`). ⚠ CHƯA CÓ — Q-MTTQ-100 (fixture MustChangePassword / INT-01) · Q-MTTQ-66 (policy MK) |

> **Dashboard công khai `PUB-01`** (`https://ubmattran-caobang.ddns.net/`, khách không đăng nhập), QA chốt 2026-10-02 (`decisions.md` D-08, D-09):
> F5 **không** giữ bộ lọc · Năm 2022 đến 2026 (mặc định 2026) · Tháng «Cả năm» rồi đủ 12 tháng · 10 dòng mỗi trang · ô «Từ ngày»/«Đến ngày» không chặn theo khoảng năm.
> - Còn mở: **Q-MTTQ-103** — ô «Từ ngày»/«Đến ngày» có chặn ngày ngoài 2022–2026 không
> - Điền vào: README §3 (khối này)
**Nguồn:** `docs/chung/luong-nghiep-vu.md` §0.4 · §0.4b

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Kiến nghị / Hồ sơ** | một đề đạt của cử tri, có mã `KN-<ngày>-<hash>` | *Báo cáo* — văn bản tổng hợp nhiều kiến nghị |
| **Bước** | vị trí trong quy trình (B1…B6), tên do cấu hình sinh | *Trạng thái* — hai trục **độc lập** |
| **Trạng thái** | 1 trong 8 mã (`NEW`, `IN_PROGRESS`…) | *Bước* |
| **Chế độ xem** | bộ lọc `Đang xử lý` / `Theo dõi` | *quyền xem* — chế độ xem chỉ là bộ lọc, không phải giới hạn quyền |
| **Chuyển quy trình (Move)** | hồ sơ nhảy giữa QT_XA ↔ QT_TINH | *chuyển bước* — đi tiếp trong cùng quy trình |
| **Đồng xử lý / phối hợp** | đơn vị được kéo vào hỗ trợ, quyền hạn chế (`R-02c`) | *được giao xử lý* — quyền đầy đủ |
| **Xóa mềm** | hồ sơ vẫn còn trong DB, ẩn khỏi danh sách | *xóa* — mất hẳn |
| **Thu hồi** (báo cáo) | rút lại báo cáo đã gửi | *xóa báo cáo* |
| **Đơn vị xử lý chính** | mỗi bước có **đúng một** (single-select): MTTQ · HĐND · UBND · Sở/ngành · hoặc "Xử lý chính của bước trước" | trước đây tưởng là checkbox nhiều lựa chọn |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `https://ubmattran-caobang.ddns.net/` (**UAT**) |
| **Hệ khác cùng tồn tại** | ⚠ CHƯA CÓ — Q-MTTQ-61 · chưa ai xác nhận có hệ dev/staging riêng không. App di động `.env` chỉ thấy 1 host = UAT này (probe 2026-09-03) |
| **Form gửi kiến nghị nào đang sống** | **Web UAT:** `/gui-phan-anh` đang sống · **D-RFT-92** (Phuong 16/09): bắt ĐK/ĐN để gửi; ẩn danh chỉ che phía công khai, admin vẫn thấy · **D-RFT-93** (Phuong 18/09): sau ĐN autofill họ tên/SĐT/địa chỉ/email; **SĐT chỉ đọc** trên form — đổi qua Thông tin cá nhân + xác minh. ⚠ App v1.0.2 còn luồng gửi không login → **Q-MTTQ-82** chưa đóng; Q-MTTQ-77 còn phần «cổng mới vs form cũ» nếu BA tách màn. ⚠ CHƯA CÓ — Q-MTTQ-118: form `/gui-phan-anh` vẫn còn «Mã xác minh» (lệch D-06) |
| **Cổng người dân trên di động** | **App riêng** `caobang.langnghedannoi` v1.0.2 (Flutter), trỏ cùng UAT — probe `testcases/lang-nghe/UI-PROBE_20260903.md`. ⚠ Luồng app đi ngược D-06 → Q-MTTQ-82; chưa đóng hẳn Q-MTTQ-74 |
| Tài khoản | `account.md` (root dự án) · `automation/tai-khoan/tai-khoan.json` (đã `.gitignore`) |
| **Được mutate dữ liệu** | CÓ — nhưng xem cảnh báo dưới |
| **Có dữ liệu thật của người dùng** | **CÓ** |

> ⛔ **UAT chứa dữ liệu thật của công dân** — 638 kiến nghị thật, có tên và địa chỉ người gửi.
> - **Không** chạy lane `security`
> - **Không** chạy case tải nặng
> - Che dữ liệu cá nhân **trước khi** ghi ra đĩa; dùng alias trong mọi file kết quả (`D-04`)
> - Hồ sơ thật `KN-20260806-28235FF0` — **chỉ đọc, KHÔNG mutate**
> - Mọi đối tượng tạo ra phải mang tiền tố `QA-AUTOTEST`

**Số liệu snapshot 2026-08-06** — chỉ dùng cho case "hợp lý/tương đối", case khẳng định tuyệt đối
phải đọc lại giá trị hiện thời trong chính bước `VERIFY`:
638 hồ sơ · 65 trang nội bộ · 633 quá hạn · >150 đơn vị · 16 lĩnh vực.

**Cập nhật số liệu ở MỘT chỗ duy nhất:** `docs/chung/moi-truong.md`. Đừng chép sang file khác.

---

## 7. Fixture giữ lâu (`D-01`)

Cờ dọn: `node automation/qa/engine/cleanup-rpt.js --confirm` (nhóm báo cáo) ·
`automation/phanquyen/cleanup.js` (nhóm phân quyền; **mặc định bỏ qua** `keep:true`).

> Báo cáo **đã đọc/hoàn thành** API trả 403 khi dọn — ghi `stuck`, **không giả vờ đã sạch**.

### `flow-keep-20260917` — hồ sơ xuyên luồng Ban→MTTQ→HĐND→UBND

| | |
|---|---|
| **Tiền tố** | `QA-AUTOTEST-FLOW-KEEP-` |
| **Giữ để làm gì** | QA kiểm tay thông luồng cấp xã + tỉnh, đủ 9 đối tượng |
| **Ai chịu trách nhiệm** | Phuong (QA) — yêu cầu SKIP_CLEANUP 2026-09-17 |
| **Cờ dọn riêng** | `node automation/phanquyen/cleanup.js --confirm --what=petitions --include-keep` |
| **Lịch quét** | Sau khi QA xác nhận đã kiểm xong đợt này (không để sống quá 14 ngày) |
| **Inventory** | `results/lang-nghe-rft/2026-09-17-flow-keep/INVENTORY.md` |
| **Script tạo** | `testcases/_seed-flow-keep-all-audiences.mjs` |

### Một đề nghị giữ lâu đang **chưa đủ điều kiện** — `dan_moi`

`LN_76` (danh sách kiến nghị cá nhân khi tài khoản chưa gửi gì) cần một tài khoản **luôn rỗng**.
Tài khoản như vậy chỉ thành fixture khi có **đủ 4 thứ** của `D-01` — thiếu một là rác, không phải
fixture:

| | Yêu cầu `D-01` | Trạng thái |
|---|---|---|
| 1 | tên có tiền tố nhận diện được (`QA-AUTOTEST-…`) | làm được ngay khi tạo |
| 2 | đăng ký ở README dự án: giữ để làm gì, ai chịu trách nhiệm | **mục này** — giữ để test trạng thái rỗng, người chịu trách nhiệm: QA |
| 3 | có cờ dọn riêng trong script cleanup | ⚠ **chưa có** — `testcases/lang-nghe/` chưa có script cleanup |
| 4 | có lịch quét định kỳ | ⚠ **chưa có** |

**Chừng nào 3 và 4 còn thiếu, `dan_moi` KHÔNG phải fixture giữ lâu.** `LN_76` đã ghi sẵn đường lui:
tạo tài khoản mới ngay trong case rồi dọn ngay sau case. Đừng để lại một tài khoản rỗng trên UAT
rồi gọi nó là fixture.

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — một file, lỗi còn mở |
| `docs/` | tài liệu khách gửi — **CHỈ ĐỌC, không sửa** (trừ thư mục `docs/update/` do QA ghi) |
| `docs/update/lang-nghe-dan-noi/` | **UPDATE design Figma** (2026-08-25) + **BA chốt 2026-08-26** (`decisions.md` D-06) — `UPDATE.md` · `LUONG-HE-THONG.md` · `REVIEW-BA-CONFIRM.md` · `SLA-TEST.md` · `DEV-HANDOFF.md` |
| `testcases/lang-nghe/` | bộ TC «Lắng nghe dân nói» (150 TC) — `testcase_lang-nghe_20260826.xlsx` · `blueprint_…md` (phạm vi đã duyệt + lý do xoá case cũ) · `charters_…md` (6 phiên ET) · `questions_…md` (bản trích để hỏi BA/Dev) · `tc-data/` + `xuat-testcase-excel.js` để sinh lại · **`UI-PROBE_20260903.md`** (probe app di động `caobang.langnghedannoi` v1.0.2 — app đi ngược D-06, xem Q-MTTQ-82) |

**Tài liệu nguồn đáng đọc nhất**, theo thứ tự:

1. `docs/chung/luong-nghiep-vu.md` — **quan trọng nhất**, ghi rõ cái gì đã chết và quy tắc `R-01`…`R-16`
2. `docs/update/lang-nghe-dan-noi/UPDATE.md` — **delta design mới** so với baseline UAT (đọc trước khi gen TC lại); chốt BA: `decisions.md` **D-06**
3. `docs/chung/moi-truong.md` — số liệu snapshot, **chỗ cập nhật duy nhất**
4. `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` — bản chuẩn, 30 chức năng
5. `docs/ROLE_PERMISSION_MATRIX_V4.md` — **đã lỗi thời**, đọc để hiểu ý đồ thiết kế thôi

> ⚠ `docs/KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44 chức năng) — **đã gây nhầm một lần**.
> Tiền tố `KHONG-DUNG-` là cố ý. Xem `decisions.md` D-03.

### Hai tầng: kịch bản (người đọc) và code (máy chạy)

Chỗ hay gây nhầm nhất: **testcase là văn bản, không phải code.** Hai tầng tách biệt, nối bằng **ID
case** (`PQ-03.1`, `INT-03.2`) — không nằm chung một file:

```
Tầng 1 — KỊCH BẢN (Markdown)                Tầng 2 — CODE (JS)
──────────────────────────────              ────────────────────────
testcases/hoso/     (INT-xx)      ────►  automation/qa/engine/cases.js
testcases/baocao/   (RPT-xx)                    │
testcases/congkhai/ (PUB-xx)      ────►  automation/qa/playwright-pub/
                                                ▼
testcases/phanquyen/ (PQ-01…06)   ────►  automation/phanquyen/cases/
  30 case mô tả bằng lời                   21 case có code
                                                ▼
                                          reports/<phân hệ>/RESULT.md
```

**Không phải case nào ở Tầng 1 cũng có code ở Tầng 2.** Viết kịch bản xong ≠ đã tự động hoá. Case
chưa có code thì **test tay** theo đúng bước ghi trong Tầng 1.

Muốn biết case nào đã có code: `docs/phanquyen/nghiep-vu.md` §5, và sheet **"Doi chieu code"** của
`testcases/phanquyen/PQ-testcase.xlsx`.

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST-*.md` là sổ gốc.** ADO: org `bpn25106`, project **`Portal`** (dùng chung board
Portal theo quy ước team), team `Portal Team`.

Ghi file trước, log ADO sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

> ⚠ 15 lỗi trong hai sổ **đã được QA log lên ADO** (2026-08-19) nhưng **chưa có link ngược** về work
> item. Xem `decisions.md` D-05.

Đọc `docs/Tài liệu hướng dẫn đánh giá Severity.docx` trước khi đánh mức severity.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js         # E-01a — bắt buộc trước mỗi batch

cd projects/MTTQ/automation/qa/engine
node run-cases.js                                     # ĐỦ BỘ — dùng để verify
node run-cases.js --only=PQ-01.2                      # chạy lẻ, CHỈ để soi nhanh

cd projects/MTTQ/automation/phanquyen
node run-cases.js                                     # nhóm PQ
node ../qa/engine/cleanup-rpt.js --confirm            # dọn nhóm báo cáo
```

Chặn chạy nhầm hệ: `MTTQ_TARGET_DU_KIEN=https://ubmattran-caobang.ddns.net/`

> **Chạy lẻ (`--only` / `--id`) KHÔNG phải một lượt verify.** Fix một chỗ có thể làm hỏng chỗ khác;
> chạy lẻ thì không bao giờ thấy. Verify phải chạy **đủ bộ**.

---

## 11. Ràng buộc riêng

- **Dữ liệu thật của công dân** — xem §6. Đây là ràng buộc nặng nhất của dự án.
- **Bước ≠ trạng thái.** Case khẳng định trạng thái phải **đọc** trạng thái, không suy từ tên bước.
- **Đo phạm vi dữ liệu phải duyệt cả hai «Chế độ xem»** — dừng ở mặc định là kết luận sai (`R-01`).
- **Quyền thao tác do bước quyết định, không do 63 quyền CitizenVoice.** Đọc `/admin/Identity/Roles`
  không suy ra được người dùng làm được gì trên hồ sơ.
- **Tài liệu `*_V4.md` đã lỗi thời** ở phần quy trình và phân quyền. Đọc để hiểu ý đồ, **không** dùng
  làm kỳ vọng test. `docs/chung/luong-nghiep-vu.md` mới là bản đúng.
- **Dùng `danh-sach-chuc-nang-CHINH-THUC.xlsx`**, không dùng bản `KHONG-DUNG-*` (`decisions.md` D-03).
- **41 case phân hệ `WF` đã chết** — phải viết lại theo cấu hình quy trình động.
- **Bố cục dự án khác hai dự án kia**: chia theo **mảng nghiệp vụ** làm tầng con
  (`testcases/phanquyen/`, `reports/phanquyen/`…). Đây là chủ đích, xem v1.1 §VI.
