# LN_243…248 (Monkey MK-01…06) — 2026-11-03-monkey-cases

## Dấu vân tay môi trường
| | |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-11-03T03:23:20.096Z → ~03:24:11Z |
| Tài khoản (alias) | `admin` (seed) · `QA-AUTOTEST-ban-xa` · `QA-AT-mttq-xa-a` · `QA-AUTOTEST-dan-A` |
| HS seed | `KN-20261103-DDE6E3C3` · Xã Đình Phong · mark `QA-AUTOTEST-MONKEY-1793676200096` |
| Checklist | `testcase_lang-nghe_20260916_monkey.xlsx` · `tc-data/bo-sung-monkey.js` |
| Cổng dụng cụ đo | Playwright Chromium + Client API |
| Vệ sinh dữ liệu | **LN_246 INVALIDATED** — xem dưới |

**PASS 3 · FAIL 1 · BLOCKED 1 · INVALIDATED 1** (sau đối chứng bằng chứng)

| ID | Alias | Kết quả | Ghi chú |
|---|---|---|---|
| LN_243 | MK-01 | **PASS** | Tra cứu 5 payload fuzz — không 500/stack. Evidence: `evidence/LN_243-tra-cuu-last.png` |
| LN_244 | MK-02 | **PASS** | Tin tức `?Search=` rỗng — render OK. Evidence: `evidence/LN_244-tin-tuc-search-empty.png` |
| LN_245 | MK-03 | **FAIL** | Ban xã mở Detail/Workspace → **«Từ chối truy cập»**. URL cuối AccessDenied trên Workspace. Evidence: `evidence/LN_245-ban-detail.png` |
| LN_246 | MK-04 | **INVALIDATED** | Runner ghi PASS vì HTTP 200, nhưng `finalUrl` Ban = AccessDenied, MTTQ = Login — Client coi trang từ chối là 200. API list `total=null`. Không dùng số này để chấm. Raw: `LN_246-compare-api.json` |
| LN_247 | MK-05 | **PASS** | Form dân login: có ward UI + CAPTCHA (không bấm Gửi). Evidence: `evidence/LN_247-dan-form.png` |
| LN_248 | MK-06 | **BLOCKED** | MTTQ mở Detail cũng ra **«Từ chối truy cập»** (0 click an toàn vì không vào được màn). Evidence: `evidence/LN_248-mttq-detail-deep.png`. Cùng pattern AccessDenied với LN_245 — không phải «UI ít tab» |

## FAIL — cần cổng QA (H-02) trước khi log bug

### LN_245 — Ban xã không mở được chi tiết HS cùng địa bàn
- **Expected:** Ban DC xã mở được Detail HS CreateManual cùng Xã Đình Phong
- **Actual:** UI «Từ chối truy cập» / AccessDenied trên `/admin/Petitions/Workspace/{id}` (sau khi đã thử Detail)
- **Bằng chứng:** `evidence/LN_245-ban-detail.png`
- **Ghi chú:** Cùng pattern AccessDenied khi MTTQ xã mở Detail (LN_248). Có thể là quyền theo bước/OU (HS admin CreateManual) chứ không chỉ bug Ban — cần QA xác nhận trước khi tạo ticket

## Dọn dẹp
- Lần đầu trong batch: `DELETE` HTTP **404**, HS còn trên list thường → `CLEANUP_FAILED`
- Sau batch: `POST /api/app/petition/{id}/soft-delete` → **204**, `isDeleted=true`, filter `QA-AUTOTEST-MONKEY` active = **0**
- Script runner đã cập nhật fallback soft-delete cho lượt sau

## Bài học / TC đề xuất
| # | Quan sát | Đề xuất |
|---|---|---|
| L1 | `DELETE` hard petition trên UAT thường 404; dọn bằng soft-delete | Giữ soft-delete trong mọi sweeper monkey |
| L2 | Client.get báo status 200 khi redirect AccessDenied/Login | Assertion phải đọc `finalUrl` / body «Từ chối truy cập», không chỉ status |
| L3 | Ban + MTTQ xã cùng AccessDenied trên HS CreateManual admin | Case đo «đơn vị đang giữ» + OU thật sau seed, trước khi kết luận L-24 |
