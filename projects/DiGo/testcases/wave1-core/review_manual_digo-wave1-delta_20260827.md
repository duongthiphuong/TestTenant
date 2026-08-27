# Jordan review — DiGo Wave 1 · DELTA 2026-08-27 (D-19 + UI probe)

## Review Summary — Manual TC

- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/DiGo/testcases/wave1-core/gen_testcase_digo_wave1.js`
  (đối chiếu: `.draft_digo_wave1.json` — đã regen, `count: 72`)
- Phạm vi: **CHỈ 3 TC** — `DIGO_W1_08` (sửa `expectedResult`), `DIGO_W1_70`, `DIGO_W1_71` (mới).
  69 TC còn lại đã review 2026-08-22 (`JORDAN-REVIEW_digo-wave1_20260822.md`) — **không review lại**.
- Nguồn đối chiếu: `decisions.md` D-19…D-22 (+ D-12 bản cập nhật 2026-08-27) ·
  `UI-PROBE_20260827.md` · `blueprint_digo-wave1_20260822.md` §UC-03 · `pending/README.md`
- Total TCs (trong phạm vi): **3**   | Date: 2026-08-27

| Metric | Số lượng |
|--------|---------|
| TC đạt (không cần sửa) | 0 |
| TC có vấn đề | 3 |
| 🔴 Critical | 2 |
| 🟡 Major | 12 |
| 🟢 Minor | 10 |
| Missing TC | 4 (`#21`–`#24`) |
| Duplicated TC | 0 |

> Tổng phát hiện: **`#1`…`#24`**, một dãy liên tục cho cả báo cáo (gồm cả Missing, lệch Blueprint,
> Weak Assertion). `#17`–`#20` là lệch **tài liệu đi kèm delta**, không phải lỗi trong TC — vẫn đánh
> số để QA chọn được.

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 6/10 | Tag `[ST]` gắn đúng cho cả hai case mới (từ chối / thu hồi đều là chuyển trạng thái thật). Nhưng ma trận phủ blueprint không cập nhật (`#16`), và hai khẳng định trong expected không truy được về D-19 hay probe (`#12`, một phần `#7`). |
| **Coverage** (độ phủ requirement) | 5/10 | D-19 có **4 kết luận**; delta chỉ phủ 1,5: «thôn từ chối» ✓ · «sửa + thu hồi» ✓ nhưng **thiếu vế «gửi lại»** (`#10`) · «quá hạn = note, không đổi trạng thái» **không TC nào chạm** (`#21`) · «xã xác nhận hoàn thành đóng luồng» đã có sẵn ở W1_11. |
| **Clarity** (độ rõ ràng) | 7/10 | Câu chữ rõ, tiếng Việt có dấu đầy đủ, phân biệt được nguồn D-19 vs probe. Trừ điểm ở W1_71 bước 1/bước 5 gộp nhiều hành động (`#14`, `#15`). |
| **Completeness** (đầy đủ thông tin) | 6/10 | Prerequisite khai `depBlocked` đúng chuẩn bộ TC. Thiếu: thứ tự chạy của W1_70 (`#5`), dữ liệu cụ thể cho W1_71 bước 1 (`#14`), nhánh kiểm phía thôn sau thu hồi (`#13`). |
| **Effectiveness** (khả năng bắt bug) | 5/10 | W1_08 sau khi sửa **không còn mệnh đề nào Fail được** (`#1`). W1_70 có luật Fail sai hướng — sẽ log bug oan cho chức năng có thể chưa build (`#6`). W1_71 bỏ đúng phép đo giá trị nhất của «thu hồi»: phía thôn còn thấy nữa không (`#13`). |
| **Independence** (độc lập giữa các TC) | 4/10 | W1_70 dùng chung nhiệm vụ W1_08 mà không khai thứ tự chạy → phá tiền đề 6 case khác (`#5`, Critical). W1_71 tạo nhiệm vụ trùng tiền tố tiêu đề với W1_08 → W1_12/W1_39/W1_40 có thể bắt nhầm bản ghi (`#14`). |
| **Overall Quality** | **6/10** | Delta trung thực về nguồn (tách rõ «đã probe» vs «suy từ lời BA») — đúng tinh thần `K-01`, và đó là điểm mạnh thật. Nhưng còn 2 Critical chặn: một phá dây phụ thuộc, một bỏ sót đúng nửa quyết định D-19 đã sinh ra case. |

---

## Chi tiết từng TC có vấn đề

### #1 · DIGO_W1_08 — [Web] Xã giao nhiệm vụ tới đúng 2 thôn (thôn_A + thôn_B)

**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:**
- Dòng `4. Nhiệm vụ được tạo/gửi thành công theo UI.` dùng đúng từ bị cấm ở checklist
  («thành công») — không nói rõ **thấy gì** thì gọi là thành công.
- Khối trạng thái mới thêm tự vô hiệu hoá chính nó: vừa nêu `"Đã phát hành"` / `"Chưa nhận"`, vừa kết
  bằng *«nhãn có thể lệch nếu build đổi, không copy mù theo tham chiếu này»* — không kèm luật chấm.
  Kết quả: tester đọc xong **không có mệnh đề nào chấm Failed được**. Trong khi đây là hai nhãn đã
  **probe trên chính build đang test** (`UI-PROBE_20260827.md`, tenant xã Hữu Lễ) — tức là bằng chứng
  dùng được, không phải suy đoán.
- Không assert **số thôn nhận** (case tên là «đúng 2 thôn» nhưng expected không đếm dòng thôn nào).

**Đề xuất:** thay toàn bộ `expectedResult` của W1_08 bằng (đánh lại số bước theo `#2` nếu QA duyệt `#2`):

