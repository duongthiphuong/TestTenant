# Lỗi còn tồn tại — MTTQ Cao Bằng

Môi trường: `https://ubmattran-caobang.ddns.net/` (UAT)
Kiểm lần cuối: **2026-08-11** · Kết quả chạy: `RESULT.md` · Script: `MTTQ/qa/engine/`

**11 lỗi đã xác minh còn** — trong đó **8 cần sửa đợt này**, **3 tạm hoãn** (tầng API) ·
**1 câu hỏi chờ khách** · **2 hạng mục chưa đo được**

Lượt kiểm cuối chạy **đủ 24/24 case** (`PASS 17 · FAIL 5 · BLOCKED 2`), không chạy lẻ.
Chạy lẻ trả lời được "lỗi này hết chưa" nhưng không trả lời được "fix có làm hỏng chỗ khác không".

> **Phép đo lẻ 2026-08-12** (ma trận 19 tài khoản × 10 hồ sơ, chỉ đọc, **không** phải lượt đủ bộ):
> phát hiện `L-13`, và đo lại `L-10` thì **luật B/C không còn tái hiện** — chi tiết trong mục
> `L-10`. Hệ thống đã đổi so với 11/8: tổng hồ sơ 640 → **657**, có hồ sơ đổi bước ngay trong
> lúc đo.
> **Phải chạy lại đủ bộ** rồi mới được xoá lỗi nào khỏi danh sách này.
>
> ⚠ **UAT không ổn định trong khung 04:00–04:40 ngày 12/8 — số đo sau 04:20 KHÔNG dùng được.**
> Trang `/admin/Petitions` trả `200` nhưng không còn hồ sơ nào, ô "Tổng hồ sơ" hiện `—`; tài khoản
> `admin` mất cả 3 quyền *Hủy · Công khai · Chuyển quy trình* trên 7/10 hồ sơ, trong đó có hồ sơ
> mà 15 phút trước nó còn đủ quyền. Cùng tài khoản, cùng hồ sơ, hai kết quả ngược nhau ⇒ `BLOCKED`.
> Các số đo ghi trong `L-10` và `L-13` lấy **trước 04:20**, đo lặp 2 lần khớp nhau — nhưng vẫn phải
> **đo lại toàn bộ khi môi trường đứng yên**.

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã được vá thì xoá khỏi đây, không giữ lại lịch sử —
> muốn tra dấu vết thì xem `git log` của chính file này.

**Bảng tra nhanh**

| # | Lỗi | Mức | Sửa ở đâu | Case |
|---|---|---|---|---|
| L-13 | Vai trò VIEWER ghi được trên hồ sơ do chính đơn vị mình đang giữ | Cao | Backend | — |
| L-10 | Toggle công khai chỉ hiện khi hồ sơ ở trạng thái "Đang xử lý" | Cao | Backend/UI | `PQ-06.10` |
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

## A. Mức CAO

### L-13 · Vai trò VIEWER có đủ quyền ghi trên hồ sơ do chính đơn vị mình đang giữ

**Luật:** `R-10` — `VIEWER_TINH` và `VIEWER_DON_VI` là vai trò **chỉ xem**.

**Thực tế — đo 2026-08-12, có đối chứng.** `QA-AT-viewer-tinh` (vai trò `VIEWER_TINH`, thuộc đơn vị
*Ủy ban MTTQ Việt Nam tỉnh Cao Bằng*) mở hồ sơ do **chính đơn vị đó** đang giữ:

| Hồ sơ | Trạng thái | Đơn vị đang giữ | `viewer-tinh` có gì |
|---|---|---|---|
| `KN-20260812-BA4F48B4` | Mới tiếp nhận | **MTTQ tỉnh** — *đơn vị của viewer* | **CÔNG KHAI · HỦY · giao phối hợp · chuyển quy trình** |
| `KN-20260812-0DF703B7` | Theo dõi Trung ương | HĐND tỉnh | chỉ đọc |
| `KN-20260812-3C2B2A3C` | Đã xử lý | Sở Xây dựng | chỉ đọc |

