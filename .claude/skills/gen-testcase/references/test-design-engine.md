# QA Test Design Engine — quy trình bắt buộc cho MỌI mode

> Chốt 2026-10-01 từ khung "QA Test Design Engine" QA Lead gửi. Áp lần đầu cho Report Academy
> (learnings R-07..R-14). File này là **khung tư duy**, các file khác giữ chi tiết:
> kỹ thuật → `techniques.md` · format cột → `tc-format.md` · phân quyền → `authz-depth.md` ·
> case theo từng loại control → `checklist_case_theo_loai_control.md` (bắt buộc, giữ nguyên toàn bộ) ·
> responsive → `responsive-testing.md` · bài học → `learnings.md`. Quy chuẩn trường thông tin `quy-chuan-truong-thong-tin.md` tạm không dùng,
> chỉ đọc khi user yêu cầu.

Mục tiêu **không phải** sinh nhiều case. Mục tiêu là bộ case **phủ requirement cao, test data mạnh,
edge case tốt, ít trùng lặp**. Nhiều case hơn ≠ phủ tốt hơn.

---

## 0. Pipeline — KHÔNG nhảy thẳng Requirement → Test Case

```
Requirement
 → 1 Phân tích requirement      → 2 Business rule
 → 3 Scope & rủi ro             → 4 Chọn kỹ thuật
 → 5 Thiết kế scenario          → 6 Thiết kế test data
 → 7 Điều kiện chéo / module chéo
 → 8 Sinh test case             → 9 Ma trận phủ
 → 10 Tìm gap                   → 11 Review vòng 2 + tối ưu → Bộ case cuối
```

Ánh xạ vào mode: manual = bước 1–7 nằm trong Blueprint (cổng cứng) · tcgen = bước 1–2 là atom,
3 là risk, 9 là coverage-matrix, 10–11 là critic · otd = bước 1–2 là đọc UC/BR/CBR/EC.
Mode nào cũng phải **có đủ dấu vết** của 11 bước, không được bỏ bước.

---

## 1. Phân tích requirement — checklist trích xuất

Trước khi viết case, lập bảng hiểu requirement, đủ các mục (mục spec không nói → `UNSPECIFIED`):

Functional requirement · Business rule · Input field · Output/kết quả · Precondition ·
Postcondition · Dependency · Validation rule · Permission · User role · Status/state ·
Error handling · Tích hợp ngoài · Notification · Lưu trữ dữ liệu · Audit/history · Ảnh hưởng module khác.

Spec có UI: thêm Responsive (nền tảng, trình duyệt, viewport, breakpoint, hướng màn hình, zoom, Figma/baseline) theo `responsive-testing.md` §1.

## 2. Business rule

Mỗi rule một ID (`BR-xx`, hoặc dùng ID có sẵn trong spec). Mỗi rule phải có **case positive + case
negative** nếu áp dụng được. Rule không được viết rõ hoặc chưa được xác nhận → gắn nhãn, **không đổi
thành expected**:

| Nhãn | Khi nào | Expected ghi gì |
|---|---|---|
| `UNKNOWN` | spec im lặng hoàn toàn | không sinh case chấm Pass/Fail; đưa vào Pending Clarifications |
| `PENDING Q&A #n` | đã đặt câu hỏi cho BA/PO/Dev | `[PENDING Q&A #n] ghi nhận hành vi thực tế` — mỗi PENDING có dòng Q&A tương ứng |
| `ASSUMPTION` | suy từ kinh nghiệm (error guessing) | `[ASSUMPTION — error guessing] …`, không dùng một mình để chấm Fail |

**Không bao giờ tự trả lời một Pending Clarification.**

## 3. Scope & rủi ro

- **In scope** — mọi thứ requirement tác động trực tiếp.
- **Out of scope** — phần spec loại trừ rõ (ghi nguồn).
- **Impacted areas** — chỉ ghi khu vực có liên quan thật, không bịa dependency: UI · backend quan sát
  được từ UI · dữ liệu lưu trữ · authentication · authorization · notification · session · navigation ·
  module liên quan · bản ghi cũ vs bản ghi mới · search/filter/list/detail · mobile/responsive (nếu có).
