# Lỗi còn tồn tại — MyMeeting (Bóc băng cuộc họp)

Môi trường: **staging** (`decisions.md` D-09) · `https://mymeeting.vn` / `:8443`
Kiểm lần cuối: **2026-08-24** · bộ 175 TC API (22/08) + bộ 54 TC UI sandbox (24/08)

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> ADO project: **Portal** (Portal Team) — chốt 2026-08-25 (`decisions.md` D-27, đóng Q-MYM-20).
>
> QA xác nhận log: **D-11** (22/08/2026) + tự log 10 bug lên ADO 2026-08-25 (chưa có số work item cụ
> thể — không suy đoán số, điền khi QA cung cấp).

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
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-002 · Đường dẫn không khớp route trả 401 thay vì 404

| | |
|---|---|
| **Phát hiện** | MM_API_08, MM_API_42, recheck 22/08 · củng cố thêm 24/08 (MM_INTEG_53, bộ sandbox-ui) |
| **Mức** | High |
| **Bên** | MyMeeting API |
| **Mô tả** | Request tới route không tồn tại hoặc GUID sai định dạng trả **401 + thân rỗng** thay vì 400/404 JSON. Gọi không kèm token cũng 401 — không phân biệt «sai đường dẫn» vs «token hỏng». **Cùng pattern lặp lại ở endpoint khác** (`GET /api/v2/sessions/{mã không tồn tại}`, dạng mã người dùng gõ tay chứ không phải GUID) — không phải lỗi cục bộ một route, có khả năng là hành vi chung của tầng xử lý lỗi. |
| **Bằng chứng** | `GET :8443/api/v2/khong-ton-tai-abc` → 401 · `GET /api/v2/sessions/abc` → 401 · recheck FAIL6 · `GET /api/v2/sessions/KHONG-TON-TAI-999` → 401 (`results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md` § MM_INTEG_53 — lưu ý: UI vẫn hiển thị đúng "Không tìm thấy phiên" cho người dùng cuối, lỗi chỉ ở mã trạng thái HTTP) |
| **TC liên quan** | MM_API_08, MM_API_42, MM_API_09, MM_INTEG_53 |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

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
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-004 · Branding chấp nhận mã màu không hợp lệ (primary_color)

| | |
|---|---|
| **Phát hiện** | MM_API_131, folder 03 · 22/08 |
| **Mức** | Low |
| **Bên** | MyMeeting API |
| **Mô tả** | `PUT /api/v2/settings/branding` với `primary_color="khong-phai-mau"` trả **200** thay vì 4xx. API GET branding không liệt kê trường màu — tên trường suy từ TC. |
| **Bằng chứng** | `BATCH-REPORT-FOLDER03-20260822-100709.md` |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-005 · Sai mật khẩu ở đăng nhập MyMeeting không hiển thị thông báo lỗi

