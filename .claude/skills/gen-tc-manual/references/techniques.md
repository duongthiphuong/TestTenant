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
| `EG` | Error Guessing | luôn luôn | theo taxonomy lỗi bên dưới |
| `CL` | Checklist-based | có UI control (input/dropdown/checkbox/toggle) | theo skill `ui-checklist` |
| `ET` | Exploratory | luôn luôn | charter SBTM, **không phải TC** |

Thứ tự áp dụng: `EP` → `BVA` (bắt buộc chạy sau EP, dựa trên biên của lớp EP) → `DT` → `ST` → `EG` → `CL` → `ET`.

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

Dùng **3 điểm mỗi biên**: `biên-1`, `biên`, `biên+1`.

Field `Tuổi` (18–65) → `17, 18, 19` và `64, 65, 66`.
Field `Mật khẩu` (8–64 ký tự) → chuỗi dài `7, 8, 9` và `63, 64, 65` ký tự.

Áp cho mọi loại biên, không chỉ số:

| Loại | Biên phải test |
|---|---|
| Độ dài chuỗi | min-1 / min / max / max+1 |
| Số | như trên |
| Ngày giờ | ngày đầu/cuối kỳ, 23:59:59 → 00:00:00, 29/02 năm nhuận |
| Dung lượng file | 0 byte, đúng ngưỡng, ngưỡng+1 byte |
| Số lượng bản ghi | 0 (empty state), 1, ngưỡng phân trang, ngưỡng+1 |
| Thời gian hết hạn | ngay trước hạn, đúng hạn, ngay sau hạn |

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

**Dữ liệu**
- Ký tự đặc biệt: `' " \ < > & % _`
- Unicode: tiếng Việt có dấu, emoji, ký tự RTL
- Khoảng trắng đầu/cuối, chỉ toàn khoảng trắng
- Chuỗi rất dài (10k ký tự) vào field không giới hạn
- Số 0, số âm, số thập phân vào field số nguyên

**Thời gian & môi trường**
- Múi giờ khác server
- Phiên hết hạn giữa thao tác
- Đổi ngôn ngữ giữa chừng
- Mất mạng khi đang submit, có mạng lại
- Mạng chậm — bấm nút trước khi trang load xong

**Đồng thời**
- 2 người sửa cùng bản ghi
- Xoá bản ghi trong khi người khác đang mở nó
- Hết hàng/hết suất trong lúc đang thanh toán

---

## CL — Checklist-based

Khi spec có UI control, gọi skill `ui-checklist` để duyệt behavior. Kết quả checklist tách làm 2:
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
