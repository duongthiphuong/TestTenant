# BATCH-REPORT — CCU prod Lắng nghe dân nói

## Dấu vân tay (E-02)

| | |
|---|---|
| **URL** | `https://langnghedannoi.caobang.gov.vn` |
| **Bắt đầu** | 2026-12-10T04:29:32.199Z |
| **Alias** | `admin_prod` (nhiều session song song) |
| **VU waves** | 50 → 150 → 200 |
| **Prefix** | `QA-AUTOTEST-PROD-CCU-` |
| **Cleanup** | **CLEANUP_OK** |
| **Chấm** | **OBSERVATION** — chưa có SLA khách (`K-01`) |

## Kết quả theo wave / scenario

| Wave VU | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 50 | CCU-LOGIN | 50 | 25 | 25 | 50.0% | 1131 | 1220 | 1230 |
| 50 | CCU-NEWS | 50 | 40 | 10 | 20.0% | 140 | 172 | 177 |
| 50 | CCU-HOME | 50 | 44 | 6 | 12.0% | 188 | 268 | 271 |
| 50 | CCU-LOOKUP | 50 | 48 | 2 | 4.0% | 388 | 429 | 21297 |
| 50 | CCU-GUI-OPEN | 50 | 50 | 0 | 0.0% | 179 | 255 | 258 |
| 50 | CCU-CREATE | 50 | 1 | 49 | 98.0% | 3200 | 3200 | 3200 |
| 50 | CCU-LOOKUP-CODE | 50 | 50 | 0 | 0.0% | 372 | 420 | 424 |
| 150 | CCU-LOGIN | 150 | 101 | 49 | 32.7% | 3743 | 3935 | 3951 |
| 150 | CCU-NEWS | 150 | 132 | 18 | 12.0% | 344 | 481 | 500 |
| 150 | CCU-HOME | 150 | 137 | 13 | 8.7% | 645 | 817 | 818 |
| 150 | CCU-LOOKUP | 150 | 144 | 6 | 4.0% | 1006 | 1129 | 21633 |
| 150 | CCU-GUI-OPEN | 150 | 149 | 1 | 0.7% | 405 | 631 | 646 |
| 150 | CCU-CREATE | 150 | 3 | 147 | 98.0% | 7845 | 8047 | 8047 |
| 150 | CCU-LOOKUP-CODE | 150 | 150 | 0 | 0.0% | 1194 | 1332 | 21705 |
| 200 | CCU-LOGIN | 200 | 175 | 25 | 12.5% | 6141 | 6601 | 6636 |
| 200 | CCU-NEWS | 200 | 192 | 8 | 4.0% | 438 | 664 | 1059 |
| 200 | CCU-HOME | 200 | 194 | 6 | 3.0% | 729 | 1052 | 1056 |
| 200 | CCU-LOOKUP | 200 | 198 | 2 | 1.0% | 1393 | 22010 | 22025 |
| 200 | CCU-GUI-OPEN | 200 | 200 | 0 | 0.0% | 472 | 748 | 775 |
| 200 | CCU-CREATE | 200 | 6 | 194 | 97.0% | 10500 | 10787 | 10787 |
| 200 | CCU-LOOKUP-CODE | 200 | 200 | 0 | 0.0% | 1407 | 1567 | 1584 |

## Hồ sơ tạo trong CCU – dọn

Tổng tạo: **10** · Cleanup deleted≈10 · left=0

| Mã | Id |
|---|---|
| KN-20261210-537A6C0F | `3a257064-f554-feec-e8f4-78bd04e1c5ff` |
| KN-20261210-20E386B9 | `3a257067-1ed5-e432-de2d-b3ae628bcab4` |
| KN-20261210-254B38D1 | `3a257067-2071-c26b-a241-ec8ee1a94451` |
| KN-20261210-DDD2FD55 | `3a257067-23d3-a378-9d94-03f7ce485427` |
| KN-20261210-499AFECF | `3a257069-4f2d-da8b-3a2f-9d4f2f7c2626` |
| KN-20261210-1ADF6866 | `3a257069-5057-aa0a-7e37-16cd01a0dee8` |
| KN-20261210-29CDE913 | `3a257069-52e1-a73c-7b2d-6447e9c66d46` |
| KN-20261210-84376BA4 | `3a257069-54a7-f119-197e-1123c2b06d90` |
| KN-20261210-D24C88C5 | `3a257069-569f-07c3-e8c9-2418ab0c5ff4` |
| KN-20261210-4A1E17EF | `3a257069-58d6-d4cc-13fa-3ee5cc2e4f86` |

## Quan sát chính (OBSERVATION)

| VU | Login err% | News err% | Home err% | Lookup p95 | Create OK/N | Create err% |
|---:|---:|---:|---:|---:|---|---:|
| 50 | 50% | 20% | 12% | 429 ms (max ~21s) | 1/50 | 98% |
| 150 | 33% | 12% | 9% | 1129 ms (max ~22s) | 3/150 | 98% |
| 200 | 13% | 4% | 3% | ~22s đuôi | 6/200 | 97% |

- **Đọc/mở form** chịu tải tốt hơn **login** và **CreateManual** khi VU cao.
- **CreateManual đồng thời** gần như kẹt (~97–98% lỗi, chủ yếu 409 / timeout) — tín hiệu xung đột khi nhiều session cùng tạo.
- **Lookup** err% thấp nhưng có **đuôi ~21–22s**.
- Login err% giảm ở 200 VU so với 50 (có thể warmup/mạng) nhưng **p50 tăng mạnh** (1.1s → 6.1s).
- **Cleanup CLEANUP_OK** — 10 HS đã soft-delete, left=0.

## Ghi chú

- CCU-GUI: form có CAPTCHA/mã xác minh — không spam gửi dân trên prod trong đợt này
- CCU-GUI: yêu cầu đăng nhập công dân — chỉ đo mở trang / redirect login
- CCU-GUI: form có CAPTCHA/mã xác minh — không spam gửi dân trên prod trong đợt này
- CCU-GUI: yêu cầu đăng nhập công dân — chỉ đo mở trang / redirect login
- CCU-GUI: form có CAPTCHA/mã xác minh — không spam gửi dân trên prod trong đợt này
- CCU-GUI: yêu cầu đăng nhập công dân — chỉ đo mở trang / redirect login

## Phạm vi

- Theo `docs/ke-hoach-test-ccu-prod-lang-nghe-20261210.md`
- Không spam gửi dân khi CAPTCHA; CreateManual = proxy «nhiều hồ sơ cùng lúc» phía cán bộ