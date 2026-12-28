# Kỹ thuật thiết kế test case (ISTQB)

Tài liệu này là **nguồn duy nhất** quy định cách sinh test case. Mỗi test case sinh ra phải
truy được về đúng một kỹ thuật trong danh sách dưới. TC không gắn được kỹ thuật nào = TC đoán mò,
phải bỏ hoặc viết lại.

---

## Bảng tra nhanh

| Tag | Kỹ thuật | Kích hoạt khi spec có | Sinh ra bao nhiêu |
|---|---|---|---|
| `EP` | Equivalence Partitioning | field/tham số có tập giá trị | 1 TC cho mỗi lớp hợp lệ + **1 TC riêng cho mỗi lớp không hợp lệ** |
| `BVA` | Boundary Value Analysis | ngưỡng số / độ dài / ngày / dung lượng | 3 điểm mỗi biên: `min-1, min, min+1` và `max-1, max, max+1` |
| `DT` | Decision Table | ≥2 điều kiện kết hợp quyết định kết quả | 1 TC cho mỗi rule khả thi |
| `ST` | State Transition | có trạng thái / workflow / vòng đời | phủ hết chuyển hợp lệ + ≥3 chuyển **không** hợp lệ |
| `PW` | Pairwise | ≥3 tham số độc lập, tổ hợp đầy đủ quá lớn | mỗi **cặp** giá trị xuất hiện ≥1 lần |
| `EG` | Error Guessing | luôn luôn | theo taxonomy lỗi bên dưới |
| `CL` | Checklist-based | có UI control (input/dropdown/checkbox/toggle) | theo `checklist_case_theo_loai_control.md` và skill `ui-checklist` |
| `ET` | Exploratory | luôn luôn | charter SBTM, **không phải TC** |

Thứ tự áp dụng: `EP` → `BVA` (bắt buộc chạy sau EP, dựa trên biên của lớp EP) → `DT` → `ST` → `PW` → `EG` → `CL` → `ET`.

Quy trình bao ngoài (phân tích requirement → scope → scenario → test data → ma trận → gap) ở
`test-design-engine.md` — đọc trước file này.

---

## Luật vàng chung

**Không có số thì không có BVA.** Spec ghi "tên không được quá dài", "file dung lượng lớn",
"phản hồi nhanh" → **KHÔNG được tự chọn số**. Ghi vào Chỗ hở của blueprint dạng
`⚠ Qn — thiếu ngưỡng <field>` và đánh dấu nhánh BVA đó là `⚠0`. Bịa ngưỡng là lỗi nặng nhất
của skill này: nó tạo ra TC trông đúng nhưng chấm sai, và không ai phát hiện được.

**Mỗi TC chỉ chứa đúng một giá trị không hợp lệ.** Gộp 3 lỗi vào 1 TC thì lỗi đầu tiên chặn
mất 2 lỗi sau — chạy xong không biết 2 cái kia đúng hay sai. Lớp hợp lệ thì ngược lại: được
gộp nhiều lớp hợp lệ vào 1 TC để tiết kiệm.

**Ưu tiên tầng rẻ nhất.** Boundary của field là thứ chạy qua API rẻ hơn UI hàng chục lần.
Khi feature có API tương ứng, ghi vào TC gợi ý `[api-friendly]` để `run-tc` đẩy xuống lane API.

---

## EP — Equivalence Partitioning

Chia miền giá trị của mỗi field thành các lớp mà **mọi giá trị trong cùng lớp được xử lý giống
nhau**. Test 1 đại diện của lớp = test cả lớp.

Quy trình cho mỗi field:

1. Liệt kê lớp **hợp lệ** (valid): thường 1–3 lớp.
2. Liệt kê lớp **không hợp lệ** (invalid): thường nhiều hơn — sai kiểu, sai định dạng,
   ngoài khoảng, rỗng, trùng, vi phạm nghiệp vụ.
3. Chọn 1 giá trị đại diện **cụ thể** cho mỗi lớp. Không viết "nhập giá trị hợp lệ" —
   phải viết `nguyen.van.a@example.com`.

Ví dụ field `Tuổi` (spec: 18–65):

| Lớp | Loại | Đại diện |
|---|---|---|
| 18 ≤ tuổi ≤ 65 | hợp lệ | `30` |
| tuổi < 18 | không hợp lệ | `17` |
| tuổi > 65 | không hợp lệ | `70` |
| không phải số | không hợp lệ | `abc` |
| bỏ trống | không hợp lệ | `` |
| số âm | không hợp lệ | `-5` |

→ 1 TC cho lớp hợp lệ (gộp được), 5 TC riêng cho 5 lớp không hợp lệ.

---

## BVA — Boundary Value Analysis

Lỗi tập trung ở biên (`>` viết nhầm `>=`). Chạy **sau** EP, lấy biên của các lớp EP.

Dùng **3 điểm mỗi biên**: `biên-1`, `biên`, `biên+1`, cộng 1 giá trị **normal** ở giữa
→ bộ 7 điểm `min−1 · min · min+1 · normal · max−1 · max · max+1` (normal gộp được vào case EP hợp lệ).

Field `Tuổi` (18–65) → `17, 18, 19` và `64, 65, 66`.
Field `Mật khẩu` (8–64 ký tự) → chuỗi dài `7, 8, 9` và `63, 64, 65` ký tự.

Áp cho mọi loại biên, không chỉ số:

