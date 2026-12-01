# Preflight Pha 0 — CongDuc Kiosk · 2026-11-30

Verdict tổng Pha 0: **OBSERVATION** (đủ thông tin để dừng hỏi Phuong; lớp B hiện **BLOCKED** vì thiếu passphrase PFX).

Evidence: thư mục này · `run-meta.json` · `api-spec.txt` (trích docx).

---

## 0.1 Repo / decisions / testcases

| Mục | Kết quả |
|---|---|
| `git log -1` | `be5fb88d2d30f412d739dc3320e4f30aeb7ced93` · Duong Phuong · 2026-11-27 · subject `.` |
| `git status` | `main...origin/main` sạch tracked; untracked `projects/CongDuc/results/` |
| `projects/CongDuc/testcases/` | **Không tồn tại** |
| **D-04** trên remote | **Còn** — phạm vi đợt = thanh toán QR (bán vé + công đức) |
| **D-14 / D-15** (kiosk) | **Không có** trên `decisions.md` remote hiện tại |
| `.gitignore` `pfx`/`pem` | **Chưa có** rule riêng — **đề xuất bổ sung** (hỏi trước khi sửa): `*.pfx`, `*.p12`, `*.pem` (hoặc tối thiểu path cert kiosk). `projects/*/results/**` đã ignore (trừ `*.md`) |

---

## 0.2 Bảng kỳ vọng (trích spec docx API v1)

Nguồn: `Docs/Đặc_tả_API_v1_–_Thiết_bị_↔_Server_Hệ_thống_công_đức.docx` (bản trong Docs lúc pull; cùng nội dung đã parse `api-spec.txt`).

### Quy ước chung (A.1)

| Mục | Kỳ vọng spec |
|---|---|
| Transport | HTTPS, TLS ≥ 1.2, **mTLS** hai chiều |
| Path | `https://<tên miền API>/v1/...` |
| Header mọi request | `X-Device-Id`, `X-Fw-Version`, `X-Request-Id` (UUID; gửi lại cùng request thì giữ nguyên) |
| Khớp cert | Server **từ chối** nếu `X-Device-Id` ≠ mã máy trong chứng chỉ |
| Body JSON | UTF-8; thời gian ISO 8601 UTC + ms; tiền số nguyên VNĐ |
| ID | UUID v4 chữ thường do thiết bị tạo |
| Max size | JSON 64 KB; **audio 512 KB** |

### `POST /v1/recognitions`

| | Kỳ vọng |
|---|---|
| Body | Raw audio (không JSON) |
| Header riêng | `X-Recognition-Id` (idempotent nếu gửi lại cùng id), `X-Session-Id`, `X-Attempt`, `X-Mode`=`live`\|`deferred`, `X-Recorded-At`, `Content-Type`=`audio/wav`\|`audio/ogg` |
| Audio | 16 kHz, 1 kênh; WAV = PCM 16-bit **hoặc** IMA-ADPCM; Ogg = Opus — server **phải** nhận cả ba |
| `live` + 200 | `result` ∈ {`named`,`anonymous`,`unclear`}; `fields` gộp phiên; `lcd`; `tts` **chỉ khi** `named` |
| `deferred` | **202**, nhận file + xếp hàng; không cần body trả lời |
| Idempotency | Cùng `X-Recognition-Id` → không xử lý trùng |

### `GET /v1/recognitions/{id}/tts?kind=confirm\|name`

| | Kỳ vọng |
|---|---|
| Khi nào | Sau kết quả **named** |
| Response | `audio/wav` PCM 16-bit 16 kHz mono + `Content-Length`; optional IMA-ADPCM nếu `Accept` |
| TTL | Giữ tối đa **10 phút** rồi xóa |

### `POST /v1/sessions`

