# JORDAN REVIEW — HKG shared batch (SM + REG)

## Review Summary — Manual TC

- **Reviewer:** Jordan (Principal QA Lead)
- **File reviewed:** `projects/HKG/testcases/.draft_HKG_shared.json`
- **Nguồn sinh:** `tc-data/full/reg-catalog.js` + `tc-data/full/_reg-builder.js` + `tc-data/_chung.js`
- **Blueprint đối chiếu:** `blueprint_HKG_full_20260828.md` (286 + 4 D-17 = 290; Phụ lục A/B = blueprint smoke gốc SM_01–105, gộp vào 2026-08-28)
- **Spec context:** `README.md` §2–§4 · `decisions.md` D-04, D-12, D-17, D-18, D-19
- **Total TCs:** 395 (105 `HKG_SM` + 290 `HKG_REG`) | **Date:** 2026-08-28
- **Phạm vi review:** 42 REG mẫu đọc toàn văn trải đủ **MOD-F01…F14** (vượt yêu cầu 30) + kiểm 100% bằng script trên các bất biến đo được (template, tag, nhóm, ID, priority, nền tảng, ngưỡng)

> **Mọi con số trong báo cáo này sinh bằng script đọc trực tiếp `.draft_HKG_shared.json`, không gõ tay**
> (learnings 2026-08-20 MyMeeting #3/#16/#17). Script kiểm là read-only, không sửa file TC.

| Metric | Số lượng |
|--------|---------|
| TC đạt | **105** (toàn bộ `HKG_SM` — nội dung đạt, chỉ lỗi nhãn nhóm #35) |
| TC có vấn đề | **290** (toàn bộ `HKG_REG`) |
| 🔴 Critical | **10** |
| 🟡 Major | **18** |
| 🟢 Minor | **7** |
| Missing TC | **11 nhóm** (MISSING-01…11) |
| Duplicated TC | **9 xác nhận** + 62 nghi ngờ (mất chú thích delta) |

---

## Phán quyết một dòng

**Bộ `HKG_REG` chưa phải bộ test case — nó là bản mở rộng máy móc của blueprint thành 290 dòng Excel.**
Không một case nào trong 290 có bước hay kỳ vọng viết riêng: `CUSTOM steps: 0 / 290`, `CUSTOM expected: 0 / 290`.
**231 / 290 case (79,7%) không thể Fail được về mặt cấu tạo** — 137 case có kỳ vọng là câu vòng quanh
(«Kết quả khớp mô tả nghiệp vụ «X»»), 94 case có kỳ vọng mà **mọi kết cục đều chấp nhận được**.

Ngược lại, bộ `HKG_SM_01…105` **thật sự tốt** — bước cụ thể, có dữ liệu, kỳ vọng chấm được, có nhánh
BLOCKED đúng luật. Khoảng cách chất lượng giữa hai bộ trong **cùng một file Excel giao khách** (`D-18`)
là rủi ro lớn nhất của đợt này.

---

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | **3/10** | Tag có mặt nhưng nội dung không thực hiện kỹ thuật: 0 BVA trên 290 TC · 24 DT không có ma trận nào được viết ra · 4 nhóm ST dưới sàn «≥3 chuyển ✗» · 8 case âm tính bị gắn `[EP]` · 15 case kỳ vọng ngược chiều nghiệp vụ |
| **Coverage** (độ phủ requirement) | **6/10** | Bề rộng blueprint tốt thật: đủ 14 module, ID `001…290` liên tục **không lỗ số, không trùng ID, không trùng tên case**. Nhưng **8 charter ET đã duyệt không được sinh**, 71 chú thích delta/Q bị mất, tỉ lệ âm tính 27,2% dưới sàn 30–40%, và trống hoàn toàn các trục Mạng / Back-Reload / độ dài chuỗi |
| **Clarity** (độ rõ ràng) | **2/10** | Bước 3 của mọi case là câu lặp lại tên case («3. Thực hiện: Tạo loại phiên mới»). Tester không biết bấm vào đâu, nhập gì |
| **Completeness** (đầy đủ thông tin) | **3/10** | `Điều kiện tiên quyết` là phần **duy nhất** làm tốt (alias, cổng Blocked, D-04, D-17, `CHUA_BUILD` đủ và đúng luật). Bù lại: 236/290 case không nêu tên bất kỳ đối tượng dữ liệu nào; 5 fixture được tham chiếu mà không case nào tạo ra |
| **Effectiveness** (khả năng bắt bug) | **2/10** | 231/290 case không thể Fail. Nếu chạy nguyên bộ này, báo cáo sẽ ra ~80% PASS **không phản ánh chất lượng sản phẩm** — đúng dạng hỏng mà `E-01` được viết ra để chặn |
| **Independence** (độc lập giữa các TC) | **5/10** | ID/tên duy nhất, có `depends()`/`fixture()` trong builder. Nhưng 51 case ST phụ thuộc fixture không tồn tại, và chuỗi phụ thuộc thật (Combo 7 ủy quyền đa nguồn) lại khai `fixture(from == to)` vô nghĩa |
| **Overall Quality** | **3/10** | Khung tốt, ruột trống. Không được xuất giao khách ở trạng thái này |

---

## Chi tiết từng TC có vấn đề

### 🔴 CRITICAL

---

### #1 · Toàn bộ `HKG_REG_001…290` — không một case nào có bước viết riêng
**Severity:** 🔴 Critical **Kỹ thuật:** tất cả

**Vấn đề:**
`_reg-builder.js` chỉ có 4 khuôn bước (`defaultSteps`: ST / DT / EG / EP) và `reg-catalog.js`
**không truyền `steps` cho bất kỳ case nào**. Đo trên file draft:

```
stSteps: 193 | dtSteps: 24 | egSteps: 73 | epSteps: 142   (trùng lặp do regex chồng)
CUSTOM steps: 0 / 290
```

Hệ quả: bước 3 của mọi case là **câu lặp lại chính tên case**, không phải hành động UI.

```
HKG_REG_192 [Web] Tạo loại phiên mới
1. Đăng nhập alias phù hợp (admin_A)
2. Điều hướng tới module Loại phiên & Phòng họp trên Web
3. Thực hiện: Tạo loại phiên mới          ← không phải một bước, là tên case
4. Xác minh kết quả hiển thị / lưu thành công
5. Chụp evidence
```

Vi phạm trực tiếp `agent-review.md` Bước 2: *«hành động cụ thể có data thật (không "nhập giá trị hợp lệ")»*,
*«tester cầm lên chạy được ngay»*. Đối chiếu case smoke cùng module `HKG_SM_95` — cùng màn hình, bước cụ thể,
có URL, có empty state. Cùng một file Excel, hai chuẩn khác nhau.

**Đề xuất:**
Không thể vá bằng cách sửa khuôn — phải **viết bước cho từng case**. Ưu tiên theo wave, `High` trước.
Mẫu chuẩn cho `REG_192` (áp nguyên văn):

```
Các bước thực hiện:
1. Đăng nhập `admin_A`
2. Mở menu **Quản lý loại phiên họp**
3. Nhấn **Thêm mới**
4. Nhập Tên loại phiên = `QA-AUTOTEST-loaiphien-20260828`
5. Nhập Mô tả = `QA-AUTOTEST mô tả loại phiên`
6. Nhấn **Lưu**
7. Mở lại danh sách — tìm theo chuỗi `QA-AUTOTEST-loaiphien`

Kết quả mong đợi:
6. Có thông báo lưu thành công (ghi đúng text thật trên build); modal đóng.
7. Dòng `QA-AUTOTEST-loaiphien-20260828` có trong danh sách, cột Tên và Mô tả đúng
   như bước 4–5; không 404/5xx/AccessDenied.
★ Sau case: xoá loại phiên `QA-AUTOTEST-loaiphien-20260828` (tick «hiển thị đã xoá» + Lọc
  nếu UI có) — D-01/D-02
```

---

### #2 · 137 case — kỳ vọng là câu vòng quanh, không chấm được
**Severity:** 🔴 Critical **Kỹ thuật:** EP

**Vấn đề:**
`defaultExpected()` nhánh mặc định sinh:

```
3–4. Kết quả khớp mô tả nghiệp vụ «{tên case}» trên UI thật; có evidence.
```

Đo được: **137 / 290 case** dùng đúng câu này. Đây là **định nghĩa vòng tròn** — «đúng» được định nghĩa
bằng chính tên case, nên không có cách nào sai. Nặng hơn cả ba cụm mà `agent-review.md` cấm đích danh
(«hoạt động bình thường», «hiển thị đúng», «thành công»): ba cụm đó ít nhất còn mơ hồ, câu này thì
**tự đúng theo cấu trúc**.

Dính vào cả case quan trọng nhất của module: `REG_184` «Kết quả: đối chiếu số vote vs nhật ký» (`High`)
— chính là case mà learnings 2026-08-21 bắt phải assert **tỉ lệ % · số vote Đồng ý · số đã/chưa vote**.
Bản sinh ra không có con số nào.

**Đề xuất:**
Xoá hoàn toàn nhánh mặc định này khỏi `defaultExpected()` (để builder **ném lỗi** nếu case không khai
`expectedResult` — dụng cụ đo tự chặn, `E-01`). Mẫu cho `REG_184`:

```
Kết quả mong đợi:
4. Màn kết quả hiển thị đủ 4 số: tổng số phiếu gửi · số Đồng ý · số Không đồng ý (và
   phương án khác nếu phiếu có) · số chưa biểu quyết.
5. Bốn số trên khớp **bộ đếm của lượt chạy** đã ghi ở `Điều kiện tiên quyết`
   (lệch 1 người = Failed). Tổng Đồng ý + Không đồng ý + phương án khác + chưa BQ
   = tổng thành phần được gán phiếu.
6. Tỉ lệ % hiển thị khớp phép chia của chính 4 số trên (làm tròn theo UI).
   - **Không** tự đặt ngưỡng «bao nhiêu % là đạt» — chỉ đối chiếu số học (K-01).
   - Thiếu control thống kê trên UI → **Blocked** + ảnh, ghi rõ control tìm thấy.
```

---

### #3 · 94 case — kỳ vọng âm tính mà mọi kết cục đều chấp nhận được
**Severity:** 🔴 Critical **Kỹ thuật:** EG

**Vấn đề:**
```
3–4. Hệ thống **không** cho phép thao tác; có thông báo lỗi rõ hoặc giữ nguyên
     trạng thái cũ (không lưu dữ liệu sai).
```
Đo được: **94 / 290 case**. Chữ **«hoặc»** làm mệnh đề rỗng — «có thông báo lỗi» PASS, mà «im lặng
không làm gì» cũng PASS. Nghĩa là nút chết vì lỗi JS cũng PASS. Đúng bài học đã ghi:
*«TC mà mọi kết cục đều "chấp nhận được" thì không bao giờ bắt được bug»* (learnings 2026-08-20 MyMeeting #9).

**Đề xuất:**
Tách hai vế và thêm **khối sàn chấm được**, theo mẫu đã chốt của kho:

```
3. Ghi nhận nhánh thực tế của UI: (a) control bị ẩn/disable · (b) bấm được nhưng
   chặn kèm thông báo · (c) bấm được và ghi nhận (= lỗ hổng).
4. Bất biến chấm ngay, **bất kể nhánh nào**:
   - Dữ liệu **không** đổi: mở lại bản ghi/danh sách, giá trị giữ nguyên như trước bước 3
   - **Không** 5xx, **không** trang trắng, **không** lộ stack trace
   - Nhánh (c) = **Failed**, kèm ảnh trạng thái sau thao tác
5. Nhánh (a)/(b) đều đạt; ghi rõ đã gặp nhánh nào + text thông báo thật.
```

---

### #4 · 15 case có kỳ vọng **ngược chiều nghiệp vụ** — sẽ log bug oan
**Severity:** 🔴 Critical **Kỹ thuật:** EG (áp sai)

**Vấn đề:**
Cờ `invalid` được suy từ ký tự `✗` trong tên case, nhưng ở hai chỗ `reg-catalog.js` **bật `invalid: true`
cho cả block** (F07 «Biên phiếu» L627) hoặc suy từ `name.includes('<')` (F13 L877). Kết quả: 15 case
**hợp lệ** nhận kỳ vọng «Hệ thống **không** cho phép thao tác»:

| TC | Tên case | Kỳ vọng đúng phải là |
|---|---|---|
| `REG_191` | Song song 2 phiếu trên 1 phiên | **Phải chạy được** — blueprint ghi là ET-01 delta, không phải case chặn |
| `REG_190` | Timeout/tự kết thúc phiếu (nếu có timer) | Phiếu **tự** kết thúc, không phải bị chặn |
| `REG_281` | Tên phiên chứa `<script>` — không execute | Chuỗi **hiển thị nguyên văn**, không execute |
| `REG_282` | Lý do từ chối chứa `<img onerror>` | như trên |
| `REG_135` | Vào phiên qua nút «Tham gia» từ màn chờ | **Vào được** phiên |
| `REG_137` | Reload trang giữ trạng thái phiên | Trạng thái **được giữ** |
| `REG_063` | Tên file trùng trong cùng phiên | Hành vi chưa chốt → quan sát |
| `REG_066` / `REG_067` | File 0 byte / PDF hỏng | Chặn **hoặc** nhận rồi báo lỗi đọc — hai nhánh khác nhau |
| `REG_093` | Phiên không được mời — không vào màn chờ | Phiên **không xuất hiện**, khác «bị chặn khi bấm» |
| `REG_110` | Lịch cá nhân người nhận hiển thị tên cả hai | **Hiển thị đủ hai tên** |
| `REG_138` | Hai tab cùng user cùng phiên — quan sát | quan sát, không chặn |
| `REG_035` / `REG_036` | Bật gửi mail / SMS mời — quan sát | quan sát |
| `REG_094` | Deadline xác nhận trước giờ họp (nếu có) | quan sát |

`REG_281` / `REG_282` là nguy hiểm nhất: hệ **được phép** nhận `<script>` làm tên phiên rồi escape khi
render — đó là hành vi **đúng**. Kỳ vọng hiện tại sẽ khiến tester log bug vào một hành vi chuẩn, và
đồng thời **bỏ qua đúng thứ cần đo** (chuỗi có execute không).

**Đề xuất:**
Sửa `REG_281` (áp nguyên văn, `REG_282` tương tự với ô «Lý do từ chối»):

```
Các bước thực hiện:
1. Đăng nhập `admin_A`
2. Tạo phiên nháp, đặt Tên phiên = `QA-AUTOTEST-<script>alert(1)</script>`
3. Nhấn Lưu
4. Mở danh sách phiên, rồi mở chi tiết phiên vừa lưu
5. Mở DevTools › Console, nhấn F5 tải lại trang chi tiết

Kết quả mong đợi:
3. Ghi nhận nhánh thực tế: lưu được, HOẶC chặn kèm thông báo validation.
   Spec chưa cấm ký tự này → **không Failed vì nhánh nào** (K-01).
4. Nếu đã lưu: chuỗi `<script>alert(1)</script>` hiển thị **nguyên văn dạng text**
   trên cả danh sách và chi tiết (không mất đoạn, không render thành thẻ).
5. **KHÔNG** xuất hiện hộp alert; Console **không** có lỗi do đoạn chèn thực thi.
   Có alert hoặc thẻ được render = **Failed** (stored XSS).
★ Sau case: xoá phiên QA-AUTOTEST vừa tạo (tick «hiển thị đã xoá» + Lọc) — D-01/D-02
```

Đồng thời bỏ `invalid: true` cứng ở `reg-catalog.js` L627 và đổi điều kiện F13 L877 thành
chỉ dựa trên `✗`, không dựa trên `<` / `inject`.

---

### #5 · 15 case chấm cứng «phải chặn» trong khi spec chưa chốt — bịa chính sách (`K-01`)
**Severity:** 🔴 Critical **Kỹ thuật:** EG / ST

**Vấn đề:**
Các case sau vừa có `blocked: 'spec'` trong `Điều kiện tiên quyết` (ghi rõ *«Spec/ngưỡng chưa chốt
Q-HKG-22…40»*) **vừa** nhận kỳ vọng cứng «Hệ thống **không** cho phép thao tác». Trong
`defaultExpected()` nhánh `EG/invalid` được kiểm **trước** nhánh `blocked === 'spec'` (L107 trước L120),
nên nhánh Blocked bị **che mất**:

`REG_032` (Q-HKG-24 trùng phòng) · `REG_068` + `REG_237` (Q-HKG-26 ngưỡng MB) · `REG_079` + `REG_080`
(Q-HKG-29 đổi Xác nhận ↔ Báo vắng) · `REG_108` (Q-HKG-31 ủy quyền vòng) · `REG_115` (Q-HKG-33 kết thúc
phiên khi còn nội dung mở) · `REG_190` (Q-HKG-35 timer) · `REG_225` + `REG_227` + `REG_230` (Q-HKG-37 sơ đồ)
· `REG_279` (Q-HKG-40 lock account) · `REG_035` · `REG_036` · `REG_094`.

Blueprint ghi rõ mấy case này là **«(quan sát)»**, và cổng duyệt QA #3 chốt *«Q-HKG-22…40 → TC ghi
**Blocked** khi thiếu spec (không bịa ngưỡng)»*. Bản sinh làm đúng ngược lại. `REG_068` / `REG_237` /
`REG_279` còn tệ hơn: chấm «phải chặn» ở **ngưỡng số chưa ai cho** — đúng loại lỗi mà `qa-core.mdc`
gọi là *«lỗi nguy hiểm nhất, vì test case trông đúng nhưng chấm sai mà không ai phát hiện được»*.

**Đề xuất:**
Đổi thứ tự nhánh trong `defaultExpected()` — kiểm `blocked` **trước** `invalid` — và viết lại kỳ vọng
cho nhóm này theo mẫu «đo, không chấm». Mẫu cho `REG_079`:

```
Kết quả mong đợi:
3. Ghi nhận nhánh thực tế: (a) nút «Báo vắng» bị ẩn/disable sau khi đã xác nhận ·
   (b) bấm được và trạng thái đổi sang Vắng · (c) bấm được nhưng báo lỗi.
4. Bất biến chấm ngay, bất kể nhánh nào:
   - Trạng thái tham dự cuối cùng chỉ có **một** giá trị, giống nhau trên màn chờ và
     trên danh sách thành phần (không vừa «đã xác nhận» vừa «vắng»)
   - Không 5xx, không trang trắng
5. **Q-HKG-29 chưa chốt chính sách** → nhánh (b) ghi **Blocked** + mã `Q-HKG-29` + ảnh,
   **không** chấm Failed (K-01). Nhánh (a)/(b)/(c) đều phải ghi ra trong kết quả chạy.
```

Riêng `REG_068` / `REG_237` / `REG_279`: giữ nguyên `Blocked` **toàn case** cho tới khi Q-HKG-26 / Q-HKG-40
có số — không viết kỳ vọng chặn.

---

### #6 · 8 charter ET đã duyệt trong blueprint — **không được sinh**
**Severity:** 🔴 Critical **Kỹ thuật:** ET

**Vấn đề:**
Blueprint chốt **8 charter** `ET-F01…ET-F08` (mục «Charter ET (8)», và bảng ước lượng ghi
`Tổng HKG_REG 286 TC + 8 charter`, `tổng executable 391 + 12 charter`). Kiểm file:

```
cases with ET/charter marker: 0
```
Lúc review (14:49) toàn kho chỉ có charter smoke. Không có charter full.
> ✅ **Đã xử (QA `tất cả`):** tạo `charters_HKG_full_20260828.md` (8 ET-F01…F08). Dọn kho 2026-08-28:
> 4 charter smoke đã gộp vào Phụ lục của file đó, file `charters_HKG_smoke_shared_20260820.md` đã xoá.

Đây đúng luật đã ghi: *«Nhánh đã duyệt trong blueprint mà không sinh TC là Critical, kể cả khi thay
bằng nhánh khác tốt hơn»* (learnings 2026-08-20 MyMeeting #4/#5/#26). Mất 8 charter ET là mất **toàn bộ
phần thăm dò** của đợt — đúng phần mà bộ TC scripted (đang rỗng, xem #1–#3) không thay thế được.

**Đề xuất:**
Tạo `projects/HKG/testcases/charters_HKG_full_20260828.md` với 8 charter đúng như blueprint đã duyệt,
mỗi charter đủ 5 mục (`Mục tiêu · Phạm vi · Dữ liệu QA-AUTOTEST · Thời lượng · Ghi chép bắt buộc`):

| Charter | Mục tiêu | Thời lượng |
|---|---|---|
| `ET-F01` | Phiên 3 nội dung + toggle công bố + 2 phiếu | 60 phút |
| `ET-F02` | Ma trận 4 vai × 3 trạng thái tài liệu trên cùng phiên | 45 phút |
| `ET-F03` | Màn chờ → ủy quyền → đồng ý → vào phiên vote | 40 phút |
| `ET-F04` | Combo ủy quyền 5+6+7 trên 1 phiên | 50 phút |
| `ET-F05` | Chủ trì duyệt phát biểu liên tục + 2 phiếu | 45 phút |
| `ET-F06` | Tab Quản trị sửa TP+TL+phiếu trong phiên đang diễn ra | 40 phút |
| `ET-F07` | Admin tạo mẫu→phiếu→gắn phiên→vote→công bố | 50 phút |
| `ET-F08` | Tạo loại+phòng → gán phiên QA-AUTOTEST | 35 phút |

`ET-F09` (sơ đồ 10 ghế) và `ET-F10` (admin user + quyền lịch) blueprint ghi là mục tiêu con — nêu rõ
trong charter wave tương ứng để không mất dấu.

---

### #7 · 5 fixture được tham chiếu mà **không case nào tạo ra**; 236/290 case không nêu tên đối tượng dữ liệu
**Severity:** 🔴 Critical **Kỹ thuật:** tất cả (Reproducibility)

**Vấn đề:**
Khuôn ST sinh tên phiên bằng công thức `'QA-AUTOTEST-REG-' + mod.replace('MOD-F','')`. Đo được:

```
fixture names referenced in REG steps:
  QA-AUTOTEST-REG-02, -03, -04, -05, -07, QA-AUTOTEST-REG-PHIEN
cases whose steps mention any QA-AUTOTEST object: 54 / 290
```

Hai vấn đề chồng nhau:
1. **Không case nào tạo 5 fixture này.** 51 case ST mở «phiên `QA-AUTOTEST-REG-02`» mà không có case
   nào sinh ra nó, cũng không có `fixture(...)` khai dải dùng chung. Cả 51 case sẽ `Blocked` ngay bước 2.
   Vi phạm luật đã chốt: *«Chuỗi TC dùng chung một hồ sơ: khai fixture trong-batch … + ghi rõ dải TC
   dùng chung»* (learnings 2026-08-26).
2. **236/290 case không nêu tên bất kỳ đối tượng nào** — khuôn DT/EG/EP không chèn `phi`. Không có tên
   phiên, tên file, tên phòng, email khách. Không tái hiện được, và **không dọn được** (#29).

Thêm: khuôn ST luôn viết «**Mở phiên** `…`» kể cả khi đối tượng là tài liệu (F02), phiếu (F07),
ủy quyền (F04). `REG_171` «Khởi chạy → Đang biểu quyết» (vòng đời **phiếu**) sinh ra
«2. Mở **phiên** `QA-AUTOTEST-REG-07`» — sai loại đối tượng.

**Đề xuất:**
1. Thêm **case tạo fixture đứng đầu mỗi dải ST**, hoặc khai `fixture()` trỏ về case smoke đã tạo dữ liệu.
   Mẫu cho dải F02 (`REG_039…047`):
   ```
   - Fixture `REG-TL-01` tạo trong-batch: phiên `QA-AUTOTEST-REG-F02-TL` ở trạng thái Công bố,
     có 1 chủ đề duyệt — dùng chung `HKG_REG_039`…`HKG_REG_047`
   - Case đóng chuỗi `HKG_REG_047` chịu trách nhiệm dọn (D-01)
   - Nếu `HKG_REG_039` Failed/Blocked → case này Blocked (E-05)
   ```
2. Đổi khuôn ST nhận `objectLabel` theo module: `phiên` (F01/F03/F05) · `tài liệu` (F02) ·
   `ủy quyền` (F04) · `phiếu` (F07).
3. Mỗi case tạo dữ liệu phải nêu **tên đối tượng cụ thể có tiền tố `QA-AUTOTEST`** ngay trong bước.

---

### #8 · 35 case ST — kỳ vọng không nêu trạng thái nào
**Severity:** 🔴 Critical **Kỹ thuật:** ST

**Vấn đề:**
```
3–4. Trạng thái phiên/tài liệu/ủy quyền chuyển đúng theo nghiệp vụ README §4;
     badge khớp D-08 khi là trạng thái phiên.
```
Đo được **35 case**. «Chuyển đúng theo nghiệp vụ README §4» đẩy việc tra cứu sang người chạy và
**không nêu trạng thái đích**. `REG_001` là case `High` mở đầu cả bộ:

```
HKG_REG_001 [Web] Nháp ──gửi duyệt──► Chờ duyệt ──duyệt──► Công bố
3. Thực hiện chuyển trạng thái: Nháp ──gửi duyệt──► Chờ duyệt ──duyệt──► Công bố
```
Ba lần chuyển trạng thái gộp trong **một** bước, và kỳ vọng không nói trạng thái nào phải thấy ở đâu.
Đối chiếu `HKG_SM_66` (cùng nghiệp vụ, bộ smoke): 6 bước rời, nêu đúng nút, kỳ vọng ghi
«Trạng thái = **Chờ duyệt** (badge D-08)». Bộ smoke làm đúng, bộ REG thì không.

**Đề xuất:**
Tách từng lần chuyển thành bước riêng và nêu trạng thái đích. Mẫu cho `REG_001`:

```
Các bước thực hiện:
1. Đăng nhập `admin_A` (người tạo phiên)
2. Tạo phiên nháp tiêu đề `QA-AUTOTEST-REG-F01-life-20260828`, điền đủ field bắt buộc
   (tham chiếu `HKG_SM_53`)
3. Đọc badge trạng thái trên danh sách phiên
4. Mở phiên → nhấn **Gửi duyệt**
5. Đọc lại badge trạng thái trên danh sách
6. Đăng nhập `quan_ly` (có quyền QL lịch đơn vị) → mở lịch đơn vị → nhấn **Duyệt**
7. Đọc badge trạng thái trên danh sách và trong chi tiết phiên

Kết quả mong đợi:
3. Badge = **Bản nháp** (D-08).
5. Badge = **Chờ duyệt** (D-08); phiên xuất hiện trong hàng chờ duyệt của lịch đơn vị.
7. Badge = **Công bố** (D-08) — giống nhau trên **cả** danh sách và chi tiết.
   Lệch giữa hai màn = Failed.
- Thiếu alias `quan_ly` có quyền QL lịch đơn vị (Q-HKG-01/Q-HKG-17) → **Blocked** từ bước 6,
  giữ kết quả bước 3–5.
★ Sau case: xoá phiên `QA-AUTOTEST-REG-F01-life-20260828` — D-01/D-02
```

---

### #9 · 27 chỗ nhóm bị mở lại — Excel sẽ có nhiều dòng nhóm trùng tên
**Severity:** 🔴 Critical **Kỹ thuật:** —

**Vấn đề:**
Tag được suy từng case (`name.includes('✗') ? 'EG' : 'EP'`) trong khi `branch` giữ nguyên, nên nhãn nhóm
`{mod} {modTitle} › [{tag}] {branch}` **đổi qua đổi lại** giữa các case liền nhau. Đo được **27 lần
một nhóm đã đóng bị mở lại**:

```
REOPEN at HKG_REG_090 :: MOD-F03 › [EP] Ủy quyền màn chờ
REOPEN at HKG_REG_125 :: MOD-F05 › [EP] Phát biểu
REOPEN at HKG_REG_133 :: MOD-F05 › [EP] Điểm danh & thống kê
REOPEN at HKG_REG_134 :: MOD-F05 › [EG] Điểm danh & thống kê
REOPEN at HKG_REG_143 / 146 :: MOD-F06 › [EP] / [EG] Quản trị TP
REOPEN at HKG_REG_153 :: MOD-F06 › [EP] Quản trị TL
REOPEN at HKG_REG_159 / 160 :: MOD-F06 › [EP] / [EG] Quản trị phiếu
REOPEN at HKG_REG_184 / 185 / 186 :: MOD-F07 › [EP] / [EG] Vote & kết quả
REOPEN at HKG_REG_219 :: MOD-F08 › [EP] Khách mời admin
REOPEN at HKG_REG_226 / 227 / 228 / 230 / 231 :: MOD-F09 › Sơ đồ chỗ ngồi
REOPEN at HKG_REG_241 / 245 :: MOD-F10
REOPEN at HKG_REG_255 :: MOD-F11 › [EP] Lịch đơn vị
REOPEN at HKG_REG_261 / 263 :: MOD-F12
REOPEN at HKG_REG_275 / 280 / 284 / 285 :: MOD-F13
```
(MOD-F09 nhóm `[EP] Sơ đồ chỗ ngồi` bị mở lại **3 lần**.)

Đúng luật đã ghi: *«Không mở lại một nhóm đã đóng — Excel sẽ có hai dòng nhóm trùng tên. Script xuất
phải có guard bắt "nhóm bị mở lại"»* (learnings 2026-08-20 MyMeeting #15/#29). Guard đó **không tồn tại**
trong luồng sinh REG — nếu có, batch này đã không xuất được.

**Đề xuất:**
Dùng **nhãn tag ghép** cho nhóm có cả case dương và âm — đúng cách bộ smoke đang làm
(`UC-06 › [EP/ST] List và trạng thái`). Cụ thể: trong `groupName()` lấy tag ở mức **branch**, không mức case:

```
MOD-F03 Màn hình chờ › [EP/EG] Ủy quyền màn chờ        (REG_083…090)
MOD-F05 … › [EP/EG] Phát biểu                          (REG_119…128)
MOD-F05 … › [EP/EG] Điểm danh & thống kê               (REG_129…134)
MOD-F06 … › [EP/EG] Quản trị TP / TL / phiếu           (REG_139…160)
MOD-F07 … › [EP/EG] Vote & kết quả                     (REG_179…186)
MOD-F08 … › [EP/EG] Khách mời admin                    (REG_216…219)
MOD-F09 … › [EP/EG] Sơ đồ chỗ ngồi                     (REG_220…231)
MOD-F10 … › [EP/EG] Thư viện cá nhân / Cấu hình biểu mẫu
MOD-F11 … › [EP/EG] Lịch đơn vị
MOD-F12 … › [EP/EG] Người dùng & phân quyền
MOD-F13 … › [EP/EG] Session & phân quyền / Quên MK / Inject & security
```
Và **thêm guard** «nhóm bị mở lại» + «tên case trùng» + «ID liên tục» vào script xuất, chạy trước khi ghi Excel.

---

### #10 · `REG_186` / `REG_187` / `REG_188` — ID trỏ sai kịch bản so với blueprint đã duyệt
**Severity:** 🔴 Critical **Kỹ thuật:** — (truy vết `X-01`)

**Vấn đề:**
Đối chiếu từng ID vùng F07:

| ID | Blueprint đã duyệt | Bản sinh |
|---|---|---|
| `REG_186` | ✗ Khởi chạy phiếu trống câu hỏi | **Phiếu gắn phiên — khởi chạy từ trong phiên (D-04)** |
| `REG_187` | ✗ Gửi vote bỏ trống câu bắt buộc | **✗ Khởi chạy phiếu trống câu hỏi** |
| `REG_188` | Phiếu gắn phiên — khởi chạy từ trong phiên (D-04) | **✗ Gửi vote bỏ trống câu bắt buộc** |

Ba ID bị xoay vòng. Nguyên nhân gốc: blueprint F07 **tự mâu thuẫn** — nhánh `[EP] Vote & kết quả` khai
8 TC nhưng chỉ liệt kê 7 (`REG_179…185`), còn header module ghi 31 TC trong khi các nhánh con cộng
lại 32. Người sinh «lấp» ô thứ 8 bằng cách kéo `REG_188` lên thành `REG_186`, rồi mọi thứ sau đó lệch 1.
Đúng dạng lỗi đã ghi ở learnings 2026-08-20 MyMeeting #1/#31.

Hậu quả không phải chuyện đẹp xấu: blueprint ghi `REG_188` *(BLOCKED D-04)* và cổng D-04 chốt case
«khởi chạy phiếu từ trong phiên» là `BLOCKED`. Bản sinh đặt cờ `d04` lên `REG_186` — nên **`REG_188` mất
cờ BLOCKED**, còn `questions_HKG_full_20260828.md` và `pending/` vẫn trỏ `REG_188`. Ai đọc sổ câu hỏi
rồi mở TC sẽ thấy sai case.

**Đề xuất:**
1. **Sửa blueprint trước** (nguồn sự thật): nhánh `[EP] Vote & kết quả` ghi **7 TC** (`REG_179…185`),
   nhánh `[EG] Biên phiếu` ghi **6 TC** (`REG_186…191`), header module F07 = **31 TC**. Kiểm lại
   «tổng dòng UC = tổng các nhánh con».
2. **Trả ID về đúng blueprint:** `REG_186` = ✗ Khởi chạy phiếu trống câu hỏi · `REG_187` = ✗ Gửi vote
   bỏ trống câu bắt buộc · `REG_188` = Phiếu gắn phiên khởi chạy từ trong phiên **+ cờ `blocked: 'd04'`**.
3. Không đánh số lại các ID khác (hỏng truy vết git — learnings 2026-08-26).

---

### 🟡 MAJOR

---

### #11 · 0 case `[BVA]` trên 290 TC; `REG_211` là BVA thật nhưng bị gắn `[EP]` và gộp 2 giá trị sai
**Severity:** 🟡 Major **Kỹ thuật:** BVA

**Vấn đề:** `BVA count: 0`. Blueprint MA TRẬN PHỦ khai cột BVA = `3*` với chú thích ⚠0 (chờ Q-HKG-26/39/40).
Việc **không** bịa ngưỡng MB/timeout/lock là **đúng** (learnings 2026-08-26: *«Spec gần như không có ngưỡng
số thì `[BVA]` phải ít … ép cho đủ `[BVA]` mới là bịa»*) — tôi không flag phần đó.

Nhưng có **một** ngưỡng không cần hỏi ai: `REG_211` «✗ Sức chứa = 0 hoặc âm». Số 0 và số âm tự nó là
biên hợp lệ để chấm, không phải ngưỡng bịa. Hai lỗi ở đây:
- Bị gắn `[EP]` (tag hardcoded cho cả block phòng họp), không phải `[BVA]`
- **Gộp hai giá trị không hợp lệ trong một TC** — vi phạm luật *«Một TC chứa ≥2 giá trị không hợp lệ →
  lỗi đầu che mất lỗi sau»*

**Đề xuất:** tách `REG_211` thành dải BVA cho ô **Sức chứa**, mỗi TC một giá trị, đúng bài học
2026-08-27 về trường nhập kiểu số:

```
MOD-F08 Loại phiên & Phòng họp › [BVA] Sức chứa phòng
REG_211    ✗ Sức chứa = 0                      Medium [Web]
REG_211.1  ✗ Sức chứa = -1                     Medium [Web]
REG_211.2  ✗ Sức chứa = 1.5 (thập phân)        Medium [Web]
REG_211.3  ✗ Sức chứa = 1e10 (ký hiệu KH)      Medium [Web]
REG_211.4  Sức chứa = 1 (biên dưới hợp lệ)     Medium [Web]
```
Kỳ vọng mỗi case: *«Không lưu được giá trị; có thông báo validation trên chính ô Sức chứa. Nếu lưu
được → mở lại bản ghi, đọc giá trị thực đã lưu và ghi vào kết quả (Failed nếu lưu số âm/0).»*
Dùng hậu tố `.1`/`.2` để **không** đánh số lại `REG_212…290` (learnings 2026-08-27 · 2026-08-26).

---

### #12 · `REG_005` — gộp hai hành động khác nhau vào một TC
**Severity:** 🟡 Major **Kỹ thuật:** ST
**Vấn đề:** «✗ Sửa **hoặc** khôi phục khi Đã kết thúc (D-09)». Blueprint tách rõ: `REG_005` = ✗ Sửa/xóa
khi Đã kết thúc, `REG_006` = ✗ Khôi phục khi Đã hủy — hai trạng thái nguồn **khác nhau** (Đã kết thúc
vs Đã hủy). Bản sinh nhồi «khôi phục» vào `REG_005`, làm `REG_005` và `REG_006` chồng nhau và không
case nào đo dứt điểm được điều gì.
**Đề xuất:** `REG_005` = «✗ Sửa phiên khi trạng thái **Đã kết thúc** (D-09)»; thêm `REG_005.1` =
«✗ Xóa phiên khi trạng thái **Đã kết thúc** (D-09)»; `REG_006` giữ nguyên «✗ Khôi phục khi **Đã hủy**».

---

### #13 · 71 chú thích blueprint bị mất khỏi TC — mất truy vết Q và mất phạm vi delta
**Severity:** 🟡 Major **Kỹ thuật:** — (`X-01`)
**Vấn đề:** blueprint gắn `*(delta SM_xx)*` / `*(Q-HKG-xx)*` / `*(BLOCKED D-04)*` cho 71 case. **Không
một chú thích nào** được mang vào TC (kiểm trên cả 4 cột). Ví dụ: `REG_070 *(delta SM_40)*` · `REG_075
*(delta SM_72 · Q-HKG-20)*` · `REG_101 *(delta SM_89)*` · `REG_188 *(BLOCKED D-04)*` · `REG_277
*(Q-HKG-12 · D-13)*` · `REG_272 *(Q-HKG-39)*`.

Hai hậu quả: (a) mất mã `Q` trong TC → người chạy không biết case này đang chờ ai trả lời (19 case);
(b) mất chữ **delta** → người chạy sẽ làm lại nguyên xi case smoke (xem #14).
**Đề xuất:** thêm một dòng bắt buộc vào `Điều kiện tiên quyết` của cả 71 case:
```
- Quan hệ: **mở rộng `HKG_SM_40`** — case này chỉ đo phần delta (nêu rõ delta là gì), không
  chạy lại phần smoke đã PASS
- Chờ trả lời: `Q-HKG-20` — chưa có → ghi **Blocked** + mã Q, không Failed (K-01)
```
Đưa `Q-HKG-xx` vào **tên case** hoặc tiên quyết, không để chỉ trong blueprint.

---

### #14 · 9 case REG trùng thật với smoke, và bản REG **yếu hơn**
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** đối chiếu từng cặp, 9 case REG không có delta nào so với smoke, chỉ đổi cách diễn đạt —
và vì #1/#2 nên bản REG kém hơn hẳn:

| REG | Smoke | Nhận xét |
|---|---|---|
| `REG_070` Xác nhận tham dự trên màn chờ | `SM_40` Xác nhận tham dự trên màn hình chờ | Trùng hoàn toàn. SM_40 có kỳ vọng trạng thái, REG_070 là câu vòng quanh |
| `REG_071` Báo vắng trên màn chờ | `SM_41` Báo vắng trên màn hình chờ | Trùng hoàn toàn |
| `REG_083` Tạo ủy quyền từ màn chờ | `SM_59` Tạo ủy quyền từ menu Ủy quyền | SM_59 có 6 bước + evidence 3 thành phần; REG_083 5 bước khuôn |
| `REG_087` ✗ Biểu quyết khi ủy quyền chưa đồng ý | `SM_42` Ủy quyền chưa đồng ý — không biểu quyết được | SM_42 đo **cả hai chiều** (A và B); REG_087 không nêu ai |
| `REG_093` Phiên không được mời — không vào màn chờ | `SM_07` Phiên không được mời không lên lịch | SM_07 còn dặn «không dùng deep link/ID trừ khi PO cấp» |
| `REG_142` ✗ User không quản trị không vào tab QT | `SM_91` Thành viên thường không mở được Quản trị phiên | SM_91 nêu alias `thanh_vien`, có nhánh BLOCKED Q-HKG-18 |
| `REG_264` Trang tải APK | `SM_104` Cập nhật APK — màn mở được | Trùng |
| `REG_270` Đăng xuất + không back-cache | `SM_80` Đăng xuất — session hết hiệu lực | SM_80 đã kiểm cả back-cache ở bước 4 |
| `REG_271` Trang 404 → Trang chủ | `SM_86` Trang 404 — nút «Đi đến trang chủ» | Trùng |

**Đề xuất:** giữ bản **smoke** cho cả 9 cặp. Với `REG` thì hai lựa chọn, QA chọn một:
- **Xoá** 9 case REG, để lại vết tại chỗ, **giữ nguyên số hiệu** không đánh số lại (learnings 2026-08-26); hoặc
- **Thu hẹp thành delta thật** — ví dụ `REG_070` → «Xác nhận tham dự **rồi mở lại màn chờ từ thiết bị/tab
  khác** — trạng thái đồng bộ»; `REG_264` → «Trang tải APK — **tải file và đối chiếu phiên bản** hiển thị».

Còn **62 case** khác mang chú thích `delta SM_xx` trong blueprint (xem #13) cần rà cùng lượt: chưa
khẳng định trùng, nhưng không đọc được delta từ TC.

---

### #15 · 41 case lệch Priority so với blueprint đã duyệt
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** `reg-catalog.js` tính priority bằng **công thức** thay vì lấy từ blueprint, ví dụ F08:
`pri: name.startsWith('✗') ? 'Medium' : 'High'`. Kết quả 41 case lệch. Đáng lo nhất là **hạ cấp
đúng nhóm case phân quyền** — nhóm mà một lỗi là lộ dữ liệu:

| TC | Blueprint | Bản sinh | Case |
|---|---|---|---|
| `REG_215` | High | **Medium** | ✗ User thường không CRUD phòng |
| `REG_240` | High | **Medium** | ✗ User A không thấy thư viện cá nhân của B |
| `REG_244` | High | **Medium** | ✗ User không quyền admin biểu mẫu |
| `REG_260` | High | **Medium** | ✗ User thường không vào quản lý user |
| `REG_267` | High | **Medium** | ✗ User thường không xem nhật ký hệ thống |
| `REG_195` / `REG_206` / `REG_225` | High | **Medium** | ✗ Xóa loại/phòng đang gắn phiên · ✗ Gán trùng ghế |
| `REG_101` | High | **Medium** | Combo 7 ủy quyền đa nguồn |
| `REG_259` / `REG_262` | High | **Medium** | Tạo user + gán quyền · Gán quyền QL lịch đơn vị |

Ngược lại 24 case bị **nâng** lên `High` vô cớ (`REG_196` / `REG_208` / `REG_214` / `REG_242` blueprint
`Low` → `High`; `REG_210` `Low` → `High`), làm loãng chính khái niệm `High` khi xếp thứ tự chạy.

**Đề xuất:** bỏ công thức, **đọc priority từ blueprint** (nguồn đã qua cổng duyệt QA). Nếu người sinh
thấy blueprint đặt sai thì báo ở cổng duyệt, **không tự đổi** (`K-06`).

---

### #16 · 4 nhóm `[ST]` dưới sàn «≥3 chuyển ✗»
**Severity:** 🟡 Major **Kỹ thuật:** ST
**Vấn đề:** luật đã chốt: *«Vòng đời `[ST]` chỉ có chuyển hợp lệ là vòng đời chưa xong — bắt buộc ≥3
chuyển ✗»* (learnings 2026-08-24). Đo được:

| Nhóm ST | Chuyển ✗ / tổng | Kết luận |
|---|---|---|
| F01 Vòng đời phiên (`001–014`) | 5 / 14 | ✅ đạt |
| F02 Chu trình tài liệu (`039–047`) | 3 / 9 | ✅ đạt |
| F03 Trạng thái tham dự (`077–082`) | **2 / 6** | ❌ thiếu |
| F04 Kiểu 2 QL lịch đơn vị (`103–106`) | **1 / 4** | ❌ thiếu |
| F05 Điều hành chương trình (`111–118`) | **2 / 8** | ❌ thiếu |
| F07 Vòng đời phiếu admin (`169–178`) | 3 / 10 | ✅ đạt |

Thêm nữa, không nhóm nào phủ **chuyển ngược / lòng vòng** (learnings 2026-08-27) — xem MISSING-06.
**Đề xuất:** bổ sung, dùng hậu tố để không đánh số lại:
- F03: `REG_082.1` ✗ Xác nhận tham dự **trên phiên đã hủy** · `REG_082.2` ✗ Đổi trạng thái tham dự
  **sau khi phiên đã kết thúc** (bổ sung cho `REG_081`/`REG_082` hiện chỉ «xem»)
- F04: `REG_106.1` ✗ QL đơn vị ủy quyền **cho chính mình** · `REG_106.2` ✗ Ủy quyền kiểu 2 **trên phiên
  đã bắt đầu** · `REG_106.3` ✗ Hủy ủy quyền kiểu 2 **sau khi người nhận đã điểm danh**
- F05: `REG_118.1` ✗ Bắt đầu lại **nội dung đã kết thúc** · `REG_118.2` ✗ Điểm danh **sau khi phiên đã
  kết thúc**

---

### #17 · 11 case phân quyền âm tính — bước không nêu tài khoản, mà tài khoản **chính là phép đo**
**Severity:** 🟡 Major **Kỹ thuật:** EG
**Vấn đề:** khuôn EG trong `_reg-builder.js` (L89–95) **không dùng `meta.actor`** — luôn ghi
«1. Đăng nhập alias phù hợp». Với case phân quyền, «alias nào» chính là toàn bộ nội dung của case:

`REG_092` · `REG_132` · `REG_142` · `REG_160` · `REG_215` · `REG_240` · `REG_244` · `REG_254` ·
`REG_260` · `REG_267` · `REG_273`.

Nặng hơn ở F06: `reg-catalog.js` L527 gán cho **cả 22 case** `actor: 'quản trị cuộc họp (Q-HKG-01)
hoặc chu_tri'` — nghĩa là 4 case âm tính (`REG_142` / `152` / `158` / `160`) được khai actor **là chính
vai có quyền**, ngược hoàn toàn ý case. Rồi giá trị đó lại bị khuôn EG bỏ đi, nên không hiển thị ra.
**Đề xuất:** khuôn EG phải in actor, và catalog phải khai actor âm tính riêng. Mẫu cho `REG_142`:
```
1. Đăng nhập `thanh_vien` (KHÔNG có quyền quản trị phiên — xác minh ở bước 0)
0. Bước 0: mở `README.md` §2 đối chiếu alias `thanh_vien` không thuộc nhóm quản trị phiên;
   thiếu alias → **Blocked** (Q-HKG-01)
2. Mở `/meetings` — nếu AccessDenied toàn trang → **Blocked** Environment (Q-HKG-18), không Failed
3. Tìm nút **Quản trị** trên dòng phiên `QA-AUTOTEST-REG-F06`
4. Nếu thấy nút — bấm vào và thử sửa một thành phần
```

---

### #18 · 24 case `[DT]` — không case nào có bảng quyết định
**Severity:** 🟡 Major **Kỹ thuật:** DT
**Vấn đề:** khuôn DT sinh «1. Chuẩn bị 2+ điều kiện theo ma trận: {tên case}» và «4. **Đối chiếu kết quả
với từng ô ma trận**» — nhưng **ma trận không tồn tại ở đâu cả**, không trong TC, không trong blueprint
dưới dạng bảng điều kiện/hành động. 24 case DT: F01 toggle công bố (`015–018`), F02 «Ai thấy gì»
(`051–062`), F04 8 combo (`095–102`).

Luật: *«Tag `DT` nhưng thiếu rule khả thi có trong spec → 🔴 Critical»*; ở đây không xác định được thiếu
rule nào **vì không có bảng nào để kiểm** — nên tôi chấm Major về mặt kỹ thuật áp sai, và cảnh báo rằng
mức thật có thể là Critical sau khi bảng được viết ra.

`REG_051…062` đặc biệt đáng lo: đây là ma trận **quyền xem tài liệu** theo README §4.2 — sai một ô là
lộ tài liệu chưa duyệt cho người không được xem.
**Đề xuất:** viết bảng quyết định **một lần cho mỗi nhóm DT**, đặt trong `Điều kiện tiên quyết` của case
đầu dải, rồi mỗi case chấm **một dòng** của bảng. Mẫu cho F02 «Ai thấy gì» (README §4.2):

```
Bảng quyết định — quyền xem tài liệu phiên (dùng chung REG_051…062)
| Vai                   | TL đã duyệt | TL Chờ duyệt của mình | TL Chờ duyệt của người khác | TL bị từ chối |
|-----------------------|-------------|-----------------------|-----------------------------|---------------|
| Người dự              | ✔           | ✔                     | ✘                           | ✘             |
| Đại diện đơn vị       | ✔           | ✔                     | ✔ (trong đơn vị)            | ✔ (trong đơn vị) |
| Duyệt viên (chủ đề)   | ✔           | ✔                     | ✔ (chủ đề được gán)         | ✔ (chủ đề)    |
| Chủ trì / thư ký / QT | ✔           | ✔                     | ✔                           | ✔             |
| Khách mời             | ✔ (công khai)| ✔                    | ✘                           | ✘             |
| Hỗ trợ                | ✔ (chỉ xem) | ✘                     | ✘                           | ✘             |
Nguồn: README §4.2. Ô nào README không nói → ghi «⚠ chưa chốt» + mở câu hỏi, KHÔNG tự điền (K-01).
```
`REG_051` chấm dòng «Người dự», `REG_052` dòng «Đại diện đơn vị», … mỗi case nêu rõ **ô nào** đang đo.

---

### #19 · 8 case âm tính ở MOD-F08 bị gắn tag `[EP]`
**Severity:** 🟡 Major **Kỹ thuật:** EP / EG
**Vấn đề:** hai block F08 hardcode `tag: 'EP'` (`reg-catalog.js` L652 và L683), nên các case `✗` nằm
trong nhóm mang nhãn `[EP]`: `REG_195` · `REG_197` · `REG_198` · `REG_201` · `REG_206` · `REG_209` ·
`REG_211` · `REG_215`. Nhãn nhóm đọc là «`MOD-F08 … › [EP] Phòng họp`» nhưng chứa case «✗ Xóa phòng
đang gắn phiên tương lai». Làm sai con số bao phủ theo kỹ thuật (xem #34).
**Đề xuất:** đổi hai block sang `tag: name.startsWith('✗') ? 'EG' : 'EP'` như các module khác, rồi áp
nhãn ghép `[EP/EG]` theo #9. `REG_211` chuyển sang `[BVA]` theo #11.

---

### #20 · MOD-F02 — `REG_048/049/050` bị đổi nhánh so với blueprint; `REG_050` âm tính gắn `[EP]`
**Severity:** 🟡 Major **Kỹ thuật:** ST / EP
**Vấn đề:** blueprint đặt cả 12 case `REG_039…050` trong nhánh `[ST] Chu trình tài liệu`. Bản sinh
(`reg-catalog.js` L150–151) cắt `i < 9 ? 'ST' : 'EP'`, đẩy `REG_048` (tab TL mobile), `REG_049` (chọn từ
thư viện), `REG_050` (✗ Upload sai định dạng) sang nhánh mới `[EP] Upload / mobile` **không có trong
blueprint đã duyệt** — vừa là gen vượt phạm vi, vừa làm nhánh `[ST]` tụt từ 12 xuống 9. Thêm nữa
`REG_050` là case âm tính nhưng mang tag `[EP]`.
**Đề xuất:** trả `REG_048/049/050` về nhánh blueprint, hoặc nếu muốn tách thì **báo ở cổng duyệt** rồi
sửa blueprint trước. `REG_050` gắn `[EG]`.

---

### #21 · MOD-F09 — cả 12 case bị chặn `spec` vô điều kiện, kể cả case chạy được ngay
**Severity:** 🟡 Major **Kỹ thuật:** EP
**Vấn đề:** `reg-catalog.js` L738 gán `blocked: 'spec'` cho **toàn bộ** `REG_220…231`. Q-HKG-28 chỉ hỏi
*«build web có đủ editor sơ đồ không»* — không chặn được hai case này:
- `REG_228` «Phiên không cấu hình sơ đồ — UI graceful» — đo **khi không có** sơ đồ, tức là chạy được
  chính xác trong tình huống Q-HKG-28 còn treo
- `REG_229` «TP không có ghế — vẫn vào phiên» — tương tự

Chặn cả module là cách nhanh nhất để một module 12 case ra báo cáo **12 `Blocked`** rồi không ai quay lại.
Trái với luật *«Không tuyên bố BLOCKED khi chưa làm phép kiểm rẻ nhất để gỡ chặn»* (learnings 2026-08-20 #24).
**Đề xuất:** bỏ `blocked: 'spec'` khỏi `REG_228` / `REG_229`, và thêm **bước 0 dò UI** vào case đầu dải:
```
0. Mở phiên `QA-AUTOTEST-REG-F09` › tab/nút **Sơ đồ chỗ ngồi**. Ghi lại: có nút không · mở ra
   editor kéo-thả hay chỉ ảnh tĩnh · có nút Lưu không. Ảnh màn hình bắt buộc.
   → Không có control nào: REG_220…227 + REG_230…231 ghi **Blocked** (Q-HKG-28); REG_228/229
     **vẫn chạy** vì chúng đo đúng trạng thái «không có sơ đồ».
   → Có control: chạy đủ dải, gỡ Q-HKG-28 và ghi vào decisions.md.
```

---

### #22 · MOD-F07 — 10 case vòng đời phiếu admin dùng sai vai
**Severity:** 🟡 Major **Kỹ thuật:** ST
**Vấn đề:** block `f07st` (`REG_169…178`) không khai `actor`, nên khuôn ST dùng mặc định
`'chu_tri / quan_ly / thanh_vien'`. Đây là **vòng đời phiếu trên màn admin** — cả 8 case mẫu phiếu
liền trước (`REG_161…168`) đều khai `actor: 'admin_A'`. Bản sinh mời `thanh_vien` đi tạo/khởi chạy/xóa
phiếu. Cộng với #7 (sai danh từ «Mở **phiên**» cho đối tượng phiếu), `REG_169…178` không chạy được như viết.
**Đề xuất:** thêm `actor: 'admin_A'` cho block `f07st`, và đổi bước 2 thành
«2. Mở **Quản lý phiếu biểu quyết** › chọn phiếu `QA-AUTOTEST-REG-phieu-01`».

---

### #23 · `REG_046` — case cần 2 duyệt viên khác chủ đề nhưng không khai vai trò nào
**Severity:** 🟡 Major **Kỹ thuật:** DT / EG
**Vấn đề:** «✗ Duyệt viên B duyệt chủ đề không thuộc quyền» là case **ngốn vai trò nhất** của MOD-F02:
cần 2 tài khoản duyệt viên được gán **2 chủ đề khác nhau**. `reg-catalog.js` L139 không truyền tham số
`role`, nên `needsRole: undefined` — case không có dòng «Cần alias vai trò Q-HKG-01 … thiếu → Blocked»,
trong khi `REG_045` (case dương tính, nhẹ hơn) thì **có**. Người chạy sẽ lấy một duyệt viên duy nhất,
không tái hiện được và ghi Failed oan.
**Đề xuất:** thêm vào `Điều kiện tiên quyết` của `REG_046`:
```
- Cần alias vai trò Q-HKG-01: **2 duyệt viên tài liệu** (`duyet_A`, `duyet_B`) được gán
  **2 chủ đề duyệt khác nhau** trên cùng phiên — thiếu → **Blocked**
- Bước 0: mở cấu hình phiên, xác minh `duyet_A` gán chủ đề 1 và `duyet_B` gán chủ đề 2;
  không đúng → **Blocked** (thiếu dữ liệu fixture), không Failed
```

---

### #24 · 3 case lệch nền tảng so với blueprint
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** `REG_172` bp `[Web]` → sinh `[Both]` · `REG_186` bp `[Web]` → `[Both]` · `REG_187` bp
`[Both]` → `[Web]`. `REG_187` là hạ phạm vi: blueprint muốn «✗ Gửi vote bỏ trống câu bắt buộc» chạy cả
mobile (nơi có wizard nhiều bước, chính là chỗ dễ lọt validation), bản sinh cắt còn Web. Một phần do
lệch ID ở #10.
**Đề xuất:** sửa cùng lượt với #10; `REG_187` (theo blueprint = «✗ Gửi vote bỏ trống câu bắt buộc»)
trả về `[Both]` và nêu rõ mobile phải test **từng bước wizard**.

---

### #25 · Tỉ lệ case âm tính 27,2% — dưới sàn 30–40%
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** `REG negative (✗): 79 / 290 = 27,2%`. `agent-review.md` Bước 3 đặt sàn **30–40%**. Thiếu
hụt tập trung ở đúng các module CRUD admin: F08 (28 case / 8 âm tính, nhưng 8 case đó lại bị gắn `[EP]`
— #19), F10 (14/4), F11 (12/1), F12 (14/3).
**Đề xuất:** đạt sàn bằng các case ở MISSING-02/03/09/10 (đều là case âm tính thật, có nguồn), không
nhân bản case âm tính hình thức.

---

### #26 · MOD-F04 — 8 fixture «dải một case» vô nghĩa; Combo 7 mất phần dựng dữ liệu
**Severity:** 🟡 Major **Kỹ thuật:** DT
**Vấn đề:** `reg-catalog.js` L334–338 khai cho mỗi combo `fixture('uyquyen-comboN', REG_0xx, REG_0xx)`
— `from` và `to` **cùng một ID**. `fixture()` trong `_chung.js` sinh ra câu «dùng chung `X`…`X`» và
«Nếu `X` Failed/Blocked → case này Blocked», tức là *case này Blocked nếu chính nó Blocked*. Vô nghĩa,
và che mất nhu cầu thật: `REG_101` (Combo 7 «nhận nhiều ủy quyền — đồng ý một → hủy còn lại») cần
**hai ủy quyền từ hai người khác nhau** dựng trước. Bộ smoke đã làm đúng việc này ở `SM_89` (6 bước,
A ủy quyền C, B ủy quyền C, rồi mới đo).
**Đề xuất:** bỏ 8 `fixture()` một-case. Với `REG_101` dùng lại đúng cách của `SM_89` và khai delta:
```
- Quan hệ: **mở rộng `HKG_SM_89`** — SM_89 đã đo «đồng ý một nguồn hủy nguồn còn lại».
  REG_101 chỉ đo thêm: hiển thị trên **lịch đơn vị** của cả hai nguồn + thông báo gửi cho nguồn bị hủy
- Cần alias Q-HKG-01: 3 user (`A`, `B`, `C`) cùng được mời một phiên — thiếu → **Blocked**
- Bước 0: dựng 2 ủy quyền A→C và B→C trên phiên `QA-AUTOTEST-REG-F04-combo7` (theo SM_89 bước 1–2)
```

---

### #27 · Chặn quá tay: 64 case gắn tiên quyết Meeting, gồm cả case cấu hình thuần
**Severity:** 🟡 Major **Kỹ thuật:** —
**Vấn đề:** đo được `meetings: 64` case mang `PRE_MEETINGS`. Nguồn: F06 gán `meeting: true` cho **cả 22
case** (L526) và F01 suy bằng chuỗi `meeting: name.includes('nội dung')` (L79–80). Hệ quả:
- `REG_025` «Phiên nhiều nội dung — thêm 2 nội dung + thứ tự» là case **cấu hình phiên** ở màn admin
  (blueprint `[Web]`, nhánh «Thành phần & cấu hình»), bị gắn cả `PRE_MEETINGS` **và** `PRE_SCHEDULER`
- F06 các case quản trị thành phần/tài liệu (`REG_139…154`) không cần Meeting mới thao tác được

Kết hợp với `CHUA_BUILD` và cổng D-04, số case bị ghi `Blocked` sẽ phồng lên vì lý do thủ tục, không
vì hệ thống thiếu chức năng. Điều đó làm **loãng tỉ lệ `Blocked`** của batch và che mất case bị chặn thật.
**Đề xuất:** đổi `meeting` sang khai tay theo từng case, chỉ bật cho case **thực sự phải vào phiên đang
diễn ra** (`REG_026`, `REG_111…118`, `REG_155…159`, `REG_186…191`). Bỏ khỏi `REG_025` và nhóm
`REG_139…154`.

---

### #28 · `REG_283` dùng đúng cụm bị cấm trong tên case; `REG_285` là case bảo mật nhưng kỳ vọng vòng quanh
**Severity:** 🟡 Major **Kỹ thuật:** EP
**Vấn đề:**
- `REG_283` «Ghi chú cá nhân emoji unicode **hiển thị đúng**» — «hiển thị đúng» nằm trong danh sách cấm
  của `agent-review.md`, và ở đây nó lọt vào **tên case**, rồi được khuôn nhân vào kỳ vọng thành
  «Kết quả khớp mô tả nghiệp vụ «… hiển thị đúng» trên UI thật».
- `REG_285` «Upload file `.exe` disguised (nếu chặn)» không chứa `✗`/`<`/`inject` nên không bật `invalid`
  → nhận kỳ vọng vòng quanh. Một case chặn file thực thi mà kỳ vọng là «khớp mô tả nghiệp vụ» thì
  không đo gì cả.

**Đề xuất:**
```
REG_283 → [Both] Ghi chú cá nhân chứa emoji unicode — lưu và đọc lại không mất ký tự
Kết quả mong đợi:
3. Lưu thành công chuỗi `QA-AUTOTEST ghi chú 😀🇻🇳 ắ ệ ỡ`.
4. Mở lại ghi chú (F5 rồi vào lại): chuỗi **giống hệt từng ký tự** với bước 3 —
   không thành `?`, không `\ud83d`, không mất cụm cờ. Lệch một ký tự = Failed.

REG_285 → [Web] Upload tệp `.exe` đổi đuôi thành `.pdf` — quan sát nhánh chặn
Kết quả mong đợi:
3. Ghi nhận nhánh thực tế: (a) chặn theo đuôi · (b) chặn theo nội dung/magic bytes ·
   (c) nhận file.
4. Bất biến chấm ngay: nếu nhận (nhánh c) thì tải xuống lại và đối chiếu — file tải về
   **không** được là tệp thực thi chạy được, và trang không 5xx.
5. Spec chưa khai danh sách định dạng (Q-HKG-26) → nhánh (c) ghi **Blocked** + mã Q kèm ảnh,
   không tự chấm Failed (K-01).
★ Sau case: xoá tệp QA-AUTOTEST vừa tải lên (tick «hiển thị đã xoá» + Lọc) — D-01/D-02
```

---

### 🟢 MINOR

---

### #29 · Câu dọn `D-01` dán vào cả 290 case, kể cả case chỉ xem
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** `cleanupLine: 290 / 290`. Không case nào đặt `cleanup: false`, nên `REG_069` (xem chi tiết
phiên), `REG_264` (trang tải APK), `REG_271` (trang 404), `REG_258` (mở danh sách user) đều mang câu
«xoá/thu hồi mọi bản ghi QA-AUTOTEST vừa tạo» dù không tạo gì. Ngược lại — vì #7, 236 case **không nêu
tên đối tượng** — nên ở case tạo dữ liệu thật (`REG_192` loại phiên, `REG_202` phòng, `REG_216` khách
mời, `REG_259` user, `REG_161` mẫu phiếu) câu dọn cũng **không nói dọn cái gì**.
**Đề xuất:** đặt `cleanup: false` cho case chỉ đọc; với case tạo dữ liệu thì nêu đích danh đối tượng,
ví dụ `REG_259`: «★ Sau case: xoá user `QA-AUTOTEST-user-20260828`, đọc lại danh sách + tick «hiển thị
đã xoá» + Lọc để xác nhận mất ở **cả hai** chế độ xem — D-01/D-02. Không xoá được → `CLEANUP_FAILED` +
cảnh báo môi trường.»

### #30 · Số thứ tự trong kỳ vọng không khớp khuôn bước
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** kỳ vọng luôn mở bằng «3–4.» bất kể khuôn nào chạy. Khuôn EP/DT/ST có **5** bước nên bước 5
(«Chụp evidence» / «Chụp evidence từng vai») không có kỳ vọng. Với case DT thì «3–4.» còn trỏ vào
«3. Thực hiện thao tác trên Web» + «4. Đối chiếu kết quả với từng ô ma trận» — chấm ma trận bị gộp
vào chung một dòng kỳ vọng.
**Đề xuất:** sinh số thứ tự kỳ vọng **từ số bước thật** của khuôn đang dùng; mỗi bước quan sát có một
dòng kỳ vọng riêng.

### #31 · Regex trong `reg-catalog.js` L874 xoá mã `Q` khỏi tên case F13
**Severity:** 🟢 Minor **Kỹ thuật:** — (`X-01`)
**Vấn đề:** `name.replace(/\s*\(.*?\)\s*/g, ' ')` cắt mọi ngoặc đơn, nên «Session timeout idle
(Q-HKG-39)» → «Session timeout idle»; «OTP hết hạn — quan sát (D-13)» → mất `D-13`; «Lock account sau
N lần sai (Q-HKG-40)» → mất `Q-HKG-40`; «Header security — quan sát DevTools (lane security, cổng QA)»
→ mất cả cảnh báo lane. Cộng dồn vào #13.
**Đề xuất:** bỏ `replace`, giữ nguyên mã trong tên case — hoặc chuyển mã `Q` xuống `Điều kiện tiên quyết`
một cách có chủ đích thay vì cắt bằng regex.

### #32 · Ternary chết trong `reg-catalog.js` L157 — mất dấu ý định gốc
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** `blocked: name.includes('Upload') && name.includes('định dạng') ? undefined : undefined`
— hai nhánh giống nhau, luôn `undefined`. Blueprint ghi `REG_050 *(Q-HKG-26 — không bịa MB)*`, cho thấy
người viết từng cân nhắc cờ chặn ở đây rồi bỏ giữa đường. Kết quả `undefined` **là đúng** (case sai
định dạng không cần ngưỡng MB), nhưng dòng code này để lại thì lần sau sẽ có người «sửa cho đúng» theo
hướng sai.
**Đề xuất:** xoá ternary, viết `blocked: undefined` kèm một dòng ghi rõ: sai **định dạng** không phụ
thuộc Q-HKG-26; chỉ case vượt **dung lượng** (`REG_068`, `REG_237`) mới chờ ngưỡng.

### #33 · Blueprint F07 tự mâu thuẫn — nhánh con cộng 32, header ghi 31
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** `MOD-F07` header ghi 31 TC; các nhánh con khai 8 + 10 + 8 + 6 = 32. Nhánh `[EP] Vote & kết
quả` khai 8 nhưng chỉ liệt kê 7 ID (`REG_179…185`). Đây là **nguyên nhân gốc** của #10 và #24 — đúng
dạng lỗi learnings 2026-08-20 MyMeeting #1/#31 đã ghi và vẫn lặp lại.
**Đề xuất:** thêm guard vào script kiểm blueprint: **tổng dòng của mỗi module = tổng các nhánh con =
số ID thực liệt kê**, chạy trước khi đóng cổng duyệt. Sửa F07 theo #10.

### #34 · Bảng MA TRẬN PHỦ của blueprint lệch xa số thực sinh ra
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** đối chiếu dòng `TỔNG (~)` của blueprint với tag thực trong file:

| Kỹ thuật | Blueprint | Thực sinh | Lệch |
|---|---:|---:|---:|
| EP | 187 | 151 | −36 |
| BVA | 3 | **0** | −3 |
| DT | 24 | 24 | 0 |
| ST | 54 | 51 | −3 |
| EG | 66 | 60 | −6 |
| CL | 10 | 4 | −6 |
| **Tổng** | **344** | **290** | — |

Blueprint ghi «ước lượng» nên lệch là được, nhưng tổng **344 ≠ 286** thì bảng không dùng để kiểm bao
phủ được nữa. Cột EP lệch 36 phần lớn do #19 (8 case âm tính gắn `[EP]`) và #20.
**Đề xuất:** sau khi sửa #11/#19/#20, **sinh lại bảng ma trận bằng script** đọc từ file TC thật rồi ghi
vào blueprint, không gõ tay (learnings 2026-08-20 MyMeeting #3/#16/#17).

### #35 · 5 nhãn nhóm bộ smoke sai dấu ngoặc (phát hiện mới trên smoke)
**Severity:** 🟢 Minor **Kỹ thuật:** —
**Vấn đề:** bộ `HKG_SM` đã qua review 2026-08-28 nên tôi chỉ báo hồi quy mới. Có một lỗi format nhãn
nhóm chưa nằm trong «Mẫu đã chấp nhận»:
```
UC-06 Danh sách phiếu biểu quyết › [EP]/ST] List và trạng thái
UC-07 Khởi chạy phiếu › [ST]/EG]/DT] Khởi chạy
UC-08 Thực hiện biểu quyết › [EP]/DT] Vote
UC-09 Kết thúc và công bố kết quả › [ST]/EP]/EG]
UC-10 Xem kết quả › [EP]/DT]
```
Ngoặc mở một lần nhưng đóng nhiều lần. Ý định là `[EP/ST]`, `[ST/EG/DT]`, `[EP/DT]`. Ngoài ra
`UC-25 Admin smoke (Web) › Quản lý phiên họp` (và 3 nhóm UC-25 khác) **không có tag kỹ thuật nào**.
**Đề xuất:** sửa thành `[EP/ST]` · `[ST/EG/DT]` · `[EP/DT]` · `[ST/EP/EG]` · `[EP/DT]`; 4 nhóm UC-25
gắn `[EP]` (đều là case mở danh sách). Nội dung case **không đổi** — chỉ sửa nhãn nhóm.

> Ngoài mục này, bộ `HKG_SM_01…105` **không có hồi quy mới**: không lộ mật khẩu (`D-04` — 0 case),
> không tiếng Việt không dấu (0 case), không `Step N:` trong bước, không kỳ vọng lẫn trong cột bước,
> Priority đúng ba giá trị, 0 case thiếu kỳ vọng. Các mẫu đã chốt trong `learnings.md` được giữ đúng.

---

## Đối chiếu Blueprint

| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| MOD-F01 › [ST] Vòng đời phiên (14) | `REG_001–014` | ✅ khớp số · ⚠ nội dung #1/#8, gộp bước #12 |
| MOD-F01 › [DT] Toggle Công bố × TL (4) | `REG_015–018` | ⚠ khớp số · thiếu bảng quyết định #18 |
| MOD-F01 › [EP] Thành phần (10) | `REG_019–028` | ⚠ khớp số · `REG_025` chặn quá tay #27 |
| MOD-F01 › [EP] Lên lịch (6) | `REG_029–034` | ⚠ khớp số · `REG_032` chấm cứng khi spec treo #5 |
| MOD-F01 › [EG] Mail/SMS (4) | `REG_035–038` | ⚠ `REG_035/036` kỳ vọng ngược chiều #4 |
| MOD-F01 › [ET] Charter ET-F01 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F02 › [ST] Chu trình TL (12) | `REG_039–047` (9) | 🟡 lệch nhánh — 3 case bị đẩy sang nhánh mới #20 |
| MOD-F02 › [EP] Upload/mobile *(nhánh mới)* | `REG_048–050` | 🟡 **không có trong blueprint đã duyệt** #20 |
| MOD-F02 › [DT] Ai thấy gì (12) | `REG_051–062` | 🟡 khớp số · **không có ma trận nào** #18 |
| MOD-F02 › [EG] Biên upload (6) | `REG_063–068` | ⚠ `REG_063/066/067` ngược chiều #4 · `REG_068` #5 |
| MOD-F02 › [ET] Charter ET-F02 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F03 › [EP] Thông tin (8) | `REG_069–076` | ⚠ `REG_070/071` trùng smoke #14 |
| MOD-F03 › [ST] Trạng thái tham dự (6) | `REG_077–082` | 🟡 chỉ 2 chuyển ✗ #16 · `REG_079/080` #5 |
| MOD-F03 › [EP] Ủy quyền màn chờ (8) | `REG_083–090` | 🟡 nhóm mở lại #9 · `REG_083/087` trùng smoke #14 |
| MOD-F03 › [EG] Biên màn chờ (4) | `REG_091–094` | ⚠ `REG_093` trùng smoke #14 · `REG_094` #4/#5 |
| MOD-F03 › [ET] Charter ET-F03 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F04 › [DT] 8 tổ hợp (8) | `REG_095–102` | 🟡 khớp số · không ma trận #18 · fixture vô nghĩa #26 |
| MOD-F04 › [ST] Kiểu 2 (4) | `REG_103–106` | 🟡 chỉ **1** chuyển ✗ #16 |
| MOD-F04 › [EG] Biên ủy quyền (4) | `REG_107–110` | ⚠ `REG_108` #5 · `REG_110` ngược chiều #4 |
| MOD-F04 › [ET] Charter ET-F04 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F05 › [ST] Điều hành (8) | `REG_111–118` | 🟡 chỉ 2 chuyển ✗ #16 · `REG_115` #5 |
| MOD-F05 › [EP] Phát biểu (10) | `REG_119–128` | 🟡 nhóm mở lại #9 |
| MOD-F05 › [EP] Điểm danh (6) | `REG_129–134` | 🟡 nhóm mở lại ×2 #9 |
| MOD-F05 › [EG] Biên tham dự (4) | `REG_135–138` | ⚠ `REG_135/137/138` ngược chiều #4 |
| MOD-F05 › [ET] Charter ET-F05 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F06 › [EP] TP / TL / phiếu (22) | `REG_139–160` | 🟡 nhóm mở lại ×5 #9 · actor âm tính sai #17 · chặn quá tay #27 |
| MOD-F06 › [ET] Charter ET-F06 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F07 › [EP] Mẫu phiếu (8) | `REG_161–168` | ⚠ priority lệch #15 |
| MOD-F07 › [ST] Vòng đời phiếu (10) | `REG_169–178` | 🟡 sai vai #22 · sai danh từ đối tượng #7 |
| MOD-F07 › [EP] Vote & kết quả (khai 8, liệt 7) | `REG_179–186` | 🔴 ID xoay vòng #10 · blueprint tự lệch #33 |
| MOD-F07 › [EG] Biên phiếu (6) | `REG_187–191` (5) | 🔴 ID xoay vòng #10 · `REG_190/191` ngược chiều #4 |
| MOD-F07 › [ET] Charter ET-F07 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F08 › [EP] Loại phiên (10) | `REG_192–201` | 🟡 4 case ✗ gắn `[EP]` #19 · priority lệch #15 |
| MOD-F08 › [EP] Phòng họp (14) | `REG_202–215` | 🟡 4 case ✗ gắn `[EP]` #19 · `REG_211` phải là BVA #11 |
| MOD-F08 › [EG] Khách mời (4) | `REG_216–219` | 🟡 nhóm mở lại #9 |
| MOD-F08 › [ET] Charter ET-F08 | — | 🔴 **thiếu hoàn toàn** #6 |
| MOD-F09 › [EP] Cấu hình sơ đồ (8) | `REG_220–227` | 🟡 chặn `spec` vô điều kiện #21 · nhóm mở lại ×3 #9 |
| MOD-F09 › [EG] Biên sơ đồ (4) | `REG_228–231` | 🟡 `REG_228/229` bị chặn oan #21 |
| MOD-F10 › Thư viện + biểu mẫu (14) | `REG_232–245` | 🟡 nhóm mở lại ×2 #9 · priority lệch #15 |
| MOD-F11 › Lịch (12) | `REG_246–257` | 🟡 nhóm mở lại #9 |
| MOD-F12 › Admin + [CL] Shell (14) | `REG_258–271` | 🟡 nhóm mở lại ×2 #9 · `REG_264/270/271` trùng smoke #14 |
| MOD-F13 › Auth / OTP / Inject (15) | `REG_272–286` | 🔴 `REG_281/282` kỳ vọng ngược chiều #4 · mất mã Q #31 |
| MOD-F13 › [CL] i18n/theme/logout/404 | (nằm ở F12 `REG_268–271`) | ⚠ blueprint đặt ở F12 — khớp, nhưng CL 4 ≠ 10 khai trong ma trận #34 |
| MOD-F14 › [EP] Probe UI D-17 (4) | `REG_287–290` | ✅ **khớp và làm đúng** — D-19 áp đúng, kỳ vọng «không control → Not test / có control → assert» |
| Q-HKG-22…40 vào sổ gốc `pending/` | `pending/README.md` mục Q-HKG-22…40 | ✅ đã đăng ký (dải + trỏ `questions_*.md`) — `K-03` đạt |

**Nhánh `⚠0` (BVA chờ ngưỡng):** ✅ làm đúng — không case nào bịa ngưỡng MB (Q-HKG-26), phút timeout
(Q-HKG-39), số lần lock (Q-HKG-40). Nhưng 3 case đó lại chấm cứng «phải chặn» → #5.

---

## Missing Test Cases

### 🔴 Critical — nên thêm ngay
- **[MISSING-01]** **8 charter ET `ET-F01…F08`** — Lý do: nhánh đã qua cổng duyệt QA mà không sinh
  (#6). Đây là toàn bộ phần thăm dò của đợt; bộ scripted đang rỗng nên càng không thay thế được.
- **[MISSING-02]** **BVA ô «Sức chứa» phòng họp** — số 0 · số âm · thập phân · `1e10` · biên dưới hợp lệ
  (mỗi TC một giá trị). Lý do: learnings 2026-08-27 — trường nhập kiểu số là bất biến chấm được **ngay**,
  không chờ câu hỏi. Hiện `REG_211` gộp 2 giá trị và gắn sai tag (#11).
- **[MISSING-03]** **Định dạng email khách mời — tách từng giá trị**: thiếu `@` · thiếu domain · có
  khoảng trắng · unicode · 2 dấu `@` · chuỗi 320 ký tự. Lý do: `REG_218` là **một** case không nêu chuỗi
  nào; learnings 2026-08-21 đã chốt nguyên tắc «âm tính phải đủ lớp» cho đăng nhập, áp tương tự ở đây.
- **[MISSING-04]** **Dữ liệu mồ côi**: vô hiệu hóa user / đơn vị đang **giữ** phiên · ủy quyền chờ đồng ý ·
  tài liệu Chờ duyệt → dữ liệu đi đâu. Lý do: learnings 2026-08-27 — bất biến là «không mồ côi hoàn toàn»
  và «vô hiệu hóa tài khoản phải chấm dứt phiên đang mở». Hiện **0 case**, dù `REG_194/207/219/263`
  đều có thao tác vô hiệu hóa. Dùng đối tượng `QA-AUTOTEST`, ★ kích hoạt lại + verify sau case.

### 🟡 Important
- **[MISSING-05]** **`[ST]` chuyển ngược và lòng vòng**: phiên `Công bố → sửa → Chờ duyệt → Công bố`
  (`REG_009` chỉ đi một chiều) · phiếu `Đang BQ → dừng → chạy lại` · ủy quyền `gửi → hủy → gửi lại cho
  người khác`. Lý do: learnings 2026-08-27; hiện không nhóm ST nào phủ chiều ngược.
- **[MISSING-06]** **Mạng**: mất kết nối **giữa lúc** gửi vote · giữa lúc upload tài liệu · kết nối lại
  có gửi trùng không. Lý do: `agent-review.md` Bước 3 mục Mạng — hiện **0 case** trên cả 290. Learnings
  2026-08-22 (DiGo) đã chốt phải có case «mất sóng giữa lúc soạn», khác với «tắt mạng trước khi thao tác».
- **[MISSING-07]** **Trình duyệt**: nút Back sau khi vote · reload giữa wizard phiếu mobile · chuyển tab
  rồi quay lại phiên đang diễn ra. Lý do: `REG_137` (reload) và `REG_138` (2 tab) là 2 case duy nhất, và
  cả hai đang có kỳ vọng ngược chiều (#4).
- **[MISSING-08]** **Trùng dữ liệu còn thiếu**: tên phiên trùng · tiêu đề tài liệu trùng trong cùng chủ đề.
  Lý do: đã có `REG_168` (tên mẫu), `REG_197` (tên loại), `REG_209` (mã phòng), `REG_063` (tên file) —
  thiếu đúng đối tượng trung tâm là **phiên**.
- **[MISSING-09]** **Độ dài chuỗi và ký tự đặc biệt** trên field text chính (tên phiên · tên phòng · lý do
  từ chối · ghi chú): biên độ dài theo `maxlength` **đọc được trên DOM lúc chạy** (không bịa số), chuỗi
  rất dài, chỉ khoảng trắng, cắt/dán. Lý do: F13 chỉ có XSS, không có trục độ dài.

### 🟢 Nice-to-have
- **[MISSING-10]** **Xung đột thao tác tay với job tự động** — nếu Q-HKG-35 xác nhận có timer tự kết thúc
  phiếu: căn thời điểm job chạy trùng lúc user đang gửi vote. Bất biến: không mất phiếu vừa nộp, trạng
  thái cuối nhất quán. Lý do: learnings 2026-08-27; cần hỏi Dev lịch job trước, có thể phải dùng dev env.
- **[MISSING-11]** **Empty state / loading state** cho các grid mới ở F08/F10 (loại phiên · phòng · thư
  viện · biểu mẫu). Lý do: `agent-review.md` Bước 3 mục UI; bộ smoke có làm (`SM_95/100/105` đều ghi
  «hoặc empty state rõ»), bộ REG bỏ mất.

> ⚠ **Cần QA quyết riêng, KHÔNG gộp vào «sửa tất cả»:** MISSING-02 · 03 · 04 · 05 · 06 · 07 · 08 · 09 ·
> 10 · 11 đều **nằm ngoài phạm vi blueprint đã duyệt 2026-08-28** (blueprint chốt đúng 286 + 4). Theo
> learnings 2026-08-24, mục nào Jordan tự đánh dấu ngoài phạm vi thì phải được chọn riêng. Chỉ
> **MISSING-01** là nằm **trong** blueprint đã duyệt nên phải làm bất kể QA chọn gì.

---

## Duplicated Test Cases

| Cặp | Vì sao trùng | Giữ cái nào |
|---|---|---|
| `REG_070` ↔ `SM_40` | Cùng «Xác nhận tham dự trên màn chờ», không delta | **Giữ `SM_40`** (có kỳ vọng trạng thái) |
| `REG_071` ↔ `SM_41` | Cùng «Báo vắng trên màn chờ» | **Giữ `SM_41`** |
| `REG_083` ↔ `SM_59` | Cùng tạo ủy quyền; `SM_59` có 6 bước + evidence 3 thành phần | **Giữ `SM_59`** |
| `REG_087` ↔ `SM_42` | `SM_42` đo cả hai chiều (A và B), `REG_087` không nêu ai | **Giữ `SM_42`** |
| `REG_093` ↔ `SM_07` | Cùng «phiên không được mời»; `SM_07` còn chặn dùng deep link | **Giữ `SM_07`** |
| `REG_142` ↔ `SM_91` | `SM_91` nêu alias + nhánh BLOCKED Q-HKG-18 | **Giữ `SM_91`** |
| `REG_264` ↔ `SM_104` | Cùng mở màn APK | **Giữ `SM_104`** |
| `REG_270` ↔ `SM_80` | `SM_80` đã kiểm back-cache ở bước 4 | **Giữ `SM_80`** |
| `REG_271` ↔ `SM_86` | Cùng 404 → Trang chủ | **Giữ `SM_86`** |
| `REG_005` ↔ `REG_006` | `REG_005` bị nhồi «khôi phục» nên chồng `REG_006` | Tách lại theo #12 |

**62 cặp nghi ngờ:** các case mang `*(delta SM_xx)*` trong blueprint mà TC không ghi delta (#13) — phải
rà từng cặp trước khi chạy, nếu không sẽ chạy lại nguyên bộ smoke lần hai.

---

## Weak Assertions

| TC | Nội dung gốc | Không verify được vì | Đề xuất |
|---|---|---|---|
| 137 case (xem #2) | «Kết quả khớp mô tả nghiệp vụ «X» trên UI thật; có evidence.» | Định nghĩa vòng tròn — «đúng» = chính tên case | Xem #1/#2, viết kỳ vọng riêng từng case |
| 94 case (xem #3) | «không cho phép thao tác; có thông báo lỗi rõ **hoặc** giữ nguyên trạng thái cũ» | «hoặc» làm mọi kết cục đều PASS, kể cả nút chết | Xem #3 — tách nhánh + khối sàn |
| 35 case (xem #8) | «Trạng thái … chuyển đúng theo nghiệp vụ README §4» | Không nêu trạng thái đích nào | Nêu tên trạng thái + badge D-08 + màn nào |
| `REG_184` | «Kết quả khớp mô tả nghiệp vụ «Kết quả: đối chiếu số vote vs nhật ký»» | Không có con số nào để đối chiếu | Xem #2 — assert 4 số + phép cộng + % |
| `REG_283` | «… emoji unicode **hiển thị đúng**» | «hiển thị đúng» là cụm bị cấm | Xem #28 — so từng ký tự sau khi đọc lại |
| `REG_285` | «Kết quả khớp mô tả nghiệp vụ «Upload file .exe disguised»» | Case bảo mật mà không có bất biến nào | Xem #28 — tải lại và kiểm không phải tệp chạy được |
| `REG_220`, `REG_226`, `REG_231`, `REG_257` | «Nếu thiếu ngưỡng/chính sách spec → Blocked. Nếu đã có spec rõ → assert PASS/FAIL theo UI thật.» | «assert theo UI thật» không nói assert cái gì; cả case thành tùy ý người chạy | Thêm bước 0 dò UI (#21) và nêu bất biến chấm ngay cho từng nhánh |
| `REG_035`, `REG_036` | Kỳ vọng chặn cho case «quan sát» | Ngược chiều mục đích case | Xem #4/#5 — chuyển sang mẫu ghi nhận + khối sàn |

---

## Coverage Report

### Kỹ thuật (số thực sinh ra, đo từ file)

| MOD | EP | BVA | DT | ST | EG | CL | ET |
|----|---:|----:|---:|---:|---:|---:|---:|
| F01 Cấu hình phiên | 16 | 0 | 4 | 14 | 4 | – | 🔴 0/1 |
| F02 Tài liệu | 3 | 0 | 12 | 9 | 6 | – | 🔴 0/1 |
| F03 Màn chờ | 13 | 0 | – | 6 | 7 | – | 🔴 0/1 |
| F04 Ủy quyền | – | 0 | 8 | 4 | 4 | – | 🔴 0/1 |
| F05 Tham dự | 13 | 0 | – | 8 | 7 | – | 🔴 0/1 |
| F06 Quản trị phiên | 17 | 0 | – | – | 5 | – | 🔴 0/1 |
| F07 Phiếu | 14 | 0 | – | 10 | 7 | – | 🔴 0/1 |
| F08 Loại phiên/Phòng | 27 ⚠ | 0 ⚠ | – | – | 1 ⚠ | – | 🔴 0/1 |
| F09 Sơ đồ | 9 | 0 | – | – | 3 | – | — |
| F10 Thư viện | 10 | 0 | – | – | 4 | – | — |
| F11 Lịch | 11 | 0 | – | – | 1 | – | — |
| F12 Admin delta | 7 | 0 | – | – | 3 | 4 | — |
| F13 Auth/security | 8 | 0 | – | – | 7 | – | — |
| F14 Probe D-17 | 4 | – | – | – | – | – | — |
| **TỔNG** | **151** | **0** | **24** | **51** | **60** | **4** | **🔴 0 / 8** |

⚠ F08: 8 case âm tính đang bị đếm vào cột EP (#19); `REG_211` phải sang BVA (#11).
🔴 BVA = 0 là **đúng** cho ngưỡng chờ Q-HKG-26/39/40, nhưng thiếu BVA «Sức chứa» (MISSING-02).

### Business Flows / Platform Checks

| Check | Covered? | TC IDs |
|-------|----------|--------|
| Happy path mỗi module | ✅ có mặt | trải `REG_001…290`, đủ 14 module |
| Alternative flow | 🟡 một phần | `REG_002` (từ chối→sửa→gửi lại), `REG_042` (thu hồi→gửi lại), `REG_102` |
| Error flow / negative | 🟡 **27,2%** dưới sàn 30–40% | 79 case `✗` — xem #25 |
| Mọi nhánh trong flow trạng thái | 🟡 thiếu chiều ngược/lòng vòng | xem #16 · MISSING-05 |
| Boundary (min/max/±1) | 🔴 **0 case** | — · MISSING-02 |
| Empty / null | 🟡 một phần | `REG_011`, `REG_064`, `REG_065`, `REG_186`(bp), `REG_198` — thiếu empty state grid (MISSING-11) |
| Sai định dạng | 🟡 một phần | `REG_050`, `REG_236`, `REG_218` — đều **không nêu chuỗi cụ thể** (MISSING-03) |
| Trùng dữ liệu | 🟡 một phần | `REG_063`, `REG_168`, `REG_197`, `REG_209` — thiếu «tên phiên trùng» (MISSING-08) |
| Ký tự đặc biệt | 🟡 chỉ XSS | `REG_281`, `REG_282`, `REG_283`, `REG_284` — kỳ vọng sai chiều (#4) |
| Chuỗi rất dài | 🔴 **0 case** | — · MISSING-09 |
| Phân quyền / IDOR | ✅ có mặt, 🟡 yếu | `REG_062`, `REG_142`, `REG_160`, `REG_215`, `REG_240`, `REG_244`, `REG_254`, `REG_260`, `REG_267`, `REG_273`, `REG_274` — không nêu tài khoản (#17), bị hạ priority (#15) |
| Chuyển tab / reload / Back | 🔴 1 case, kỳ vọng sai | `REG_137`, `REG_138` — MISSING-07 |
| Mobile dọc/ngang · app nền | 🔴 **0 case** | `D-07` giới hạn APK — cần xác nhận có ngoài phạm vi hay bỏ sót |
| Mạng: mất kết nối / chậm / reconnect | 🔴 **0 case** | — · MISSING-06 |
| UI: text/icon/button · responsive | 🟡 gián tiếp | `REG_014` (badge D-08), `REG_134` (badge ✓/✗) |
| Loading / empty / error state | 🔴 gần như trống | MISSING-11 |
| i18n / theme | ✅ | `REG_268`, `REG_269` (`[CL]`) |
| Dọn dữ liệu `D-01`/`D-02` | 🟡 có câu, không có đối tượng | 290/290 có câu dọn nhưng 236 case không nêu tên đối tượng (#29) |
| Không lộ credential `D-04` | ✅ **đạt** | 0 case chứa mật khẩu/email thật trên cả 395 TC |
| Tiếng Việt có dấu | ✅ **đạt** | 0 case tiếng Việt không dấu trên cả 395 TC |

---

## 5 ưu tiên cho QA

| # | Việc | Issue | Vì sao trước tiên |
|---|---|---|---|
| **1** | **Không xuất `HKG_REG` giao khách ở trạng thái này.** Viết lại bước + kỳ vọng theo case, bắt đầu từ Wave 1 `High` | #1 #2 #3 #8 | 231/290 case không thể Fail. Chạy nguyên bộ sẽ ra ~80% PASS **không phản ánh chất lượng sản phẩm** — đúng dạng hỏng `E-01` được viết ra để chặn. `D-18` gộp một file nên bộ smoke tốt sẽ bị bộ REG rỗng kéo theo |
| **2** | **Sửa 30 case có kỳ vọng sai chiều hoặc chấm cứng khi spec treo** | #4 #5 | Đây là nhóm **gây hại chủ động**, không chỉ vô ích: `REG_281/282` sẽ log bug vào hành vi escape đúng chuẩn; `REG_068/237/279` chấm ở ngưỡng chưa ai cho (`K-01`); `REG_191/190/135/137` chấm ngược mục đích case |
| **3** | **Trả `REG_186/187/188` về đúng blueprint + sinh 8 charter ET** | #6 #10 #33 | Hai nhánh đã qua cổng duyệt QA mà không có sản phẩm. `REG_188` mất cờ `BLOCKED D-04` trong khi `pending/` vẫn trỏ ID đó — người đọc sổ câu hỏi sẽ mở sai case. Sửa blueprint F07 (31 vs 32) trước, rồi mới sửa TC |
| **4** | **Khai fixture thật + thêm guard vào script xuất** | #7 #9 | 51 case ST mở phiên `QA-AUTOTEST-REG-02…07` mà **không case nào tạo ra** → `Blocked` ngay bước 2. Song song: 27 chỗ nhóm bị mở lại sẽ làm Excel có nhiều dòng nhóm trùng tên — guard này learnings 2026-08-20 đã yêu cầu và vẫn chưa có |
| **5** | **Chốt tag/priority theo blueprint, không theo công thức** | #11 #15 #19 #20 | 41 case lệch priority, trong đó **5 case phân quyền bị hạ High→Medium** (`REG_215/240/244/260/267`) — nhóm mà một lỗi là lộ dữ liệu. Cộng 8 case âm tính gắn `[EP]` làm sai con số bao phủ theo kỹ thuật |

**Quyết định cần QA đứng tên (cổng `H-01`):**
1. Chọn mục sửa theo số `#1`…`#35` (`tất cả` / `#1,#4,#7` / `trừ #x`).
2. **Riêng `MISSING-02…11` phải chọn tách** — nằm ngoài blueprint đã duyệt 2026-08-28, không gộp vào «tất cả» (learnings 2026-08-24).
3. Với 9 cặp trùng smoke (#14): **xoá** case REG hay **thu hẹp thành delta thật**? Xoá thì giữ nguyên số hiệu, để lại vết tại chỗ, không đánh số lại (learnings 2026-08-26).

---

## [Jordan] Hoàn thành review

> Bộ TC đạt **3/10**. Có **10 Critical**, **18 Major**, **7 Minor**.
> Ưu tiên cao nhất: **290/290 case `HKG_REG` không có bước và kỳ vọng viết riêng — 231 case (79,7%) không thể Fail được về mặt cấu tạo.** Bộ `HKG_SM_01…105` giữ nguyên chất lượng, không có hồi quy mới ngoài lỗi nhãn nhóm #35.
> - Báo cáo: `projects/HKG/testcases/JORDAN-REVIEW_HKG_shared_20260828.md`
> - Không sửa file TC / blueprint / spec nào trong lượt này (STRICT).
