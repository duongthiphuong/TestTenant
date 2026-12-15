# Đánh giá độ bao phủ — MyMeeting API `/api/v2`

Ngày: 2026-08-20 · bộ TC `testcase_mymeeting-api_20260820.xlsx` (**175 TC**)
Theo `.claude/skills/gen-tc-manual/references/api-test-design.md` Bước 4.

> **Bản này là bản sau khi áp 33 phát hiện của Jordan** (bản review đã xoá sau khi áp hết — còn trong git tại commit d225b25).
> Bản trước ghi 160 TC và **40/40 bao phủ — con số đó sai**, xem §6.

---

## 1. Bao phủ endpoint — **40/40 operation (100%)**

Đo bằng `do-bao-phu.js`, khoá đối chiếu là **`METHOD + path`**.

**Hai quy tắc của phép đo, có lý do:**

1. **Phải khớp cả method**, không chỉ path. Spec có **29 path nhưng 40 operation** — 11 operation
   dùng chung path với nhau. Bản đo đầu tiên khớp path nên báo `40/40` trong khi sự thật là `38/40`.
2. **Endpoint chỉ xuất hiện ở cột `Điều kiện tiên quyết` KHÔNG được tính là đã phủ.** Method chỉ
   lấy từ `Các bước thực hiện` và `Test Data`. `GET /settings/branding` từng bị tính nhầm đúng
   kiểu này — nó chỉ được nhắc trong tiền điều kiện của một TC khác.

Hai operation trước đây thiếu, nay đã có TC riêng:

| Operation | TC bổ sung |
|---|---|
| `DELETE /api/v2/speakers/{speakerId}` | `Xoá hồ sơ người nói rồi đọc lại xác nhận đã mất thật (D-02)` |
| `GET /api/v2/settings/branding` | `Branding bản có xác thực và bản công khai — đối chiếu tập trường` |

| Nhóm | Operation | TC |
|---|---|---|
| Bóc băng — Tác vụ | 5 | 45 |
| Bóc băng — Tải file | 1 | 29 |
| Phiên họp trực tuyến | 3 | 31 |
| Người nói | 19 | 27 |
| Mẫu | 5 | 10 |
| Cài đặt (biên bản · loại cuộc họp · thương hiệu) | 7 | 15 |

## 2. Bao phủ theo 9 góc rủi ro

| Góc | TC | Ghi chú |
|---|---|---|
| **Happy Path** | 24 | mọi nhóm chức năng đều có ít nhất 1 luồng thuận |
| **Validation** | 43 | thiếu trường · rỗng · sai định dạng · unicode · ký tự đặc biệt |
| **Business Rule** | 20 | idempotency `external_meeting_id` · "1 file 1 task" · vòng đời mẫu, hồ sơ nháp, tác vụ |
| **AuthN & AuthZ** | 18 | thiếu token · hết hạn · sai scope · **6 rule đầy đủ của bảng cổng × quyền** · khác tenant |
| **Boundary Value** | 13 | ⚠ vẫn thấp — xem §3.1 |
| **Data Type** | 11 | tràn int32 · chữ vào trường số · GUID sai định dạng · **kiểu mốc thời gian** |
| **Error Handling** | 26 | kỳ vọng dạng "4xx + thân JSON", có **sàn bắt buộc** ở 19 TC — xem §4 |
| **Security** | 13 | IDOR chéo tenant · SQL injection · prompt injection · **đối chiếu branding public vs có quyền** |
| **Performance cơ bản** | 9 | tệp 500 MB · `SkipCount`/`MaxResultCount` 2 tỉ · 20 request/10 giây · phân trang sâu |

## 3. Lỗ hổng kiểm thử còn thiếu

### 3.1 Góc có nhưng **không sinh được TC** — vì spec thiếu dữ kiện

