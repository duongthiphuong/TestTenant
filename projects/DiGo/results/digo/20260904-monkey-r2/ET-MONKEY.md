# Session sheet — Monkey / Exploratory DiGo (r2 · vai còn lại)

- **Run ID:** 20260904-monkey-r2
- **Thời điểm:** 2026-09-04T04:44:05Z → 04:45:58Z (UTC) · ~11:44–11:46 giờ VN
- **URL:** `https://digital-gov.ddns.net`
- **Tenant:** **Thất Khê** (verify `token.tenantid` = `3a237822-d031-ad4c-1fff-f80100b5de61`) — 2/2 ENV-GATE
- **Tài khoản:** `phamthimai` (CAN_BO_XA — Cán bộ xã) · `tranquocviet` (TRUC_XA — Trực xã)
- **Loại:** monkey r2 — tiếp lượt `20260904-monkey` (đã xong QUAN_TRI + RBAC thôn). Bật `page.on('pageerror')`, discover sidebar động, fuzz benign, click an-toàn. **KHÔNG mutate**
- **Evidence:** `results/digo/20260904-monkey-r2/evidence/` (38 ảnh) · **Raw:** `monkey-ui.json`
- **Charter trước:** `results/digo/20260904-monkey/ET-MONKEY.md` §Charter tiếp

---

## Đã đi qua

**PASS 3 — Cán bộ xã (`phamthimai`), ~18 màn sidebar thật:**
- Bảng điều hành · Bản đồ địa bàn (MOCK) · Phát hành chỉ đạo · Giao nhiệm vụ · Cảnh báo khẩn cấp · Lịch công tác
- Hộp thư sự cố đơn vị · Báo cáo hiện trường · Mẫu báo cáo · Báo cáo định kỳ
- Cư dân / Hộ gia đình / Hộ nghèo / Đối tượng chính sách (PII — **không chụp chi tiết**)
- Hạ tầng & tài sản · Tệp & văn bản · **Cấu hình LLM** (có trong sidebar) · Cấu hình (MOCK)
- MENU-MISS: «Phản ánh của dân» (discover thấy, click miss — nghi badge/selector) · branding header (noise, đã lọc script sau lượt)
- Lịch trực URL thẳng → **unauthorized** (không crash) · RBAC: users/org-units/seeding chặn; `/admin/llm` **vào được** (= khớp menu)

**PASS 4 — Trực xã (`tranquocviet`), 5 màn sidebar:**
- Bảng điều hành · Hộp thư sự cố đơn vị · Báo cáo hiện trường · Tệp & văn bản · Cấu hình (MOCK)
- Lịch trực + 4 URL admin-only → **unauthorized** cả 5

**Dụng cụ:** `pageerror` = **0** · CRASH màn trắng = **0** · console crash-sig = **0**

---

## BUG (sản phẩm)

Không có bug sản phẩm **mới**. L-01 (Lịch trực crash) **không tái hiện** trên 2 vai này — cả hai bị chặn quyền trước khi vào màn crash (xem ISSUE).

---

## ISSUE / quan sát

1. **RBAC-LEAK? `/admin/llm` với CAN_BO_XA — hạ cấp sau đối chiếu.** Script gắn `/admin/llm` vào danh sách admin-only; thực tế Cán bộ xã **có menu «Cấu hình LLM»** và trang render bình thường. TRUC_XA thì bị chặn. → **không phải leak**, là quyền theo vai. Cần BA xác nhận phạm vi quyền LLM (có thể gộp Q-DIGO-04).
2. **TRUC_XA sidebar rất hẹp** (5 mục) — không thấy chỉ đạo / lịch / sổ địa bàn / user. Khớp nghi nghiệp vụ «trực» chỉ xử lý sự cố? Chưa có ma trận quyền trong docs → quan sát, không chấm.
3. **L-01 chỉ crash khi có quyền vào màn** (vai QUAN_TRI, lượt 1). Vai thiếu quyền → trang unauthorized branding «React · Ant Design» (Q-DIGO-26).
4. MOCK: Bản đồ (CAN_BO_XA) · Cấu hình settings (cả 2 vai) — họ Q-DIGO-23.
5. F-01 / Q-DIGO-28 vẫn treo — lượt này **không** dùng `admin`.

---

## QUESTION

- Q-DIGO-04 (mở rộng) — CAN_BO_XA được vào Cấu hình LLM có đúng thiết kế không?
- Q-DIGO-04 (mở rộng) — ma trận sidebar TRUC_XA chỉ 5 mục: đủ chưa?
- Q-DIGO-28 — `admin` login đa tenant (từ lượt 1, vẫn treo)

---

## TC ĐỀ XUẤT

| # | Đề xuất | Rủi ro nếu bỏ sót |
|---|---|---|
| T4 | Ma trận quyền 4 vai xã × từng route admin: assert allow/deny theo bảng BA (kèm LLM, Lịch trực, org-units). | Chấm nhầm leak / bỏ sót L-01 theo vai |
| T5 | Case: TRUC_XA mở từng mục sidebar kỳ vọng → không blank; URL ngoài ma trận → unauthorized. | Vai «trực» đổi menu mà không ai hay |

---

## Charter tiếp

- Recheck L-01 sau Dev fix (chỉ cần QUAN_TRI).
- ET-01/02/03 App vẫn chờ Q-DIGO-25.
- Khi có ma trận quyền từ BA: cập nhật `ADMIN_ONLY` / expected menu trong `_monkey-ui.mjs`.