```
5. Nhiệm vụ QA-AUTOTEST xuất hiện trong danh sách phía xã với ĐỦ 2 thôn nhận đã chọn (đếm đúng 2 dòng thôn).
Trạng thái phía xã = «Đã phát hành»; mỗi dòng thôn = «Chưa nhận» (nhãn đã xác nhận bằng UI probe 2026-08-27 trên CHÍNH build này — xem UI-PROBE_20260827.md).
- Nhãn khác chữ nhưng cùng nghĩa (vd «Đã gửi») → Passed + ghi biến thể vào nhật ký, KHÔNG Fail oan.
- Không đọc được trạng thái nào, hoặc thôn hiện «Đã nhận» khi chưa ai bấm nhận, hoặc thiếu/thừa dòng thôn = Failed.
6. Nhật ký có: ID/tiêu đề + tên nguyên văn 2 thôn + nhãn trạng thái thật quan sát được, để W1_09/12/39/70/71 đối chiếu.
★ Ghi ID/tiêu đề vào nhật ký cleanup; xoá ở W1_40, verify ở W1_41.
```

### #2 · DIGO_W1_08 — Steps không khớp UI thật vừa probe

**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** steps ghi `4. Chọn thôn_A và thôn_B · hạn · gửi` — ba hành động trong một step, và động
từ **«gửi»** không tồn tại trên build: probe ghi rõ màn tạo nhiệm vụ là **wizard 4 bước**, hành động
kết thúc là **«Phát hành»** (chính vì bấm Phát hành mới ra trạng thái `Đã phát hành` mà expected đang
trích). Ngay trong cùng lượt delta, `W1_71` bước 1 lại viết đúng là *«bấm Phát hành»* — hai case mô tả
cùng một thao tác bằng hai cách khác nhau.
Ngoài ra probe phát hiện bước 2 wizard có **Độ ưu tiên 5 mức** và **toggle «Xã xác nhận»** — TC không
ghi tester phải chọn/ghi lại gì ở đó, nên hai lượt chạy khác nhau có thể tạo dữ liệu khác nhau.

**Đề xuất:** thay `steps` của W1_08 bằng:

```
1. Mở Giao nhiệm vụ → «Tạo nhiệm vụ» (build 2026-08-27: wizard 4 bước)
2. Nhập tiêu đề «QA-AUTOTEST-W08 giao nhiệm vụ 2 thôn» + nội dung
3. Chọn Độ ưu tiên (chép nguyên văn mức đã chọn — thang 5 mức của SẢN PHẨM, không phải cột «Độ ưu tiên» của file TC) và ghi toggle «Xã xác nhận» đang bật hay tắt
4. Chọn Đơn vị thực hiện = thôn_A và thôn_B (chép nguyên văn tên từ combobox); đặt hạn hoàn thành ở tương lai
5. Bấm «Phát hành» (build đổi nhãn nút thì chép nguyên văn nhãn thật)
6. Ghi ID/tiêu đề + 2 tên thôn + nhãn trạng thái vào nhật ký cleanup
```

### #3 · DIGO_W1_08 — Chưa mang ràng buộc Q-DIGO-19 (danh sách thôn lệch giữa 3 màn) vào TC

**Severity:** 🟡 Major   **Kỹ thuật:** EP
**Vấn đề:** probe cùng ngày phát hiện **ba màn cho ba danh sách tên thôn không giao nhau** (dashboard
~12 · form phản ánh công khai 8 · combobox Đơn vị thực hiện 4), đã mở `Q-DIGO-19`, và sổ `pending`
ghi rõ hệ quả: *«case nào cần nêu tên thôn cụ thể phải lấy đúng tên từ combobox của chính màn đang
test»*. W1_08 là **case sinh ra tên thôn cho cả dây** (W1_09/W1_12/W1_39/W1_70) nhưng prerequisite chỉ
ghi *«ghi tên vào nhật ký»*, không cảnh báo cấm lấy tên từ màn khác. Nếu tester lấy tên thôn từ bản đồ
địa bàn rồi không tìm thấy trong combobox → W1_08 Blocked oan; nếu W1_12 đối chiếu sang màn khác →
Failed oan, và Fail đó sẽ bị hiểu nhầm là bug tính năng thay vì lệch seed data.

**Đề xuất:** thêm 2 dòng vào `prerequisites` của W1_08:

```
- Tên thôn_A/thôn_B PHẢI chép nguyên văn từ combobox «Đơn vị thực hiện» của chính màn Tạo nhiệm vụ tại thời điểm chạy — cấm copy tên thôn từ bản đồ địa bàn, form phản ánh công khai, hay từ UI-PROBE_20260827.md (Q-DIGO-19: ba màn cho ba danh sách khác nhau, chưa rõ nguyên nhân)
- Mọi case sau (W1_09/10/11/12/39/70) đối chiếu theo đúng tên đã ghi trong nhật ký của W1_08
```

### #4 · DIGO_W1_08 — Trích nguồn probe không trỏ file

**Severity:** 🟢 Minor   **Kỹ thuật:** —
**Vấn đề:** expected ghi *«UI probe 2026-08-27 trên xã Hữu Lễ»* nhưng không nêu tên file. Người chạy
sau 2 tuần không biết mở đâu để so; `X-01` yêu cầu quan hệ đủ để điều tra ngược.
**Đề xuất:** đổi thành `(D-19 + UI-PROBE_20260827.md — tenant xã Hữu Lễ)`. Áp cùng cách cho W1_71.

---

### #5 · DIGO_W1_70 — Không khai thứ tự chạy và thôn nào từ chối → phá tiền đề 6 case khác

**Severity:** 🔴 Critical   **Kỹ thuật:** ST
**Vấn đề:** W1_70 dùng **chính nhiệm vụ tạo ở W1_08** (prereq: *«App · vai thôn được giao ở W1_08»*)
nhưng không nói **thôn nào** từ chối và **chạy ở vị trí nào** trong batch. Hậu quả nếu tester chạy
theo thứ tự ID hoặc chạy sớm:
- Từ chối bằng **thôn_A** → W1_09 (thôn_A bấm Đã nhận), W1_10 (thôn_A cập nhật kết quả), W1_11 (xã xác
  nhận hoàn thành) mất tiền đề.
- Từ chối bằng **thôn_B** trước W1_12 → W1_12 assert *«danh sách chưa nhận chứa thôn_B»* sẽ **Failed
  oan** vì thôn_B lúc đó đã ở trạng thái từ chối; W1_49 (thôn_B cập nhật khi chưa bấm Đã nhận) và
  W1_39 cũng lệch tiền đề.

Đây đúng dạng hỏng mà `E-05` cảnh báo: một thao tác sai thứ tự bị đếm thành nhiều lỗi sản phẩm.