| Thiếu gì | Mất bao nhiêu TC | Chặn ở |
|---|---|---|
| `maxLength` mọi trường chuỗi | ~8 | Q-MYM-33 |
| `enum` cho `priority`, `language`, `Status`, `Sorting`, `role` | ~6 | Q-MYM-33 |
| Dải hợp lệ `identificationThreshold`, `identificationMargin` | ~4 | Q-MYM-33 |
| **Thời lượng audio tối đa** (dung lượng đã có 500 MB, thời lượng thì chưa) | ~3 | Q-MYM-33 |
| min/max của `page`, `page_size`, `skipCount` ngoài `/processing/tasks` | ~4 | Q-MYM-33 |

**~25 TC không sinh được.** Cộng vào thì góc Boundary lẽ ra ~38 TC thay vì 13 — tức **BVA hiện đạt
khoảng 34% so với mức đáng lẽ phải có.** Đây là cái giá cụ thể của việc hợp đồng không có ràng buộc,
và là lý lẽ mạnh nhất khi đi đòi Q-MYM-33.

*(Đã nhặt lại được 2 nhánh trước đây tưởng là `⚠0`: biên max của `SkipCount` — spec **có** khai
`maximum: 2147483647`; và **giá trị mặc định** của `page`/`page_size`/`from_segment`/`to_segment` —
mặc định tự nó là con số spec khai, kiểm được mà không bịa gì.)*

### 3.2 TC viết được nhưng **chưa chạy được**

```
Tổng:                175 TC
Chạy được:           168 TC   (96,0%)  — sau khi chốt staging + được mutate (decisions.md D-09)
BLOCKED cứng:          7 TC   ( 4,0%)  — thiếu tài khoản tenant khác, không cách nào chạy
```

**7 TC BLOCKED cứng** — toàn bộ là nhóm kiểm cách ly chéo tenant:
`MM_API_12`, `MM_API_43`, `MM_API_62`, `MM_API_78`, `MM_API_133`, `MM_API_143`, `MM_API_170`.

> Cả 7 TC đã được thêm **bước 0**: đo quyền và danh sách task của `user_DEV` trước khi ghi `BLOCKED`.
> Tài khoản thứ hai đã có từ 2026-08-20 nhưng **chưa ai đo nó thuộc tenant nào** — một request là gỡ
> được, hoặc ít nhất chuyển từ "phỏng đoán" sang "đã kiểm". Xem Q-MYM-06.

**5 TC tải nặng** có cổng đồng ý riêng trong tiền điều kiện (499/500/501 MB · ngắt giữa chừng 205 MB ·
tệp lớn chạy tới cùng). Được mutate **không** bao gồm được bắn tải nặng vào máy chủ dùng chung.

### 3.3 Phần **không nằm trong REST** — Postman không với tới

| Vùng | Vì sao ngoài tầm | Bù bằng gì |
|---|---|---|
| **Phiên trực tuyến thời gian thực** | điều khiển qua **SignalR**; bề mặt đối tác chỉ có 3 endpoint REST cho phiên, không có endpoint giành/nhường quyền stream (`host_client_id`) | charter **ET-02** |
| **Webhook / callback** | không có trong spec đối tác; chưa biết có tồn tại không | Q-MYM-34 |
| **Chất lượng bóc băng (WER/CER)** | cố ý ngoài phạm vi đợt này — test sau khi train lại model | `decisions.md` D-01, D-02 |
| **Hàng đợi và GPU** | không lộ ra ở API | quan sát gián tiếp qua TC gọi liên tiếp và `SkipCount` max |

## 4. Chỗ bộ TC **cố ý không chấm đạt/không đạt** — nhưng vẫn có sàn

Không phải lỗ hổng, là ranh giới `K-01`. Điểm khác so với bản trước: **mọi TC dạng "ghi nhận hành vi"
giờ đều có một khối sàn chấm được**, nên không còn TC nào chạy xong luôn "xanh":

```
★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):
    - Mã trạng thái KHÔNG thuộc 5xx
    - Content-Type chứa "application/json", KHÔNG phải "text/html" (../../docs/API-MAP.md §8)
    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ
    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì
```

Sàn này có ở **19 TC**. Ngoài ra:

- **Kỳ vọng mã lỗi**: không TC nào còn ghi cứng `400`. Mẫu chung là *"4xx (kỳ vọng NNN), ghi lại mã
  thực tế"* kèm mệnh đề **"KHÔNG được 200"** — đó mới là phần chấm được và có căn cứ.
