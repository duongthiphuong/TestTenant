# Tổng hợp CCU — Công Đức · giả lập hòm chuyển tiền (kiosk recognition)

**Ngày chốt:** 2026-12-01  
**QA:** Phuong  
**Nhãn:** OBSERVATION — **không chấm SLA** (spec không ghi ngưỡng p95 / error-rate CCU).

---

## 1. Phạm vi đo

Giả lập **hòm / kiosk chuyển tiền Công Đức** phía API thiết bị: máy gửi audio → server nhận diện giọng (`POST /v1/recognitions`).

| Trong phạm vi CCU này | Ngoài phạm vi |
|---|---|
| Recognition STT dưới tải đồng thời | TTS (đã đo B2 ngày 30/11, không gộp lại đây) |
| 1→5→10 “máy/luồng” | Session / nộp tiền thật (B3 — nhẹ, không phải ramp CCU) |
| So sánh **proxy 1-cert** vs **N device/cert thật** | QR web CongDuc · mock VietinBank · “nhiều người chen 1 máy” |

**Không khả thi / không đo:** nhiều người đứng chen cùng lúc trên **một** máy vật lý.  
**Đã đo:** (A) mỗi máy **gửi liên tục** (closed-loop); (B) **nhiều máy cùng lúc** gửi lên server.

---

## 2. Dấu vân tay môi trường (E-02)

| | |
|---|---|
| Host API | `https://devicecongduclangson.ddns.net` (`POST /v1/recognitions`) |
| FW header | `1.1.1` |
| Audio | `k01…k10.wav` |
| Profile chung | Warmup 15s · Hold **120s** · Rest 60s · 2 repeats / bậc · timeout client 45s · closed-loop |
| Alias | `host_admin` (tạo device CCU thật) · mTLS cert local |

| Kiểu đo | Device / cert | Thư mục evidence |
|---|---|---|
| **CCU-proxy-1cert** (30/11) | 1 device `KBA-00013-XYZ`, N luồng HTTP | `layerB1-ccu-2026-11-30-1441/` |
| **CCU-real-Ncert** (01/12 · 1350) | 10 device `QA-AUTOTEST-KBA-01…10`, mỗi VU = 1 cert | `layerB1b-ccu-real-2026-12-01-1350/` |
| **CCU-real-Ncert** (01/12 · 1500) | Cùng 10 device; resume + R2-retry | `layerB1b-ccu-real-2026-12-01-1500/` |

---

## 3. Cách đọc số (tránh hiểu nhầm)

| Nhãn | Nghĩa thực tế |
|---|---|
| **VU1** | 1 máy (hoặc 1 luồng proxy) gửi recognition liên tục |
| **VU5** | 5 máy / 5 luồng cùng lúc, mỗi bên gửi liên tục |
| **VU10** | 10 máy / 10 luồng cùng lúc — **không** phải 10 người trên 1 hòm |
| **CCU-proxy** | 1 cert · N kết nối song song — ước lượng tải, **≠** N hòm thật |
| **CCU-real** | N device_id + N cert — gần hơn với **N hòm kiosk** gửi song song |

Throughput (rps) gần **phẳng ~0,7** khi tăng VU, trong khi **p50 leo mạnh** → tín hiệu bão hòa phía STT/server (closed-loop chờ xong mới gửi tiếp), không phải tuyến tính “gấp 10 máy = gấp 10 tốc độ”.

---

## 4. Bảng so sánh hold (số canonical)

### 4.1 Một máy / một luồng (VU1) — sạch

| Lượt | Kiểu | p50 (ms) | p95 (ms) | error% | rps |
|---|---|---:|---:|---:|---:|
| B1 30/11 | proxy | ~1 580–1 600 | ~2 024–2 030 | 0 | ~0,69 |
| B1b 1350 | real | ~1 540–1 557 | ~1 963–1 972 | 0 | ~0,70–0,71 |
| B1b 1500 | real | ~1 526–1 528 | ~1 958–1 964 | 0 | ~0,71–0,72 |