**Đề xuất:** thêm vào `prerequisites` của W1_70 (đặt ngay trên dòng `depBlocked`):

```
- Thứ tự chạy: CHỈ chạy SAU W1_12 và W1_49 — ba case dùng chung nhiệm vụ của W1_08. Chạy trước sẽ đổi trạng thái nhiệm vụ và làm W1_09/10/11/12/39/49 mất tiền đề (khi đó các case đó ghi Blocked, KHÔNG ghi Failed — E-05)
- Thôn dùng để từ chối = thôn_B (thôn chưa bấm Đã nhận). KHÔNG dùng thôn_A vì thôn_A đang là tiền đề của W1_10/W1_11
```

### #6 · DIGO_W1_70 — «Không có nút từ chối trên UI = Failed» trái quy ước của chính bộ TC

**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** D-19 là **xác nhận nghiệp vụ của BA** («thôn được quyền từ chối»), và chính D-19 tự ghi
*«đây là mô tả chức năng theo lời BA… nhãn chữ thật vẫn phải lấy từ UI probe»*; probe 2026-08-27 xác
nhận **chưa kiểm chứng được vai thôn** (không có account — Q-DIGO-04). D-19 **không** khẳng định
Wave 1 đã build xong nút đó. Trong khi cả bộ TC đang dùng quy ước ngược lại cho tình huống này:
W1_39 *«Không có màn trên build = Blocked + ảnh menu»*, W1_42 *«Thiếu AI = Passed + ghi chú chưa có
trên build»*. Giữ nguyên câu hiện tại là mở đường log bug cho chức năng có thể chỉ chưa tới lượt làm.
**Đề xuất:** thay câu cuối expected của W1_70 bằng:

```
- Có nút từ chối và bấm được: hệ CHO PHÉP thôn từ chối (D-19). Chép nguyên văn nhãn nút + nhãn trạng thái sau từ chối, KHÔNG so khớp chuỗi cứng (D-19 chỉ chốt chức năng, chưa chốt nhãn chữ; probe 2026-08-27 chưa test được vai thôn).
- Bấm được nút nhưng trạng thái không đổi ở cả hai phía, hoặc báo lỗi hệ thống = Failed.
- KHÔNG tìm thấy nút từ chối trên build: ghi Blocked + ảnh màn chi tiết nhiệm vụ và menu, mở câu hỏi cho BA/Dev (chức năng có thể chưa làm ở Wave 1 — D-09). KHÔNG ghi Failed, KHÔNG log bug (E-05; cùng quy ước W1_39/W1_42).
```

### #7 · DIGO_W1_70 — Expected thiếu khối sàn, và nhắc «Đã thu hồi» dễ bị hiểu thành nhãn kỳ vọng

**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:**
- Hai case ✗ anh em cùng nhóm (W1_48, W1_49) đều có mệnh đề *«Khối sàn: không màn trắng, không lỗi hệ
  thống, trạng thái sau thao tác đọc được…»*. W1_70 **không có** — nên khi hệ cho từ chối rồi trắng
  màn, case vẫn có thể bị chấm Passed.
- Câu *«UI probe mới thử được thao tác "Thu hồi" phía xã ("Đã thu hồi"), không chắc trùng nhãn khi thôn
  từ chối»* đưa một nhãn **của luồng khác** vào expected của luồng này. Người chạy vội rất dễ điền
  «Đã thu hồi» làm trạng thái kỳ vọng sau từ chối.
- *«Phía xã phải NHÌN THẤY nhiệm vụ đã bị từ chối, không được mất dấu vết im lặng»* — không chấm được:
  «nhìn thấy» ở đâu, dấu hiệu nào là đủ?

**Đề xuất:** thay khối expected bằng (dùng kèm `#6`):

```
Khối sàn: không màn trắng, không lỗi hệ thống, trạng thái sau thao tác đọc được và NHẤT QUÁN giữa App thôn và Web xã (lệch hai phía = Failed).
Phía Web xã: mở lại nhiệm vụ, dòng của thôn vừa từ chối phải đổi khác «Chưa nhận» — chép nguyên văn nhãn. Nếu phía xã hiển thị y hệt trước khi từ chối (vẫn «Chưa nhận», không dấu hiệu nào) = Failed.
Không dùng nhãn «Đã thu hồi» làm kỳ vọng cho luồng này — đó là nhãn của thao tác thu hồi phía xã (W1_71), chưa có bằng chứng dùng chung cho từ chối.
```

### #8 · DIGO_W1_70 — Độ ưu tiên Medium cho một chuyển hợp lệ mới của vòng đời

**Severity:** 🟢 Minor   **Kỹ thuật:** ST
**Vấn đề:** trong UC-03, các **chuyển hợp lệ** đều High (W1_09 nhận · W1_10 cập nhật kết quả · W1_11
hoàn thành); Medium đang dành cho nhánh ✗ (W1_48/49). «Thôn từ chối» là chuyển **hợp lệ** BA vừa chốt,
lại là nhánh duy nhất phủ nó → xếp Medium làm nó dễ bị cắt khi rút gọn batch.
**Đề xuất:** đổi `'Medium'` → `'High'` cho W1_70, và sửa dòng blueprint UC-03 tương ứng thành
`... 1  DIGO_W1_70  High   [App]`. (Nếu QA muốn giữ Medium vì case đang Blocked do thiếu account thì
ghi lý do vào blueprint để lần sau không bàn lại.)

### #9 · DIGO_W1_70 — Thiếu yêu cầu evidence cho nhánh «không tìm thấy nút»

**Severity:** 🟢 Minor   **Kỹ thuật:** ST
**Vấn đề:** bước 3 ghi *«Tìm và bấm nút từ chối (chép nguyên văn nhãn nút)»* — không nói tìm ở đâu
(danh sách nhiệm vụ hay màn chi tiết, menu «…» hay nút chính), và không yêu cầu chụp gì khi **không**
tìm thấy. `E-03`: nhánh Blocked cũng cần artifact, nếu không thì lượt sau không ai kiểm lại được.
**Đề xuất:** thay bước 3 bằng:

