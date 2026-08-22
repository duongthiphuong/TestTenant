# Lỗi còn tồn tại — MyMeeting (Bóc băng cuộc họp)

Môi trường: **staging** (`decisions.md` D-09) · `https://mymeeting.vn` / `:8443`
Kiểm lần cuối: **2026-08-22** · recheck batch folder 01 + folder 02/03

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO project **chưa chốt** (`bug-routing.yml` → `FILL_ME`, Q-MYM-20).
>
> QA xác nhận log: **D-11** (22/08/2026). Chưa log ADO — thiếu project.

---

## BUG-MYM-001 · Phản hồi lỗi 4xx trả thân rỗng (0 byte)

| | |
|---|---|
| **Phát hiện** | MM_API_07, recheck 22/08 |
| **Mức** | Medium |
| **Bên** | MyMeeting API (backend / middleware) |
| **Mô tả** | `GET :8443/api/v2/finetune/settings` với token user_QC (thiếu quyền finetune) trả **403** đúng mã nhưng **0 byte**, không Content-Type. Client biết bị từ chối nhưng không biết vì sao. |
| **Bằng chứng** | `reports/api/BATCH-REPORT-RECHECK-FAIL6-20260822-101013.md` · Q-MYM-38 |
| **TC liên quan** | MM_API_07 (cùng pattern: MM_API_10 trên cổng 443) |
| **ADO** | _(chưa log — Q-MYM-20)_ |

---

## BUG-MYM-002 · Đường dẫn không khớp route trả 401 thay vì 404

| | |
|---|---|
| **Phát hiện** | MM_API_08, MM_API_42, recheck 22/08 |
| **Mức** | High |
| **Bên** | MyMeeting API |
| **Mô tả** | Request tới route không tồn tại hoặc GUID sai định dạng trả **401 + thân rỗng** thay vì 400/404 JSON. Gọi không kèm token cũng 401 — không phân biệt «sai đường dẫn» vs «token hỏng». |
| **Bằng chứng** | `GET :8443/api/v2/khong-ton-tai-abc` → 401 · `GET /api/v2/sessions/abc` → 401 · recheck FAIL6 |
| **TC liên quan** | MM_API_08, MM_API_42, MM_API_09 |
| **ADO** | _(chưa log)_ |

---

## BUG-MYM-003 · POST /templates trả 500 khi tạo lại mẫu cùng tên đã xoá mềm

| | |
|---|---|
| **Phát hiện** | MM_API_134, batch 22/08 + recheck |
| **Mức** | **High** |
| **Bên** | MyMeeting API |
| **Mô tả** | Vòng đời: POST tên mới → 200 · POST trùng tên (còn sống) → 403 · DELETE → 200 · POST lại **cùng tên** → **500** `"An internal error occurred during your request!"`. Nghi unique constraint không lọc bản ghi xoá mềm. |
| **Bằng chứng** | `BATCH-REPORT-20260822-164816.md` § MM_API_134 · recheck: tên unique → 200, tên `"QA-AUTOTEST Mẫu 1"` → 500 |
| **Workaround TC** | D-11: MM_API_134 dùng `QA-AUTOTEST Mẫu {{timestamp}}` |
| **ADO** | _(chưa log)_ |

---

## BUG-MYM-004 · Branding chấp nhận mã màu không hợp lệ (primary_color)

| | |
|---|---|
| **Phát hiện** | MM_API_131, folder 03 · 22/08 |
| **Mức** | Low |
| **Bên** | MyMeeting API |
| **Mô tả** | `PUT /api/v2/settings/branding` với `primary_color="khong-phai-mau"` trả **200** thay vì 4xx. API GET branding không liệt kê trường màu — tên trường suy từ TC. |
| **Bằng chứng** | `BATCH-REPORT-FOLDER03-20260822-100709.md` |
| **ADO** | _(chưa log)_ |

---

## Đã sửa / đóng (giữ để truy vết)

### ~~Ứng viên #8~~ · Cổng 443 nuốt 403/404 thành 200+HTML

- **Mốc cũ:** 2026-08-19 — `finetune/settings` và đường dẫn không tồn tại trả 200+HTML trên cổng 443.
- **Recheck 22/08:** Cổng 443 trả **401** (path không tồn tại) và **403** (thiếu quyền finetune) — **không còn 200+HTML**.
- **Kết luận (D-11):** coi là **đã sửa** phần proxy; tiếp tục regression qua MM_API_09/10.
- **Còn lại:** thân 4xx rỗng → BUG-MYM-001/002.

---

## Ứng viên — chưa qua cổng QA (prod 2026-07-10, chưa dựng lại trên staging)

| # | Dấu hiệu | Chờ gì |
|---|---|---|
| 1 | `.m4a` chết `Format not recognised` | Audios/ + MM_API_47 |
| 2 | File lớn chết `Task interrupted by application restart` | MM_API_72, Audios/ |
| 3 | Task `failed` với `error_message` rỗng | MM_API_82 với file hợp lệ |

## Quan sát UI 19/08 — chưa log bug

_(giữ nguyên bảng #4–#7 từ bản trước — login không báo lỗi, dashboard 98%, số liệu lệch, rebuilt_at)_
