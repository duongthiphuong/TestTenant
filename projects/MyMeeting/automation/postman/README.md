# Postman — MyMeeting

| | |
|---|---|
| File nguồn (sổ gốc) | `mymeeting.postman_collection.json` — 42 request, 9 thư mục |
| Workspace Postman | **`QC - Test API`** — workspace riêng cho việc test của kho này<br>`id b26a5f92-b2ca-4457-b1f0-b023a3d1c09a` |
| Collection | `MyMeeting - Boc bang cuoc hop`<br>`uid 36531050-3d9e3534-44ad-4b81-a65f-2754bb47bd32` |
| Environment | `MyMeeting - dien tay (KHONG commit)`<br>`uid 36531050-433c1b8a-5d42-4489-ae04-70b549dbcf91` |
| Dựng ngày | 2026-08-19, từ lượt dò ở [`../../docs/API-MAP.md`](../../docs/API-MAP.md) |

> Bản đầu tiên nằm ở workspace *My Workspace* (lẫn với 10 collection mẫu từ 2024) đã **xoá** —
> chuyển sang workspace riêng ngày 2026-08-19.

**File trong repo là sổ gốc.** Bản trên Postman lệch với file thì sửa file trước rồi đẩy lại, đừng
sửa một bên.

---

## Điền tài khoản

Environment trên Postman cố ý để **`username` và `password` rỗng**. Điền tay ở máy mình, đánh dấu
kiểu `secret`. **Không** commit, **không** chia sẻ environment đã điền (`D-04`).
Tài khoản thật nằm ở `projects/MyMeeting/account.md` (đã `.gitignore`).

## Thứ tự chạy

1. `00 · Xác thực` → **Lấy token**. Grant `password` **chưa kiểm chứng** — máy chủ khai báo có hỗ trợ
   trong `.well-known/openid-configuration` nhưng chưa ai bắn thử. Không được thì lấy token bằng
   `authorization_code` qua trình duyệt rồi dán vào biến `accessToken`.
2. `07 · Đối chứng hai cổng` — **chạy trước mỗi batch** (`E-01`). Bộ này không kiểm sản phẩm, nó kiểm
   xem cấu hình hai cổng có còn như lúc dò không. Kết quả đổi → mọi kết luận cũ phải xem lại.
3. `01 · Danh sách task` — tự đặt biến `taskId` cho các thư mục sau.
4. Còn lại chạy tự do, **đều là GET**.

## Vì sao mọi request đều assert `Content-Type: application/json`

Đây là điểm khác thường nhất của collection này, và nó **không được gỡ**.

Cổng 443 (`mymeeting.vn`) trả **`200 OK` + HTML của SPA** cho mọi đường dẫn ngoài danh sách proxy —
kể cả khi backend đáng lẽ trả `403` hoặc `404`. Case chỉ assert mã trạng thái sẽ **PASS trên một
endpoint không hề tồn tại**. Guard nằm ở **cấp collection** nên chạy sau mọi request.

Chi tiết kèm bảng đối chứng: [`../../docs/API-MAP.md`](../../docs/API-MAP.md) §8.

**Một ngoại lệ có chủ ý:** `03 · Tải biên bản .docx` trả file `.docx`, nên guard sẽ báo fail ở đúng
request đó. Giữ nguyên — nó nhắc người chạy rằng đây là request duy nhất không trả JSON.

## Thư mục `09` — chưa được chạy

Là thư mục duy nhất **ghi và xoá dữ liệu thật**. Chưa biết `mymeeting.vn` là prod hay staging
(Q-MYM-01) và có được mutate không (Q-MYM-02). Giữ sẵn ở đây để khi được phép thì đã có đường dọn
(`D-01`, `D-02`), không phải dựng lại từ đầu.

Request **Tải file audio lên** cố ý **không cấu hình sẵn body** — để không ai bấm nhầm rồi tạo task
thật trên hệ có dữ liệu khách.

## Sinh lại file

```bash
node <scratchpad>/gen-postman.js    # script sinh, chạy từ gốc repo
```

Script sinh nằm ở scratchpad của phiên làm việc, chưa đưa vào repo — sửa collection thì hiện sửa
thẳng file JSON.

---

## Đồng nghiệp muốn tự dựng collection thì lấy gì?

**Đừng trông vào `projects/MyMeeting/docs/api-map.mymeeting.json`** — file đó **không nằm trong git**
(`.gitignore` chặn mọi `api-map.*.json`, vì loại file này thường chứa header auth bắt được từ
request thật). Nó chỉ tồn tại trên máy người đã dò.

Ba đường, theo thứ tự nên dùng:

**1. Import chính file này** — `mymeeting.postman_collection.json`, có trong repo. Nhanh nhất, và
là bản đã có sẵn những thứ **không đọc được từ hợp đồng API**: guard `E-01`, bộ đối chứng hai cổng,
cảnh báo thư mục `09`, và các ghi chú số liệu mốc.

**2. Xin vào workspace `QC - Test API`** — dùng chung bản trên Postman.

**3. Tự sinh lại từ máy chủ** — một lệnh, **không cần đăng nhập**:

```bash
curl -sk https://mymeeting.vn:8443/api/abp/api-definition -o api-definition.json
```

Cách 3 cho ra **471 endpoint** kèm: đường dẫn · method · tham số (tên, kiểu, bind từ query/path/form)
· cờ `allowAnonymous` · tên lớp DTO trả về. Đủ để dựng khung, **nhưng thiếu bốn thứ** mà bộ này đã có:

| Thiếu gì | Vì sao quan trọng |
|---|---|
| `{version}` là **`v2`** | đường dẫn trong api-definition ghi `api/v{version}/…`, không thay thì gọi hụt |
| **Schema phản hồi thật** | api-definition chỉ cho **tên lớp** (`TaskStatusResponseDto`), không có cấu trúc. Cấu trúc thật nằm ở `../../docs/API-MAP.md` §7 |
| **Chuyện hai cổng** | không endpoint nào tự khai rằng qua cổng 443 thì `403`/`404` biến thành `200`+HTML |
| **Endpoint nào thật sự đi qua được cổng 443** | api-definition liệt kê cả những cái proxy không chuyển tiếp |

Nói gọn: api-definition trả lời *"có những endpoint nào"*, còn bộ Postman này trả lời thêm
*"gọi vào đâu, nhận về cái gì, và cái gì đang sai"*.