```
3. Tìm nút từ chối ở CẢ hai chỗ: dòng nhiệm vụ trong danh sách (kể cả menu «…») và màn chi tiết nhiệm vụ. Thấy → chép nguyên văn nhãn nút rồi bấm. Không thấy → chụp cả hai màn làm evidence cho nhánh Blocked
```

---

### #10 · DIGO_W1_71 — Thiếu vế «gửi lại», tức là bỏ đúng nửa quyết định D-19 sinh ra case này

**Severity:** 🔴 Critical   **Kỹ thuật:** ST
**Vấn đề:** D-19 chốt nguyên văn: *«Xã sửa được nhiệm vụ đã giao và gửi lại (thu hồi + chỉnh + **gửi
lại**, không phải giao mới từ đầu)»*. Case dừng lại ở trạng thái `Đã thu hồi` và **không bao giờ phát
hành lại** — nghĩa là khẳng định trung tâm của D-19 («không phải giao mới từ đầu») không được đo bởi
bất kỳ TC nào. Đáng lo hơn: probe ghi *«bấm Thu hồi → nút Thu hồi biến mất (hành động một chiều)»* —
tức là **có dấu hiệu** đường quay lại có thể không tồn tại, đúng chỗ cần một phép đo chứ không phải
chỗ để bỏ qua. Blueprint cũng đặt tên nhánh là *«Xã sửa/thu hồi nhiệm vụ đã giao (D-19)»* — hiểu theo
D-19 thì bao gồm gửi lại.
**Đề xuất:** thêm 2 bước vào `steps` và khối expected tương ứng:

```
6. Sau khi trạng thái là «Đã thu hồi»: mở lại nhiệm vụ, sửa nội dung thành «QA-AUTOTEST-W71 bản sửa 2», tìm đường phát hành lại (chép nguyên văn nhãn nút)
7. Phát hành lại được thì mở lại chi tiết: đối chiếu nội dung hiển thị và trạng thái hai phía
```

```
6–7. D-19 chốt xã «thu hồi + chỉnh + gửi lại», KHÔNG phải giao mới từ đầu → phải có đường phát hành lại trên chính nhiệm vụ đã thu hồi.
- Phát hành lại được, nội dung là bản sửa 2, trạng thái quay về «Đã phát hành» và thôn về «Chưa nhận» → Passed (ghi nguyên văn nhãn nút + trạng thái).
- Phát hành lại được nhưng nội dung vẫn là bản cũ = Failed.
- Không có đường phát hành lại trên build: Blocked RIÊNG phần «gửi lại» + ảnh màn, mở câu hỏi cho BA/Dev (D-19 nói xã gửi lại được) — KHÔNG tự kết luận Failed, KHÔNG bỏ nhánh.
```

### #11 · DIGO_W1_71 — Mâu thuẫn cleanup ngay trong một TC, và ngoại lệ D-01 chưa đăng ký

**Severity:** 🟡 Major   **Kỹ thuật:** —
**Vấn đề:** case dùng `PRE_CREATE`, nên `prerequisites` ghi *«★ ghi ID/tiêu đề vào nhật ký cleanup;
xoá ở W1_40, verify ở W1_41»*, còn dòng cuối `expectedResult` lại ghi *«★ Không cần bước cleanup API
riêng»*. Hai câu ngược nhau trong cùng một ô Excel → người chạy tự chọn, và ai chọn kiểu nào cũng có
lý. Kèm theo:
- `W1_40` bước 1 vẫn liệt kê **9 case tạo dữ liệu (W1_05, 08, 13, 18, 19, 19B, 25, 28, 34)** — không
  có W1_71, nên bản ghi của W1_71 sẽ không bao giờ xuất hiện trong danh sách đối chiếu cleanup.
- `D-01` cho phép ngoại lệ giữ dữ liệu nhưng bắt đủ **4 thứ** (tiền tố nhận diện · ghi README dự án
  ai chịu trách nhiệm · cờ dọn riêng trong script cleanup · lịch quét). Ở đây TC **tự cấp phép** cho
  mình một ngoại lệ, viện dẫn một quyết định vận hành đã ghi trong `UI-PROBE_20260827.md`. Quyết định
  đó áp cho **một bản ghi probe cụ thể**, không phải cho mọi nhiệm vụ QA-AUTOTEST sinh sau này.

**Đề xuất (phương án A — giữ dây cleanby, khuyến nghị):** thay dòng ★ cuối expected của W1_71 bằng:

```
★ Ghi ID/tiêu đề vào nhật ký cleanup. Nhiệm vụ KHÔNG xoá được qua UI trên build hiện tại (nút Xóa disabled kể cả sau khi thu hồi — UI-PROBE_20260827.md); «Đã thu hồi» là điểm dừng TẠM chấp nhận, nhưng vẫn liệt kê ID ở W1_40 để dọn khi Dev cấp API (Q5), và W1_41 verify bằng cờ «hiển thị bản ghi đã xoá/thu hồi».
```

đồng thời sửa `W1_40` bước 1: `…đối chiếu đủ ID của 10 case tạo dữ liệu (W1_05, 08, 13, 18, 19, 19B,
25, 28, 34, 71)…` và thêm vào expected của W1_40: *«Nhóm nhiệm vụ (W1_08/W1_71) không có đường xoá qua
UI: liệt kê ID + trạng thái Đã thu hồi vào báo cáo, không tính là CLEANUP_FAILED, ghi rõ còn tồn trên
hệ.»*
**Phương án B (nếu QA muốn miễn hẳn):** bỏ `PRE_CREATE` khỏi W1_71 (dùng `PRE`) và đăng ký ngoại lệ
`D-01` đủ 4 mục trong `projects/DiGo/README.md` §Dữ liệu — chưa đăng ký thì chưa được miễn.

### #12 · DIGO_W1_71 — «Sau Lưu, trạng thái KHÔNG tự đổi thành thu hồi» không truy được nguồn

**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** đây là câu duy nhất trong cả delta **không truy được** về D-19 hay probe:
- D-19 mô tả luồng là *«thu hồi + chỉnh + gửi lại»* — đọc sát chữ thì có thể hệ **bắt thu hồi trước
  rồi mới sửa**, tức là ngược với kỳ vọng đang viết.
