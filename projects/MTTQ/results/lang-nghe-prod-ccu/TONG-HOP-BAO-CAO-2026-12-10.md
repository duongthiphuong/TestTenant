# Báo cáo tổng hợp — Test prod «Lắng nghe dân nói» (Cao Bằng)

| | |
|---|---|
| **Ngày** | 2026-12-10 |
| **Môi trường** | **PROD** `https://langnghedannoi.caobang.gov.vn/` |
| **Tài khoản** | alias `admin_prod` |
| **Loại đo** | Smoke chức năng + CCU (Concurrent Users) |
| **Chấm CCU** | **OBSERVATION** — khách chưa chốt SLA số (`K-01`); báo số đo, không tự đạt/không đạt theo ngưỡng bịa |
| **Cleanup** | Mọi đợt **CLEANUP_OK** — không sót HS test trên prod |

---

## 1. Phạm vi đợt này

| Nhóm | Nội dung |
|---|---|
| **A. Smoke** | Login, sitemap cổng dân + admin, tạo 1 HS, detail/list, cleanup |
| **B. CCU đọc/login/tạo** | Login · tin tức · trang chủ · tra cứu · mở form gửi · CreateManual — VU **5→10** rồi **50→150→200** |
| **C. CCU gửi KN + CAPTCHA** | Đọc SVG captcha → verify → POST gửi kiến nghị — VU **10→50** |
| **Không làm** | Lane security độc hại · thông luồng Ban→MTTQ (thiếu TK role — Q-MTTQ-183) · SLA pass/fail |

**Luồng nghiệp vụ tham chiếu (cấp tỉnh):** HS mới → B1 Ban dân chủ → MTTQ → HĐND → UBND → Sở → đánh giá → công khai (`QT_TINH`). Smoke chỉ xác nhận tạo → đứng B1.

---

## 2. Kết luận ngắn

1. **Đọc công khai / mở form** chịu tải **tốt nhất** (ở 200 VU: mở form 200/200, tin ~96%, trang chủ ~97%).
2. **Tra cứu** ít lỗi HTTP nhưng có **đuôi chậm ~21–22 giây** khi VU cao.
3. **Login đồng thời** chậm rõ khi VU tăng (p50 ~1.1s@50 → ~6.1s@200); vẫn còn tỷ lệ fail mạng/timeout.
4. **Ghi đồng thời (CreateManual + gửi KN)** gần như **không chịu được đua** (~80–98% lỗi), chủ yếu **HTTP 409** (xung đột / «dữ liệu bị người khác thay đổi») và timeout — cần QA/Dev xác nhận có phải bug sản phẩm (`H-02`).
5. **CAPTCHA đã vượt được** bằng đọc chữ SVG (cách automation QA), không tắt captcha server; gửi đồng thời vẫn vỡ vì 409/timeout như trên.
6. **Dữ liệu test đã dọn sạch** mọi đợt (smoke 1 + CCU 3 + CCU nặng 10 + GUI 3 + probe = đã soft-delete).

---

## 3. A — Smoke chức năng (đơn luồng)

**Báo cáo chi tiết:** [`../lang-nghe-prod/2026-12-10T02-57-58/BATCH-REPORT.md`](../lang-nghe-prod/2026-12-10T02-57-58/BATCH-REPORT.md)

| Kết quả | Số |
|---|---:|
| PASS | 24 |
| FAIL | 0 |
| BLOCKED | 1 (`P1-ADVANCE` — thiếu TK Ban/MTTQ) |

| Nhóm | Kết quả |
|---|---|
| Login / logout / relogin | PASS |
| Cổng dân: `/`, tin, tra cứu, HDSD, mở form gửi | PASS |
| Admin: Home, HS, CreateManual, Roles, Users, Workflow, Reports | PASS |
| Tạo HS `KN-20261210-B199718A` + Detail + filter | PASS (đứng **B1** Ban dân chủ · `NEW`) |
| Responsive ảnh 1920 / 390 | PASS |
| Cleanup soft-delete + sweeper | **CLEANUP_OK** |

---

## 4. B — CCU các kịch bản (không gửi KN)

### 4.1 Wave nhẹ 5 → 10 VU

**Chi tiết:** [`2026-12-10T04-23-37/BATCH-REPORT.md`](./2026-12-10T04-23-37/BATCH-REPORT.md) · Cleanup **OK** (3 HS)

| Scenario | 5 VU OK | 5 p50 | 10 VU OK | 10 p50 | 10 max |
|---|---:|---:|---:|---:|---:|
| Login đồng thời | 4/5 (20% lỗi) | 571 | 8/10 (20% lỗi) | 481 | 601 |
| Đọc tin tức | 5/5 | 87 | 10/10 | 75 | 360 |
| Trang chủ | 5/5 | 66 | 10/10 | 57 | 67 |
| Tra cứu | 5/5 | 116 | 10/10 | 105 | **~21s** |
| Mở form gửi KN | 5/5 | 109 | 10/10 | 114 | 126 |
| CreateManual đồng thời | **1/5** (80% lỗi) | 1396 | **2/10** (80% lỗi) | 1184 | 1447 |
| Tra cứu theo mã HS | 5/5 | 77 | 10/10 | 93 | **~21s** |

### 4.2 Wave mở rộng 50 → 150 → 200 VU

**Chi tiết:** [`2026-12-10T04-29-32/BATCH-REPORT.md`](./2026-12-10T04-29-32/BATCH-REPORT.md) · Cleanup **OK** (10 HS)

