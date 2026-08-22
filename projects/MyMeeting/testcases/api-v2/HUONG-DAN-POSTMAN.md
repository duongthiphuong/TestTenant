# Chạy toàn bộ 175 test case bằng Postman

## 1. Import — **một file duy nhất**

```
toan-bo-api-v2.postman_collection.json
```

Postman → `Import` → kéo file vào. **Không cần file environment.** Collection đã mang sẵn cả 9 biến
(`baseUrl`, `authUrl`, `accessToken`, `taskId`, `sessionId`, `speakerId`, `templateId`,
`templateIdTest`, `sampleId`) ở khối `variable` của chính nó.

> Bản đầu tôi có kèm một file `moi-truong.postman_environment.json` — nó chép lại đúng 9 biến trên,
> không thêm gì. Đã bỏ.
>
> Khi nào mới cần environment thật: lúc có **tenant thứ hai** để chạy 7 case chéo tenant
> (`Q-MYM-06`), hoặc khi có thêm môi trường ngoài staging. Lúc đó tạo thẳng trong Postman, mỗi
> environment chỉ cần đúng `baseUrl` + `accessToken` của tenant đó.

## 2. Lấy `accessToken`

Hệ chặn `password grant` cho client này (`decisions.md` D-08), nên không lấy token bằng
username/password được. Cách nhanh nhất:

1. Đăng nhập https://mymeeting.vn bằng tài khoản QA
2. `F12` → tab **Application** → **Local Storage** → `https://mymeeting.vn`
3. Tìm khoá bắt đầu bằng `oidc.user:` → copy giá trị trường `access_token`
4. Postman → collection → tab **Variables** → dòng `accessToken` → dán vào cột **Current value**

⚠ Dán vào **Current value**, đừng dán vào **Initial value**. Chỉ `Initial value` mới đi theo file
khi export/share — dán nhầm cột là phát tán token (`D-04`).

Token sống **24 giờ**. Hết hạn thì mọi request trả `401` — lấy lại theo đúng 4 bước trên.

## 3. Bốn thư mục, bốn cách dùng

### `01 · Chạy tự động được` — 84 case

Bấm `...` trên thư mục → **Run folder**. Thư mục này **tự đủ**:

```
00 · Chuẩn bị      lấy taskId/speakerId/templateId thật, tạo fixture,
                   và CHỤP ẢNH ba nhóm cấu hình
UC-01 … UC-11      84 test case
ZZ · Dọn dẹp       khôi phục cấu hình từ ảnh chụp, xoá dữ liệu QA-AUTOTEST,
                   rồi ĐỌC LẠI xác nhận đã sạch (D-01, D-02)
```

⚠ **Đừng chạy lẻ một case ở giữa rồi bỏ ZZ.** Có 8 case `PUT /settings/*` ghi đè cấu hình thật của
tenant; chỉ thư mục `ZZ` mới trả nó về như cũ.

### `02 · Phải tự chọn tệp` — 26 case

Postman **không nhận đường dẫn tệp từ file import** (chặn vì lý do bảo mật) — nên phần `file` để
trống, chị phải tự chọn:

> mở request → tab **Body** → dòng `file` → **Select Files** → chọn tệp trong
> `projects/MyMeeting/Audio_data_test/Audios/`

Mô tả mỗi request ghi rõ cần tệp loại gì (`.mp3` hợp lệ, `.wav` ~1 phút, tệp hỏng, tệp đổi đuôi…).

⚠ Mỗi lần Send là một tác vụ bóc băng thật, tốn thời gian xử lý của server. Có 5 case trong nhóm
này là **tải nặng** (499/500/501 MB) — chúng nằm ở thư mục `04`, không nằm đây.

### `03 · Phải có dữ liệu ở trạng thái cụ thể` — 12 case

Những case cần *một task đang pending*, *một task đã failed*, *một mẫu đang được task dùng*…
Không có sẵn thì không dựng được. Cách làm: chạy nhóm `02` để tạo task trước, lấy `task_id` từ phản
hồi, điền vào biến `taskId` ở tab **Variables** của collection, rồi mới Send.

### `04 · ⛔ Cần người quyết định` — 53 case

**Đọc mô tả từng request trước khi Send.** Nhóm này chia làm bốn:

| Số | Vướng gì | Ai gỡ được |
|---|---|---|
| 21 | `UC-02` tạo phiên — hợp đồng **không có** `DELETE /sessions`, tạo xong không dọn được | Dev (Q-MYM-40) |
| 13 | `UC-10` tạo/sửa dữ liệu giọng nói — là **dữ liệu sinh trắc** của người thật | PO / pháp chế (Q-MYM-36) |
| 7 | chéo tenant — cần tài khoản tenant thứ hai | quản trị (Q-MYM-06) |
| 5 | ghi/xoá lên **task có thật** — xoá task là mất bản bóc băng của một cuộc họp thật | cần task do chính lượt test tạo |
| 5 | tải nặng 499/500/501 MB lên server dùng chung | chị đồng ý cho từng lượt |
| 2 | dò bảo mật (SQL injection, prompt injection) | chị gọi tên lane `security` |

## 4. Quy tắc khi chạy tay

1. **Dữ liệu tạo ra phải mang tiền tố `QA-AUTOTEST`** — để bộ dọn nhận ra (`D-01`).
2. **Xoá xong phải đọc lại xác nhận đã mất thật** (`D-02`), đừng tin mã `200` của lệnh xoá.
3. **Đặt tên có hậu tố thời gian.** Đã biết một lỗi: xoá một mẫu biên bản rồi thì **không tạo lại
   được mẫu cùng tên**, server trả `500` — xem `reports/api/MM_API_134-*.json`.
4. Kết quả ghi vào cột **Kết quả Stg** của `testcase_mymeeting-api_20260820.xlsx`.

## 5. Sinh lại các file này

```bash
node chay.js toanbo                        # collection 175 case (1 file, đã kèm biến)
node chay.js md                            # DANH-SACH-TESTCASE.md
node chay.js baocao <ketqua-newman.json>   # báo cáo vào reports/api/
```

Nguồn sự thật là `tc-data/`. Sửa test thì sửa ở đó rồi sinh lại — **đừng sửa file `.json` sinh ra**,
lần sinh sau sẽ ghi đè.

## 6. Chạy bằng Newman (dòng lệnh, không mở Postman)

Chỉ chạy thư mục `01` — ba thư mục còn lại cần người can thiệp nên đừng đưa vào lệnh tự động.

```bash
newman run toan-bo-api-v2.postman_collection.json \
  --folder "01 · Chạy tự động được — bấm Run cả thư mục" \
  --env-var "accessToken=<token>" \
  --reporters cli,json --reporter-json-export ketqua.json

node chay.js baocao ketqua.json
```

Trước khi chạy batch, chạy cổng `E-01a`:

```bash
node ../../../../shared/measurement-integrity/selftest.js
```

Fail thì **không chạy batch** — dụng cụ đo hỏng thì số liệu thu về là rác.