| Loại | Biên phải test |
|---|---|
| Độ dài chuỗi | 0 · 1 · min−1/min/min+1 · max−1/max/max+1 · cực lớn (≈10k) |
| Số | như trên |
| Ngày giờ | ngày đầu/cuối kỳ, 23:59:59 → 00:00:00, 29/02 năm nhuận |
| Dung lượng file | 0 byte, đúng ngưỡng, ngưỡng+1 byte |
| Số lượng bản ghi | 0 (empty state), 1, ngưỡng phân trang, ngưỡng+1 |
| Thời gian hết hạn | ngay trước hạn, đúng hạn, ngay sau hạn |
| Số lần thử / retry | lần cuối được phép, lần vượt giới hạn |
| Breakpoint responsive | `bp−1 · bp · bp+1`, số lấy từ spec / design / CSS quan sát được (`responsive-testing.md` §2.H) |

Biên `0` và `empty` hay bị bỏ sót — danh sách rỗng, giỏ hàng 0 món, upload 0 file.

---

## DT — Decision Table

Dùng khi kết quả phụ thuộc **tổ hợp** nhiều điều kiện. Vẽ bảng trước, sinh TC sau.

Ví dụ: cho phép đặt hàng khi (đã đăng nhập) × (còn hàng) × (đủ số dư):

| Rule | Đăng nhập | Còn hàng | Đủ số dư | Kết quả |
|---|---|---|---|---|
| R1 | ✓ | ✓ | ✓ | Đặt hàng thành công |
| R2 | ✓ | ✓ | ✗ | Báo "Số dư không đủ" |
| R3 | ✓ | ✗ | – | Báo "Hết hàng" |
| R4 | ✗ | – | – | Chuyển tới trang đăng nhập |

`–` = không quan trọng (đã bị điều kiện trước chặn) → **không sinh TC cho tổ hợp đã gộp**,
tránh nổ tổ hợp vô ích. 3 điều kiện = 8 tổ hợp lý thuyết nhưng chỉ 4 rule khả thi → 4 TC.

Nếu spec không nói rõ kết quả của một tổ hợp → đó là chỗ hở, ghi `⚠ Qn`, không tự suy ra.

---

## ST — State Transition

Dùng khi đối tượng có vòng đời: đơn hàng, hồ sơ, tài khoản, phiên đăng nhập, ván chơi.

1. Vẽ sơ đồ trạng thái từ spec.
2. Sinh TC cho **mọi chuyển hợp lệ** (mỗi cạnh 1 TC).
3. Sinh TC cho **chuyển không hợp lệ** — đây là chỗ bắt được nhiều bug nhất và hay bị bỏ quên:
   - Lặp lại hành động đã hoàn tất (dùng lại link kích hoạt, huỷ đơn đã huỷ)
   - Nhảy cóc trạng thái (thanh toán đơn chưa xác nhận)
   - Quay lui (mở lại hồ sơ đã đóng)
   - Hết hạn giữa chừng (phiên hết hạn khi đang điền form)

Trình bày trong blueprint dạng: `chờ_kích_hoạt ──► đã_kích_hoạt (link hợp lệ)` và
`đã_kích_hoạt ──► ✗ dùng lại link`.

---

## PW — Pairwise / tổ hợp

Dùng khi có ≥3 tham số **độc lập** (vd role × trình duyệt × loại tài khoản × trạng thái bản ghi)
mà tổ hợp đầy đủ nổ quá lớn, và không có bảng quyết định trong spec. Khác `DT`: DT dùng khi spec
nói rõ kết quả theo từng tổ hợp; PW dùng khi kết quả **không nên** đổi theo tổ hợp nhưng lỗi
thường nằm ở tương tác 2 tham số.

1. Liệt kê tham số + giá trị (đã qua EP, mỗi lớp 1 đại diện).
2. Sinh bộ tổ hợp sao cho **mọi cặp giá trị của 2 tham số bất kỳ** xuất hiện ≥1 lần
   (bảng trực giao hoặc tool như `allpairs`/PICT; ghi rõ công cụ trong blueprint).
3. Thêm tay các tổ hợp **rủi ro cao** mà pairwise có thể bỏ (vd role thấp nhất + bản ghi bị khoá).
4. Ràng buộc không khả thi (giá trị A loại trừ B) phải ghi rõ, không sinh case cho tổ hợp đó.

Ví dụ 4 tham số × 3 giá trị = 81 tổ hợp đầy đủ → ~9–10 case pairwise.

Tổ hợp responsive (viewport × trình duyệt × zoom × hướng màn): xem `responsive-testing.md` §3.2; công cụ `../scripts/responsive-tools.mjs pairwise`.

---

## EG — Error Guessing

Kinh nghiệm, không suy ra từ spec. Duyệt taxonomy dưới, chọn mục **áp dụng được** cho feature
đang xét — không sinh máy móc cả danh sách.

**Tương tác người dùng**
- Bấm nút submit 2 lần liên tiếp (double submit)
- Bấm Back của trình duyệt sau khi submit thành công
- Reload giữa chừng luồng nhiều bước
- Mở 2 tab cùng thao tác trên 1 bản ghi
- Copy-paste vào field (bỏ qua validate onKeyPress)
- Đóng tab giữa chừng rồi quay lại
- Click nhanh liên tục nhiều lần vào action chính (không chỉ 2 lần)

**Dữ liệu**
- Ký tự đặc biệt: `' " \ < > & % _`
- Unicode: tiếng Việt có dấu, emoji, ký tự RTL
- Khoảng trắng đầu/cuối, chỉ toàn khoảng trắng
- Chuỗi rất dài (10k ký tự) vào field không giới hạn
- Số 0, số âm, số thập phân vào field số nguyên
- Rỗng / null (bỏ chọn, xoá giá trị) / thiếu field khi gọi API
- Bản ghi nghiệp vụ ở trạng thái đặc biệt: không tồn tại, trùng, đã xoá, inactive, hết hạn, bị khoá, archived

