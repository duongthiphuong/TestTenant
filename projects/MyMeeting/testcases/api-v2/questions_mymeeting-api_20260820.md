# Câu hỏi chặn việc sinh test case — MyMeeting API `/api/v2`

Ngày: 2026-08-20 · sinh từ `gen-tc-manual` khi dựng bộ test case cho bề mặt đối tác
Cập nhật sau khi áp 33 phát hiện review: **175 TC**, bao phủ **40/40 operation**, **168 TC chạy được**

**File này không phải phụ lục.** Nó là thứ ép chốt đặc tả: mỗi câu dưới đây đang chặn một số
test case cụ thể, và số đó ghi rõ bên cạnh.

Câu nào chốt được thì cập nhật cả `projects/MyMeeting/pending/README.md` (mã `Q-MYM-*`) —
đó là sổ gốc, file này chỉ là bản trích để mang đi hỏi.

---

## Tóm tắt cho người bận

| # | Câu hỏi | Chặn | Hỏi ai |
|---|---|---|---|
| **Q1** | Machine token `client_credentials` cho hệ khách — ai cấp `client_id`/`secret`? | 1 TC + **cả cách test đúng** | Dev |
| **Q2** | Gọi lại cùng `external_meeting_id` với nội dung khác thì bản nào thắng? | 2 rule trong bảng quyết định | Dev |
| **Q3** | Spec không có `maxLength`, `enum`, `pattern`, không trường nào bắt buộc | ~18 TC | Dev |
| **Q4** | ~~Trần dung lượng file~~ | **ĐÃ CHỐT: 500 MB, 1 file 1 task** | ✓ 2026-08-20 |
| — | ~~Q-MYM-01 prod hay staging~~ · ~~Q-MYM-02 được mutate~~ | **ĐÃ CHỐT: staging, được mutate** | ✓ 2026-08-20 |
| **Q5** | Bề mặt đối tác không có xoá/huỷ/chạy lại và không có webhook | dọn dữ liệu + 3 chuyển trạng thái | Dev / kiến trúc sư |
| **Q6** | Tài khoản ít quyền hơn và tài khoản ở tenant khác | **9 TC ghi BLOCKED** | Dev |
| **Q7** → `Q-MYM-35` | "500 MB" là 1024 hay 1000? | độ chính xác của 3 TC biên | Dev |
| **Q8** → `Q-MYM-36` | Được dùng giọng người thật làm mẫu nhận dạng không? | 27 TC của UC-10 | PO / pháp chế |

---

## Q1 · Hệ khách xác thực bằng gì?

**Chặn:** MM_API_05 (một phần) và — nặng hơn — **toàn bộ tính đúng đắn của phép đo**.

Swagger mô tả `Bearer` là *"user Bearer hoặc **machine token client_credentials**"*. Hệ khách chạy
máy-với-máy, không có người ngồi bấm đăng nhập, nên phải dùng `client_credentials`. Nhưng **chưa ai
cấp `client_id`/`client_secret`** cho việc đó.

Cần biết: ai cấp · mỗi đối tác một client riêng hay dùng chung · scope nào · token sống bao lâu ·
xoay vòng thế nào.

**Vì sao không bỏ qua được:** hiện toàn bộ TC đều chạy bằng **token người dùng**. Token người và token
máy khác nhau về quyền và vòng đời — test bằng token người rồi kết luận cho token máy là **sai phép
đo** (`E-02`), không phải chỉ là thiếu sót nhỏ.

→ `Q-MYM-31`

## Q2 · Idempotency khi nội dung khác nhau

**Chặn:** 2 trong 4 rule của bảng quyết định UC-02 (MM_API_29, MM_API_30 hiện chỉ ĐO được, không
chấm được).

`POST /sessions` ghi rõ *"idempotent theo external_meeting_id"*. Nhưng spec không nói:
- Gọi lại cùng `external_meeting_id` mà **participants khác** → ghi đè, bỏ qua, hay `409`?
- **Bỏ trống** `external_meeting_id` (spec cho phép null) → idempotent theo gì?
- Một cuộc họp bên khách có thể có **nhiều phiên** không?

**Vì sao quan trọng:** hệ khách gọi lại nhiều lần là chuyện bình thường — người dùng bấm "bắt đầu
họp" hai lần, mạng chập chờn, hệ khách retry. Không chốt thì hoặc sinh phiên trùng, hoặc mất dữ liệu
đã nhập.

→ `Q-MYM-32`

## Q3 · Spec không có ràng buộc nào

**Chặn:** ~18 TC (6 nhánh BVA + 2 nhánh EP).

Quét toàn bản Swagger: `maxLength` **0** · `minLength` **0** · `enum` **0** · `pattern` **0** ·
**không trường nào đánh dấu `required`** — kể cả `file` khi tải lên.

Cụ thể cần:

| Trường | Cần biết |
|---|---|
| `priority` | các giá trị hợp lệ |
| `language` | mã ngôn ngữ hợp lệ (`vi`? `vi-VN`?) và giá trị mặc định |
| `Status`, `Sorting` (lọc danh sách task) | giá trị hợp lệ; sai thì trả gì |
| `role` trong `participants` | danh mục vai trò |
| `identificationThreshold`, `identificationMargin` | dải hợp lệ |
| `name`, `description`, `meetingTitle`, `templateSystemPrompt` | độ dài tối đa |
| `participants`, `content_list` | số phần tử tối đa |
| `page`, `page_size`, `skipCount`, `maxResultCount` (ngoài `/processing/tasks`) | min/max |
| **thời lượng audio tối đa** | trần bao nhiêu phút (dung lượng đã có 500 MB, thời lượng thì chưa) |