- Probe 2026-08-27 chỉ ghi màn Sửa **có** 3 nút `Huỷ / Thu hồi / Lưu` và **chỉ bấm Thu hồi**. Không có
  dòng nào về hành vi sau khi bấm `Lưu`.

Giữ nguyên là Fail oan nếu thiết kế thật là «muốn sửa phải thu hồi trước» — vi phạm `K-01` (suy luận
thành ngưỡng/kỳ vọng cứng) và lặp lại đúng bài học 2026-08-26 của MTTQ (*kết luận QA suy luận phải
vào TC dưới dạng đo*).
**Đề xuất:** thay dòng `3.` của expected bằng:

```
3. Sau «Lưu»: mở lại nhiệm vụ, nội dung hiển thị đúng bản vừa sửa (không mất chữ, không quay về bản cũ). Trạng thái sau khi Lưu: CHÉP NGUYÊN VĂN vào nhật ký — D-19 mô tả luồng «thu hồi + chỉnh + gửi lại» nhưng chưa nói Lưu trực tiếp có đổi trạng thái không, và probe 2026-08-27 chưa bấm Lưu; KHÔNG chấm Failed theo suy luận. Nếu hệ bắt buộc thu hồi trước khi sửa thì chép nguyên văn thông báo và ghi nhận là hành vi thiết kế, mở câu hỏi cho BA.
Khối sàn: không màn trắng, không lỗi hệ thống, nhiệm vụ vẫn còn trong danh sách sau khi Lưu.
```

### #13 · DIGO_W1_71 — Không kiểm phía thôn sau khi thu hồi (đúng rủi ro chính của «thu hồi»)

**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** case đo trọn vẹn phía xã (trạng thái đổi, nút biến mất, nút Xóa vẫn khoá) nhưng **không hỏi
câu quan trọng nhất**: thôn còn nhìn thấy nhiệm vụ đã thu hồi không, và còn bấm nhận / cập nhật kết quả
được không. Nếu thôn vẫn thấy và vẫn làm, thì «thu hồi» chỉ là nhãn trên màn xã — lỗi nghiệp vụ nặng
mà cả bộ TC hiện không có case nào bắt. `D-19` chốt xã thu hồi được, nên hệ quả phía thôn là phần
đương nhiên của phép đo.
**Đề xuất:** thêm vào `steps` (sau bước thu hồi) và `prerequisites`:

```
- Phía thôn sau thu hồi: đăng nhập App vai thôn được giao, kiểm nhiệm vụ đã thu hồi CÒN hiển thị không, và còn bấm nhận / cập nhật kết quả được không. Chưa có account vai thôn (Q-DIGO-04) → ghi Blocked RIÊNG phần này kèm lý do, KHÔNG bỏ nhánh, KHÔNG suy luận thay
```

Expected kèm theo: *«Nếu kiểm được: thôn không còn thao tác được trên nhiệm vụ đã thu hồi (còn hiển thị
kèm nhãn đã thu hồi là chấp nhận được, còn BẤM NHẬN/CẬP NHẬT được = Failed).»*

### #14 · DIGO_W1_71 — Bước 1 thiếu dữ liệu cụ thể và trùng tiền tố tiêu đề với W1_08

**Severity:** 🟡 Major   **Kỹ thuật:** ST
**Vấn đề:** `1. Tạo nhiệm vụ QA-AUTOTEST, bấm Phát hành` gộp cả wizard 4 bước vào một dòng, không nêu
thôn nhận, hạn, độ ưu tiên — hai tester sẽ tạo hai bản ghi khác nhau. Nghiêm trọng hơn: tiêu đề vẫn là
`QA-AUTOTEST…` giống W1_08, trong khi trên hệ lúc đó **đang có** nhiệm vụ của W1_08. `W1_39` assert
*«Danh sách chứa nhiệm vụ QA-AUTOTEST đã giao ở W1_08»* và `W1_12` đối chiếu danh sách thôn nhận →
có hai bản ghi cùng tiền tố thì rất dễ bắt nhầm bản ghi, và `W1_40` không tách được ID nào của case nào.
Case cũng chưa nói rõ **không được dùng lại nhiệm vụ của W1_08** (nếu dùng lại là phá dây như `#5`).
**Đề xuất:** thay bước 1 và thêm dòng prerequisite:

```
1. Mở Giao nhiệm vụ → Tạo nhiệm vụ: tiêu đề «QA-AUTOTEST-W71 thu hồi/sửa», nội dung «bản gốc», chọn 1 thôn bất kỳ trong combobox «Đơn vị thực hiện» (chép nguyên văn tên), hạn ở tương lai
2. Bấm «Phát hành»; ghi ID + trạng thái ban đầu vào nhật ký (các bước sau lùi số tương ứng)
```

```
- Nhiệm vụ RIÊNG cho case này, tiêu đề «QA-AUTOTEST-W71 thu hồi/sửa» — KHÔNG dùng lại nhiệm vụ của W1_08 (đang là tiền đề của W1_09–W1_12/W1_39) và KHÔNG trùng tiêu đề với W1_08 để W1_12/W1_39/W1_40 không bắt nhầm bản ghi
```

### #15 · DIGO_W1_71 — Bước 5 gộp hai phép đo; ghi chú môi trường nằm nhầm cột

**Severity:** 🟢 Minor   **Kỹ thuật:** ST
**Vấn đề:** `5. Quan sát trạng thái cuối + kiểm nút Xóa ở danh sách có mở khoá không` là hai phép đo
khác nhau trên hai màn khác nhau. Và đoạn *«Ghi chú môi trường: nút Xóa… là giới hạn hệ thống đã
biết, không phải Failed»* là **ràng buộc môi trường**, theo quy ước đã chốt 2026-08-22 (cảnh báo khẩn
W1_25) thì thuộc `Điều kiện tiên quyết`, không phải `Kết quả mong đợi`.
**Đề xuất:** tách bước 5 thành hai bước (`5. Quan sát trạng thái cuối phía xã` · `6. Mở danh sách,
kiểm nút Xóa ở menu «…» còn khoá không — chụp evidence`), và chuyển câu ghi chú nút Xóa lên
`prerequisites` dạng: *«Build 2026-08-27: nút Xóa ở danh sách disabled kể cả sau khi Đã thu hồi
(UI-PROBE_20260827.md) — đây là giới hạn đã biết, không chấm Failed cho case này»*.

