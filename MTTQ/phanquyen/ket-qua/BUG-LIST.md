# Lỗi còn tồn tại — MTTQ Cao Bằng

Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT)
Kiểm lần cuối: **2026-08-11** · Kết quả chạy: `RESULT.md` · Script: `MTTQ/qa/engine/`

**7 lỗi đã xác minh còn** · **2 câu hỏi chờ khách**

Đợt kiểm này chạy **đủ 22/22 case** (`PASS 17 · FAIL 5 · BLOCKED 0`), không chạy lẻ.
Chạy lẻ trả lời được "lỗi này hết chưa" nhưng không trả lời được "fix có làm hỏng chỗ khác không".

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã được vá thì xoá khỏi đây, không giữ lại lịch sử —
> muốn tra dấu vết thì xem `git log` của chính file này.

---

## A. Đã xác minh còn lỗi (2026-08-11)

### L-01 · `ADMIN_SUPER` thiếu 3 quyền thao tác nghiệp vụ — **CAO**

**Luật:** `R-06` — super admin thao tác được **mọi** hành động nghiệp vụ trên **mọi** hồ sơ.

**Tái hiện:** Màn Vai trò → `ADMIN_SUPER` → Quyền → nhóm CitizenVoice.

**Thực tế:** **không** được cấp cả ba — **Hủy hồ sơ (41)** · **Công khai hồ sơ (42)** ·
**Chuyển quy trình (43)**.

**Ảnh hưởng:** Vai trò cao nhất hệ thống không hủy, không công khai, không chuyển quy trình được.

**Kiểm UI 2026-08-11 — có đối chứng.** Cùng hồ sơ `KN-20260811-3FA1374F`, cùng bước
*"Tiếp nhận và phân loại tại MTTQ tỉnh"*, hai tài khoản:

| Điều khiển trên màn hình | `admin` (có đủ 3 quyền) | `QA-AT-admin-super` (thiếu 3 quyền) | Kết luận |
|---|---|---|---|
| Nút **Hủy tiếp nhận** | hiện | **không hiện** | UI chặn **đúng** |
| Nút **Chuyển quy trình** | không hiện | không hiện | bước này không có — **chưa đo được** |
| Toggle **Công khai hồ sơ** | hiện, bật được | **hiện, bật được** (`disabled=false`) | **SAI — UI không chặn** |

> **Đính chính.** Bản trước của mục này ghi *"UI vẫn hiện các nút đó, người dùng bấm mà không có
> gì xảy ra"*. **Sai** — nút *Hủy tiếp nhận* được ẩn đúng theo quyền, chứng minh bằng đối chứng
> với `admin` trên cùng hồ sơ. Câu đó viết theo suy đoán, chưa mở trình duyệt kiểm.

**Đã bấm thử (được người dùng đồng ý, 2026-08-11):** đăng nhập `QA-AT-admin-super`, bật toggle trên
hồ sơ `KN-20260811-3FA1374F` → trạng thái đổi từ *Không công khai* thành ***Công khai***. Đã tắt lại
ngay, xác nhận về *Không công khai* bằng một phiên `admin` độc lập.

**→ Quyền *"Công khai hồ sơ"* KHÔNG được thực thi.** Xem `L-10`.

**Case:** `PQ-01.2` (kiểm ma trận quyền). Phần UI đã kiểm thủ công, chưa có case tự động.

---

### L-10 · Super admin KHÔNG thấy toggle công khai ở nhiều trạng thái hồ sơ — **CAO**

**Luật khách chốt 2026-08-11:**

| | Luật |
|---|---|
| A | Đơn vị **không** trực tiếp giữ và xử lý hồ sơ → **không** có toggle công khai |
| B | Đơn vị **đang giữ** → **luôn** có toggle, bật/tắt được ở cả hai trạng thái *công khai* và *không công khai*. Điều kiện duy nhất là đang giữ hồ sơ |
| C | **Super admin** → **luôn** có toggle, *"dù hồ sơ ở trạng thái nào thuộc đơn vị nào"* |

**Đo trên toàn bộ hồ sơ test × toàn bộ tài khoản:**

| Hồ sơ | Trạng thái | Đơn vị đang giữ có toggle? (luật B) | Super admin có toggle? (luật C) |
|---|---|---|---|
| `KN-20260810-84FE608F` | Đang xử lý | có ✓ | có ✓ |
| `KN-20260811-665A1052` | Đang xử lý | có ✓ | có ✓ |
| `KN-20260810-6386E0B7` | MTTQ đã phân loại | **KHÔNG** ✗ | **KHÔNG** ✗ |
| `KN-20260811-3FA1374F` | Mới tiếp nhận | **KHÔNG** ✗ | **KHÔNG** ✗ |
| `KN-20260811-25CE1151` | Mới tiếp nhận | **KHÔNG** ✗ | **KHÔNG** ✗ |

