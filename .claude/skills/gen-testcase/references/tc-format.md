# Format test case manual

## Ngôn ngữ

Tiếng Việt UTF-8 **có dấu** — toàn bộ nội dung, không ngoại lệ. TC viết tiếng Việt không dấu
("nguoi choi", "van bai") là vi phạm format bắt buộc, phải viết lại toàn bộ.

Tone: chuyên nghiệp, súc tích.

---

## Cột (12 cột — chốt 2026-10-03, R-37)

| # | Header | Key | Width |
|---|---|---|---|
| A | ID | `id` | 20 |
| B | Requirement / Rule Ref | `ref` | 18 |
| C | Tên Test Case (scenario) | `caseName` | 48 |
| D | Độ ưu tiên | `priority` | 10 |
| E | Điều kiện tiên quyết | `prerequisites` | 40 |
| F | Test Data | `testData` | 35 |
| G | Các bước thực hiện | `steps` | 55 |
| H | Kết quả mong đợi | `expectedResult` | 55 |
| I | Kỹ thuật | `technique` | 10 |
| J | Coverage Category | `coverage` | 18 |
| K | Kết quả Dev | `resultDev` | 14 |
| L | Kết quả thực tế | `actualResult` | 55 |

Cột K và L để trống lúc sinh. Cột K là dropdown `Passed / Failed / Blocked / Not test`. Cột L chỉ điền khi Failed hoặc Blocked: một câu tiếng Việt dễ hiểu, nói rõ lệch chỗ nào hoặc vì sao chưa chấm. Passed và Not test để trống cột L. Không ghi mã kỹ thuật, tên biến hay JSON vào cột này.

- **Requirement / Rule Ref**: ID mục spec / BR / UC / EC mà case kiểm (vd `BR-03`, `UC-02 A1`).
  Case không trỏ được về đâu → `ASSUMPTION` hoặc bỏ.
- **Test Data**: lớp dữ liệu + giá trị thật, ghi rõ điểm BVA (`max+1 = 65 ký tự`). Case luồng và logic (R-38): ghi «Tạo mới trong case, tiền tố QA-AUTOTEST, không dùng bản ghi có sẵn».
- **Kỹ thuật**: một tag trong `techniques.md` (`EP` `BVA` `DT` `ST` `PW` `EG` `CL` `GRID-x` `CROSS-x` `AUTHZ`).
- **Coverage Category**: một trong 12 nhóm scenario (`test-design-engine.md` §5) hoặc `Output conformance`.

Bộ case cũ 7 cột (trước 2026-10-01) giữ nguyên, không ép chuyển.

---

## Dòng nhóm — nơi mang kỹ thuật thiết kế

Test case gom theo nhóm, mỗi nhóm mở đầu bằng 1 dòng merge toàn bộ cột nền xanh. Dòng nhóm ghi:

```
<UC-ID> <Tên Use Case> › [<TAG>] <tên nhánh kỹ thuật>
```

Ví dụ:

```
UC-01 Đăng ký bằng email › [EP] Lớp tương đương — email
UC-01 Đăng ký bằng email › [BVA] Giá trị biên — mật khẩu
UC-02 Kích hoạt qua email › [ST] Chuyển trạng thái
```

`<TAG>` lấy từ `techniques.md` và phải khớp cột Kỹ thuật của các case trong nhóm.

Thứ tự nhóm bám đúng thứ tự trong blueprint đã được user duyệt — không tự sắp xếp lại.
Không nhảy từ UC-01 sang UC-02 rồi quay lại UC-01.

---

## Quy tắc đặt ID

`<PREFIX>_<NN>`:
- `<PREFIX>` — viết HOA, tên viết tắt của module/màn hình/platform
- `<NN>` — số thứ tự 2–3 chữ số, bắt đầu `01`, tăng liên tục, **không bị lỗ**

Chọn kiểu prefix theo dự án, giữ nhất quán trong toàn feature:

| Kiểu dự án | Format | Ví dụ |
|---|---|---|
| Nhiều platform con (Lobby/Backoffice/Game) | `<PLATFORM>_<FEATURE>_<NN>` hoặc `<GAME>_<NN>` | `LB_MAIN_01`, `BO_BANNER_01`, `GIN_15` |
| Theo module nghiệp vụ (viết tắt tiếng Anh) | `<MODULE>_<NN>` | `CT_091`, `DISC_04` |
| Theo module nghiệp vụ (viết tắt tiếng Việt) | `<MODULE>_<NN>` | `HĐ_01`, `NS_12` |

Không rõ chọn kiểu nào → **hỏi user**, không tự suy đoán prefix.

---

## Tên Test Case

Duy nhất, không trùng nhau. Tên tốt trả lời được:
- Mục đích của test case là gì?
- Đối tượng kiểm tra là gì?
- Kiểm tra cái gì của đối tượng đó?
- Kiểm tra trong trường hợp nào?

Với TC sinh từ `EP`/`BVA`, tên phải chứa **giá trị cụ thể** đang test:

