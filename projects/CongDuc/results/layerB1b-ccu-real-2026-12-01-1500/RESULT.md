# CCU thật N-cert · 2026-12-01 (lượt 1500 — resume VU10)

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| Endpoint | `POST /v1/recognitions` only |
| Devices | `QA-AUTOTEST-KBA-01` … `QA-AUTOTEST-KBA-10` (mỗi VU = 1 cert / 1 device_id) |
| Commit lúc đo VU1/VU5 | `d9d803e` |
| Commit lúc báo cáo | `ae78ee8` |
| Thời điểm | VU1–VU5: ~15:00–15:14 · VU10-R1 resume: ~15:23–15:27 · VU10-R2-retry: ~15:31–15:34 UTC+7 |
| Alias | `host_admin` (tạo device) · mTLS cert local `.local/ccu-devices/` |
| Evidence | `summary.json` · `summary-vu1-vu5.json` · `summary-vu10-only.json` · `summary-vu10-r2-retry.json` · `console.txt` · `console-vu10.txt` · `console-vu10-r2-retry.txt` · `run-meta.json` · `b1b-ccu-real.js` |

**Nhãn:** CCU-real-Ncert — **khác** B1 proxy (1 cert, N luồng).

## Liên tục đo (E-04)

1. Chạy đủ profile `1,5,10` × 2 repeats từ ~15:00.
2. Process **chết giữa VU10-R1 hold** (~15:14) — không còn `node b1b-ccu-real.js`; chưa có hold VU10.
3. Resume **`B1B_LEVELS=10`** (~15:23): VU10-R1 hold OK; VU10-R2 **ABORT warmup** (circuit-breaker).
4. Chạy riêng **`B1B_LEVELS=10 B1B_REPEATS=1`** (~15:31) → ghi nhãn **VU10-R2-retry** trong `summary.json`.

## Cách hiểu tải (ghi rõ)

**Không khả thi / không đo:** 1 lúc nhiều người chen cùng lúc trên **1 máy**.

**Chỉ đo các case khả thi:**

| Case | Nghĩa | Trong lần chạy này |
|---|---|---|
| **A · Gửi liên tục trên 1 máy** | Nhiều lượt recognition **nối tiếp liên tục** (closed-loop) trên cùng 1 device | Mỗi máy luôn gửi hết request này mới gửi request tiếp |
| **B · Nhiều máy cùng lúc gửi lên** | Nhiều kiosk (nhiều device_id/cert) **song song** cùng gửi | VU1 = **1 máy** · VU5 = **5 máy** · VU10 = **10 máy** |

## Profile

Warmup 15s · Hold **120s** · Rest 60s · **2 repeats** / bậc · closed-loop · timeout 45s · audio `k01…k10.wav`

## Bảng hold

| Level | Số máy cùng gửi | Kiểu gửi / máy | n | ok | fail | error% | p50 (ms) | p95 (ms) | max | rps | HTTP |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| VU1-R1 | 1 | liên tục | 85 | 85 | 0 | 0 | **1528** | 1964 | 2120 | 0.71 | 200×85 |
| VU1-R2 | 1 | liên tục | 87 | 87 | 0 | 0 | **1526** | 1958 | 2003 | 0.72 | 200×87 |
| VU5-R1 | 5 | liên tục | 96 | 96 | 0 | 0 | **6885** | 8972 | 9097 | 0.77 | 200×96 |
| VU5-R2 | 5 | liên tục | 96 | 96 | 0 | 0 | **6878** | 8980 | 9038 | 0.77 | 200×96 |
| VU10-R1 | 10 | liên tục | 99 | 98 | 1 | **1.01** | **14872** | 16117 | 17445 | 0.77 | 200×98 · **503×1** |
| VU10-R2 | 10 | — | — | — | — | — | — | — | — | — | **ABORT warmup** — circuit-breaker ≥3 lỗi 5xx/timeout liên tiếp |
| VU10-R2-retry | 10 | liên tục | 100 | 98 | 2 | **2.00** | **14817** | 16100 | 18240 | 0.77 | 200×98 · **503×2** |

503 (VU10-R1): *Speech recognition is temporarily unavailable…* — `QA-AUTOTEST-KBA-09`.  
503 (VU10-R2-retry): cùng họ thông báo 503 — `QA-AUTOTEST-KBA-05` ×1 + `QA-AUTOTEST-KBA-06` ×1.

## So với lượt 1350 cùng ngày

| | 1350 VU10 | 1500 VU10 |
|---|---|---|
| p50 | ~15,0–15,1 s | R1 **14,9 s** · R2-retry **14,8 s** |
| error% hold | ~1,0% (503×1 mỗi R) | R1 **1,0%** · R2-retry **2,0%** |
| rps | ~0,74–0,75 | ~0,77 |

VU1/VU5 khớp pattern lượt trước: 0 lỗi, latency leo theo số máy, rps gần phẳng ~0,7.

## Verdict

**OBSERVATION** — đo được **nhiều máy cùng gửi** (tối đa 10 máy), mỗi máy **gửi liên tục**. 1–5 máy: 0 lỗi; 10 máy: p50 ~15s, 503 khoảng **1–2%** trên 2 hold đo được.  
VU10-R2 lần đầu **ABORT warmup** (không có số hold); R2-retry sau đó đo được hold đầy đủ.  
Không kết luận case “nhiều người chen 1 máy” (không khả thi). Chưa có SLA trong spec → **không tự chấm PASS/FAIL**.
