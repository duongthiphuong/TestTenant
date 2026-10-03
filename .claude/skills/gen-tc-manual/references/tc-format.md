# Format test case manual

> Workbook chung dùng 12 cột trong `../../gen-testcase/references/tc-format.md`, có cột «Kết quả thực tế». Phần 8 cột bên dưới chỉ cho bộ case cũ trước 2026-10-01.

## Ngôn ngữ

Tiếng Việt UTF-8 **có dấu** — toàn bộ nội dung, không ngoại lệ. TC viết tiếng Việt không dấu
("nguoi choi", "van bai") là vi phạm format bắt buộc, phải viết lại toàn bộ.

Tone: chuyên nghiệp, súc tích.

---

## Cột (8 cột)

| # | Header | Key | Width |
|---|---|---|---|
| A | ID | `id` | 20 |
| B | Tên Test Case | `caseName` | 48 |
| C | Độ ưu tiên | `priority` | 12 |
| D | Điều kiện tiên quyết | `prerequisites` | 45 |
| E | Các bước thực hiện | `steps` | 55 |
| F | Kết quả mong đợi | `expectedResult` | 55 |
| G | Kết quả Dev | `resultDev` | 14 |
| H | Kết quả Stg | `resultStg` | 14 |

Cột G, H để trống lúc sinh — tester điền khi chạy. Dropdown: `Passed / Failed / Blocked / Not test`.

### Biến thể cho bộ TC API — 9 cột

Bộ TC sinh từ Swagger/OpenAPI hoặc endpoint dùng **9 cột**: giữ nguyên 8 cột trên, **chèn thêm**
`Test Data` vào giữa `Các bước thực hiện` và `Kết quả mong đợi` (QA chốt 2026-08-20).

| # | Header | Key | Width |
|---|---|---|---|
| F | Test Data | `testData` | 40 |

Vì sao tách riêng: payload và tham số của case API thường dài và cần **sao chép nguyên văn** để chạy
lại. Để lẫn trong `Các bước thực hiện` thì người chạy phải đọc cả kịch bản mới lấy được dữ liệu, và
rất dễ gõ lại sai một ký tự.

Chi tiết: `api-test-design.md` Bước 3.

---

## Dòng nhóm — nơi mang kỹ thuật thiết kế

Test case gom theo nhóm, mỗi nhóm mở đầu bằng 1 dòng merge A:H nền xanh. Dòng nhóm ghi:

```
<UC-ID> <Tên Use Case> › [<TAG>] <tên nhánh kỹ thuật>
```

Ví dụ:

```
UC-01 Đăng ký bằng email › [EP] Lớp tương đương — email
UC-01 Đăng ký bằng email › [BVA] Giá trị biên — mật khẩu
UC-02 Kích hoạt qua email › [ST] Chuyển trạng thái
```

Đây là cách technique tag xuất hiện trong Excel mà không cần thêm cột. `<TAG>` lấy từ
`techniques.md`: `EP` `BVA` `DT` `ST` `EG` `CL`.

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

Chỉ 3 giá trị, không emoji: `High` / `Medium` / `Low`.

Gợi ý gán: happy path luồng chính + rule nghiệp vụ then chốt = `High`;
validation thông thường = `Medium`; edge case hiếm = `Low`.

---

## Điều kiện tiên quyết

Nhiều điều kiện → gạch đầu dòng, mỗi dòng một điều kiện:

```
- Đăng nhập bằng tài khoản Super Admin
- Có ít nhất 3 tournament trong danh sách (1 Draft, 1 Upcoming, 1 Ended)
- Ghi nhận số lượng tournament hiển thị để làm baseline
```

Một điều kiện → viết thẳng, không cần gạch đầu dòng.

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
> **Độ ưu tiên:** Medium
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
| Priority `🟡 Medium` | `Medium`, không emoji |
| Gộp toàn bộ expect vào 1 đoạn văn dài | tách theo số step + gạch đầu dòng |