- **7 TC ghi `404`** đều đã ghi rõ đó là **kỳ vọng có nguồn** (suy từ mốc đo 2026-08-19 trên
  `/processing/status/000…000`), **không phải từ spec**.
- **`MM_API_175`** (số từ/phút) đã bỏ ngưỡng tuyệt đối `100–200`, đổi sang so với **trung vị của
  chính batch** — đúng tinh thần `E-01b`, không cần ai chốt số.

## 5. API liên quan cần kiểm thử tích hợp

| Mục đích | Endpoint | Ghi chú |
|---|---|---|
| **Đọc lại xác nhận đã ghi thật** (`D-02`) | `GET /sessions?external_meeting_id=` · `GET /processing/status/{taskId}` · `GET /templates/{id}` · `GET /speakers/{id}` | đã nhúng vào TC tương ứng |
| **Nối phiên ↔ task** | `full_pipeline_task_ids[]` ↔ `source_session_id` | **đã có TC riêng** kiểm hai chiều |
| **Dọn dữ liệu sau case** (`D-01`) | `DELETE /processing/tasks/{taskId}` · `DELETE /processing/tasks/{taskId}/cancel` | ⚠ **endpoint nội bộ, ngoài bề mặt đối tác** |
| **Đọc kết quả tóm tắt** | `GET /summary/tasks/{taskId}/structured-brief` | ⚠ **không có trong spec đối tác** |
| **Kiểm quyền trước khi kết luận phân quyền** | `GET :8443/api/permissions/user-permissions` | dùng ở bước 0 của 6 TC chéo tenant |

> Hai dòng ⚠ là chỗ bộ test **phải bước ra ngoài bề mặt đối tác mới chạy được**. Bản thân việc đó là
> một phát hiện: nếu hệ khách cũng cần hai thứ này mà spec không có, thì spec đang thiếu (Q-MYM-34).

## 6. Bản trước sai ở đâu — giữ lại để không lặp lại

| Con số bản trước | Sự thật | Vì sao sai |
|---|---|---|
| Bao phủ **40/40** | lúc đó là **38/40** | script khớp *path*, không khớp *method*; 11 operation dùng chung path bị tính lẫn |
| Chạy được ngay **60/160** | lúc đó là **54** | blueprint cộng nguyên UC-05 vào cột "chạy ngay" dù chính nó đánh dấu có dấu sao |
| BLOCKED gồm `MM_API_156` | đúng phải là `MM_API_155` | hệ quả của việc chèn TC vào cuối rồi không rà lại tham chiếu |

Bài học đã ghi vào `.claude/skills/gen-tc-manual/references/learnings.md`: **con số bao phủ phải đo
bằng khoá đầy đủ (`METHOD + path`), và phải có phép đối chứng bằng tay trước khi đưa vào báo cáo** —
đây đúng dạng hỏng `E-01` mà kho này lập ra để chặn.

## 7. Kết luận ngắn

| | |
|---|---|
| Bao phủ endpoint | **40/40 (100%)** — đo bằng `METHOD + path` |
| Bao phủ góc rủi ro | 9/9 góc có TC; **Boundary đạt ~34%** so với mức đáng lẽ có |
| Chạy được | **168/175 (96,0%)** |
| BLOCKED cứng | 7 — chéo tenant, mỗi TC đã có bước 0 để tự gỡ |
| Không sinh được | ~25 TC — chặn ở Q-MYM-33 |
| Ngoài tầm REST | phiên trực tuyến (SignalR) — **khoảng trắng lớn nhất**, chỉ có charter ET-02 |

**Một câu cho người quyết định:** bộ TC phủ hết bề mặt đối tác và 96% chạy được ngay, nhưng **phần
trọng tâm của đợt test — điều khiển phiên họp trực tuyến — vẫn chưa có đường vào** vì nó không nằm
trong REST. Gỡ theo thứ tự: Q-MYM-06 (một request đo `user_DEV`) → Q-MYM-14 (đường vào SignalR) →
Q-MYM-33 (ràng buộc để mở lại 25 TC biên).