**Luật A: ĐẠT** — không tài khoản nào ngoài đơn vị đang giữ có toggle.
**Luật B: vi phạm 3/5** — `HĐND tỉnh` đang giữ `6386E0B7` và `MTTQ tỉnh` đang giữ 2 hồ sơ đều không có toggle.
**Luật C: vi phạm 3/5** — cùng 3 hồ sơ đó.

**Quy luật chung:** toggle **chỉ xuất hiện khi trạng thái hồ sơ là *"Đang xử lý"***. Ở *"Mới tiếp nhận"*
và *"MTTQ đã phân loại"* thì không ai có, kể cả đơn vị đang giữ lẫn super admin. Đúng ra điều kiện
phải là **đang giữ hồ sơ**, không phải trạng thái hồ sơ.

**Case:** `PQ-06.10` — chấm cả ba luật

---

### L-11 · `StartAssignment` ("Tiếp nhận") trả `200` nhưng không đổi trạng thái — **Trung bình**

Gọi `?handler=StartAssignment` trên `KN-20260811-3FA1374F` → `200`, không báo lỗi, nhưng trạng thái
vẫn nguyên *"Mới tiếp nhận"*. Cùng họ với `L-09` và `L-05`: **thao tác thất bại nhưng báo thành công**.

---

### (đã gộp) Quyền "Công khai hồ sơ" không chi phối gì — **Trung bình**

**Ai đang có quyền này:**

| Vai trò | Quyền "Công khai hồ sơ" |
|---|---|
| HDND_TINH · HDND_XA_PHUONG · `admin` | có |
| MTTQ_TINH · MTTQ_XA_PHUONG | **không** |
| UBND_TINH · UBND_XA_PHUONG | **không** |
| ADMIN_SUPER | **không** |

**Nhưng thực tế công khai được hay không lại do *đơn vị đang giữ hồ sơ* quyết định, không do quyền:**

- `QA-AT-ubnd-phuong-thuc-phan` (vai trò `UBND_XA_PHUONG`, **không** có quyền) vẫn thấy toggle
  bật được trên 2 hồ sơ nó đang giữ ở bước *Công khai kết quả*.
- `QA-AT-admin-super` (**không** có quyền) bấm và **công khai thành công** — đã kiểm trực tiếp.

**Vì sao là lỗi:** hành vi đúng nghiệp vụ (chỉ đơn vị trực tiếp giữ hồ sơ mới công khai được), nhưng
màn Vai trò lại bày ra một ô tick tên *"Công khai hồ sơ"* **không điều khiển gì**. Người quản trị bỏ
tick sẽ tin rằng đã chặn được việc công khai — thực tế không chặn gì. Cùng loại với `H-02`.

**Hướng xử lý:** hoặc thực thi đúng quyền này, hoặc gỡ nó khỏi màn Vai trò và ghi rõ luật là
"đơn vị đang giữ hồ sơ + admin".

**Đối chiếu:** quyền *"Hủy hồ sơ"* thì **được thực thi đúng** — `admin` thấy nút *Hủy tiếp nhận*,
`QA-AT-admin-super` (thiếu quyền) không thấy. Nên không phải mọi quyền đều bị bỏ qua.

---

### L-02 · Sở/ngành không lập được báo cáo — **CAO**

**Luật:** `R-11` — chỉ MTTQ được **tạo hồ sơ**, nhưng Sở/ngành **vẫn được lập báo cáo**. Hai quyền tách bạch.

**Tái hiện:** Đăng nhập vai trò `SO_NGANH_UBND_TINH` → mở `/admin/Reports`.

**Thực tế, có đối chứng (2026-08-11) — cùng màn `/admin/Reports`, cùng cấp tỉnh:**

| Tài khoản | Các tab nhìn thấy |
|---|---|
| MTTQ tỉnh | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **Tự lập báo cáo** |
| HĐND tỉnh | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **Tự lập báo cáo** |
| UBND tỉnh | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **Tự lập báo cáo** |
| **Sở Nông nghiệp và Môi trường** | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **— thiếu —** |
| **Sở Công Thương** | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **— thiếu —** |
| **Sở Giáo dục và Đào tạo** | Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · **— thiếu —** |

**Nguyên nhân — quét ma trận quyền của cả 11 vai trò (2026-08-11):**