Hai hàng dưới là **đối chứng**: khác đơn vị thì viewer chỉ đọc. Điều kiện cấp quyền ghi là **đơn vị
đang giữ**, hoàn toàn bỏ qua **vai trò**. Cùng một phép quét rộng: **6/38 lượt** vi phạm luật A của
`PQ-06.10`, toàn bộ đều là `viewer-tinh` trên hồ sơ của MTTQ tỉnh. Đo lặp 2 lần, kết quả như nhau.

**Vì sao mức Cao:** `VIEWER` cấp cho người chỉ theo dõi. Trong tình trạng này họ **hủy được hồ sơ
của công dân** và **công khai** hồ sơ lên cổng công khai thật.

**Bằng chứng đo bằng handler**, không phải bằng nút nhìn thấy (`lib/dom.js` · `khaNangGhi()` —
ghi chú trong file đó đã kiểm chứng bằng trình duyệt 2026-08-11: vắng handler ⇒ vắng control).
**Không bấm thử** — bấm *Hủy* trên hồ sơ thật là thao tác phá dữ liệu.

**Chưa đo được — `VIEWER_DON_VI`:** `QA-AT-viewer-dv` thuộc *UBND Xã Đình Phong*, đơn vị đó không
giữ hồ sơ nào trong tập quan sát nên tài khoản không mở được hồ sơ nào ⇒ `BLOCKED`. **Không** suy
ra từ `VIEWER_TINH`.

**Nhiều khả năng là hồi quy do bản vá `L-10`**, chưa chứng minh được: lượt 11/8 luật A đạt sạch,
mà cách cấp quyền theo đơn vị lại đúng là cách vá `L-10`. Không chứng minh được vì dữ liệu thô
lượt 11/8 nằm ở `script/results/` (đã `.gitignore`), không còn để đối chiếu từng cặp.

**Case:** chưa có. `PQ-03.4` chấm VIEWER ở mức danh sách, `PQ-06.10` chỉ chấm toggle công khai —
cả hai đều không phủ được "vai trò chỉ đọc nhưng đơn vị đang giữ".

---

### L-10 · Toggle "Công khai hồ sơ" chỉ hiện khi trạng thái là "Đang xử lý"

**Luật khách chốt 2026-08-11, xác nhận lại 2026-08-12:**

| | Luật |
|---|---|
| A | Đơn vị **không** trực tiếp giữ và xử lý hồ sơ → **không** có toggle |
| B | Đơn vị **đang giữ** → **luôn** có toggle, bật/tắt được ở cả hai trạng thái *công khai* và *không công khai*. **Điều kiện duy nhất là đang giữ hồ sơ** — không cần bấm "Tiếp nhận" trước |
| C | **Super admin** → **luôn** có toggle, *"dù hồ sơ ở trạng thái nào thuộc đơn vị nào"*; và có quyền **Hủy hồ sơ · Công khai · Move** *(khách xác nhận 12/8)* |

> Luật *"phải bấm Tiếp nhận mới hiện toggle"* nêu ngày 12/8 đã được khách **rút lại ngay trong
> ngày** — **không có hiệu lực**, đừng chấm theo nó.

**Đo 2026-08-11 — trên toàn bộ hồ sơ test × toàn bộ tài khoản:**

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

**Điều kiện bị nghi cài sai:** hệ thống có vẻ lấy **trạng thái hồ sơ** làm điều kiện hiện toggle,
đúng ra phải lấy **"có đang giữ hồ sơ không"**. **Đây là giả thuyết, không phải kết luận** — lượt
11/8 có ba biến đi cùng nhau mà không tách được: *đã tiếp nhận chưa* · *giai đoạn* · *cấp xã hay
tỉnh*. Cả 2 hồ sơ có toggle đều đồng thời là xã + "Công khai kết quả" + "Đang xử lý"; cả 3 hồ sơ
thiếu toggle đều là tỉnh + chưa tiếp nhận.

