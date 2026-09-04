# Báo cáo kiểm thử — DiGo · Monkey r2 (Cán bộ xã + Trực xã, tenant Thất Khê)

## Dấu vân tay môi trường (`E-02`)

| | |
|---|---|
| URL đã bắn vào | `https://digital-gov.ddns.net` — OIDC `DigitalGov_Client` |
| **Tenant** | **Thất Khê** — `token.tenantid = 3a237822-d031-ad4c-1fff-f80100b5de61` (2/2 ENV-GATE sau login) |
| Tài khoản | `canbo_xa_A` = **phamthimai** (`CAN_BO_XA`) · `truc_xa_A` = **tranquocviet** (`TRUC_XA`). Seed Thất Khê. **Không dùng `admin`** (F-01). |
| Nguồn | Tiếp charter `20260904-monkey` §Charter tiếp — roam 2 vai còn lại + `page.on('pageerror')` |
| Công cụ | `testcases/_monkey-ui.mjs` (r2) · Playwright headless · Raw: `monkey-ui.json` |
| Thời điểm | 2026-09-04 ~11:44–11:46 (giờ VN) · Run ID `20260904-monkey-r2` · env `prod` |
| Commit sản phẩm | n/a |

## Cổng trước batch

- **E-02 đúng hệ:** ĐẠT — `phamthimai` và `tranquocviet` đều `tenantid` Thất Khê, username khớp token.
- **Lane:** et / monkey. security 0 · perf 0 · api 0.
- **Mutation: KHÔNG** — fuzz-fill → reload; click blocklist (đã siết thêm `^tạo ` sau lượt khi thấy NAV vào form tạo). Không tạo bản ghi.
- **Cleanup:** không có gì để dọn (`D-01`).

## Kết quả tổng

| | |
|---|---|
| Route quan sát | 25 (gồm home ×2) |
| CRASH / PAGEERROR / CONSOLE-CRASH | **0 / 0 / 0** |
| BUG sản phẩm mới | **0** |
| RBAC | CAN_BO_XA: 3/4 chặn đúng + LLM **được phép** (có menu) · TRUC_XA: 5/5 chặn đúng |
| MOCK | Bản đồ (CAN_BO_XA) · Cấu hình settings (cả 2) |
| pageErrors bắt được | 0 |

`PASS/FAIL` không áp cho monkey — ghi quan sát.

---

## Chi tiết theo vai

### Cán bộ xã (`phamthimai`)

- Sidebar ~18 mục nghiệp vụ (sau khi bỏ branding noise).
- Có **Cấu hình LLM** trên menu → `/admin/llm` render (len≈291). Script từng gắn nhãn `RBAC-LEAK?` vì giả định LLM = admin-only — **hạ cấp: không phải leak**.
- PII 4 sổ: có dòng dữ liệu, không chụp chi tiết (`D-03`).
- Lịch trực URL thẳng → unauthorized (branding React · Ant Design — Q-DIGO-26).
- MENU-MISS «Phản ánh của dân»: discover có, click miss — **Automation Issue** (selector/badge), chưa kết luận thiếu quyền.

### Trực xã (`tranquocviet`)

- Sidebar **5 mục:** Bảng điều hành · Hộp thư sự cố · Báo cáo hiện trường · Tệp & văn bản · Cấu hình.
- Không thấy chỉ đạo / lịch công tác / sổ dân / LLM / user — quan sát để BA chốt ma trận (Q-DIGO-04).
- Lịch trực + users + org-units + llm + seeding → unauthorized.

### Liên hệ L-01

Lượt 1 (QUAN_TRI): Lịch trực **crash trắng**. Lượt r2: 2 vai **không vào được màn** → không đo được crash. Recheck L-01 vẫn cần vai có quyền (Quản trị xã).

---

## Câu hỏi mở

| Mã | Nội dung | Ai |
|---|---|---|
| Q-DIGO-04 (mở rộng) | CAN_BO_XA được Cấu hình LLM? TRUC_XA chỉ 5 mục sidebar — đủ chưa? | BA / Dev |
| Q-DIGO-28 | `admin` + ô Đơn vị (lượt 1) — vẫn treo | Dev / BA |
| Q-DIGO-23 | MOCK map + settings | Dev / PO |
| L-01 | Crash Lịch trực — chờ Dev fix, recheck bằng QUAN_TRI | Dev |

---

## Bài học

| # | Quan sát | Đề xuất |
|---|---|---|
| L5 | `/admin/llm` không phải admin-only tuyệt đối | Expected RBAC theo vai, không list cứng; chờ ma trận BA |
| L6 | Discover menu bắt luôn branding button | Đã lọc `Thôn bản số`/`UBND` trong script sau lượt |
| L7 | Blocklist thiếu `^tạo ` → click «Tạo Cảnh báo» nav vào form tạo (chưa submit) | Đã siết blocklist sau lượt |
| L8 | `pageerror` listener: 0 sự kiện lượt này — giữ lại các lượt sau | — |

## Dọn dẹp

Không có bản ghi `QA-AUTOTEST` / `QA-AUTOTEST-MONKEY` tạo ra.
