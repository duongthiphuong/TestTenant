# Kế hoạch CCU prod — Lắng nghe dân nói (Cao Bằng)

> **CCU** = Concurrent Users — nhiều người thao tác **cùng lúc**.  
> Khác smoke đơn luồng đã chạy trước đó.  
> TARGET: `https://langnghedannoi.caobang.gov.vn/` (**prod**, khách đang dùng).

## 1. Scenario bắt buộc

| Mã | Scenario | Mutate? |
|---|---|---|
| CCU-LOGIN | Nhiều phiên đăng nhập admin đồng thời | Không (session) |
| CCU-NEWS | Nhiều người đọc `/tin-tuc` (+ trang chủ) đồng thời | Không |
| CCU-LOOKUP | Nhiều người `/tra-cuu` / API filter đồng thời | Không |
| CCU-GUI | Nhiều người mở `/gui-phan-anh` đồng thời | Không |
| CCU-GUI-SUBMIT | Gửi KN thật: **đọc CAPTCHA SVG** (`/api/public/captcha` → verify → POST `/api/public/petitions`) | Có |
| CCU-CREATE | Nhiều CreateManual hồ sơ đồng thời | Có |

## 2. Ramp

```
Mặc định an toàn: 5 → 10 VU
Đợt mở rộng (QA yêu cầu): 50 → 150 → 200 VU
```

Ghi **OBSERVATION** (p50/p95/max ms · ok/error) — **không** bịa SLA đạt/không đạt khi khách chưa chốt ngưỡng (`K-01`).

Override: `MTTQ_CCU_VUS=50,150,200` · `MTTQ_CCU_SKIP_CREATE=1` nếu chỉ đọc.

## 3. Ràng buộc prod

- Prefix HS: `QA-AUTOTEST-PROD-CCU-`
- Không lane security · không ramp hàng trăm VU trừ khi QA ra lệnh rõ
- Cleanup verify sạch trước khi báo xong (`D-01`/`D-02`)
- CAPTCHA/OTP chặn gửi dân → BLOCKED scenario gửi, vẫn đo mở form

## 4. Runner

`automation/lang-nghe-prod/ccu-prod-20261210.mjs`

## 5. Kết quả đợt 2026-12-10

> **Báo cáo tổng hợp toàn kịch bản:** [`results/lang-nghe-prod-ccu/TONG-HOP-BAO-CAO-2026-12-10.md`](../results/lang-nghe-prod-ccu/TONG-HOP-BAO-CAO-2026-12-10.md)

### Wave nhẹ 5→10
| | |
|---|---|
| **Báo cáo** | `results/lang-nghe-prod-ccu/2026-12-10T04-23-37/BATCH-REPORT.md` |
| **Cleanup** | **CLEANUP_OK** (3 HS) |

### Wave mở rộng 50→150→200 (QA yêu cầu)
| | |
|---|---|
| **Báo cáo** | `results/lang-nghe-prod-ccu/2026-12-10T04-29-32/BATCH-REPORT.md` |
| **Cleanup** | **CLEANUP_OK** (10 HS) |
| **Nổi bật** | Create ~97–98% lỗi · Login p50 1.1s→6.1s · Lookup đuôi ~22s · đọc tin/form chịu tải tốt hơn |

### CCU gửi KN + vượt CAPTCHA (đọc SVG) 10→50
| | |
|---|---|
| **Báo cáo** | `results/lang-nghe-prod-ccu/2026-12-10T05-01-37-gui-captcha/BATCH-REPORT.md` |
| **Cleanup** | **CLEANUP_OK** (3 HS) |
| **Nổi bật** | Captcha đọc/verify OK · gửi đồng thời 10 VU 2/10 · 50 VU 1/50 (409/timeout) |
