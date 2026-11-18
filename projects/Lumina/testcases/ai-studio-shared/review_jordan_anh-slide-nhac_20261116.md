## Review Summary — Manual TC

- Reviewer: Jordan (QA Lead)
- File reviewed:
  - `projects/Lumina/testcases/ai-studio-tao-anh/tc-data/.draft_aisa.json` (48)
  - `projects/Lumina/testcases/ai-studio-tao-slide/tc-data/.draft_aiss.json` (37)
  - `projects/Lumina/testcases/ai-studio-tao-nhac/tc-data/.draft_aism.json` (40)
- Blueprint: `projects/Lumina/testcases/blueprint_ai-studio-anh-slide-nhac_20261116.md` (QA `ok` 2026-11-16)
- Total TCs: **125** | Date: 2026-11-16
- JSON draft: **không sửa** trong lượt review này.

| Metric | Số lượng |
|--------|---------|
| TC đạt (không dính #1–#20) | 56 |
| TC có vấn đề | 69 |
| 🔴 Critical | 3 issue (#1–#3) |
| 🟡 Major | 13 issue (#4–#16) |
| 🟢 Minor | 4 issue (#17–#20) |
| Missing / phát sinh | 7 mục (#21–#27) — không cộng vào Critical/Major/Minor |
| Duplicated TC | 2 cặp hành vi (#6, #18) |

Ước lượng đầu blueprint (~60 + ~50 + ~48) lớn hơn số lá đã đánh số. Đối chiếu lá: AISA_01–48, AISS_01–37, AISM_01–40 **đều có**. Không có nhánh ⚠0 bị bịa thành ngưỡng. Qa/Qs/Qm để PENDING là đúng K-01. Nhãn coverage không có `Functional`. Số trang 1 và 40 lấy từ kịch bản («từ 1 đến 40») — không phải BVA giả. Độ dài nhạc không bịa giây.

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** | 7/10 | Tag khớp lá blueprint. BVA 1/40 đúng nguồn nhưng gộp với biên vi phạm. EP tâm trạng dùng «hoặc». |
| **Coverage** | 8/10 | Đủ lá đã đánh số, đủ 3 happy path. Thiếu biên 0/41 tách riêng, thiếu prompt chỉ space ở slide/nhạc, thiếu 6 charter ET trong file này. |
| **Clarity** | 8/10 | Tiếng Việt có dấu. Một số expected để «Failed/Blocked» hoặc «nếu cần». |
| **Completeness** | 5/10 | Case slide từ AISS_03 trở đi mở đúng URL đang 404. Nhiều case Gửi không buộc `RUN_ID`. Quota chưa đối chiếu API/admin (Qg5). |
| **Effectiveness** | 5/10 | L-10 bị Failed ở case không sở hữu bug. BVA «thử <1 nếu UI cho» dễ Pass giả. |
| **Independence** | 6/10 | Vài case lịch sử chỉ «bản ghi vừa tạo». AISA_21/22 buộc case trước. |
| **Overall Quality** | **6/10** | Khung đúng blueprint và D-09, nhưng lô slide chấm sai hàng loạt nếu chạy y nguyên lúc L-05/L-10 còn mở. |

## Chi tiết từng phát hiện

### #1 · AISS_03–AISS_37 — Mở form bằng URL đang 404
**Severity:** 🔴 Critical · **Kỹ thuật:** EG / mọi tag phía sau route
**Vấn đề:** L-05 còn mở: vào thẳng `/ai-studio/tao-slide` ra «404 Không tìm thấy trang»; card hub vẫn hiện (`BUG-LIST` L-05). AISS_01 (card) và AISS_02 (URL) là hai case đúng. AISS_03 trở đi ghi tiên quyết «Mở /ai-studio/tao-slide». Tester làm đúng chữ sẽ đụng 404 rồi Failed «không thấy form» cho cả số trang, mẫu, PPTX, quota. Đó là Failed oan, không phải đo chức năng.
**Đề xuất:** Giữ AISS_01 và AISS_02. Với **AISS_03 đến AISS_37**, thay dòng mở màn trong `prerequisites` bằng:

```
- Đăng nhập admin trên UAT https://lumina-qctechnology.ddns.me (E-02)
- Vào form bằng card «Tạo slide» trên /ai-studio (cùng đường AISS_01). Không gõ URL thẳng khi AISS_02 đang 404.
- Card cũng 404 → Blocked L-05, không Failed. Failed L-05 chỉ ở AISS_01 (card) và AISS_02 (URL).
```

### #2 · AISS_14, AISS_15, AISS_23, AISS_24, AISS_25, AISS_29, AISS_32, AISS_33, AISS_34, AISS_35 — L-10 bị Failed ngoài case chủ
**Severity:** 🔴 Critical · **Kỹ thuật:** EG / CL
**Vấn đề:** Luật AISV 2026-11-16 và R-71: bug đã biết chỉ Failed ở case kiểm đúng thao tác đó; case dùng thao tác để dựng dữ liệu → Blocked. L-10 là «Không tạo được bài thuyết trình», flaky. Case chủ một lần là **AISS_08**. Case phân loại flaky là **AISS_30**. Case quan sát message lỗi là **AISS_26**. Case «fail thì không trừ lượt» là **AISS_37**. AISS_31 và AISS_36 đã ghi L-10 → Blocked (giữ). Các case dưới đây vẫn Failed hoặc im, nên một lần L-10 làm cả cụm đỏ.
**Đề xuất:** Giữ nguyên câu Failed L-10 của AISS_08, AISS_26, AISS_30, AISS_37. Sửa expected các case sau (thêm vào cuối expected hiện có):

| ID | Expected thay thế (nguyên văn) |
|---|---|
| AISS_14 | Có bài / PPTX thì mới chấm vế 1 trang. UI «Không tạo được bài thuyết trình» (L-10) → Blocked, chưa đo số trang. Không Failed. Failed L-10 chỉ ở AISS_08 và AISS_30. |
| AISS_15 | [PENDING Qs3] QA cấm case nặng → Not test. Khi được chạy: có kết quả thì ghi nhận, không bịa SLA. L-10 → Blocked, chưa đo vế 40 trang. Không Failed vì L-10. |
| AISS_23 | [PENDING Qs5] Không control đính kèm → Not test. Có control và có PPTX → chấm được. L-10 → Blocked, chưa đo vế tài liệu nguồn. Không Failed vì L-10. |
| AISS_24 | Chấm riêng vế loading/đóng gói. Thấy loading rồi mới hiện message L-10 → Passed vế loading. Không Failed vì không có PPTX. Không loading và không message → Failed. |
| AISS_25 | Chỉ chạy khi đã có file PPTX. Có file, mở được → Passed. Có file, không mở được → Failed (vế file). Chưa có file vì L-10 → Blocked, không Failed. |
| AISS_29 | Đang tạo mà F5 rồi job còn trong lịch sử/kết quả → Passed vế Qg3. Message L-10 trước khi kịp thấy job → Blocked vế «job tiếp tục», không Failed «mất hẳn». |
| AISS_32 | Có thẻ đúng prompt → Passed. L-10 không tạo được → Blocked. Không Failed. |
| AISS_33 | Đã có bản ghi do chính case tạo (xem #10). Tên = đoạn đầu prompt. L-10 → Blocked. |
| AISS_34 | Mở đúng phiên vừa tạo. L-10 → Blocked. |
| AISS_35 | F5 xong vẫn thấy đúng chuỗi prompt. L-10 không tạo được → Blocked, không Failed «mất lịch sử». |

### #3 · AISS_30 — Recheck L-10 ×3 thiếu prompt và thiếu cách chấm
**Severity:** 🔴 Critical · **Kỹ thuật:** EG
**Vấn đề:** `testData` chỉ nói «prompt ổn định», không có `QA-AUTOTEST AISS_30 <RUN_ID>`. `afterCase` lại tìm đúng chuỗi đó → 0 dòng = sạch giả (R-49, D-02). Expected chỉ nói «Khác nhau → Flaky». Ba lần cùng Fail là lỗi ổn định, không phải Flaky (luật kho: Flaky khi 3 lần đổi ít nhất 1 lần). Ba lần cùng Pass cũng không được ghi một chữ. Không có hậu tố từng lần nên ba job dẫm lên nhau.
**Đề xuất:** Thay `testData`, `steps`, `expectedResult`, `afterCase` bằng:

```
testData: Mẫu Báo cáo kết quả, 8 trang. Ba lần độc lập. Lần n dùng prompt «QA-AUTOTEST AISS_30 <RUN_ID> L<n> báo cáo kết quả công tác UBND xã Minh Phú». <RUN_ID> = yyyyMMddHHmm của lần đó. Hậu tố L1 / L2 / L3 đứng sau <RUN_ID>.

steps:
1. Lần 1: card hub → mẫu Báo cáo kết quả → 8 trang → dán prompt L1 → Gửi → ghi Pass hoặc Fail + message + ảnh.
2. Lần 2, prompt L2, cùng các bước.
3. Lần 3, prompt L3, cùng các bước.
4. Ghi bảng 3 dòng vào kết quả thực tế.

expectedResult:
- 3/3 Fail cùng kiểu «Không tạo được bài thuyết trình» → Failed (L-10 ổn định trên build này). Không ghi Flaky.
- 3/3 Pass (có Tải PPTX) → Passed. Ghi «không tái hiện trên build này». Không đóng bug (H-02).
- Lệch ít nhất 1/3 → Flaky. Ghi đủ 3 dòng. Không đóng bug (H-02).
- Card/URL 404 → Blocked L-05, không chạy 3 lần.

afterCase: Với từng chuỗi «QA-AUTOTEST AISS_30 <RUN_ID> L1», L2, L3: phải tìm thấy bản ghi trước khi dọn. Chưa có nút xóa → ghi ID từng lần, không kết luận đã sạch.
```

### #4 · AISS_10, AISS_11 — BVA gộp biên hợp lệ và biên vi phạm
**Severity:** 🟡 Major · **Kỹ thuật:** BVA
**Vấn đề:** Spec ghi số trang từ 1 đến 40. Gắn BVA cho 1 và 40 là đúng, không phải số bịa. Mỗi case lại vừa đặt biên hợp lệ vừa «Thử <1 / >40 nếu UI cho» mà không ghi 0 và 41. Một expected cho hai câu hỏi: nhận 1 có đúng không, và chặn dưới 1 có đúng không. Control không gõ được số dưới 1 thì vế «Không nhận <1» tự Pass (E-01). R-11 và R-51: giá trị vi phạm là một case, sát biên.
**Đề xuất:** Thu AISS_10 và AISS_11 còn biên hợp lệ. Case 0 và 41 nối cuối (#21, #22), không đánh lại ID.

```
AISS_10
testData: Số trang = 1
steps:
1. Đặt số trang = 1.
2. Đọc lại ô.
3. Evidence.
expectedResult: Ô hiển thị 1 và giữ 1. Không thử 0 ở case này.

AISS_11
testData: Số trang = 40
steps:
1. Đặt số trang = 40.
2. Đọc lại ô.
3. Evidence.
expectedResult: Ô hiển thị 40 và giữ 40. Không thử 41 ở case này.
```

### #5 · AISA_15 — Gộp dọc và vuông, ngưỡng «gần 1:1»
**Severity:** 🟡 Major · **Kỹ thuật:** EG
**Vấn đề:** Một lần chạy không biết đang đo dọc hay vuông. «Gần 1:1» không có dung sai trong spec. Tự chấm theo cảm giác là tự chọn ngưỡng (K-01, R-01). AISA_14 (ngang: width ≥ height) đo được, giữ.
**Đề xuất:** Thay expected AISA_15:

```
Chọn đúng một tỉ lệ khác ngang và ghi nhãn đã chọn.
- Nhãn dọc: height > width → Passed vế hướng. width > height → Failed.
- Nhãn vuông: ghi width và height. Không chấm đạt/không đạt theo tỉ lệ vì spec chưa có dung sai.
Không ảnh → Blocked. L-09 đã đóng: message «Tạo ảnh không thành công» → Failed ở case này.
```

`testData` đổi thành: `Một tỉ lệ dọc hoặc một tỉ lệ vuông, ghi nhãn. Prompt «QA-AUTOTEST AISA_15 <RUN_ID> nền xám trơn». <RUN_ID> = yyyyMMddHHmm`

### #6 · AISA_06 và AISA_35 — Trùng vế «có ảnh thật»
**Severity:** 🟡 Major · **Kỹ thuật:** EG · **R-13**
**Vấn đề:** AISA_06 đã Gửi và chấm ảnh thật. AISA_35 Gửi lần nữa và chấm lại ảnh thật, chỉ thêm loading. Fail tạo làm hai case P0 cùng Failed một nguyên nhân.
**Đề xuất:** AISA_06 giữ nguyên (happy path ảnh). Thay expected AISA_35:

```
Chỉ chấm vế loading: sau Gửi phải thấy trạng thái đang tạo, rồi mới tới kết quả hoặc message. Không loading và không message → Failed.
Vế «có ảnh thật / message tạo ảnh không thành công» không chấm ở đây — xem AISA_06.
```

### #7 · AISA_31, AISS_18, AISM_21 — Assert «không gửi» mà không Preserve log
**Severity:** 🟡 Major · **Kỹ thuật:** EP
**Vấn đề:** AISA_30 đã mở Network Preserve log trước. Ba case trống prompt còn lại bảo disabled / không gửi nhưng không mở log trước bước 1 (R-17). Nhìn nút rồi kết luận «không gửi» là Pass giả nếu nút vẫn bắn request.
**Đề xuất:** Thêm vào `prerequisites` của AISA_31, AISS_18, AISM_21:

```
- Mở DevTools → Network, tick Preserve log, trước bước 1.
```

Thay expected (cùng ý, giữ tên nút Gửi):

```
Nút Gửi disabled, hoặc enabled nhưng Network không có request tạo. Có request tạo → Failed (lệch Qg1 / D-09). Quên Preserve log → Blocked vế Network, không Passed.
```

### #8 · AISA_46, AISA_47, AISS_36, AISS_37, AISM_39, AISM_40 — Quota chỉ đọc UI
**Severity:** 🟡 Major · **Kỹ thuật:** EG
**Vấn đề:** Qg5 đã kế thừa D-09: đối chiếu UI và API/admin. Sáu case chỉ ghi «đọc quota». AISV đã có câu chấm sẵn cho việc này.
**Đề xuất:** Thêm bước `Đối chiếu số trên UI với API hoặc màn admin.` và nối vào expected:

```
UI đổi đúng chiều (thành công thì giảm; fail thì không giảm). Đối chiếu API hoặc admin (D-09 / Qg5): số UI khớp nguồn đó. Lệch → Failed. Chưa lấy được API/admin trong lượt → Blocked riêng phần đối chiếu, vẫn chấm chiều đổi trên UI.
```

AISS_36 giữ thêm câu đã có: L-10 → Blocked cả case. AISS_37 giữ: L-10 là cách gây fail; nếu fail mà UI vẫn trừ lượt → Failed.

### #9 · Case có Gửi nhưng chuỗi dọn không nằm trong prompt
**Severity:** 🟡 Major · **Kỹ thuật:** EG
**Vấn đề:**
- AISA_23: «thêm QA-AUTOTEST … nếu cần», `afterCase` vẫn tìm chuỗi đó.
- AISA_25: prompt là mẫu placeholder, không có chuỗi, `afterCase` vẫn tìm `QA-AUTOTEST AISA_25 <RUN_ID>`.
- AISA_36, AISA_37, AISS_26, AISM_30: có bước Gửi, không có prompt nhận diện. Tạo nhầm thành công thì không dọn được.

**Đề xuất:**

```
AISA_23 testData: Mẫu Sự kiện đã sửa hết chỗ bôi vàng. Prompt bắt buộc chứa «QA-AUTOTEST AISA_23 <RUN_ID>». <RUN_ID> = yyyyMMddHHmm. Không dùng chữ «nếu cần».

AISA_25 testData: Mẫu có bôi vàng, giữ placeholder. Nếu ô còn sửa được, thêm vào cuối «QA-AUTOTEST AISA_25 <RUN_ID>» mà không xóa placeholder. <RUN_ID> = yyyyMMddHHmm.
afterCase AISA_25: Tìm đúng «QA-AUTOTEST AISA_25 <RUN_ID>». Ô khóa không chèn được → ghi ID phiên đang thấy, không kết luận sạch khi chưa thấy bản ghi.

AISA_36, AISA_37, AISS_26, AISM_30 — thêm vào testData:
Prompt «QA-AUTOTEST <MÃ> <RUN_ID> mô tả ngắn hợp lệ». <RUN_ID> = yyyyMMddHHmm.
Sau case (cả khi Fail/Blocked): tìm chuỗi đó. Thấy bản ghi thì ghi ID. Chưa có nút xóa → không kết luận đã xóa.
```

`<MÃ>` = đúng ID case (AISA_36, AISA_37, AISS_26, AISM_30).

### #10 · AISA_43, AISA_44, AISS_33, AISS_34, AISM_36, AISM_37 — Đọc lịch sử mà không tự tạo
**Severity:** 🟡 Major · **Kỹ thuật:** CL
**Vấn đề:** Test data kiểu «bản ghi vừa tạo» / «một bản ghi nhận diện được». Chạy lẻ thì không có gì để đọc (R-38, R-22). AISS_33/34 còn thiếu câu L-10 → Blocked (đã nằm ở #2).
**Đề xuất:** Mỗi case tự Gửi một prompt rồi mới đọc. Mẫu `testData` + bước:

```
testData: Prompt «QA-AUTOTEST <MÃ> <RUN_ID> báo cáo công tác quý IV UBND xã Minh Phú, phần mô tả dài để thấy tên bị cắt». <RUN_ID> = yyyyMMddHHmm. <MÃ> = ID case.

steps:
1. Gửi prompt trên và đợi xong (thành công hoặc message).
2. Làm đúng việc của case (đọc tên / mở lại).
3. Evidence.
```

Expected tên (AISA_43, AISS_33, AISM_36):

```
Tên bản ghi bằng đoạn đầu của đúng prompt vừa gửi, ngắn hơn full prompt. Tên không chứa đoạn đầu đó → Failed. Không tạo được (ảnh: message lỗi → Failed case này vì L-09 đã đóng; slide: L-10 → Blocked).
```

Expected mở lại (AISA_44, AISS_34, AISM_37):

```
Mở đúng bản ghi vừa gửi, thấy lại prompt hoặc file của «QA-AUTOTEST <MÃ> <RUN_ID>». Bản ghi khác → Failed. Slide L-10 → Blocked.
```

Thêm `afterCase` cùng mẫu các case tạo khác (tìm chuỗi, chưa có nút xóa thì ghi ID).

### #11 · AISM_05, AISM_06, AISM_11, AISM_12, AISM_13, AISM_14 — Radio không đi từ trạng thái ngược
**Severity:** 🟡 Major · **Kỹ thuật:** EP
**Vấn đề:** R-46 / luật AISV: case chọn giá trị hợp lệ phải đi từ trạng thái khác rồi mới chọn. AISM_02 và AISM_03 làm đúng. AISM_05 ghi «nếu cần» và bước chỉ «Click Ngắn». AISM_06, AISM_11–14 cùng kiểu. Mặc định đang là giá trị đó thì click một lần vẫn Pass dù control hỏng.
**Đề xuất:**

```
AISM_05 steps:
1. Chọn Chuẩn. Xác nhận Chuẩn đang active.
2. Click Ngắn.
3. Evidence.
expectedResult: Sau bước 2, Ngắn active và Chuẩn không active.

AISM_06 steps:
1. Chọn Ngắn. Xác nhận Ngắn đang active.
2. Click Chuẩn.
3. Evidence.
expectedResult: Sau bước 2, Chuẩn active và Ngắn không active.

AISM_11 steps:
1. Chọn một thể loại khác Pop (ghi nhãn).
2. Click Pop.
3. Evidence.
expectedResult: Pop active, thể loại bước 1 không còn active. Không có thể loại khác Pop → Blocked Qm3.

AISM_12 / AISM_13 / AISM_14: cùng bước, thay Pop bằng Ballad / EDM / Lofi.
```

### #12 · AISM_15 — EP «Vui hoặc Êm dịu»
**Severity:** 🟡 Major · **Kỹ thuật:** EP
**Vấn đề:** Một case, hai đại diện. Tester chọn một giá trị là Passed, giá trị kia không bị đo. Tag EP cần một đại diện rõ.
**Đề xuất:** Đổi AISM_15 thành chỉ «Vui». Êm dịu là case nối cuối #25.

```
caseName: Chọn Tâm trạng Vui từ Tự động
testData: Từ Tự động → Vui
steps:
1. Nếu đang không phải Tự động, chọn lại Tự động.
2. Click Vui.
3. Evidence.
expectedResult: Vui active, Tự động không active. Không có Vui trên UI → Blocked Qm3.
```

### #13 · AISS_22 — Hai file sai trong một case
**Severity:** 🟡 Major · **Kỹ thuật:** EP
**Vấn đề:** `testData` là «.exe hoặc .txt». R-51: mỗi giá trị sai một case. Qs5 chưa chốt định dạng; .txt có thể là tài liệu hợp lệ. Gộp thì không biết file nào bị chặn.
**Đề xuất:**

```
testData: [PENDING Qs5] Một file .exe. Không dùng .txt ở case này.
steps:
1. Chọn file .exe.
2. Evidence.
expectedResult: [PENDING Qs5] UI từ chối .exe hoặc báo không đúng định dạng — chép nguyên văn, không bịa câu chữ. Không control đính kèm → Not test. .txt để sau khi Qs5 chốt.
```

### #14 · AISA_09 — Mặc định «Tự động» không bị Failed
**Severity:** 🟡 Major · **Kỹ thuật:** CL
**Vấn đề:** Blueprint lá 09 là «Mặc định Tự động», không có ⚠. Qa2 chỉ hỏi danh sách tỉ lệ (lá 10–12). Expected hiện tại: active khác «Tự động» thì chép, không Failed. Sai mặc định sẽ Passed.
**Đề xuất:**

```
expectedResult: Đúng một tỉ lệ active và nhãn là «Tự động». Nhãn khác → Failed. Hai active cùng lúc → Failed. Danh sách các tỉ lệ còn lại thuộc Qa2, không chấm ở case này.
```

AISA_01 và AISA_16 giữ PENDING Qa1 / Qa3.

### #15 · AISA_39, AISM_33 — «Failed/Blocked» cho nút tải
**Severity:** 🟡 Major · **Kỹ thuật:** CL
**Vấn đề:** Expected «Không nút tải → Failed/Blocked» không chốt được một kết quả. Format file còn Qa7 / Qm7 thì chỉ khóa phần format (R-58). Nút tải sau khi đã có kết quả là việc case này đo.
**Đề xuất:**

```
AISA_39 expectedResult: Đã có ảnh kết quả mà có nút tải, file về máy mở được bằng trình xem ảnh → Passed. Ghi đuôi file quan sát được. [PENDING Qa7] đuôi khác dự đoán thì không Failed phần format. Đã có ảnh mà không có nút tải → Failed. Chưa có ảnh → Blocked.

AISM_33 expectedResult: Đã có audio mà có nút tải, file về máy mở/nghe được → Passed. Ghi đuôi file. [PENDING Qm7] không Failed phần format. Đã có audio mà không có nút tải → Failed. Chưa có audio → Blocked.
```

### #16 · AISA_21, AISA_22 — Không chạy lẻ được
**Severity:** 🟡 Major · **Kỹ thuật:** CL
**Vấn đề:** AISA_21 tiên quyết «Đã chọn mẫu Sự kiện (AISA_20)» và bước chỉ quan sát ô. Chạy lẻ thì không có prompt mẫu. AISA_22 cùng kiểu.
**Đề xuất:**

```
AISA_21 prerequisites: bỏ câu «Đã chọn mẫu (AISA_20)».
steps:
1. Mở Thư viện câu lệnh mẫu, chọn Sự kiện (cùng thao tác AISA_20, làm lại trong case này).
2. Quan sát ô prompt.
3. Evidence.
expectedResult: Giữ nguyên expected hiện tại.

AISA_22 steps: bắt đầu bằng bước 1 của AISA_21, rồi mới click từng chỗ bôi vàng và sửa «Ngày hội Đại đoàn kết» / «UBND xã Minh Phú».
```

### #17 · AISA_32, AISM_22 — Số ~2000 và ~1500 không phải biên
**Severity:** 🟢 Minor · **Kỹ thuật:** EG
**Vấn đề:** Tag EG là đúng (không gắn BVA). Hai độ dài khác nhau, không có trong spec. AISA_32 chấm «Chấp nhận» như thể 2000 là mức được bảo đảm. AISM_22 mềm hơn («chấp nhận hoặc ghi nhận cắt») — giữ hướng đó.
**Đề xuất:** AISA_32 expected đổi thành:

```
Dán một chuỗi dài (khoảng 2000 ký tự, lặp «QA-AUTOTEST »). Không chấm theo mốc 2000. Crash hoặc 5xx trên UI → Failed. Cắt, chặn, hoặc nhận hết → ghi nguyên văn, Passed phần «không crash». Không kết luận hệ thống không có MAX.
```

AISM_22: thêm câu «~1500 chỉ là độ dài thăm dò, không phải ngưỡng.»

### #18 · AISM_24 và AISM_28 — Trùng lượt tạo
**Severity:** 🟢 Minor · **Kỹ thuật:** EG · **R-13**
**Vấn đề:** AISM_24 đã tạo và chấm có audio. AISM_28 tạo thêm một lượt chỉ để thấy loading, expected không nói rõ là bỏ qua vế audio.
**Đề xuất:** Expected AISM_28:

```
Sau Gửi phải thấy trạng thái đang tạo. Không thấy trạng thái và không có message → Failed. Có audio hay không không chấm ở case này — xem AISM_24.
```

### #19 · AISM_18 — Tên case nói «tạo nhạc», bước chỉ nhập
**Severity:** 🟢 Minor · **Kỹ thuật:** EP
**Vấn đề:** Tên «Nhập prompt tiếng Việt hợp lệ — tạo nhạc». Steps: nhập và nhìn ô. Không Gửi. Tester có thể Gửi thừa và trừ lượt.
**Đề xuất:** Đổi `caseName` thành `Nhập prompt tiếng Việt hợp lệ — ô hiển thị đủ dấu`. Thêm vào expected: `Không bấm Gửi ở case này.`

### #20 · AISM_27 — So với AISM_26 mà không ghi tiên quyết
**Severity:** 🟢 Minor · **Kỹ thuật:** EG · **R-22**
**Vấn đề:** Expected «so với AISM_26 nếu cùng batch» trong khi tiên quyết không nói đã chạy AISM_26. Qm6 chưa có số giây — giữ «không Failed theo ngưỡng».
**Đề xuất:** Thêm tiên quyết:

```
- Vế so độ dài chỉ làm khi AISM_26 đã chạy trong cùng batch và có số giây ghi được. Chưa chạy AISM_26 → bỏ vế so, vẫn ghi giây của case này, không Failed.
```

## Đối chiếu Blueprint

| Nhánh blueprint | TC | Trạng thái |
|---|---|---|
| UC-A01…A07 lá AISA_01–48 | AISA_01–48 | Khớp lá. Lệch chất lượng: #5 #6 #7 #8 #9 #10 #14 #15 #16 |
| UC-B01 lá 01–02 route L-05 | AISS_01, AISS_02 | Khớp. Giữ Failed 404 ở hai case này |
| UC-B01 lá 03 trở đi | AISS_03–37 | Có mặt. Cách vào màn sai URL L-05 → #1 |
| UC-B02 happy path + L-10 | AISS_08 | Khớp. Giữ là case Failed L-10 một lần |
| UC-B03 BVA 1 và 40 | AISS_10, AISS_11 | Có số đúng spec. Gộp biên vi phạm → #4. 0 và 41 không có trong cây đã duyệt → #21 #22 (phát sinh, không phải lá thiếu) |
| UC-B05 PPTX / flaky ×3 | AISS_25, AISS_30 | Có mặt. #2 và #3 |
| UC-B06 | AISS_31–37 | Có mặt. AISS_31 và AISS_36 đã Blocked khi L-10 |
| UC-C01…C05 lá AISM_01–40 | AISM_01–40 | Khớp lá. Lệch: #7 #8 #9 #10 #11 #12 #15 #18 #19 #20 |
| Happy path ảnh AISA_23, 07, 08, 14/15, 46 | đủ ID | Khớp. Prompt có dấu, có RUN_ID (AISA_23 còn «nếu cần» → #9). Không tái hiện L-09 |
| Happy path slide AISS_01/02, 08/25, 30 | đủ ID | Khớp ID. Chưa chạy được sạch vì #1 #2 #3 |
| Happy path nhạc AISM_24, 25, 39 | đủ ID | Khớp. AISM_26/27 không bịa giây |
| ET-AISA-01/02, ET-AISS-01/02, ET-AISM-01/02 | — | Chưa có trong 3 file draft → #27 |
| Ngoài phạm vi (video, Danh mục, lane security, AIST cũ) | không sinh | Khớp Qg7 |

Không có TC nào nằm ngoài cây đã duyệt.

## Missing / case phát sinh (chưa có trong draft)

Không thiếu lá đã đánh số. Các mục dưới là case nên nối **cuối** sheet, không đánh lại ID cũ.

### #21 · [MISSING] AISS_38 — Số trang = 0
**Severity:** phát sinh (đi cùng #4) · **Kỹ thuật:** BVA
**Lý do:** Spec «từ 1 đến 40». 0 là biên−1, không phải số bịa.
**Nội dung:**

```
id: AISS_38
caseName: Nhập số trang 0 — không giữ giá trị dưới min
priority: P1
technique: BVA
coverage: Boundary
testData: Số trang nhập 0
steps:
1. Vào form bằng card hub.
2. Nhập hoặc giảm tới 0.
3. Đọc lại ô. Evidence.
expectedResult: Ô không giữ 0. Ghi cơ chế thật: không nhập được, tự về 1, hoặc có báo. Giữ 0 → Failed. Route 404 → Blocked L-05.
```

### #22 · [MISSING] AISS_39 — Số trang = 41
**Severity:** phát sinh (đi cùng #4) · **Kỹ thuật:** BVA

```
id: AISS_39
caseName: Nhập số trang 41 — không giữ giá trị trên max
priority: P1
technique: BVA
coverage: Boundary
testData: Số trang nhập 41
steps:
1. Vào form bằng card hub.
2. Nhập 41.
3. Đọc lại ô. Evidence.
expectedResult: Ô không giữ 41. Ghi cơ chế thật. Giữ 41 → Failed. Route 404 → Blocked L-05. Không Gửi tạo 41 trang.
```

### #23 · [MISSING] AISS_40 — Prompt chỉ khoảng trắng
**Severity:** phát sinh · **Kỹ thuật:** EP
**Lý do:** Ảnh đã có AISA_31. Slide mới có prompt rỗng (AISS_18). Qg1 dễ lọt nếu chỉ space vẫn Gửi được.

```
id: AISS_40
caseName: Prompt chỉ khoảng trắng — không gửi được
priority: P0
technique: EP
coverage: Validation
prerequisites: Preserve log trước bước 1. Vào form bằng card.
testData: «   »
expectedResult: Gửi disabled hoặc không có request tạo. Có request tạo → Failed. Quên Preserve log → Blocked vế Network.
```

### #24 · [MISSING] AISM_41 — Prompt chỉ khoảng trắng
**Severity:** phát sinh · **Kỹ thuật:** EP
Cùng nội dung #23, đổi ID AISM_41, route `/ai-studio/tao-nhac`.

### #25 · [MISSING] AISM_42 — Tâm trạng Êm dịu
**Severity:** phát sinh (đi cùng #12) · **Kỹ thuật:** EP

```
id: AISM_42
caseName: Chọn Tâm trạng Êm dịu từ Tự động
priority: P1
technique: EP
coverage: Positive
steps:
1. Đang Tự động (chọn lại nếu cần).
2. Click Êm dịu.
3. Evidence.
expectedResult: Êm dịu active, Tự động không active. Không có trên UI → Blocked Qm3.
```

### #26 · [MISSING] Emoji tách riêng — AISA_49, AISS_41, AISM_43
**Severity:** phát sinh (nice-to-have) · **Kỹ thuật:** EP
**Lý do:** R-36. AISA_29 cố ý ghi «không emoji» nên chưa đo emoji. Không có trong cây đã duyệt; chỉ thêm nếu QA muốn cùng mức AISV_84.

```
caseName: Prompt có emoji — không crash, chuỗi còn trong ô
testData: «QA-AUTOTEST <MÃ> <RUN_ID> 😀» — không Gửi
expectedResult: Ô còn emoji, không crash. Không chấm nội dung ảnh/slide/nhạc.
coverage: Negative
```

### #27 · [MISSING] Sáu charter ET
**Severity:** thiếu so với blueprint, ngoài 125 TC
ET-AISA-01, ET-AISA-02, ET-AISS-01, ET-AISS-02, ET-AISM-01, ET-AISM-02 không nằm trong 3 file JSON. Nếu đợt này chỉ xuất TC thì ghi nhận, viết charter ở file riêng. Nếu gói đã cam kết 6 charter thì chưa xong.

## Duplicated Test Cases

- AISA_06 và AISA_35: cùng chấm «có ảnh thật». Giữ AISA_06. AISA_35 chỉ còn vế loading (#6).
- AISM_24 và AISM_28: cùng một lượt tạo. Giữ AISM_24 cho audio. AISM_28 chỉ còn loading (#18).
- AISS_08 và AISS_25 không xóa. AISS_25 bỏ quyền Failed L-10 (#2). Không phải bản sao nguyên văn: 08 chấm tạo được, 25 chấm mở file.

AISA_30 (rỗng) và AISA_31 (space) **không** trùng — hai dữ liệu khác nhau, blueprint có cả hai lá.

## Weak Assertions

Đã nằm trong các số trên, thay bằng câu viết sẵn:

- AISA_09 «không Failed» khi khác Tự động → #14
- AISA_15 «gần 1:1» → #5
- AISS_10/11 «nếu UI cho» → #4
- AISA_39 / AISM_33 «Failed/Blocked» → #15
- AISS_30 «Khác nhau → Flaky» → #3
- AISA_23 «nếu cần» → #9

## Coverage Report

### Kỹ thuật (đếm trên `groups`, mỗi ID một lần)

| Feature | EP | BVA | DT | ST | EG | CL | ET trong JSON |
|---|---|---|---|---|---|---|---|
| AISA (48) | 12 | 0 | 0 | 1 | 16 | 19 | 0 |
| AISS (37) | 7 | 2 | 0 | 1 | 16 | 11 | 0 |
| AISM (40) | 11 | 0 | 0 | 1 | 12 | 16 | 0 |

BVA = 0 ở ảnh và nhạc là đúng: không có số giây, không có MAX ký tự. Slide BVA chỉ 1 và 40.

### Coverage Category

Các nhãn gặp: Happy path, Positive, Negative, Validation, Boundary, Business rule, Combination, State transition, Error handling, Output conformance.

Không có nhãn `Functional`.

### Happy path đã có

| Bảng blueprint | ID | Ghi chú |
|---|---|---|
| Ảnh + mẫu Sự kiện + bôi vàng | AISA_23 | RUN_ID đang «nếu cần» (#9) |
| Biểu đồ số liệu | AISA_07 | Đạt |
| Infographic quy trình | AISA_08 | Đạt |
| Tỉ lệ → đo khung | AISA_14, AISA_15 | AISA_15 xem #5 |
| Quota ảnh | AISA_46 | Thiếu vế API (#8) |
| Card + URL slide | AISS_01, AISS_02 | Đạt |
| Báo cáo kết quả + PPTX | AISS_08, AISS_25 | #2 |
| L-10 ×3 | AISS_30 | #3 |
| Nhạc không lời + Lofi | AISM_24 | Đạt |
| Nhạc có lời | AISM_25 | PENDING Qm5 đúng chỗ |
| Quota nhạc | AISM_39 | Thiếu vế API (#8) |

### Việc đã làm đúng (không sửa)

- Tiếng Việt có dấu trên tên, bước, expected. Không có câu không dấu kiểu «nguoi choi».
- Qg1–Qg6 gắn D-09; Qa/Qs/Qm giữ PENDING, có lối Blocked / Not test.
- L-09 không còn khóa cụm ảnh. AISA_06 Fail khi «Tạo ảnh không thành công» là đúng vì bug đã đóng.
- Prompt tạo có dạng `QA-AUTOTEST <MÃ> <RUN_ID>` trên đa số case Gửi thành công.
- AISS_31, AISS_36 đã Blocked khi L-10.
- AISM_26, AISM_27 ghi giây, không Failed theo ngưỡng Qm6.
- Không sinh Danh mục, không lane security, không đụng AIST cũ.

## Cách chọn sửa

`tất cả` · `#1,#3` · `trừ #17` · `bỏ qua`.

Chưa chọn thì không sửa JSON.

---

**[Jordan] Hoàn thành review.**
Bộ TC đạt **6/10**. Có **3 Critical**, **13 Major**, **4 Minor**.
Ưu tiên cao nhất: AISS_03–37 đang mở URL 404 (L-05), và L-10 bị Failed ngoài AISS_08 / AISS_30.
- Báo cáo: `projects/Lumina/testcases/ai-studio-shared/review_jordan_anh-slide-nhac_20261116.md`
