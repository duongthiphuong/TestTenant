# CongDuc Kiosk — Stress test (default device) · 2026-11-30

| | |
|---|---|
| Cách chạy | APK nút **Stress test** · fixture default `KBA-00013-XYZ` |
| Target thực tế | `https://devicecongduclangson.ddns.net` (:443) |
| Máy | MuMu `127.0.0.1:7555` |
| Thời lượng | ~1 phút rồi Stop tay |
| Evidence | `logcat-flutter.txt` · `STRESS-REPORT.json` · `screen-*.png` · `ui-*.xml` |

## Kết quả nhanh

UI lúc Stop: **Completed: 2 · Uploads: 5 · Failures: 0**  
Màn cảm ơn quan sát được: «Thank you, Thích Minh! … donation of ₫100,000».

### Recognition (`POST /v1/recognitions`)

| | |
|---|---|
| Request / response | 5 / 5 |
| `result` | **5/5 `named`** (không `unclear` / không 503 trong lượt này) |
| Latency | min 1780 · p50 **2357** · p95 2447 · max 3151 (ms) |

Ví dụ tên nhận được (log): Hoàng Văn Nam · Nguyễn Thị Lan · (UI) Thích Minh.

### TTS

`confirmationAudio` / `nameAudio`: **4 request · 4 response · 0 failure**.

### Sessions (`POST /v1/sessions`)

| | |
|---|---|
| OK (201 stored) | **2** |
| Fail | **11 × HTTP 409** «Session sequence was already used.» |

App vẫn hiện Failures: 0 trên UI (có vẻ chỉ đếm lỗi upload audio / vòng stress, không đếm 409 retry seq).

## Ghi chú

- Default user/device trong APK **dùng được**; STT trên host hiện tại đã trả `named`.
- Stress trong app là **vòng lặp 1 thiết bị** (xoay `k01…k10.wav` + submit donation), không phải N CCU vật lý song song.
- Host app gọi vẫn là `devicecongduclangson.ddns.net` (chưa phải `kiosk-test.ddns.net`).
