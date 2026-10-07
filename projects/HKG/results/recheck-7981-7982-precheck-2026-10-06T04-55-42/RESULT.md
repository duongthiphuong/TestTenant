# Recheck ADO #7981 (L-01) · #7982 (L-02) — 2026-10-06 — **BLOCKED**

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| URL đã bắn vào | `https://hopkhonggiay.ddns.net` |
| Commit / phiên bản | không lộ qua header · bundle FE mới `/assets/app-DwoJ0KKB.js` |
| Thời điểm | 2026-10-06 ~04:55–05:20 UTC |
| Tài khoản (alias) | `admin_A` · `chu_tri` · `quan_ly` |

## Kết luận: BLOCKED — môi trường đã đổi, không so sánh được với lượt gốc

Theo verify-bug Phase 0/1: môi trường khác hệ với lượt chạy gốc (2026-09-03) thì recheck là một
phép đo khác — **không kết luận gì về fix**, không đụng trạng thái bug.

### Những gì đã đổi so với lượt gốc

| # | Quan sát hôm nay | Lượt gốc 09-03 / 09-17 | Bằng chứng |
|---|---|---|---|
| 1 | Frontend viết lại: landing «Họp thông minh - iMeeting», đăng nhập qua `/auth/login` (OIDC, client `MeetingsManagement_FE`), app nằm dưới `/admin/...` | app ở `/meetings`, `/scheduler`, đăng nhập `/Account/Login` | `shots/W-SM105-meetings.png` (trang trắng) |
| 2 | `/meetings`, `/scheduler`, `/meetingRooms` → **404**; `/Abp/ServiceProxyScript` → **500** | 200 | log diag trong phiên |
| 3 | `chu_tri`, `quan_ly` → **«Invalid username or password!»** | đăng nhập được | — |
| 4 | `admin_A` đăng nhập được; danh sách phiên tại `/admin/meetings` **không còn `QA_QC2`** và **không còn phiên `QA-AUTOTEST-*` nào**; thay bằng dữ liệu demo mới (`[DEMO-5] …`, `QA_LINK_TEST_…`) | `QA_QC2` + các phiên `QA-AUTOTEST-*-L02`, `-FL2/FL3-life` | — |

→ DB có vẻ đã được reset/seed lại cùng đợt deploy FE mới.

### Từng bug

| Bug | Case gốc | Trạng thái recheck | Lý do |
|---|---|---|---|
| L-01 · #7981 | `HKG-ADMIN-DOC-APPROVE` (`_probe_duyet_tuchoi.js`, phiên `QA_QC2`) | `BLOCKED` | Phiên `QA_QC2` không còn; UI Quản trị đã viết lại — script gốc không chạy được |
| L-02 · #7982 | `HKG_SM_08` (`run-sm08-join.js`, `chu_tri`, phiên `QA_QC2`) | `BLOCKED` | `chu_tri` không đăng nhập được; `QA_QC2` không còn |

Chứng nhân (`HKG_SM_105`, `HKG_SM_04`): **không chạy được** — route `/meetings` 404 ngay từ bước đầu.

### Phát hiện phụ (E-04 — đối chứng lượt cũ)

Lượt `results/sm08-join-2026-09-17T06-48-42` ghi `HKG_SM_08 PASS` **không đáng tin**: body trang
*trước* khi bấm «Bắt đầu» đã chứa «Đang diễn ra» (QA_QC2 đã ở trạng thái đó từ trước), và script
kết luận bằng regex `/Đang diễn ra/` trên toàn body. **Không được dùng lượt đó làm căn cứ** #7982 đã fix.
Script `run-sm08-join.js` cần sửa trước khi dùng lại: chặn tiền đề badge = «Công bố» trước khi bấm,
và đọc badge của đúng phiên thay vì cả body.

## Cần QA / dev trả lời trước khi recheck lại

1. Hệ mới (FE iMeeting, OIDC) có phải bản build chứa fix #7981/#7982 không? Commit / phiên bản?
2. Tài khoản `chu_tri`, `quan_ly` (và các vai trò khác) trên hệ mới là gì? → cập nhật `account.md`
3. QA có chấp nhận recheck trên **dữ liệu mới** (phiên Công bố khác thay cho `QA_QC2`)? Nếu có,
   case gốc phải viết lại script theo UI mới — đây là quyết định của QA (Cổng 2), agent không tự dựng.
