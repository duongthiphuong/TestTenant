# Lỗi còn tồn tại — MTTQ Cao Bằng

Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT)
Kiểm lần cuối: **2026-08-11** · Kết quả chạy: `RESULT.md` · Script: `MTTQ/qa/engine/`

**10 lỗi đã xác minh còn** · **2 câu hỏi chờ khách** · **2 hạng mục chưa đo được**

Lượt kiểm cuối chạy **đủ 24/24 case** (`PASS 17 · FAIL 5 · BLOCKED 2`), không chạy lẻ.
Chạy lẻ trả lời được "lỗi này hết chưa" nhưng không trả lời được "fix có làm hỏng chỗ khác không".

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã được vá thì xoá khỏi đây, không giữ lại lịch sử —
> muốn tra dấu vết thì xem `git log` của chính file này.

**Bảng tra nhanh**

| # | Lỗi | Mức | Sửa ở đâu | Case |
|---|---|---|---|---|
| L-10 | Toggle công khai chỉ hiện khi hồ sơ ở trạng thái "Đang xử lý" | Cao | Backend/UI | `PQ-06.10` |
| L-02 | Vai trò Sở/ngành thiếu cả 3 quyền ghi trên báo cáo | Cao | Màn Vai trò | `PQ-01.7` |
| L-01 | `ADMIN_SUPER` không hủy được hồ sơ | Cao | Màn Vai trò | `PQ-01.2` |
| L-11 | "Tiếp nhận" trả `200` nhưng trạng thái không đổi | Trung bình | Backend | — |
| L-09 | Giao đơn vị phối hợp quá hạn bị từ chối im lặng | Trung bình | Backend | — |
| L-12 | Quyền "Công khai hồ sơ" không chi phối gì | Trung bình | Màn Vai trò | `PQ-06.10` |
| L-03 | Hai vai trò VIEWER khác phạm vi | Trung bình | Chốt nghiệp vụ | `PQ-03.4` |
| L-05 | API từ chối bằng `200` thay vì `403` | Trung bình | Backend | — |
| L-04 | Bộ lọc "Đơn vị xử lý" lộ toàn bộ 186 đơn vị | Thấp | Backend | `PQ-03.2` |
| L-06 | Một API trả mảng thuần thay vì `{items, totalCount}` | Thấp | Backend | — |

---

## A. Mức CAO

### L-10 · Toggle "Công khai hồ sơ" chỉ hiện khi trạng thái là "Đang xử lý"

**Luật khách chốt 2026-08-11:**

| | Luật |
|---|---|
| A | Đơn vị **không** trực tiếp giữ và xử lý hồ sơ → **không** có toggle |
| B | Đơn vị **đang giữ** → **luôn** có toggle, bật/tắt được ở cả hai trạng thái *công khai* và *không công khai*. Điều kiện duy nhất là đang giữ hồ sơ |
| C | **Super admin** → **luôn** có toggle, *"dù hồ sơ ở trạng thái nào thuộc đơn vị nào"* |

**Đo trên toàn bộ hồ sơ test × toàn bộ tài khoản:**

| Hồ sơ | Trạng thái | Đơn vị đang giữ (luật B) | Super admin (luật C) |
|---|---|---|---|
| `KN-20260810-84FE608F` | Đang xử lý | có ✓ | có ✓ |
| `KN-20260811-665A1052` | Đang xử lý | có ✓ | có ✓ |
| `KN-20260810-6386E0B7` | MTTQ đã phân loại | **KHÔNG** ✗ | **KHÔNG** ✗ |
| `KN-20260811-3FA1374F` | Mới tiếp nhận | **KHÔNG** ✗ | **KHÔNG** ✗ |
| `KN-20260811-25CE1151` | Mới tiếp nhận | **KHÔNG** ✗ | **KHÔNG** ✗ |

- **Luật A: ĐẠT** — không tài khoản nào ngoài đơn vị đang giữ có toggle.
- **Luật B: vi phạm 3/5** — `HĐND tỉnh` (giữ `6386E0B7`) và `MTTQ tỉnh` (giữ 2 hồ sơ) đều không có.
- **Luật C: vi phạm 3/5** — cùng 3 hồ sơ đó.

**Điều kiện đang bị cài sai:** hệ thống lấy **trạng thái hồ sơ** làm điều kiện hiện toggle, đúng ra
phải lấy **"có đang giữ hồ sơ không"**.

**Case:** `PQ-06.10` — chấm cả ba luật

---

### L-02 · Vai trò Sở/ngành thiếu cả 3 quyền ghi trên báo cáo

**Luật:** `R-11` — chỉ MTTQ được **tạo hồ sơ**, nhưng Sở/ngành **vẫn được lập báo cáo**. Hai việc tách bạch.

**Tái hiện:** đăng nhập vai trò `SO_NGANH_UBND_TINH` → mở `/admin/Reports` → thiếu tab
**"Tự lập báo cáo"**, chỉ còn *Báo cáo đến · Báo cáo đi · Tra cứu báo cáo*.

**Đối chứng — cùng màn, cùng cấp tỉnh:** MTTQ tỉnh, HĐND tỉnh, UBND tỉnh đều có đủ 4 tab.
Ba tài khoản Sở (Nông nghiệp và Môi trường · Công Thương · Giáo dục và Đào tạo) đều thiếu.

