# Đánh giá độ bao phủ — MyMeeting API `/api/v2`

Ngày: 2026-08-20 · bộ TC `testcase_mymeeting-api_20260820.xlsx` (160 TC)
Theo `.claude/skills/gen-tc-manual/references/api-test-design.md` Bước 4.

---

## 1. Bao phủ endpoint — **40/40 operation (100%)**

Đo bằng script, không tự khai: đối chiếu từng đường dẫn trong
`docs/swagger-v2-tich-hop.json` với nội dung `Các bước thực hiện` + `Test Data` của cả 160 TC.

> **Sai số của phép đo, nói trước:** script khớp theo mẫu đường dẫn, nên endpoint có tiền tố trùng
> nhau bị tính lẫn (ví dụ `processing/tasks` khớp cả `processing/tasks/{taskId}`). Con số **40/40 là
> đúng ở mức "endpoint nào cũng có ít nhất một TC chạm tới"**, còn số TC trên từng endpoint là ước
> lượng trên. Không dùng con số đó để kết luận endpoint nào đã test kỹ.

Lượt đo đầu ra **39/40** — thiếu đúng `POST /speakers/{speakerId}/task-links`. Đã bổ sung
`MM_API_156`. Đây là lý do phép đo này chạy bằng máy chứ không đếm tay.

| Nhóm | Operation | TC |
|---|---|---|
| Bóc băng — Tác vụ | 5 | 74 |
| Bóc băng — Tải file | 1 | 27 |
| Phiên họp trực tuyến | 3 | 39 |
| Người nói | 19 | 47 |
| Mẫu | 5 | 12 |
| Cài đặt (biên bản · loại cuộc họp · thương hiệu) | 7 | 14 |

## 2. Bao phủ theo 9 góc rủi ro

| Góc | TC | Ghi chú |
|---|---|---|
| **Happy Path** | 22 | mọi nhóm chức năng đều có ít nhất 1 luồng thuận |
| **Validation** | 41 | thiếu trường · rỗng · sai định dạng · unicode · ký tự đặc biệt |
| **Business Rule** | 18 | idempotency `external_meeting_id` · "1 file 1 task" · vòng đời mẫu và hồ sơ nháp |
| **AuthN & AuthZ** | 16 | thiếu token · hết hạn · sai scope · **khác tenant** (7 TC đang BLOCKED) |
| **Boundary Value** | 11 | ⚠ **thấp có lý do** — xem §3 |
| **Data Type** | 9 | tràn int32 · chữ vào trường số · GUID sai định dạng |
| **Error Handling** | 24 | ⚠ toàn bộ ghi kỳ vọng dạng "4xx + thân JSON", chưa chấm được mã cụ thể |
| **Security** | 12 | IDOR chéo tenant · SQL injection · **prompt injection** · endpoint ẩn danh |
| **Performance cơ bản** | 7 | tệp 500 MB · `MaxResultCount` 2 tỉ · 20 request/10 giây · phân trang sâu |

## 3. Lỗ hổng kiểm thử còn thiếu

### 3.1 Góc có nhưng **không sinh được TC** — vì spec thiếu dữ kiện

| Thiếu gì | Mất bao nhiêu TC | Chặn ở |
|---|---|---|
| `maxLength` mọi trường chuỗi | ~8 | Q3 (Q-MYM-33) |
| `enum` cho `priority`, `language`, `Status`, `Sorting`, `role` | ~6 | Q3 |
| Dải hợp lệ `identificationThreshold`, `identificationMargin` | ~4 | Q3 |
| **Thời lượng audio tối đa** (dung lượng đã có 500 MB, thời lượng thì chưa) | ~3 | Q3 |
| min/max của `page`, `page_size`, `skipCount` ngoài `/processing/tasks` | ~6 | Q3 |

**Tổng ~27 TC không sinh được.** Nếu tính cả số này thì bao phủ theo góc Boundary lẽ ra là ~38 TC
thay vì 11 — tức **BVA hiện chỉ đạt khoảng 29% so với mức đáng lẽ phải có.** Đây là con số nói lên
cái giá của việc spec không có ràng buộc, và là lý lẽ mạnh nhất khi đi đòi Q3.

### 3.2 TC viết được nhưng **chưa chạy được**

```
Tổng:                160 TC
Chạy được ngay:       60 TC   (37,5%)  — nhóm chỉ đọc
Chờ Q-MYM-01/02:     100 TC   (62,5%)  — mọi case ghi/xoá dữ liệu
  trong đó BLOCKED cứng:  7 TC — thiếu tài khoản tenant khác, không cách nào chạy
```