**Thời gian & môi trường**
- Múi giờ khác server
- Phiên hết hạn giữa thao tác
- Đổi ngôn ngữ giữa chừng

**Đồng thời**
- 2 người sửa cùng bản ghi
- Xoá bản ghi trong khi người khác đang mở nó
- Hết hàng/hết suất trong lúc đang thanh toán
- Dữ liệu cũ (stale): mở form → người khác sửa/xoá → lưu form cũ

**Kết quả một phần**
- Bulk / import có lẫn dòng lỗi: dòng hợp lệ có được lưu không, báo lỗi đúng dòng nào, có rollback không
- Import đợt lớn: xem khung `import-excel.md` (pipeline 5 phần, wave, một-dòng-một-file, bảng quyết định theo trạng thái) — bổ sung EP/BVA/DT, không thay
  (spec im lặng → `PENDING Q&A`)

---

## Không sinh (cấm) — chốt 2026-08-20 sau review Module 07 Billing

QA chỉ thao tác được trên UI/API thật của site thật — không có quyền chỉnh code, không throttle
mạng đáng tin cậy, không gọi thẳng hàm nội bộ, không tự tạo lỗi backend theo ý muốn. Case nào chỉ
chạy được nếu có người khác (Dev) can thiệp riêng, hoặc chỉ "chạy" được trên giấy chứ không ai
click được — **không sinh**, kể cả khi ý tưởng kiểm tra đúng và có giá trị:

| Loại bị cấm | Ví dụ SAI (đã gặp thật) | Vì sao cấm |
|---|---|---|
| Gọi thẳng API/hàm nội bộ, bỏ qua UI | "Gọi UC15 với currentSum=X, totalRaw=Y" | QA không có cách click ra được, dù số liệu đúng |
| Cần Dev dựng riêng 1 lỗi backend | "Giả lập giao dịch Module 08 thất bại", "giả lập đụng độ cấp số 3 lần liên tiếp" | Không tái hiện được bằng thao tác/dữ liệu thật trên UI |
| Đo performance / hiệu năng | "Response phải < 2s", "chịu tải 1000 request" | Không có công cụ đo, không phải phạm vi test case thủ công |
| Mô phỏng mất mạng / mạng chậm | "Ngắt mạng giữa lúc submit", "mạng chậm — bấm nút trước khi trang load xong" | QA không có cách throttle mạng đáng tin cậy trong môi trường test thật |
| Giả lập lỗi hệ thống chung chung | "Giả lập server down", "giả lập lỗi 500/timeout", "giả lập PDF dựng lỗi" (khi không có cách gây lỗi đó bằng dữ liệu thật) | Không phải điều kiện QA tự tạo ra được |

**Cách xử lý khi ý tưởng kiểm tra vẫn đáng giá nhưng rơi vào nhóm trên:**
1. Tìm cách tái hiện qua **dữ liệu/thao tác thật** thay vì mock (vd: PDF lỗi vì Unicode/chuỗi cực
   dài → dùng dữ liệu đó thật, không "giả lập lỗi dựng PDF").
2. Nếu tìm được cách tái hiện thật → viết lại theo hướng đó (không còn là case bị cấm).
3. Nếu không tìm được → **bỏ hẳn case**, không giữ lại dưới dạng "cần môi trường đặc biệt" hay
   "cần Dev phối hợp". Không đưa vào blueprint, không đưa vào Chỗ hở (đây không phải chỗ hở đặc
   tả, mà là phạm vi ngoài khả năng thực thi của QA thủ công).

---

## CL — Checklist-based

Khi spec có UI control:
- Sinh case theo `references/checklist_case_theo_loai_control.md`: lấy đúng mục của control, giữ nguyên toàn bộ case (xem mục «Checklist case theo loại control» ở `SKILL.md`).
- Gọi skill `ui-checklist` để duyệt behavior spec còn thiếu. Kết quả tách làm 2:
  - Mục spec **đã định nghĩa rõ** → sinh TC.
  - Mục **thiếu / mơ hồ** → đẩy vào Chỗ hở của blueprint, không sinh TC đoán.

---

## ET — Exploratory (SBTM)

Không sinh TC. Sinh **charter** — một phiên thăm dò có mục tiêu và giới hạn thời gian.
Mỗi feature tối thiểu 1 charter, mỗi UC phức tạp 1 charter.

Định dạng charter:

```
CHARTER ET-01
  Khám phá:      <khu vực / chức năng>
  Bằng:          <tài khoản, dữ liệu, công cụ, kỹ thuật sẽ dùng>
  Để phát hiện:  <loại rủi ro cụ thể muốn soi>
  Timebox:       45 phút
  Không đụng:    <vùng cấm — dữ liệu thật, chức năng gửi mail, thanh toán>
```

Ví dụ:

```
CHARTER ET-01
  Khám phá:      luồng đăng ký bằng email
  Bằng:          2 tài khoản chưa kích hoạt + hộp thư tạm + DevTools network
  Để phát hiện:  rò rỉ thông tin cho biết email nào đã tồn tại, và
                 các đường tắt bỏ qua bước xác thực
  Timebox:       45 phút
  Không đụng:    email của người dùng thật
```

Sản phẩm của phiên là **session sheet**, không phải PASS/FAIL:

