# Thiết kế test case cho API

Áp dụng khi spec đầu vào là **Swagger/OpenAPI, một endpoint, hoặc tài liệu nghiệp vụ có API**.
Bổ sung cho `techniques.md` (kỹ thuật ISTQB) và `tc-format.md` (format bảng), **không thay thế**.

Chốt bởi QA ngày 2026-08-20.

---

## Luồng bắt buộc — mở đầu câu trả lời bằng đúng dòng này

```
Phân tích API → Xác định rủi ro → Sinh test case → Đánh giá coverage → Câu hỏi cần làm rõ.
```

Năm bước, đi theo thứ tự, không bỏ bước. Coverage và câu hỏi là **sản phẩm giao nộp**, không phải
phần phụ lục viết cho đủ.

---

## Bước 1 — Phân tích API

Với mỗi endpoint, rút ra đủ 6 mục. Thiếu mục nào thì đó là **chỗ hở**, ghi thành câu hỏi:

| Mục | Cần trả lời |
|---|---|
| **Mục đích** | endpoint này phục vụ việc gì trong nghiệp vụ, ai gọi nó |
| **Method + URL** | kèm version, và **cổng/host** nếu hệ có nhiều cổng |
| **Header + Authentication** | kiểu xác thực, scope, token người dùng hay token máy |
| **Path param · Query param** | kiểu dữ liệu, bắt buộc hay không, mặc định, min/max |
| **Request body** | schema, trường bắt buộc, ràng buộc, ví dụ thật |
| **Response + HTTP status code** | schema từng mã; **liệt kê cả những mã spec KHÔNG khai** |

> Mục cuối hay bị bỏ qua nhất và là chỗ đắt nhất. Spec chỉ khai `200` nghĩa là **mọi case âm tính
> đều không có kỳ vọng** — phải nêu ra ngay ở bước 1, đừng để tới lúc viết case mới phát hiện.

---

## Bước 2 — Xác định rủi ro theo 9 góc

Duyệt đủ 9 góc cho từng endpoint. Góc nào **không áp dụng** thì ghi `–` kèm lý do — khác hẳn với
bỏ quên.

| # | Góc | Soi cái gì |
|---|---|---|
| 1 | **Happy Path** | luồng thuận với dữ liệu hợp lệ nhất |
| 2 | **Validation** | thiếu trường, sai kiểu, rỗng, null, khoảng trắng thừa, ký tự đặc biệt, unicode |
| 3 | **Business Rule** | quy tắc nghiệp vụ: idempotency, trạng thái hợp lệ, quan hệ giữa các trường |
| 4 | **Authentication & Authorization** | thiếu token, token hết hạn, sai scope, **khác chủ sở hữu**, **khác tenant**, leo thang quyền |
| 5 | **Boundary Value** | biên số, độ dài, dung lượng, ngày giờ, phân trang, danh sách rỗng. **Không có số trong spec thì không sinh** (`K-01`) |
| 6 | **Data Type** | truyền chữ vào trường số, số âm, số thập phân, tràn kiểu (int32), boolean nhận chuỗi |
| 7 | **Error Handling** | mã lỗi, thân lỗi có cấu trúc không, có lộ stack trace / đường dẫn nội bộ không |
| 8 | **Security** | injection, IDOR, lộ dữ liệu qua endpoint ẩn danh, prompt injection nếu có AI, đường tải file công khai |
| 9 | **Performance cơ bản** | payload lớn, danh sách lớn, gọi liên tiếp, giới hạn tần suất, thời gian phản hồi |

### Nghĩ như senior tester — 6 loại rủi ro không nằm ở mức field

Test từng field là mức sàn. Bộ TC thiếu 6 mục dưới đây là bộ TC hời hợt:

| Loại | Ví dụ câu hỏi phải tự đặt |
|---|---|
| **Rủi ro nghiệp vụ** | sai ở đây thì khách mất gì — tiền, uy tín, dữ liệu, hay chỉ khó chịu? |
| **Dữ liệu bất thường** | dữ liệu thật xấu tới đâu: tên 200 ký tự, emoji, trùng lặp, mồ côi |
| **Lỗi phân quyền** | endpoint chỉ kiểm "id có tồn tại" mà quên kiểm "id có thuộc về tôi" |
| **Lỗi đồng thời** | hai request cùng lúc trên cùng bản ghi; idempotency chỉ đúng khi gọi tuần tự |
| **Lỗi dữ liệu lớn** | payload sát trần, danh sách hàng nghìn bản ghi, phân trang tới cuối |
| **Lỗi tích hợp giữa các API** | A tạo, B đọc — B có thấy ngay không; xoá ở A thì B trả gì |

