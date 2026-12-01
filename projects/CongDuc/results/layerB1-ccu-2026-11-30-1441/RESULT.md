# Pha 3 — Lớp B1 CCU-proxy-1cert · 2026-11-30

**Nhãn bắt buộc:** CCU-proxy — **1 chứng chỉ / 1 device_id**, N luồng recognition song song.  
**Không** đồng nghĩa N kiosk vật lý (chưa có N device cert).

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net:443` |
| Device | `KBA-00013-XYZ` |
| Endpoint | `POST /v1/recognitions` only (không session / không TTS) |
| Mode | closed-loop S · warmup 15s · hold 120s · rest 60s · 2 repeats · timeout client 45s |
| Audio | `k01…k10.wav` (cùng bộ B0) |
| G2 | Đã duyệt trước khi chạy |
| Evidence | `summary.json` · `console.txt` · `console-resume.txt` · `console-vu10-isolated.txt` · `run-meta.json` · `b1-ccu.js` |

## Toàn vẹn phép đo (E)

VS Code đóng giữa chừng sau **VU1-R2**. Có hai lần resume chồng nhau → đoạn overlap bị **INVALIDATED** (không trích số vào bảng chính).

Canonical trong `summary.json`:

| Bậc | Nguồn sạch |
|---|---|
| VU1 | Lượt gốc ~14:42 |
| VU5 | Resume-1 ~14:50 (trước overlap) |
| VU10 | Chạy lại cô lập ~15:14 sau nghỉ 90s |

Audit chồng: `summary-raw-overlap.json`.

## Bảng hold (canonical)

| Level | n | ok | fail | error% | min | p50 | p90 | p95 | max | rps | HTTP |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| VU1-R1 | 83 | 83 | 0 | 0 | 463 | 1583 | 2018 | 2024 | 2089 | 0.689 | 200×83 |
| VU1-R2 | 83 | 83 | 0 | 0 | 477 | 1598 | 1940 | 2030 | 2239 | 0.686 | 200×83 |
| VU5-R1 | 89 | 89 | 0 | 0 | 2833 | 7206 | 9181 | 9496 | 10238 | 0.722 | 200×89 |
| VU5-R2 | 81 | 81 | 0 | 0 | 3058 | 7911 | 11047 | 11848 | 14110 | 0.649 | 200×81 |
| VU10-R1 | 91 | 90 | 1 | 1.10 | 4744 | 15962 | 17172 | 17375 | 18821 | 0.711 | 200×90 · **503×1** |
| VU10-R2 | 92 | 91 | 1 | 1.09 | 1398 | 15718 | 16908 | 17108 | 17449 | 0.719 | 200×91 · **503×1** |

Circuit-breaker script (≥3 lỗi 5xx/timeout liên tiếp, hoặc >20% lỗi trên ≥20 request gần nhất): **không kích hoạt** ở bất kỳ bậc nào.

## Nhận xét (chỉ quan sát — không tự chấm SLA)

1. **Throughput gần phẳng ~0.65–0.72 rps** khi tăng 1→5→10 VU, trong khi **p50 tăng mạnh** (~1.6s → ~7–8s → ~15–16s). Khớp closed-loop trên một “cửa” bão hòa phía server/STT — không phải tuyến tính theo VU.
2. **VU1 và VU5:** 0 lỗi HTTP trong hold.
3. **VU10:** xuất hiện **503** thưa (~1%) kèm message *Speech recognition is temporarily unavailable. Retry with the same recognition ID.* — chưa đủ để trip breaker theo ngưỡng đã đặt trong script; cần Dev xác nhận đây là giới hạn kỳ vọng hay lỗi.
4. Phân bố `named` / `anonymous` vẫn lệch nhẹ giữa các bậc (không assert nhất quán từng file trong B1 này — B0 đã baseline k01–k10).

## Verdict lớp B1

**OBSERVATION** — proxy CCU 1-cert đo được đến 10 VU; latency leo rõ; 503 xuất hiện ở VU10 với tỉ lệ thấp.  
**Không** kết luận “hệ chịu được N kiosk thật” (thiếu N cert / N device_id).

## Không chạy trong B1

- TTS (B2), session/donation (B3 / cần G3), Stress APK song song, N device cert.

## Bước kế tiếp (chờ Phuong)

1. Sang **B2 TTS** 1 VU, hoặc  
2. **B3 session** (cần G3 — tạo donation thật), hoặc  
3. Hỏi Dev: 503 @ ~10 luồng 1-cert có phải trần thiết kế không; có N device cert cho CCU thật không.