**Không tự chọn số** (`K-01`): ngưỡng bịa ra tạo TC trông đúng nhưng chấm sai, và không ai phát hiện.

→ `Q-MYM-33`

## Q4 · ✓ ĐÃ CHỐT 2026-08-20

Dev trả lời: **dung lượng tối đa 500 MB**, **1 file tương ứng 1 task**.
→ Sinh được MM_API_51/52/53 (biên dung lượng) và MM_API_49/50 (số file mỗi request). Xem thêm Q7.

## Q5 · Không có đường dọn dữ liệu, cũng không có webhook

**Chặn:** việc chạy lặp (`D-01`, `D-02`), và 3 chuyển trạng thái ở UC-05 chỉ quan sát được chứ không
tự gây ra được.

So bề mặt đối tác (29 path) với API nội bộ (471 endpoint): bên đối tác **không có** xoá/huỷ/chạy lại
task · **không có** biên bản & tóm tắt (`summary/tasks/…`) · **không có** webhook.

Ba nhánh phải trả lời:
1. **Dọn thế nào?** QA test đúng bằng bề mặt đối tác thì không có đường xoá thứ mình vừa tạo. Hiện
   phải mượn endpoint nội bộ `DELETE /api/v2/processing/tasks/{taskId}` — tức đã ra ngoài bề mặt
   đang test. Có chấp nhận không?
2. **Kết quả về bằng đường nào?** Không webhook thì hệ khách phải **poll** — nhịp bao lâu là được
   phép (xem thêm Q-MYM-22)? Hay có webhook mà chưa tài liệu hoá?
3. **Biên bản/tóm tắt có nằm ngoài phạm vi tích hợp thật không?** Nếu có thì phần "chi tiết bóc băng"
   nhúng vào hệ khách lấy dữ liệu từ đâu?

→ `Q-MYM-34`

## Q6 · Thiếu tài khoản để kiểm phân quyền

**Chặn: 7 TC + 1 charter** — `MM_API_12`, `43`, `62`, `78`, `133`, `143`, `170` (đánh số sau khi áp review) và charter ET-04.

Hiện chỉ có `user_QC` (**quản trị tenant**, 62 quyền) và `user_DEV` (**chưa đo quyền**).

Cần:
- **Tài khoản ít quyền hơn** trong cùng tenant — để chứng minh chiều "không có quyền thì bị chặn".
  Hiện mọi case đều chạy bằng tài khoản có quyền, nên **PASS không chứng minh được gì** về phân quyền.
- **Tài khoản ở tenant khác** — để kiểm cách ly. Đây là hệ nhiều tenant chứa tên cuộc họp và giọng
  nói của khách hàng khác nhau; rò rỉ chéo là loại lỗi **không tự lộ ra** nếu chỉ test một tài khoản.

*Việc làm ngay không cần chờ ai:* chạy `00 · Quyền của tài khoản hiện tại` bằng **cả hai** tài khoản
rồi so — nếu `user_DEV` có ít quyền hơn thì gỡ được một nửa câu này.

→ `Q-MYM-06`

## Q7 · "500 MB" là bao nhiêu byte?

**Ảnh hưởng:** độ chính xác của MM_API_51/52/53.

`500 × 1024 × 1024 = 524 288 000` hay `500 × 1000 × 1000 = 500 000 000`? Lệch nhau **24,3 MB** —
đúng vùng mà ba TC biên nhắm vào.

Chưa chốt thì TC biên chấm được *"có chặn hay không"*, **chưa chấm được *"chặn đúng chỗ hay không"***.
MM_API_52 đã viết theo hướng chạy cả hai kích thước để tự tìm ra câu trả lời.

## Q8 · Được dùng giọng người thật làm mẫu nhận dạng không?

**Chặn:** 25 TC của UC-10 (Người nói) về mặt pháp lý, không phải kỹ thuật.

Mẫu giọng sẽ lấy từ 7 file ghi âm họp thật trong `Audio_data_test/Audios/` — **giọng của người
đang làm việc**. Đưa vào hệ thống làm hồ sơ nhận dạng là tạo **dữ liệu sinh trắc**.

Cần: những người trong ghi âm có đồng ý không · hồ sơ tạo ra có xoá được hết sau test không ·
và nếu `mymeeting.vn` là **prod** (Q-MYM-01 chưa trả lời) thì hồ sơ đó nằm cạnh dữ liệu khách thật.

→ đã vào sổ gốc `pending/README.md` thành **`Q-MYM-35`** và **`Q-MYM-36`** (2026-08-20)

---

## Việc làm được ngay, không cần chờ ai

1. Chạy `00 · Quyền của tài khoản hiện tại` bằng cả `user_QC` và `user_DEV` → gỡ được 6 trong 7 TC đang BLOCKED (mỗi TC đã có sẵn bước 0 làm việc này).
2. Chạy thư mục `07 · Đối chứng hai cổng` để biết ứng viên bug #8 còn hay đã sửa — giờ có đủ 6 rule, gồm cả ô `443 × thiếu quyền` là ô nặng nhất.
3. Chạy **168 TC** — staging và được mutate đã chốt (`decisions.md` D-09), chỉ còn 7 TC chéo tenant phải chờ.