---

## Bước 3 — Sinh test case

**9 cột — giữ nguyên 8 cột của `tc-format.md`, chèn thêm `Test Data`** (QA chốt 2026-08-20):

```
ID · Tên Test Case · Độ ưu tiên · Điều kiện tiên quyết · Các bước thực hiện
   · Test Data · Kết quả mong đợi · Kết quả Dev · Kết quả Stg
```

Giữ `Kết quả Dev`/`Kết quả Stg` vì đó là chỗ tester điền khi chạy và là thứ `run-tc` đọc.

| Cột | Ghi gì |
|---|---|
| ID | `<PREFIX>_<NN>` liên tục, không lỗ |
| Tên Test Case | kịch bản kèm **giá trị cụ thể**, không viết "nhập dữ liệu không hợp lệ" |
| Độ ưu tiên | `High` / `Medium` / `Low` |
| Điều kiện tiên quyết | token, tài khoản, dữ liệu có sẵn, cờ chặn nếu chưa chạy được |
| Các bước thực hiện | mỗi bước một hành động, có method + URL thật |
| **Test Data** | payload/param/tệp **cụ thể** dùng cho case này — tách khỏi Các bước để chạy lại được mà không phải đọc lại kịch bản |
| Kết quả mong đợi | kiểm được: mã trạng thái, `Content-Type`, trường trong body, số lượng |
| Kết quả Dev · Kết quả Stg | để trống lúc sinh; dropdown Passed/Failed/Blocked/Not test |

**Mỗi test case phải trả lời được hai câu**, viết ngay trong `Test Scenario` hoặc `Expected Result`:

1. **Vì sao cần case này** — nó bắt loại lỗi nào.
2. **Rủi ro nếu bỏ sót** — bỏ qua thì cái gì lọt ra sản xuất.

Case không trả lời được hai câu đó là case viết cho đủ số lượng — bỏ.

---

## Bước 4 — Đánh giá coverage

Báo cáo ba thứ, bằng số:

```
Bao phủ endpoint:   {n}/{tổng} operation  ({%})
Bao phủ theo góc:   Happy {a} · Validation {b} · BusinessRule {c} · AuthN/AuthZ {d} ·
                    Boundary {e} · DataType {f} · ErrorHandling {g} · Security {h} · Perf {i}
Chưa phủ được:      {số TC} — vì thiếu dữ kiện gì, chặn ở câu hỏi nào
```

**Lỗ hổng kiểm thử còn thiếu** — liệt kê thẳng, không giấu. Ba dạng hay gặp:
- Góc rủi ro có nhưng **không sinh được TC** vì thiếu ngưỡng/enum trong spec.
- TC viết được nhưng **chưa chạy được** vì thiếu tài khoản, thiếu quyền, chưa rõ được mutate không.
- Phần **không nằm trong REST** (WebSocket/SignalR, hàng đợi, webhook) — Postman không với tới.

---

## Bước 5 — Câu hỏi và API liên quan

**Câu hỏi cho BA/PO/Dev** — mỗi câu ghi: hỏi gì · **chặn bao nhiêu TC** · hỏi ai.
Đưa vào `projects/<DuAn>/pending/README.md` (sổ gốc) và trích ra file
`questions_<feature>_<ngày>.md` để mang đi hỏi.

**API liên quan cần test tích hợp** — endpoint nào phải gọi kèm mới chứng minh được kết quả:
- endpoint **đọc lại** để xác nhận ghi đã thật (`D-02`)
- endpoint **dọn dữ liệu** sau case (`D-01`)
- endpoint **ở phía đối tác** mà hệ mình phụ thuộc

---

## Ranh giới không được vượt

| Cấm | Vì sao |
|---|---|
| Bịa ngưỡng khi spec không có số | TC trông đúng nhưng chấm sai, không ai phát hiện (`K-01`) |
| Ghi kỳ vọng mã lỗi cụ thể khi spec không khai | `400` hay `422` là đoán. Được phép khẳng định "4xx + thân JSON", và **ghi lại mã thực tế** |
| Gộp nhiều giá trị sai vào một case | lỗi đầu che lỗi sau |
| Sinh hàng loạt trước khi duyệt blueprint | `K-05` |
| Trả lời chung chung | mỗi case phải nêu được rủi ro cụ thể |
