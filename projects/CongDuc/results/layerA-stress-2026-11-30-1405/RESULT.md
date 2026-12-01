# Pha 1 — Lớp A Stress APK (baseline 1 máy) · 2026-11-30

**Nhãn bắt buộc:** Baseline 1 máy lặp audio mẫu; **không phải CCU**.

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` (:443) — đã chốt Phuong |
| Device | `KBA-00013-XYZ` (Use default trong app) |
| G1 | Đồng ý; sập thì Dev tự check |
| Evidence | `run-1/` · `run-2/` · `summary.json` · `run-meta.json` |

## Trả lời mục 3 — «Use default được không?»

| Việc | Use default đủ? |
|---|---|
| **Lớp A** (Stress trên app MuMu) | **Có** — app tự dùng cert trong APK, QA không cần passphrase |
| **Lớp B** (k6/script gọi API từ PC) | **Chưa** — cần private key/`device.pfx`+passphrase (hoặc PEM ngoài repo) để mTLS từ host |

Đợt này lớp A chạy được nhờ Use default. Lớp B vẫn **BLOCKED** cho đến khi có key/passphrase.

---

## 1.1 Hai lần Stress ~60 giây (cách ≥2 phút)

| Run | UI lúc đang chạy (trước Stop) | Recognition HTTP | Session HTTP | Rec latency p50 |
|---|---|---|---|---|
| **1** | Completed **1** · Uploads **7** · Failures **0** · Sending k02.wav | 7×200 (named 4, anonymous 3) | **1×201** · **13×409** | 2031 ms |
| **2** | Completed **1** · Uploads **5** · Failures **0** · Playing confirmation | 5×200 (named 5) | **1×201** · **14×409** | 2628 ms |

TTS (confirm/name): cả hai run đều response 200, failure 0.

## 1.2 Reconcile UI ↔ HTTP

| Hiện tượng | Giải thích có bằng chứng |
|---|---|
| Uploads (5–7) > Completed (1) | Uploads ≈ số lần gửi recognition; Completed ≈ vòng đủ tới session **201** / thank-you trong cửa sổ 60s |
| Failures UI = **0** nhưng nhiều **409** | UI Failures **không** đếm HTTP 409 session; log vẫn `API returned HTTP 409` / «Session sequence was already used» (quan sát trước) |
| Nhiều request session / 1 lần 201 | App **retry** session liên tiếp tới khi 201 — khớp số failure >> ok |

**QUESTION (Dev):** Stress retry cùng `seq` hay tăng `seq` mỗi lần thử? (cần body request đầy đủ / Pha 5 SES — log flutter thường cắt body). Spec: 409 = cùng seq hoặc session_id nhưng nội dung khác.

Session id mẫu xuất hiện trong log:

- Run1: `b545830a-…`, `1ed91f6d-…`
- Run2: `fedc2729-…`, `9a6de029-…`

## 1.3 Donation tạo ra (đề nghị Dev purge)

Ước lượng tối thiểu theo HTTP **201 stored**:

| Run | Số donation (201) |
|---|---|
| 1 | **1** |
| 2 | **1** |
| Cộng đợt Pha 1 | **≥ 2** |
| Cộng thêm lượt smoke trước (2026-11-30 sáng) | đã có ≥2 |

**Chưa** lấy được mã donation phía server (log chỉ `{"status":"stored"}`). Device `KBA-00013-XYZ`, khung giờ UTC+7 ~ **14:03–14:08** ngày 2026-11-30.

## 1.4 UI-01…UI-09 (trên MuMu / default)

| ID | Verdict | Ghi chú |
|---|---|---|
| UI-01 full nói→… | **NOT RUN** | Mic MuMu không tin; Stress chỉ audio mẫu |
| UI-02 unclear | **OBSERVATION** | Run1 có recognition `anonymous` (3) — chưa thấy `unclear` trong 2 run này |
| UI-03 503/mất mạng | **NOT RUN** | Không tiêm lỗi mạng |
| UI-04 TTS lỗi | **NOT RUN** | TTS 200 trong 2 run |
| UI-05 gặp 409 | **OBSERVATION** | Failures UI=0 dù 13–14×409 — lệch UI↔HTTP |
| UI-06 quyền mic | **NOT RUN** | |
| UI-07 đúp/back/xoay/kill | **NOT RUN** | |
| UI-08 soak 30p | **NOT RUN** | Ngoài cửa sổ Pha 1 |
| UI-09 đối chiếu UI↔HTTP | **PASS** (có evidence) | Bảng reconcile trên; artifact `summary.json` + logcat |

## Verdict lớp A

**OBSERVATION** — baseline 1 máy ổn về recognition/TTS trong ~60s; session có 201 nhưng kèm bão retry 409; **không** dùng để kết luận CCU.

## Bước kế tiếp

- Lớp B: **BLOCKED** đến khi có passphrase/PEM (Use default không mở được mTLS từ PC).  
- Hoặc Phuong/Dev cung cấp key → sang Pha 2 (B0, 1 VU) sau khi xác nhận.  
- `.gitignore` đã thêm `*.pfx` `*.p12` `*.pem` (theo duyệt).