### 4.2 Năm máy / năm luồng (VU5) — sạch

| Lượt | Kiểu | p50 (ms) | p95 (ms) | error% | rps |
|---|---|---:|---:|---:|---:|
| B1 30/11 | proxy | ~7 200–7 900 | ~9 500–11 800 | 0 | ~0,65–0,72 |
| B1b 1350 | real | ~6 893–6 971 | ~9 041–9 090 | 0 | ~0,76 |
| B1b 1500 | real | ~6 878–6 885 | ~8 972–8 980 | 0 | ~0,77 |

### 4.3 Mười máy / mười luồng (VU10) — có 503 thưa

| Lượt | Kiểu | Hold | p50 (ms) | p95 (ms) | error% | rps | Ghi chú |
|---|---|---|---:|---:|---:|---:|---|
| B1 30/11 | proxy | R1 / R2 | ~15 7xx–16 0xx | ~17 1xx–17 4xx | **~1,1%** | ~0,71–0,72 | 503×1 mỗi R |
| B1b 1350 | real | R1 / R2 | ~15 0xx | ~16 4xx | **~1,0%** | ~0,74–0,75 | 503×1 mỗi R · cùng device `KBA-10` |
| B1b 1500 | real | R1 | **14 872** | 16 117 | **1,0%** | ~0,77 | resume sau process chết giữa hold |
| B1b 1500 | real | R2 | — | — | — | — | **ABORT warmup** (circuit-breaker ≥3 lỗi 5xx/timeout) |
| B1b 1500 | real | **R2-retry** | **14 817** | 16 100 | **2,0%** | ~0,77 | chạy riêng sau abort · 503×2 |

Thông báo 503 điển hình: *Speech recognition is temporarily unavailable…* (có biến thể wording trên R2-retry).

---

## 5. Toàn vẹn phép đo (E)

| Sự kiện | Xử lý |
|---|---|
| B1 30/11 — VS đóng giữa chừng, resume chồng | Đoạn overlap **INVALIDATED**; bảng trên chỉ lấy canonical trong RESULT B1 |
| B1b 1500 — process chết giữa VU10-R1 | Resume chỉ bậc 10; giữ VU1/VU5 từ `summary-vu1-vu5.json` |
| B1b 1500 — VU10-R2 ABORT warmup | Không có số hold R2; có **R2-retry** hold đầy đủ |

---

## 6. Kết luận ngắn (quan sát)

1. **1–5 hòm/luồng giả lập gửi liên tục:** HTTP sạch (0 lỗi) trên cả proxy và N-cert thật; p50 khoảng **1,5s → 7s**.
2. **10 hòm/luồng cùng lúc:** p50 ổn định quanh **~15s**; throughput tổng **~0,7 rps**; xuất hiện **503 ~1–2%** — không đủ để khẳng định “đạt/không đạt” vì chưa có SLA.
3. **Proxy 1-cert và CCU thật 10-cert cho cùng pattern** ở bậc 10 (latency + 503 thưa) → bottleneck nghiêng về phía **STT/server dùng chung**, không chỉ do “nhân bản 1 cert”.
4. **Không** kết luận chịu tải “N người chen 1 hòm”; **không** mở rộng kết luận sang TTS/session/QR từ bảng CCU recognition này.

**Verdict tổng:** OBSERVATION — đo được giả lập nhiều hòm gửi recognition đồng thời tới 10 máy (cert thật). Chưa có ngưỡng trong spec → **không PASS/FAIL**.

---

## 7. Evidence gốc

- `results/layerB1-ccu-2026-11-30-1441/RESULT.md`
- `results/layerB1b-ccu-real-2026-12-01-1350/RESULT.md`
- `results/layerB1b-ccu-real-2026-12-01-1500/RESULT.md` (+ `summary.json`)
- Bối cảnh đợt 30/11 (A/B0/B2/B3): `results/TONG-HOP-2026-11-30.md`