- **Responsive** — với spec có UI, xếp hạng luồng trọng yếu và component rủi ro cao (`responsive-testing.md` §3.1).
- Chấm rủi ro (xác suất × tác động) cho từng cụm → căn cứ để gán Priority (mục 9).

## 4. Chọn kỹ thuật — KHÔNG dùng một khuôn cho mọi requirement

Kỹ thuật chọn theo đặc điểm requirement (chi tiết ở `techniques.md`):

| Requirement có | Kỹ thuật |
|---|---|
| field có tập giá trị | `EP` |
| số / độ dài / số lượng / ngày / giới hạn / số lần thử | `BVA` (7 điểm, xem mục 6) |
| ≥2 điều kiện quyết định kết quả | `DT` |
| workflow / status | `ST` — hợp lệ, không hợp lệ, nhảy cóc, lặp lại, quay lui |
| nhiều tham số độc lập, tổ hợp lớn | `PW` Pairwise |
| role × action | ma trận quyền — `authz-depth.md` |
| UI responsive | `EP` viewport · `BVA` breakpoint · `PW` · `ST` xoay màn · `CL` · `ET` — `responsive-testing.md` |
| luôn luôn | `EG` Error guessing + Negative |

## 5. Thiết kế scenario — gom theo 12 nhóm TRƯỚC khi viết case chi tiết

1 Happy path · 2 Positive variation · 3 Negative · 4 Boundary · 5 Validation · 6 Business rule ·
7 Permission/Role · 8 State transition · 9 Combination · 10 Error handling · 11 Cross-module ·
12 Regression impact.

Nhóm nào không áp dụng → ghi "N/A — lý do". Hai scenario test **cùng một hành vi** → gộp.
Tên nhóm này chính là giá trị cột **Coverage Category** của case.

## 6. Thiết kế test data — có chủ đích, không random

Với **mỗi input field** lập bảng data theo các lớp dưới (lớp nào không áp dụng thì bỏ, ghi lý do
nếu là lớp hay bị hỏi):

| Lớp | Giá trị cần cân nhắc |
|---|---|
| Hợp lệ | điển hình · min hợp lệ · max hợp lệ · giá trị thực tế đại diện (định dạng thật của hệ thống — R-10) |
| Không hợp lệ | sai định dạng · sai kiểu · giá trị sai · giá trị không hỗ trợ |
| Biên | `min−1 · min · min+1 · normal · max−1 · max · max+1` — **chỉ khi spec có số** |
| Rỗng / thiếu | chuỗi rỗng · null (bỏ chọn dropdown / xoá giá trị) · thiếu field (API) · chỉ khoảng trắng |
| Độ dài | 0 · 1 · min−1/min/min+1 · max−1/max/max+1 · cực lớn (≈10k ký tự, field không giới hạn) |
| Ký tự | space · space đầu/cuối · ký tự đặc biệt `' " \ < > & % _` · Unicode · tiếng Việt có dấu · hoa/thường · số · chữ+số · ký hiệu |
| Dữ liệu nghiệp vụ | đã tồn tại · không tồn tại · trùng · đã xoá · inactive · hết hạn · bị khoá · archived |

Không sinh mọi tổ hợp mù quáng — tổ hợp lớn thì dùng rủi ro + pairwise. Dữ liệu nghiệp vụ thiếu →
pending; dữ liệu thăm dò (chuỗi dài, emoji, `<script>`) → bắt buộc sinh (luật tối cao số 2).

### 6b. Cổng phủ control — bắt buộc trước khi in blueprint (R-23)

Mỗi UI control / input / tham số lập **một dòng** trong ma trận sau. Ô nào cũng phải có nội dung:
số TC, `–` kèm lý do, hoặc `⚠0` kèm câu hỏi `Qn`. **Ô trống = blueprint chưa được in.**

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| (tên control) | trạng thái ban đầu: giá trị/placeholder, focus, enable/disable, hiển thị | một giá trị thật đại diện, đi hết luồng tới kết quả thành công | mỗi lớp hợp lệ khác nhau: định dạng/ký tự hợp lệ ít gặp, hoa-thường, trim khoảng trắng đầu cuối, dán, mỗi dạng định danh, mỗi vai trò | sai định dạng, trống, sai giá trị | chỉ khi spec có số |