| Scenario | 50 VU | 150 VU | 200 VU |
|---|---|---|---|
| **Login** | 25/50 · err 50% · p50 1.1s | 101/150 · err 33% · p50 3.7s | 175/200 · err 13% · p50 **6.1s** |
| **Tin tức** | 40/50 · err 20% · p50 140ms | 132/150 · err 12% · p50 344ms | 192/200 · err 4% · p50 438ms |
| **Trang chủ** | 44/50 · err 12% · p50 188ms | 137/150 · err 9% · p50 645ms | 194/200 · err 3% · p50 729ms |
| **Tra cứu** | 48/50 · p50 388ms · max ~21s | 144/150 · p50 1.0s · max ~22s | 198/200 · p50 1.4s · max **~22s** |
| **Mở form gửi** | **50/50** · p50 179ms | 149/150 · p50 405ms | **200/200** · p50 472ms |
| **CreateManual** | **1/50** · err ~98% | **3/150** · err ~98% | **6/200** · err ~97% |
| **Tra cứu theo mã** | **50/50** | **150/150** | **200/200** |

---

## 5. C — CCU gửi kiến nghị + vượt CAPTCHA

**Chi tiết:** [`2026-12-10T05-01-37-gui-captcha/BATCH-REPORT.md`](./2026-12-10T05-01-37-gui-captcha/BATCH-REPORT.md) · Cleanup **OK** (3 HS)

**Cách vượt CAPTCHA (QA):**  
`GET /api/public/captcha` → đọc chữ trong SVG → `POST /api/public/captcha/verify` → `CaptchaToken` → `POST /api/public/petitions`  
(Không tắt / không bypass bảo mật phía server.)

| VU | Thành công | Err% | p50 (lần OK) | Ghi chú lỗi |
|---:|---:|---:|---:|---|
| 10 | **2/10** | 80% | ~774 ms | fetch failed + **409** concurrency |
| 50 | **1/50** | 98% | ~1254 ms | gần như toàn lỗi khi đua |

---

## 6. Bảng tổng hợp theo kịch bản (toàn đợt)

| Kịch bản | Smoke | CCU 5–10 | CCU 50–200 | Gửi+CAPTCHA 10–50 |
|---|---|---|---|---|
| Đăng nhập | PASS | ~20% lỗi | chậm + lỗi (p50↑ mạnh) | (gồm trong mỗi VU) |
| Đọc tin tức | PASS | ổn 0% lỗi | chịu tốt @200 (~4% lỗi) | — |
| Trang chủ / dashboard | PASS | ổn | chịu tốt @200 (~3% lỗi) | — |
| Tra cứu / tra theo mã | PASS | ổn, đuôi ~21s@10 | đuôi ~22s; mã 100% OK | — |
| Mở form gửi KN | PASS | ổn | **rất tốt** (0% @200) | — |
| Tạo nhiều HS (CreateManual) | 1 HS OK | ~80% lỗi | ~97–98% lỗi (409) | — |
| Gửi KN thật + CAPTCHA | — | chưa | — | 20%→2% OK khi VU↑ |
| Thông luồng Ban→MTTQ… | BLOCKED | — | — | — |
| Cleanup HS test | OK | OK | OK | OK |

---

## 7. Dữ liệu test & cleanup

| Đợt | Số HS tạo thành công | Cleanup |
|---|---:|---|
| Smoke | 1 | CLEANUP_OK |
| CCU 5→10 | 3 | CLEANUP_OK |
| CCU 50→150→200 | 10 | CLEANUP_OK |
| Gửi+CAPTCHA | 3 | CLEANUP_OK |
| **Tổng đã dọn** | **17** (+ probe đã pre-clean) | **Không sót trên list sống** |

Tiền tố: `QA-AUTOTEST-PROD-` / `QA-AUTOTEST-PROD-CCU-`.

---

## 8. Rủi ro / việc cần xác nhận (không tự log bug)

| # | Quan sát | Gợi ý bước tiếp |
|---|---|---|
| 1 | CreateManual / gửi KN đồng thời → **409** hàng loạt | QA xác nhận → nếu bug thì `log-bug` (`H-02`) |
| 2 | Tra cứu đuôi **~21–22s** dù HTTP OK | Dev/infra xem timeout / chậm API khi tải |
| 3 | Login p50 tăng mạnh theo VU | Đo lại cửa sổ mạng ổn; phân biệt mạng vs app |
| 4 | Chưa có TK Ban/MTTQ trên prod | Q-MTTQ-183 — cần để test thông luồng |
| 5 | Chưa có SLA khách cho CCU | Chốt ngưỡng rồi mới chấm đạt/không đạt |

---

## 9. File nguồn theo đợt

| Đợt | Thư mục / file |
|---|---|
| Kế hoạch CCU | `docs/ke-hoach-test-ccu-prod-lang-nghe-20261210.md` |
| Kế hoạch smoke | `docs/ke-hoach-test-prod-lang-nghe-20261210.md` |
| Smoke | `results/lang-nghe-prod/2026-12-10T02-57-58/` |
| CCU 5→10 | `results/lang-nghe-prod-ccu/2026-12-10T04-23-37/` |
| CCU 50→150→200 | `results/lang-nghe-prod-ccu/2026-12-10T04-29-32/` |
| CCU gửi+CAPTCHA | `results/lang-nghe-prod-ccu/2026-12-10T05-01-37-gui-captcha/` |
| **Báo cáo này** | `results/lang-nghe-prod-ccu/TONG-HOP-BAO-CAO-2026-12-10.md` |