---

## Đối chiếu Blueprint

| Nhánh blueprint (UC-03) | TC sinh ra | Trạng thái |
|---|---|---|
| `[EP]` Xã giao nhiệm vụ tới thôn_A + thôn_B | DIGO_W1_08 | ✅ khớp (nội dung cần sửa — `#1`–`#3`) |
| `[ST]` Thôn từ chối nhiệm vụ (D-19) — mới 27/8 | DIGO_W1_70 | ✅ có TC · ⚠ thiếu ràng buộc thứ tự chạy (`#5`) |
| `[ST]` Xã sửa/thu hồi nhiệm vụ đã giao (D-19) — mới 27/8 | DIGO_W1_71 | ⚠ phủ **một phần**: thiếu vế «gửi lại» của D-19 (`#10`) |
| Dòng tổng UC-03 = 9 TC | 9 TC thật (08, 09, 10, 11, 12, 48, 49, 70, 71) | ✅ khớp |
| `MA TRẬN PHỦ` · UC-03 | ghi `EP 2 · ST 3 · EG 1` = 6 | 🟡 lệch — xem `#16` |
| `⚠ CHỖ HỞ` · Q3 = Q-DIGO-15 | đã đóng thành D-19…D-22 | 🟢 blueprint chưa gạch — xem `#16` (gộp) |

### #16 · Blueprint — ma trận phủ UC-03 không cập nhật sau delta