- Cột **Mặc định** và **Hợp lệ** không được gộp vào một case chạy từ đầu đến cuối. Case end-to-end
  chứng minh luồng; case theo control chứng minh **từng control** đúng. Hai loại không thay nhau.
- Dữ liệu nghiệp vụ để chạy case hợp lệ chưa có (tài khoản, bản ghi…) → **vẫn viết case**, expected
  ghi `[PENDING Qn]`, lúc chạy là `BLOCKED`. Không được bỏ case vì "chưa có tài khoản" (`K-02`).
- Cột **Biến thể hợp lệ** chỉ dùng giá trị mà spec/tài liệu đã nói là hợp lệ. Chưa chắc giá trị
  đó hợp lệ → `⚠0` + `Qn` (không tự quyết hợp lệ).
- Khi in blueprint, kèm cột đếm theo loại: số TC **mặc định · hợp lệ · không hợp lệ**. Nhánh nghiêng
  hẳn về không hợp lệ thì phải nói rõ lý do, không để QA tự phát hiện.

### 6c. Cổng happy path — không có thì không được in blueprint (R-23)

Happy path là nền: hệ thống chưa chứng minh chạy đúng với dữ liệu đúng thì mọi case lỗi phía sau
không có giá trị. Trước khi in blueprint, lập **bảng happy path** và điền đủ:

| Chiều | Phải có ít nhất 1 case thành công cho mỗi… |
|---|---|
| Use case / chức năng | UC (đường đi chính tới kết quả thành công, kiểm tra kết quả quan sát được) |
| Dạng đầu vào hợp lệ | mỗi dạng định danh / mỗi kiểu nhập khác nhau (vd username, email, số điện thoại) |
| Vai trò / quyền | mỗi nhóm vai trò dùng chức năng này |
| Lớp dữ liệu nghiệp vụ | mỗi lớp trạng thái dữ liệu mà spec/UI cho thấy có: đã tồn tại · không tồn tại · trùng · đã xóa · vô hiệu · bị khóa · hết hạn (lớp nào chưa có hiện tượng thì ghi `–` + lý do) |
| Vòng đời / phiên | chuỗi thành công đầy đủ: vào → dùng → thoát → vào lại; đổi người dùng |

Luật cứng:

1. UC nào chưa có case happy path = **Critical**, blueprint không được in.
2. Happy path phải đứng **đầu** nhóm trong blueprint và trong file xuất, trước các case lỗi.
3. Thiếu dữ liệu nghiệp vụ để chạy (tài khoản theo vai trò, tài khoản khóa/vô hiệu/đã xóa, bản ghi
   trùng) → **vẫn viết case**, dùng alias, expected `[PENDING Qn]` nếu chưa biết kết quả, lúc chạy
   là `BLOCKED`. **Cấm** ghi «chưa sinh vì thiếu tài khoản» (`K-02`). Chỉ được bỏ khi thiếu
   **ngưỡng số** (BVA → `⚠0` + `Qn`).
4. Kết quả mong đợi của happy path phải là hiện tượng quan sát được (URL, tên hiển thị, dữ liệu
   xuất hiện), không phải «hệ thống chạy đúng».
5. Số case happy path ghi riêng trong tổng kết blueprint: `happy / mặc định / hợp lệ khác /
   không hợp lệ`. Chỉ phủ lỗi mà happy path mỏng là blueprint chưa đạt.

### 6d. Dữ liệu của case luồng và logic — phải tạo mới (R-38)

Case kiểm **luồng trạng thái** hoặc **logic nghiệp vụ** (ai được thấy bản ghi, chuyển bước, hủy,
theo dõi, trả về, phân quyền theo trạng thái bản ghi) phải **tạo bản ghi mới ngay trong case**.

