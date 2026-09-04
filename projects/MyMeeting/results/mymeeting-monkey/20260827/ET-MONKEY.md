# Session sheet — Monkey / Exploratory MyMeeting

- **Run ID:** 20260827-monkey
- **Thời điểm:** 2026-08-27T08:15Z → 08:25Z (UTC)
- **URL:** `https://integration-sandbox.ddns.net` (mock) · `https://mymeeting.vn` (API staging)
- **Tài khoản:** `hkg_admin` / `hkg_staff` (mock) · `user_QC` / `user_DEV` (API, alias)
- **Loại:** monkey test (UI click/fill ngẫu nhiên + API payload lạ / race)
- **Charter gần:** ET-01 API (external_meeting_id) · ET-02 sandbox `/lab` · ET-04 chéo tenant (một phần)
- **Evidence:** `results/mymeeting-monkey/20260827/evidence/`
- **Raw:** `monkey-ui.json` · `monkey-api.json`

---

## Đã đi qua

### API monkey
- POST `/api/v2/sessions` với `external_meeting_id`: bình thường · lowercase · có khoảng trắng · quá dài · `/../x` · `<script>` · rỗng · thiếu field
- Idempotency: POST 2 lần cùng id
- Race: 3 POST song song cùng id
- Cross-tenant: GET session DEV bằng token QC
- Upload + `templateSystemPrompt` (prompt inject / 5000 ký tự / jndi)
- `MaxResultCount` = 0, -1, 999999, abc, 2e9

### UI monkey (sandbox)
- Roam `/meetings`, `/admin/connection`, `/admin/users`, `/settings`, `/lab`
- Điền payload lạ (chuỗi dài, `<script>`, SQL-ish) vào form tạo cuộc họp
- Click ngẫu nhiên (gồm «Tạo & mở», «Thực hiện», «Vô hiệu», «Xóa»…)
- Staff: điều hướng thẳng `/admin/*`, `/lab`

---

## BUG (sản phẩm — đã có trong sổ / không mới)

| Quan sát | Khớp |
|---|---|
| Tiêu đề toàn chữ `A` (~500) làm danh sách kéo giãn | **BUG-MYM-006** (tái hiện) |
| Không phát hiện lỗ hổng 5xx mới từ MaxResultCount / race | — |

**Không có lỗi sản phẩm API mới** trong lượt monkey này.

---

## ISSUE / quan sát mới (chưa đủ để log bug — ghi để theo dõi)

1. **`external_meeting_id` chuẩn hoá lỏng:** cùng một phiên cho `QA-…`, `qa-…` (đổi hoa thường) và bản có khoảng trắng đầu/cuối → 200 + **cùng `session id`**. Có thể là chủ đích (normalize) — cần PO/dev chốt; nếu không ghi trong hợp đồng thì dễ gây nhầm khi hệ khách gửi id “gần giống”.
2. **`external_meeting_id` rỗng / thiếu field vẫn tạo phiên 200** — hai phiên khác nhau. Spec không bắt buộc field này?
3. **Id quá dài:** 403 + code `STT:ExternalMeetingIdTooLong` nhưng `message` vẫn là *"An internal error occurred during your request!"* — mã đúng hướng, message không dùng được cho đối tác.
4. **Chấp nhận `…/../x` và `<script>` trong `external_meeting_id`** (200, tạo phiên). Chưa chứng minh XSS khi hiển thị lại — cần case riêng nếu UI echo nguyên văn.
5. **Idempotency + race OK:** 2 lần / 3 lần song song → **1 session** — hành vi tốt.
6. **Chéo tenant GET session → 404** — đúng (không lộ).
7. **`MaxResultCount` rác → 400** (không 500) — sàn ổn.
8. **`templateSystemPrompt` dài/lạ vẫn 200** — chấp nhận input; chưa đọc được summary để kết luận lộ prompt (ET-03 chưa đủ timebox).
9. **Console mock:** SignalR negotiation fail khi mở `/meetings` (`Failed to complete negotiation… Failed to fetch`) — 0 HTTP 5xx; có thể môi trường headless/CORS. Không kết luận bug sản phẩm từ một mình dấu hiệu này.
10. **Staff** vào thẳng `/admin/users|connection|/lab` → redirect về `/meetings` — phân quyền URL ổn.

---

## SỰ CỐ DỌN DẸP (do script monkey, không phải sản phẩm)

Cleanup sau monkey **click nhầm confirm** → xoá hết list mock (`DANH SÁCH (0)`), gồm cả fixture:
`HKG-MT10RWFU`, `HKG-MT2WIWXU`, `HKG-MT851SYJ`, `HKG-MTB9018C`.

- Phía **MyMeeting API (user_DEV):** 3/4 phiên **còn** (`HKG-MT10RWFU`, `HKG-MT2WIWXU`, `HKG-MT851SYJ`). `HKG-MTB9018C` không còn session.
- Đã **tạo lại 4 cuộc họp mock** đúng mã + tiêu đề → `DANH SÁCH (4)` trở lại (evidence `12-restored-meetings.png`).
- Badge «Đã liên kết phiên / N bóc băng» có thể chưa hiện lại y như trước — cần mở «Diễn biến» một lần để mock nối lại nếu UI đòi.

**Users `admin` / `staff`:** vẫn active (`Đang dùng: Có`) — nút «Vô hiệu» lúc monkey **không** làm hỏng tài khoản.

---

## QUESTION

- Q? Normalize `external_meeting_id` (case/trim) có phải hợp đồng không?
- Q? Cho phép `external_meeting_id` rỗng khi POST session?

---

## TC ĐỀ XUẤT

| # | Đề xuất |
|---|---|
| T1 | Case normalize: hoa/thường + trim → cùng session (ghi kỳ vọng sau khi PO chốt) |
| T2 | Case `external_meeting_id` rỗng / thiếu → 4xx hay 200+id nội bộ |
| T3 | Case message lỗi `ExternalMeetingIdTooLong` phải quote được limit, không chỉ "internal error" |
| T4 | Monkey/ET: cấm auto-click «Xóa»/«Vô hiệu» trừ khi selector khớp **đúng** prefix `QA-AUTOTEST` |

---

## Charter tiếp

- ET-03: đọc structured-brief sau prompt probe (cần chờ ASR xong hoặc task nhỏ hơn)
- ET-02 `/lab`: chạy có chủ đích 9 action + network map (không random click)
- Smoke UI: xác nhận 3 fixture còn liên kết phiên sau restore