| Vai trò | Báo cáo (xem) | Lập / sinh báo cáo | Gửi báo cáo | Thu hồi báo cáo |
|---|---|---|---|---|
| MTTQ_TINH · MTTQ_XA_PHUONG | ✓ | ✓ | ✓ | ✓ |
| HDND_TINH · HDND_XA_PHUONG | ✓ | ✓ | ✓ | ✓ |
| UBND_TINH · UBND_XA_PHUONG | ✓ | ✓ | ✓ | ✓ |
| ADMIN_SUPER · admin | ✓ | ✓ | ✓ | ✓ |
| **SO_NGANH_UBND_TINH** | ✓ | **thiếu** | **thiếu** | **thiếu** |
| VIEWER_TINH · VIEWER_DON_VI | ✓ | thiếu | thiếu | thiếu | *(đúng — vai trò chỉ xem)* |

**Chỉ đúng một vai trò nghiệp vụ bị: `SO_NGANH_UBND_TINH`.** Hai vai trò VIEWER cũng thiếu nhưng
đó là đúng thiết kế. Và không phải thiếu 1 quyền như ghi nhận ban đầu — **thiếu cả 3** quyền ghi
trên báo cáo, nên Sở/ngành không lập, không gửi, cũng không thu hồi được báo cáo nào.

**Không liên quan tới hồ sơ:** Sở/ngành **vẫn xem được hồ sơ kiến nghị** giao cho mình bình thường —
đã kiểm, xem `PQ-03.5` ở bảng "Đã kiểm và ĐẠT". Hai chuyện tách bạch.

**Case:** `PQ-01.7`

---

### L-03 · Hai vai trò VIEWER khác phạm vi — **Trung bình**

**Luật:** `R-10` — `VIEWER_TINH` và `VIEWER_DON_VI` **như nhau**, cùng quyền cùng phạm vi.

**Thực tế:** `VIEWER_TINH` thấy **2 hồ sơ**, `VIEWER_DON_VI` thấy **0**. Nếu hai vai trò như nhau thì
một trong hai **thừa**; nếu khác nhau thì `R-10` cần sửa.

**Ghi chú:** cả hai đều **không** có nút ghi — phần đó đúng.

**Case:** `PQ-03.4`

---

### L-04 · Bộ lọc "Đơn vị xử lý" lộ toàn bộ cơ cấu tổ chức — **Thấp**

**Tái hiện:** Tài khoản cấp xã (thấy 0 hồ sơ) → `/admin/Petitions` → "Bộ lọc hồ sơ" → dropdown
"Đơn vị xử lý".

**Thực tế:** liệt kê **186 đơn vị** — toàn bộ cây đơn vị, khớp `totalCount` của
`/api/identity/organization-units`. Không lọc theo phạm vi.

**Ảnh hưởng:** không rò rỉ hồ sơ, nhưng lộ cơ cấu tổ chức cho tài khoản cấp thấp.

**Case:** `PQ-03.2`

---

### L-05 · API từ chối bằng `200` + HTML thay vì `401`/`403` — **Trung bình**

**Tái hiện:** Đăng nhập vai trò không có quyền quản lý danh tính → `POST /api/identity/users`.

**Thực tế:** trả **`200`** kèm HTML trang AccessDenied. Thao tác **có** bị chặn đúng, nhưng mã trạng
thái nói ngược lại. Dấu hiệu phân biệt duy nhất: response **không có trường `id`**, và URL cuối là
`/admin/Account/AccessDenied?ReturnUrl=…`.

**Ảnh hưởng:** client REST chỉ kiểm status code sẽ hiểu nhầm là **đã tạo thành công**.

**Kiểm lại 2026-08-11: vẫn còn.**

---

### L-06 · `GET /api/identity/users/{id}/organization-units` trả mảng thuần — **Thấp**

**Mong đợi:** `{ "items": [...], "totalCount": n }` như các endpoint danh sách khác.
**Thực tế:** trả mảng JSON thuần `[{...}]`. Client viết theo mẫu chung đọc `.items` sẽ nhận
`undefined` — lỗi im lặng.

**Kiểm lại 2026-08-11: vẫn còn.**

---

### L-09 · `AddCoordinator` từ chối **im lặng** khi hạn vượt hạn xử lý của bước — **Trung bình**

**Tái hiện (2026-08-11, có đối chứng):** cùng hồ sơ `KN-20260810-6386E0B7` ở bước
*"Phân loại tại HĐND tỉnh"*, cùng đơn vị *Sở Giáo dục và Đào tạo*, **chỉ khác ngày**:

| | `CoordinatorDueAt` | Kết quả |
|---|---|---|
| A | `2026-12-31` (vượt `max=2026-08-13`) | `200` · **không giao gì** · không thông báo lỗi |
| B | `2026-08-13` (bằng `max`) | `200` · ✓ giao thành công |