```
### Session ET-01 — <ngày>, <thời lượng thực tế>
Đã đi qua:   <mô tả ngắn những gì đã thử>
BUG:         <lỗi tìm được — mỗi lỗi 1 dòng, có bước tái hiện>
ISSUE:       <vấn đề cản trở phiên: môi trường, dữ liệu, quyền>
QUESTION:    <câu hỏi cho PO/BA — đẩy sang sổ câu hỏi>
TC ĐỀ XUẤT:  <phát hiện đáng giá nên chuyển thành TC chính thức>
Charter tiếp: <hướng đáng đào sâu tiếp>
```

Charter ET **không thay thế** TC có cấu trúc. Nó bù cho chỗ EP/BVA/DT/ST không với tới:
tương tác ngoài kịch bản, cảm nhận luồng, phát hiện thứ không ai nghĩ tới lúc viết spec.

---

## GRID — Vệ sinh màn hình danh sách / lưới (BẮT BUỘC mỗi màn list)

> Chốt 2026-09-03 sau phản hồi QA: suite OTD-M07 + Academy-M07 chỉ có case cột/search/filter
> **rải rác** ở những màn spec tình cờ mô tả; nhiều màn list không màn nào kiểm "Column Manager
> có đúng những field nào", "cột nào search/filter được". Khách của Academy đã log hàng loạt
> bug thiếu ở màn dạng grid. Đây là lỗ hổng **hệ thống**, không phải thiếu một UC.
>
> Bổ sung 2026-09-04 (QA dạy thêm sau khi chạy batch 1): thêm GRID-D/E/F/G — search hygiene
> (khoảng trắng đầu/cuối, gõ từng ký tự vs paste, copy-paste, hoa-thường, ký tự đặc biệt),
> filter tổ hợp (AND/OR + operator theo loại cột), rows-per-page (25/50/100/All), Print mở
> đúng spec + Export tải file thật + **cả hai phải theo filter đang áp**. QA: "để lần sau
> không phải check nữa" — tức các loại case này từ nay **mặc định có mỗi màn list**, không đợi
> QA nhắc.

**Kích hoạt:** mọi màn hiển thị bản ghi dạng bảng có ≥1 trong: nút "Columns"/Column Manager,
ô search, filter theo cột (inline hoặc Advanced Filter), sort cột, phân trang. Kể cả bảng
"chỉ đọc" (dữ liệu từ module khác) — vẫn có cột/sort/filter cần kiểm.

**Sản phẩm: GRID-A/B/C BẮT BUỘC mỗi màn list; GRID-D/E/F/G thêm cho màn CÓ tính năng tương ứng**
(D nếu có ô search; E nếu có panel/dropdown filter; F nếu có phân trang; G nếu có nút
Print/Export/Report). Không dedupe danh sách cột/filter/sort xuống 1 đại diện chung — mỗi grid
khác nhau. Tag kỹ thuật: `CL` + `EP` cho toán tử filter, `BVA` cho số bản ghi + độ dài chuỗi
search.

**Rút gọn khi cùng framework:** nếu N màn dùng CHUNG một component grid (vd toàn bộ MUI DataGrid,
hoặc toàn bộ bảng custom của 1 sản phẩm), test GRID-D/E/F **đầy đủ trên 1 màn đại diện** rồi các
màn còn lại ghi "platform parity — xem <case đại diện>" + xác nhận nhẹ (search lọc được, filter
panel mở được, bộ page-size đúng). GRID-A (tập cột), GRID-G (Print/Export) vẫn phải chạy riêng
từng màn vì dữ liệu/nút khác nhau. (Bài học M07: Academy 12 màn MUI → chỉ cần chạy full D/E/F 1
lần; OTD bảng custom hành vi khác hẳn Academy nên phải test riêng cho OTD.)

### GRID-A — Column Manager / tập cột

Một case, nhiều bước quan sát (an toàn gộp vì thuần `CL`, không nhánh invalid):

1. Mở panel "Columns"/Column Manager → **liệt kê từng field panel hiển thị**, đối chiếu
   1-1 với danh sách cột trong spec (mục/bảng nào của FSD). Dư field → ghi finding; thiếu
   field spec yêu cầu → ghi finding.
2. Bộ cột **hiển thị mặc định** (trước khi đụng gì) khớp danh sách mặc định trong spec.
3. Ẩn 1 cột đang hiện → cột rời khỏi grid; hiện lại 1 cột đang ẩn → cột xuất hiện đúng vị trí.
4. Đổi thứ tự cột (kéo-thả / nút move) → header grid phản ánh thứ tự mới.
5. Nút **"RESET"** → tập cột + thứ tự về đúng mặc định.
6. (nếu spec có) cấu hình cột **được nhớ** sau reload / theo user.

⚠ **Spec không liệt kê đủ danh sách cột của màn này** → KHÔNG bịa danh sách. Ghi bước 1 dạng
"đối chiếu với danh sách cột tại <section> — spec chưa liệt kê đầy đủ" + thêm `⚠ Qn` vào Chỗ hở
+ đánh dấu nhánh `⚠0`. Case vẫn chạy được phần ẩn/hiện/reset.

### GRID-B — Search & filter theo cột