- Cấm viết tiên quyết kiểu «dùng hồ sơ có sẵn», «lấy một hồ sơ đang Đang xử lý», «dùng bản ghi tester khác đã tạo».
- Mỗi case một bản ghi mới. Không dùng chung một bản ghi cho nhiều case làm đổi trạng thái.
- Bước đầu của case là tạo bản ghi qua đúng lối sản phẩm đang test (màn tạo hoặc API tạo). Giá trị nhận diện mang tiền tố dọn được (mặc định `QA-AUTOTEST`).
- Cột Test Data ghi rõ: tạo mới trong case, không lấy bản ghi có sẵn.
- Lý do: bản ghi đang nằm trên môi trường có thể là rác từ logic cũ, hoặc tester khác đang kiểm cùng lúc. Lấy sẵn rồi kết luận sẽ loạn.

Không áp cho case chỉ soi giao diện, bộ lọc, thứ tự cột, định dạng ô, thông báo validation. Những case đó được dùng dữ liệu đang hiển thị.

### 6e. Responsive — khi spec có UI

Chọn case theo 3 tầng Mandatory / Recommended / Advanced và 8 chiều của `responsive-testing.md`.
Viewport, zoom, OS scaling là điều kiện đo. Dữ liệu nội dung dài, tiếng Việt, ảnh, tập dữ liệu lớn theo §2.E của file đó.

## 7. Điều kiện chéo & module chéo

**Chéo field/điều kiện** — không chỉ test field riêng lẻ. Tìm tổ hợp **làm đổi hành vi nghiệp vụ**:
A hợp lệ + B không hợp lệ · A ở biên + B hợp lệ · điều kiện A đúng + B sai · Role A + Status B ·
trạng thái tài khoản + permission · bản ghi đã có + input mới · trạng thái hết hạn + input hợp lệ.

**Module chéo** — hỏi: "feature này đổi thì chức năng nào đang có có thể vỡ?" Cân nhắc (chỉ chọn mục
liên quan): navigation · login/logout · profile · authentication/OTP · permission · search · list ·
detail · create/edit/delete · notification · history · report · payment · workflow liên quan ·
API quan sát được · mobile. Dữ liệu auto chảy vào → `CROSS-A..E` (`techniques.md`).

### Câu hỏi edge-case bắt buộc tự hỏi cho mỗi feature lớn

Input sai? Input rỗng? Đúng biên / ngay trước / ngay sau biên? Lặp lại hành động? F5? Bấm Back?
Hết phiên? Dữ liệu cũ (stale — mở form, người khác sửa, rồi lưu)? Dữ liệu trùng? Người khác sửa cùng
bản ghi? Dependency lỗi (chỉ khi gây được bằng data thật)? Thiếu quyền? Thành công một phần (bulk/import
có dòng lỗi)? Click nhanh nhiều lần? — Chỉ sinh case cho câu **áp dụng được**, và vẫn tuân bảng
"Không sinh (cấm)" ở `techniques.md`.

## 8. Sinh test case — trường bắt buộc

TC ID · Requirement/Rule reference · Scenario · Precondition · Test Data · Steps · Expected ·
Priority · Technique · Coverage Category. (Map cột cụ thể theo mode: `tc-format.md` cho manual,
schema JSON cho otd/tcgen — trường nào schema chưa có thì đưa vào trường gần nhất, không bỏ.)

- Steps: rõ, nguyên tử, tái lập được, độc lập khi có thể, QA khác chạy không phải đoán.
- Expected: quan sát được, cụ thể. Cấm "System works correctly", "Data is valid", "hiển thị đúng".
- Case responsive: metadata đặt trong Precondition (`responsive-testing.md` §5).

## 9. Priority — P0..P3 theo rủi ro (không gán bừa)

| Mức | Khi nào |
|---|---|
| `P0` | luồng nghiệp vụ sống còn · blocker · bảo mật · nguy cơ mất/hỏng dữ liệu · output gửi client |
| `P1` | luồng chức năng chính · business rule quan trọng |
| `P2` | hành vi chức năng thông thường |
| `P3` | nhỏ · rủi ro thấp · cosmetic |

Trước khi gán, xác định căn cứ rủi ro (mục 3). Mode otd giữ giá trị priority của schema OTD nếu
sheet đích bắt buộc, nhưng căn cứ chọn vẫn theo bảng này.

## 10. Ma trận phủ + Gap analysis (output bắt buộc — R-12)