> **Đo lại 2026-08-12 04:00 — không tái hiện được.** Ma trận 19 tài khoản × 10 hồ sơ: luật B
> **9/9 CÓ toggle** (kể cả hồ sơ ở `Mới tiếp nhận`), luật C **10/10 CÓ**. Tài khoản `admin` cũng
> có toggle ở mọi trạng thái. Theo đúng luật A/B/C ở trên thì phần B và C nay **ĐẠT**.
>
> **Chưa xoá khỏi danh sách** vì đây là phép đo lẻ chứ không phải một lượt đủ bộ: hai hồ sơ của
> lượt 11/8 (`84FE608F`, `6386E0B7`) đã trôi khỏi trang 1 nên chưa đo lại, và theo luật 5 của kho
> chỉ một lượt đủ bộ mới kết luận được "đã fix". Đúng lý do đó — chính lượt đo này lòi ra `L-13`,
> là **vi phạm luật A** (vai trò VIEWER trong đơn vị đang giữ cũng được cấp toggle).

> **Kiểm lại 2026-08-12 11:34 → `BLOCKED`, không kết luận được.** Lượt này ra "luật B vi phạm 3 ·
> luật C vi phạm 8", nhưng **con số đó là rác đo, không phải bằng chứng**: kiểm tiếp thì **8/10 hồ
> sơ mất sạch MỌI nút thao tác, kể cả với tài khoản `admin`** — mất luôn chuyển bước · tiến độ ·
> hủy · giao phối hợp · chuyển quy trình, không riêng toggle. Hồ sơ không có nút nào thì việc thiếu
> toggle chẳng nói gì về luật hiện toggle.
>
> Chỉ 2 hồ sơ còn hoạt động bình thường (`25CE1151`, `661B4B35` — đều đủ 6 nút). Cộng với trang
> `/admin/Petitions` trả 0 hồ sơ cho mọi tài khoản từ ~04:20, đây là **hỏng ở tầng hệ thống**, phải
> chờ môi trường ổn định rồi đo lại. Theo luật chấm 3 và 4: đo ra mơ hồ hoặc lỗi kỹ thuật ⇒
> `BLOCKED`, **không** được ghi `FAIL`.

**Case:** `PQ-06.10` — kỳ vọng trong `script/cases/pq-06.js` đang cài đúng luật A/B/C này,
**không cần sửa**.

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

**Thực tế:** `VIEWER_TINH` thấy **4 hồ sơ**, `VIEWER_DON_VI` thấy **0**. Nếu hai vai trò như nhau thì
một trong hai **thừa**; nếu khác nhau thì `R-10` cần sửa.

**Đúng phần nào:** cả hai đều **không** có nút ghi.

**Case:** `PQ-03.4`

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
| `PQ-06.8` | hồ sơ đã **tiếp nhận** để kiểm đủ nút Hủy · Giao phối hợp · Chuyển quy trình | chính `L-11` — bấm Tiếp nhận không ăn |
| `PQ-06.5` | ~~hồ sơ đứng ở bước còn chuyển tiếp để soi đường tắt~~ | **KỲ VỌNG ĐÃ HẾT HIỆU LỰC** — khách chốt 12/8: **đi tắt các bước là ĐƯỢC PHÉP**. Case này viết theo kỳ vọng "không được có đường tắt", nay phải viết lại hoặc bỏ |

`BLOCKED` **không phải** PASS ngầm. Theo luật của kho: không có bằng chứng thì không kết luận.

---

## E. Chờ khách chốt

| # | Câu hỏi | Vì sao cần |
|---|---|---|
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
| **Sở/ngành lập được báo cáo** — đã fix, verify 2026-08-12 | 3/3 tài khoản Sở có đủ 4 tab; ma trận `SO_NGANH_UBND_TINH` tick đủ *Lập/sinh · Gửi · Thu hồi*, khớp đối chứng `MTTQ_TINH` (`PQ-01.7`) |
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