**7 TC BLOCKED cứng** là toàn bộ nhóm kiểm cách ly tenant: `MM_API_10`, `40`, `59`, `72`, `120`,
`130`, `156`. Hệ nhiều tenant chứa tên cuộc họp và giọng nói của khách hàng khác nhau — rò rỉ chéo
là loại lỗi **không tự lộ ra** nếu chỉ test bằng một tài khoản. Hiện `PASS` ở nhóm phân quyền
**không chứng minh được gì**.

### 3.3 Phần **không nằm trong REST** — Postman không với tới

| Vùng | Vì sao ngoài tầm | Bù bằng gì |
|---|---|---|
| **Phiên trực tuyến thời gian thực** | điều khiển qua **SignalR**, bề mặt đối tác chỉ có 3 endpoint REST cho phiên; không có endpoint nào giành/nhường quyền stream (`host_client_id`) | charter **ET-02** |
| **Webhook / callback** | không có trong spec đối tác; chưa biết có tồn tại không | Q5 (Q-MYM-34) |
| **Chất lượng bóc băng (WER/CER)** | cố ý ngoài phạm vi đợt này — test sau khi train lại model | `decisions.md` D-01, D-02 |
| **Hàng đợi và GPU** | không lộ ra ở API | quan sát gián tiếp qua `MM_API_81`, `MM_API_104` |

### 3.4 Chỗ bộ TC này **cố ý không chấm đạt/không đạt**

Không phải lỗ hổng — là ranh giới `K-01`. Ghi ra để người chạy không hiểu nhầm là bỏ sót:

- **24 TC nhóm Error Handling** chỉ khẳng định "4xx + thân JSON", ghi lại mã thực tế. Spec không
  khai mã lỗi nào (Q-MYM-32).
- **`MM_API_29`, `MM_API_30`** (idempotency khi nội dung khác / thiếu id) liệt kê **các hành vi có
  thể** và yêu cầu ghi lại cái nào xảy ra — spec không nói bản nào thắng.
- **`MM_API_151`** (nhận diện người nói) ghi lại điểm tương đồng, **không** chấm theo ngưỡng — chưa
  ai chốt ngưỡng chất lượng (Q-MYM-09).
- **`MM_API_61`** so hai lượt bật/tắt tăng cường audio về **thời gian**, không so **chất lượng
  transcript** — kết quả AI có thể không tất định (Q-MYM-10).

## 4. API liên quan cần kiểm thử tích hợp

Endpoint phải gọi kèm mới chứng minh được kết quả — đã nhúng sẵn vào các TC tương ứng:

| Mục đích | Endpoint | Dùng ở |
|---|---|---|
| **Đọc lại xác nhận đã ghi thật** (`D-02`) | `GET /sessions?external_meeting_id=` · `GET /processing/status/{taskId}` · `GET /templates/{id}` | MM_API_13, 27, 28, 126 |
| **Dọn dữ liệu sau case** (`D-01`) | `DELETE /processing/tasks/{taskId}` — ⚠ **endpoint nội bộ, ngoài bề mặt đối tác** | mọi TC tải file |
| **Nối phiên sang task** | `full_pipeline_task_ids[]` trong `SessionDto` | MM_API_12 |
| **Đọc kết quả tóm tắt** | `GET /summary/tasks/{taskId}/structured-brief` — ⚠ **không có trong spec đối tác** | MM_API_54, 56, 88, 129 |
| **Kiểm quyền trước khi kết luận phân quyền** | `GET :8443/api/permissions/user-permissions` | MM_API_119, 120 |

> Hai dòng có ⚠ là chỗ **bộ test phải bước ra ngoài bề mặt đối tác mới chạy được**. Bản thân việc đó
> là một phát hiện: nếu hệ khách cũng cần hai thứ này mà spec không có, thì spec đang thiếu (Q5).

## 5. Kết luận ngắn

| | |
|---|---|
| Bao phủ endpoint | **40/40 (100%)** |
| Bao phủ góc rủi ro | 8/9 góc đầy đủ; **Boundary chỉ ~29%** so với mức đáng lẽ có |
| Chạy được ngay | **60/160 (37,5%)** |
| Không sinh được | ~27 TC — chặn ở Q3 |
| Ngoài tầm REST | phiên trực tuyến (SignalR) — **khoảng trắng lớn nhất**, chỉ có charter ET-02 |

**Một câu cho người quyết định:** bộ TC phủ hết endpoint, nhưng **hơn 60% chưa chạy được** và
**phần trọng tâm của đợt test — phiên họp trực tuyến — vẫn chưa có đường vào**. Gỡ theo thứ tự:
Q-MYM-02 (được mutate không) → Q-MYM-06 (tài khoản thứ hai) → Q-MYM-14 (đường vào SignalR).