| | |
|---|---|
| **Phát hiện** | Quan sát UI 19/08 (candidate #4, màn đăng nhập chính mymeeting.vn) · củng cố thêm 24/08 (MM_INTEG_19, bộ sandbox-ui — cùng hành vi lặp lại trong popup OAuth nhúng qua mock) |
| **Mức** | Medium |
| **Bên** | MyMeeting Web (frontend đăng nhập) |
| **Mô tả** | Nhập đúng username + sai mật khẩu ở màn đăng nhập MyMeeting (cả bản chính lẫn khi nhúng qua popup OAuth) → không hiển thị BẤT KỲ thông báo lỗi nào. Form chỉ đứng yên, trống trơn — không toast, không text đỏ, không rung/nhấp nháy. Console sạch (0 lỗi JS). Người dùng không biết đăng nhập thất bại vì sai gì, hay hệ thống có phản hồi hay không. Đã xác nhận ở 2 bối cảnh độc lập (màn chính + popup nhúng), cùng UI login gốc — không phải lỗi riêng của mock. |
| **Bằng chứng** | `results/mymeeting-sandbox-ui/20260824-run1/evidence/MM_INTEG_19/MM_INTEG_19__step03__popup-sai-mat-khau.png` · `results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md` § MM_INTEG_19 |
| **TC liên quan** | MM_INTEG_19 |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-006 · Tiêu đề cuộc họp dài không word-break làm vỡ layout toàn bộ danh sách

| | |
|---|---|
| **Phát hiện** | MM_INTEG_43, bộ sandbox-ui 24/08 |
| **Mức** | Medium |
| **Bên** | "Họp không giấy" (mock frontend, `/meetings`) |
| **Mô tả** | Tạo cuộc họp với Tiêu đề dài (1.028 ký tự, có Unicode/emoji) → tạo thành công, tiêu đề hiển thị lại đúng nguyên văn, không có lỗi injection. Nhưng CSS của "Danh sách" thiếu `word-break`/`overflow-wrap` (hoặc giới hạn hiển thị) cho tên cuộc họp: `<li>` chứa tiêu đề dài kéo giãn `scrollWidth` của **toàn trang** lên 10.695px (đo được qua DOM), làm mọi `<li>` khác trong cùng danh sách — kể cả cuộc họp không liên quan — bị vỡ layout theo, cuộn ngang, gần như không đọc được. Không mất dữ liệu, chỉ hỏng hiển thị, nhưng ảnh hưởng lan ra ngoài phạm vi bản ghi gây lỗi. |
| **Bằng chứng** | `results/mymeeting-sandbox-ui/20260824-run1/evidence/MM_INTEG_43/MM_INTEG_43__step03__tieu-de-dai-emoji.png` (tiêu đề hiển thị đúng) · `MM_INTEG_43__step03b__danh-sach-khong-vo-layout.png` (danh sách vỡ layout) · `results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md` § MM_INTEG_43 |
| **TC liên quan** | MM_INTEG_43 |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-007 · Tạo cuộc họp với Mã trùng ghi đè âm thầm liên kết phiên cũ

| | |
|---|---|
| **Phát hiện** | MM_INTEG_42, bộ sandbox-ui 24/08 |
| **Mức** | Medium |
| **Bên** | "Họp không giấy" (mock, `/meetings`) |
| **Mô tả** | Tạo cuộc họp B với Mã cuộc họp TRÙNG mã của cuộc họp A đã tồn tại (Tiêu đề khác) → mock chấp nhận, KHÔNG báo trùng, KHÔNG hỏi xác nhận — **âm thầm ghi đè con trỏ liên kết**: mã đó từ giờ trỏ sang phiên MyMeeting của B, mất đường dẫn tới phiên của A trên giao diện mock. Đối chứng qua `/lab` → "Phiên họp": phiên thật của A **vẫn còn nguyên** trên MyMeeting (trạng thái "Đã tạo", "Created from partner sandbox") — dữ liệu không bị xoá, chỉ mất liên kết tiện lợi từ mock, khôi phục được thủ công nếu biết vào đúng chỗ. Khác hẳn hành vi tạo username trùng (MM_INTEG_26 → báo lỗi "username already exists", không ghi đè) — hai đường xử lý trùng khoá trong cùng hệ không nhất quán. |
| **Bằng chứng** | `results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md` § MM_INTEG_42 (không có ảnh chụp riêng — quan sát ghi trực tiếp qua DOM/UI lúc chạy, đối chứng bằng cuộc họp mã trùng B thay B tại chỗ + phiên A còn nguyên trong `/lab`) |
| **TC liên quan** | MM_INTEG_42 (đối chứng: MM_INTEG_26) |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-008 · "Kiểm tra kết nối" không phân biệt trạng thái đăng nhập

| | |
|---|---|
| **Phát hiện** | MM_INTEG_15 vs MM_INTEG_16, bộ sandbox-ui 24/08 · QA xác nhận là thiếu sót 25/08 (`decisions.md` D-17) |
| **Mức** | Low |
| **Bên** | "Họp không giấy" (mock, `/admin/connection`) |
| **Mô tả** | Nút "Kiểm tra kết nối" trả về CÙNG một câu "Kết nối thành công tới https://mymeeting.vn." bất kể đã đăng nhập Phần mềm Bóc băng hay chưa — nút chỉ ping host, không kiểm phiên người dùng thật. Người dùng bấm nút này để xác nhận kết nối đang hoạt động nhưng không nhận được thông tin đúng về trạng thái phiên của chính mình. QA đã xác nhận đây là thiếu sót, không phải health-check cố ý (D-17). |
| **Bằng chứng** | `results/mymeeting-sandbox-ui/20260824-run1/BATCH-REPORT.md` § MM_INTEG_15, MM_INTEG_16 |
| **TC liên quan** | MM_INTEG_15, MM_INTEG_16 |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-009 · Chấp nhận `templateId` thuộc tenant KHÁC khi tạo task bóc băng

| | |
|---|---|
| **Phát hiện** | MM_API_62, chạy lại 2026-08-25 sau khi có token `user_DEV` thật |
| **Mức** | High |
| **Bên** | MyMeeting API |
| **Mô tả** | `POST /api/v2/processing/file` với `templateId` lấy từ tenant của `user_DEV` (`7d50e642-07d5-4690-9340-aa5fd22f1162`, mẫu "Biên bản cuộc họp"), gọi bằng token của `user_QC` (tenant khác hẳn — đã xác nhận 0 trùng `task_id` giữa 2 tenant, 33 vs 39 task) → hệ **chấp nhận, trả 200**, tạo task, chuyển sang `running` bình thường — đúng ra phải từ chối 4xx vì mẫu không thuộc tenant của người gọi. |
| **Bằng chứng** | Request: `meetingTitle="QA-AUTOTEST MM_API_62 cross-tenant template"`, response `task_id=0e0ec11d-...`, status chuyển `pending`→`running`. Đã DELETE + verify 404 ngay sau khi xác nhận (D-01/D-02). |
| **Tác động** | Rò rỉ ranh giới tenant qua trường `templateId`: tenant A dùng được nội dung mẫu (bao gồm `system_prompt`) của tenant B mà không cần quyền gì thêm — chỉ cần biết/đoán được GUID. Đóng một nửa Q-MYM-06 (xác nhận `user_DEV` khác tenant thật) nhưng đồng thời phát hiện lỗ hổng mới. |
| **TC liên quan** | MM_API_62 |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

---

## BUG-MYM-010 · Tải file vượt trần dung lượng (501 MB) trả 500 thay vì 413

| | |
|---|---|
| **Phát hiện** | MM_API_56, chạy 2026-08-25 (case tải nặng, QA duyệt trong lượt) |
| **Mức** | Medium |
| **Bên** | MyMeeting API |
| **Mô tả** | `POST /api/v2/processing/file` với file 501 MiB (525.336.576 byte, vượt trần 500 MB theo cả hai cách hiểu 1024/1000) → trả **500 Internal Server Error**, thân `{"error":{"message":"An internal error occurred during your request!"}}` — không nêu giới hạn dung lượng, không phải `413 Payload Too Large` như kỳ vọng. Vi phạm sàn bắt buộc chung của bộ TC này: mã trạng thái không được thuộc 5xx. Đối chứng: file 499 MB và 500 MB (cả 2 cách hiểu) đều được chấp nhận bình thường (200) — chỉ riêng nhánh vượt trần mới lỗi. |
| **Bằng chứng** | Request 46.3s, response 500, body 134 byte. Không tạo task (không có `task_id` trong response, không cần dọn). |
| **Tác động** | Hệ khách nhận lỗi chung chung "internal error" thay vì biết rõ "file quá lớn, giới hạn 500MB" — không tự xử lý được, dễ hiểu nhầm là lỗi hệ thống thay vì lỗi input phía mình. |
| **TC liên quan** | MM_API_56 (đối chứng: MM_API_54, MM_API_55 — cùng nhóm, đều PASS) |
| **ADO** | Đã log — board **Portal** (Portal Team), chưa có số work item cụ thể (2026-08-25) |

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

_(giữ nguyên bảng #5–#7 từ bản trước — dashboard 98%, số liệu lệch, rebuilt_at)_
_(#4 — login không báo lỗi — đã log thành **BUG-MYM-005** ngày 24/08, xem trên)_