**Severity:** 🟡 Major
**Vấn đề:** `MA TRẬN PHỦ` vẫn ghi `UC-03 Nhiệm vụ  2  ⚠0  –  3  1` → tổng ô = **6**, trong khi dòng
cây UC-03 ghi **9 TC** và thực tế có 6 nhánh `[ST]` (W1_09, 11, 48, 49, **70**, **71**). Sai số này
đã tồn tại trước delta (4 ST bị ghi thành 3) và delta làm nó rộng thêm. Đây đúng bài học đã ghi
2026-08-20 (#1/#31): *«tổng dòng UC = tổng các nhánh con»*, nếu không người sinh TC lượt sau sẽ lấy
con số nhỏ hơn và **lặng lẽ bỏ nhánh**. Cùng ổ: mục `⚠ CHỖ HỞ` dòng `Q3 Q-DIGO-15` vẫn ghi như câu
hỏi đang mở, dù file `questions_*.md` đã gạch nó và `decisions.md` đã có D-19…D-22.
**Đề xuất:** sửa `blueprint_digo-wave1_20260822.md`:

```
  UC-03 Nhiệm vụ            2    ⚠0    –    6    1    –    –
```

và dòng chỗ hở:

```
   ├─ ~~Q3  Q-DIGO-15~~ đã đóng 2026-08-27 → D-19…D-22. W1_08/70/71 dùng nhãn thật đã probe;
   │        W1_48/49 vẫn mở (chưa ai trả lời hành vi chặn/cho phép khi thiếu bước trước)
```

---

## Missing Test Cases

### 🟡 Important — nên thêm ngay

- **`#21` [MISSING-01] D-19 điểm 3 «quá hạn» — không TC nào chạm.** Đã quét toàn bộ generator
  (`quá hạn|trễ hạn|deadline`): **0 kết quả**. BA vừa chốt *«Quá hạn KHÔNG phải một trạng thái riêng —
  là note/cảnh báo gắn trên nhiệm vụ đang ở trạng thái chưa tiếp nhận / đã nhận / đang thực hiện»* —
  một kết luận rất dễ kiểm và cũng rất dễ sai ở sản phẩm (đổi hẳn trạng thái là cách làm phổ biến).
  Rủi ro nếu bỏ: bảng tổng hợp / bộ lọc trạng thái đếm sai nhóm nhiệm vụ, không ai phát hiện.
  Đề xuất TC:

  ```
  DIGO_W1_72 · [Web] Nhiệm vụ tới hạn chưa hoàn thành — hiện cảnh báo quá hạn, KHÔNG đổi trạng thái (D-19) · Medium · [ST]
  Tiên quyết: nhiệm vụ QA-AUTOTEST đặt hạn gần nhất mà UI cho phép (chép nguyên văn hạn đã đặt); thôn chưa hoàn thành. UI không cho đặt hạn quá khứ/ngắn → Blocked + ghi rõ, KHÔNG sửa DB.
  Bước: 1. Mở danh sách nhiệm vụ phía xã sau khi qua hạn  2. Mở chi tiết nhiệm vụ  3. Mở bộ lọc trạng thái, đọc toàn bộ danh mục trạng thái có trong dropdown  4. Chép nguyên văn nhãn cảnh báo + nhãn trạng thái
  Kỳ vọng: 2–4. Trạng thái nhiệm vụ VẪN là một trong các trạng thái đang chạy (chép nguyên văn), và dropdown lọc KHÔNG có mục trạng thái tên «Quá hạn» (D-19). Xuất hiện trạng thái riêng «Quá hạn» = Failed (chép ảnh). Cảnh báo quá hạn hiển thị dạng note/nhãn phụ → ghi nguyên văn; không có cảnh báo nào → ghi nhận + hỏi BA, không tự Fail (D-09).
  ```

- **`#22` [MISSING-02] Thu hồi khi thôn ĐÃ nhận / đã cập nhật kết quả (`[ST]` ✗).** W1_71 cố tình giới
  hạn ở *«chưa thôn nào bấm Đã nhận»*, nên nhánh nguy hiểm hơn hẳn bị bỏ trống: thu hồi một nhiệm vụ
  thôn đang làm dở thì kết quả/ảnh thôn đã gửi đi đâu. `techniques.md` yêu cầu `[ST]` phải có chuyển ✗
  dạng «quay lui / thao tác trên đối tượng đã đổi trạng thái» — đây đúng dạng đó.
  Đề xuất TC:

  ```
  DIGO_W1_73 · [Web] Xã thu hồi nhiệm vụ khi thôn đã nhận và đã cập nhật kết quả (✗) · Medium · [ST]
  Tiên quyết: chạy SAU W1_10 và W1_11 trên nhiệm vụ của W1_08, hoặc tạo nhiệm vụ riêng «QA-AUTOTEST-W73». Nếu W1_10 Failed/Blocked → TC này Blocked (E-05).
  Kỳ vọng: ghi hệ CHẶN hay CHO PHÉP + chép nguyên văn chuỗi UI. Nếu cho phép: ghi kết quả/ảnh thôn đã gửi còn hay mất (mất im lặng, không cảnh báo trước = Failed). Khối sàn: không màn trắng, không lỗi hệ thống, trạng thái nhất quán giữa Web xã và App thôn.
  ```

### 🟢 Nice-to-have

- **`#23` [MISSING-03] Hai nhánh probe để mở, chưa case nào phủ:** (a) bấm **«Xác nhận hoàn thành» khi
  thôn còn ở «Chưa nhận»** — W1_48 hiện giả định thôn **đã nhận** (prereq: *«thôn_A đã nhận (W1_09)
  nhưng CHƯA cập nhật kết quả»*), nên tình huống probe nhìn thấy (cả hai nút bấm được ngay ở trạng thái
  Chưa nhận) vẫn ngoài phạm vi; (b) nút **«Nhắc nhở thực hiện»** — chưa có TC nào trong 72 TC, đo được:
  bấm khi thôn «Chưa nhận» thì thôn nhận được gì (in-app/push), bấm liên tiếp có chặn trùng không.
- **`#24` CẦN HỎI — không sinh TC đoán (`K-01`).** Hai chỗ delta chạm tới nhưng chưa ai chốt, nên mở câu
  hỏi thay vì viết kỳ vọng: (a) **toggle «Xã xác nhận»** ở bước 2 wizard — bật/tắt khác nhau thế nào
  (probe chỉ ghi presence); (b) **sau khi thôn từ chối thì nhiệm vụ đi đâu** — xã giao lại cho thôn
  khác, sửa rồi gửi lại, hay đóng luồng; D-19 chỉ nói *«công chức xã xác nhận hoàn thành → hết luồng»*,
  không nói nhánh từ chối. Số hiệu tiếp theo còn trống trong sổ: **Q-DIGO-20** và **Q-DIGO-21**
  (đã dùng tới Q-DIGO-19). Ghi vào `pending/README.md` trước, `questions_*.md` chỉ là bản trích.

---

## Duplicated Test Cases

- Không có TC trùng trong phạm vi delta. **Lưu ý gần trùng:** W1_71 bước 1 lặp lại thao tác tạo + phát
  hành nhiệm vụ của W1_08 — đây là **cố ý và đúng** (giữ độc lập, không phá dây W1_09–W1_12), nhưng
  phải tách tiêu đề để không lẫn bản ghi → xem `#14`.

## Weak Assertions

- `DIGO_W1_08`: *«Nhiệm vụ được tạo/gửi thành công theo UI»* → không verify được («thành công» là gì?),
  và phần trạng thái bị chính câu rào *«không copy mù»* làm mất hiệu lực. Đề xuất: nội dung ở `#1`.
- `DIGO_W1_70`: *«Phía xã phải NHÌN THẤY nhiệm vụ đã bị từ chối, không được mất dấu vết im lặng»* →
  không nói nhìn ở màn nào, dấu hiệu nào là đủ. Đề xuất: nội dung ở `#7`.
- `DIGO_W1_70`: thiếu hẳn mệnh đề khối sàn mà W1_48/W1_49 cùng nhóm đều có. Đề xuất: `#7`.
- `DIGO_W1_71`: *«trạng thái KHÔNG tự đổi thành thu hồi»* → assertion **có vẻ** chắc chắn nhưng không
  có nguồn; sẽ Fail oan nếu thiết kế là «sửa phải thu hồi trước». Đề xuất: `#12`.
- `DIGO_W1_71`: *«dừng ở trạng thái Đã thu hồi coi như đã dọn về mặt vận hành»* → tự tuyên bố miễn
  cleanup, chọi với `prerequisites` của chính nó. Đề xuất: `#11`.

---

## Lệch tài liệu đi kèm delta (không phải lỗi trong TC)

### #17 · README dự án còn ghi «70 TC»

**Severity:** 🟢 Minor
**Vấn đề:** `projects/DiGo/README.md:274` — *«`testcase_digo-wave1_20260822.xlsx` (**70 TC** Web+App)»*.
Sau delta là **72 TC** (`.draft_digo_wave1.json` đã regen: `"count": 72`; blueprint và questions đã ghi
72; chỉ README sót).
**Đề xuất:** sửa thành *«(**72 TC** Web+App — cập nhật 2026-08-27: +W1_70/71 theo D-19)»*.

### #18 · `questions_digo-wave1_20260822.md` còn nói UI probe «chưa tách file riêng»

**Severity:** 🟢 Minor
**Vấn đề:** dòng 10 ghi *«UI probe gốc: xã Hữu Lễ 2026-08-27 (ghi tay trong hội thoại, chưa tách file
UI-PROBE riêng)»* — nhưng `UI-PROBE_20260827.md` **đã tồn tại** cùng thư mục. Người đọc sổ câu hỏi sẽ
đi tìm transcript thay vì mở file.
**Đề xuất:** thay đuôi câu bằng *«UI probe gốc: `UI-PROBE_20260827.md` — tenant xã Hữu Lễ,
2026-08-27»*.

### #19 · Generator vẫn xuất tên file gắn ngày 22/8 cho nội dung ngày 27/8

**Severity:** 🟢 Minor
**Vấn đề:** `gen_testcase_digo_wave1.js:11` giữ `const DATE = '20260822'`, nên chạy lại hôm nay sẽ **ghi
đè** `testcase_digo-wave1_20260822.xlsx` bằng bộ 72 TC. Tên file không còn phản ánh nội dung → mất một
mắt xích truy vết (`X-01`), và người cầm file 22/8 đi chạy không biết mình đang cầm bản nào.
**Đề xuất:** QA chọn một trong hai, **không để lửng**:
(a) bump `const DATE = '20260827';` — khi đó phải sửa cùng lượt `projects/DiGo/testproject.yml:25`
(`testcases: testcases/wave1-core/testcase_digo-wave1_20260827.xlsx`) và README §10;
(b) giữ nguyên tên file 22/8 nhưng thêm comment ngay dưới dòng `DATE`:
`// Giữ tên file 20260822 làm mốc bộ Wave 1; nội dung cập nhật gia tăng 2026-08-27 (+W1_70/71, D-19)`.

### #20 · `pending/README.md` — Q-DIGO-18 trỏ vào «decisions.md D-19» đã bị chiếm

**Severity:** 🟢 Minor
**Vấn đề:** `Q-DIGO-18` (ảnh `results/mobile/` chứa PII) ghi *«Điền vào: `mobile-automation/README.md`
§7.3 + `decisions.md` **D-19**»* — nhưng D-19 vừa được cấp cho quyết định giao nhiệm vụ của BA hôm nay.
Khi Q-DIGO-18 được chốt, người ghi sẽ hoặc đè lên D-19 hoặc phải tự đoán số mới. `K-03` yêu cầu con trỏ
hai chiều đúng địa chỉ.
**Đề xuất:** sửa dòng «Điền vào» của Q-DIGO-18 thành *«`mobile-automation/README.md` §7.3 +
`decisions.md` — cấp số D mới tại thời điểm chốt (D-19…D-22 đã dùng cho Q-DIGO-15)»*.

---

## Coverage Report

### Kỹ thuật (chỉ UC-03 — phần còn lại ngoài phạm vi delta)

| UC | EP | BVA | DT | ST | EG | CL | ET |
|----|----|----|----|----|----|----|-----|
| UC-03 Giao nhiệm vụ (sau delta) | 2 (W1_08, W1_10) | ⚠0 — doc base không có ngưỡng số (D-09/D-13), **đúng** là không ép sinh | – | 6 (W1_09, 11, 48, 49, **70**, **71**) — trong đó ✗: W1_48, W1_49 (+ đề xuất W1_73 ở `#22`) | 1 (W1_12) | – | ET-01 (E2E giao nhiệm vụ) |
| UC-01, 02, 04…18 | N/A — ngoài phạm vi (đã review 2026-08-22) | N/A | N/A | N/A | N/A | N/A | N/A |

### Bao phủ 4 kết luận của D-19

| Kết luận D-19 | Covered? | TC IDs |
|---|---|---|
| 1. Thôn được quyền từ chối nhiệm vụ | ✅ có TC (cần sửa `#5`–`#9`) | DIGO_W1_70 |
| 2. Xã sửa nhiệm vụ đã giao **và gửi lại** | ⚠ một nửa — sửa + thu hồi có, **gửi lại không** | DIGO_W1_71 (`#10`) |
| 3. «Quá hạn» là note/cảnh báo, không phải trạng thái | 🔴 **chưa có TC nào** | — (`#21`) |
| 4. Công chức xã xác nhận hoàn thành → hết luồng | ✅ đã có từ bộ gốc | DIGO_W1_11 |

### Business Flows / Platform Checks (phạm vi delta)

| Check | Covered? | TC IDs |
|-------|----------|--------|
| Nhãn trạng thái thật sau Phát hành (`Đã phát hành` / `Chưa nhận`) | ✅ có, nhưng chưa chấm được | W1_08 (`#1`) |
| Thôn từ chối — nhãn nút + trạng thái | ⚠ Blocked theo thiết kế (thiếu account vai thôn, Q-DIGO-04) | W1_70 |
| Thu hồi — phía xã | ✅ | W1_71 |
| Thu hồi — phía thôn (còn thấy / còn thao tác được?) | 🔴 không có | — (`#13`) |
| Thu hồi khi thôn đã nhận / đã có kết quả (✗) | 🔴 không có | — (`#22`) |
| Cảnh báo quá hạn | 🔴 không có | — (`#21`) |
| Cleanup dữ liệu nhiệm vụ tạo mới (`D-01`/`D-02`) | ⚠ mâu thuẫn nội bộ, W1_40 chưa liệt kê W1_71 | W1_71, W1_40 (`#11`) |
| Ràng buộc tên thôn theo Q-DIGO-19 | 🔴 chưa vào TC nào | — (`#3`) |
| Tiếng Việt có dấu · không lộ credential/PII trong TC | ✅ đạt cả 3 case | W1_08, W1_70, W1_71 |
| Rà TC cũ có case chọi D-19 không (bài học MTTQ 2026-08-26) | ✅ đã quét — **không có** case cũ nào coi «quá hạn» là trạng thái, không có case chọi | quét `quá hạn/trễ hạn/deadline/từ chối/thu hồi` toàn generator |

---

## Điểm làm tốt (giữ nguyên, đừng sửa mất)

- **Tách rõ «đã probe» vs «suy từ lời BA» ngay trong TC** — W1_70 tự khai chưa xác nhận được nhãn nút,
  W1_71 ghi rõ nhãn nào đến từ probe. Đây đúng thứ `K-01` đòi và là lý do bộ delta này không có lỗi
  bịa dữ kiện nào.
- **Không sinh `[BVA]` giả** cho hạn hoàn thành dù rất dễ sa đà (doc base không có ngưỡng — `⚠0` là
  kết quả đúng, khớp bài học 2026-08-26).
- **`depBlocked` dùng đúng chuẩn** ở W1_70 và có nhãn nguyên nhân `(cause: ACCOUNT)` — giữ mẫu này.
- **Blueprint + questions + draft JSON đã cập nhật cùng lượt** (`K-06` cập nhật gia tăng, không
  regenerate). Chỉ sót README và ma trận phủ.

---

## Thông báo kết thúc

> **[Jordan] Hoàn thành review delta.**
> Bộ 3 TC đạt **6/10**. Có **2 Critical**, **12 Major**, **10 Minor** (`#1`…`#24`, gồm 4 mục Missing).
> Ưu tiên cao nhất: `#5` (W1_70 chạy sai thứ tự sẽ phá tiền đề của 6 case khác) và `#10` (W1_71 bỏ vế
> «gửi lại» — đúng nửa quyết định D-19 sinh ra case này).
> - Báo cáo: `projects/DiGo/testcases/wave1-core/review_manual_digo-wave1-delta_20260827.md`
> - **Chưa sửa gì** — chờ QA chọn (`tất cả` / `#1,#5,#10` / `trừ #8` / `bỏ qua`) theo `H-01`.
