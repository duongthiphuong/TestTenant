# CCU thật N-cert · 2026-12-01

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| Endpoint | `POST /v1/recognitions` only |
| Devices | `QA-AUTOTEST-KBA-01` … `QA-AUTOTEST-KBA-10` (mỗi VU = 1 cert / 1 device_id) |
| Commit | `d9d803e` |
| Thời điểm | 2026-12-01 ~13:50–14:10 UTC+7 |
| Alias | `host_admin` (tạo device) · mTLS cert local `.local/ccu-devices/` |
| Evidence | `summary.json` · `console.txt` · `run-meta.json` · `b1b-ccu-real.js` |

**Nhãn:** CCU-real-Ncert — **khác** B1 proxy (1 cert, N luồng).

## Cách hiểu tải (ghi rõ)

**Không khả thi / không đo:** 1 lúc nhiều người chen cùng lúc trên **1 máy**.

**Chỉ đo các case khả thi:**

| Case | Nghĩa | Trong lần chạy này |
|---|---|---|
| **A · Gửi liên tục trên 1 máy** | Nhiều lượt recognition **nối tiếp liên tục** (closed-loop) trên cùng 1 device — không phải nhiều người đứng chen cùng lúc | Mỗi máy luôn gửi hết request này mới gửi request tiếp |
| **B · Nhiều máy cùng lúc gửi lên** | Nhiều kiosk (nhiều device_id/cert) **song song** cùng gửi | VU1 = **1 máy** · VU5 = **5 máy** · VU10 = **10 máy** |

Tóm lại bậc VU10 = **10 máy cùng lúc**, mỗi máy **gửi liên tục** (1 luồng/máy), **không** phải 10 người trên 1 máy.

## Profile

Warmup 15s · Hold **120s** · Rest 60s · **2 repeats** / bậc · closed-loop · timeout 45s · audio `k01…k10.wav`

## Bảng hold

| Level | Số máy cùng gửi | Kiểu gửi / máy | n | ok | fail | error% | p50 (ms) | p95 (ms) | max | rps | HTTP |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| VU1-R1 | 1 | liên tục | 84 | 84 | 0 | 0 | **1557** | 1972 | 2192 | 0.70 | 200×84 |
| VU1-R2 | 1 | liên tục | 85 | 85 | 0 | 0 | **1540** | 1963 | 2016 | 0.71 | 200×85 |
| VU5-R1 | 5 | liên tục | 92 | 92 | 0 | 0 | **6971** | 9090 | 9212 | 0.76 | 200×92 |
| VU5-R2 | 5 | liên tục | 95 | 95 | 0 | 0 | **6893** | 9041 | 9181 | 0.76 | 200×95 |
| VU10-R1 | 10 | liên tục | 96 | 95 | 1 | **1.04** | **14998** | 16357 | 16596 | 0.75 | 200×95 · **503×1** |
| VU10-R2 | 10 | liên tục | 96 | 95 | 1 | **1.04** | **15079** | 16411 | 16970 | 0.74 | 200×95 · **503×1** |

503 message: *Speech recognition is temporarily unavailable. Retry with the same recognition ID.*  
Cả 2 lần 503 đều rơi vào device `QA-AUTOTEST-KBA-10`. Circuit-breaker script **không trip**.

## So với B1 proxy (1-cert, 30/11)

| | B1 proxy 10 VU | B1b real 10 device |
|---|---|---|
| p50 | ~15–16 s | ~15 s |
| error% | ~1.1% (503) | ~1.0% (503) |
| rps | ~0.71 | ~0.74–0.75 |

Hành vi **tương tự**: tăng VU → latency leo mạnh, throughput gần phẳng ~0,7 rps; 503 thưa ở bậc 10.

## Verdict

**OBSERVATION** — đo được **nhiều máy cùng gửi** (tối đa 10 máy), mỗi máy **gửi liên tục**. 1–5 máy: 0 lỗi; 10 máy: 503 ~1% + p50 ~15s.  
Không kết luận case “nhiều người chen 1 máy” (không khả thi). Chưa có SLA trong spec → **không tự chấm PASS/FAIL**.
