# Pha 2 — Lớp B0 API recognition (1 VU) · 2026-11-30

**Nhãn:** Hợp đồng API 1 request/ca — **chưa phải CCU**.  
mTLS: PEM tại `%USERPROFILE%\.congduc-kiosk-certs\` (copy từ `Docs/kiosk_simulator/Device_RoZ2`, **không commit**).  
Host: `https://devicecongduclangson.ddns.net:443` · Device: `KBA-00013-XYZ`.

Evidence: `summary.json` · `b0-recognitions.js` · `run-meta.json` · `audio/`

## Kết quả nhanh

| Nhóm | Verdict ngắn | Số liệu |
|---|---|---|
| mTLS từ PC bằng PEM | **PASS** (kết nối + 200) | Đủ chứng minh Dev pack RoZ2 mở được lớp B |
| k01…k10 baseline | **OBSERVATION** | 10×**200**; result: **named 7** · **anonymous 3** · unclear 0 |
| Latency k01–k10 | chỉ báo số | min 496 · cần p50 từ summary (~1.6–1.8s vùng giữa) |
| API-03 silence | **PASS** (hợp lý) | 200 · `unclear` |
| API-05 stereo 44.1k | **PASS** vs reject format | **422** «supported audio format» |
| API-05 empty | **PASS** | **400** «body is empty» |
| API-05 corrupt | **PASS** | **422** format |
| API-04 oversize (~17s / 544 KB) | **OBSERVATION** | **422** «up to **15 seconds**» — spec chữ **512 KB**; hệ chặn theo **thời lượng** |
| API-07 replay cùng `X-Recognition-Id` | **OBSERVATION / QUESTION** | Lần1 **200** anonymous; lần2 **409** «Recognition ID was already used with **different** recording data» (cùng file wav) |
| 503 tuần tự | không gặp | Không kích hoạt STOP B |

Chi tiết từng dòng: `summary.json`.

## Baseline phân bố result (k01–k10) — dùng cho B1 nhất quán

Ghi trong `summary.json` → `rows` case `API-BASE-k*`.  
B1 sau này: cùng file phải ra cùng `result` (đếm lệch).

## Cập nhật trạng thái lớp B

Trước: BLOCKED thiếu key.  
Nay: **UNBLOCKED** nhờ `device.pem` + `device-key.pem` Dev cung cấp.

`.gitignore` đã bổ sung ignore README (passphrase) + certs trong `Docs/kiosk_simulator`.

## Không chạy trong B0

- TTS chuỗi (B2), session (B3 / G3), CCU 5–10 VU (B1 / cần xác nhận circuit-breaker một lần nữa nếu muốn).

## Bước kế tiếp (chờ Phuong)

1. Sang **B1 CCU-proxy** 1→5→10 (chỉ recognition), hoặc  
2. Chạy thêm TTS (B2) ở 1 VU trước, hoặc  
3. Hỏi Dev về API-07 message «different recording data» + giới hạn 15s vs 512 KB.