**Nguyên nhân — quét ma trận quyền của cả 11 vai trò:**

| Vai trò | Báo cáo (xem) | Lập / sinh | Gửi | Thu hồi |
|---|---|---|---|---|
| MTTQ · HĐND · UBND (tỉnh và xã/phường) | ✓ | ✓ | ✓ | ✓ |
| ADMIN_SUPER · admin | ✓ | ✓ | ✓ | ✓ |
| **SO_NGANH_UBND_TINH** | ✓ | **thiếu** | **thiếu** | **thiếu** |
| VIEWER_TINH · VIEWER_DON_VI | ✓ | thiếu | thiếu | thiếu *(đúng — vai trò chỉ xem)* |

**Chỉ đúng một vai trò nghiệp vụ bị.** Và **thiếu cả 3** quyền chứ không phải 1 như ghi nhận ban đầu —
Sở/ngành không lập, không gửi, cũng không thu hồi được báo cáo nào.

**Không liên quan tới hồ sơ:** Sở/ngành **vẫn xem được hồ sơ kiến nghị** giao cho mình bình thường
(`PQ-03.5`). Hai chuyện tách bạch.

**Case:** `PQ-01.7`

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

---

## B. Mức TRUNG BÌNH

### L-11 · "Tiếp nhận" (`StartAssignment`) trả `200` nhưng trạng thái không đổi

Gọi `?handler=StartAssignment` trên `KN-20260811-3FA1374F` → `200`, không báo lỗi, trạng thái vẫn
nguyên *"Mới tiếp nhận"*.

**Ảnh hưởng kép:** người dùng tưởng đã tiếp nhận; và không dựng được hồ sơ ở trạng thái sau tiếp nhận,
nên 2 case đang `BLOCKED` (mục D).

---

### L-09 · `AddCoordinator` từ chối **im lặng** khi hạn vượt hạn xử lý của bước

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

**Thực tế:** `VIEWER_TINH` thấy **4 hồ sơ**, `VIEWER_DON_VI` thấy **0**. Nếu hai vai trò như nhau thì
một trong hai **thừa**; nếu khác nhau thì `R-10` cần sửa.

**Đúng phần nào:** cả hai đều **không** có nút ghi.

**Case:** `PQ-03.4`

---

### L-05 · API từ chối bằng `200` + HTML thay vì `401`/`403`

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

### L-06 · `GET /api/identity/users/{id}/organization-units` trả mảng thuần

**Mong đợi:** `{ "items": [...], "totalCount": n }` như các endpoint danh sách khác.
**Thực tế:** trả mảng JSON thuần. Client viết theo mẫu chung đọc `.items` sẽ nhận `undefined` — lỗi im lặng.

---

## D. Chưa đo được — cần fixture ở đúng trạng thái

| Case | Thiếu gì | Vướng ở đâu |
|---|---|---|
| `PQ-06.8` | hồ sơ đã **tiếp nhận** để kiểm đủ nút Hủy · Giao phối hợp · Chuyển quy trình | chính `L-11` — bấm Tiếp nhận không ăn |
| `PQ-06.5` | hồ sơ đứng ở bước **còn chuyển tiếp** để soi đường tắt | hồ sơ test hoặc ở bước cuối, hoặc chưa tiếp nhận |

`BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

---

## E. Chờ khách chốt

| # | Câu hỏi | Vì sao cần |
|---|---|---|
| H-01 | Đường tắt "Trả kết quả" nhảy thẳng tới bước Công khai, **bỏ qua các bước duyệt** — quy chế có cho phép không? Luồng xã: `B1_B4`/`B2_B4` (bỏ HĐND, UBND). Luồng tỉnh nặng hơn: **`B1_B6` bỏ qua 4 bước**, `B2_B6` bỏ qua 3 | nếu không cho phép thì đây là lỗ hổng quy trình mức **Cao**: một tài khoản tự đóng được hồ sơ mà không đơn vị nào duyệt |
| H-02 | Quyền **"Quản lý tệp đính kèm"** chi phối cái gì? Vai trò không được cấp vẫn tải file lên được | nếu không chi phối gì thì nên gỡ khỏi màn Vai trò. Cùng loại với `L-12` |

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
| Cùng vai trò, khác đơn vị → hồ sơ không giao nhau | (`PQ-03.1`) |
| Sở/ngành xem được hồ sơ giao cho mình | (`PQ-03.5`) |
| "Theo dõi" chỉ gom hồ sơ đã từng xử lý | 8/8 hồ sơ đều có mốc của đơn vị (`INT-03.3`) |
| Hai chế độ xem tách bạch | (`INT-03.2`) |
| Đơn vị đã chuyển đi vẫn xem được | (`PQ-06.4`) |
| Đơn vị **chỉ theo dõi** không còn chức năng ghi nào | (`PQ-06.7`) |
| Đơn vị **phối hợp** chỉ cập nhật tiến độ, không công khai/hủy/chuyển quy trình | (`PQ-06.9`) |
| **Luật A** của toggle công khai — đơn vị không giữ hồ sơ thì không có toggle | (`PQ-06.10`) |
| Tra cứu bằng mã luôn ra · không lộ dữ liệu cá nhân · chưa công khai thì không lên trang công khai | (`INT-05.2`) |
| Endpoint đọc ma trận quyền được bảo vệ | (`PQ-05.5`) |