1. **Ô search toàn cục**: xác định màn CÓ hay KHÔNG (một số spec ghi rõ "không có ô tìm kiếm
   tự do" — phải verify KHÔNG có). Nếu có: nhập từ khoá khớp → chỉ còn dòng khớp; xoá →
   danh sách đầy lại. Debounce / min-ký-tự **chỉ test 1 lần đại diện toàn suite** (dedupe như
   cũ) — màn khác chỉ ghi "hành vi search debounce: xem <case đại diện>".
2. **Filter theo cột** (inline column filter / Advanced Filter): **liệt kê từng cột filter
   được** theo spec. Với mỗi cột: chọn/nhập 1 giá trị → grid chỉ còn dòng khớp; bỏ filter →
   đầy lại.
3. **Toán tử theo loại cột** (`EP`): text = Contains / Equals / Starts with; số & ngày =
   Equals / `>` / `<` / Between; enum = Is / Is not. Test 1 đại diện mỗi nhóm toán tử xuất hiện.
4. **Kết hợp ≥2 filter cột** → kết quả là **giao (AND)**; nếu có Logic Operator "And/Or" thì
   test cả 2.
5. Filter + số liệu tổng (nếu màn có dòng "Total in view" / KPI) → tổng **tính lại theo dòng
   đang lọc** (trừ khi spec nói tổng luôn tính toàn bộ — bắt đúng theo spec, đây là chỗ hay có bug).
6. **Rời màn rồi quay lại** (R-97): lọc / search ở màn A, sang màn khác B, về A → bộ lọc và ô
   tìm về mặc định ban đầu, danh sách chưa lọc. Spec màn ghi giữ lọc thì theo spec.

⚠ Spec không liệt kê cột nào filter được → ghi `⚠ Qn`, không đoán. Vẫn test ô search + 1 cột
filter nếu quan sát được trên mockup.

### GRID-C — Sort · phân trang · empty-state

1. **Sort mặc định**: màn mới mở sort theo cột nào, chiều nào (khớp spec).
2. **Sort từng cột sortable** (`CL`): click header → asc → desc → (nếu có) bỏ sort; icon chiều
   sort hiển thị đúng. Liệt kê cột nào sortable theo spec; cột không sortable click không đổi.
   **Bắt buộc kiểm thứ tự thật xuyên trang** (so giá trị cuối trang 1 với đầu trang 2, đặc biệt
   với ngày đăng/số tiền/mới nhất–cũ nhất) — không chỉ bấm icon rồi kết luận PASS.
3. **Phân trang** (`BVA` số bản ghi): tuỳ chọn "Rows per page"; chuyển trang tiến/lùi; nhãn
   "1–N of M" đúng; trang cuối lẻ dòng; ngưỡng phân trang & ngưỡng+1.
4. **Empty-state**: filter ra 0 dòng → hiện thông báo rỗng. **Câu chữ chính xác của thông báo
   rỗng test 1 lần đại diện toàn suite** (dedupe); màn khác chỉ assert "có thông báo rỗng, grid
   không hiện dòng ma".
5. (nếu có) **Export / Print theo filter**: file xuất chứa **đúng** các dòng đang lọc, không
   phải toàn bộ (chỗ này ở OTD-M07 + Academy-M07 đều có bug thật — SHL_21, STR_05, BI-export).

### GRID-D — Search hygiene (màn có ô search: toàn cục hoặc quick-filter)

Một case/màn có ô search. `<KEY>` = 1 giá trị đã biết chắc có trên grid.

1. **Gõ từng ký tự** (không paste), chờ debounce mỗi ký tự → grid thu hẹp dần đúng theo tiền tố.
2. **Paste full 1 lần** (Ctrl+V) → kết quả **giống hệt** gõ từng ký tự (không lệch).
3. **Khoảng trắng đầu/cuối**: `"  <KEY>  "` → grid có **TRIM** (ra đúng `<KEY>`) hay không (ra 0)
   — ghi rõ. Không trim → `⚠ Qn` (người dùng hay paste dính khoảng trắng).
4. **Chỉ khoảng trắng** `"   "` → grid coi như **rỗng** (hiện tổng M), không lọc ra 0.
5. **Copy-paste từ ô grid**: bôi đen/double-click 1 ô có `<KEY>`, Ctrl+C, Ctrl+V vào ô search →
   lọc đúng dòng đó.
6. **Hoa-thường**: gõ `<KEY>` viết HOA (gốc thường / ngược lại) → **case-insensitive**, cùng kết quả.
7. **Ký tự đặc biệt** `< > & ' " %` → grid **không lỗi JS/500/crash**, ra 0 + empty-state đúng
   câu chữ của màn.
8. **Phạm vi search** (`EP`): đối chiếu spec — search bắt những field nào (invoice#, case#,
   client code, client name…). Gõ 1 giá trị của từng field spec nêu → kiểm bắt được. Field spec
   nói có mà impl không bắt → ghi finding (bài học M07: OTD "CL-1374" client code không lọc).

Hành vi platform (trim / debounce / case-insensitive) test full 1 màn đại diện, các màn cùng
framework ghi "= <case đại diện>" + xác nhận nhẹ.

### GRID-E — Filter tổ hợp (màn có panel filter / dropdown filter / inline column filter)

1. **1 điều kiện** cột A → lọc đúng, đọc "1–N of M" (N1).
2. **≥2 điều kiện** (cột A + cột B) — **AND** → kết quả là **GIAO** (N2 ≤ N1); loại đúng dòng
   không thoả cả 2. Không có bug "filter sau ghi đè filter trước" / "filter không tác dụng".
3. **OR** (nếu framework có Logic Operator) → **HỢP** (N3 ≥ N1 và ≥ N2). Framework KHÔNG có Or
   (vd bảng custom OTD chỉ AND) → ghi rõ "chỉ AND" (không phải bug, là giới hạn thiết kế).
4. **Operator theo loại cột** (`EP`): text = contains / equals / starts with / ends with /
   is empty / is not empty / is any of; số = `=` `!=` `>` `>=` `<` `<=`; ngày = is / before /
   after / on or before / on or after; enum = is / is not / is any of. Test 1 đại diện mỗi
   nhóm operator xuất hiện; `equals` phải khác `contains` (chính xác vs chứa).
5. **Xoá filter** ("Remove all" / "Reset filters" / bỏ tay từng cái) → grid + nhãn "1–N of M"
   về tổng đầy đủ.
6. **Filter ↔ số liệu tổng**: dòng "Total in view" / "Showing N of M" tính lại theo tập lọc;
   KPI mà spec ghi "tính TOÀN dữ liệu" (vd 4 thẻ KPI Invoice List) **không** đổi — ghi rõ từng cái.

### GRID-F — Rows per page (màn có phân trang)

1. Ghi **mức mặc định** thực tế + đối chiếu spec (vd §5.4 CBR-PAG-01: mặc định 50). Sai mặc
   định → 🔴 lệch, ghi rõ (bài học M07: OTD prototype để mặc định 10).
2. Mở bộ chọn → ghi **các mức có sẵn**; đối chiếu spec (§5.4: 20/50/100). Academy MUI: 25/50/
   100/All rows — khác OTD. Thiếu mức / thừa mức / thiếu "All" → ghi finding.
3. Chọn từng mức (25 / 50 / 100 / All…): đếm dòng render tối đa/trang = mức đã chọn (hoặc =
   tổng nếu tổng nhỏ hơn); nhãn "a–b of M" đúng (`b−a+1` ≤ pageSize); Next/Prev + số trang đúng;
   URL `?page=N` cập nhật (nếu spec có).
4. **"All rows"** (nếu có) → render toàn bộ M, nhãn "1–M of M", hết điều hướng trang. Không có
   "All" → ghi nhận.
5. **Trang cuối**: số dòng render = `M mod pageSize` (phần lẻ), không dòng trống/ma.
6. Đổi filter/search khi đang ở trang > 1 → **tự về trang 1**.

### GRID-G — Print / Export (màn có nút Print / Export / Report / Download)

1. Liệt kê **mọi** nút Print/Export/Report/Download/Statement trên toolbar/header màn.
2. **Từng nút Print/Report**: click → mở đúng **loại** theo spec (ReportParamDialog hỏi
   Period/As-of date → ReportPreviewDialog; hay tải PDF ngay; hay mở tab in). Tiêu đề + tham số
   + scope + footer đúng. Spec không mô tả cụ thể màn → ghi hành vi thực tế + `⚠ Qn`.
3. **Export**: click → (nếu có menu) chọn scope/format → **xác nhận FILE TẢI XUỐNG thật** (không
   chỉ toast). Mở file: đúng định dạng, header = tên cột, số dòng = tổng khi không filter.
4. 🔴 **Theo filter**: đặt 1 filter/search còn K dòng → Export/Print lại → file chứa **đúng K
   dòng** đang hiển thị, KHÔNG phải toàn bộ M, KHÔNG phải chỉ trang hiện tại. (Bug đã gặp M07:
   SHL_21/STR_05 xuất TOÀN BỘ bất kể filter; OTD BI_309 Export xuất chỉ TRANG hiện tại = 50 dù
   tổng 102. Cả 2 kiểu đều sai spec "xuất đúng tập đang lọc".)
5. Menu Export có tuỳ chọn "Filtered rows" nhưng **mặc định "All rows"** (Academy MUI) → PASS
   nhưng ghi đề xuất: mặc định nên theo filter đang áp.
6. Tập > ngưỡng export (vd 10.000 dòng) → chặn + message cảnh báo (MSG_BI_W02) + nút
   "Export anyway".

### Dedupe — cái gì KHÔNG lặp mỗi màn

| Vẫn per-màn (tập dữ liệu riêng) | Chỉ 1 đại diện toàn suite / 1 màn đại diện mỗi framework |
|---|---|
| Danh sách field Column Manager (GRID-A) | Câu chữ chính xác thông báo empty-state |
| Cột nào search / filter được + mỗi cột lọc đúng (GRID-B) | Hành vi debounce / min-ký-tự của ô search |
| Cột nào sortable + sort mặc định (GRID-C) | Kiểu tương tác kéo-thả reorder (cơ chế, không phải kết quả) |
| Nhãn phân trang "1–N of M", tổng M mỗi màn (GRID-C/F) | A11y bàn phím của grid (1 charter ET chung) |
| Nút Print/Export của màn + xuất theo filter (GRID-G) | **GRID-D search hygiene** (trim / paste vs gõ / hoa-thường / ký tự đặc biệt) — 1 màn/framework |
| Mức mặc định + bộ mức page-size nếu khác nhau giữa màn | **GRID-E** cơ chế AND/OR + operator theo loại cột — 1 màn/framework |
| | **GRID-F** hành vi chọn mức page-size + trang cuối — 1 màn/framework |

---

## CROSS — Dữ liệu tự chảy vào từ màn/module khác (auto-fill · auto-sync · auto-hold · auto-create · cascade)

> Chốt 2026-09-04 sau phản hồi QA trên MS07 Academy: suite phủ tốt CRUD/field/trạng thái
> *bên trong từng màn*, nhưng thiếu gần hết nhóm "dữ liệu do màn/module khác sinh ra hoặc thay
> đổi rồi tự đổ vào màn đang test". Đây là lỗ hổng **hệ thống** — nguồn của case nằm ở mục
> **"6. Cross-Module Dependencies"** + các dòng "auto-fill / auto-sync / Sync Source / auto
> hold / computed from" trong Business Rules, KHÔNG nằm trong phần Features của màn.

**Kích hoạt:** với MỖI màn, quét FSD 2 chỗ — (a) bảng "6. Cross-Module Dependencies" của module
đó, (b) mọi dòng Business Rules/field-table có chữ *auto-fill, auto-sync, auto-create, auto
hold/unhold, auto tick, Sync Source, computed from, inherited from, propagat, cascade, triggers*.
Mỗi mũi tên "module khác → màn này" = tối thiểu 1 case. Bảng "chỉ đọc" (read-only, dữ liệu từ
module khác) vẫn phải kiểm chiều dữ liệu đổ vào.

**Sản phẩm — 5 loại case, sinh khi FSD có mô tả tương ứng:**

### CROSS-A — Auto-CREATE (bản ghi tự sinh ở màn này khi tạo ở màn khác)
Dấu hiệu FSD: *"records are auto-created when …", "Auto-synced from … (no manual create)", "Sync Source"*.
1. Thực hiện hành động nguồn ở module khác (tạo weld ở Welder Log; tạo item ở Material Item Log…).
2. Về màn đích → **đúng số dòng** tự xuất hiện (1 weld → 1 dòng; hoặc "1 weld nhiều ARC").
3. Field computed/joined lấy **đúng giá trị nguồn** (liệt kê theo bảng FSD: 34 computed / 12 joined…).
4. Field do màn đích sở hữu ở trạng thái **rỗng/mặc định** đúng spec.
5. Xác nhận **KHÔNG có action Create thủ công** trên màn đích (nếu spec nói vậy).
6. Sửa lại giá trị ở nguồn → dòng ở màn đích cập nhật theo (nếu spec nói source of truth).

### CROSS-B — Auto-FILL (field trên form/màn này tự điền từ dữ liệu module khác)
Dấu hiệu: *"auto-fill from X based on Y", "Auto-Fill from Matrix", "populated from … and cannot be edited"*.
1. Chuẩn bị dữ liệu nguồn khớp khoá liên kết (Control No, cặp Project+Load No, bộ khoá composite…).
2. Mở form đích → field **tự điền đúng giá trị** nguồn.
3. Field auto-fill ở trạng thái **read-only** (nếu spec nói) — không sửa tay được.
4. Đổi giá trị nguồn → field auto-fill đổi theo.
5. Nguồn rỗng / không khớp khoá → field để trống (không lỗi), hoặc đúng fallback spec mô tả
   (vd "lấy giá trị đến trước giữa A và B").

### CROSS-C — Auto-SYNC 2 chiều / 1 chiều (sửa bên A → bên B đổi theo, read-only bên nhận)
Dấu hiệu: *"bi-directional sync", "changes sync to the other", "auto-sync: X → Y", BR "…read-only… synced from…"*.
1. Sửa field ở phía A → phía B cập nhật đúng field ánh xạ (theo bảng ánh xạ FSD).
2. (nếu 2 chiều) Sửa ở phía B → phía A cập nhật.
3. Field nhận sync ở phía đối diện là **read-only**.
4. Kiểm **cả 2 view** nếu 1 màn hiển thị ở nhiều module (vd Spool Tracker ở Production/QA-QC/Shipping).
5. Bắt mâu thuẫn: field vừa "editable theo bảng cột" vừa "auto-sync read-only" → ghi finding + `⚠ Qn`.

### CROSS-D — Auto-HOLD / auto-tick (điều kiện thượng nguồn đổi → màn này tự hold/tick)
Dấu hiệu: *"OSnD Open triggers auto-hold on Spool", "auto ticked/unticked", "Auto hold/unhold of ISOs and Spools", "– Ask for hold first"*.
1. Đặt điều kiện nguồn = trigger (OSnD → Open; Material Short Qty > 0; RFI → Open).
2. Màn đích: bản ghi liên quan **tự chuyển Hold** / checkbox **tự tick** — đúng dòng, đúng cột.
3. Gỡ điều kiện (OSnD đóng; Qty = 0; RFI → Closed) → **tự unhold / tự bỏ tick**.
4. Quan sát có **prompt xác nhận** trước khi auto-hold không (FSD chú thích tay "Ask for hold
   first (Yes/No)" — chưa chốt) → ghi `⚠ Qn` cho BA.
5. Trong lúc bị auto-hold: các action bị chặn đúng như hold thủ công.

### CROSS-E — Cascade theo trạng thái cha (Project Completed/Cancelled → ẩn downline mọi màn)
Dấu hiệu: quy tắc "khi Project = Completed/Cancelled thì downline records ẩn khỏi user; về
Active thì hiện lại; Project Tab luôn hiện tất cả" (áp cho MỌI module con).
1. Set Project P = Completed → đăng nhập **user thường** (không Admin): dòng của P **biến mất**
   khỏi list của TỪNG màn downline (ISO, Spool, Weld, NDE Log, các Lot, ARC, Items/NDE, Shipping Log…).
2. Admin vẫn thấy/sửa được (nếu spec cho phép).
3. Set P về Active → downline **hiện lại đầy đủ**, không mất dữ liệu.
4. Set P = Cancelled → hành vi tương tự Completed.
5. Màn Project/Project Tab **luôn hiển thị** P ở mọi trạng thái.
1 case, nhiều bước quan sát trải nhiều màn — tag `ST` (chuyển trạng thái cha) + `CL`.

### CROSS-F — Cross-Screen Consistency / Parity (nhất quán giữa các màn/khối dùng chung)
Áp dụng cho cổng thông tin / hệ thống có cùng một dữ liệu, công cụ tìm kiếm hoặc cấu hình hiển thị
ở nhiều màn khác nhau:
1. **Tìm kiếm toàn cục vs cục bộ**: cùng 1 từ khoá có thật → kết quả ở ô tìm kiếm chung (`/tim-kiem`)
   phải trả về dữ liệu khớp (không trống trong khi tìm kiếm trong trang con trả về kết quả).
2. **Số liệu tổng hợp giữa các trang liên quan**: KPI/tổng số lượt/tổng tiền hiển thị ở trang A
   (vd Bảng vàng) phải khớp hoặc có giải thích trạng thái rõ ràng khi đối chiếu trang B (vd Công khai thu – chi).
3. **Định dạng số / tiền tệ / ngày tháng**: thống nhất cùng một chuẩn giữa trang chủ, trang danh sách
   và trang chi tiết (vd `20.800` vs `20800`; `VNĐ` vs `đ`).
4. **Cấu hình & UI dùng chung**: bộ nút gợi ý (vd mức tiền gợi ý), tiêu đề, nội dung widget dùng chung
   giữa trang chủ và trang con phải đồng bộ, không lặp tiêu đề trên cùng một trang.

**Tag kỹ thuật:** `ST` (trigger đổi trạng thái) + `DT` (bảng điều kiện khớp khoá) + `CL` (đối chiếu bảng ánh xạ field).

⚠ FSD mô tả auto-behavior mập mờ ("please remove from Auto-Fill", rule bị gạch ngang, "Ask for
hold first" chưa chốt) → vẫn sinh case nhưng đánh `⚠ Qn` + kỳ vọng ghi "quan sát hành vi thực tế".

---

## RESPONSIVE — Viewport, thiết bị, zoom, hướng màn hình

Dùng các tag có sẵn, không thêm tag mới. Chi tiết ở `responsive-testing.md`.
Đặt viewport bằng DevTools, đổi zoom trình duyệt hay OS scaling là thao tác QA tự làm được, không thuộc nhóm «giả lập» bị cấm.

---

## Chống lạm dụng

Các lỗi hay gặp khi máy sinh TC theo kỹ thuật — kiểm lại trước khi xuất blueprint:

| Lỗi | Dấu hiệu | Sửa |
|---|---|---|
| Nổ tổ hợp | 200 TC cho 1 form 5 field | DT chỉ lấy rule khả thi; EP gộp lớp hợp lệ |
| Bịa ngưỡng | TC BVA có số mà spec không có | Đổi thành `⚠ Qn`, xoá TC |
| Gộp lỗi | 1 TC có 3 field sai cùng lúc | Tách thành 3 TC |
| TC trùng nhau | EP và BVA sinh cùng một giá trị | BVA giữ, EP bỏ giá trị đó |
| Đại diện mơ hồ | "nhập email không hợp lệ" | Ghi giá trị thật: `abc@` |
| Kỹ thuật hình thức | gắn tag `ST` nhưng feature không có trạng thái | Bỏ nhánh đó khỏi blueprint |
| Một khuôn cho mọi requirement | mọi feature đều EP+BVA+EG y hệt | Chọn kỹ thuật theo đặc điểm requirement (`test-design-engine.md` §4) |
| Nổ tổ hợp không pairwise | ≥3 tham số độc lập, sinh full tích Đề-các | Dùng `PW` + thêm tay tổ hợp rủi ro cao |
| Test field riêng lẻ | không có case A hợp lệ + B sai, Role × Status | Thêm case chéo điều kiện (`test-design-engine.md` §7) |
| Thiếu data nghiệp vụ đặc biệt | không có case bản ghi đã xoá / inactive / hết hạn / khoá | Xét bảng Test Data §6, sinh các lớp áp dụng được |
| Thiếu vệ sinh grid | màn list không có case GRID-A/B/C | Thêm đủ 3 case/màn (xem "## GRID"); danh sách cột/filter lấy từ spec, thiếu thì `⚠ Qn` |
| Bịa danh sách cột | GRID-A liệt cột mà spec không nêu | Ghi "đối chiếu <section>, spec chưa đủ" + `⚠ Qn`, không liệt cột đoán |
| Thiếu search hygiene | màn có ô search không có GRID-D | Thêm GRID-D (space đầu/cuối, gõ vs paste, copy, hoa-thường, ký tự đặc biệt, phạm vi field) |
| Thiếu filter combo | màn có filter không có GRID-E | Thêm GRID-E (1/AND/OR + operator theo loại cột + Remove all + filter↔tổng) |
| Thiếu rows-per-page | màn có phân trang không có GRID-F | Thêm GRID-F (từng mức 25/50/100/All + mặc định đúng spec + trang cuối) |
| Thiếu Print/Export | màn có nút Print/Export/Report không có GRID-G | Thêm GRID-G (mở đúng dialog + tải file thật + **theo filter đang áp**) |
| Nổ tổ hợp responsive | Mỗi viewport × trình duyệt × zoom một case | Gộp viewport cùng hành vi thành case nhiều bước, dùng `PW` (`responsive-testing.md` §3.2) |
| Thiếu cross-module | màn nhận dữ liệu auto từ module khác nhưng không có case CROSS-A..E | Quét FSD "6. Cross-Module Dependencies" + dòng auto-fill/auto-sync/auto-hold/Sync Source; mỗi mũi tên "module khác → màn này" ≥ 1 case (xem "## CROSS") |