Ma trận: `Requirement/BR → Scenario → TC IDs → Coverage Type → Covered | Partial | Not covered | Pending`.

Sau ma trận, liệt kê rõ ràng (mục trống ghi "Không có", không bỏ heading):

- **Missing Coverage** — requirement/BR/biên/negative/tổ hợp/permission/state/cross-module còn thiếu
- **Weak Test Cases** — case có data, steps hoặc expected chưa đủ
- **Redundant Test Cases** — case trùng hành vi (gộp theo R-13)
- **Data Gaps** — thiếu biên, invalid, ký tự đặc biệt, tổ hợp
- **Requirement Gaps** — requirement không test được vì expected chưa rõ
- **Pending Clarifications** — câu hỏi cho BA/PO/Dev (không tự trả lời)

Spec có UI: thêm **Responsive Coverage Matrix** sau ma trận trên và tiểu mục **Responsive** trong gap (`responsive-testing.md` §6).

## 11. Review vòng 2 (QA Lead khó tính) + tối ưu

Tự review lại bộ case theo 11 chiều, mỗi chiều kết luận + danh sách case cần sửa:
Requirement coverage · Business rule (positive+negative) · Data coverage · Logic (tổ hợp, nhánh) ·
State (hợp lệ + không hợp lệ) · Role · Error/recovery · Cross-module · Redundancy · Testability ·
**Phủ mặc định và hợp lệ theo từng control** (đối chiếu ma trận §6b: ô nào của control còn 0 TC mà
không có `–`/`⚠0` giải thích thì là lỗi Major).

Spec có UI: soát thêm chiều **Responsive** theo `responsive-testing.md` §7.

Tối ưu: tối đa hoá coverage + phát hiện rủi ro + đa dạng data + phủ BR + edge case; tối thiểu hoá
case trùng, tổ hợp vô ích, case giá trị thấp. Mọi case phải có **mục đích test rõ ràng**.

---

## Thứ tự output cuối (báo cáo kèm bộ case)

1. Requirement Analysis · 2. Business Rules · 3. Scope & Impact Analysis · 4. Selected Test Techniques ·
5. Test Data Strategy · 6. Test Scenarios · 7. Detailed Test Cases · 8. Coverage Matrix ·
9. Coverage Gap Analysis · 10. Test Case Quality Review · 11. Pending Clarifications ·
12. Final Test Suite Summary.

Mục 7 ở dạng file theo mode (xlsx/JSON/md); các mục còn lại nằm trong báo cáo `.md` đi kèm
(hoặc sheet Report/Coverage/Q&A nếu dùng chuẩn 4-sheet).

**Final Test Suite Summary** phải có: tổng số case · phân bố P0/P1/P2/P3 · số case theo từng
Coverage Category (Positive, Negative, Boundary, Validation, Business rule, Combination, Permission,
State transition, Cross-module…) · số requirement Covered / Partial / Not covered · số case PENDING.
Spec có UI: thêm số case responsive theo tầng Mandatory / Recommended / Advanced.

---

## Luật tuyệt đối (checklist trước khi xuất)

1. Không bịa business rule.
2. Không giả định hành vi chưa được đặc tả.
3. Không sinh case trước khi phân tích requirement.
4. Không chỉ phủ happy path — **và cũng không bỏ happy path**: đủ bảng §6c (UC × dạng đầu vào ×
   vai trò × lớp dữ liệu × vòng đời) và ma trận control §6b trước khi in blueprint.
5. Luôn chủ động tìm biên.
6. Luôn xét data không hợp lệ và data thiếu.
7. Luôn xét tổ hợp liên quan.
8. Luôn xét role/permission khi áp dụng.
9. Luôn xét chuyển trạng thái khi áp dụng.
10. Luôn xét ảnh hưởng module khác khi áp dụng.
11. Không tạo case trùng để tăng số lượng.
12. Mọi case có mục đích test rõ ràng.
13. Expected quan sát được và cụ thể.
14. Thiếu thông tin → `PENDING`, không đoán.
15. Trước khi chốt, review vòng 2 chuyên tìm chỗ sót.
16. Tối ưu **chất lượng phủ**, không phải **số lượng case**.