| | Kỳ vọng |
|---|---|
| Auth thêm | `X-Signature` (RSA-3072 PKCS#1 v1.5 SHA-256, base64), `X-Key-Id` |
| `seq` | Bắt đầu 1, tăng đúng 1 mỗi phiên tiền, **không bao giờ lặp** |
| `bills[].denom` | 10000, 20000, 50000, 100000, 200000, 500000 |
| 201 | Đã lưu |
| 200 + `status:duplicate` | Nội dung giống hệt |
| **409** | Cùng session_id hoặc cùng **seq** nhưng nội dung khác |
| 400/422 | Bản tin sai |
| 401/403 | Sai chữ ký / cert thu hồi |
| 429/503 | Quá tải — chờ `Retry-After` |
| 5xx / timeout | Thử lại lùi dần (A.8) |

### Timeout thiết bị (A.8) — **không phải SLA server**

| Việc | Timeout tối đa (spec thiết bị) |
|---|---|
| Recognition live | 5 s (`recognize_timeout_ms`) |
| TTS | 3 s / file |
| Session / events / deferred audio | 15 s |
| Heartbeat | 10 s |

### QUESTION — spec im lặng / chưa đủ để assert

1. **SLA tải / p95 / error-rate CCU** — không có trong spec.  
2. **Throttle theo `device_id`** khi N request song song cùng cert — không mô tả.  
3. Response body chi tiết khi **409 session** ngoài bảng trạng thái (message «Session sequence was already used» là quan sát hệ, chưa thấy nguyên văn trong bảng A.5).  
4. Hành vi chính xác khi audio **>512 KB** / sai sample-rate (reject mã nào?) — chỉ ghi max 512 KB.  
5. **Rate limit** recognition — không ghi.  
6. Host/port vận hành (`:443` vs `:7443`, `kiosk-test` vs `devicecongduclangson`) — ngoài hợp đồng chữ (chỉ `<tên miền API>`).  
7. App simulator Stress: quy tắc tăng `seq` / retry khi 409 — **không** nằm trong đặc tả thiết bị↔server (là hành vi app test).

---

## 0.3 Kết nối DNS / TLS (không tạo tải API nghiệp vụ)

| Host | A record | :443 TCP | :7443 TCP | Server cert |
|---|---|---|---|---|
| `devicecongduclangson.ddns.net` | **138.91.36.38** | **Mở** | **Đóng** | CN/SAN=`devicecongduclangson.ddns.net`, **self-signed**, NotBefore 2026-11-23, NotAfter **2029-02-25**; curl không trust (UNTRUSTED_ROOT) nếu không dùng `ca.pem` dự án |
| `kiosk-test.ddns.net` | **138.91.36.38** (cùng IP) | **Mở** | **Đóng** | CN/SAN=`kiosk-test.ddns.net`, issuer **Let's Encrypt YE2**, NotBefore 2026-11-20, NotAfter **2027-02-18**; HTTP **200** trang HTML «Device Management mTLS Test Tool» |

TLS `devicecongduclangson:443`: handshake TLSv1.3 được; openssl ghi «No client certificate CA names sent» ở lớp TLS — **nhưng** theo spec + quan sát lịch sử, gọi API **không** client cert sẽ fail (đóng/không dùng được). Cần mTLS khi gọi `/v1/*`.

**Giả định tạm (chờ Phuong chốt):** target đo API = host app đang gọi `https://devicecongduclangson.ddns.net:443`. `kiosk-test` là tool mTLS multi-instance (UI), **chưa** chứng minh là cùng API `/v1/recognitions`.

---

## 0.4 Kiểm kê cert (không in passphrase)

| File | Nơi lấy | Meta |
|---|---|---|
| `ca.pem` | Trong APK `assets/default_device/` | CN=`Device CA 0643ea…`; NotBefore 2026-11-26; NotAfter **2027-11-27** |
| `device.pfx` | Cùng path APK | Size 4367 B; SHA256 `35F0839D…857B5` (fingerprint file, không phải private key) |
| `registration.json` | Cùng path | `device_id=KBA-00013-XYZ`; `expires_at=2027-11-26`; `api_base_url=…:7443` |
| Passphrase PFX | Thử rỗng + `changeit` → **Mac verify error** | **Chưa có passphrase đúng** |

**Kết luận lớp B (script mTLS từ host):** **BLOCKED** cho tới khi Dev/Phuong cung cấp passphrase (hoặc PEM đã export, lưu **ngoài repo**).

APK SHA256: `B59FFD3309A75FCFA22D628564CFF42D1791AE9770C28482F9756977918B41A3`.

Audio `stress_audio` k01…k10: có trong APK; max size quan sát k02=391436 B (&lt; 512 KB).

---

## 0.5 Máy phát tải & công cụ

| Công cụ | Trạng thái |
|---|---|
| **k6** | **Có** `k6.exe v2.1.0` — ưu tiên `tlsAuth` khi có PEM |
| openssl | Có qua Git `...\Git\usr\bin\openssl.exe` (PATH không có) |
| ffmpeg | Có (WinGet Gyan.FFmpeg) — đủ tạo audio biên |
| sox | Không |
| node | Có |
| python | Stub WindowsApps — không dựa vào |

Máy: i5-7400 **4** logical CPU; RAM ~15.9 GB; **free ~1.5 GB** lúc đo → **OBSERVATION**: trước B1 cần giải phóng RAM; dual-run A+B cấm theo quy tắc; CCU 10 VU trên máy này cần theo dõi CPU client (circuit-break đề xuất >85%).

Xuất PEM (khi có passphrase), lưu ngoài repo ví dụ `%USERPROFILE%\.congduc-kiosk-certs\` (không commit):

```text
openssl pkcs12 -in device.pfx -out client.pem -nodes -passin pass:****
openssl pkcs12 -in device.pfx -clcerts -nokeys -out client-cert.pem -passin pass:****
openssl pkcs12 -in device.pfx -nocerts -nodes -out client-key.pem -passin pass:****
```

---

## Tóm tắt QUESTION / BLOCKED trước khi sang Pha 1

| ID | Loại | Nội dung | Ai |
|---|---|---|---|
| Q-PF-01 | QUESTION | Host chuẩn đo API: `devicecongduclangson:443` vs `kiosk-test` vs `:7443`? | Phuong / Dev |
| Q-PF-02 | BLOCKED → B | Passphrase `device.pfx` (hoặc PEM ngoài repo) | Dev |
| Q-PF-03 | QUESTION | D-04 vẫn = QR; đợt kiosk STT cần decision mới? | Lead / Phuong |
| Q-PF-04 | QUESTION | Có thể cấp N device cert cho CCU thật không? | Dev |
| Q-PF-05 | QUESTION | Cách purge donation test sau Stress/SES? | Dev |
| Q-PF-06 | OBSERVATION | `.gitignore` chưa cấm `*.pfx`/`*.pem` — đề xuất bổ sung, **chưa sửa** | Phuong duyệt |
| Q-PF-07 | OBSERVATION | RAM free thấp (1.5 GB) trên máy phát tải | Phuong |

---

## Dừng — chờ Phuong

Pha 0 xong. **Chưa chạy** Stress APK (Pha 1) / script tải (Pha 2+).

Trước Pha 1 cần **CỔNG G1**: xác nhận Dev biết có thể phát sinh donation test và đồng ý chạy Stress ~60s × 2.

Xác nhận thêm giúp:
1. Giả định host đo = `devicecongduclangson:443` — OK?  
2. Có passphrase PFX / PEM không (mở khóa lớp B)?  
3. Có cho phép bổ sung `.gitignore` `*.pfx` `*.pem` `*.p12` không?