| ✅ | ❌ |
|---|---|
| `Đăng ký thất bại khi mật khẩu 7 ký tự (dưới min 8)` | `Kiểm tra mật khẩu` |
| `Đăng ký thất bại khi email thiếu ký tự @ (abc.example.com)` | `Nhập email không hợp lệ` |

Prefix `[Sub Module]` (tuỳ chọn): khi các TC cùng module nhưng khác ngữ cảnh —
`[Cash Table]`, `[Tournament]`. Dùng thì phải nhất quán: hoặc cả nhóm có, hoặc cả nhóm không.

---

## Độ ưu tiên

4 mức theo rủi ro, không emoji: `P0` / `P1` / `P2` / `P3` (định nghĩa ở `test-design-engine.md` §9).
P0 luồng sống còn / bảo mật / mất dữ liệu / output gửi client · P1 luồng chính, BR quan trọng ·
P2 chức năng thường · P3 nhỏ, cosmetic. Không gán bừa — căn cứ vào đánh giá rủi ro.
(High/Medium/Low cũ chỉ còn trong bộ case trước 2026-10-01.)

---

## Điều kiện tiên quyết

Nhiều điều kiện → gạch đầu dòng, mỗi dòng một điều kiện:

```
- Đăng nhập bằng tài khoản Super Admin
- Có ít nhất 3 tournament trong danh sách (1 Draft, 1 Upcoming, 1 Ended)
- Ghi nhận số lượng tournament hiển thị để làm baseline
```

Một điều kiện → viết thẳng, không cần gạch đầu dòng.

Case responsive: ghi khối metadata `[Responsive]` (Category, Tier, Platform, Access Type, Device Profile, Viewport, Browser, Zoom, OS Scaling, Orientation) trong cột này theo `responsive-testing.md` §5. Không thêm cột.

Case luồng và logic (R-38) không được ghi tiên quyết «đã có hồ sơ / bản ghi sẵn». Tiên quyết chỉ là tài khoản và quyền đủ để **tạo mới** ngay trong các bước.

---

## Các bước thực hiện

Numbered list, mỗi step **một hành động duy nhất**, có data thật.
**Không ghi expected result inline trong cột này.**

```
1. Truy cập trang danh sách One-time tournament
2. Click nút Export
3. Mở file vừa tải về
```

Không viết `Step 1:` — chỉ `1.`.

---

## Kết quả mong đợi

Numbered list **khớp số thứ tự với Steps**. Nhiều kết quả trong 1 step → gạch đầu dòng dưới số đó.

Không cần expect cho mọi step — **chỉ expect các step chính của case**. Step đã được TC khác
kiểm rồi thì bỏ qua (ví dụ TC export không cần expect "trang danh sách hiển thị thành công",
vì đã có TC riêng cho việc hiển thị danh sách).

Kết quả phải **verify được**. Cấm: "thành công", "hiển thị đúng", "hoạt động bình thường".
Hành vi spec không nói → `[PENDING Q&A #n] …` hoặc `[ASSUMPTION — error guessing] …` (R-07),
không viết thành expected khẳng định.
Phải có text cụ thể, giá trị cụ thể, số lượng cụ thể, URL cụ thể.

```
2. Hệ thống tải về file export định dạng CSV
3. File export hiển thị:
    - Có đúng [N] hàng dữ liệu (N = số ghi nhận ở Pre-condition, không tính header)
    - Chứa đủ 9 cột: Game Name, Tournament Code, AAMS Code, Game Mode, Start Date & Time,
      End Date & Time, Status, Game Cost, Win Prize
    - Mở bằng Excel — không lỗi ký tự, không garbled text
```

---

## Ví dụ đầy đủ

**Đúng format:**

> **ID:** `BO_OTT_03`
> **Tên Test Case:** Kiểm tra việc export danh sách tournament ra file CSV
> **Requirement / Rule Ref:** UC-05 Export
> **Độ ưu tiên:** P2
> **Test Data:** 3 tournament: 1 Draft, 1 Upcoming, 1 Ended
> **Kỹ thuật:** CL · **Coverage Category:** Positive
> **Điều kiện tiên quyết:**
> `- Đăng nhập Super Admin`
> `- Có ít nhất 3 tournament trong danh sách (1 Draft, 1 Upcoming, 1 Ended)`
> `- Ghi nhận số lượng tournament hiển thị để làm baseline`
> **Các bước thực hiện:** (như trên)
> **Kết quả mong đợi:** (như trên)

**Sai format** — và vì sao:

| Lỗi | Sửa |
|---|---|
| Tên case `Export danh sách tournament` | chưa rõ kiểm cái gì → thêm "ra file CSV" |
| 3 pre-condition viết chung 1 dòng | tách gạch đầu dòng |
| `Step 1:` `Step 2:` | chỉ `1.` `2.` |
| Expect cho cả step 1 (hiển thị danh sách) | bỏ — đã có TC khác kiểm |
| Priority `🟡 Medium` / `High` | `P0`..`P3`, không emoji |
| Thiếu Test Data / Ref | điền đủ — case không trỏ về requirement là case đoán mò |
| Gộp toàn bộ expect vào 1 đoạn văn dài | tách theo số step + gạch đầu dòng |