**Kết luận:** ngày đúng là nguyên nhân, và server **nuốt lỗi**. Trên trình duyệt thuộc tính `max`
của ô ngày chặn từ phía client nên người dùng ít gặp; lộ ra ngay khi gọi API.

**Chạy lại:**
```bash
MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --code=<mã> --assign=<tk> --due=2026-12-31
MTTQ_ALLOW_ADVANCE=1 node fixture-coordinator.js --code=<mã> --assign=<tk>   # đối chứng
```

> **Bẫy khi tái hiện:** lần đầu em thử trên hồ sơ ở bước *"Tiếp nhận và phân loại tại MTTQ tỉnh"* —
> cả hai lần đều thất bại, tưởng đã tái hiện được. Thực ra **bước đó không cho giao phối hợp**, không
> liên quan gì tới ngày. **Luôn chạy đối chứng** trước khi quy nguyên nhân.

---

## C. Chờ khách chốt

| # | Câu hỏi | Vì sao cần |
|---|---|---|
| H-01 | Đường tắt "Trả kết quả" nhảy thẳng tới bước Công khai, **bỏ qua các bước duyệt** — quy chế có cho phép không? Luồng xã: `B1_B4`/`B2_B4` (bỏ HĐND, UBND). **Luồng tỉnh nặng hơn: `B1_B6` bỏ qua 4 bước, `B2_B6` bỏ qua 3** — đo được ngày 2026-08-11 trên `KN-20260811-3FA1374F` và `KN-20260810-6386E0B7` | nếu không cho phép thì đây là lỗ hổng quy trình mức **Cao**: một tài khoản MTTQ tỉnh tự đóng được hồ sơ mà không đơn vị nào duyệt. Case `PQ-06.5` |
| H-02 | Quyền **36 "Quản lý tệp đính kèm"** chi phối cái gì? Vai trò không được cấp vẫn tải file lên được | nếu không chi phối gì thì nên gỡ khỏi màn Vai trò để khỏi gây hiểu nhầm |

---

## Đã kiểm và ĐẠT

| Hạng mục | Bằng chứng |
|---|---|
| Cấu hình quy trình chỉ super admin | 18/18 tài khoản khác đều bị chặn (`PQ-05.7`) |
| Quản lý người dùng chỉ super admin | 18/18 bị chặn (`PQ-05.9`) |
| Không cho đăng ký tài khoản tự phục vụ | trang hiện *"Hệ thống hiện không cho phép tự đăng ký"* (`PQ-05.6`) |
| Trang Cài đặt hệ thống chỉ super admin | **18/18** tài khoản khác đều bị chặn (`PQ-05.8`) |
| Cùng vai trò, khác đơn vị → tập hồ sơ không giao nhau | (`PQ-03.1`) |
| **Sở/ngành xem được hồ sơ giao cho mình** | Sở Nông nghiệp thấy hồ sơ chính mình đang giữ; Sở Công Thương + Sở Giáo dục thấy hồ sơ được giao phối hợp (`PQ-03.5`) |
| Đơn vị đang giữ có đủ nút Hủy · Giao phối hợp · Chuyển quy trình | (`PQ-06.8`) |
| Tài khoản thiếu vai trò | fail-closed, chặn sạch (`PQ-04.3`) |
| Menu khớp quyền truy cập | sidebar có đủ mục vai trò được phép (`PQ-05.12`) |
| Chỉ MTTQ tạo được hồ sơ | HĐND · UBND · Sở/ngành đều bị chặn (`PQ-01.6`) |
| Mọi vai trò nghiệp vụ cùng bộ màn | (`PQ-05.11`) |
| "Theo dõi" chỉ gom hồ sơ đã từng xử lý | 8/8 hồ sơ đều có mốc của đơn vị (`INT-03.3`) |
| Hai chế độ xem tách bạch | (`INT-03.2`) |
| Đơn vị đã chuyển đi vẫn xem được | (`PQ-06.4`) |
| Tra cứu bằng mã luôn ra · không lộ dữ liệu cá nhân · chưa công khai thì không lên trang công khai | (`INT-05.2`) |
| Endpoint đọc ma trận quyền được bảo vệ | (`PQ-05.5`) |
| Đơn vị **phối hợp** chỉ cập nhật tiến độ, không công khai/hủy/chuyển quy trình | `tiến độ=true · công khai=false · hủy=false · chuyểnQT=false · chuyểnBước=không` (`PQ-06.9`) |
| Đơn vị **chỉ theo dõi** không còn chức năng ghi nào | mở được chi tiết nhưng công khai=false · hủy=false · chuyểnQT=false · tiến độ=false |
